window.pixelBatch("1261-mono",[
function(){
const quartz_mono = (() => {
  // 水晶　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const quartz = { x: 22, y: -2, rows: [
    "......................................#......................................",
    "....................................#####....................................",
    "...................................#######...................................",
    "..................................#########..................................",
    ".................................###########.................................",
    "................................######o######................................",
    "...............................######+++#####................................",
    "..............................######o+o+o#####...............................",
    ".............................######o+ooo+o#####..............................",
    "............................######ooooooo+o#####.............................",
    "...........................######oooooo++o+o#####............................",
    "...........................#####ooo+ooo+o+o+######...........................",
    "..........................#####oooo+ooo++++o+######..........................",
    ".........................#####ooooooooo+o+o+o+#####..........................",
    "........................######oooo+ooo+++++++o+#####.........................",
    ".......................######oooooooooooo+o+o+o+#####........................",
    "......................######oooooo+ooo+o+++o+++o+#####.......................",
    ".....................######oooooo+ooooooo+o+o+o+o+#####......................",
    "....................######+oooooo+oooo+o+++++o+++o######.....................",
    "....................#####oooooooo+ooooooo+o+o+o+o+o######....................",
    "...................#####+ooooooo+ooo+o+o+o+++++o+++o#####....................",
    "..................#####oooooooooooooooooooo+o+o+o+o+o#####...................",
    ".................#####+ooooooooo+ooo+o+o+o+++o+++o+++o#####..................",
    "................#####oooooooooo+ooooooooooo+o+o+ooo+o+o#####.................",
    "...............######oooooooooo+oooo+o+o+o+++++o++oo+++######................",
    "..............######ooooooooooo+ooooooooooo+o+o+o+ooo+oo######...............",
    ".............######ooooooooooo+ooooo+o+o+o+++++++o+o+o+++######..............",
    "............######ooooooooooooooooooooooooooo+o+o+o+ooo+oo######.............",
    "............#####ooooooooooooo+ooo+o+o+o+o+o+++o+++o+ooo+++#####.............",
    "...........#####ooooooooooooo+ooooooooooooooo+o+o+o+o+ooo+oo#####............",
    "..........#####oooooooooooooo+oooo+o+o+o+o+o+++++o+++o+o+o+++#####...........",
    ".........#####o+ooooooooooooo+ooooooooooooooo+o+o+o+o+ooooo+o######..........",
    "........#####o+ooooooooooooo++oooo+o+o+o+o+o+++++++o+++o+ooo+o######.........",
    ".......######+ooooooooooooooooooooooooooooooooo+o+o+o+o+ooooo+o######........",
    "......######+ooooooooooooooo+ooo+o+o+o+o+o+o+o+++o+++o+++o+o+o+o######.......",
    ".....######+ooooooooooooooooooooooooooooooooooo+o+o+o+o+o+ooo+o+o#####.......",
    ".....#####+oooooooooooooooo+oooo+o+o+o+o+o+o+o+++++o+++o+++o+o+o+o#####......",
    "....#####+ooooooooooooooooo+ooooooooooooooooooo+o+o+o+o+o+o+ooo+o+o#####.....",
    "...#####+oooooooooooooooooo+oooo+o+o+o+o+o+o+o+++++++o+++o+++o+o+o+######....",
    "..#####+ooooooooooooooooooo+ooooooooooooooooooooo+o+o+o+o+o+ooooo+o+######...",
    ".#####+ooooooooooooooooooo+ooooo+o+o+o+o+o+o+o+o+++o+++o+++o++oo+o+o+######..",
    ".####+ooooooooooooooooooo+ooooooooooooooooooooooo+o+o+o+o+o+o+ooooo+o+######.",
    "####+oooooooooooooooooooo++ooo+o+o+o+o+o+o+o+o+o+++++o+++o+++o+o+o+o+o+++###.",
    "####o+ooooooooooooooooooo+ooooooooooooooooooooooo+o+o+o+o+o+o+o+ooooo+++o+###",
    "###++++++ooooooooooooooo++oooo+o+o+o+o+o+o+o+o+o+++++++o+++o+++o+oo++++++####",
    "####o+o+o+ooooooooooooooo+ooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+ooo+#####",
    "####+++++++++ooooooooooo+ooo+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o++++++oo+o#####",
    "####ooooo+++o++oooooooooooooooooooooooooooooooooooo+o+o+o+o+o+++ooooo+o+#####",
    "####oooo+o++++++++ooooo++ooo+o+o+o+o+o+o+o+o+o+o+o+++++o++++++++oo+o+o+o#####",
    "####o+ooooooo+o+o+o+ooo+ooooooooooooooooooooooooooo+o+o+o+o+o+ooo+o+o+oo#####",
    "####+o+ooo+ooo++++++++++oooo+o+o+o+o+o+o+o+o+o+o+o++++++++++oo+o+o+o+o+o#####",
    "####ooooooooooooo+++o+o+ooo+o+++o+++o+++o+++o+++o+++o+o+o+ooo+o+o+ooo+o+#####",
    "####+ooooooo+ooo+ooo++++ooo+++++++++++++++++++++++++++++oo+o+o+o+o+o+o+o#####",
    "####o+ooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+ooooo+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+........................o+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo.......................oo+ooo+o+o+o+ooooo+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo................o......o+++o+o+o+o+o+o+o+o+o#####",
    "####o+oooooooooooooooooooooo...............ooo...o.oo+ooo+o+o+ooooooo+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o..............oooo..oo.o+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo.............oooo..oo..oo+ooo+o+ooooooo+o+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo..o..........ooo...o...o+++o+o+o+ooo+o+o+o+o#####",
    "####o+oooooooooooooooooooooo..o.........ooo...o...ooo+ooo+o+ooooooo+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o..o........ooo...o...ooo+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo..o.......oooo..oo..ooooo+ooo+ooooooooo+o+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo..o.......ooo..oo...oooo+++o+o+o+ooo+o+o+o+o#####",
    "####o+oooooooooooooooooooooo..o......oooo..o...oooooo+ooooooooooooo+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o..o.....oooo..o...oooooo+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo..o.....ooo..o...oooooooo+ooooooooooooo+o+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo..o....ooo..oo..oooooooo+++o+o+o+ooo+o+o+o+o#####",
    "####o+oooooooooooooooooooooo..o...ooo..oo...ooooooooo+ooooooooooo+o+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o.....oooo..o...ooooooooo+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo....oooo..oo..ooooooooooo+ooooooooooo+o+o+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo....ooo..oo..ooooooooooo+++o+o+o+ooo+o+o+o+o#####",
    "####o+oooooooooooooooooooooo...oooo..o...oooooooooooo+ooooooooo+o+o+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o...ooo..o...oooooooooo+o+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo..ooo..o...oooooooooooooo+ooooooooo+o+o+o+o+#####",
    "####+ooooooo+ooo+ooo+o+ooooo.ooo..oo..oooooooooo+ooo+++o+o+o+ooo+o+o+o+o#####",
    "####o+oooooooooooooooooooooooooo.oo..oooooooooooooooo+ooooooo+o+o+o+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+oooo..o...ooooooooo+ooo+o+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooooo..o...ooooooooooooooooo+ooooooo+o+o+o+o+o+#####",
    "####+ooooooo+ooo+ooo+o+oooooo..o...ooooooooo+ooo+ooo+++o+o+o+ooo+o+o+ooo#####",
    "####o+oooooooooooooooooooooo..oo..ooooooooooooooooooo+ooooo+o+o+o+o+o+oo#####",
    "####+ooooo+ooo+ooo+ooo+ooo+o.oo...oooooooo+ooo+ooo+o+++o+o+o+o+o+o+o+o+o#####",
    "####oooooooooooooooooooooooo.o...oooooooooooooooooooo+ooooo+o+o+o+o+ooo+#####",
    "####+ooooooo+ooo+ooo+o+ooooo....oooooooooooo+ooo+ooo+++o+o+o+o+o+o+o+ooo#####",
    "####o+ooooooooooooooo+oooooo...oooooooooooooooooooooo+ooo+o+o+o+o+oooooo#####",
    "####+ooooo+ooo+ooo+++o+ooo+o..oooooooooooo+ooo+ooo+o+++o+o+o+o+o+o+ooo+o#####",
    "####ooooooooooooooo+oooooooo..ooooooooooooooooooooooo+ooo+o+o+o+o+ooooo+#####",
    "####+ooooooo+ooo+o+o+o+ooooo.ooooooooooo+ooo+ooo+o+o+++o+o+o+o+o+ooo+o+o#####",
    "####o+ooooooooooo+o+o+ooooooooooooooooooooooooooooooo+ooo+o+o+o+oooooooo#####",
    "####+o+ooo+ooo+++o+++o+ooo+ooooooooooo+ooo+ooo+o+o+o+++o+o+o+o+ooo+ooo+o#####",
    "####ooooooooooo+o+o+ooooooooooooooooooooooooooo+ooooo+ooo+o+o+ooooooo+o+#####",
    "####+ooo+ooo+o+o+o+o+o+ooooooooooooo+ooo+ooo+o+o+o+o+++o+o+o+o+o+ooo+o+o#####",
    "####o+ooooooo+o+o+o+o+ooooooooooooooooooooooooooooooo+ooo+o+o+ooooo+o+oo#####",
    "####+o+ooo+++o+++o+++o+ooooooooooo+ooo+ooo+o+o+o+o+o+++o+o+o+o+ooo+o+o+o#####",
    "####ooooooo+o+o+o+o+ooooooooooooooooooooooo+ooo+ooooo+ooo+o+ooooooo+o+o+#####",
    "####+ooo+o+o+o+o+o+o+o+ooooooooo+ooo+ooo+o+o+o+o+ooo+++o+o+o+ooo+o+o+o+o#####",
    "####o+ooo+o+o+o+o+o+++ooooooooooooooooooooooooooooooo+ooo+ooooooo+o+o+oo#####",
    "####+o+++o+++o+++o+++o+ooooooo+ooo+ooo+o+o+o+o+ooo+o+++o+o+ooo+o+o+o+o+o#####",
    "####ooo+o+o+o+o+o+o+ooooooooooooooooooooooo+ooo+ooo+o+ooo+ooooo+o+o+o+o+#####",
    "####+o+o+o+o+o+o+o+++o+ooooo+ooo+ooo+ooo+o+o+o+o+o+o+++o+ooo+ooo+o+o+o+o#####",
    "####o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooo+o+o+ooo+ooooooooo+o+o+o+oo#####",
    "####+o+++o+++o+++o+++o+ooo+ooo+ooo+ooo+o+o+++o+o+o+o+++ooo+ooo+o+o+o+o++#####",
    "####o+o+o+o+o+o+o+++ooooooooooooooooooo+o+o+o+o+ooo+o+ooooooo+o+o+o+o+++o####",
    "####+o+o+++o+o+o+++o+o+ooooo+ooo+ooo+o+o+o+o+o+o+o+o+++o+ooo+o+o+o++++++#####",
    "####o+o+o+o+++o+o+o+o+ooooooooooooooo+o+o+o+o+ooo+ooo+ooooooo+o+o+o+o+oo#####",
    "####+o+++o+++++++++++o+ooo+ooo+o+o+++o+++o+++o+o+o+o+++ooo+o+o+o+++++o+o#####",
    "####o+o+o+o+o+++o+o+ooooooooooo+ooo+o+o+o+o+ooo+ooo+o+ooooo+o+o+o+++ooo+#####",
    "####+o+o+o+o+o+++o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+o+o+++++++o+o+#####.",
    "####o+o+o+o+o+o+o+o+o+ooooooo+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+ooo+######.",
    "####+o+++o+++o+++o+++o+ooo+o+o+++o+++o+++++++++++++o+++o+o+++++o+o+o#######..",
    "####o+o+o+o+o+o+o+o+ooooooo+o+o+o+o+o+o+o+++o+++o+++o+ooo+++o+o+ooo#######...",
    "####+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+++++++++o+++++++++++++++o+o+#######.....",
    ".######oo+o+o+o+o+o+o+ooooo+o+o+o+o+o+o+o+ooo+ooo+o+o+o+o+ooo+oo#######......",
    ".########o+++o+++o+++o+ooo+o+o+++++++++o+o+o+o+o+o+o+++++o+o+o########.......",
    "..#########+o+o+o+o+ooooooo+oo++o+++ooo+ooo+ooo+ooo+o+o+ooo+o#######.........",
    "...##########o+o+o+o+o+ooo+++++++++o+o+o+o######+o+o+++o+o+########..........",
    ".....##########oo+o+o+o+o+o+o+o+o+ooo+o#############o+ooo+#######............",
    "........##########+++o+++++++++o+o+o+###########################.............",
    "..........##########ooo+oo++ooo+oo############################...............",
    "............##########+o+o+o+o+o###########....##############................",
    "..............##########o+ooo############.........##########.................",
    "................######################................####...................",
    "...................#################.........................................",
    ".....................############............................................",
    ".......................########..............................................",
    ".........................###................................................."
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64,h=R((56-t)*2.2);
    paint(quartz,0,0,(x,y,c)=>{
      const d=y-h+R((x-57)*(x<73?.8:-.8));
      if(c==='+'&&d>=-9&&d<=7)c=abs(d)<4?'o':shade(x,y,x>73?5:2);
      dot(x,y,c);
    });
    const sparkle=R(7*pulse(t,45,51,53,60));
    if(sparkle)glint(55,19,sparkle);
    return canvas;
  };
})();
return quartz_mono;
},
function(){
const stonewall_mono = (() => {
  // 石壁　12fps・68コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const stone = { x: -2, y: 10, rows: [
    "....#####################################################################################################################....",
    "..#########################################################################################################################..",
    ".###########################################################################################################################.",
    ".#####o+o+o+o+o+o+o+o+o+o+o+########ooo+ooo+ooo+ooo+ooo+#oo+########o+o+o+o+o+o+o+o########+ooo+ooo+ooo+ooo+ooo+oo#+oo######.",
    "#####ooooooooooooooooooooooo+######o+oooooooooooooooooo##ooo+######o+ooooooooooooooo######+oooooooooooooooooooooo##ooo+######",
    "####o+ooooooooooooooooooooooo+o###ooooooooooooooooooooo#ooooooo###o+ooooooooooooooo+o####+ooooooooooooooooooooooo#ooo+ooo####",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+o+o+o+o+o+o+o+o+o+o#ooo+o+o###o+o+o+o+o+o+o+o+o+++###+ooo+o+o+o+o+o+o+o+o+o+o#ooo+o+o#####",
    "###+ooooooooooooooooooooooo+o+o##oooooooooooooooooooo##oooo+ooo##+ooooooooooooooo+o+o###ooooooooooooooooooooooo##oooooo+o####",
    "###ooooo+o+o+o+o+o+o+o+o+o+o+o###ooo+ooo+o+o+o+o+o+o+#oo+o+o+o###ooo+ooo+o+o+o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+#oo+o+o+o#####",
    "###oooooo+ooo+ooo+ooo+ooo+ooo+o##oooooooooooooooooooo#ooooooooo##+ooooo+o+o+o+o+o+o+o###ooooooooo+ooo+ooooooooo#ooooooooo####",
    "###ooo+o+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o#o+o+o+o###ooo+o+++o+o+o+o+o+++###+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+o#####",
    "###+ooo+o+o+o+o+ooo+ooo+ooo+o+o##oooooo+ooo+ooooooooo#ooooooooo##+ooo+o+o+o+o+o+o+o+o###ooooooo+ooo+ooo+ooo+ooo#ooo+ooo+o####",
    "###ooooo+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+##o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+##o+o+o+o+o#####",
    "###oooooo+ooo+ooo+ooo+ooo+ooo#o##ooooooooooooooooo##ooooooooo#o##+ooo+o+o+o+o+o+o+o+o###ooooo+oooooooooooooo##ooooooo+o#o####",
    "###o#o+o+o+o+o+o+o+o+o+#+o+o+####o+o+o+o+o+o+o+o+o+o+o+#+o+o+####o+++o+o+o+o+o#o+o++####+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+######",
    "###+ooo+ooo+ooo+ooo+oo#+#oo+o#o##oo+oooooooooooooooooo#o#oo+o#o##+o+o+o+o+o+o#o#o+o+o###ooo+ooo+ooo+ooo+ooo+ooo+#o#+ooo#o####",
    "####+ooo+o+o+o+o+o+o+ooo+o+o+####o+o+o+o+o+o+o+o+o+o+ooo+o+o+####o+o+o+o+o+o+ooo+o+o####+o+o+o+++o+o+o+o+o+o+o+ooo+o+o+######",
    "#####+ooo+ooo+ooo+ooo+ooo+ooo#o##oooooo+ooooooooooooooooooooo#o##+o+o+o+o+o+o+o+o+o+o###o+ooo+ooo+ooo+ooooooooooooooo+o#o####",
    "######+o#o+o+o+o+o+o+o+o+o+o+####o+o+o+o+o+o+o+o+o+o+o+o+o+o+####o+++o+++o+++o+o+o++####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######",
    "#######+ooo+o+o+o+o+o+o+o+o+o#o###o+ooo+ooo+ooo+ooo+ooo+ooo+o#o###o+o+o+o+o+o+o+o+o+o###o#o+ooo+ooo+ooo+ooo+ooo+ooo+ooo#o####",
    "########+ooo+o+o+o+o+o+o+o+o########+o+o+o+o+o+o+o+o+o+o+o+o########+o+o+o+o+o+o+o+########o+o+o+o+o+o+o+o+o+o+o+o+o+o#######",
    "#########+o+o+o+o+o+o+o+o+o+o#o###o#o+ooo+ooo+ooo+ooo+ooo+ooo#o###o#o+o+o+o+o+o+o+o+o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o####",
    "###########o#################################################################################################################",
    "##########ooo#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#############################################################################################################################",
    "#############################################################################################################################",
    "#############################################################################################################################",
    "######o+ooo#ooo########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o########+ooo+ooo+oo#+oo#######",
    "#####ooooo##oooo######+ooooooooooooooooooooooooooooo+######o+ooooooooooooooooooooooooooooooooooo######+oooooooooo##ooo+######",
    "####o+oooo#oooooo####+ooooooooooooooooooooooooooooo+o+o###ooooooooooooooooooooooooooooooooooooooo####oooooooooooo#ooooooo####",
    "###o+o+o+#+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+ooo+o+o+o+o#ooo+o+o#####",
    "###+oooo##ooooo+o###ooooooooooooooooooooooooooooooo+o+o##+ooooooooooooooooooooooooooooooooooo+o+o###ooooooooooo##oooooo+o####",
    "###ooooo#o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+ooo+o+o+o+#oo+o+o+o#####",
    "###ooooo#oooo+ooo###ooooooo+o+o+o+o+o+ooo+ooo+ooo+ooo+o##+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###ooooooooooo#ooooooooo####",
    "###ooo+o+#oo+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o#o+o+o+o#####",
    "###+ooo+#oo+ooo+o###ooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+ooo+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+o###ooooooo+ooo#ooooooo+o####",
    "###ooo##+o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+ooo+o+o+##o+o+o+o+o#####",
    "###oo##oo+ooo+ooo###ooo+o+o+o+ooo+ooo+ooo+ooo+ooo+o+o#o##+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###oooooooo##ooooooooo#o####",
    "###o+o+o+o+o+o+o####+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+####o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o####+o+o+o+o+o+o+#+o+o+######",
    "###+ooo+ooo+ooo+o###o+o+o+o+o+o+o+o+o+o+o+o+o+#+#+o+o#o##+ooo+o+ooo+ooo+ooo+ooo+ooo+ooo+o#o#ooo+o###ooo+oooooooo#o#oooo#o####",
    "###o+o+o+o+o+o+o####+o+o+o+++o+o+o+o+o+o+o+o+ooo+o+o+#####+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o####+o+o+o+++o+ooo+o+o+######",
    "###oo+ooo+ooo+ooo###o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+o+o#o####oooo+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###ooooo+ooooooooooooo#o####",
    "###o+o+o+o+o+o+o####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o+o+o+o+o+o+o+o+######",
    "####ooo+ooo+ooo+o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o######+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#o+ooo+ooo+ooo+ooo#o####",
    "######+o+o+o+o+########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o##########+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########o+o+o+o+o+o+o+o#######",
    "####o#o+o+o+o+o+o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#ooo+ooo+ooo+ooo+o#o####",
    "#################################################################o###########################################################",
    "######o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######",
    "##################################################################o##########################################################",
    "#############################################################################################################################",
    "#############################################################################################################################",
    "######o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+#oo+########o+o+o+o+o+o+o+o+o+o+o+o+########ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo#+oo#######",
    "#####oooooooooooooooooooooooooooooo##ooo+######o+ooooooooooooooooooooooo+######o+oooooooooooooooooooooooooooooooo##ooo+######",
    "####ooooooooooooooooooooooooooooooo#ooooooo###o+ooooooooooooooooooooooo+o+o###ooooooooooooooooooooooooooooooooooo#ooo+ooo####",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#ooo+o+o###o+o+o+o+o+o+o+o+o+o+o+o+o+++o###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#ooo+o+o#####",
    "###+ooooooooooooooooooooooooooooo##oooo+ooo##+ooooooooooooooooooooooooo+o+o##oooooooooooooooooooooooooooooooooo##oooooo+o####",
    "###ooooo+o+o+o+o+o+o+o+o+o+o+o+o+#oo+o+o+o###ooo+ooo+o+o+o+o+o+o+o+o+o+o+o###ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+#oo+o+o+o#####",
    "###oooooooooooooooooooooooooooooo#ooooooooo##+ooooo+o+o+o+o+o+o+o+o+o+o+o+o##+ooooooo+ooo+ooo+ooo+ooooooooooooo#ooooooooo####",
    "###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+o###ooo+o+++o+++o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+o#####",
    "###+ooo+ooo+ooo+ooooooooooooooooo#ooooooooo##+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o##oooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#ooo+ooo+o####",
    "###ooooo+o+o+o+o+o+o+o+o+o+o+o+##o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o###ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##o+o+o+o+o#####",
    "###ooooooooooooooooooooooooooo##ooooooooo#o##+ooo+o+o+o+o+o+o+o+o+o+o+o+o#o##+ooo+ooo+oooooooooooooooooooooo##ooooooo+o#o####",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+####o+++o+++o+o+o+o+o+o+o+#+o+++####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+######",
    "###+ooo+oooooooooooooooooooooooooo#o#oo+o#o##+o+o+o+o+o+o+o+o+o+o+#+#+o+o#o##oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+#o#+ooo#o####",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+####o+o+o+o+o+o+o+o+o+o+ooo+o+o+####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+######",
    "###oooooo+ooooooooooooooooooooooooooooooo#o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o##+ooo+o+o+ooo+ooo+ooo+ooooooooooooooooooo+o#o####",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####o+++o+++o+++o+++o+o+o+++o+++####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+######",
    "####ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o#o###o+o+o+o+o+o+o+o+o+o+o+o+o+o#o###o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#o####",
    "######+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o########+o+o+o+o+o+o+o+o+o+o+o+o########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######",
    "####o#ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#o###o#o+o+o+o+o+o+o+o+o+o+o+o+o#o###o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o####",
    "#############################################################################################################################",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#############################################################################################################################",
    "#############################################################################################################################",
    "#############################################################################################################################",
    "######o+o+o+o+o+o+o+o########+o+o+o+o+o+o+o+o+o+o+o+o+o+o########oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo#ooo########+o+o+o+o+o+#######",
    "#####ooooooooooooooooo######+ooooooooooooooooooooooooooooo######+ooooooooooooooooooooooooooooo##oooo######+ooooooooooo+######",
    "####o+ooooooooooooooo+o####oooooooooooooooooooooooooooooo+o####ooooooooooooooooooooooooooooooo#oooooo####+ooooooooooo+o+o####",
    "###o+o+o+o+o+o+o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+o+###+ooo+o+o+o+o+o++#####",
    "###+ooooooooooooooo+o+o###ooooooooooooooooooooooooooooo+o+o###oooooooooooooooooooooooooooooo##ooooo+o###ooooooooooooo+o+o####",
    "###ooooo+o+o+o+o+o+o+o+###+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+o+###+ooo+o+o+o+o+o+o#####",
    "###+ooooo+o+o+ooo+ooo+o###ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+o###oooooooooooooooooooooooooooooo#oooooooo###ooooooo+o+o+o+o+o####",
    "###ooo+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#oo+o+o+###+o+o+o+++o+++o++#####",
    "###+ooo+o+o+o+o+o+o+o+o###ooooo+o+o+o+o+ooo+ooo+ooo+ooo+o+o###ooooo+ooo+ooo+oooooooooooooooo#oooooo+o###ooooo+o+o+o+o+o+o####",
    "###ooooo+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o##+o+o+o+o+###+ooo+o+o+o+o+o+o#####",
    "###+ooo+o+ooo+ooo+ooo+o###ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o###ooooooooooooooooooooooooooo##oooooooooo###ooo+o+o+o+o+o+o#o####",
    "###o+o+o+o+o+o+o#o+o+o####+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o####+o+++o+++o+++o+######",
    "###+o+o+o+o+o+o#o#o+o+o###o+o+o+ooo+ooo+ooo+ooo+ooo#o#o+o+o###o+ooooooooooooooooooooooooooooo#o#ooo+o###o+o+o+o+o+o+o+o#o####",
    "###o+o+o+o+o+o+ooo+o+o#####o+o+o+++o+o+o+o+o+o+o+o+ooo+o+o####+o+o+o+++o+o+o+o+o+o+o+o+o+o+o+ooo+o+o####+o+o+o+o+o+o+o+######",
    "###+o+o+o+o+o+ooo+o+o+o#####o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+o###ooooo+ooooooooooooooooooooooooooooooooo###o+o+o+o+o+o+o+o#o####",
    "###o+o+o+o+o+o+o+o+o+o#######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+++o+++o+++o+######",
    "####o+o+o+o+o+o+o+o+o+o#######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###o#ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o###o#o+o+o+o+o+o+o#o####",
    "######+o+o+o+o+o+o+o+##########o#o+o+o+o+o+o+o+o+o+o+o+o+########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########o+o+o+o+o+o#######",
    "####o#o+o+o+o+o+o+o+o+o#########ooo+o+o+o+o+o+o+o+o+o+o+o+o###o#o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###o#o+o+o+o+o+o+o#o####",
    "#############################################################################################################################",
    "######o#o#o#o#o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o######",
    "###################################o#########################################################################################",
    ".###########################################################################################################################.",
    ".###########################################################################################################################.",
    "..#########################################################################################################################..",
    "....#####################################################################################################################...."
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

  const { round:R, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%68,front=R((2*t-15)*2.25);
    paint(stone,0,0,(x,y,c)=>{
      const d=abs(x+R((y-12)*1.35)-front);
      if(c==='+'&&d<16)c=shade(x,y,d<9?2:5);
      dot(x,y,c);
    });
    return canvas;
  };
})();
return stonewall_mono;
},
function(){
const stonestairs_mono = (() => {
  // 石段　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stone = { x: -2, y: -1, rows: [
    "..................................................................########################################################....",
    ".................................................................##########################################################...",
    "................................................................########################################################o###..",
    "...............................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".............................................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "............................................................#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..........................................................#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####",
    ".........................................................######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "........................................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#####",
    ".......................................................####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########",
    ".....................................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####",
    "....................................................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "...................................................####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "..................................................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    ".................................................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####",
    "................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################",
    "................................................####o#####################################################ooo#o#o#o#o#o#o#####",
    "................................................###########################################################o##################",
    "................................................####o#######################################################o#o#o#o#o#o#o#####",
    "................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o######################",
    "................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#####",
    "................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o########################",
    "................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#####",
    "................................................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o###############o######",
    "................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#####",
    "................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###############o#o######",
    "................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o###o###o#o#o#o#o#####",
    "................................................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o######",
    "................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#####",
    "................................................#####o###o###o###o###o###o###o###o###o###o###o###o###o###########o###o########",
    "................................................############################################################o#o#o#o#o#o#o#####",
    "................................................#######################################################o#######o###o###o######",
    "...............................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#o#o#o#####",
    ".............................................######ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o########",
    "............................................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#####",
    "..........................................#####o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######",
    ".........................................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o###o#####",
    "........................................#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o############",
    ".......................................####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o###o#o#####",
    ".....................................######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o##############",
    "....................................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#ooo#o#o#o#o#o#o#####",
    "...................................####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o#o###o############",
    "..................................####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o#o#o#o#o#o###o#o#o#o#o#####",
    ".................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o###o#####o########",
    "................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#oo##o#o#ooo#o#o#####",
    "................................###########################################################o###############o#######o##########",
    "................................##########################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "................................###o###########################################################################o##############",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#ooo#o#o#o#o#####",
    "................................#####o#o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################o################",
    "................................####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#####",
    "................................###o###o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################o##################",
    "................................####o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####",
    "................................#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#####o##################",
    "................................####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o###o#o#####",
    "................................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###########o#o#o###o##################",
    "................................####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo#o#o#ooo#o#o###o#o#o#####",
    "................................#####o###o###o###o###o###o###o###o###o###o###o###o###o###########o#o#o#####o##################",
    "................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#####",
    "................................###############################################################o###o###o###o###########o######",
    "................................#######################################################oo###o#ooo#o#o#o#o#ooo###o#o#o#o#o#####",
    "...............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o#####o#o#o########",
    ".............................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "............................#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o###o######",
    "..........................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####",
    ".........................######ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o###o###o#######o#o#o###o########",
    "........................#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#####",
    ".......................####o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o###o###########o###o###o###o######",
    ".....................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooo#o#o###o#o#o#ooo#o#o#o#o#o#o#####",
    "....................#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#############o#o###o###o########",
    "...................####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#####",
    "..................#####o#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###########o###o###o###o###o#####.",
    ".................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo###o#o#o#o#o#ooo#o#o#o###o######.",
    "................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#####o#######o#o###o##########..",
    "................####o#####################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "................###o#######################################################o###############o#####o#########o##############....",
    "................####o#######################################################o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo###o#######......",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#########################o###########o###########.......",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o###o#######........",
    "................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o###################################o#########.........",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o###o#o#o###o#o#o#ooo#o#o#o#o#o#o#oo#######...........",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####################o######################............",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o###o########.............",
    "................###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############o###o###################...............",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#ooo#o#o#o###o#######................",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o#o#o#####o#################.................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#######..................",
    "................###o###o###o###o###o###o###o###o#######o###o###o###o###o#######o#o#o###o###o##############....................",
    "................############################################################o#ooo#o#o#o#o#ooo###o########.....................",
    "................#######################################################o#####o#o#o###o#####o###########.......................",
    "...............####oooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#o#o#o#o#o#o#o###o#######........................",
    ".............######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#########.........................",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo#o#o#o#o#o#o#ooo#######..........................",
    "..........#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o############............................",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###o########.............................",
    "........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######...............................",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#ooo#o#o#o###o#######................................",
    ".....######ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###o###########.................................",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#######..................................",
    "...####o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########o###############...................................",
    "..####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#o#o#o#o#ooo###o########.....................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########o############......................................",
    "####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#######........................................",
    "###o#######################################################o###############o#########.........................................",
    "##########################################################ooo#o#o#o#o#o#o#ooo#######..........................................",
    "###################################################################################...........................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o########.............................................",
    "###o###o#o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o###o########################..............................................",
    "####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o########...............................................",
    "#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.................................................",
    "####o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######..................................................",
    "###o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###################...................................................",
    "####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o######.....................................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##################......................................................",
    "####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o########.......................................................",
    "###o###o###o###o###o#######o###o###o###o###o###o###o###o##############........................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..........................................................",
    "###################################################################...........................................................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............................................................",
    "################################################################..............................................................",
    ".##############################################################...............................................................",
    "..############################################################................................................................",
    "...##########################################################.................................................................",
    ".........................................................##..................................................................."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(stone);
    for(let i=0;i<4;i++){
      const light=pulse(t-10*i,1,7,10,21);
      const x=3+16*i,y=101-29*i,n=R(44*light);
      if(!n)continue;
      stroke(x,y,x+n-1,y,0,'o');
      if(light>.5){
        stroke(x+2,y-1,x+n,y-1,0,'o');
        stroke(x+4,y+1,x+n,y+1,0,'o');
      }
    }
    return canvas;
  };
})();
return stonestairs_mono;
},
function(){
const portcullis_mono = (() => {
  // 落とし格子　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const posts = { x: 0, y: 4, rows: [
    ".#####################............................................................................#####################..",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................#######################.",
    "#####o#################..........................................................................##################o####.",
    "#####o####o############..........................................................................#############o####o####.",
    "#####o#################..........................................................................##################o####.",
    "#####o####o#########o##..........................................................................###o#########o####o####.",
    "###o#o#o#o#o#########o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o###o#######o###..........................................................................##o###########o###o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o#o#o#########o#..........................................................................####o#######o#o#o#o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o###o#######o###..........................................................................##o###########o###o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o#o#o#########o#..........................................................................####o#######o#o#o#o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o###o#######o###..........................................................................##o###########o###o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o#o#o#########o#..........................................................................####o#######o#o#o#o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o###o#######o###..........................................................................##o###########o###o####.",
    "####ooo#o#o#########o##..........................................................................###o#########o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o###o#####o#o###..........................................................................##o###o#######o###o####.",
    "####ooo#o#o######o##o##..........................................................................###o##o######o#o#ooo###.",
    "###o#o#o#o#o#####o###o#..........................................................................####o#o#####o#o#o#o####.",
    "#######################..........................................................................#######################.",
    "#######################..........................................................................########################",
    "###ooooooooooooooooo###..........................................................................####ooooooooooooooooo###",
    "#####o###o###o###o#####..........................................................................####o###o#######o###o###",
    "####o#o#o#####o#o#o####..........................................................................#####o#o#o#####o#o#o####",
    "###o###o###o###o###o###..........................................................................######o#####o#####o#####",
    "####o#o###o#o###o#o####..........................................................................#####o#o###o#o###o#o####",
    "#####o#####o#####o#####..........................................................................####o###o###o###o###o###",
    "####o#o#o#####o#o#o####..........................................................................#####o#o#o#####o#o#o####",
    "###o###o#######o###o###..........................................................................######o###o###o###o#####",
    "####o#o#o#o#o#o#o#o####..........................................................................#####o#o#o#o#o#o#o#o####",
    "#######################..........................................................................########################",
    ".#####################............................................................................######################.",
    "..###################..............................................................................####################.."
  ] };

  const bars = { x: 14, y: 6, rows: [
    "........#########........#########........#########........#########........#########........",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    "..########o#o#o############oo#o#############o#o#o############oo#o#############o#o#o########..",
    ".###########################################################################################.",
    "#############################################################################################",
    "###o#o##oooo#oooo##o#oo##oooo#oooo###ooo##oooo#oooo##ooo###oooo#oooo##oo#o##oooo#oooo##o#####",
    "####o###o##oo###o###o#o###o#oo##o###o#o###o##oo###o###o#o###o#oo##o###o#o###o##oo###o###o####",
    "#####o####oooo#######o###o#oooo##o###o######oooo#####o#######oooo########o####oooo#######o###",
    "####o###oooooo##o###o#o###ooooo#####o#o###oooooo##o###o#o###ooooo#####o#o###oooooo##o###o####",
    "###o######oooo#####o#######ooooo#######o####oooo#######o#####ooooo#####o######oooo#####o#####",
    "####o###o##oooo#o###o#o#####oooo####o#o###o##oooo#o###o#o#####oooo####o#o###o##oooo#o###o####",
    "#####o#######oo######o###o###ooo#o###o#########oo####o#########ooo#######o#######oo######o###",
    "####o###o#######o###o#o###o#####o###o#o###o#######o###o#o###o#####o###o#o###o#######o###o####",
    "###o#####o#o#o#o#########o#o###o#o#########o#o#o#o#########o#o###o#o#########o#o#o#o#########",
    "####o###o#o#o#o#o###o#o###o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o###o#o###o#o#o#o#o###o####",
    "#############################################################################################",
    ".###########################################################################################.",
    "..########oo###############o###o############o##o#############o#o##############oo###########..",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    "..########o#o#o############oo#o#############o#o#o############oo#o#############o#o#o########..",
    ".###########################################################################################.",
    "#############################################################################################",
    "###o#o##oooo#oooo##o#oo##oooo#oooo###ooo##oooo#oooo##ooo###oooo#oooo##oo#o##oooo#oooo##o#####",
    "####o###o##oo###o###o#o###o#oo##o###o#o###o##oo###o###o#o###o#oo##o###o#o###o##oo###o###o####",
    "#####o####oooo#######o###o#oooo##o###o######oooo#####o#######oooo########o####oooo#######o###",
    "####o###oooooo##o###o#o###ooooo#####o#o###oooooo##o###o#o###ooooo#####o#o###oooooo##o###o####",
    "###o######oooo#####o#######ooooo#######o####oooo#######o#####ooooo#####o######oooo#####o#####",
    "####o###o##oooo#o###o#o#####oooo####o#o###o##oooo#o###o#o#####oooo####o#o###o##oooo#o###o####",
    "#####o#######oo######o###o###ooo#o###o#########oo####o#########ooo#######o#######oo######o###",
    "####o###o#######o###o#o###o#####o###o#o###o#######o###o#o###o#####o###o#o###o#######o###o####",
    "###o#####o#o#o#o#########o#o###o#o#########o#o#o#o#########o#o###o#o#########o#o#o#o#########",
    "####o###o#o#o#o#o###o#o###o#o#o#o###o#o###o#o#o#o#o###o#o###o#o#o#o###o#o###o#o#o#o#o###o####",
    "#############################################################################################",
    ".###########################################################################################.",
    "..########oo###############o###o############o##o#############o#o##############oo###########..",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###oo######......###o###o###......###o##o####......###o#o#####......###oo######.......",
    ".......###o#o#o###......###oo#o####......###o#o#o###......###oo#o####......###o#o#o###.......",
    ".......###o#######......###o#######......###o#######......###o#######......###o#######.......",
    ".......###o###o###......###oo#o####......###o###o###......###oo#o####......###o###o###.......",
    ".......###o#######......###o###o###......###o#######......###o#######......###o#######.......",
    ".......###########......###########......###########......###########......###########.......",
    ".......###########......###########......###########......###########......###########.......",
    ".......###o#o#####......####o#o####......###o#o#####......####o#o####......###o#o#####.......",
    "......#####o#######....####o###o####....###o#o#o#####....#############....#####o#######......",
    ".....###o#oo##o#####..####ooo#o#o####..###o#oo##o#####..####ooo#o#o####..###o#oo##o#####.....",
    "....#####o#o###############o###############o#o###############o###############o#o#########....",
    "...###o#oooo##o#o#######ooo#o#o#o#o#####o#o#oo##o#o#######o#ooo#o#o#o#####o#oooo##o#o#####...",
    "...####o#ooo###o#########ooo###o#########o#ooo#o###o#######ooo#####o#######o#ooo###o######...",
    "....####oooo##o#o#######ooooo#o#o#o#######oooo##o#o#######ooooo#o#o#o#######oooo##o#o####....",
    "....#####o#o#############o#o###############o#o#############o#o###############o#o#########....",
    "....####ooo###o#o########oo#o#o#o#########o#oo##o#o#########ooo#o#o#########ooo###o#o####....",
    ".....####o#o###o#####.#####o###o######.####o#o#o#######.###o#o#####o####.####o#o###o#####....",
    ".....###oooo##o#o###..####ooo#o#o####..###oooo##o#o###..####ooo#o#o####..###oooo##o#o###.....",
    ".....####o#o########..#####o#########..####o#o########..#####o#########..####o#o########.....",
    ".....#####o###o#####..####o#o#o#o####..#####oo##o#####..####ooo#o#o####..#####o###o#####.....",
    "......#####o###o###....####o###o####....###o#o#o#####....####o########....#####o###o###......",
    "......####oo##o####....###ooo#o#####....####oo##o####....###ooo#o#####....####oo##o####......",
    "......#####o#######....#############....#####o#######....#############....#####o#######......",
    ".......###o###o###......####o#o####......###oo##o###......####o#o####......###o###o###.......",
    ".......####o######......###o###o###......####o#o####......###########......####o######.......",
    ".......###########......####o#o####......###########......####o#o####......###########.......",
    "........##########.......##########.......##########.......##########.......##########.......",
    "........####o####........###o#o###........####o####........###o#o###........####o####........",
    "........#########........#########........#########........####o####........#########........",
    "........####o####........#########........####o####........#########........####o####........",
    ".........#######..........#######..........#######..........#######..........#######.........",
    ".........#######..........#######..........#######..........#######..........#######.........",
    "..........#####............#####............#####............#####............#####..........",
    "...........###..............###..............###..............###..............###...........",
    "............#................#................#................#................#............"
  ] };

  const lintel = { x: -1, y: -1, rows: [
    ".....#################################################################################################################.....",
    "...#####################################################################################################################...",
    "..#######################################################################################################################..",
    ".#########################################################################################################################.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####",
    "#####oooooo#######ooooooooooooooooooo#######ooooooooooooooooooooooooooooooooooo#######ooooooooooooooooooo#######oooo#o#####",
    "####o#o#o###o#o#####o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o###o#o#####o#o#o####",
    "#####o#o##ooooooo####o#o#o#o#o#o#o##ooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo####o#o#o#o#o#o#o##ooooooo####o#o#####",
    "####o#o#o#ooooo#o###o#o#o#o#o#o#o#o#ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#ooooooo###o#o#o####",
    "#####o#o##oooooooo###o#o#o#o#o#o#o##oooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo###o#o#o#o#o#o#o##oooooooo###o#o#####",
    "####o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o###o#o####",
    "#####o#o###ooooo#o###o#o#o#o#o#o#o###ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o###o#o#o#o#o#o#o###ooooo#o###o#o#####",
    "####o#o#o###o#o#ooo#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o####",
    "#####o#o#####o#ooo###o#o#o#o#o#o#o#####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#ooo###o#o#o#o#o#o#o#####o#ooo###o#o#####",
    "####o#o#o#####o#o###o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o#o#o#####o#o###o#o#o####",
    "#####################################################################################################################o#####",
    "####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########################################################################################################################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######.",
    ".#########################################################################################################################.",
    "..#######################################################################################################################..",
    "...#####################################################################################################################...",
    ".....#################################################################################################################....."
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
    const t=frame%56,raise=pulse(t,5,23,32,36);
    const rebound=pulse(t,36,38,38,41);
    const lift=R(2.25*R(12*raise+2*rebound));
    paint(posts);
    paint(bars,0,0,(x,y,c)=>{
      if(y-lift>15)dot(x,y-lift,c);
    });
    paint(lintel);
    return canvas;
  };
})();
return portcullis_mono;
},
function(){
const stonecolumn_mono = (() => {
  // 石柱　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const pillar = { x: 19, y: -1, rows: [
    "....###########################################################################....",
    "...#############################################################################...",
    "..###############################################################################..",
    ".###ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo####.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+###.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o###.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+###.",
    ".###ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###.",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+###.",
    ".###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###.",
    ".###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###.",
    ".###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###.",
    ".####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    "..###############################################################################..",
    "...#############################################################################...",
    "....#####+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+#####....",
    "......###o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o###......",
    "......###+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o####......",
    ".......###+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o####.......",
    "........###+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o####........",
    ".........###+o+ooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o####.........",
    "..........###+###########################################################..........",
    "...........#############################################################...........",
    "...........####oooooooooooooooooooooooooooooooooooooooooooooooo+o+o+####...........",
    "...........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...........",
    "...........####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####...........",
    "............###########################################################............",
    ".............#########################################################.............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    "..............####oo++o+o+o+oo++ooo+ooooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+ooo+ooo+####..............",
    "..............####oo++++o+o+oo++o+o+o+ooo+++o+o+o+ooo+++++o+o+o+o####..............",
    "..............####oo+o+ooooooo+o+ooooooooo+o+ooooooooo+o+o+o+ooo+####..............",
    ".............#########################################################.............",
    "............###########################################################............",
    "............###+ooooooooooooooooooooooooooooooooooooooooooooooo+o+o+###............",
    "...........###+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo###...........",
    "...........###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###...........",
    "...........###oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+###...........",
    "..........#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####..........",
    "........###################################################################........",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooo############.......",
    ".......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "......###+ooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+###......",
    "......###o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###......",
    "......###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###......",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########..",
    ".#################################################################################.",
    "###################################################################################",
    "###+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###",
    "###o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+ooo+ooo+ooo+ooo###",
    "###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###",
    "###o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o###",
    "###+o#########################################################################o+###",
    "###################################################################################",
    ".#################################################################################.",
    "..###############################################################################.."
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
    const t=frame%60,light=t*2.18-1;
    paint(pillar,0,0,(x,y,c)=>{
      const d=abs(x+R(y/6)-light);
      if(c==='+'&&d<=10)c=shade(x,y,d<4?0:3);
      dot(x,y,c);
    });
    return canvas;
  };
})();
return stonecolumn_mono;
},
function(){
const gravestone_mono = (() => {
  // 墓石　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stone = { x: 9, y: -1, rows: [
    "....................................#############################......................................",
    "...............................#######################################.................................",
    "............................#############################################..............................",
    "..........................##################################################...........................",
    "........................###################o#o################################.........................",
    "......................##############################o#o#o#o#o#o#o#o#o###########.......................",
    "....................###########o#o#o#ooo#o#######o#o#o#o#o#o#o#o#o#o#o#o##########.....................",
    "..................##########o###o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    ".................########o#o#o#oooooooo####o#o#o#o#ooooooooooooooooooo#o#o#o#o#######..................",
    "................############o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "...............######o#o#ooo#ooooooo#####o#o#ooo#ooo#ooooooooooooooooooo#ooo#o#o########...............",
    "..............######o###o#ooo#ooo#o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o########..............",
    ".............######o#o#ooooooooooo###o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o######.............",
    "............##########o#o#o#o#o#o###o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "...........######o#o#ooooooo#ooo###o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######...........",
    "..........######o###o#ooo#o#o#o###o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".........######o#o#ooooooo#ooo###o#ooooooooooooooo#o#o#ooooooooooooooooo#o#ooooooooo#o#o######.........",
    ".........#########o#o#o#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    "........#####o#o#ooooooo#ooo###o#ooo#ooooooo#o#o#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#####........",
    ".......#####o###o#ooo#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".......######o#ooooooo#ooo###o#ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooo#o######.......",
    "......########o#o#o#o#o#o#####o#o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#ooooooo#ooo#####ooo#oo##o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#o#o#####......",
    ".....#######o#ooo#o#o#o#o###o#o#o#oo##o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####.....",
    ".....####o#ooooooo#o###o###o#ooooooo#o#ooooooooooooooooooooooooooooooooooooooo#ooooooooooo#o######.....",
    "....########o#o#o#o#o#o###o#o#o#ooo#o#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o######....",
    "....#####o#o#ooo#oooooo####o#ooooo#o#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####....",
    "...#####o###o#o#o#o#o#o###o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...######o#ooooooo#ooo###o#ooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o######...",
    "...#######o#o#o#o#o#o###o#o#ooo#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "..#####o#ooooooo#ooo#o###ooooooo#oooooo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####..",
    "..######o#ooo#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#ooooo#ooo#oo##o#ooooo#oooooooo##oooooooooooo##############ooooooooooooooooooooooooooo#o######.",
    ".#########o#o#o#o#o#o###o#o#ooo#o#o#o#o###o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#ooo#ooo#ooo###o#ooooo#o#ooo#ooo##oo#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#ooo#o#o######.",
    ".#######o#ooo#o#o#o#####o#ooo#o#o#o#o#o#o###o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#ooooooo#ooo#o###oooooooooooooooooooo#oooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o####.",
    ".#######o#o#o#o#o#o###o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".####o#ooooo#ooo#ooo###o#ooo#ooooooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "#######oo#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#ooo#ooo#####ooooo#ooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    "########o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#ooo#ooo#oo####ooooo#ooooooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "########o#o#o#o#o#o###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#ooo#ooo#####ooooo#ooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    "######o#o#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#oo##o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o###o#o#o#o######",
    "#####o#ooo#oo###oo###o#ooooo#ooooooooo#################o#o#o#o#o#o################oooooo#ooooooo#o#####",
    "######o#o#o#o###o#o###o#ooo#o#o#o#o#o###############################################o#ooooo#o#o#o######",
    "#####ooo#ooo#####oo##o#ooooo#ooo#ooo###################o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo#ooo#o#####",
    "####o#o#o#o#o###o#o###o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o##oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o#####",
    "######################o#ooo#o#o#o#o#o##############################################oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o#####",
    "####o###o###o###o#####o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o##oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#oooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o#####",
    "######################o#ooo#o#o#o#o#o##############################################oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#o#####",
    "####o###o###o###o#####o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o##oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#oooooooooooooo####o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo#o#####",
    "######################o#ooo#o#o#o#o#o##############################################oo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#ooo#ooo#o#################o#o#o#o#o#o################oo#ooo#ooo#ooo#o#####",
    "####o###o###o###o#####o#o#o#o#o#o#o#o#oooooooooooooo####o###o###o###ooooooooooooooooo#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooooooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooooooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#####o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "####o###o#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#######o#o###o#ooooooooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    ".#####################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#########o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "..######o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...######o#o#o###o###o#ooooooooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooooo#o#####",
    "....##################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...######o#o#o###o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####",
    "...#####o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "..#####o#o#o#o###o###o#ooooooooooooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooooooo#o#######",
    ".#####################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    ".######o#o#o#o###o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o##oooo#ooo#ooo#ooo#ooo#ooo#o###o#####",
    "########o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o######",
    "#####o#o#o#o#o###o###o#ooooooooo#ooooooooooooooooooo###o#o#o#o#o#o##oooooooooooooooooooooo#o###########",
    "######################o#ooo#o#o###o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o###o#o##########",
    "#####o#o#o#o#o###o###o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo###############ooooo#ooo#ooo#ooo#o###ooo#o#o#######",
    "####o###o###o#########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#####o#o#o#o#o######",
    "#####o#o#o#o#o###o###o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooo#o#o#####",
    "######################o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o######",
    "#####o#o#o#o#o###o###o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo#o#o#o#####",
    "####o###o###o#########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######",
    "#####o#o#o#o#o###o###o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooo#o#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#o#o#o#####",
    "####o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#o#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "####o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#o#o#o#####",
    "####o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "####o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####",
    "######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".######o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..######o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....###################################################################################################",
    ".....#################################################################################################.",
    "......################################################################################################.",
    ".......##############################################################################################..",
    ".........##########################################################################################...."
  ] };

  const inset = { x: 49, y: 34, rows: [
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "oooooooooooooooooooooooooooooooooooooooo",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo..............",
    "..............oooooooooooo.............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    paint(stone);
    if(t>=4&&t<25){
      const x=24+2*t,y=10+R((x-68)**2/45);
      stroke(x,y,x+4,y,1,'o');
    }
    const glow=pulse(t,20,35,39,57);
    if(glow>=.14){
      const tone=glow<.4?9:glow<.75?6:glow<.89?3:0;
      paint(inset,0,0,(x,y)=>dot(x,y,shade(x,y,tone)));
    }
    return canvas;
  };
})();
return gravestone_mono;
},
function(){
const candle_mono = (() => {
  // ろうそく　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wax = { x: 24, y: 33, rows: [
    "..........................#######################........................",
    "...................######################################................",
    "...............##############################################............",
    "............###################################################..........",
    "..........############oooooooooooooo#ooooooooooooooooo###########........",
    "........#########o#o#o#o#########################o#o#o#o#o########.......",
    ".......#######ooooo#################o#################oooooooo#####......",
    "......#######o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o####.....",
    ".....#####oooo#####ooooooooooooooooooooooooooooooooooo#####oooooo####....",
    "....#####o#o####oo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#oo####ooo#o####...",
    "..#####oooo###ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo###ooooo####..",
    ".######oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo####.",
    ".#####oooo##ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo##ooooo####.",
    "#####oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#####",
    "#####oooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###oooooo#####",
    "#####ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#####",
    "####oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooo#####",
    "#####ooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#o#o#####",
    "####ooooooooooooooo#####ooo#ooo#ooo#ooo#ooo#ooo#oo####oooooooooooooo#####",
    "#####ooooooooooooooooooo#########################ooooooo#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "#####ooooooooooooooooooooooooo#o#o#o#o#ooooooooooo#o#o###o#o#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooooo#####",
    "#####ooooooooooooooooooooooooo#o#o#o#o#ooooooooooo#o#########o#o#o#o#####",
    "####oooooooooooooooooooooooooooooo###ooooooooooooooo##oooo##oooooooo#####",
    "#####ooooooo#o#ooooooooooooo#o#########o#ooooooooo#####o#o###o#o#o#o#####",
    "####oooooooooooooooooooooooooo##########ooooooooooo###ooooo##ooooooo#####",
    "#####ooooooo#o###ooooooooooo#o###ooooo###ooooooo#o###o#ooo###o#o#o#o#####",
    "####oooooooooo###oooooooooooo###oooooo##ooooooooooo##oooooo##ooooooo#####",
    "#####ooooo#o#####o#ooooooooo###ooooooo###ooooooo#o###o#o#o###o#o#o#o#####",
    "#####oooooooo####oooooooooooo##ooooooo##ooooooooooo##oooooo###oooooo#####",
    "#####o#ooo#o#####o#ooooooooo###ooooooo###ooooooo#o###o#ooo#####o#o#o#####",
    "#####ooooooo#####ooooooooooo###ooooooo##oooooooooo###oooooo###oooooo#####",
    "#######o#o#o##o##o#ooooooo#o###ooooooo###ooooooo#o###o#o#o#####o#o#o#####",
    "#######oooo###o##ooooooooooo###ooooooo##oooooooooo###ooooooo##oooooo#####",
    "#############oo##o#o#ooooo#o###ooooooo###ooooo#o#o###o#ooo#o###o#o#o#####",
    "####oo######ooo##ooooooooooo###ooooooo##oooooooooo###oooooooo##ooooo#####",
    "#####o#o##ooooo##o#o#ooooo#o###ooooooo###ooooo#o#o###o#o#o#o#####o#######",
    "####o#ooooooooo##ooooooooooo###ooooooo##oooooooooo###ooooooooo###########",
    "#####o#oooooooo##o#o#ooooo#o###ooooooo###ooooo#o#o###o#ooo#ooo###########",
    "####ooooooooooo##ooooooooooo###ooooooo###ooooooooo###oooooooooo#o#o######",
    "#####o#oooooooo##o#o#ooooo#o###ooooooo###ooooo#o#o###o#o#o#o#o#o#o#o#####",
    "####o#ooooooooo##ooooooooooo###ooooooo###ooooooooo###oooooooooo#o#o######",
    "#####o#oooooooo##o#o#ooooo#o###oooooooo##o#ooo#o#o###o#ooo#ooo#o#o#o#####",
    "####ooooooooooo##ooooooooooo###oooooooo###oooooooo##ooooooooooo#ooo######",
    "#####o#oooooooo##o#o#ooooo#o###ooooooooo###o#o#o#####o#o#o#o#o#o#o#o#####",
    "####o#ooooooooo##ooooooooooo###ooooooooo###ooooo###oooooooooo#o#o#o######",
    "#####o#oooooooo##o#o#ooooo#o###oooooooooo##########ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooo##ooooooooooo###ooooooooooo#######oooooooooooooo#ooo######",
    "#####o#oooooooo##o#o#ooooo#o###ooooooooooooo####oo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooo###oooooooooo###oooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#oooooooo####ooooooo#o###ooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooo###oooooooooo###oooooooooooooooooooooooooooooooo#ooo######",
    "#####o#oooooooo####o#ooo#o#o##oooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#oooooooooo###oooooooo###ooooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#ooooooooo###o#o#o#o###ooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooo###oooooo##ooooooooooooooooooooooooooooooooooo#ooo######",
    "#####o#ooooooooooo#####o###ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooo#######ooooooooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#ooooooooooooo#####ooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "#####o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######",
    "#####o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####",
    "######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "#####o#o#o#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#####",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####.",
    ".######o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..######o#o#o#ooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######..",
    "...########o#o#o#o#ooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o########...",
    "....########ooo#ooo#ooo#ooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o########....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    "......##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############......",
    "........###################o#o#o#o#o#o#o#o#o#o###################........",
    "..........#####################################################..........",
    ".............###############################################.............",
    ".................#######################################.................",
    "......................#############################......................",
    "....................................#...................................."
  ] };

  const flame = { x: 38, y: -1, rows: [
    "................#............................",
    "...............###...........................",
    "..............#####..........................",
    ".............#######.........................",
    ".............########........................",
    ".............####o####.......................",
    ".............#####o####......................",
    ".............######o####.....................",
    ".............#####o#o#####...................",
    ".............####o###o#####..................",
    ".............#####o#o#o#####.................",
    ".............######o###o######...............",
    "............####o#o#o#o#o######..............",
    "............#####o#o#o###o######.............",
    "...........#####o#ooo#o#o#o#o#####...........",
    "...........####o###o#o#o###o#######..........",
    "..........####o#o#ooooooo#o#o#o#####.........",
    "..........###o###o#o#o#o#o###o#######........",
    ".........#####o#o#ooooooooo#o#o#o#####.......",
    "........#######o#o#o#o#o#o#o###o#######......",
    ".......#####o#o#ooooooooooooo#ooo#o#####.....",
    "......#######o###o#o#o#o#o#o#o#o#o#######....",
    ".....#####o#o#o#ooooooooooooooo#o#o#o#####...",
    "....#######o###o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#o#o#ooooooooooooooooooooo#o#o####..",
    "..#######o###o#o#o#o#ooo#o#o#o#o#o###o#####..",
    "..####o#o#o#ooooooooooooooooooooooooo#o#####.",
    ".######o###o#o#o#o#ooooooo#o#o#o#o#o###o####.",
    ".###o#o#o#ooooooooooooooooooooooooo#o#o#o###.",
    "#####o###o#o#o#o#ooooooooooo#o#o#o###o#######",
    "####o#o#ooooooooooooooooooooooooooo#ooo#o####",
    "###o###o#o#o#o#ooooooooooooooo#o#o#o#ooo#####",
    "####o#o#ooooooooooooooooooooooooooooo#o#o####",
    "#####o###o#o#ooooooooooooooooooo#o#o#o#######",
    "####o#ooooooooooooooooooooooooooooooo#o#o####",
    "###o###o#o#o#ooooooooooooooooooo#o#o###o####.",
    "####o#o#ooooooooooooooooooooooooooo#o#o#####.",
    "#####o###o#ooooooooooooooooooooo#o###o######.",
    "####o#o#ooooooooooooooooooooooooooo#o#o####..",
    ".######o#o#o#ooooooooooooooooooo#o#o###o###..",
    ".#####o#o#ooooooooooooooooooooooo#o#o#o####..",
    "..#######o#o#ooooooooooooooooo#o#o###o####...",
    "...#####o#o#ooooooooooooooooooo#o#o#o####....",
    "....#######o#o#ooooooooooooo###o###o####.....",
    ".....#####o#o#ooooooooooooo#o#o#o#o####......",
    "......#######o###o###o###o###o########.......",
    ".......#######o#o#o#o#o#o#o#o#o######........",
    "........###########o###o############.........",
    "..........########################...........",
    "............####################.............",
    "................#############................"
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%48)*PI/24;
    const strength=sin(3*a+.7)+.4*sin(7*a);
    const lean=sin(2*a)*2.1+sin(5*a);
    paint(wax);
    for(let i=-13;i<=13;i++){
      dot(60+i,46,shade(i,0,strength>0?1:7));
      if(abs(i)<9)dot(60+i,47,shade(i,1,strength>.8?0:6));
    }
    const dy=-R(strength)*2;
    paint(flame,0,0,(x,y,c)=>dot(x+R(lean*2.3*((44-y)/44)**2),y+dy,c));
    stroke(60,48,58,39+dy,2);
    dot(57,37+dy,'o');
    return canvas;
  };
})();
return candle_mono;
},
function(){
const ironnail_mono = (() => {
  // 釘　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const nail = { x: 14, y: -2, rows: [
    "........................................................................................................##...",
    ".......................................................................................................####..",
    ".....................................................................................................#######.",
    "...................................................................................................##########",
    ".................................................................................................############",
    "...............................................................................................#######oo####.",
    ".............................................................................................########o#####..",
    "...........................................................................................#######o#ooo####..",
    ".........................................................................................########ooo######...",
    ".......................................................................................#######o#ooooo#####...",
    "......................................................................................########oooo#######....",
    "....................................................................................######o#ooooooo#o####....",
    "..................................................................................#########ooooo###o####.....",
    "................................................................................########ooooooooo#o#####.....",
    "..............................................................................#########ooooooo#########......",
    "............................................................................########ooooooooooo#o#o####......",
    "...........................................................................########o#ooooooo###o######.......",
    "..........................................................................######o#ooooooooooo#o#o#####.......",
    ".........................................................................########ooooooooo###########........",
    "........................................................................####o#ooooooooooooo#o#o#o####........",
    ".......................................................................####o##oo#ooooooo###o###o####.........",
    "......................................................................####oooo####ooooooo#o#o#o#####.........",
    ".....................................................................######ooo#o#####o#############..........",
    "....................................................................####ooooooo#ooo###o#o#o#o#o###...........",
    "...................................................................####o#ooo#o#o#o#o###o###o######...........",
    "..................................................................####ooooooo#ooo#ooo###o#o#o####............",
    ".................................................................######ooo#o#o#o#o###############............",
    "................................................................####ooooooo#ooo#ooo#o###o#o#o###.............",
    "...............................................................####o#ooo#o#o#o#o###o#######o####.............",
    "..............................................................####ooooooo#ooo#ooo#o#o#o#o#o####..............",
    ".............................................................######ooo#o#o#o#o#################..............",
    "............................................................####ooooooo#ooo#ooo#o#o#o#o###o###...............",
    "...........................................................####o#ooo#o#o#o#o###o###o###o######...............",
    "..........................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####................",
    ".........................................................######ooo#o#o#o#o##################.................",
    "........................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####..................",
    ".......................................................####o#ooo#o#o#o#o###o###o###o######...................",
    "......................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####....................",
    ".....................................................######ooo#o#o#o#o##################.....................",
    "....................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####......................",
    "...................................................####o#ooo#o#o#o#o###o###o###o######.......................",
    "..................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####........................",
    ".................................................######ooo#o#o#o#o##################.........................",
    "................................................####ooooooo#ooo#ooo#o#o#o#o#o#o####..........................",
    "...............................................####o#ooo#o#o#o#o###o###o###o######...........................",
    "..............................................####ooooooo#ooo#ooo#o#o#o#o#o#o####............................",
    ".............................................######ooo#o#o#o#o##################.............................",
    "............................................####ooooooo#ooo#ooo#o#o#o#o#o#o####..............................",
    "...........................................####o#ooo#o#o#o#o###o###o###o######...............................",
    "..........................................####ooooooo#ooo#ooo#o#o#o#o#o#o####................................",
    ".........................................######ooo#o#o#o#o##################.................................",
    "........................................####ooooooo#ooo#ooo#o#o#o#o#o#o####..................................",
    ".......................................####o#ooo#o#o#o#o#o#o###o###o######...................................",
    "......................................####ooooooo#ooo#ooo#o#o#o#o#o#o####....................................",
    ".....................................######ooo#o#o#o#o#o################.....................................",
    "....................................####ooooooo#ooo#ooo#o#o#o#o#o#o####......................................",
    "...................................####o#ooo#o#o#o#o#o#o###o###o######.......................................",
    "..................................####ooooooo#ooo#ooo#o#o#o#o#o#o####........................................",
    ".................................######ooo#o#o#o#o#o################.........................................",
    "................................####ooooooo#ooo#ooo#o#o#o#o#o#o####..........................................",
    "...............................####o#ooo#o#o#o#o#o#o###o###o######...........................................",
    "..............................####ooooooo#ooo#ooo#o#o#o#o#o#o####............................................",
    ".............................######ooo#o#o#o#o#o################.............................................",
    "............................####ooooooo#ooo#ooo#o#o#o#o#o#o####..............................................",
    "...........................####o#ooo#o#o#o#o#o#o###o###o######...............................................",
    "..........................######ooooo#ooo#ooo#o#o#o#o#o#o####................................................",
    ".........................########o#o#o#o#o#o################.................................................",
    "........................####oo####o#ooo#ooo#o#o#o#o#o#o####..................................................",
    ".......................####o#oo####o#ooo#o#o###o###o######...................................................",
    "......................####oooooo####o#ooo#o#o#o#o#o#o####....................................................",
    ".....................######ooo#o#######o################.....................................................",
    "....................######ooooo#ooo#####ooo#o#o#o#o####......................................................",
    "...................########o#o#o#o#o######oo###o######.......................................................",
    "..................####oo####o#ooo#ooo#####o#o#o#o####........................................................",
    ".................######oo####o#o#o#o################.........................................................",
    "................####oooooo####o#ooo#o#o#####o#o####..........................................................",
    "...............####o#ooo#o#######ooo###o##########...........................................................",
    "..............######ooooo#ooo#####ooo#o#o###o####............................................................",
    ".............########o#o#o#o#o##################.............................................................",
    "............####oo####o#ooo#ooo#####o#o#o#o####..............................................................",
    "...........####o#oo####o#ooo#o#o#######o######...............................................................",
    "..........####oooooo####o#ooo#o#o#####o#o####................................................................",
    ".........######ooo#o#######o################.................................................................",
    "........######ooooo#ooo#####ooo#o#o###o####..................................................................",
    ".......########o#o#o#o#o######oo###o######...................................................................",
    "......####oo####o#ooo#ooo#####o#o#o#o####....................................................................",
    ".....######oo####o#o#o#o################.....................................................................",
    "....####oooooo####o#ooo#o#o#####o#o####......................................................................",
    "...####o#ooo#o#######ooo###o##########.......................................................................",
    "..####ooooooo#ooo#####ooo#o#o###o####........................................................................",
    ".######ooo#o#o#o#o##################.........................................................................",
    "####ooooooo#ooo#ooo#####o#o#o#o####..........................................................................",
    ".####ooo#o#o#o#o#o#o#######o######...........................................................................",
    "..####ooo#ooo#ooo#o#o#####o#o####............................................................................",
    "...####o#o#o#o#o################.............................................................................",
    "....####ooo#ooo#o#o#o#o###o####..............................................................................",
    ".....####o#o#o#o###o###o######...............................................................................",
    "......####ooo#o#o#o#o#o#o####................................................................................",
    ".......####o################.................................................................................",
    "........####o#o#o#o#o#o####..................................................................................",
    ".........######o###o######...................................................................................",
    "..........####o#o#o#o####....................................................................................",
    "...........#############.....................................................................................",
    "............####o#o####......................................................................................",
    ".............#########.......................................................................................",
    "..............#######........................................................................................",
    "...............#####.........................................................................................",
    "................###..........................................................................................",
    ".................#..........................................................................................."
  ] };

  const head = { x: -8, y: 63, rows: [
    "...............########...........................................",
    ".............#############........................................",
    "............################......................................",
    "...........##################.....................................",
    "..........######o+o+o##########...................................",
    ".........#####++++++++++#########.................................",
    "........#####+ooo+ooo+o+o+########................................",
    ".......#####+o+o+o+o+o+o+o++########..............................",
    "......#####+ooooooooooooooooo+#######.............................",
    ".....#####+++o+o+o+o+ooooooo+o+#######............................",
    "....############o+ooooooooooooo+o#######..........................",
    "...################ooooo+ooooooo+o#######.........................",
    "..######oooooo#######oooooooooooooo#######........................",
    ".#####+o+o+o+o+o+######o+o+o+ooooo+++######.......................",
    ".#####oooooooooooooo####o+ooo+ooo+ooo+######......................",
    "#####o+o+o+o+ooo+o+o+#####+o+o+o+o+o+o+######.....................",
    "#####oooooooooooooooooo####oooooooooooo+######....................",
    "#####ooo+o+o+o+o+ooo+o+o+###+o+o+o+o+o+++######...................",
    "#####ooooooooooooooooooooo####ooo+ooo+ooo+######..................",
    "#####ooo+o+o+o+ooooooo+o+o+o###o+o+o+o+o+o+######.................",
    "#####oooooooooooooooooo+o+ooo###ooooooooooo+######................",
    "#####ooo+o+o+o+o+ooo+ooo+++o+o###o+o+o+o+o+++######...............",
    "#####oooooooooooooooooooo+o+ooo###ooo+ooo+ooo+######..............",
    ".####ooo+o+o+o+o+o+ooooooo+o+o+o+###+o+o+o+o+o+######.............",
    ".#####ooooooooooooooooooooo+o+o+oo###oooooooo+o+######............",
    ".#####+o+o+o+o+o+o+o+ooo+ooo+++o+o+###+o+o+o+++++######...........",
    "..#####oooooooooooooooooooooooo+o+oo###oo+ooo+o+o+######..........",
    "..#####ooo+o+o+o+o+o+ooooooooooo+o+o+###+o+++o+++o+#####..........",
    "...####oooooooooooooooooooooooooo+o+oo###oo+o+o+o+o+#####.........",
    "....####+ooo+o+o+o+o+ooo+ooo+ooo+o+o+++###+++++++++++#####........",
    "....#####oooooooooooooooooooooooooo+o+oo###+o+o+o+o+o######.......",
    ".....####o+o+o+o+o+o+o+ooooooooooo+o+o+o+##++o+++o+++o#####.......",
    ".....#####ooooooooooooooooooooooooooo+o+oo##o+o+o+o+o+o#####......",
    "......####+ooo+o+o+o+o+o+ooo+ooo+ooo+o+o+++##+++++++++++#####.....",
    ".......####oooooooooooooooooooooooooooo+o+o###o+o+o+o+o+#####.....",
    ".......#####+ooo+o+o+o+o+ooooooooooo+o+o+o+o###++o+++o+++#####....",
    "........#####oooooooooooooooooooooooooooo+o+o###o+o+o+o+o+####....",
    ".........####o+ooo+o+o+o+ooo+ooo+ooo+o+o+++o+o##++++++++++#####...",
    "..........####ooooooooooooooooooooooooooooo+o+o##+o+o+o+o+o#####..",
    "..........#####o+o+o+o+o+o+ooooooooooooo+o+o+o+###+++o+++o+#####..",
    "...........#####ooooooooooooooooooooooooooooo+oo###+o+o+o+o+#####.",
    "............#####o+o+o+o+o+o+ooo+ooo+ooo+o+o+++o+##+++++++++#####.",
    ".............#####ooooooooooooooooooooooooooo+o+o###o+o+o+o+o####.",
    "..............#####o+o+o+o+o+ooooooooooooo+o+o+o+o###o+++o+++#####",
    "...............#####ooooooooooooooooooooooooooo+o+###+o+o+o+o#####",
    "................####+o+o+o+o+o+o+ooo+ooo+o+o+o+o+++###++++++++####",
    ".................#####ooooooooooooooooooooooooo+o+oo##o+o+o+o+####",
    "..................#####o+o+o+o+ooooooooooooo+o+o+o+o###++o+++o####",
    "...................#####ooooooooooooooooooooooooo+o+###+o+o+o+####",
    "....................#####o+ooo+o+ooo+ooo+ooo+o+o+++o+##+++++++####",
    ".....................#####ooooooooooooooooooooooo+o+o###o+o+o#####",
    "......................#####o+ooo+ooooooooooooo+o+o+o+###+o++#####.",
    ".......................#####ooooooooooooooooooooooo+oo##o+o######.",
    "........................######+ooo+o+ooo+ooo+ooo+o+o+o##++######..",
    ".........................######ooooooooooooooooooooooo##o######...",
    "..........................######+o+ooooooooooooo+o+o+o########....",
    "............................######oooooooooooooooooooo#######.....",
    ".............................#######+o+ooo+o+ooo+o+o+o######......",
    "..............................#######oooooooooooooooo#######......",
    "................................########+o+ooo+o+o+o#######.......",
    ".................................#########ooooooooo######.........",
    "...................................#####################..........",
    ".....................................##################...........",
    "......................................################............",
    "........................................#############.............",
    "...........................................########..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 18, 1, 1);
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
    const t=frame%52,roll=pulse(t,3,23,27,47);
    const offset=R(roll*4)-3;
    paint(nail);
    for(let u=32;u<93;u++){
      if(u<=53&&(u-32)%6<3)continue;
      for(let i=0;i<3;i++){
        const x=u+offset+i,y=120-u+offset;
        dot(x,y,offset<1?'o':shade(x,y,6));
      }
    }
    paint(head,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(4.6*t-58);
      dot(x,y,t>19&&t<35&&c==='+'&&d>=0&&d<7?'o':c);
    });
    return canvas;
  };
})();
return ironnail_mono;
},
function(){
const wagonwheel_mono = (() => {
  // 車輪　12fps・96コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rim = { x: -2, y: -2, rows: [
    "..............................................................#..............................................................",
    "...................................................#######################...................................................",
    "...............................................###############################...............................................",
    "............................................##################o##################............................................",
    ".........................................##############ooooooooooooooo#o############.........................................",
    "......................................##########ooooooo#o#o#o#o#o#o#o#ooooooo##########......................................",
    "....................................#########ooooo###o###o###o###o###o###o##ooo##########....................................",
    "..................................########ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########..................................",
    "................................#######ooooo###o###o###o###o###o###o###o###o###o##ooo########................................",
    "...............................#######ooo#o#o#o#o#o#######################o#o#o#o#o#ooo#######...............................",
    ".............................#######oo###o###o#########o#o#o#o#o#o#o#o#######o###o###o#ooo######.............................",
    "............................######ooo#o#o#o#o#####ooooooooooooooooooooooooo#####o#o#o#o#ooo######............................",
    "..........................#####ooo#o###o#######o#ooooooo#o#o#o#o#o#o#ooooo#o#o#####o###o###oo######..........................",
    ".........................#####ooo#o#o#o#####ooooooooooooooooooooooooooooooooooooo#####o#o#o#ooo#####.........................",
    "........................#####oo##o###o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###ooo#####........................",
    "......................#####oo#o#o#o####oooooooooooooooooo#o#o#o#o#o#oooooooooooooooooo####o#o#o#o######......................",
    ".....................#####oo###o#####o#ooo#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#####o###o########.....................",
    "....................####ooo#o#o#o###ooooooooooo#o#o#####o#o#o#o#o#o#o#######o#ooooooooooo###o#o#o#o#o####....................",
    "...................#####oo###o#####ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#######o###o####...................",
    "..................####ooo#o#o####oooooooooo#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#oooooooooo####o#o#o#o####..................",
    ".................#####oo###o###o#o#o#o#o#o###o#o#o#o#####################o#o#o#o###o#o#o#o#o#o#####o###o####.................",
    "................####ooo#o#o###ooooooooo#o###o#o#o###########################o#o#o#####ooooooooo###o#o#o#o####................",
    "...............#####oo###o###ooo#o#o#o###o#o#o#################################o#o#o###o#o#o#o#o#####o###o####...............",
    "...............###ooo#o#o###ooooooo#o###o#o###################.###################o#o###o#ooooooo###o#o#o#o###...............",
    "..............####oo###o###ooo#o#o#o###o#o############.................############o#o###o#o#o#o#o#####o###o###..............",
    ".............####oo#o#o###ooooooo###o#o#o#########.........................#########o#o#o###ooooooo###o#o#o#####.............",
    "............####oo###o###ooo#o#o###o#o#########...............................#########o#o###o#o#o#o#####o#######............",
    "............####o#o#o###ooooooo###o#o########...................................########o#o###ooooooo###o#o#o####............",
    "...........####o###o###ooo#o#o###o#o#######.......................................#######o#o###o#o#o#o#####o######...........",
    "..........####o#o#o###ooooooo###o#o######...........................................######o#o###ooooooo###o#o#o####..........",
    "..........###oo##o###ooo#o#o###o#o######.............................................######o#o###o#o#o#o#####o#####..........",
    ".........###ooo#o####oooooo###o#o#####.................................................#####o#o###oooooo####o#o#o###.........",
    "........####o##o####oo#o#o###o#o#####...................................................#####o#o###o#o#o###o###o#####........",
    "........####o#o#o##oooooo###o#o#####.....................................................#####o#o###oooooo##o#o#o####........",
    ".......####o#o#####ooo#o###o#o#####.......................................................#####o#o###o#o#o###o###o####.......",
    ".......###ooo#o###ooooo#o#o#o#####.........................................................#####o#o###ooo#o###o#o#o###.......",
    "......####oo#####ooo#o#o#o#o#####...........................................................#####o#o#o#o#o#o###o#######......",
    "......####o#o#o##oooooo###o#####.............................................................#####o#o#o#o#o###o#o#o####......",
    ".....####o###o###o#o#o###o#####...............................................................#####o###o#o#o#####o######.....",
    ".....###ooo#o##oooooo###o######...............................................................######o###o#o#o###o#o#o###.....",
    ".....###o##o###ooo#o###o#o####.................................................................####o#o#o#o#o#o#####o####.....",
    "....####o#o#o#ooooooo#o#o####...................................................................####o#o#o#o#o###o#o#o####....",
    "....####oo#####o#o#o###o#####...................................................................#####o#o#o#o#o###o###o###....",
    "....###oo#o###ooooo###o#####.....................................................................#####o#o#o#o#o###o#o####....",
    "...####o###o#ooo#o#o#o######.....................................................................######o#o#o#o#####o######...",
    "...###ooo#o##oooooo#o#o####.......................................................................####o#o#o#o#o###o#o#o###...",
    "...###o##o###ooo#o###o#####.......................................................................#####o#o#o#o#o#####o####...",
    "..####o#o#o#ooooo#o#o#####.........................................................................#####o#o#o#o###o#o#o####..",
    "..####oo#####o#o#o#o#o####.........................................................................####o#o#o#o#o###o###o###..",
    "..###oo#o###ooooo###o#####.........................................................................#####o#o#o#o#o###o#o####..",
    "..###o###o#ooo#o#o#o#####...........................................................................#####o#o#o#o#####o#####..",
    ".####oo#o##oooooo#o#o####...........................................................................####o#o#o#o#o###o#o#####.",
    ".####o#o###ooo#o###o#####...........................................................................#####o#o#o#o#o#####o####.",
    ".###ooo#o##oooooo#o######...........................................................................######o#o#o#o###o#o#o###.",
    ".####o#####ooo#o###o####.............................................................................####o#o#o#o#o###o######.",
    ".###o#o#o#ooooooo#o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###o##o###o#o#o#o#o####.............................................................................####o#o#o#o#o#####o####.",
    ".###o#o#o#ooooo###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###oo#####o#o#o#o#o####.............................................................................####o#o#o#o#o###o######.",
    ".###o#o#o#ooooo###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###o##o###o#o#o#o#o####.............................................................................####o#o#o#o#o#####o####.",
    ".###o#o#o#ooooo###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    "####oo#####o#o#o#o#####...............................................................................#####o#o###o###o###o###",
    ".###o#o#o#ooo#o###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###o##o###o###o#o#o####.............................................................................####o#o###o#######o####.",
    ".###o#o#o#ooo#o###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###oo#####o#o###o#o####.............................................................................####o#o#o###o###o######.",
    ".###o#o#o#ooo#o###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".###o##o###o###o#o#o####.............................................................................####o#o###o#######o####.",
    ".###o#o#o#ooo#o###o#####.............................................................................#####o#o#o#o###o#o#o###.",
    ".####o#####ooo#####o####.............................................................................####o#o#o###o###o######.",
    ".###ooo#o##oo#o#o#o######...........................................................................######o#o#o#o###o#o#o###.",
    ".####o#o###oo##o###o#####...........................................................................#####o#####o#o#####o####.",
    ".####oo#o##oo#o#o#o#o####...........................................................................####o#o#o#o#o###o#o#####.",
    "..###o###o#ooo###o#o#####...........................................................................#####o###o#######o#o###..",
    "..###oo#o###ooo#o###o#####.........................................................................#####o###o#o#o###o#oo###..",
    "..####oo#####o#o###o#o####.........................................................................####o#o#o###o###o###o###..",
    "..####o#o#o#ooo#o###o#####.........................................................................#####o###o#o###o#o#o####..",
    "...###o##o###oo##o###o#####.......................................................................#####o#####o#o#####o####...",
    "...###ooo#o##oo#o#o#o#o####.......................................................................####o#o#o#o#o###o#ooo###...",
    "...####o###o##oo###o#o######.....................................................................######o###o#######o#o####...",
    "....###oo#o###ooo#o###o#####.....................................................................#####o###o#o#o###o#oo###....",
    "....###ooo#####o#o#####o#####...................................................................#####o###o###o###o###o###....",
    "....####o#o#o##oo#o#o#o#o####...................................................................####o#o#o#o#o###o#o#o####....",
    ".....###o##o###oo##o###o#o####.................................................................####o#o#####o#o#####o####.....",
    ".....###ooo#o###ooo#o###o######...............................................................######o###o#o#o###o#ooo###.....",
    ".....####o###o###o###o###o#####...............................................................#####o#####o#######o#o####.....",
    "......####o#o#o##oo#o#o###o#####.............................................................#####o###o#o#o###o#o#o####......",
    "......####oo#####ooo###o#o#o#####...........................................................#####o#o###o###o###o#######......",
    ".......###ooo#o###ooo#o#o#o#o#####.........................................................#####o#o#o#o#o#o###o#ooo###.......",
    ".......####o#o#####o#o#####o#o#####.......................................................#####o#o###o###o###o###o####.......",
    "........####o#o#o###o#o#o###o#o#####.....................................................#####o#o###o#o#o###o#o#o####........",
    "........####o##o#####o#o#####o#o#####...................................................#####o#o###o###o###o###o#####........",
    ".........###ooo#o####oo#o#o###o#o#####.................................................#####o#o###o#o#o#####o#ooo###.........",
    "..........###oo##o####o##o#####o#o######.............................................######o#o###o###o#######o#o###..........",
    "..........####o#o#o###ooo#o#o###o#o######...........................................######o#o###o#o#o#o###o#o#o####..........",
    "...........####o###o###oo##o#####o#o#######.......................................#######o#o###o###o#o#####o#o####...........",
    "............###oo#o#o###ooo#o#o###o#o########...................................########o#o###o#o#o#o###o#o#oo###............",
    "............####oo###o###oo##o#####o#o#########...............................#########o#o###o###o#o#####o#o#####............",
    ".............####oo#o#o###ooo#o#o###o#o#o#########.........................#########o#o#o###o#o#o#o###o#o#oo####.............",
    "..............####oo###o###ooo#o###o###o#o############.................############o#o###o#o###o#o#####o#o#o###..............",
    "...............###ooo#o#o###ooo#o#o#o###o#o###################.###################o#o###o#o#o#o#o###o#o#ooo###...............",
    "...............######o###o###ooo#o###o###o#o#o#################################o#o#o#####o###o#o#####o###o####...............",
    "................####o#o#o#o####oo#o#o#o#####o#o#o###########################o#o#o#####o#o#o#o#####o#o#ooo####................",
    ".................######o###o####oo#o###o#####o#o#o#o#####################o#o#o#o###o###o###o#######o#o#o####.................",
    "..................####o#o#o#o#####ooo#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#####o#o#ooo####..................",
    "...................######o###o#####ooo###o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#######o#o#o####...................",
    "....................####o#o#o#o#o###ooooo#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o#o#ooo####....................",
    ".....................######o###o#######ooo#o###o###o###################o###o###o###o#o#####o###o#o######.....................",
    "......................######o#o#o#o#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#ooo######......................",
    "........................#####o###o###o#####oooo##o###o###o###o###o###o###o###o###o#######o###o#o#####........................",
    ".........................#####o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#ooo#####.........................",
    "..........................#####o###o###o#########o#o###o###o###o###o###o###o#######o###o###o#######..........................",
    "............................######o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#ooo######............................",
    ".............................########o###o###o###############################o###o###o#o#o######.............................",
    "...............................#######o#o#o#o#o#o#o#######################o#o#o#o#o#oooo######...............................",
    "................................#######o###o###o###o###o###o###o###o###o###o###o###o#########................................",
    "..................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo########..................................",
    "....................................#########o###o###o###o###o###o###o###o#o#o#o#########....................................",
    "......................................##########o#o#o#o#o#o#o#o#o#o#o#ooooooo##########......................................",
    ".........................................##############o###o###o#o#o#o#o############.........................................",
    "............................................##################o##################............................................",
    "...............................................###############################...............................................",
    "...................................................#######################...................................................",
    "..............................................................#.............................................................."
  ] };

  const hub = { x: 38, y: 38, rows: [
    "......................#......................",
    "................#############................",
    "..............#################..............",
    "............##########o##########............",
    "..........#######o#o#o#o#o#o#######..........",
    ".........#####o#o#o#o#o#o#o#o#o#####.........",
    "........#####o#o#o#o#o###o###o#######........",
    ".......#####ooooo###########o#o#o#####.......",
    "......#####o#o#################o#o#####......",
    ".....#####ooo#####ooo#ooo#oo####o#o#####.....",
    "....#####o#o###o#o#o#o#o#o#o#o###o#######....",
    "....####ooo###o#o###########o#o###o#o####....",
    "...####o#o###o#o#############o#o###o#o####...",
    "...###ooo###o#o###ooooooooo###ooo###o#o###...",
    "..###o#o###o#o###o#o#o#o#o#o###o#o###o#####..",
    "..####oo##o#o##ooooooooooooooo##o#o###o####..",
    ".####o#o###o###o#o#ooo#o#o#o#o###o###o#o####.",
    ".###o#o###oo##ooooooooooooooooo###oo##o#o###.",
    ".####o###o###o#ooooo#o#o#o#o#o#o###o########.",
    ".###o#o###o##ooooooooooooooooooo##o###o#o###.",
    ".####o###o###o#ooo#o#o#o#o#o#o#o###o###o####.",
    ".###o#o###o##ooooooooooooooooooo##oo##o#o###.",
    "#####o###o###o#o#o#o#o#o#o#o#o#o###o#####o###",
    ".###o#o###o##oooooooooooooooooo###o###o#o###.",
    ".####o###o###o#o#o#o#o#o#o#o#o#o###o###o####.",
    ".###o#o###o##oooooooooooooooo#o#o#oo##o#o###.",
    ".####o###o###o###o#o#o#o#o#o#o#####o########.",
    ".###o#o###o###o#ooooooooooooo#o###o###o#o###.",
    ".####o#o###o###o###o#o#o#o#o#####o###o#o####.",
    "..####o###ooo###o#o#ooooo#o#o###o#o###o####..",
    "..###o#####o#o###o###o###o#####o#o###o#####..",
    "...###o#o###o#o###o#o#o#o#o###o#o###o#o###...",
    "...####o#o###o#o###o###o#####o#o###o#o####...",
    "....####o#o###ooo##########oo#o###o#o####....",
    "....#####o#####o#o#o#o#o#o#o#o###o#######....",
    ".....#####o#o#####o#o#o#o#o#####o#o#####.....",
    "......#####o#o#################o#o#####......",
    ".......#####o#o#o###########o#o#o#####.......",
    "........#####o###o###o###o###o#######........",
    ".........#####o#o#o#o#o#o#o#o#o#####.........",
    "..........#######o#o#o#o#o#o#######..........",
    "............##########o##########............",
    "..............#################..............",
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

  const { round:R, sin, cos, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%96)*PI/48;
    const spokes=[];
    for(let i=0;i<8;i++){
      const u=a+i*PI/4;
      spokes.push([cos(u),sin(u)]);
    }
    for(const [dx,dy] of spokes){
      const x=60+R(44*dx),y=60+R(44*dy);
      stroke(60,60,x,y,7);
      for(let Y=min(y,60)-5;Y<=max(y,60)+5;Y++){
        for(let X=min(x,60)-5;X<=max(x,60)+5;X++){
          const v=(X-60)*dx+(Y-60)*dy;
          const p=(dx>dy?1:-1)*((Y-60)*dx-(X-60)*dy);
          if(v>17&&v<45&&abs(p)<5)dot(X,Y,shade(X,Y,p>1?11:p<-2?3:7));
        }
      }
      const u=dx>dy?3:-3;
      stroke(60+R(dy*u),60-R(dx*u),x+R(dy*u),y-R(dx*u),0,'o');
    }
    paint(rim);
    for(const [dx,dy] of spokes){
      const x=60+R(48*dx),y=60+R(48*dy);
      disk(x,y,3);
      stroke(x-1,y-1,x,y-1,0,'o');
      const u=60+R(43*dx-17*dy),v=60+R(43*dy+17*dx);
      stroke(u,v,u+R(6*dx),v+R(6*dy));
    }
    paint(hub);
    const x=R(cos(a)*5),y=R(sin(a)*5);
    stroke(60-x,60-y,60+x,60+y,1);
    return canvas;
  };
})();
return wagonwheel_mono;
},
function(){
const pawn_mono = (() => {
  // チェスのポーン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const piece = { x: 19, y: 7, rows: [
    ".........................................#.........................................",
    "..................................###############..................................",
    "................................###################................................",
    "..............................#########+#+###########..............................",
    "............................#####ooooooooooooo+o#######............................",
    "..........................####ooo+ooo+ooo+ooo+o+o++######..........................",
    ".........................###oooooooooooooooooo+ooo+o+#####.........................",
    "........................###+ooooooooooooooo+ooo+o+o+++#####........................",
    ".......................##ooooooooooooooooooooooooooooo+o####.......................",
    "......................##ooooooooooooooooooooooooo+o+o+++o####......................",
    ".....................##ooooooooooooooooooooooooooooooo+o+o####.....................",
    "....................##o+ooooooooooooooooooooooo+ooo+o+o+++o####....................",
    "....................#ooooooooooooooooooooooooooooooooooooo+o###....................",
    "...................##+ooooooooooooooooooooooooooo+ooo+o+o+++####...................",
    "...................#oooooooooooooooooooooooooooooooooooooo+o+###...................",
    "..................##ooooooooooooooooooooooooooooooo+ooo+o+o+++###..................",
    "..................#ooooooooooooooooooooooooooooooooooooooooo+o###..................",
    ".................##oooooooooooooooooooooooooooooo+ooo+ooo+o+o++###.................",
    ".................##ooooooooooooooooooooooooooooooooooooooo+o+o+###.................",
    "................###oooooooooooooooooooooooooooooooo+ooo+o+o+++o####................",
    "................###ooooooooooooooooooooooooooooooooooooooooo+o+o###................",
    "................##ooo+ooooooooooooooooooooooooooo+ooo+ooo+o+o+++###................",
    "................###ooooooooooooooooooooooooooooooooooooooo+o+o+o###................",
    "................##o+ooooooooooooooooooooooooooooooo+ooo+o+o+o+o+###................",
    "................###ooooooooooooooooooooooooooooooooooooooooo+o+o###................",
    "................###oo+ooooooooooooooooooooooooooo+ooo+ooo+o+o+++###................",
    "...............###+ooooooooooooooooooooooooooooooooooooooo+o+o+o+###...............",
    "................###+ooo+ooooooooooooooooooooooo+ooo+ooo+o+o+++o+###................",
    "................###ooooooooooooooooooooooooooooooooooooooooo+o+o###................",
    "................###+o+ooo+ooooooooooooooooooo+ooo+ooo+o+o+o+o+++###................",
    "................###ooooooooooooooooooooooooooooooooooo+ooo+o+o+o###................",
    "................###+o+o+ooo+ooo+ooooooo+ooo+ooo+ooo+o+o+o+o+++o+###................",
    "................###o+ooooooooooooooooooooooooooooooooooooo+o+o+o###................",
    "................####o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+++o++####................",
    ".................###+o+ooooooooooooooooooooooooooo+ooo+ooo+o+oo###.................",
    ".................###++o+o+o+ooo+ooo+ooo+ooo+ooo+o+o+o+o+++o+++o###.................",
    "..................###o+ooooooooooooooooooooooooooooooooo+o+ooo###..................",
    "..................###+++o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+++o+++o+###..................",
    "...................###+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+oo###...................",
    "...................####+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+####...................",
    "....................###o+o+ooooooooooooooooooooooooo+o+o+ooo###....................",
    "....................####o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o++####....................",
    ".....................####o+o+o+o+o+ooo+ooo+ooo+o+o+o+o+ooo####.....................",
    "......................####o+++o+++o+++o+++o+++o+++o+++o++####......................",
    ".......................####o+o+o+o+o+o+o+o+o+o+o+o+o+ooo####.......................",
    "........................#####+++o+++o+++o+++o+++o+++o+#####........................",
    ".........................#####+o+o+o+o+o+o+o+o+o+ooo+#####.........................",
    ".........................#######++o+++o+++o+++o+o+o#######.........................",
    "......................#############o+o+o+o+ooo+o#############......................",
    "....................########o+o+#########+#########+o+o########....................",
    "...................#####oooooooooo###############oooooooooo#####...................",
    ".................####oo+ooo+ooo+ooo+ooo+o#o+ooo+ooo+ooo+ooo+oo####.................",
    "................####ooooooooooooooooooooooooooooooooooooooooooo####................",
    "...............####+ooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####...............",
    "..............######ooooooooooooooooooooooooooooooooooooooooooo######..............",
    "..............###+o##oooooooooooooooooooooooooo+ooo+ooo+ooo+oo##o+###..............",
    ".............###+o+o####ooooooooooooooooooooooooooooooooooo####o+o+###.............",
    "..............###+o+o+######o+ooooooooooooooooo+o+o+o+o######+o+o+###..............",
    "..............####+o+o+o+################o################+o+o+o+####..............",
    "...............####+o+o+o+o+o#########################o+o+o+o+o+####...............",
    "................#####o+o+o+o+o+o+o+o+o+o+#+o+o+o+o+o+o+o+o+o+o#####................",
    ".................#######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######.................",
    "...................#############################################...................",
    ".....................#########################################.....................",
    ".....................####o+o###########################o+o####.....................",
    "....................#####+++o+o+ooooooooo#ooo+o+o+o+o+++o+#####....................",
    "....................#####o+ooooooooooooooooooooooooo+o+o+o#####....................",
    "....................#####+o+o+ooooooooooooooo+o+o+o+o+o+o+#####....................",
    "....................####+o+ooooooooooooooooooooooooo+o+o+o+####....................",
    "...................#####o+++o+ooooooooooooooo+o+o+o+o+++o++#####...................",
    "...................#####+o+ooooooooooooooooooooooooooo+o+o+#####...................",
    "...................####+o+o+o+ooooooooooooooo+o+o+o+o+o+o+o+####...................",
    "...................####o+ooooooooooooooooooooooooooooo+o+o+o####...................",
    "..................#####+o+o+o+ooooooooooooooo+o+o+o+o+++o+++#####..................",
    "..................####+o+ooooooooooooooooooooooooooooo+o+o+o+####..................",
    ".................#####o+o+o+ooooooooooooooooo+o+o+o+o+o+o+o+o#####.................",
    ".................####o+ooooooooooooooooooooooooooooooooo+o+o+o####.................",
    "................#####+++o+o+ooooooooooooooooo+o+o+o+o+o+o+++o+#####................",
    "...............#####+o+ooooooooooooooooooooooooooooooooooo+o+o+#####...............",
    "...............#####o+o+o+ooooooooooooooooooooo+o+o+o+o+o+o+o+o#####...............",
    "..............#####o+ooooooooooooooooooooooooooooooooooooo+o+o+o#####..............",
    ".............#####++o+o+o+ooooooooooooooooooooo+o+o+o+o+o+o+o+++o#####.............",
    "............######+o+ooooooooooooooooooooooooooooooooooooooo+o+o+######............",
    "...........######+o+o+o+ooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+######...........",
    "..........######+o+ooooooooooooooooooooooooooooooooooooooooooo+o+o+######..........",
    ".........######+o+o+o+o+ooooooooooooooooo#ooooooooo+o+o+o+o+o+++o+++######.........",
    ".........#####+o+oo##oooooo###########################ooo#oo###o+o+o+#####.........",
    "........#####+o+o+#########oooooooooooooooooooooooooooo#########o+o+o+#####........",
    ".......#####+o+#############ooooooooooooooooooooooo#################+o+#####.......",
    "......#########ooooo#########################################oooo############......",
    ".....#######ooooooooooo##################################oooooooooooo#########.....",
    ".....######oooooooooooo+ooo+#######################+ooo+ooo+ooo+ooo+ooo#######.....",
    "....######oooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooo######....",
    "....#####+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...######oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo######...",
    "..########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########..",
    "..######o##+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+o###o######..",
    "..#####ooo###o+o+o+ooooooooooooooooooooooooooooooooooooo+o+o+o+o+oooo####o+o#####..",
    "..####o+o+o+######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+o######+o+o+o####..",
    ".######o+ooo+oo##########ooooooooooooooooooooooooooooooooo##########+ooo+ooo######.",
    ".#######o+o+o+o+o+o+#####################+#####################+o+o+o+o+o+o#######.",
    ".########o+ooo+ooo+ooo+oo#################################+ooo+ooo+ooo+ooo########.",
    ".####+####ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o#o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####+####.",
    "#####o+o####oooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooo#####o+o#####",
    "#####+++o+#####oooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+oooooo#####+++o+#####",
    "####+o+o+o+o#######ooooo#o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oooooooo########o+o+o+o#####",
    ".#####o+o+o+o+o#########ooooooooo########+#####oooooooooo###########o+o+o+o+o#####.",
    ".#######+o+o+o+o+o+o############oooooooooooooooo###############o+o+o+o+o+o+#######.",
    "..#########+o+++o+++o+++o+###############################+++o+++o+++o+++#########..",
    "...###########+o+o+o+o+o+o+o+o+o+o+o+o+o+#+o+o+o+o+o+o+o+o+o+o+o+o+o+###########...",
    ".....##############+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+##############.....",
    ".......###################+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###################.......",
    ".........#################################################################.........",
    "............###########################################################............",
    "................###################################################................",
    "......................#######################################......................",
    ".................................#################................................."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const jump=max(0,1-((t-18)/7)**2),bounce=max(0,1-((t-30)/3)**2);
    const dy=-R(4*jump+bounce)*2;
    paint(piece,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(130-4.6*(t-25));
      dot(x,y+dy,c==='+'&&t>=25&&t<41&&d>=0&&d<7?'o':c);
    });
    return canvas;
  };
})();
return pawn_mono;
}
]);
