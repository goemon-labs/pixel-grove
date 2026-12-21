window.pixelBatch("1271-mono",[
function(){
const watermelon_plain_mono = (() => {
  // すいか　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const melon = { x: 3, y: 13, rows: [
    "........................................................###........................................................",
    "..............................................#######################..............................................",
    "..........................................###############################..........................................",
    ".......................................#####################################.......................................",
    "....................................#####################o#####################....................................",
    "..................................#############ooooooooooooooooooooo#############..................................",
    "................................###########ooooooooooooooooooooooooooooo###########................................",
    "..............................##########ooooooooooooooooooooooooooooooooooo##########..............................",
    "............................#########ooooooooooooooooooooooooooooooooooooooooo#########............................",
    "..........................#########ooooooooooooooooooooooooooooooooooooooooooooo#########..........................",
    "........................#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########........................",
    ".......................########ooooooooooooooooooooooooooooooooooooooooooooooooooooo########.......................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    "....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....................",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    "................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######................",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...............",
    "..............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............",
    "............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.....",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.......",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######............",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.............",
    "..............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######..............",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...............",
    "................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..................",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    "....................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######....................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    ".......................########ooooooooooooooooooooooooooooooooooooooooooooooooooooo########.......................",
    "........................#########ooooooooooooooooooooooooooooooooooooooooooooooooo#########........................",
    "..........................#########ooooooooooooooooooooooooooooooooooooooooooooo#########..........................",
    "............................#########ooooooooooooooooooooooooooooooooooooooooo#########............................",
    "..............................##########ooooooooooooooooooooooooooooooooooo##########..............................",
    "................................###########ooooooooooooooooooooooooooooo###########................................",
    "..................................#############ooooooooooooooooooooo#############..................................",
    "....................................#####################o#####################....................................",
    ".......................................#####################################.......................................",
    "..........................................###############################..........................................",
    "..............................................#######################..............................................",
    "........................................................###........................................................"
  ] };

  const stem = { x: 47, y: -1, rows: [
    "..................##########..........",
    "...............################.......",
    "..............##################......",
    ".............#########o##########.....",
    "............#####o#o#o#o#o#o######....",
    "...........#####o###o#o#o#o#o######...",
    "..........#####ooooooooooooooo#o####..",
    ".........#####o#ooo#ooo#ooo###o######.",
    "........#####ooooooo#o#o#o#o#o#o#o####",
    ".......#####o#o#o###########o#o#o#####",
    "......#####ooooo#o###o#o#o##ooooooo###",
    "......####o#ooo##############oo#ooo###",
    ".....####o#ooo#o###o###########o#o####",
    ".....#####o#o########################.",
    ".....####ooooo###o######.###########..",
    "....######o#o#o###o###.......######...",
    "....#####ooo#o#o#o####........####....",
    "....####o#o#o###o####.................",
    "....###o#o#######o###.................",
    "....##################................",
    "...####################...............",
    "..##########o#o#########..............",
    ".########oooo############.............",
    "########################..............",
    ".######################...............",
    "..####################................",
    "...##........######..................."
  ] };

  const light = { x: 23, y: 31, rows: [
    ".......................oo................................................",
    "...................ooooo.................................................",
    ".................oooooo..................................................",
    "...............ooooooo...................................................",
    "..............ooooooo....................................................",
    ".............oooooo......................................................",
    "...........ooooooo.......................................................",
    "..........ooooooo........................................................",
    ".........ooooooo.........................................................",
    "........ooooooo..........................................................",
    ".......oooooo...o........................................................",
    ".......ooooo...ooo.......................................................",
    "......ooooo...ooooo......................................................",
    ".....ooooo.....ooo.......................................................",
    "....ooooo.......o........................................................",
    "....oooo.................................................................",
    "...oooo.....o............................................................",
    "...oooo....ooo...........................................................",
    "..oooo....oooo...........................................................",
    "..ooo....oooo............................................................",
    ".ooo.....ooo.............................................................",
    ".oo.....ooo..............................................................",
    ".o.....ooo...............................................................",
    "oo....ooo................................................................",
    "o......o.................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    ".........................................................................",
    "........................................................................o",
    ".......................................................................o.",
    "......................................................................o..",
    ".....................................................................o...",
    "....................................................................o....",
    "...................................................................o.....",
    "..................................................................o......",
    ".................................................................o......."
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

  const { round:R, sin, cos, PI, abs, floor, min, max, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72,roll=sin(t*PI/36);
    const dx=R(2*roll)*2,shift=R(3*roll)*2;
    paint(melon,0,0,(x,y,c)=>{
      if(c==='#'){dot(x+dx,y,c);return;}
      const h=max(-1,min(1,(y-68)/51));
      const radius=max(1,53*sqrt(1-h*h));
      const u=max(-1,min(1,(x-60+h*shift)/radius));
      const theta=Math.asin(u)-.17*roll;
      const pattern=cos(theta*10+.44*sin(floor(y/4)*1.32+u*3)+.12*sin(y*1.07));
      const v=((x-44)/60)**2+((y-45)/58)**2;
      const base=v<.33?2:v<.91?4:v<1.32?7:10;
      const stripe=v<.33?10:v<.91?13:16;
      const n=abs(u)>.96||pattern>.23?stripe:pattern>-.28?base+2:base;
      dot(x+dx,y,shade(x,y,n));
    });
    const tip=sin((t-5)*PI/36);
    paint(stem,0,0,(x,y,c)=>dot(x+dx+shift+R((21-y)*tip/5),y,c));
    paint(light,dx);
    return canvas;
  };
})();
return watermelon_plain_mono;
},
function(){
const blueberry_plain_mono = (() => {
  // ブルーベリー　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const berry = { x: 1, y: 7, rows: [
    ".......................................................#############...................................................",
    "................................................##########################.............................................",
    "...........................................##################################..........................................",
    "........................................########################################.......................................",
    ".....................................##############################################....................................",
    "..................................####################o##############################..................................",
    "................................#############o#o#o#o#o#o#o#o#o#o#######################................................",
    "..............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################..............................",
    "............................#########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o###o##########.............................",
    "...........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...........................",
    ".........................########o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o##################.........................",
    ".......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################........................",
    "......................######oo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o###o###o########.......................",
    ".....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################.....................",
    "...................######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###############....................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o###o#########..................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.................",
    "...............######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#############................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############................",
    ".............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o###o#########..............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###############.............",
    "............#####o#o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o############.............",
    "...........#####o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############............",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o###o########...........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############...........",
    ".........####o#o#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###########..........",
    "........######o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.........",
    "........####oo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o###o######.........",
    ".......#####o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################........",
    "......#####o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o############.......",
    "......######o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.......",
    ".....######ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o###o#####......",
    ".....#####o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############......",
    ".....####o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###########......",
    "....######o#o#o#o#o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.....",
    "....#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o###o######.....",
    "...#######o#o#o#o#ooooooo#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o################....",
    "...######o#o#o#o#ooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###########....",
    "...#####o#o#o#o#o#ooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...",
    "..#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o###o########...",
    "..########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################...",
    "..#####o#o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##########...",
    ".#######o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################..",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#####..",
    ".#########o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##################..",
    ".######o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    ".#######o#o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.",
    ".######o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o######.",
    "######o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###############.",
    "#######o#o#o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.",
    "########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    "#######o#o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#######",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####################",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    "#######o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#######",
    "##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    "#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#######",
    "##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####################",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################",
    "#######o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o###o#######",
    "##########o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####o##############",
    "#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################",
    ".######o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo###o###o######.",
    ".#############o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###############.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##############.",
    ".#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.",
    ".######o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.",
    "..############o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#####o################..",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..",
    "..##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########################..",
    "...####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o###o####...",
    "...###############o###o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#######o#################...",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############....",
    "....################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o##################....",
    "....#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######.....",
    ".....#################o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o#######o###################.....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o################.....",
    ".....###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o####################......",
    "......#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o###o#####......",
    "......########################o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#################################.......",
    ".......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o##################.......",
    ".......#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################........",
    "........#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o###o######.........",
    ".........#############################o###o###o###o###o###o###o###o###o#######################################.........",
    ".........##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################..........",
    "..........##############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################################...........",
    "..........#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########...........",
    "...........###########################################o####################################################............",
    "............#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################.............",
    ".............############################################################################################..............",
    "..............#####o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########...............",
    "..............#########################################################################################................",
    "...............######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########################.................",
    "................####################o#o#o############################################################..................",
    ".................######o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o########...................",
    "..................########################o###o###########################o########################....................",
    "...................########################o#o#o#o#o#o#############o#o#o#o#o######################.....................",
    "....................########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.......................",
    "......................#########o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######........................",
    ".......................###############################o###o###o###o###########################.........................",
    ".........................###################################################################...........................",
    "..........................#################################################################............................",
    "...........................############o###o###o###o###o###o###o###o###o###o#############..............................",
    ".............................##########################################################................................",
    "................................#####################################################..................................",
    "..................................#################################################....................................",
    "....................................#############################################......................................",
    "......................................########################################.........................................",
    ".........................................##################################............................................",
    ".............................................###########################...............................................",
    "..................................................################....................................................."
  ] };

  const calyx = { x: 39, y: 12, rows: [
    "..................................##........................",
    ".................................####.......................",
    "................................######......................",
    "...............................#######......................",
    "..............................######o##.....................",
    "..............................######o##.....................",
    ".............................#######oo##....................",
    "..........###...............###o###o#o##....................",
    ".........######.............########o#o##...................",
    "........#########..........##o#o###o#oo##...................",
    "........######o#####......########o###o###..................",
    ".........######oo#####...####o#####o#o#oo##.................",
    ".........#######o#o#######o#o#o#o#o#o###o##.................",
    ".........########o#ooo#ooo#ooo#ooo#ooo#o#o####..............",
    ".........#########o#o#o#o#o#o#o#o#o#o#o##o################..",
    "..........###o#####ooooooooo#o####ooooooooo################.",
    "..........##########o#o#o###########o#o#o###################",
    "..........###o#o###ooo#################ooo#o#o#o#o#o#######.",
    "..........########o#o###################o#o###############..",
    "...........##o#o#ooo#####################ooo#o###########...",
    "...........#####o#o#######################o#########o###....",
    "...........####ooo###############################o#ooo##....",
    "...........#####o#o###############################o#o##.....",
    "...........####ooo###########################o#o#oo###......",
    "............####o###########################o###o####.......",
    "...........####o#############################o#oo##.........",
    "..........###oo###############################o###..........",
    "........###ooo#o#######################o#####oo##...........",
    ".......###o#o#o#o#####################o#o###o###............",
    ".....###oo#o#o#######################o#o#o##o##.............",
    "....####o#############o#o#o#o#o#o#o#o#o#o#######............",
    "..###################o#o#o#########o#o#o#o#ooo##............",
    ".###############o###o#o#o#o#o#o#o#o#o#o#o###o####...........",
    "###########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##oo#o####..........",
    ".#################o###o#o#o#o#o#o#o#o#o##oo#######..........",
    "..#######o#o#o#o#o#ooo###o#o#o#o#o#o###ooo###o#o###.........",
    "...###################o#o###o#o#o###o#o#o##########.........",
    "......#########o#o#o#o#ooo#####o#o#ooo#o#o##########........",
    ".........###########o#o#o#o#ooo#ooo###o###o#########........",
    "............#######ooo#o#o#####o#o#o#o#o#o#o#o#######.......",
    "................####o#o#o#o###########o#o#o#o#o#######......",
    "...................##o#o#o#####o#o#o#################.......",
    "....................##o#o#o#########################........",
    ".....................##o#o#####o#o####......................",
    ".....................###o#o##########.......................",
    "......................##oo#####o####........................",
    ".......................##oo#######..........................",
    "........................##o######...........................",
    ".........................#######............................",
    "..........................#####.............................",
    "...........................###..............................",
    "............................#..............................."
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
    const t=frame%56,jump=max(0,1-((t-17)/8)**2);
    const squash=pulse(t,3,7,7,10)+pulse(t,24,26,27,32);
    const sx=1+.08*squash,sy=1-.1*squash,y=-R(jump*4)*2;
    const turn=2*pulse(t,9,18,18,26)-2*pulse(t,26,31,32,43);
    stretch(berry,60,114,sx,sy,0,y);
    stretch(calyx,60,114,sx,sy,2*R(turn),y);
    return canvas;
  };
})();
return blueberry_plain_mono;
},
function(){
const fig_mono = (() => {
  // いちじく　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fig = { x: 5, y: 9, rows: [
    "...................................................##..........................................................",
    "..............................................###########......................................................",
    "............................................###############....................................................",
    "..........................................###################..................................................",
    ".........................................######################................................................",
    "........................................########################...............................................",
    ".......................................######o#o#o#o#o#o#o######...............................................",
    "......................................############o#o#o#o########..............................................",
    "......................................###ooo#ooo#ooo#ooo#oo######..............................................",
    ".....................................#####o#o#o#o#o#o#o#o#o#######.............................................",
    ".....................................####ooooooooooooooooooo#o####.............................................",
    ".....................................###o#o#o#o#o#o#o#o#o#o########............................................",
    "....................................#####ooo#ooo#ooo#ooo#ooo#o#####............................................",
    "....................................####o#o#o#o#o#o#o#o#o#o#o######............................................",
    "....................................###ooooooooooooooooooooooo######...........................................",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#######...........................................",
    "...................................###oo#ooo#ooo#ooo#ooo#ooo#oo######..........................................",
    "...................................###o#o#o#o#o#o#o#o#o#o#o#o#o#######.........................................",
    "..................................####oooooooooooooooooooooooooo#o#####........................................",
    "..................................####o#o#o#o#o#o#o#o#o#o#o#o#o#########.......................................",
    ".................................####ooo#oo##ooo#ooo#ooo#ooo#ooo#o#######......................................",
    "................................####o#o#o#####o#o#o#o#o#o#o#o#o#o##########....................................",
    "................................####ooooo####ooooooooooooooooooooo#o########...................................",
    "...............................#####o#o#####o#o#o#o#o#o#o#o#o#o#o#o###########.................................",
    "..............................#####o#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#o#########................................",
    ".............................#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...............................",
    "............................######oo####oooooooooooooooooooooooooooo#o#o#o########.............................",
    "...........................#######o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#############...........................",
    ".........................########o####oo#ooo#ooo#ooo#ooo#o###ooo##oo#o#o#o###o#######..........................",
    "........................##############o#o#o#o#o###o#o#o#o#####o#####o#o#o#o############........................",
    ".......................########o####oooooooooo#o#o#ooooooooo#o#oo####ooo#o#o#o#o########.......................",
    "......................##############o#o#o#o#o#####o#o#o#o#o#####o#########o###############.....................",
    ".....................########o####oo#ooo#ooooo###o#o#ooo#ooo#o###o#######o#o#o#o#o#########....................",
    "...................###############o#o#o#o#oo####o#o#o#o#o#o#o#####o#o#####o#o#o#o###########...................",
    "..................#######o#o####oooooo#ooooo#o#ooo#ooooooooooo#o#o#ooo#####o#o#o#o#o#o########.................",
    ".................###############o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####o#o#######o###o############................",
    "................#########o#####o#o#o#ooooo###o#o#ooooooo#ooo#o#o#o###o#o#####o#o#o#o#o###o######...............",
    "...............###############o#o#o#o#ooo###o#o#o#ooo#o#o#o#o#o#o###o#o#o#####o#o#o#o############..............",
    "..............#######o#o#####o#ooooooooooo#ooo#ooooooooooooooo#ooo#o#o#ooo#####o#o#o#o#o#o#o######.............",
    ".............#################o#o#o#o#o#####o#o#ooo#o#o#o#o#o#o#o#o###o#o#o#######o###o############............",
    "............#########o#o###o#o#oooooooo##o#o#o#o#ooo#ooo#ooo#o#o#o###ooo#o#o#####o#o#o#o#o###o######...........",
    "...........###########o###o#o#ooo#ooo#o###o#o#o#o#ooo#o#o#o#o#o#o#o#####o#o#o#####o#o#o#o############..........",
    "..........#######o#o#o#####ooooooooooo#o#o#ooo#ooooooo#ooooooo#ooo#o#o#ooo#ooo#####o#o#o#o#o#o#o######.........",
    ".........#################o#o#o#ooooo#####o#o#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#######o###o###########.........",
    ".........########o#######o#ooooooooooo###o#o#o#ooooo#o#o#ooo#o#o#o#o#o###ooo#o#o#####o#o#o#o#o###o#####........",
    "........################o#ooo#ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o###########.......",
    ".......######o#o#o#o###ooooooooooooo#o#ooo#ooo#ooooooo#ooooooo#ooo#ooo#o#o#ooo#ooo#####o#o#o#o#o#o######.......",
    ".......###########o###o#o#ooooooooo#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######o###o##########......",
    "......#######o###o#####oooooooooooo##o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o###o#######......",
    "......##########o#####o#ooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooo###o#o#o#o###########.....",
    ".....######o#o#o#o###o#ooooooooooo#o#o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#ooo#ooo#oo####o#o#o#o#o#o#o####.....",
    ".....###############o#o#ooooo#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o###o############....",
    "....#####o###o#o#####ooooooooooooo###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#o###o#o#o#o#o###o#####....",
    "....##########o#####o#ooooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####o#o#o#o###########...",
    "...######o#o#o#o###ooooooooooooooo#ooo#ooooooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o#o#ooo#ooo#####o#o#o#o#o#o#o####...",
    "...###########o#####ooooooo#o#o#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o###o##############..",
    "...######o###o#####ooooooooooooo#o#o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o###o#######..",
    "..##########o#o###ooooooo#ooo#oo####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#####o#o#o#o##########..",
    "..#####o#o#o#o#####ooooooooooooo#o#ooo#ooooooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#ooo#ooo#o###o#o#o#o#o#o#o######.",
    "..################ooooooo#o#o#o#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#######o###o###########.",
    ".########o#o#o###oooooooooooooo##o#o#o#ooooo#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o###o#o#ooo#o#o#####o#o#o#o#o########.",
    ".#########o#o#o###ooooooo#ooo#o###o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o###########.",
    ".####o#o#o#o#oo##ooooooooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#ooo#ooo#o#####o#o#o#o#o#o#o####.",
    ".#########o###o#o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######o###o############",
    "#####o###o#o#####oooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#####",
    "##########o#o###ooooooooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o###o#o#o#o#o##########",
    "#####o#o#o#o####oooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooooooo#o#o#ooo#ooo#o#####o#o#o#o#o#o#o#####",
    "##########o#####o#ooo#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o##o####o###o############",
    "#####o###o#o#####ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#####",
    "##########o#o###o#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o##o##o#o#o#o#o##########",
    "#####o#o#o#o####oooooooooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#ooo#ooo#o###o#o#o#o#o#o#o#o#####",
    "##########o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#######o###o############",
    "#####o###o#o#####ooooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o###o#o#o#o#o#o###o#####",
    "##########o#o#####ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#o##########",
    "#####o#o#o#o#o##oooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#o#o#ooo#ooo#####o#o#o#o#o#o#o#o#####",
    "##########o#####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o###o###o############",
    "#####o###o#o#o##oo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#o#o###o#####",
    "##########o#o#####o#o#o#o#o#o#o#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o##########",
    "#####o#o#o#o#o#####ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o#o#ooo#o#####o#o#o#o#o#o#o#o#o####.",
    ".#############o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######o###o###o###########.",
    ".####o###o#o#o#####o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o#o#####o#o#o#o#o#o#o########.",
    ".###########o#o#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#oo####o#o#o#o#o#o###########.",
    ".######o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#o#o#ooo#o###o#o#o#o#o#o#o#o#o#####..",
    "..############o#####o#o#o#o#o#o#o#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####o####o##o###o###o###o##########..",
    "..#######o###o#o#o###o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o###o#o#o###o#o#o#o#o#o#o###o#######..",
    "..############o#o#####o#o#o#o#o#o#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o###########...",
    "...######o#o#o#o#o#####ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#ooo#o#####o#o#o#o#o#o#o#o#o######...",
    "...###############o#######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o###o###o############....",
    "....#####o###o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooo#o#o###o#o#o#####o#o#o#o#o#o###o###o#####....",
    "....##############o#o#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o#o#############.....",
    ".....######o#o#o#o#o#o#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#ooo#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o######.....",
    ".....#################o#######o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o###o###o##############......",
    "......#######o###o###o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###o#####o#o#o#o#o#o###o###o######.......",
    ".......###############o#o#####o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o#o#o###############.......",
    ".......######o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#ooo#ooo#ooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#######........",
    "........##################o###o###o###o#######o###o#####o#o###o#######o#######o###o###o###############.........",
    ".........########o###o###o#o#o#o#o#o#o#o#o###o#o#o#o#####ooo#o#o#####o#o###o#o#o#o#o#o###o###o#######..........",
    "..........####################o#o#o#o#o#o#####o#o#o#####o#o#o#######o#o#o#o#o#o#o#o#################...........",
    "...........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#######o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######............",
    "............######################o###o###o#######################o###o###o###o###################.............",
    ".............########o###o###o###o###o#o#o#o#o#####oooo####o#####o#o#o#o#o#o#o###o###o###o#######..............",
    "..............##########################o#o#o#####o#o#o#o#oo##o#o#o#o#o#o#o#####################...............",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo##o##o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    ".................###################################o#o##o####o##############################..................",
    "..................###########o###o###o###o###o###o###########o###o###o###o###o###o##########...................",
    "....................######################################################################.....................",
    "......................###########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o##########.......................",
    "........................##############################################################.........................",
    "..........................###############o###o###o###o###o###o###o###o##############...........................",
    "............................######################################################.............................",
    "..............................#################################################................................",
    ".................................###########################################...................................",
    ".....................................###################################.......................................",
    "...........................................#########################..........................................."
  ] };

  const stem = { x: 34, y: -1, rows: [
    ".......#########.................",
    ".....#############...............",
    "....###############..............",
    "...#################.............",
    "..########o##########............",
    ".######o#o#o#o########...........",
    ".####ooooooooooo##o####..........",
    "#####ooo#ooo#ooo###o###..........",
    "#####ooooooooooo##o#####.........",
    "#######o#o#o#o#####o####.........",
    ".#########o#######o#o####........",
    ".####o#########o#o#o#o###........",
    ".#####o#oo#oooo#o#o#o#####.......",
    "..###o#ooo#o#o#o#o#o#o####.......",
    "..####o#ooooooo#o#o#o#o####......",
    "...####o#ooo#o#o#o#o#o#o####.....",
    "...#####o#ooooooo#o#o#o#o###.....",
    "....###o#o#o#o#o#o#o#o#o#####....",
    "....####o#ooooooooo#o#o#o####....",
    "....#####o#ooo#o#o#o#o#o#o####...",
    ".....###o#o#ooooooo#o#o#o#o###...",
    ".....####o#o#o#o#o#o#o#o#o#####..",
    "......####o#ooooooooo#o#o#o####..",
    "......#####o#ooo#o#o#o#o#o#o####.",
    ".......###o#o#ooooooo#o#o#o#o####",
    ".......####o#o#o#o#o#o#o#o#o#####",
    "........####o#o#o###o#o#o#o#####.",
    "........#####o#########o#######..",
    "........####o#################...",
    ".........#########.##########....",
    "..........######.....######......",
    "...........####.......###........",
    "............##..................."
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
    const a=(frame%56)*PI/28,lean=sin(a);
    paint(fig,0,0,(x,y,c)=>dot(x+R(4.5*lean*max(0,1-y/95)),y,c));
    paint(stem,0,0,(x,y,c)=>dot(x+R(4.5*lean+sin(a-.6)*(24-y)/7),y,c));
    return canvas;
  };
})();
return fig_mono;
},
function(){
const plum_mono = (() => {
  // すもも　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 163;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const skin = { x: 0, y: 15, rows: [
    "........................................................................#########.........................................",
    ".....................................##############.................##################....................................",
    ".................................######################..........########################.................................",
    "...............................###########################.....#############################..............................",
    ".............................###############################.#################################............................",
    "...........................#####################################################################..........................",
    ".........................#############o###o###o###o###############o###o###o###o###o###o###########........................",
    ".......................##################################################o#o#######################.......................",
    "......................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o########.....................",
    "....................###################o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o################....................",
    "...................#######o###o###ooooooooooooooooooo#ooo#o###ooo#ooooooooooooooooooooooo#o###o########...................",
    ".................################o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooooooooooooo#o#o#############.................",
    "................########o#o#ooooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooooo#o#o#o#o#######................",
    "...............##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooo#o#############...............",
    "..............########o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo##o#########..............",
    ".............############o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o###########.............",
    "............######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######.............",
    "...........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o##########............",
    "...........#######o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o########...........",
    "..........###########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o##########..........",
    ".........#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#####..........",
    ".........##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#########.........",
    "........######o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######.........",
    ".......##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##########........",
    ".......#####o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######.......",
    "......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#########.......",
    ".....#####o###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o###o#####......",
    ".....##########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#o#o#o########......",
    "....######o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o######.....",
    "....###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....",
    "....######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#######....",
    "...########o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########....",
    "...#####o#o#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####....",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...",
    "..########o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o########...",
    "..#########o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...",
    ".#####o#o#o#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####..",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    ".#####o###ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#####..",
    ".########o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########..",
    ".#####o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.",
    "######o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o######.",
    "#########o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.",
    "####o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o####.",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#########.",
    "######o#o#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o######.",
    "#######o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "####o#o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####",
    "#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########",
    "######o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o#######",
    "#########o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    "####o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##############",
    "######o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o#######",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##############",
    "######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#######",
    "#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############",
    "######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#o###########.",
    ".#####o###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#ooo###o######.",
    ".########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    ".#####o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.",
    ".##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#############.",
    "..####o###o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####..",
    "..#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    "..######o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####..",
    "..###########o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###############...",
    "...#######o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o###o####...",
    "...##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############...",
    "...#####o#o#o#o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####....",
    "....###########o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o##############....",
    "....######o###o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o#######....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.....",
    ".....#####o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.....",
    "......#############o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o################......",
    "......########o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#####......",
    ".......############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.......",
    ".......#####o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####........",
    "........###############o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##################........",
    "........######o###o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o###o######.........",
    ".........##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################.........",
    "..........######o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "..........#################o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###################...........",
    "...........#######o###o###ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o########...........",
    "............###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##################............",
    ".............#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".............##################o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o####################..............",
    "..............########o###o###o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o########...............",
    "...............####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################................",
    "................########o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................",
    "..................#####################o###o#o#o###o###o###o###o###o###o###o###o########################..................",
    "...................#######o###o###o###o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######....................",
    "....................###########################o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################.....................",
    ".....................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......................",
    ".......................###########################################################################........................",
    "........................##########o###o###o###o###o###o###o###o###o###o###o###o###o###o##########.........................",
    "..........................#####################################################################...........................",
    "...........................###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########............................",
    ".............................###############################################################..............................",
    "................................##############o###o###o###o###o###o###o###o##############.................................",
    "..................................#####################################################...................................",
    "....................................#################################################.....................................",
    ".......................................##########################################.........................................",
    "...........................................##################################.............................................",
    "................................................########################.................................................."
  ] };

  const groove = { x: 42, y: 27, rows: [
    ".....##.............................o#",
    "....#####.........................###.",
    "...#o#######....................o#o#..",
    "....############............######....",
    ".....#o#########################o.....",
    ".....###########################......",
    "......o#o#o#o#o#############o#........",
    ".......######################.........",
    "........o#o#o#o#o#o#o#o#o#o...........",
    "........#################.............",
    ".........#o#o#o#o#o#o#o...............",
    "..........############................",
    "...........#o#o#o#o#o.................",
    "...........#########..................",
    "............o###o#o...................",
    ".......o.....#####....................",
    "......ooo...##o#o#....................",
    ".....o#o#o..#####.....#...............",
    "....oooooo.###o#o.....o...............",
    "....#ooo#..######....o................",
    "....ooooo.##o#o#.....o................",
    "...o#o#o#.######....#o................",
    "...ooooo..##o#o.....o.................",
    "...o#ooo.#.####....o#.................",
    "..oooooo.#o#o#.....o..................",
    "..#o#o#..#####.....o..................",
    "..ooooo.#.o#o#....o...................",
    "..oo#oo.#####.....o...................",
    ".oooooo.##o#o.........................",
    ".o#o#o.######.........................",
    ".ooooo.#.#o#o.........................",
    ".ooo#o.#####..........................",
    ".ooooo.#o#o#..........................",
    ".o#o#o.#####..........................",
    "ooooo.##o#o#..........................",
    "#ooo#.#.####..........................",
    "ooooo.#.o#o...........................",
    "#o#o#.#####...........................",
    "ooooo.##o#o...........................",
    "#ooo#.#####...........................",
    "ooooo.##o#o...........................",
    "#o#o#.#####...........................",
    "oooooo##o#o...........................",
    ".ooo#o#####...........................",
    ".ooooo##o#o...........................",
    ".o#o#o#####...........................",
    ".ooooo##o#o...........................",
    ".ooo#oo.###...........................",
    "..ooooo.o#o...........................",
    "..#o#o#####...........................",
    "..ooooooo#o...........................",
    "...o#ooo###...........................",
    "...oooooo#o#..........................",
    "....#o#o####..........................",
    ".....ooo.#o#..........................",
    "......o..###..........................",
    ".........#o#..........................",
    "..........###.........................",
    "..........o#o.........................",
    "..........###.........................",
    "...........#o#........................",
    "...........###........................",
    "............o#........................",
    "............###.......................",
    ".............#o.......................",
    ".............###......................",
    "..............o#......................",
    "..............###.....................",
    "...............#o.....................",
    "................##....................",
    "................o#....................",
    ".................##...................",
    "..................o#..................",
    "...................#..................",
    "....................o.................",
    "....................##................",
    ".....................#o...............",
    "......................##.............."
  ] };

  const stem = { x: 53, y: 0, rows: [
    "......................######.......",
    "...................##########......",
    ".................#############.....",
    "................#######o#######....",
    "..............########o#########...",
    ".............######o#o#o##oo####...",
    "............########o#oo##o#o####..",
    "...........####o#o#oooo##ooooo###..",
    "..........####o###o#o#o###o#o#####.",
    ".........####o#ooooooo#o##oo#######",
    "........####o##oo#o#o##############",
    ".......####o#ooooo#o#o#o##########.",
    ".......#######o#o#o###o##########..",
    "......#####ooooo#o#o#o##########...",
    ".....######oo#o#o###o#######.......",
    ".....####ooooo#o#o#o######.........",
    "....######o#o#o###o#####...........",
    "....###o#ooooo#o#o#####............",
    "...#####o#ooo###o#####.............",
    "...####ooooo#o#o#####..............",
    "..####o#o#o###o#####...............",
    "..#####ooo#o#o#o###................",
    "..####ooo###o######................",
    ".####ooooo#o#o####.................",
    ".#####o#o#o#######.................",
    ".####ooo#o#o#####..................",
    ".###o#ooo###o####..................",
    "####oooo#o#o####...................",
    "####o#o###o#####...................",
    "#####o#o#o#o###....................",
    "####o###o######....................",
    ".######o#o####.....................",
    "..############.....................",
    "...##########......................",
    ".....#######.......................",
    ".........##........................"
  ] };

  const shine = { x: 18, y: 38, rows: [
    "..............ooooooo..",
    "............oooooooooo.",
    "...........oooooooooooo",
    "..........oooooooooooo.",
    ".........oooooooooooo..",
    "........oooooooooooo...",
    ".......ooooooooooo.....",
    ".......oooooooooo......",
    "......ooooooooo........",
    ".....ooooooooo.........",
    ".....oooooooo..........",
    "....oooooooo...........",
    "....oooooooo...........",
    "...oooooooo...o........",
    "...oooooooo..ooo.......",
    "...ooooooo...ooo.......",
    "..oooooooo..ooooo......",
    "..ooooooo....ooo.......",
    "..oooooo.....ooo.......",
    "..oooooo......o........",
    "..ooooo................",
    ".ooooo.................",
    "..ooo..................",
    ".......................",
    ".......................",
    ".o.....................",
    ".o.....................",
    "ooo....................",
    ".o.....................",
    ".o....................."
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

  const { round:R, sin, PI, abs } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=sin((frame%56)*PI/28),dx=R(2*phase)*2;
    paint(skin,dx);
    paint(groove,0,0,(x,y,c)=>dot(x+dx+R(phase*(8.5-abs(y-59)*.16)),y,c));
    paint(stem,2*dx);
    paint(shine,R(2*phase));
    return canvas;
  };
})();
return plum_mono;
},
function(){
const lettuce_mono = (() => {
  // レタス　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 168;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const core = { x: 7, y: -3, rows: [
    "..................................................#####........................................................",
    "..............................................#############....................................................",
    "............................................#################..................................................",
    "..........................................#####################................................................",
    "........................................#########################..............................................",
    ".......................................#########o#o#o#o#o#########.............................................",
    "......................................#######o#o#o#o#o#o#o#o########...........................................",
    "..........................##################o#o#o#o#o#o#o#o#o########.......#..................................",
    "........................###################o#o#o#o#o#o#o#o#o#o#######..###########.............................",
    "......................####################o#o#o#o#o#o#o#o#o#o#o#o####################..........................",
    "....................#####################o#o#o#o#ooooooooooooooo#o#####################........................",
    "...................###########o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.......................",
    "..................#######o#o#o#o#o#o#o#o#ooooooooooooooooo######ooooo####o#o#o#o##########.....................",
    ".................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o########....................",
    "................#######o#o#o#o#o#o#ooooooooooooooooooo##############oooooo#o#o#o#o#o########...................",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#####o#o#o#o#o#o#o#o#o######..................",
    "...............######o#o#o#o#o#oooooooooooooooo########oooooooooooo####ooooooo#o#o#o#o#o#####..................",
    "..............######o#o#o#o#o#o#o#o#o#o#o############oo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#####.................",
    "..............#####o#o#o#o#ooooooooooooo############ooooooooooooooooo####ooooooo#o#o#o#o#o####.................",
    "..............####o#o#o#o#o#o#o#o#o#o#o#####o#############o#o#o#o#o#o#o###o#o#o#o#o#o#o#o######................",
    ".............######o#o#o#ooooooooooooo###oo###oooooooooo###ooooooooooooo###ooooooo#o#o#o#o#####................",
    ".............#####o#o#o#o#o#o#o#o#o#o###o###ooo#ooo#ooo#o###ooooooo#ooo#o###o#o#o#o#o#o#o#o#####...............",
    "...........########o#o#ooooooooooooo###o##oooooooooooooooooo##oooooooooooo###ooooooo#o#o#o#o####...............",
    ".........#########o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#ooooooooo##oooooo#o#o#o###o#o#o#o#o#o#o#######.............",
    ".......############o#oooooooooooooo####ooooooooooooooo#ooooooo##oooooooooooo####oooooo#o#o#o########...........",
    "......##########o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooooooooooooooo##oooooo#ooo#o#######o#o#o#o###########.........",
    ".....########o#o#o#ooooooooooooooo##oooooooooooooooooooooooooooo##oooooooooo##########oo#o#o############.......",
    "....######o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooooooooooooo##oooo#o#o#####o#######o#o#o#o#o########......",
    "...######o#o#o#o#ooooooooooooooooo#o#ooooooooooooooooooooooooooooo#ooooooo####ooooooo###oo#o#o#o#o########.....",
    "...#####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#ooo#ooo#ooooooooooooooooooo#ooooo####oo#ooo#oo####o#o#o#o#o#o#####.....",
    "..#####o#o#o#o#o#ooooooooooooooo###o#o#ooooooooooooooooooooooooooooooooo####ooooooooooo####o#o#o#o#o#o#####....",
    "..####o#o#o#ooo#o#o#o#o#ooooo#o###o#o#o#o#o#o#o#o#oooooooooooooooooooo#####oo#o#o#o#o#o###o#o#o#o#o#o#o#####...",
    ".######o#o#oooooooooooooooooo####ooooo#o#ooooooooooooooooooooooooooo######oooooooooooooo###o#o#o#o#o#o#o####...",
    ".#####o#o#o#ooooooo#o#o#oooo####ooo#ooo#o#o#ooo#oooooooooooooooooo#######oooooo#ooo#ooo#o###o#o#o#o#o#o######..",
    "#####o#o#o#o#oooooooooooooo###oooooooooo#o#o#oooooooooooooooo##########oooooooooooooooooo##o#o#o#o#o#o#o#####..",
    "######o#o#o#o#o#ooooo#oooo####o#o#o#o#o#o#o#o#ooooooooo###############o#o#o#o#ooo#o#o#o#o###o#o#o#o#o#o#o#####.",
    "#####o#o#o#o#oooooooooooo###oooooooooooooooo#o#o##################ooooooooooooooooooooooo###oo#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#ooooooo###ooo#ooo#ooooooooo#o#o#o##########oo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o######",
    "#####o#o#o#o#ooooooooooo##oooooooooooooooo#####o#o#o###oooooooooooooooooooooooooooooooooo###oo#o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#o#o#ooo###o#o#o#o#oooooo##########o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o######",
    "#####o#o#o#o#ooooooooo##oooooooooooooo########oooo#o#o#oooooooooooooooooooooooooooooooooo###oo#o#o#o#o#o#o#####",
    "######o#o#o#o#o#o#o#o###ooo#oooooooo#######oooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#oooooooo##oooooooooooo######ooooooooooooo#o#oooooooooooooooooooooooooooooooo##ooooo#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#o#####o#o#ooooo#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#ooooooo###ooooooooo#####ooooooooooooooooooo#o#o#oooooooooooooooooooooooooooo##ooooo#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#o###o#ooooooo####oooooooooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o####",
    "..#####o#o#o#ooooooo##oooooooo####oooooooooooooooooooooooooo#o#ooooooooooooooooooooooooo###ooooo#o#o#o#o#o#####",
    "..######o#o#o#o#o#o###o#ooooo####oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o######",
    "...####o#o#o#oooooo###oooooo####oooooooooooooooooooooooooooooo#o#ooooooooooooooooooooooo##oooooo#o#o#o#o#o#####",
    "...#####o#o#o#o#o#o###ooooo####oooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o######",
    "....#####o#o#oooooo###oooo####oooooooooooooooooooooooooooooooooo#o#oooooooooooooooooooo###oooooo#o#o#o#o#o####.",
    "....####o#o#o#o#o#o###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####.",
    "...######o#o#oooooo##oooo###oooooooooooooooooooooooooooooooooooooo#o#oooooooooooooooooo##ooooooo#o#o#o#o######.",
    "...#####o#o#o#o#o#o##oo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#oo####o#o#o#o#o#o#o#o####..",
    "...######o#o#o#ooo###ooo###ooooooooooooooooooooooooooooooooooooooooo#o#ooooooooooooooo###ooooooo#o#o#o#o#####..",
    "...#####o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####...",
    "...####o#o#o#o#ooo###oo###oooooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo###oooooooo#o#o#o######...",
    "...#####o#o#o#o#o###oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o######....",
    "...####o#o#o#o#ooo##ooo#oooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo###ooooooooo#o#o#o#####....",
    "..######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#######.....",
    "..#####o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooo##oooooooooo#o#o######.....",
    "..######o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo###o#o#o#o#o#o#o#o######....",
    "..#####o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo##ooooooooo#o#o#o#o#####....",
    "..######o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#####...",
    "..#####o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo##oooooooooo#o#o#o#o######...",
    "..####o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o#####...",
    "..#####o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo##ooooooooooo#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooooooooo#o#o#o#o#o#o#####..",
    "..####o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o#o#oo###oooooooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#o#o#o#o#o#o######.",
    "..####o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#o#o#o#oooo##oooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooo#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    "..#####o#o#o#o#o#o#o#o#ooo###ooooooooooooooooooooooooooooooooooooooooooooooo###ooooooooooo#o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..#####o#o#o#o#o#o#o#o#ooooo##oooooooooooooooooooooooooooooooooooooooooooo###ooooooooooooo#o#o#o#o#o#o#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "...####o#o#o#o#o#o#o#o#o#oooo###oooooooooooooooooooooooooooooooooooooooo###ooooooooooooo#o#o#o#o#o#o#o#o#####..",
    "...#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..",
    "...######o#o#o#o#o#o#o#o#oooooo##ooooooooooooooooooooooooooooooooooooo###ooooooooooooooo#o#o#o#o#o#o#o#o####...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####...",
    "...######o#o#o#o#o#o#o#o#o#ooooo###oooooooooooooooooooooooooooooooo###oooooooooooooooo#o#o#o#o#o#o#o#o######...",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....#####o#o#o#o#o#o#o#o#o#ooooooo###oooooooooooooooooooooooooooo###oooooooooooooooo#o#o#o#o#o#o#o#o#o#####....",
    "....######o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo#ooo#ooo#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....",
    ".....####o#o#o#o#o#o#o#o#o#o#ooooooo##oooooooooooooooooooooooo####oooooooooooooooo#o#o#o#o#o#o#o#o#o######.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....######o#o#o#o#o#o#o#o#o#o#oooooo###oooooooooooooooooooo###ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#oooo##oooooooooooooooo####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o######.......",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######........",
    ".......######o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooo###oooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooooo####oooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "..........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..............",
    "............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    ".............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................",
    "..............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "...............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...................",
    "................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########....................",
    ".................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....................",
    "..................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########......................",
    "...................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########........................",
    "....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.........................",
    ".....................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...........................",
    ".......................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............................",
    "........................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############..............................",
    "..........................##########o#o#o#o#o#o#o#o#o#o#o#o#o##################................................",
    "............................###########o#o#o#o#o#o#o#o#o#o###################..................................",
    ".............................#################o#o#o#o#####################.....................................",
    "...............................########################################........................................",
    "................................####o########################oo#o####..........................................",
    "................................####ooooo################oooooooo####..........................................",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o######..........................................",
    ".................................######oooooooooooooooooooooooo#####...........................................",
    ".................................#######ooo#ooo#ooo#ooo#ooo#oo######...........................................",
    "..................................#######ooooooooooooooo#ooo#######............................................",
    "...................................#########o#o#o#o#o#o#o#########.............................................",
    ".....................................############oo#############...............................................",
    "......................................#########################................................................",
    "........................................#####################..................................................",
    "...........................................###############.....................................................",
    "..................................................#............................................................"
  ] };

  const right = { x: 45, y: 22, rows: [
    ".............................................................####..............",
    "...........................................................#########...........",
    ".........................................................############..........",
    "........................................................##############.........",
    ".......................................................#####o#o#o######........",
    "......................................................#####o#o#o#o#o####.......",
    ".....................................................#####o###o###o######......",
    "....................................................#####o#o#o#o#o#o#o####.....",
    "..............................................###...####o#o#o#o#o#o#o#o####....",
    "...........................................############o#o#o#o#o#o#o#o#####....",
    "..........................................################o###o###o###o####....",
    ".........................................##############o#o#o#o#o#o#o#o#o####...",
    "........................................######o#o#o###o#o#o#o#o#o#o#o#o#####...",
    ".......................................####o#o#o#o#o###o#o#o#o#o#o#o#o#o#####..",
    "......................................####o###o###o#######o###o#######o######..",
    ".....................................####o#o#o#o#o#o#o#####o#o#o###o#o#o#o####.",
    "....................................####o#o#o#o#o#o#o#o#o###o###o#o#o#o#o#o####",
    "....................................###o#o#o#o#o#o#o#ooo#o#####ooooo#o#o#o#####",
    "...................................#######o###o#o#o#ooooo#####o#o#ooo#o###o####",
    "...................................####o#o#o#ooo#ooooooo#ooooo#o#ooo#o#o#o#####",
    "...................................###o#o#o#o#o#ooooooo#o#ooo###ooo#o#o#o#o####",
    "..................................#####o#o#oooooooooooo#oooooooooo#o#o#o#o####.",
    "..................................####o###o#ooooooooo###ooo#ooo#o#o###o#######.",
    "..................................#####o#ooooooooooo#o#ooooooo#o#o#o#o#o#o####.",
    "...............................#######o#o#ooooo#o#o#o#ooo#ooo###o#o#o#o#o####..",
    ".............................########o#o#oooooooooooo#ooooooo#oooo#o#o#o####...",
    "...........................###########o##oooo#o#o#o##oo#ooo#o#o###o###o#####...",
    "..........................#########o#o#o#ooo#ooo#ooo#ooooooo###o#o#o#o#o###....",
    ".........................#####o#o#o#o#o#ooooo#o#o#o#o#ooo#o###o#o#o#o#o####....",
    "........................#####o#o#o#oooooooooooooooo#ooooo##ooo#o#o#o#o#####....",
    ".......................#######o###o#o#o#ooo#o#o#o###ooo##oo###o###o###o###.....",
    "......................###o#o#o#o#ooo#ooooooo#ooo#o#oo###oo#o#o#o#o#o#o####.....",
    ".....................#####o#o#o#o#o#o#oooo##o#o#o#oo##oo####o#o#o#o#o#####.....",
    "....................#####o#o#oooooooooooo#o#oooo#oo#oo##oooooo#o#o#o#o####.....",
    "....................######o###oooooooooo#oo#o#o##oo###ooo#o#o#o###o###o###.....",
    "...................####o#o#o#ooooooooooo#o#o#oo#oooooooooooo#o#o#o#o#o#####....",
    "...................#####o#o#ooooo#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#####...",
    "...................####o#o#ooooooooooo#oo#oooo#oooooooo#oooooo#o#o#o#o#o####...",
    "...................###o###o#ooo#o#o#o#####o#o###ooo#ooo#o#o#o#o###o###o######..",
    "...................####o#o#o#ooo#ooo##o##ooo##oooooooo#o#ooo#o#o#o#o#o#o#o###..",
    "...................###o#o#o#o#o#o#o###o#o#o###ooo#ooooo#o#o#o#o#o#o#o#o#o####..",
    "...................####o#o#ooooooooo#o#ooooo#ooooooooooooooooooo#o#o#o#o#o####.",
    "...................#######o###o#o#o##o##o#o#ooo#ooooo#o#o#o###o#o#o###o#######.",
    "...................####o#o#o#ooo#ooo#o#o#o#ooooooooo#ooo#oo###oo#o#o#o#o#o####.",
    "...................#####o#o#o#o#o#o#####o#ooo#ooooo#o#o#o##oo#o#o#o#o#o#o#####.",
    ".................######o#o#oooooooooo#o#o#oooooooo#oooooo#oo#o#ooo#o#o#o#o####.",
    "...............###########o#o#o#o#o#o#o##oo#ooooooo#o#o#o#o#o###o#o###o#######.",
    ".............########o#o#o#o##oo#ooo##o##ooooooooooo#ooo#o#o#oo##o#o#o#o#o###..",
    "............######o#o#o#o#o#####o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o####..",
    "...........######o#ooooo#oo#oo#oooooo#o#oo#ooooooooooooo#oooooo#oo#o#o#o#####..",
    "..........########o#o#o#####o#o#o#o#o#o#ooo#############o#o#o#o###o###o#####...",
    ".........####o#o#ooooo#o#o#o#ooo#ooo##o#oooooo#o#ooo#ooo#ooo#o###o#o#o#o####...",
    "........####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o###o#o#o#o####....",
    ".......####o#o#ooo#o#ooo#oo#ooooooo#oo#o#oooooooooooooooooooo##o#o#o#o####.....",
    "......####o###o#o#o###o#oo##o#o#o###oo###ooo##o#o#o#o#o#o#o###o###o######......",
    "......###o#o#ooooo#o#oo#o#oo#ooo##oooo#o#oo##ooo#ooo#ooo#ooo#o#o#o#o####.......",
    ".....#####o#o#ooo#o#o##o##o#o#o###ooo##o#oo#o#o#o#o#o#o#o#o#o#o#o######........",
    "....#####o#o#oooooooo#oo#oooooo#ooooooo#oooooooooooooooooo###o########.........",
    "....######o###o#o#o##oo#o#o#o###ooo#ooooo#o#o#o#o#o#o#o#o#o###o######..........",
    "...####o#o#o#ooooooo#o#o#ooo##oooooooooo#ooo#ooo#ooo#oo##o#o#o######...........",
    "...###o#o#o#o#ooo#o#####o#o#o#ooo#ooooooo#o#o#o#o#o#o###o#o#o#o####............",
    "..#####o#o#o#o#ooooo#o#ooooo#oooooooooooooooooooooooo##o#o#o#o#####............",
    "..####o###o###o#o#o##o##o#o#ooo#ooooooo#o#o#o#o#o#o#o#o###o###o####............",
    "..###o#o#o#o#ooo#ooo##o##o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#####............",
    ".#####o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    ".####o#o#o#o#oooooooo#o##ooooooooooooooooooooooo#o#ooo#o#o#o#o#####............",
    ".#####o###o###o#o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o###o###o###o###.............",
    ".####o#o#o#o#ooo#ooo##o#oooooooooooo#ooo#ooo###o#ooo#o#o#o#o#o####.............",
    ".###o#o#o#o#o#o#o#o###o#o#ooooooo#o#o#o#o#o###o#o#o#o#o#o#o#o#####.............",
    "#####o#o#o#oooooooo#o#o#ooo########oooooooo#oo#ooo#o#o#o#o#o#o###..............",
    "######o###o#o#o#o###oo###o##ooo#ooo#########o#o#o#o###o###o######..............",
    "#####o#o#o#o#ooo##oooo#o#oo########ooooooooo#ooo#o#o#o#o#o#o####...............",
    "####o#o#o#o#o#o###ooo##o#oooo#o#o#o#########o#o#o#o#o#o#o#o####................",
    ".####o#o#oooooo#oooooo#o#ooooooooooooooooooooo#o#o#o#o#o######.................",
    ".#####o###o#o###ooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o###o######..................",
    ".####o#o#ooo##oooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o########...................",
    ".#####o#o#o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o###########.....................",
    ".####o#o#o#ooooooooooooooooooooooooooooo#o#o#o###########......................",
    ".#####o###o#ooo#ooooooo#o#o#o#o#o#o#o#o###o###o#######.........................",
    "..###o#o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#####............................",
    "..####o#o#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o####..............................",
    "...####ooooooooooooooooooooooooo#o#o#o#o#o#o#####..............................",
    "...###o#ooo#ooooo#o#o#o#o#o###o###o###o###o#####...............................",
    "....##ooooooooo##ooo#ooo#o#o#o#o#o#o#o#o#o#####................................",
    "...###ooo#oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#####.................................",
    "....##oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................................",
    "....##o#ooo###o###o###o###o###o###o#########...................................",
    ".....###o##o#o#o#o#o#o#o#o#o#o#o#o#########....................................",
    "......####o#o#o#o#o#o#o#o#o#o############......................................",
    ".......####o#o#o#o#o#o#o#o##############.......................................",
    "........######o###o###o##############..........................................",
    ".........######o#o#o#o#o#########..............................................",
    "..........######o#o#o########..................................................",
    "...........################....................................................",
    "............#############......................................................",
    "..............##########.......................................................",
    ".................###..........................................................."
  ] };

  const left = { x: -3, y: 30, rows: [
    "....................#####.....................................................",
    ".................###########..................................................",
    "...............###############................................................",
    "......####....#################...............................................",
    ".....#############o#o#o#o#######..............................................",
    "....#############o#o#o#o#o#o#####.............................................",
    "...###############o###o###o#######............................................",
    "..#####o#o#####o#o#o#o#o#o#o#o#####...........................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#####..........................................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###########...................................",
    "######o###o###o###o###o###o###o###############................................",
    "#####o#o#o#o###o#o#o#####o#o#o#o################..............................",
    "####o#o#o#o#o#o###o###o#o#o#o#o#o################.............................",
    "#####o#o#o#ooooo###o###ooo#o#o#o###o#o#o#o#o######............................",
    ".#####o###ooooo##oo#oo#oooo#o#o###o###o###o###o####...........................",
    ".####o#o#o#ooooo#oooooo#oooooooo#ooo#o#o#o#o#o#o####..........................",
    ".#####o#o#o#ooooo#ooo#o#ooooooooo#o#o#o#o#o#o#o#o####.........................",
    "..###o#o#o#o#oo#oooooooo#ooooooooooo#o#o#o#o#o#o#o###.........................",
    "..####o###o###o##oo#ooo###o#ooooooooo#o###o###o#######........................",
    "...####o#o#o#ooo#oooooooo#oo#ooooooooo#o#o#o#o#o#o####........................",
    "...#####o#o#o#o#o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o####.......................",
    "....###o#o#o#o#oo#oooooooo#ooooooooooo#o#o#o#o#o#o#####.......................",
    ".....#####o###o#####ooo#oo##o#o#o#ooooo###o###o###o####.......................",
    "......###o#o#o##oo##ooooooo##ooo#ooooooo#o#o#o#o#o#o###.......................",
    "......####o#o#o###oo##ooo#oo##o#o#ooooo#o#o#o#o#o#o#####......................",
    "......#####o#o#o####oo#ooooo#ooooooooooooooooo#o#o#o####......................",
    "......####o###o###o##oo###o#o#o#o#o#ooooo#o#o#o###o#####......................",
    "......###o#o#o#o#ooo###ooo#oo#oo#ooo#ooooooo#ooo#o#o####......................",
    ".....#####o#o#o#o#o#o#o###o#o###o#o#o#ooooooooo#o#o#####......................",
    "....#####o#o#o#o#oooooooo##oooo#ooo#oo#ooooooooooo#o########..................",
    "....######o###o###o#o##oooo#ooo#o#o##oo#ooooooooooo###########................",
    "...####o#o#o#o#o#ooo#ooooooooooo#ooo##o##ooo#ooooooo###########...............",
    "...###o#o#o#o#o#o#o#o#o#ooooo#oo##o#o##o##o#o#o#ooo#####o#######..............",
    "..#####o#o#o#o#o#oooooooooooooooo#oooo#oo#oooooooooo#o#o#o#o#####.............",
    "..####o###o###o#o#o#o#o#ooooooo#oo##o#o#oo##o#o#o#o###o###o###o###............",
    "..###o#o#o#o#o#o#ooo#ooo#ooooooooo#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o###...........",
    "..####o#o#o#o#o#o###o#o#o#ooo#ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#####..........",
    "..###o#o#o#o#oooo###oooooooooooooooo#ooo#o#ooooooo#o#o#o#o#o#o#o####..........",
    "..####o###o###o#o#o###o#o#ooooo#ooo#o#o##o##o#o#o#o###o###o###o######.........",
    "..#####o#o#o#ooo#o#oo#oo#oooooooooooo#o#o#oo#ooo#ooo#o#o#o#o#o#o#####.........",
    "...###o#o#o#o#o###o#o###o#o#ooooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...####o#o#o#oo#oooo#o#oooooooooooooooo#o#ooooooo#oo#o#o#o#o#o#o#####.........",
    "....######o###o#o#o#o#o#############ooo#o#o#o#o##o##o#o#o#o###o######.........",
    ".....####o#o#oo##ooo#o#ooooooooooooo#oo#o#oo#ooo#oo##o#ooooo#o#o#####.........",
    ".....###o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#oo##o#o#ooo#o#o####.........",
    ".....####o#o#o#o#oooooooooooooooooooooo#o##ooooooo#o#ooo#ooooooo#####.........",
    ".....#####o###o###o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o###o#o#o#######........",
    ".....####o#o#o#o##oo#ooo#ooo#ooo#ooooo#o#ooo#ooo#ooo#o#o#o#o#ooo#######.......",
    ".....#####o#o#o#o###o#o#o#o#o#o#o#oooo#o##ooo#o#o#o###o#o#o#o#ooo#o#####......",
    "......###o#o#o#o#o##oooooooooooooooooo#o#oooo##oooooo#oo#ooo#ooooo#o#####.....",
    "......####o###o###o###o#o#o#o#o#o#o#oo###oo#ooo#o#o#o#####o###o#o#o#######....",
    ".......####o#o#o#o#o##oo#ooo#ooo#ooo#oo#ooooooo##ooo#oo#o#oo#ooooo#o#o#####...",
    "........####o#o#o#o#o###o#o#o#o#o#o#o#ooo#ooo#oo##o#o#o#####o#ooo#o#o#o#####..",
    ".........####o#o#o#o#o###oooooooooooooooooooooooo#oooooo#o#ooooooo#o#o#o####..",
    "..........####o###o###o###o#o#o#o#o#o#o#ooo#ooo#oo##o#o##o##o#o###o###o######.",
    "...........######o#o#o#o#ooo#ooo#ooo#oooooooooooooo##ooo#o#o#ooo#o#o#o#o#o###.",
    "............######o#o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####",
    ".............######o#o#o#oooo##ooooooooooooooooooooooo##o#oooooooo#o#o#o#o####",
    "...............#######o###o##oo#o#o#o#o#o#ooooo#ooo#ooo#o#o#o#o#o#o###o###o###",
    "................###o#o#o#o#o##oo#ooo#ooo#oooooooooooooo#o#oo#ooo#o#o#o#o#o####",
    ".................###o#o#o#o#o##oo#o#o#o#o#o#ooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###",
    ".................####o#o#o#o#oo#oo#oooooooooooooooooooo#o##ooooooooo#o#o#o####",
    "..................####o###o###o###o#o#o#o#o#########ooo#o#o#o#o#o#o###o###o###",
    "..................#####o#o#o#o#o#o#o########oooooooo#o#o#ooo#ooo#ooo#o#o#o####",
    "...................###o#o#o#o#o#o#o#o#ooo#oo########o##o##ooo#o#o#o#o#o#o#o###",
    "...................####o#o#o#o#o#ooo########oooooooooo#o#ooooo##oooo#o#o#o####",
    "....................######o###o###o#o#o#o#o#o#o#o#o#oo###oo#ooo###o#o#o###o###",
    ".....................####o#o#o#o#o#o#ooo#ooo#ooo#ooo#oo#ooooooooo#oo#o#o#o####",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo###o#o#o#####",
    ".......................####o#o#o#o#o#oooooooooooooooooooooooooooooo##o#o#o###.",
    "........................######o###o###o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o######.",
    ".........................######o#o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooooo#o#####.",
    "..........................######o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#o#o####.",
    "...........................######o#o#o#o#o#o#o#ooooooooooooooooooooooooo#####.",
    ".............................#########o###o###o###o#o#o#o#o#o#ooooo#ooo#o###..",
    "..............................#########o#o#o#o#o#o#o#o#o#ooo#oo#ooooooooo###..",
    "................................##########o#o#o#o#o#o#o#o#o#o#o##oooo#ooo###..",
    "..................................###########o#o#o#o#o#o#o#o#o#o###oooooo##...",
    ".....................................#############o###o###o###o###o#ooo#o##...",
    "........................................#########o#o#o#o#o#o#o#o#o#o##o###....",
    "...........................................#########o#o#o#o#o#o#o#o######.....",
    "..............................................#######o#o#o#o#o#o#o#####.......",
    "................................................##########o###o#######........",
    "..................................................###################.........",
    "....................................................################..........",
    "......................................................############............",
    ".........................................................######..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 22, 1, 1);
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
    const a=(frame%64)*PI/32;
    paint(core);
    function fan(leaf,wave){
      paint(leaf,0,0,(x,y,c)=>dot(x+R(wave*max(0,108-y)/18),y,c));
    }
    fan(right,sin(2*a-1)*.9);
    fan(left,sin(2*a+.7));
    return canvas;
  };
})();
return lettuce_mono;
},
function(){
const asparagus_mono = (() => {
  // アスパラガス　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const stalk = { x: -4, y: 27, rows: [
    "..........................................................................##.......................",
    "........................................................................######.....................",
    "......................................................................#########....................",
    "....................................................................############...................",
    "..................................................................###############..................",
    ".................................................................##########o######.................",
    "................................................................########o#o#o######................",
    "...............................................................######o###o###o######...............",
    "..............................................................######o#o#o#o#o#o######..............",
    ".............................................................######o###o###o###o######.............",
    "............................................................######o#o#ooo#o#o#o#o######............",
    "...........................................................######o###o#o#o#o#o###o######...........",
    "..........................................................######o#ooooooooooo#o#o#o######..........",
    ".........................................................######o###o#ooo#o#o#o#o###o######.........",
    "........................................................######o#o#ooooooo#ooo#ooo#o#o######........",
    ".......................................................####o#o###o#ooo#o#o#o#o#o#o###o######.......",
    "......................................................####o###ooooooooooooooooooooo#o#o######......",
    ".....................................................######o###o#ooo#o#o#o#o#o#o#o#o###o######.....",
    "....................................................######o#o##oooooo#ooo#ooo#ooo#ooo#o#o######....",
    "...................................................######o#o#o#ooo#o#o#o#o#o#o#o#o###o###o######...",
    "..................................................######o#o#oo#ooooooooooo##ooooooo#o#o#o#o######..",
    ".................................................######o###o#o###o#o#o#o#######o###o###o###o######.",
    "................................................######o#o#o#oo##o#ooo#ooo###o#####o#o#o#o#o#o#####.",
    "...............................................########o#o#o#o###o#o#o#o#o#o#o#o#####o###o###o#####",
    "..............................................########o#o#o#o#o##ooooooooo##o#ooooo#####o#o#o#####.",
    ".............................................##########o###o###o#o#o#o#o#o#####o###o#######o######.",
    ".............................................#####o#o#o#o#o#o#oo##ooo#ooo#o#ooo#o#o#ooooo########..",
    "...........................................######o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o#o#o#o######...",
    "..........................................######o#o#o#o#o#o#o#ooo#ooooooooo##oo#o#o#o#o#o#o#o###...",
    ".........................................##########o#o#o###o###o###o#o#o#####o#o###o###o###o###....",
    "........................................###############oooooooo#o##oo#ooo#o##oo#o#o#o#o#o#####.....",
    ".......................................######o###############o#o#o#o#o###o###o#o#o#o#o#o#####......",
    ".......................................#####o#oooooooooooo######o###ooo#o#o##oo#o#o#o#o#####.......",
    "......................................#####o###o#ooo#ooo#o#o#o#########o###o###o###o#######........",
    ".....................................#####o#o#ooooooooooo#ooo#ooo##oo#o#o#oo##o#o#o#######.........",
    "....................................#####o###o#ooo#ooo#o#o#o#o#o#o#o#o###o#####o#o#######..........",
    "...................................#####o#ooooooooooooooooooooooooo#o#o#ooo###o#o#######...........",
    "..................................#####o##oo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###o######.............",
    ".................................#####o#ooooooooooooo#ooo#ooo#ooo#o#o#ooo#o###o######..............",
    "................................#####o##oo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###########..............",
    "...............................#####o#ooooooooooooooooooooooooo#o#o#ooo#o#o#########...............",
    "..............................########oo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###o#######................",
    ".............................#######ooooooooooooo#ooo#ooo#ooo#o#o#ooo#o#o#o#######.................",
    "............................########oo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o###o#######..................",
    "...........................###o###oooooooooooooooo##ooooooo#o#o#ooo#o#o#o#######...................",
    "..........................########oo#ooo#ooo#o#o#######o#o#o###o#o#o###o#######....................",
    ".........................#####oo#oooooooooooo#ooo###o#####o#o#ooo#o#o#o#######.....................",
    "........................#####o#o###ooo#ooo#o#o#o#o#o#o#o#####o#o#o###o#######......................",
    ".......................#####o#o#o#oooooooooooooooo##o#ooooo#####o#o#o#######.......................",
    "......................#####o###o##oo#ooo#ooo#o#o#o#####o###o#######o#######........................",
    ".....................#####o#o#o#o##oooooooooo#ooo#o#ooo#o#o#ooooo#########.........................",
    "....................#####o#o#o#o###ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#######..........................",
    "...................#######o#o#o#oo#oooooooooooooooo##oo#o#o#o#o#o#o#o###...........................",
    "..................#########o###o#o###ooo#ooo#o#o#o###o#o###o###o###o###............................",
    ".................#######o#o#o#o#ooo#ooooooooo#ooo#o##oo#o#o#o#o#o#####.............................",
    "................#######o#o#o#o#o#o###o#ooo#o#o#o#o###o#o#o#o#o#o#####..............................",
    "...............#######o#o#o#o#o#o#o##oooooooooooo#o##oo#o#o#o#o#####...............................",
    "..............#########o###o###o###o#ooo#o#o#o#o###o###o###o#######................................",
    "..............######o#ooooo#o#o#o#o###ooo#ooo#o#o#o###o#o#o#######.................................",
    "............###############o#o#o#o#o###o#o#o#o###o#o###o#o#######..................................",
    "...........#####################ooooo#ooooooo#o#o#o###o#o#######...................................",
    "..........########oo#ooo#ooo#######o###o#o#o###o#o#o###o#######....................................",
    ".........#######ooooooooooooooooo######oo#o#o#o#o#o###o#o#####.....................................",
    "........########oo#ooo#ooo#ooo#ooo#o###o#o###o#o#o###########......................................",
    ".......#######ooooooooooooooooooooooooooo#o#o#o#o#o#########.......................................",
    ".......#######oo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o###o########.......................................",
    "......######ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o######........................................",
    ".....#######oo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o###o########.........................................",
    "....######ooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####...........................................",
    "...#######oo#ooo#ooo#ooo#ooo#ooo#o#o###o#o#o###o#######............................................",
    "..###########oooooooooooooooooooo#o#o#o#o#o#o#o#o#####.............................................",
    ".##############ooo#ooo#ooo#ooo#o#o###o#o#o###o########.............................................",
    ".#####ooooo#####ooooooooooooooooo#o#o#o#o#o#o#o######..............................................",
    "#####o#o#o#o######oo#ooo#ooo#o#o###o###o###o########...............................................",
    "####ooooooooooo####oooooooooooo#o#o#o#o#o#o#o######................................................",
    "###ooooooo#ooo#oo###oo#ooo#ooo###o#o#o###o########.................................................",
    "###oooooooo#oooooo###oooooooo#o#o#o#o#o#o#o######..................................................",
    "###ooooo#o#o#o#o#o####oo#ooo###o#o#o###o########...................................................",
    "###oooooooooo#oooooo###oooo#o#o#o#o#o#o#o######....................................................",
    "###ooooooo#ooo#ooo#oo###oo###o###o###o########.....................................................",
    "####ooooooooooo#oooooo####o#o#o#o#o#o#o######......................................................",
    "#####ooo#o#o#o#o#o#o#o#####o###o###o########.......................................................",
    ".####oooooooooooo#ooooo###o#o#o#o#o#o######........................................................",
    ".####ooooo#ooo#ooo#ooo#o#####o###o########.........................................................",
    "..####ooooooooooooo#oooo####o#o#o#o######..........................................................",
    "...####ooooo#o#o#o#o#o#o#######o########...........................................................",
    "...####oooooooooooooo#ooo###o#o#o######............................................................",
    "....####oooooo#ooo#ooo#ooo###o########.............................................................",
    ".....####ooooooooooooooooo##o#o######..............................................................",
    "......#####ooooooooooo#o#o##########...............................................................",
    ".......####ooooooooooooooo##o######................................................................",
    "........####oo#ooooooo#ooo########.................................................................",
    ".........#####ooooooooooo########..................................................................",
    "..........#######o#o#o#o########...................................................................",
    "...........#######ooooo########....................................................................",
    ".............#################.....................................................................",
    "..............###############......................................................................",
    "................############.......................................................................",
    ".........................#........................................................................."
  ] };

  const bud = { x: 53, y: -1, rows: [
    "..................................................#####..............",
    "................................................#################....",
    "..............................................####################...",
    ".............................................#####o#o##############..",
    "...........................................####ooo#ooo###o#o#o#o####.",
    "..........................................####o#o#ooo###############.",
    ".........................................####ooo#ooo###o#o#o#o#o####.",
    "........................................####o#o#o#o#o################",
    ".......................................########oooooo##o#####o#o#####",
    ".....................................###########oo###################",
    "....................................#####ooo#########o#o#o###o#o#####",
    "..................................####o#o#o#o###o#o#o#o#o#o#########.",
    "................................####oo#oooooo##ooo#ooo#ooo###o#o####.",
    "...............................#####o#o#ooo#o###o#ooo#o#o###########.",
    "..............................####oo#ooo#ooo###o#ooo#o#o#o###########",
    "............................##########o#ooo#####o#o#o#o#o#######o####",
    "...........................############ooo#o###o####oo#ooo#o#o#o#o###",
    "..........................######o#o###o#o#############o#o#####o######",
    ".........................####ooo#ooo##o######o#o#o###o#o###ooooo#o###",
    "........................####o#o#ooo#####o#o#o#o#o#o###o#o###o###o###.",
    ".......................####ooo#ooo#o###ooo#ooo#ooo##oo#o##oo#o#o####.",
    ".....................#####o#o#o#ooo#####o#ooo#o#o###o#####o###o####..",
    "....................#########ooooooo###o#ooo#o#o#o#####o#####o#o###..",
    "...................###########o#o#o#####o#o#o#o#o#################...",
    "..................#####ooo###o#ooo#o###o####oo#ooo#####o#o###o###....",
    "................####o#o#o#o###ooo#############o#o#####o###o######....",
    "...............###oo#oooooo##oo######o#o#o###o#o###o#o#ooo######.....",
    "..............####o#o#o#o#o#####o#o#o#o#o#o###o#o###o#o#o######......",
    ".............###oo#ooo#ooo###o#ooo#ooo#ooo##oo#o##oooo#o#o####.......",
    "............########o#o#o#o##o##o#ooo#o#o###o#####o###o######........",
    "..........###########oooooo####o#ooo#o#o#o#####ooo#o#o#o#o##.........",
    ".........#####o#o#o#o#ooo#o#####o#o#o#o#o###o###########o###.........",
    ".......####ooo#ooo##oo#ooo#####o####oo#ooo#############o###..........",
    "......####o#o#ooo#o#o#ooo#############o#o#####o###o###o###...........",
    ".....####ooo#ooo#oo##oo######o#o#o###o#o###o#o#o#o#o######...........",
    "....####o#o#o#ooo#o#o###o#o#o#o#o#o###o#o###o###o########............",
    "....###ooo#ooo#ooo##oo#ooo#ooo#ooo##oo#o###ooooo#o#o####.............",
    "...###o#o#o#o#ooo#o#oo##o#ooo#o#o###o#####o###o###o####..............",
    "..###ooo#ooo#ooo#oo####o#ooo#o#o#o#####ooo#o#o#o#o#####..............",
    "..##o#o#o#o#o#ooo#o#o###o#o#o#o#o###o#o#o###o###o#####...............",
    ".###oo#ooo#ooooooo##o##o####oo#ooo#############o#o###................",
    ".###o#o#o#o#o#o#o#############o#o###################.................",
    "##oo#ooo#ooo#oo######o#o#o###o#o###o#o#o#o#o###o###..................",
    "####o#o#o#o#o###o#o#o#o#o#o###o#o###o###o###o######..................",
    ".##ooo#ooo#ooo#ooo#ooo#ooo##oo#o###o#o#ooooo######...................",
    ".###o#o#o#o#oo##o#ooo#o#o###o#####o#o#o###o######....................",
    ".####ooo#oooo##o#ooo#o#o#o#####ooooo#o#o#o#o####.....................",
    "..####o#o#o#o###o#o#o#o#o###o#o#o###o###o######......................",
    "...##o#ooo#oo##ooo#ooo#ooo#ooo#o#o#o#o#o#o#o##.......................",
    "...###o#o#ooo#o#ooo#o#o#o#################o###.......................",
    "....###o#ooo###ooo#o#o#o###o#o#o#o#o#o###o###........................",
    ".....###o#o#o#o#o#o#o#o#o###o###o###o###o###.........................",
    "......###o#o###ooo#ooo#o###o#o#o#o#o#o######.........................",
    ".......###o###o#o#o#o#####o#o#o#o#o########..........................",
    "........#######o#######ooooooo#o#o#o#o####...........................",
    ".........###########o#o#o###o###o###o####............................",
    "..........#######o#ooooo#o#o#o#o#o#o####.............................",
    "............######o#o#o###o###o###o####..............................",
    "............###o#ooo#o#o#o#o#o#o#o#o###..............................",
    ".............###o###o###o###o###o#####...............................",
    "..............###o#o#o#o#o#o#o#o#o###................................",
    "...............###o###o###o###o######................................",
    "................###o#o#o#o#o#o#o####.................................",
    ".................###o###o###o######..................................",
    "..................#####o#o#o#o####...................................",
    "...................#######o#####.....................................",
    ".....................##########......................................",
    "......................#######........................................",
    ".........................##.........................................."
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

  const { round:R, sin, PI, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%52)*PI/26;
    paint(stalk,0,0,(x,y,c)=>dot(x+R(4.5*sin(a)*max(0,(110-y)/76)),y,c));
    paint(bud,0,0,(x,y,c)=>dot(x+R(4.5*sin(a)+(44-y)*sin(a-.7)/10),y,c));
    return canvas;
  };
})();
return asparagus_mono;
},
function(){
const okra_mono = (() => {
  // オクラ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pod = { x: -3, y: 0, rows: [
    "..................................................................................................................######....",
    "................................................................................................................##########..",
    "..............................................................................................................#############.",
    "............................................................................................................###############.",
    "..........................................................................................................############o#####",
    "........................................................................................................#########ooo#o######",
    "......................................................................................................##########o###o######.",
    "....................................................................................................#########o#ooo#o#o#####.",
    "...................................................................................................#########o#o###o#######..",
    ".................................................................................................#########oo#ooo#o#o#####...",
    "...............................................................................................#########o#o#o#o#o########...",
    ".............................................................................................##########ooo#ooo#o#o######....",
    "...........................................................................................###########o#o#o#o#o########.....",
    "..........................................................................................#########o#ooo#ooo#o#o#o#####.....",
    "........................................................................................########o#o#o#o#o#o#o###o#####......",
    "......................................................................................#########ooo#ooo#ooo#ooo#o######......",
    "....................................................................................##########o#o#o#o#o#o#o#o#o######.......",
    "...................................................................................########o#ooo#ooo#ooo#o#o#o#o#####.......",
    ".................................................................................###########o#o#o#o#o#o#o###o#######........",
    "................................................................................#########ooooo#ooo#ooo#o#o#o#o#####.........",
    "..............................................................................########o#o#o#o#o#o#o#o#o###o########.........",
    "............................................................................#########ooooooo#ooo#ooo#o#o#o#o######..........",
    "..........................................................................##########o#ooo#o#o#o#o#o#o###o###o#####..........",
    ".........................................................................########o#ooooooo#ooo#ooo#o#o#ooo#o#####...........",
    "........................................................................##########o#o#o#o#o#o#o#o#o###o###o######...........",
    "......................................................................#########o#ooooooo#ooo#ooo#ooo#ooo#o######............",
    ".....................................................................#######o#o#ooo#o#o#o#o#o#o#o###o#o#o######.............",
    "...................................................................########o#ooooooooo#ooo#ooo#ooo#o#o#o#o#####.............",
    ".................................................................#########o#ooo#o#o#o#o#o#o#o#o###o###o#######..............",
    "................................................................#########ooooooooooo#ooo#ooo#ooo#o#o#o#o######..............",
    "...............................................................#########o#ooo#o#o#o#o#o#o#o#o#o#o###o########...............",
    "..............................................................#######o#ooooooooooo#ooo#ooo#ooo#o#o#o#o#o#####...............",
    "............................................................##########ooo#o#o#o#o#o#o#o#o#o#o#o###o###o#####................",
    "...........................................................########o#ooooooooooo#ooo#ooo#ooo#o#o#ooo#o#####.................",
    ".........................................................#######o###ooo#o#o#o#o#o#o#o#o#o#o#o###o###o######.................",
    "........................................................#######o#ooooooooooooo#ooo#ooo#ooo#o#o#ooo#o#o####..................",
    "......................................................########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######..................",
    ".....................................................########o#ooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#####...................",
    "....................................................########o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######....................",
    "..................................................#######o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o######....................",
    ".................................................#########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####.....................",
    "................................................#######o#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.....................",
    "...............................................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####......................",
    "..............................................#######ooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#ooo#o######......................",
    "............................................#########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o######.......................",
    "...........................................######o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#####.......................",
    "..........................................######o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#######........................",
    "........................................#######o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####.........................",
    ".......................................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o########.........................",
    "......................................#######o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o######..........................",
    ".....................................#######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####..........................",
    "....................................#######o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####...........................",
    "..................................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####............................",
    ".................................########ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######............................",
    ".................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######.............................",
    "...............................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o####..............................",
    "..............................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######..............................",
    ".............................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#####...............................",
    "............................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o########...............................",
    "...........................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o######................................",
    "..........................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o########.................................",
    ".........................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####.................................",
    "........................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o###o#####..................................",
    ".......................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####...................................",
    "......................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#####....................................",
    ".....................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######....................................",
    "....................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o######.....................................",
    "...................######o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####......................................",
    "..................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#######......................................",
    ".................######ooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#####.......................................",
    "................#######oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########.......................................",
    "...............#######oooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o######........................................",
    "..............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o########.........................................",
    ".............######o######oooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o######..........................................",
    "............########o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o#####..........................................",
    "...........######ooooo#o######oooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####...........................................",
    "..........########o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o#####............................................",
    ".........######ooooooooo#o#o#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######............................................",
    "........########o#o#o#o#o###o#####o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o######.............................................",
    ".......####o#ooooooooooooo#o#o#o####oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######..............................................",
    "......####o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o#o#o###o###o###o###o###o######...............................................",
    ".....####o#ooooooooooooooooo#o#o#o#####o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#######...............................................",
    "....####o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#o###o###o###o###o###o#######................................................",
    "...####o#ooooooooooooooooooooo#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####.................................................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o###o###o###o###o###o#######..................................................",
    ".####o#ooooooooooooooooooooooo#o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#####...................................................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o###o###o###o###o########...................................................",
    ".####ooooooooooooooooooooooooo#o#o#o#o#o###ooo#o#o#o#o#o#o#ooo#o#o######....................................................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######o###o###o###o###o########.....................................................",
    ".####ooooooooooooooooooooooo#o#o#o#o#o#o#o###o#o#o#o#o#o#ooo#o#o######......................................................",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#######o###o###o###o#########......................................................",
    ".####ooooooooooooooooooooooo#o#o#o#o#o#o#o#####o#o#o#o#ooo#o#o#######.......................................................",
    ".#####o#o#o#######o#o#o#o#o###o###o###o###o###o###o###o#o#o###o#####........................................................",
    ".####oooooo###########oooooo#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#####.........................................................",
    "####o#o#o###o#o#o#o#o###o###o###o###o###o#######o###o#o#o###o#####..........................................................",
    "#####oooo##ooo#ooo#ooo##oo#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######..........................................................",
    "######o#o#o#o#o#o#o#o###o#o###o###o###o###o#######o#o#o###o######...........................................................",
    "#####ooo#ooo#ooo#ooo#oo#oo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o######............................................................",
    "####o#o#o#o#ooo#o#o#o#o#####o###o###o###o###o#####o#o###o######.............................................................",
    "#####o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o######..............................................................",
    "########o#ooo#o#o#o#o#o###o###o###o###o###o###o###o###o######...............................................................",
    "######oo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#####o#o######................................................................",
    "######o#####o#o#o#o#o#o#o###o###o###o###o###o#######o#######................................................................",
    ".###########oo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o#o###o#o#######.................................................................",
    ".###ooo#ooo###o#o#o#o#o#o#####o###o###o###o###o###o#######..................................................................",
    "####oooooooo##oo#ooo#ooo#o###o#o#o#o#o#o#o#o#o###o#o#####...................................................................",
    ".###o#ooo#ooo#o#o#o#o#o#o#o#o###o###o###o###o###########....................................................................",
    "..###ooooooooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o###o#####.....................................................................",
    "..###oo#ooo#ooo#o#o#o#o#o#o###o###o###o###o############.....................................................................",
    "...##oooooooooo##ooo#ooo#ooo###o#o#o#o#o#o#o#o########......................................................................",
    "...###ooo#ooo#oo##o#o#o#o#o#o###o###o###o###o########.......................................................................",
    "....##ooooooooooo##ooo#ooo#oo##o#o#o#o#o#o#o########........................................................................",
    "....####ooo#ooo#oo##o#o#o#o#o#####o###o###o########.........................................................................",
    "....###oooooooooooo##ooo#ooo###o#o#o#o#o#o#o######..........................................................................",
    ".....##oo#ooo#ooo#o###o#o#o#####o###o###o###o####...........................................................................",
    ".....###ooooooooooo##o#ooo###o#o#o#o#o#o#o#o####............................................................................",
    "......##ooo#ooo#ooo###o#o#####o###o###o########.............................................................................",
    "......##ooooooooooo##oo####o#o#o#o#o##########..............................................................................",
    ".......####oo#ooo#o#o#######o################...............................................................................",
    "........#####oooooo#o##o#o#o################................................................................................",
    "..........######ooo#######################..................................................................................",
    "............############################....................................................................................",
    "..............#######.########.....##.......................................................................................",
    ".................###...###.................................................................................................."
  ] };

  const ridges = { x: 12, y: 9, rows: [
    "............................................................................................o...",
    "..........................................................................................#o#o..",
    ".........................................................................................oooo.#.",
    "........................................................................................oo#o.###",
    "......................................................................................ooooo.###.",
    ".....................................................................................ooo#o.####.",
    "....................................................................................oooo...###..",
    "...................................................................................ooo#...###...",
    "..................................................................................oooo...####...",
    ".................................................................................o#o#....###....",
    "...............................................................................ooooo....###.....",
    "..............................................................................#o#o....o###......",
    ".............................................................................oooo....o####......",
    "............................................................................oo#o....oo###.......",
    "...........................................................................oo#o....oo###........",
    ".........................................................................oo##o.....o####........",
    "........................................................................ooo#o.....o####.........",
    ".......................................................................oo##......o####..........",
    "......................................................................ooo#......oo###...........",
    ".....................................................................oo##.......#####...........",
    "....................................................................oooo.......o####............",
    "..................................................................#oo##.......#.###.............",
    ".................................................................oo#oo.......oo###..............",
    "................................................................#o##........#o####..............",
    "...............................................................oo#o.........o####...............",
    "..............................................................#o##.........o.###................",
    ".............................................................oo#o.........o.###.................",
    "............................................................#o##.........oo####.................",
    "...........................................................oo#o..........o####..................",
    ".........................................................ooo##..........o.###...................",
    "........................................................ooo#o......o...oo###....................",
    ".......................................................ooo#.......#...oo###.....................",
    "......................................................ooo#.......o...oo####.....................",
    ".....................................................ooo#.......o....o####......................",
    "....................................................ooo#.......o....o.###.......................",
    "...................................................oo##.......#....o.###........................",
    "..................................................ooo#.......o....o.###.........................",
    ".................................................oo##.......o....o#####.........................",
    "................................................ooo#.......o....oo####..........................",
    "...............................................oo##.......#.....#####...........................",
    "..............................................ooo#.......o.....o.###............................",
    ".............................................oo##.......o.....#o###.............................",
    "...........................................oooo#.......o.....oo####.............................",
    "..........................................#oo##.......#.....#o####..............................",
    "..........................................ooo#.......o......o####...............................",
    "........................................#oo##.......o......o.###................................",
    ".......................................oooo#.......o......o.###.................................",
    "......................................#oo##.......#......oo###..................................",
    ".....................................oooo#.......o......oo####..................................",
    "....................................#oo##.......o......oo####...................................",
    "...................................oooo........o......oo.###....................................",
    "..................................#oo##.......#......oo.###.....................................",
    ".................................oooo#.......o.......o.###......................................",
    "................................#oo##.......o.......o.###.......................................",
    "...............................oooo#.......o.......o.###........................................",
    "..............................#oo##.......#.......o.####........................................",
    ".............................oooo#.......o.......oo####.........................................",
    "............................#oo##.......o.......oo.###..........................................",
    "...........................oooo#.......o.......oo.###...........................................",
    "..........................#oo##.......#.......oo.###............................................",
    ".........................oooo#.......o........o.###.............................................",
    "........................#oo##.......o........o.###..............................................",
    ".......................oooo#.......o........o.####..............................................",
    "......................#oo##.......#........o.####...............................................",
    ".....................oooo#.......o........o.####................................................",
    "....................#ooo#.......o........o.####.................................................",
    "...................oooo#.......o........oo.###..................................................",
    "..................#oo##.......#........o#.###...................................................",
    "......oo....#####oooo#.......o........oo.###....................................................",
    ".....o############oo#.......o........o#.###.....................................................",
    ".....o############o#.......o........oo.###......................................................",
    ".....o#######o#o###.......#........o#.####......................................................",
    ".....o##...ooooo###......o.........o.####.......................................................",
    "....o###......#o###..............o#.####........................................................",
    "....o###........###..............o.####.........................................................",
    "....###..........###...........o#.####..........................................................",
    "...oo##..........###...........o.####...........................................................",
    "...o###..........###..........#.####............................................................",
    "...o##...........####........o.####.............................................................",
    "...o##............###.......#..###..............................................................",
    "..oo##............o###.....o..###...............................................................",
    "..###............o#o###...#..###................................................................",
    "..o##...........ooo.####....###.................................................................",
    "..o##..........o#o...#####...#..................................................................",
    ".o##..........ooo......####.....................................................................",
    ".o##.........o#o........####....................................................................",
    ".o##........ooo..........####...................................................................",
    "###........o#o............####..................................................................",
    "###.......ooo..............####.................................................................",
    ".#.......o#o..............####..................................................................",
    "........ooo.............#####...................................................................",
    ".......o#o............#####.....................................................................",
    "........o............#####......................................................................",
    "....................#####.......................................................................",
    "..................#####.........................................................................",
    ".................#####..........................................................................",
    "...............#####............................................................................",
    "..............#####.............................................................................",
    ".............#####..............................................................................",
    "...........#####................................................................................",
    "..........####..................................................................................",
    ".........####...................................................................................",
    "..........##...................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 20, 1, 1);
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
    const turn=sin((frame%60)*PI/30),shift=2*R(1.6*turn);
    paint(pod,shift,shift);
    paint(ridges,0,0,(x,y,c)=>{
      const d=shift+R(4.5*turn*(106-x)/94);
      dot(x+d,y+d,c);
    });
    return canvas;
  };
})();
return okra_mono;
},
function(){
const shiitake_mono = (() => {
  // しいたけ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const gills = { x: 1, y: 29, rows: [
    "...............................................................................##############...........................",
    "......................................................................#############################.....................",
    "................................................................########################################................",
    "...........................................................###############################################..............",
    "......................................................######################################################............",
    "...................................................#######################o#o#o#o#o#o#o#o#o#o#o#o#############..........",
    "...............................................####################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###########........",
    "............................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.......",
    ".........................................################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######......",
    "......................................################o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o######.....",
    "...................................##############o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo######....",
    ".................................#############o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######...",
    "...............................############o#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#####...",
    ".............................###########o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####..",
    "...........................##########o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo####..",
    ".........................###########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o######.",
    ".......................##########ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo####.",
    ".....................#########o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####",
    "...................#########oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    ".................#########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#####",
    "................#########ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo#####",
    "..............########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#o#####",
    ".............#######oo#ooo#ooooooooooooooooooooooooooooooooooooooooooooo###################o#############o#o#o#ooo######",
    "............########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########oo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#####",
    "..........#######ooo#ooo#oooooooooooooooooooooooooooooooooooooooooooooo####ooooo#########o###ooooo#o#o#ooooooooo#oo#####",
    ".........#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#########ooo#ooo#o#o###########o#o#o#o#o#o#####",
    "........#######ooo#oooooooooooooooooooooooooooooooooooooooooooooooooo#oo####ooooo######ooooooo#o#ooooooo#####o#ooo#####.",
    ".......#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#oo###oo#####ooo#ooo#o#o###o#o#o#ooo#ooo#ooo#o######.",
    "......#######ooo#ooooooooooooooooooooooooo#####ooooooooooooooooooooo###oo###ooo#####oooooooo########oo#o#ooooooo#o#####.",
    ".....#######o#o#o#ooo#ooo#ooo#ooo#ooo#o#########o#ooo#ooo#ooo#ooo#########o####oo#oo##o#o#ooo#o#o#oo######o#o#o#o#####..",
    "....#######ooo#oooooooooooooooooooooo###o#####o##ooooooooooooooo#o#oo#oo###ooo####oooooo#o###ooo#ooooooooo#ooo#oo#####..",
    "....######o#o#o#ooo#ooo#ooo#ooo#ooo###o##o##########ooo#ooo#oo###o##oo##oo###oo#o###ooo#ooo######oo#ooo#ooo#o#o######...",
    "...######ooo#ooooooooooooooooooo###oo##o###############o##o#o#o#o#o##oo##ooo##oo#ooo#o#ooooo#ooo#####o#ooo#o#ooo#####...",
    "...#####o#o#o#ooo#ooo#ooo#ooo#################o#########o#o#o#o#o##o##oo##ooo#####ooo#o###ooo#o#o#ooo###o#o#o#o#####....",
    "..#####ooo#ooooooooooooooo#o###o###o###o##o####o###########oo#o#oo#oo##ooo##oooo###ooooo#o###ooo#ooooooo#o#ooo#####.....",
    "..####o#o#o#ooo#ooo#ooo#o###o#o##o###o##oo####o######o###o##o#o#oo##oo##o#o###o#oo###oo#o#o#o###o#o#ooo#o#o#o######.....",
    ".#####oo#ooooooooooooo#o##oo###o###o###o##o##o####o#o#oo#o#oo#oo#oo#ooo##o#oo##ooooo####oo#ooooo###o#o#o#ooo######......",
    ".#####o#o#ooo#ooo#ooo##oo#o###o###o#####o###o######oo#o#o##oo#oo##oo##oo##ooo###o#ooo#o###ooo#ooo#o#o#o#o#o######.......",
    "#####o#ooooooooooo#o#ooo#o#o#o#o#o#####o##oo#oo#oo#o#oo#oo#oo#oo#ooo###oo##ooooo##oooo#oo###oo#ooooo#o#ooo######........",
    "######o#ooo#ooo#o#o#ooo#ooo###o#o#o#o#o##oo#oo##o#o##o##o###o#o#o#o#o#o#ooo#ooo#o###ooo#ooo###o#ooo#o#o#o######.........",
    "#####ooo#oooo##ooooo#o#ooo##oo##oo##oo##oo#ooo#o#oo#oo#ooo#ooooooo#ooo#ooooo##ooooo###oo#oooo####o#o#ooo######..........",
    "####o#o#o#o#o#ooo#o#o#o#o#ooo##oo##oo##o##ooo#o###o#o##oo#ooo#ooo#ooo#o#o#ooo##oo#ooo##oo#ooo#o#o#o#o#o######...........",
    "#####o#ooo#ooooo#o#ooo#ooooo#ooo##oo##o##oo##oo##o#o#o#o#ooooooooo#ooooo#ooo#o##ooooooo##o#ooo#ooo#oo#######............",
    "######o##oo#ooo#ooo#o###o#o#ooo#ooo#oo##oo##oo##oo##o#o#o#o#o###ooo#ooo###o#o#o##oo#ooo#o###o#o#o#o########.............",
    "#####ooo#ooo#o#ooooo#ooo#ooooo#oo##oo##oo##oo##oo#oo##oo##oooo#ooo##ooooo##oooooo##o#ooooo#o#ooo#o########..............",
    "######o#o###o#ooo#ooo###o#ooo#oo##ooo#ooo#ooo#o#o#o#o#ooo#ooo##oo#oo##o#o###o#ooo###o#ooo#o#o#o#o#######................",
    ".####o#ooo#oooo##oooo##ooo#oooo##ooo#ooo#o#o#o#o##ooo#oo##oooo##oo#o##oo#oo##o#ooooo#o#o#o#ooo#########.................",
    ".#####o#o#o#ooo#ooo#o#o#o#o#oo##ooo#ooo###o###o##oo#o#o#o###o#o#ooo#o#o#ooo##oo#ooo#o#o#o#o#o#########..................",
    ".#####oo#ooo#ooooo#o#ooo#oooo##ooo#o#oo##oo#oooo#o#o##oooo#o#oo#oo#oo##o#oooo##ooo#o#ooo#oo#########....................",
    "..####o#o#ooo#ooo#ooo#o#o#oo##ooo#o#o###o#o#o#o###oo##o#o##oo#oo##ooo###o#ooo###o#o#o#o#o#########......................",
    "..#####ooo#oooo##oooo##oooo##ooo#o#oo##ooo#o#oo#oooo#ooooo#o#ooo#o#oooo#oooooo#ooo#ooo##########........................",
    "...#####o#o#ooo#ooo###o#oo##ooo###o#o#o#oo##ooo#o#o##oo#oo##ooo###o#ooo###o#o#o#o#o#o##########.........................",
    "...######ooo#oooooo##oooo##oooo##ooo#oooo#ooooo##ooo#o#ooo#o#oooo#oooooo#o#o#ooo#oo##########...........................",
    "....######o#o#o#o#o#o#oo##ooo###o#o###ooo#o#o##oo#oo##ooo##oo#ooo###o#o#o#o#o#o############.............................",
    ".....######ooo#o#oooooo##oooo##oooo##ooo###ooo#o#ooo#o#oooo##ooooo#o#o#ooo#oo############...............................",
    "......######o#o#o#o#ooo#ooo###o#oo##ooo###o#oo##ooo###o#ooo#o#o#o#o#o#o#o#############..................................",
    ".......#######oo#ooo#o#o#ooo#ooooo#ooooo#ooooo#ooooo#ooo#o#o#ooo#ooo#oo#############....................................",
    "........########o#o#o#o#o#o#o#ooo##oo#o#o#ooo###o#o#o#o#o#o#o#o#o#o##############.......................................",
    ".........##########ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#################.........................................",
    "...........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################............................................",
    "............##############oo#ooo#ooo#ooo#ooo#ooo#ooo#####################...............................................",
    "..............#######################################################...................................................",
    "................#################################################.......................................................",
    "...................##########################################...........................................................",
    ".......................################################.................................................................",
    ".............................###################........................................................................"
  ] };

  const stem = { x: 37, y: 48, rows: [
    ".................................##..................",
    "..............................#######................",
    "..........................############...............",
    ".......................###############...............",
    "...................####################..............",
    "................###############o#o#####..............",
    ".............###############o#o#o#o####..............",
    ".........################o#o#o#o#o#####..............",
    "......################o#o#o#o#o#o#o####..............",
    "....###############o#o#o#o#o#o#o#o#####..............",
    "..############o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".##########o#o#o#o#o#o#o#o#o#o#o#o######.............",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.............",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "#####ooooooooooooooooooooooooooo#o#o####.............",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.............",
    ".####o#ooooooooooooooooooooooooo#o#o#####............",
    ".#####o#o#ooo#ooo#ooo#ooooooo#o#o#o######............",
    ".######ooooooooooooooooooooooooo#o#o#####............",
    ".#####o#o#o#o#o#o#ooooooooo#o#o#o#o#o####............",
    "..#####o#ooooooooooooooooooooooo#o#o######...........",
    "..####o#o#ooo#ooooooooooooooo#o#o#o#o#####...........",
    "..#####o#ooooooooooooooooooooooo#o#o######...........",
    "..######o#ooooooooooooooooo#o#o#o#o#o#####...........",
    "..#####o#ooooooooooooooooooooooo#o#o#o#####..........",
    "..######o#ooooooooooooooooooo#ooo#o#o######..........",
    "..#####o#ooooooooooooooooooooooo#o#o#o#####..........",
    "..######o#ooooooooooooooooo#o#o#o#o#o#o####..........",
    "...####o#ooooooooooooooooooooooooo#o#o######.........",
    "...#####o#ooooooooooooooooooo#ooo#o#o#o#####.........",
    "...####o#ooooooooooooooooooooooooo#o#o#o####.........",
    "...#####o#ooooo#ooooooooooo#o#o#o#o#o#o######........",
    "...####o#ooooooooooooooooooooooooo#o#o#o#####........",
    "...#####o#ooooooooooooooooooo#ooo#o#o#o#o####........",
    "...####o#ooooooooooooooooooo#ooooo#o#o#o######.......",
    "...#####o#ooooooooooooooooo###o#o#o#o#o#o#####.......",
    "...####o#ooooooo#ooooooooooo#ooooooo#o#o#o####.......",
    "...#####o#ooooooooooooooooooo#ooo#ooo#o#o######......",
    "...####o#o#ooooooooooooooooooooooooo#o#o#o#####......",
    "...#####o#ooooooooooooooooo#o#o#o#o#o#o#o#o#####.....",
    "...####o#o#ooooo#ooooooooooooo#ooooooo#o#o######.....",
    "...#####o#ooooooooooooooooooo#ooo#ooo#o#o#o#####.....",
    "...####o#o#ooooooooooooooooooo#ooo#ooo#o#o#o#####....",
    "...#####o#ooooooooooooooooo#o#o#o###o#o#o#o#o####....",
    "...####o#o#ooooo#oooooooooooooooooo#oo#o#o#o######...",
    "...#####o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#####...",
    "...####o#o#oooooooooooooooooooooooo##ooo#o#o#o####...",
    "...#####o#ooooooooooooooooooo#o###o###o#o#o#o######..",
    "...####o#o#ooooo#ooooooooooooooo#ooo#ooo#o#o#o#####..",
    "..######o#o#ooo#ooooooooooooo#ooo#ooo#ooo#o#o#o#####.",
    "..#####o#o#oooooooooooooooooooooooooo#oooo#o#o######.",
    "..######o#o#ooo#ooooooooooooooo#o#o#o###o#o#o#o#####.",
    "..#####o#o#ooo#ooooooooooooooooooooooo#ooo#o#o#o####.",
    "..######o#ooooooooooooooooooooooo#ooo##oo#o#o#o######",
    "..#####o#o#ooo#ooooooooooooooooooo#oooo#oo#o#o#o#####",
    "..####o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o######",
    "..#####o#o#o#ooooooooooooooooooooooooooooo#o#o#o#####",
    "..####o#o#o#ooooooooooooooooooooo#ooo#ooo#o#o#o######",
    "..#####o#ooooooooooooooooooooooooooooo#o#o#o#o#o#####",
    "..####o###o#ooooooooooooooooooooo#o###o###o#o#o#####.",
    "..#####o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o######.",
    "..######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######..",
    "..#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#####..",
    "...#####o#o#o#o###o###o###o###o#o#o#o#o#o#o#######...",
    "...######o#o#ooooooooooooooooooo#o#o#o#o#o#######....",
    "....######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#######.....",
    ".....########o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    "......##########o#o#o#o#o#o#o#o#o#o###########.......",
    ".......################o#o#o################.........",
    ".........#################################...........",
    "...........#############################.............",
    "..............#######################................",
    "..................###############...................."
  ] };

  const cap = { x: -1, y: 4, rows: [
    ".....................................................................################......................................",
    "................................................................##########################.................................",
    "...........................................................##################################..............................",
    ".....................................................###########################################...........................",
    "..................................................################################################.........................",
    "..............................................#####################o#o#o#o#o#o#o#o#o#o#o############.......................",
    "............................................##########################################################.....................",
    ".........................................################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...................",
    ".......................................#########################o###o###o###o###o########################..................",
    "....................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "..................................##################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################...............",
    "................................###########o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#######..............",
    "..............................##################o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.............",
    ".............................##########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#######............",
    "...........................###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#################...........",
    "..........................#########o#o#o#o#o#o#o#ooo#ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######..........",
    "........................################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#################.........",
    ".......................########o#o#o#o#o#o#o#o#o#ooooooooooooooooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######........",
    "......................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############........",
    ".....................######o#o#o#o#o#o#o#ooo#ooooooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o######.......",
    "....................############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.......",
    "...................######o#o#o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "..................############o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.....",
    ".................######o#o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#o#o#o#o######.....",
    "................############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############....",
    "...............######o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#####....",
    "..............############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#############...",
    ".............######o#o#o#o#o#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o######...",
    ".............###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########...",
    "............#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...........###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############..",
    "...........######o#o#o#o#ooooooooooooooo#ooo#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####..",
    "..........##########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#############.",
    "..........#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".........#########o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.",
    "........#####o#o#o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#o#o###o###o###o#########.",
    ".......######o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####",
    ".......#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o##########",
    "......#####o#o#o#o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####",
    "......##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########",
    ".....######o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########",
    ".....####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##################",
    "...######o#o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#########o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o###o###o###o###o###o###o###o#o#o###o###o###o###o##############################",
    "...####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "...#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#####################################.",
    "..#####o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o######.",
    "..##########o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o############################################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########################o#o########...",
    "..########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################################....",
    "..#####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o###########......",
    ".#######o###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###################################################.......",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o####################.........",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################################################............",
    ".####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o##################################...............",
    ".#######o#o#o###o###o#o#o###o###o###o###o###o###o###o###################################################...................",
    ".####o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o###############o#################################........................",
    "########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o############################################................................",
    "#####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#############o####################.............................................",
    "########o###o###o###o###o###o###o###o####################################..................................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o################.......................................................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################...........................................................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o##############...............................................................",
    "########o###o###o###o###o################################..................................................................",
    "#####o#o#o#o#o#o#o#o#o###########o#o#o#o#############......................................................................",
    "##########o#o#o#o#o################################........................................................................",
    "#####o#o#o#o#o#o###########o#o#o#o##############...........................................................................",
    "#############################################..............................................................................",
    ".######o#o#o#o#o###o#o#o#o#o##############.................................................................................",
    ".######################################....................................................................................",
    "..#######o#o#o#o#o###################......................................................................................",
    "..################################.........................................................................................",
    "...###########################.............................................................................................",
    ".....#####################.................................................................................................",
    ".......###############.....................................................................................................",
    ".........######............................................................................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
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
    const a=(frame%48)*PI/24;
    paint(gills);
    paint(stem);
    paint(cap,0,2*R(2*sin(a)));
    return canvas;
  };
})();
return shiitake_mono;
},
function(){
const bagel_mono = (() => {
  // ベーグル　12fps・44コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ring = { x: -1, y: 7, rows: [
    "...................................................######################...................................................",
    ".............................................##################################.............................................",
    "..........................................########################################..........................................",
    ".......................................##############################################.......................................",
    "....................................#######################o#o#o#o#o####################....................................",
    "..................................#########################################################.................................",
    "...............................##############o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#############...............................",
    ".............................#############o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o############.............................",
    "...........................##########o#o#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#o#o#o###########...........................",
    "..........................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..........................",
    "........................#########o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o########........................",
    ".......................###########o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o##########.......................",
    ".....................########o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#########.....................",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########....................",
    "...................########o#o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######...................",
    ".................#########o#o#o#o#o#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o###o#######..................",
    "................#######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o########................",
    "...............###########o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##########...............",
    "..............#######o#ooo#oooooooooooooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooo#ooo#o######..............",
    ".............#########o#o#o#ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#######..............",
    "............#######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.............",
    "...........#########o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    "...........######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####...........",
    "..........########o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######..........",
    ".........######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######..........",
    "........##########o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    "........#####o#ooo#ooooooooooooooooooooooooooo####oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######........",
    ".......#######o#o#o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######.......",
    "......#####o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####.......",
    "......########o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".....######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o######......",
    ".....#####o###o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o########.....",
    "....#####o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.....",
    "....########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.....",
    "...######o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######....",
    "...#######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#####....",
    "..#####o#o#o#oooooooooooooooo##ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#ooo#o#o#####...",
    "..########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########...",
    "..#####o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooooooooooooooooooooo#ooo#o######..",
    ".#####o###o#ooo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#######..",
    ".######o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#################o#o#o#o#o#ooo#ooo#ooo#ooooooooooooooooooo#ooo#o####..",
    ".#########o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o###########################o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..",
    ".####o#o#oooooooooooooooooooooooo##ooooooo#o#o#o#o#########################o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#o#####.",
    "######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o###########################o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o########.",
    "#####o#o#ooooooooooooooooooooooooooooooo#o#o#o#o#############################o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o#####.",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##############..........###########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.",
    "#####o#ooooooooooooooooooooooooooooooo#o#o#o#o##########................#######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o########....................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o###o#####",
    "#####o#o#ooooooooooooooooooooooo#ooo#o#o#o#o########.......................######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o######",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########..........................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "#####o#ooooooooooooooooooooooo#ooo#ooo#o#o#######...........................#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    "######o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#####...........................#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#ooooooooooooooooo#ooo#ooo#ooo#ooo#o#o######......................#########o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########...............############o#######o#o#o#o#o#o#o#o###o#o#o#o#o#o#######",
    "#####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#oooooo##################################ooooo#o#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#o####",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo################################o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooooooo#oooooooooo##############################ooooooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#########################ooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    "#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooo#################oooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o####",
    "######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#o#o####",
    "##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#########",
    ".####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######",
    ".#####o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    ".####o#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o######",
    ".###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o###########",
    ".######o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o######",
    "..####o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.",
    "..#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.",
    "..############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o##############.",
    "..#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo#ooo#ooo#o#o#o#o#o#o#####.",
    "...#######o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#####o#o#######..",
    "...######o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo#ooo#o#o#o#ooo#o#o####..",
    "....########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#######o###########..",
    "....#####o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooooo#ooo#o#o#o#ooo#o#o#####...",
    "....######o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#ooo###o#######o###o######...",
    ".....######o#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o#o#ooooo#o#o#####...",
    ".....#########o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###########....",
    "......#####o#ooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooo#o#o######....",
    "......########o#o#o#######o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o###o###o#####o#o#o#o########.....",
    ".......######o#ooooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooo#o#o#o#####.....",
    ".......###########oooo##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################o#o###########......",
    "........#####o#o#ooooooo#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o#o######......",
    ".........#####o###o#ooooo#######o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o#####o###o#o#o#o###o######.......",
    "..........#####o#o#ooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o######........",
    "..........##########o#oooooo########o#o#####################################################o###o#o#o#o#############........",
    "...........######o#o#ooooooooooo#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#####.........",
    "............######o###o#ooooooo#o#o#########o#o#o#o###o###o###o###o###o###o###o###########o#o#o#o#o#o#o###o#######..........",
    ".............######o#o#ooooooooooo#o#o#o#o#o#o#ooooooooooooo#o#o#o#ooooooooo#o#o#o#o#o#o#ooooooooooooo#o#o#o#####...........",
    ".............#############o#ooooooo#o#o###################o#o#o#o#####################o#o#o#o#o#o#o##############...........",
    "..............#######o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o######............",
    "...............#######o###o#o#o#ooooooooo#o#o#o#############################o#o#o#o#o#o#o#o#o#o###o###o########.............",
    "................#######o#o#o#ooooooooooooooooo#o#o#ooooooo#o#o#o#ooooooooooo#o#ooooooooooooooooo#o#o#o########..............",
    ".................###############o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...............",
    "...................######o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o#o#######.................",
    "....................##########o###o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######..................",
    ".....................########o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#########...................",
    ".......................###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####################.....................",
    "........................#########o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o##########......................",
    "..........................############o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o#########........................",
    "...........................##########o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o##########..........................",
    ".............................####################################################################...........................",
    "...............................##############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############.............................",
    ".................................#################o###o###o###o###o###o###o#################................................",
    "...................................########################o#o############################..................................",
    "......................................#################################################.....................................",
    "..........................................#########################################.........................................",
    ".............................................##################################.............................................",
    "....................................................####################...................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 25, 1, 1);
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
    const t=frame%44;
    const squash=pulse(t,4,12,14,20)-.4*pulse(t,20,24,25,30)+.18*pulse(t,30,33,34,38);
    stretch(ring,60,106,1+.06*squash,1-.13*squash);
    return canvas;
  };
})();
return bagel_mono;
},
function(){
const ham_mono = (() => {
  // ハム　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const rind = { x: -1, y: 2, rows: [
    "............................................########.....................................................................",
    ".....................................######################..............................................................",
    ".................................##############################..........................................................",
    "..............................####################################.......................................................",
    "............................#########################################....................................................",
    "..........................##############+o+o+o+o+o+o+o+o###############..................................................",
    "........................###########++++++++++++++++++++++++++############................................................",
    ".......................#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#########...............................................",
    "......................########o+++o+++o+o+o+o+o+o+o+o+o+o+o+++o+++o#########.............................................",
    ".....................#######+o+o+o+o+ooooooooooooooooooooo+o+o+o+o+o+#########...........................................",
    "...................#######++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++#########.........................................",
    "..................######+o+o+o+o+o+ooooooooooooooooooooooooooooooo+o+o+o+#########.......................................",
    "..................#####+++o+++o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+++o#########.....................................",
    ".................#####+o+o+o+ooooooooooooooooooooooooooooooooooooooo+o+o+o+o+########....................................",
    "................#####+++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++########..................................",
    "...............######o+o+o+ooooooooooooooo+ooo+ooo+ooo+ooo+ooooooooooo+o+o+o+o+o#########................................",
    "..............######++o+o+o+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+o+o+o+o+++o+++#########..............................",
    "..............#####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o#########............................",
    ".............#####++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++#########..........................",
    "............#####o+o+o+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o########.........................",
    "...........######+o+o+o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++########.......................",
    "...........#####+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+#########.....................",
    "..........#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++#########...................",
    "..........#####o+o+ooooooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+#########.................",
    ".........#####o+++o+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o++#########...............",
    ".........####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+########..............",
    "........#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++#######.............",
    "........####+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o#######............",
    ".......#####++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+######...........",
    ".......####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+######..........",
    "......#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++######.........",
    "......####+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+######........",
    ".....#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####........",
    ".....####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+#####.......",
    "....#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++#####......",
    "....#####o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o#####......",
    "....####++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o#####.....",
    "...#####+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o####.....",
    "...#####++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++#####....",
    "...####o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+####....",
    "...####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o++#####...",
    "..#####o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o####...",
    "..#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++####...",
    "..####+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..",
    "..####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o####..",
    ".#####+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####..",
    ".#####++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++#####.",
    ".#####+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.",
    ".####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o#####.",
    ".####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    ".####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++####.",
    ".####o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+####.",
    "#####o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####",
    "#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++#####",
    "#####o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+#####",
    "#####o+o+o+o+o+ooooooooooooooooooooooooooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++#####",
    "#####o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####",
    "#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+####.",
    "#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooooooooooooooooooooooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    "#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++####.",
    ".####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooo+ooo+ooo+ooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.",
    ".####+o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o#####.",
    ".####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+ooooooo+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.",
    ".####+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++++++++++++++#####.",
    ".#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.",
    ".#####o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o####..",
    ".#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####..",
    "..####++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++++++#####..",
    "..####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..",
    "..#####+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++####...",
    "..#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####...",
    "...####+++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++++++++++++++++#####...",
    "...#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####....",
    "...#####++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o+#####....",
    "....####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####....",
    "....#####+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++++++++####.....",
    ".....####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####.....",
    ".....#####o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o#####.....",
    "......####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####......",
    "......#####+++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++++++++#####......",
    ".......####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.......",
    ".......#####++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o++#####.......",
    "........#####o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+####........",
    "........######++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++++++++++#####........",
    ".........#####+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o####.........",
    "..........#####+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o#####.........",
    "...........######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..........",
    "............######++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++++++++++++++++++++++++++++++++++####...........",
    ".............######o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#####...........",
    "..............#######+o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o+#####............",
    "...............########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####............",
    "................#########+++++++++++++++o+o+o+o+o+o+o+o+o+o+o+o+o+o+o++++++++++++++++++++++++++++++++++#####.............",
    "..................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#####..............",
    "....................#########+o+++o+++o+++o+o+o+o+o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+++o++#####...............",
    "......................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######...............",
    "........................#########+++++++++++++++o+o+o+o+o+o+o+o+o+o++++++++++++++++++++++++++++++++######................",
    "..........................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o######.................",
    "............................#########+o+++o+++o+++o+o+o+o+o+o+o+o+o+++o+++o+++o+++o+++o+++o+++o+#######..................",
    "..............................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######...................",
    "................................#########+++++++++++++++o+o+o+o+++++++++++++++++++++++++++++++#######....................",
    "..................................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+#######.....................",
    "....................................#########+o+++o+++o+++o+o+o+++o+++o+++o+++o+++o+++o+++o+######.......................",
    ".....................................##########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o#######........................",
    ".......................................##########++++++++++++++++++++++++++++++++++++++++#######.........................",
    "..........................................#########o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+o+########..........................",
    "...........................................##########+o+++o+++o+++o+++o+++o+++o+++o++########............................",
    ".............................................#########+o+o+o+o+o+o+o+o+o+o+o+o+o+o##########.............................",
    "...............................................###########+++++++++++++++++++++###########...............................",
    ".................................................##############o+o+o+o+o+o+#############.................................",
    "...................................................###################################...................................",
    ".....................................................###############################.....................................",
    "........................................................#########################........................................",
    "............................................................##################..........................................."
  ] };

  const face = { x: 33, y: 24, rows: [
    "............................................#............................................",
    "...................................###################...................................",
    "................................#########################................................",
    ".............................###############################.............................",
    "...........................###################################...........................",
    ".........................#######################################.........................",
    ".......................####################o############o#########.......................",
    ".....................##############ooooooooooooooooo#######o########.....................",
    "....................############o#o#ooooooooooooooooooo##############....................",
    "..................###########ooooooooooooooooooooooooooooo#####o#######..................",
    ".................##########oo#oooooooooooooooooooooooooooooo############.................",
    "................#########ooooooooooooooooooo#ooooooooooooooooo###########................",
    "...............#########o#ooooooooooo#o#o#o#o#o#o#o#oooooooooooo##########...............",
    "..............########oooooooooooo#o#ooo#ooo#ooo#ooo#o#ooooooooooo###o#####..............",
    ".............#######o#ooooooooo#o#ooo#ooo#ooo#ooo#o#o#o#o#ooooooooo#########.............",
    "............#######ooooooooo#ooooooooooooooooooooooooooooooo#oooooooo##o#####............",
    "...........#######o#ooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#oooooooo########...........",
    "..........#######ooooooooooooooooooooooooooooooooooooooooooo#oooooooooo##o#####..........",
    "..........######o#ooooooo#ooo#ooooooooooooooooooooooooooooooo#o#oooooooo#######..........",
    ".........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........",
    "........######o#ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#o#o#oooooo#######........",
    ".......######ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oooooo#######.......",
    ".......#######ooooooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oooooo######.......",
    "......######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......",
    "......######o#ooo#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o####......",
    ".....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooo######.....",
    ".....#####ooooooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooooo######.....",
    "....######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "....######o#ooo#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######....",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooooo######...",
    "...#####o#ooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#oooooo######...",
    "...#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####...",
    "..######o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo######..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooooooo######..",
    "..#####oo#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#ooooo######..",
    "..#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#####..",
    ".#####o#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo######.",
    ".#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#o####.",
    ".#####ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oooo######.",
    ".#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####.",
    ".#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######.",
    ".#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooo#o####.",
    ".#####ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oooo######.",
    ".#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".#####o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo######.",
    "######oooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#ooo#o#####",
    ".#####ooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oooo##o###.",
    ".#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###.",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o###.",
    ".#####oooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o####.",
    ".#####ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#oooo##o###.",
    ".#####oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooo#oo###.",
    ".#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######.",
    ".######ooooooo#o#ooo#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oooo##o####.",
    ".######oo#ooooo#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooooo#######.",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo###o###..",
    "..######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o####..",
    "..######oooooooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooooo#oo####..",
    "..######o#ooooooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o####..",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oooo##o####...",
    "...#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo########...",
    "...#######oooo#ooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#ooo###o####...",
    "....######ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o####....",
    "....#######ooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#ooo###oo####....",
    ".....#######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#o###.....",
    ".....#######oooooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooo####o####.....",
    "......########ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo####o####......",
    "......#######ooooooooooo#ooooooooooooooooooooooooooooooooooooooooo#o#ooooo###o#####......",
    ".......#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#########.......",
    ".......########ooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo###o#o####.......",
    "........########o#ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####o####........",
    ".........########ooooooo#ooooooooooooooooooooooooooooooooooo#ooo#ooooo###o#o####.........",
    "..........####o###o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#####o####..........",
    "..........#####o###ooooooo#ooooooooooooo#ooo#ooo#ooo#o#ooooooooooooo###o#oo####..........",
    "...........#####o###o#ooo#o#o#ooooooooooooooooooooooooooooooo#ooo#o#####o#####...........",
    "............#####o####oooooo#o#o#ooooooooooooooooooooooooooo#oooo####o#oo####............",
    ".............#####o#####o#o#o#o#o#o#ooooooooooooooooooo#o#ooo#o#######o#####.............",
    "..............#####o#####ooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooo#####o#o#####..............",
    "...............############oo#ooo#ooo#o#o#o#o#o#o#o#ooooo#oo########o#####...............",
    "................#######o#####ooooooooooooooo#ooooooooooooo#####o#o#o#####................",
    ".................###############o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#####.................",
    "..................#######o#o#######ooooooooooooooooo#######o#o#o#######..................",
    "....................########o##############o############o###o#o######....................",
    ".....................########o#o#o###################o#o#o#oo#######.....................",
    ".......................###########o###o###o###o###o###o#o#o#######.......................",
    ".........................############o#o#o#o#o#o#o#o#oo#########.........................",
    "...........................#################o###o#o###########...........................",
    ".............................###############################.............................",
    "................................#########################................................",
    "...................................###################...................................",
    "............................................#............................................"
  ] };

  const marbling = { x: 53, y: 41, rows: [
    "..........oooooooo...........................",
    ".......oooooooooooo..........................",
    ".....ooooooo.................................",
    "....oooooo...................................",
    "...ooooo.....................................",
    "..oooo....................o.oo...............",
    ".oooo....................oooo................",
    "ooo.....................ooooo................",
    "........................oooo.................",
    "..........................o..................",
    ".............................................",
    ".............................................",
    ".............................................",
    "......................................#.##...",
    "..........o..oo......................####....",
    "........oooooo......................#####....",
    ".......ooooooo......................####.....",
    "........ooooo.........................#......",
    "..........o..................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".............................................",
    ".................................#..##.......",
    "...............................o#o#o#........",
    "..............................o#o#o#o........",
    "...............................o#o#o.........",
    ".....o.oo........................#...........",
    "....oooo.....................................",
    "...ooooo.....................................",
    "...oooo......................................",
    ".....o.......................................",
    ".............................................",
    ".............................................",
    "........................................#..o#",
    "......................................o###o#o",
    ".....................................o#o#o#o.",
    "......................................##o###.",
    "......................o..oo.............#o#..",
    "....................oooooo..............o#o..",
    "...................ooooooo............#o#o...",
    "....................ooooo...........o#o#o....",
    "......................o...........#ooo#o.....",
    "................................o#o#o#.......",
    ".............................o#o#o#o.........",
    "..........................o#o#o#o#...........",
    ".......................ooo#ooo#..............",
    "......................o#o#o#.................",
    "....................#o#o#....................",
    "...................#o#.......................",
    "..................#o........................."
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

  const { round:R, sin, PI, abs, min, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const a=(frame%56)*PI/28,roll=sin(a)*.32;
    const dx=2*R(-roll*3),dy=2*R(roll*5);
    paint(rind,0,0,(x,y,c)=>{
      if(c!=='#'){
        const u=x+y*.5;
        const v=39*Math.asin(max(-1,min(1,(y-x*.5-26)/46)))+37*roll;
        const d=min(abs(sin((u+v)*.122)),abs(sin((u-v)*.122)));
        if(d<.19)c='#';
        else if(d<.29)c=shade(x,y,4);
      }
      dot(x+dx,y+dy,c);
    });
    paint(face,dx,dy);
    rotate(marbling,77,69,roll,dx,dy);
    return canvas;
  };
})();
return ham_mono;
}
]);
