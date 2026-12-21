window.pixelBatch("1711-mono",[
function(){
const hairclip_mono = (() => {
  // ヘアピン　12fps・38コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const clasp = { x: 1, y: 17, rows: [
    ".....................................................................................................##########..........",
    ".................................................................................................################........",
    ".............................................................................................######################......",
    "..........................................................................................##########################.....",
    ".......................................................................................################o#o#o#########....",
    "....................................................................................################o###o###o#########...",
    ".................................................................................##############o#o#o#o#o#o#o#o#o#######..",
    "...............................................................................###############o#o#o###o###o###o########..",
    "............................................................................#############o#o#ooooooo#o#o#o#o#o#o#o######.",
    ".........................................................................###############o##oo#ooo#ooo###o###o###o#######.",
    ".......................................................................############o#o#o#ooooooooooo#o#o###o#o#o#o#o####.",
    "....................................................................##############o###o#o#o#o#o#o#o#####o#o###o###o######",
    ".................................................................##############o#o#ooooooooooooooo#o#ooooooo#o#o#o#o#####",
    "...............................................................#############o###o#ooo#ooo#ooo###o###o#o#ooo#####o########",
    ".............................................................############o#o#o#ooooooooooooo#o#o#o#o##oooooo###o#o#o#####",
    "..........................................................############o###o###o#o#o#o#o#o#o###o#######o#o#o###o###o######",
    "........................................................###########o#o#o#ooooooooooooooo#o#o#o#######o##oo###o#o#o#o####.",
    ".....................................................###########o###o###o#ooo#ooo#ooo###o#######################o#######.",
    "...................................................############o#o#o#ooooooooooooo#o#o#o#############o#o###o#o#o#o#####..",
    "................................................##############o###o#o#o#o#o#o#o###o###################o###o###o########..",
    "..............................................###########o#o#o#ooooooooooooooo#o#o###########.#####o#o#o#o###o#o######...",
    "............................................############o###o#ooo#ooo#ooo#o#o#############...#######o###o#######o#####...",
    ".........................................############o#o#o#ooooooooooooo#o#o#o#########.....#####o#o#o#o#####o#o#####....",
    ".......................................###########o###o###o#o#o#o#o#o#o###o##########......#######o###o#############.....",
    ".....................................##########o#o#o#o#ooooooooooooo#o#o##########........#####o#o#o#o#####o########.....",
    "...................................#############o###o#ooo#ooo#ooo###o##########..........#######o###o##############......",
    ".................................##########o#o#o#ooooooooooooo#o#o##########............#####o#o#o#o#####o#######........",
    "...............................###########o###o#o#o#o#o#o#o###o###########.............#######o###o#############.........",
    ".............................##########o#o#ooooooooooooooo#o#o#########..............######o#o#o#o#####o#######..........",
    "...........................#########o###o#ooo#ooo#ooo#o#o############...............####o###o###o#############...........",
    ".........................##########o#o#ooooooooooooooo#o#o########.................####o#o#o#o#o#####o#######............",
    ".......................###########o#o#o#o#o#o#o#o#o###o#########..................####o###o#######o#########.............",
    ".....................##########o#ooooooooooooooo#o#o#########....................####o#o#o#o#####o#o#######..............",
    "...................#########o##oo#ooo#ooo#ooo###o##########.....................####o###o#######o#########...............",
    ".................##########o#ooooooooooooo#o#o#o#########......................####o#o#o#oo####o#o#######................",
    "................##########o#o#o#o#o#o#o###o###o########.......................####o###o#o#####o########..................",
    "...............########o#ooooooooooo#o#o#o#o########........................#####o#o#o#oo####o#o######...................",
    ".............###########o#ooo#ooooooo###o#########.........................#####o###o#o#####o########....................",
    "............#######o#ooooooooooooooo#o#o########..........................#####o#o#o#o#####o#o######.....................",
    "..........########o###o#o#ooooooooo###o#######...........................#####o###o#o#####o########......................",
    ".........########o#ooooooooooooo#o#o########............................#####o#o#ooo#####o########.......................",
    "........########o#ooo#oooooooo##o#########............................######o###o#o#####o#######.........................",
    ".......######o#o#ooooooooooo#o#o#o######.............................######o#o#ooo###o#o#######..........................",
    "......########o#o#o#ooooo#o###o#######..............................######o###o#######o#######...........................",
    "......#####o#o#ooooooooo#o#o#o######...............................####o#o#o#oo####o#o#######............................",
    ".....#######o#ooo#oooo##o###o######...............................######o###o#######o#######.............................",
    ".....######o#ooooooooo#o#o#######...............................#####o#o#o#oo####o#o#######..............................",
    "....######o#o#oooooo##o########................................#######o###o#######o######................................",
    "...######o#ooooooo#o#o#o######................................#####o#o#oooo####o#o######.................................",
    "...#####o#ooooooo###o#######.................................#######o###o###o###o######..................................",
    "..#####o#ooooooo#o#o#o#####................................######o#o#ooo###o#o#o######...................................",
    "..######o#o#ooo###o######.................................########o#######o##########....................................",
    "..#####ooooooo#o#o#o####.................................####o#o#o#oo####o#o########.....................................",
    ".######oo#ooo###o#######................................####o###o#o#####o#########.......................................",
    ".####o#ooooo#o#o#o#####...............................#####o#o#o#oo####o#o#######........................................",
    ".#####o#o#o###o###o####..............................#####o###o#o#####o#########.........................................",
    "#####ooooooo#o#o#o####..............................#####o#o#o#oo####o#o#######..........................................",
    "######ooo#o#o###o#####............................######o###o#o#####o#########...........................................",
    "#####ooooooo#o#o#o####...........................######o#o#ooo#####o#o######.............................................",
    "######o#o#o###o#######..........................######o###o#o#####o########..............................................",
    "#####ooooo#o#o#o#o####........................#####o#o#o#ooo###o#o#o######...............................................",
    "######ooo###o###o#####.......................#######o###o#o#####o########................................................",
    "#####ooooo#o#o#o#o####......................#####o#o#o#oo####o#o########.................................................",
    "######o###o###o#######....................########o###o#######o########..................................................",
    "#####o#o#o#o#o#o#o####...................######o#o#ooo#####o#o#######....................................................",
    "########o###o###o######................#########o###o#######o#######.....................................................",
    "#####o#o#o#o#o#o#o#o####..............#####o#o#o#ooo#####o#o#######......................................................",
    ".#####o###o###o###o#####............######o###o#######o###o#######.......................................................",
    ".######o#o#o#o#o#o#o#o####.........######o#o#o#oo####o#o#o######.........................................................",
    ".#######o###o###o###o########...########o###o#o#####o##########..........................................................",
    "..#####o#o#o#o#o#o#o#o#o#############o#o#o#ooo#####o#o########...........................................................",
    "..########o###o###o###o###############o###o#o#####o#########.............................................................",
    "..#####o#o#o#o#o#o#o#o#o#o#########o#o#o#oo####o#o#o#######..............................................................",
    "...#####o###o###o###o###o###o###o###o###o#######o#########...............................................................",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#######................................................................",
    "....######o###o###o###o###o###o###o###########o#########.................................................................",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########...................................................................",
    ".....#######o###o###o###o###o###o#######o###o########....................................................................",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o########.....................................................................",
    ".......#######o###o###o###o###o#######o###o#######.......................................................................",
    ".......######o#o#o#o#o#o#o#o#o#####o#o#o#o#######........................................................................",
    "........########o###o###o###o#######o##########..........................................................................",
    ".........########o#o#o#o#o#o#o###o#o#o########...........................................................................",
    "..........########o###o###o###o###o##########............................................................................",
    "............#########o#o#o#o#o#o#o#########..............................................................................",
    ".............###########o###o############................................................................................",
    "..............##########################.................................................................................",
    "................######################...................................................................................",
    "...................#################.....................................................................................",
    ".....................###########........................................................................................."
  ] };

  const pin = { x: 18, y: 66, rows: [
    "........#######........",
    "......###########......",
    ".....#############.....",
    "....####ooooo#o####....",
    "...###oo#ooo#o#o####...",
    "..###oooooooooooo####..",
    ".####ooooooo#o#o######.",
    ".###ooooooo#ooo#o#o###.",
    "###o#oooo#####oo#######",
    "###ooooo##o####oo#o####",
    "###o#ooo#ooo###o#######",
    "###oooo###o#o###o#o####",
    "###o#ooo###o###o###o###",
    "###ooooo#######oo#oo###",
    "###o#o#o###########o###",
    ".###o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#####o####.",
    "..####o#o#o#o#o#o####..",
    "...############o####...",
    "....####o#o#ooo####....",
    ".....#############.....",
    "......###########......",
    "........#######........"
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
    const t=frame%38,snap=pulse(t,4,8,16,19)-.18*pulse(t,18,20,21,24);
    const x=89+R(5*snap),y=46+R(24*snap);
    paint(clasp);
    stroke(29,77,x,y,7);
    stroke(29,77,x,y,5,'o');
    stroke(29,80,x,y+3,2);
    stroke(29,80,x,y+3,0,'o');
    stroke(37,71,58,60+R(11*snap),0);
    paint(pin);
    return canvas;
  };
})();
return hairclip_mono;
},
function(){
const dentalfloss_mono = (() => {
  // デンタルフロス　12fps・50コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const lid = { x: 14, y: 2, rows: [
    "......................#################################################......................",
    "..................#########################################################..................",
    "...............###############################################################...............",
    ".............###################################################################.............",
    "............###########o#o#o#o#o#o###ooooooooooooooooooo###o#o#o#o#o#o###########............",
    "..........########ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#o########..........",
    ".........########o#o#o#o#############o###o###o###o###o###############o#o#o#o########.........",
    "........######o#ooo###################o#o#o#o#o#o#o#o#o##################oo#ooo######........",
    ".......######o#o#o#######ooo#ooo#oo####o###o###o###o###o##oo#ooo#ooo#######o#o#o######.......",
    "......#####oo#oo#####oooooooooooooo###o#o#o#o#o#o#o#o#o###oooooooooooooo######ooo######......",
    ".....######o#o#####ooo#ooo#ooo#ooo#########################ooo#ooo#ooo#ooo#####o#o######.....",
    ".....####oo#oo###ooooooooooooooooooo#####################ooooooooooooooooooo####ooo#####.....",
    "....#####o#o#####ooo#ooo#oo#######################################oo#ooo#ooo#####o#o#####....",
    "...#####o#oo###ooooooooo#############################################ooooooooo####ooo#####...",
    "...####o#o#####ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo#####o#o####...",
    "..######oo###oooooooo#####o#o#o#o#ooooooooooooooooooooooooooooooooo#####oooooooo####oo#####..",
    "..#####o#o###ooo#oo####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo###o#o#####..",
    "..####ooo###oooooo####ooo#ooooooooooooooooooooooooooooooooooooooooooo#oo###oooooo###o#o####..",
    ".####o#o###ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo###o#o####.",
    ".####oo####oooooo###o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo###oo#####.",
    ".####o#o##oo#ooo###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo##o#o####.",
    ".#####oo##oooooo##ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##oooooo###oo####.",
    "#####o#o###ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo###o#o#####",
    "####ooo##oooooo###o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo##o#o####",
    "#####o###ooo#oo##o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo###o#####",
    "####o#o##ooooo####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooo##ooo####",
    "#####o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#####",
    "####ooo##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o####",
    "#####o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#####",
    "####o#o##ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooo##ooo####",
    "#####o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#####",
    "####ooo##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o####",
    "#####o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#####",
    "####o#o##ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooo##ooo####",
    "#####o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#####",
    "####ooo##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o####",
    "#####o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#####",
    "####o#o##ooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooo##ooo####",
    "#####o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#####",
    "####ooo##ooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooo##o#o####",
    "#####o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#####",
    "####o#o##oooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##oooooo##ooo####",
    "#####o###o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o###o#####",
    "####ooo###ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo##oo#o####",
    "#####o#o##oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo##o#o#####",
    "####o#oo##oooooo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooo###ooo####",
    "#####o#o###ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo###o#o#####",
    "####ooo#o##ooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##ooo#o####",
    ".####o#o#####ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#####o#o####.",
    ".#####ooo###ooooooo####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooooooo##oo#oo####.",
    ".####o#o#o###o#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#o###o#o#o####.",
    ".####oo#ooo###oooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooo###o#ooo#####.",
    "..#####o#o#o###o#ooo#ooo#############################################ooo#ooo#o###o#o#o#####..",
    "..####ooo#ooo###ooooooooooo#######################################ooooooooooo###o#ooo#o####..",
    "..#####o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#####..",
    "...#####ooo#ooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#ooo#oo####...",
    "...######o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o######...",
    "....######ooo#ooo#######ooooooooooooooooooooooooooooooooooooooooooooo######oo#ooo#oo#####....",
    ".....####o#o#o#o#o#o#####################################################o#o#o#o#o#o####.....",
    ".....#####o#ooo#ooo#ooo##############################################oo#ooo#ooo#ooo#####.....",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".......#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######.......",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    ".........#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######.........",
    "..........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..........",
    "............##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########............",
    ".............###################################################################.............",
    "...............###############################################################...............",
    "..................#########################################################..................",
    "......................#################################################......................"
  ] };

  const holder = { x: 9, y: 31, rows: [
    "........................................................................################...............",
    ".......................................................................##################..............",
    "......................................................................####################.............",
    ".............###########################################################o#o#o#o#o#o#o#o####............",
    "..........###############################################################o#o#o#o#o#o#o#######..........",
    "........################################################################o#ooooooooooo#o########........",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o###o######.......",
    "......####o#o#o#########################################################o#o#o#o#o#o#o#o###o#o####......",
    ".....####o#oo############################################################o#o#o#o#o#o#o#####ooo####.....",
    "....####o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#######o#o####....",
    "...####o#o###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o##oo###o#o####...",
    "...###o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o###o#o###o#o###...",
    "..###o#oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o##########oooo###ooo###..",
    "..####o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o###########ooo#o###o####..",
    "..###o#o##oooooooooooooooooooo###########ooooooooooooooooooooooooooo###o#o#o#o###o####ooooooo##o#o###..",
    ".###o#o###ooo#ooo#ooo#ooo#oo###############oo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o###o#ooo#ooo#ooo###o#o###.",
    ".###oo###oooooooooooooooooo####o#o#o#o#o####oooooooooooooooooooooooo###o#o#o#o##oooooooooooooo##oo####.",
    ".###o#o##oo#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#ooo#o###########ooo#ooo#ooo#oo##o#o###.",
    ".####o###ooooooooooooooooo###o###o###o###o###ooooooooooooooooooooooooo#########ooooooooooooooo###o####.",
    ".###o#o###ooo#ooo#ooo#ooo#####################ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo###o#o###.",
    ".###oo#o##ooooooooooooooooo##o#o#o#o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooo##ooo####.",
    ".###o#o###o#ooo#ooo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o###.",
    ".####o#o###ooooooooooooooooo###############ooooooooooooooooooooooooooooooooooooooooooooooooo###o#o####.",
    ".#####o#o###o#ooo#ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####.",
    ".####o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooo####.",
    "######o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o######",
    "#######o#o#o###############################################################################o#o#o#######",
    "####o###o#o#o#o#########################################################################o#o#o#o###o####",
    "#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####",
    "######oo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oo######",
    "######o#o#####################################################################################o#o######",
    "######ooooooo#############################################################################ooooooo######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######oooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooo######",
    "######o#o#o#o#o#o#ooooooooooo#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######oooooooooooooooooooooooooooooooo#o#o#o#ooooooooooooo#o#o#o#oooooooooooooooooooooooooooooooo######",
    "######o#o#o#o#ooooooooo#o#o#o#o#o#o#o###o##oooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######oooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooo######",
    "######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###ooooooooo#o#o#o#o#ooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######oooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooo######",
    "######o#o#o#ooooo#o#o#o#o#o#o#o#o###ooooo#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######oooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooooooo######",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o##oo#ooo#ooo#ooo#ooo#o#o#o######",
    "######oooooooooooooooooooooooo#o#ooooooooooooooo#o#o#o#ooooooooooooooo#o#oooooooooooooooooooooooo######",
    "######ooo#ooooooo#ooo#ooo#ooo###ooooo#ooo#ooo###o###o###o##oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o######",
    "######oooooooooooooooooooooo#o#ooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooo#o#oooooooooooooooooooooo######",
    "######o#ooooooo#ooo#ooo#ooo###o#ooo#ooo#o#o###o#ooo#ooo###o###o#ooo#ooo###o#ooo#ooo#ooo#ooo#o#o#o######",
    "######oooooooooooooooooooooo#o#ooooooooo#o#o#oooooo#oooooo#o#o#ooooooooo#o#oooooooooooooooooooooo######",
    "######ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#o#o##oo#oo#######oo#ooo###o#ooo#ooo##oo#ooo#ooo#ooo#o#o#o#o######",
    "######oooooooooooooooooooooo#ooooooooooo#oooooo####o####oooooo#ooooooooooo#oooooooooooooooooooooo######",
    "######o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo###o#ooo#########ooo#ooo##oo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o######",
    "######oooooooooooooooooooooo#ooooooooo#o#oooooo##o#o#o##oooooo#o#ooooooooo#oooooooooooooooooooooo######",
    "######ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo###o#ooo###o###o#####ooo###o#ooo#ooo###o#ooo#ooo#ooo#o#o#o#o######",
    "######oooooooooooooooooooooo#ooooo#ooo#o#oooooo##o#o#o##oooooo#o#ooooooooo#oooooooooooooooooooooo######",
    "######o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#########ooo#ooo##oo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o######",
    "######oooooooooooooooooooooo#oooooooooooooooooo####o####oooooo#ooooooooooo#oooooooooooooooooooooo######",
    "######ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o#ooo#ooo#oo#######oo#ooo###o#ooo#ooo##oo#ooo#ooo#ooo#o#o#o#o######",
    "######oooooooooooooooooooooo#o#oooooooooooooooooooo#oooooooo#o#ooooooooo#o#oooooooooooooooooooooo######",
    "######o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo###o#ooo#ooo#ooo#ooo#o#o#o######",
    "######oooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooo######",
    "######o#o#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#o######",
    "######oooooooooooooooooooooooo#o#ooooo#ooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooo######",
    "########ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#o#o##oo#ooo#ooo#ooo#ooo#o#o###o####",
    "#######ooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooo#######",
    "####o###o#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o##oo#ooo#ooo#ooo#ooo#o#o#o###o####",
    "########oooooooooooooooooooooooooo#o#ooooooooo#ooo#ooo#ooooooooooo#o#oooooooooooooooooooooooooo########",
    ".#######o#o#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o##oo#ooo#ooo#ooo#ooo#ooo#o#o#######.",
    ".####o###ooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooo###o####.",
    ".#####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo###o##oo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#####.",
    ".#########oooooooooooooooooooooooooooo#o#o#o#ooooooooooooo#o#o#o#oooooooooooooooooooooooooooo#########.",
    "..####o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o##########..",
    "..#####o####oooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#oooo####o#####..",
    "...#####o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o#####...",
    "...######o####oooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooo####o######...",
    "....######o#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#######o####....",
    "....#####o#o######oooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#oooooooo######o#o#####....",
    ".....#####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.....",
    "......#####o#o#o#####################o#ooo#ooo#ooo#ooo#ooo#ooo#########################o#o#o#####......",
    ".......#######o###o###############################################################o###o#########.......",
    "........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    ".........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........",
    "..........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..........",
    "............###############################################################################............",
    "..............###########################################################################..............",
    "................#######################################################################................",
    "....................###############################################################...................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 15, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%50,pull=pulse(t,1,17,22,38),slack=pulse(t,22,29,31,43);
    paint(lid);
    paint(holder);
    for(const radius of [3,1]){
      let last=49;
      for(let x=41;x<=82;x++){
        const p=(x-41)/41;
        const y=49-R(7*p+(2+21*pull-9*slack)*sin(p*PI));
        stroke(x-1,last,x,y,radius,radius===3?'#':'o');
        last=y;
      }
    }
    stroke(81,40,86,40,2);
    stroke(81,39,86,39,1,'o');
    return canvas;
  };
})();
return dentalfloss_mono;
},
function(){
const powdercompact_mono = (() => {
  // コンパクトパウダー　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const lid = { x: 12, y: 2, rows: [
    ".......................................###################.......................................",
    "...................................###########################...................................",
    "...............................###################################...............................",
    ".............................#######################################.............................",
    "..........................#############o#o#ooo#ooo#ooo#o#o#############..........................",
    "........................############oooooooooooooooooooooooooo###########........................",
    "......................###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########......................",
    ".....................#########ooooooooooooo#o#o#o#o#o#ooooooooooooo#########.....................",
    "...................########ooo#ooo#ooo#o#o#############o#o#ooo#ooo#ooo########...................",
    "..................#######oooooooooo#o#######################ooo#ooooooo########..................",
    ".................######o#ooo#ooo#o#########o#o#o#o#o#o#########o#ooo#ooo#o######.................",
    "...............#######ooooooo#o######oooooo#o#o#o#o#o#oooooo######o#ooo#o#o#######...............",
    "..............#######o#ooo#o#######o#o###o###o###o###o###o#o#o#######o#o#o#o#######..............",
    ".............#######ooooooo#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#ooo#oo######.............",
    "............#######o#ooo#o###o#o#################################o#o###o#o#o#o#######............",
    "...........#####o#ooooo####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o#o#o#o#####...........",
    "..........#####o#o#ooo#####o#o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#####..........",
    ".........#####o#ooooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###ooo#ooo#####.........",
    "........#####o#o#ooo###o#################################################o###o#o#o#o#####........",
    "........######ooo#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o######........",
    ".......######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o######.......",
    "......######ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo#####......",
    "......#####o#ooo###o#############################################################o#o#o#####......",
    ".....#####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.....",
    "....#####o#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#####....",
    "....####oooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o####....",
    "...######ooo#o#####################################################################o#o#o######...",
    "...#####ooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####...",
    "...####ooo#o###o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o####...",
    "..####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo####..",
    "..#####o#o#############################################################################o#o#####..",
    ".#####ooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####.",
    ".####o#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o####.",
    ".####ooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####.",
    ".####ooo#o#############################################################################o#o#o####.",
    "######ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#####",
    "####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####",
    "#####ooo#################################################################################o#o#####",
    "####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####",
    "#####o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#####",
    "####ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####",
    "#####o#o#################################################################################o#o#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####",
    "#####o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#####",
    "####ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####",
    "#####o#o#################################################################################o#o#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####",
    "#####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#####",
    "#####oo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo######",
    ".####o#o#o#############################################################################o#o#o####.",
    ".#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####.",
    ".####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o####.",
    ".#####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#####.",
    "..#####o#o#############################################################################o#o#####..",
    "..####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####..",
    "...####o#o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o####...",
    "...#####ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oo####...",
    "...######o#o#o#####################################################################o#o#o######...",
    "....####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o####....",
    "....#####o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#####....",
    ".....#####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#####.....",
    "......#####o#o#o#################################################################o#o#o#####......",
    "......######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######......",
    ".......######o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o######.......",
    "........#####oo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo######........",
    "........#####o#o#o#o#########################################################o#o#o#o#####........",
    ".........#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####.........",
    "..........#####o#o#o#o#######o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#####..........",
    "...........#####ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#o#####...........",
    "............#######o#o#o#o#############################################o#o#o#o#######............",
    ".............#######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######.............",
    "..............#######o#o#o#o#########o###o###o###o###o###o###o#######o#o#o#o#######..............",
    "...............#######o#ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#######o#ooo#ooo#######...............",
    ".................######o#o#o#o#o#o#############################o#o#o#o#o#o######.................",
    "..................########o#o#o#o#o#o#######################o#o#o#o#o#o########..................",
    "...................########o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o########...................",
    ".....................########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########.....................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########......................",
    "........................############o#o#o#o#o#o#o#o#o#o#o#o#o############........................",
    "..........................#############o#o#o#o#o#o#o#o#o#o#############..........................",
    ".............................#######################################.............................",
    "...............................###################################...............................",
    "...................................###########################...................................",
    ".......................................###################......................................."
  ] };

  const mirror = { x: 26, y: 16, rows: [
    "..............................ooooooooo..............................",
    ".........................+ooooooooooooo+++++.........................",
    ".....................+++++ooooooooooooo+++++oooo.....................",
    "...................++++++ooooooooooooo+++++oooo+++...................",
    ".................+++++++ooooooooooooo+++++oooo++++++.................",
    "...............++++++++ooooooooooooo+++++oooo+++++++++...............",
    ".............++++++++++ooooooooooooo+++++oooo+++++++++++.............",
    "............++++++++++ooooooooooooo+++++oooo+++++++++++++............",
    "...........++++++++++ooooooooooooo+++++oooo+++++++++++++++...........",
    ".........+++++++++++ooooooooooooo+++++oooo++++++++++++++++++.........",
    "........+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++........",
    ".......++++++++++++ooooooooooooo+++++oooo+++++++++++++++++++++.......",
    ".......+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++.......",
    "......+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++......",
    ".....+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++.....",
    "....++++++++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++....",
    "....+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++....",
    "...+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++...",
    "...++++++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++...",
    "..+++++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++..",
    "..++++++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++..",
    "..+++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++..",
    ".+++++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++++.",
    ".++++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++.",
    ".++++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++.",
    ".+++++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++.",
    ".++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++.",
    ".+++++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++.",
    "++++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++",
    ".++++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++.",
    ".+++ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++++.",
    ".++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++.",
    ".++ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++.",
    ".+ooooooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++++++.",
    ".ooooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++.",
    "..ooooooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++..",
    "..oooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++++++++..",
    "..oooooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++++++++..",
    "...oooooooo+++++oooo++++++++++++++++++++++++++++++++++++++++++++++...",
    "...ooooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++++...",
    "....ooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++++....",
    "....ooooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++++....",
    ".....ooo+++++oooo+++++++++++++++++++++++++++++++++++++++++++++++.....",
    "......o+++++oooo+++++++++++++++++++++++++++++++++++++++++++++++......",
    ".......++++oooo+++++++++++++++++++++++++++++++++++++++++++++++.......",
    ".......++++oooo+++++++++++++++++++++++++++++++++++++++++++++++.......",
    "........++oooo+++++++++++++++++++++++++++++++++++++++++++++++........",
    ".........oooo+++++++++++++++++++++++++++++++++++++++++++++++.........",
    "...........o++++++++++++++++++++++++++++++++++++++++++++++...........",
    "............+++++++++++++++++++++++++++++++++++++++++++++............",
    ".............+++++++++++++++++++++++++++++++++++++++++++.............",
    "...............+++++++++++++++++++++++++++++++++++++++...............",
    ".................+++++++++++++++++++++++++++++++++++.................",
    "...................+++++++++++++++++++++++++++++++...................",
    ".....................+++++++++++++++++++++++++++.....................",
    ".........................+++++++++++++++++++.........................",
    "..............................+++++++++.............................."
  ] };

  const compact = { x: 5, y: 54, rows: [
    "...................................................#########...................................................",
    "........................................###############################........................................",
    "...................................#########################################...................................",
    "..............................###################################################..............................",
    "...........................###################ooo#ooo#ooo#ooo#ooo###################...........................",
    "........................##############ooooooooooooooooooooooooooooooooooo##############........................",
    ".....................###########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#############.....................",
    "...................##########ooooooooooooooooooo##############oo#ooooooooooooooo############...................",
    ".................#########ooo#ooo#ooo#o#################################o#ooo#o#o#o###########.................",
    "...............########ooooooooooo###############o#o#o###o#o#o##############oo#ooo#ooo##########...............",
    ".............#######ooo#ooo#o#o#################################################o#o#o#o#o#########.............",
    "............######oooooooooo#######o###################o###################o#######o#ooo#ooo#######............",
    "..........######o#ooo#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o########..........",
    ".........######ooooooo##############ooooooooooooooooooooooooooooooooooooooo#############oo#ooo#o######.........",
    "........#####oo#ooo#o#############o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o######........",
    ".......#####ooooooo####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#####ooo#oo#####.......",
    "......#####oo#o#o###########o#o#ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###########o#o#o######......",
    ".....#####oooo#o###o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o###ooo#oo#####.....",
    "....#####oo#o#o#########o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o######....",
    "...#####oooo#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooo###o###ooo#oo#####...",
    "...####oo#o#o#######o#o#ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####...",
    "..####oooo#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###ooo#oo####..",
    ".#####o#o#o#######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.",
    ".####ooo#oo##o###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo###o###ooo#o####.",
    ".#####ooo#######o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#####.",
    "####oooooo###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#ooo#####",
    "####ooo#o#######o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####",
    "####oooo#o#####ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#oo####",
    "####o#o#o#######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####",
    "####oooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#ooo#####",
    "####ooo#o#######o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####",
    "####oooo#o###o##oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###ooo#oo####",
    "######ooo#######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o######",
    "#####ooooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o##oo#ooo#####",
    "######o#o#o#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o######",
    "######oo#ooo###o###ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#ooo#######",
    "#######oo#o#o#######ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#oo#######",
    "###o###ooo#ooo###o###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o###o#ooooo###o###",
    "########ooo#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###o####",
    "###o#####ooo#ooo###o#####ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o###o#ooo#o####oo###",
    "####o#####o#o#o#o###########o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#####o####",
    "#####o#####ooo#ooo#####o#####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#####o####oo#ooo#o####oooo###",
    "############o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o#o#o#o#####o#o####",
    ".####o#o#o###ooo#ooo#oo############o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#############ooo#ooooo###ooo#ooo##.",
    ".###o###o#o###oo##o#o#o#o###############o###o#o#o#o#o#o#o#o#o#o#o###o#################o#o#o#o##oo#####o#o#o###.",
    ".####o#o#ooooooooo#ooo#ooo#o#######o###########o#o#o#o#o#o#o#o#o###########o#######ooo#ooo#o#ooo###o#oooooo###.",
    "..########o#o#o#oooo##o#o#o#o#o#################################################o#o#o#o#o###oo########o#o#o##..",
    "..###o#o#oooooooooooo####ooo#ooo#oo##############o#o#o###o#o#o###############ooo#ooo#oo##ooo#####o###ooo#o###..",
    "...#####o#o#o#o#o#ooo#oo####o#o#o#o#o#o#################################o#o#o#o#o#o####ooo############o#o###...",
    "....###o#oooooooooooooooooo####ooo#ooo#ooo#ooo#oo##############ooo#ooo#ooo#ooo#oo###oooo###o#o#o#o#o#o#oo##....",
    "....######o#o#o#o#ooooo#ooo#oo######o#o#o#o#o#####################o#o#o#o#o######oooo######################....",
    ".....####o#oooooooooooooooooooooo########ooo######################oo#oo#######oooo###o###o###o###o###oo###.....",
    "......######o#o#o#ooooooo#ooo#ooo#oooo##########ooooo#o#o#o#o############ooooo######################o####......",
    ".......###oo#ooooooooooooooooooooooooooooooo##oooooooooooooooooo###oooooo####o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........####o###o#ooooooooooooo#ooo#ooo#ooo###o#ooo#o#o#o#o#o##########################################........",
    "..........###ooo#ooooooooooooooo#ooooooooo#o##oooooooooooooo#o#####o#o#o#o#o#o#o#o#o#o###o###o#o#o###..........",
    "...........#####o##oooooooooooo#o#ooooooo#o###o#ooooo#o#o#o#o#######o#o#####################o#######...........",
    ".............####o#o#ooooooooo#ooooooooo#o#o##oooo#ooooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "..............#####o###oooooooo#o#o#ooo#o#o###o#ooo#o#o#o#o#o#######o#o##########################..............",
    "................#####ooo#ooooooo#ooooooo#o#o###ooooooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#######................",
    "..................######oo##ooo#o#ooooooo#o#o#####################o#o#o#############o########..................",
    "....................########oo#o#ooooooo#o#o#o###################o#o#o#o#o#o#o#o#o#########....................",
    ".......................#########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.......................",
    "..........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..........................",
    ".............................###################o###o###o###o###o#################.............................",
    "..................................###########################################..................................",
    ".......................................#################################.......................................",
    "................................................###############................................................"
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56,swing=pulse(t,2,18,22,42),h=1-.17*swing;
    stretch(lid,60,64,1,h);
    resize(mirror,60,64,1,h,(x,y,c,X,Y)=>{
      const shine=t<31&&abs(X-60+R((Y-60)*.65)-R((1.5*t-29)*2.27))<=5;
      dot(X,Y,shine?'o':c==='+'?shade(X,Y,x+y<120?4:6):c);
    });
    paint(compact);
    return canvas;
  };
})();
return powdercompact_mono;
},
function(){
const makeupbrush_mono = (() => {
  // メイクブラシ　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const grip = { x: -2, y: 40, rows: [
    "........................................................#..............................",
    "......................................................#####............................",
    ".....................................................#######...........................",
    "....................................................#########..........................",
    "...................................................###########.........................",
    "..................................................######oo######.......................",
    ".................................................######o#o#######......................",
    "................................................######ooo#oo######.....................",
    "...............................................######o#o#o#o#######....................",
    "..............................................######ooooooo#oo######...................",
    ".............................................######ooooooo#o#o#######..................",
    "............................................######ooooooooooo#oo######.................",
    "...........................................######ooooooooooo#o#o#######................",
    "..........................................######ooooooooooooooo#oo######...............",
    ".........................................######ooooooooooooooooo#o#######..............",
    "........................................######ooooooooooooooooooo#oo######.............",
    ".......................................######ooooooooooooooooo#o#o#o#######............",
    "......................................######ooooooooooooooooooo#ooo#ooo######..........",
    ".....................................######ooooooooooooooooo#o#o#o#o#o#o######.........",
    "....................................######ooooooooooooooooooo#ooo#ooo#ooo######........",
    "...................................######ooooooooooooooooo#o#o#o#o#o#o#o#o######.......",
    "..................................######ooooooooooooooo#ooo#ooo#ooo#ooo#ooo######......",
    ".................................######ooooooooooooooo#o#o#o#o#o#o#o#o#o###o######.....",
    "................................########ooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o######....",
    "...............................######o###ooooooooooo#o#o#o#o#o#o#o#o#o###o###o######...",
    "..............................######ooo###ooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..",
    ".............................######ooooo###ooooooo#o#o#o#o#o#o#o#o#o###o###o###o######.",
    ".............................######oooooo###ooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####.",
    "............................########oooooo###ooo#o#o#o#o#o#o#o#o#o###o###o###o###o#####",
    "...........................######o###oooooo###o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.",
    "..........................############oooooo###o#o#o#o#o#o#o#o#o###o###o###o###o######.",
    "..........................#########o###oooooo###o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######..",
    ".........................###############oooo#o###o#o#o#o#o#o#o###o###o###o###o######...",
    "........................########o####o###oo#ooo###o#ooo#ooo#o#o#o#o#o#ooo#o#o######....",
    ".......................##########o#########o#o#o###o#o#o#o#o###o###o###o###o######.....",
    "......................######o#o#o#o####o###oo#ooo###o#ooo#o#o#o#o#o#ooo#o#o######......",
    ".....................##########o#o#o#########o#o#o###o#o#o###o###o###o###o######.......",
    "....................########o#o#ooo#o####o###oo#ooo###o#o#o#o#o#o#ooo#o#o######........",
    "....................#########o#o#o#############o#o#o###o#o#o###o###o###o######.........",
    "...................#####o#o#o#ooo#o#o#o####o###oo#ooo###o#o#o#o#ooo#o#o######..........",
    "..................###########o#o#################o#o#o###o#o#o###o###o######...........",
    ".................#######o###ooo#o###o###o####o###oo#ooo###o#o#ooo#o#o######............",
    "................###########o#o#####################o###o###o#o#o###o######.............",
    "...............#####o#o#o#ooo#o#o#o#o#o#o#o####o###oo#o#o###o#o#o#o#######.............",
    "..............###########o#o#o#######################o###o###o#o#o#######..............",
    "..............######o###ooo#o###o###o###o###o####o####o#o#o###o#o######................",
    ".............##########o#o#o###########################o###o###o######.................",
    "............######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o####o####o#o#o#o######..................",
    "...........##########o#o#o###############################o###o######...................",
    "..........######o###ooo#o###o###o###o###o###o########o####o#o######....................",
    ".........##########o#o#oo##################################o######.....................",
    "........######o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o####o##o######......................",
    "........#########o#o#oo##################################o######.......................",
    ".......#####o###ooo#oo##o###o###o###o###o#######o##############........................",
    "......#########o#o#oo#########################################.........................",
    ".....#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o##############..........................",
    "....#########o#o#oo##################################..#####...........................",
    "...#####o###ooo#ooo#o###o###o###o###o#######o#######.....#.............................",
    "...##########o#ooo#################################....................................",
    "..######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#######.....................................",
    "..#########o#o#o#################################......................................",
    ".#######ooo#ooo#o###o###o###o###o#######o#######.......................................",
    ".########o#o#o################################.........................................",
    ".#####o#o#ooo#o#o#o#o#o#o#o#o#o#####o#o######..........................................",
    ".###########################################...........................................",
    ".#######o###o###o###o###o###o#######o######............................................",
    "##########################################.............................................",
    "######o#o#o#o#o#o#o#o#o#o#o#####o#o######..............................................",
    ".#######################################...............................................",
    ".#######o###o###o###o###o#############.................................................",
    ".####################################..................................................",
    ".#####o#o#o#o#o#o#o#o#o#####o#######...................................................",
    "..#################################....................................................",
    "..######o###o###o###o#############.....................................................",
    "...##############################......................................................",
    "...#####o#o#o#o#o#o#o#o#o#######.......................................................",
    "....##########################.........................................................",
    ".....#######o###o###o########..........................................................",
    ".....#######################...........................................................",
    "......#####################............................................................",
    "........#################..............................................................",
    ".........###############...............................................................",
    "...........###########.................................................................",
    "...............###....................................................................."
  ] };

  const brush = { x: 42, y: -1, rows: [
    "......................................###############...........................",
    "..................................######################........................",
    "...............................############################.....................",
    ".............................################################...................",
    "...........................###############++++++++#############.................",
    ".........................###########+++++++++++++++++++##########...............",
    ".......................#########++++++++++++++++++++++++++########..............",
    "......................########+++++++ooo#ooo#ooo#oo+++++++++#######.............",
    "....................########++++++oooooooooooooooooooo++++++++#######...........",
    "...................#######+++++ooo#ooo#ooo#ooo#ooo#ooo#o+++++++#######..........",
    "..................######+++++ooooooooooooooooooooooooooooo+++++++######.........",
    "................#######++++o#ooo#ooooooooooo#ooo#ooo#ooo#oo+++++++######........",
    "...............#######++++ooooooooooooooooooooooooooooooooooo++++++######.......",
    "..............######+++++o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo++++++#####.......",
    ".............######++++oooooooooooooooooooooooooooooooooooooooo++++++#####......",
    ".............#####++++oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo++++++#####.....",
    "............#####++++oooooooooooooooooooooooooooooooooooooooooooo+++++#####.....",
    "...........#####++++oo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo+++++#####....",
    "..........#####++++ooooooooooo#oooooooooooooooooooo++++++ooooooooo++++++####....",
    ".........#####++++oo#ooooooo#o#o#ooo#ooo#ooo#++++++++++++++++++o#oo+++++#####...",
    "........#o####+++oooooooooooo#ooooooooooo+++++++++++++++++++++++++oo+++++####...",
    "........#o###++#oo#ooooooo#oo##ooo#ooo#++++++++++++++++++++++++++++++++++#####..",
    ".......##o##+++#oooooooooooo##oooooo++o+++++++++++++++++++++++++++++++++++####..",
    "......###o#+++###ooooooo#ooo#ooo#o+++oo+++++++++++++++++++++++++++++++++++#####.",
    "......###o#+++#ooooooooooooo#ooo+++++o++++++++++++++++++++++++++++++++++++#####.",
    ".....####o++++#ooooo#o#ooo###o++++++#++++++++++++++++++++++++++++++++++++++####.",
    ".....####+o++o#oooooooooooo#+++++++oo++++++++++++++++++++++++++++++++++++++#####",
    "....#####+o+#o#ooooo#ooo#oo#+++++++o+++++++++#+++++++++++++++++++++++++++++#####",
    "....####++o+oo#oooooooooo+#+++++++oo++++++++##+++++++++++++++++++++++++++++#####",
    "...#####++#ooooooo#o#o#o++#+++++++#++++++++##+++++++++++++++++++++++++++++++####",
    "...####+++oooooooooooo+++##++++++o+++++++++#++++++++++++++++++++++++++++++++####",
    "...####+++oo#ooo#ooo#++++#+++++++o++++++++##++++++++++++++++++++++++++++++++####",
    "..#####+++oooooooooo+++++#++++++o++++++++##+++++++++++++++++++++++++++++++++####",
    "..####++++#ooooooo+o++++#++++++o#+++++++##++++++++++++++++++++++++++++++++++####",
    ".#####+++ooooo#oo+o+++++#++++++o++++++++#++++++++++oo+++++++++++++++++++++++####",
    ".#####+++ooo#o#o++o++++##+++++o++++++++#++++++++++oo++++++++++++++++++++++++####",
    ".####++++ooooo#+++o++++#++++++o+++++++#++++++++++oo+++++++++++++++++++++++++####",
    ".####+++oo#oo+#+++#++++#+++++o+++++++#++++++++++#o+++++++++++++++++++++++++#####",
    ".####+++oooo++#+++o+++#+++++oo++++++##+++++++++o+++++++++++++++++++++++++++#####",
    "#####+++#ooo++#++o++++#+++++#++++++##+++++++++o++++++++++++++++++++++++++++#####",
    "#####+++oo+o++#++o+++##++++oo+++++##++++++++oo+++++++++++++++++++++++#+++++#####",
    "#####+++o++o++#++o+++#+++++o++++++#++++++++o#++++++++++++#++++++++++###++++#####",
    "#####+++++++o+#++o+++#++++o++++++#++++++++oo+++++++++++##+++++++++++o#o++++####.",
    "#####+++++++#+#+#o++#++++oo+++++#++++++++oo++++++++++###+++++++++++###+++++####.",
    ".####+++++++o+#+o+++#++++o+++++##+++++++o+++++++++++##+++++++++++++#o#++++#####.",
    ".####+++++++#+#+#++##+++#o++++##++++++#o++++++++++###+++++++++++++####++++#####.",
    ".#####++++++++#+o++#+++oo++++##++++++oo++++++++++##+++++++++++++++o#o+++++#####.",
    ".#####++++++++#+#++#+++o++++##++++++#o+++++++++##++++++++++++++++####+++++####..",
    "..####+++++++++o++#+++oo++++#++++++oo++++++++###+++++++++++++++++#o#+++++#####..",
    "..#####+++++++++++#+++#++++#++++++#o++++++++##++++++++++++++#o#+####+++++####...",
    "...####++++++++++##++o++++##++++oo++++++++##++++++++++++++ooo+++o#o+++++#####...",
    "...#####++++++++++++#o+++#+++++o#++++++++##++++++++++++o#o+++++###++++++#####...",
    "....####++++++++++++o+++##++++oo+++++++##++++++++++++ooo++++++o#o#+++++#####....",
    "....#####+++++++++++#++##++++o#++++++##+++++++++++#o#++++++++####++++++#####....",
    ".....####+++++++++++++##++++o++++++##++++++++++oooo++++++++++#o#++++++#####.....",
    ".....#####++++++++++++#+++oo+++++###+++++++++ooo++++++++++++###+++++++#####.....",
    "......#####++++++++++++++oo+++++##++++++++oooo++++++++++++o#o#+++##++#####......",
    "......#####+++++++++++++#o++++###+++++++#o#++++++++++++++#########++#####.......",
    ".......#####++++++++++++++++###++++++oooo+++++++++++++++o#o##++++++######.......",
    ".......######+++++++++++++###++++++o#o+++++++++++++########++++++++#####........",
    "........#####+++++++++++++++++++ooo+++++++++++######+#o#o#++++++++#####.........",
    ".........#####+++++++++++++++o#o++++++++++#####++++######++++++++#####..........",
    "..........#####++++++++++++++o++++++######+++++++#o#o#o+++++++++#####...........",
    "...........#####++++++++++++++++#####++++++++++######+++++++++#######...........",
    "...........######++++++++++++++#++++++++++++o#o#o#o#+++++oo++#######............",
    "............######++++++++++++++#o#o#o#o###########o#o#o#+++######..............",
    ".............######+++++++++++++++++++o#o#o#o#o++++++++++++######...............",
    "..............######++++++++++++++###########++++++++++++#######................",
    "...............#######++++++++++++++++o#o######++++++++########.................",
    "................#######+++++++++++++++++++++++###############...................",
    ".................#######++++++++++++++++++++++++++++########....................",
    "...................#######+++++++++++++++++++++++#########......................",
    "....................########+++++++++++++++++++#########........................",
    ".....................#########++++++++++++++###########.........................",
    ".......................##########++++++++############...........................",
    ".........................##########################.............................",
    "...........................######################...............................",
    ".............................#################..................................",
    "...............................############.....................................",
    "..................................#####........................................."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46,press=pulse(t,1,14,18,32)-.22*pulse(t,30,35,37,43);
    paint(grip);
    for(let j=-13;j<brush.rows.length+13;j++){
      for(let i=-13;i<brush.rows[0].length+13;i++){
        const x=brush.x+i,y=brush.y+j;
        const u=R(press*max(0,x-72)*.2),v=R(press*max(0,50-y)*.2);
        const row=brush.rows[j-u],c=row&&row[i+v];
        if(c&&c!=='.'){
          const n=x+v-y+u;
          dot(x,y,c==='+'?shade(x,y,n>76?4:n>48?6:n>28?9:12):c);
        }
      }
    }
    return canvas;
  };
})();
return makeupbrush_mono;
},
function(){
const washbowl_mono = (() => {
  // 洗面器　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bowl = { x: 0, y: 18, rows: [
    "............................................................#............................................................",
    ".............................................###############################.............................................",
    ".......................................###########################################.......................................",
    "..................................###############ooooooooooooooooooooooo###############..................................",
    "...............................##########ooooooooooooooooooooooooooooooooooooooo##########...............................",
    "...........................##########oooooooooooooooooooooooooooooooooooooooooooooooo#########...........................",
    ".........................#######oooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooo#######.........................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    "....................######oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooo######....................",
    "..................#####ooooooooooooooooooooooooo#########################ooooooooooooooooooooooooo#####..................",
    "................#####ooooooooo#o#o#o#o#o#########################################o#o#o#o#o#ooooooooo#####................",
    "..............#####ooooooooooooooooo############o#o#o#o#o#o#o#o#o#o#o#o#o############ooooooooooooooooo#####..............",
    ".............####ooooooooo#ooo#o#########o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#########o#ooo#oooooooo#####.............",
    "...........####oooooooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooooooooooo######...........",
    "..........####oooooo#o#o#o#############o###o###o###o###o###o###o###o###o###o###o###o###########o#o#o#ooo#######..........",
    ".........####oooooooooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######oooooooo######.........",
    "........###ooooooo#oo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######oo#ooo#o#####........",
    ".......###ooooooooo####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo#####.......",
    "......###ooooo#o#o###o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#####......",
    ".....###oooooooo##ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#####.....",
    "....###ooooooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####....",
    "...####ooooooo##ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooo#####...",
    "...###oooo#o###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o#o####...",
    "..###ooooooo##ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o##ooooo#####..",
    "..###ooooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#####..",
    ".####ooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo####oooo#####.",
    ".####ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.",
    ".####oooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oooo####.",
    ".####o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####.",
    ".####oooo##oooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#oo##oooo####.",
    "#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####",
    ".####oooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o###oooo####.",
    ".####o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o####.",
    ".####oooo###ooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o###oooo####.",
    ".####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.",
    ".#####oooo####ooo#ooo#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o####oooo#####.",
    "..#####ooo###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###ooo#####..",
    "..#####ooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo##ooooo#####..",
    "...####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####...",
    "...#####o#oooo####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####oooo#o#####...",
    "...####o#o#ooo#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####ooo#o#o####...",
    "....####ooo#oooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####oooooo#o#####...",
    "....#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####....",
    "....######o#o#ooooo####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####ooooo#o#o######....",
    ".....######o#o#ooo#oo######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######oo#ooo#o#o######.....",
    ".....#######ooo#ooooooo######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######ooooo#ooo#o#######.....",
    ".....##########o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o##########.....",
    "......####o#o###o#o#o#ooooooo#######o#ooooooooooooooooooooooooooooooooooooooooooooooo#######ooooooo#o#o#o###o#o####......",
    "......#####o#o###o#o#o#ooo#ooo#o#########o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########o#ooo#ooo#o#o#o#####o#####......",
    "......######o#o#####ooo#oooooooooooo############ooooooooooooooooooooooooo############oooooooooo#ooo#oo####o#o######......",
    ".......####o###o#####o#o#o#o#o#o#o#o#o#o#########################################o#o#o#o#o#o#o#o#o#o###o###o######.......",
    ".......#####o#o#o#o#####o#o#o#o#oooooooooooooooo#########################oooooooooooooooo#o#o#o#o#####o#o#o#o#####.......",
    ".......######o#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######o###o########.......",
    "........####o#o#o#o#ooooo####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#####o#o#o#o#o#o#o####........",
    "........#######o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#####........",
    "........######o#o#o#ooooooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#o#o#o#o#o#o######........",
    ".........####o#o#o#o#o#ooo#ooo#ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###o###o###o#######........",
    ".........#####o#o#o#ooooooooooooooooooo##########oo#ooo#ooo#ooo#ooo#ooo###########o#ooo#ooo#o#o#o#o#o#o#o#o#####.........",
    ".........######o###o#o#ooooo#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o###o###o###o########.........",
    "..........####o#o#o#o#oooooooooooooooooooooooooooooooooooooo#oooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####..........",
    "..........#####o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####..........",
    "..........######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######..........",
    "...........####o###o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######...........",
    "...........#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####...........",
    "...........######o#o#o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o########...........",
    "............####o#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####............",
    "............#######o#o#o###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####............",
    "............######o#ooooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######............",
    ".............######o#o#ooo#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.............",
    ".............#####o#ooooooo#o#ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####.............",
    "..............#####o#o#o#o#o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######..............",
    "...............#####ooooooooo#o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####...............",
    "...............######o#ooo#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...............",
    "................######ooooooooooo#o#o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######................",
    ".................######o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o########.................",
    "..................######ooooooooooooo#o#o#o#o#ooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#ooo#o#o######..................",
    "...................######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...................",
    "....................#######oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o########....................",
    ".....................########o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#o#o#o#o#o#o########.....................",
    "......................########ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o########......................",
    "........................########oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................",
    ".........................##########oooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo##########.........................",
    "...........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############...........................",
    ".............................############oooooooooooooooooooooooooooooooo#ooo#oo############.............................",
    "...............................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...............................",
    ".................................###################ooooooooooooooooo###################.................................",
    "....................................#################################################....................................",
    ".......................................###########################################.......................................",
    "...........................................###################################...........................................",
    "...............................................###########################...............................................",
    "............................................................#............................................................"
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

  const { round:R, sin, cos, PI, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,phase=t*PI/27;
    paint(bowl);
    for(let i=0;i<8;i++){
      const a=phase+(i-4)/12;
      const x=60+R(39*cos(a)),y=47+R(11.5*sin(a));
      stroke(x,y,x+3,y,i>1&&i<6?1:0,'o');
    }
    if(t>=14&&t<=22)glint(42,69,R(2.3*min(3,t-14,22-t)));
    return canvas;
  };
})();
return washbowl_mono;
},
function(){
const garbagebag_mono = (() => {
  // ごみ袋　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const bag = { x: -1, y: 21, rows: [
    "....................................................#################......................................................",
    "..................................................#####################....................................................",
    ".................................................#######################...................................................",
    "................................................#########################..................................................",
    "................................................####++++++++++++++++#####..................................................",
    "...............................................#####+++++++++++++++++#####.................................................",
    "...............................................####++++++++++++++++++#####.................................................",
    "..............................................#####+++++++++++++++++++#####................................................",
    ".............................................#####+++++++++++++++++++++#####...............................................",
    "............................................######++++++++++++++++++++++######.............................................",
    "............................................#####++++++++++++++++++++++++######............................................",
    "...........................................#####++++++++++++++++++++++++++######...........................................",
    "..........................................#####+++++++++++++#++++++++++++++#######.........................................",
    ".........................................######++++++++++++++#++++++++++++++#######........................................",
    "........................................######+++++++++#+++++o#++++++++++++++########......................................",
    ".......................................######+++++++++###++#+##+++++++++o++++++#######.....................................",
    ".....................................#######+++++++++#####+o++#o++++++++#o++++++########...................................",
    "....................................#######+++++++++o#####+#++o#o+++++++##o#++++++########.................................",
    "...................................#######+++++++++o+#####++o+#o#o++++++#o#o#++++++########................................",
    "..................................######+++++#o+++o++######+o++#o##+++++o###o##++++++########..............................",
    "................................#######+++++oooo+oo+++#####+o++o#o#+++++#o#o#o#o+++++++########............................",
    "...............................#######++++o#ooo#oo++++#####+o+++o#o#++++##o###o##+++++++########...........................",
    "..............................#######++++oooooooo+++++#####+o+++#o#o#+++#o#o#o#o#o#+++++++########.........................",
    "............................#######++++oo#ooo#o#o+++++#####++#++o###o#+++###o###o###++++++++#######........................",
    "...........................#######++++oooooooooo++++++######+o+++o#o#o+++o#o#o#ooo#o#o+++++++#######.......................",
    "..........................######++++ooo#ooo##oo#+++++++#####+#+++#o#o#o++#o###o#o#o#o#o++++++++######......................",
    "........................#######++++ooooooooo#o#++++++++#####+o+++o#o#o#++o#o#o#ooooooo#o#+++++++#######....................",
    ".......................#######++++ooo#ooo###o##++++++++#####+#++++##o##++###o###o###o#o#o#+++++++#######...................",
    "......................######+++++ooooooo#o#ooo+++++++++#####++o+++#o#o#++o#o#o#o#o#ooo#ooo#++++++++######..................",
    ".....................######+++++ooo#ooo###o###+++++++++#####++o++++#o#o#+#o###o###o###o#o#o#o+++++++#####..................",
    "....................######++++oooooooo#o#ooo#+++++++++#####+++o++++o#o#o+o#o#o#o#o#o#o#ooooooo+++++++#####.................",
    "...................######++++#ooo#ooo###o#o#o+++++++++#####++++++++#o###+###o###o###o###o#o#o#o#++++++#####................",
    "..................######++++oooooooo#o#o#o#o+++++++++o#####+++++++++#o#o+++o#o#o#o#o#o#o#o#ooo#o#+++++#####................",
    ".................######++++#ooo#o#o###o##oo#++++++++#######+++++++++o#o#o+++##o##+++##o###o###o###o++++#####...............",
    ".................#####++++oooooo#o#o#o#ooo#++++++++o######++++++++++#o#o#+++++#o#o+++++o#o#o#o#o#o#o+++######..............",
    "................#####++++#ooo#o#o###o###o##+++++++##o#####+++++++++++###o++++++#o##++++++++#o###o###o++++#####.............",
    "...............#####++++oooooo#o#o#o#o#o#o+++++++o#o######+++++++++++o#o#++++++++o#o++++++++++#o#o#o#o#++######............",
    "...............#####++++ooo#o#o###o###o###++++++##o#######+++++++++++#o#o#++++++++o##+++++++++++++o###o#++#####............",
    "..............#####++++ooooo#o#o#o#o#o#o#++++++o#o#o######+++++++++++o#o#o+++++++++o#o+++++++++++++++o#o#o+#####...........",
    "..............####++++ooo#o#o###o###o###o+++++##o########++++++++++++###o#+++++++++++##++++++++++++++++++##+#####..........",
    ".............#####+++ooooooo#o#o#o#o#o#o+++++o#o#o#o#####++++++++++++o#o#o++++++++++++#o+++++++++++++++++++++####..........",
    ".............####++++oo#ooo###o###o###o#++++##o###o######+++++++++++o#o#o#o+++++++++++++#++++++++++++++++++++#####.........",
    "............#####+++++oooo#o#o#o#o#o#o#++++o#o#o#o#o#####+++++++++++#o#o#o#++++++++++++++o++++++++++++++++++++####.........",
    "............####++++++#oo###o###o###o##+++##o###o#######++++++++++++o###o##+++++++++++++++++++++++++++++++++++#####........",
    "...........#####++++++#o#o#o#o#o#o#o#o+++o#o#o#o#o######++++++++++++#o#o#o#+++++++++++++++++++++++++++++++++++#####........",
    "...........####++++++#o###o###o###o###++##o###o###o#####++++++#++++#o#o#o+o#+++++++++++++++++++++++++++++++++++####........",
    "..........#####+++++#o#o#o#o#o#o#o#o#++o#o#o#o#o#o#o###++++++#+++++o#o#o++#o+++++++++++++++++++++++++++++++++++#####.......",
    "..........#####+++++o#o#o###o###o###o+##o###o###o###o#++++++#++++++#o##+++##+++++++++++++++++++++++++++++++++++#####.......",
    "..........####+++++ooooo#o#o#o#ooo#o+o#o#o#o#o#o#o#o#++++++##++++++o#o++++#o+++++++++++++++++++++++++++++++++++#####.......",
    ".........#####+++++#o#o###o###oo##o###o###o###o###o##+++++##++++++o#o#++++o#o++++++++++++++++++++++++++++++++++#####.......",
    ".........#####+++++ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o+++++##+++++++#o#+++++#o#+++++++++++++++++++++++++++++++++++####.......",
    ".........####+++++o#o###o###ooo#o###o###o###o###o###++++###+++++++##++++++##o+++++++++++++++++++++++++++++++++++####.......",
    ".........####+++++oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++###++++++++#+++++++#o#+++++++++++++++++++++++++++++++++++####.......",
    "........#####+++++o#o#o###o#o#o###o###o###o###o###o+++###++++++++#o+++++++o#o#++++++++++++++++++++++++++++++++++####.......",
    "........#####++++ooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#++####++++++++o++++++++#o#o++++++++++++++++++++++++++++++++++####.......",
    "........#####++++#o#o###o##oo###o###o###o###o###o##+####++++++++++++++++++##o#++++++++++++++++++++++++++++++++++####.......",
    "........#####++++ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+####+++++++++++++++++++#o#o++++++++++++++++++++++++++++++++++####.......",
    "........#####+++o#o###o###o###o###o###o###o###o########+++++++++++++++++++o#o#o+++++++++++++++++++++++++++++++++####.......",
    "........####++++oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######++++++++++++++++++++#o#o#+++++++++++++++++++++++++++++++++####.......",
    "........####++++o#o#o###o###o###o###o###o###o########+++++++++++++++++++++##o##+++++++++++++++++++++++++++++++++####.......",
    "........####+++ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o+#####++++++++++++++++++++++#o#o#+++++++#+++++++++++++++++++++++++####.......",
    "........####+++#o#o###o###o###o###o###o###o+++######++++++++++++++++++++++o#o+++++++++###+++++++++++++++++++++++#####......",
    "........####++++oo#o#o#o#o#o#o#o#o#o#o#o+++++######+++++++++++++###++++++++++++++++++++####+++++++++++++++++++++#####......",
    "........####+++++###o###o###o###o###o+++++++######+++++++++++++++#####+++++++++++++++++#####++++++++++++++++++++#####......",
    ".......#####+++++o#o#o#o#o#o#o#o#o++++++++########++++++++++++++++########++++++++++++++######++++++++++++++++++#####......",
    ".......#####++++##o###o###o###o++++++++##########++++++++++++++++++##########+++++++++++########+++++++++++++++++####......",
    ".......#####++++#o#o#o#o#o#o+++++++#############++++++++++++++++++++############+++++++++#########+++++++++++++++####......",
    ".......####++++#o###o###o++++++#################+++++++++++++++++++++###############+++++##########++++++++++++++####......",
    ".......####++++o#o#o#o++++++###################+++++++++++++++++++++++#################+++###########o+++++++++++#####.....",
    "......#####+++o###o+++++######################++++++++++++++++++++++++################################o++++++++++#####.....",
    ".....#####+++o#o++++##########################+++++++++++++++++++++++++###############################o##+++++++++####.....",
    ".....####+++++++#############################+++++++++++++++++++++++++++##################################++++++++#####....",
    "....#####+++++++############################+++++++++++++++++++++++++++++##############################o####++++++#####....",
    "....####++++++++##########++++++++++++++++++++++++++++++++++++++++++++++++##############################o#####+++++####....",
    "...#####++++++++#########++++++++++++++++++++++++++++++++++++++++++++++++++##############################o#####++++#####...",
    "..#####+++++++++########+++++++++++++++++++++++++++++++++++#o+++++++++++++++##############################o##++++++#####...",
    "..#####++++++++########+++++++++++++++++++++++++++++++++++#o+++++++++++++++++##############################+++++++++#####..",
    ".#####+++++++++#######+++++++++++++++++++++++++++++++++#o#+++++++++++++++++++############################++++++++++++####..",
    ".####++++++++++######+++++++++++++++++++++++++++++++++#o+++++++++++++++++++++++########################++++++++++++++#####.",
    ".####++++++++++#####++++++++++++++++++++++++++++++++o#+++++++++++++++++++++++++++####################+++++++++++++++++####.",
    "#####++++++++++####+++++++++++++++++++++++++++++++#o+++++++++++++++++++++++++++++++################+++++++++++++++++++#####",
    "#####+++++++++####++++++++++++++++++++++++++++++o#+++++++++++++++++++++++++++++++++++############+++++++++++++++++++++#####",
    "#####+++++++++###+++++++++++++++++++++++++++++#o+++++++++++++++++++++++++++++++++++++++########+++++++++++++++++++++++#####",
    "#####+++++++++##++++++++++++++++++++++++++++o#o++++++++++++++++++++++++++++++++++++++++++####+++++++++++++++++++++++++#####",
    "#####+++++++++#+++++++++++++++++++++++++++#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++##+++++++++++++++#####",
    ".####+++++++++++++++++++++++++++++++o#o#o#o++++++++++++++++++++++++++++++++++++++++++++++++++++++#######++++++++++++++#####",
    ".####+++++++++++++++++++++#o#o#o#o#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++##############+++++++++++++#####",
    ".#####+++++++++++++++#o#o#o+++++++++++++++++++++++++++++++++++++++++++++++++############################++++++++++++++####.",
    "..####+++++++++++++++++++++############################################################################++++++++++++++#####.",
    "..#####+++++++++++++#################################################################################++++++++++++++++####..",
    "...#####+++++++++++##############################################################################+++++++++++++++++++#####..",
    "...#####++++++++++#########################################################################++++++++++++++++++++++++#####...",
    "....######+++++++++#########################################################++++++++++++++++++++++++++++++++++++++######...",
    ".....######+++++++++#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######....",
    "......#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.....",
    ".......#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########################......",
    "........######################++++++++++++++++++++++++++++++++############+++++++++++##############################........",
    "..........############################+++++++####################################################################..........",
    "............###################################################################################################............",
    "..............##################################################################################...#########...............",
    "....................#.......###############################################################................................",
    ".................................####################......................................................................"
  ] };

  const tie = { x: 26, y: 1, rows: [
    ".......................................................######...",
    "...................................................###########..",
    ".................................................##############.",
    "...............................................#################",
    ".............................................########++++++++###",
    ".....##########.............................######+++++++++++###",
    "...################........................#####+++++++++++++###",
    "..###################....................#####++++++++++++++####",
    ".######################.................#####+++++++oo++++++####",
    "###++++++++++++++########..............####++++++++o#o#+++++####",
    "####++++++++++++++++######............####++++++++oooo++++++###.",
    ".####+++++++++++++++++######.........####+++++++#o#o#+++++++###.",
    ".####++++++#o+++++++++++#####.......####+++++++#ooo#+++++++####.",
    "..###+++++#o#o+++++++++++#####.....####++++++o#o#o+++++++++####.",
    "..####+++++ooooo+++++++++++####...####++++++ooooo+oo+++++++###..",
    "...###++++++#o#o#o++++++++++####.###+++++++o#o#ooo++++++++####..",
    "...####+++++++o#ooo#+++++++++######++++++oo#oo++++++++++++###...",
    "...####+++++++++#o#o#o++++++++####++++++#o#o#++++++++++++####...",
    "....####+++++++++ooooooo+++++++##++++++oooo+++++++++++++####....",
    "....####+++++++++++o#o#o#+++++++++++++#o#o++++++++++++++###.....",
    ".....####++++++++++++oo#ooo###############+++++++++++++####.....",
    "......###++++++++++++++######################+++++++++####......",
    "......####++++++++++##########o#o#o#o##########++++++####.......",
    ".......####++++++++#############################+++#####........",
    "........####++++++####o#o#o#o#o#o#o#o#o#o#o#o####+####..........",
    ".........####++++##############o#o#o#################...........",
    "..........#####++###o#o#o#ooooo#o#o#ooooo#o#o#o#####............",
    "...........#####+######o#o#########################.............",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    ".............######################################.............",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............",
    "................###################################.............",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..................###############################...............",
    "...................#########o#o#o#o#o#o#########................",
    "....................###########################.................",
    "......................#######################...................",
    ".........................#################......................",
    ".............................#########.........................."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,sag=pulse(t,1,12,14,24)-.38*pulse(t,23,28,32,43);
    const bounce=pulse(t,6,16,18,29)-.45*pulse(t,25,32,34,46);
    resize(bag,60,111,1+.05*sag,1-.078*sag,(x,y,c,u,v)=>{
      const n=y>96?15:x>84?14:12;
      dot(u,v,c==='+'?shade(u,v,n):c);
    });
    paint(tie,0,0,(x,y,c)=>{
      const u=x+R(max(0,28-y)*.39*bounce),v=y+R(7*sag);
      dot(u,v,c==='+'?shade(u,v,12):c);
    });
    return canvas;
  };
})();
return garbagebag_mono;
},
function(){
const hotwaterbottle_mono = (() => {
  // 湯たんぽ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const bottle = { x: 12, y: 2, rows: [
    ".....................................#######################.....................................",
    "...................................###########################...................................",
    "..................................#############################..................................",
    ".................................####oooooooo#ooo#ooo#o#o#o#####.................................",
    ".................................####ooooo#ooo#o#o#o#o###o######.................................",
    "................................####ooo#ooo#ooo#ooo#o#o#o#o#o####................................",
    "................................#####oo#oo###o###o###############................................",
    "................................####ooo#ooo#o#o#o#o#o#o#o#o######................................",
    "................................#####oo#oo##oo###o###o###o#######................................",
    "................................####ooo#ooo#ooo#ooo#o#o#o#o#o####................................",
    ".........................############oo#oo###o###o######################.........................",
    ".......................###################################################.......................",
    "......................#####################################################......................",
    "......................##ooooooooooooooooooooooooooooooooooooooooooooooooo##......................",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    ".....................###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###.....................",
    ".....................####o###o###o###o###o###o###o###o###o###o###o###o#o####.....................",
    ".....................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###.....................",
    "....................###################################################o#####....................",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####....................",
    ".....................####o###o###o###o###o###o###o###o###o###o###o###o#o####.....................",
    ".....................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###.....................",
    ".....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....................",
    ".....................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................",
    ".....................######################################################......................",
    ".....................#######################################################.....................",
    ".....................#####+++++####################################++++#####.....................",
    "....................#####+++++######################################+++#####.....................",
    "...................######++++++####################################+++++######...................",
    "..................######+++++++++++++++++++++++++++++++++++++++++++++++++######..................",
    "................#######+++++++++++++++++++++++++++++++++++++++++++++++++++#######................",
    "...............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++#######...............",
    ".............########+++++++++++++++++++++++++++++++++++++++++++++++++++++++########.............",
    "............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######............",
    "...........#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########..........",
    "..........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.........",
    ".........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######........",
    ".......#######++++++++++++++++oo+++++++++++++++++++++++++++++++++++++++++++++++++++######........",
    "......######++++++++++++++oo#ooo#++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    "......#####++++++++++++ooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    ".....#####+++++++++++o#ooo#ooo#oo++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "....#####++++++++++ooooooooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++######....",
    "....#####++++++++ooo#ooo#ooo#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "...#####++++++++ooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...####++++++++ooo#ooo#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "..#####+++++++ooooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..####+++++++ooo#oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+++++++#####..",
    ".#####++++++oooooo+++++++++++++++###+++++++++++###+++++++++++###+++++++++++++++++++o+++++++####..",
    ".#####++++++oo#oo++++++++++++++#######+++++++#######+++++++#######+++++++++++++++++o+++++++#####.",
    ".####++++++ooooo+++++++++++++++###o###+++++++###o###+++++++###o###++++++++++++++++++o++++++#####.",
    "#####++++++o#ooo++++++++++++++###o#o###+++++###o#o###+++++###o#o###+++++++++++++++++#++++++#####.",
    "#####+++++ooooo+++++++++++++++##o#o#o##+++++##o#o#o##+++++##o#o#o##++++++++++++++++++#++++++####.",
    "#####+++++#ooo#+++++++++++++++#ooo#o###+++++#o#o#o###+++++#ooo#o###++++++++++++++++++o++++++####.",
    "#####+++++ooooo++++###++++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++++###+++++++o++++++####.",
    "#####+++++oo#oo++#######++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++#######++++++#+++++#####",
    "####++++++ooooo++###o###++++++#oooo####+++++#oooo#o##+++++#oooo####++++++###o###++++++o+++++#####",
    "####++++++#ooo#+###o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++###o#o###+++++#+++++#####",
    "####++++++ooooo+##o#o#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++##o#o#o##+++++oo++++#####",
    "####+++++++o#o++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++o++++#####",
    "####++++++++o+++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++o+++++####",
    "####++++++++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++o+++++####",
    "####++++++++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++o+++++####",
    "####++++#+++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++o+++++####",
    "####+++###++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++o+++++####",
    "####+++###++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++++++++####",
    "####+++###++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++++++++####",
    "####+++###++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++++++++####",
    "####+++###++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++++++++####",
    "####+++###++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++++++++####",
    "####+++###++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++++++++####",
    "####+++###++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++++#++++####",
    "####+++###++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++###+++####",
    "####+++###++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++###+++####",
    "####+++###++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++###+++####",
    "####+++###++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++###+++####",
    "#####++###++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++###+++####",
    "#####++###++++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##+++++#oooo#o##++++++###+++####",
    "#####++###++++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###+++++#o#o#o###++++++###+++####",
    "#####++###++++++#oooo#o##+++++#oooo####+++++#oooo#o##+++++#oooo####+++++#oooo#o##++++++###+++####",
    "#####++###++++++#o#o#o###+++++#ooo#o###+++++#o#o#o###+++++#ooo#o###+++++#o#o#o###++++++###++#####",
    "#####++###++++++##o#o#o##+++++##o#o#o##+++++##o#o#o##+++++##o#o#o##+++++##o#o#o##++++++###++#####",
    "#####++###++++++###o#o###+++++###o#o###+++++###o#o###+++++###o#o###+++++###o#o###+++++####++#####",
    "#####++###++++++##o#o#o##+++++##o#o#o##+++++##o#o#o##+++++##o#o#o##+++++##o#o#o##+++++###+++#####",
    ".####++###+++++++##o#o##+++++++##o#o##+++++++##o#o##+++++++##o#o##+++++++##o#o##++++++###+++#####",
    ".####+++###++++++#######+++++++#######+++++++#######+++++++#######+++++++#######++++++###+++#####",
    ".#####++###++++++++###+++++++++++###+++++++++++###+++++++++++###+++++++++++###++++++++###+++####.",
    ".#####++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###++++####.",
    "..####+++###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###+++#####.",
    "..####+++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###++++#####.",
    "..#####+++####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####++++####..",
    "...####++++#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++####++++#####..",
    "...#####++++######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++++#####..",
    "....####++++++######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####+++++#####...",
    "....#####++++++########+++++++++++++++++++++++++++++++++++++++++++++++++++++#######++++++#####...",
    ".....#####+++++++###########++++++++++++++++++++++++++++++++++++++++++++#########+++++++#####....",
    ".....######+++++++++################++++++++++++++++++++++++++++###############++++++++#####.....",
    "......######++++++++++######################################################++++++++++######.....",
    ".......######++++++++++++++#############################################+++++++++++++######......",
    "........#######++++++++++++++++++++#############################++++++++++++++++++++######.......",
    ".........########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######........",
    "..........#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.........",
    "............##########++++++++++++++++++++++++++++++++++++++++++++++++++++++###########..........",
    ".............########################################################################............",
    "...............####################################################################..............",
    "..................###############################################################................",
    "....................##########################################################...................",
    ".........................################################################........................"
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

  const { round:R, sin, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,swell=pulse(t,0,17,21,46);
    bottle.rows.forEach((row,j)=>{
      const y=bottle.y+j,weight=max(0,min(1,(y-41)/46));
      const wobble=R(2.3*sin(t*PI/21)*weight*pulse(t,16,24,43,58));
      const spread=R(4.6*weight*swell);
      for(let x=bottle.x-spread;x<=120-bottle.x+spread;x++){
        const inset=max(0,min(spread,abs(x-60)-33));
        const c=row[x-bottle.x-Math.sign(x-60)*inset],u=x+wobble;
        if(c)dot(u,y,c==='+'?shade(u,y,x<25?6:x>91||y>103?11:8):c);
      }
    });
    return canvas;
  };
})();
return hotwaterbottle_mono;
},
function(){
const pocketwatch_mono = (() => {
  // 懐中時計　12fps・84コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const watch = { x: 11, y: 1, rows: [
    ".................................................#.................................................",
    "...........................................#############...........................................",
    ".........................................#################.........................................",
    ".......................................#####################.......................................",
    ".....................................#######ooooooooooo#######.....................................",
    "....................................#####oooooooooooooo#oo#####....................................",
    "...................................#####ooooooooooooooooooo#####...................................",
    "..................................####ooooooooooo#ooooooo#ooo####..................................",
    ".................................####ooooooooooooooooooooooo#o####.................................",
    "................................####ooooooo#o#########o#ooo###o####................................",
    "................................###oooooooo#############oo#o#o#o###................................",
    "...............................####oooooo###################o#######...............................",
    "...............................###oooooo#####.........#####o#o#o####...............................",
    "..............................###oooooo####.............######o######..............................",
    "..............................###oooooo###...............####o#o#o###..............................",
    ".............................####oooo####.................######o#####.............................",
    ".............................###oooooo###.................###o#o#o####.............................",
    ".............................###ooooo#########################o###o###.............................",
    ".............................###ooooo##########################o#o####.............................",
    ".............................###ooooo###########################o#####.............................",
    ".............................###ooooo###oooooooooooooo#o#######o#o####.............................",
    "............................####ooo#o###o#ooo#o#o#o#o#o#o#o###o###o####............................",
    ".............................###ooooo##ooo#o#o#ooo#ooo#o#o#o###o#o####.............................",
    ".............................###o#ooo###o##oo###o###o###o#######o#####.............................",
    ".............................###ooooo##ooo###############o#o###o#o####.............................",
    ".............................###ooo#o#########################o###o###.............................",
    ".............................###oo########oo#ooo#ooo#ooo#########o####.............................",
    ".............................#########o#o#o#o#ooo#o#o#o#o#o#o#########.............................",
    "...........................########ooo#ooooooooooooooooooo#ooo#oo#######...........................",
    ".........................#######o#o#ooooooo#ooo#o#o#o#o#ooooo#o#o#o#######.........................",
    ".......................######ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o######.......................",
    "......................######o#ooooooo#ooo#################o#o#o#ooo#o#o######......................",
    ".....................######ooooooooooo#######################o#ooo#ooo#oo#####.....................",
    "...................#####o#o#ooo#ooo###########o###o###o#########o#o#ooo#o#o#####...................",
    "..................#####o#oooooooo######o#o#o#o#o#o#o#o#o#o#o######oo#ooooooo#####..................",
    ".................#####ooooooo#########################################o#o#o#o#####.................",
    "................####ooooooooo####o#o#o#o###################o#o#o#o#####ooo#ooo#####................",
    "...............#####ooooooo#######o##########oo#ooo#oo########o###o#####o#o#o#o#####...............",
    "..............####oooooooo###o#o#o######ooooooooo#ooooooooo######o#o#o###ooo#o#o#####..............",
    ".............#####ooo#oo##############oooooooo#o###o#oooooooo###############o###o#####.............",
    "............####ooooooo####o#o#####ooooooo#ooo#o###o#ooo#ooooooo#####o#o#####o#o#o#####............",
    "...........#####ooo#oo####o######oooooo#oooooooo###ooooo#oo#oooooo####o#######o#o#o#####...........",
    "..........####ooooooo####o#####ooooo#ooooooooooo###ooooooooooo#ooooo#####o#####o#o#o#####..........",
    "..........####ooo#oo##########oo#ooo#ooooooooooo###ooooooooooo#ooo#oo###########o###o####..........",
    ".........###ooooooo##o#o####ooooo#oooooooooooooo###oooooooooooooo#ooooo####o#o###o#o#o####.........",
    "........####oooooo####o####oooooo##ooooooooooooo###ooooooooooooo##oo#oo###########o#o#o####........",
    ".......####oooooo####o####oooo#ooo#ooooooooooooo###ooooooooooooo#ooo#oooo####o#####o#o#o####.......",
    ".......###o#oooo#########oo#oooooo#oooooooooooooo#oooooooooooooo#oo##oo#o###########o###o###.......",
    "......#####ooooo###o####oooo#ooooooooooooooooooooooooooooooooooooo#####oooo####o###o#o#oo####......",
    "......####ooooo###o####ooooooooooooooooooooooooooooooooooooooooo######ooooo#########o#o#o####......",
    ".....####ooooo###o####oo#oooooooooooooooooooooooooooooooooooooo##o#o#ooooo#oo####o###o#o#oo###.....",
    ".....###o#ooo########oooo#ooooooooooooooooooooooooooooooooooo########oooo#ooo###########o#o###.....",
    "....###oooooo##o#o##oooooooooooooooooooooooooooooooooooooooo###o#####oooooooooo##o#o###o#o#o###....",
    "....####ooo#########ooo#ooooooooooooooooooooooooooooooooooo##########oooooo##oo###o#####o#o####....",
    "...####ooooo###o###ooooooooooooooooooooooooooooooooooooooo###o#ooo##oooooooooooo###o###o#ooo####...",
    "...###o#o#oo#######oooooooooooooooooooooooooooooooooooooo######o####oooooooooooo########o#o#o###...",
    "...####oooo##o#o##oo###oooooooooooooooooooooooooooooooooo##o##oo####oooooooo###oo##o#o##ooooo###...",
    "..####o#ooo###o###oooo##oooooooooooooooooooooooooooooooo#####o#####oooooooo##oo#o#######o#o#o####..",
    "..###ooooo###o###ooooooo#oooooooooooooooooooooooooooooo##o#ooo#o###ooooooo#ooooooo###o###ooooo###..",
    "..####ooo########oo##ooooooooooooooooooooooooooooooooo#####oo######ooooooooooo##o#########o#o####..",
    ".###oooooo###o##oooooooooooooo###oooooooooooooooooooo##o##oo###o##ooooooooooooooooo##o###ooooo####.",
    ".###o#o#o#######ooooooooooooo########oooooooooooooooo#####o######oooooooooooooooooo###o###o#o#o###.",
    ".####oooo##o#o##oo#ooooooooooo##########oooooooooooo###o#o#o#o##oooooooooooooooo#oo##o#o##ooooo###.",
    ".###o#ooo######oooooooooooooooo#############ooooooo#####o######oooooooooooooooooo#oo##########o###.",
    ".###ooooo##o###ooooooooooooooooo#############ooooo#####o###o##oooooooooooooooooooooo###o###o#o####.",
    "####ooo########oo#oooooooooooooo###############ooo###########ooooooooooooooooooo##o###o#######o####",
    "###o#ooo###o###oooooooooooooooooo###############o##o#o#o#o##oooooooooooooooooooooooo###o###o#ooo###",
    "####oooo#######ooooooooooooooooooo##########################oooooooooooooooooooooooo##########o####",
    "###ooooo###o##ooooooooooooooooooooo################o###o###oooooooooooooooooooooooooo##o###o#ooo###",
    "####ooo###o###oo##oooooooooooooooooo######################ooooooooooooooooooooooo#o#o#########o####",
    "###ooooo###o##ooooooooooooooooooooooo##########o#o#o#o###oooooooooooooooooooooooooooo##o###o#ooo###",
    "####ooo#######oo########oooooooooooooo##################ooooooooooooooooooo########oo#########o####",
    "###ooo#o###o##o##########oooooooooooooo############o###ooooooooooooooooooo##########o##o###o#ooo###",
    "####ooo###o###oo########oooooooooooooooo##############ooooooooooooooooooooo#########o#########o####",
    "###o#ooo###o##ooooooooooooooooooooooooooooo##########oooooooooooooooooooooooooooooooo##o###o#ooo###",
    "####ooo#######oo##ooooooooooooooooooooooooooooo###o#ooooooooooooooooooooooooooooo##oo#########o####",
    "###ooo#o###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#ooo###",
    "####ooo###o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#######o####",
    "###o#ooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#ooo###",
    "####ooo########oo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oo##########o####",
    ".###ooooo##o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#o####.",
    ".###o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#######o###.",
    ".####ooo###o#o##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o###o#oo###.",
    ".###o#o#o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###########o###.",
    ".###oo#ooo###o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###o#ooo####.",
    "..####ooo#####o##oo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o#####o####..",
    "..###ooo#o###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#ooo###..",
    "..####ooo#o#######ooooo##ooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo###########o####..",
    "...####ooo###o#o##ooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo##o#o###o#oo###...",
    "...###o#o#o###o######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##############o###...",
    "...####o#ooo###o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o###o#ooo####...",
    "....####o#o#########oo##ooooooooooooooooooooooooooooooooooooooooooooooooooo###o###########o####....",
    "....###ooo#oo##o#o##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o###o#o#o###....",
    ".....###o#o#o#####o##oooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#oo####o#######o###.....",
    ".....####ooo#o###o####oo#ooooooooooooooooooooooooooooooooooooooooooooooooo#oo####o###o#oooo###.....",
    "......####o#o#o########oooooooooooooooooooooooooooooooooooooooooooooooooo#oo############o####......",
    "......#####ooo#o###o####oooo#ooooooooooooooooooooooooooooooooooooooooo#oooo####o###o#o#oo####......",
    ".......###o#o#o##########oo#ooooooo#ooooooooooooo#oooooooooooooo#oooooo#oo####o#######o#o###.......",
    ".......####o#ooo#####o####oooo#ooo#ooooooooooooo###ooooooooooooo#ooo#oooo####o#####o#ooo####.......",
    "........####o#o#o##########oo##oo##ooooooooooooo###ooooooooooooo##oo##oo##############o####........",
    ".........###oo#o#o###o#o####ooooo#oooooooooooooo###oooooooooooooo#ooooo####o#o###o#ooo####.........",
    "..........####o#o#o##########oo#o#oo#ooooooooooo###ooooooooooooooo##oo####o#########o####..........",
    "..........####oo#o#o#####o#####ooooo#ooooooooooo###ooooooooooo#ooooo#####o#####o#ooo#####..........",
    "...........#####o###o#############ooo#o#oo#ooooo###ooooo#oo#o#ooo#################o#####...........",
    "............####oo#o#o#####o#o#####ooooooo#ooo#o###o#ooo#ooooooo#####o#o#####o#ooo#####............",
    ".............#####o#o#########o######oo#ooo#ooo######oo#ooo#oo########o#########o#####.............",
    "..............####oo#o#o#o###o#o#o######ooooooooo#ooooooooo######o#o#o###o#o#ooo#####..............",
    "...............#####o#########################ooo#ooo#########################o#####...............",
    "................####oo#o#o#o#####o#o#o#o###################o#o#o#o#####o#o#ooo#####................",
    ".................#####o#o#############o###o###########o###o###o###########o#o#####.................",
    "..................#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#######o#o#ooooo#####..................",
    "...................#####o###############################################o#o#####...................",
    ".....................######o#o#o#o#o#o#######################o#o#o#o#oooo#####.....................",
    "......................######o#o#####################################o#o######......................",
    ".......................######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o######.......................",
    ".........................#######o#o#o#########################o#o#o#######.........................",
    "...........................########ooo#ooooo#o#o#o#o#o#ooooooo#oo#######...........................",
    ".............................#########o#o#o#o#o#o#o#o#o#o#o#o#########.............................",
    "...............................###########oo#ooo#ooo#ooo############...............................",
    "..................................###############################..................................",
    ".....................................#########################.....................................",
    "..........................................###############.........................................."
  ] };

  const pin = { x: 53, y: 66, rows: [
    ".....#####.....",
    "....#######....",
    "...#########...",
    "..###ooooo###..",
    ".###ooooo#o###.",
    "###ooooooo#o###",
    "####ooo#o#o####",
    "###ooooooooo###",
    "###oo#ooo######",
    "###ooo#ooo#o###",
    ".###o#o#######.",
    "..###o#o#o###..",
    "...#########...",
    "....#######....",
    ".....#####....."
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

  const { round:R, sin, cos, PI, floor, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%84,a=floor(t/2)*PI/21-PI/2,x=cos(a),y=sin(a);
    paint(watch);
    stroke(60-R(9*x),73-R(9*y),60+R(27*x),73+R(27*y),1);
    disk(60-R(8*x),73-R(8*y),2);
    paint(pin);
    if(t>16&&t<27)glint(29,42,R(2.2*min(3,27-t,t-16)));
    return canvas;
  };
})();
return pocketwatch_mono;
},
function(){
const sleepingbag_mono = (() => {
  // 寝袋　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const bag = { x: 22, y: -1, rows: [
    "................................#############................................",
    "............................#####################............................",
    ".........................############################........................",
    ".......................################################......................",
    ".....................####################################....................",
    "...................##############o###o###o###o#############..................",
    ".................###########o#o#ooooooooooooo#o#o#o#########.................",
    "................###########o#ooo#ooo#ooo#ooo#ooo###o#########................",
    "...............#######o#o#ooooooooooooooooooooooo#o#o#o########..............",
    ".............########o###o#o#o#o#o#o#o#o#o#o#o#o#o###o##########.............",
    "............########o#ooooooooooooooooooooooooooooo#o#o#o#o######............",
    "............#######o#ooo#ooo#ooo###o###o###o#ooo###o###o###o######...........",
    "...........#####o#o#ooooooooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o######..........",
    "..........#######o#o#o#o#o###o###o###o###o###o###o###o###o###o######.........",
    ".........#####o#o#ooooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "........#######o#ooo#ooo#ooo###o###o###o###o###o###o###o###o###o#####........",
    ".......#######o#ooooooooo#o#o#o###############o#o#o#o#o#o#o#o#o#o#####.......",
    ".......######o#o#o#o#oo##o#######################o###o###o###o########.......",
    "......######o#ooooo#ooo#o#######o#o#o#o#o#o#o#######o#o#o#o#o#o#o######......",
    "......#####o#ooo#o#o###o###############################o###o###o########.....",
    ".....#####o#ooooooooo#o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o###o###################################o###o###o#######....",
    "....######ooooooo#o#o###o#o#o#o###############o#o#o#o###o#o#o#o#o#o######....",
    "....######oo#ooo###o#######################################o###o###o#####....",
    "...#####o#ooooooo#o###o#o#o#####o#ooo#ooo#ooo#####o#o#o###o#o#o#o#o#o#####...",
    "...######o#o#oo##o#############o#o#########o#o###############o###o###o####...",
    "...#####ooooooo#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o######..",
    "..#####o#ooo#o#o###########o###o###o###o###o###o#o#############o###o#######..",
    "..####o#ooooo#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#oo##o#o#o###o#o#o#o#o####..",
    "..#######o#ooo###########o#########################o#############o###o######.",
    ".#####ooooooo#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#####.",
    ".######o#ooo###########o###o###o#o#o#o#o#o#o#o#o###o#o#########o###o########.",
    ".#####ooooooo###o#o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o###o#o#o#o#####.",
    ".####o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#################o###o######.",
    ".#####ooooo#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#####.",
    "#######o#o#o###########o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o###o#####",
    "######o#o#o#o###o###o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o#o#o#o######",
    "#####o###o###o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o###o#######",
    "######o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o######",
    "#######o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#####",
    "######o#o#o#o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#o#o#o######",
    "#####o###o###o###################################################o###o#######",
    "####o#o#o#o#o###################################################o#o#o#o######",
    "#######o##################+++++++++++++++++++++++++++##################o#####",
    "######o##########+++++++++++++++++++++++++++++++++++++++++############o######",
    "#####o######++++++++++++++++++++++++++++++++++++++++++++++#######+###########",
    "#########+++++++++oooooooooooooooooooooooooooooooooooo+++#########++#########",
    "#######++++o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo++#########++++#######",
    "#####+++oooooooooooooooooooooooooooooooooooooooooooooo+++#########++++++#####",
    "####+++o#o#o#o#o#o+++++++++++++++++++++++++++++++++++++++#########++++++#####",
    "####++++ooo+++++++++++++++++++++++++++++++++++++++++++++###ooooo###++++++####",
    "###+++++++++++++++++++++++++++++++++++++++++++++++++++++##ooooooo##++++++####",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++##ooooooo##++++++####",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++##ooooooo##++++++####",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++##ooooooo##++++++####",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++##ooooooo##++++++###.",
    "####++++++++++++++++++++++++++++++++++++++++++++++++++++##o#o#o#o##+++++####.",
    "####++++###+++++++++++++++++++++++++++++++++++++++++++++##o##o##o##++#######.",
    "########+++######+++++++++++++++++++++++++++++++++++++++##o#o#o#o###########.",
    "#############++++##########+++++++++++++++++++++######++##oo#o#oo###########.",
    "###################+++++++######################++++++++##o#o#o#o###########.",
    "#######+++##################+++++++++++++++++++###########o##o##o##+++######.",
    "#####+++ooooooo###########################################ooooooo##+++++####.",
    "####+++o#ooo#ooo#o++++###############################+++###ooooo###+++++####.",
    "####++++ooo++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "###++++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++####o####+++++++###.",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++#########++++++####.",
    ".###++++###++++++++++++++++++++++++++++++++++++++++++++++#########+++######..",
    ".#######+++######++++++++++++++++++++++++++++++++++++++++##################..",
    ".############++++##########+++++++++++++++++++++######+++####o#############..",
    ".##################+++++++######################++++++++###################..",
    ".######+++##################+++++++++++++++++++###################++++#####..",
    ".####+++ooooooo###################################################++++++####.",
    ".###+++o#o#o#o#o#o++++###############################++++####o####++++++####.",
    "####++++ooo++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "###++++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    "####+++++++++++++++++++++++++++++++++++++++++++++++++++++####o####+++++++####",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++####",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++#########+++++++###.",
    ".###+++++++++++++++++++++++++++++++++++++++++++++++++++++#########++++++####.",
    ".###++++###++++++++++++++++++++++++++++++++++++++++++++++####o####+++######..",
    ".#######+++######++++++++++++++++++++++++++++++++++++++++#################...",
    ".############++++##########+++++++++++++++++++++######+++#################...",
    ".##################+++++++######################++++++++##################...",
    ".####o###+##################+++++++++++++++++++############o#o###+++######...",
    ".#######+++oooo##################################################++++#####...",
    ".######+++oo#ooo#ooo++###############################+++#########+++++####...",
    ".######++++ooo++++++++++++++++++++++++++++++++++++++++++#########+++++####...",
    ".#####++++++++++++++++++++++++++++++++++++++++++++++++++###o#o###+++++####...",
    ".######+++++++++++++++++++++++++++++++++++++++++++++++++#########+++++####...",
    ".######++++++++++++++++++++++++++++++++++++++++++++++++##########+++++####...",
    ".######++++++++++++++++++++++++++++++++++++++++++++++++#########++++++####...",
    ".######++++++++++++++++++++++++++++++++++++++++++++++++####o####++++++###....",
    "..#####++++++++++++++++++++++++++++++++++++++++++++++++#########+++++####....",
    "..#####++++###+++++++++++++++++++++++++++++++++++++++++#########+++######....",
    "..#########+++#####++++++++++++++++++++++++++++++++++++##################....",
    "..#############++++#########++++++++++++++++++++######+##o#o############.....",
    "...#####o###########+++++++######################+++++############o#####.....",
    "...#########################+++++++++++++++++++################++#######.....",
    "...#####o###+++oo##############################################++######......",
    "....#######+++#o#o#o#o+#############################++#########+++#####......",
    "....#######++++ooo+++++++++++++++++++++++++++++++++++++#######++++####.......",
    ".....#####+++++++++++++++++++++++++++++++++++++++++++++#######++++####.......",
    ".....######+++++++++++++++++++++++++++++++++++++++++++++#####+++++####.......",
    "......#####+++++++++++++++++++++++++++++++++++++++++++++++#+++++++####.......",
    ".......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++####.......",
    ".......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++###........",
    "........###++++++++++++++++++++++++++++++++++++++++++++++++++++++####........",
    "........###++++###+++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".........#####+++#####+++++++++++++++++++++++++++++++++++++++######..........",
    "..........#######++++########+++++++++++++++++++######++++########...........",
    "...........###########++++++#####################++++############............",
    "............#################+++++++++++++++++################...............",
    "...............##############################################................",
    ".................###########################################.................",
    "...................#######################################...................",
    ".....................##################################......................",
    ".........................############################........................",
    "..............................##################............................."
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

  const { round:R, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%62;
    bag.rows.forEach((row,j)=>{
      const y=bag.y+j,lag=max(0,y-44)*.15;
      const lift=pulse(t-lag,0,10,19,36),amount=max(0,min(1,(y-36)*.068));
      const delta=R(4.5*lift*amount),width=row.length+2*delta;
      for(let i=0;i<width;i++){
        const k=R(i*(row.length-1)/(width-1)),x=bag.x+i-delta;
        const n=k<11||k>61?10:(y-40)%14>11?8:5;
        dot(x,y,row[k]==='+'?shade(x,y,n):row[k]);
      }
    });
    return canvas;
  };
})();
return sleepingbag_mono;
},
function(){
const watercanister_mono = (() => {
  // ポリタンク　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tank = { x: 4, y: 0, rows: [
    "................................................######################################...........................",
    ".............................................############################################........................",
    "...........................................#################################################.....................",
    "..........................................######oooooooooooooooooooooooooooooooooooooo########...................",
    ".........................................####o#oooooooooooooooooooooooooooooooooooooooooo#######.................",
    "........................................####oooooooooooooooooooooooooooooooooooooooooooooooo#####................",
    ".......................................####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o####...............",
    "......................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    ".....................................####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####.............",
    ".....................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.............",
    "....................................###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###............",
    "....................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###............",
    "....................................###ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o####...........",
    "...................................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    "...................................###oo#ooooo#o#######################################o#o#o#ooo#o####...........",
    "...................................###ooooooooo#oooooooooooooooooooooooooooooooooooooo##oooooooooooo###..........",
    "...................................###oo#ooooo#o#o###################################o#o###o#ooo#o#o###..........",
    "..................................###oooooooo#oooo#####################################ooooooooooooo###..........",
    "..................................###o#o#ooo###o#o#####################################o#o#o#ooo#o#o####.........",
    "..................................###ooooooooooooo###................................###ooooooooooooo###.........",
    "...............######################o#o#ooo#o#o#o###................................####o#o##oo#o#o####.........",
    "..............#############################o#ooooo###................................###ooooo#ooooooo###.........",
    ".............###############################oo#o#o###................................####o#o##oo#o#o####.........",
    "............####ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooo###................................###ooooo##oooooo###.........",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###................................####o#o#o#o#o#o####.........",
    "............###oo#ooo#ooo#ooo#ooo#ooo#ooo#o##ooooo###................................###ooooooooooooo###.........",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###................................####o#o#o#o#o#o####.........",
    "............####ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooo###................................###oooooo#oooooo###.........",
    "............###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######################################o#o#o#o#o#o####.........",
    "............###oo################################################################################oooo###.........",
    "............############################################################################################.........",
    "..........###############################################################################################........",
    "........###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.......",
    ".......##############################################################################oooooooooooooo########......",
    "......###################################################################################o#o#o#o#o#o########.....",
    ".....##########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooo######....",
    "....#########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#####....",
    "...########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo#####...",
    "...#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o####...",
    "..#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo#####..",
    "..#######ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo####o#o#o#o#o#o#####..",
    ".#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooo#####.",
    ".#######oooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o######.",
    ".######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo#o#oooooo####.",
    "#######o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o####.",
    "#######oooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo##oooo#o#oooooo#####",
    "#######ooooooo#ooooo#o###o##oooooooooooooooooooooooooooooooooooooooooooooo###o###oooooooooooo##o#o#o#o#o#o#o#####",
    "#######oooooooooooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#ooooooooooo##oooo#o#oooooo#####",
    "#######o#ooo#o#o#o#o#o#ooo#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o#o#ooo#ooo###o#o#o###o#o#o#####",
    "####o##oooooooooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#ooooooooo##oooo#o#oooooo#####",
    ".######ooooooo#ooo#o#o#ooooo#o##oooooooooooooooooooooooooooooooooooooo###o#ooooo#o###oooooooo##o#o#o#o#o#o#o#####",
    ".###o##oooooooooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooo#ooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "..#####o#ooo#o#o###o#o#o#ooooo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooooo#o#o#o##oo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooo#ooooooooooooooo#o#ooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooo#o#o#o#o#ooooo#o###ooooooooooooooooooooooooooooo#o#ooooo#o#o#o#o###oooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooo#ooooooooooooooooooo#ooooooooooooooooooooooooooo#ooooooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#o#o#o#o#o#o#ooooo#o###o#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#o#o#o#o#o#o#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooo#ooooooooooooooooooo#ooooooooooooooooooooooo#ooooooooooooooooo#ooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooo#o#o#o#o#o#ooooo#o###ooooooooooooooooooo#o#o#ooooo#o#o#o#o#o#oooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooo#ooooooooooooooooooo#ooooooooooooooooo#o#ooooooooooooooooo#ooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#o#o#o#o#o#o#o#ooooo#o#o#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o###o#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooo#o#ooooooooooooooooo#ooooooooooooo#ooooooooooooooooooo#ooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooooooo#o#o#o#o#o#ooooo#o#ooooooooooo#o#o#ooooo#o#o#o#o###oooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooo#ooooooooooooooooo#o#ooooooo#ooooooooooooooooooo#ooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#ooo###o#o#o#ooo#o#o#o#o###o#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooo#ooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o###o#ooooooo#o#o#o#o###oooooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo#o#ooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooooooooooooooo#ooooo#o#o#o#o#o#ooooo#o#o#o#o#o##ooooooooooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooooooooooo#ooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o###o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#ooooooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#oooooooooooooooooooooooo#oooo#o#ooooo#o#o#o###o#oooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooooooooooooo#ooooooooooooooooooooooo#ooooooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooooooooooooooooo#o#o#oo#oooo#o#o#o#o#o#o#o###oooooooooooooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooooooooooo#o#ooooooo#ooooooooooooooooooo#ooooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooooooo#ooooooooooooo#o#ooooooooooooooooo#ooooooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooooooooooooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#oooooooooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooooooo#ooooooooooooooooooo#ooooooooooooooooo#o#ooooooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo#ooo###o#o#ooooo#o#o#o#o###o#o#o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooooooooo#ooooooooooooooooooo#ooo#ooooooooooooooooooo#ooooooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#oooooooooooo##o#ooooo#o#o#o#o#o###ooooo###o#o#o#o#ooooo#o#o#oooooooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooooooooo#ooooooooooooooooo#o#ooooooo#ooooooooooooooooooo#ooooooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo#ooo###o#ooooo#o#o#o#o#o##oo#ooo#ooo###o#o#o#o#ooooo#o#o#ooo#ooo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooooooo#o#ooooooooooooooooo#ooooooooooooo#ooooooooooooooooooo#ooooooooooooooo##oooo#o#oooooo#####",
    "...####ooooooo#ooooooo###o#ooooo#o#o#o#o#o##oooooooooooooo###o#o#o#o#ooooo#o#o##ooooooooooooo##o#o#o#o#o#o#o#####",
    "...#o##oooooooooooooo#ooooooooooooooooooo#ooooooooooooooooo#ooooooooooooooooooo#ooooooooooooo##oooo#o#oooooo#####",
    "...####o#ooo#o#o#ooo###o#ooooo#o#o#o#o#o##oo#ooo#ooo#ooo#ooo###o#o#o#o#o#ooooo#o##oo#ooo#ooo###o#o#o###o#o#o#####",
    "...#o##oooooooooooo#ooooooooooooooooooo#ooooooooooooooooooooo#o#ooooooooooooooooo#ooooooooooo##oooo#o#oooooo#####",
    "..#####ooooooo#ooo###o#ooooo#o#o#o#o#o#oooooooooooooooooooooooo##o#o#o#o#o#ooooo#o##ooooooooo##o#o#o#o#o#o#o#####",
    ".###o##oooooooooo#ooooooooooooooooooo#ooooooooooooooooooooooooooo#ooooooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    ".######o#ooo#o#o###o#o#ooo#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#ooo#o#o#ooo#ooo###o#o#o###o#o#o#####",
    "####o##oooooooooo#ooooooooooooooo#o#ooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "#######ooooooo#o#o#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#o#oooooooo##o#o#o#o#o#o#o#####",
    "#######oooooooooo#ooooooooooooo#ooooooooooooooooooooooooooooooooooooo#ooooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "#######o#ooo#o#o###o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo###o#o#o###o#o#o#####",
    "#######oooooooooo#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#ooooooooo##oooo#o#oooooo#####",
    "#######ooooooooooo###o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##ooooooooo##o#o#o#o#o#o#o#####",
    "#######oooooooooooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#ooooooooooo##oooo#o#oooooo#####",
    "#######o#ooo#ooo#ooo###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o##oo#ooo#ooo###o#o#o###o#o#o#####",
    "#######oooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo##oooo#o#oooooo#####",
    "#####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#####",
    "#####o##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooo#o#oooooo#####",
    ".####o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o###o#o#o#####",
    ".####oo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo##ooooooooooooooo#####",
    ".#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#####",
    ".#####oo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo####.",
    "..#####o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o######.",
    "..#####ooo#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooooooooooooo####..",
    "...######o#o###############################################################################o#o#o#o#o#o#o#o#####..",
    "...######oooo##############################################################################oooooooooooooo#####...",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    ".....########################################################################################################....",
    "......######################################################################################################.....",
    ".......###################################################################################################.......",
    ".........###############################################################################################.........",
    "...........##########################################################################################............"
  ] };

  const cap = { x: 12, y: 8, rows: [
    ".....#################################.....",
    "...#####################################...",
    "..#######################################..",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o###o###o###o###o###o###o###o###o###o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o###o###o###o###o###o###o###o###o#####",
    "###########################################",
    ".##########################################",
    ".#########################################.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...#####################################...",
    ".....#################################....."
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
    const t=frame%48,twist=pulse(t,2,14,18,32),up=-R(7*twist);
    paint(tank);
    for(let y=23+up;y<34;y++){
      stroke(20,y,46,y,0);
      if(y%3)stroke(22,y,44,y,0,'o');
    }
    paint(cap,0,up);
    for(let i=0;i<3;i++){
      const x=18+i*9+R(16*twist)%9;
      stroke(x,15+up,x,21+up,1);
      stroke(x+1,15+up,x+1,18+up,0,'o');
    }
    return canvas;
  };
})();
return watercanister_mono;
}
]);
