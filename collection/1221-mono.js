window.pixelBatch("1221-mono",[
function(){
const protractor_mono = (() => {
  // 分度器　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const rule = { x: 0, y: 30, rows: [
    "............................................................#............................................................",
    "..................................................#####################..................................................",
    ".............................................###############################.............................................",
    "..........................................#####################################..........................................",
    ".......................................#####################+#####################.......................................",
    ".....................................#############o+ooo+ooo+#oo+ooo+ooo#############.....................................",
    "...................................###########+o+o+o+o+#+o+###+o+#+o+o+o+o+###########...................................",
    ".................................#########o+o+o+o+o#ooo#ooo###ooo#ooo#o+o+o+o+o#########.................................",
    "...............................#########+o+o+o#ooo+#oo+#oo+###+oo#+oo#+ooo#o+o+o+#########...............................",
    ".............................########oo+oo#ooo#oooo#oooo#oo###oo#oooo#oooo#ooo#+ooo+########.............................",
    "............................#######o+o+o+o#oooo#ooo#+o+o#o+###+o#o+o+#+o+##o+o#o+o+o+o#######............................",
    "..........................#######+o+o#oooo#oooo#ooo#oooo#oo###oo#oooo#ooo#oooo#oooo#o+o+#######..........................",
    ".........................#######+#+oo##ooo##ooo#oo+o#o+o#o+###+o#o+o#o+oo#+oo##ooo##oo+#+#######.........................",
    "........................######o+###ooo#oooo#ooo#oooo#oooooo###oooooo#oooo#ooo#oooo#ooo###oo######........................",
    "......................#######o+o####oo##oo+#+o+o#o+o#o+o+o+###+o+o+o#o+o#o+o+#+o+##o+####o+o#######......................",
    ".....................######+o+ooo###ooo#oooo#ooooooo#oooooo###oooooo#ooooooo#oooo#ooo###ooo+o+######.....................",
    "....................######+o+#+ooo###o+##o+o#o+ooo+o#o+ooo+###+ooo+o#o+ooo+o#o+o##+o###ooo+#+o+######....................",
    "...................######oo+oo#ooo###ooooooo#ooooooo#oooooo###oooooo#ooooooo#ooooooo###ooo#oooo+######...................",
    "..................#####o+o+o+o##oo+###+o+o+o+#+o+o+o+#+o+o+###+o+o+#+o+o+o+#+o+o+o+###+o+#+o+o+o+o#####..................",
    ".................#####o+o##oooo#ooo####oooooo#ooooooooooooo###ooooooooooooo#oooooo####ooo#oooo##o+o#####.................",
    "................#####o+ooo##oooo#o+o###ooo+oo#+ooo+ooo+ooo+###+ooo+ooo+ooo+#oo+ooo###o+o#o+oo##ooo+o#####................",
    "...............#####ooooooo#oooo#ooo####ooooooooooooooooooo###ooooooooooooooooooo####ooo#oooo#ooooo+o#####...............",
    "..............#####o+o#o+ooo#o+o+o+o+###+o+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+###+o+o+o+o#o+o+o#o+o#####..............",
    "..............####o+ooo#ooooo#oooooooo###oooooooooooo+o+o+o###o+o+o+oooooooooooo###oooooooo#ooooo#ooo+o####..............",
    ".............#####+ooo+o#o+oo##ooo+ooo###o+ooo+o+o+o+o+o+o+o#o+o+o+o+o+o+o+ooo+o###ooo+ooo##oo+o#o+ooo+#####.............",
    "............#####oo#ooooo#oooo##ooooooo###ooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooo###ooooooo##oooo#ooooo#o+#####............",
    "...........#####+o+##ooo+o#o+o+##o+o+o+####o+o+o+o+o#################o+o+o+o+o####+o+o+o##+o+o#o+o+o##+o+#####...........",
    "...........####+o+oo##oooooooooo#ooooooo###+o+o+o#######################o+o+o+###ooooooo#oooooooooo##oo+o+####...........",
    "..........#####o+o+ooo#ooo+ooo+ooo+ooo+o+###+o#############################o+o###o+ooo+ooo+ooo+ooo#ooo+o+o#####..........",
    ".........#####o+#oooooo##oooooooooooooo+oo#+#################################oo#oooooooooooooooo##oooooo#oo#####.........",
    ".........####o+o+##ooo+o##+o+o+o+o+o+o+o+o###########...............###########o+o+o+o+o+o+o+o+##o+o+o+#+o+o####.........",
    "........#####+oooo##ooooo##oooooooooo+o+o########.......................########o+o+oooooooooo##ooooo##oooo+#####........",
    "........####+##ooooo##+ooo##oo+ooo+o+o+o#######...........................#######o+o+o+ooo+oo##ooo+##o+ooo##+####........",
    ".......####+####ooooooooooooooooooo+oo#######...............................#######+ooooooooooooooooooooo####o####.......",
    ".......####o+#####+o+o+o+o+o+o+o+o+o+######...................................######+o+o+o+o+o+o+o+o+o+#####+o####.......",
    "......####o+oo######ooooooooooooo+o+######.....................................######+o+ooooooooooooo######oo+o####......",
    "......####+ooooo######+ooo+ooo+o+o+######.......................................######+o+o+ooo+ooo+######o+ooo+####......",
    ".....####oo##ooooo#####oooooooo+oo#####...........................................#####+oooooooooo#####ooooo##o+####.....",
    ".....####o+o###o+o+######o+o+o+o+#####.............................................#####+o+o+o+o######+o+o###o+o####.....",
    "....#####+oooo###oooo######oo+o+o####...............................................####o+o+oo######oooo###oooo+#####....",
    "....####+o+ooooo#o+ooo+#####+o+o#####...............................................#####o+o######+ooo+o#o+ooo+o+####....",
    "....####ooooooooooooooooo####oo#####.................................................#####o#####ooooooooooooooo+o####....",
    "...####o+####o+o+o+o+o+o+o#########...................................................#####o###o+o+o+o+o+o+o####+o####...",
    "...####+oooo###oooooooooooo+#+####.....................................................####+o+oooooooooooo###oooo+####...",
    "...####o+o+ooo+###+ooo+ooo+o+#####.....................................................#####+o+ooo+ooo+###+ooo+o+o####...",
    "..#####+oooooooooo###oooooo+o####.......................................................####oooooooo###ooooooooooo#####..",
    "..####+o##+o+o+o+o+o+o+o+o+o#####...........................#...........................#####o+o+o+o+o+o+o+o+o###o+####..",
    "..####o+oo####ooooooooooo+o+#################################################################+o+ooooooooooo####oo+o####..",
    "..####+ooo+ooo#ooo+ooo+o+o+o#################################################################o+o+o+ooo+ooo#ooo+ooo+####..",
    "..####o+ooooooooooooooooooo###################################################################o+ooooooooooooooooooo####..",
    ".####o+o+o+o+o+o+o+o+o+o+o+###################################################################+o+o+o+o+o+o+o+o+o+o+o####.",
    ".#######################################################################################################################.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo+####.",
    ".####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    ".####+###+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+oo###+####.",
    ".####o+o+####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+###+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####+o+o####.",
    ".####oo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo###o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+####.",
    ".#######################################################################################################################.",
    ".#######################################################################################################################.",
    "#########################################################################################################################",
    ".#######################################################################################################################."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const angle=PI*pulse(t,3,42,52,53);
    paint(rule,0,0,(x,y,c)=>{
      const d=abs(Math.atan2(90-y,60-x)-angle);
      if(t>3&&t<43&&c==='+'&&d<.16)c=d<.09?'o':shade(x,y,1);
      dot(x,y,c);
    });
    return canvas;
  };
})();
return protractor_mono;
},
function(){
const artpalette_mono = (() => {
  // 絵の具パレット　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wood = { x: -1, y: 10, rows: [
    ".........................................................###################...............................................",
    "...................................................################################........................................",
    "..............................................#########################################....................................",
    "..........................................#################################################................................",
    ".......................................###############o#o#o#o#o#o#o#o#o#o#o#o#o##############..............................",
    "....................................############ooooooooooooooooooooooooooooooooooooo###########...........................",
    "..................................##########o#o#o#o#ooooooooooooo#o#ooooooooooooo#o#o#o#o#########.........................",
    "................................#########o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o########.......................",
    "..............................########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#########.....................",
    "............................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    "..........................########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o######..................",
    ".........................######ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#oo#####.................",
    ".......................#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######................",
    "......................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    ".....................#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#####.............",
    "....................####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####............",
    "...................#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####...........",
    ".................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "................####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.........",
    "...............####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#####........",
    "..............####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####........",
    ".............####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.......",
    "............####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####......",
    "...........####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo####.....",
    "...........###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###.....",
    "..........###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    ".........#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "........####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####...",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###...",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "......####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo###..",
    ".....#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.",
    ".....###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooo####.",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###.",
    "....###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "...#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "...###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".###oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "####oooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####",
    "####oooooooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####.",
    "####oooooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "####o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "####oooooooooooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "####o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####.",
    "####oooooo#o#o#o#o#o#o#ooo#ooo#ooo###########o#ooooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######..",
    "####oooooooooooooooooooooooooo#####o#o#o#o#o#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "####o#ooo#o#o#o#o#o#o#o#o#o#####o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "####oo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...",
    "######ooo#o#o#o#o#o#o#o#o#o###o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######...",
    "#####ooooooooooooooooooooo###o#o#o#####.#####o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".#####ooo#o#o#o#o#o#o#o#o###o#####...........###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######....",
    ".####o#ooo#ooo#ooooooo#oo##o#o##...............##o#o###ooo#ooo#ooo#ooo#ooooooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#######....",
    ".#####o#o#o#o#o#o#o#o#o#o######.................##o###o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######.....",
    ".#####oooooooooo#o#o#o#o###o##...................##o##oooooooooooooooooooooooo#o#ooooooooooooooooooooooooooooo###o###......",
    ".#####o#ooo#o#o#o#o#o#o#####o#...................###o###o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######.......",
    "..#####ooo#ooo#ooo#ooo#oo##o##...................##o##oooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o####.......",
    "..######o#o#o#o#o#o#o#o#o####.....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o####........",
    "..#####oooooooooooooooooo##o##...................##o###o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo###o####.........",
    "...#####o#ooo#o#o#o#o#o#o###o#...................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o##########..........",
    "...#####oo#ooo#ooo#ooo#ooo####...................####o#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooooooo#ooo#####o####...........",
    "...#######ooo#o#o#o#o#o#o#o####.................####o#o#o#o#o#o#o#ooo#o#o#o#o#ooooooooooooooooo#o#o#######o####............",
    "....#####oooooooooooooooooo#####...............#####ooooooooooooooooo##########ooooooooooooooooo#######o#o####.............",
    "....######o#ooo#o#o#o#o#o#o#######...........#######ooo#o#o#o#o#ooo##########################################..............",
    ".....######ooooooo#ooo#ooooooo#########.#########o#ooo#ooo#ooo#ooo#####o#o#o#######################o#o######...............",
    ".....#######o#ooo#o#o#o#o#ooo#o#################o#ooo#o#o#o#o#ooo#####o###o###o###############o###o########................",
    "......######oooooooooooooooooooooo###########ooooooooooooooooooo###o###########o#o#o#o#o#o#o#o#o#########..................",
    "......########o#o#o#o#o#o#o#o#ooo#o#o#o#o###o#ooo#o#o#o#o#o#ooo########################################....................",
    ".......########ooooooo#ooo#ooo#ooooo#o#ooo#ooooooo#ooo#ooo#ooo###o###################################......................",
    "........######o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#ooo#########.......#####################.........................",
    "........#######oooooooooooooooooooooooooooooooooooooooooooooo#######..............############.............................",
    ".........#########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########........................................................",
    "..........#########ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo#######.........................................................",
    "...........###o#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........................................................",
    "............###o####oooooooooooooooooooooooooooooooooooooo#######..........................................................",
    ".............#########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#ooo#o#######...........................................................",
    "..............##########oo#ooooooo#ooo#ooo#ooo#ooooooo#o#######............................................................",
    "...............###########o#o#o#ooooooooooooooooooo#o#####o####............................................................",
    "................#####o######oooooooooooooooooooooooo#####o####.............................................................",
    ".................###############o#o#o#o#o#o#o#o#o############..............................................................",
    "..................#######o##############oo#############o####...............................................................",
    "...................#######o###############################.................................................................",
    ".....................########o#o#o###############o#o#####..................................................................",
    "......................##################################...................................................................",
    ".........................################o#############....................................................................",
    "...........................###########################.....................................................................",
    "..............................#####################........................................................................",
    "..................................##############..........................................................................."
  ] };

  const red = { x: 7, y: 41, rows: [
    "............####.............",
    "...........########..........",
    "..........###########........",
    "........###############......",
    "......#####o#o#o#o#o####.....",
    "....#####################....",
    "...####o#o#o#o#o#o#o#o####...",
    "..######o#o#o###o###o######..",
    ".####o#ooooooo#o#o#o#o#o####.",
    "####o#ooooooooo#o#o#o#o######",
    "###o#o#ooooooo#o#o#o#o#o#o###",
    "####o###o#o#o###o###o########",
    "###o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o######",
    "###o#o#o#o#o#o#o#o#o#o#o#o###",
    ".#######o###o###o###o########",
    ".####o#o#o#o#o#o#ooo#o#o#o###",
    "..##############o###########.",
    "...####o#o#o#o#o#o#o#o#o###..",
    "....######################...",
    "......#######o#o#o#######....",
    ".......################......",
    "..........###########........"
  ] };

  const amber = { x: 28, y: 24, rows: [
    "...........####............",
    "..........########.........",
    ".........###########.......",
    "........####o#o#o#####.....",
    "......#####o###o#######....",
    "....######o#o#o#o#o#####...",
    "...####o#o#o#o#o#o#o#o###..",
    "..####o#ooo#ooo#ooo#o#o###.",
    ".####o#ooooo#o#o#o#o###o##.",
    "####o#ooooooo#ooo#ooo#o####",
    "###o#o#ooooo#o#o#o#o#o#o###",
    "####ooo#ooo#ooo#ooo#ooo#o##",
    "###o#o#o#o#o#o#o#o#o###o###",
    "####o#ooo#ooo#ooo#ooo#o#o##",
    "###o#o#o#o#o#o#o#o#o#o#o###",
    ".###o#o#ooo#ooo#ooo#o#o####",
    ".######o#o#o#o#o#o#o###o###",
    "..####o#o#o#o#ooo#o#o#o###.",
    "...####o#o#o#o#o#o#o#o###..",
    "....####o#o#o#o#o#o#####...",
    ".....##########o#######....",
    ".......###############.....",
    ".........##########........"
  ] };

  const yellow = { x: 53, y: 17, rows: [
    "............####.............",
    "...........########..........",
    "..........###########........",
    "........####o#o#o######......",
    "......#####o#ooo#ooo####.....",
    "....######o#o#o#o#o#o####....",
    "...####ooooooooooooooo####...",
    "..####o#o#o#o#o#o#o#o#o####..",
    ".####ooooooooooooooooooo####.",
    "####o#ooooooooooo#ooo#o#o####",
    "###ooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o##",
    "##oooooooooooooooooooooo#oo##",
    "####o#ooo#ooo#ooo#ooo#o#o#o##",
    "###ooooooooooooooooooo#ooo###",
    ".###o#o#o#o#o#o#o#o#o#o#o####",
    ".####ooooooooooooooo#ooo#o###",
    "..####o#o#o#o#ooo#o#o#o#o###.",
    "...####ooo#ooo#ooo#ooo#o###..",
    "....######o#o#o#o#o#o#####...",
    "......#######ooo#o#######....",
    ".......################......",
    "..........###########........"
  ] };

  const green = { x: 80, y: 25, rows: [
    "..........####...........",
    ".........########........",
    "........###########......",
    ".......#############.....",
    ".....#####o#o#o#o####....",
    "....#####o#o#o###o####...",
    "...###o#o#o#o#o#o#o####..",
    "..#####ooo#o#o#o########.",
    ".###o#ooooo#o#o#o#o#o###.",
    "#####ooooooo#o#o#o###o###",
    "####o#ooooo#o#o#o#o#o#o##",
    "###o#o#ooo#o#o#o#o#o#####",
    "##o#o#o#o#o#o#o#o#o#o#o##",
    "#####o#o#o#o#o#o#o###o###",
    "####o#o#o#o#o#o#o#o#o####",
    ".######o#o#o#o#o#########",
    ".###o#o#o#o#o#ooo#o#o####",
    "..###o###o#o#o###o######.",
    "...###o#o#o#o#o#o#o####..",
    "....##################...",
    ".....#######o#o######....",
    ".......#############.....",
    ".........########........"
  ] };

  const blue = { x: 88, y: 46, rows: [
    "..........####...........",
    ".........########........",
    "........###########......",
    ".......#############.....",
    ".....################....",
    "....####o###o###o#####...",
    "...####################..",
    "..####o#o#o#o#o#o#######.",
    ".#####ooooo#############.",
    "####ooooooooo#o#o#o#o####",
    "######ooooo##############",
    "####o#o#o#o#o#o#o#o######",
    "#########################",
    "####o#o#o#o#o#o#o#o#o####",
    "#########################",
    ".#####o#o#o#o#o#o########",
    ".##############oo########",
    "..######o###ooo#o###o###.",
    "...####################..",
    "....##################...",
    ".....################....",
    ".......#############.....",
    ".........########........"
  ] };

  const violet = { x: 64, y: 58, rows: [
    "...........####............",
    "..........########.........",
    ".........###########.......",
    "........####o#o#o#####.....",
    "......#######o###o#####....",
    "....######o#o#o#o#o#####...",
    "...####o#o#o#o#o###o#####..",
    "..####o#ooo#o#o#o#o#o#o###.",
    ".####o#ooooo#o#o#o#o#o####.",
    "####ooooooooooo#ooo#o#o####",
    "###o#o#ooooo#o#o#o#o###o###",
    "####o#o#ooo#o#o#o#o#o#o#o##",
    "#####o#o#o#o#o#o#o#o#o#####",
    "####ooo#ooo#ooo#ooo#o#o#o##",
    "###o#o#o#o#o#o#o#o#o###o###",
    ".###o#o#o#o#o#o#o#o#o#o####",
    ".####o###o#o#o#ooo###o#####",
    "..####o#o#o#o#ooo#o#o#o###.",
    "...####o###o###o###o#####..",
    "....####o#o#o#o#o#o#####...",
    ".....########o#########....",
    ".......###############.....",
    ".........##########........"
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

  const { floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(wood);
    [red,amber,yellow,green,blue,violet].forEach((part,i)=>{
      const k=t-i*7;
      const lift=pulse(k,3,7,8,13);
      const dip=pulse(k,0,2,2,4)+pulse(k,12,14,14,18);
      const swell=lift-.48*dip;
      const x=part.x+floor(part.rows[0].length/2),y=part.y+part.rows.length-1;
      stretch(part,x,y,1-.13*swell,1+.29*swell);
    });
    return canvas;
  };
})();
return artpalette_mono;
},
function(){
const crayon_mono = (() => {
  // クレヨン　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wax = { x: -2, y: 0, rows: [
    "..............................................................................................................###..........",
    "..........................................................................................................##########.......",
    ".......................................................................................................###############.....",
    "...................................................................................................####################....",
    "................................................................................................########################...",
    ".............................................................................................#############o#o#o#o#o#o####..",
    ".........................................................................................##############o#o#o#o#o###o#####..",
    "......................................................................................############o#o#ooo#ooo#ooo#o#o#####.",
    "..................................................................................#################o#o#o#o#o#o#o##########.",
    "................................................................................############o#o#o#o#ooooo#o#o#o#o#o#o#o###.",
    "...............................................................................########o###o#o#o#ooo#ooo#o#o#o#o###o#######",
    ".............................................................................#######o#o#o#ooo#ooooooooooo#ooo#ooo#o#o#o####",
    "............................................................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "...........................................................................#####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o###.",
    "..........................................................................###o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o###o###o######.",
    ".........................................................................###o###o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#####.",
    "........................................................................###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".......................................................................###o#ooo#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "......................................................................###o#o#o###o#o#ooo#o#o#o#o#o#o#o#o###o###o###o#####..",
    ".....................................................................###o#oooooo##ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o####..",
    "....................................................................#####o#o#o#o###o#o#o#o#o#o#o#o#o#o##################...",
    "...................................................................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..................................................................#########o#o#o###o#o#o#o#o#o#o#o#o#o#o###o###o###o####...",
    ".................................................................###o#####ooooooo##oo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...",
    "................................................................###o#######o#o#o#o###o#o#o#o#o#o#o#o###################....",
    "...............................................................###o#oo######ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "..............................................................###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######....",
    ".............................................................###o#oooo######ooooooo###ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###.....",
    "............................................................###o#o#o#oo######o#o#o#o###o#o#o#o#o######################.....",
    "...........................................................###o#ooo#ooo######oo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "..........................................................###o#o#o#ooooo#####o#o#ooo#o###o#o#o#o###o###o###o###o#####......",
    ".........................................................###o#ooooooooooo#####ooooooooo###ooo#o#o#o#o#o#o#o#o#o#o####......",
    "........................................................###o#o#o#ooooooo#######o#o#o#o#o###o#########################......",
    ".......................................................###o#ooo#ooooooo#oo######ooooooo#o###o#o#o#o#o#o#o#o#o#o#o####......",
    "......................................................###o#o#o#ooooooo#o#o#######o#o#o#o#o#####o###o###o###o###o####.......",
    ".....................................................###o#ooooooooooooooooo######oooooooooo###o#o#o#o#o#o#o#o#o#o###.......",
    "....................................................###o#o#o#ooooooo#o#o#o#o#######o#o#o#o#o########################.......",
    "...................................................###o#ooo#ooooooo#ooo#ooo#o#######ooooooo#o###o#o#o#o#o#o#o#o####........",
    "..................................................###o#o#o#ooooooo#o#o#o#o#o#o#######o#o#o#o#o#####o###o###o###o###........",
    ".................................................###o#ooooooooooooooooooooooooo######oooooo#o#o###o#o#o#o#o#o#o####........",
    "................................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#######o#o#o#o#o###################........",
    "...............................................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#o#######o#ooo#o#o#o###o#o#o#o#o###.........",
    "..............................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#######o######.........",
    ".............................................###o#ooooooooooooooooooooooooooooooooo#######o#ooo#o#o#o#o#####o####..........",
    "............................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o########...........",
    "...........................................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########o#ooo#o#o#o#o#o###...........",
    "..........................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#o#o#o#o###............",
    ".........................................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#########o#ooooo#o###.............",
    "........................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o###..............",
    ".......................................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###########o#o###...............",
    "......................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###................",
    ".....................................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o###########.................",
    "....................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..................",
    "...................................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####...................",
    "..................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###....................",
    ".................................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................",
    "................................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###......................",
    "...............................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................",
    "..............................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###........................",
    ".............................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.........................",
    "............................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..........................",
    "...........................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................",
    "..........................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###............................",
    ".........................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.............................",
    "........................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..............................",
    ".......................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...............................",
    "......................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###................................",
    ".....................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.................................",
    "....................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..................................",
    "...................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...................................",
    "..................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###....................................",
    ".................###o#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................................",
    "................###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###......................................",
    "...............###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................................",
    "..............###o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###........................................",
    ".............###o#####ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.........................................",
    "............###o######oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..........................................",
    "...........###o#o######oooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................",
    "..........###o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###............................................",
    ".........###o#oooo#####oooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.............................................",
    ".........##o#o#o#oo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..............................................",
    "........####ooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...............................................",
    ".......####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###................................................",
    "......######o#oooooo#####oooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.................................................",
    ".....########o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###..................................................",
    "....####o#o###o#ooo#oo######ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###...................................................",
    "...####o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###....................................................",
    "..####ooo#oo##o#o#ooooo#####ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.....................................................",
    ".######o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###......................................................",
    "########o#o#oo##o#o#ooo#######o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......................................................",
    "#######o#o#o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###........................................................",
    "######ooo#ooo#o###o#oooooo######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.........................................................",
    "#########o#o#o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#####o#o#o###..........................................................",
    "########o#o#o#o#o#o#o#o#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........................................................",
    "#######o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o###o#o#o###............................................................",
    "######o#o#ooo#ooo#o#o#oooooooo######o#o#o#o#o#o#o#o#o#o#o#o###.............................................................",
    ".######o###o#o#o#o###o#o#o#o#o#######o#o#o#o#o#o#####o#o#o###..............................................................",
    ".######oo#o#o#o#o#o###o#ooo#ooo#########o#o#o#o#o#o#o#o#o###...............................................................",
    "..#########o#o#o#o#o###o#o#o#o#o#########o#o#o#o###o#o#o###................................................................",
    "..######ooo#o#ooo#ooo###o#ooo#o#o#########o#o#o#o#o#o#o###.................................................................",
    "...######o###o#o#o#o#o###o#o#o#o#o###########o###o#o#o###..................................................................",
    "...######oo#o#o#o#o#o#o###o#o#o#o#o#o###########o#o#o###...................................................................",
    "....#######o###o#o#o#o#o###o#o#o#o#o#o###########o#o###....................................................................",
    ".....######oo#ooo#ooo#ooo###o#o#o#o#o#o###########o###.....................................................................",
    ".....############o#o#o#o#o###o#o#o#o#o#o#o###########......................................................................",
    "......#######oo#o#o#o#o#o#o#o###o#o#o#o#o#o#########.......................................................................",
    ".......######o#o###o#o#o###o#####o#o#o#o#o#o#o#####........................................................................",
    "........######ooo#ooo#o#o#o#o#o###o#o#o#o#o#o#o###.........................................................................",
    ".........######o###o#o#############o#o#o#o#o#o###..........................................................................",
    "..........######ooo#o#o#o#o#o#o#o###o#o#o#o#o###...........................................................................",
    "...........######o#o###o###o###o#######o#o#o###............................................................................",
    "............######ooo#o#o#o#o#o#o#o#o###o#o###.............................................................................",
    ".............######o#########################..............................................................................",
    "..............######ooo#o#o#o#o#o#o#o#o#####...............................................................................",
    "...............######o#o###o###o###o######.................................................................................",
    "................######oo##o#o#o#o#o#o####..................................................................................",
    ".................######o################...................................................................................",
    "..................#######o#############....................................................................................",
    "....................##################.....................................................................................",
    ".....................################......................................................................................",
    ".......................#############.......................................................................................",
    ".........................##########........................................................................................",
    "...........................#######........................................................................................."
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
    const t=frame%44,turn=sin(t*PI/22);
    const roll=R(2*turn)*2;
    paint(wax,roll,roll);
    const seam=R(7*turn);
    const x=35+seam+roll,y=84+seam+roll;
    stroke(x,y,x+39,y-39,1);
    stroke(x,y+1,x+39,y-38,0,'o');
    return canvas;
  };
})();
return crayon_mono;
},
function(){
const backpack_plain_mono = (() => {
  // リュックサック　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bag = { x: -1, y: -4, rows: [
    "..................................................#######################..................................................",
    "...............................................#############################...............................................",
    ".............................................#################################.............................................",
    "............................................#######o#o#o#o#o#o#o#o#o#o#o#######............................................",
    "...........................................#######ooooooooooooooooooooooo#######...........................................",
    "..........................................#####ooo#o#o#o#o#o#o#o#o#o#o#ooooo#####..........................................",
    ".........................................#####oo##########################ooo#####.........................................",
    ".........................................####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####.........................................",
    "........................................#####o###############################o#####........................................",
    "........................................###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###........................................",
    "........................................####o#################################o####........................................",
    ".......................................####ooo#o#o#######################o#o#ooo####.......................................",
    ".......................................####o###################################o####.......................................",
    "......................................###############################################......................................",
    ".................................#########################################################.................................",
    "..............................#########################o#o#o#o#o#o#o#########################..............................",
    "...........................#####################################################################...........................",
    ".........................##################o###o###o###o#o#o#o#o###o###o###o###o##################.........................",
    ".......................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################.......................",
    ".....................################o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o################.....................",
    "...................#####################o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#######################...................",
    "..................#######o#o#######o#o#o#o#o#ooooooooooooooooooooo#ooo#ooo#o#o#o#o#o###o#########o#######..................",
    ".................###################o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.................",
    "................#####o#o#######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#######o#o#####................",
    "...............#################o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################...............",
    "..............#####o#o#########o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########o#o#####..............",
    ".............#################o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.............",
    "............#####o#o#o#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#######o#o#####............",
    "...........#################o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################...........",
    "...........####o#o#o#######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######o#o#o####...........",
    "..........################o#o#o#ooo#o#o#############################################o#o#o#o#o#o##################..........",
    "..........#####o#o#####o#o#o#oooooooo####o##o##o##o##o##o##o##o##o##o##o##o##o##o#######oooooo#o#o#o#####o#o#####..........",
    ".........#################o#o#ooo#####o##o##o##o##o##o##o##o##o##o##o##o##o##o##o##o######o#o#o#o#################.........",
    ".........####o#o#o#####o#o#ooooo######o##o##o##o##o##o##o##o##o##o##o##o##o##o##o##o##o#####oo#o#o#o#####o#o#o####.........",
    "........################o#o#oo#####o##o############################################o##o#######o#o##################........",
    "........#####o#o#####o#o#ooo#######o#####oooooooooooooooooooooooooooooooooooooooooo###o##o#####o#o#o#o#####o#o#####........",
    ".......#################o#o#####o##o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o######o#o#################.......",
    ".......####o#o#o#######o#o######o##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#######o#o#o####.......",
    "......################o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o##################......",
    "......#####o#o#####o#o#oo######ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo######o#o#o#####o#o#####......",
    "......################o######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o################......",
    ".....####o#o#o#####o#o######oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########o#####o#o#o####.....",
    ".....#######################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######################.....",
    ".....####o#o#o#####o#o#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#######o#####o#o#o####.....",
    "....######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo######################....",
    "....#####o#o#o#####o######oooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######o#####o#o#o#####....",
    "....######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################....",
    "....#####o#o#####o#o#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#####o#o#####....",
    "...####################o##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...",
    "...####o#o#o###########o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo############o#o#o####...",
    "...####################oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...",
    "...####o#o#o#####o######oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####o#o#o####...",
    "...#####################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...",
    "...####o#o#o############oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o####...",
    "..######################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    "..#####o#o#o#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####o#o#o#####..",
    "..######################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    "..#####o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#####..",
    "..######################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    "..###############o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###############..",
    "..######################ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..",
    "..#####o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#####..",
    "..####o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o####..",
    ".####ooo#ooo#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####oo#ooo#oo###.",
    ".###o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o###.",
    ".####o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o####.",
    ".###o#o#o#o#o###########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o###.",
    ".####ooo#ooo#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####oo#ooo#oo###.",
    ".###o#o#o#o#o###########ooo#o#o#############################################################o#o#o#o###########o#o#o#o#o###.",
    ".####o#o#o#o#############o#o###################################################################o#o#############o#o#o#o####.",
    ".###o#o#o#o#o###########o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o###########o#o#o#o#o###.",
    ".####ooo#ooo#####o#####o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#####o####oo#ooo#oo###.",
    ".###o#o#################o###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####o#################o#o###.",
    ".######################o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####o######################.",
    ".###########################o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o###########################.",
    ".################o########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####o################.",
    ".#########################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################.",
    "#####o#o#o#o#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###############o#o#o#o#####",
    "####o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o####",
    "###oooooooooo####o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#####ooooooooo###",
    "####o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o####",
    "###o#o#o#o#o#############o#####################################################################################o#o#o#o#o###",
    "####o#o#o#o##################o##o##o##o##o##o##o##o##o##o##o##o##o##o##o##o########o##o##o##o###################o#o#o#o####",
    "#################o###########o##o##o##o##o##o##o##o##o##o##o##o##o##o##o##o####oo#####o##o##o############o#################",
    "##############################################################################o#o##########################################",
    "#####o#o#o#o#############o####################################################oooo#############################o#o#o#o#####",
    "##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oo##o#o#o#o#o#o#o###o######################",
    "#####o#o#o#o#####o#o#o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooo##oooo##oooo#ooo#ooo#####o#o#o#####o#o#o#o#####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o###o#o###############o####",
    "####oo#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#o#o#o#o#o#####o#o#######o#o#o#o#####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##o##o#o#o#o#o#o#o###o#o###############o####",
    "#####o#o#o#o#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##o##o###ooo#ooo#ooo#####o#o#o#####o#o#o#oo####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o###o#o###############o####",
    "####oo#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##o##o###o#o#o#o#o#o#####o#o#######o#o#o#o#####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o###o#o###############o####",
    "#####o#o#o#o#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooo#ooo#ooo#####o#o#o#####o#o#o#oo####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o#o###############o####",
    "####oo#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######o#o#o#o#####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###############o####",
    "#####o#o#o#o#####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#####o#o#o#oo####",
    "####o###############o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###############o####",
    "####oo#o#o#o#######o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#######o#o#o#o#####",
    "####o###############o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###############o####",
    "#####o#o#o#o#####o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o#o#####o#o#o#oo####",
    "####o###############o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o###############o####",
    "#####o#o#o#o#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######o#o#o#o#####",
    "####################o#o############oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###oo###########o#o######################",
    ".####o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o####.",
    ".#####################o#o#######################################################################o#o#o#####################.",
    ".######o#o#o#######o#o#o#o#####################################################################o#o#o###o#######o#o#o######.",
    "..####################o#o#o###################################################################o#o#o######################..",
    "...##############o#o#o#o#o#o#o#############################################################o#o#o#o#o#o#o#o##############...",
    "....######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################....",
    ".......############o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o############.......",
    ".............#################################################################################################.............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "..............###############################################################################################..............",
    "..............#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####..............",
    "...............#############################################################################################...............",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...............",
    "................###########################################################################################................",
    ".................#########################################################################################.................",
    "..................#######################################################################################..................",
    "....................###################################################################################....................",
    "......................###############################################################################......................",
    ".........................#########################################################################........................."
  ] };

  const pull = { x: -9, y: -5, rows: [
    ".........#.........",
    "......#######......",
    ".....#########.....",
    "....###########....",
    "....###ooooo###....",
    "....####o#o####....",
    "...#############...",
    "....###########....",
    "...###oooooo####...",
    "...###o#o#o#o###...",
    "..####ooooooo####..",
    "..####o#o#o#o####..",
    "..###oooooooo####..",
    "..###oooo#o#o####..",
    "..###ooooooooo###..",
    ".####oooo#o#o#####.",
    ".####ooo###ooo####.",
    ".###ooo#####o#o###.",
    ".###ooo#####ooo###.",
    "####ooo#####o#o####",
    "####ooo#####ooo####",
    "####ooo#####o#o####",
    "####oooo###oooo####",
    ".###o#o#o#o#o#o###.",
    ".###oooooooooo####.",
    "..###############..",
    "...#############...",
    "....###########....",
    ".....#########....."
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

  const { round:R, sin, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64, open=pulse(t,4,22,32,51);
    const x=R(86-open*50);
    const ridge=u=>28+R(max(0,abs(u-60)-18)**2/23);
    paint(bag);
    for(let i=x;i<92;i++){
      const y=ridge(i),gap=R(9*open*sin(PI*(i-x)/(92-x)));
      stroke(i,y,i,y+gap);
      dot(i,y+gap+1,i%3?'#':'o');
      dot(i,y+gap+2,'#');
    }
    const swing=sin(t*PI/6)*min(1,5*open,5-5*open);
    rotate(pull,0,1,-swing*.39,x,ridge(x));
    return canvas;
  };
})();
return backpack_plain_mono;
},
function(){
const suitcase_mono = (() => {
  // スーツケース　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const handle = { x: 29, y: 11, rows: [
    ".....###################################################.....",
    "...#######################################################...",
    "..#########################################################..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#############################################################",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###########################################################.",
    "..#########################################################..",
    "...#######################################################...",
    ".....####ooooo#################################ooo#o####.....",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......############.........................############......",
    ".....##############.......................##############.....",
    ".....####o#o#o#o###.......................###o#o#o#o####.....",
    ".....##############.......................##############.....",
    "......############.........................############......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###ooooo####.........................####ooo#o###......",
    "......####ooo#o###.........................###ooooo####......",
    "......###o#o#o####.........................####o#o#o###......",
    "......####o#o#o###.........................###o#o#o####......",
    "......############.........................############......",
    ".......##########...........................##########.......",
    "........########.............................########........"
  ] };

  const shell = { x: 10, y: 28, rows: [
    ".......................#############...............................................#############.......",
    "...........#######################################################################################.....",
    "........###########################################################################################....",
    "......####################o#o#o#o#o#################################################o#o#o#o#########...",
    ".....##o#o###o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#####..",
    "...###o#oo###oo#oo####o#ooooooooo#o###ooooooooooooooooooooooooooooooooooooooooooo###o#ooooooooo#o#####.",
    "..#######o###o#o#o###o#o###o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o###o#o####.",
    ".#############ooo###o#o#####o#o#o#o##ooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o#####o#o####",
    ".########o###o#o#####o###o###o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o###o###o#####",
    ".###o#########o#o###o###o#o###o#o####ooooooooooooooooooooooooooooooooooooooooooooo##o#o#o###o#o###o####",
    ".##############o###ooo###o###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o###o###oo####",
    ".###o#########o#o###o#o#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####o#o####",
    "###################ooo#o###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##o#o#o###o#oo####",
    "####o#####ooo#o#o###o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o####",
    "###############o###ooo#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#oo####",
    "####o#########o#o###o#o#o#o#o###oooo##ooooooooooooo##ooooooooooooo##ooooooooooooo##oooo###o#o#o#o#o####",
    "##########ooo######o#o#o#o#o###ooo######oo#ooo#oo######ooo#ooo#o#######ooo#ooo#######o#o###o#o#o#o#####",
    "##############o#o###o#o#o#o###ooo###o####ooooooo####o###ooooooo###o####ooooooo####o###ooo###o#o#o#o####",
    "###############o###o#o#o#o###ooo###o###ooooo#ooo###o#o#o#ooo#oo####o#ooo#ooo#o#####o#ooo#o###o#o#o#####",
    "####o#o#o#ooo#o#o###########oooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooo############",
    "###########################ooo#o#####o#ooo#ooo###o###ooooo#ooo###o#o#ooooo#oo####o#ooooooo#o##########.",
    "####o#o#o#####o#o#########oooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooo########..",
    "#######o##ooo##o#####o#o#ooo#ooo###o#o#ooooo#oo####o#ooooooo#o#####o#ooo#ooo###o###ooooo#ooo#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####################o#ooo#ooo#o#####o#ooo#ooo###o###ooooo#ooo###o#o#ooooo#oo####o#ooooooo#o#o#o#####..",
    "####o#o#o#ooo#o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o#######o#####o#o#ooo#ooo###o#o#ooooo#oo####o#ooooooo#o#####o#ooo#ooo###o###ooooo#ooo#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "##########ooo########o#o#o#ooo#o#####o#ooo#ooo###o###ooooo#ooo###o#o#ooooo#oo####o#ooooooo#o#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o#######o#####o#o#o#o#ooo###o#o#ooooo#oo####o#ooooooo#o#####o#ooo#ooo###o###ooooo#o#o#o#o#####..",
    "####o#o#o#ooo#o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####################o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "##############o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o###o###o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####o###o###########o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "#####oo#####o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#####o#########o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "#####oo#####o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####o###o###########o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#####o#o###o###o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####o###o###########o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#####o#o###o###o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####o###o###########o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "#####oo#o#o#o###o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o###o###o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "##############o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####################o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o#######o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "####o#o#o#ooo#o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####################o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o##ooo##o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "#####################o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "####o#o#o#ooo#o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooooooo####..",
    "#######o#######o#####o#o#o#o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o#o#o#####..",
    "####o#o#o#####o#o####ooooooooooo##o#ooooooooooo###o#oooooooooo##o#ooooooooooo###o#ooooooooooooooo####..",
    "##########ooo########o#o#o#o#o#o#####o#ooo#o#o###o###ooooo#o#o###o#o#ooo#o#o#####o#ooooo#o#o#o#o#####..",
    "####o#o#o#####o#o#########oooooo##o#ooooooooooo###o#oooooooooo##o#o#ooooooooo###o#o#ooooooooo########..",
    "###############o###########o#o#o###o#o#ooo#o#o#####o#ooooo#o#o#####o#ooo#o#o###o###ooooo#o#o##########.",
    "##########ooo#o#o###o#o#o###oooo##o#ooooooooooo##oo#oooooooooo##o#ooooooooooo##oo#ooooooooo###o#o#o####",
    "#############################o#o##oo#o#ooo#o#o#o#oo##o#o#o#o#o##oo#o#ooo#o#o#o#ooo#o#o#o#o#############",
    "####o#########o#o###o#o#o#o###ooo##oo#o##ooooooo##o#ooo#ooooooo##oo#oo#ooooooo##o#o#o#ooo###o#o#o#o####",
    "##########ooo##o###############o#o##oooo#o#o#o#o###ooooo#o#o#o#o##oooo#o#o#o#o###ooooo#o###############",
    "####o#########o#o###o#o#o#o#o###oooo##ooooooooooooo##ooooooooooooo##ooooooooooooo##oooo###o#o#o#o#o####",
    "####################o############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############o####",
    "####o#####ooo#o#o###o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o####",
    "###############o####o##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############o####",
    ".###o#########o#o###o#o#####o#o#o##ooooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#####o#o####",
    ".###################o####o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o####o####",
    ".#############o#o###o###o#o###o#o####ooooooooooooooooooooooooooooooooooooooooooooo##o#o#o###o#o###o####",
    "..###########o#o#####o###o###################################################################o###o#####",
    "..######o#####ooo###o#o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#o####",
    "...######o###o#o#o#####o#################o###o###o###o###o###o###o###o###o###o###o#############o######.",
    "....#####o###oo#oo####o#ooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooooo#o#####.",
    ".....########o#o#o###################################################################################..",
    "......##############################################################################################...",
    "........###########################################################################################....",
    "..........######ooo#######################################################ooo#####o###############.....",
    ".........######o#ooo#####o##########...............................######ooo#o#####o############.......",
    "..........######ooo#####ooo#o###....................................######ooo#####ooo#o###.............",
    "..........###o###o###o###o#####.....................................#######o#######o#####..............",
    "..........####o#####o###o#o####.....................................####o#####o###o#o####..............",
    "...........####o###o##########.......................................###################...............",
    "............#################.........................................#################................",
    ".............##############............................................##############..................",
    "..............#######...................................................#######........................",
    ".................#.........................................................#..........................."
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
    const t=frame%60;
    const low=pulse(t,5,10,41,46),high=pulse(t,14,19,32,37);
    paint(handle,0,-R(7*low+5*high));
    paint(shell);
    return canvas;
  };
})();
return suitcase_mono;
},
function(){
const desklamp_mono = (() => {
  // 電気スタンド　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const foot = { x: 1, y: 38, rows: [
    "..........#..................................................................",
    ".......#######...............................................................",
    ".....###########.............................................................",
    "....#############............................................................",
    "...#####o#o#o#####...........................................................",
    "...####o#o#o#o#####..........................................................",
    "..####o###o###o####..........................................................",
    "..###o#o#o#o#o#o####.........................................................",
    "..####o#o#o#o#o#o###.........................................................",
    ".####o#o#o#o#o#o#o###........................................................",
    ".#####o###o###o#######.......................................................",
    "..###o#o#o#o#o#o#o####.......................................................",
    "..####o#ooo#o#o#o#o####......................................................",
    "..###o#ooooo#o#o#o#####......................................................",
    "...###o#oooo##o###o#####.....................................................",
    "...####o#ooo#o#o#o#o####.....................................................",
    "....####o#ooo#o#o#o#o####....................................................",
    ".....####ooooo#o#o#o######...................................................",
    ".....#####ooooo###o#######...................................................",
    "......###o#ooooo#o#o#o#####..................................................",
    "......####o#ooo#o#o#o#o####..................................................",
    ".......####ooooo#o#o#o######.................................................",
    "........#####ooo##o###o######................................................",
    "........###o#ooooo#o#o#o#####................................................",
    ".........###o#ooo#o#o#o#o#o###...............................................",
    ".........####o#ooo#o#o#o######...............................................",
    "..........####ooooo###o########..............................................",
    "..........#####ooooo#o#o#o#####..............................................",
    "...........###o#ooooo#o#o#o#o###.............................................",
    "............###o#ooo#o#o#o#o####.............................................",
    "............######ooo#o###o######............................................",
    ".............####ooooo#o#o#o#####............................................",
    ".............###o#ooooo#o#o#o#####...........................................",
    "..............###o#ooooo#o#o#o#####..........................................",
    "..............####o#ooo###o###o####..........................................",
    "...............####o#ooo#o#o#o######.........................................",
    "................####ooooo#o#o#o#####.........................................",
    "................###o#ooooo#o#o#o#####........................................",
    ".................#####ooooo###o######........................................",
    ".................####o#ooo#o#o#o######.......................................",
    "..................####ooooo#o#o#o######......................................",
    "..................###o#ooooo#o#o#o#####......................................",
    "...................###o##ooo##o###o#####.....................................",
    "...................####o#ooo#o#o#o#o####.....................................",
    "....................####o#ooo#o#o#o######....................................",
    "....................#####ooooo#o#o#o#####....................................",
    ".....................#####ooooo###o###o###...................................",
    "......................###o#ooooo#o#o#o#####..................................",
    "......................####o#ooo#o#o#o######..................................",
    ".......................####o#ooo#o#o#o######.................................",
    ".......................######ooo##o###o#####.................................",
    "........................###o#ooooo#o#o#o#o###................................",
    ".........................###o#ooooo#o#o#o#####...............................",
    ".........................####o#ooo#o#o#o#######..............................",
    "..........................####o#ooo###o##########............................",
    "..........................###o#ooooo#o#o#o########...........................",
    "......................########o#ooooo#o#o#o###oo#######......................",
    "................###############o#ooooo#o#o#o###o#############................",
    "............##########o#o#o#######ooo#o###o######################............",
    ".........######o#oooooooooo##o###o#o#o#o#o#o###o##oo#ooo############.........",
    "......######o#o#ooooooooooo#####o#o#o#o#o#o#######o#o#o#o#o#o##########......",
    ".....####oooooooooooooooooo##o###o#o#o#o#o#o###o##oooooooooooo#o#o######.....",
    "...#####o#ooooooooooo#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#####...",
    "..#####o#ooooooo#ooo#ooo#oo##o#o###o#o#o#o###o#o##oo#ooo#ooo#ooo#o#o#o#####..",
    ".#####ooooooo#o#o#o#o#o#o#o#####o#####o#####o#####o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####ooooooooooooooooooooooo#o#o#o#########o#o#o#ooooooooooooooo#o#o#o#o####.",
    "####ooooo#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#o#################o#ooo#ooo#ooo#o#o#o#o#o#o####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".##o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o##.",
    "####o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o####",
    ".####o#ooo#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#ooooo####.",
    ".#########o#o#########################o#######################o#o#o#########.",
    "..#######o#o#ooo#ooo#o#################################o#ooo#o#o#o#o#######..",
    "....################o#o#o#o###################o#o#o#o#o##################....",
    ".....################o#o#o#ooooooooooooooooooo#o#o#o#o#o################.....",
    "........#############################################################........",
    "...........#######################################################...........",
    "...............###############################################...............",
    "......................#################################......................",
    "......................................#......................................"
  ] };

  const bar0 = { x: 3, y: -1, rows: [
    "..........................................................#...........",
    "......................................................#########.......",
    "....................................................#############.....",
    "...................................................#######o#######....",
    "..................................................#####ooooooo#####...",
    ".................................................#####o#o#o#o#o#####..",
    ".................................................###oooooo#oooooo###..",
    "................................................####ooo#######o#o####.",
    "................................................###ooo####o####ooo###.",
    "...............................................#####o###o#o#o###o####.",
    "..............................................#####ooo##ooo#o##ooo###.",
    ".............................................#####o#o###oo##oo##ooo###",
    "...........................................####oo##ooo##o#ooo##ooo###.",
    "..........................................#####oo###o###o#o#o###o####.",
    "........................................#####oooo##ooo####o####ooo###.",
    ".......................................#####ooooo###ooo#######o#o####.",
    "......................................#####ooooooo##oooooo#oooooo###..",
    "....................................####ooooooooo#####o#o#o#o#o#####..",
    "..................................#####ooooooooo#o#####ooooooo#####...",
    ".................................#####ooooooooo#o#o#######o#######....",
    "................................#####ooooooooo#o#o#o#o###########.....",
    "...............................####oooooooo#o###o###o##########.......",
    ".............................####ooooooooo#o#o#o#o#o#####.#...........",
    "...........................#####ooooooooo#o#o#o#o#o####...............",
    "..........................#####ooooooooo#o#o#o#o#o####................",
    ".........................#####ooooooo###o###o#######..................",
    ".......................####ooooooooo#o#o#o#o#o#####...................",
    "......................####ooooooooo#o#o#o#o#o#####....................",
    "....................#####ooooooooo#o#o#o#o#o####......................",
    "...................#####ooooooooo###o###o######.......................",
    "..................#####ooooooo#o#o#o#o#o#####.........................",
    "................####ooooooooo#o#o#o#o#o#####..........................",
    "...............####ooooooooo#o#o#o#o#o####............................",
    ".............######ooooooo##o###o###o####.............................",
    "............#####ooooooo#o#o#o#o#o######..............................",
    "..........######ooooooo#o#o#o#o#o#####................................",
    ".........####ooooooooo#o#o#o#o#o#####.................................",
    ".......#####ooooooooo###o###o######...................................",
    "......#####ooooooooo#o#o#o#o######....................................",
    ".....#####ooooooo#o#o#o#o#o######.....................................",
    "....###ooooooooo#o#o#o#o#o#####.......................................",
    "...####oooooooo#o###o###o####.........................................",
    "..###ooooooooo#o#o#o#o#o####..........................................",
    ".###ooooooooo#o#o#o#o######...........................................",
    ".###oooooo#o#o#o#o#o#####.............................................",
    ".###ooooo###o###o#######..............................................",
    "###o#ooo#o#o#o#o#o####................................................",
    ".###o#o#o#o#o#o#o####.................................................",
    ".####o#o#o#o#o######..................................................",
    ".###o###o###o#####....................................................",
    "..###o#o#o#o#####.....................................................",
    "...#####o######.......................................................",
    "....##########........................................................",
    ".....########.........................................................",
    "........##............................................................"
  ] };

  const bar1 = { x: 3, y: 1, rows: [
    "...........................................................#...........",
    ".......................................................#########.......",
    ".....................................................#############.....",
    "....................................................###############....",
    "...................................................#####ooooooo#####...",
    "..................................................####o#ooo#ooo#o####..",
    "..................................................###oooooo#oooooo###..",
    ".................................................#####o#########o#####.",
    ".................................................###ooo####o####ooo###.",
    "................................................####ooo##oo#oo##ooo###.",
    "..............................................######ooo##ooo#o##ooo###.",
    ".............................................#######o###o#o#o#o###o####",
    "...........................................######o##ooo##o#ooo##ooo###.",
    "..........................................####oooo##ooo##oo#oo##ooo###.",
    "........................................#####ooooo##ooo####o####ooo###.",
    "......................................######oooooo####o#########o#####.",
    ".....................................######oooooooo##oooooo#oooooo###..",
    "...................................#####ooooooooo#o###o#ooo#ooo#o####..",
    "..................................#####ooooooooo#o#o####ooooooo#####...",
    "................................######oooooooo##o###o##############....",
    "...............................####ooooooooooo#o#o#o#o############.....",
    ".............................#####ooooooooo#o#o#o#o#o###########.......",
    "............................#####ooooooooo#o#o#o#o#o#####..#...........",
    "..........................######ooooooooo###o###o#######...............",
    "........................#####ooooooooooo#o#o#o#o#o####.................",
    ".......................#####ooooooooo#o#o#o#o#o#####...................",
    "......................#####ooooooooo#o#o#o#o#o#####....................",
    "....................####oooooooooo##o###o###o#####.....................",
    "..................#####ooooooooooo#o#o#o#o#o####.......................",
    ".................#####ooooooooo#o#o#o#o#o#####.........................",
    "................#####ooooooooo#o#o#o#o#o#####..........................",
    "..............#####oooooooooo###o###o#######...........................",
    "............#####ooooooooo#o#o#o#o#o#o####.............................",
    "...........#####ooooooooo#o#o#o#o#o#####...............................",
    ".........######ooooooooo#o#o#o#o#o#####................................",
    "........####ooooooooo###o###o###o#####.................................",
    "......#####ooooooooo#o#o#o#o#o######...................................",
    ".....#####ooooooooo#o#o#o#o#o#####.....................................",
    "....#####ooooooooo#o#o#o#o#o#####......................................",
    "...####oooooooo#o###o###o######........................................",
    "..###ooooooooo#o#o#o#o#o######.........................................",
    ".###ooooooooo#o#o#o#o#o#####...........................................",
    ".###oooooo#o#o#o#o#o#o####.............................................",
    ".###ooooo###o###o########..............................................",
    "###o#ooo#o#o#o#o#o#####................................................",
    ".###o#o#o#o#o#o#o#####.................................................",
    ".####o#o#o#o#o######...................................................",
    ".###o###o###o######....................................................",
    "..###o#o#o#o#####......................................................",
    "...#####o######........................................................",
    "....##########.........................................................",
    ".....########..........................................................",
    "........##............................................................."
  ] };

  const bar2 = { x: 3, y: 3, rows: [
    ".............................................................#...........",
    ".........................................................#########.......",
    ".......................................................#############.....",
    "......................................................#######o#######....",
    ".....................................................#####ooooooo#####...",
    "....................................................####o#o#o#o#o#o####..",
    "....................................................###oooooo#oooooo###..",
    "...................................................#####oo#######oo#####.",
    "...................................................###ooo####o####ooo###.",
    ".................................................#####o#o###o#o###o#o###.",
    "...............................................#######ooo##ooo#o##ooo###.",
    ".............................................########oo###o#o#o#o###oo###",
    "............................................#####ooo##ooo##o#ooo##ooo###.",
    "..........................................######oooo##o#o###o#o###o#o###.",
    "........................................#####ooooooo##ooo####o####ooo###.",
    ".......................................#####oooooooo####oo#######oo#####.",
    ".....................................######ooooooooo###oooooo#oooooo###..",
    "...................................#####oooooooooo##o###o#o#o#o#o#o####..",
    ".................................######ooooooooooo#o#o####ooooooo#####...",
    "................................######ooooooooo#o#o#o#o######o#######....",
    "..............................#####ooooooooooo#o#o#o#o#o############.....",
    "............................######ooooooooo#o###o###o#############.......",
    "...........................######ooooooooo#o#o#o#o#o#o#####..#...........",
    ".........................#####ooooooooooo#o#o#o#o#o######................",
    ".......................######ooooooooo#o#o#o#o#o#o#####..................",
    "......................######ooooooooo###o###o#########...................",
    "....................#####ooooooooooo#o#o#o#o#o######.....................",
    "..................######ooooooooo#o#o#o#o#o#o#####.......................",
    "................#######ooooooooo#o#o#o#o#o######.........................",
    "...............#####oooooooooo##o###o###o######..........................",
    ".............######ooooooooo#o#o#o#o#o#o#####............................",
    "...........#####ooooooooooo#o#o#o#o#o######..............................",
    "..........#####ooooooooooo#o#o#o#o#o######...............................",
    "........######ooooooooo#o###o###o#######.................................",
    "......#####ooooooooooo#o#o#o#o#o######...................................",
    ".....#####ooooooooooo#o#o#o#o#o######....................................",
    "....#####ooooooooo#o#o#o#o#o#o#####......................................",
    "...####oooooooooo###o###o########........................................",
    "..###ooooooooo#o#o#o#o#o#o#####..........................................",
    ".###ooooooooo#o#o#o#o#o#o#####...........................................",
    ".###oooooooo#o#o#o#o#o######.............................................",
    ".###ooooo###o###o###o#####...............................................",
    "###o#ooo#o#o#o#o#o#######................................................",
    ".###o#o#o#o#o#o#o######..................................................",
    ".####o#o#o#o#o#o#####....................................................",
    ".###o###o###o######......................................................",
    "..###o#o#o#o######.......................................................",
    "...#####o#######.........................................................",
    "....##########...........................................................",
    ".....########............................................................",
    "........##..............................................................."
  ] };

  const bar3 = { x: 3, y: 5, rows: [
    "..............................................................#...........",
    "..........................................................#########.......",
    "........................................................#############.....",
    ".......................................................#######o#######....",
    "......................................................#####ooooooo#####...",
    ".....................................................####oo#ooo#ooo#####..",
    ".....................................................###oooooo#oooooo###..",
    "....................................................####o#o#######o#o####.",
    "...................................................####ooo####o####ooo###.",
    ".................................................#######oo##ooo#o###oo###.",
    "...............................................########ooo##ooo#o##ooo###.",
    "..............................................########o#o###o###o###o#o###",
    "............................................#####oooo##ooo##o#ooo##ooo###.",
    ".........................................#######ooooo###oo##ooo#o###oo###.",
    "........................................#######oooooo##ooo####o####ooo###.",
    "......................................######ooooooooo###o#o#######o#o####.",
    "....................................#####ooooooooooo#o##oooooo#oooooo###..",
    "..................................######ooooooooooo#o####oo#ooo#ooo#####..",
    ".................................######ooooooooooo#o#o#####ooooooo#####...",
    "..............................######ooooooooooo#o###o#########o#######....",
    "............................#######ooooooooooo#o#o#o#o#o#############.....",
    "...........................#######ooooooooo#o#o#o#o#o#o############.......",
    ".........................######ooooooooooo#o#o#o#o#o#o#####...#...........",
    ".......................#####ooooooooooo#o###o###o########.................",
    ".....................######ooooooooooo#o#o#o#o#o#o#####...................",
    "...................#######ooooooooooo#o#o#o#o#o#######....................",
    ".................######ooooooooooo#o#o#o#o#o#o######......................",
    "................######ooooooooooo###o###o#########........................",
    "..............#####ooooooooooo#o#o#o#o#o#o######..........................",
    "............######ooooooooooo#o#o#o#o#o#o#####............................",
    "..........#######ooooooooo#o#o#o#o#o#o######..............................",
    "........#######oooooooooo###o###o###o######...............................",
    "......#######ooooooooo#o#o#o#o#o#o#######.................................",
    ".....#####ooooooooooo#o#o#o#o#o#o######...................................",
    "....#####ooooooooooo#o#o#o#o#o#######.....................................",
    "...####oooooooooo###o###o###o######.......................................",
    "..###ooooooooooo#o#o#o#o#o#######.........................................",
    ".###ooooooooo#o#o#o#o#o#o######...........................................",
    ".###oooooooo#o#o#o#o#o#o######............................................",
    ".###ooooo###o###o###o######...............................................",
    "###o#ooo#o#o#o#o#o#o######................................................",
    ".###o#o#o#o#o#o#o#######..................................................",
    ".####o#o#o#o#o#o######....................................................",
    ".###o###o###o#######......................................................",
    "..###o#o#o#o######........................................................",
    "...#####o#######..........................................................",
    "....##########............................................................",
    ".....########.............................................................",
    "........##................................................................"
  ] };

  const bar4 = { x: 3, y: 7, rows: [
    "...............................................................#...........",
    "...........................................................#########.......",
    ".........................................................#############.....",
    "........................................................###############....",
    ".......................................................#####ooooooo#####...",
    "......................................................####o#o#o#o#o#o####..",
    "......................................................###oooooo#oooooo###..",
    ".....................................................####oo#########oo####.",
    "...................................................#####ooo####o####ooo###.",
    ".................................................#######o#o###o#o###o#o###.",
    "...............................................######o##ooo##ooo#o##ooo###.",
    ".............................................#######o###oo##ooo#ooo##oo####",
    "...........................................######ooooo##ooo##o#ooo##ooo###.",
    ".........................................#######oooooo##o#o###o#o###o#o###.",
    ".......................................######ooooooooo##ooo####o####ooo###.",
    ".....................................#######oooooooooo###oo#########oo####.",
    "...................................######ooooooooooo#o###oooooo#oooooo###..",
    ".................................#######ooooooooooo#o#####o#o#o#o#o#o####..",
    "...............................######ooooooooooo#o#o#o#o####ooooooo#####...",
    ".............................#######ooooooooooo#o#o#o#o#o##############....",
    "...........................######ooooooooooooo#o#o#o#o#o##############.....",
    ".........................#######oooooooooo##o###o###o###############.......",
    "......................#######ooooooooooo#o#o#o#o#o#o########...#...........",
    ".....................#######ooooooooooo#o#o#o#o#o#o######..................",
    "...................######ooooooooooo#o#o#o#o#o#o#o######...................",
    "................#######oooooooooooo#o###o###o########......................",
    "...............######ooooooooooo#o#o#o#o#o#o#######........................",
    "............########ooooooooooo#o#o#o#o#o#o#######.........................",
    "..........#######ooooooooooo#o#o#o#o#o#o#######............................",
    ".........#######oooooooooo##o###o###o########..............................",
    "......#######ooooooooooo#o#o#o#o#o#o#######................................",
    ".....#####ooooooooooooo#o#o#o#o#o#o######..................................",
    "....#####ooooooooooo#o#o#o#o#o#o########...................................",
    "...####ooooooooooo##o###o###o########......................................",
    "..###ooooooooooo#o#o#o#o#o#o#######........................................",
    ".###ooooooooooo#o#o#o#o#o#o######..........................................",
    ".###oooooooo#o#o#o#o#o#o#######............................................",
    ".###oooooo##o###o###o########..............................................",
    "###o#ooo#o#o#o#o#o#o#######................................................",
    ".###o#o#o#o#o#o#o#o######..................................................",
    ".####o#o#o#o#o#o#######....................................................",
    ".###o###o###o########......................................................",
    "..###o#o#o#o#######........................................................",
    "...#####o########..........................................................",
    "....###########............................................................",
    ".....########..............................................................",
    "........##................................................................."
  ] };

  const hinge = { x: -3, y: 31, rows: [
    "..............#..............",
    "..........#########..........",
    "........#############........",
    "......########o########......",
    ".....#####oooooo#o######.....",
    "....####o#o#o#o#o#o#o####....",
    "...###oooooooooooo#o#o####...",
    "...###ooooooo##oo#o#o#o###...",
    "..###oooooo#######oo#o#o###..",
    "..####oooo####o#####o#o####..",
    ".###ooooo##ooooooo##oo#o####.",
    ".###o#oo##ooo#ooo#o###o#o###.",
    ".###oooo##ooooooooo##o#o####.",
    ".###o#o###o#o#o#o#o###o#o###.",
    "###o#oo##ooooo#ooooo###o#o###",
    ".###o#oo##ooo#ooo#o###o#o###.",
    ".####ooo##ooooooooo##o#o####.",
    ".###o#o###o#o#o#o#o###o#o###.",
    ".####o#o###ooooooo###ooo####.",
    "..####o#o#####o#####ooo####..",
    "..###o#o#o#########ooo#o###..",
    "...###o#o#o#o###o#ooo#o###...",
    "...####o#o#o#o#o#ooo#o####...",
    "....####o#o#o#o#o#o#o####....",
    ".....######o#o#o#o######.....",
    "......########o########......",
    "........#############........",
    "..........#########..........",
    "..............#.............."
  ] };

  const hood = { x: 50, y: 8, rows: [
    "............................##########...................................",
    "..........................##############.................................",
    "........................##################...............................",
    "......................#####################..............................",
    ".....................########################............................",
    "....................########o#o#o#o#o#########...........................",
    "..................#############################..........................",
    ".................#######o#o#o#o#o#o#o#o#o#######.........................",
    "...............##################################........................",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#######.......................",
    "............#######################################......................",
    "...........#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#######.....................",
    ".........########o#o#o#o#############################....................",
    "........########o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#######...................",
    "......#########o#o#o#o#####o##########################...................",
    ".....#######o#ooo#ooo#oo###oo#o#o#o#o#o#o#o#o#o#o#######.................",
    "....#######o#o#o#o#o#o#o#####o#o##################################.......",
    "....######o#ooo#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#################.....",
    "...######ooo#ooo#o#o###o#o#####o#o#o#################################....",
    "..#####ooooooooo##ooo###o#oo##ooo#ooo#o#o#o#o#o#o#o###################...",
    "..#####o#o#o#o#####o#o###o#o#o#o#o#o#o#o###################+++++#######..",
    ".#####o#ooooooo#####o#o###o#o#o#o#o#o#o#o#o#o##########+o+o+o+o+o+o#####.",
    ".######ooooo#ooo#####o#o#o#o#o#o#o#o#o#o#o##########++###########++#####.",
    ".#####ooooooooooo#####ooo#ooo#ooo#ooo#ooo#########o+##############o+#####",
    ".####ooooooo#o#o#o#####o#o#o#o#o#o#o#o#o#######++##################+#####",
    "#####oooooooooo#o#o###o#o#o#o#o#o#o#o########+o########+o+o+o+o+o#o+o####",
    "#####ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#######o+#######+++o+++o+++o+++o+####",
    "#####oooooooooooo#ooo#ooo#ooo#ooo#o#######o######+o+o+o+o+o+o+o+o+o+o####",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o######+########+++++++++++++++++++#####",
    "#####oooooooooooo#o#o#o#o#o#o#o#######o###########o+o+o+o+o+o+o+o+o+#####",
    ".####ooooooo#ooo#o#o#o#o#o#o#o#######+#######o+o###o+++o+++o+++o+++o####.",
    ".#####ooooooooooo#ooo#ooo#ooo######+#######oooooo###o+o+o+o+o+o+o+o#####.",
    ".#####oooooo#o#o#o#o#o#o#o#o#####++#####+o+o+o+o+o###++++++++++++++#####.",
    ".#####ooooooooooo#o#o#o#o#######o#####o+ooooooo+ooo##+o+o+o+o+o+o+#####..",
    ".#####oooooo#ooo#o#o#o#o#######o#####o+o+ooo+o+o+o+###+o+++o+++o++#####..",
    "..####ooooooooooo#ooo#o######+o####ooooooooooooooooo##o+o+o+o+o+o#####...",
    "..#####ooooo#o#o#o#o#o######+#####+o+o+ooo+ooo+o+o+o###+++++++++#####....",
    "..######ooooooooo#o#o#####o+####ooo+ooooooooooo+ooo+o##+o+o+o+o+#####....",
    "...####ooooooooo#o#o#####++####o+o+o+ooo+ooo+o+o+o+o+###+++o+++#####.....",
    "...#####ooooooooooo#####o#####ooooooooooooooooooooooo###o+o+o+#####......",
    "....#####ooooo#o#o#####+#####o+o+o+ooo+ooo+ooo+o+o+o+o##+++++#####.......",
    "....#####oooooooo#####o####+ooo+ooooooooooooooo+ooo+oo##o+o+#####........",
    "....#####ooooooo####++####+o+o+o+ooo+ooo+ooo+ooo+o+o+o##+++######........",
    ".....#####oooo#####+o####ooooooooooooooooooooooooooooo###+######.........",
    ".....######ooo####++####+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o#########..........",
    "......####ooo####+o####+ooooooooooooooooooooooo+ooo+oo########...........",
    "......#####o####++#####o+o+o+ooooooo+ooo+ooo+ooo+o+o+o#######............",
    ".......########+o#######oooooooooooooooooooooooooooooo######.............",
    ".......########++###++##+o+o+ooooooooo+ooo+ooo+o+o+o+######..............",
    ".......#######o+###+o+###oo+ooooooooooooooooooo+ooo+o#####...............",
    ".......######++###+o+++###+o+o+ooooooooo+ooo+o+o+o+o+###.................",
    "......######o+####o+o+o###oooooooooooooooooooooooooo####.................",
    "......#####+++###+++++++###o+o+o+o+ooooooo+o+o+o+o+o###..................",
    "......#####+o###o+o+o+o+o###ooo+ooo+ooooooo+ooo+ooo###...................",
    ".....#####+o###o+++o+++o++###o+o+o+o+o+o+o+o+o+o+o####...................",
    ".....#####o+###+o+o+o+o+o+o####oooooooooooooooooo####....................",
    ".....####++####+++++++++++++####+o+o+o+o+o+o+o+#####.....................",
    ".....####+o###o+o+o+o+o+o+o+o+####o+ooo+ooo+o######......................",
    "....#####++###+o+++o+++o+++o+++#######+o+o########.......................",
    "....#####+o###o+o+o+o+o+o+o+o+o+o###############.........................",
    "....#####++###+++++++++++++++++++##############..........................",
    "....#####+o####+o+o+o+o+o+o+o+o#############.............................",
    ".....####++o###o+++o+++o+++o+#########...................................",
    ".....#####o+o#o+o+o+o+o+o+##########.....................................",
    "......######+++++++++++############......................................",
    ".......##########################........................................",
    "........######################...........................................",
    ".........###################.............................................",
    "...........##############................................................",
    ".............########...................................................."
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
    const t=frame%64,aim=pulse(t,5,17,39,52);
    const drop=R(4*aim),light=pulse(t,14,17,39,43);
    paint(foot);
    paint([bar0,bar1,bar2,bar3,bar4][drop]);
    paint(hinge);
    paint(hood,0,0,(x,y,c)=>{
      if(c==='+'&&light>.28)c=light>.8?'o':shade(x,y,3);
      dot(x+R(5*aim),y+2*drop,c);
    });
    return canvas;
  };
})();
return desklamp_mono;
},
function(){
const baseballcap_mono = (() => {
  // キャップ帽　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cap = { x: -2, y: 14, rows: [
    "................................................#...............................................",
    "............................................#########...........................................",
    "..........................................#############.........................................",
    ".........................................#######o#######........................................",
    "........................................#####ooooooo######......................................",
    "...................................############################.................................",
    "................................##################################..............................",
    ".............................#######################################............................",
    "...........................############################################.........................",
    ".........................#############o#o#####o###########o##############.......................",
    ".......................######################o###o#########################.....................",
    "......................##########o#o#o#######o###o#o#o#########o#o#o#########....................",
    "....................###########o#o#o#######o#####o#o#o#o#######o#o############..................",
    "...................#######o#o#o#o#o#####oooo###oooooooooooo#######o#o#o########.................",
    "..................#########o#o#o#o#####ooo#####ooo#ooo#ooooo#######o#o##########................",
    ".................#######o#o#o#o#o####oooooo###ooooooooooooooooo#####o#o#o########...............",
    "................#########o#o#o#o#####ooo#o###ooo#ooo#ooo#ooo#ooo#####o#o#o########..............",
    "...............#####o#o#o#ooooo####ooooooo###ooooooooooooooooooooo####o#o#o#o######.............",
    "..............#######o#o#o#o#o#####ooo#oo####o#ooo#ooo#ooo#ooo#ooo#####o#o#o########............",
    ".............#####o#o#o#ooo#oo###oooooooo###ooooooo#ooo#ooo#ooo#oooo####ooo#o#o######...........",
    "............#######o#o#o#ooo#####ooo#ooo####oo#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#######...........",
    "...........#####o#o#oooooooo####oooooooo####ooooooooooooooooooooooooo####oooo#o#o#####..........",
    "..........#######o#o#o#ooo#o###ooo#ooo#o###ooo#o#o#o#o#o#o#o#o#o#o#ooo#####o#o#o#######.........",
    "..........######o#o#ooooooo###ooooo#ooo####oooo#ooo#ooo#o#o#ooo#ooo#ooo###o#ooo#o#o#####........",
    ".........######o#o#o#ooo#o###ooo#o#o#o#o###o#o#o#o#o#o#######o#o#o#o#ooo###o#o#o#o######........",
    "........######o#oooooooooo###ooo#ooooooo###oooooooooooo#####oooooooooooo####ooo#o#o######.......",
    "........#######o#o#ooo#oo###oo#####o#o#o###o#o#o#o#o#o#######o#o#o#o#o#o#####o#o#########.......",
    ".......#####o#o#ooooooooo###oo######ooo###ooooo#ooo#ooo#####ooo#ooo#ooooo####oo#####o#####......",
    ".......######o#o#o#o#ooo###o#########o####oo#o#o#o#o#o#######o#o#o#o#o#ooo###o############......",
    "......######o#oooooooooo###ooo#####oooo###ooooooooooooooo#oooooooooooooooo###o#############.....",
    "......#######o#o#o#ooo#####o#o#####o#o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.....",
    ".....#####o#ooo#ooooooo###o#ooo##oo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#####o#o#####....",
    ".....######o#o#o#o#o#o#####o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o###o#o######....",
    "....######o#oooooooooo####ooooooooooooo###oooooooooooooooooooooooooooooooooo###oooooo#o######...",
    "....#######o#o#o#o#o#o###o#o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######...",
    "...#####o#o#ooo#ooo#oo###oo#ooo#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###ooo#o#o#o####...",
    "...######o#o#######o#o###o#o#o#o#o#o#o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o########..",
    "...#####o#ooo#####ooo####ooooooooooooo###oooooooooooooooooooooooooooooooooooo###ooooo#o#o#####..",
    "...######o#o#######o#####o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o######..",
    "..######o#o#o#####o#o###ooo#ooo#ooo#oo###oo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####..",
    "..#######o#o#######o#####o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######.",
    "..####o#o#ooooo#ooooo###oooooooooooooo###oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o#o#o######.",
    "..#######o#o#o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#######.",
    ".#####o#o#o#o#o#ooo#o###ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o####.",
    ".######o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######.",
    ".#####o#o#o#o#o#o#o#o###oooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o####.",
    ".######o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######",
    ".#####o#o#o#o#o#o#o#o###o#o#o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####",
    ".######o#o#o#o#o#o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####################o#o#o#o######",
    "######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#########################o#o#o#o#o#o#o#####o#o#o#o#o############################################",
    "####################o###o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###############################o#o#o#o#####o####################################################",
    "##############################o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####################################o##########################################################",
    "######o#o#o#o#o#o#o#o#o#############o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o#o#o################################################################################",
    "######o#o#o#o#o#ooooooo#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####################o#o#######################################################################.",
    ".#######o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..###########################o################################################################..",
    "...#########o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    ".....########################################################################################...",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "........###################################################################################.....",
    "..........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    "............############################################################################........",
    "..............##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........",
    ".................####################################################################...........",
    "...................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.............",
    "......................###########################################################...............",
    ".........................#####################################################..................",
    ".............................##############################################.....................",
    ".................................#######################################........................",
    "......................................#############################.............................",
    "............................................##############......................................"
  ] };

  const brim = { x: 28, y: 57, rows: [
    "...........................................#################...................................",
    "....................................##############################.............................",
    "...............................######################################..........................",
    "............................#############################################......................",
    "........................###################################################....................",
    ".....................####################o#o#o#o#o#o#o#o#####################..................",
    "...................###############o#ooooooooooooooooooooooo#ooo#o#o############................",
    ".................##############o#ooooooooooooooooooooooooooooo#o#o###############..............",
    "..............############ooooooooooooooooooooooooooooooooooooooooo#o#o#o##########............",
    "............###########o#ooooooooooooooo#o#o#o#o#o#o#o#ooooooooooooooo#o#o##########...........",
    "..........##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#########.........",
    "........###########ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#########........",
    "......#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#######.......",
    ".....########o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "...########oooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.....",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".#######ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "####o#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######..",
    "#######################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#o#o###############ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".############################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o###########ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "..#################################o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "...#######o#o#o#o#o#o#o#o#o###########o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "....###################################o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#########o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o####",
    "......#######################################o#o#o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#o#o#o#########",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#ooooooooooooooooo#o#o#o#o#####o######",
    ".........############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###############",
    "..........##########o#o#o#o#o#o#o#o#o#o#o#o#o#############o#ooo#ooo#ooo#ooo#############o#####.",
    "............##################################################################################.",
    "..............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################o#ooo######..",
    "................###################################################################o########...",
    "..................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#######...",
    "....................#########################################################o#o###########....",
    ".......................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o########......",
    ".........................##############################o#o#o#o#o#o#o#o#o#o##############.......",
    "............................######################o#o#o#o#o#o#o#o#o#o#o#o#############.........",
    "...............................#####################################################...........",
    "...................................###############################################.............",
    ".......................................#########################################...............",
    ".............................................###############################...................",
    "....................................................##################........................."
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
    const t=frame%48;
    const flap=3*pulse(t,4,11,13,21)-2*pulse(t,20,24,25,31)+pulse(t,30,34,34,39);
    paint(cap);
    paint(brim,0,0,(x,y,c)=>dot(x,y+R(R(flap)*(x-32)/38),c));
    return canvas;
  };
})();
return baseballcap_mono;
},
function(){
const necktie_mono = (() => {
  // ネクタイ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const blade = { x: 29, y: 17, rows: [
    "...................#########################...................",
    ".................#############################.................",
    "................###############################................",
    "................###############################................",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "...............#####o###o###o###o###o###o#######...............",
    "...............####o#o#o#o#o#o#ooo#ooo#o#o#o####...............",
    "..............########o#o#o#o#o#o#o#o#o##########..............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "..............######o#o#o#o#o#o#o#o#o#o#o########..............",
    "..............#####o#o#ooo#ooo#ooo#o#o#o#o#o#####..............",
    "..............########o#o#o#o#o#o#o###o##########..............",
    ".............######o#o###o#o#o#o#o#o#o#o#o#o######.............",
    ".............#######o#o#######o#o#o###o#o###o#####.............",
    ".............######ooo#ooo#o#o#o#o#o#o#o#o#o######.............",
    ".............#######o#o#o###########o#o###########.............",
    ".............####o#o#o#ooo###o###o#o#o###o#o#o####.............",
    "............########o#o#o###########o#######o######............",
    "............#####o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#####............",
    "............########o#o#oo########o#o##############............",
    "............#####o#o#o#oooo##o###o#o#o###o###o#####............",
    "............####o###o#ooo#o#######o#o#o############............",
    "...........######o#ooo#ooooo#o#o#o#ooo#o#o#o#o######...........",
    "...........#######o#o#o#ooo#######o#o#o#############...........",
    "...........######o#o#o#oooo##o###o#o#o#o#o###o######...........",
    "...........#####o#o#o#ooo#o#######o#o#o#############...........",
    "...........####o#o#ooooooooo#o#ooo#ooo#o#o#o#o#o####...........",
    "..........########o#o#o#ooo#####o#o#o#o#o############..........",
    "..........#####o#o#o#ooooooo#o###o#o#o#o#o###o#o#####..........",
    "..........######o#ooo#ooo#o#o###o#o#o#o#o############..........",
    "..........#####o#o#ooooooooooo##oo#ooo#ooo#o#o#o#####..........",
    "..........######o#ooo#o#ooo#o###o#o#o#o#o############..........",
    ".........######o#ooo#ooooooooo###o#o#o#o#o###o#o######.........",
    ".........#######o#o#o#ooo#o#o###o#o#o#o#o#######o#####.........",
    ".........######ooooooooooooooo##oo#ooo#ooo#o#o#o######.........",
    ".........#######o#o#o#o#ooo#o#o#o#o#o#o#o#o###########.........",
    ".........####o#o#ooooooooooo#o#o#o#o#o#o#o###o#o#o####.........",
    "........########ooo#o#ooo#o#o#o#o#o#o#o#o#o#####o######........",
    "........#####o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#o#####........",
    "........########ooo#ooo#o#o#o#o#o#o#o#o#o#o############........",
    "........#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........####o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o###o######........",
    ".......######o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#o#o######.......",
    ".......#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###########.......",
    ".......######o#ooo#ooooooooo#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".......#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#######.......",
    ".......####o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o####.......",
    ".......#######ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########.......",
    "......#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......######o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o########......",
    "......#####o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#####......",
    "......######o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o##########......",
    "......#####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.....",
    ".....######ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o######.....",
    ".....#######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###########.....",
    ".....####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....########ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....",
    "....#####o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#####....",
    "....########ooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "....#####o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######....",
    "...######o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######...",
    "...#######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "...######o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######...",
    "...####o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####...",
    "...#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    "..#####o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "..#####ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    "..#####o#ooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    ".######ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    ".####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#######ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.",
    "#######ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####",
    ".#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####.",
    ".##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo##########.",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o############..",
    "...######o####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##########...",
    "....############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "......##########oo#ooo#ooo#ooo#ooo#ooo#ooo#o#oo##########......",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o###o###########.......",
    "........###########o#o#o#o#o#o#o#o#o#o#o#o#o###########........",
    ".........###########o#o#o#o#o#o#o#o#o#o#o#o###########.........",
    "..........###########o#ooo#ooo#ooo#ooo#ooo###########..........",
    "............##########o#o#o#o#o#o#o#o###o##########............",
    ".............###########oo#o#o#o#o#o#oo###########.............",
    "..............######o#####o#o#o#o#o#o############..............",
    "...............###########oooo#ooo#oo###########...............",
    "................############o#o#o#o############................",
    "..................##########oo#o#oo##########..................",
    "...................###########o#o###########...................",
    "....................###########o###########....................",
    ".....................#####################.....................",
    "......................###################......................",
    "........................###############........................",
    ".........................#############.........................",
    "..........................###########..........................",
    "...........................#########...........................",
    "............................#######............................",
    "..............................###.............................."
  ] };

  const knot = { x: 31, y: -3, rows: [
    "................#######################.....................",
    ".......#########################################............",
    "....#################################################.......",
    "..#####################################################.....",
    ".########################################################...",
    ".#########################################################..",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#########.",
    "##########o#o#ooooooooooooooooooooooooo#o#o#o#o#o##########.",
    "#####o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o######",
    "######o#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#######",
    "#####ooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "#####o#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o######",
    "########ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###########",
    ".####o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    ".######o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..########o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#############..",
    "..#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######..",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...",
    "...######o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "....########ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###############....",
    "....#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####.....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############.....",
    ".....######o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o###############......",
    "......#####o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#####.......",
    ".......#########o#o#o#o#o#o#o#o#o#o#o###############........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "........##########o#o#o#o#o########################.........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........####################o#o#o#o############...........",
    "...........######o#o#o#ooo#ooo#o#o#o#o#o#o######............",
    "............###################################.............",
    ".............#################################..............",
    "..............###############################...............",
    "...............#############################................",
    ".................#########################..................",
    "...................#####################...................."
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,a=t*PI/30,sway=R(5*sin(a)+sin(2*a));
    paint(blade,0,0,(x,y,c)=>{
      const f=max(0,(y-27)/92);
      dot(x+R(2.25*sway*f*f),y,c);
    });
    paint(knot);
    return canvas;
  };
})();
return necktie_mono;
},
function(){
const sock_mono = (() => {
  // 靴下　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sock = { x: -3, y: 9, rows: [
    "........................................#########################.............................................................",
    "..............#####################################################...........................................................",
    "............########################################################..........................................................",
    "...........#########################################################..........................................................",
    "...........##########################################################.........................................................",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................................................",
    "..........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.........................................................",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................................................",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........................................................",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................................................",
    "..........#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.........................................................",
    "..........####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.........................................................",
    "..........#####o#ooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    "..........####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######.........................................................",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    ".........#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo######.........................................................",
    ".........######o#ooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    ".........#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#o######.........................................................",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    ".........#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo######.........................................................",
    ".........######o#ooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    ".........#####o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooo#o######.........................................................",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooo#o#####.........................................................",
    ".........#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo######.........................................................",
    ".........####o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o####..........................................................",
    ".........#####o#o#ooo#ooooooooooooooooooooooooo#o#o#o#o#o#ooo#o#####..........................................................",
    ".........####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####..........................................................",
    ".........#####o#o#o#o#o#o#o#o#ooooooooooooooooooooooooo#o#o#ooo#####..........................................................",
    ".........####o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooooo#o####..........................................................",
    ".........#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#ooo#o#####..........................................................",
    ".........####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####..........................................................",
    "........######o#ooo#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####..........................................................",
    "........#####o#ooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o####..........................................................",
    "........######o#o#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#####..........................................................",
    "........#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####..........................................................",
    "........######o#ooo#ooooooooooooooooooooooooooooooooo#o#o#o#o#o#####..........................................................",
    "........#####o#ooooooooooooooooooooooooooooooooooooooooo#ooooo#o####..........................................................",
    "........######o#o#ooo#ooooooooooooooooooooooooooooooooo#o#ooo#o#####..........................................................",
    "........#####o#ooooooooooooooooooooooooooooooooooooooooooooooo#o####..........................................................",
    "........######o#ooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#####..........................................................",
    "........#####o#ooooooooooooooooooooooooooooooooooooooooo#ooooo#o####..........................................................",
    "........####o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#####..........................................................",
    ".......#####oo#ooooooooooooooooooooooooooooooooooooooooooooooo######..........................................................",
    ".......#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#####..........................................................",
    ".......####o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o######..........................................................",
    "......######o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#####..........................................................",
    "......#####oooooooooooooooooooooooooooooooooooo####ooooooooooo#o####..........................................................",
    ".....#####o#o#o#ooo#ooooooooooooooooooooooooooooooo#######o#o#o######.........................................................",
    ".....######o#ooooooooooooooooooooooooooooooooooooooooooooo#####o#####.........................................................",
    ".....#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooo###o#o#o######.......................................................",
    "....#####o#ooooooooooooooooooooooooooooooooooooooooooo####oooo#ooo#######.....................................................",
    "....######o#ooo#ooo#oooooooooooooooooooooooooooooooo###oooo#ooo#o###########..................................................",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooo##oooooooooooo#o#o###########...............................................",
    "...#####o#o#o#ooo#ooooooooooooooooooooooooooooooooooooooooo###ooo#o#o############.............................................",
    "...#####oo#oooooooooooooooooooooooooooooooooooooooooooo#####oooooo#ooo##############..........................................",
    "...#####o#o###########o#o#ooooooooooooooooooooooooooo###ooooooo#ooo#o#o#o#############........................................",
    "..#####o#################ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#############.....................................",
    "..####o#######ooooooooo###o#o#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#############..................................",
    ".##########oooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo############................................",
    ".#####o###oooooooooooooooo##o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o############.............................",
    ".####o#o#ooooooo#ooo#oooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#############...........................",
    ".#####o#o#ooo#o#o#o#o#o#oooo##o#ooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#############........................",
    "#####o#oooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo###########......................",
    "######o#o#o#o#o#o#o#o#o#o#oooo##o#ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o############...................",
    "#####o#o#ooo#ooo#ooo#ooo#ooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o############................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#############..............",
    "####oo#ooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##ooo############............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####o#o#o###########..........",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooo#o#o#########.........",
    "####o#o#o#o#o#o#o#o#o#o#o#o#ooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#######........",
    "####oo#oooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#oo######.......",
    "######o#o#o#o#o#o#o#o#o#o#o#o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#o#o#o#######......",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#oooo##o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooo#######.....",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooooooooo#o#o#o#######....",
    ".######ooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooo######...",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#ooooooooooo#o#o#o######...",
    "..#####o#ooo#ooo#ooo#ooo#ooo#oooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooo######..",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooo#o#o#o#####..",
    "...#####oo#oooooooooooooooooooooo####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooo#o#####.",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooo#o#o######.",
    "....#######o#ooo#ooo#ooo#ooo#ooo#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooo#####.",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#oooooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooo#o#o####.",
    "......######oo#ooooooooooooooooooo###oooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooooooooooooooo#####",
    ".......#######o#o#o#o#o#o#o#o#o#o#####o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooo###ooo#o#o#o#ooooooooooo#o#o#####",
    "........#########o#o#ooo#ooo#ooo#####o#o#oooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooo######",
    ".........#########o#o#o#o#o#o#o#o###o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooooooooo####ooo#o#o#o#o#o#ooooooo#o#o#####",
    "...........##########o#ooo#oooooo###oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooo#####",
    ".............###########o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooooooooooooooooo####o#o#o#o#o#o#o#o#ooooo#o#o####.",
    "...............############o#o#o#ooo#o#o#o#o#o#o#o#o#oooooooooooooooooooooooooooooooooooooo####ooooooooooooooooooooooooo#####.",
    ".................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooo###ooo#o#o#o#o#o#o#o#o#ooo#o#o####.",
    "....................#############o#ooo#ooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo####oooooooooooooooooooooooooo#####.",
    ".......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..........................#############o#o#o#ooooo#o#o#o#o#o#o#o#oooooooooooooooooooooooo####ooooooooooooooooooooooooo#o####..",
    ".............................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "................................#############o#ooo#ooooooo#ooo#ooo#ooo#ooooooooooooooooo####oooooooooooooooooooooooooo#####...",
    "...................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo####oo#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "......................................#############o#o#o#ooooo#o#o#o#o#o#o#o#oooooooooo###oooooooooooooooooooooooooo#o####....",
    ".........................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####oo#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "............................................#############o#ooo#ooooooo#ooo#ooo#ooo#oo####ooooooooooooooooooooooooo#oo####.....",
    "...............................................#############o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "..................................................#############o#o#o#ooo#o#o#o#o#o#####ooooooooooooooooooooooooo#o######......",
    ".....................................................#############o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    "........................................................#############o#ooo#ooo#o#####ooooooooooooooooooooooooo#oo######.......",
    "...........................................................#############o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "..............................................................#############o#o#####o#o#o#o#ooooooooooooo#o#o#o#o#####.........",
    ".................................................................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "....................................................................###############ooo#ooo#ooo#ooo#ooo#ooo#ooo######..........",
    ".......................................................................###############o#o#o#o#o#o#o#o#o#o#o########...........",
    "..........................................................................###############o#o#o#o#o#o#o#o#o########............",
    ".............................................................................#################o#o#o#o###########..............",
    "................................................................................###############################...............",
    "...................................................................................##########################.................",
    ".......................................................................................####################...................",
    "...........................................................................................##############....................."
  ] };

  const rib = { x: 5, y: 5, rows: [
    ".....####################################################.....",
    "...########################################################...",
    "..##########################################################..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    ".####ooooo#ooooooooo#ooooooooo#ooooooooo#ooooooooo#ooooo#####.",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#o#####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    "#####o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#o####",
    "####o#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#oo####",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".############################################################.",
    "..##########################################################..",
    "...########################################################...",
    ".....####################################################....."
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

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const left = cx + dx + Math.round((part.x - cx) * sx);
    const top = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j + .5) * part.rows.length / h)];
      for (let i = 0; i < w; i++) dot(left + i, top + j, row[Math.floor((i + .5) * row.length / w)]);
    }
  }

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    const flex=pulse(t,3,14,18,30)+.4*pulse(t,29,33,36,45);
    const rise=R(3*flex),angle=R(4*flex);
    paint(sock,0,0,(x,y,c)=>dot(x,y-R(angle*max(0,x-48)/33),c));
    stretch(rib,36,28,1+flex*.1,1+rise*.075);
    return canvas;
  };
})();
return sock_mono;
},
function(){
const skirt_mono = (() => {
  // スカート　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const pleats = { x: -2, y: 16, rows: [
    "............................#####################################################################............................",
    "..........................#########################################################################..........................",
    ".........................###########################################################################.........................",
    ".........................###########################################################################.........................",
    "........................#############################################################################........................",
    "........................#############################################################################........................",
    ".......................###############################################################################.......................",
    ".......................###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###.......................",
    "......................#####++o+++o+####++o+++o+####++o+++o+####++o+++o+######++++++######o+++o+########......................",
    "......................#####+o+o+o+o####+o+o+o+o####+o+o+o+o####+o+o+o+o+o####+o+o+o+o#####o+o+o+o######......................",
    "......................#####o+o+o+o+####o+o+o+o+####o+o+o+o+####o+o+o+o+o#####++o+++o######+o+o+o#######......................",
    ".....................#####ooo+o+o+o###ooo+o+o+o###ooo+o+o+o###ooo+o+o+o+o#o##+o+o+o+o#o###o+o+o+o#o#####.....................",
    ".....................######+#o+++o+####o#o+++o+####o#o+++o+####o+o+++o++######++++++######+++o+++#######.....................",
    ".....................###o#o+o+o+o+####o+o+o+o+o#####o+o+o+o#####o+o+o+o+o#####o+o+o+o#####o+o+o+o###o###.....................",
    ".....................####o#o#o+o+o#####o#o+o+o+####o#o+o+o+####o+o+o+o+o######+o+++o#######o+o+o+#######.....................",
    "....................####ooooo#o+o+####o+o#o+o+o###ooo#o+o+o###ooo#o+o+o+o#o###o+o+o+o#o####+o+o+o#o#o####....................",
    "....................#####o+o#o+++o#####o#o+++o#####+#o+++o+####o+o+++o++######+++++++######++o+++o#######....................",
    "....................####ooo#ooo+o###o#o#ooo+o+####o+ooo+o+o#####ooo+o+o+o#####o+o+o+o###o##+o+o+o+##o####....................",
    "...................######o#o#o#o+####o+o#o#o+o#####o#o#o+o+####o+o#o+o+o#######o+++o+######o+o+o+o########...................",
    "...................#####o+ooo#o+o###ooooo#o+o+o###o+ooo+o+o###ooooo+o+o+o#o###o+o+o+o#o#o##+o+o+o+o#o#####...................",
    "...................######o#o#o#++####o+o#o#++o#####+#o#++o+####o+o#++o++#######++++++#######+o+++o+#######...................",
    "..................######o#ooo#o+o###ooo#o#o+o+####o+ooo+o+o#####ooo#o+o+o#####o#o+o+o+##o###o+o+o+o#o######..................",
    "..................#####o+o#o#o#o#####o#o#o#o+o#####o#o#o+o+####o+o#o+o+o#######o+++o++######+o+o+o+########..................",
    "..................####ooo#ooo#o+o###o+ooo#o+o+####ooo#o+o+o###ooooooo+o+o#o####oo+o+o+o#o###o+o+o+o+o#o####..................",
    "..................#####o#o#o#o++#####o#o#o#++######o#o#++o+####o+o#o+o++#######o++++++#######o+++o++########.................",
    ".................#####o+ooo#o#o#####o+ooo#o+o#####o#o#o+o+o#####ooo#o+o+o######oo+o+o+##o####+o+o+o+o#######.................",
    ".................######o#o#o#o+######o#o#o+o+######o#o#o+o+####o+o#o+o+o+######o#++o++#######o+o+o+o########.................",
    ".................###o+ooo#ooo+o#####o#ooo#o+o####oooo#o+o+o###ooooooo+o+o#o####oo+o+o+o#o####oo+o+o+o#o#o###.................",
    "................#####o+o#o#o#o+####o#o#o#o+++####o+o#o#++o+####o+o#o+o+++######o#++++++######o#++o+++########................",
    "................####ooooo#o#o+######ooo#o#o+o###ooo#o#o+o+o#####ooo#o+o+o###o##oo+o+o+o#o#####o+o+o+o###o####................",
    "................#####o#o#o#o+o#####o+o#o#o+o+####o+o#o#o+o+####o+o#o+o+o+######o#++o+++########o+o+o+########................",
    "................####o+ooo#ooo+o###ooooooo+o+o###ooooo#o+o+o###ooo#ooo+o+o#o#o##oo#o+o+o#o#o###ooo+o+o+o#o#####...............",
    "...............######o#o#o#++o#####o#o#o#o++#####o+o#o#++o+####o+o#o+o+++######o#o+++++########o+o+++o########...............",
    "...............#####ooo#o#o+o#####o#o#o#o+o+o###ooooo#o+o+o#####o#o#o+o+o###o###o#o+o+o#o#####o#o+o+o+##o#####...............",
    "...............####o#o#o#o#o+######o#o#o#o+o#####o#o#o#o+o+####o+o#o+o+o+########o+o+++o#######o#o+o+o+#######...............",
    "..............####ooo#ooo#o+o#o###o+o#ooo+o+o###ooooo#o+o+o###ooo#ooo+o+o#o#o###ooo+o+o+o#o####oooo+o+o#o#o####..............",
    "..............#####o#o#o#o+++######o#o#o+o++#####o#o#o#++o+####o+o#o+o+++########o#+++++#######o#o+++o+########..............",
    "..............####ooo#o#o#o+o#####ooo#o#o+o+o###ooooo#o+o+o#####o#o#o+o+o###o###ooo+o+o+o#######ooo+o+o#o######..............",
    "..............#####o#o#o#o+o#####o+o#o#o+o+o#####o#o#o+o+o#####o+o#o#o+o+########o#o+++o#######o#o#o+o+o########.............",
    ".............#####ooo#ooo+o+o###ooooo#ooo+o#o###o+ooo#o+o+o###ooo#ooo+o+o#o#o###o#o+o+o+o#o#o##oo#o+o+o+o#o#####.............",
    ".............####o+o#o#o+o++#####o#o#o#o+o+######o#o#o+++o#####o+o#o#o+++########o#++++++######+#o#o+o++########.............",
    ".............###ooo#o#o#o+o#o###ooo#o#o+o+o#o###o+o#o#o+o+######o#o#o+o+o###o###o#o#o+o+o###o###o#ooo+o+o###o####............",
    "............#####o#o#o#o+o+######o#o#o#o+o+######o#o#o+o+o#####o+o#o#o+o+########o#o+++o+########o#o+o+o+########............",
    "............####o+ooo#o+o+o#o###ooooo#o+o+o#o###o+ooo#o+o+o###ooo#ooo+o+o+o#o###o#ooo+o+o#o#o###o#ooo+o+o#o#o####............",
    "............###o#o#o#o#++o+######o#o#o#++o+######o#o#o+++o#####o+o#o#o+++o#######o#o+++++########o#o#o+++#########...........",
    "...........####oo#o#o#o+o+##o###ooo#o#o+o+o#####o#o#o#o+o+######o#o#o+o+o+##o#####ooo+o+o###o###o#o#ooo+o###o#####...........",
    "...........####o+o#o#o+o+o#######o#o#o+o+o#######o#o#o+o+o#####o+o#o#o+o+o#######o#o#++o+########o#o#o+o+o########...........",
    "...........##oooo#ooo#o+o+o#####o#ooo#o+o+o#####ooooo#o+o+o###ooo#ooo+o+o+o#o#####ooo+o+o+o#o#####ooooo+o+o#o#o###...........",
    "...........##o#o#o#o#o+++o#####o#o#o#o+++o#######o#o#o+++o#####o+o#o#o+++o#######o#o#+++++#######o#o#o#++o#########..........",
    "..........###oo+o#o#o+o+o+######o#o#o#o+o+######ooo#o#o+o+######o#o#o+o+o+##o#####ooo+o+o+##o####+o#o#o+o+o#o######..........",
    "..........#####o#o#o#o+o+######o#o#o#o+o+o#####o+o#o#o+o+o#####o+o#o#o+o+o#######o#o#++o++#######o#o#o+o+o+########..........",
    "..........##o#ooo#ooo+o+o#o###ooo#ooo#o+o+o###ooooooo#o+o+o###ooo#ooo+o+o+o#o#o###ooo+o+o+o#o#o###ooo#ooo+o#o#o#####.........",
    ".........##o#o#o#o#o+o+++######o#o#o#o+++o#####o+o#o#o+++o#####o+o#o#o+++o#######o#o#o++++#########o#o#o#o+#########.........",
    ".........#oo#oo#o#o#o+o+o#####ooo#o#o+o+o+######ooo#o+o+o+######o#o#o#o+o+##o#####o#o#o+o+o#o#####o#o#o+o+o+o###o###.........",
    ".........####o#o#o#o+o+o#######o#o#o#o+o+######o+o#o#o+o+o#####o+o#o#o+o+o#######+#o#o+o+++#######+o#o#o#o+o#########........",
    "........##o#ooooo#o+o+o+o#o###o+o#ooo+o+o#o###ooooooo+o+o+o###ooo#ooo#o+o+o#o#o###ooooo+o+o#o#o###ooo#ooooo+o#o#o####........",
    "........#o###o#o#o#++o++#######o#o#o#o+++######o#o#o#o+++o#####o+o#o#o+++o#########o#o+++++########o#o#o+o++#########........",
    ".......#oo##o#o#o#o+o+o+o####oo#o#o#o+o+o#######o#o#o+o+o+######o#o#o#o+o+##o#####o#ooo+o+o#o######+o#o#ooo+o###o#####.......",
    ".......####o#o#o#o+o+o+######o#o#o#o+o+o+######o#o#o#o+o+o#####o#o#o#o+o+o#########o#o#o+++########o#o#o#o#o+#########.......",
    ".......####oo#ooo#o+o+o#o####oooo#ooo+o+o#o###ooo#ooo+o+o+o###o+o#ooo#o+o+o#o#o###ooo#o+o+o+o#o#o##oo#ooo+o+o#o#o#o###.......",
    ".......####o#o#o#o+++o+######o+o#o#o+o+++######o#o#o#o+++o#####+#o#o#o+++o+########o#o#+++++#######o#o#o#o+++o########.......",
    ".......#####o#o#o+o+o+o#o###ooo#o#o#o+o+o#####o+o#o#o+o+o+#####+o#ooo#o+o+o#o#####o#o#o+o+o+o###o###o#o#o#o+o+##o######......",
    "......#####o#o#o#o+o+o#######o#o#o#o+o+o#######o#o#o#o+o+o#####o#o#o#o+o+o+########o#o#o+++o########+o#o#o+o+o#########......",
    "......####ooo#ooo+o+o+o#o###ooooo#o+o+o+o#o###o+o#ooo+o+o+o###o+o#ooo#o+o+o#o#o###ooo#ooo+o+o#o#o###o#ooo#o+o+o#o#o####......",
    "......###o#o#o#o+o+++o#######o#o#o#++o++#######o#o#o#o+++o#####+#o#o#o+++o+#######+o#o#o++++#########o#o#o#++o+#########.....",
    ".....####oo#o#o#o+o+o+##o###o+o#o#o+o+o+o#####ooo#o#o+o+o+#####+o#ooo#o+o+o#o#####o#o#o#o+o+o###o###o#o#o#o+o+o#o#######.....",
    ".....####o#o#o#o+o+o+########o#o#o#o+o+o#######o#o#o#o+o+o#####o#o#o#o+o+o+########o#o#o+++o+########o#o#o#o+o+#########.....",
    ".....###ooooo#o+o+o+o#o#o###o#ooo#o+o+o+o#####ooo#ooo+o+o#o###o+o#ooo#o+o+o#o#o####oo#ooo+o+o#o#o####+ooo#ooo+o#o#o#o####....",
    "....#####o#o#o#++o+++########o#o#o+++o++#######o#o#o#o+++######+#o#o#o+++o+########o#o#o#++++########o#o#o#o+o++#########....",
    "....####o#o#o#o+o+o+o#######o#o#o#o+o+o#o#####o#o#o#o+o+o######+o#o#o#o+o+o#o#######o#o#o+o+o###o####oo#o#o#o+o+o###o####....",
    "....###o#o#o#o+o+o+o#######o+o#o#o+o+o+########o#o#o+o+o+######o#o#o#o#o+o+########o#o#o#++o+########o+o#o#o#o+o#########....",
    "....###oo#ooo#o+o+o+o#o###ooo#ooo#o+o+o#o#####ooo#ooo+o+o#o###o+o#ooo#o+o+o#o#o#o##+o#ooo+o+o#o#o#o##oooo#ooo+o+o#o#o#####...",
    "...####o#o#o#o+++o++#######o#o#o#o+++o+######o+o#o#o+o+++######+#o#o#o#++o+########+#o#o#o++++#########o#o#o#o+++#########...",
    "...#####o#o#o+o+o+o+o#######o#o#o+o+o+o#o###ooo#o#o#o+o+o######+o#o#o#o+o+o#o###o##+o#o#o#o+o+##o#####o#o#o#o#o+o###o#####...",
    "...####o#o#o+o+o+o+########o#o#o#o+o+o+######o+o#o#o+o+o+######o#o#o#o#o+o+########o#o#o#o+o++#########o#o#o#o+o+##########..",
    "..####ooo#o+o+o+o+o#o#o###o+o#ooo+o+o+o#o###ooooo#ooo+o+o#o###o+o#ooo#o+o+o#o#o#o##+o#ooo#o+o+o#o#o###o+o#ooo+o+o+o#o#o####..",
    "..#####o#o+++o+++o+########o#o#o#o+++o+######o+o#o#o+o+++######+#o#o#o#++o+##########o#o#o++++########+o#o#++o+++o#########..",
    "..###oo#o+o+o+o+o+o#o#####o#o#o#o+o+o+##o###ooo#o#o#o+o+o######+o#o#o#o+o+o+o###o###o#o#o#o+o+##o#######o#o+o+o+o+##o######..",
    "..###o+o+o+o+o+o+o#########o#o#o+o+o+o#######o#o#o#o+o+o+######o#o#o#o#o+o+o#########o#o#o#o++#########o+o+o+o+o+o##########.",
    ".#####o+o+o+o+o+o+o#o####oooo#ooo+o+o+o#o###ooooo#ooo+o+o#o###o+o#ooo#o+o+o+o#o#o###o#ooo#o+o+o#o#o####+o+o+o+o+o+o#o#o#####.",
    ".####o#o#o#o#o#o#o#######o+o#o#++o+++o#######o#o#o#o+o+++######+#o#o#o#++o++########+o#o#++++++########o#o#o#o#o#o#o########.",
    ".###o+o+o+o+o+o+o###o####oo#o+o+o+o+o+##o###ooo#o#o#o+o+o######+o#o#o#o+o+o+o###o###o#o#o+o+o+o#o###o##+o+o+o+o+o+o#####o####",
    "#########################o#o+o+o+o+o+o#######o#o#o#o+o+o+######o#o#o#o#o+o+o########+o+o+++o+++##############################",
    "####o#o#o#o#o#o#o#o#o###ooo+o+o+o+o+o+o#o###o+ooo#o+o+o+o#o###o+o#ooo#o+o+o+o#o#o###o+o+o+o+o+o#o#o#o###o#o#o#o#o#o#o#o######",
    "#########################o+++o+++o+++########o#o#o+++o+++######+#o#o+o+++o++########+++++++++++#############################.",
    ".#######################ooo#ooo#ooo#ooo#####o+o+o+o+o+o+o######+o#o+o+o+o+o+o###o###ooo#ooo#ooo#oo##o#######################.",
    "..######################+o+o+o+o+o+o+########o+o+o+o+o+o+######o#o+o+o+o+o+o########+++o+++o+++############################..",
    "...#####################o#############o#o###o+o+o+o+o+o+o#o###o+o+o+o+o+o+o+o#o#################o#o#o####################....",
    ".......######################################o#o#o#o#o#o#o#####+#o#o#o#o#o#o#o#########################################......",
    "............############o###o###o###o#######o+o+o+o+o+o+#######+o+o+o+o+o+o+####o#######o###o###o#################...........",
    "..................#############################################o#############################################................",
    "......................######################o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#######################.....................",
    ".......................#############################################################################.........................",
    "...............................#########################################################..#########..........................",
    ".........................................#########################################...........................................",
    "..........................................###################.###################............................................",
    "...................................................#########..........#########.............................................."
  ] };

  const band = { x: 21, y: 9, rows: [
    "....#######################################################################....",
    "..###########################################################################..",
    ".#############################################################################.",
    ".#############################################################################.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo##oo#######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#############################################################################.",
    ".#############################################################################.",
    "..###########################################################################..",
    "....#######################################################################...."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R, sin, cos, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%54,a=t*PI/27;
    const phase=R(t*12/54)*PI/6;
    paint(pleats,0,0,(x,y,c)=>{
      const u=x+R(max(0,y-27)*sin(phase)/30);
      const v=y+R(4*sin(phase-u/20));
      if(c==='+'&&cos(a-x/19)>.73)c=shade(x,y,5);
      dot(u,v,c);
    });
    paint(band);
    return canvas;
  };
})();
return skirt_mono;
}
]);
