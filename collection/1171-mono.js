window.pixelBatch("1171-mono",[
function(){
const tennisball_mono = (() => {
  // テニスボール　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const felt = { x: 3, y: 3, rows: [
    ".........................................................#.........................................................",
    "...............................................#####################...............................................",
    "...........................................#############################...........................................",
    ".......................................#####################################.......................................",
    ".....................................#########################################.....................................",
    "..................................#######################+#######################..................................",
    "................................###############+++++++++++++++++++++###############................................",
    "..............................#############+++++++++++++++++++++++++++++#############..............................",
    ".............................###########+++++++++++++++++++++++++++++++++++###########.............................",
    "...........................##########+++++++++++++++++++++++++++++++++++++++++##########...........................",
    "..........................#########+++++++++++++++++++++++++++++++++++++++++++++#########..........................",
    "........................#########+++++++++++++++++++++++++++++++++++++++++++++++++#########........................",
    ".......................########+++++++++++++++++++++++++++++++++++++++++++++++++++++########.......................",
    "......................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++########......................",
    "....................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########....................",
    "...................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########...................",
    "..................########+++++++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++########..................",
    ".................#######++++++++++++ooooo++++++++++++++++++++++++++++++++++++++++++++++++++#######.................",
    "................#######++++++++++++ooooo++++++++++++++++++++++++++++++++++++++++++++++++++++#######................",
    "...............#######++++++++++++++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++#######...............",
    "..............#######+++++++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######..............",
    "..............######+++++++++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..............",
    ".............######+++++++++o+ooooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.............",
    "............######+++++++++ooo+oo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######............",
    "...........######+++++++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...........",
    "...........######++++++++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...........",
    "..........######++++++++++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..........",
    ".........######+++++++++o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.........",
    ".........#####+++++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    "........######++++++++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######........",
    ".......######++++++++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    ".......#####++++++++o+oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    "......######+++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######......",
    "......#####+++++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    ".....######++++++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.....",
    ".....#####+++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    ".....#####++++++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "....#####++++++++oo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "....#####+++++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "...######+++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "...#####+++++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...#####+++++++ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...#####++++++o+o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "..#####++++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####++++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####++++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####+++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    ".#####+++++++oo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    "#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    ".#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "..#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...",
    "...######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    "....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    ".....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    ".....#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    ".....######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.....",
    "......#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    "......######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######......",
    ".......#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    ".......######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    "........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######........",
    ".........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.........",
    "..........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..........",
    "...........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...........",
    "...........######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...........",
    "............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######............",
    ".............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.............",
    "..............######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..............",
    "..............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######..............",
    "...............#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######...............",
    "................#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######................",
    ".................#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.................",
    "..................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########..................",
    "...................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########...................",
    "....................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########....................",
    "......................########+++++++++++++++++++++++++++++++++++++++++++++++++++++++########......................",
    ".......................########+++++++++++++++++++++++++++++++++++++++++++++++++++++########.......................",
    "........................#########+++++++++++++++++++++++++++++++++++++++++++++++++#########........................",
    "..........................#########+++++++++++++++++++++++++++++++++++++++++++++#########..........................",
    "...........................##########+++++++++++++++++++++++++++++++++++++++++##########...........................",
    ".............................###########+++++++++++++++++++++++++++++++++++###########.............................",
    "..............................#############+++++++++++++++++++++++++++++#############..............................",
    "................................###############+++++++++++++++++++++###############................................",
    "..................................#######################+#######################..................................",
    ".....................................#########################################.....................................",
    ".......................................#####################################.......................................",
    "...........................................#############################...........................................",
    "...............................................#####################...............................................",
    ".........................................................#........................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 24, 1, 1);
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

  const { round:R, sin, cos, PI, abs, max, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const air=max(0,1-((t-14)/12)**2),squash=pulse(t,24,27,28,32);
    const dy=R(4*squash)-R(11*air);
    const angle=-.5+PI*(1-cos(t*PI/48))/2;
    const c=cos(angle),s=sin(angle);
    const sx=1+.09*squash,sy=1-.12*squash;
    const weave=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    for(let j=-57;j<=57;j++){
      const y=R(j/sy),row=felt.rows[y+60-felt.y];
      if(!row)continue;
      for(let i=-63;i<=63;i++){
        const x=R(i/sx);
        let color=row[x+60-felt.x];
        if(!color||color==='.')continue;
        if(color==='+'){
          const d=sqrt((x+17)**2+(y+18)**2);
          const density=x*x+y*y>2500?11:d>73?12:d>64?10:d>57?8:d>42?6:d>25?4:2;
          color=weave[j&3][i&3]<density?'#':'o';
        }
        if(x*x+y*y<=52*52){
          const u=c*x+s*y,v=c*y-s*x;
          const seam=(abs(u)-16.4-.0142*v*v)/sqrt(1+.00081*v*v);
          if(abs(seam)<2.7)color='o';
          else if(seam>0&&seam<4.7||seam<0&&seam>-3.5)color='#';
        }
        dot(i+60,j+60+dy,color);
      }
    }
    return canvas;
  };
})();
return tennisball_mono;
},
function(){
const volleyball_mono = (() => {
  // バレーボール　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sphere = { x: 0, y: 0, rows: [
    "............................................................#............................................................",
    "..................................................#####################..................................................",
    ".............................................###############################.............................................",
    "..........................................#####################################..........................................",
    ".......................................#####################o#####################.......................................",
    ".....................................#############ooooooooooooooooooooo#############.....................................",
    "...................................###########ooooooooooooooooooooooooooooo###########...................................",
    ".................................#########ooooooooooooooooooooooooooooooooooooo#########.................................",
    "...............................#########ooooooooooooooooooooooooooooooooooooooooo#########...............................",
    ".............................########ooooooooooooooooooooooooooooooooooooooooooooooo########.............................",
    "............................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######............................",
    "..........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..........................",
    ".........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........................",
    "........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######........................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    ".....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....................",
    "....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...................",
    "..................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..................",
    ".................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    "................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####................",
    "...............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...............",
    "..............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "..............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    ".............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..",
    "..#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "...####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    ".....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    "......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".......####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    "........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####........",
    "........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####........",
    ".........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..........",
    "...........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####...........",
    "...........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####............",
    ".............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.............",
    "..............####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..............",
    "..............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..............",
    "...............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...............",
    "................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####................",
    ".................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    "..................#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..................",
    "...................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...................",
    "....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....................",
    ".....................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.....................",
    "......................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######......................",
    "........................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######........................",
    ".........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.........................",
    "..........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######..........................",
    "............................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######............................",
    ".............................########ooooooooooooooooooooooooooooooooooooooooooooooo########.............................",
    "...............................#########ooooooooooooooooooooooooooooooooooooooooo#########...............................",
    ".................................#########ooooooooooooooooooooooooooooooooooooo#########.................................",
    "...................................###########ooooooooooooooooooooooooooooo###########...................................",
    ".....................................#############ooooooooooooooooooooo#############.....................................",
    ".......................................#####################o#####################.......................................",
    "..........................................#####################################..........................................",
    ".............................................###############################.............................................",
    "..................................................#####################..................................................",
    "............................................................#............................................................"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 24, 1, 1);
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

  const { round:R, sin, cos, PI, abs, min, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60,phase=t*PI/30;
    const dy=-R(4.5*(1-cos(phase))),sector=2*PI/3;
    const matrix=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
    paint(sphere,0,0,(x,y,c)=>{
      if(c==='#')return dot(x,y+dy,c);
      const u=x-60,v=y-60,r=sqrt(u*u+v*v);
      const a=(Math.atan2(v,u)-phase/3+.27+.82*(r/56)**1.8+4*sector)%sector;
      const span=r*sin(min(a,PI/2));
      const edge=min(span,r*(sector-a),abs(span-18),abs(span-36));
      const d=sqrt((u+17)**2+(v+22)**2);
      let n=span<18?9:span<36?4:0;
      n+=d>80?10:d>74?8:d>66?6:d>56?3:d>45?1:d<28?-2:0;
      if(r>=54)n+=3;
      if(edge<1.2)n=16;
      else if(edge<2.4)n+=span%18<3?-3:3;
      const color=matrix[y&3][x&3]<n?'#':'o';
      dot(x,y+dy,color);
    });
    return canvas;
  };
})();
return volleyball_mono;
},
function(){
const rugbyball_mono = (() => {
  // ラグビーボール　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const ball = { x: 1, y: 8, rows: [
    "..................................................................................############.........................",
    ".........................................................................#############################.................",
    "....................................................................######################################.............",
    ".................................................................####################o#o#o#o#################..........",
    ".............................................................#############ooooooooo###o#o#o#o#o#o#o#o##########........",
    "..........................................................###########o##oooooooooooo###o#o#o#o#o#o#o#o#o#########......",
    "........................................................##########o#o#o##ooooooooooo####o#o#o#o#o#o#o#o#o#########.....",
    ".....................................................##########o#o#o#o###oooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...................................................#########o#o#o#o#o#o###ooooooooooo###o#o#o#o#o#o#o#o###o###o#####...",
    ".................................................########o#o#o#o#o#o#o#o##oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...............................................#######o#o#o#o#o#o#o#o#o###ooooooooooooo###o#o#o#o#o#o#o#o###o########..",
    ".............................................########o#o#o#o#o#o#o#o#o#o###oooooooooooo##o#o#o#o#o#o#o#o#o#o###o#o####.",
    "............................................######o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooo##o#o#o#o#o#o#o###o#####o#o###.",
    "..........................................#######o#o#o#o#o#o#o#ooooooooo#o##oooooooooooo###o#o#o#o#o#o#o#o###o#o#o####.",
    "........................................######o#o#o#o#o#o#o#o#ooo#ooo#o#o###ooooooooooooo###o#o#o#o#o#o#o#####o#o#####.",
    ".......................................######o#o#o#o#o#o#oooooooooooooooooo##ooooooooooooo###o#o#o#o#o#o###ooo#o#o####.",
    "......................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##ooooooooooooo####o#o#o#o#o#####o#o###o####",
    "....................................#####o#o#o#o#o#o#ooooooooooo#ooo#ooooooo##ooooooooooooo##o#o#o#o#o###ooo#o#o#o#o###",
    "...................................#####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#oo###ooooooooooooo##o#o#o#######o#o###o######",
    "..................................#####o#o#o#o#o#oooooooooooooooooooooooooooo##ooooooooooooo###o#o###o#ooo#o#o#o#o#o###",
    "................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o###ooooooooooooo###o#####o#o#o###o###o####",
    "...............................######o#o#o#o#o#ooooo#ooo#ooo#ooo#ooooooooooo#o##oooooooooooooo#####o#ooo#o#o#o#o#o#o###",
    "..............................######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o##ooooooooooooo######o###o###o###o######",
    ".............................####o#o#o#o#o#oooooooooooooooooooooooooooooooooooo###oooooooooooo###ooooo#o#o#o#o#o#o#o###",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o###ooooooooooo#########o###o###o########",
    "...........................####o#o#o#o#o#ooooooo#ooo#ooo#ooooooooooooooo#ooo#ooo###oooooooo####ooo#o#o#o#o#o#o#o#o#o###",
    "..........................####o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o###oooooo####oooo##o###o###o###o######",
    ".........................####o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooo#o##ooooo##o#oooooo##o#o#o#o#o#o#o####.",
    "........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o##ooo####ooooooo###o###o###o#######.",
    ".......................####o#o#o#o#o#ooooooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#######o#ooooooooo###o#o#o#o#o#o####.",
    "......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######oooooooo#ooo###o###o#########.",
    ".....................####o#o#o#o#oooooooooooooooooooooooooooooooooooo#####oooo#o#o#o###ooooooooooooooo###o#o#o#o#o####.",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#######o#o#o#o#####ooooooo#ooo#ooo###o###########.",
    "...................####o#o#o#o#ooooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo####o####o#o###o#ooo#ooooooooooooooo###o#o#o#o####.",
    "...................###o#o#o#o#ooo#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o##ooo##########o#o###ooooooo#ooo#ooo############..",
    "..................#####o#o#o#ooooooooooooooooooooooooooooooooooooo#oo##oooo###o####ooo#o###ooooooooooooooo###o#o#o###..",
    ".................#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#########oooo##oo##o#o#o#o###ooo#ooo#ooo#ooo##########..",
    "................#####o#o#o#ooooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#########oooo##oo##o#o#o#o###oooooooooooooooo########..",
    "................####o#o#o#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o###oo######ooo#####o#o#o#o#o###ooo#ooo#ooo#o#o#######...",
    "...............####o#o#o#ooooooooooooooooooooooooooooooooooo#oo##oooo#####oooo#####o#o#o#o#o###oooooooooooooooo#####...",
    "..............####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#########oooo##o##oooo###o#o#o#o#o#####ooo#ooo#o#o#o#o#####...",
    "..............###o#o#o#o#ooo#ooo#ooo#ooooooooooooooo#ooo#o#########oooo#####oooo###o#o#o#o#o#o###ooooooooooooooo####...",
    ".............#####o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o####o######ooo######ooo####o#o#o###o#####ooo#o#o#o#o#o####....",
    "............#####o#o#o#ooooooooooooooooooooooooooooooooooo##ooo######ooo#####oooo##o#o#o#o#o#o#o###ooooooooooooo###....",
    "............####o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o####ooo##o##oooo#####ooo###o#o###o###o#####o#o#o#o#o#o####....",
    "...........####o#o#o#ooooooo#ooo#ooooooooooo#ooo#ooo######o##oooo##o##oooo#####o###o#o#o#o#o#o#o#o###oooooooooo###.....",
    "...........###o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#o##o######oooo#####ooo##########o###o###o###o#####o#o#o#o#o###.....",
    "..........#####o#o#o#ooooooooooooooooooooooooooooooo##oooo#####ooo######ooo##o###o#o#o#o#o#o#o#o#o#o####oooooo####.....",
    ".........#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o######ooo#####oooo######ooo##o#o#o###o###o###o###########o#o####......",
    ".........####o#o#o#ooooo#ooo#ooooooooooo#ooo#oo#########ooo##o##oooo######o####o#o#o#o#o#o#o#o#o#o#o#o####ooo####......",
    "........####o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#########oooo#####oooo#########o#o###o###o###o###############o###.......",
    "........###o#o#o#o#ooooooooooooooooooooooooooo####o######oooo#####ooo########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".......#####o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o###o##oooo#####oooo#####ooo##o###o#o###o###o###o#######o#############.......",
    ".......######o#o#o#o#ooooooooooooooo#ooo#o########ooo##o##oooo######o####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#####........",
    ".......###o#####o#o#o#ooo#ooo#ooo#o#o#o#o#########oooo##o##oooo#########o#o#o###o###o###o#########o############........",
    "......####ooo####o#oooooooooooooooooooooo###o###o##oooo##o##ooo##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........",
    "......###ooooo####o#ooo#ooo#ooo#o#o#o#o#o##oooo#####oooo#####ooo######o#o#o###o###o###o#######################.........",
    ".....####oooooo####ooooooooooooo#ooo#o###o##oooo#####oooo#####ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    ".....###ooooooooo###o#ooo#ooo#o#o#o##########ooo######ooo######o##o#o#o#o###o###o###o###########o###########...........",
    ".....###oooooooooo###ooooooooooooooo###o##o##oooo######ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o####...........",
    "....####ooooooooooo###o#o#o#o#o#o#o###ooo#####oooo##o##ooo####o#o#o#o#o###o###o###o########################............",
    "....###ooooooooooooo###o#ooo#ooo#ooo##oooo#####oooo#####ooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o#####............",
    "....###oooooooooooooo###o#o#o#o#o#o####ooo######ooo######o####o#o#o#o###o###o###o#############o###########.............",
    "...####ooooooooooooooo###oooooooooooo###ooo######ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###o#####..............",
    "...####oooooooooooooooo###o#o#o#o#o#o####ooo######ooo#########o#o#o###o###o###o##########################..............",
    "...#####oooooooooooooooo###o#o#o#o#o#####oooo#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o######...............",
    "...######oooooooooooooooo###o#o#o#o#o##o##oooo#####oo###o#o#o#o#o###o###o###o###############o##########................",
    "..########oooooooooooooooo###o#o#o#o##oo###ooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######................",
    "..####o#o###ooooooooooooooo###o#o#o#o##oo###ooo#########o#o###o###o###o###o###############o###########.................",
    "..###o#o#o###ooooooooooooooo###o#o#o####o###oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######..................",
    "..####o#o#o###ooooooooooooooo###o#o##########ooo##o#o#o#o###o###o###o###o###############o###########...................",
    ".####o#o#o#o###ooooooooooooooo#######ooo#o#o##o####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o####...................",
    ".###o#o#o#o#o###ooooooooooooooo#####o#o#o#o#######o#o#o###o###o###o###o###############o############....................",
    ".####o#o#o#o#o###oooooooooooooo##o#ooo#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o####.....................",
    ".###o#o#o#o#o#o###oooooooooooo######o#o#o#o#o#o#o###o###o###o###o###o###############o############......................",
    ".####o#o#o#o#o#o###ooooooooo###o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###o####.......................",
    ".###o#o#o#o#o#o#o###ooooooo####ooo##o#o#o#o#o#o###o###o###o###o###################o############........................",
    ".####o#o#o#o#o#o#o##oooooo###oooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####.........................",
    "####o#o#o#o#o#o#o#o##oooo####oooooo###o#o###o###o###o###o###o###################o############..........................",
    "###o#o#o#o#o#o#o#o#o##o##o#ooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo###o###o####...........................",
    "####o#o#o#o#o#o#o#o#######ooooooooooo#####o###o###o###o###o#################o#o############............................",
    "###o#o#o#o#o#o#o#o#o###o#oooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.............................",
    "####o#o#o#o#o#o#o#o######oooooooo#ooo###o###o###o###o###o#################o##############..............................",
    "###o#o#o#o#o#o#o#o###ooo#oooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o###o########...............................",
    "######o#o#o#o#o#o#####o###o#ooo#ooo#ooo###o###o###o###################o################................................",
    "###o#o#o#o#o#o#o###ooooo###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#######..................................",
    "####o###o###o#######o###o##oo#ooo#ooo#oo####o###o#################o#o###############...................................",
    "###o#o#o#o#o###o#o#o#o#o#o##ooooooooooooo##o#o#o#o#o#o#o#o#o#o#ooo#o###o###o#######....................................",
    "######o###o#####o#o###o######oo#ooo#ooo#oo####o###############o##################......................................",
    ".####o#o#o###o#o#o#o#o#o#o###ooooooooooooo###o#o#o#o#o#o#ooo#o###o###o###o######.......................................",
    ".###o###o#####o#o###o###o#####ooo#ooo#ooo#o###########o#o#o####################........................................",
    ".####o#o###ooo#o#o#o#o#o#o#o###oooooooooooo##o#o#ooooooo#o#o###o###o#########..........................................",
    ".#####o#####o#o###o###o###o#####ooo#ooo#o#o################################............................................",
    ".####o###ooo#o#o#o#o#o#o#o#o#o##oooooooooooo###o#o#o#o#o#o###o###o########.............................................",
    "..########o#o###o###o###o###o###o#o#o#o#o#o#o###########################...............................................",
    "..#####ooo#o#o#o#o#o#o#o#o#o#o###oooooooooooo##o#o#o###o###o##########.................................................",
    "...#####o#o###o###o###o###o#######o#o#o#o#o#o#######################...................................................",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o##oooooooooooo###o###o############.....................................................",
    ".....#######o###o###o###############o#o#o#o#o##################........................................................",
    "......#########o#o#o#o#o#o#o#o#o###ooooooooooo###############..........................................................",
    "........############################o#o#o#o#o#############.............................................................",
    "..........#################o#o#o#o####################.................................................................",
    ".............######################################....................................................................",
    ".................#############################.........................................................................",
    ".........................############.................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 22, 1, 1);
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
    const bounce=max(0,1-((t-13)/10)**2);
    const tap=max(0,1-((t-29)/6)**2);
    paint(ball,0,0,(x,y,c)=>{
      const height=R(bounce*(4+x*.073)+tap*(8-x*.055));
      dot(x,y-height,c);
    });
    return canvas;
  };
})();
return rugbyball_mono;
},
function(){
const tabletennis_mono = (() => {
  // 卓球ラケット　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const handle = { x: -1, y: 62, rows: [
    "...........................................#.................",
    "..........................................###................",
    ".........................................#####...............",
    "........................................#######..............",
    ".......................................###o#####.............",
    "......................................###o#o#####............",
    ".....................................###o#o#o#####...........",
    "...................................####o#o#ooo#####..........",
    "..................................####o#o#o#o#o#####.........",
    ".................................####o#o#ooooooo#####........",
    "................................####o#o#o#o#o#o#o#####.......",
    "...............................####o#o#ooooooooooo#####......",
    "..............................####o#o#ooo#o#o#o#o#o#####.....",
    ".............................####o#o#ooooooooooooooo#####....",
    "............................####o#o#ooo#o#o#o#o#o#o#o#####...",
    "...........................####o#ooooooooooooo#ooo#o#o#####..",
    "..........................####o#ooooo#o#o#o#o#o#o#o#o#o#####.",
    ".........................####o#ooooooooooooo#ooo#ooo#o#o#####",
    "........................####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.",
    ".......................####o#ooooooooooooo#ooo#ooo#o#o#####..",
    "......................####o#ooooo#o#o#o#o#o#o#o#o#o#o#####...",
    ".....................####o#ooooooooooooo#ooo#ooo#o#o#####....",
    "....................####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.....",
    "...................####o#ooooooooooooo#ooo#ooo#o#o#####......",
    "..................####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.......",
    ".................####o#ooooooooooooo#ooo#ooo#o#o#####........",
    "................####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.........",
    "...............####o#ooooooooooooo#ooo#ooo#o#o#####..........",
    "..............####o#ooooo#o#o#o#o#o#o#o#o#o#o#####...........",
    ".............####o#ooooooooooooo#ooo#ooo#o#o#####............",
    "............####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.............",
    "...........####o#ooooooooooooo#ooo#ooo#o#o#####..............",
    "..........####o#ooooo#o#o#o#o#o#o#o#o#o#o#####...............",
    ".........####o#ooooooooooooo#ooo#ooo#o#o#####................",
    "........####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.................",
    ".......####o#ooooooooooooo#ooo#ooo#o#o#####..................",
    "......####o#ooooo#o#o#o#o#o#o#o#o#o#o#####...................",
    ".....####o#ooooooooooooo#ooo#ooo#o#o#####....................",
    "....####o#ooooo#o#o#o#o#o#o#o#o#o#o#####.....................",
    "...####o#ooooooooooooo#ooo#ooo#o#o#####......................",
    "..######ooo#o#o#o#o#o#o#o#o#o#o#o#####.......................",
    ".#######oooooooooooo#ooo#ooo#o#o#####........................",
    "####o#####o#o#o#o#o#o#o#o#o#o#o#####.........................",
    "###o#oo###oooooooo#ooo#ooo#o#o#####..........................",
    "####o#o#####o#o#o#o#o#o#o#o#o#####...........................",
    "###o#o#oo###oooo#ooo#ooo#o#o#####............................",
    "####o#o#o#####o#o#o#o#o#o#o#####.............................",
    ".####o#o#oo####ooo#ooo#o#o#####..............................",
    "..####o#o#o#####o#o#o#o#o#####...............................",
    "...####o#o#oo####ooo#o#o#####................................",
    "....####o#o#o#####o#o#o#####.................................",
    ".....####o#o#o#####o#o#####..................................",
    "......####o#o#o#####o#####...................................",
    ".......####o#o#o#########....................................",
    "........####o#o#o######......................................",
    ".........####o#o#o####.......................................",
    "..........###########........................................",
    "...........#########.........................................",
    "............#######..........................................",
    ".............#####..........................................."
  ] };

  const front = { x: 23, y: -1, rows: [
    "...................................................#...............................................",
    "..........................................###################......................................",
    "......................................###########################..................................",
    "....................................###############################................................",
    ".................................##################+##################.............................",
    "...............................############+++++++++++++++++############...........................",
    ".............................##########+++++++++++++++++++++++++##########.........................",
    "............................########+++++++++++++++++++++++++++++++########........................",
    "..........................########+++++++++++oo++++++++++++++++++++++########......................",
    ".........................#######+++++++++#ooo#oo+++++++++++++++++++++++#######.....................",
    "........................######++++++++ooooooooo++++++++++++++++++++++++++######....................",
    "......................#######+++++++ooo#ooo#oo++++++++++++++++++++++++++++#######..................",
    ".....................######+++++++ooooooo+++++++++++++++++++++++++++++++++++######.................",
    "....................######++++++o#ooo#o++++++++++++++++++++++++++++++++++++++######................",
    "...................######++++++oooooo+++++++++++++++++++++++++++++++++++++++++######...............",
    "..................######+++++oo#ooo++++++++++++++++++++++++++++++++++++++++++++######..............",
    "..................#####+++++ooooo+++++++++++++++++++++++++++++++++++++++++++++++#####..............",
    ".................#####+++++oo#oo+++++++++++++++++++++++++++++++++++++++++++++++++#####.............",
    "................#####+++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++#####............",
    "...............#####+++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...........",
    "...............####+++++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    "..............####+++++oo#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".............#####++++oooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".............####++++oo#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "............#####++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    "............####++++o#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    "...........#####+++oooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######......",
    "...........####++++#oo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    "..........#####++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.....",
    "..........####++++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "..........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######....",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    ".......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###o####",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.",
    ".........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###o####.",
    ".........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###o####.",
    ".........#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+###oo####.",
    "..........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###oo###..",
    "..........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+####oo###..",
    "..........#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###oo####..",
    "...........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+####oo###...",
    "...........########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###ooo###...",
    "...........#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+####oo####...",
    "..........####o#o#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###ooo###....",
    "..........###ooo#oo####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++oo+####oo####....",
    ".........#####o#o#o#o###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o++###ooo###.....",
    "........####oo#ooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###ooo####.....",
    ".......#####o#o#ooo#o#o###++++++++++++++++++++++++++++++++++++++++++++++++++++++o++####ooo###......",
    ".......####o#ooooooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++++++o++####ooo####......",
    "......####o#o#ooooo#o#o#o###++++++++++++++++++++++++++++++++++++++++++++++++++o#+####ooo####.......",
    "......###o#ooooooo#ooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++o++#####ooo####.......",
    ".....#####o#o#ooo#o#o#o#o#o###++++++++++++++++++++++++++++++++++++++++++++++o++#####ooo####........",
    "....#####ooo#ooo#ooo#ooo#ooo###+++++++++++++++++++++++++++++++++++++++++++oo++#####oooo###.........",
    "....####o#o#ooo#o#o#o#o#o#o#o###+++++++++++++++++++++++++++++++++++++++++#o++#####oooo####.........",
    "...####ooo#ooo#ooo#ooo#ooo#ooo###++++++++++++++++++++++++++++++++++++++oo+++#####oooo####..........",
    "..####o#o#ooooo#o#o#o#o#o#o#o#o##++++++++++++++++++++++++++++++++++++#o#++######oooo####...........",
    "..###ooo#ooooooo#ooo#ooo#ooo#oo###+++++++++++++++++++++++++++++++++ooo+++#####ooooo####............",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o####++++++++++++++++++++++++++++++#o#+++#######oooo####.............",
    "####oo#ooooooo#ooo#ooo#ooo#ooo#oo###++++++++++++++++++++++++++#oo++++######o#oooo####..............",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###++++++++++++++++++++++o#o#+++++#######oooooo####...............",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####++++++++++++++ooooo++++++#########ooooo#####................",
    "..####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########+++++++++++++++++##########o#ooooo#####.................",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#################+###############o#ooooooo####...................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################oooooooo#####....................",
    ".....####ooo#ooo#ooo#ooo#ooo#o###ooo###ooo###################ooooooooooo######.....................",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o###ooooooooooo#o#o#o#o#o#oooooooooo######.......................",
    "......#####ooo#ooo#ooo#ooo#o#o#oo######oooooooooooooooooooooooooooo#######.........................",
    ".......#####o#o#o#o#o#o#o###o#o###########oooooooooooooooooooooo########...........................",
    "........#####ooo#ooo#ooo###o#o######.##########ooooooooooooo##########.............................",
    ".........#####o#o#o#o#o###o#######......###########################................................",
    "..........#####ooo#ooo#ooo#######...........###################....................................",
    "...........#####o#o###o#o######......................#.............................................",
    "............#####oo##oo######......................................................................",
    ".............#####o#o#######.......................................................................",
    "..............#####o######.........................................................................",
    "...............##########..........................................................................",
    "................#######............................................................................",
    ".................####..............................................................................",
    "..................##..............................................................................."
  ] };

  const back = { x: 23, y: -1, rows: [
    "...................................................#...............................................",
    "..........................................###################......................................",
    "......................................###########################..................................",
    "....................................###############################................................",
    ".................................##################+##################.............................",
    "...............................############+++++++++++++++++############...........................",
    ".............................##########+++++++++++++++++++++++++##########.........................",
    "............................########+++++++++++++++++++++++++++++++########........................",
    "..........................########+++++++++++oo++++++++++++++++++++++########......................",
    ".........................#######+++++++++#o#o#o#+++++++++++++++++++++++#######.....................",
    "........................######++++++++#ooo#ooo#++++++++++++++++++++++++++######....................",
    "......................#######+++++++o#o#o#o#o#++++++++++++++++++++++++++++#######..................",
    ".....................######+++++++oo#ooo#+++++++++++++++++++++++++++++++++++######.................",
    "....................######++++++o#o#o#o++++++++++++++++++++++++++++++++++++++######................",
    "...................######++++++oooooo+++++++++++++++++++++++++++++++++++++++++######...............",
    "..................######+++++#o#ooo++++++++++++++++++++++++++++++++++++++++++++######..............",
    "..................#####+++++#oooo+++++++++++++++++++++++++++++++++++++++++++++++#####..............",
    ".................#####+++++#o#oo+++++++++++++++++++++++++++++++++++++++++++++++++#####.............",
    "................#####+++++#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++#####............",
    "...............#####+++++#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++#####...........",
    "...............####+++++#ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..........",
    "..............####+++++#o#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".............#####++++#ooo+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.........",
    ".............####++++#o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####........",
    "............#####++++ooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.......",
    "............####++++o#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.......",
    "...........#####+++ooo#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######......",
    "...........####++++#o#++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####......",
    "..........#####++++o#o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.....",
    "..........####++++++o++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####.....",
    "..........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######....",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####....",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######...",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######..",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    ".......####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###o####",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#######.",
    "........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.",
    ".........####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++########.",
    ".........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###o####.",
    ".........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###o####.",
    ".........#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o+###oo####.",
    "..........####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###oo###..",
    "..........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#+####oo###..",
    "..........#####++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###oo####..",
    "...........#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o+####oo###...",
    "...........########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###ooo###...",
    "...........#########+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++o#+####oo####...",
    "..........####o#o#####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#++###ooo###....",
    "..........###ooo#oo####+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#o+####oo####....",
    ".........#####o#o#o#o###+++++++++++++++++++++++++++++++++++++++++++++++++++++++++##++###ooo###.....",
    "........####oo#ooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++++++++++o++###ooo####.....",
    ".......#####o#o#ooo#o#o###++++++++++++++++++++++++++++++++++++++++++++++++++++++#++####ooo###......",
    ".......####o#ooooooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++++++o++####ooo####......",
    "......####o#o#ooooo#o#o#o###++++++++++++++++++++++++++++++++++++++++++++++++++##+####ooo####.......",
    "......###o#ooooooo#ooo#ooo###++++++++++++++++++++++++++++++++++++++++++++++++o++#####ooo####.......",
    ".....#####o#o#ooo#o#o#o#o#o###++++++++++++++++++++++++++++++++++++++++++++++#++#####ooo####........",
    "....#####ooo#ooo#ooo#ooo#ooo###+++++++++++++++++++++++++++++++++++++++++++#o++#####oooo###.........",
    "....####o#o#ooo#o#o#o#o#o#o#o###+++++++++++++++++++++++++++++++++++++++++##++#####oooo####.........",
    "...####ooo#ooo#ooo#ooo#ooo#ooo###++++++++++++++++++++++++++++++++++++++o#+++#####oooo####..........",
    "..####o#o#ooooo#o#o#o#o#o#o#o#o##++++++++++++++++++++++++++++++++++++#o#++######oooo####...........",
    "..###ooo#ooooooo#ooo#ooo#ooo#oo###+++++++++++++++++++++++++++++++++o#o+++#####ooooo####............",
    ".#####o#ooooo#o#o#o#o#o#o#o#o#o####++++++++++++++++++++++++++++++###+++#######oooo####.............",
    "####oo#ooooooo#ooo#ooo#ooo#ooo#oo###++++++++++++++++++++++++++#o#++++######o#oooo####..............",
    "####o#ooooo#o#o#o#o#o#o#o#o#o#o#o###++++++++++++++++++++++o###+++++#######oooooo####...............",
    ".####ooooooo#ooo#ooo#ooo#ooo#ooo#o#####++++++++++++++o#o#o++++++#########ooooo#####................",
    "..####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o########+++++++++++++++++##########o#ooooo#####.................",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#ooo#################+###############o#ooooooo####...................",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################oooooooo#####....................",
    ".....####ooo#ooo#ooo#ooo#ooo#o###ooo###ooo###################ooooooooooo######.....................",
    ".....#####o#o#o#o#o#o#o#o#o#o###o#o###ooooooooooo#o#o#o#o#o#oooooooooo######.......................",
    "......#####ooo#ooo#ooo#ooo#o#o#oo######oooooooooooooooooooooooooooo#######.........................",
    ".......#####o#o#o#o#o#o#o###o#o###########oooooooooooooooooooooo########...........................",
    "........#####ooo#ooo#ooo###o#o######.##########ooooooooooooo##########.............................",
    ".........#####o#o#o#o#o###o#######......###########################................................",
    "..........#####ooo#ooo#ooo#######...........###################....................................",
    "...........#####o#o###o#o######......................#.............................................",
    "............#####oo##oo######......................................................................",
    ".............#####o#o#######.......................................................................",
    "..............#####o######.........................................................................",
    "...............##########..........................................................................",
    "................#######............................................................................",
    ".................####..............................................................................",
    "..................##..............................................................................."
  ] };

  const side = { x: 31, y: 6, rows: [
    "..........................................................................#.........",
    ".......................................................................#######......",
    ".....................................................................###########....",
    "....................................................................#############...",
    "...................................................................###############..",
    "..................................................................#####o#o#o#o####..",
    ".................................................................#####o############.",
    "................................................................#####o#ooooo#o#o###.",
    "...............................................................#####o###ooo########.",
    "..............................................................#####o#ooooooo#o#o####",
    ".............................................................#####o###o#o##########.",
    "............................................................#####o#ooooooo#o#o#o###.",
    "...........................................................#####o###ooo############.",
    "..........................................................#####o#ooooooo#o#o#o####..",
    ".........................................................#####o###o#o#############..",
    "........................................................#####o#ooooooo#o#o#o#####...",
    ".......................................................#####o###ooo#############....",
    "......................................................#####o#ooooooo#o#o#o#####.....",
    ".....................................................#####o###o#o#############......",
    "....................................................#####o#ooooooo#o#o#o#####.......",
    "...................................................#####o###ooo#############........",
    "..................................................#####o#ooooooo#o#o#o#####.........",
    ".................................................#####o###o#o#############..........",
    "................................................#####o#ooooooo#o#o#o#####...........",
    "...............................................#####o###ooo#############............",
    "..............................................#####o#ooooooo#o#o#o#####.............",
    ".............................................#####o###o#o#############..............",
    "............................................#####o#ooooooo#o#o#o#####...............",
    "...........................................#####o###ooo#############................",
    "..........................................#####o#ooooooo#o#o#o#####.................",
    ".........................................#####o###o#o#############..................",
    "........................................#####o#ooooooo#o#o#o#####...................",
    ".......................................#####o###ooo#############....................",
    "......................................#####o#ooooooo#o#o#o#####.....................",
    ".....................................#####o###o#o#############......................",
    "....................................#####o#ooooooo#o#o#o#####.......................",
    "...................................#####o###ooo#############........................",
    "..................................#####o#ooooooo#o#o#o#####.........................",
    ".................................#####o###o#o#############..........................",
    "................................#####o#ooooooo#o#o#o#####...........................",
    "...............................#####o###ooo#############............................",
    "..............................#####o#ooooooo#o#o#o#####.............................",
    ".............................#####o###o#o#o###########..............................",
    "............................#####o#ooooooo#o#o#o#####...............................",
    "...........................#####o###ooo#############................................",
    "..........................#####o#ooooooo#o#o#o#o###.................................",
    ".........................#####o###o#o#############..................................",
    "........................#####o#ooooooo#o#o#o#o####..................................",
    ".......................#####o###ooo##############...................................",
    "......................#####o#ooooooo#o#o#o######....................................",
    ".....................#####o###o#o#############......................................",
    "....................#####o#ooooooo#o#o#o#####.......................................",
    "...................#####o###ooo#############........................................",
    "..................#####o#ooooooo#o#o#o#####.........................................",
    ".................#####o###o#o#############..........................................",
    "................#####o#ooooooo#o#o#o#####...........................................",
    "...............#####o###ooo#############............................................",
    "..............#####o#ooooooo#o#o#o#####.............................................",
    ".............#####o###o#o#############..............................................",
    "............#####o#ooooooo#o#o#o#####...............................................",
    "...........#####o###ooo#############................................................",
    "..........#####o#ooooooo#o#o#o#####.................................................",
    ".........#####o###o#o#############..................................................",
    "........#####o#ooooooo#o#o#o#####...................................................",
    ".......#####o###ooo#############....................................................",
    "......#####o#ooooooo#o#o#o#####.....................................................",
    ".....#####o###o#o#############......................................................",
    "....#####o#ooooooo#o#o#o#####.......................................................",
    "...#####o###ooo#############........................................................",
    "..#####o#ooooooo#o#o#o#####.........................................................",
    "..####o###o#o#############..........................................................",
    ".####o#ooooooo#o#o#o#####...........................................................",
    ".#######ooo#############............................................................",
    ".####ooooooo#o#o#o#####.............................................................",
    "########o#############..............................................................",
    ".####o#ooo#o#o#o#####...............................................................",
    ".###################................................................................",
    ".####o#o#o#o#o#####.................................................................",
    "..################..................................................................",
    "..#####o#o#o#####...................................................................",
    "...#############....................................................................",
    "....###########.....................................................................",
    "......#######.......................................................................",
    ".........#.........................................................................."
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

  const { round:R, cos, PI, abs, sqrt } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const turn=pulse(t,6,23,30,47);
    const width=abs(cos(PI*turn));
    paint(handle);
    if(width<.33)paint(side);
    else {
      const face=turn<.5?front:back;
      const dots=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
      for(let y=-2;y<99;y++)for(let x=20;x<=123;x++){
        const d=R((x+y-120)*(.5/width-.5));
        const row=face.rows[y+d-face.y];
        let color=row&&row[x+d-face.x];
        if(color==='+'){
          const dist=sqrt((x+d-57)**2+(y+d-27)**2);
          const n=(turn<.5?7:12)+(dist>58?5:dist>50?3:dist>40?1:dist<19?-2:0);
          color=dots[y&3][x&3]<n?'#':'o';
        }
        if(color)dot(x,y,color);
      }
    }
    return canvas;
  };
})();
return tabletennis_mono;
},
function(){
const dumbbell_mono = (() => {
  // ダンベル　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const steel = { x: 0, y: 47, rows: [
    ".......###########################################################################################################.......",
    "....#################################################################################################################....",
    "...###################################################################################################################...",
    "..#####################################################################################################################..",
    ".#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###",
    "####oooooooooooooooooooooooooooooooooooooooooooo#oooo#oooo#oooo#oooo#oooo#oooo#oooooooooooooooooooooooooooooooooooooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o###o#o###o###o#o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#ooo#ooo#o#ooo#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o#o###ooo#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo####",
    "#####o#o###o###o###o###o###o###o###o###o###o###o###o###o#######o###o###o###o###o###o###o###o###o###o###o###o###o###o#####",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.",
    ".######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "..#####################################################################################################################..",
    "...###################################################################################################################...",
    "....#################################################################################################################....",
    ".......###########################################################################################################......."
  ] };

  const weights = { x: 6, y: 15, rows: [
    ".........................################...........................################.........................",
    "........................##################.........................##################........................",
    ".......................####################.......................####################.......................",
    "......................######################.....................######################......................",
    ".....................#####o#####o#o#o#o#o####...................####o#o#o#o#o#####o#####.....................",
    ".....................########################...................########################.....................",
    ".....................###o#o###ooooooooo#o#####.................#####o#ooooooooo###o#o###.....................",
    "....................###########o#o#o#o#o######.................########o#o#o#o###########....................",
    "....................####o####oooooooooooo#o###.................###o#oooooooooooo####o####....................",
    "....................#########ooooooooooo#######...............#######ooooooooooo#########....................",
    "....................####o####oooooooooo#o#o####...............####o#oooooooooooo####o####....................",
    "....................#########o#o#o#o#o#########...............#########o#o#o#o#o#########....................",
    "...................#####o###o#ooo#ooo#o#ooo####...............####ooo#ooo#ooo#ooo###o#####...................",
    ".......######################o#o#o#o#o###o#####...............#####o#o#o#o#o#o#o######################.......",
    "......##################o###o#o#o#o#o#o#ooo#####.............#####ooo#o#o#o#o#o#o###o##################......",
    ".....########################o#o#o#o#o#o#o######.............######o#o#o#o#o#o#o########################.....",
    "....####o#o#o#o#o#o###o#o###o#ooo#ooo#ooooo#####.............#####ooo#ooo#ooo#ooo###o#o###o#o#o#o#o######....",
    "...########################o#o#o#o#o#o#o#o######.............######o#o#o#o#o#o#o#o########################...",
    "...###o#o#####o#o#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###o#o#o#####o#o###...",
    "..###########o#o#o#o#######o#o#o#o#o#o#o#o######.............######o#o#o#o#o#o#o#o#######o#o#o#o###########..",
    "..####o#####o#ooo#oo##o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###ooo#ooo#####o####..",
    "..#########ooooooooo#####################o######.............######o#####################ooooooooo#########..",
    ".#####o####ooooooooo##o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o##ooooooooo####o#####.",
    ".##########oooooooo######################o######.............######o######################oooooooo##########.",
    ".#####o###ooo#ooo#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###ooo#ooo#o###o#####.",
    ".##########o#o#o#o#######################o#######...........#######o#######################o#o#o#o##########.",
    ".###o#o###ooooooooo###o#####o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#####o###ooooooooo###o#o###.",
    ".########o#o#o#o#o#######################o#######...........#######o#######################o#o#o#o#o########.",
    ".###o#####ooo#ooo#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###ooo#ooo#oo####o###.",
    ".########o#o#o#o#o#######################o#######...........#######o#######################o#o#o#o#o########.",
    "####o#####o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#####o####",
    "#########o#o#o#o#o#######################o#######...........#######o#######################o#o#o#o#o#########",
    "####o#####ooo#ooo#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###ooo#ooo#oo####o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o###o#o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#o###o####",
    "#########################################o#######...........#######o#########################################",
    "####o#####o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#####o####",
    "#########################################o#######...........#######o#########################################",
    "####o#####o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#####o####",
    ".########################################o#######...........#######o########################################.",
    ".###o#####o#o#o#o#o###o###o#o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#o###o###o#o#o#o#o#####o###.",
    ".########################################o#######...........#######o########################################.",
    ".###o#o###o#o#o#o#o###o#####o#o#o#o#o#o#ooo#o####...........####o#ooo#o#o#o#o#o#o#####o###o#o#o#o#o###o#o###.",
    ".############o###o#######################o#######...........#######o#########################o###o##########.",
    ".#####o###o#o#o#o#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###o#o#o#o#o###o#####.",
    ".##########o###o#########################o######.............######o#######################o###o############.",
    ".#####o#####o#o#o#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###o#o#o#o#####o#####.",
    "..#######################################o######.............######o#######################################..",
    "..####o#####o#o#o#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###o#o#o#o#####o####..",
    "..#######################################o######.............######o#######################################..",
    "...###o#o#####o#o#o###o#####o#o#o#o#o#o#ooo#o###.............###o#ooo#o#o#o#o#o#o#####o###o#o#o#####o#o###...",
    "...######################################o######.............######o######################################...",
    "....##################o#o###o#o#o#o#o#o#ooo#####.............#####ooo#o#o#o#o#o#o###o#o##################....",
    ".....####################################o######.............######o####################################.....",
    "......##################o###o#o#o#o#o#o#ooo#####.............#####ooo#o#o#o#o#o#o###o##################......",
    ".......######################o###o###o###o######..............#####o#####o###o########################.......",
    "...................#####o###o#o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#o###o#####...................",
    "....................###########o###o###########...............#########o###o###o#########....................",
    "....................####o#####o#o#o#o#o#o#o####...............####o#o#o#o#o#o#o#####o####....................",
    "....................#########o###o###o#o#######...............#######o###o###o###########....................",
    "....................####o#####o#o#o#o#ooo#o###.................###o#ooo#o#o#o#o#####o####....................",
    "....................##########################.................##########################....................",
    ".....................###o#o###o#o#o#o#o#o#####.................#####o#o#o#o#o#o###o#o###.....................",
    ".....................########################...................########################.....................",
    ".....................#####o#####o#o#o#o#o####...................####o#o#o#o#o#####o#####.....................",
    "......................######################.....................######################......................",
    ".......................####################.......................####################.......................",
    "........................##################.........................##################........................",
    ".........................################...........................################........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 25, 1, 1);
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
    const lift=pulse(t,6,16,26,41);
    const y=-R(lift*13);
    const shake=t>=16&&t<27?[2,0,-2,0][t%4]:0;
    paint(steel,shake,y);
    paint(weights,shake,y);
    return canvas;
  };
})();
return dumbbell_mono;
},
function(){
const whistle_mono = (() => {
  // ホイッスル　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const whistle = { x: 1, y: 11, rows: [
    ".........................................................##########....................................................",
    ".....................................................###################...............................................",
    "..................................................############################.........................................",
    "................................................####################################...................................",
    "..............................................#########o#o#o#o#o#o#o#####################..............................",
    "............................................##########o###o#o#o###o###o###o####################........................",
    "...........................................######o#o#o#ooooooooooooooo#o#o#o#o#o#####################..................",
    ".........................................#######o###o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######################............",
    "........................................#####o#o#o#ooo######oooooooooooooooooooooo#o#o#o#o#o#####################......",
    ".......................................#######o###o#o##################oooooo#o#o#o#o#o###o###o#####################...",
    "......................................#####o#o#ooooo#oooo####################ooooooooooooooooooo#o#o#o#o#############..",
    ".....................................#######o#o#o#oo######ooo#oo##############ooooooooooooo#o#o#o#o#o###o###o#########.",
    "....................................#####o#o#oooooo#############ooooooo########ooooooooooooooooooooooooooooo#o#o#o#####",
    "...................................#######o#o#o#ooo#####################o#o####oooooooooooooooooooooooooo#o#o#o#o#o####",
    "..................................#####o#o#ooooooo############################oooooooooooooooooooooooooooooooooooo#####",
    ".................................#######o#o#o#oooo############################ooooooooooooooooooo#o#o#o#o#o#o#o#o######",
    "................................#####o#o#ooooooooo#####################o######oooooooooooooooooooooooooooooooooooo#####",
    "...............................#######o#o#o#ooo#o#############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "..............................#####o#o#oooooooooo##################o#o#o#####ooooooooooooooooooooooooooooooooooooo#####",
    "..............................######o#o#o#o#o#o#####################o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    ".............................####o#o#ooooooooooo###############o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooo#####",
    "............................######o###o#o#o#o###############################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "............................###o#o#ooooooo#######################o#o#o######oooooooooooooooooooooooooooooooooooooo#####",
    "...........................#####o###o#o#########ooooooooooo#########o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######",
    "...........................####o#o#oo#######ooooooooooooooooooo############ooooooooooooooooooooooooooooooooooooooo#####",
    "..........................####o###o######ooooooooooooooooooooooooo##########o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooo####",
    ".........................####o#o#o#####ooooooooooooooooooooooooooooo#######oooooooooooooooooooooooooooooooooooooo######",
    ".........................#############oooooooooooooooooooooooooooooooo######o#o#o#o#ooooooooooooooooooooooooo##########",
    ".........................####o######oooooooooooo#o#o#o#o#o#oooooooooooo#####ooooooooooooooooooooooooo##################",
    "........................###########oooooooooo#o#o#o#o#o#o#o#o#oooooooooo#####oooooooooooooooo#####################o####",
    "........................###o#####ooooooooo#o#o###############o#o#ooooooooo####ooooooo##########################o#o#####",
    ".......................#########ooooooooo#o#####################o#o#ooooooo#############################o###o###o######",
    ".......................########ooooooo#o#######ooooooooooooo#######o#ooooooo#####################o#o#o#o#o#o#o#o#o#####",
    ".......................#######ooooooo#o#####o#o#o#o#o#o#o#o#o#o#####o#ooooooo#############o###o###o###o###o#o#o###o####",
    "......................#######ooooooo#o####oo#ooo#ooo#ooooooo#ooo#####o#ooooooo#####o#o#o#o#o#o#o#o#ooooooooo#o#o#o#####",
    "......................######ooooooo#o###o#o#o#o#o#o#ooooooooooo#o#o###o#ooooo#o#####o###o###o#o#o#o#o###o###o###o######",
    "......................#####ooooooo#o###ooooooooooooooooooooooooooooo###o#ooo#o#####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#####",
    ".....................#####ooooooo#o###o#o#o#ooo#ooooooooooooooo#o#o#o###o#o#o#o#####o#o###o###o###o###o###o###o###o####",
    ".....................#####oooooo#o###ooo#ooooooooooooooooooooooooooo#oo##o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".....................####oooooo#o###o#o#o#ooo#ooooooooooooooo#ooo#ooo#o###o#o#o#o#######o###o###o###o###o###o###o######",
    "...................#####oooooo#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "..............##########ooooo#o###o#o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o###o#o#o#o###o###o###o###o###o###o###o###o####",
    "...........#############oooooo###ooo#ooooooooooooooooooooooooooooooo#ooo#o###o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o###o#####",
    "..........#########o###oooooo###o#o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o###o#o#o#####o###o###o###o###o##############",
    "........######oooooo###ooooo#o##ooooooooooooooooooooooooooooooooooooooooooo##o#o#o#o###o#o#o#o#o#o#o#############o#####",
    ".......#####ooooooo###ooooo#o###o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o###o#o#o#######o###o###############o###o####",
    "......####ooooooooo###oooooo###o#ooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o#o#o#####o#################o#o#o#o#####",
    ".....#####ooooooo#o###ooooo###o#o#ooo#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#o###################o###o###o######",
    "....####ooooooooooo##ooooo#o##ooooooooooooooooooooooooooooooooooooooooooooooo##o#o#o#############o#o#o#o#o#o#o#o######.",
    "....####ooooooo#oo###oooooo###o#o#o#ooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#########o###o###o###o##########..",
    "...###ooooooooo######ooooo###ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o###o#o#o###o#o#o#o#o#o#o#o############...",
    "..####ooooooo########oooooo###o#o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o#o#######o###o###o#############.....",
    "..###ooooooo########oooooo###ooooooooooooooooooooooooooooooooooooooooooooo#ooo###o#o#o###o#o#o#o#o############.........",
    "..###oooooo#####.###ooooo#o###o#ooo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o############............",
    ".###ooooooo###...###oooooo###ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o###o#o#o###o#############................",
    ".###ooooo#####...###ooooo#o###o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############...................",
    ".###oooooo###....###oooooo###ooooooooooooooooooooooooooooooooooooooooo#ooo#ooo###o#o#o###########......................",
    ".###ooo#oo###...####ooooo###o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o######..........................",
    ".###oooooo###....###oooooo###ooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o###o#o#o####.............................",
    "###oooooo####....###ooooo#o###ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............................",
    ".###oooooo###....###oooooo###ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo###o########.............................",
    ".###ooo#oo###....###ooooo#o###o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.............................",
    ".###oooooo###....###oooooo###ooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###o########.............................",
    ".###o#ooo#####...####oooooo###ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.............................",
    ".###ooooooo###...####ooooo###ooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo###o###o####.............................",
    "..###oo#ooo#####.####oooooo###o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.............................",
    "..###ooooo#o#########ooooo#o##oo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o#o#######..............................",
    "..####ooo###o#########ooo#o###o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..............................",
    "...###oo#o#o#o#########o#o#o###ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o###o#########..............................",
    "....######o###o###o#####o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o########..............................",
    "....#####o#o#o#o#o#o###o#o#o#o###ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#ooo###o#o###o####...............................",
    ".....#######o###o#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########...............................",
    "......#####o#o#o#o#o#####o#o#o###ooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo###o#########................................",
    ".......#######o###o#####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o###o####................................",
    "........#######o#o#o#o###o#o#o#o###o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o#o########.................................",
    "..........################o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#########.................................",
    "...........################o#o#o#o##oooooooooooooo#ooo#ooo#ooo#ooo#oooo##o#o#########..................................",
    "..............##############o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o##########..................................",
    "...................#...######o#o#o#o###o#ooo#ooo#o#o#o#o#o#o#o#ooo#o###o#o##########...................................",
    "........................####o#o#o#o#o###o#ooo#o#o#o#o#o#o#o#o#ooo#o###o#o#####o####....................................",
    "........................#####o#o#o#o#o####oooooooo#ooo#ooooooo#oo####o#o#####o#####....................................",
    ".........................#####o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####o#o#####o#####.....................................",
    "..........................#####o#o#o#o#o#######o#o#o#o#o#ooo#######o#o#####o#####......................................",
    "...........................#####o#o#o#o#o#o#####################o#o#o#####o#####.......................................",
    "............................#####o#o#o#o#o#o#o###############o#o#o#######o#####........................................",
    ".............................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........................................",
    "..............................#######o#o#o#o#o#o#o#o#o#o#o#o#o###############..........................................",
    "...............................#######o#o#o#o#o#o#o#o#o#o#o#########o#######...........................................",
    "................................#########o#o#o#o###########################............................................",
    "..................................########o#o#o#################o########..............................................",
    "...................................############o###########o############...............................................",
    ".....................................#################################.................................................",
    ".......................................#############################...................................................",
    "..........................................#######################......................................................",
    ".............................................#################.........................................................",
    ".....................................................#................................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const blow=pulse(t,3,5,10,13)+pulse(t,16,19,24,27);
    const offset=R(sin(t*PI/2)*3*blow);
    paint(whistle,0,offset);
    const r=R(8*pulse(t,19,25,26,34));
    if(r)glint(63,80+offset,r);
    return canvas;
  };
})();
return whistle_mono;
},
function(){
const bowlingpin_mono = (() => {
  // ボウリングのピン　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pin = { x: 22, y: -2, rows: [
    ".................................###########.................................",
    ".............................###################.............................",
    "...........................#######################...........................",
    ".........................###########################.........................",
    ".......................###############################.......................",
    "......................#########ooooooooooooooo#########......................",
    ".....................#######oooooooooo#ooo#ooo#o########.....................",
    "....................######ooooooooooooooooooooooooo######....................",
    "...................######ooooooooooooooooooooooo#o#o######...................",
    "..................######ooooooooooooooooooooooooooooo######..................",
    "..................#####ooooo#ooooooooooooooooo#o#o#o#o#####..................",
    ".................#####ooooooooooooooooooooooooooooooooo#####.................",
    ".................####ooooooooooooooooooooooooooooooo#o#o####.................",
    "................#####ooooooooooooooooooooooooooooooooooo#####................",
    "................####oooo#ooooooooooooooooooooo#ooo#o#o#o#####................",
    "...............#####ooooooooooooooooooooooooooooooooooo#o#####...............",
    "...............#####oooooooooooooooooooooooooooooooo#o#o######...............",
    "...............####oooooooooooooooooooooooooooooooooooooo#####...............",
    "...............####ooo#ooooooooooooooooooooooo#ooo#o#o#o#o####...............",
    "...............####oooooooooooooooooooooooooooooooooooo#oo####...............",
    "..............#####ooooooooooooooooooooooooooooooooo#o#o#o#####..............",
    "..............#####oooooooooooooooooooooooooooooooooooooo######..............",
    "...............####ooooooooooooooooooooooooooo#ooo#o#o#o#o####...............",
    "...............####oooooooooooooooooooooooooooooooooooo#o#####...............",
    "...............####ooooooooooooooooooooooooooooooooo#o#o#o####...............",
    "...............####oooooooooooooooooooooooooooooooooooooo#####...............",
    "...............#####oooooooooooooooooooooooooo#ooo#o#o#o######...............",
    "...............#####ooooooooooooooooooooooooooooooooooo#o#####...............",
    "................####oo#ooooooooooooooooooooooooo#ooo#o#o#####................",
    "................####ooooooooooooooooooooooooooooooooooo#o####................",
    "................#####o#o#ooooooooooooooooo#ooo#o#o#o#o#o#####................",
    ".................####oooooooooooooooooooooooooooooo#ooo#####.................",
    ".................#####oooooooooooooooooooooooooo#o#o#o######.................",
    "..................####ooooooooooooooooooooooooooooooo#o####..................",
    "..................#####ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#####..................",
    "...................####oooooooooooooooooooooooo#ooo#o#####...................",
    "...................######o###oooooooooooooooooooo#########...................",
    "....................####o########oooooooooooo############....................",
    "....................#####o###############################....................",
    ".....................#####o###o#########################.....................",
    "......................#####o#ooo#######################......................",
    "......................####o#o#o#o#o#o#o###o###o###o####......................",
    "......................#######oo########################......................",
    ".......................#######o###o#o#o###############.......................",
    ".......................###############################.......................",
    ".......................###############################.......................",
    ".......................#####oooo#############oooo#####.......................",
    ".......................#####ooooooooooooooooooooo#####.......................",
    ".......................######oooooooooooooooooooo#####.......................",
    ".......................##########oooooooooooo#########.......................",
    ".......................###############################.......................",
    ".......................#######o#######################.......................",
    ".......................####o#ooo######################.......................",
    "......................######o#o#o#o#o#o###o###o########......................",
    ".....................########oo#########################.....................",
    ".....................#############o#o#o#################.....................",
    "....................#####o#########################o#####....................",
    "...................######ooo#####################ooo######...................",
    "..................######oooooooo#############ooooo#o#######..................",
    ".................######ooooooooooooooooooooooooooooooo######.................",
    ".................#####oooooooooooooooooooooooooooooo#o######.................",
    "................#####ooooooooooooooooooooooooooooooooooo#####................",
    "...............#####oooooooooooooooooooooooooooooo#o#o#o######...............",
    "..............#####oooooooooooooooooooooooooooooooooooo#oo#####..............",
    ".............#####oooooooooooooooooooooooooooooooooo#o#o#o######.............",
    "............#####oooooooooooooooooooooooooooooooooooooooooo######............",
    "...........######o#ooooooooooooooooooooooooooooooo#o#o#o#o#o######...........",
    "..........######ooooooooooooooooooooooooooooooooooooooo#ooo#o######..........",
    ".........######ooooooooooooooooooooooooooooooooooooo#ooo#o#o#o######.........",
    "........######ooooooooooooooooooooooooooooooooooooooooooooooooo######........",
    "........#####ooooooooo#o#ooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#####........",
    ".......#####ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.......",
    "......#####ooooooooo#ooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####......",
    "......#####oooooooooooooooooooooooooooooooooooooooooooooooooooo#o######......",
    ".....#####oooooooo#o#ooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o######.....",
    "....#####oooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o######....",
    "....#####ooooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#####...",
    "...#####oooooooo#ooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o######...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#####...",
    "..#####ooooooooo#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#####..",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o####..",
    ".######ooooooo#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o######.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#####.",
    ".####ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####.",
    "#####o#ooooo#o#ooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#######",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######",
    "#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "#####o#ooooo#ooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#########",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######",
    "####oooooooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o###o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o######",
    "#####o#ooo#o#o#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#########",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o######",
    "#####ooooooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o###o#####",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#####.",
    ".####o#ooo#o#o#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o########.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#####.",
    ".#####oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o########.",
    "..####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o####..",
    "..#####o#o#ooo#ooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#########..",
    "..#####oooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o######..",
    "...####o#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o###o######...",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####...",
    "....#####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#########....",
    "....#####oooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o######....",
    ".....#####oo#ooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o########.....",
    ".....#####ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.....",
    "......#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#########......",
    ".......#####ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#####.......",
    ".......######ooo###o#ooo#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####o######.......",
    "........#####oo##########ooooooooooooooooooooooooooo##########o######........",
    ".........######o####################################################.........",
    ".........#######ooo#ooo###############################ooo#o#o#######.........",
    "..........#######o#o#o#o#o#########################o#o#o#o#o#######..........",
    "...........######oooooooooooooooooooooooooooooooooo#o#o#o#o#######...........",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########............",
    ".............#######ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#######.............",
    "..............#################################################..............",
    "................#############################################................",
    ".................###########################################.................",
    "...................#######################################...................",
    ".....................###################################....................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const rock=sin(t*PI/10)*pulse(t,0,6,10,45);
    paint(pin,0,0,(x,y,c)=>dot(x+R((117-y)*rock*.097),y,c));
    return canvas;
  };
})();
return bowlingpin_mono;
},
function(){
const guitar_mono = (() => {
  // アコースティックギター　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const instrument = { x: 0, y: -3, rows: [
    ".............................................................................................#####..........................",
    "............................................................................................#######.........................",
    "...........................................................................................#########..###...................",
    "...........................................................................................###ooo###.#######................",
    "...........................................................................................###ooo############...............",
    "...........................................................................................###ooo#############..............",
    "...........................................................................................###########o#o#o####.............",
    "......................................................................................#####.#########o#o#o#o####............",
    ".....................................................................................#######.#######o#o#o#o#o####...........",
    "....................................................................................#########..####o#####o#o#o####..........",
    "....................................................................................###ooo###.####o###o###o#o#o####.........",
    "....................................................................................###ooo#######o#o#ooo#o#o#o#o####........",
    "....................................................................................###ooo######o#o###o###o#o#o#o####.......",
    "....................................................................................###########o#o#oo####o#o#o#o#o####......",
    "...............................................................................#####.#########o#o#ooo#o#o#o#o#o#o#o####.....",
    "..............................................................................#######.#######o#o#ooo#o#o#o#o#o#o#o#o####....",
    ".............................................................................#########..####o####oo#o#o#o#o#o#o#o#o#o####...",
    ".............................................................................###ooo###.####o###ooo#o#o#o#o#o#o#o#o#o#o###...",
    ".............................................................................###ooo#######o#o#ooo#o#o#o#o#o#o#o#o#o#o####...",
    ".............................................................................###ooo######o#o###o###o#o#o#o#o#o#####o#o####..",
    ".............................................................................###########o#o#o#o###o#o#o#o#o#o###o###o#####..",
    "..............................................................................#########o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####..",
    "...............................................................................#######o#o#o#ooo#o#o#o#o#o#o#o###o###o####...",
    ".................................................................................####o#####ooo#o#o#o#o#o#o#o#oo####o####....",
    ".................................................................................###o###o#ooo#o#o#o#o#o#o#o#ooo#o#o#######..",
    "................................................................................#####o#ooooo#o#o#o#o#o#o#o#ooo#o#o#########.",
    "................................................................................####o###ooo#o#o#o#o#o#o###ooo#o#o###########",
    "................................................................................###o#o##oo#o#o#o#o#o#o###oo##o#o######ooo###",
    "................................................................................##o#o#ooooo#o#o#o#o#o#o#ooo#o#o#######ooo###",
    "...............................................................................##ooo#ooooo#o#o#o#o#o#o#o#o###o####.###ooo###",
    "..............................................................................####ooooooo#o#o#o#o#o#ooo#####o####..#########",
    "...........................................#############.....................######ooo#ooo#o#o#o#o#ooo#o#o#o#######.#######.",
    ".........................................##################.................####o###ooooo#o#o#o#o#ooo#o#o#o#########.#####..",
    ".......................................#######################.............##########ooo#o#o#o#o#ooo#o#o#o###########.......",
    "......................................########ooooooo##########...........####o#o#o###ooo#o#o#ooooo###o#o######ooo###.......",
    "....................................#######o#o#o#o#o#o#o#########........##############ooo#ooooooooo#o#o#######ooo###.......",
    "...................................#####o#ooo#ooo#ooo#ooo#oo#######.....####o#ooo#o#o###oooooooo##o###o####.###ooo###.......",
    "..................................#####o#o#ooooooooooo#o#o#o#o######...#########o########ooo#ooo#####o####..#########.......",
    ".................................####ooooooooooooooooooooooooooo##########o#o#o#ooo#o#o###ooooo#o#o#o#######.#######........",
    "................................#####o#ooo#o#o#o#o#o#o#o#ooo#o#o#o#########################ooo#o#o#o#########.#####.........",
    "...............................####oo#ooooooooooooooooooooooooooo#o#####o#o#o#o#o#ooo#o#o###ooo###############..............",
    "..............................#####o#o#ooo#ooooooooooo#ooo#ooooo#o#o################o########ooo########ooo###..............",
    "..............................###oooooooooooooooooooooooooooooooooo###ooo#o#o#o#o#o#ooo#o#o###o#########ooo###..............",
    ".............................####o#o#o#o#ooooooooooooo#o#o#o#o#o#o#################################..###ooo###..............",
    "............................####o#ooooooooooooooooooooooooooo#ooo###o#o#ooo#o#o#o#o#o#ooo#o####......#########..............",
    "............................#####ooooo#ooooooo#ooo#ooo#ooo#o#o#o########################o#####........#######...............",
    "............................###oooooooooooooooooooooooooooooooo###o#o#o#o#ooo#o#o#o#o#o#o####..........#####................",
    "...........................####ooo#o#ooooo#o#o#o#o#o#o#o#o#o#o##############################................................",
    "...........................###ooo#ooooooooooooooooooooooo#ooo###ooo#o#o#o#o#ooo#o#o#o#o####.................................",
    "..........................#####o#o#ooooooo#ooo#ooo#ooo#o#o#o##############################..................................",
    "..........................####ooooooooooooooooooooooooooooo###o#o#ooo#o#o#o#o#ooo#o#o####...................................",
    "..........................###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o##############################....................................",
    ".........................#####ooooooooooooooooooooooo#ooo###o#o#o#o#ooo#o#o#o#o#ooo####.....................................",
    ".........................####ooooo#ooo#ooo#ooo#ooo#o#o#o####o#########################......................................",
    ".........................###ooooooooooooooooooooooooooo###o#ooo#o#o#o#ooo#o#o#o#o#####......................................",
    ".........................####o#o#o#o#o#o#o#o#o#o#o#o#o#################################.....................................",
    "........................####ooooooooooooooooooooooooo###o#o#o#ooo#o#o#o#ooo#o#o#########....................................",
    "........................###o#o#ooo#ooo#ooo#ooo#ooo#o####o#######o##################o#####...................................",
    ".......................####oooooooooooooooooooooooo###o#ooo#o#o#ooo#o#o#o#ooo####ooo#####...................................",
    ".......................####ooo#o#o#o#o#o#o#o#o#o#o#############################o#o#o######..................................",
    ".....................#####ooo#oooooooooooooooo#oo###o#o#o#ooo#o#o#ooo#o#o#o###o#o#ooo#####..................................",
    "...................######o#o#o#ooo#ooo#oo###################o#######o########o#o#o#o#######.................................",
    ".................######ooooooooooooooo########o#####o#o#o#o#ooo#o#o#ooo#o###ooo#oooooo#####.................................",
    "...............########ooo#o#o#o#o#o#####o#o#o#o###########################o#o#o#o#o#o######................................",
    "..............########ooo#oooooooooo###ooooooo#oo###o#o#o#o#o#ooo#o#o#o###ooo#o#o#ooo#######................................",
    "............#######o#ooo#o#ooo#ooo###o#o#o######################o########o#o#o#o#o#o#o######................................",
    "...........######ooooooooooooooooo##oooo############o#o#o#o#o#o#ooo#o###ooo#ooo#ooo#ooo######...............................",
    "..........#####o#ooo#o#o#o#o#o#o###o#o#################################o#o#o#o#o#o#o#o#######...............................",
    ".........#####oooooooooooooooooo##ooo###############o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o######...............................",
    "........#####ooooo#ooo#ooo#ooo#####o#################################o#o#o#o#o#o#o#o#o#######...............................",
    ".......####oooooooooooooooooooo##ooo################o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo######...............................",
    "......#####ooo#o#ooo#o#o#o#o#o###o#################################o#o#o#o#o#o#o#o#o#o#######...............................",
    ".....#####oooooooooooooooooooo##ooo#####################o#o#o#####ooo#o#o#o#o#o#o#o#o#o#######..............................",
    "....#####o#ooooooooooo#ooo#ooo###o###############################o#o#o#o#o#o#o#o#o#o#o########..............................",
    "....###ooooooooooooooooooooooo##oo#############################oooooooo#ooo#ooo#ooooooo#######..............................",
    "...####o#ooooooooooo#o#o#o#o#o###o#########################o###o#o#o#o#o#o#o#o#o#o#o#o#######...............................",
    "...###oooooooooooooooooooooooo##oo#########################oo##oo#o#o#o#o#o#o#o#o#ooo########...............................",
    "..#####o#ooooooooo#ooo#ooo#oo##o#############################o###o#o#o#o#o#o#o#o#ooo#o#######...............................",
    "..####oooooooooooooooooooooooo##oo#########################oo###ooo#ooo#ooo#ooo#oooooo##o####...............................",
    "..###o#ooooooo#o#o#o#o#o#o#o#o#o#o#########################o###o#o#o#o#o#o#o#o#o#ooo#########...............................",
    ".#####ooooooooooooooooooooooo##ooo#########################oo###o#o#o#o#o#o#o#o#ooooo###o###................................",
    ".####o#ooooooo#ooo#ooo#ooo#o#o#ooo#########################o###o#o#o#o#o#o#o#o#ooo#o########................................",
    ".###oooooooooo#ooooooooooooooo##ooo#######################ooo###ooo#ooo#ooo#oooooooo##o#####................................",
    ".####o#oooo########o#o#o#o#o#o##oo#########################o###o#o#o#o#o#o#o#o#o#o#########.................................",
    "####o#oooo####o####oooooo#ooo#o##ooo#####################ooo##o#o#o#o#o#o#o#o#ooo#####o####.................................",
    "#####ooooo##########oo#o#o#o#o###o#o#####################o#####o#o#o#o#o#o#o#ooo##########..................................",
    "###ooooooo##o#o#o####ooooooooooo##ooo###################ooo##oo#ooo#ooo#oooooooo####o#####..................................",
    "###o#ooo###############o#o#o#o#o###o#o#################o#oo##o#o#o#o#o#o#o#ooo###########...................................",
    "###oo#oooo##o#o#o#o####oo#ooo#ooo###oooo#############oooo###o#o#o#o#o#ooooooo#####o#####....................................",
    "###o#ooooo#########o#####o#o#o#o#o##oooo#o#########o#o#o###o#o#o#o#o#o#ooo#o###########.....................................",
    "###ooooooo####o#o#o#o####ooooooooooo##oooooooo#oooooooo##oo#ooo#ooooooooooo#####o#####......................................",
    "###o#ooo#o###########o#####o#o#o#o#o####oooo#o#o#oooo####o#o#o#o#o#ooooo#############.......................................",
    "###oo#oooooo####o#o#o#o####oo#ooo#ooo######oooooooo#####o#o#o#ooooooo#o#####o#o#####........................................",
    "###o#ooo#o#oo##########o#####o#o#o#o#o#o#############o#o#o#o#ooooo#o###############.........................................",
    "####oooooooooo####o#o#o#o####ooooooooooooooooo#oooo#ooo#ooo#ooooo#########o#######..........................................",
    "#####o#o#o#o#o###########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###################...........................................",
    ".###o#ooo#oooooo####o#o#o#o####oo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#######o#o########.............................................",
    ".####o#ooo#ooo#o###########o#####o#o#o#o#o#o#o#o#o#o#o#o#ooo##################..............................................",
    ".####ooooooooooooo####o#o#o#o####oooooooooooooooooo#ooo#oooo####o###########................................................",
    "..###o#ooo#o#o#o#o###########o#####o#o#o#o#o#o#o#o#o#o#ooo###############...................................................",
    "..####ooooooooooo#oo####o#o#o#o####oo#ooo#ooo#ooo#o#o#ooo#####o#######......................................................",
    "...####o#ooo#o#o#o#o###########o#####o#o#o#o#o#o#o#o#o#o############........................................................",
    "...####ooooooooooooooo####o#o#o#o####oooooooooooooo#ooooo###o#####..........................................................",
    "....#####o#o#o#o#o#o#o###########o#####o#o#o#o#o#o#o#ooo#########...........................................................",
    ".....###o#ooo#ooo#ooo#oo####o#o#o#o####oo#ooo#o#o#o#ooo###o#####............................................................",
    ".....####o#o#o#o#o#o#o#o#################o#o#o#o#o#ooo#########.............................................................",
    "......####oooooooooooooooo####o#o#o#o####oooooo#ooo#oo####o####.............................................................",
    ".......####o#ooo#o#o#o#o#o###############o#o#o#o#o#o#o########..............................................................",
    "........###oo#ooo#ooo#ooo#oo####o#o#o#o###ooo#o#o#ooo###o####...............................................................",
    ".........####o#ooo#o#o#o#o#o###############o#o#o#ooo#########...............................................................",
    ".........####ooooooooooooooooo####o#o#o##oooooo#oooo##o#o###................................................................",
    "..........#####o#o#o#o#o#o#o#o###########o#o#o#ooo##########................................................................",
    "...........####oo#ooooooo#ooo#oo####o#####ooo#ooo#####o####.................................................................",
    "............#####o#o#ooo#o#o#o#o#########o#o#ooo##########..................................................................",
    ".............#####oooooooooooooooooo#oooooo#oooo####o#####..................................................................",
    "..............#######o#o#ooo#o#o#o#o#o#o#o#ooo###########...................................................................",
    "...............#######ooo#ooooooo#ooo#ooooooo#####o#####....................................................................",
    "................#######o#o#o#o#ooooooooo#o#o###########.....................................................................",
    "..................#######ooooooooooooooooo######o#####......................................................................",
    "...................##########o#o#o#o#o#o#############.......................................................................",
    "....................########################o#o#####........................................................................",
    ".....................##############################.........................................................................",
    ".......................###############o#o#o#######..........................................................................",
    ".........................########################...........................................................................",
    "...........................####################.............................................................................",
    "..............................###############...............................................................................",
    ".................................########..................................................................................."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(instrument);
    for(let i=0;i<6;i++){
      const start=3+i*4;
      const wave=pulse(t,start,start+2,start+4,start+14);
      for(let j=0;j<=62;j++){
        const x=23+i+j,y=92+i-j;
        const bend=R(2*wave*sin(j*PI/62)*sin(t*2.1+i));
        if(i===0||i===5||wave>.3||j<8||j>28){
          dot(x,y+bend,wave>.32&&j<37||j>31&&j%3!==0||j>=13&&j<=28?'o':'#');
        }
      }
    }
    return canvas;
  };
})();
return guitar_mono;
},
function(){
const violin_mono = (() => {
  // バイオリン　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const violin = { x: -7, y: 1, rows: [
    "..................................................................................................................#............",
    "..............................................................................................................#########........",
    "............................................................................................................#############......",
    "...........................................................................................................###############.....",
    "..........................................................................................................#################....",
    ".........................................................................................................######oooooo#######...",
    "........................................................................................................######oo#############..",
    "........................................................................................................#####oo#o#o##########..",
    ".......................................................................................................#####oooo#ooo#o########.",
    ".......................................................................................................#####o#o#o###o#########.",
    ".......................................................................................................######o#o#####o########.",
    "............................................................................................###........#######o#####o#o#######.",
    "...........................................................................................######.....#######oo###oo#oo########",
    "..........................................................................................########.....#######o###o#o#o#######.",
    ".........................................................................................####o####....#######o#####ooo########.",
    ".........................................................................................###o#o####..#########o#####o#########.",
    ".........................................................................................####o#o###.#########ooo##############.",
    ".........................................................................................###o#o###############o#o############..",
    ".....................................................................................###..#####################ooo###########..",
    "....................................................................................######.###########o###########o#########...",
    "...................................................................................########.#########o#####################....",
    "..................................................................................####o####....###########################.....",
    "..................................................................................###o#oo###..###########################......",
    "..................................................................................####o#o###.##########################........",
    "..................................................................................###o#o#########################.#............",
    "..................................................................................##############################.##............",
    "...................................................................................#################################...........",
    "....................................................................................#################################..........",
    "........................................................................................#########################o####.........",
    "...............................................................########................#####################.###o#o####........",
    "............................................................##############............#####################..###oo#o###........",
    "..........................................................###################........#####################...###o#o###.........",
    ".........................................................#####################......#####################.#..#########.........",
    "........................................................########o###o###o########..##########################.#######..........",
    "......................................................#######o#o#ooo#o#o#o###########o########################.#####...........",
    ".....................................................#####o###o#o#o#o#o###o#########o#####################o####................",
    "...................................................######o#ooo#o#o#o#o#ooooo#o#####o#################.###o#o###................",
    "..................................................######o#o#o#########o#o#ooo#####o#################..####o#o###...............",
    "................................................#######ooo#o#####ooooooooo#oooo####################...###o#o###................",
    ".............................................#########o###o###o#ooo#ooo#ooo#######################....#########................",
    "............................................#######o#ooo###o#oooooooooooooooo##o#################......#######.................",
    "...........................................#########o#####ooo#ooo#o#o#ooo#oo##o#################........#####..................",
    "..........................................###o#o#ooo#o##oooooooooo#ooo#ooo###o#################................................",
    "..........................................####o#o#o#####ooo#o#o#o#o#o#o#o###o#################.................................",
    "..........................................###ooooo#o##oooooo#ooo#ooo#ooo###o#################..................................",
    "..........................................####o#o###o#ooo#o#o#o#o#o#o#o###o##################..................................",
    "...........................................########ooo#ooo#ooo#ooo#ooo###o####################.................................",
    "...........................................#####o#o#o#o#o#o#o#o#o#o#o###o#####################.................................",
    "...........................................###o##ooo#ooo#ooo#ooo#ooo###o################oo####.................................",
    "...........................................###o#o#o#o#o#o#o#o#o#o#o###o#################o######................................",
    "..........................................####o#oo#ooo#ooo#ooo#ooo###o#################ooo#o####...............................",
    "..........................................####o#o#o#o#o#o#o#o#o#o###o#####################o#####...............................",
    "..........................#...............###oo##ooo#ooo#ooo#ooo###o#################o###ooo####...............................",
    ".........................###.............#####o#o#o#o#o#o#o#o#o###o#################o#o#o#o#o####..............................",
    "........................#####...........#####o#####ooo#ooo#ooo###o#################ooo##oooo#o###..............................",
    ".......................#######..........####o#######o#o#o#o#o###o#################o#o#o###o######..............................",
    ".......................#####o##......######ooo#######ooo#ooo###o#################ooo#ooo#o#o#o####.............................",
    ".......................#####o#############ooo#o#######o#o#o###o#################o#o#o#o####oo#####.............................",
    "......................#####ooo###########ooo#o#o#####o#ooo###o#################ooo#ooo#o###o#o####.............................",
    "....................######o#o###########o#o###o#o###o#o#o###o#################o#o#o#o#o#o#o#o#####.............................",
    "..................#######o#o#o#######ooooo###ooo#####ooo###o#################ooo#ooo#ooo###ooo####.............................",
    "................########o#ooo#####ooo#######o#o#####o#o###o#################o#o#o#o#o#o#o##oo#####.............................",
    "..............#######o#ooo#o###oo#######o##oo######ooo###o#################ooo#ooo#ooo#o###o#o####.............................",
    ".............#########o###o###o#o#o#o#o#o#########o#o###o#################o#o#o#o#o#o#o###o#######.............................",
    "............#####o#ooo#o###o#ooo#ooo#oo########o#ooo###o#################ooo#ooo#ooo#ooo#o#o#o###..............................",
    "...........#####o#ooo#####o#o#o#o#o#o#########o#o#o###o#################o#o#o#o#o#o#o#o###ooo####..............................",
    "..........#####ooo#o###ooo#ooo#ooo#########ooo#ooo###o#################ooo#ooo#ooo#ooo###ooo#####..............................",
    ".........#####o#o#o###o#ooo#o#o#o#######o###o#o#o#o###################o#o#o#o#o#o#o#o#o###o#####...............................",
    "........#####ooo#o###ooooooooooo######oo#o#o#ooo#oo##################ooo#ooo#ooo#ooo#o#o#o#o####...............................",
    ".......#####o###o###o#ooo#ooo#o#####o#o#o#o#o#o#o###################o#o#o#o#o#o#o#o#o###o######................................",
    "......###o#ooo#o#o#ooooooooooo#o###ooo#o###ooo#ooo#################ooo#ooo#ooo#ooo#oo##ooo####.................................",
    ".....#####o###o#o#o#ooo#ooo#o#o#####o#o##o##o#o#o#o###############o#o#o#o#o#o#o#o#o###o######..................................",
    "....#####ooo#o#o#ooooooooooo#oo###oo#o##ooo##ooo#oo##############ooo#ooo#ooo#ooo#oo##ooo#####..................................",
    "...#####o#o#o###o#ooo#o#o#o#o#o#####o#o#oooo##o#o#o#############o#o#o#o#o#o#o#o#o###o#o#####...................................",
    "...####o#o#o###ooooooo#ooo#ooo#o#####o#o#oooo##ooo#oo##########ooo#o###ooo#ooo#ooo#o#o#####....................................",
    "..####o#o#o###o#ooo#o#o#o#o#o#o#o#####o#o#oooo##o#o#o#########o#o#######o#o#o#o#o#o#o#o####....................................",
    "..###o#ooo###ooooooo#ooo#ooo#ooo#####ooo#o#oooo##ooo#ooo##oo#ooo#########ooo#ooo###ooo####.....................................",
    ".######oo###o#ooo#o#o#o#o#o#o#o#o#####o#o#o#oooo##o#o#o#o#o#o#o###########o#o#o####oo####......................................",
    ".####o#o#o##oooooo#ooo#ooo#ooo#ooo##oo#ooo#o#oooo##ooo#ooo#ooo#####o#####o#ooo#o#ooo#####......................................",
    ".#####o#####ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o###o#o#############o#####.......................................",
    ".####ooo#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o##ooo##ooo#ooo#o###ooo#o###oooooo##ooo####.......................................",
    "####o#o#o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#o#o#o#####o#o##oo#########o#o###.......................................",
    "#####ooo#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#oooo##ooo#oo###oo###ooo###############........................................",
    "######o#####ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##o#o#o###o#####o###############.........................................",
    "#####ooo#o#ooooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#o#oooo##o#########ooo#######....####..........................................",
    "####o#o#o##oo#ooo#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#oooo##o########oo#####.....................................................",
    "#####ooo#o#ooooooo#ooo#ooo#ooo#########ooo#ooo#ooo#o#oo##o#o###oo#oo#####......................................................",
    "######o#####ooo#o#o#o#o#o#o#o###########o#o#o#o#o#o#o###o#o#######o####........................................................",
    "#####o#o#o#ooooo#ooo#ooo#ooo####o########ooo#ooo#ooo#o#o#oo###oo#oo####........................................................",
    ".###o##oo##oo#ooo#o#o#o#o#o#o###o#########o#o#o#o#o#o#o#o#####o########........................................................",
    ".####o#o#o##oooooo#ooo#ooo#o###o###########ooo#oo####o#ooo###o#o#o####.........................................................",
    ".#####o#o#o#ooo#o#o#o#o#o#o###o#############o#o#######o#o#####o#######.........................................................",
    "..###o#ooo###ooo#ooo#ooo#o###oo############o#ooo######o######ooo#o####.........................................................",
    "..######o#####o#o#o#o#o#o###################o#o#o###########o#o#######.........................................................",
    "..#####o#o#o###ooo#ooo#oo###o##############ooo#ooo#o#######ooo#oo#####.........................................................",
    "...###o###o#o#o#o#o#o#o#####o#############o#o#o#o#o#o###o#o#o#o#o#####.........................................................",
    "...####o#ooo###o#ooo#oo###oo#############ooo#ooo#ooo#ooo#ooo#ooo#######........................................................",
    "....####o#ooo###o#######################o#o#o#o#o#o#o#o#o#o#o#o####oo###.......................................................",
    "....#####o#o#o#######################o#ooo#ooo#ooo#ooo#ooo#ooo###o#oooo##......................................................",
    ".....#####o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#######.....................................................",
    "......###o#o#######################o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#######....................................................",
    ".......#####o###########o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.....................................................",
    ".......####o########oo#ooo#ooo#######o#ooo#ooo#ooo#ooo#ooo#oo##ooo#######......................................................",
    "........##########o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.......................................................",
    ".........########ooo#ooo##oo#ooo#######o#ooo#ooo#ooo#ooo#ooo#o#o#####..........................................................",
    "..........######o#o#o#########o#o#######o#o#o#o#o#o#o#o#o#o###ooo###...........................................................",
    "...........######o#############ooo######oo#ooo#ooo#ooo#ooo###ooo####...........................................................",
    "...........#####################o#o#####o#o#o#o#o#o#o#o#o#####o####............................................................",
    "...........######################o#######ooo#ooo#ooo#ooo###o#o#####............................................................",
    "...........#############################o#o#o#o#o#o#o#o#o###o#####.............................................................",
    "...........#############################oo#ooo#ooo#ooo#o#o#ooo####.............................................................",
    "............############################o#o#o#o#o#o#o#o###o######..............................................................",
    ".............##########################o#ooo#ooo#ooo###o#ooo#####..............................................................",
    "..............##########################o#o#o#o#o#o#####o#o#####...............................................................",
    "...............########################ooo#ooo#ooo###o#ooo#####................................................................",
    "................######################o#o#o#o#o#######o#######.................................................................",
    ".................################################o#o#ooo#o###..................................................................",
    "...................#################o#o#o#o#o###o###o###o###...................................................................",
    ".....................##########o#ooo#o#o#o#o#o#o#ooo#o#####....................................................................",
    "........................######o###o#o#o###o###o#o#o#######.....................................................................",
    "..........................#####o#o#o#o#ooooooooo#o#o#####......................................................................",
    "...........................#########o###o###o###o#######.......................................................................",
    "............................#########o#o#o#o#o#o#######........................................................................",
    "..............................########################.........................................................................",
    "................................####################...........................................................................",
    "...................................###############.............................................................................",
    "......................................########................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 16, 1, 1);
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

  const { round:R, sin, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    paint(violin);
    for(let s=0;s<4;s++){
      const q=4*s,chord=pulse(t,q,q+5,q+15,q+29);
      for(let j=0;j<=61;j++){
        const motion=R(2*chord*sin(j*PI/61)*sin(t*2.3-s));
        const lit=chord>.55&&s===floor(t/6)%4;
        dot(28+s+j,89+s-j+motion,lit||j>20&&s%3===0?'o':'#');
      }
    }
    const glow=pulse(t,17,25,28,40);
    if(glow>0){
      const x=13+R(11*glow),y=83-R(11*glow);
      stroke(x,y,x+5,y,1,'o');
    }
    return canvas;
  };
})();
return violin_mono;
},
function(){
const saxophone_mono = (() => {
  // サックス　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const sax = { x: -1, y: 2, rows: [
    "......................##...###########......................................................................................",
    "..................#######################...................................................................................",
    "...............############################.................................................................................",
    ".............##########o#######o#o##########................................................................................",
    "...........###########o#o###o#o#o#o#o#o######...............................................................................",
    "..........############ooo##o#o#o#o#o#o#o######..............................................................................",
    "........################o###o#oooooooo##o######.............................................................................",
    ".......############oo##ooo##oooooooooooo#o#o####............................................................................",
    "......############o#o###o###ooooooooooooooo#o####...........................................................................",
    ".....##########oooooo###ooo##ooooooooooooooo#o####..........................................................................",
    "....##########o#o#o#####o#o###ooooooooooooooo######.........................................................................",
    "...########ooo#oo#######ooo##o#ooo#ooooooooooo#o####........................................................................",
    "..######o#o#o#o#########o#o###o#o#o#o#ooooooo#o#o###........................................................................",
    ".######oooooo############ooo###ooooooooooooooo#o#####.......................................................................",
    "######o#o#o###############o#####o#o#o#o#ooooooo#o####.......................................................................",
    "#######oo################ooo###o#o#ooo#ooooooooo#o####......................................................................",
    "##########################o#o###o#o#o#o#o#ooooo#o#o###......................................................................",
    "##########################ooo####o#ooooooooooooo#o####......................................................................",
    "####################################o#o#o#ooooo#o######.....................................................................",
    ".################################o#o#o#ooooooooo#o#####.....................................................................",
    ".####################....#########o#o#o#o#ooooo#o#o####.....................................................................",
    ".###############...........#..#####o#ooooooooooo#o#o###.....................................................................",
    ".############.................######o#o#ooooooo#o######.....................................................................",
    "..########....................#####o#o#ooooooo#o#o#o###.....................................................................",
    "...#####......................####o#o#o#ooooooo#o#o####..............###########............................................",
    "....##........................###o#o#ooooooooooo#o#o###...........###################.......................................",
    ".............................#######o#o#ooooo#o########.........########################....................................",
    ".............................####o##oo#ooooooo#########........############################.................................",
    ".............................##########oooooo#o###o####......###########o#o##################...............................",
    "............................######oo######oooo##ooooo###....########oooooooooooooo##############............................",
    "............................######o#o#o#########ooo#o###....######o#o#o#o#o#o#o#o#o#o#############..........................",
    "............................####oo#ooo#ooo######oo#oo###...#####oo#ooo#ooo#ooo#ooooooo#oo###########........................",
    "...........................#######o#o#o#o#o#o#####o####....#####o#o#o#o#o#o#o#o#o#o#ooooo#o###########......................",
    "...........................#######oooooooooooooo#######...#####ooooooo#####o#o###ooooooooooooo#########.....................",
    "...........................#########o#o#o#o#o#o########...####o#o#o#####o###o###o###o#o#o#ooooo##########...................",
    "..........................#####ooo#####ooo#ooo####o####...#####ooo#####o#o#o#o#o#o#o#o#ooo#ooooooo#########.................",
    "..........................####o#ooo#######o#o#o##oo####..#####o#o#o###o###o###o###o###o###o#o#ooooo#########................",
    ".........................####o#oooooooo######o##ooooo###.#####ooooo####o#o#o#o#o#o#o#o#o#o#o#ooooooooo########..............",
    ".........................###o##oooo#o#o#o#########o####..#####o#o#oo####o#######o###o###o###o###o#ooo#o########.............",
    "........................#####o#ooo#ooo#ooo########o####..######oooooo################o#o#o#o#o###o#oooooo#######............",
    "........................####o#ooooo#o#o#o#o###o#######....####o#oooooo####################o###o#####o#ooo#o######...........",
    "........................###o#oooooooooooooo##ooooo###.....#####ooooooo###################o#o#o#o#o##oooooooo#######.........",
    ".......................#####o##oo#o#o#o#o#####o#o####.....######o#ooooo#####################o###o#####o#ooo#o#######........",
    ".......................############ooo#ooo##oooooo###......#####oooooooo#####################o#o#o#o####oooooo#######.......",
    "......................########o#######o#o###ooo#o###.......#####o#ooooooo#########################o#######ooo#o#######......",
    "......................###o##oooooo######oo##ooooo###........#####oooooooo########################o#o#o####ooooooo#####......",
    ".....................#######o#o#o#o#o#######ooo#o###........######o#oooooo##########################o#######o#o#o######.....",
    ".....................####o##oo#ooo#ooo#o#####o#o###..........######oooooooo########################o#o#o#####o#ooo######....",
    ".....................###o#####o#o#o#o#o#o#o########...........######o#oooooo##########################o#######o#o#o######...",
    "....................#####o#####oooooooooooo########............#####oooooooooo#######################o#o#o#####ooooo#####...",
    "....................####o##oo#####o#o#o#o##########............#######o#oooooooo########################o#######o#o#o#####..",
    "...................####o#o#ooo#######o#ooo##ooo###..............#######oooooooooo######################o#o#o####oo#oo#####..",
    "...................###o#o#ooooo#o#######o###ooo####..............#######o#oooooooo########################o#######o#o######.",
    "..................#####o#oooooooooooo#######ooo###................#######oooooooooooo####################o#o######oooo#####.",
    "..................######o#ooo#o#o#o#o#############..................######o#oooooooooo######################o#####o#o#o####.",
    "..................###o#o#ooooo#ooo#ooo###oo######...................########oo#ooooooooo#################o#o#o#####ooo######",
    ".................#####o#o#ooo#o#o#o#o#o###o#o####...................##########o#oooooooooo################o###o###o#o#o#####",
    ".................####o#o##oooooooooooo###ooooo###..................####o#######oooooooooooooo##############o#o####ooooo#####",
    ".................###o#########o#o#o#o#####o#o####..................#####o#########o#oooooooooooo############o#####o#o#o#####",
    "................########oo######oo#o#o##oo#oo###...................####o#o#o#######ooooooooooooooooo#######o#o#####ooo#####.",
    "................####o###o#o#o#######o###ooo#o###...................###o#o###oo########o#oooooooooooooooooo####oo##o#o#o####.",
    "...............####o##oooooooooo########ooooo###...................###########o########ooooooooooooooooooooo#ooooooooo#####.",
    "...............#####o###o#o#o#o#o#o#####ooo#o###..................########o#####o#########o#ooooooooooooooooooooooo#o#####..",
    "...............####o####oo#ooo#ooo#ooo#####o###...................######oooooo##############oo#ooooooooooooooooooo#oo#####..",
    "..............####o#o#####o#o#o#o#o#o##########...................####o##oo#ooo#################o#ooooooooooooooo#o######...",
    "..............#####o#ooo#####oooooooo###o######..................####o#####oooooooo####o###########oooooooooooooo########...",
    "..............######o#ooo#######o#o#o###o######..................#######o#####o#o#o#o#####################o#o###########....",
    ".............####o#o#ooooo#oo######o##ooooo###...................####o#o#oo#####ooooooo#####o#########################......",
    ".............#####o#o#ooo#o#o#o#########oo####..................####o#o#o#ooo#####o#ooo#####o#o######################.......",
    ".............####o#ooooooooooooooo######o#####..................#####o#o#ooooooo#####oo#####oo#o#o#o###############.........",
    ".............###o###ooooo#o#o#o#o#############..................####o###o#ooooo#o###########o###o###############............",
    "............#####o#ooooooo#ooo#o#o###ooo#o###..................####o###o#ooooooooo#oo##o###o#o#o#o####......................",
    "............####o#o###o#o#o#o#o#o#o###o#o####..................###########ooooo#o#o#o#o###o#o#o#o#####......................",
    "............###o########oooooooo#o###ooooo###..................######oo#####ooooooooooo###oo#o#o#####.......................",
    "............########o#######o#o#o###ooo#o###..................######o#o#o#######o#o#o#######o###o####.......................",
    "............###o###ooo#o#######o#o##oo#oo###..................#######ooooooo#####o#oo####o#o#o#o####........................",
    "...........#######o#o#o#o#o#########ooo#o###..................####o#####ooo#ooo#####o###o#o#o#o#####........................",
    "...........####o##oooooooooooo######ooooo###..................###o#o#####oooooooo########o#o#o#####.........................",
    "...........#########o#o#o#o#o#o#o#####o####..................#######o#######o#o#o#o#####o###o######.........................",
    "...........####o#####o#ooo#ooo#oo######o###..................####o#o#o#oo#####oooooo###o#o#o#o####..........................",
    "...........###o#o#o#####o#o#o#o############.................####o#o#o#oooooo#####oo###o#o#o#o#####..........................",
    "...........####o#oooo######ooooo##ooo##o###.................#####o#o#o#ooooooo#######o#o#o#o#o###...........................",
    "...........#####o#ooooo#######o###o#o#####..................####o###o###ooo#o#o#o###########o####...........................",
    "...........####o#ooooooooo########ooo#####.................############ooo#ooo#oo##o#o#o#o#o####............................",
    "...........###o#o#ooooo#o#o#o#############.................###o##oo#####o#o#o#o###o###o#o#o#####............................",
    "...........####o#ooooooooooooo#o######o###................######oooooo#####oooo##o#o#o#o#o#o####............................",
    "...........#####o#ooooo#o#o#o#o###o#o####.................########o#o#o#################o######.............................",
    "...........####o#o#ooooooo#ooo###ooooo###................####o#####oooooooo######o#o#o#o#o#####.............................",
    "...........#####o#ooooooo#o#o#o###o#o#####..............####o#o#o####oo#ooo#o#####o###o#o#o###..............................",
    "...........####o#o#ooooooooooooo###o######.............####o#o#o#o######ooooooo##o#o#o#o#o####..............................",
    "...........#####o##oooooo#o#o#o#o##########...........######o###o###o#####o#o#o#####o###o####...............................",
    "............###o#o#ooooooo#ooo#ooo###o#o####........#####o#o#o#o#o#ooo#o#####oo##o#o#o#o#####...............................",
    "............####o#o#ooooo#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#########o#o#o#####................................",
    "............#####o#ooooooooooooooo#o#o#o#o#############o#o#o#o#ooooooooooooo###o#o#o#o#o####................................",
    "............####o###ooooooo#o#o#o#o#o###o###############o###o###o#o#o#o#o#######o###o######.................................",
    ".............####o#o#ooooooooo#ooo#o#o#o#o#o#o#####o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#####.................................",
    ".............#####o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#####..................................",
    ".............####o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o###...................................",
    "..............######o##oooooo#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#########o###o###o####...................................",
    "..............#####o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####....................................",
    "...............###o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#o####.....................................",
    "...............####o#o#o#ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####......................................",
    "................####o###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########o###o###o####.......................................",
    "................#####o#o#o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#o#####.......................................",
    ".................#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o###o###o#ooo#o#o#o#o#####........................................",
    "..................#####o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#ooo#o#o#o#o#####.........................................",
    "...................#####o###o#ooooooooooooooooooooo#o#o#o#o#o###o#o#o###o###o#####..........................................",
    "....................#####o#o#o#ooooooooooooooooooooooo#ooo#o#o#ooo#o#o#o#o#o#####...........................................",
    ".....................#####o#o#o#o#ooooooooooooooooooo#o#o#o#ooo#o#o#o#o#o#o#####............................................",
    "......................#####o#o#o#o#o#ooooooooooooooooo#o#ooo#o#o#o#o#o#o######..............................................",
    ".......................#####o###o###o###oooooooooo##o#o#o###o###o###o########...............................................",
    "........................#####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o######................................................",
    ".........................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.................................................",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########...................................................",
    "............................########o###o###o###o###o###o###o##########.....................................................",
    "..............................###########o#o#o#o#o#o#o#o#o###########.......................................................",
    "................................###################################.........................................................",
    "..................................##############################............................................................",
    ".....................................########################...............................................................",
    "..........................................##############...................................................................."
  ] };

  const key = { x: -9, y: -8, rows: [
    ".........#.........",
    ".....#########.....",
    "....###########....",
    "...####oooo#####...",
    "..####ooooooo####..",
    ".###oooooooooo####.",
    ".###ooo#ooo#ooo###.",
    ".###oooooooooo####.",
    "####o#ooo#ooo#o####",
    ".####o#ooo#o#o####.",
    ".###o#o#o#o#o#o###.",
    ".####o#o#o#o#o####.",
    "..####o#o#o#o####..",
    "...######o######...",
    "....###########....",
    ".....#########.....",
    ".........#........."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(sax);
    for(let i=0;i<4;i++){
      const a=i*6,press=pulse(t,a+3,a+6,a+10,a+14);
      const x=43-i*5-R(press*2),y=36+i*15+R(press*2);
      stretch(key,0,0,1-press*.24,1-press*.23,x,y);
    }
    return canvas;
  };
})();
return saxophone_mono;
}
]);
