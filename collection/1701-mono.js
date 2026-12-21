window.pixelBatch("1701-mono",[
function(){
const dressshirt_mono = (() => {
  // ワイシャツ　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shirt = { x: 0, y: 1, rows: [
    "...........................................###################################...........................................",
    "..........................................#####################################..........................................",
    ".........................................#######################################.........................................",
    "........................................#######o###o###o###o###o###o###o###o#####........................................",
    ".......................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................",
    "......................................#####o###o#o#ooo#ooo#ooo#ooo#ooo#o#o###o#####......................................",
    "......................................####ooo###ooooooooooooooooooooooooo###ooo####......................................",
    ".....................................####ooo#o###o#o#o#o#o#o#o#o#o#o#o#o###o#oo#####.....................................",
    "....................................#####oooooo###ooo#o#o#o#o#o#o#o#ooo###oooooo#####....................................",
    "...................................#####oooooooo###o#o#o#o#o#o#o#o#o#o###oooooooo#####...................................",
    ".................................######oooooooooo###o#o#o#o#o#o#o#o#o###ooooooooo#######.................................",
    "...............................########o#ooo#ooo#o#####o###o###o###o###o#ooo#ooo#o########...............................",
    ".............................#########ooooooooooooo###o#o#o#o#o#o#o###ooooooooooooo#########.............................",
    "..........................###########ooooooooooo#ooo###o#o#o#o#o#o###ooo#oooooooooo############..........................",
    "........................##########o###oooooooooooooo####o#o#o#o#o####oooooooooooooo###o##########........................",
    ".......................#########oooo##oo#ooo#ooo#o#o#######o###o#####o#o#ooo#ooo#oo##oooo#########.......................",
    "......................########oooooo##oooooooooooooooo####o#o#o####oo#oooooooooooo###oooooo########......................",
    ".....................#######oooooooo###ooooooooooooo#oo####o#o####oo#ooooooooooooo###o#oooooo#######.....................",
    "....................#####oooooooooooo##ooooooooooooooooo####o####ooooooooooooooooo##ooooooooooo######....................",
    "...................#######ooooooooooo##o#ooo#ooo#ooo#o#o#########o#o#ooo#ooo#ooo#####o#o#o#o#oo#######...................",
    "..................#########oooooooooo###oooooooooooooooooo##o##oo#ooooooooooooooo###ooooooooooo########..................",
    ".................##########ooooooooooo##oooooooooooooooo#oo###oo#oooooooooooooooo##ooo#ooo#ooo##########.................",
    "................######oo###ooooooooooo##ooooooooooooooooooo##ooooooooooooooooooo###ooooooooooo####o######................",
    "................#####ooo####oooooooooo###ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o###o#o#####................",
    "...............#####oooo###oooooooooooo##ooooooooooooooooo#####ooooooooooooooooo##ooooooooooo####oooo#####...............",
    "..............######ooooo##oooooooooooo##ooooooo#o#o#o#o#########o#o#o#o#oooooo###oooo#ooo#oo####o#oo######..............",
    "..............#####oooooo##oooooooooooo###oooooooooooo######o######oooooooooooo###ooooooooooo###oooooo#####..............",
    ".............#####oo#ooo###o#ooooooooooo##oo#o#o#ooo#######o#########ooo#o#o#oo##ooo#o#o#o#oo####o#o#o######.............",
    ".............#####ooooooo##ooooooooooooo##oooooooo##########o##########ooooooo###ooooooooooo####ooooooo#####.............",
    ".............####ooooooooo#ooooooooooooo###o#ooo#####ooooo######oooo#####ooo#o###ooooo#ooo#o####oo#ooo#o####.............",
    "............#####ooooooooo#oooooooooooooo##ooo#####oooo#ooo####ooooooo#####ooo##oooooooooooo####oooooooo#####............",
    "............#####ooo#ooo#o#o#o#oooooooooo########ooooooo#oo###oo#ooooooo########oooooo#o#o#o###o#o#o#o#o#####............",
    "...........#####oooooooooo##oooooooooooooo#####oooooooo#oo#####oo#oooooooo#####ooooooooooooo###oooooooooo#####...........",
    "...........####ooooooooooo##oo#oooooooooooo##ooooooooooooo#####ooooooooooooo##oooooooo#ooo#o###ooo#ooo#ooo####...........",
    "..........#####ooooooooooo##ooooooooooooooooooooooooooo#oo#####oooooooooooooooooooooooooooo####ooooooooooo#####..........",
    "..........#####o#ooo#ooo#o###o#o#ooooooooooooooooooooooo#oo###oo#ooooooooooooooooooooo#o#o#####o#o#o#o#o#o#####..........",
    "..........####oooooooooooo##ooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooo####oooooooooooo####..........",
    ".........#####oooooooooooo##oo#ooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#####ooo#ooo#ooo######.........",
    ".........#####oooooooooooo##ooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooo#####ooooooooooo#####.........",
    ".........####ooo#ooo#ooo#o###o#o#ooooooooooooooooooooooo#ooo#ooo#oooo##################o#oo####o#o#o#o#o#o#o####.........",
    ".........####ooooooooooooo##ooooooooooooooooooooooooooo#ooooooooo#oo#ooooooooooooooooo##ooo####oo#oooooooooo####.........",
    "........#####ooooooooooooo##oo#ooooooooooooooooooooooooooo#ooo#ooooo#ooooooooooooooooo##ooo####ooo#ooo#ooo#o#####........",
    "........#####ooooooooooooo###oooooooooooooooooooooooooo#oooooooooooo#ooooooooooooooooo##ooo####ooooooooooooo#####........",
    "........#####ooo#ooo#ooo#o###o#o#ooooooooooooooooooooooo#ooo#ooo#ooo###o###o###o###o#####oo####o#o#o#o#o#o#o#####........",
    "........####ooooooooo#oooo###oooooooooooooooooooooooooo#ooooooooo#oo##o#o#o#o#o#o#o#o###ooo####oooooooooooooo####........",
    ".......#####oooooooo#ooooo###o#ooooooooooooooooooooooooooo#####ooooo#ooooooooooooooooo##ooo####ooo#o#o#ooo#oo#####.......",
    ".......####ooooooooooooooo###oooooooooooooooooooooooooo#oo#####ooooo#ooooooooo#ooooooo##ooo#####ooooooooooooo#####.......",
    ".......####o#ooo#ooo#ooo#####o#o#ooooooooooooooooooooooo#o#####o#ooo#ooo#ooo#####ooo#o###oo####o#o#o#o#o#o#o#o####.......",
    ".......####oooooooooooooo####oooooooooooooooooooooooooo#oo#####oo#oo#ooooooo#####ooooo##ooo####ooooooooooooooo####.......",
    "......#####ooooooooooooo#####o#ooooooooooooooooooooooooooo#####ooooo#oooooooo###oooooo##ooo####o#o#ooo#ooo#ooo#####......",
    "......#####oooooooooooooo####oooooooooooooooooooooooooo#oooooooooooo#ooooooooo#ooooooo##ooo#####oooooooooooooo#####......",
    "......####oo#ooo#ooo#ooo#####o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###oo####o#o#o#o#o#o#o#o#####......",
    "......####ooooooooooooooo###ooooooooooooooooooooooooooo#ooooooooo#oo#ooooooooooooooooo##ooo####oo#ooooooooooooo####......",
    "......####oooooooooooooo####oo#ooooooooooooooooooooooooooo#ooo#ooooo#ooooooooooooooooo##ooo####o#o#ooo#ooo#ooo#####......",
    ".....#####ooooooooooooo#o###ooooooooooooooooooooooooooo#oooooooooooo#ooooooooooooooooo##oooo####ooooooooooooooo#####.....",
    ".....#####oo#ooo#ooo#o#o####oo#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###ooo###o#o#o#o#o#o#o#o######.....",
    ".....####oooooooooooooooo###ooooooooooooooooooooooooooo#ooooooooo#oo#ooooooooooooooooo##oooo###oo#ooooooooooo#o#####.....",
    ".....####ooo#ooooooooo#o####oo#ooooooooooooooooooooooooooo#ooo#oooooo##oooooooooooooo##ooo#o###o#o#ooo#ooo#o#o#o####.....",
    ".....####oooooooooooooo#o###ooooooooooooooooooooooooooo#oooooooooooooo###oooooooooo###oooooo####ooo#oooooooooooo####.....",
    "....#####ooo#ooo#ooo#o#o####oo#o#ooooooooooooooooooooooo#oo###oo#ooooooo###o#ooo#o##oo#o#o#o###o#o#o#o#o#o#o#o#o#####....",
    "....#####oooooooo#ooo#oo####ooooooooooooooooooooooooooo#oo#####oo#oooooooo###ooo###ooooooooo####o#ooooooo#oooooo#####....",
    "....####oooooooooo#ooo#o####oo#ooooooooooooooooooooooooooo#####ooooooooooooo#####ooooo#ooo#o#####o#ooo#ooo#ooo#o#####....",
    "....####ooooooooooooooo#####ooooooo#ooooooooooooooooooo#oo#####oooooooooooooo###oooooooooooo####ooo#ooooooooooooo####....",
    "....#####ooo#ooo#ooo#o#o#####o#o#ooo#ooooooooooooooooooo#oo###oo#ooooooooooooooooooooo#o#o#o#####o#o#o#o#o#o#o#o#####....",
    "...#####ooooooooooooo#oo####ooooooooo#ooooooooooooooooo#ooooooooo#oooooooooooooooooooooooooo####o#ooooooooooooooo#####...",
    "...#####oooooooooooo#o#o###ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#o#####o#o#o#ooo#ooo#oo#####...",
    "...####oooooooooooooooo####oooooooooooo#ooooooooooooooo#oooooooooooooooooooooooooooooooooooo####ooo#ooooooooooooo#####...",
    "...####o#ooo#o#o#ooo#o#o###o#o#o#o#ooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooooo#o#o#oo####o#o#o#o#o#o#o#o#o####...",
    "...####oooooooooooooo#oo###oooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooooo###o#ooooooo#oooooooo####...",
    "..#####ooooooooo#ooo#o#o###ooo#ooo#ooooo#ooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#oo####o#o#o#o#o#ooo#ooo#####..",
    "..#####oooooooooooooooo####oooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooo###ooo#ooo#oooooooooo#####..",
    "..####oo#ooo#ooo#o#o#o#####o#o#o#o#o#o#ooo#ooooooooooooo#ooo#ooo#ooooooooooooooooooooo#o#o#oo####o#o#o#o#o#o#o#o#o#####..",
    "..####ooooooooooo#ooo#o####oooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooooo#####ooo#ooooooooooooo####..",
    "..####oooooooooooo#o#o#####ooo#ooo#ooooo#ooooooooooooooooo#####ooooooooooooooooooooooo#ooo#oo####o#o#o#ooo#ooo#ooo#####..",
    "..####ooooooooooooo#ooo####oooooooooooooooooooooooooooo#oo#####oooooooooooooooooooooooooooooo####oo#ooooooooooooooo####..",
    "..####oo#ooo#ooo#o#o#o#####o#o#o#o#o#ooooooo#ooooooooooo#o#####o#ooooooooooooooooooooo#o#o#oo####o#o#o#o#o#o#o#o#o#####..",
    ".#####ooooooooooooooo#o####oooooooooooooooooo#ooooooooo#oo#####oo#oooooooooooooooooooooooooooo####ooo#ooooooooooooo#####.",
    ".#####oooo#ooooooo#o#o####oooo#ooo#ooo#ooooooooooooooooooo#####ooooooooooooooooooooooo#ooo#ooo###o#o#o#ooo#ooo#ooo######.",
    ".#####ooooo#ooooooo#ooo###ooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooo#oooooooo###oo#ooo#ooooooooooo#####.",
    ".#####oo#ooo#ooo#o#o#o####oo#o#o#ooo#o#ooooooooooooooooo#ooo#ooo#ooooooooooooooooooo###o#o#o#o###o#o#o#o#o#o#o#o#o######.",
    ".####oooooooooooo#ooo#o###ooooooooooooooooooooooooooooo#ooooooooo#oooooooooooooooooooooooooooo####ooo#ooo#ooooooooo#####.",
    ".####ooooooooooo#o#o#o####oooo#ooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#ooo#####o#o#o#o#ooo#ooo#o####.",
    ".####oooooooooooooo#ooo###ooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#oooooooooo####o#ooo#oooooooooooo####.",
    ".####ooo#ooo#ooo#o#o#o####oo#o#o#ooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####.",
    ".#######ooooooooo#ooo#####ooooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooo#oooooooooooo####ooo#ooo#ooooooo#######.",
    "#############ooo#o#o#o#####ooo#ooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#oooo####o#o#o#o#o#############",
    "#################oo#oo####ooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooo###o#ooo##################",
    "#####o#o#o#################o#o#o#ooooooooooooooooooooooo#oo###oo#ooooooooooooooo#o#o#o#o#o#o#oo################o#o#o#####",
    "#####oooooooooo###########ooooooooooooooooooooooooooooo#oo#####oo#ooooooooooooo#ooooooooooooooo###########oooooooooo#####",
    "#####o#ooo#ooo#ooo#o#######ooo#ooooooooooooooooooooooooooo#####ooooooooooooooooooo#ooo#ooo#oooo######o#ooo#ooo#ooo#o#####",
    "#####ooooooooooooooooo###oooooooooooooooooooooooooooooo#oo#####oooooooooooooooooooooooooooooooo####ooooooooooooooooo#####",
    "#####o#o#ooooo#o#o#o#o###o#o#o#ooooooooooooooooooooooooo#oo###oo#ooooooooooooooo#o#o#o#o#o#o#oo####o#o#o#o#ooooo#o#o#####",
    ".####ooooooooooooooooo###oooooooooooooooooooooooooooooo#ooooooooo#ooooooooooooooooooooooooooooo####ooooooooooooooooo####.",
    ".###oo#ooo#ooo#ooo#ooo###o#ooo#ooooooooooooooooooooooooooo#ooo#ooooooooooooooooooo#ooo#ooo#oooo####ooo#ooo#ooo#ooo#o####.",
    ".###oooooooooooooooooo###oooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooo###.",
    ".####o#o#o#o#o#o###o#o###o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooooooooooooo#ooooo#o#o#o#o#ooo###o#o###o#o#o#o#o#o####.",
    ".###ooooooooooo#oo##o####oooooooooooooooooooooooooooooo#ooooooooo#oooooooooooooooooooooooooooooo###oo#oo##ooooooooooo###.",
    "####oo#ooo#ooo##oo##o####o#ooo#ooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooo#ooo#ooooo###oo#oo###ooo#ooo#oo####",
    "####ooooooooooo#####o####oooooooooooooooooooooooooooooo#oooooooooooooooooooooooooooooooooooooooo####o#####ooooooooooo####",
    "#####o#o#o#o#o#o###o#####o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooooooooooooooooooo#o#o#o#o#ooo#####o###o#o#o#o#o#o#####",
    "###oooooooooooooooooo####oooooooooooooooooooooooooooooo#ooooooooo#oooooooooooooooooooooooooooooo####ooooooooooooooooo####",
    ".#######oo#ooo#ooo#oo####o#ooo#ooooooooooooooooooooooooooo#####ooooooooooooooooooo#ooo#ooo#ooooo####oo#ooo#ooo#oo#######.",
    "..##########ooooooooo###ooooooo#ooooooooooooooooooooooo#oo#####ooooooooooooooooooooooooooooooooo####oooooooo###########..",
    "...##############o#o#####o#o#o#o#ooooooooooooooooooooooo#o#####o#ooooooooooooooooo#o#o#o#ooooooo#####o#o##############...",
    "......##################ooooooooooo#ooooooooooooooooooo#oo#####oo#ooooooooooooooooo#o#ooooooooo####################......",
    "..........################oooo#ooo#o#o#ooooooooooooooooooo#####ooooooooooooooooo#o#ooo#oooooooo################..........",
    "...............############oooooooooooo#ooooooooooooooo#ooooooooooooooooooo#oooooooooooooooooo############...............",
    "...................###.#####oooooo#o#ooooo#o#ooooooooooo#ooo#ooo#ooo#o#o#ooooooo#o#ooooooooo######.###...................",
    ".......................#######ooooooooooooooooo#o#o#o#o#ooooooooo#o#ooooooooooooooooooooooo######........................",
    "........................########oooooooooooooooooooooooooo#ooo#oooooooooooooooooooooooooo#######.........................",
    "..........................########ooooooooooooooooooooo#oooooooooooooooooooooooooooooo#########..........................",
    "...........................##########ooooooooooooooooooo#ooo#ooo#oooooooooooooooooo###########...........................",
    ".............................############ooooooooooooooooooooooooooooooooooooooo############.............................",
    "..............................################oooooooooooooooooooooooooooo################...............................",
    "................................########################################################.................................",
    "...................................##################################################....................................",
    ".......................................###########################################.......................................",
    "...........................................##################################............................................",
    "..................................................####################..................................................."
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

  const { round:R, sin, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,puff=pulse(t,2,15,18,40);
    paint(shirt,0,0,(x,y,c)=>{
      const u=x-60;
      const lift=R(puff*sin(u/11.7-t/6)*(abs(u)<35?4.7:3.5));
      if(y<=65||y<=65-lift)dot(x,y,c);
      if(y>65)dot(x,y-lift,c);
    });
    return canvas;
  };
})();
return dressshirt_mono;
},
function(){
const hoodie_mono = (() => {
  // パーカー　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const jersey = { x: -1, y: 19, rows: [
    "..............................#######.................................................#######..............................",
    "...........................#############...........................................#############...........................",
    ".........................#################.......................................#################.........................",
    ".......................####################.....................................####################.......................",
    "......................#####################.....................................#####################......................",
    "....................##########o#o#o#o#o#############################################o#o#o#o#o##########....................",
    "...................########ooo#oo##########################################################o#o#o########...................",
    "..................########o#o#o#############################################################o#o#o########..................",
    ".................######o#ooo#oo##############################################################o#o#o#o######.................",
    "................######o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o######................",
    "................#####o#ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#####................",
    "...............#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####...............",
    "..............#####o#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#####..............",
    "..............######o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o######..............",
    ".............######ooooooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#ooo#o######.............",
    ".............#####o#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo#o#####.............",
    "............#####ooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#ooooo#o#####............",
    "............####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o####............",
    "...........#####oo#ooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#ooo#o######...........",
    "...........#####o#o#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo#o#o#####...........",
    "..........#####o#ooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####o#o#o#ooooo#o#####..........",
    "..........####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####..........",
    ".........######ooooooo#ooo#oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#o#ooooo#o######.........",
    ".........#####o#ooo#ooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#ooo#ooo#o#####.........",
    ".........####ooooooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#o#o#ooooooo#o####.........",
    "........######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o######........",
    "........#####o#ooooooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####o#o#o#ooooooo#o#####........",
    "........####o#o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#ooo#o#o####........",
    ".......######ooooooooooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#o#o#ooooooo#o######.......",
    ".......#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#####.......",
    ".......#####oooooooooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o#o#o#ooooooooo######.......",
    ".......#####o#o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o#o#o#ooo#o#o#####.......",
    ".......####o#ooooooo#ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o#o#o#o#ooooooo#o####.......",
    "......######o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#######o#o#o#o#o#o#o######......",
    "......#####ooooooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o#o#o#o#ooooooo#o#####......",
    "......######ooo#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o#o#o#ooo#ooo######......",
    "......####oo#ooooooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o#o#o#o#ooooooo#o#####......",
    "......####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#######o#o#o#o#o#o#o#o####......",
    "......#####ooooooooooo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o#o#ooooooo#o#####......",
    ".....#####o#ooo#ooo#o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o#o#o#ooo#ooo#o#####.....",
    ".....#####oooooooooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#ooooooo######.....",
    ".....#####o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###########o#o#o#o#o#o#o#####.....",
    ".....####o#ooooooo#ooo#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o#o#o#ooooooo######.....",
    ".....#####o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o#####o#o#o#o#o#ooo#o#####.....",
    ".....####ooooooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#ooooo#o####.....",
    "....######o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########o#o#o#o#o#o######....",
    "....#####o#ooo#ooo#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#oo####o#o#o#o#o#o#ooo#o#####....",
    "....######o#ooo#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#####o###o#o#o#ooo#o######....",
    "....#####ooooooo#ooo#o#o#o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooo#o#####....",
    "....####o#o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o#########o#o#o#o#o#o#o####....",
    "....####oo#ooo#ooo#ooo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#oo####o#o#o#o#o#o#o#o#o#####....",
    "...#####o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o#####o###o#o#o#o#o#o#o#####...",
    "...######ooo#ooo#ooo#o#o#######o#ooo#ooo#ooo#o###############################ooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######...",
    "...#####o#o#o#o#o#o#########o###o#o#o#o#o#o#o#################################o#o#######o###o###########o#o#o#o#o#o#####...",
    "...####ooo#ooo#ooo#ooo#o#####o###o#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o#o#o#oo####o#o#o#o#o#o#o#o#o######...",
    "...#####o#o#o#o#o#o#o#o#####o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o#o#####o###o#o#o#o#o#o#o#####...",
    "...####o#ooo#ooo#ooo#o#o#####o#o##oo#ooo#ooo####ooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####...",
    "...#####o#o###o#o#o#########o###o###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o###o###########o#o#o###o#o#####...",
    "..#####ooo#o###ooo#o#o#o#####o#o#o##oo#ooo#o####oo#o#o#o#o#o#o#o#o#o#o#o#oo####ooo#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#####..",
    "..######o#o#o#####o###o#####o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o#######o###o#o#####o#o#o######..",
    "..####oo#ooooooo###o#o#o#####o#o#o#o##oo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####ooo#o#o#o#o#o#####o#o#o###o#ooo#o#o#####..",
    "..####o#o#o#o#o#o###########o###o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###o###o#############o#o#o#o#o#o####..",
    "..#####ooo#ooo#ooo#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#ooo#o#o#o#o#####..",
    ".#####o#o#o#o#o#o#o###o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o###o###o#o#o#o#o#o#####.",
    ".#####oo#ooo#ooo#o#o#o#o#####o#o#o#o#o#o######oo#ooo#ooo#ooo#ooo#ooo#ooo#oooo#####oo#o#o#o#o#oo####o#o#o#o#o#o#o#o#o######.",
    ".#####o#o#o#o#o#o###########o###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o#o###########o#o#o#o#o#o#####.",
    ".####o#ooo#ooo#ooo#o#o#o#####o#o#o#o#o######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo######o#o#o#o#o#####o#o#o#o#o#o#o#o#o######.",
    ".#####o#o#o#o#o#o#o###o#####o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o#######o###o#o#o#o#o#o#####.",
    ".####ooo#ooo#ooo#o#o#o#o###o#o#o#o#########ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#########o#o#oo####o#o#o#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#############o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#############o#o#o#o#o######",
    "#####o#ooo#ooo#o#o#o#o#o###o#o#o########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo########ooo#####o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#o#o###o###o#####o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#######o###o#o#o#o#o#o######",
    "#####ooo#ooo#ooo#o#o#o#####o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo#####o#ooo###o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o###############o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#############o#o#o#o#o#o####",
    "####oo#######o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o###o#o#o#o#o#o#######o#####",
    "######################o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o############################",
    "###########################o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oo#ooo###########################",
    "##########################o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o############################",
    "#######o#o#o#o#o###########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o###########o#o#o#o#o#######",
    "######o###o###o###o###o###o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#######o###o###o###o########",
    "#######o#o#o#o#o#o#o#o####oo#o#o#o#######################################################ooo#ooo#####o#o#o#o#o#o#o#o#######",
    ".#######o###o###o###o#######o###o###o#o#############################################o###o#o#o#o#####o###o###o###o###o#####.",
    ".######o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#o###########################ooo#ooo#ooo#ooo#ooo#o#####o#o#o#o#o#o#o#o######.",
    ".#####o###o###o###o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o###o###o#######.",
    ".######o#o#o#o#o#o#o#o#####o#o#o###########################################################o#ooo####oo#ooo#ooo#ooo#o######.",
    ".#######o#o#o#o#o#o#o#o#####o#################################################################o#####o###o###o###o###o#####.",
    ".######o#ooo#ooo#ooo#ooo####o####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###ooo#ooo#ooo#ooo#o######.",
    ".#####o###o###o###o###o#####o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#######.",
    ".####o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o######.",
    "..##########o###o###o###o###########################################################################o###o###o############..",
    "..#################o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#################..",
    "...###########################o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#############################...",
    ".....##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########################.....",
    ".........#########################################################################################################.........",
    "...............################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...............",
    "......................####..######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####..####......................",
    ".............................#################################################################.............................",
    "..............................###############################################################..............................",
    "................................###########################################################................................",
    ".........................................###########################################.......................................",
    "................................................############################..............................................."
  ] };

  const hood = { x: 17, y: 1, rows: [
    "............................################################...........................",
    "........................#######################################........................",
    ".....................############################################......................",
    "...................################################################....................",
    "..................###############o#o#o#o#o#o#o#o#o#o#o###############..................",
    "................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.................",
    "...............########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########...............",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..............",
    ".............######o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o######.............",
    "............######o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "...........######o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".........######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........######o#o#o#o#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "........#####o#ooooooooooooooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#####........",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".......######o#ooooooooooo#ooooooooooooo#o###ooooooooooooooo#o#o#o#o#o#o#o######.......",
    "......######o#ooo#ooo#o#o#ooo#ooo#####################ooo#ooo#o#o#o#o#o#o#o#####.......",
    "......#####ooo#ooooooo#oooooo##o###o###################o#ooooooooo#ooo#ooo#o#####......",
    ".....#####o#o#o#o#o#o#o#o#o#################################o#o#o#o#o#o#o#o#o####......",
    ".....####o#o#oooooooooooo####o###############################ooooo#o#o#o#o#o######.....",
    "....######o#o#ooo#ooo#o########################################oo#ooo#o#o#o#o#####.....",
    "....####oo#ooooooooooo#o#######################################o#ooooo#ooo#ooo#####....",
    "...#####o#o#o#o#o#o#o#############################################o#o#o#o#o#o######....",
    "...######o#oooooooo##o###############o###o###o###o###o###########o#ooooo#o#o#o#####....",
    "...#####o#ooo#ooo#o#################################################o#o#o#o#o#o#####...",
    "..#####ooooooo#ooo#o###########o###o###o###o###o###o###o###o#######ooooooo#ooo#o####...",
    "..######o#o#o#o#o#####################################################o#o#o#o#o######..",
    "..#####o#ooo#oooo############o###o###o###o###o###o###o###o###o#######ooooo#o#o#o#####..",
    "..####o#o#o#o#oo######################################################ooo#o#o#o#o####..",
    ".######ooo#ooooo###########o###o###o###o###o###o###o###o###o###o#######ooo#ooo#oo#####.",
    ".#####o#o#o#o#o#########################################################o#o#o#o#o#####.",
    ".####o#o#o#o#o###########o###o###o###o###o###o###o###o###o###o###o######o##o#o#o#o####.",
    ".#####o#o#o#o#############################################################o#o#o#o######",
    ".####o#o###ooo#########o###o###o###o###o###o###o###o###o###o###o###o#####ooooo#ooo#####",
    "######o#####o#o#########################################################o#o#o#o#o######",
    "#####o#o#####o#o#####o###o###o###o###o###o###o###o###o###o###o###o#####ooo#o#o#o#o#####",
    "####o#o#o#####o#o#####################################################ooo#o#o#o#o#####.",
    "#####o#ooo######oo#####o###o###o###o###o###o###o###o###o###o###o####oo#ooo#ooo#oo#####.",
    ".#####o#o#o#######o#################################################o#o#o#o#o#o######..",
    ".######o#o#o#o###########o###o###o###o###o###o###o###o###o###o###oo##o#o#o#o#o######...",
    "..######o#o#o#o################################################oo#o#o#o#o#o#o######....",
    "..######oo#ooo#oo##########o###o###o###o###o###o###o###o###o#ooo#o#ooo#ooo#oo######....",
    "...#######o#o#o#o#o###########o#o#####################o#o###o###o#o#o#o#o#o#######.....",
    "....#######o#o#o#o#o#########ooooo###o###o###o###o###ooooo###o#o#o#o#o#o#o#######......",
    ".....#########o#o#o#o#########ooo#####################ooo###o#o#o#o#o#o#o#######.......",
    ".......########ooo#ooo#o#######o#######o###o###o#######o###ooo#ooo#ooo#########........",
    "........########o#o#o#o#o#########################o#o#####o#o#o#o#o#o########..........",
    ".........##########o#o#o#o#o##################oooo###o###o#o#o#o#o#o########...........",
    "...........#########o#o#o#o#o#############ooo#o#o#o#o#o#o#o#o#o#o##########............",
    ".............##########ooo#ooo#o########ooo#oo#ooo#ooo#ooo#ooo###########..............",
    "...............###########o#o#o#o#o#######o#o#o#o#o#o#o#o#o############................",
    ".................##########o#o#o#o#o#########o#o#o#o#o#o#o###########..................",
    "...................###########o#o#o#o#o#########o#o#o##############....................",
    ".....................##############ooo#oo#######oo###############......................",
    ".......................###############o#o#o###################.........................",
    "..........................#################################............................",
    ".............................###########################...............................",
    "................................#####################..................................",
    "....................................#############......................................",
    "........................................######........................................."
  ] };

  const cord = { x: -3, y: 0, rows: [
    "..###..",
    ".##o##.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#ooo#.",
    ".#####.",
    "#######",
    "##o#o##",
    "##ooo##",
    "##ooo##",
    "##ooo##",
    "#######",
    ".#####."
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
    const t=frame%54,breathe=pulse(t,2,17,23,41);
    paint(jersey);
    stretch(hood,60,50,1+.06*breathe,1+.08*breathe);
    for(const side of [-1,1]){
      const sway=sin((t-side*3)*PI/18);
      paint(cord,0,0,(x,y,c)=>dot(60+12*side+x+R(sway*y*.24),45+y-R(2*breathe),c));
    }
    return canvas;
  };
})();
return hoodie_mono;
},
function(){
const dress_mono = (() => {
  // ワンピース　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const frock = { x: 3, y: 1, rows: [
    ".........................................##.............................##.........................................",
    ".......................................######.........................######.......................................",
    "......................................#########.....................#########......................................",
    ".....................................###########...................###########.....................................",
    "...........................#######.##############.................##############.#######...........................",
    "......................############################...............############################......................",
    "....................########################o#######...........#######o########################....................",
    "..................####################o###ooooo##########.##########ooooo###o####################..................",
    "................#####################o#o##oooooo###################oooooo##ooo#####################................",
    "...............###########o#o#######o#o##oooooooo#################oooooooo##o#o#######o#o###########...............",
    ".............########oooooooo#####oooooo##oooooooo###############oooooooo##oooooo#####oooooooo########.............",
    "............########o#o#o#o#o#####o#o#o###ooooooooo############oooooooooo###o#o#o#####o#o#o#o#o########............",
    "...........########ooo#ooo#o###ooo#ooo#o###ooooooooo##########oooooooooo###ooo#ooo#####ooo#ooo#oo#######...........",
    "..........######o#o#o#o#o#o#####o#o#o#o#o##ooooooooooo######oooooooooooo##o#o#o#o#o#####o#o#o#o#o#o######..........",
    "..........#####ooooo#o#ooooo####ooooooooo###oooooooooooooooooooooooooo####ooooooooo####ooooo#o#ooooo#####..........",
    ".........#####o#o#o#o#o#o#o#####o#o#o#o#o####ooooooooooooooooooooooooo####o#o#o#o#o#####o#o#o#o#o#o#o#####.........",
    "........#####o#ooo#o#o#ooo#o####oo#ooo#ooo####oooooooooooooooooooooo####oo#ooo#ooo#####ooo#o#o#ooo#ooo#####........",
    "........######o#o#o#o#o#o#o#####o#o#o#o#o#o#####ooooooooooooooooooo#####o#o#o#o#o#o###o#o#o#o#o#o#o#o######........",
    ".......#####oooooo#o#o#o#oooo###ooooooooooooo####oooooooooooooooo####oooooooooooooo###oooo#o#o#o#oooooo#####.......",
    ".......#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####oooooooooooo#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####.......",
    "......#####ooo#o#o#o#o#o#o#oo###oo#ooo#ooo#ooo#o#####oooooooo######ooo#ooo#ooo#ooo#####ooooo#o#o#o#ooo#o#####......",
    "......######o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o######......",
    "......####oooo#o#o#o#o#o#o#oo####oooooooooooooooooooo########ooooooooooooooooo#ooo###ooo#o#o#o#o#o#o#oooo####......",
    ".....#####o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o#o#o#o###o#o#o#o#####.....",
    ".....######ooo#o#o#o#o#o#o#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o#o#oo#####.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o###o#o#o#o#####.....",
    ".....#####oo#####o#o#o#o#o#o#o####oo#ooooooooooooooooooooooooooooooooooooooo#o#oo####o#o#o#o#o#o#o#####oo#####.....",
    ".....#####o#########o#o#o#o#o#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#########o#####.....",
    ".....####################o#o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo###oo#o#o##############o#####.....",
    ".....#####o##oooo###########o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####o#o##########ooooo##o#####.....",
    ".....########oooooooo##############o#o#o#ooooooooooooooooooooooooooooooooo#o#ooo#############ooooooooo########.....",
    "......######ooooooooooooo###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o##########ooooooooooooo#######......",
    "......######ooooooooooooooooo######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####oooooooooooooooooo######......",
    ".......#####ooooooooooooooooo#########o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######ooooooooooooooooo#####.......",
    ".......####oooooooooooooooooo##o#####o#o#ooo#ooooooooooooooooooooooooooo#o#o#oo####o##ooooooooooooooooo#####.......",
    "........###oo#oooooooooooooo####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########oooooooooooooo#oo###........",
    ".......####ooo#ooooooooooooo###oo####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o###ooooooooooooo#ooo####.......",
    ".......###ooooooo#oooooooooo##o#o#####o###o##oo#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#o##oooooooooo#oooooo####.......",
    "........#####ooooooo#oooooo###ooo####o#o#o#o#ooooooooooooooooooooooooooo#o#o#o####ooo###oooooooo#ooooo#####........",
    ".........######oooooo#ooooo###o#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###ooooo#ooooo#######.........",
    "..........########oooooo#oo##o#######o#o#o#o#o#ooooooo#######o#ooo#ooo#o#o#o#o#####ooo##oo#oooooo########..........",
    "............########oooooo############o###o###o#o#o#o#########o#o#o#o#o###o#o############ooooo#########............",
    "..............#########ooo###########o#################ooooo#############################ooo#########..............",
    "...............#######################################o#o#o#o#######################################...............",
    "................################..#####o#o#o#o#o#o##oo#o####oo###o#o#o#o#o#o#####..################................",
    "..................#########.......###oooooooooooo###o#ooo#####o###oooooooooooo###.......#########..................",
    "........................##........###oooooooooooo##ooooooo####oo##oooooooooooo###........##........................",
    ".................................####oooooooooooo###o#ooo#####o###oooooooooooo####.................................",
    "................................#####o#o#o#o#o#o###oo##o###oo##o###o#o#o#o#o#o#####................................",
    "................................######o#o#o#o#o#o###o#####oo##o###o#o#o#o#o#o######................................",
    "...............................######o#o#o#o#o#o###oo####oo###oo###o#o#o#o#o#o######...............................",
    "..............................##########o###o###o###o####o####o#####o###o###o########..............................",
    ".............................#####++###o#o#o#o#o#o##oo######oo###o#o#o#o#o#o###++#####.............................",
    "............................######++##################o#o#o#o##################++######............................",
    "............................#####+++++#################ooooo#################+++++#####............................",
    "...........................#####+++++++++++++++++++++#########+++++++++++++++++++++#####...........................",
    "..........................#####+++++++++++++#+++++++++#######+++++++++#+++++++++++++#####..........................",
    "..........................#####+++++++++++++#+++++++++++++++++++++++++o+++++++++++++#####..........................",
    ".........................#####+++++++++++++o#+++++++++++++++++++++++++#o+++++++++++++#####.........................",
    "........................#####+++++++++++++##+++++++++++++++++++++++++++#o+++++++++++++#####........................",
    ".......................#####+++++++++o++++#o+++++++++++++++++++++++++++o#++++o+++++++++#####.......................",
    "......................######++++++++o++++#o#+++++++++++++++++++++++++++###++++o++++++++#####.......................",
    "......................#####++++++++o+++++o#o+++++++++++++++++++++++++++o#o+++++o++++++++#####......................",
    ".....................#####++++++++o#++++o##+++++++++++++++++++++++++++++o##++++#o++++++++#####.....................",
    "....................#####++++++++o#+++++#o#+++++++++++++++++++++++++++++#o#+++++#o+++++++######....................",
    "....................#####+++++++o#+++++###o+++++++++++++++++++++++++++++##o#+++++#o+++++++#####....................",
    "...................#####+++++++o#o++++#o#o#+++o+++++++++++++++++++++o+++#o#o#++++ooo+++++++#####...................",
    "..................#####+++++++o#o+++++##o#+++#oo+++++++++++++++++++oo#+++###o+++++o#o+++++++#####..................",
    ".................######++++++o#o#++++o#o#o++ooooo+++++++++++++++++ooooo++o#o#o++++#o#o++++++######.................",
    ".................#####++++++o#o#++++##o###++ooo#o+++++++++++++++++o#ooo++#o####++++#o#o++++++#####.................",
    "................#####++++++o#ooo+++##o#o#o++ooooo+++++++++++++++++ooooo++o#o#o##+++o#ooo++++++#####................",
    "................####+++++++#o#o++++#o###o+++o#ooo+++++++++++++++++ooo#o+++##o###++++o#o#+++++++#####...............",
    "...............#####++++++#o#o#+++###o#o#+++ooooo+++++++++++++++++ooooo+++#o#o###+++#o#o#++++++#####...............",
    "..............#####++++++#o#o#++++####o##+++ooo#o+++++++++++++++++o#ooo+++o###o##++++#o#o#++++++#####..............",
    ".............#####++++++#ooo#o+++##o#o#o#+++ooooo+++++++++++++++++ooooo+++#o#o#o##+++ooo#oo++++++#####.............",
    ".............#####+++++#o#o#o++++###o###++++o#ooo+++++++++++++++++ooo#o++++#o###o#++++o#o#o#+++++#####.............",
    "............#####+++++#o#o#o#++++##o#o#o+++ooooo+++++++++++++++++++ooooo+++o#o#o##++++#o#o#o#+++++#####............",
    "............####++++++o#o#o#++++##o###o#+++#ooo#+++++++++++++++++++#ooo#+++###o####++++#o#o#o++++++####............",
    "...........#####+++++ooo#ooo++++#o#o#o#++++ooooo+++++++++++++++++++ooooo++++#o#o#o#++++o#ooo#o+++++#####...........",
    "..........#####+++++o#o#o#o+++++####o##++++oo#oo+++++++++++++++++++oo#oo++++o###o##+++++o#o#o#o+++++#####..........",
    "..........#####++++o#o#o#o#++++##o#o#o#++++ooooo+++++++++++++++++++ooooo++++#o#o#o##++++#o#o#o#o+++++#####.........",
    ".........#####++++o#o#o#o#+++++###o###o++++#ooo#+++++++++++++++++++#ooo#++++##o###o#+++++#o#o#o#o++++#####.........",
    "........#####+++++oo#ooo#o+++++##o#o#o+++++ooooo+++++++++++++++++++ooooo+++++o#o#o##+++++ooo#ooo#+++++#####........",
    "........#####++++#o#o#o#o+++++##o###o#+++++oo#oo+++++++++++++++++++oo#oo+++++###o####+++++o#o#o#o#++++#####........",
    ".......#####++++#o#o#o#o#+++++#o#o#o#o+++++ooooo+++++++++++++++++++ooooo+++++o#o#o#o#+++++#o#o#o#o#++++#####.......",
    ".......#####++++o#o#o#o#++++++####o###++++o#ooo#+++++++++++++++++++#ooo#o++++#o###o##++++++#o#o#o#o+++++####.......",
    "......#####++++o#ooo#ooo++++++#o#o#o#o++++ooooo+++++++++++++++++++++ooooo++++o#o#o#o#++++++o#ooo#ooo++++#####......",
    "......#####+++o#o#o#o#o++++++###o###o+++++ooo#o+++++++++++++++++++++o#ooo+++++##o#####++++++o#o#o#o#o++++####......",
    ".....#####+++o#o#o#o#o#++++++##o#o#o#+++++ooooo+++++++++++++++++++++ooooo+++++#o#o#o##++++++#o#o#o#o#o+++#####.....",
    ".....#####+++#o#o#o#o#+++++++#o###o##+++++o#ooo+++++++++++++++++++++ooo#o+++++o###o###+++++++#o#o#o#o#++++####.....",
    "....#####+++#ooo#ooo#o++++++###o#o#o#+++++ooooo+++++++++++++++++++++ooooo+++++#o#o#o###++++++ooo#ooo#oo+++#####....",
    "....#####++#o#o#o#o#o+++++++o###o###++++++ooo#o+++++++++++++++++++++o#ooo++++++#o###o##+++++++o#o#o#o#o#+++####....",
    "....####+++o#o#o#o#o#+++++++###o#o#o+++++oooooo+++++++++++++++++++++oooooo+++++o#o#o###+++++++#o#o#o#o#o+++#####...",
    "...#####++o#o#o#o#o#+++++++###o###o#+++++oo#oo+++++++++++++++++++++++oo#oo+++++###o###o#+++++++#o#o#o#o#o+++####...",
    "...####+++oo#ooo#ooo+++++++o###o#o#o+++++ooooo+++++++++++++++++++++++ooooo+++++o#o#o#o#o+++++++o#ooo#ooo#+++#####..",
    "..#####++#o#o#o#o#o++++++++#####o###+++++#ooo#+++++++++++++++++++++++#ooo#+++++#o###o###++++++++o#o#o#o#o#++#####..",
    "..#######o#o#o#o#o#+++++++#o#o#o#o#++++++ooooo+++++++++++++++++++++++ooooo++++++#o#o#o#o#+++++++#o#o#o#o#o#######..",
    "..########o#o#o#o#++++++++o###o###o++++++oo#oo+++++++++++++++++++++++oo#oo++++++##o######++++++++#o#o#o#o#########.",
    ".#####oo#####ooo#o++++++++#o#o#o#o#+++++ooooo+++++++++++++++++++++++++ooooo+++++#o#o#o#o#++++++++ooo#oo####oo#####.",
    ".####ooooo######o+++++++++######o##+++++o#ooo+++++++++++++++++++++++++ooo#o+++++o###o###o+++++++++o######ooooo####.",
    "####oooooooo######+++++++o#o#o#o#o#+++++ooooo+++++++++++++++++++++++++ooooo+++++#o#o#o#o#o+++++++######oooooooo####",
    "#####oooooooooo#######+++#o###o###o+++++ooo#o+++++++++++++++++++++++++o#ooo+++++##o###o###++++######oooooooooo#####",
    "######oooooooooooo#######o#o#o#o#o#++++oooooo+++++++++++++++++++++++++oooooo++++#o#o#o#o#o#######oooooooooooo######",
    ".######ooooooooooooooo##########o##++++oo#oo+++++++++++++++++++++++++++oo#oo++++o###o#########oooooooooooooo######.",
    ".########ooooooooooooooooo###o#o#####++ooooo+++++++++++++++++++++++++++ooooo++#####o#o####oooooooooooooooo########.",
    "..##########ooooooooooooooooooo##################++++++++++++++++++##################ooooooooooooooooooo#########..",
    "...############ooooooooooooooooooooo#o#o###################################o#o#oooooooooooooooooooooo###########...",
    "....##############ooooooooooooooooooooo########oo##########################ooooooooooooooooooooooo############.....",
    "......###############ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooo###############......",
    ".......##########+#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################........",
    ".........###########+#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####################..........",
    "...........############++############oooooooooooooooooooooooooooooooooooooooooo###########+############............",
    ".............#############++++##################ooooooooooooooooooo##################++##############..............",
    "................##############+++++++##########################################++++###############.................",
    "..................#################+++++++++++++###################+++++++++++#################....................",
    ".....................#####################++++++++++++++++++++++++++++++#####################......................",
    "........................#################################################################..........................",
    "............................##########################################################.............................",
    ".................................################################################..................................",
    "......................................######################################.......................................",
    "..............................................######################..............................................."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R, abs, floor, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%58,lift=pulse(t,1,16,20,40)-.25*pulse(t,37,43,45,54);
    const height=frock.y+frock.rows.length;
    for(let y=frock.y;y<height+3;y++){
      const v=y<53?y:53+R((y-53)/(1-4.6*lift/64)),row=frock.rows[v-frock.y];
      if(!row)continue;
      const flare=max(0,v-53)*lift/64;
      const w=R(row.length*(1+.11*flare)),left=60-floor(w/2);
      for(let i=0;i<w;i++){
        const c=row[R(i*(row.length-1)/(w-1))],x=left+i;
        dot(x,y,c==='+'?shade(x,y,abs(x-60)<13?4:6):c);
      }
    }
    return canvas;
  };
})();
return dress_mono;
},
function(){
const shorts_mono = (() => {
  // 半ズボン　12fps・42コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const pants = { x: -1, y: 5, rows: [
    "...................................#########...................................#########...................................",
    "..................................###########.................................###########..................................",
    ".................................#############...............................#############.................................",
    "................####################o#o#o#o#####################################o#o#o#o####################................",
    "...............#####################oo#ooo######################################oo#ooo######################...............",
    ".............#######################ooo#o#o#####################################ooo#o#o#######################.............",
    "............########################ooooooo#####################################ooooooo########################............",
    "............######o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o######............",
    "...........######ooooooooooooooooo##oo#ooo###ooooooooooooo#######ooooooooooooo##oo#ooo###ooooooooooooooooo######...........",
    "...........#######o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o###ooo###o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o#######...........",
    "...........######ooo#ooo#ooo#ooo#o##ooooooo##ooo#ooo#ooo##oooooo###o#ooo#ooo#o##ooooooo##ooo#ooo#ooo#ooo#o######...........",
    "...........#######o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o###ooo#o#o###o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o#######...........",
    "...........######o#o#o#o#o#o#o#o#o##oo#ooo###o#o#o#o#o###ooooooooo###o#o#o#o#o##oo#ooo###o#o#o#o#o#o#o#o#o######...........",
    "..........########o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o##oo#ooo#o###o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o########..........",
    "..........#######ooo#ooo#ooo#ooo#o##ooooooo##ooo#ooo#oo##ooooooo#o###ooo#ooo#o##ooooooo##ooo#ooo#ooo#ooo#o#######..........",
    "..........########o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o###o#o#o#####o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o########..........",
    "..........#######o#o#o#o#o#o#o#o#o##oo#ooo###o#o#o#o#o#o###ooo#o###o#o#o#o#o#o##oo#ooo###o#o#o#o#o#o#o#o#o#######..........",
    "..........########o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#####o###o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o########..........",
    "..........#######ooo#ooo#ooo#ooo#o##ooooooo##ooo#ooo#ooo#o#######ooo#ooo#ooo#o##ooooooo##ooo#ooo#ooo#ooo#o#######..........",
    "..........########o#o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o###ooo#o#o###o#o#o#o#o#o#o#o########..........",
    "..........##########################oo#ooo######################################oo#ooo###########################..........",
    ".........#####+#####################ooo#o#o#####################################ooo#o#o#####################+#####.........",
    ".........#####++####################ooooooo#####################################ooooooo####################++#####.........",
    ".........#####+++#++++++++++++++++########o####++++++++++++###+++++###++++++##########o##++++++++++++++++#+++#####.........",
    ".........#####+++o++++++++++++++++##oo#ooo#####++++++++++++###+++++o#o++++++####oo#ooo###++++++++++++++++o+++#####.........",
    ".........#####+++#++++++++++++++++##o#o#o#o###o++++++++++++###+++++###++++++o###o#o#o#o##+++++++++++++++o#+++#####.........",
    ".........####++++o#+++++++++++++++###########oo++++++++++++###+++++o#o++++++oo###########+++++++++++++++#o++++####.........",
    ".........####++++##++++++++++++++++##########o+++++++++++++###+++++###+++++++o##########++++++++++++++++o#++++####.........",
    ".........####++++o#++++++++++++++++++++#####oo+++++++++++++###+++++o#o+++++++oo#####++++++++++++++++++++#o++++####.........",
    ".........####+++o#o+++++++++++++++++++######o++++++++++++++###+++++###++++++++o######++++++++++++++++++#o#o+++####.........",
    "........#####+++#o#o++++++++++++++++++#####o+++++++++++++++###+++++o#o+++++++++o#####++++++++++++++++++o#o#+++#####........",
    "........#####+++o###+++++++++++++++++#####oo+++++++++++++++###+++++###+++++++++oo#####+++++++++++++++++#o##+++#####........",
    "........#####+++#o#o++++++++++++++++######o++++++++++++++++###+++++o#o++++++++++o######++++++++++++++++o#o#+++#####........",
    "........#####+++o#o#+++++++++++++++######oo++++++++++++++++###+++++###++++++++++oo######++++++++++++++o#o#o+++#####........",
    "........####++++#o#o#+++++++++++++######oo+++++++++++++++++###+++++o#o+++++++++++oo######+++++++++++++#o#o#++++####........",
    "........####++++o###o++++++++++++######+o++++++++++++++++++###+++++###++++++++++++o+######++++++++++++##o##++++####........",
    "........####+++o#o#o#+++++++++++######+o+++++++++++++++++++###+++++o#o+++++++++++++o+######+++++++++++#o#o#o+++####........",
    "........####+++#o#o#o++++++++++######+o++++++++++++++++++++###+++++###++++++++++++++o+######+++++++++#o#o#o#+++####........",
    ".......#####+++o#o#o#o++++++++######+oo++++++++++++++++++++###+++++o#o++++++++++++++oo+######++++++++o#o#o#o+++#####.......",
    ".......#####+++#o###o#++++++#######+oo+++++++++++++++++++++###+++++###+++++++++++++++oo+#######++++++###o###+++#####.......",
    ".......#####+++o#o#o#o+++++#######+o+++++++++++++++++++++++###+++++o#o+++++++++++++++++o+#######+++++o#o#o#o+++#####.......",
    ".......#####+++#o#o#o#+++########oo++++++++++++++++++++++++###+++++###++++++++++++++++++oo########++o#o#o#o#+++#####.......",
    ".......#####+++o#o#o#o##########+o+++++++++++++++++++++++++###+++++o#o+++++++++++++++++++oo##########o#o#o#o+++#####.......",
    ".......####+++##o#############+oo++++++++++++++++++++++++++###+++++###++++++++++++++++++++oo+###########o###o+++####.......",
    ".......####+++#o#############oo++++++++++++++++++++++++++++###+++++o#o++++++++++++++++++++++oo#############o#+++####.......",
    ".......####+++#############+oo+++++++++++++++++++++++++++++###+++++###+++++++++++++++++++++++oo+#############+++####.......",
    ".......####++#############oo+++++++++++++++++++++++++++++++###+++++o#o+++++++++++++++++++++++++oo#############++####.......",
    "......#####+###########oo#+++++++++++++++++++++++++++++++++###+++++###+++++++++++++++++++++++++++##o###########+#####......",
    "......#####++########ooo+o+++++++++++++++++++++++++++++++++###+++++o#o+++++++++++++++++++++++++++o+ooo########++#####......",
    "......#####+++###oooo#o#++o++++++++++++++++++++++++++++++++###+++++###++++++++++++++++++++++++++#+o#o#oooo###+++#####......",
    "......#####++ooooo#o#ooo++#++++++++++++++++++++++++++++++++###+++++o#o++++++++++++++++++++++++++#++ooo#o#ooooo++#####......",
    "......####+++###o###o#oo+++#+++++++++++++++++++++++++++++++###+++++###+++++++++++++++++++++++++#+++oo###o###o#++#####......",
    "......####+++o#o#o#o#o#o+++o#++++++++++++++++++++++++++++++###++++#o#+++++++++++++++++++++++++#o+++o#o#o#o#o#o+++####......",
    "......####+++#o#o#o#o#o#o+++#++++++++++++++++++++++++++++++###+++###++++++++++++++++++++++++++o+++o#o#o#o#o#o#+++####......",
    "......####+++o#o#o#o#o#oo++++o+++++++++++++++++++++++++++++###++#o#++++++++++++++++++++++++++o++++oo#o#o#o#o#o+++####......",
    "......####+++###o###o###+#+++#+++++++++++++++++++++++++++++###+###+++++++++++++++++++++++++++#+++#o#o###o###o#+++####......",
    ".....#####+++o#o#o#o#o#o+o++++#++++++++++++++++++++++++++++####o#+++++++++++++++++++++++++++#++++o+o#o#o#o#o#o+++#####.....",
    ".....#####++o#o#o#o#o#o#++o+++o#+++++++++++++++++++++++++++#####+++++++++++++++++++++++++++##+++o++#o#o#o#o#o#o++#####.....",
    ".....#####++#o#o#o#o#o#o++oo+++o++++++#++++++++++++++++++++##o#+++++++++++++++++++++#++++++o+++oo++o#o#o#o#o#o#++#####.....",
    ".....#####++o###o###o##++++o+++++++++++#o++++++++++++++++++###++++++++++++++++++++##+++++++++++o++++o###o###o##++#####.....",
    ".....####+++#o#o#o#o#o#+++++++++++++++++#o#++++++++++++++++###+++++++++++++++++o#o#+++++++++++++++++#o#o#o#o#o#+++####.....",
    ".....####+++o#o#o#o#o#o++++++++++++++++++#o###+++++++++++++###+++++++++++++++#o###++++++++++++++++++o#o#o#o#o#o+++####.....",
    ".....####+++#o#o#o#o#o#+++++++++++++++++++#o#o#o+++++++++++###+++++++++++++o#o#o#+++++++++++++++++++#o#o#o#o#o#+++####.....",
    ".....####+++o###o###o##++++++++++++++++++++#o###o#+++++++++###++++++++++o###o###++++++++++++++++++++o###o###o##+++####.....",
    "....#####++o#o#o#o#o#o#+++++++++++++++++++++#o#o#o#o#++++++###++++++++#o#o#o#o#+++++++++++++++++++++#o#o#o#o#o#o++#####....",
    "....#####++#o#o#o#o#o#o++++++++++++++++++++++#o###o###o+++++#+++++++##o###o###++++++++++++++++++++++o#o#o#o#o#o#++#####....",
    "....#####++o#o#o#o#o#o#+++++++++++++++++++++++#o#o#o#o#o#++++++++o#o#o#o#o#o#+++++++++++++++++++++++#o#o#o#o#o#o++#####....",
    "....#####++#o###o###o##++++++++++++++++++++++++#o###o###o++++#++++##o###o###++++++++++++++++++++++++o###o###o###++#####....",
    "....#####++o#o#o#o#o#o++++++++++++++++++++++++++#o#o#o#o+++++#+++++o#o#o#o++++++++++++++++++++++++++#o#o#o#o#o#o++#####....",
    "....####+++#o#o#o#o#o#o++++++++++oo#ooo#oo+###o###o###o#+++++#+++++###o###o###o#+oo#ooo#oo++++++++++o#o#o#o#o#o#+++####....",
    "....####+++o#o#o#o#o#o#+++++++++++++++#o#ooooooooo#o#o#++++++#++++++#o#o#ooooooooo#o#+++++++++++++++#o#o#o#o#o#o+++####....",
    "....####++##o###o###o###+++++++++###o###o###o###o###o#++++++###++++++###o###o###o###o###o#+++++++++#o###o###o###o++####....",
    "....####++#o#o#o#o#o#o#o+++o#o#o#o#o#o#o#o#o#o#o#o#o#o++++++###++++++o#o#o#o#o#o#o#o#o#o#o#o#o#++++o#o#o#o#o#o#o#++####....",
    "...#####++o#o#o#o#o#o#o#o+++++++++++++++##o###o###o##+++++++###+++++++o###o###o###o+++++++++++++++o#o#o#o#o#o#o#o++#####...",
    "...########o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++###+++++++++++++++++++++++++++++++++++#o#o#o#o#o#o#o########...",
    "...#################o###o#+++++++++++++++++++++++++++++++++####++++++++++++++++++++++++++++++++++###o###################...",
    "...######################oooo++++++++++++++++++++++++++++++#####++++++++++++++++++++++++++++++++########################...",
    "..##########################o#o#o##++++++++++++++++++++++++#####++++++++++++++++++++++++#################################..",
    "..####ooooooooo##################ooooooo####+++++++++++++++#####+++++++++++++++#############################ooooooooo####..",
    "..####o#ooooo#o#o#o#o#o#################o#o#o######++++++++#####++++++++############################o#o#o#o#o#ooooo#o####..",
    "..#####ooo#ooooooooooo#ooo#ooo##############oooo########++#######++#########################oo#ooo#ooo#ooooooooooo#oo####..",
    "..####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#############################################o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooo#############################ooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#############o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo##############oo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#############ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooo#############ooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooo######.######oooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######...#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "######o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o######",
    "#####ooooooooo#o#o#o#ooooooooooooooooooooooooooooooooo######...######ooooooooooooooooooooooooooooooooo#o#o#o#ooooooooo#####",
    "######o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#######...#######o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o######",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#####.....#####o#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####",
    ".#############o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o######.....######o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#############.",
    ".####################ooooooooooooooooooooooooooo#o#ooo#####.....#####ooo#o#ooooooooooooooooooooooooooo####################.",
    "..############################o#o#o#o#o#o#o#o#o#o#o#o######.....######o#o#o#o#o#o#o#o#o#o#o#o############################..",
    "....#################################o#ooo#ooo#ooo#ooo####.......####o#ooo#ooo#ooo#ooo#################################....",
    ".........#####################################o#o#o#o#####.......#####o#o#o#o#####################################.........",
    "................##########################################.......##########################################................",
    ".........................################################.........################################.........................",
    ".................................########################.........########################.................................",
    ".........................................###############...........###############.........................................",
    ".................................................#####...............#####................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 24, 1, 1);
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

  const { round:R, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%42,kick=pulse(t,2,12,15,30);
    paint(pants,0,0,(x,y,c)=>{
      const spread=R(kick*max(0,y-61)/10),u=x+Math.sign(x-60)*spread;
      if(spread&&y<72&&abs(x-60)<=1)stroke(x,y,u,y);
      if(x!==60||y<=72||!spread)dot(u,y,c==='+'?shade(u,y,abs(x-60)<30?4:6):c);
    });
    if(kick>.6){
      stroke(25,76,36,69,1,'o');
      stroke(79,71,92,77,1);
    }
    return canvas;
  };
})();
return shorts_mono;
},
function(){
const apron_mono = (() => {
  // エプロン　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tape = { x: -3, y: -4, rows: [
    "...............###################..............",
    ".........####################################...",
    ".....#########################################..",
    "...############################################.",
    "..##########++++++++++++++++++++++++++++++++####",
    ".######+++++++++++++++++++++++++++++++++++++####",
    "###+++++++++++++++++++++o#ooo#ooo#ooo#+++#++####",
    "###+++++++oooooooooooooo+++++++++++++++++o++####",
    "###++++++++++++++++++++++++++++++++++++++#++####",
    "###++++++++++++++++++++++++++++++++++++++o++####",
    "###++++++++++++++++++++++++++++++++++++++#++####",
    "###++++++++++++++++++++++++++++++++++++++o++####",
    "###++++++++++++++++++++++++++++++++++++++#++####",
    "###++++++++++++++++++++++++++++++++++++++o++####",
    "###++++++++++++++++++++++++++++++++++++++#++####",
    "###++++++++++++++++++++++++++++++++++++++o++####",
    "###++++++++++++++++++++++++++++++++++++++#++####",
    "###++++++++++++++++++++++++++++++++++++++o++####",
    "###+++++++++++++++++++++++++++++++++++++++++####",
    ".#####++++++++++++++++++++++++++++++++++++++####",
    "..##########+++++++++++++++++++++####+++++++####",
    "...#############################################",
    ".....##########################################.",
    "........######################################..",
    "..........................................###..."
  ] };

  const cloth = { x: 11, y: -6, rows: [
    "...........................................############............................................",
    ".......................................#####################.......................................",
    "...................................#############################...................................",
    "................................##################################.................................",
    "..............................##############o#o#o#o#o#o#############...............................",
    "............................###########o#o#o#o#o#o#o#o#o#o#o##########.............................",
    "...........................#########o###o###o###o###o###o###o##########............................",
    "..........................#######o#o#o#ooooooooooooo#o#o#o#o#o#o########...........................",
    "........................########o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..........................",
    ".......................######o#o#ooooooooooooooooooooooooooo#o#o#o#o######.........................",
    "......................######o###o#o#o#o#o###o###o###o#o#o#o#o###o###o######........................",
    ".....................######o#ooooooo#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o######.......................",
    "....................######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######......................",
    "...................######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o######.....................",
    "...................#####o#o#o###o###o###o###o###o###o###o###o#o#o###o###o######....................",
    "..................#####ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o######...................",
    ".................#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######..................",
    ".................####o#ooo#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#ooooo#o#o#o######.................",
    "................######o#o###o###o###o#######################o###o#o#o###o###o#####.................",
    "...............######ooooo#o#o#o#o#o#o#######################o#o#o#ooooo#o#o#o#####................",
    "...............#####ooo#o#o#o#o#o#o###########################o#o#o#ooo#o#o#o#o####................",
    "..............#####ooooo#o#o#o#o#o##########...........########o#o#ooooo#o#o#o######...............",
    "..............######o#o#o###o###o#######..................##########o#o#o###o#######...............",
    "..............#####ooo#o#o#o#o#o#######....................######o#o#ooooo#o#o#o#####..............",
    "..............####o#ooo#o#o#o#o######........................#####o#o#o#o#o#o#o#o####..............",
    ".............####o#ooo#o#o#o#o######..........................#####o#ooooo#o#o#o#####..............",
    ".............#######o###o###o######............................#####o###o###o###o####..............",
    ".............####ooooo#o#o#o#o####.............................######o#ooo#o#o#o#o####.............",
    ".............#####o#o#o#o#o#o#####..............................####o#o#ooo#o#o#o#####.............",
    "............#####ooooo#o#o#o#####...............................#####o#ooooo#o#o#o####.............",
    "............####o#o#o###o###o####................................#######o#o#o###o#####.............",
    "............#####ooooo#o#o#o#####................................######ooooo#o#o#o#####............",
    "............####ooo#o#o#o#o#o####.................................####o#ooo#o#o#o#o####............",
    "............#####ooo#o#o#o#o#####.................................#####ooooo#o#o#o#####............",
    "...........#####o#o#o###o###o####.................................######o#o#o###o######............",
    "...........####o#ooo#o#o#o#o####..................................#####ooooo#o#o#o#####............",
    "...........#####ooo#o#o#o#o#####..................................####o#ooo#o#o#o#o####............",
    "...........####o#ooo#o#o#o#o####..................................#####ooooo#o#o#o#####............",
    "...........#####o#o#o###o###############################################o#o#o###o######............",
    "...........####o#oooo##########################################################o#o#####............",
    "...........#####o#o#############################################################o#o####............",
    "...........####o#oo##############################################################o#####............",
    "............####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "............#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####............",
    "............####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#####o####............",
    "............#####o####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#####............",
    "............####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######............",
    "............#####o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#####............",
    "............####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#o####............",
    ".............####o####oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####o####.............",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o#####.............",
    ".............####o#####ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####.............",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####o#####.............",
    "..............#######ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########..............",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o####..............",
    "..............#######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########..............",
    "...............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########...............",
    "................#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######................",
    "................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.................",
    "...............######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o####..................",
    "..............#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######.................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####.................",
    ".............######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..............",
    "...........######ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oo#######.............",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########...........",
    ".........######o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o################........",
    ".......#####################################################################################.......",
    ".......#####################################################################################.......",
    "......#####ooooooooooooooo###########################################oooooooooooooooooo######......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######......",
    "......#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######......",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    ".....#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######.....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....",
    "....##################oooooooooooooooooooooooooooooooooooooooooooooooooooooooo################.....",
    "....###########################################################################################....",
    "....#####o#oooo######################################################################o#o#o#####....",
    "....######o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o######....",
    "....#####ooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####....",
    "....####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o####....",
    "....#####ooooooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####....",
    "...#####o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o####....",
    "...######ooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#oo#####...",
    "...#####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#####...",
    "...####o#ooooooooo#o#o#o###o#o#o#o#o#o#o###o###o#o#o#o#o#o#o###o###o#o#####o#o#o#o#o#o#o#o######...",
    "...#####o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######o###o###o#####...",
    "...####o#ooooooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo####...",
    "...#####o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#####...",
    "..#####o#ooooooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o####...",
    "..######o#o#o#o#o#o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo###o###o###o######..",
    "..#####o#ooooooo#ooo#ooo###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#ooo#####..",
    "..####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#o######..",
    "..#####o#ooooooo#o#o#o#o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o###ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##oo###o###o###o#o####..",
    ".#####oo#ooooooo#o#o#ooo#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####..",
    ".#####o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#####o###o###o####..",
    ".######o#ooooooo#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o######.",
    ".#####o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o###o#o#####.",
    ".####ooooooooooo#ooooooo#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o######.",
    ".#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o###o###o#####.",
    ".####o#ooooooo#o#o#ooo#o#o#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o###o###o###o#o#####.",
    "#####ooooooooooo#ooooooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#o#o#ooo#o#o#o#o#o#o#o####.",
    "######o#o#o#o#o###o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###o#o#o###o###o###o######",
    "#####o#ooooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################o#o#############o#o#o#o#o###o###o###o###o#o######",
    "#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#############################ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o#o#o#o#o#o###o###o###o###o###o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o######",
    "#####ooo#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#######ooo#o#####",
    ".#####o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###o#o#o######",
    ".######o#o#o#o#o#o#o#o#o#o#############################################o#o#o#o#o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######..",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    "....###########################################################################################....",
    ".....#########################################################################################.....",
    ".......#####################################################################################.......",
    ".........#################################################################################.........",
    ".............#########################################################################............."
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,wave=sin(t*PI/24);
    for(const side of [-1,1]){
      paint(tape,0,0,(i,j,c)=>{
        const x=60+side*(18+i),y=63+j+R(.32*i*sin(t*PI/24-i/24+side))+R(2.2*wave);
        dot(x,y,c==='+'?shade(x,y,9):c);
      });
    }
    paint(cloth);
    return canvas;
  };
})();
return apron_mono;
},
function(){
const thongsandal_mono = (() => {
  // ビーチサンダル　12fps・46コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const sole = { x: 10, y: 4, rows: [
    "...............................................................#############...........................",
    "...........................................................#####################.......................",
    ".........................................................##########################....................",
    ".......................................................############ooooo#############..................",
    ".....................................................########o#o#o#o#o#o#o#o#o#########................",
    "...................................................#######oooooooooooooooooooooooo#######..............",
    "..................................................#######ooo#ooo#ooo#ooo#ooo#ooo#ooo######.............",
    ".................................................#####oooooooooooooooooooooooooooooooo#####............",
    "................................................#####o#o#o#ooooooooooooooooooo#o#o#o#o#o####...........",
    "...............................................####oooooooooooooooooooooooooooooooooooooo####..........",
    "..............................................####oo#ooooooooooo#ooo#ooooooooooooooo#ooo#o####.........",
    ".............................................###oooooooooooooooooooooooooooooooooooooooooooo###........",
    "............................................#####o#ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o####.......",
    "...........................................####oooooooooooooooooooooooooooooooooooooooooooooo####......",
    "..........................................####oo#ooooooo#ooo#################ooo#ooooooooooo#o####.....",
    ".........................................####ooooooooooooo#####++++++++++######oooooooooooooooo###.....",
    "........................................#####o#ooo#o#o#o####+++++++++++++++++####o#o#o#ooooo#o#o###....",
    ".......................................####ooooooooooo###+++++++++++++++++++++++###ooooooooooooo####...",
    "......................................####oo#ooo#ooo###++++++++++++++++++++++++++####ooo#ooooooo####...",
    ".....................................####oooooooooo##++++++++++++++++++++++++++++++##oooooooooooo####..",
    "....................................#####o#o#o#o#o##++++++++++++++++++++++++++++++++###o#o#o#o#o#####..",
    "...................................####oooooooooo##++++++++++++++++++++++++++++++++++##ooooooooooo###..",
    "..................................####oo#ooo#ooo##++++++++++++++++++++++++++++++++++++###ooo#ooo#o####.",
    "..................................###oooooooooo#+++++++++++++++++++++++++++++++++++++++##ooooooooo####.",
    ".................................####o#o#o#o#o##++++++++++++++++++++++++++++++++++++++++###o#o#o#o####.",
    "................................####oooooooo##############++++++++++++++++++++++++++++++##oooooooo####.",
    "...............................####o#ooo#####################++++++++++++++++++++++++++++#oo#ooo#o####.",
    "..............................####ooooo########ooooooooo#########++++++++++++++++++++++++#oooooooo#####",
    ".............................####o#o#o#####o#ooooooooooooo#o########+++++++++++++++++++++##o#o#o#o#####",
    ".............................###oooo#####oooooooooooooooooo##ooooo###++++++++++++++++++++#oooooooo#####",
    "............................#####oo####ooooooooooooooooooo##oooooo####+++++++++++++++++++#oo#ooo#o#####",
    "...........................####ooo###ooooooooooooooooooooo#oooooooo####+++++++++++++++++##oooooooo#####",
    "..........................#####o####oooooo#o#o#o#o#o#o#o###ooooooo######++++++++++++++++###o#o#o#o#####",
    ".........................####ooo###oooooooooooooooooooooo##oooooooo######+++++++++++++++#ooooooooo#####",
    ".........................####oo##ooooooo#ooo#ooo#ooo#ooo###ooooo#o#o#####++++++++++++++##ooo#ooo#o#####",
    "........................####oo##oooooooooooooooooooooooooo#oooooo#o##oo###+++++++++++++#ooooooooo######",
    ".......................####o####oooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o#o##++++++++++++###o#o#o#o#######",
    "......................####oo###ooooooooooooooo########oooo####o#o###oooo###++++++++++##oooooooooo######",
    ".....................####oo###oooooo#ooo#o#########################o#o#o###+++++++++##oo#ooo#ooo#######",
    ".....................####o###oooooooooo##########################oooooooo###+++++++##ooooooooooo##o####",
    "....................#####o###ooo#o#o#o#####++++++++++++++######o#o#o#o#o####++++++###o#o#o#o#o#########",
    "...................####oo###oooooooo#####++++++++++++++++++++##ooooooooooo##+++++##ooooooooooo#########",
    "...................###oo###ooooo#oo####++++++++++++++++++++++####o#ooooo#o###+++##oo#ooo#ooo#o########.",
    "..................####oo###ooooooo###+++++++++++++++++++++++++##oooooooooo###+###oooooooooooo###o#####.",
    ".................####o#o###ooo#o####++++++++++++++++++++++++++###o#o#ooo#o#####o#o#o#o#o#o#o##########.",
    ".................###ooo###oooooo###+++++++++++++++++++++++++++###oooooooooo###ooooooooooooo###o#o####..",
    "................#####oo##ooooooo##++++++++++++++++++++++++++++###o#o#ooo#o###ooo#ooo#ooo#o#####o#####..",
    "...............####ooo###oooooo###++++++++++++++++++++++++++++###oooooooooo##oooooooooooo###o#o#####...",
    "...............####o#o###ooo#o###+++++++++++++++++++++++++++++###o#o#ooo#o#####o#o#o#o##############...",
    "..............####oooo##oooooo###+++++++++++++++++++++++++++++###oooooooooo###oooooooo####o#o######....",
    ".............####ooo#####ooo####++++++++++++++++++++++++++++++###o#o#ooo#o####oo#ooo#####o#o#######....",
    ".............####oooo###ooooo###++++++++++++++++++++++++++++++###oooooooooo###ooooo#####o#o#o#####.....",
    "............#####o#o###o#o#o###+++++++++++++++++++++++++++++++###o#o#ooo#o###o#o#o#######o#######......",
    "............###ooooo###ooooo###+++++++++++++++++++++++++++++++##ooooooooooo##ooo####o#o#o#o######......",
    "...........####o#ooo###o#ooo###++++++++++++++++++++++++++++++####o#ooooo#o###o#####o#o#o########.......",
    "...........###oooooo##oooooo##+++++++++++++++++++++++++++++++###ooooooooooo#######o#o#o#o######........",
    "..........#####o#o#o##########++++++++++++++++++++++++++++++###o#o#ooooo#o#######o############.........",
    "..........###ooooooo#########+++++++++++++++++++++++++++++#####ooooooooooo####o#o#o#o########..........",
    ".........####ooo#ooo#++++###++++#++++++++++++++++++++++++##o###o#o#ooo#o#o###o#o#o#o########...........",
    ".........###ooooooo##+++++++++++oo++++++++++++++++++++++##oo##oooooooooooo##o#o#o#o########............",
    "........#####o#o#o##+++++++++++++o#++++++++++++++++++++##o#####o#ooooo#o#####o###########..............",
    "........###ooooooo##++++++++++++++oo++++++++++++++++++##oo###oooooooooooo###o#o#########...............",
    ".......####o#ooo###++++++++++++++++o+++++++++++++++++##o#o###o#o#ooo#o#o###o#o########.................",
    ".......###ooooooo#++++++++++o+++++++o+++++++++++++++##ooo###oooooooooooo####o########..................",
    "......#####o#o#o##++++++++++#o+++++++o++++++++++++++#o#o###o#o#ooooo#o#o############...................",
    "......###ooooooo#++++++++++++oo++++++++++++++++++++#oooo###oooooooooooo###o#######.....................",
    ".....####ooo#oo##+++++++++++++#o++++++++++++++++++###oo####o#ooooo#o#o###o######.......................",
    ".....####oooooo#+++++++++++++++o+++++++++++++++++##oooo##ooooooooooooo#########........................",
    "....#####o#o#o##++++++++#+++++++#++++++++++++++++##o#o###o#o#ooo#o#o#o#######..........................",
    "....####oooooo#+++++++++oo+++++++o++++++++++++++##ooo###ooooooooo#ooo######............................",
    "....###o#ooo###++++++++++o#++++++++++++++++++++##ooo###o#o#ooooo###o######.............................",
    "...####oooooo##+++++++++++oo+++++++++++++++++++#oooo##ooooooooo#oooo####...............................",
    "...####o#o#o##+++++++++++++o++++++++++++++++++###o###o#o#ooooo###o#####................................",
    "..####ooooooo#++++++o+++++++o++++++++++++++++##ooo##oooooooooooooo####.................................",
    "..####oo#ooo##++++++#o+++++++o+++++++++++++++#oo###o#o#ooooo###o#####..................................",
    "..####oooooo##+++++++oo+++++++++++++++++++++##ooo###oooooooooooo####...................................",
    ".######o#o#o#+++++++++#o+++++++++++++++++++##o#o#o###o#ooo###o#####....................................",
    ".####ooooooo#o+++++++++o+++++++++++++++++++#oooooo###ooooooooo####.....................................",
    ".####ooo#oo##o++++++++++#+++++++++++++++++###ooo#o###o#o#o#o#####......................................",
    ".####oooooo#o++++++++++++o+++++++++++++++##ooooooo###ooooooo####.......................................",
    "#####o#o#o##o++++++++++++++++++++++++++++##o#o#o#o#####o#o#####........................................",
    "####ooooooo#o+++++++++++++++++++++++++++##ooooooo#####ooo######........................................",
    "#####ooo#oo#o++++++++++++++++++++++++++##ooo#ooo###o##########.........................................",
    "####ooooooo#o+++++++++++++++++++++++++##oooooooo##o#o########..........................................",
    "#####o#o#o#oo+++++++++++++++++++++++++#o#o#o#o###############..........................................",
    "####oooooooooo+++++++++++++++++++++++##oooooooo###o#o#o#####...........................................",
    "#####ooo#ooo#o++++++++++++++++++++++##oo#ooo#o#####o########...........................................",
    "####oooooooooo#++++++++++++++++++++##oooooooo###o#o#o######............................................",
    "#####o#o#o#o#oo#++++++++++++++++++###o#o#o#o###############............................................",
    "#####ooooooooooo#+++++++++++++++###ooooooooo####o#o#o#####.............................................",
    "#####ooo#ooo#oooo##++++++++++++###oo#ooo#oo####o###o#####..............................................",
    "######oooooooooooo####++++++####oooooooooo####o#o#o######..............................................",
    "#######o#o#o#o#o#ooo###########ooooo#o#o#o##############...............................................",
    "#######oooooooooooooooooooooooooooooooooo###o#o#o#o#####...............................................",
    "#######o#ooo#ooo#ooo#ooooooooooo#ooo#ooo###o###o#######................................................",
    "####o###ooooooooooooooooooooooooooooooo###o#o#o#o#####.................................................",
    "#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o##################.................................................",
    ".####oo###oooooooooooooooooooooooooo####o#o#o#o######..................................................",
    ".####o#o###o#ooo#ooo#ooo#ooo#ooo#o#####o###o########...................................................",
    ".#####ooo####ooooooooooooooooooo######o#o#ooo#o#####...................................................",
    "..#####o#o#####o#o#o#o#o#o#o#o###########o#o#######....................................................",
    "..######ooo#########oooooo########o#o#o#ooooo#####.....................................................",
    "..#####o#o#o#######################o###o#o#o#####......................................................",
    "...#####ooooooo#o#############o#o#o#ooooooo######......................................................",
    "...########o#o#o#################o#o#o#o########.......................................................",
    "....######o#ooooooooooo#o#o#ooooooooooo#o######........................................................",
    "....#######o###o#o#o#o#o#o#o#o#o#o#o###o######.........................................................",
    ".....#####o#o#o#ooooooooooooooooo#o#o#o######..........................................................",
    "......#################o#o#o################...........................................................",
    ".......#######o#o#o#o#o#o#o#o#o#o#o########............................................................",
    "........#######o###o###o###o###o##########.............................................................",
    ".........#######o#o#o#o#o#o#o#o##########..............................................................",
    "..........#############################................................................................",
    "...........##########################..................................................................",
    ".............######################....................................................................",
    "...............##################......................................................................",
    ".................#############........................................................................."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%46,bendUp=pulse(t,2,12,15,30);
    paint(sole,0,0,(x,y,c)=>{
      const rise=max(0,74-x)**2*.0029*bendUp;
      const v=y-R(rise);
      dot(x,v,c==='+'?shade(x,v,7):c);
    });
    return canvas;
  };
})();
return thongsandal_mono;
},
function(){
const slipper_mono = (() => {
  // スリッパ　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const insole = { x: -1, y: 39, rows: [
    ".......................................................................................###########.........................",
    "................................................................................#######################....................",
    "......................................................................####################################.................",
    "...........................................................#################################################...............",
    "....................................................##########################################################.............",
    "..............................................########################################ooo#ooo#ooo###############...........",
    "..........................................######################ooooooooooooooooooooooooooooooooooooo############..........",
    ".....................................###################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########.........",
    "..................................###############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########.......",
    "...............................#############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#########......",
    ".............................###########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......",
    "..........................##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.....",
    ".......................##########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....",
    "......................########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######...",
    "...................########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...",
    "..................#######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######..",
    "................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..",
    "...............#######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######..",
    "..............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.",
    "............#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######.",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.",
    "..........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######",
    "........####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########",
    "......####ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o########",
    ".....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#####",
    ".....###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o####",
    "....####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#####",
    "...####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o######",
    "...###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#####",
    "..####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#####.",
    "..###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o#o######.",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#####..",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o######..",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o######...",
    ".#####ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o###o#######...",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####o#o#o#o#####....",
    "#####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o#o#####.....",
    "######oooooo#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o#o#####......",
    "######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo###########o###o########......",
    "#######ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooo#########o#o#o#o#o########.......",
    "########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#########o#o#o#o#o#o########........",
    "########oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo#########o#o#o#o#o#o#o#######..........",
    ".#########ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo###########o###o###o###o#######...........",
    ".########ooooooooooo#o#ooooooooooooooooooooooooooo#o#o#o#ooooooooooooooooooooo#########o#o#o#o#o#o#o#o#o#######............",
    ".#####o###o#ooo#ooo#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#oo##########o#o#o#o#o#o#o#o#o#########.............",
    "..#####o####oooooooooooooooooooo#ooo#ooo#oooooooooooooooooooooooooooooo########o#o#o#o#o#o#o#o#o#o#o#########..............",
    "..######o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########o###o###o###o###o###o##########................",
    "...######o####ooooooooooooooooooooooooooooooooooooooooooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o##########.................",
    "...#####o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo############o#o#o#o#o#o#o#o#o#o#o#o#o#########...................",
    "....#####o#o#######oooooooooooooooooooooooooooooooooo############o#o#o#o#o#o#o#ooo#o#o#o#o#o##########.....................",
    ".....#######o##########oo#ooo#ooo#ooo#ooo#ooo#o#################o###o###o###o#o#o###o###o###########.......................",
    ".....######o#o#o###############ooooo#####################o#o#o#o#o#o#o#o#o#ooo#o#o#o#o############.........................",
    "......######o#o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############...........................",
    ".......######o#o#o#o#oooo##################o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o##############.............................",
    "........########o###o###o#o#o###o###o###o###o###o###o###o###o#o#o#o#o###o###o##############................................",
    ".........########o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o###############..................................",
    "...........#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.....................................",
    "............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################........................................",
    "..............##############o###o###o###o###o###o###o###o#######################...........................................",
    "................#################o#o#o#o#o#o#o#o#o#o########################...............................................",
    "..................######################################################...................................................",
    ".....................###############################################.......................................................",
    ".......................########################################............................................................",
    "............................############################...................................................................",
    ".......................................#####..............................................................................."
  ] };

  const upper = { x: 26, y: 16, rows: [
    "......................................###############...........................................",
    "..................................#######################.......................................",
    "...............................#############################....................................",
    ".............................#################################..................................",
    "...........................##############+++++++++##############................................",
    ".........................###########+++++++++++++++++++############.............................",
    "........................#########+++++++++++++++++++++++++###########...........................",
    "......................########+++++++++++++++++++++++++++++++#########..........................",
    ".....................#######+++++++++++++o#o#o#o#o+++++++++++++#########........................",
    "...................########+++++++++ooooooooooooooooooo++++++++++########.......................",
    "..................#######++++++++o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++#######......................",
    ".................######++++++++oooooooooooooooooooooooooooooo++++++++#######....................",
    "................######+++++++o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#+++++++#######...................",
    "...............######+++++++oooooooooooooooooooooooooooooooooooo+++++++#######..................",
    "..............######+++++++o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o+++++++######.................",
    ".............######++++++oooooooooooooooooooooooooooooooooooooooooo+++++++#######...............",
    "............#####+++++++#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++++#######..............",
    "...........#####+++++++ooooooooooooooooooooooooooooooooooooooooooooooo+++++++#####..............",
    "..........######++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++++#####.............",
    ".........######++++++ooooooooooooooooooooooooooooooooooooooooooooooooooo+++++++#####............",
    ".........#####++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++++######...........",
    "........#####+++#############oooooooooooooooooooooooooooooooooooooooooooo+++++++######..........",
    ".......#####++###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++#####..........",
    ".......####+#######ooooooo########oooooooooooo+++++++++++++oooooooooooooooo+++++++#####.........",
    "......#########ooo#ooo#ooo#ooo#######o#o#o#++++++++++++++++++++o#o#o#o#o#o#++++++++#####........",
    ".....########oooooooooooooooooooo####ooo+++++++++++++++++++++++++++ooooooooo+++++++#####........",
    ".....########ooooooooooooooooooo#oo####+++++++++++++++++++++++++++++++#o#o#o++++++++#####.......",
    "....######oooooooooooooooooooooooooo####++++++++++++++++++++++++++++++++ooooo+++++++#####.......",
    "...######ooooooooooooooooooooooooo#ooo###++++++++++++++++++++++++++++++++++o#++++++++#####......",
    "...#####ooooooooooooooooooooooooooooooo###++++++++++++++++++++++++++++++++++++++++++++####......",
    "..#####ooooooooo#ooo#ooo#ooooooooooo#ooo###+++++++++++++++++++++++++++++++++++++++++++#####.....",
    "..####ooooooooooooooooooooooooooooooooooo###+++++++++++++++++++++++++++++++++++++++++++####.....",
    ".######ooooooo#ooo#ooo#ooo#ooooooooooo#ooo###++++++++++++++++++++++++++++++++++++++++++#####....",
    ".####oooooooooooooooooooooooooooooooooooooo###++++++++++++++++++++++++++++++++++++++++++####....",
    ".####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo###+++++++++++++++++++++++++++++++++++++++++#####...",
    "####ooooooooooooooooooooooooooooooooooooooooo###++++++++++++++++++++++++++++++++++++++++#####...",
    "###########ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo###++++++++++++++++++++++++++++++++++++++++####...",
    ".##############ooooooooooooooooooooooooooooooo###++++++++++++++++++++++++++++++++++++++++#####..",
    ".################ooo#ooo#ooo#ooo#ooo#ooooooo#oo###+++++++++++++++++++++++++++++++++++++++#####..",
    "..####o#o#o#o######ooooooooooooooooooooooooooooo##++++++++++++++++++++++++++++++++++++++++####..",
    "..##################oo#ooo#ooo#ooo#ooooooooooo#o###+++++++++++++++++++++++++++++++++++++++#####.",
    "..####o#o#o#o#o#o####oooooooooooooooooooooooooooo##+++++++++++++++++++++++++++++++++++++++#####.",
    "..####################oo#ooo#ooo#ooo#ooooooooooo####+++++++++++++++++++++++++++++++++++++++####.",
    "..####o#o#o#o#o#o#o####ooooooooooooooooooooooooooo##+++++++++++++++++++++++++++++++++++++++####.",
    "..######################oo#ooo#ooo#ooo#ooooooo#ooo###++++++++++++++++++++++++++++++++++++++####.",
    "...#########o#o#o#o#o####ooooooooooooooooooooooooo###++++++++++++++++++++++++++++++++++++++#####",
    "....######################oo#ooo#ooo#ooo#ooooooo#oo##++++++++++++++++++++++++++++++++++++++#####",
    ".....###########o#o#o#o###ooo#ooooooooooooooooooooo###+++++++++++++++++++++++++++++++++++++#####",
    "..........#################ooo#ooo#ooo#ooooooooooo####+++++++++++++++++++++++++++++++++++++#####",
    ".............#######o#o#o##oooo#oooooooooooooooooooo##+++++++++++++++++++++++++++++++++++++#####",
    "...............##############ooo#ooo#ooo#ooooooo#ooo##++++++++++++++++++++++++++++++++#++++#####",
    ".................#####o#o###ooo#oooooooooooooooooooo###++++++++++++++++++++++++++++++#o#+++####.",
    "..................###########o#o#o#ooo#ooo#ooooooo#o###+++++++++++++++++++++++++++++###+++#####.",
    "....................####o####oooo#oooooooooooooooooo###++++++++++++++++++++++++++++#o#o+++#####.",
    ".....................########ooo#ooo#ooo#ooooooo#ooo###+++++++++++++++++++++++++++####+++#####..",
    "......................####o###ooo#oooooooooooooooooo###++++++++++++++++++++++++++#o#o+++######..",
    "......................#########ooo#ooo#ooo#ooooooo#o###+++++++++++++++++++++++++####++++#####...",
    ".......................#######oooooooooooooooooooooo###+++++++++++++++++++++++o#o#o++++#####....",
    "........................#######o#o#o#ooo#ooooooo#ooo###+++++++++++++++++++++######+++######.....",
    "........................#######ooooooooooooooooooooo###+++++++++++++++++++o#o#o#++++######......",
    ".........................######ooo#ooo#ooo#ooooooo#o###+++++++++++++++++#######++++######.......",
    ".........................######oooo#oooooooooooooooo###++++++++++++++#o#o#o#o++++#######........",
    "..........................#####o#ooo#ooo#ooo#ooo#ooo###+++++++++++#########++++########.........",
    "..........................######ooo#oooooooooooooooo###+++++++o#o#o#o#o#+++++########...........",
    "...........................#####oo#ooo#ooo#ooo#ooo#o##++++###########++++++#########............",
    "...........................#####ooo#oooooooooooooooo##o#o#o#o#o#o#+++++++#########..............",
    "...........................######ooo#ooo#ooo#ooo#oo###########+++++++++##########...............",
    "............................####ooo#ooooooooooooooo###o#o#++++++++++###########.................",
    "............................####oo#ooo#ooo#ooo#ooo####+++++++++++############...................",
    "............................####ooooooooooooooooooo###++++++++#############.....................",
    ".............................####ooo#ooo#ooo#ooo#oo##++++++#############........................",
    ".............................###oooooooooooooooooo###++###############..........................",
    ".............................###oo#ooo#ooo#ooo#ooo#################.............................",
    ".............................###ooooooooooooooooo###############................................",
    ".............................####ooo#ooo#ooo#ooo#############...................................",
    ".............................####ooooooooooooooo#########.......................................",
    "..............................#####ooo#ooo#ooo########..........................................",
    "...............................#####ooooooooo#####..............................................",
    "................................######oo#oo######...............................................",
    ".................................##############.................................................",
    "...................................###########..................................................",
    "....................................#########..................................................."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%44,press=pulse(t,5,15,17,28)-.18*pulse(t,26,30,32,39);
    paint(insole);
    resize(upper,73,80,1+.03*press,1-.18*press,(x,y,c,u,v)=>{
      const n=y>71?11:x>98?9:y<48?5:7;
      dot(u,v,c==='+'?shade(u,v,n):c);
    });
    return canvas;
  };
})();
return slipper_mono;
},
function(){
const strawhat_mono = (() => {
  // 麦わら帽子　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const brim = { x: 0, y: 43, rows: [
    "..................................................#....##....#.....#....#................................................",
    "............................................##..##o####oo####o#####o####o#....#..........................................",
    ".......................................#####oo##o#oo##o#o#####o####oo#o#oo####o#...#.....................................",
    "..................................#####oo####o#######o####oo####o####o########oo###o##..#................................",
    ".............................#####o###o#o###o###o#o#ooo#ooooo#ooooo#ooo#o#o#o##o####o###o#...#...........................",
    "...........................##oo####o#######o#o###o#o#o#o###o#o###o###o#o#o#o###oo##o#####o###o#..........................",
    "........................######o###ooo#o#ooooooo#ooooo#ooooooooo#ooooo#ooo#ooo#ooo#o#oo##o####oo####......................",
    ".....................####oo####o#o#oo##ooo##oooo#ooo###oo##oo##ooo#ooo#ooo#ooo##oo#ooo#o#o#######oo#.#...................",
    "...................##o##o#ooo#ooo#ooooo#ooooooooo#ooo#ooooooooo#ooo#ooo#ooo#ooooooo#ooo#ooooo###o#o##o#..................",
    ".................####oo##ooo###o###o#oo##ooo###oo##ooo#oo###o###oo###o###oo##o###ooo#o###o###o#o######o#.#...............",
    "...............##o##ooooo#ooo#ooooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#ooo#ooooooo#ooooo#ooo####o#..............",
    ".............#####oo##ooo##ooo#o#o#oo##oo##ooo#ooo#ooo##oo##oo##oo#ooo#oo##o###oo#oo#o##oo#o#o##oo#oo#####o###...........",
    "...........###o#ooooo#ooooooo#ooo#ooo#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooooo#ooooooo#o#ooooooooooooooooo###oo#..........",
    "..........####oo###ooo#o###oo##o#o###oo##o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#o#####ooo#####oo####o##.........",
    ".........##oo#ooooooooooo#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooooooooo#o#ooooooo#ooooo#o##o#........",
    ".......####oo##ooo##oo#ooo##o##oo##oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###o##ooo###o#ooo###ooo####o##......",
    "......##o#ooooo#ooooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooo#ooooooo#ooooo###o#.....",
    ".....####o###ooo#o#o#o#o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo###o#o###ooo####oo#....",
    "....####ooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooo#ooooo####....",
    "....##oo#o#ooo#ooo#ooo##o##oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###oooo###ooo#o#oooo###o#...",
    "...#o#ooooo#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooo#ooooo##o#..",
    "..#####o###o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###ooo###ooo###o#..",
    "..###oooo#ooooo#o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo#o#o#.",
    ".####o#ooo##oo###o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o###ooo##oo######.",
    ".###o#ooooooo#ooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#ooooo#ooooo#o#.",
    "#####o#o###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o###o#",
    "####ooo#ooooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#ooo#ooooo#o##",
    "###o#o#o###ooo#ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#ooo#o###o#o#o#",
    "####ooo#o#ooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#ooo#o#ooo#o##",
    "###o#o###ooo#o#ooo#o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#ooo#",
    "####ooooo#ooo#o#ooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#ooooooooooo####",
    "#####o#o#o#ooo##oo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#oo#oooo##oo#o#o###",
    "####ooooo#ooooo#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooooo#o#o##",
    "######oo###ooo###ooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#o###ooo#oo####",
    "####o#ooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#oo###",
    "#######ooo##oo#o###ooo###ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooo#oo#o#o#o#o#ooo#######",
    "######ooooo#ooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#o#ooooooooooo#o####",
    ".########o#o###o#o###ooo#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oo####o#o#o#o#o#o#o###o####.",
    ".#######ooooo#ooooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo#ooo#ooo#ooooo#######.",
    ".##########ooo##oo#oo##ooo#o###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###o##o#o#o#o#o#o#o####o#######.",
    "..####o###o#ooo#ooooooo#ooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooooo###o####..",
    "...##########ooo###ooooo###oooo######ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##oo##o##o##ooo#oo##ooo###o########...",
    "...#####o###o#ooooo#ooooooo#o#ooooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooo#ooooooooooo#o###o#####...",
    "....#####o######ooo####oooo####o#ooooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooo###o#####o#ooo###o##oo###o##ooo##########....",
    ".....#####o#o###o#ooooo#ooooooo#o#o#ooooooo#o#ooooooo#ooooooooooo#ooo#ooo#ooo#o#ooo#ooo#o#o#ooooooo#ooo#o###o#o#####.....",
    "......###############ooo#o#o#ooo###o#####oo##oo####o###o###oo##oo##o###o###ooo###oo####o#o#ooo###o####oo###########......",
    ".......#######o#o###o#o#ooo#o#ooooooo#o#o#ooooooooo#ooooo#ooo#ooooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#ooo#o###o#o#######.......",
    "........#########o#######o#oooo####ooo#oo##########o###oo##oo###oo#ooo###o###o#o###ooo###o###o#o#o#######o#######........",
    ".........#######o#o#o###o#o#ooooo#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#ooo#ooo#o###o#o#o#######.........",
    "...........################o###o#o#o###o###ooo#o#o#o#ooo#ooo#o##oo###o#o#ooo###oo##o#o#o#o####################...........",
    "............########o#o#o#o#####o#o#o#o#ooo#ooo#o#o#ooooo#ooooooooo#ooo#o#o#o#ooo#ooo#o#o#####o#o#o#o########............",
    "..............###########o###o#######o###o##oo#o#ooo###oo####o###o#o#o#ooo#o#ooo#####o#######o###o#########..............",
    "................##########o#o#o#o#o#######o#o#o#o#ooo#ooooo#ooooo#ooo#o##oo#o#o###o###o#o#o#o#o##########................",
    ".................##################################o#######o###o###o####################################.................",
    "....................############o#o#o#o#o#o#o#o#o#o###############o#####o#o#o#o#o#o#o#o#o############....................",
    "......................###############o###o###o###o###o###o###o###o###o###o###o###o#################......................",
    ".........................#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.........................",
    "............................#################################################################............................",
    "...............................###########################################################...............................",
    "....................................#################################################....................................",
    ".........................................#######################################.........................................",
    ".................................................#######################................................................."
  ] };

  const crown = { x: 21, y: 12, rows: [
    "................................###############................................",
    "...........................#########################...........................",
    "........................################################.......................",
    "......................####################################.....................",
    "....................########################################...................",
    "..................############oooooooooooooooooooo############.................",
    "................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............",
    "...............########ooooooooooooooooooooooooooo#oooooo########..............",
    "..............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............",
    ".............######ooooooooo#ooo#ooooooooo#ooooo#o#o#o#o#oooo######............",
    "............######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######...........",
    "...........######ooooo#ooo#ooooooooooooooooooo#ooooooo#ooo#oooo######..........",
    "..........######o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#####.........",
    ".........######ooooooooooooooooooooooooooo#ooooooooooo#o#o#o#o#o#o#####........",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    "........#####ooooooooooooo#ooooooooooooo#ooooooooooooo#ooo#ooo#oooo#####.......",
    ".......#####o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o######......",
    ".......#####oooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#oo####......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    "......#####ooooooooooooooooooooooooooo#ooooooooooooooooooo#o#o#ooo#ooo####.....",
    "......####o#o#o#ooo#o#o###o###o###o#o#o#ooo#o#o###o#o#o#o#o#o#o#o#o#o######....",
    ".....#####oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    ".....####ooooo#ooo#ooooooooooooooooooo#ooooooooooooooooooo#ooo#o#o#oooo#####...",
    "....######o#o#o#o#o#ooo#o#o###o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#####...",
    "....#####ooo#ooooooooooooooooooooooo#ooooooooooooooo#ooooo#o#o#o#ooo#o######...",
    "....####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#####...",
    "....####oooooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo######...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####...",
    "...#####oooooooo#ooooooooooooooo#ooo#ooooooooo#ooooo#ooooooo#o#o#o#o#o#o####...",
    "...#####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####...",
    "...#####oooooooooooooo#ooooooo#ooooooooooooooooooo#ooooo#o#ooo#ooo#ooo#o####...",
    "...#####o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o######..",
    "...#####oooooooo#ooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#######..",
    "...#######o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    "...#########oooooooooooooooooooooooooooooooooooooooooooooo#ooooooo###########..",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    "..#######o#######ooooooooooooooooooooooooooooooooooooooooo#o#o#######o#######..",
    "..##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################..",
    "..#####ooo#o#o##########ooooooooooooooooooooooooooooooooo########o#o#ooo######.",
    "..########o###################o#o#o#o#o#o#o#o#o#o#o#o###############o#########.",
    "..#######o###oo##o###o###############oooooooo################o###ooo#o########.",
    ".###############o###############################################o#############.",
    ".####o#o#o#ooo#o#ooooo#o#o#o#o#o###################o#o#o#o#ooooo#o#o#o#o######.",
    ".#########o#o#########o#o#################################o###################.",
    ".####o###o#o#o###o###o###ooo#ooo#o###o###o###o###o#o#ooo#o###o###o###o########.",
    ".###########o###################o#o#o#o#o#o#o#o#o#o###########################.",
    ".####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "############o#o################################################################",
    "#####o###o###oo##oo##o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "############o#o###o############################################################",
    "#####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####",
    "##############o################################################################",
    "#####o########o##o###o###o###o###o###o###o###o###o###o###o###o###o#######o#####",
    ".#############################################################################.",
    ".######o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o######.",
    "..###########################################################################..",
    "..#######o###o###########o###o###o###o###o###o###o###o###########o###o#######..",
    "...#########################################################################...",
    "....#########o#o#o#o###############o#o#o#o#o#o###############o#o#o#########....",
    ".....######################################################################....",
    "......###########o###o###o###############################o###o############.....",
    ".......#################################################################.......",
    ".........################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################........",
    "...........##########################################################..........",
    ".............######################################################............",
    "...............#################################################...............",
    "..................###########################################..................",
    "......................####################################.....................",
    "............................########################..........................."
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

  const { round:R, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const flick=pulse(t,3,17,20,36)-.34*pulse(t,32,39,41,51);
    paint(brim,0,0,(x,y,c)=>{
      const tip=max(0,x-74)/46;
      dot(x,y-R(14*tip*tip*flick),c);
    });
    paint(crown);
    return canvas;
  };
})();
return strawhat_mono;
},
function(){
const scarf_mono = (() => {
  // マフラー　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tail = { x: -19, y: -17, rows: [
    ".....#############################.....",
    "...#################################...",
    "..###################################..",
    "..###################################..",
    ".#####o++++++++++++++++++++++++++#####.",
    ".####+o+++++++++++++++++++++++++++####.",
    ".####+o+++++++++++++++++++++++++++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o#+++#+#+++#+#+++#+#+++#+#++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++#++####.",
    ".####+o++#+++++#+++++#+++++#+++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+oo+++o+o+++o+o+++o+o+++o+o++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++#++####.",
    ".####+o++o+++++o+++++o+++++o+++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o#+++#+#+++#+#+++#+#+++#+#++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++o++####.",
    ".####+o++#+++++#+++++#+++++#+++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+oo+++o+o+++o+o+++o+o+++o+#++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++#++####.",
    ".####+o++o+++++o+++++o+++++o+++o++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o#+++#+#+++#+#+++#+#+++#+#++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++#++####.",
    ".####+o++#+++++#+++++#+++++#+++#++####.",
    ".####+o++++++++++++++++++++++++o++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+oo+++o+o+++o+o+++o+o+++o+o++####.",
    ".####+o+o+o+++o+o+++o+o+++o+o++#++####.",
    ".####+o++o+++++o+++++o+++++o+++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####ooooooooooooooooooooooooooooo####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    ".####ooooooooooooooooooooooooooooo####.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#####.",
    ".####ooooooooooooooooooooooooooooo####.",
    ".####oo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".####+o++++++++++++++++++++++++#++####.",
    ".#####################################.",
    ".#####################################.",
    ".#####################################.",
    ".####+++++++++++++++++++++++++++++####.",
    ".####+++++++++++++++++++++++++++++####.",
    ".#####+++++++++++++++++++++++++++#####.",
    ".#####################################.",
    ".#####################################.",
    ".#####################################.",
    ".###o#o###o#o###o#####o###o#o###o#o###.",
    "###o#o#####o###o#o###o#o###o#####o####.",
    "####o#####o###o#o#####o###o#####o#o###.",
    "###o#o#####o###o#####o###o#o#####o####.",
    "####o#####o###o#o#####o###o#####o#o###.",
    "###o#o#####o###o#####o###o#o#####o####.",
    "####o#####o###o#o#####o###o#####o#o###.",
    "###o#o#####o###o#########o#o#####o####.",
    ".###o#########o#o#########o#####o#o###.",
    ".##############o#################o#o###",
    "..#####..##########..#############o###.",
    "....#.....#########....######..#######.",
    "............######........#.....#####..",
    "...............#..................#...."
  ] };

  const wrap = { x: 6, y: 3, rows: [
    "..........................................#########################...........................................",
    "..................................#########################################...................................",
    "..............................##################################################..............................",
    "..........................##########################################################..........................",
    ".......................################################################################.......................",
    "....................#####################o###o###o###o###o###o###o###o###################.....................",
    "..................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############...................",
    "................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.................",
    "..............##########o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o##########...............",
    ".............############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###########.............",
    "...........#########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#########............",
    "..........#########o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#######...........",
    ".........#######o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#######..........",
    "........#########o###o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o###o###o###o###o#######.........",
    ".......#######o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "......#######o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......",
    ".....#######o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......",
    ".....########o###o#o#o###o###o###o###o###o#######################o###o###o###o###o###o###o###o###o######......",
    "....######o#o#o#ooooo#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o#o######.....",
    "...######o#o#o#o#ooo#o#o#o#o#o#################################################o#o#o#o#o#o#o#o#o#o#o######....",
    "...#####o#o#o#ooooo#o#o#o#o#######################################################o#o#o#o#o#o#o#o#o#o#####....",
    "..#######o###o#o#o###o###############################################################o###o###o###o###o#####...",
    "..######o#o#ooooo#o#o###############o###o###o###o###o###o###o###o###o###o###############o#o#o#o#o#o#o######...",
    "..#####o#o#o#ooo#o#########################################################################o#o#o#o#o#o#####...",
    ".#####o#o#ooooo#o#########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#########o#o#o#o#o#o#####..",
    ".########o#o#o###################################################################################o##########..",
    ".#######o#o#o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o#o##########.",
    "#####o###o#o#####################################################################################o###########.",
    "######o###########o###o###o###o###o###o###############.###############o###o###o###o###o###o###########o######.",
    "#####o#o################################.............................##############################o#o#######.",
    "######o#o#######o###o###o###o######.......................................######o###o###o###o#####o#o#o######.",
    "#####o#o#o#####################...............................................###################o#o#o########",
    "######o#o#o#######o###o###o##...................................................##o###o#######o#o#o#o#o#######",
    "#####o#o#o#o#o#############.......................................................###########o#o#o#o#o########",
    "######ooooo#o#o##########.......................................................##########o#o#o#o#o#o#o#######",
    "#####o#o#ooo#o#o#o##########................................................###########o#o#o#o#o#o#o#o########",
    "######o#ooooo#o#o#o#############.......................................#############o#o#o#o#o#o#o#o#o#o#######",
    "#####o#o#o#o###o#o#o#o###############...........................#################o#o#o#o#o#o#o#o#o#o#o########",
    "######o#o#ooooooo#o#o#o#o#####################################################o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    "#####o#o#o#o#o#o#o#o#o#o#o#o###############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    ".#####o#o#o#o#o#ooo#o#o#o#o#o#o#o###################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".########o#o#o###o###o###o#o#o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########",
    ".#####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######",
    ".######o###o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".#####o#o#o#o#o#o#o#o#ooooooooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    "..#####o#####o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "..#####o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    "...######o#o#########o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "....#######o#o###########o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    ".....######o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    ".......######o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o########......",
    "........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".........######o#o#o#o#o#############################################################o#o#o#o#o########........",
    "..........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "...........########o#o#o#o#o#######################################################o#o#o#o#o########..........",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........",
    ".............##########o#o#o#o#o#o###########################################o#o#o#o#o#o#########.............",
    "...............###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########..............",
    "................#############o#o#o#o#o#o#o#o#########################o#o#o#o#o#o#o############................",
    "..................################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..................",
    ".....................######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################....................",
    ".......................################################################################.......................",
    "..........................##########################################################..........................",
    "..............................##################################################..............................",
    "..................................##########################################..................................",
    "..........................................#########################..........................................."
  ] };

  const fold = { x: 48, y: 14, rows: [
    "........................................................#......",
    ".......................................................###.....",
    "......................................................#####....",
    ".....................................................#######...",
    "....................................................########...",
    "...................................................#####o####..",
    "...................................................####o#####..",
    "..................................................####o#o####..",
    ".................................................####o#o#o####.",
    "................................................####o#o#o#####.",
    "...............................................####o###o######.",
    "..............................................####o#ooooo#o###.",
    ".............................................####o#o#o#o#o####.",
    "............................................####o#ooooo#o#o###.",
    "...........................................####o###o#o#o######.",
    "..........................................####o#ooooo#o#o#o####",
    "........................................#####o#o#o#o#o#o#o#####",
    ".......................................#####o#ooooo#o#o#o#o###.",
    ".....................................######o###o#o#o###o######.",
    "....................................######o#ooooo#o#o#o#o#o###.",
    "..................................#######o#o#o#o#o#o#o#o#o####.",
    "................................######o#o#ooooo#o#o#o#o#o#o###.",
    "...............................########o#o#o#o#o###o###o######.",
    ".............................#######o#o#ooooo#o#o#o#o#o#o#####.",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".........................#######o#o#ooooooo#o#o#o#o#o#o#o####..",
    ".......................########o###o#o#o###o###o###o###o#####..",
    "....................########o#o#o#ooooo#o#o#o#o#o#o#o#o#o###...",
    "..................#########o#o#o#o#o#o#o#o#o#o#o#o###o#o####...",
    "...............#########o#o#o#ooooooo#o#o#o#o#o#o#o#o#o####....",
    "............###########o###o#o#o#o#o###o###o###o###o#######....",
    ".......#############o#o#o#ooooooo#o#o#o#o#o#o#o###o#o#o###.....",
    "...##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.....",
    "..############o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".##########o###o###o#o#o#o#o###o###o###o###o###o###o####.......",
    "####o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o###o#o#o####........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o####.........",
    "####o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "###o###o#o#o#o#o###o###o###o###o###o###o###o###o#####..........",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...........",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "###o###o###o###o###o###o###o#######o###o########...............",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######................",
    "###o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o######.................",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...................",
    "###o###o###o###o#######o###o###o###o#######....................",
    "####o#o#o#o#o#o###o#o#o#o#o#o#o#o########......................",
    "###o#o#o#o#####o#o#o#o#o#o#o#o#########........................",
    ".#####o#o#o#o#o#o#o#o#o#o#o###########.........................",
    "..#########o###o###o###o############...........................",
    "...#########o#o#o#o#o############..............................",
    ".....#########################.................................",
    ".......####################....................................",
    "..........#############........................................",
    ".............#####............................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 13, 1, 1);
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%56)*PI/28;
    for(const back of [true,false]){
      paint(tail,0,0,(x,y,c)=>{
        const dx=back?23+.21*y*sin(a-y/32):-16-.18*y*sin(a-y/34+2);
        const u=60+x+R(dx),v=60+y+(back?-9:5);
        if(v>=46)dot(u,v,c==='+'?shade(u,v,back?10:8):c);
      });
    }
    paint(wrap);
    paint(fold);
    return canvas;
  };
})();
return scarf_mono;
},
function(){
const sunglasses_mono = (() => {
  // サングラス　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const framePair = { x: -2, y: 29, rows: [
    "..........................####.................................................................####..........................",
    "................########################.............................................########################................",
    "...........##################################...................................##################################...........",
    ".........#######################################.............................#######################################.........",
    ".......############################################.......................############################################.......",
    ".....################################################...................################################################.....",
    "....###################################################...............###################################################....",
    "...######################################################...........######################################################...",
    "...###############o#o#o#ooo#ooo#ooo#ooo###################.........##################oo#ooo#ooo#ooo#o#o#o#o###############...",
    "..#############o###o###o###o###o###o###o#o#o###############.......###############o#o###o###o###o###o###o###o###o###########..",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###########################ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########..",
    ".########o###o###o###o###o###o###o###o###o###o###o#########################o#o###o###o###o###o###o###o###o###o###o##########.",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "###########################################o###o###########################o###o#############################################",
    "######################################################o#o#o#o#o#o#o#o#o######################################################",
    "#########o###################################################o#o###################################################o#########",
    "#######ooo########################################o#o#o#o#ooo#o#ooo#o#o#o#o######################################ooo#########",
    "#######ooo###############################################o#########o#############################################ooo#########",
    "##################################################o#o#o#o#o#o#o#o#o#o#o#o#o##################################################",
    "#############################################################################################################################",
    "################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################",
    ".###########################################################################################################################.",
    ".#################################################o#o#o#o#o#o#o#o#o#o#o#o#o#################################################.",
    ".###########################################################################################################################.",
    ".#################################################o#o#o#o###########o#o#o#o#################################################.",
    ".###########################################################################################################################.",
    ".###########################################################################################################################.",
    "..#########################################################################################################################..",
    "..#########################################################################################################################..",
    "...#######################################################################################################################...",
    "....#####################################################################################################################....",
    ".....#########################################################.#########################################################.....",
    ".....#########################################################.#########################################################.....",
    ".....#########################################################.#########################################################.....",
    ".....#########################################################.#########################################################.....",
    "......########################################################.########################################################......",
    "......########################################################.########################################################......",
    "......#######################################################...#######################################################......",
    "......#######################################################...#######################################################......",
    "......#######################################################...#######################################################......",
    ".......#####################################################.....#####################################################.......",
    ".......#####################################################.....#####################################################.......",
    ".......#####################################################.....#####################################################.......",
    ".......####################################################.......####################################################.......",
    "........###################################################.......###################################################........",
    "........#######o##########################################.........##########################################o#######........",
    ".........#######o###############################o#########.........#########o###############################o#######.........",
    ".........########o#######################################...........#########o######################################.........",
    "..........########o###########################o##########...........##########o###########################o########..........",
    "..........#########o#o#######################o##########.............##########o#######################o#o#########..........",
    "...........###########o#####################o##########...............##########o#####################o###########...........",
    "...........##############o###############o#############...............###########o###################o############...........",
    "............##############o#o#########o#o#############.................#############o#o#########o#o##############............",
    ".............################o#o#o#o#o###############...................###############o#o#o#o#o################.............",
    "..............######################################.....................######################################..............",
    "................###################################.......................###################################................",
    ".................################################...........................################################.................",
    "...................#############################.............................#############################...................",
    ".....................#########################.................................#########################.....................",
    ".......................#####################.....................................#####################.......................",
    "...........................#############.............................................#############..........................."
  ] };

  const lenses = { x: 12, y: 42, rows: [
    "................##.............................................................##................",
    ".......#o###o###o###o###o##...........................................##o###o###o###o###o#.......",
    "....##########################.....................................##########################....",
    "..###############oooo############...............................###########oooo################..",
    "#############ooooooooo############.............................########ooooooooo################.",
    "o###o###o###ooooooooo###o###o###o##...........................##o###o#ooooooooo#o###o###o###o###o",
    "###########oooooo##o################.........................########oooooo##o###################",
    "##########oooo####o##################.......................########oooo####o####################",
    "##########ooo####o###################.......................########ooo####o#####################",
    "o###o###ooooo###o###o###o###o###o###o......................#o###o##ooo##o#o#o###o###o###o###o###o",
    "###o####oooo###o#####################.......................######oooo###o#######################",
    "####o##oooo##########################.......................#####oooo#######################o####",
    "#####o#ooo###########################.......................#####ooo#####################o###o###",
    "o###o#o#o#o#o###o###o###o###o###o###o.......................o###o#o#o###o###o###o###o#o#o#o#o###o",
    "###o###o###o#########################.......................#######################o###o###o#####",
    "####o#o#o#o#o#o#o####################.......................####################o#o#o#o#o#o#o####",
    "#####o###o###o###o###################.......................#################o###o###o###o#######",
    "o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o.......................o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o",
    ".######o###o###o###o###o#############.......................###########o###o###o###o###o###o####.",
    ".#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o.......................o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.",
    ".o###o###o###o###o###o###o###o###o###.......................#o###o###o###o###o###o###o###o###o##.",
    ".#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.........................#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.",
    ".######o###o###o###o###o###o###o####.........................######o###o###o###o###o###o###o####.",
    ".#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.........................#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.",
    "..#o#o#o#o###o###o###o###o###o###o#o.........................o#o#o###o###o###o###o###o###o#o#o#..",
    "..o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o...........................o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o..",
    "..#o#o#o#o#o###o###o###o###o###o#o#...........................#o#o#o###o###o###o###o#o#o#o#o#o#..",
    "...#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#.............................#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#...",
    "...o#o#o#o#o#o###o###o###o###o#o#o.............................o#o###o###o###o###o#o#o#o#o#o#o...",
    "....o#o#o#o#o#o#o#o#o#o#o#o#o#o#o...............................o#o#o#o#o#o#o#o#o#o#o#o#o#o#o....",
    "....#o#o#o#o#o#o#o#o###o###o#o#o#...............................#o#o###o###o###o#o#o#o#o#o#o#....",
    ".....#o#o#o#o#o#o#o#o#o#o#ooo#o#.................................#o#o#o#o#o#o#o#o#o#o#ooo#o#.....",
    "......#o#o#o#o#o#o#o#o#o#o#o#o#...................................#o#o#o#o#o#o#o#o#o#o#o#o#......",
    ".......#o#ooooo#o#o#o#ooo#o#o#.....................................#o#o#ooo#o#o#o#ooooo#o#.......",
    "........#o#o#o#o#o#o#o#o#o#o.........................................o#o#o#o#o#o#o#o#o#o#........",
    "..........o#o#o#o#o#o#o#o#o...........................................o#o#o#o#o#o#o#o#o..........",
    "............#o#o#o#o#o#o.................................................o#o#o#o#o#o#............"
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

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%58;
    paint(framePair);
    paint(lenses,0,0,(x,y,c)=>{
      const d=x-60+R((y-60)/2)-R(2.3*(2*t-31));
      dot(x,y,t<32&&d>=0&&d<7?(d<5?'o':shade(x,y,3)):c);
    });
    return canvas;
  };
})();
return sunglasses_mono;
}
]);
