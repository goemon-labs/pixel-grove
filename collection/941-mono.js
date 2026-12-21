window.pixelBatch("941-mono",[
function(){
const lemon_mono = (() => {
  // レモン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lemon = { x: -2, y: 16, rows: [
    "..............................................................##########......................................................",
    ".......................................................#######################................................................",
    "...................................................###############################............................................",
    "................................................####################################..........................................",
    "..............................................#############o#o#o#o#o#o#o#o#o###########.......................................",
    "...........................................###########ooooooooooooooooooooooo#o##########.....................................",
    ".........................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....................................",
    ".......................................#########ooooooooooooooooooooooooooooooooooo#o#######..................................",
    ".....................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "...................................#######o#ooooooooooooooooooooooooooooooooooooooooooo#o######...............................",
    "..................................#######o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######..............................",
    "................................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.............................",
    "..............................#######o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o####............................",
    ".............................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...........................",
    "............................#####o#o#o#o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####..........................",
    "...........................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.........................",
    "..........................#####o#o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####........................",
    "........................######o#oooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo#o####.......................",
    ".......................######o#o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#o#o#o#o####......................",
    "......................####o#o#oooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo#o####.....................",
    ".....................####o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o####....................",
    "....................####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...................",
    "...................####o#o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...................",
    "..................####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..................",
    ".................####o#o#o#o#o#ooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    "................####o#o#ooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.................",
    "...............####o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...............",
    "...............###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####..............",
    "..............#####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    ".............#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######..........",
    ".............####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    "............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.......",
    "...........####o#o#o#o#oooooooo#oooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "...........###o#oooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####.....",
    "..........#####o#o#o#oooooooooo#oooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooo#o#o#o####...",
    ".......######o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o#o####.",
    "....#######o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#ooooo#o#####",
    "..###o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###",
    ".####o#ooo#o#o#ooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo#####",
    ".####o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#o#o#o#o#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.",
    "#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####...",
    "#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooo#o#o#o#o#o######.....",
    ".####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    ".#####oooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#o#o#o#o#######........",
    "..#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#o######...........",
    "....#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".....#####o#o#o#oooooooooooooo###oooooooooooooooo#ooooooooooooooooooooo#ooooooooooooooooooooooooooooo#o#o#o####...............",
    "......#######o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................",
    ".......#######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####................",
    ".........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####.................",
    "..........########o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooo#o#o#o#####..................",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###...................",
    "...............#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####...................",
    "................###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "................####o#o#o#o#oooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####.....................",
    ".................####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####......................",
    "..................####o#o#o#o#o#ooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo#o#o#o#o####.......................",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........................",
    "....................####o#o#o#o#o#o#ooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o####.........................",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o####..........................",
    "......................####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#ooooo#o#o#o#o#o####...........................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................",
    "........................####o#o#o#o#o#ooooo#o#o#o#o#ooooooooooooooooo#o#o#ooooooooo#o#o#o#o######.............................",
    ".........................####o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o######..............................",
    "..........................####o#o#o#o#ooooooooooooooooo#o#o#o#o#ooooooooooooooo#o#o#o#o#o######...............................",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "............................######o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o#o#o#o#######..................................",
    "..............................#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#######...................................",
    "...............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......................................",
    "..................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................................",
    "...................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..........................................",
    ".....................................###########o#o#o#o#o#o#o#o#o#o#o#o###########............................................",
    ".......................................############o#o#o#o#o#o#o#o#o############..............................................",
    "..........................................####################################................................................",
    ".............................................#############################....................................................",
    "................................................#######################.......................................................",
    "......................................................###########............................................................."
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const roll=pulse(t,3,11,13,20)-.72*pulse(t,14,22,24,32)+.23*pulse(t,28,34,35,42);
    paint(lemon,0,0,(x,y,c)=>{
      const lift=R(Math.sign(x-60)*max(0,abs(x-60)-13)*.16*roll);
      dot(x+R(2.5*roll),y+lift,c);
    });
    return canvas;
  };
})();
return lemon_mono;
},
function(){
const peach_mono = (() => {
  // 桃　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: -1, y: 6, rows: [
    ".......................................................................#############........................................",
    "...................................................................#####################....................................",
    "................................................................###########################.................................",
    "..............................................................#############o#o#o#############...............................",
    "............................................................##########o#o#o#o#o#o#o#o##########.............................",
    "................................###########...............#########o#o#o#o#o#o#o#o#o#o#o#########...........................",
    "............................####################........########o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    "..........................########################.....######o#o#o#ooooooooooooooooooooo#o#o#o######........................",
    ".......................##############################.######o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######.......................",
    "......................#########o#o#o#o#o#o#o#o#############o#ooooooooooooooooooooooooooooooo#o#o######......................",
    "....................########o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    "...................######o#o#o#ooooooooooooooooooo#####o#ooooooooooooooooooooooooooooooooooooooo#o#o#####...................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####..................",
    ".................####o#o#o#ooooooooooooooooooooooo#######ooooooooooooooooooooooooooooooooooooooooooo#o#####.................",
    "................####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...............####o#o#ooooooooooooooooooooooooooooo#o##o###oooooooooooooooooooooooooooooooooooooooooo#o####................",
    "..............####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#oooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####...............",
    ".............####o#o#ooooooooooooooooooooooooooooooooo#oooo###oooooooooooooooooooooooooooooooooooooooooo#o####..............",
    "............####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "...........####o#o#ooooooooooooooooooooooooooooooooooooo#oooo###oooooooooooooooooooooooooooooooooooooooooo#o####............",
    "..........####o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#oooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####...........",
    ".........####o#o#ooooooooooooooooooooooooooooooooooooooooo#ooo###ooooooooooooooooooooooooooooooooooooooooooo#o###...........",
    "........####o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooo#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".......#####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooo#oooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####.........",
    ".......####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooo#o####........",
    "......####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###ooooooooooooooooooooooooooooooooooooooooooo#o###.......",
    ".....#####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####......",
    ".....####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooo#o####......",
    "....####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "....####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####....",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo#o####....",
    "...###o#o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "...####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooo#####...",
    "..####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooooo###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####...",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooo#o###...",
    "..####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo#o####..",
    ".#####o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooooo#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o###..",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".###o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o###.",
    ".###o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o####.",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###",
    "###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####",
    "####o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o####",
    ".###o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####",
    ".####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.",
    ".###o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.",
    ".####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.",
    ".#####o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###..",
    "..###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o####..",
    "..####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o####...",
    "..#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...",
    "...###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###....",
    "...####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o####....",
    "...#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#o####.....",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.....",
    ".....###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o###.......",
    "......####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####........",
    ".......#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.........",
    "........###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..........",
    ".........###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####...........",
    ".........####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####............",
    "..........####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "...........####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####..............",
    "............####o#o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    ".............####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####................",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................",
    "...............######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######..................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    ".................######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.....................",
    "...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "....................#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######.......................",
    ".....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    ".......................######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######...........................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............................",
    "..........................#######o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######..............................",
    "............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............................",
    "..............................#########o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#######.................................",
    "................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................................",
    "..................................#########o#o#o#ooooooooooooooooooooooo#o#o#o#o#######.....................................",
    "....................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......................................",
    ".......................................##########o#o#o#ooooooooooooo#o#o#o#o#######.........................................",
    ".........................................#########o#o#o#o#o#o#o#o#o#o#o#o########...........................................",
    "...........................................##########o#o#o#ooooooo#o#o#o########............................................",
    "..............................................########o#o#o#o#o#o#o#o########...............................................",
    "................................................#########o#o#o#o#o#o########................................................",
    "...................................................#######o#o#o#o#o######...................................................",
    ".....................................................########o#o########....................................................",
    ".......................................................#######o#######......................................................",
    ".........................................................###########........................................................",
    "...........................................................#######..........................................................",
    "............................................................#####...........................................................",
    "..............................................................##............................................................"
  ] };

  const shine = { x: 13, y: 18, rows: [
    ".............................................................ooooooooooo..............",
    "............................................................oooooooooooooo............",
    "...........................................................ooooooooooooooooo..........",
    "............................................................oooooooooooooooooo........",
    ".............................................................oooooooooooooooooo.......",
    ".......................................................................ooooooooo......",
    ".......................o..................................................oooooooo....",
    ".....................ooooo..................................................ooooooo...",
    "....................ooooooo..................................................ooooooo..",
    ".................ooooooooooo...................................................ooooo..",
    "...............oooooooooooo.....................................................ooooo.",
    "..............oooooooooooo.......................................................ooooo",
    "............oooooooooo.o..........................................................ooo.",
    "...........oooooooooooo............................................................o..",
    "..........oooooooooooo................................................................",
    ".........ooooooooooooo................................................................",
    "........ooooooooooooo.................................................................",
    ".......ooooooooooooo..................................................................",
    ".......ooooooooooo....................................................................",
    "......ooooooooooo.....................................................................",
    "......oooooooooo......................................................................",
    ".....oooooooooo.......................................................................",
    ".....ooooooooo........................................................................",
    "....oooooooooo........................................................................",
    "....ooooooooo.........................................................................",
    "...ooooooooo..........................................................................",
    "...ooooooooo..........................................................................",
    "..ooooooooo...........................................................................",
    "..ooooooooo...........................................................................",
    "..ooooooooo...........................................................................",
    ".ooooooooo............................................................................",
    ".ooooooooo............................................................................",
    "oooooooooo............................................................................",
    "ooooooooo.............................................................................",
    "ooooooooo.............................................................................",
    ".ooooooo..............................................................................",
    ".ooooooo..............................................................................",
    "..ooooo...............................................................................",
    "....o.................................................................................",
    "......................................................................................",
    "......................................................................................",
    "...o..................................................................................",
    "..ooo.................................................................................",
    "..ooo.................................................................................",
    ".ooooo................................................................................",
    "..ooo.................................................................................",
    "..ooo.................................................................................",
    "...o.................................................................................."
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%64)*PI/32,sway=R(2*sin(a));
    paint(fruit,sway);
    paint(shine,sway+R(4*sin(a-1)),R(2*cos(a)));
    return canvas;
  };
})();
return peach_mono;
},
function(){
const cherry_mono = (() => {
  // さくらんぼ　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 12, y: 40, rows: [
    "............................................................############.........................",
    ".........................................................##################......................",
    ".......................................................######################....................",
    "......................############....................########o#o#o#o#########...................",
    "...................##################...............#######o###o###o###o########.................",
    ".................######################............#####o#o#o#o#o#o#o#o#o#o######................",
    "...............##########o###o###########.........#######o###o###o###o###o#########..............",
    "..............########o#o#o#o#o#o#o########......#####o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".............######o###o###o###o###o########....#######o###o###o###o##oo###o###o#####............",
    "............######o#o#o#ooooooooooo#o#o######..#####o#o#o#o#o#o#o#ooooooooo#o#o#o#####...........",
    "...........######o###o#o#o#o#o#o#o#o#o###o###########o###o###o#o#ooooooooooo#o###o#####..........",
    "..........####o#o#o#ooooooooooooooooooo#o#o#######o#o#o#o#o#ooo#ooooooooooooooo#o#o#####.........",
    ".........######o###o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o#o#o#o#ooooooooooo#o#o###o#####........",
    "........####o#o#ooooooooooooooooooooooooo#o#o###o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#####.......",
    ".......######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#####o#ooo#o#o#o#o#o###o####.......",
    ".......###o#o#ooooooooooooooooooooooooooooo#o#o#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#o#o####......",
    "......#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o###o####.....",
    ".....#####o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....####o###o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....####o#o#ooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#o#########ooooo#ooo#ooo#ooo#ooo#o#o#o#####...",
    "...####o###o#o#o#o#ooooooooooooo#####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#o#ooooooooooooooooooooo###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...######o#o#o#o#ooooooooooooooo#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..",
    "..####o#o#o#ooooooooooooooooooo#ooo#o##ooo###############oooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####..",
    "..#####o###o#o#ooooooooooooooo#o#o#o#o###o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###..",
    "..####o#o#o#ooooooooooooooooo#o#o#o#o#o#o#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o###o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###.",
    ".######o###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    "####o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "#####o###o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "####o#o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "#######o###o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "####o#o#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "####o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###.",
    "#######o###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    "####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o###.",
    "#####o###o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o######.",
    "####o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#####.",
    ".######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o####..",
    ".####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo###o#####..",
    ".#####o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooo#o#o#o####..",
    "..#####o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o######...",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o###...",
    "..###########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo###o###o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooooo#o#o#o####....",
    "...####o#######o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo###o###o#####....",
    "....####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###.....",
    "....#####o#######o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#ooo###o###o######.....",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#####.....",
    ".....######o###########o###o###o###o###o###o###o###o###o###o###o###o##oo#ooo###o###o#######......",
    "......####o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o###.......",
    ".......######o###########o###o###o###o###o###o###o###o###o###o###o##oo#ooo###o###o###o####.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o####........",
    "........#######o###########o###o###o###o###o###o###o###o###o###o###o##oo###o#######o####.........",
    "........####o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.........",
    ".........####o###o###############o###o###o###o###o###o###o###o###o###o###o#######o#####..........",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    "...........####o###o###################o###o###o###o###o###o###o###o###########o#####............",
    "............####o#o#o#o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o###.............",
    ".............####o###o###########################o###o###o###o###############o#####..............",
    "..............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...............",
    "...............####o###o#####o#############################################o######...............",
    "................####o#o#o#o###ooo#o###o###o###o###o###o###o###o###o###o###o######................",
    ".................########o###o###o#o#####################################o######.................",
    "..................######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..................",
    "...................########o###o#######################################o#####....................",
    "....................######o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#######.....................",
    "......................#######o###o###o###########################o########.......................",
    "........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........................",
    ".........................##########o###o###o###o###o###o###o###########..........................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o############............................",
    ".............................############o###o###o#################..............................",
    "...............................################################..................................",
    "..................................#########################......................................",
    "......................................#################.........................................."
  ] };

  const stem = { x: 46, y: 0, rows: [
    "....#####................",
    "...##########............",
    "..############...........",
    ".###o#o#o#o####..........",
    ".##o#######o#o##.........",
    "############o#o##........",
    "###o#######o#o####.......",
    ".###o#o#o#ooo#o####......",
    "..###o#o#ooooo#o###......",
    "...###o#o#ooooo#o###.....",
    "....###o#o#ooooo#o###....",
    ".....###o#o#ooo#o####....",
    "......###o#o#ooo#o###....",
    "......####o#ooooo#o###...",
    ".......##o#o#ooooo#o##...",
    ".......###o#o#ooo#o####..",
    "........###o#ooooo#o###..",
    "........####o#ooooo#o##..",
    ".........##o#o#ooo#o###..",
    ".........###o#ooooo#o###.",
    ".........####o#ooooo####.",
    "..........##o#o#ooo#o###.",
    "..........###o#ooooo#o##.",
    "..........####o#ooooo###.",
    "..........###o#o#ooo#o##.",
    "...........###o#ooooo###.",
    "...........##o#o#ooo#o###",
    "...........###o#ooooo####",
    "...........####o#ooo#o###",
    "...........###o#ooooo####",
    "...........####o#ooo#o###",
    "...........###o#ooooo####",
    "............###o#ooo#o###",
    "............##o#ooooo####",
    "............###o#ooo#o###",
    "............##o#ooooo###.",
    "............###ooooo#o##.",
    "............##o#ooo#o###.",
    "............###ooooo#o##.",
    "...........###o#ooo#o###.",
    "...........####o#o#o####.",
    "...........###o#o#o#o###.",
    "...........####o#o#o####.",
    "...........###o#o#o#o##..",
    "...........##o#o#o#o###..",
    "...........###o#o#o####..",
    "...........##o#o#o#o###..",
    "..........####o#o#o###...",
    "..........###o#o#o#o##...",
    "..........####o#o#o###...",
    "..........###o#o#o####...",
    "..........##o#o#o#o##....",
    ".........####o#o#o###....",
    ".........###o#o#o####....",
    ".........##o#o#o#o##.....",
    ".........###o#o#o###.....",
    "........###o#o#o####.....",
    "........####o#o####......",
    "........###o#o#o###......",
    "........##o#o#o###.......",
    ".......####o#o####.......",
    ".......##########........",
    "........########.........",
    ".........######.........."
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%56)*PI/28,angle=.175*sin(a);
    const x=R(-83*sin(angle)),y=R(83*(cos(angle)-1));
    paint(fruit,x,y);
    paint(stem,0,0,(u,v,c)=>dot(u+R(x*(v-3)/57),v,c));
    return canvas;
  };
})();
return cherry_mono;
},
function(){
const melon_mono = (() => {
  // メロン　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const melon = { x: 8, y: 16, rows: [
    "....................................................#....................................................",
    "..........................................#####################..........................................",
    "......................................#############################......................................",
    "...................................###################################...................................",
    ".................................#######################################.................................",
    "..............................##############o#o#o#o#o#o#o#o#o##############..............................",
    "............................#############o#o#ooooo#o#o#ooo+ooo###o###########............................",
    "...........................###########o#ooooo#o#ooo#ooooooo#o#ooo#o#o#########...........................",
    ".........................#############oooooooo#o#ooo+o+o#o#o#o#o+##o############.........................",
    "........................########oooo####ooooo#o#ooooooo#o#o#o#o#####o#o#o########........................",
    "......................#######o#o#oooo####o#o#o#ooooo#ooo#o#o#######o#o#ooo#########......................",
    ".....................#######oooooooooo######o#ooooo#o#oooo########ooo#ooo#o#o#######.....................",
    "....................#########ooooooo#oo########o+o#o#############o#o+o+o###o#########....................",
    "..................########ooooooooooo#ooo#####################o#o#o#ooo#o#o#o#o########..................",
    ".................########ooooooooo#o#o#oooo###############oo#o#o#o#ooo+o#o###o###o######.................",
    "................######ooooooooooooooooooooooooo#######o#o#ooo#o#o#ooooooo#o#o#o#ooo######................",
    "...............#######oooooo#ooo#o#o#o#o#ooo+o#o#o#o#o#o#o#o+o#o#o+o+o#o+o#o###o##+#######...............",
    "..............######ooooooooooooo#ooo#ooo#ooooooo#ooo#o#o#o#ooo#ooooo#o#ooo#o#o#ooooo######..............",
    ".............########ooooo#ooo#o#ooooo#o#ooooo#o#o#o#o#o#o#o#o+ooo+o#o#o#o+ooo##oo+##o######.............",
    ".............#####ooooooooooooooooooooooooooooooooooooo#o#o#ooooo#o#o#o#o#ooooooooo#o#o#####.............",
    "............#######ooooo+ooo#ooooooooooo+o#o#ooo#o#o#o#o#ooo+ooo+o#o#o#o#o#o+o+o+##o#########............",
    "...........#####o#ooooooooooooooooooooooo#ooooooo#ooo#ooooooooooooo#o#o#o#o#ooooo#o#o#o#o#####...........",
    "..........#######ooooooooooooooooooooooo#o#o#ooooo#o#ooooooo#o#ooo#o#o#o#o#ooo+ooo###o##+o#####..........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#o#o#o#ooooo#ooo#o#o#ooo####..........",
    ".........######ooooo+o#o#ooooooo#ooo+o#o#o#o#o#o+ooo+ooo#o#o#o#o#o+o#o#o#o+o###o#o+o###o#o######.........",
    "........######ooooooo#ooooooooooooooo#ooo#ooo#ooooooo#ooo#o#o#o#o#ooo#o#ooo#o#o#o#ooo#o#o+o######........",
    "........#####ooooooo#o#ooooooooooooo#o#o#o#o#ooooooooo#o#o#o#o#o#o+ooo#ooo#o#o###o#ooo#o+o#o#####........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooooooo#o#o#o#o#ooooo#o#o#####.......",
    "......#######ooo+o#o#ooooooo+ooo+o#o#o#o#o#o#ooo#o#o+ooo#o#o#o#o#o#o+o+o+o#o###o###o#o+o+##o#######......",
    "......####o#o#ooooooooooooooooooooooo#ooo#ooooooo#ooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooooo#o#o+o####......",
    ".....######o#o#ooo#ooooooo#ooooooooo#o#o#o#ooooo#o#ooooo#o#o#o#o#o#ooo+o#o#o#o###o###o+o#o###o######.....",
    ".....#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooo#o#o#o#o#o#ooooo#o#o#o#####.....",
    ".....######o#ooo+ooooooo#o#o+o#o+ooo+o#o#o#o+o#o#o#o#ooo+o#o#o#o#o#o+o+o#o#o###o###o+o+o+##o########.....",
    "....####o#o#ooooooooooooo#ooooooooooooooo#ooo#ooo#ooo#ooooo#o#o#o#ooooooo#o#o#o#o#o#ooo#o+o#o#ooo####....",
    "....#####o#o#ooooooooo#o#ooooo#o#ooooooo#ooooo#o#o#o#o#ooo#o#o#o#o+ooo#ooo#o#o###o##oo+##o+##o#o#####....",
    "...#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#ooooo#o#o#o#ooooo#ooo#o#ooo#####...",
    "...#####+o#o+o#ooooooo#o+ooo#o#o#o#o+ooo+ooo#o#o#o#o#o#o+ooo#o#o#o+o+o#o+o+o###o###o+o#o##+o###o+#####...",
    "...#####ooooo#ooooooo#ooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o#ooooo#o#ooooooo#o#ooooo#o#ooo#ooo#####...",
    "..#######ooo#o#o#ooooo#ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooo#ooo+o#o#o#o#ooo+o#o+ooo###o##+o#o#o#####..",
    "..####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o#o#o#o#ooooooooo#o#o#o#ooooo#o####..",
    "..#####o#ooo#o#o#o#o+ooo+o#o#o#o#o#o#o#o+ooo+o#o#o#o#o#o#o#o#ooo+o+o#o#o#o#o##+o+o+o###o###o#o+o#######..",
    "..####o#ooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#ooooooo#o#o#o#o#o#o#ooooo#o#o#o#o#ooo#o####..",
    ".######ooo#ooo#o#o#ooooooo#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#ooooooo#o#o#o#o###o#ooo+ooo###o###o+o########.",
    ".#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o#o#o#o#o#ooooo#ooo#o#o#ooooo#o#####.",
    ".######o+o#o+o#o#o#o+o#o+ooo#o#o#o#o#ooo#o#o#o#o+ooo#o#o#ooo+ooo#o+o#o#o#o#o##+o+o#o#o+o###o#o+#+#######.",
    ".#####ooo#o#ooo#o#ooo#ooooooo#ooo#ooooooo#ooo#ooooooo#o#ooooooo#o#ooo#o#o#o#o#ooo#o#o#ooo#o#o+o#o+o#####.",
    ".####o#o#o#o#ooo#ooooo#o#ooooo#o#o#ooooo#o#o#o#o#ooooo#ooooooo#o#o#ooo#o#o###o+ooo###o#o+o##+o###o######.",
    ".#####ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o#o#ooooo#o#o#o#ooo#ooo#ooo#####.",
    ".#####+o#o#o#ooo#ooo#o#o#o#o+ooo+o#o+o#o#o#o#o#o#ooo+ooo+ooo+o#o#o#o+o+o#o#o+o+o###o###o#o+o+o####+#####.",
    ".#####o#o#o#o#ooooooo#ooo#ooooooooooooooo#ooo#ooo#ooooooooooo#o#o#o#ooooo#o#ooo#o#o#o#o#o+ooo#o#o#o#####.",
    ".####o+o#o#o#o#ooooo#o#o#o#o#ooooooooo#o#o#o#o#o#o#ooooooooo#o#o#o#o#o+o#o#ooo+##o###o###o+o+#####+#####.",
    ".####oooo#o#o#ooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooooo#ooooo#o#o#o#o#o#ooo#o#o#oo####.",
    "#####o#o#o#o#o#o+o#o#o#o#o#o#ooo+ooo#o#o#o#o#o#o#ooo+ooo+o#o#o#o#o#o#o+o+#+o+o#o###o###o##+o#######o#####",
    ".####oooo#o#o#ooooo#o#o#o#ooo#ooooooo#ooo#ooo#o#ooooooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o+ooo#o#o#oo####.",
    ".####o#ooo#o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#ooooooooooo#o#o#o#o#o#o#ooo+o#o###o###o###o+o+###########.",
    ".#####ooo#o#ooooooo#o#o#o#o#ooooooooooooooo#o#ooooooo#ooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#ooooo#o#o#o#####.",
    ".######o+o#o+o+o#ooo#o#o#o#o#ooo+ooo+ooo#o#o#ooo+o#o#o#o+o+o#o#o#o#o###o+o+o###o###o###o+o##+o####+#####.",
    ".#####o#ooooooo#ooo#o#o#o#o#ooooo#ooooooo#o#ooooo#o#o#o#ooo#o#o#o#o#o#ooooooo#o#o#o#o#ooo#o#o+o#o+o#####.",
    ".####o#o#o#ooo#o#o+o#o#o#o#ooooo#o#ooooooo#ooooo#o#o#o#ooo+o#o#o#o#o#o+ooo+ooo###o###o+o#o##+o##+o######.",
    ".#####o#ooooo#o#o#ooo#o#ooooooo#o#o#ooooo#ooooo#o#o#o#o#ooooo#o#o#o#ooo#o#ooooo#o#o#ooo#o#o#ooo#o#o#####.",
    ".######o#o+o#o#o#o#o+o#o+ooo#o#o#o#o#ooo+ooo+o#o#o#o#o#o#o+o+o#o#o#o+o#o###o+o+o###o+o#o#####o+o+#######.",
    ".#####o#ooooo#o#o#ooooooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#ooooo#o#ooo#o#o#ooooooo#ooo#o#o#o#o#ooo#o#####.",
    ".######ooo+o#o#o#o#ooo+ooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#ooo#o#o+o#o###o##oo+o+o+o#o########+o########.",
    "..####ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#ooooooo#o#o#o#o#ooooooooo#o#o#o#ooooo#o####..",
    "..#####o+o#o+o#o#o#o+o+o#o#o#o#o#o#o#o#o+o+o+o#o#o#o#o#o#o#o+o+o+o#o###o###o##+o+o+o########+o#o#######..",
    "..####ooo#o#o#o#o#ooooooo#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooo+ooo#o#o#o#o#ooo#o####..",
    "..#######o#ooo#o#o+ooo+o#o#o#o#o#o#o#o+o#o+ooo#o#o#o#o#o#o#ooo+o#o###o###o###o+o+o+o+o#####o+##o#o#####..",
    "...#####o#o#ooo#o#ooo#ooo#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#ooooooooooo#o#ooo#ooo#####...",
    "...########o#o+o#o+o+o+o+o#o#o#o#o#o+o+o#o#o+o+o#o#o#o#o+o+o+o+o+##o###o###o#o+o##+o+o####+o###o+#####...",
    "...#####o#o#ooo#ooooo#ooooo#o#o#o#o#ooo#o#o#ooo#o#o#o#ooooooooooooo#o#o#o#o#o+o#o#ooo+o#o+o#o#ooo#####...",
    "....#####o###o+##o+o#o#ooo+o#o#o#o#ooo+o#o#ooo+o#o#o#o+ooo+ooo#ooo###o###o#o+o+##o#o+o+##o+####o#####....",
    "....####ooo#o#ooooo#o#o#ooo#o#o#o#ooooo#o#o#ooooo#o#ooooooooo#ooooo#o#o#o#ooooo#o#o#ooooooo#o#ooo####....",
    ".....######o###o+o+o###o#o+o#o#o#o+o+o#o#o#o#o+o+##o+o+o+o+o###o+o+o###o##+o+o#o#####o+o+o##########.....",
    ".....#####o#o#o#ooo#o#o#o#ooooo#o#ooo#o#o#o#o#ooooooooooooo#o#o#ooooo#o#o#ooo#o#o#o#o#ooo#o#o#o#####.....",
    ".....########o#ooo###o###o#ooo+##o+ooo###o###o##oo+ooo+ooo###o###o+ooo###o+o#o#########o+###########.....",
    "......####ooo#ooooo#o#o#o#o#ooooooooo#o#o#o#o#o#ooooooooo#o#o#o#o#ooooo#ooooo#o#o#o#o#ooooo#ooo####......",
    "......######+##o+#+o###o###o##+o+o+o###o###o###o#o+o+o+o###o###o###o+o+o+o+o##########+o+o+########......",
    ".......#####o#ooo#ooo#o#o#o#o#ooooooo#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o+ooo+o#o#o#o#o#o+o#o+o#o#####.......",
    "........#####o+o#o#ooo###o###o#ooo+ooo###o###o#ooo+o#o+ooo###o###o###o+o+o##########+o####+o#####........",
    "........######ooo#o#ooo#o#o#o#ooooo#ooooo#o#o#ooooo#o#ooooo#o#o#o#o#o#ooooo#o#o#o#ooo#o#o#o######........",
    ".........######o###o#o+o###o#o+o+##o##+o+##o##+o+o#o###o+o+o###o###o#o+o+o+o+######o+###########.........",
    "..........####o#o#o#o#ooo#o#ooooo#o#o#ooooo#ooooo#o#o#o#ooooo#o#o#o#o+o#o+ooo+o#o#ooo#o#o+o####..........",
    "..........#######o###o#ooo#ooo+o#o###o##oo+ooo+o#o###o###o+o+o###o##+o+####o+o+o#o+######o#####..........",
    "...........#####ooo#o#o#ooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#ooooo#o#ooooo#o#o#ooooooo#o#o#o#####...........",
    "............######+o###o#o+o+o#o###o###o###o+o#o###o###o###o+o+o##+o+#########+o+o+##########............",
    ".............#####ooo#o#ooooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o+ooo+ooo#o#o#o#o#ooo+ooo#o#####.............",
    ".............#######+o###o+o+o###o###o###o+o+o+o#o###o###o###o+o+o+o##########+o#o+o+o######.............",
    "..............######ooo#ooooooooo#o#o#o#o#ooooooo#o#o#o#o#o#o#ooooo#o#o#o#o#ooo#o#ooo######..............",
    "...............#######+o+o+o##+o+##o###o#o+o##+o+##o###o#######o+o##########+o############...............",
    "................######ooo+o#o#ooo+o#o#o#o+o#o#ooo+o#o#o#o#o#o#ooo+o#o#o#o#ooo#o#o#o######................",
    ".................########o###o##+o+##o##+o+##o##+o+##o######+o+o#o+o######+o#####o######.................",
    "..................########o#o#o#ooooo#ooooo#o#o#ooooo#o#o#ooooo#ooooo#o#ooo#o#o########..................",
    "....................###########o###o+o+o+##o######+o+####o+o+o####+o+###+o###########....................",
    ".....................#######o#o#o#o#o+ooo#o#o#o#o#ooo+ooo+ooo#o#o#ooo+ooo#o#o#######.....................",
    "......................#######o#####o+o+o############+o+o+###########+o+############......................",
    "........................########ooooo#ooooo#o#o#ooooooooo#o#o#o#o#o#ooooo########........................",
    ".........................################o+####o+o+####o+o########+o############.........................",
    "...........................#########o#o#o#ooo+ooo#o#o#o#o+ooo#o#o+o#o#########...........................",
    "............................#############o#o+o+###########+o+o###o###########............................",
    "..............................##############o#o#o#o#o#o#o#o#o##############..............................",
    ".................................#######################################.................................",
    "...................................###################################...................................",
    "......................................#############################......................................",
    "..........................................#####################..........................................",
    "....................................................#...................................................."
  ] };

  const stem = { x: 24, y: -1, rows: [
    ".............................................................###.......",
    "..........................................................########.....",
    "........................................................############...",
    ".....................................................############o###..",
    ".....##...........................................##########o#o#ooo###.",
    "....######.....................................############o###o#o#o###",
    "...##########..............................############ooooooo#ooooo###",
    "..###############.....................##############oo#ooo#ooo#ooo#o###",
    "..####o#########################################ooooooooooooo#ooooooo##",
    ".######o#####################################ooo#ooo#ooo#ooo###o#o#o###",
    ".###o#ooooooo#o########################oooooooooooooooooooo#o##ooooo###",
    ".####o#ooo#ooo#ooo#o###########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o###",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo####",
    "###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#####o####.",
    "####o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o##########..",
    ".####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o##############...",
    ".#####o#o#o#o#o#o#ooooooooooooo#o#ooo#o#o#o#o#o#o#o##############......",
    "..#####o###o###o###o###o###o###o###o###o###o##################.........",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o###############.............",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..................",
    ".....#######o#o#o#o#o#o#o#o#####o#ooo#o#o#o#######.....................",
    "......#############o###########o###o###o#######........................",
    "........########################o#ooo#o#o#o###.........................",
    "..........#####################o#ooo#o#o#o####.........................",
    ".............#############..####o#o#o#o#o#####.........................",
    "...........................####o##oo###o######.........................",
    "...........................#####o#o#o#o#o#####.........................",
    "...........................####o#ooo#o#o#o####.........................",
    "...........................#####o#o#o#o#o####..........................",
    "...........................####o###o###o#####..........................",
    "...........................##################..........................",
    "............................################...........................",
    ".............................##############............................",
    "..............................############............................."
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,a=sin(t*PI/30);
    paint(melon,0,0,(x,y,c)=>{
      const shine=t>=5 && t<38 && abs(x+y-38-(t-5)*4.2)<5;
      dot(x,y,c==='+'&&shine?'o':c);
    });
    paint(stem,0,0,(x,y,c)=>dot(x+R((28-y)*a*.19),y,c));
    return canvas;
  };
})();
return melon_mono;
},
function(){
const kiwifruit_mono = (() => {
  // キウイフルーツ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const slice = { x: 0, y: 1, rows: [
    "............................................................#............................................................",
    ".................................................#######################.................................................",
    ".............................................###############################.............................................",
    ".........................................#######################################.........................................",
    "......................................######################o######################......................................",
    "....................................#############o#o#o#o#o#o#o#o#o#o#o#o#############....................................",
    ".................................############ooooooooooooooooooooooooooooooo############.................................",
    "...............................############o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o############...............................",
    "..............................#########oo#ooooooo######################oooooooooo##########..............................",
    "............................#########o#ooo#o#o#############################o#o#ooo#o#########............................",
    "..........................########oooooooo########o#ooo#ooo#ooo#ooo#ooo########oooooooo########..........................",
    ".........................########o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o########.........................",
    ".......................#######ooooooo#######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######ooooo#o#######.......................",
    "......................#######o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######......................",
    ".....................######oooooo#####o#ooooooooooooooooooooooooooooooooooooooo#ooo#####oooooo######.....................",
    "....................#######o#o#o#####o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######....................",
    "...................#####o#ooo#####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####oo#ooo#####...................",
    "..................#####o#o#o#####o#o#ooooooooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####..................",
    ".................#####ooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####ooooo#####.................",
    "................#####o#o#o###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####................",
    "...............#####o#ooo###o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#ooo#####...............",
    "..............#####o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####..............",
    ".............#####ooooo###o#ooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo###ooooo#####.............",
    "............#####o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#####............",
    "...........#####o#ooo###o#ooooooo#ooo#ooooooooooooo#oooooooooooooo##ooooooooo#ooo#ooo#ooo#ooo#o#o###o#ooo#####...........",
    "..........#####o#o#o###o#ooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oo######ooooooooooo#o#o#o#o#o#o#o#o###o#o#o#####..........",
    "..........####ooooo###o#ooooooooooooo#oooooooooo###oooooooooooooo#o###ooooooooooooooooooooooooooooo###ooooo####..........",
    ".........######o#o###o#ooooo#o#o#o#o#o#o#ooo#oo######o#ooooo#o#o#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o######.........",
    "........######ooo###o#ooooooo#ooo#ooo#o#ooooooo#o###ooooo###ooooo#####ooooooooooooooo#ooooooo#ooo#o#o##oo#oo#####........",
    "........#####o#o###o#o#ooo#o#o#o#o#ooo#o#o#ooo#######o#o#####o#oo######ooo#ooooooo#ooo#ooooo#o#o#o#o#o###o#o#####........",
    ".......#####oooo####ooooooooooooooooooo#ooooooo#####o#oo#o###oooo####ooooooooooooooooooooooooooooooooo###oooo#####.......",
    ".......####o#o#####o#ooooo#o#o#o#o#o#o#o#o#ooo#o#####o#o#o###o#o#o###o#o###ooo#o#o#o#ooooo#o#o#o#o#o#o#####o#o####.......",
    "......#####oo#o###o#ooooooooo#ooooooooo#o####oooo###o#oo#####oooooo#ooo##o##ooo#oo###oooo#ooo#ooo#ooo#o###ooo######......",
    "......#####o#o###o#ooooooooo#o#ooo#ooo#o######oooo#ooo#oo####ooooo#o#oo######o#oo##o##oooo#o#o#o#o#o#o#o###o#o#####......",
    ".....####ooooo##oooooooooooooooooooooooo#oo###ooooooo#ooo###ooooo#o#ooo#######oo##o###ooooooooooooooooo#o##ooooo####.....",
    ".....####o#o###o#o#ooo#o#ooooo#o#o#o#o#o#######o#ooo#o#o#o#o#ooo#o#o#oo######o#o#######o#o#o#o#o#o#o#o#o#o###o#o####.....",
    "....######ooo###o#ooo#ooo#oooooooo####ooo#####ooooooooooooooooooo#o#ooo####oo#oo######ooooooo#ooo#ooo#ooo###o#oo#####....",
    "....#####o#o###o#ooooo#o#o#oooooo######ooo#####ooooooo#ooooooooooo#ooo#####o#o#o####oo#ooo#ooo#o#o#o#o#o#o###o#o#####....",
    "...#####oooo##o#ooooooooooooooooo#o####oooooo#ooooooooo#ooooooooo#ooooooooo#oooo#oooooooooooooooooooooooooo##oooo#####...",
    "...####o#o#####ooooo#o#o#o#o#o#oo##o#####o#o#o#o#o#ooo#o#ooo#ooo#o#ooooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o####...",
    "...####oo#o###ooooooo#ooo#oooooooo######ooooo#o#ooooooo#ooooooooo#ooooooo#oooooooooo####ooooooo#o#o#o#ooo#o###ooo#####...",
    "...####o#o###o#ooooo#o#o#o#ooo#ooooo####oo#ooo#o#ooooooooooooooo#o#ooooooo#ooooooo###o##oo#o#o#o#o#o#o#o#o#o###o#o####...",
    "..####oooo###oooooooooooooooo####oooooooooooooo#o#ooooooooooooooooooooooo#oooooooo########o#o#o#ooooooooooo####oooo####..",
    "..#####o#o###o#o#o#o#o#o#o#o#######o#ooooo#o#o#o#o#o#ooo#ooooooo#ooo#ooo#ooooo#ooo#######o#o#o#o#o#o#o#o#o#o###o#o#####..",
    "..####ooo###o#ooo#oooooooooo#######oooooooooooooooooooooooooooooooooooooooooooooo#######o#o#ooooo#ooo#ooo#o#o##oo#o####..",
    "..#####o#o###o#o#o#ooooooooo###o###o#o#ooooooooooo#ooooooooooooooooooo#ooooooooooo#####o#o###o#ooo#o#o#o#o#o###o#o#####..",
    ".####oooo###ooooooooooooooooo#######o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o##o##ooooooooooooo#oo##oooo####.",
    ".####o#o###o#o#o#o#o#o#ooooooooooo#o#o#o#o#ooooo#ooooooooooooooooooooooo#ooooo#o#o#o#o#o###o###o#o#o#o#o#o#o#o###o#o####.",
    ".#####ooo###o#ooo#ooo#ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#ooooo#######ooooooo#ooo#ooo###o#oo####.",
    ".####o#o###o#o#o#o#o#o#ooo#oo####ooooooooo#ooo#ooooooooooooooooooooooooooo#ooo#o#o#ooo########oooo#o#o#o#o#o#o###o#o####.",
    ".####oooo###ooooooooooooooooo#####ooooooooooooooooooooooooooooooooooooooooooo#oooooooooo#####ooooooooooooooooo##oooo####.",
    ".####o#o###o#o#o#o#o#o#o#o#o#######o#ooooooo#ooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooo#o#o#o#o#o#o###o#o####.",
    ".#####ooo###o#ooo#ooo#oooooo##o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#oo####.",
    ".####o#o###o#o#o#o#o#o#o#o#o###o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o#o#o#o#o#o#o###o#o####.",
    ".####oooo###ooooooooo#o#o#o#o#####o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooo####oo#ooooooooooooo##oooo####.",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#########o#o#o#o#o#o#o###o#o#####",
    ".#####ooo###o#ooo#ooo#oooo##ooooooo#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooo#######oooo#ooo#ooo###o#oo####.",
    ".####o#o###o#o#o#o#o#o#oo######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####o#o#o#o#o#o#o###o#o####.",
    ".####oooo###ooooooooooooo#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo####.",
    ".####o#o###o#o#o#o#o#oooo########o#o#o#ooooo#ooooooooooooooooooooooooooooooo#o#oooooooo##ooooooo#o#o#o#o#o#o#o###o#o####.",
    ".#####ooo###o#ooo#ooo#ooo#oo###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#######oooooooooo#ooo#ooo###o#oo####.",
    ".####o#o###o#o#o#o#o#o#oo####o#ooooooooooo#ooo#ooooooooooooooooooooooooooo#ooo#ooooo#####o#ooooooo#o#o#o#o#o#o###o#o####.",
    ".####oooo###ooooooooooooooooooooo####oooooo#ooooooooooooooooooooooooooooooooo#o#oooo#######ooooooooooooooooooo##oooo####.",
    ".####o#o###o#o#o#o#o#o#o#o#ooooo#######o#o#ooooo#ooooooooooooooooooooooo#ooooo#o#o#o#######o#o#o#o#o#o#o#o#o#o###o#o####.",
    "######ooo###o#ooo#ooo#ooooooooo#######o#ooooooooooooooooooooooooooooooooooooooo#o#o#oo####ooooooooooo#ooo#o#o###o#oo#####",
    ".######o#o###o#o#o#o#o#ooo#ooo#########ooooooooooo#ooooooooooooooooooo#ooooooooooo#o#o#ooo#ooooooo#o#o#o#o#o###o#o######.",
    ".#####oooo##oooooooooooooooooooo#oo##oooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooo#o##oooo#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#o###o#o#ooooooo#o#ooo#ooo#ooooooo#ooo#ooo#o#ooooo#ooo#####o#o#o#o#ooooo#o#o#o###o#o######.",
    ".#####ooo#####ooo#ooo#ooooooooo#ooooooooooooo#o#ooooooooooooooooooooooooo#ooooooooooo######oooooo#ooo#ooo#o####oo#o#####.",
    ".######o#o###o#o#o#o#o#o#o#o#o#ooo#ooooooooooo#ooo#ooooo#ooooooo#ooooooooo#ooooooo#oo####o##oo#o#o#o#o#o#o#o###o#o######.",
    ".######oooo##oooooooooooooo#oooooo####ooooooo#ooooooooooooooooo#o#ooooooooo#o##ooooooo######ooooooooooooooo###oooo######.",
    ".######o#o#####o#o#o#o#o#o#o#o#o#######ooo#o#o#ooo#ooo#o#ooooooo#o#o#ooooo#o######oo#o#####o#o#o#o#o#o#o#o#####o#o######.",
    ".#######o#oo##o#o#ooo#o#o#ooooo#######ooooo####oooooooooooooooooo#ooooooooooo######oooo####oooooo#ooo#ooo#o###ooo#######.",
    ".########o#o###o#o#o#o#o#o#ooo#######ooooo#####ooooooo#ooooooooo#o#ooo#ooo#ooo###o##oo#ooooooo#o#o#o#o#o#o###o#o########.",
    ".########oooo###oooooooooooooooo##oo#oooo######oooooooo#ooooooooo#oooooooooooo######oooooooooooooooooooooo##oooo########.",
    "..#######o#o###o#o#o#o#o#o#o#o#o####oo#o#######o#ooo#o#o#ooooooo#o#ooo#o##oo#o######oo#o#o#o#ooo#o#o#o#o#o###o#o#######..",
    "..########ooo###o#ooo#ooo#ooo#ooo##oooooo###o#ooooooooo#oo#oooooo#oooooo####ooo###ooooooooooo#ooo#ooo#o#o##oo#oo#######..",
    "..#########o#o###o#o#o#o#o#o#o#ooooooo#o#o#####ooo#ooo#oo###ooooo##ooo#o#####o#o#o#ooo#ooo#o#o#o#o#o#o#o###o#o#########..",
    "..#########oooo##oo#ooooooooooooooooooo#ooo#ooooo###oooo#####oooo###oooo###o##ooo#ooooooooooooooooooooo###oooo#########..",
    "...####o###o#o#####o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#####o#o#####ooo#####ooo#######o#o#o#o#o#o#o#o#o#o#o#o#####o#o########...",
    "...#########o#oo####o#ooo#ooo#ooo#ooooo#ooooooo#####oooo###o#ooo#####ooo######ooooo#ooooo#ooo#ooo#ooo#####ooo#########...",
    "...##########o#o###o#o#o#o#o#ooo#o#ooo#ooooooo######oo#####o#o#o###o###oo####o#ooo#o#o#o#o#o#o#o#o#o#o###o#o##########...",
    "....####o####ooooo##oooooooooooooooooooooooooo####o#oooo#####ooo####o#ooooooooooooooooooooooooooooo#o##ooooo####o####....",
    "....#####o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#oo######o#o#####o#o#####o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#o#####o#####....",
    ".....#####o###ooo#o###o#o#ooo#ooo#ooo#oooooooooo###oo#oooooooooooo##ooooooooooooo#ooo#ooo#ooo#ooo#o###ooo#o###oo####.....",
    ".....####o#####o#o#o###o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooooooo#ooo#o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o###o#o#o#####o####.....",
    ".....#####oo####ooooo###ooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooo#o###ooooo####oo#####.....",
    "......#####o#####o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#####......",
    "......#####oo#####ooo#o###o#o#ooo#ooo#ooo#ooooooo#ooooooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#o####oo######......",
    ".......####o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o####.......",
    "........####ooo#####ooooo###ooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooo#o###ooooo#####ooo####........",
    "........#####o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#####........",
    ".........#####ooo#####ooo#o#####o#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####ooo#o#####o#oo####.........",
    ".........######o#o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#####o#o######.........",
    "..........#####oooo#####oooooo####o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo####oooooo#####oooo#####..........",
    "...........######o#o#######o#o#o#####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#########o######...........",
    "............####o#ooo######oo#ooo#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#ooo#######o#ooo####............",
    "............#####o#o#o#######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#########o#######............",
    ".............#####ooooo#o#####ooooooo#######ooo#ooooooooooooooooooooooo#ooo#oo######ooooooo#####o#ooooo#####.............",
    "..............#####o#o#o#########o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#######o###o#o#####..............",
    "...............#####o#ooo#o#######ooo#ooo#########o#o#o#o#o#o#o#o#o#o#o########oo#ooo#o#######o#o#ooo#####...............",
    "................#####o#o#o###o#######o#o#o#o#o#############################o#o#o#o#o#########o#o#o#######................",
    ".................#####ooooo#o#o########ooooooooooo#####################ooooooooooo########o#o#ooooo#####.................",
    "..................#####o#o#o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#######..................",
    "...................#######ooo#o#o#o###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##########o#o#ooo#oo######...................",
    "....................#######o#o#o#o###o###########o#o#o#o#o#o#o#o#o#o#o#o#############o###o#o#o#######....................",
    ".....................#######ooooooo#o#o#o###################o###################o#o#o#ooooooo#######.....................",
    "......................#########o#o#o###o###o###################################o###o#o#o#o#o#######......................",
    "........................########o#ooo#o#o#o#o#o#o#######################o#o#o#o#o#ooo#ooo########........................",
    ".........................########o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o########.........................",
    "...........................#######ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#######...........................",
    "............................###########o#o#o#o#o###o###o###o###o###o###o###o#o#o#o#o#########............................",
    "..............................##########o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo##########..............................",
    "................................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########................................",
    "..................................############ooooooooooooooooooooooooooooo############..................................",
    "....................................###############o#o#o#o#o#o#o#o#o#################....................................",
    "......................................######################o######################......................................",
    ".........................................#######################################.........................................",
    ".............................................###############################.............................................",
    ".................................................#######################.................................................",
    "............................................................#............................................................"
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
    const t=frame%52;
    paint(slice);
    if(t<36)for(let i=0;i<8;i++){
      const a=(t-i)*.146-3.2;
      if(i<=t && t-i<30)disk(60+R(38*cos(a)),56+R(35*sin(a)),i>4?1:i<3?3:2,'o');
    }
    return canvas;
  };
})();
return kiwifruit_mono;
},
function(){
const onion_mono = (() => {
  // 玉ねぎ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const onion = { x: 4, y: 15, rows: [
    "...........................................................####..................................................",
    ".....................................................###########.................................................",
    ".................................................################................................................",
    "................................................##################...............................................",
    "...............................................#########o#o#o#o####..............................................",
    "..............................................#####o###o###o###o####.............................................",
    ".............................................#####o#o#o#o#o#o#o#o####............................................",
    "............................................#####o#o#o###o#o#o#o#o####...........................................",
    "...........................................#####o#ooooo#o##oo#o#o#o#####.........................................",
    "..........................................#####o##oo#ooo#####o#o###o#####........................................",
    "........................................######o#ooooooooooo###o#o#o#o######......................................",
    ".......................................######o#o#o#ooo#o#o#oo####o#o#o#######....................................",
    ".....................................#######ooo#ooo#ooooooo#oo##o#o#o#o#######...................................",
    "....................................#######o###o###o#o#o#o#o##oo#######o########.................................",
    "..................................######ooo#o#ooo#ooo#o#ooooo#o#ooo###o#o#o#######...............................",
    ".................................######ooo###o#o#o#o#o#o#o#o#o###o#####o#o#o########.............................",
    "...............................#######ooo#ooo#o#ooooooooooo#ooo#o#ooo###o#o#o#o#######...........................",
    "..............................#######o#o###o###o#ooo#o#o#ooo#o#o###o#o#####o###o#######..........................",
    "............................######ooo#o#o#o#o#ooooo#o#ooooooo#ooo#o#o#oo##o#o#o#o#o######........................",
    "...........................######o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o###o#oo####o#o#o#o#######......................",
    ".........................#######ooo#o#ooooo#ooooooo#ooooooooooooooo#o#oooo##o#o#o#o#o#######.....................",
    "........................#######o#o#o#o#o###o#ooo#ooo#ooo#ooo#o#o#ooo###o#oo####o###o###o#####....................",
    "......................######o#ooo#o#o#ooo#ooooooooo#ooooooooo#ooo#ooo#ooo#oo##o#o#o#o#o#o######..................",
    ".....................######o#o###o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#o#o#ooo###o#ooo###o#o#o#o#o######.................",
    "....................######o#ooo#ooooooo#o#ooooooooo#ooooooooooo#ooooooo#oooooo##o#o#o#o#o#o#o####................",
    "..................#####o###o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o###o#o#oo####o###o###o######...............",
    ".................#####o#o#ooo#o#o#ooooo#ooooooooo#o#ooooooooooooo#ooo#o#o#ooo#oo##o#o#o#o#o#o#o####..............",
    "................#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#oo####o#o#o#o#o#o####.............",
    "...............#####o#o#o#o#o#ooooooo#ooooooooooooooooooooooooo#ooooooooo#oooooooo##o#o#o#o#o#o#o####............",
    "..............#####o###o#ooo###o#o#o###o#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#####o#o#oo####o###o###o######...........",
    ".............#####o#o#o#ooo#o#ooo#o#o#ooooooooooo#ooooooooooooooo#ooo#ooooo#o#ooo#o###o#o#o#o#o#o#o####..........",
    "............#####o#o#o#ooo###o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o####.........",
    "...........#####o#o#o#o#o#o#ooooooo#ooooooooooo#ooooooooooooooooooooooooooo#o#ooooooo###o#o#o#o#o#o#o####........",
    "..........#####o###o###o##oooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oo####o#o#o#######o###o###o######.......",
    ".........#####o#o#o#o#ooooooooooo#o#ooooooooooo#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooooo###o#o#o#o#o#o#o###.......",
    "........#####o#o#o#o#o##oooooo#ooo#ooo#ooooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####......",
    ".......#####o#o#o#o#ooooooooooooo#o#ooooooooooo#ooooooooooooooooooo#ooooooooo#ooooooooo#o#o#o#o#o#o#o#o#####.....",
    "......#####o###o###o#ooooooo#o#o###o#ooooooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####o#o#ooo###o###o###o###o####.....",
    "......####o#o#o#o#o#ooooooooo#ooo#ooooooooooooo#ooooooooooooooooo#ooo#ooo#ooo#o#o#ooo#oo##o#o#o#o#o#o#o#o####....",
    ".....####o#o#o#o#o#ooooooo#o#o#o#o#ooooooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o#o#o#o###o#o#o#o#o#o#o#####....",
    "....####o#o#o#o#o#ooooooooooooo#o#ooooooooooooo#ooooooooooooooooooo#ooooooooooo#ooooooooo###o#o#o#o#o#o#o####....",
    "....###o###o###o###ooooo#o#o#ooo##oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#o#o#o#######o###o###o######...",
    "...#####o#o#o#o#o#ooooooo#ooo#o#o#ooooooooooo#o#ooooooooooooooooooooooooo#ooooo#o#ooo#ooo#o#o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#oooooo##o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#ooo###o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#ooooooo#ooooooo#o#ooooooooooooo#ooooooooooooooooooo#ooooooooooo#oooooooooo##o#o#o#o#o#o#o#o####..",
    "..#####o###o###o#ooooo#o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#oo####o#o#o#o#####o###o###o###o###..",
    "..####o#o#o#o#ooooooooo#o#ooooo#ooooooooooooo#o#ooooooooooooooooooooooooo#ooo#o#o#ooo#ooooo###o#o#o#o#o#o#o####..",
    ".####o#o#o#o#o#ooooooo###o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o####.",
    ".#####o#o#o#o#ooooooo#o#ooooooo#ooooooooooooooooooooooooooooooooooo#ooooooooooo#o#oooooooo##ooo#o#o#o#o#o#o#####.",
    ".######o###o###ooooo###o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#o#o#o###o#o###o###o###o####.",
    ".###o#o#o#o#o#ooooooo#o#o#ooooo#ooooooooooooo#ooooooooooooooooooooooo#ooo#ooo#o#o#ooo#ooooo###o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#ooooooo###o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#ooooooooo#ooooooo#ooooooooooooooooooooooooooooooooooo#ooooooooooo#o#oooooooo##ooo#o#o#o#o#o#o#o###.",
    "#######o###o###o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#o#o#o###o#o###o###o###o#####",
    "####o#o#o#o#o#ooo#ooooo#o#ooooo#ooooooooooooo#ooooooooooooooooooooooo#ooo#ooo#o#o#ooo#ooooo###o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o###o#ooo#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#oo####o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#ooooooooooo#o#ooooo#ooooooooooooooooooooooooooooooooooo#ooooooooooo#ooooooooo###ooo#o#o#o#o#o#o#o####",
    "###o###o###o#o#o#o#o#ooo###o#ooo##oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o###o#o#o#o#####o#o###o###o###o#####",
    "####o#o#o#o#o#ooo#ooo#o#o#ooooo#o#ooooooooooo#ooooooooooooooooooooooooooo#ooooo#o#ooo#oo##ooo#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#ooooooooooooo#ooooo#o#ooooooooooooooooooooooooooooooooo#ooooooooooo#ooooooooo##oooooo#o#o#o#o#o#o####",
    "###o###o###o#o#o#o#o#o#o###o#ooo##oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o#####o#o#oo####o#o#o###o###o###o#####",
    "####o#o#o#o#o#ooo#ooo#ooo#o#ooooo#ooooooooooo#ooooooooooooooooooooooooooo#ooo#o#o#ooo#o###ooo#ooo#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#ooo###o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o#o#o#####o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#ooooooooooooooo#ooooo#ooooooooooooooooooooooooooooooooo#ooooooooo#o#oooooo##ooooooooo#o#o#o#o#o#o####",
    "#######o###o#o#o#o#o#o#o#o#o#ooo###o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o###o#o#o#####o#o#o#o###o###o###o#####",
    "####o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#o#ooooooooo#ooooooooooooooooooo#ooooooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####",
    ".###o#o#o#o#ooooooooooooooooo#ooooo#ooooooooooooooooooooooooooooooo#ooooooo#o#ooooo#o#ooooooooooo#o#o#o#o#o#o###.",
    ".######o###o###o#o#o#o#o#o#o###o#o#o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o###o#o#oo####o#o#o#o#o###o###o###o####.",
    ".#####o#o#o#o#ooo#ooo#ooo#ooooo#ooo#o#ooooooo#o#ooooooooooooooooo#ooo#ooooo#o#ooooo###ooo#ooo#o#o#o#o#o#o#o#####.",
    "..###o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo###o#oo####o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..####ooo#o#o#ooooooooooooooooo#o#ooo#ooooooooo#ooooooooooooooo#ooooooooo#o#ooooo##oooooooooooo#o#o#o#o#o#o####..",
    "..#####o###o###o#o#o#o#o#o#o#ooo###o###o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o###o#oo####o#o#o#o#o#o#o###o###o#######..",
    "...###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#ooooooo#ooooooooooooooooo#ooo#ooo#ooooo###ooo#ooo#ooo#o#o#o#o#o#o#o###...",
    "...####o##oo#o#o#o#o#o#o#o#o#o#ooo##oo#ooo#ooo#o#o#ooo#ooo#ooo#o#o#o#o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....####oo##o#o#ooooooooooooooooooo#ooo#ooooooo#ooooooooooooooo#ooooooo#ooooo###ooooooooooooooo#o#o#o#o#o####....",
    "....#######o###o###o#o#o#o#o#o#o#ooo#ooo##oo#o#o#ooo#ooo#ooo#o#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o###o###o#####....",
    ".....#####o##o##o#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#ooooooooooo#ooo#ooo#o#ooo###ooo#ooo#ooo#ooo#o#o#o#o#o#####.....",
    "......###o##o##o#o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#ooo#ooo#ooo#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".......###o###o##o##ooooooooooooooooooo#o#o#ooo#ooooooooooooooooooo#o#ooo##oooooooooooooooooo#o#o#o#o#o####......",
    ".......####o#o##o##o#o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#ooo#ooo#o#o#o###oo####o#o#o#o#o#o#o#o#o###o###o######.......",
    "........####o##o##o##o##o#ooo#ooo#ooo#ooooo#ooooo#ooooooooooo#ooo#o#ooo###ooo#ooo#ooo#ooo#o#o#o#o#o#o####........",
    ".........####o#o#o##o##o##o##o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........####o#o##o##o##o##o##oooooooooooooo#ooooo#ooooooo#ooo#o#o#o#ooooooooooooooooooo#o#o#o#o#o####..........",
    "...........##########o##o##o##o##o#o#o#o#ooo###o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o###o###o######...........",
    "............######o#o##o##o##o##o##oo#ooo#ooooo#ooo#o#ooo#oooooo##o#o#ooo#ooo#ooo#ooo#o#o#o#o#o######............",
    ".............######o#o###o##o##o##o##o#o#o#ooo#o#o#o#o#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..............######o#o#o##o##o##o##o#ooooooooooooo#ooooooo#oo##ooooooooooooooooooo#o#o#o#o#o######..............",
    "................#######o###o#o##o##o##o##o#o#ooo##oo#ooo#ooo#####o#o#o#o#o#o#o#o###o###o#########................",
    ".................#######o#o#o#oo##o##o##o#ooo#ooooooo#ooooo###ooo#ooo#ooo#ooo#o#o#o#o#o########..................",
    "...................########o#o#o#o##o##o##oo#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    ".....................#########o#o#o#o#o##o##ooooooooooo#o##oooooooooooo#o#o#o#o#o###########.....................",
    ".......................############o###o###o###o###o#o#####o###o###o###o###o##############.......................",
    ".........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################..........................",
    "............................########################################################.............................",
    "...............................#################################################.................................",
    "....................................#####o#o#########################o#o####.....................................",
    ".....................................###o#o#####o#######o#####o#o#####o#o###.....................................",
    "....................................###o#o#####o#o#####o#o#####o#######o#o###....................................",
    "....................................####oo######o#######oo######oo######oo###....................................",
    ".....................................###############.##########o#o##########.....................................",
    ".....................................#######..#####..#######.###o###.#######.....................................",
    "......................................#####.....#.....#####..#######..#####......................................",
    "........................................#...............#.....#####.....#........................................",
    "................................................................#................................................"
  ] };

  const skin = { x: 40, y: 0, rows: [
    "...##...........................#...",
    "..#####........................###..",
    ".########.....................#####.",
    "###########..................#######",
    "#############...............###o####",
    "####o#o########.......#....###o#####",
    "#####o#o########.....###..###o#o####",
    ".###o#o#o#o########.########o#o####.",
    ".####o#o#o#o###############o#o#o###.",
    ".#####ooo#o#o#o#######o###o#o#o####.",
    ".####o#ooo#o#o#o#####o#o#o#o#o#####.",
    "..####o#ooooo#o#o#o#o#o#o#o#o#o####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..####o#ooooooo#o#o#o#o#o#o#o#o###..",
    "...####o#o#ooo#o#o#o#o#o###o#o####..",
    "...#####o#ooooooo#o#o#o#o#o#o#####..",
    "....###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "....####o#o#ooooo#o#o#o###o#o####...",
    ".....####o#ooo#ooo#o#o#o#o#o####....",
    ".....#####o#ooooooo#o#o###o####.....",
    ".....####o#o#o#o#o#o#o###o####......",
    "......####o#o#ooooo#o#o#o#o###......",
    "......###o#o#o#ooo#o#o###o#####.....",
    "......####o#o#ooooooo#o###o####.....",
    "......#####o#o#o#o#o#o#o#o#o###.....",
    ".......###o#o#o#o#ooo#o#o#o####.....",
    ".......####o#o#o#o#o#o#o###o####....",
    ".......###o#o#o#o#o###o#o#######....",
    ".......####o#o#o#########o######....",
    "......####o#o#o###########o#o####...",
    "......#####o#o######.############...",
    "......############.....##########...",
    ".......##########........#######....",
    "........########...........####.....",
    ".........####...............##......"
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=(frame%52)*PI/26;
    paint(onion);
    paint(skin,0,0,(x,y,c)=>dot(x+R(max(0,31-y)*(.14*sin(phase)+.065*sin(phase*3))),y,c));
    return canvas;
  };
})();
return onion_mono;
},
function(){
const cabbage_mono = (() => {
  // キャベツ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const head = { x: 4, y: 2, rows: [
    "...................................................##############................................................",
    "..............................................########################...........................................",
    "...........................................###############################.......................................",
    "........................................##################o#################.....................................",
    "......................................###########o#o#o#o#o#o#o#o#o#o##########...................................",
    "....................................########ooo#ooo#ooo#ooo#ooo#ooo#ooo########..................................",
    "...................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.................................",
    "...............................########oo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo####................................",
    "............................#########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####...............................",
    ".........................###########ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo####..............................",
    ".......................############o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######...........................",
    "......................########ooo#ooo#oooooooo###oooooooooooooooooooooooo#ooo#ooo#########.......................",
    "....................#######o#o#o#o###o###o#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##########.....................",
    "...................#####ooo#ooo#ooooooooo#o#ooooooo####oooooooooooooooooooooooo#oo###########....................",
    "..................#####o#o#o#o#o#ooo#ooo#ooo###o#ooo#oo######################o#o#o#o#o#o#######..................",
    "................######ooo#ooooooooooooooooooooo#oooooooooooooooooooooooooooo##ooo#ooo#ooo#######.................",
    "...............######o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#####................",
    "..............####o#ooo#ooooooooooooooooooooooooooo#oooooooooooooooooooooooooo##ooo#ooo#ooo#oo####...............",
    ".............####o#o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#####..............",
    "............####o#ooo#ooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooo##ooo#ooo#ooo#oo####.............",
    "...........####o#o#o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#####............",
    "..........####o#ooo#ooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooo#####oo#ooo#ooo#oo####...........",
    "..........###o#o#o#o#ooo#ooo###########ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###########o#o#o#o#o#####..........",
    ".........#####ooo#oooooooo#########o#####ooooo#oooooooooo#oooooooooooooooooo##############ooo#ooo#oo####.........",
    "........#####o#o#o#ooo############ooo######oooo####ooo#ooo#ooo#ooo#ooo#ooo#######o#o#########o#o#o#o####.........",
    ".......#####ooo#oooooo#######oooooooooooooo#oooo####ooooooooooooooooooo#oo####o#ooo#ooo######oo#ooo#o####........",
    ".......####o#o#o#ooo######oo#ooo#ooooooo#ooo#ooo######oo#ooo#ooo#ooo#o#o#####o#o#o#o#o#o#o#####o#o#o#o###........",
    "......####ooo#oooo######oooooooooooooooooooooooooo######ooo#ooooo#ooo#oo####o#ooo#ooo#ooo#o####oo#ooo#####.......",
    "......###o#o#o#oo####ooooooooooooooooooooo#ooooooo#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#o####.......",
    ".....####oo#oooo####ooo#o#o#o#o#oooooooooooooooooooooo#####oo#o#ooo#oo####o#ooo#ooo#ooo#ooo#o####oo#ooo####......",
    "....#####o#o#oo####ooo#o###o###o###ooooooooo#ooooooo#oo########o#o#o#####o#ooooo#o#o#o#o#o#o#o###o#o#o#o###......",
    "....####o#oooo####ooooo#o#o#o#o#o#o#ooooooooooooooooooooo#####ooo#o#####o#ooooooo#ooo#ooo#ooo#o###ooo#oo####.....",
    "...####o#o#o#####o#ooooooo#ooo#ooo###o#ooooooo#ooooooo#o#o#####o#o#####o#ooooooo#o#o#o#o#o#o#o#####o#o#o####.....",
    "...#####ooo#o###ooooooooooooooooooo#o#o#ooooooooooooooo#ooo##########oo#ooooooo#ooo#ooo#ooo#ooo##oo#ooo#o####....",
    "...####o#o#o###o#ooo#ooo#ooo#ooooooo###o#ooooooo#ooooo#o#o#o#########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..####ooo#ooo#ooooooooooooooooooooooooo#ooooooooooooo#ooo#oo######ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "..#####o#o#ooo#ooo#ooo#ooo#ooooooo#ooo###o#ooooooo#o#o#o###########o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..###oo#ooooooooooooooooooooooooooooooo#o#ooooooooo#o###############ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###...",
    ".####o#o#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo###o#ooooooo#########o#o####oo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".#####ooo#ooooooooooooooooooooooooooooooo#o#o##ooooo######ooo#ooo##oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####..",
    ".####o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo######ooooo##o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".###ooo#oooooooooooooooooooooooooooooooo##o#o####oooooo#ooo#ooo#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    ".####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o###o#ooooooo#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "####o#oooooooooooooooooooooooooooooo######o#o#ooo#ooooooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#######o###o#o#ooooooo#o#o#o#o#ooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####ooo#oooooooooooooooooooooooooo####o#ooo#o#o#ooooooooooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o###o#o#ooooooo#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#ooooooooooooooooooooooooo####oo#ooo#ooo#o#o#ooooooooooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "###o#o#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o###o#o#ooooo#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#oooooooooooooooooooooo###oo#ooo#ooo#o#o#ooo#ooooooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#o#o#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o###o#ooooooooooooo#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooooooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#ooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooooo#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooo#o#ooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#ooooooooooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooooooooooooooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#ooo#ooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####...",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####....",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.......",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.........",
    ".........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####..........",
    "...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "............####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...........",
    ".............####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "..............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.............",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...............",
    "..................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "...................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.................",
    "....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    ".....................#######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####...................",
    ".......................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".........................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.....................",
    "..........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "............................##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######........................",
    "..............................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........................",
    ".................................#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...........................",
    "...................................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............................",
    "......................................############ooo#ooo#ooo#ooo#ooo#oo###########..............................",
    ".........................................##############o#o#o#o#o#o##############.................................",
    "...........................................###################################...................................",
    "...............................................###########################.......................................",
    "...................................................###################..........................................."
  ] };

  const right = { x: 33, y: 30, rows: [
    ".........................................................................#####..........",
    "........................................................................#######.........",
    ".......................................................................#########........",
    "......................................................................#####o#####.......",
    "................................................................############o#####......",
    "..............................................................###########o#o#o#####.....",
    ".............................................................#############o###o#####....",
    "............................................................#######o#o#o#o#o#o#o####....",
    "...........................................................#####o###o###o###o###o####...",
    "..........................................................#####o#o#o#o#o#o#o#o#o#####...",
    ".........................................................#####o###o###o###o###o######...",
    ".........................................................####o#o#o#o#o#o#o#o#o#o#o####..",
    "........................................................####o###o###o###o###o###o#####..",
    ".......................................................####o#o#o#o#o#o#o#o#ooo#o#o####..",
    ".......................................................###o###o###o###o###o#o#o###o###..",
    "......................................................#####o#o#o#o#o#o#o#ooo#o#o#o#####.",
    ".....................................................#######o###o###o#o#o###o###o######.",
    ".....................................................####o#o#o#o#o#o#ooooo#ooo#o#o#####.",
    "....................................................######o###o###o#ooo###o#o#o###o####.",
    "...................................................####o#o#o#ooo#o#ooooo##oo#o#o#o#####.",
    "...................................................#####o###o#o#o#oooooo##o#o###o#####..",
    "..................................................#####o#o#ooo#ooooooooo###ooo#o#o####..",
    "................................................######o###o#o#o#oooooooo##o#o#o###o####.",
    "...............................................######o#o#ooo#ooooo#oooo##ooo#o#o#o#o####",
    "..............................................######o###o#o#o#ooo##oooo#####o###o#######",
    ".............................................####o#o#o#ooo#oooooo#ooooo####ooo#o#o#o####",
    "............................................######o#o#o#o#o#o#ooo#oooo####o#o#o###o#####",
    "...........................................####o#o#o#ooo#ooo#oooo#oooo###ooo#o#o#o#o####",
    "..........................................######o#o#o#o#o#o#o#ooooooooo#o#o#o###o#######",
    ".........................................####o#o#o#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o####",
    "........................................######o#o#o#o#o#o#o#oooo#ooooo##o#o###o###o#####",
    ".......................................####o#o#o#ooo#ooo#ooo#ooooooooo#o#ooo#o#o#o#o###.",
    "......................................######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o##oo######.",
    ".....................................####o#ooo#ooo#ooo#ooo#oooooooooo##ooo#o#ooooo#####.",
    "....................................######o#o#o#o#o#o#o#o#ooooooooooo#o#o#o##oooo#o###..",
    "....................................###o#o#o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooooooo#o####..",
    "...................................#####o###o#o#o#o#o#o#ooo#oooooooo##o#o#o#ooo#o#####..",
    "..................................#####o#o#ooo#ooo#ooo#ooo#oooooooo#oo#ooo#ooo#o#o###...",
    "..................................####o###o#o#o#o#o#o#ooo#o#ooooooo#o#o#ooooo#o######...",
    ".................................####o#o#ooo#ooo#ooo#ooo#ooooooooo#ooooooooo#o#o#####...",
    "................................####o###o#o#o#o#o#o#ooo#o#o#ooooooooooooooo#o###o####...",
    "................................#####o#o#o#ooo#ooo#ooo#ooo##oooooooooooooo#o#o#o#####...",
    "...............................#######o###o#o#o#o#ooooo#o#o#ooooooooo#o###o###o######...",
    "...............................####o#o#o#ooo#ooo#ooooooo#o#oooooo#oo#ooo#o#o#o#o#####...",
    "..............................##########o#o#ooo#o#ooooo#o##ooooo##o#o#o#o###o###o####...",
    "..............................###o#o#o#ooo#ooooooo#ooo#oo#ooooo##o#ooo#o#o#o#o#o####....",
    ".............................#####o###o#o#ooooo#o#ooooo##oooooo#o#o#o#o###o###o#####....",
    ".............................####o#o#ooo#ooooooo#ooooooo#ooooo#o#ooo#o#o#o#o#o#o####....",
    "............................####o###o#o#ooooo#o#o#ooo#o#oooooo##o#o#o###o###o#######....",
    "............................###o#o#o#o#ooooooo#ooooooo##ooooo##ooo#ooo#o#o#o#o#o###.....",
    "...........................###########ooooo#o#o#o#ooo##oooooo#o#o#ooooo###o###o####.....",
    "..........................#####o#o#o#ooooooo#ooo#oooo#oooooo#ooo#ooooo#o#o#o#o####......",
    "..........................######o###ooooo#o#o#o#o#ooo#ooooo###o#ooooo###o###o#####......",
    ".........................####o#o#o#ooooooo#ooo#ooooooooooo##oo#o#ooo#o#o#o#o#o####......",
    ".........................#####o###o#ooooo#o#o#o#o#ooooooo###o#o#ooo###o###o######.......",
    "........................#####o#o#o#o#ooo#ooo#ooo#oooooooo##o#ooooo#o#o#o#o#o#####.......",
    "........................####o###o#o#ooooo#o#o#o#oooooooo#oooooooo###o###o###o###........",
    ".......................####o#o#o#o#ooooooo#ooo#o#ooooooooooooooo#o#o#o#o#o#o####........",
    "......................####o#######o#ooo#o#o#o#o##oooooooooooooo###o###o###o####.........",
    "......................#####o#o#o#ooooooo#ooo#o##oooooooooo#o#o#o#o#o#o#o#o#####.........",
    ".....................#######o###o#o#ooo#o#o###ooooooo#o#o###o###o###o###o#####..........",
    ".....................####o#o#o#ooo#ooooooo###oooooo##ooo#o#o#o#o#o#o#o#o#o###...........",
    "....................######o###o#o#o#ooo#o###oooooo##oooo##o###o###o###o######...........",
    "...................####o#o#o#o#o#ooooooo###oooooo##ooooo#o#o#o#o#o#o#o#o####............",
    "..................######o###o###o#o#ooo###oooooo###ooo##o###o###o###o#######............",
    ".................####o#o#o#o#o#ooo#oooo#ooooooo##ooooo#o#o#o#o#o#o#o#o#####.............",
    "................######o###o###o###oooooooooooo#ooooo##o###o###o###o#######..............",
    "...............####o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o###...............",
    ".............#######o###o###o###o##ooooooooooooooo##o###o###o###o###o####...............",
    "............#####o#o#o#o#o#o#o#o##oooooooooooooo#o#o#o#o#o#o#o#o#o#o####................",
    "..........########o###o###o#####ooooooooooo###o###o###o###o###o###o####.................",
    ".......########o#o#o#o#o#o#o###oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o####..................",
    ".....###########o###o###o###oooooooooo##o###o###o###o###o###o###o####...................",
    "...########o#o#o#o#o#o#o##oooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "..########o###o###o#####ooooooooooo###o###o###o###o###o###o###o####.....................",
    ".######o#o#o#o#o#o####ooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o######......................",
    "####o###o###o###o##oooooooooooo#####o###o###o###o###o###o########.......................",
    "#####o#o#o#o#o#o##ooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................",
    ".#####o###o###o##oooooooooo###o###o###o###o###o###o###o#######..........................",
    "..#####o#o#o#o##oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...........................",
    "...#####o###o####ooooo##o###o###o###o###o###o###o###o######.............................",
    "....#######o#o#o##oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............................",
    ".....#########o#######o###o###o###o###o###o#############................................",
    ".......############o#o#o#o#o#o#o#o####################..................................",
    ".........##########################################.....................................",
    "............####################################........................................",
    "................####################....................................................",
    ".......................#######.........................................................."
  ] };

  const left = { x: 0, y: 32, rows: [
    "..........#####.........................................................................",
    ".........#######........................................................................",
    "........#########.......................................................................",
    ".......#####o#####......................................................................",
    "......#####o############................................................................",
    ".....#####o#o#o###########..............................................................",
    ".....####o#o#o#o###########.............................................................",
    "....####o#o#o#o#o#o#o#######............................................................",
    "...####o###o###o###o###o#####...........................................................",
    "...#####o#o#o#o#o#o#o#o#o#####..........................................................",
    "...####o#o#o#o#o#o#o#o#o#o#####.........................................................",
    "..####o#o#o#o#o#o#o#o#o#o#o####.........................................................",
    "..#####o###o###o###o###o###o####........................................................",
    "..####o#o#ooo#o#o#o#o#o#o#o#o####.......................................................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o###.......................................................",
    ".#####o#o#o#ooo#o#o#o#o#o#o#o#####......................................................",
    ".######o###o###o#o#o###o###o#######.....................................................",
    ".#####o#o#ooo#ooooo#o#o#o#o#o#o####.....................................................",
    ".####o#o#o#o#o###ooo#o#o#o#o#o#o####....................................................",
    ".#####o#o#o#oo##ooooo#o#ooo#o#o#o####...................................................",
    "..#####o###o#o##oooooo#o#o#o###o#####...................................................",
    "..####o#o#ooo###ooooooooo#ooo#o#o#####..................................................",
    ".####o#o#o#o#o##oooooooo#o#o#o#o#o######................................................",
    "####o#o#o#o#ooo##oooo#ooooo#ooo#o#o######...............................................",
    "#######o###o#####oooo##ooo#o#o#o###o######..............................................",
    "####o#o#o#ooo####ooooo#oooooo#ooo#o#o#o####.............................................",
    "###o#o#o#o#o#o####oooo#ooo#o#o#o#o#o#o#o####............................................",
    "####o#o#o#o#ooo###oooo#oooo#ooo#ooo#o#o#o####...........................................",
    "#######o###o#o#o#ooooooooo#o#o#o#o#o#o#o######..........................................",
    "####o#o#o#o#o#ooo#ooooo#ooooo#ooo#ooo#o#o#o####.........................................",
    "#####o#o#o#o#o#o##ooooo#oooo#o#o#o#o#o#o#o#o####........................................",
    ".###o#o#o#o#ooo#o#ooooooooo#ooo#ooo#ooo#o#o#o####.......................................",
    ".######oo##o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o######......................................",
    ".#####ooooo#o#ooo##oooooooooo#ooo#ooo#ooo#o#o#o####.....................................",
    "..###o#ooooo#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o####....................................",
    "..####o#ooooooo#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o###....................................",
    "..#####o#ooooo#o#o##oooooooo#ooo#o#o#o#o#o#o###o#####...................................",
    "...###o#o#ooo#ooo#oo#oooooooo#ooo#ooo#ooo#ooo#o#o#####..................................",
    "...####o#o#ooooo#o#o#ooooooo#o#ooo#o#o#o#o#o#o###o####..................................",
    "...#####o#o#ooooooooo#ooooooooo#ooo#ooo#ooo#ooo#o#o####.................................",
    "...####o###o#ooooooooooooooo#o#o#ooo#o#o#o#o#o#o###o####................................",
    "...#####o#o#o#oooooooooooooo##ooo#ooo#ooo#ooo#o#o#o#####................................",
    "...####o#o#o#o#o#o#ooooooooo#o#o#ooooo#o#o#o#o#o#o#o#####...............................",
    "...#####o#o#o#o#ooo#oo#oooooo#o#ooooooo#ooo#ooo#o#o#o####...............................",
    "...####o###o###o#o#o#o##ooooo##o#ooooo#o#ooo#o#o##########..............................",
    "....####o#o#o#o#o#ooo#o##ooooo#oo#ooo#ooooooo#ooo#o#o#o###..............................",
    "....###o#o#o#o#o#o#o#o#o#oooooo##o#ooo#o#ooooo#o#o#o#o#####.............................",
    "....####o#o#o#o#o#o#ooo#o#ooooo#ooooooo#ooooooo#ooo#o#o####.............................",
    "....#######o###o###o#o#o##oooooo#o#ooo#o#o#ooooo#o#o###o####............................",
    ".....###o#o#o#o#o#ooo#ooo##ooooo##ooooooo#ooooooo#o#o#o#o###............................",
    ".....####o#o#o#o#ooooo#o#o#oooooo##ooo#o#o#o#ooooo#o###o#####...........................",
    "......####o#o#o#o#ooooo#ooo#oooooo#oooo#ooo#ooooooo#o#o#o#####..........................",
    "......#####o###o###ooooo#o###ooooo#ooo#o#o#o#o#ooooo###o######..........................",
    "......####o#o#o#o#o#ooooo#oo##ooooooooooo#ooo#ooooooo#o#o#o####.........................",
    ".......####o#o#o#o#o#ooo#o#o###ooooooo#o#o#o#o#ooooo#o###o#o###.........................",
    ".......#####o#o#o#o#o#ooooo#o##oooooooo#ooo#ooo#ooo#o#o#o#o#####........................",
    "........###o###o###o###oooooooo#oooooooo#o#o#o#ooooo#o#o###o####........................",
    "........####o#o#o#o#o#o#ooooooooooooooo#o#ooo#ooooooo#o#o#o#o####.......................",
    ".........####o#o#o#o#o#o#oooooooooooooo##o#o#o#o#ooo#o#o###o#o####......................",
    ".........#####o#o#o#o#o#o#o#o#oooooooooo##o#ooo#ooooooo#o#o#o#####......................",
    "..........#####o###o###o###o###o#o#ooooooo###o#o#ooo#o#o###o#######.....................",
    "...........###o#o#o#o#o#o#o#o#o#ooo##oooooo###ooooooo#ooo#o#o#o####.....................",
    "...........####o#o#o#o#o#o#o#o#ooooo##oooooo###o#ooo#o#o#o#o#o#o####....................",
    "............####o#o#o#o#o#o#o#o#ooooo##oooooo###ooooooo#o#o#o#o#o####...................",
    "............#######o###o###o###o##oooo##oooooo###ooo#o#o###o###o######..................",
    ".............#####o#o#o#o#o#o#o#o#ooooo##ooooooo#oooo#ooo#o#o#o#o#o####.................",
    "..............#####o#o#o#o#o#o#o#o#oooooo#ooooooo#oooo#o#o#o#o#o#o#o####................",
    "...............###o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o####...............",
    "...............####o###o###o###o###o##ooooooooooooooo##o###o###o###o#######.............",
    "................####o#o#o#o#o#o#o#o#o#o#oooooooooooooo##o#o#o#o#o#o#o#o#####............",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo###o#o#o#o#o#o#o######..........",
    "..................####o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo###o#o#o#o#o#o#o########.......",
    "...................####o###o###o###o###o###o###o##oooooooooo###o###o###o###########.....",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooo##o#o#o#o#o#o#o########...",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooo###o#o#o#o#o#o########..",
    "......................######o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo####o#o#o#o#o#o######.",
    ".......................########o###o###o###o###o###o#####oooooooooooo##o###o###o###o####",
    ".........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo##o#o#o#o#o#o#####",
    "..........................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooo##o#o#o#o#o#####.",
    "...........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooo##o#o#o#o#####..",
    ".............................######o###o###o###o###o###o###o###o##ooooo####o###o#####...",
    "..............................########o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#######....",
    "................................###########o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#########.....",
    "..................................####################o#o#o#o#o#o#o#o############.......",
    ".....................................##########################################.........",
    "........................................####################################............",
    "....................................................####################................",
    "..........................................................#######......................."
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

  const { round:R, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const open=.5-.5*cos((frame%60)*PI/30);
    paint(head);
    paint(right,0,0,(x,y,c)=>dot(x+R((109-y)*.095*open),y+R(3*open),c));
    paint(left,0,0,(x,y,c)=>dot(x-R((109-y)*.08*open),y+R(2.5*open),c));
    return canvas;
  };
})();
return cabbage_mono;
},
function(){
const cucumber_mono = (() => {
  // きゅうり　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 1, y: 0, rows: [
    ".............................................................................................................##..........",
    "............................................................................................................######.......",
    "...........................................................................................................#########.....",
    "..........................................................................................................############...",
    ".........................................................................................................#####o########..",
    ".........................................................................................................####o#o#o######.",
    "........................................................................................................####o#ooo#o#o####",
    "........................................................................................................###o#ooo#o#o#####",
    ".......................................................................................................#######o###o#####.",
    "......................................................................................................#####o#o#o#o#o###..",
    "......................................................................................................####o#ooo#o#o####..",
    "...............................................................................................##########o#ooo#o#o####...",
    "............................................................................................##############o#o#o######....",
    ".........................................................................................##################o#o#o#####....",
    ".......................................................................................#######################o#####.....",
    ".....................................................................................########o#o#o#o#o#o#o#####o###......",
    "...................................................................................################################......",
    "..................................................................................#######o#o#o#o#o###o#o#o#o#o####.......",
    "................................................................................########o###o#o#o#####o#o###o######......",
    "..............................................................................#######o#o#o#ooo#ooo#####ooo#o#o#o####.....",
    "............................................................................############o#o#o#o#o#o#####o#o#o########....",
    "...........................................................................######o#o#o#o#ooo#o#o#o#o#####o#o#o#o#o###....",
    ".........................................................................#######o###o#o#o#o#o#o#o#o#o###o#o#o###o#####...",
    "........................................................................#####o#o#o#ooooooo#ooo#ooo#ooo#####o#o#o#o#####..",
    "......................................................................############o#o#o#o#o#o#o#o#o#o#o################..",
    "....................................................................#######o#o#o#o#ooooo#o#o#o#o#o#o#o#o###########o###..",
    "...................................................................#####o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.",
    ".................................................................######o#o#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o####.",
    "................................................................############o#o#o#o#o#o###o#o#o#o#######################.",
    "...............................................................######o#o#o#o#ooooooo#o#####o#o#o#o#o#ooo#o#o#o#o#o#o####.",
    ".............................................................#######o###o#o#o#o#o#o#o#o###o#o###o###o#######o###o###o###.",
    "............................................................#####o#o#o#ooooooooooo#ooo#o#o#o#o#o#o#o#######o#o#o#o#o####.",
    "..........................................................############o#o#o#o#o#o#o#o#o#o#o#############################.",
    ".........................................................######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####.",
    "........................................................########o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#######.",
    ".......................................................####o#o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o###..",
    ".....................................................###########o#o#o#o#o#o#o#o#o#o#o##################################..",
    "....................................................#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####..",
    "...................................................#####o###o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooo###o###o###o###o#####...",
    "..................................................#####o#o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#######o#o#o#o#o#o#o#o#o###....",
    "................................................###########oo#o#o#o#o#o#o#o#o#o######################################....",
    "...............................................######o#o#o####oooooooo#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o####.....",
    "..............................................######o###o#######o#o#o#o#o#o#o###o#ooo#######o###o#o#o###o###o######......",
    ".............................................####o#o#o#oooo###oooo#ooo#ooo#o#o#o#o###o###o#o#o#ooo#o#o#o#o#o#o####.......",
    "............................................##########o#o#o###o#o#o#o#o#o#o#################o#o#o#o##############........",
    "..........................................#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#ooo#ooo#o#o#o#o#o######.........",
    ".........................................#######o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o###o###o######..........",
    "........................................#####o#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o###o#o#ooo#ooo#o#o#o#o#o######...........",
    ".......................................###########o#o#o#o#o#o#o#o#o#o#################o#o#o#################.............",
    "......................................#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#########..............",
    ".....................................#######o###o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#o#o#o#o###o############................",
    "....................................#####o#o#o#ooooooooooo#ooo#ooo#o#o#o#####o#ooo#ooo#o#o#o###########..................",
    "...................................###########o#o#o#o#o#o#o#o#o#o#############o#o#o#################.....................",
    "..................................#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#########........................",
    ".................................#######o#o#o#o#o#o#ooo#o#o#o#o#o###o#######o#o#o###o##########..........................",
    "................................#####o#o#o#ooooooooo###ooo#ooo#o#o#o#o###o#ooo#o#o#o#o#######............................",
    "...............................#########o#o#o#o#o#o#####o#o#o#############o#o##############..............................",
    "..............................#####o#o#o#o#ooooooooo###o#o#o#o#o#o#o###o#ooo#o#o#o#######................................",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o###o######..................................",
    "............................#####o#o#o#ooooooooooo#ooo#ooo#o#o#o#o###o#ooo#o#o#o#####....................................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o###########o#o#############.....................................",
    "..........................#####o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o##oo#o#o#o#o#o####.......................................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o###o########........................................",
    "........................#####o#o#o#ooooooooooo#ooo#ooo#o#o#o#o##oo#o#o#o#o######.........................................",
    ".......................#########o#o#o###o#o#o#o#o#o#o###########o#o############..........................................",
    "......................#####o#o#o#o#o#####ooo#o#o#o#o#o#o#o#o##oo#o#o#o#o#####............................................",
    ".....................#######o#o#o#o#o###o#o#o#o#o#o#o###o#####o#o###o#######.............................................",
    ".....................####o#o#o#ooooooo#ooooooo#ooo#o#o#o#o##oo#o#o#o#o#####..............................................",
    "....................########o#o#o#o#o#o#o#o#o#o#o###########o#############...............................................",
    "...................####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o##oo#o#o#o#o#####................................................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o###o#######.................................................",
    ".................####o#ooo#ooooooooooooooo#ooooo#o#o#o##oo#o#o#o#o####...................................................",
    "................##########o#o#o#o#o#o#o#o#o#o###########o############....................................................",
    "...............####o#o#####ooooooooooo#o#o#o#######o##oo#o#o#o#o####.....................................................",
    "...............#####o#####o#o#o#o#o#o#o#o#o#o#########o#o###o######......................................................",
    "..............#####o#o#o#ooooooooooooo#ooo#o#o###o##oo#o#o#o#o####.......................................................",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#########o############........................................................",
    "............#####o#o#o#ooooooooooo#o#o#o#o#o#o#o##oo#o#o#o#o####.........................................................",
    "............####o###o#o#o#o#o#o#o#o#o#o#o###o#####o#o###o######..........................................................",
    "...........####o#o#ooooooooooooooo#ooo#ooo#o#o##oo#o#o#o#o####...........................................................",
    "..........########o#o#o#o#o#o#o#o#o#o#o#########o#############...........................................................",
    ".........####o#o#o#o#ooooooooooo#o#o#o#o#o#o###o#o#o#o#o#####............................................................",
    ".........###o###o#o#o#o#o#o#o#o#o#o#o###o#####o#o###o#######.............................................................",
    "........#####o#ooo#ooooooooooo#ooo#ooo#o#o###o#o#o#o#o#####..............................................................",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#######o#o###########...............................................................",
    ".......####o#o#o#ooooooooooo#o#o#o#o#o#o###o#o#o#o#o#####................................................................",
    "......######o#o#o#o#####o#o#o#o#o#o#o#####o#o###o#######.................................................................",
    ".....####o#o#o#oooo#####oo#ooo#ooo#o#o#o#o#o#o#o#o#####..................................................................",
    ".....#######o#o#o#o#####o#o#o#o#o#######o#o###########...................................................................",
    "....#####o#o#o#oooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o###....................................................................",
    "....####o##oo#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o###.....................................................................",
    "...####o#o####oooooooooooo#ooo#o#o#o#o#o#o#o#o#o####.....................................................................",
    "..##############o#o#o#o#o#o#o#o#######o############......................................................................",
    "..#####o#o####oooooooo#o#o#o#o#o#o###ooo#o#o#o####.......................................................................",
    ".#######o#o###o#o#o#o#o#o#o#o###o###o###o###o####........................................................................",
    ".####o#ooo#ooooooooooo#ooo#ooo#o###ooo#o#o#o####.........................................................................",
    ".#######o#o#o#o#o#o#o#o#o#o#ooo###o############..........................................................................",
    ".####o#o#ooooooooooo#o#o#o#o#####ooo#o#o#o####...........................................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o#####...........................................................................",
    "#####o#ooooooooooo#ooo#ooo#o####oo#o#o#o#####............................................................................",
    "######o#o#o#o#o#o#ooo#o#o#o#####o###########.............................................................................",
    "###o#o#ooooooooo#o###o#o#o###ooo#o#o#o#####..............................................................................",
    "####o#o#o#o#o#o#o#####o#o###o#o#o###o#####...............................................................................",
    "###ooo#ooooooooooo###o#oo##ooo#o#o#o#o###................................................................................",
    "########o#o#o#o#o#o#o#o###o#o############................................................................................",
    "#####o#o#ooooo#o#o#o#o###ooo#o#o#o#o####.................................................................................",
    "####o###o#o#o###o#o#o###o#o#o###o######..................................................................................",
    ".####o#o#o#o#o#o#o#oo##ooo#o#o#o#o####...................................................................................",
    ".####################################....................................................................................",
    ".####o#o#o#o#o#o#o###o#o#o#o#o#o####.....................................................................................",
    "..######o###o###o###o###o###o######......................................................................................",
    "..#####o#o#o#o#o###o#o#o#o#o#o####.......................................................................................",
    "...##############################........................................................................................",
    "....#####o#o#o#o#o#o#o#o#o#o####.........................................................................................",
    ".....#######o###o###o###o######..........................................................................................",
    "......#####o#o#o#o#o#o#o######...........................................................................................",
    ".......######################............................................................................................",
    "........####################.............................................................................................",
    ".........#################...............................................................................................",
    "...........############..................................................................................................",
    "..............######....................................................................................................."
  ] };

  const light = { x: 14, y: 30, rows: [
    "..................................................................oo.",
    ".................................................................oooo",
    "................................................................oooo.",
    "..............................................................ooooo..",
    ".............................................................ooooo...",
    "............................................................oooo.....",
    "..........................................................ooooo......",
    ".........................................................ooooo.......",
    "........................................................oooo.........",
    ".......................................................oooo..........",
    "........................................................oo...........",
    "....................................................o................",
    "..................................................oooo...............",
    ".................................................oooo................",
    "...............................................ooooo.................",
    "..............................................ooooo..................",
    ".............................................oooo....................",
    "...........................................ooooo.....................",
    "..........................................oooo.......................",
    ".........................................oooo........................",
    "........................................oooo.........................",
    "......................................ooooo..........................",
    ".....................................oooo............................",
    "....................................oooo.............................",
    "...................................oooo..............................",
    "..................................oooo...............................",
    ".................................oooo................................",
    "................................oooo.................................",
    "...............................oooo..................................",
    "..............................oooo...................................",
    ".............................ooo.....................................",
    "............................ooo......................................",
    "...........................ooo.......................................",
    "..........................oooo.......................................",
    ".........................oooo........................................",
    "........................ooo..........................................",
    ".......................ooo...........................................",
    "......................ooo............................................",
    ".....................ooo.............................................",
    "....................ooo..............................................",
    "...................oooo..............................................",
    "..................oooo...............................................",
    ".................oooo................................................",
    "................oooo.................................................",
    "...............oooo..................................................",
    "..............oooo...................................................",
    ".............oooo....................................................",
    ".............ooo.....................................................",
    "............ooo......................................................",
    "...........ooo.......................................................",
    "............o........................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....................................................................",
    ".....o...............................................................",
    "....ooo..............................................................",
    "...oooo..............................................................",
    "...ooo...............................................................",
    "..ooo................................................................",
    ".ooo.................................................................",
    "oooo.................................................................",
    "ooo..................................................................",
    ".o..................................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,a=sin(t*PI/26);
    const roll=R(1.6*a),lag=R(1.4*sin(t*PI/26-1));
    paint(fruit,0,0,(x,y,c)=>dot(x+R((60-y)*.055*a),y,c));
    paint(light,0,0,(x,y,c)=>dot(x+R((60-y)*.055*a)+roll+2,y+2+lag,c));
    return canvas;
  };
})();
return cucumber_mono;
},
function(){
const daikon_mono = (() => {
  // 大根　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const right = { x: 40, y: 0, rows: [
    ".............................##.........",
    "............####...........#####........",
    "...........###########...########.......",
    "..........########################......",
    ".........####################o#####.....",
    ".........###o#o#o#########o#o#o####.....",
    ".........####o#o#o#o#o#o#o#o#o#o####....",
    ".......#####ooo#ooo#ooo#ooo#ooo#####....",
    "....#########o#o#o#ooo#o#o#o#o#o#####...",
    "...#######o#o#o#o#ooooo#o#o#o#o#o####...",
    "..#######o#o#o#o#ooooo#o#o#o#o#o#o####..",
    ".#####o#ooo#ooo#ooooooo#ooo#ooo#oo####..",
    "###o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#####.",
    "####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#ooooo#o#o#o###o#o#o#o#o####",
    "####ooo#ooo#ooooooo#ooo##oo#ooo#ooo#####",
    "###o#o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o####",
    "####o#ooooo#o#ooo#o#o#o###o#o#o#o#o####.",
    "###o#o#ooo#o#ooo#o#o#o###o#o#o#o#o####..",
    "####ooo#ooo#ooooooo#ooo#ooo#ooo#o####...",
    "###o#o#ooooo#ooo#o#o#o###o#o#o#o####....",
    "####o#o#ooo#ooooo#o#o###o#o#o#o####.....",
    "###o#o#ooooo#ooo#o#o#o#o#o#o#o#####.....",
    "####ooo#ooooooooooo#o###ooo#oo####......",
    "###o#o#o#ooooooo#o#o###o#o#o#####.......",
    "####o#o#ooooooo#o#o#o#o#o#o#####........",
    "###o#o#o#ooooooo#o#o###o#o#####.........",
    "####ooo#ooooooo#ooo##oo#oo####..........",
    "###o#o#o#ooooooo#o#o#o#o#####...........",
    "####o#o#o#ooooo#o#o#o#o#o####...........",
    "###o#o#o#ooooooo#o###o#o####............",
    "####ooo#ooooooo#ooo#ooo#####............",
    "###o#o#o#o#ooo#o#o#o#o#o####............",
    "####o#o#o#ooooo#o#o#o#o####.............",
    "###o#o#o#o#ooo#o#o#o#o#####.............",
    "####ooo#ooo#ooo#ooo#ooo###..............",
    "###o#o#o#o#o#o#o#o#o#o####..............",
    "####o#o#o#o#o#o#o#o#o#####..............",
    "###o#o#o#o#o#o#o#o#o#o###...............",
    "####ooo#ooo#ooo#ooo#o####...............",
    ".######o#o#o#o#o#o#o#####...............",
    "..########o#o#o#o#o#o###................",
    "...##########o#o#o#o####................",
    ".....###########ooo####.................",
    "........###############.................",
    "...........###########..................",
    "...............######...................",
    "..................##...................."
  ] };

  const left = { x: -2, y: 21, rows: [
    "......................###.......................",
    "...................#######......................",
    "................############....................",
    "............##################..................",
    ".........###########o#o#o######.................",
    ".......##########o#o#o#o#o#######...............",
    "......########o#o#o#o#o#o#o#######..............",
    ".....########o###o###o###o###o######............",
    "....####o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "....####o#ooo#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".....####o#ooo###o###o###o###o###o########......",
    ".....###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    ".....###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#####..",
    "....#####o###o#ooo#ooo###o###o###o###o###o#####.",
    "....####o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####",
    "...####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o####",
    "..####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o####.",
    "..###o###o##oo#o#o###o#ooo#o#o###o###o###o#####.",
    ".#####o#o#ooooooooooooo#ooooooo#o#o#o#o#o#o####.",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.",
    "####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o###..",
    "#####o###o###o###o###o#ooo#ooo#ooo###o###o####..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...######o###o###o###o###o###o###o###o#######...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "..#######o###o###o###o###o###o###o###o######....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "...##############o###o###o###o###o###o#####.....",
    "....##################o#o#o#o#o#o#o#o#o####.....",
    ".....##########################o#o#o#o####......",
    "..........################################......",
    "..................#######################.......",
    "..........................##############........",
    "..................................#####........."
  ] };

  const middle = { x: 6, y: -1, rows: [
    ".....................##........................",
    "....................#####.........##...........",
    "...................########......####..........",
    "..................############.#######.........",
    "..........##.....#####oo###############........",
    ".........#######.####o#o#o#########o###........",
    "........############ooo#ooo#####ooo####........",
    ".......############o#o#o#o#o#o#o#o#o####.......",
    ".......###ooo#####ooo#ooo#ooo#ooo#oo####.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####o#ooo#ooo#oo##ooo#ooo#ooo#o####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####ooo#ooooooo#ooo#ooo##oo#ooo####......",
    ".....####o#o#ooooooo###o#o#o#####o#o#o###......",
    ".....####oo#ooooooooo#o#ooo#o###ooo#oo###......",
    ".....####o#o#oooooooo##o#o#o#####o#o#o####.....",
    "....####o#ooo#oooooo##ooo#ooo###o#ooo#####.....",
    "...####o#o#o#o#o#ooo#o#o#o#o#####o#o#o####.....",
    "...###o#ooo#ooo#oooo#oo#ooo#o###ooo#ooo###.....",
    "..###o#o#o#o#o#o#ooooooo#o#o#####o#o#o#####....",
    ".###o#ooo#ooo#ooo#ooooooo#ooo###o#ooo#o####....",
    "###o#o#o#o#o#o#o#o#ooooooo#o#####o#o#o#####....",
    ".####oo#ooo#ooo#ooo#ooooooo#####ooo#ooo####....",
    "..#####o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o####...",
    "...####oo#ooo#ooo#oooooooooo###oo#ooo#oo####...",
    "....#####o#o#o#o#o#o#ooooooo###o#o#o#o#o####...",
    ".....####oo#ooo#ooo#oooooooo####ooo#ooo#o###...",
    "......#####o#o#o#o#o#o#ooooo###o#o#o#o#o####...",
    ".......####oo#ooo#ooo#oooooo###oo#ooo#ooo####..",
    "........#####o#o#o#o#o#ooooo###o#o#o#o#o#####..",
    ".........####oo#ooo#ooo#oooo####ooo#ooo#oo###..",
    "..........#####o#o#o#o#o#oooo##o#o#o#o#o#o###..",
    "...........####oo#ooo#ooo#ooooooo#ooo#ooo#####.",
    "............#####o#o#o#o#ooooooo#o#o#o#o#o####.",
    ".............####oo#ooo#ooooooooooo#ooo#ooo###.",
    "..............#####o#o#o#o#ooooooo#o#o#o#o####.",
    "...............####oo#ooo#ooooooooooo#ooo#o####",
    "................#####o#o#o#o#ooooo#o#o#o#o#####",
    ".................####oo#ooo#ooooooo#ooo#ooo####",
    "..................#####o#o#o#ooooooo#o#o######.",
    "...................####oo#ooo#ooooooo########..",
    "....................#####o#o#o#oooo#########...",
    "......................###oo#ooo#oo########.....",
    ".......................####o#o##########.......",
    "........................#############..........",
    ".........................#########.............",
    "..........................######...............",
    "...........................##.................."
  ] };

  const root = { x: 24, y: 22, rows: [
    "................................####................................................................",
    "..........................################..........................................................",
    ".......................######################.......................................................",
    ".....................##########################.....................................................",
    "...................##########o#o#o#o#o#o#########...................................................",
    ".................########ooooooooooooooooooo#######.................................................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o######................................................",
    "..............######ooooo#ooo#ooo#ooo#ooo#ooo#oo#####...............................................",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............................................",
    "............#####oooooooooooooooooooooooooooooooooo#####............................................",
    "...........####o#o#ooooooo#o#ooo#ooo#ooo#o#o#o#o#o#o#####...........................................",
    "..........####ooo#ooooooooooooooooooooooooooo#ooo#ooo#####..........................................",
    ".........####o#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####.........................................",
    "........####oooooooooooooooooooooooooooooooooooooooooooo####........................................",
    ".......####o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####.......................................",
    ".......###ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oooo####......................................",
    "......###o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....................................",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooo###.....................................",
    "....#####ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................................",
    "....###oooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####...................................",
    "...####ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...................................",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..................................",
    "..#####ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "..###oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo###.................................",
    ".####ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####................................",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................................",
    ".####o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#####...............................",
    ".###o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooo####..............................",
    "#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o####..............................",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............................",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#####.............................",
    "###oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooooo###.............................",
    "###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o####............................",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo####............................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooo##ooooo#o#o####............................",
    "###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooooooooooo####...........................",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#ooooooo#o#o#####...........................",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo###...........................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o####..........................",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo####..........................",
    ".####o#o#o#o#o#o#o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooo#o#o####..........................",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........................",
    ".####o#o#o#o#o#o#o#ooooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#####.........................",
    ".####oooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........................",
    "..###o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.........................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.........................",
    "...####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####........................",
    "...####oo#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........................",
    "...####o#o#o#o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooo#o#o####........................",
    "....###oooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooo###........................",
    "....#####o#o#o#o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#####.......................",
    ".....###ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo####.......................",
    ".....####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o###.......................",
    "......###oooooooooooo#ooooooooooooooooooooooooooooooooooooooooooo#oooooooo###.......................",
    "......#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o#o####......................",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo####......................",
    "........###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o####......................",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......................",
    ".........####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#ooooooooooo#o#####.....................",
    "..........###oooooooooooooooooooooooooooo#ooooooooooooooooo#ooooooooooooooo####.....................",
    "..........#####o#o#o#o#o#ooooooooooooo###ooooooooooooooooooooooooooooooo#o#o###.....................",
    "...........####oooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooo###.....................",
    "............#####o#o#o#o#o#ooooooooo##oooooooooooooooooooooooooooooooooooo#o####....................",
    ".............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....................",
    "..............#####o#o#o#o#o#oooooo##ooooooooooooooooooooooooooooooooooooo#o####....................",
    "...............####oooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooo####...................",
    "................#####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#####...................",
    ".................####oooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo###...................",
    "..................#####o#o#o#o#o#oooooooooooooooooooooooooooooooooo##ooooooo#o####..................",
    "...................#####ooooooooooooooooooooooooooooooooooooooooooo#oooooooooo####..................",
    "....................#####o#o#o#o#o#o#oooooooooooooooooooooooooooo##ooooooooo#o#####.................",
    "......................####ooooooooooooooooooooooooooooooooooooooo#ooooooooooooo####.................",
    ".......................######o#o#o#o#o#o#ooooooooooooooooooooooo#ooooooooooooo#o###.................",
    "........................######oooooooooooooooooooooooooooooooooooooooooooooooooo####................",
    "..........................#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o####................",
    "...........................######oooooooooooooooooooooooooooooooooooooooooooooooo####...............",
    ".............................######o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooo#o###...............",
    "..............................#######ooooooooooooooooooooooooooooooooooooooooooooo####..............",
    "................................#######o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#####.............",
    "..................................#######ooooooooooooooooooooooooooooooooooooooooooo###.............",
    "....................................#########o#o#o#o#o#o#o#ooooooooooooooooooooooo#o####............",
    "......................................########ooooooooooooooooooooooooooooooooooooooo####...........",
    "........................................#########o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o####..........",
    "..........................................##########ooooooooooooooooooooooooooooooooooo#####........",
    ".............................................##########o#o#o#o#o#o#o#o#ooooooooooooo#o#o#####.......",
    "................................................#########ooooooooooooooo###oooooooooooooo######.....",
    "..................................................###########o#o#o#o#o#o#o#####ooooooo#o#o######....",
    ".....................................................##########oooooooooooooooo###oooooooooo#####...",
    "........................................................###########o#o#o#o#o#o#o#o#o#ooo#o#o#o####..",
    "...........................................................#########ooooooooooooooo#ooooooooooo####.",
    "..............................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "................................................................#########oooooooooooo#oooooooooo####",
    "...................................................................########o#o#o#o#o#o#o#o#o#o#o####",
    ".....................................................................########ooooooooooooooooooo####",
    "........................................................................#########o#o#o#o#o#o#o#o####",
    "..........................................................................########oooooooooooooo####",
    "............................................................................#########o#o#o#o#o#####.",
    "..............................................................................####################..",
    ".................................................................................################...",
    "...................................................................................#############....",
    ".......................................................................................#######......"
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=frame%52*PI/26;
    paint(right,0,0,(x,y,c)=>dot(x+R((40-y)*sin(a-2.3)*.15),y,c));
    paint(left,0,0,(x,y,c)=>dot(x+R((54-y)*sin(a)*.16),y+R(2*cos(a)),c));
    paint(middle,0,0,(x,y,c)=>dot(x+R((42-y)*sin(a-1.2)*.14),y,c));
    paint(root);
    return canvas;
  };
})();
return daikon_mono;
},
function(){
const eggplant_mono = (() => {
  // なす　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 15, y: 16, rows: [
    "......................###..................................................................................",
    ".................#############.............................................................................",
    "...............#################...........................................................................",
    ".............#####################.........................................................................",
    "............########################.......................................................................",
    "..........###########################......................................................................",
    ".........##############################....................................................................",
    "........################################...................................................................",
    ".......##################################..................................................................",
    "......####################################.................................................................",
    ".....#######################################...............................................................",
    "....#########################################..............................................................",
    "...###########################################.............................................................",
    "...############o#o#o#o#o#o#o#o##################...........................................................",
    "..##################o#o#o#o#o#o##################..........................................................",
    "..###########o#o#o#o#o#o#o#o#o#o#o#o##############.........................................................",
    ".#################o#o#o#o#o#o#o#o#o#################.......................................................",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.....................................................",
    ".###############o#o#o#o#o#o#o#o#o#o#o#o################....................................................",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..................................................",
    "##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.................................................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..............................................",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################...........................................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.......................................",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################....................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.................................",
    "##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..............................",
    "#######o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o######################...........................",
    "##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.........................",
    "#######o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#o####################.......................",
    "####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.....................",
    "#########o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooo#o#o#o#o#o#o##################...................",
    "########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.................",
    "#########o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###############................",
    ".###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################..............",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o############.............",
    ".#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############............",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o##########...........",
    ".#################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..........",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##########.........",
    "..####################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############........",
    "..###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o########.......",
    "..########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o########.....",
    "...###########################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o#o#######....",
    "....##############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo#o#o#o########...",
    "....####################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".....###########################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "......###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "......##################################################################o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "......#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".......#######################################################################o#o#o#o#o#o#o#o#o#o##########",
    ".......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "........##############o#o#########################################################o#o#o#o#o#o#o#o##########",
    "........#############o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".........###############o#############################################################o#o#o#o#o#o##########",
    ".........##############o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..........##############o#o#############################################################o#o#o#o#o##########",
    "..........###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "...........###############o#o#############################################################o#o#o#o##########",
    "............#############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "............################o###############################################################o#o#o##########",
    "............###############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".............###############o#o#############################################################o#o############",
    "..............###############ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "..............################o#o#############################################################o############",
    "...............################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "................################o#########################################################################.",
    "................#################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".................#################o#######################################################################.",
    "..................#################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..................##################o#####################################################################.",
    "...................################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo########..",
    "....................################o#o########################################################ooo#######..",
    ".....................################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo########..",
    ".....................#################o#o#o##################################################oooo#######...",
    "......................###################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo########...",
    ".......................###################o#o###############################################ooo#########...",
    "........................###################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########....",
    ".........................###################o#o###########################################oooo#########....",
    "..........................###################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo#########.....",
    "...........................###################o#o#o####################################oooo###########.....",
    "............................####################oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo############.....",
    ".............................#####################o#o#o#o###########################ooooo############......",
    "..............................#######################ooo#ooo###o#o#o#o#o#o#o#######ooooo############.......",
    "...............................#######################o#o#o#o#o#o###############oooooo#############........",
    "................................########################oo#ooo#ooo#ooo#ooo####ooooooo##############........",
    ".................................###########################o#o#o#o#o#o#o#o#ooooooo###############.........",
    "..................................###############################ooo#ooo#oooooooo################..........",
    "...................................######################################oooooo#################...........",
    "....................................######################################oo###################............",
    "......................................########################################################.............",
    ".......................................######################################################..............",
    ".........................................###################################################...............",
    "..........................................#################################################................",
    "............................................#############################################..................",
    "..............................................##########################################...................",
    "................................................######################################.....................",
    "...................................................################################........................",
    "......................................................###########################..........................",
    "..........................................................####################.............................",
    "..................................................................####....................................."
  ] };

  const cap = { x: 0, y: -1, rows: [
    "..............########........................................................",
    "............############......................................................",
    "..........################....................................................",
    "........####################..................................................",
    ".......#########ooo##########.................................................",
    "......#######o#o#o#o#o########................................................",
    ".....#####o#o#o#o#o#o#o#o######...............................................",
    "....#####o#o#o#o#o#o#o#o#o######..............................................",
    "...#####ooo#ooo#ooo#ooo#ooo######.............................................",
    "..#####o#o#o#o#o###o#o#o#o#o######............................................",
    ".#####o#o#o#o###########o#o#o######...........................................",
    "#####o#o#o###############o#o#o#####...........................................",
    "#####oo#o################oo#oo######..........................................",
    ".##########################o#o######..........................................",
    ".#########################o#o#o######.........................................",
    "..#########################o#o#o######........................................",
    "..##########.......#########ooo#o#####.....##########.........................",
    "...######............########o#o#######.###############.......................",
    "....####...............#######o#o########################.....................",
    ".....##................######o#o#o#########################...................",
    "........................#####oo#ooo#########################..................",
    ".........................######o#o############################................",
    ".........................#######o#########o#o##################...............",
    "..........................###############o#o#o#o################..............",
    ".........................############oooo#o#o#o#o#o##############.............",
    "........................#########ooooooooo#o###o###o##############............",
    ".......................#########ooooooooo#o#o#o#o#o#o#o############...........",
    "......................########oooooooo#o#o#o#o#o#o#o#o#o#o##########..........",
    ".....................########oooo#o#o#o#o#o#o########################.........",
    "....................########oooo###o###o##############################........",
    "...................########oooo#o#o#o#o#o##############################.......",
    "..................#######ooooo#o#o#o#o##################################......",
    "..................######ooooo#o#o#o#o####################################.....",
    ".................######ooooo###o###o######################################....",
    ".................#####ooooo#o#o#o#o########################################...",
    "................#######ooo#o#o#o#o##########################################..",
    "................########o#o#o#o#o############################################.",
    "................#######o###o###o##############################################",
    "...............#######o#o#o#o#o###################............###############.",
    "...............########o#o#o#o##################...................#########..",
    "...............#######o#o#o#o####################.......................###...",
    "...............########o###o#####################.............................",
    "...............#######o#o#o######################.............................",
    "...............######o#o#o#######################.............................",
    "...............#######o#o#o#######################............................",
    "...............########o##########################............................",
    "...............#######o#o#########################............................",
    "...............######o#o###########.###############...........................",
    "...............#######o###########...##############...........................",
    "................#######o##########....#############...........................",
    "................######o##########.......###########...........................",
    "................#################.........##########..........................",
    ".................################..........#########..........................",
    ".................###############............#######...........................",
    ".................##############...............####............................",
    "..................#############................##.............................",
    "..................#############...............................................",
    "...................###########................................................",
    "...................##########.................................................",
    "....................#########.................................................",
    "....................#########.................................................",
    ".....................#######..................................................",
    "......................#####...................................................",
    ".......................###....................................................",
    "........................#....................................................."
  ] };

  const shine = { x: 46, y: 40, rows: [
    "...o........................................................",
    ".ooooo......................................................",
    "ooooooo.....................................................",
    ".ooooo...oo.................................................",
    "...o....oooo................................................",
    ".......ooooooo..............................................",
    "........ooooooooo...........................................",
    ".........oooooooooo.........................................",
    "..........oooooooooooo......................................",
    "............ooooooooooooo...................................",
    "..............oooooooooooooo................................",
    "................oooooooooooooooo............................",
    "..................oooooooooooooooooo........................",
    ".....................ooooooooooooooooo......................",
    ".........................oooooooooooooooo...................",
    "............................ooooooooooooooo.................",
    "...............................oooooooooooooo...............",
    "...................................ooooooooooo..............",
    "......................................ooooooooo.............",
    "........................................oooooooo............",
    "...........................................oooo.............",
    "............................................oo..............",
    "............................................................",
    ".......................................................o....",
    "....................................................ooooooo.",
    "...................................................ooooooooo",
    "....................................................ooooooo.",
    ".......................................................o...."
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

  const { round:R, sin, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const wave=frame%56*PI/28,sway=sin(wave);
    function bend(part,dy=0){
      paint(part,0,0,(x,y,c)=>dot(x+R((24-y)*.059*sway),y+dy,c));
    }
    bend(fruit);
    bend(cap);
    bend(shine,R(3.6*cos(wave)));
    return canvas;
  };
})();
return eggplant_mono;
}
]);
