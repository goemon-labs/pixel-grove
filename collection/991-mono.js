window.pixelBatch("991-mono",[
function(){
const play_mono = (() => {
  // 再生　12fps・36コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const playMark = { x: 5, y: -2, rows: [
    "..........#######................................................................................................",
    "........############.............................................................................................",
    "......################...........................................................................................",
    ".....##################..........................................................................................",
    "....#####################........................................................................................",
    "...########################......................................................................................",
    "..########o#o#o#o############....................................................................................",
    "..######oooooooooooo###########..................................................................................",
    ".######oo#ooo#ooo#ooo############................................................................................",
    ".######ooooooooooooooooo###########..............................................................................",
    ".#####o#o#o#o#o#o#o#o#o#o############............................................................................",
    "######oooooooooooooooooooooo###########..........................................................................",
    "######ooo#ooo#ooo#ooo#ooo#ooo###########.........................................................................",
    "######oooooooooooooooooooooooooo##########.......................................................................",
    "######o#o#o#ooooooooooo#o#o#o#o#o###########.....................................................................",
    "#####oooooooooooooooooooooooooooooo###########...................................................................",
    "######ooo#ooooooo#ooooooooooo#ooo#ooo###########.................................................................",
    "#####oooooooooooooooooooooooooooooooooo###########...............................................................",
    "######o#ooooooo#ooo#ooo#ooooooo#o#o#o#o#o##########..............................................................",
    "#####oooooooooooooooooooooooooooooooooooooo##########............................................................",
    "######ooooooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo##########..........................................................",
    "#####ooooooooooooooooooooooooooooooooooooooooo###########........................................................",
    "######o#ooooooo#ooooooo#ooo#ooo#ooooooo#o#o#o#o############......................................................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooo###########....................................................",
    "######ooooooo#ooooooooooo#ooo#ooo#ooooooo#ooo#ooo#o############..................................................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooo##########.................................................",
    "######o#ooooooooooooooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o###########...............................................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.............................................",
    "######ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o###########...........................................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.........................................",
    "######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o###########.......................................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.....................................",
    "######ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o###########...................................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.................................",
    "######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o#o##########................................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########..............................",
    "######ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o############............................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########..........................",
    "######o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#o#o#o#o############........................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########......................",
    "######ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o###########.....................",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########...................",
    "######o#ooooooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o###########.................",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########...............",
    "######ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o###########.............",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########...........",
    "######o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o###########.........",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########........",
    "######ooooooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.......",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########.....",
    "######o#ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########...",
    "######ooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooo######.",
    "######ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooooo######",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo######",
    "######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#oooooo#####.",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o########",
    "#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#oooooo########",
    "######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#oooo##########",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o#o############",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#o#o#ooo############.",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#############.",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######o#o#oooo##############..",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o#o#o################..",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######o#o#o#oo#################...",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o##################....",
    "#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#######o#o#o#oo##########o########.....",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###ooo#########o###o####################......",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooooo###o#o#o#ooo#########o##########.......",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o######################........",
    "#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooooo#o#o#o#ooo#########o############.........",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#oooooo####o###o#######################...........",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooooooo#o#o#o#ooo#########o############.............",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#####################...............",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#########o#o##########.................",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#oooooo####o###o#o#######o#############...................",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#########o#o###########....................",
    "######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#########o############......................",
    "#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#oooooooo##o#o#o#o#########ooo###########........................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o##ooooo####o###o#o#########o############..........................",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#oooooooo##o#o#o#o#o#######o#o###########............................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#########o############..............................",
    "#####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o########oo###########................................",
    "######o#o#o#o#o#o#o###o###o###o###o###o#ooooooo###o###o###########o#############.................................",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#########o############...................................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#########o#############.....................................",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#oo#######oo#o##########.......................................",
    "######o###o###o###o###o###o###o##oooooo###o###o###o#######o#############.........................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#o#########ooo##########...........................................",
    "######o#o#o#o#o#o#o#o#o#o#o#oooooooo##o#o#o#o#o#########o############............................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#oooooo##o#o#o#o#oo########ooo###########..............................................",
    "######o###o###o###o###o##oooooo###o###o###o#########o############................................................",
    "#####o#o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#o#######ooo###########..................................................",
    "######o#o#o#o#o#o#o#o#ooooo###o#o#o#o#o#########o############....................................................",
    "#####o#o#o#o#o#o#o#o#o##oo###o#o#o#o#o#######ooo###########......................................................",
    "######o###o###o###o#######o###o###o#########o#############.......................................................",
    "#####o#o#o#o#o#o#o#######o#o#o#o#o########oo############.........................................................",
    "######o#o#o#o#o#######o#o#o#o#o#########o#############...........................................................",
    "#######o#o#o#o#######o#o#o#o#o########oo#o##########.............................................................",
    "######o###o#######o###o###o#o#######o#############...............................................................",
    "#######o#o#o#o###o#o#o#o#o#########o#o##########.................................................................",
    "######o#o#o#o#o#o#ooo#o#o#####################...................................................................",
    "#######ooo#o#o#ooooo#o###########o###########....................................................................",
    "########o#o###oo##o########################......................................................................",
    "#######o#o#o#o#o#o###########o###########........................................................................",
    "########o#o#o#o#o######################..........................................................................",
    "###########ooo###########o###########............................................................................",
    "###################################..............................................................................",
    ".####################o############...............................................................................",
    ".###############################.................................................................................",
    "..#####o#########o############...................................................................................",
    "..##########################.....................................................................................",
    "...########o#o############.......................................................................................",
    "...#####################.........................................................................................",
    "....###################..........................................................................................",
    ".....################............................................................................................",
    ".......############..............................................................................................",
    ".........#######................................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 18, 1, 1);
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
    const t=frame%36;
    const step=7.5*pulse(t,3,9,11,17)-2.8*pulse(t,14,18,19,25);
    paint(playMark,R(step));
    return canvas;
  };
})();
return play_mono;
},
function(){
const pause_mono = (() => {
  // 一時停止　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const left = { x: 5, y: 0, rows: [
    "............##########################............",
    ".........################################.........",
    ".......####################################.......",
    "......######################################......",
    ".....########################################.....",
    "....#########ooo#ooo#ooo#ooo#ooo#ooo#o########....",
    "...#######o#o#o#o#ooo#ooo#ooo#ooo#o#o#o########...",
    "..######oooooooooooooooooooooooooooooooo#o######..",
    "..######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#####..",
    ".######o#ooooooooooooooooooooooooooooooooo#######.",
    ".#####o#o#ooooooooooooooooooooooooooo#ooo########.",
    ".#####oooooooooooooooooooooooooooooooooooo#o#####.",
    "######o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#######",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######ooo#ooo#ooooooooooooooo#ooo#ooo#ooo###o#####",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######o#ooooooooooooooooooooooo#ooo#ooo#ooo#######",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######ooooooo#ooooooo#ooo#ooo#ooo#ooo#o#o###o#####",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######ooooooo#ooooooo#ooo#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooooooooooooooooooooooo#o######",
    "######o#ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooooooooooooooo#o#o######",
    "######ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooooooooooooooooooo#ooo#o######",
    "######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooooooooooo#ooo#o#o######",
    "######ooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooooooooooooooo#ooo#ooo#o######",
    "######o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooooooo#ooo#ooo#o#o######",
    "######ooo#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooooooooooo#ooo#ooo#ooo#o######",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######",
    "#####ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######",
    "#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooo#o######",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#####",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#######",
    "#######ooooooooooooooooooooooooooooooooo#o#o######",
    "######o#o#ooooooooooooooooooooooooooooo#o#########",
    "#######o#ooooooooooooooooooooooooooooo#o#o########",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########",
    "#############o#o#o#o#o#o#o#o#o#o#o#o#o############",
    ".################################################.",
    ".##########################################o#####.",
    ".#######o########################################.",
    "..#######o#o###########################o#o######..",
    "..##############################################..",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "...#########o###o###o###o#o#o#o#o#o#o##########...",
    "....###########o#o#o#o#o#o#o#o#o#o#o##########....",
    ".....########################################.....",
    "......######################################......",
    "........##################################........",
    "..........##############################..........",
    ".............########################............."
  ] };

  const right = { x: 66, y: 0, rows: [
    "............##########################............",
    ".........################################.........",
    ".......####################################.......",
    "......######################################......",
    ".....########################################.....",
    "....########ooo#ooo#ooo#ooo#ooo#ooo#oo########....",
    "...########o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#######...",
    "..######ooooooooooooooooooooooooooooooooo#######..",
    "..#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######..",
    ".#######ooooooooooooooooooooooooooooooooo#o######.",
    ".######o#ooo#ooooooooooooooooooooooo#ooo###o#####.",
    ".#####ooooooooooooooooooooooooooooooooooooo######.",
    "#####o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo########",
    "#####oooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#o#ooooooo#ooooooooooo#ooo#ooo#ooo#o#o######",
    "#####oooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#ooooooo#ooooooooooooooo#ooo#ooo#ooo########",
    "#####oooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o######",
    "#####oooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o########",
    "#####oooooooooooooooooooooooooooooooooooooo#o#####",
    "#####o#o#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooooooooooooooooooo#o#o#####",
    "#####o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooooooooooooooooooooooo#ooo#o#####",
    "#####o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooooooooooooooo#ooo#o#o#####",
    "#####o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooooooooooooooooooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooooooooooo#ooo#ooo#o#o#####",
    "#####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooooooooooooooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooooooo#ooo#ooo#ooo#o#o#####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo########",
    "#####oooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########",
    "######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    "#####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o######",
    "######ooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o########",
    "######o#ooooooooooooooooooooooooooooooo#o#o#######",
    "#######o#ooooooooooooooooooooooooooooo#o###o######",
    "########o#ooooooooooooooooooooooooooo#o#o#o#######",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "############o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    ".################################################.",
    ".#####o##########################################.",
    ".######o#########################################.",
    "..######o#o###########################o#o#######..",
    "..##############################################..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "...########o###o###o###o###o#o#o#o#o###########...",
    "....##########o#o#o#o#o#o#o#o#o#o#o###########....",
    ".....########################################.....",
    "......######################################......",
    "........##################################........",
    "..........##############################..........",
    ".............########################............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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
    const distance=R(4.5*pulse(frame%40,4,10,15,23));
    paint(left,-distance);
    paint(right,distance);
    return canvas;
  };
})();
return pause_mono;
},
function(){
const stop_mono = (() => {
  // 停止　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const back = { x: 3, y: 7, rows: [
    ".................#################################################################################.................",
    "..............#######################################################################################..............",
    "...........#############################################################################################...........",
    "..........###############################################################################################..........",
    "........###################################################################################################........",
    ".......#####################################################################################################.......",
    "......#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......",
    ".....#########################################################################################################.....",
    "....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########....",
    "....###########################################################################################################....",
    "...########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "..###############################################################################################################..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "..###############################################################################################################..",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    ".#################################################################################################################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "###################################################################################################################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "########################################################################################################o#o########",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######",
    ".#######################################################################################################o#########.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####################################################################################################o#o#########.",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######..",
    "..####################################################################################################o##########..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...###########o#####################################################################################o#o#########...",
    "....#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######....",
    "....############o#o###########################################################################o#o#o#o##########....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o##########.....",
    "......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############......",
    ".......##############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#############.......",
    "........###################################################################################################........",
    "..........###############################################################################################..........",
    "...........#############################################################################################...........",
    "..............#######################################################################################..............",
    ".................#################################################################################................."
  ] };

  const front = { x: 3, y: 0, rows: [
    ".................#################################################################################.................",
    "..............#######################################################################################..............",
    "...........#############################################################################################...........",
    "..........###############################################################################################..........",
    "........###################################################################################################........",
    ".......###########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###########.......",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......",
    ".....#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "...#######o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######...",
    "..######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "..######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####..",
    ".#####o#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####o#o#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "######o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooooooooo#####",
    "######o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooo#####",
    "######o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####",
    "######o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#####",
    "######o#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#####",
    "######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#####",
    "######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#####",
    "######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#ooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o######",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o######",
    "#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#####",
    "########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o##oo#######o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o########",
    "#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#####",
    "########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###ooooo#######o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o#o#####",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o########",
    "#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#####o#o#######",
    ".#######o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###ooo#o###o###o#####.",
    ".######o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#####o#o######.",
    ".#####o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooo#######o#######.",
    "..#####o#o#o#o#####o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#####..",
    "..######o###o###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooo#o#######o########..",
    "..#######o#o#o#o#########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######o#o#o#######..",
    "...#######o###o#######################################################################################o#########...",
    "....#######o#o#o#o#o###############################################################################o#o#o#######....",
    "....########o###o###o###########################################################################o###o##########....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "......########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########......",
    ".......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.......",
    "........###################################################################################################........",
    "..........###############################################################################################..........",
    "...........#############################################################################################...........",
    "..............#######################################################################################..............",
    ".................#################################################################################................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 18, 1, 1);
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
    const t=frame%44;
    const press=pulse(t,4,9,16,22)-.23*pulse(t,20,24,25,31);
    paint(back);
    paint(front,0,R(9*press));
    return canvas;
  };
})();
return stop_mono;
},
function(){
const next_mono = (() => {
  // 次へ　12fps・40コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const nextMark = { x: 12, y: -1, rows: [
    ".............................#####...........................................................",
    "...........................#########.........................................................",
    ".........................#############.......................................................",
    "........................###############......................................................",
    ".......................#################.....................................................",
    "......................###################....................................................",
    ".....................#######oooooo########...................................................",
    "....................#######o#o#o#o#o#######..................................................",
    "...................######oooooooooooo#######.................................................",
    "..................#######o#o#ooo#o#o#o#######................................................",
    ".................######ooooooooooooooooo#######..............................................",
    "................#######o#o#ooo#ooo#o#o#o########.............................................",
    "...............######ooooooooooooooooooooo#######............................................",
    "..............#######o#o#ooo#ooo#ooo#o#o#o########...........................................",
    ".............######ooooooooooooooooooooooooo#######..........................................",
    "............#######o#o#ooo#ooooooo#ooo#o#o#o########.........................................",
    "...........######ooooooooooooooooooooooooooooo#######........................................",
    "..........#######o#o#ooo#ooooooooooo#ooo#o#o#o########.......................................",
    ".........######ooooooooooooooooooooooooooooooooo#######......................................",
    "........#######o#o#ooo#ooooooooooooooo#ooo#o#o#o########.....................................",
    ".......######ooooooooooooooooooooooooooooooooooooo#######....................................",
    "......#######o#o#ooo#ooooooooooooooooooo#ooo#o#o#o########...................................",
    ".....######ooooooooooooooooooooooooooooooooooooooooo#######..................................",
    "....#######o#o#ooo#ooooooooooooooo#ooooooo#ooo#o#o#o########.................................",
    "...######ooooooooooooooooooooooooooooooooooooooooooooo#######................................",
    "..#######o#o#ooo#ooooooooooooooo#o#o#ooo#ooooooo#o#o#o########...............................",
    "..######oooooooooooooooooooooooooooooooooooooooooooooooo#######..............................",
    ".######o#o#ooo#ooooooooooooooo#o#o#o#o#ooo#ooooooo#o#o#o########.............................",
    ".######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######............................",
    ".######o#ooo#ooooooooooooooo#o#o#o#o#o#o#ooo#ooooooo#o#o#o########...........................",
    "######oooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..........................",
    "#######o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#o#o######.........................",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.......................",
    "#######o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#######......................",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....................",
    "#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#######....................",
    "########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    "#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#######..................",
    "#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.................",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#######................",
    ".###########ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######...............",
    "..###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#######..............",
    "..############ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######.............",
    "...############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#######............",
    "....############ooo#oo#oooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######...........",
    ".....############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o#######..........",
    "......############ooo#oo#oooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######.........",
    ".......############o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#######........",
    "........############ooo#oo##ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######.......",
    ".........##############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#######......",
    "..........#############oo#oo##ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######.....",
    "...........##############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#######....",
    "............#############oo#oo##ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#######...",
    ".............##############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#######..",
    "..............#############oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..",
    "...............##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".................############oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    "..................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "...................############oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "....................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".....................###########ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo######",
    "......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######",
    "......................########o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######",
    "....................########ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o########",
    "...................########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#########",
    "..................########o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o##########",
    ".................########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o##########.",
    "...............#########ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o###########.",
    "..............#########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o###########..",
    ".............#######o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o############..",
    "............#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######o#o#o############...",
    "...........#######o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#####o#o#o#o############....",
    "..........#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########o#o############.....",
    ".........#######o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o############......",
    "........#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######o#o#o############.......",
    ".......#######o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#####o#ooo#o############........",
    "......#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#########o#o############.........",
    ".....#######o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o############..........",
    "....#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######o#o#o############...........",
    "...######oo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#####o#ooo#o############............",
    "..#######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#########o#o############.............",
    "..######o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o############..............",
    ".######o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######o#o#o############...............",
    ".#######ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#####o#ooo#o############................",
    "#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo#######o#o#o############.................",
    "######o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo#####o#o#o#o############..................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######o#o#o############...................",
    "######o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#ooooo###o#o#o#o##############....................",
    "#######o###o#o#o#o#o#o#o###o###o###o###o###oooo########o################.....................",
    "######o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#ooooo###o#o#o#o##############......................",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o###o#o##############.......................",
    "########o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooo###o#o#o#o#############.........................",
    "###########o###o###o###o###o###o###o###oooo########o###############..........................",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o#o#o#o#############...........................",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o###oooo####o###o#o##############...........................",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o##############............................",
    "..#############o###o###o###o###o###ooo#########o################.............................",
    "..############o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#o#############...............................",
    "...############o#o#o#o#o#o#o#o###ooo#####o###o#o#############................................",
    "....############o#o#o#o###o#o#o#o#o#####o#o#o#o#############.................................",
    ".....##############o#######o###############o###############..................................",
    "......############o#o#o#####o#o#o#####o#o#o#o#############...................................",
    ".......############o#o#o#############o#o#o#o#############....................................",
    "........############o#o#o###########o#o#o#o#############.....................................",
    ".........##############o###############o###############......................................",
    "..........############o#o#o#o#####o#o#o#o#############.......................................",
    "...........############o#o#o#o###o#o#o#o#############........................................",
    "............############o#o#o#o#o#o#o#o#############.........................................",
    ".............##############o#######o###############..........................................",
    "..............############o#o#o#o#o#o#############...........................................",
    "...............############o#o#o#o#o#############............................................",
    "................############o#o#o###############.............................................",
    ".................##############################..............................................",
    "..................###########################................................................",
    "...................#########################.................................................",
    "....................#######################..................................................",
    ".....................#####################...................................................",
    "......................###################....................................................",
    ".......................#################.....................................................",
    "........................###############......................................................",
    ".........................#############.......................................................",
    "...........................#########.........................................................",
    ".............................#####..........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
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
    const shift=R(8.5*pulse(frame%40,3,9,12,26));
    paint(nextMark,shift);
    return canvas;
  };
})();
return next_mono;
},
function(){
const mute_mono = (() => {
  // ミュート　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const speaker = { x: -1, y: 13, rows: [
    ".........................................................####......",
    ".......................................................########....",
    ".....................................................###########...",
    "...................................................##############..",
    "..................................................###############..",
    ".................................................#######o#o#o#####.",
    "................................................#######o#o#o#o####.",
    "..............................................##########o###o######",
    "............................................#########o#o#o#o#o#####",
    "...........................................#######o#o#o#o#o#o######",
    "..........................................#######o#o#o#o#o#o#o#####",
    ".........................................#######o###o#ooo###o######",
    ".......................................########o#o#ooooo#o#o#o#####",
    "......................................########o#o#o#ooo#o#o#o######",
    "....................................#######o#o#o#ooooooo#o#o#o#####",
    "...................................#########o###o#ooo#ooo###o######",
    "..................................#######o#o#o#ooooooooo###o#o#####",
    "................................########o#o#ooo#ooooooo#####o######",
    "...............................########o#o#ooooooooooooo###o#o#####",
    ".............................###########o#ooo#ooooooo#oo####o######",
    "............................#######o#o#o#ooooooooooooooo###o#o#####",
    "...........................#######o#o#o#ooo#ooooooo#ooo#####o######",
    ".........................########o#o#ooooooooooooooooooo###o#o#####",
    ".......#########################o###o#ooooooooooo#ooo#oo####o######",
    ".....##########################o#o#ooooooooooooooooooooo###o#o#####",
    "....########################o#o#o#o#ooooooooooo#ooo#ooo#####o######",
    "...########################o#o#o#ooooooooooooooooooooooo###o#o#####",
    "..######o###o###o###o#######o##oo#ooooooooooo#ooo#ooo#o#####o######",
    ".######ooo#ooo#ooo#ooo###o#o#ooooooooooooooooooooooooo#o###o#o#####",
    ".#####o#o#o#o#o#o#o#o#####o#ooo#ooooooooooo#ooo#ooo#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#o#o#o#o#o#o#o#o#######o#ooooooo#ooo#ooo#ooo#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#ooooooooooooooooooo#ooo#ooo#o###o#o#####",
    "####o#o#ooooooooooooo#####o#ooooooo#ooo#ooo#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooooooooooooo#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#ooooooooooooooo#ooo#ooo#ooo#o###o#o#####",
    "####o#ooooo#o#o#o#o#o#####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooo#ooooooooo#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooooooooooo###o#ooooooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####",
    "####o#ooooo#o#o#o#o#o#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####",
    "####o#ooooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####",
    "####o#ooooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#ooooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooo#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#####",
    "####o#ooooo#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#o#ooooooooooooooooooooooooooo###o#o#####",
    "####o#ooooo#o#o#o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o###o#o#####",
    "####o#o#o#o#o#o#o#o#o#####o###o###o#o#o#o#o#o#o#o#o#o#o#####o######",
    "#####ooooooooooooooooo###o#o#o#o#o#o#ooooooooooooooooooo###o#o#####",
    "####o#o#o#o#o#o#o#o#o#######o###o###o###o#o#o#o#o#o#o#o#####o######",
    "#####o#ooo#ooo#ooo#ooo###o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#o###o#o#####",
    "####o#o#o#o#o#o#o#o#o#####o###o#ooo###o###o#o#o#o#o#o#o#####o######",
    "#####o#ooooooooooooooo###o#o#o#o#ooo#o#o#o#ooooooooooooo###o#o#####",
    "####o###o###o###o###o#######o###o##ooo##o###o#o#o#o#o#o#####o######",
    "#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#o#o#o#ooo#ooo#o###o#o#####",
    ".#####o###################o###o###o###ooo#o###o###o#o#o#####o######",
    ".######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#o#o#o#o#ooooo###o#o#####",
    "..######o###o###o###o#######o###o###o###o#ooo###o###o#o#####o######",
    "...######################o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#o#####",
    "....########################o#o#o#o###o###o##oo###o###o#####o######",
    ".....########################o#o#o#o#o#o#o#o#ooooo#o#o#o###o#o#####",
    ".......#########################o###o###o###o###oo##o#######o######",
    "........................#######o#o#o#o#o#o#o#o#o#ooo#o#o###o#o#####",
    ".........................#########o#o#o#o#o###o###ooo#o#####o######",
    "...........................########o#o#o#o#o#o#o#o#o#o#o###o#o#####",
    "............................########o###o###o###o###o#######o######",
    "..............................#######o#o#o#o#o#o#o#o#o#o###o#o#####",
    "...............................#########o#o#o#o###o###o#####o######",
    ".................................########o#o#o#o#o#o#o#o###o#o#####",
    "..................................##########o###o###o###o###o######",
    "....................................#######o#o#o#o#o#o#o#o#o#o#####",
    ".....................................#######o#o#o#o#o#o###o#o######",
    "......................................#########o#o#o#o#o#o#o#o#####",
    "........................................########o###o###o###o######",
    "..........................................#######o#o#o#o#o#o#o#####",
    "...........................................#######o#o#o#o#o#o######",
    "............................................#########o#o#o#o#o#####",
    "..............................................##########o###o######",
    "...............................................########o#o#o######.",
    ".................................................#######o#o#######.",
    "..................................................###############..",
    "...................................................#############...",
    ".....................................................##########....",
    ".......................................................#######.....",
    "..........................................................##......."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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

  const { abs, min, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const squeeze=pulse(t,3,9,10,14)-.42*pulse(t,11,16,17,22);
    const scale=1-.23*squeeze;
    paint(speaker);
    // 大きさが変わっても網点は同じ間隔で刻む
    const distance=(x,y)=>{
      y=abs(y);
      const p=min(16,(x+y)*.5);
      return sqrt((x-p)**2+(y-p)**2);
    };
    const tone=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    for(let j=-33;j<=35;j++)for(let i=-33;i<=33;i++){
      const u=abs(i)/scale, v=j/scale;
      const d=distance(u,v);
      if(min(d,distance(u,v-3))>11.5)continue;
      let color='#';
      if(d<=8.2){
        const inner=distance(u,v+3);
        const n=inner<5?5:inner<8?8:11;
        color=tone[j&3][i&3]<n?'#':'o';
        if(distance(abs(i/scale+3),v+5)<1.6&&v< -8)color='o';
      }
      dot(98+i,60+j,color);
    }
    return canvas;
  };
})();
return mute_mono;
},
function(){
const refresh_mono = (() => {
  // 更新　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 22, 1, 1);
  }

  const { sin, cos, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const progress=min(1,(frame%52)/32);
    const phase=PI*(1-cos(PI*progress));
    const a=cos(phase), b=sin(phase);
    const screen=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    // 円弧の丸い端と、斜めに置いた矢じりを一つの輪郭にする
    function relief(x,y){
      const u=a*x+b*y, v=a*y-b*x;
      const gap=u>0&&v<u*.60&&v> -u*1.21;
      const band=gap?min(Math.hypot(u-35,v-21),Math.hypot(u-26,v+31.5)):abs(Math.hypot(x,y)-40.7);
      const along=(u+v+6)*Math.SQRT1_2;
      const side=abs(u-v-56)*Math.SQRT1_2;
      const bevel=(20-side-along*.66)*.835;
      let tip=min(along,bevel);
      if(tip<0){
        const k=min(30.3,max(0,(along-.66*(side-20))/1.4356));
        tip=-min(Math.hypot(along,max(0,side-20)),Math.hypot(along-k,side-20+k*.66));
      }
      return max(13-band,tip+3.5);
    }
    for(let y=-68;y<=68;y++)for(let x=-68;x<=68;x++){
      const d=relief(x,y);
      if(d< -4.5)continue;
      let color='#';
      if(d>=0){
        const light=relief(x+2,y+3)-relief(x-2,y-3);
        let density=light>4?3:light>0?5:light> -4?8:11;
        if(d<2)density=light<0?15:6;
        if(d>3&&d<6&&light>5&&x+y< -28)density=0;
        if(d>=4&&d<=5.4&&light< -5)density=2;
        if(d>10)density=x+y< -3?5:7;
        if(screen[y&3][x&3]>=density)color='o';
      }
      dot(x+60,y+60,color);
    }
    return canvas;
  };
})();
return refresh_mono;
},
function(){
const star_mono = (() => {
  // 星　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const starMark = { x: -1, y: -1, rows: [
    "..........................................................#######...........................................................",
    "........................................................###########.........................................................",
    ".......................................................#############........................................................",
    "......................................................###############.......................................................",
    "......................................................################......................................................",
    ".....................................................#######777#######......................................................",
    "....................................................######7777777######.....................................................",
    "....................................................#####777777777######....................................................",
    "...................................................######777777777######....................................................",
    "..................................................######77777747777######...................................................",
    "..................................................#####777777747777######...................................................",
    ".................................................######77777o7447777######..................................................",
    ".................................................######7777ooo447777######..................................................",
    ".................................................#####7777oooo4447777#####..................................................",
    "................................................######7777ooo74447777######.................................................",
    "................................................#####77777ooo774447777#####.................................................",
    "...............................................######7777ooo3774447777######................................................",
    "...............................................#####7777oooo37744447777#####................................................",
    "..............................................######7777ooo337744447777######...............................................",
    "..............................................#####77777ooo3377444447777#####...............................................",
    ".............................................######7777oooo3377444444777######..............................................",
    ".............................................######777oooooo377444444777######..............................................",
    ".............................................#####7777oooooo3777444444777#####..............................................",
    "............................................######7777ooooooo777444444777######.............................................",
    "............................................#####7777ooo3ooo37774444444777#####.............................................",
    "...........................................######7777ooo3ooo37774444444777######............................................",
    "...........................................#####7777ooo333o3377744444444777#####............................................",
    "..........................................######7777oooo3333377744444444777######...........................................",
    "..........................................#####7777oooooo3333777444444444777#####...........................................",
    ".........................................######7777ooooooo333777744444444777######..........................................",
    ".........................................#####7777oooooooo3337777444444444777#####..........................................",
    "........................................######7777ooooooo33337777444444444477######.........................................",
    "........................................######777oooooooo33337777444444444477######.........................................",
    "........................................#####7777ooooooo3333377774444444444477######........................................",
    ".......................................######777oooooooo3333377774444444444477######........................................",
    ".......................................#####7777ooooooo333333777744444444444477#####........................................",
    "....................................########777oooooooo333333777774444444444477########.....................................",
    "..........................#################7777ooooooo33333337777744444444444477##################..........................",
    "...............############################777oooooooo33333337777744444444444477############################................",
    "........##################################7777oooooooo333333377777444444444444477###################################........",
    "......####################################777oooooooo3333333377777444444444444477#####################################......",
    "....#####################################7777ooooooo33333333377777444444444444447#######################################....",
    "...############################7777777777777oooooooo3333333337777744444444444444777777777777#############################...",
    "..###################77777777777777777777777oooooooo333333333777777444444444444444444444477777777777777###################..",
    ".#########77777777777777777777777777777oooooooooooo33333333337777774444444444444444444444444444447777777777777777##########.",
    ".######77777777777777777777777oooooooooooooooo3ooo3333333333377777744444444444444444444444444444444444444477777777777######.",
    "######77777777777777ooooooooooooooooooooooooo333o333333333333777777444444444444oooooo444444444444444444444444444447777######",
    "#####7777777777ooooooooooooooooooooooooo33333333333333333333377777744444444444444444oooooooooo444444444444444477777777######",
    "#####777733333ooooooooooooooooo33333333333333333333333333333377777744444444444444444444444444oooooooooo4477777777777777#####",
    "#####7777733333oooooo333333333333333333oooo33333333333333333377777744444444444444444444444444444444477oooooo7777777777######",
    "#####777777333333333333333333333oooooooooooo33333333333333333777777777777777777444444444444444477777777777777777777777######",
    "######7777773333333333333oooooooooooooooooooo3333333333333333777777777777777777777777777777777777777777777777777777777######",
    "######777777733333333ooooooooooooooooooooooo3333333333333333377777777777777777777777777777777777777777777777777#77777#######",
    "#######7777777333333ooooooooooooooooooooooo3333333333333333337777777777777777777777777777777777777777777777777###777########",
    "#######777777773333oooooooooooooooooooo3333333333333333333333777777777777777777777777777777777777777777777777###777#########",
    "#########77777773333ooooooooooooo33333333333333333333333333337777777777777777777777777777777777777777777o777###777#########.",
    ".#########77777773333oooo333333333333333333333333333333333333777777777777777777777777777777777777777777o777###777##########.",
    ".##########7777777333333333333333333333333333333333333333333377777777777777777777777777777777777777777o777###777##########..",
    "..##########77777773333333333333333333333333333333333333333337777777777777777777777777777777777777777o77####777###########..",
    "..###########777777733333333333333333333333333333333333333555777777777777777777777777777777777777777o77####777###########...",
    "...###########7777777333333333333333333333333333333333333555557777777777777777777777777777777777777o77####777###########....",
    "....###########77777773333333333333333333333333333333333555555557777777777777777777777777777777777oo7####777###########.....",
    ".....###########777777733333333333333333333333333333335555555555577777777777777777777777777777777oo7####777###########......",
    "......###########7777777333333333333333333333333333335555555555555577777777777777777777777777777oo7####777###########.......",
    ".......###########77777773333333333333333333333333335555555555555555777777777777777777777777777oo7####777###########........",
    "........###########777777733333333333333333333333355555555555555555555777777777777777777777777oo7####777###########.........",
    ".........###########7777777333333333333333333333355555555555555555555557777777777777777777777oo7####777###########..........",
    "..........###########77777773333333333333333333355555555555555555555555557777777777777777777oo7####777###########...........",
    "...........###########777777733333333333333333555555555555555555555555555577777777777777777oo7####777###########............",
    "............###########7777777333333333333333555555555555555555555555555555577777777777777oo7####777###########.............",
    ".............###########77777773333333333333555555555555555555555555555555555777777777777oo7####777###########..............",
    "..............###########7777777333333333335555555555555555555555555555555555557777777777o7####777###########...............",
    "...............###########77777773333333355555555555555555555555555555555555555577777777o7####777###########................",
    "................###########777777733333355555555555555555555555555555555555555555577777o7###7777###########.................",
    ".................###########7777777333355555555555555555555555555555555555555555555777o7###7777###########..................",
    "..................###########77777773555555555555555555555555555555555555555555555555o7###7777###########...................",
    "...................###########777777555555555555555555555555555555555555555555555555o5###7777###########....................",
    "....................###########77775555555555555555555555555555555555555555555555555o###7777###########.....................",
    ".....................###########755555o5555555555555555555555555555555555555555555555o##57############......................",
    "......................##########75555ooo555555555555555555555555555555555555555555555o##557##########.......................",
    ".......................#########75555ooo555555555555555555555555555555555555555555555o###57#########........................",
    ".........................#######75555ooo555555555555555555555555555555555555555555555o###57#######..........................",
    "..........................######7555ooo55555555555555555555555555555555555555555555555o##57######...........................",
    "..........................#####77555ooo55555555555555555555599955555555555555555555555o##577#####...........................",
    "..........................#####77555ooo55555555555555555555999995555555555555555555555o###77#####...........................",
    ".........................######7755oooo555555555555555555599999995555555555555555555555o##77######..........................",
    ".........................######7555ooo5555555555555555555999999999555555555555555555555o##57######..........................",
    ".........................#####77555ooo5555555555555555559999999999955555555555555555555o##577#####..........................",
    ".........................#####77555ooo5555555555555555599999ooo999995555555555555555555o##577#####..........................",
    ".........................#####7755oooo555555555555555599999ooooo999999555555555555555555o##77#####..........................",
    "........................######7755ooo55555555555555559999ooooooooo9999955555555555555555o##77######.........................",
    "........................######7755ooo555555555555555999oooooo9oooooo99995555555555555555o##77######.........................",
    "........................#####77755ooo5555555555555599oooooo99999oooooo999555555555555555#o#777#####.........................",
    "........................#####7775ooo555555555555559oooooo999999999oooooo99555555555555555o##77#####.........................",
    ".......................######7755ooo5555555555555oooooo9999999999999oooooo955555555555555o##77######........................",
    ".......................######7755ooo555555555555ooooo99999997777999999ooooo95555555555555o##77######........................",
    ".......................#####77755ooo5555555555ooooo999999977777777999999ooooo955555555555#o#777#####........................",
    ".......................#####7775ooo555555555oooooo99999977777777777799999oooooo5555555555#o#777#####........................",
    "......................######7775ooo5555555oooooo999999777777777777777799999oooooo555555555###77######.......................",
    "......................######7775ooo55555oooooo99999977777777###77777777799999oooooo5555555###77######.......................",
    "......................######7775ooo555oooooo99999997777777#######77777777799999oooooo55555###77######.......................",
    "......................#####7777ooo555ooooo99999997777777###########77777777799999ooooo5555###777#####.......................",
    "......................#####7775ooo55oooo99999997777777##############777777777799999oooo5555###77#####.......................",
    ".....................######77755o5555oo99999977777777#################77777777779999oo55555###77######......................",
    ".....................######777555555559999977777777#####################7777777777999995555###77######......................",
    ".....................#####77775555555999977777777#########################777777777799995555#7777#####......................",
    ".....................#####777755555799997777777############################7777777777799975557777#####......................",
    "....................######77775557799977777777###############################77777777777997757777######.....................",
    "....................######777757779977777777#################.#################777777777779777777######.....................",
    "....................#####77777777977777777#################.....#################7777777777777777######.....................",
    "....................#####777777777777777##################.......#################7777777777777777#####.....................",
    "....................#####77777777777777#################...........#################77777777777777#####.....................",
    "....................#####777777777777#################...............#################777777777777#####.....................",
    "....................#####7777777777##################.................##################7777777777#####.....................",
    "....................#####77777777##################.....................#################77777777######.....................",
    "....................######77777##################.........................##################77777######.....................",
    "....................###########################.............................###########################.....................",
    "....................#########################.................................#########################.....................",
    "....................#######################.....................................#######################.....................",
    "....................######################.......................................######################.....................",
    ".....................###################...........................................###################......................",
    ".....................#################...............................................#################......................",
    "......................###############.................................................###############.......................",
    ".......................############.....................................................############........................",
    ".........................########.........................................................########..........................",
    "...........................###...............................................................###............................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 18, 1, 1);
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

  const { round:R, sin } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const swing=pulse(t,3,11,13,20)-.62*pulse(t,16,23,25,34);
    const angle=-.093*R(swing*4)/4;
    const skew=Math.tan(angle/2), rise=sin(angle);
    const screen=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    // 数字は網点の濃さ。星の向きが変わっても網目の間隔を保つ
    paint(starMark,0,0,(x,y,c)=>{
      const u=x-60-R((y-61)*skew), v=y-61+R(u*rise);
      const X=60+u-R(v*skew), Y=61+v;
      if(c!=='#'&&c!=='o')c=screen[Y&3][X&3]<parseInt(c,16)?'#':'o';
      dot(X,Y,c);
    });
    const r=R(8*pulse(t,7,12,14,21));
    if(r)glint(27+R(11*angle),50-R(33*angle),r);
    return canvas;
  };
})();
return star_mono;
},
function(){
const file_mono = (() => {
  // ファイル　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sheet = { x: 10, y: -2, rows: [
    ".........##################################################..........................................",
    ".......######################################################........................................",
    ".....#########################################################.......................................",
    "....###########################################################......................................",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................................",
    "..######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######....................................",
    "..#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######...................................",
    ".#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o######..................................",
    ".######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.................................",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######................................",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o######...............................",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo#o######..............................",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o######.............................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#o######............................",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######...........................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooooo#o######..........................",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#o######.........................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o######........................",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o######.......................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#ooo#o#o######......................",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o######.....................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooooo#o######....................",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#ooo#o#o######..................",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o######.................",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#o######................",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooo#o#o######..............",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o######............",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..........",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o######........",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######......",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o######....",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#####.",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o###o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    "#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#####",
    "####o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "#####o##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#####",
    "####o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o######",
    "#####o###ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#####o#####",
    "######o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####oo#####",
    "#####o#o#####o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#######o#o#####",
    "######o#o###################################################################################o#o######",
    ".####o#o#o#################################################################################o#o#o####.",
    ".#####ooo#ooo##########################################################################oo#ooo#o#####.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...###############################################################################################...",
    "....#############################################################################################....",
    ".....###########################################################################################.....",
    ".......#######################################################################################.......",
    ".........###################################################################################........."
  ] };

  const fold = { x: 62, y: -1, rows: [
    "....#..........................................",
    "..#####........................................",
    ".#######.......................................",
    ".########......................................",
    "##########.....................................",
    "###########....................................",
    "####o#######...................................",
    "#####o#######..................................",
    "####o#oo######.................................",
    "#####o#o#######................................",
    "####o#o#o#######...............................",
    "#####o#o#o#######..............................",
    "####o#ooo#oo######.............................",
    "#####o#o#o#o#######............................",
    "####o#ooooo#o#######...........................",
    "#####o#o#ooo#o#######..........................",
    "####o#ooooooo#oo######.........................",
    "#####o#o#ooooo#o#######........................",
    "####o#ooooooooo#o#######.......................",
    "#####o#o#ooooooo#o#######......................",
    "####o#ooooooooooo#oo######.....................",
    "#####o#o#ooooooooo#o#######....................",
    "####o#ooooooooooooo#o#######...................",
    "#####o#o#ooooooooooo#o#######..................",
    "####o#ooooooooooooooo#oo######.................",
    "#####o#o#ooooooooooooo#o#######................",
    "####o#ooooooooooooooooo#o#######...............",
    "#####o#o#ooooooooooooooo#o#######..............",
    "####o#ooooooooooooooooooo#oo######.............",
    "#####o#o#ooooo#o#o#ooooooo#o#######............",
    "####o#ooooooooooooooooooooo#o#######...........",
    "#####o#o#ooooooo#ooo#ooooooo#o#######..........",
    "####o#ooooooooooooooooooooooo#oo######.........",
    "#####o#o#o#ooooo#o#o#o#ooooooo#o#######........",
    "####o#o##oooooooooooooooooooooo#o#######.......",
    "#####o#o#ooo#ooo#ooo#ooo#ooooooo#o#######......",
    "######ooo#ooooooooooooooooooooooo#oo######.....",
    "#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "######o#o#o#####################o#o#o#######...",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..#############################################",
    "...###########################################.",
    "....##########################################.",
    "......#######################################..",
    "........###################################...."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    const lift=pulse(t,6,15,23,33)+.36*pulse(t,34,39,40,46);
    paint(sheet);
    paint(fold,0,0,(x,y,c)=>{
      const rise=max(0,65-x+y);
      dot(x,y-R(rise*.23*lift),c);
    });
    return canvas;
  };
})();
return file_mono;
},
function(){
const grid_mono = (() => {
  // グリッド　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const tile = { x: 1, y: 2, rows: [
    "..........###################################..........",
    ".......#########################################.......",
    "......###########################################......",
    ".....#############################################.....",
    "....###############################################....",
    "...########ooooooooooooooooooooooooooooooo#o########...",
    "..######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..",
    ".######ooooooooooooooooooooooooooooooooooooooooo######.",
    ".#####o#o#ooooooooooooooooooooooooooo#ooo#ooo#o#o#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooo#####.",
    "######o#ooooooooooooooooooooooooooo#ooo#ooo#ooo#o######",
    "#####ooooooooooooooooooooooooooooooooooooooooooo#o#####",
    "######ooooooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo######",
    "#####ooooooooooooooooooooooooooooooooooooooooooooo#####",
    "######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o######",
    "#####ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#####",
    "######ooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####",
    "######o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "######ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    "#####ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    "#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo#o#o########",
    "######oo#ooo#ooo#ooooooooooooooooooooooooooo#o#o#######",
    "######o#o#o#o#o#o#ooo#ooo#ooo#ooooooooooo#o#o#o#o######",
    "#######ooo#ooo#ooo#ooooooooooooooooooooooo#o#o#o#######",
    "########o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########",
    "###########o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###########",
    ".#####################################################.",
    ".#####################################################.",
    ".#####################################################.",
    "..#######o###################################o#######..",
    "..##########o###o###o###o###o###o###o###o###o########..",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    "....###############################################....",
    ".....#############################################.....",
    "......###########################################......",
    "........#######################################........",
    "...........#################################..........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 22, 1, 1);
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
    const t=frame%56;
    const positions=[[0,0],[64,0],[64,64],[0,64]];
    positions.forEach(([x,y],i)=>{
      const step=t-i*9;
      const jump=7.3*pulse(step,0,4,5,10)-2.1*pulse(step,9,11,12,16);
      paint(tile,x,y-R(jump));
    });
    return canvas;
  };
})();
return grid_mono;
},
function(){
const info_mono = (() => {
  // 情報　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const round = { x: -1, y: -1, rows: [
    ".......................................................#############.......................................................",
    ".................................................#########################.................................................",
    ".............................................#################################.............................................",
    "..........................................#######################################..........................................",
    ".......................................################o#o#o#o#o#o#o################.......................................",
    ".....................................###########o###o###o###o###o###o###o#############.....................................",
    "..................................###########o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o###########..................................",
    ".................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.................................",
    "...............................########o#o#o#ooooooooooooooooooooooooooooooooo#o#o#o########...............................",
    ".............................###########o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############.............................",
    "............................#######o#o#ooo#ooooooo#ooooooooooooooooooooooo#ooo#ooo#o#o#o#######............................",
    "..........................########o#o#o#o#ooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o##########..........................",
    ".........................######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######.........................",
    "........................########o#o#o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........................",
    "......................#######o#ooo#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######......................",
    ".....................#######o#o#o#ooo#ooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    "....................#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....................",
    "...................#########o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    "..................#####o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..................",
    ".................#####o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "................#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####................",
    "...............#####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "..............#####o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####..............",
    "..............####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............",
    "............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########............",
    "...........######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    "...........#####o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "..........#####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    ".........#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".........####o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o####.........",
    "........######o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........",
    "........#####ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#####........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#######.......",
    "......#####o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#####......",
    "......######o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####ooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#####......",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o#o#o#######.....",
    ".....####o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o######.....",
    "....######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....",
    "....#####ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#####....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#o#o#o######....",
    "...######o#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo#######...",
    "...#####o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#######...",
    "...####o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######...",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o########..",
    "..#####ooo#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####..",
    "..####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######..",
    "..#####ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######..",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################.",
    ".######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###########.",
    ".####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####################.",
    ".####o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############",
    "#####ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "######o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########################",
    "#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o############",
    "#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "######o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########################",
    "#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o############",
    "#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####",
    "######o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##########################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o################",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.",
    ".###############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#############################.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.",
    ".#####o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###############.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########.",
    ".###############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#############################.",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#####..",
    "..########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o#o########..",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#######..",
    "..##################o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####################o##########..",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo########...",
    "...#######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#o#########...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooo##o######...",
    "....####################o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#######################o#o########....",
    "....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#######....",
    "....##########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o#o##########....",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo########.....",
    ".....###########o###########o###o###o###o###o###o###o###o###o###o###o###o###o###o#########################o#o#########.....",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#########......",
    "......########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########o#o##########......",
    "......#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#######......",
    ".......#############o###############o###o###o###o###o###o###o###o###o###o#############################ooo###########.......",
    "........#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooo##o#######........",
    "........##########o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o##########ooo###########........",
    ".........########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##ooo##o########.........",
    ".........#############o#########################o###o###o###o######################################oooo###########.........",
    "..........#########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oooo#o#########..........",
    "...........###########o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########oooo###########...........",
    "...........##########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##oooo#o##########...........",
    "............##############o###################################################################ooooo############............",
    ".............##########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#oooo##o##########.............",
    "..............##############o#o###o###o###o###o###o###o###o###o###o###o###o###o#############oooo#############..............",
    "..............###########o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###oooooo##o###########..............",
    "...............#################o#######################################################oooooo##############...............",
    "................###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###oooooo##o###########................",
    ".................#################o#o#o###o###o###o###o###o###o###o###o###############ooooo###############.................",
    "..................###########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#ooooooo###o###########..................",
    "...................#############################################################o#o#o#o#################...................",
    "....................###########o###o###o###o###o###o###o###o###o###o###o###o#ooooooooo#o###o###########....................",
    ".....................#####################################################o#o#o#o#o###################.....................",
    "......................###############o###o###o###o###o###o###o###o##oooooooooooooo###o###############......................",
    "........................####################################o#o#o#o#o#o#o#o#o######################........................",
    ".........................##############o###o###o###o###o##oooooooooooooooo#o###o###o##############.........................",
    "..........................##################################o#o#o#o#o############################..........................",
    "............................#################o###o###o###o###o###o###o###o###o#################............................",
    ".............................#################################################################.............................",
    "...............................########################o###o###o###o########################...............................",
    ".................................#########################################################.................................",
    "..................................#######################################################..................................",
    ".....................................#################################################.....................................",
    ".......................................#############################################.......................................",
    "..........................................#######################################..........................................",
    ".............................................#################################.............................................",
    ".................................................#########################.................................................",
    ".......................................................#############......................................................."
  ] };

  const letter = { x: 35, y: 44, rows: [
    "......##############################...................",
    "....##################################.................",
    "...####################################................",
    "..######################################...............",
    "..########o#o#o#o#o#o#o#o#o#o#o#o########..............",
    ".#####oooooooooooooooooooooooooooooo#####..............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".####oooooooooooooooooooooooooooooooo#####.............",
    ".#####ooooooooooooooooooooooooooooo#o#####.............",
    ".####oooooooooooooooooooooooooooooooo######............",
    ".#####ooooooooooooooooooooooooooooo#o######............",
    ".####oooooooooooooooooooooooooooooooo######............",
    ".#####ooooooooooooooooooooooooooooo#o######............",
    ".####oooooooooooooooooooooooooooooooo######............",
    ".#####o#o#o#o#o#o#ooooooooooooooooo#o######............",
    ".#####ooooooooooooooooooooooooooooooo######............",
    ".#####o#o#o#o#o#o#ooooooooooooooooo#o######............",
    "..#############oooooooooooooooooooooo######............",
    "..##############o#ooooooooooooooooo#o######............",
    "..#############oooooooooooooooooooooo######............",
    "...#############o#ooooooooooooooooo#o######............",
    "...############oooooooooooooooooooooo######............",
    "....############o#ooooooooooooooooo#o######............",
    ".....##########oooooooooooooooooooooo######............",
    ".......#########o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "...........####oooooooooooooooooooooo######............",
    "...........#####o#ooooooooooooooooo#o######............",
    "......#########oooooooooooooooooooooo###########.......",
    "....############o#ooooooooooooooooo#o#############.....",
    "...############oooooooooooooooooooooo##############....",
    "..##############o#ooooooooooooooooo#o###############...",
    ".#######ooooooooooooooooooooooooooooooooooooo########..",
    ".#####o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o######..",
    "#####oooooooooooooooooooooooooooooooooooooooooooo#####.",
    "######ooooooooooooooooooooooooooooooooooooooooo#o#####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "####o#ooooooooooooooooooooooooooooooooooooooooo#o######",
    "####ooooooooooooooooooooooooooooooooooooooooooooo######",
    "####o#ooooooooooooooooooooooooooooooooooooooooo#o######",
    "####ooooooooooooooooooooooooooooooooooooooooooooo######",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####oooooooooooooooooooooooooooooooooooooooooooo######",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######################################################",
    ".######################################################",
    ".######################################################",
    "..####################################################.",
    "..####################################################.",
    "...##################################################..",
    "....################################################...",
    "......############################################....."
  ] };

  const point = { x: 45, y: 15, rows: [
    "...............#................",
    "..........###########...........",
    "........###############.........",
    ".......#################........",
    "......######ooooo########.......",
    ".....####ooooooooooo######......",
    "....####oooooooooooooo#####.....",
    "...####oooooooooooooooo#####....",
    "..####oooooooooooooooooo#####...",
    "..###oooooooooooooooooooo####...",
    ".####oooooooooooooooooooo#####..",
    ".####oooooooooooooooooooo#####..",
    ".###oooooooooooooooooooooo#####.",
    ".###ooooooooooooooooooooo######.",
    ".###oooooooooooooooooooooo#####.",
    "####ooooooooooooooooooooo#o#####",
    ".####ooooooooooooooooooooo######",
    ".####oooooooooooooooooooo#######",
    ".####ooooooooooooooooooooo######",
    ".#####ooooooooooooooooo#o#######",
    ".#####ooooooooooooooooooo#######",
    ".#####o#ooooooooooooo#o#o#######",
    "..#####ooooooooooooooooo#######.",
    "..######o#o#o#o#o#o#o#o########.",
    "..#######ooooooooooooo#########.",
    "...#########o#o#o#o###########..",
    "....###########o#############...",
    "....#########################...",
    ".....#######################....",
    "......#####################.....",
    "........#################.......",
    ".........###############........",
    "...........###########..........",
    "................#..............."
  ] };

  const shine = { x: 13, y: 22, rows: [
    ".................o...",
    "...............ooooo.",
    ".............ooooooo.",
    "............ooooooooo",
    "...........ooooooooo.",
    "..........oooooooooo.",
    ".........oooooooooo..",
    "........oooooooooo...",
    ".......ooooooooo.....",
    "......oooooooooo.....",
    "......ooooooooooo....",
    ".....oooooooooooo....",
    "....oooooooooooo.....",
    "....ooooooooooo......",
    "...ooooooooooo.......",
    "...oooooooooo........",
    "..oooooooo.o.........",
    "..ooooooo............",
    "..ooooooo............",
    ".ooooooo.............",
    ".ooooooo.............",
    "..ooooo..............",
    "..ooooo..............",
    "....o................",
    ".....................",
    ".....................",
    "..o..................",
    ".ooo.................",
    "ooooo................",
    "ooooo................",
    "ooooo................",
    ".ooo.................",
    "..o.................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const jump=pulse(t,5,11,12,17)+.48*pulse(t,17,20,21,25);
    const wave=sin(t*PI/28);
    paint(round);
    paint(letter);
    paint(point,0,-R(6.5*jump));
    paint(shine,R(3*wave),-R(2.6*wave));
    return canvas;
  };
})();
return info_mono;
}
]);
