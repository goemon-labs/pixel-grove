window.pixelBatch("131-mono",[
function(){
const chef_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chef = { x: -3, y: -5, rows: [
    "....................................##################......................................",
    "................................#########################...................................",
    ".............................###############################................................",
    "...........................##################################...............................",
    ".........................##############ooooooooooo#############.............................",
    ".......................############ooooooooooooooooooo##########............................",
    "......................##########ooooooooooooooooooooooooo########...........................",
    ".....................########oooooooooooooooooooooooooooooo#######..........................",
    "....................#######oooooooooooooooooooooooooooooooooo###############................",
    "...................#######oooooooooooooooooooooooooooooooooooo################..............",
    ".............###########ooooooooooooooooooooooooooooooooooooooo#################............",
    "..........#############ooooooooooooooooooooooooooooooooooooooooo#################...........",
    "........##############oooooooooooooooooooooooooooooooooooooooooooooooooo##########..........",
    ".......#############oooooooooooooooooooooooooooooooooooooooooooo#oooooooooo########.........",
    "......#############ooooooooooooooooooooooooooooooooooooooooooooo#oooooooooooo#######........",
    ".....########oooooo#ooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooo#o######.......",
    "....######oooooooo#o#oooooooooooooooooooooooooooooooooooooooooo#oooooooooooooooo######......",
    "...######oooooooooo##ooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooo#o######.....",
    "..######oooooooooo#o#ooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo######....",
    "..#####oooooooooooo#oooooooooooooooooooooooooooooooooooooooooo#oooooooooooooo#ooo#o#####....",
    ".#####oooooooooooo#o#oooooooooooooooooooooooooooooooooooooooo#oooooooooooooooooooooo#####...",
    ".#####ooooooooooooo##oooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooo#ooo######...",
    "#####ooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "#####oooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#####..",
    "#####ooooooooooooo#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oooooooooooooo##oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#oo#####.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo######.",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.",
    "#####oooooooooooooooooooooo#o#ooooooooooooo#ooooooooooooo#ooooooooooo#o#ooooooo#ooo#oo#####.",
    ".####ooooooooooooooooooooooo#ooooooooooooooo#ooooooooooo#ooooooooooooooooooooooooooooo#####.",
    ".#####ooooooooooooooooooooo#ooooooooooooo#o#ooooooooooo#o#ooooooooooo#ooooooo#ooo#ooo######.",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    ".######oooooooooooooooooooo#ooooooooooooo#o#ooooooooooo#o#ooooooooooo#ooooooooo#ooo#o#####..",
    "..#####ooooooooooooooooooooooooooooooooo#ooooooooooooooo#ooooooooooo#ooooooooooooooo######..",
    "..######ooooooooooooooooo#o#ooooooooooooo#ooooooooooooo#ooooooooooo#o#ooooooo#ooo#o######...",
    "...######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######....",
    "....######oooooo############################################################ooo#o######.....",
    ".....######oooo##############################################################oo#######......",
    "......###############################################################################.......",
    ".......#########oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########........",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    ".........######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o##...........",
    "..........######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o##...........",
    "..........####################################################################o##...........",
    "..........###################################################################oo###..........",
    ".........###################################################################oooo##..........",
    ".........####o#o#o#########o#oooooooooooo####ooo##ooooooooooooooo###ooo#oooooooo##..........",
    ".........#######o#####o#####o#ooo#ooooooo####ooo##ooooooooooooooo###ooo#oooooooo##..........",
    "..........#####o###ooooooo###oooooooooooo####ooo##oooooooooooooo#########ooooooo##..........",
    "..........########o###o#o#o###o#o#oooooo###########oooooooooooooo#######oooooooo##..........",
    "..........#######ooo##oo#ooo##ooooooooooo#########ooooooooooooooo#######oooooooo##..........",
    "..........########o#o###o#o###ooo#ooooooo#########ooooooooooooooo#######oooooooo##..........",
    "..........######ooooooo#ooooo##oooooooooo#########oooooooooooooooo#####oooooooo###..........",
    "..........########o#o#o#o#o#####o#oooooooo#ooo###ooooooooooooooooooo#oooooooooo##...........",
    "...........######ooo#ooo#ooo###oooooooooooo#####ooooooooooooooooooooooooooooooo##...........",
    "...........#######o#o#o#o#o#####o#oo#oo#ooooo#ooooooooooooooooooooooo#oo#ooooo###...........",
    "............#######ooooooo###o#o#ooo#oo#ooooooooooo#oooooooo#oooooooo#oo#ooooo##............",
    "............##########o###########o#oo#ooooooooooo###ooooo####oooooo#oo#ooooo###............",
    ".............##############o#o#o#oooooooooooooooooo##########oooooooooooooooo##.............",
    "..............######o###o###o###o##ooooooooooooooooo########oooooooooooooooo###.............",
    "..............#######o#o#o#o#o#o#o#oooooooooooooooooo######oooooooooooooooo###..............",
    "...............#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "...............########o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooo###.............",
    "..............###oo#####o###o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###............",
    "............####ooo########o#o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo###...........",
    "...........#####o#o#########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "..........###ooooooo###########o#o#o#o#o#o#o#o#ooooooooooooooooo####oooooooooooo###.........",
    "........####o#ooo#ooo###########o###o###o###o###o###o###o#######o###o#ooo#ooo#ooo###........",
    ".......####oooooooooo################o#o#o#o#o#o#o#o#o#########o####oooooooooooooo###.......",
    ".......###o#o#o#o#o#o#########################################o#####o#o#o#o#o#o#o#o###......",
    ".......##ooooooooooooo#################################o#o#o########oooooooooooooooo###.....",
    ".......###ooo#ooo#ooo#oooooooo##############o#o#o#o#o#o############oooooo#ooo#ooo#ooo###....",
    ".......##ooooooooooooooooooooooooooooo###########o#o#############ooooooooooooooooooooo###...",
    ".......###o#o#o#o#o#o#o#oooooooooooooooooooooo#################oooooooo#o#o#o#o#o#o#o#o###..",
    ".......##oooooooooooooooo#oooooooooooooooooooo###############ooooooooooooooooooooooooooo###.",
    ".......###ooo#ooo#ooo#ooo#oooooooooooooooooooo################ooooooooooo#ooo#ooo#ooo#ooo###",
    ".......##oooooooooooooooo#oooooooooooooooooooo################oooooooooooooooooooooooooooo##",
    ".......###o#o#o#o#o#o#o##ooooooooooooooooooooo#################oooooooo#o#o#o#o#o#o#o#o#o###",
    ".......##ooooooooooooooo#ooooooooooooooooooooo####oooo#########oooooooooooooooooooooooooo###",
    ".......###ooo#ooo#ooo#oo#ooooooooooooooooooooo##oooooooo########ooooooooo#ooo#ooo#ooo#oo###.",
    ".......##ooooooooooooooo#ooooooooooooooooooooo#ooooooooooo######oooooooooooooooooooooooo##..",
    ".......###o#o#o#o#o#o#o#oooooooooooooooooooooo#ooooooooooooo#####oooooo#o#o#o#o#o#o#o#o###..",
    "......###oooooooooooooo#ooooooooooooo###oooooo#oooooooo###oooo###ooooooooooooooooooooo###...",
    "......##o#ooo#ooo#ooo#o#oooooooooooo#####ooooo#ooooooo#####ooooo##ooooooo#ooo#ooo#ooo###....",
    "......##ooooooooooooooo#oooooooooooo#####ooooo#ooooooo#####oooooooooooooooooooooooooo##.....",
    "......##o#o#o#o#o#o#o#o#oooooooooooo#####oooo#oooooooo#####oooooooooooo#o#o#o#o#o#o####.....",
    "......##oooooooooooooo##ooooooooooooo###ooooo#ooooooooo###ooooooooooooooooooooooooo###......",
    "......##o#ooo#ooo#ooo##oooooooooooooooooooooo#ooooooooooooooooooooooooooooooo#ooo#o##.......",
    "......##oooooooooooooo#oooooooooooooooooooooo#oooooooooooooooooooooooooooooo#ooooo###.......",
    "......##o#o#o#o#o###o###ooooooooooooooooooooo#oooooooooooooooooooooooooooooo####o###........",
    "......##oooooo#########oooooooooooooooooooooo#oooooooooooooooooooooooooooooo#######.........",
    "......##o#ooo#####o#####ooooooooooooooooooooo#oooooooooooooooooooooooooooooo######..........",
    "......##ooo####ooooooo####ooooooooooooooooooo#oooooooooooooooooooooooooooooo##..............",
    "......##o#o###o#o#o#o#o###ooooooooooo###oooo#oooooooooo###oooooooooooooooooo##..............",
    "......##oo##ooooooooooooo##ooooooooo#####ooo#ooooooooo#####ooooooooooooooooo##..............",
    ".....###o###o#o#o#o#o#o#o##ooooooooo#####ooo#ooooooooo#####ooooooooooooooooo##..............",
    ".....##ooo##oo#oooooooooo##ooooooooo#####ooo#ooooooooo#####ooooooooooooooooo##..............",
    ".....#######o#o#o#o#o#o#o###ooooooooo###oooo#oooooooooo###oooooooooooooooooo##..............",
    "......######oooo#oooooooo##ooooooooooooooooo#ooooooooooooooooooooooooooooooo##..............",
    "........####o#o#o#o#o#o#o##ooooooooooooooooo#ooooooooooooooooooooooooooooooo##..............",
    "........####ooooooooooooo##ooooooooooooooooo#ooooooooooooooooooooooooooooooo##..............",
    "........######o#o#o#o#o###ooooooooooooooooo#ooooooooooooooooooooooooo#oooooo##..............",
    ".........######ooooooo####ooooooooooooooooo#oooooooooooooooooooooooooooooooo##..............",
    ".........#########o#####o#ooo#ooo#ooooooooo#ooooooooooooooooooooooooooooooo###..............",
    "..........#############oooooooooooooooooooo#ooooooooooooooooooooooooooooooo##...............",
    "............###ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###...............",
    ".............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###................",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.................",
    "...............####ooooooooooooooooooooooooooooooooooooooooooooooooooo#####.................",
    "................##########o#o#o#o#o#o###################o#o#o#o#o#o########.................",
    ".................########ooo#o#########################o#ooo###############.................",
    ".................#######o#o##################..#######o#o##################.................",
    ".................########o###################..########oo##################.................",
    ".................############################..############################.................",
    ".................############################..############################.................",
    ".................############################..############################.................",
    ".................#####oooooooooooooooooo#####..#####oooooooooooooooooo#####.................",
    ".................############################..############################.................",
    "..................##########################....##########################..................",
    "..................##########################....##########################..................",
    "...................########################......########################...................",
    "....................######################........######################....................",
    "......................##################............##################......................"
  ] };

  const pan = { x: 58, y: 60, rows: [
    "...........................................#........................",
    "................................#######################.............",
    "...........................#################################........",
    ".........................#####################################......",
    ".......................#########################################....",
    ".....................#######o###o###o###o###o###o###o###o#########..",
    "....................###############################################.",
    "....................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "...................#################################################",
    "....................####o###o###o###o###o###o###o###o###o###o######.",
    "....................#######################################oo######.",
    "..................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#######..",
    ".............###############ooo#####################ooooo#######....",
    "..........####################ooooooooo######oooooooo#########......",
    ".......###############################oooooooo###############.......",
    "....####################oo##################################........",
    "...################oooooo##################################.........",
    "..############oooooo######################################..........",
    ".##########oooo#########################################............",
    ".######################################################.............",
    ".####################################################...............",
    "###################################################.................",
    ".################################...############....................",
    ".#############################......................................",
    ".##########################.........................................",
    "..####################..............................................",
    "...###############..................................................",
    "....##########......................................................",
    ".......###.........................................................."
  ] };

  const fist = { x: 61, y: 68, rows: [
    "............#............",
    "........#########........",
    "......#############......",
    ".....#######o#######.....",
    "....####ooo#ooo#o####....",
    "...####ooo#oooo#oo####...",
    "..####ooo##oo#o#o#oo###..",
    ".####ooooo#oooo#oooo####.",
    ".###ooo#oo##ooo#ooo#o###.",
    ".###oooooo##oooo#oooo###.",
    ".###o#ooo#o#o#oo##ooo###.",
    "###oooooooo#oooo#ooooo###",
    ".###ooo#ooo#ooo##oo#o###.",
    ".###ooooooo#ooooooooo###.",
    ".###o#ooo#ooo#ooo#ooo###.",
    ".####ooooooooooooooo####.",
    "..###oo#ooo#ooo#ooo####..",
    "...####ooooooooooo####...",
    "....####o#ooo#ooo####....",
    ".....#######o#######.....",
    "......#############......",
    "........#########........",
    "............#............"
  ] };

  const cake = { x: 80, y: 51, rows: [
    ".....................#.....................",
    "............###################............",
    "........#############o#############........",
    "......#######o#o#ooooooooooooo#######......",
    "....####ooooooooooooooooooooooooooo####....",
    "...####o#ooooooooooooooooooooooooo#o####...",
    "..##ooooooooooooooooooooooooooooooooooo##..",
    ".##o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o##.",
    ".##ooooooooooooooooooooooooooooooooooooo##.",
    "###ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".##oooooooooo#o#o#oooooooooooooooooooooo##.",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    ".###ooooooooooooooooooooooooooooooooooo###.",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#######ooooooooooooooooooooooooooo#######.",
    "..#####o#####o#o#o#o#o#o#o#o#o#####o#####..",
    "...#####o#o##########o##########o#o#####...",
    "....#######o#o#o#o#o###o#o#o#o#o#######....",
    ".....#########o#o#o#o#o#o#o#o#########.....",
    ".......##############o##############.......",
    ".........#########################.........",
    ".............#################.............",
    ".....................#....................."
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

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const age=t-6;
    const h=age>=0 && age<16 ? age*(16-age)/2 : 0;
    paint(chef);
    rotate(pan,73,79,t<5||t>23 ? 0 : -.15*Math.cos((age+1)*Math.PI/9));
    spin(cake,101,62,h?age*Math.PI/16:0,0,-Math.round(h));
    paint(fist);
    return canvas;
  };
})();
return chef_mono;
},
function(){
const treant_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 170;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const oak = { x: -1, y: 3, rows: [
    ".........................................###########................................................",
    ".......................................###############..............................................",
    ".....................................##################.............................................",
    "....................................####################............................................",
    "...................................##########o#o################....................................",
    "..........###########........#############o#o#o#o#o###################..............................",
    "........###############..##############o#o#o#o#o#o#o#o####################..........................",
    ".......###############################o#o#o#o#o#o#o#o#######################........................",
    "......###############################o#o#o#o#o#ooo#o#o#########o###############.....................",
    ".....#########o#o#############o#####o#o#o#o#ooooo#o#o###############o############...................",
    "....#######o#o#o#o#o###############o#o#o#o#ooo#o#o#o###ooooooooo########o#########..................",
    "...#####o#o#o#o#o#o#o#o#######oo####o#o#o#ooo#o#o#o##########oooooooo#####o#########................",
    "...####o#o#o#o#o#o#o#o#o###oooo####o#o#ooo#o#o#o#o####oooooooo###ooooooo####oo#######...............",
    "...#####o#o#ooo#o#o#o#o#o###ooo###o#o#ooo#o#o#o#o#o###o#o#o#o#o#o###ooooooo###o#######..............",
    "...######o#o#ooooo#o#o#o#o###o###o#ooo#o#o#o#o#o#o#######o#ooo#ooo#o#ooooooo###oo######.............",
    "....######o#o#o#ooo#o#o#o#o#####o#ooo#o#o#o#o#o#o#####o#####o#o#o#o#o##ooooooo##o######.............",
    ".....######o#o#o#ooo#o#o#o#########o#o#o#o#o#o#####o#o#o#o#o#ooooooooo#ooooooo##ooo####.............",
    ".....#######o#o#o#o#ooo#o#o###########o#o#o#o#######o###o###o#o#o#o#o#o#ooooooo###o#####............",
    "......#####o#o#o#o#o#ooooo#o#####################o#o#o#o#o#o#o#ooo#ooo#ooooooo##oo#o####............",
    ".......#####o#o#o#o#o#o#ooo#o###o#o###############o###o#####o#o#o#o#o##ooooooo##o#o#####............",
    "........#####o#o#o#o#o#o#ooo#####ooooo###########o#######ooooooooooo#ooooooo###oooo####.............",
    ".........#######o#o#o#o#o#o####oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo###o#o######.............",
    "..........#######o#o#o#o######oooooo###ooo#ooo#ooo#ooo#ooo#ooo###oo###oo####oo#oo######.............",
    "...........###################oooooooooo##########o##########oooooooo#####o#o#o#######..............",
    "............#######################ooooooooooooooo#ooooooooooooo###########ooo###o###...............",
    ".............###########o#o#o#o##################o##################o#o#o#o#########................",
    "..............#####o#######ooo#ooo#o###########################ooo#ooo#oo########o###...............",
    ".................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################...............",
    ".................##o#####o#########ooooooooooooooooooooooooooooo#########o#######o###...............",
    ".................#####################################################################..............",
    ".................##o###############################################o#o#o#o#######o#####.............",
    ".................###########o#o#o#######o#ooo#o#####o#o#o#o#o#####o###o#############o##.............",
    ".................##o#####o#o#o#o#o#o#####o#o#o#######o#ooo#o#######o#ooo############o##.............",
    ".................#######o#o#o#o#o#o#o###############o#o#o#o#o#####o###o#############o##.............",
    ".................##o###o#o#o#o#o#o#o#o###############o#ooo#o#######o#######o#o#o########............",
    ".................#######o#o#ooo#o#o#o#o#####o#o#######ooo#o#######o#####o#o#o#o#o#o######...........",
    ".................########o#o#ooo#o#o#o#o#####o#o#o#####o#o#o#####o#####o#o#o#o#o#o#o######..........",
    ".................#######o#o#o#o#ooo#o#o#o###o#o#o#o####oo#o###########o#o#o#o#o#o#o#o#####..........",
    ".................########o#o#o#o#ooo#o#o#o###o#o#o#o#####o#o#########o#o#o#o#ooo#o#o######..........",
    ".................#########o#o#o#o#ooooo#o#o###o#o#o#o#####o#########o#o#o#o#ooo#o#o#######..........",
    ".................##########o#o#o#o#o#ooo#o#o###o#o#o#o#####o#######o#o#o#ooooo#o#o#o#####...........",
    "................############o#o#o#o#o#ooooo####oo#o#o#o###o#######o#o#o#ooo#o#o#o#o#####............",
    "................#######o#o###o#o#o#o#o#o#ooo###ooo#o#o#o#########o#o#ooooo#o#o#o#o######............",
    "................##############o#o#o#o#o#o#o###o#ooooo#o#o#######o#o#ooo#o#o#o#o#o######.............",
    "................#######o#o#o#####o#o#o#o#####o#o#o#ooo#o#o#######ooooo#o#o#o#o#o###o##..............",
    "................############################o#o#o#o#ooooo#######ooo#o#o#o#o#o#o#######..............",
    "................#######o#o#o#o#############o#o#o#o#o#o#ooo#######o#o#o#o#o#o#o#########.............",
    "................##############o#############o#o#o#o#o#o#o###########o#o#o#o############.............",
    "................#######o#o#o#o#o###############o#o#o#o#################################.............",
    "...............###############o##########oo###############o############################.............",
    "...............########o#o#o#o##########oooo#############o##########o#######ooo#########............",
    "...............###############o########oooooo######################oooooo###oooo########............",
    "...............########o#o#o#o#########oooooo###oooo#####o#########oooooo###oooo########............",
    "...............###############o#######ooooooo###ooooo#############ooooooo###ooooo######.............",
    "...........############o#o#o#o#########oooooo###oooo#####o#########oooooo###oooo#######.............",
    ".........#####################o########oooooo###oooo###############oooooo###oooo#######.............",
    "........###############o#o#o#o#o########ooooo###ooo######o##########ooooo###ooo#########............",
    ".......#######################o##########ooooooooo######o#o##########ooooooooo##########............",
    "......#######o#o#o#o#o#####o#o#o#############o#########o#o###############o#########o#o##............",
    ".....#########o###o###o#######o#######################o#o#o#####o#######################............",
    "....#######o#o#o#o#o#o#o#####o#o#####o###############o#o#o#######o###############o#o#o##............",
    "...#########o###o###o###o#####o#o#####o#o###########o#o#o#o#######o#####################............",
    "...######o#o#o#o#o#o#o#o#o#####o#######o#o#o#######o#o#o#o#o#####o#o#o#o#######o#o#o#o##............",
    "..########o###o###o###o###o###o#o#####o#o#o#o#######o#o#o#o#######o#####################............",
    "..#####o#o#o#o#o#o#o#o#o#o#o###o#######o#o#o#o#####o#o#o#o#o#####o#o#o#o#o#####o#o#o#o##............",
    ".#######o###o###o#######o###o###o#######o#o#o#####################o#####################............",
    ".######o#o#o#o#o#o#####o#o#o#####o#####o#o#o#o###oooooooooooooooo####o#o#o#######o#o#o##............",
    ".#####o###o###o#######o###o#####o#######o#o#o###########################################............",
    ".####o#########o#####o#o#o#o#o###o#####o#o#o#############################o#######o#o#o##............",
    ".###################o###o###o###o#######o#o#############################################............",
    ".####o#o###########o#o#o#o#o#o###o######oo#o#########o#o#o#o#o###########o#o#####o#o###.............",
    "######o###o#######o###o###o#####o#o#####o#o#o########oo#o#o#o######o#############o#####.............",
    "#####o#o#o#o#####o#o#o#o#o#o#o###o#######o#o#o#o#####ooo#o#o#o#####ooo#o#o#o#####ooo###.............",
    "########o###o###o###o###o###o###o#o#####ooo#o#o#######o#o#o#o#######o#############o###..............",
    ".####o#o#o#o#####o#o#o#o#o#o#o###o#######o#o#o#o#####ooo#o#o#o#####ooo#o#o#o#####oo###..............",
    ".#####o###o#######o###o###o#####o#o######oo#o#o#o#####o#o#o#o#o#####o#############o###..............",
    ".####o#o#o#o#####o#o#o#o#o#o#o###o#o#####ooo#o#o#######o#o#o#o#######o#o#o#o#######o##..............",
    ".#######o###o###o###o###o###o###o#o#######o#o#o#o#####ooo#o#o#o######o#############o##..............",
    ".######o#o#o#####o#o#o#o#o#o#####o#o#####ooo#o#o#######o#o#o#o#######o#o#o#o#######o###.............",
    ".#####o###o#######o###o###o#####o#o#######ooo#o#o#####ooo#o#o#o######oo############oo##.............",
    "..#####o#o#o#o###o#o#o#o#o#o###o#o#o#####o#o#o#o#######ooo#o#o#o#####ooo#o#o#o######o##.............",
    "..######o###o#######o###o#####o#o#o#######ooo#o#o#####o#o#o#o#o#######o#############o##.............",
    "...######o#o#o###o#o#o#o#o#####o#o#######o#o#o#o#######ooo#o#o#o#####ooo#o#o#o######o##.............",
    "...#######o#######o###o######oo#o#o#####o#ooo#o#o#####ooo#o#o#o######oo############oo##.............",
    "....#######o#o###o#o#o#o####oo#o#o#######ooo#o#o#######o#o#o#o#o#####o#o#o#o#o#o###o####............",
    ".....#######o#######o#######o#o#o#o#####o#o#o#o#o#####ooo#o#o#o#o####o#############o####............",
    "......#######o###o#o#o#####ooo#o#o#######ooo#o#o#######o#o#o#o#o#####o#o#o#o#o#o###o####............",
    ".......####################oo#o#o#o#####ooo#o#o#o#####ooo#o#o#o#o###oo############oo#####...........",
    "........#################o#o#o#o#o#######o#o#o#o######oo#o#o#o#o####o##o#o#o#o#o#oo######...........",
    ".........##################o##o#o#o#####ooo#o#o#o#####o#o#o#o#o#o###o#############o#######..........",
    "...........######o#####o#o#o#o#o#o#######o#o#o#o#o####oo#o#o#o#o#o##o##o#o#o#o#o#oo#######..........",
    "............##############o###o#o#######o#o#o#o#o####o##o#o#o#o#o##o#############o########..........",
    "...........####o#######o#ooo#o#o#o#####ooo#o#o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#########.........",
    "..........####################o#o#######o#o#o#o#o#######o#o#o#o#o#o########################.........",
    "..........###o#o#######o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#######o#o#o#o#o#o########........",
    ".........#####################o#o#######o#o#o#o#o#######o#o#o#o#o#o##########################.......",
    "........###o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#######o#o#o#o#o#o#########.......",
    ".......#######################o#o#######o#o#o#o#o#######o#o#o#o#o#o###########################......",
    "......###o#o#o#o#####o#o#o#o#o#o#o#####o#o#o#o#o#o#####o#o#o#o#o#o#ooo###o#o#o#o#o#o#o#####o###.....",
    ".....#########################o#o#####o#o#o#o#o#o#######o#o#o#o#o#o##oo########################.....",
    "....###o#o#o#o#######o#o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#o#o#o#o##oo#o#o#o#o#o#o#o##########....",
    "...###########################o#o#####o#o#o#o#o#o#######o#o#o#o#o#o#####o########################...",
    "..###o#o#o#o#o#####o#o#o#o#o#o#o#######o#o#o#o#o#o#####o#o#o#o#o#o#o#####ooo#o#o#o#o#o#######o####..",
    ".#############################o#o#####o#o#o#o#o#o#######o#o#o#####o#######oo######################..",
    ".##o#o#o#o#o#o#####o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#####o#o#o#########o###o#ooo#o#o#o#########o#o###.",
    ".#######################oooooo########o#o#o#o#o#o#o###o#o#o####..############oo#####################",
    "..#####o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o####.....######o#o#ooo#o#o###########o#o##",
    "....###########################..###o#o#o#o#o#o#o#o#o#o#o####.........#########oo######..###########",
    ".....####o#o#o#########..........##o#o#o#o#o#o#o#o#o#o#o####............#######o#o#o###.......#####.",
    "......#############.............####o#o#o#o#o#o#o#o#o#o####................############.............",
    ".......########.................###o#o#o#o#o#o#o#o#o#o####...................######o###.............",
    "...............................###o#o#o#o#o#o#o#o#o#o####.......................#######.............",
    "...............................##o#o#o#o#o#o#o#o#o#o####..........................####..............",
    "...............................#######o#o#o#o#o#o#o####.............................................",
    "................................#########o#o#o#o#o####..............................................",
    "....................................##########o#o####...............................................",
    "........................................############................................................",
    "............................................#######................................................."
  ] };

  const arm = { x: 65, y: 17, rows: [
    ".....................................#...............................",
    "..................................#######............................",
    "................................###########..........................",
    "...............................#############.........................",
    "..............................#####o#o#o#####........................",
    "..............................######o###o####........................",
    ".............................####o#o#o#o#o####...#########...........",
    ".....................#############o###o###o###.#############.........",
    "...................##############o#o#o#o#o#o#################........",
    "..................##############o###o###o###########o#o#######.......",
    ".................######o#o#o#######o#o#o#o#o#####o#o#o#o#o#####......",
    "................####o#o#o#o#o#o#######o###o###o#o#o#o#o#o#o#o###.....",
    "...............####o#o#o#o#o#o#o#####o#o#o###o#o#o#o#o#o#o#o#####....",
    "..............####o#o#o#o#o#o#o#o#######o###o#o#o#o#o#ooo#o#o####....",
    "..............#####o#o#ooo#o#o#o#o#####o###o#o#o#o#ooooo#o#o####.....",
    "...............#####o#o#ooo#o#o#o#o#######o#o#o#o#ooo#o#o#o####......",
    "................###o#o#o#o#ooo#o#o#o#######o#o#o#ooo#o#o#o#####......",
    "................####o#o#o#o#ooo#o#o#o#####o#o#ooo#o#o#o#o#####.......",
    ".................####o#o#o#o#ooooo#o#o###o#o#ooo#o#o#o#o#o###........",
    "..................####o#o#o#o#o#ooo#o###o#ooo#o#o#o#o#o#o###.........",
    "...................####o#o#o#o#o#oooo##o#ooo#o#o#o#o#o#o###..........",
    "....................####o#o#o#o#o#o#oo####o#o#o#o#o#o#####...........",
    ".....................####o#o#o#o#o#o#o#######o#o#o#o#####............",
    "......................######o#o#o#o#####################.............",
    ".......................################o#o####################.......",
    "........................##############o#o###o###################.....",
    ".........................##########o#ooo#o#o#o###################....",
    "............................######o##ooo##o###o#########o#o#######...",
    "...............................####ooooo#o#o#########o#o#o#o#o#####..",
    "...............................#####ooo#o#########o#o#o#o#o#o#o#o###.",
    "..............................###o#ooooo#####o###o#o#o#o#o#o#o#o#####",
    "..............................####o#ooo#########o#o#o#o#o#ooo#o#o####",
    "..............................###o#ooo#####o###o#o#o#o#ooooo#o#o####.",
    ".............................###o##ooo####o###o#o#o#o#ooo#o#o#o####..",
    ".............................####o#ooo###o#####o#o#o#ooo#o#o#o#####..",
    ".............................#####oooo########o#o#ooo#o#o#o#o#####...",
    ".............................####oooo##o#o###o#o#ooo#o#o#o#o#o###....",
    "............................####o#ooo#o#o###o#ooo#o#o#o#o#o#o###.....",
    "............................###o#ooooo#o###o#ooo#o#o#o#o#o#o###......",
    "............................#####ooo##o#######o#o#o#o#o#o#####.......",
    "...........................####o#ooo#o#o#o#######o#o#o#o#####........",
    ".........................########oooo#o#o#o#################.........",
    "........................#########ooo#o#o#o#o###############..........",
    "......................##########ooo###o###o###############...........",
    "....................#######o#o#ooooo#o#o#o#####..######..............",
    "..................######o###ooooooo#o#o#o#####.......................",
    "................#######o#o#ooooooo#o#o#o#####........................",
    "..............########o###ooooo###o###o######........................",
    ".............######o#o#o#ooooo###o#o#o######.........................",
    "...........#####o###o##oooooo#####o#o#######.........................",
    ".........######o#o#o#ooooooo#o#####o#######..........................",
    ".......#######o###o#ooooo#o###o############..........................",
    ".....######o#o#o#o#ooooo#o#o#o#o#o###o####...........................",
    "....########o###oooooo##o###o###o########............................",
    "...####o#o#o#o#ooooooo#o#o#o#o#o#o######.............................",
    "..####o###o###ooooo###o###o###o#######...............................",
    "..###o#o#o#o#o#ooo#o#o#o#o#o#o######.................................",
    ".###o###o###o###o###o###o###o#####...................................",
    ".####o#o#o#o#o#o#o#o#o#o#o######.....................................",
    ".#####o###o###o###o###o########......................................",
    "###o#o#o#o#o#o#o#o#o#o#######........................................",
    ".###o###o###o###o###o######..........................................",
    ".####o#o#o#o#o#o#o#######............................................",
    ".#####o###o###o########..............................................",
    "..###o#o#o#o#o#######................................................",
    "..######o###o#######.................................................",
    "...######o########...................................................",
    "....############.....................................................",
    "......########.......................................................",
    ".........##.........................................................."
  ] };

  const falling = { x: 98, y: 17, rows: [
    "............#########......",
    "..........#############....",
    "........######o#o#o#####...",
    ".......####o#o#o#o#o#o###..",
    "......####o#o#o#o#o#o#o###.",
    ".....####o#o#o#o#o#o#o#o###",
    "....####o#o#o#o#ooo#o#o####",
    "...####o#o#o#o#ooo#o#o####.",
    "...###o#o#o#ooooo#o#o#o##..",
    "..###o#o#o#ooo#o#o#o#o###..",
    ".###o#o#ooooo#o#o#o#o###...",
    ".##o#o#ooo#o#o#o#o#o###....",
    "####ooooo#o#o#o#o#o###.....",
    "###ooo#o#o#o#o#o#o###......",
    ".###o#o#o#o#o#o#o###.......",
    "..#####o#o#o#o#####........",
    "...###############.........",
    ".....############..........",
    "........######............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 25, 1, 1);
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

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    const up=Math.max(0,Math.sin(t*Math.PI/36));
    paint(oak);
    rotate(arm,74,77,.27-.61*up);
    if(t>=13&&t<=44){
      const age=t-13;
      spin(falling,110,26,age/6,Math.round(8*Math.sin(age/3)),2*age-6);
    }
    return canvas;
  };
})();
return treant_mono;
},
function(){
const otterhound_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wag = { x: 0, y: 34, rows: [
    "......########...........................",
    "....###########..........................",
    "...#############.........................",
    "..#####oooooo####........................",
    ".####ooooooooo####.......................",
    ".###ooooooooooo####......................",
    ".###oooooooooooo###......................",
    ".###ooooooooooo#####.....................",
    "####oooooooooooo####.....................",
    "####ooooooooooooo###.....................",
    "###oooooooooooooo###.....................",
    "####ooooooooooooo###.....................",
    "####ooooooooooooo###.....................",
    "####ooooooooooooo####....................",
    "###oooooooooooooo####....................",
    "###oooooooooooooo####....................",
    "####ooooooooooo##o###....................",
    "####ooooo#ooooo#o####....................",
    "###o#ooo###o###o######...................",
    "####o#o#o#o#o#o#o#o###...................",
    ".####o###o###o###o####...................",
    ".###o#o#o#o#o#o#o#o####..................",
    ".######oo##o###o###o###..................",
    ".###o#o#ooo#o#o#o#o#####.................",
    ".####o###o###o###o#################......",
    "..####o#ooo#o#o#o#o#o#################...",
    "..#####o##oo###o###o###################..",
    "..####o#o#ooo#o#o#o#o#o#o#o#o#o#o#######.",
    "...######o#o#o###o###o###o###o###o#######",
    "...###o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...####o###ooo#o###o###o###o###o###o#####",
    "....####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o####",
    "....#####o###o#ooo###o###o###o###o###o###",
    ".....###o#o#o#o#ooo#o#o#o#o#o#o#o#o#o####",
    ".....######o###o##oo###o###o###o###o#####",
    "......####o#o#o#o#ooo#o#o#o#o#o#o#o#o####",
    "......#######o###o###o###o###o###o#######",
    ".......#####o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "........#######o###o###o###o###o###o####.",
    ".........###o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".........####o###o###o###o###o###o######.",
    "..........####o#o#o#o#o#o#o#o#o#o#o#o###.",
    "...........####o###o###o###o###o###o####.",
    "............######o#o#o#o#o#o#o#o#o####..",
    ".............########o###o###o###o#####..",
    "..............######o#o#o#o#o#o#o#o####..",
    "................#######o###o###o###o###..",
    ".................#######o#o#o#o#o#o####..",
    "...................##########o###o#####..",
    ".....................#################...",
    ".......................##############....",
    "............................########....."
  ] };

  const dog = { x: 15, y: 0, rows: [
    ".........................................................###...........................................",
    ".................................................###################...................................",
    ".............................................###########################...............................",
    "...........................................###############################.............................",
    ".......................############.....##################o##################..........................",
    "....................############################oooooo#o#o#o#o#o#o#############......###...............",
    "..................############################o#ooooooooo#o#o#o#o#o#o#o#########.###########...........",
    "................#############################ooo#ooooooooooo#ooo#ooo#ooo######################.........",
    "...............###########################o#o#o#o#ooooooooooo#o#o#o#o#o#o#o####################........",
    ".............##############o#############o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o####################.......",
    "............############o#o###############o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#######o##########......",
    "............#########o#o#o#o#o#o#o#o#o#####o#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo###o#o#o#o#o######.....",
    "...........#########o###o###################o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#################.....",
    "..........#########o#o#o#o#o###o###o###o#####o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#####....",
    ".........#######o#o#o#o#o#o###################o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o###o###o###o#####...",
    "........#######o#o#o#o#o#o#ooo#o#o#o#o#o#o####oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo###o#o#o#o######...",
    "........########o###o###oooooo################o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o################..",
    ".......########o#o#o#oooooooo##o###o###o#######o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o#####..",
    "......########o#o#o#ooooooo###################o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o###o###o######..",
    "......#######o#o#o#ooooo#o#o#o#o#o#o#o#o#o###ooo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo###o#o#o######.",
    ".....#######o###o##oooo#o#####################o#o###o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o###############.",
    ".....######o#o#o#ooooo#o#o#o###o###o###o#####o###o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o###o#o#o#o####.",
    "....########o#o#ooooo#o#o#o###################o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####o#######.",
    "....#######o#o#ooooo#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o####.",
    "....########o###ooo#o###o###################o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o###o#o#o#############.",
    "...######o#o#o#ooo#o#o#o#o#o###o###o#######o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#####o#o#o###o#o#o####.",
    "...#######o#o#ooooo#o#o#o#o###############o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#######o#o#o###o########",
    "...######o#o#ooooo#o#o#o#o#o#o#o#o#o#o####oo#ooo#######o#ooooooooooooooo#ooo#o#########o#oo##o#o#o#####",
    "...#####o###o#ooo###o###o#################o#o#o#########o#ooooooooooooo#o#o#o#####ooo###o#o############",
    "..#######o#o#ooooo#o#o#o#o#o###o###o#####o#o#o###########ooooooooooooo#o#o#o#o####ooo##o#o#o###o#o####.",
    "..######o#o#o#ooo#o#o#o#o#o###############o#o######ooo####ooooooooooooo#o#o#o#####ooo###o#o###o#######.",
    "..#######o#o#ooo#o#o#o#o#o#o#o#o#o#o#####ooo#o#####ooo###ooooooooooooooo#ooo#############ooo###o#o####.",
    "..######o###ooooo###o###o#################o#o######ooo####ooooooooooooo#o#o#o###########o#o###########.",
    "..#####o#o#o#ooo#o#o#o#o#o#o###o###o#####o#o##############oooooooooooooo#o#o#o#########o#o#o###o#o####.",
    "..######o#o#ooooo#o#o#o#o#o###############o#o#############ooooooooooooooo#o#o###########o#o###o#######.",
    "..#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#####ooo#o###########ooooooooooooooooooo#o#########o#ooo###o######.",
    "..######o###ooooo###o###o#################o#o#############ooooooooooooooooo#o#o#ooo###o#o#o##########..",
    "..#####o#o#o#ooo#o#o#o#o#o#o###o###o#####o#o#o###########ooooooooooooooooooo#o#o#####o#o#o#o###o#####..",
    "..######o#o#ooooo#o#o#o#o#o###############o#o#o##ooo####o#ooooooooooooooooooo#o#o###o#o#o#o###o######..",
    "..#####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#######o#oooooooooooooooo#oooooo#ooo#ooo#ooo########...",
    "..######o###o#o#o###o###o#################o#o#o#o#o#o#o#ooooooooooooo#########ooo#o#o#o#o#o#########...",
    "..#####o#o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#o#o#o#oooooooooooo#############oooo#o#o#o#o#######....",
    "..######o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#oooooooooo####oooooo#####oooooooo#o#######.....",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#oooooooooooo#################ooooooooo#######.....",
    "..######o###o###o###o###o#################o#o#o#o#o#o#ooooooooooo#################oooooooooo#####......",
    "..#######o#o#o#o#o#o#o#o#o#o###o###o#######o#o#o#o#o#ooooooooooo###################ooooooooooo###......",
    "..######o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#ooooooooooo#################ooooooooooooo###.....",
    "..#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo#oooooooooooo#################oooooooooooooo###....",
    "...#######################################o#o#o#o#o#ooooooooooo#oo###############oooooo#ooooooooo##....",
    "...########o###o###o###o###o###o###o#####o#o#o#o#o#ooooooooooo###oo#############oooooo###oooooooo###...",
    "...#######################################o#o#o#o#ooooooooooooo#ooooo#########ooooooooo#oooooooooo##...",
    "...######o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#ooo#ooooooooooooooooooooooo###ooooooooooooooooooooooo###..",
    "....####################################o#o#o#o#ooooooooooo#oooooooooooo###oooooooooooooooooooooooo##..",
    "....#######o###o###o###o###o###o###o###o#o#o#o#ooooooooooo###ooooooooooo###oooooooooooooooooooooooo##..",
    ".....###################################o#o#o#ooooooooooooo#oooooooooooo####ooooooooooooooooooooooo##..",
    ".....########o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooooooooooooooooooooooo#######o#####ooooooooooooooooo###..",
    "......################################o#o#o#oooooooooooooooooooo##########ooooooo###oooooooooooooo##...",
    "......#########o###o###o###o###o#####o#o#o#ooooooooooooooooooo##########oooooooooooooooooooooooooo##...",
    ".......#############################o#o#ooooooooooooooooooooo########oooooooooooooooooooooooooooo###...",
    "........#########o#o#o#o#o#o#########ooo#ooooooooooooooooooooo###oooooooooooooooooooooooooooooooo##....",
    ".........#########################o###o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "..........#######################o#o#####o#o#o#o#oooooooooooooooooooooooooooooooooooooooooooooo###.....",
    "........######################o#o#o#o#####o#o#o#o#o#oooooooooooooooooooooooooooooooooooooooooo###......",
    ".......########o#o###########o#o#o#o#o#######ooo#ooo#ooooooooooooooooooooooooooooooooooooooo####.......",
    "......######o#o#o#o#o#o#o#o#o#o#########o#####o#o#o#o#o#o#oooooooooooooooooooooooooooooooo#####........",
    "......#####o#o#o#o#o#o#o#o#o#o#o###################o#o#o#o#o#ooooooooooooooooooooooooooo#####..........",
    ".....#####o#o#o#o#o#o#o#o#o#o#o###########################o####ooooooooooooooooooooooo#####............",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o###################################ooooooooooooooo#######..............",
    "...#######o#o#o#o#o#o#o#o#o#o#o########################################oooooooo########................",
    "...######o#o#o#o#o#o#o#o#o#o#o#o###################################################....................",
    "..######o#o#o#o#o#o#o#o#o#o#o#o###o###############################################.....................",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##############################################.....................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################.....................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########################################.....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#########################################.....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o########################################.....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o######################################....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###########################o#o#######....................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#####################o#o#o#o#o######....................",
    "#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#############o#####o#o#o#o#o#o#####....................",
    "######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o###o###o#o#o#o###o#o#o#o#o######....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o###o#oo##ooo###o#o#o#o#######....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o###o#ooo#####o###o#o##########....................",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o###ooooooo####oo###############....................",
    ".#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo####o#o###oooooo####o#########o######....................",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo###o###ooooooo#####o###ooooooo####.....................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo####o###ooo###o###o##oooooo###.......................",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###oo######o##oo##oooooo#o##.......................",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo###o#####o###o###ooooooo###.......................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo##oo####o#####o##oooooo#o##.......................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo###o#########o###ooooo#o###.......................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo###oooo#oooo###ooooo#o#o##.......................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo###o#o#o#o###ooooooo#o###.......................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooo#####o#####ooooooo#o#o##.......................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#########ooooooo#o#o###.......................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooooooooo#oooooooooo#o#o#o##.......................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo#o#o#o###.......................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooooo###o#o#o###......................",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#ooooooooooooooooooooo#############.....................",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#oooooooooooooooooo####o###########....................",
    "...###o#o#o#o#o#o#o#o#o#o#########o#########o#o#oooooooooooooooooooooooooooooo######...................",
    "...##o#o#o#o#o#o#o#o#o#o####ooooooooooooo####o#o#ooooooooooooooooooooooooooooooo#####..................",
    "...###o#o#o#o#o#o#o#o#o###ooooooooooooooooo###o#ooooooooooooooooooooooooooooooooo####..................",
    "...##o#o#o#o#o#o#o#o#o###ooooooooooooooooooo#o#o#o#o#ooooo#o#o#oooooooooooooooooo#####.................",
    "...###o#o#o#o#o###o#o#o##ooooooooooooooooooo##o#o#o#o#o#o#o#o#oooooo#ooooo#ooooooo####.................",
    "...##o#o#o##############ooooooo#ooooo#oooooooo#o#o#o#o#o#o#o#o#ooooo#ooooo#oooooo#####.................",
    "...###o#########o########oooooo#ooooo#oooooo##o#o#o#o#o###o#o#oooooo#ooooo#oooooo####..................",
    "...##o####ooooooooooooo###ooooo#ooooo#oooooo#o#o#o#############ooooo#ooooo#ooooo#####..................",
    "...#####ooooooooooooooooo##oooo#ooooo#ooooo###o#########o########ooo#ooooo#ooo######...................",
    "...####ooooooooooooooooooo##ooo#ooooo#ooo####o####ooooooooooooo########o###########....................",
    "..#####ooooooooooooooooooo########o#############ooooooooooooooooo#################.....................",
    "..####ooooooo#ooooo#ooooooo####################ooooooooooooooooooo###############......................",
    "..#####oooooo#ooooo#oooooo#####################ooooooooooooooooooo#############........................",
    "...####oooooo#ooooo#oooooo####################ooooooo#ooooo#ooooooo######..............................",
    "...#####ooooo#ooooo#ooooo#####...###......#####oooooo#ooooo#oooooo#####................................",
    "....######ooo#ooooo#ooo######..............####oooooo#ooooo#oooooo####.................................",
    ".....###########o###########...............#####ooooo#ooooo#ooooo#####.................................",
    "......#####################.................######ooo#ooooo#ooo######..................................",
    ".......###################...................###########o###########...................................",
    ".........###############......................#####################....................................",
    "...............###.............................###################.....................................",
    ".................................................###############.......................................",
    ".......................................................###............................................."
  ] };

  const roll = { x: 49, y: 49, rows: [
    "............###.........................................................",
    "........###########.....................................................",
    ".......#################................................................",
    ".....############################.......................................",
    "....#########o#####oooo########################.........................",
    "....######o##oooo####ooooooooooo####################....................",
    "...############oooo##oooooooooooooooo#########################..........",
    "..###############ooo##ooooooooooooooo#########ooooo####################.",
    "..#########oo#####oo###oooooooooooooo##o######ooooooooooooooo###########",
    ".#####o##oooooo###ooo##oooooooooooooo#########oooooooooooooooooooooooo##",
    ".####ooooooooooo###ooo##ooooooooooooo##o######ooooooooooooooooooooooo###",
    ".####oooo######o####oo##ooooooooooooo#########ooooooooooooooooooooooo###",
    ".####ooo########o###oo##ooooooooooooo##o######ooooooooooooooooooooooo###",
    ".####oo#############oo##ooooooooooooo#o#######ooooooooooooooooooooooo###",
    "#####o###ooooo######oo##ooooooooooooo#########ooooooooooooooooooooooo###",
    "####o####oooooo#####ooo##oooooooooooo#o#######ooooooooooooooooooooooo###",
    "########oooooo######oo##ooooooooooooo#########ooooooooooooooooooooooo###",
    ".#######oooo########oo##oooooooooooo##o#######ooooooooooooooooooooooo###",
    ".#######ooo#####o###oo##oooooooooooo#########oooooooooooooooooooooooo###",
    ".#######oooo###oo###oo##o#o#o#o#o#o###o#######o#o#o#o#o#o#o#o#o#o#o#o###",
    ".########oooooooo###oo###########ooo#########ooo#ooo#ooo#ooo#ooo#ooo####",
    ".########ooooooo###oo###o#o#o#o#######o#######o#o#o#o#o#o#o#o#o#o#o#o###",
    "..#################o###ooooooooooooo#o############ooooooooooooooooooo###",
    "..################oo##o#o#o#o#o#o#o###########o#o###########o#o#o#o#####",
    "...#############ooo##ooo#ooo#ooo#ooo#o#######ooo#ooo#ooo#oo########o####",
    "....######ooooooo#####o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###",
    "....#########o#####ooooooooooooooooo#o#######oooooooooooooooooooooooo###",
    ".....#############o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o###",
    ".......##################ooo#ooo#ooo#########ooo#ooo#ooo#ooo#ooo#ooo####",
    "........######################################o#o#o#o#o#o#o#o#o#o#o#o###",
    "............###........########################ooooooooooooooooooooooo##",
    "..................................##########################o#o#o#o#o###",
    "..............................................##########################",
    "..........................................................#############."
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

  function rotate(part, cx, cy, angle, dx = 0, dy = 0) {
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%32;
    rotate(wag,30,70,.34*Math.sin(t*Math.PI/4));
    paint(dog);
    rotate(roll,88,64,.07*Math.sin(t*Math.PI/8));
    return canvas;
  };
})();
return otterhound_mono;
},
function(){
const boomerang_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const wing = { x: 4, y: -1, rows: [
    ".............########.............................................................................................",
    ".........##################.......................................................................................",
    ".......#######################....................................................................................",
    ".....############o###############.................................................................................",
    "....######o#o#o#o#o#o#o#o###########..............................................................................",
    "...################o###o###o############..........................................................................",
    "..####o#o###############o#o#o#o###########........................................................................",
    "..###o#####################################.......................................................................",
    ".#####o#o#####################o#o#o#o########.....................................................................",
    ".######o########################################..................................................................",
    "####o#o#o#o#o#o#o#####################o###########................................................................",
    "#####o###o###o###o###o###############o#o############..............................................................",
    "####o#o#o#o#o#ooo#o#o#o#o#o#########ooooo###o#o#######............................................................",
    "###o###o###o#oooo##o###############o#o#o###############...........................................................",
    "####o#o#o#o#o#ooooo#o#o#o#o#o#o###oooooo####o#o#o#o######.........................................................",
    "#####o###o###o#oooooo##############ooo#######o#############.......................................................",
    "####ooooo#o#o#o#ooooooo#o#o#o####ooooo######ooo#o#o#o########.....................................................",
    "###o#o#o###o###o##ooooooo########o#o#o#####oooo################...................................................",
    "####o#ooo#o#o#o#o#o#ooooooo#o##oooooo###o#oooo######o#o#o########.................................................",
    "#####o#ooo###o########oooooo###ooo#o######ooo#####################................................................",
    ".###o#ooooo#o#o#o#o#o#o#oooo##ooooo###o#ooooo###########o#o#o#######..............................................",
    ".######o#o#o##############o##o#o#o######oooo##########################............................................",
    ".###o#o#ooooo#o#o#o#o#o#o####ooooo##o#ooooo#o#o#o###########o#o#o######...........................................",
    ".####o###o#oo###############oo#oo######ooo###############################.........................................",
    "..####o#o#ooo#o#o#o#o#o#o##ooooo####o#ooooo#o#o#o#o#o#########o#o#o#o######.......................................",
    "..#####o###o#o#############o#o#o######ooo###################################......................................",
    "...###o#o#o#ooooo#o#o#o###ooooo###o#ooooo#o#o#o#o#o#o#o#o#########o#o#o#######....................................",
    "...##########o#oo########o#ooo######ooo####ooo##################################..................................",
    "....####o#o#o#ooooo#o###ooooo###o#ooooo#o###ooooo#o#o#o#o#o#o#########o#o#o######.................................",
    ".....##########o#o#o###o#o#o#######ooo####oo##oooo#################################...............................",
    ".....#####o#o#o#oooo##oooooo##o#o#ooooo#ooooo##oooooo#o#o#o#o#o#########o#o#o#o#####..............................",
    "......#############o###ooo#######oooo####oooooo##oooooo###############################............................",
    ".......#####o#o#o#ooo##ooo####o#ooooo#o#oooooooo##ooooooo###o#o#o#o#########o#o#o######...........................",
    "........########################ooo#####oooooooooo##oooooo###############################.........................",
    ".........#####o#o#o#o######oo#ooooo#o#oooooooooooooo##ooo##oo#o#o#o#o#########o#o#o#o#####........................",
    "..........###############o#ooooooo#######oooooooooooo##oo#oooo##############################......................",
    "...........#####o#o#o#o#o#ooooooo#o#o#o#o#oooooooooo#oo###ooooooo#o#o#o#o#######o#o#o#o######.....................",
    ".............##############o#o#o############oooooooo##ooo#ooooooo######################o#######...................",
    "..............######o#o#o#o#ooooooo#o#o#o#o#ooooooooo##ooo##ooooooo#o#o#o#o#####o#o#o#o#o#o#####..................",
    "...............################ooo#oo#########oooooooo##oooo##oooooo#################o###o#######.................",
    "................######o#o#o#o#o#ooooooo#o#o#o#o#ooooooo#ooooo##oooooo#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "..................#################o#o#o#########ooooooo#oooooo##oooooo############o###o###o########..............",
    "....................######o#o#o#o#o#ooooooo#o#o#o#ooooooo#ooooooo##oooooo#o#o#o#o#o#o#o#o#o#o#o#######............",
    ".....................##################ooo#o########oooooooooooooo##ooo##########o###o###o###o#########...........",
    ".......................#######o#o#o#o#o#ooooooo#o#o#oooooooooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    "........................###################o#o#o######ooooooooooooooo##oo##o###oo##o###o###o###o###o######........",
    "..........................########o#o#o#o#ooooooo#o#o#o#ooooooooooooooo##oo#o#ooooo#o#o#o#o#o#o#o#o#o######.......",
    "............................#################o#ooo#######ooooooooooooooo#o###ooooooooo###o###o###o###o######......",
    "..............................######o#o#o#o#o#ooooooo#o#o#ooooooooooooooo#ooooo#ooooooo#o#o#o#o#o#o#o#o#o####.....",
    "................................#################o#o#o#################o##oooo#o##oooooo###o###o###o###o######....",
    "..................................######o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#ooooo#o#o#o#ooooooo#o#o#o#o#o#o#o#o####...",
    "...................................#################oo#oo############o##oooo#o###o###oooooo######o###o###o######..",
    ".....................................#######o#o#o#o#ooooooo#o#o#o#o#o#ooooo#o#o#o#o#o#oooo######o#o#o#o#o#o#o###..",
    ".......................................################o#o#########o#ooooo#o###o###o###o###########o###o###o#####.",
    ".........................................#######o#o#o#o#ooooo#o#o#o#ooooo#o#o#o#o#o#o#o###########o#o#o#o#o#o####.",
    "...........................................##############o#oo####o#oooo##o###o###o###o#####ooo#######o###o###o###.",
    "............................................######o#o#o#o#ooooo#o#ooooo#o#o#o#o#o#o#o#####ooooo#####o#o#o#o#o#####",
    "..............................................#################o#oooo##o###o###o###o#####ooooooo#######o###o######",
    "................................................######o#o#o#o#o#o#ooo#o#o#o#o#o#o#o####oooo###oooo####o#o#o#o#o###",
    ".................................................############o###o###o###o###o###o####oooo#####oooo######o###o####",
    "...................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o####oooo#######oooo####o#o#o#o###",
    "....................................................###########o###o###o###o#######oooo##########oooo######o######",
    "...................................................#####o#o#o#o#o#o#o#o#o#o#o#o#o####ooo########oooo####o#o#o#o###",
    ".................................................########o###o###o###o###o###o###o####ooo######oooo######o###o####",
    "................................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####ooo####oooo####o#o#o#o#####",
    "..............................................#########o###o###o#######o###o###o###o####ooo##oooo######o###o#####.",
    "............................................######o#o#o#o#ooooo#o#####o#o#o#o#o#o#o#o####ooooooo####o#o#o#o#o####.",
    "...........................................######o###o###o#ooo###o#######o###o###o###o####ooooo######o###o#######.",
    ".........................................#######o#o#o#o#ooooo#o#o#o#######o#o#o#o#o#o#o####ooo####o#o#o#o#o#o###..",
    ".......................................########o###o###o#o#o###o###o#######o###o###o###o###########o###o###o####..",
    ".....................................#######o#o#o#o#ooooooo#o#o#o#o#o#o#######o#o#o#o#o#o#######o#o#o#o#o#o####...",
    "...................................##########o###o##oo#ooo###o###o###o###########o###o###o###########o###o####....",
    "..................................######o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#o#########o#o#o####.....",
    "................................#######o###o###o#o#o#o#o###o###o###o###o###o#######o###############o###o#####.....",
    "..............................######o#o#o#o#o#ooooooo#o#o#ooooooooooooooooo#o#o#################o#o#o#o#####......",
    "............................#########o###o###o#ooo###o###ooooooooooooooo##o##o###############o###o###o#####.......",
    "..........................########o#o#o#o#ooooooo#o#o#o#ooooooooooooooo##oo#o#o#o#####o#o#o#o#o#o#o#o#####........",
    "........................#######o###o###o###o#o#o###o##ooooooooooooooo##oo##o###o###o###o###o###o###o#####.........",
    ".......................#######o#o#o#o#o#ooooooo#o#o#oooooooooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#####..........",
    ".....................########o###o###o#ooo#o#o###o##oooooooooooooo##ooo##o###o###o###o###o###o###o#####...........",
    "....................######o#o#o#o#o#ooooooo#o#o#o#ooooooo#ooooooo##oooooo#o#o#o#o#o#o#o#o#o#o#o#######............",
    "..................#########o###o###o#o#o###o###o#ooooooo##ooooo##ooooooo###o###o###o###o###o########..............",
    "................######o#o#o#o#o#ooooooo#o#o#o#o#ooooooo##oooo##oooooo#o#o#o#o#o#o#o#o#o#o#o#o######...............",
    "...............######o###o###o#ooo#ooo###o###oooooooooo#oooo##oooooo#o###o###o###o###o###o#######.................",
    "..............######o#o#o#o#ooooooo#o#o#o#o#oooooooooo#ooo##ooooooo#o#o#o#o#####o#o#o#o#o#o#####..................",
    ".............######o###o###o#o#o###o###o###oooooooooo#ooo#ooooooo##o###o###########o###o#######...................",
    "...........#####o#o#o#o#o#ooooooo#o#o#o#o#oooooooooo#oo###ooooooo#o#o#o#o#######o#o#o#o######.....................",
    "..........#######o###o###o#ooooooo###o###oooooooooooo##oo#oooo###o###o###########o###o######......................",
    ".........#####o#o#o#o######oo#ooooo#o#oooooooooooooo##ooo#ooo#o#o#o#o#########o#o#o#o#####........................",
    "........#######o###o###########ooooo###ooooooooooo##oooooo#o###o###o###########o#########.........................",
    ".......#####o#o#o#ooo##ooo####o#ooooo#o#oooooooo##ooooooo###o#o#o#o#########o#o#o######...........................",
    "......#######o###o#o###ooo#######ooooo###oooooo##oooooo##o###o###o###########o########............................",
    ".....#####o#o#o#oooo##oooooo##o#o#ooooo#ooooo##oooooo#o#o#o#o#o#########o#o#o#o#####..............................",
    ".....######o###o#o#o###o#o#o###o###ooo#o##oo##oooo#o###o###o###########o###o#######...............................",
    "....####o#o#o#ooooo#o###ooooo###o#ooooo#o###ooooo#o#o#o#o#o#o#########o#o#o######.................................",
    "...######o###o#ooo###o###o#ooo###o##ooo####ooo###o###o###o###########o###o######..................................",
    "...###o#o#o#ooooo#o#o#o###ooooo###o#ooooo#o#o#o#o#o#o#o#o#########o#o#o#######....................................",
    "..#####o###o#o#o###o###o###o#o#o###o##ooo##o###o###o###############o########......................................",
    "..####o#o#ooo#o#o#o#o#o#o##ooooo####o#ooooo#o#o#o#o#o#########o#o#o#o######.......................................",
    ".####o###o#ooo###o###o######oo#oo####o#ooo###o###o###########o###o#######.........................................",
    ".###o#o#ooooo#o#o#o#o#o#o####ooooo##o#ooooo#o#o#o###########o#o#o######...........................................",
    ".######o#o#o###o###o###o##o##o#o#o#####ooooo###o###########o###o######............................................",
    ".###o#ooooo#o#o#o#o#o#o#oooo##ooooo###o#ooooo###########o#o#o#######..............................................",
    "#####o#ooo###o###o###ooooooo###ooo#o#####oooo############o########................................................",
    "####o#ooo#o#o#o#o#o#ooooooo#o##oooooo###o#oooo######o#o#o########.................................................",
    "###o#o#o###o###o##ooooooo##o#####o#o#o#####oooo####o###o#######...................................................",
    "####ooooo#o#o#o#ooooooo#o#o#o####ooooo######ooo#o#o#o########.....................................................",
    "#####o###o###o#ooooooo###o###o#####ooo#######o###o#########.......................................................",
    "####o#o#o#o#o#ooooo#o#o#o#o#o#o###oooooo####o#o#o#o######.........................................................",
    "###o###o###o#oooo##o###o###o#######o#o#o###o###o#######...........................................................",
    "####o#o#o#o#o#ooo#o#o#o#o#o#########ooooo###o#o#######............................................................",
    "#####o###o###o###o###o###############o#o############..............................................................",
    "####o#o#o#o#o#o#o#####################o###########................................................................",
    ".######o###########################o############..................................................................",
    ".#####o#o#####################o#o#o#o########.....................................................................",
    "..###o#######################o###o#########.......................................................................",
    "..####o#o###############o#o#o#o###########........................................................................",
    "...################o###o###o############..........................................................................",
    "....######o#o#o#o#o#o#o#o###########..............................................................................",
    ".....############o###############.................................................................................",
    ".......#######################....................................................................................",
    ".........##################.......................................................................................",
    ".............########............................................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 29, y + 22, 1, 1);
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

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%36;
    const progress=Math.max(0,Math.min(1,(t-4)/25));
    spin(wing,49,60,4*Math.PI*progress);
    return canvas;
  };
})();
return boomerang_mono;
},
function(){
const pear_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const pear = { x: -2, y: -5, rows: [
    "...............................................................###...........................................................",
    "............................................................#########........................................................",
    "...........................................................###########.......................................................",
    "..........................................................#############......................................................",
    "..........................................................######o######......................................................",
    "..........................................................##############.....................................................",
    ".........................................................#####o#o#o#####.....................................................",
    ".........................................................######oo##o#####....................................................",
    ".........................................................#####o#ooo#######...................................................",
    "........................................######...........########o########...................................................",
    ".................................####################.....####o#o#o#o######..................................................",
    "..............................##########################..#####o##oo########.................................................",
    "...........................#####################################o#ooo#o######................................................",
    ".........................###########################################o#########...............................................",
    ".......................###############o#o#o#o#o#o###############o#o#ooo#o#####...............................................",
    ".....................############o#o#o#o#o#o#o#o#o#o#o#############o#ooo#######..............................................",
    "....................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o######..............................................",
    "..................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################.............................................",
    ".................#########o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#######o#o#o#o#####.............................................",
    "................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#########o###o#####............................................",
    "..............########o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#####o#o#o######............................................",
    ".............########o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o##oooo####################.....................................",
    "............########o#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#o#o#ooooooooooooo#o#o#o#o##############..................................",
    "...........########o#o#o#o#ooo#o#o#o#ooo#o#o#o#ooo#ooooooooooooooooo###o###o#####o#o#o#######................................",
    "..........######o#o#o#o#o#ooo#o#o#o#ooo#o#o#ooooooooooooooooooooo#######o#o#o###ooooooooo#####...............................",
    ".........######o#o#o#o#o#ooo#o#o#o#ooooooooooooooooooooooo#######################o#o#o#o#o#o###..............................",
    "........######o#o#o#o#o#ooo#o#o#ooooooooooooooooooo#o###o###o###o###o###o#o#o###ooo#ooo#o#o#o###.............................",
    ".......######o#o#o#o#o#ooo#o#ooooooo#oooooooo####o#################o###o###o#####o#o#o#o#o#o#o###............................",
    "......######o#o#o#o#o#ooo#ooooooooooooo#o#o#o#o#o#ooo#o#o#o#o#o###oooo##o#o#o#o##oooooooo#o#o#o###...........................",
    "......#####o#o#o#o#o#ooo#oooooooo####o###############o###########o#ooo###########o#o#o#o#o#o#o#o##...........................",
    ".....#####o#o#o#o#o#o#ooooooooo#o###o##oo###o###o###ooo#o###o###oooooo##o#o#o#o##oo#ooo#o#o#o#o####..........................",
    "....#######o#o#o#o#ooooooo#o#############o#############o#######ooooooo#####o#####o###o#o#o#o#o#o###..........................",
    "...#######o#o#o#ooooooooo#ooo#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o###ooooooooo###o#o###o#####ooo#o#o#o#o##..........................",
    "..#######o###oooooooooo######o#############o#################oooo##ooo###############o#o#o#o#o#o####.........................",
    "..######o##oooooooo#o###o###ooo#o###o###o###o###o###o###o###oooo######o#############ooo#o#o#o#o#o###.........................",
    ".########oooooooo##############o###########################o#oooo##################o#o#o#o#o#o#o#o##.........................",
    "######o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooooo############oooooooooo#o#o#o#o###.........................",
    "#########oo##############################################o#o#ooooo#o#########o#o#o#o#o#o#o#o#o#o#o###........................",
    "################o###o###o###o###o###o###o###o###########ooo#ooooooo#ooo#####ooo#ooo#ooo#o#o#o#o#o#o##........................",
    "#######################################################ooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###........................",
    ".#####################################################ooooooooooooooooooooooooooooooooooo#o#o#o#o#o###.......................",
    "..#####################################################ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.......................",
    "...##################################################oooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###.......................",
    "......................##########################..###ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......................",
    "..................................................##ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o##......................",
    ".................................................###oo#ooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###......................",
    ".................................................##oooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o###.....................",
    "................................................###ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o##.....................",
    "................................................##ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o####....................",
    "...............................................####ooo#ooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###....................",
    "...............................................##oooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o###...................",
    "..............................................###ooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###..................",
    "..............................................##ooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o##..................",
    ".............................................###oo#ooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.................",
    "............................................###oooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o####................",
    "............................................##oooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "...........................................###ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o####..............",
    "..........................................###o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..............",
    "..........................................##ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###.............",
    ".........................................###oooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####............",
    "........................................###oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###...........",
    "........................................###ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    ".......................................###ooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "......................................###ooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####........",
    ".....................................###ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "....................................###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########......",
    "....................................##ooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##......",
    "...................................###oooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.....",
    "...................................##oooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    "..................................###o#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....",
    ".................................###ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##....",
    ".................................##ooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...",
    "................................###oooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "................................###ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..",
    "................................##o#ooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##..",
    "...............................####ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###..",
    "...............................###o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..............................###o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    "..............................##o#o#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    "..............................###o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####.",
    "..............................##o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".............................####o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################",
    ".............................###o#o#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    ".............................##o#o#ooooooooo#ooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####",
    ".............................###o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    ".............................##o#o#ooooooooo#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################",
    "............................####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "............................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####",
    "............................##o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################",
    "............................##o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####",
    "............................##o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "............................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#################",
    "............................##o#o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##",
    "............................###o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#####",
    ".............................###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".............................##o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################.",
    ".............................###o#o#o#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".............................##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o####.",
    ".............................###o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##..",
    ".............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############..",
    "..............................##o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "..............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o##...",
    "..............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...............................##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....",
    "...............................###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "................................###o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o####.....",
    "................................####o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##......",
    ".................................##o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########......",
    ".................................###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.......",
    "..................................###o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####........",
    "...................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "....................................################################################################################.........",
    "....................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".....................................######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...........",
    "......................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............",
    ".......................................#########################################################################.............",
    "........................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".........................................######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o######...............",
    "...........................................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.................",
    "............................................###############################################################..................",
    "..............................................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....................",
    "................................................#######o###o###o###o###o###########o###o###o###o########.....................",
    "..................................................##########o#o#o#o#o#################o#o#o#o#########.......................",
    ".....................................................#######################....###################..........................",
    "..........................................................#############.............###########.............................."
  ] };

  const dew = { x: 0, y: 0, rows: [
    ".........###.........",
    "........#####........",
    "........#####........",
    ".......###o###.......",
    ".......##o#o##.......",
    "......####o####......",
    "......###o#o###......",
    ".....###o#o#o###.....",
    ".....##o#o#o#o##.....",
    "....####o#o#o####....",
    "...####o#o#o#o###....",
    "...###o#o#o#o#o###...",
    "..###o#o#ooo#o#o##...",
    "..##o#o#ooooo#o####..",
    ".####o#ooooo#o#o###..",
    ".###o#ooooo#o#o#o###.",
    "###o#ooooo#o#o#o#o###",
    "##o#ooooo#o#o#o#o#o##",
    "###o#ooo#o#o#o#o#o###",
    "##o#ooooo#o#o#o#o#o##",
    "###ooooo#o#o#o#o#o###",
    "##o#ooo#o#o#o#o#o#o##",
    "###o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o##",
    ".##o#o#o#o#o#o#o#o###",
    ".###o#o#o#o#o#o#o###.",
    "..#####o#o#o#o#o####.",
    "...#####o#o#o#o####..",
    ".....#############...",
    ".......#########....."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    paint(pear);
    if(t<36){
      const rows=Math.min(dew.rows.length,8+Math.floor(t*1.1));
      const fall=Math.round(Math.max(0,t-22)**2/3);
      for(let j=0;j<rows;j++){
        const row=dew.rows[dew.rows.length-rows+j];
        for(let i=0;i<row.length;i++) dot(dew.x+i,32+j+fall,row[i]);
      }
    }
    return canvas;
  };
})();
return pear_mono;
},
function(){
const submarine_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 166;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const periscope = { x: 54, y: -2, rows: [
    ".............################################.......",
    ".........#####################################......",
    ".......########################################.....",
    "......##########################################....",
    ".....##########o#o#o#o#o#o#o#o###################...",
    "....#######oo#ooo#ooo#ooo#ooo#o###################..",
    "...######o#o#ooooooooooooooooo#########o#o#########.",
    "..######o#o#ooooooooooooooooooo########oooo########.",
    "..#####o#o#ooooooooooooooooooo#########o#o#########.",
    ".#####ooo#ooo#ooo#ooo#ooo#ooo#o########oooo###o####.",
    ".######o#ooo#o#o#o#o#o#o#o#o#o#########o#o##########",
    ".#####o#ooo#o#o#o#o#o#o#o#o#o#o########oooo###o#####",
    ".####o#ooo#o#o#o#o#o#o#o#o#o#o#########o#o##########",
    "######ooo#ooo#ooo#ooo#ooo#ooo#o########oooo###o####.",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#########o#o#########.",
    "####o#ooo#o#o#o#o#o#o#o#o#o#o#o########oooo########.",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o#########o#o#########.",
    "####o#ooo#ooo#ooo#ooo#ooo#ooo#o###################..",
    "#####ooooo#o#o#o#o#o#o#o#o#o#o###################...",
    "####o#ooo#o#o#o#o#o#############################....",
    "#####ooooo#o#o#o#o#############################.....",
    "####o#ooo#ooo#ooo#o###########################......",
    "#####ooooo#o#o#o#o###########################.......",
    "####o#ooo#o#o#o#o#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#######################.............................",
    "#######################.............................",
    "#######################.............................",
    "####o#o#o#o#o#o#o#o####.............................",
    "#######################.............................",
    "####o#o#o#o#o#o#o#o####.............................",
    "#######################.............................",
    "######o#o#o#o#o#o######.............................",
    "#######################.............................",
    "#######################.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#o#o#o#o#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#o#o#o#o#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#o#o#o#o#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#####ooooo#o#o#o#o#####.............................",
    "####o#ooo#o#o#o#o#o####.............................",
    "#####o#o#o#o#o#o#o#####.............................",
    "####o#ooo#ooo#ooo#o####.............................",
    "#####o#o#o#o#o#o#o#####.............................",
    "####o#o#o#o#o#o#o#o####.............................",
    "#####o#o#o#o#o#o#o#####.............................",
    "######ooo#ooo#ooo######.............................",
    ".####o#o#o#o#o#o#o####..............................",
    ".#####o#o#o#o#o#o#####..............................",
    ".######o#o#o#o#o######..............................",
    ".######oo#ooo#oo######..............................",
    "..#######o#o#o#######...............................",
    "...#################................................",
    "....###############.................................",
    ".....#############..................................",
    "......###########...................................",
    "..........###......................................."
  ] };

  const hull = { x: 7, y: 32, rows: [
    ".........................................#######################################......................................",
    ".......................................###########################################....................................",
    ".....................................###############################################..................................",
    "....................................#################################################.................................",
    "...................................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######................................",
    "..................................######oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######...............................",
    "..................................######o#ooooooooooooooooooooooooooooooooooo#o#o######...............................",
    "............###..................#####ooooooooooooooooooooooooooooooooooooooooooooo#####..............................",
    "...........######................#####o#o#ooooooooooooooooooooooooooooooooooo#o#o#o#####..............................",
    "...........##o#####.............#####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.............................",
    "...........###o######...........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "...........##o#o#o####..........####ooooooooooooooooooooooooooooooooooooooooooooooooo####.............................",
    "...........#####o#######........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.............................",
    "............###o#o#o######......####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####.............................",
    "............##o###o###o#####....####o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o####.............................",
    "............###o#o#o#o#o######..####ooooooooooooooo###########################ooooooo####.............................",
    "............####o###o###o######.####o#o#o#o#o###################o###################o######...........................",
    ".............##o#o#o#o#o#o#o########oo#ooo##########ooooooooooooooooooooooooo#################........................",
    ".............#####o###o###o#########o#o#######o#ooooooooooooooooooooooooooooooooooo#############......................",
    ".............##o#o#o#o#o#o#o#o#o##########ooooooooooooooooooooooooooooooooooooooooooooo###########....................",
    ".............###o###o###o###o###o######oo#ooooooooooooooooooooooo#ooo#ooooooooooooooooooo###########..................",
    "..............###o#o#o#o#o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########................",
    "..............####o###o###o#######o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooo#########..............",
    "..............###o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########.............",
    "..............######o###o#####ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo#######............",
    "...............##o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########..........",
    "...............###o###o#####ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo#######.........",
    "...............##o#o#o####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######........",
    "...............#####o###o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo######.......",
    "................###o###oooooooo#########oooooooooooooooooooo#########oooooooooooooooooooo#########oooooo#o######......",
    "................##o###o#ooo#o#############o#ooo#ooo#ooo#oo######o#######ooo#ooo#ooo#ooo#############ooo#o#o#####......",
    "................#####oooooo####o#oo##ooo####oooooooooooo#####ooo#ooo#####oooooooooooo####ooo##oo#o####oo#o#o#####.....",
    "...............#####o#ooo#####o#########o#####ooo#ooo#o###o###########o###ooo#ooo#oo####o#########o####oo###o#####....",
    "..............#####oooooo###o#################oooooooo###o#############o###oooooooo#################o####o#o#o#####...",
    "..............######ooo#o##########o##########o#ooo#oo##o#######o#######o###ooo#ooo##########o##########o#o#o######...",
    ".............#####oooooo##o#######ooo##########oooooo##o#######ooo#######o##oooooo##########ooo#######o##o#o#o######..",
    "....##############o#o#o###o######oooo#######o###o#o#o#########oooo##########o#o#o###o######oooo#######o#####o#######..",
    "..###############o#ooo###o######oooo#########o##oo#o#########oooo############o#oo##o######oooo#########o###o#o#o####..",
    ".#################o#o#o########oooo###o#########o#o###o#####oooo###o######o###o#o########oooo###o#########o#o#o######.",
    ".###############ooooooo##o#####ooo###o#######o##oooo##o#####ooo###o#######o##oooo##o#####ooo###o#######o###o#o#o#####.",
    "######o#o#o#o###o#o#o#o#######ooo###o###########o#o###o####ooo###o########o###o#o#######ooo###o#############o###o####.",
    "#####o#o#o#o#o##oo#ooo##o####ooo###o#############o###o####ooo###o##########o###o#######ooo###o##########o##o#o#o#####.",
    "####o#o#o#o#o###o#o#o#o#####ooo###o#############o#o###o##ooo###o##########o###o#o#####ooo###o#############o#o#o#o####.",
    "#####o#o#o#o#o##ooooooo##o###o###o########o##o##oooo##o###o###o########o##o##oooo##o###o###o###########o###o#o#o######",
    "####o#o#o#o#o###o#o#o#o#########################o#o###o###############o###o###o#o###########################o###o#####",
    "#####o#o#o#o#o##oo#ooo###o###################o##oo#o#################o#######o#oo##o###################o###o#o#o######",
    "####o#o#o#o#o###o#o#o#o###o###########o#####o###o#o#o###############o#######o#o#o###o###########o#####o###o#o#o#o####.",
    "#####o#o#o#o#o##oooooooo##o##########oo########oooooo##o##########oo#####o##oooooo#############o######o##o#o#o#o#####.",
    "####o#o#o#o#o###o#o#o#o#o###########o#########o#o#o#o###o#########o#####o###o#o#o#o###########o#########o###o###o####.",
    "#####o#o#o#o#o##oo#ooo#oo###o##################ooo#ooo###o#############o###ooo#ooo##################o####o#o#o#o#####.",
    "######o#o#o#o#o###o#o#o#o#####o#########o#####o#o#o#o#o###o###########o###o#o#o#o#o#####o#########o#####o#o#o#o######.",
    ".################oooooooooo####o#oo##ooo####oooooooooooo#####ooo#ooo#####oooooooooooo####ooo##oo#o####oo#o#o#o#o####..",
    ".#################o#o#o#o#o#o#############o#o#o#o#o#o#o#o#######o#######o#o#o#o#o#o#o#o#############o#o#o###o#######..",
    "..#################ooo#ooo#ooo##########oo#ooo#ooo#ooo#ooo#o#########o#ooo#ooo#ooo#ooo#oo##########ooo#o#o#o#o######..",
    "....################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "..............#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#####...",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#####....",
    "................#####o#oo##ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#####.....",
    ".................#####o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".................##o###oo#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######......",
    ".................###o###o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.......",
    ".................##o#o#####oo##########ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo########........",
    ".................#####o#####o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.........",
    ".................##o#o#o#####o#o#o###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########..........",
    ".................###o###o#######o###o###############o###o###o###o###o###o###o###o###o###o#################............",
    ".................##o#o#o#o#o#####o#o#o#o#################o#o#o#o#o#o#o#o#o#o#o#o#o#o#####################.............",
    ".................#####o###o#######o#o#o#o#o#############################################################..............",
    ".................##o#o#o#o#o#o#o#####o#o#o#o#o#o###########################################o##########................",
    ".................###o###o###o###o#######o###o###o###o###############################o###o###########..................",
    ".................##o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############....................",
    ".................#####o###o###o###o###o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############......................",
    ".................##o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o##################........................",
    ".................###o###o###o###################################o##########################...........................",
    ".................######################..###############################################..............................",
    "..................############...............#######################################..................................",
    "..................................................#############################.......................................",
    "...............................................................###...................................................."
  ] };

  const prop = { x: -1, y: 50, rows: [
    ".........###.........",
    ".......##o#o##.......",
    "......#########......",
    ".....##o#o#o#o##.....",
    "....##o###o###o##....",
    "....#o#o#o#o#o#o#....",
    "...####oo#########...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#ooo#o#o#o##...",
    "...####oo#########...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#ooo#o#o#o##...",
    "...####oo#########...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#ooo#o#o#o##...",
    "...###############...",
    "...#######o#######...",
    "...#####o#o#o#####...",
    "..####ooooooooo####..",
    ".#####o#o#o#o#o#####.",
    ".###ooooooooooooo###.",
    ".###o#o#o#o#o#o#o###.",
    ".###ooooooooooooo###.",
    "####o#o#o#o#o#o#o####",
    ".###ooooooooooooo###.",
    ".###o#o#o#o#o#o#o###.",
    ".###ooooooooooooo###.",
    ".#####o#o#o#o#o#####.",
    "..####ooooooooo####..",
    "...#####o#o#o#####...",
    "...#######o#######...",
    "...###############...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#ooo#o#o#o##...",
    "...####oo#########...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#ooo#o#o#o##...",
    "...####oo#########...",
    "...##o#ooo#o#o#o##...",
    "...###ooo#o###o###...",
    "...##o#o#o#o#o#o##...",
    "...###############...",
    "....#o#o#o#o#o#o#....",
    "....##o###o###o##....",
    ".....##o#o#o#o##.....",
    "......#########......",
    ".......##o#o##.......",
    ".........###........."
  ] };

  const bubble = { x: -5, y: -5, rows: [
    ".....#.....",
    "..#######..",
    ".####o####.",
    ".##ooooo##.",
    ".##ooooo##.",
    "##ooo#o#o##",
    ".##o#o#o##.",
    ".##oo#o###.",
    ".####oo###.",
    "..#######..",
    ".....#....."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 26, 1, 1);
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
    const half = Math.tan(angle / 2), sine = Math.sin(angle);
    paint(part, 0, 0, (x, y, color) => {
      x -= Math.round((y - cy) * half);
      y += Math.round((x - cx) * sine);
      dot(x - Math.round((y - cy) * half) + dx, y + dy, color);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const wave=Math.sin(t*Math.PI/24),y=Math.round(3*wave);
    paint(periscope,0,y+13-Math.round(15*Math.max(0,wave)));
    paint(hull,0,y);
    rotate(prop,9,76,.32*Math.sin(t*Math.PI/2),0,y);
    const age=t%12;
    if(age>1) paint(bubble,5-Math.floor(age*1.1),73-2*age);
    return canvas;
  };
})();
return submarine_mono;
},
function(){
const cherryblossom_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const leaves = { x: 50, y: 41, rows: [
    ".................................##....................................",
    ".........................#################.............................",
    "......................#######################..........................",
    "...................#############################.......................",
    ".................###########o#o#o#o#o#o###########.....................",
    "...............############o###o###o###o###########....................",
    ".............#########o#o#o#o#o#o#o#o#o#o#o#o########..................",
    "............#########o###o###o###o###o###o###o########.................",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######...............",
    "........#######o###o###o###o##oo###o###o###o###o###o#####..............",
    ".......#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#####.............",
    "......#######o###o###o###ooooo###o###o###o#o#o###o###o#####............",
    ".....#######o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#####...........",
    "....###############o##oo###o###o###o###oo##o###o###o###o#####..........",
    "...#################ooo#o#o#o#o#o#o#ooo#o#o#o#o#o#o#ooo#o#####.........",
    "..#######o###############o###o###ooooo###o###o###o#ooo###o#####........",
    "..####o#o#o#o#o#o#########o#o#o#ooo#o#o#o#o#o#o#ooo#o#o#o#o#####.......",
    "..###ooo###o###o###o##########ooo##o###o###o###oo##o###o###o#####......",
    ".####oooo#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o####......",
    ".####ooooo###o###o###o###o#####ooo###o###o#ooo###o###o###o###o####.....",
    ".###o#ooooo#o#o#o#o#o#o#o#o######oooooooooo#o#o#o#o#o#o#o#o#o#o####....",
    "#######ooooo###o###o###o###o######oooooooooooooo###o###o###o###o####...",
    "####o#o#ooooo#o#o#o#o#o#o#o#o#o#####ooooooooooooooooo#o#o#o#o#o#o###...",
    "#####o###ooooo###o###o###o###o#######o##ooooooooooooooooooo##o###o###..",
    "####o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#ooo#ooooooooooooooooooo#####.",
    "###o###o##oooo#o#ooo###o###o###o###o###o###o#o#o###oooooooooooooo#####.",
    "####o#o#o#ooooo#o#o#ooooo#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#ooooooo#o####",
    "#####o###o##ooo##o###o##ooo##o###o###o###o###o#o#o###o###o###o###o####.",
    "####o#o#o#o#ooooo#o#o#o#o#ooooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o######..",
    "###o###o###o##ooo##o###o###o##oo###o###o###o###ooo#o###o###o########...",
    "####o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o########....",
    "#####o###o###oooooo##o###o###o###o###o#######o###o#o#o###########......",
    "####o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o##########........",
    "###o###o###o##oo#ooo###o###o###o###o###o#######o############...........",
    "####o#o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#o###############.............",
    "#####o###o###oo##o#ooo#oooo##o###o###o###o#############................",
    "####o#o#o#o#o#o#o#ooooo#o#ooooo#o#o#o#o#o#o#########...................",
    ".######o###o##oo###ooooo###o##oooo#o###o###o#####......................",
    ".#####o#o#o#o#ooo#o#ooooo#o#o#o#ooooo#o#o#o#o####......................",
    "..###o###o###o#o#o###ooooo###o###o###oo##o###o###......................",
    "..####o#o#o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#####.....................",
    "..#####o###o###o###o##oooooo###o###o###o###o######.....................",
    "...#####o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o###.....................",
    "...######o###o###o###oo##ooo#o###o###o###o###o#####....................",
    "....####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o####....................",
    ".....######o###o###o##oo###oooooo##o###o###o###o###....................",
    ".....#####o#o#o#o#o#o#o#o#ooooo#ooooo#o#o#o#o#o####....................",
    "......#######o###o###oo##o##oooo#o##oooo#o###o#####....................",
    ".......#####o#o#o#o#o#o#o#o#ooooo#o#o#ooooo#o#o#####...................",
    "........###o###o###o##oo###o##ooo##o###o###ooooo####...................",
    ".........###o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#####...................",
    ".........####o###o###oo##o###oo#ooo##o###o###o######...................",
    "..........####o#o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o###...................",
    "...........####o###o###o###o##oo#oooo##o###o###o####...................",
    "............######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o###...................",
    ".............########o###o###oo##o#ooo###o###o######...................",
    "..............######o#o#o#o#o#o#o#o#ooo#o#o#o#o#o###...................",
    "...............########o###o##oo###o#ooo###o###o####...................",
    ".................#####o#o#o#o#o#o#o#ooooo#o#o#o#o###...................",
    "..................#######o###oo##o###ooooo###o######...................",
    "...................#######o#o#o#o#o#o#ooooo#o#o#o###...................",
    ".....................######o##oo###o###ooooo###o####...................",
    ".......................#######o#o#o#o#o#ooooo#o#####...................",
    "........................#########o###o###ooooo######...................",
    "..........................########o#o#o#o#ooo#o#####...................",
    "............................#######o###o###ooo#o####...................",
    "..............................########o#o#o#o#o#####...................",
    "................................#########o###o#####....................",
    "..................................##########o#o####....................",
    "....................................###############....................",
    ".......................................###########.....................",
    "..........................................#######......................",
    ".............................................###......................."
  ] };

  const petal = { x: 28, y: 3, rows: [
    "..............#####................................",
    "...........###########.............#######.........",
    "..........#####ooo#####..........###########.......",
    "........####ooooooooo###........####ooooo####......",
    ".......####ooooooooooo###......###ooooooooo###.....",
    "......###oooooooooooooo###....###ooooooooooo###....",
    ".....###oooooooooooooooo###..###ooooooooooooo###...",
    ".....##oooooooooooooooooo##.###ooooooooooooooo###..",
    "....###oooooooooooooooooo#####ooooooooooooooooo##..",
    "...###oooooo#ooooooooooooo###ooooooooooooooooo####.",
    "...##oooo#ooooooooooooooooo##ooooooooooooooooooo##.",
    "..###ooo#oooooooooooooooooo#oooooooooooooooooo#o##.",
    "..##ooo#oooooooooooooooooooooooooooooooooooooooo###",
    "..###o#ooooooooooooooooooooooooooooooooooooooo#o###",
    ".###ooooooooooooooooooooooooooooooooooooooooooooo##",
    ".##ooo#ooooooooooooooooooooooooooooooooooooooo#oo##",
    ".##oooooooooooooooooooooooooooooooooooooooooooooo##",
    ".##o#ooooooooooooooooooooooooooooooooooooooooo#o###",
    ".##oo#ooooooooooooooooooooooooooooooooooooooooooo##",
    ".##ooooooooooooooooooooooooooooooooooooooooooo#oo##",
    "###oooooooooooooooooooooooooooooooooooooooooooooo##",
    "###o#ooooooooooooooooooooooooooooooooooooooooo#o###",
    "##ooo#ooooooooooooooooooooooooooooooooooooooooooo##",
    "###ooooooooooooooooooooooooooooooooooooooooooo#oo##",
    "##ooooooooooooooooooooooooooooooooooooooooooooooo##",
    "###o#ooooooooooooooooooooooooooooooooooooooooo#o###",
    "##ooooooooooooooo#ooooooooooooooooooooooooooooooo##",
    "###ooooooooooooooo#ooooooooooooooooooo#ooooooo#oo##",
    ".##oooooooooooooooo#ooooooooooooooooooooooooooooo##",
    ".##o#ooooooooooooooo#ooooooooooooooo#ooooooooo#o###",
    ".##oooooooooooooooooooooooooooooooo#ooooooooooooo##",
    ".##ooooooooooooooooooooooooooooooooooooooooooo#oo##",
    ".##oooooooooooooooooooooooo#oooooooooooooooooooo###",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.",
    "..##ooooooooooooooooooo#ooo#ooooo#oooooooooooooo##.",
    "..##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    "..###oooooooooooooooooooooo#ooooooooooooooooooo##..",
    "...##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "...##oooooooooooooooooooo#o#oooooooooooooooooo###..",
    "...####ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo##...",
    "....##ooooooooooooooooooooo#oooooooooooooooooo##...",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    ".....##oo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo#oo###....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##.....",
    "......###oooooooooooooooooo#ooo#ooooooooooo###.....",
    ".......##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    ".......###ooo#ooo#ooo#ooo#o#o#o#o#ooo#ooo####......",
    "........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    ".........###ooooooooooooooo#ooo#oooooooo###........",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o####.........",
    "...........####oo#ooo#ooo#o#o#ooo#ooo####..........",
    "............#####o#o#o#o#o#o#o#o#o#o####...........",
    "..............####ooooooooooooooooo####............",
    "...............######o#o#o#o#o#o#o####.............",
    ".................######oo#ooo#o#####...............",
    "...................################................",
    "......................##########..................."
  ] };

  const heart = { x: 32, y: 36, rows: [
    ".............#...................#.............",
    "...........#####...............#####...........",
    "...........##o##...............##o##...........",
    "..........##ooo##......#......##ooo##..........",
    "...........##o##.....#####.....##o##...........",
    "...........#####.....##o##.....#####...........",
    ".............#.#....##ooo##....#.#.............",
    "...............#.....##o##.....#...............",
    "................#....#####....#................",
    "................##.#########.##................",
    "...........#.....#############.....#...........",
    ".........#####..####ooo#ooo####..#####.........",
    ".........##o##.##o#o#o###o#o#o##.##o##.........",
    "........##ooo###o#o#o#o#o#o#o#o###ooo##........",
    ".........##o###o#o###o###o###o#o###o##.........",
    ".........#######ooo#########ooo#######.........",
    "...........####o######o########o####...........",
    "...#........##ooo####ooo######ooo##........#...",
    ".#####......###o#o##ooooo####o#o###......#####.",
    ".##o##......##o#oo###ooo#####oo#o##......##o##.",
    "##ooo#################o###################ooo##",
    ".##o##......##ooo#############ooo##......##o##.",
    ".#####......###o#o###########o#o###......#####.",
    "...#........##o#o#############o#o##........#...",
    "...........####o###############o####...........",
    ".........#######o#oo#######oo#o#######.........",
    ".........##o###o#o###o###o###o#o###o##.........",
    "........##ooo###ooo#ooo#ooo#ooo###ooo##........",
    ".........##o##.##o#o#o###o#o#o##.##o##.........",
    ".........#####..###oo#o#o#oo###..#####.........",
    "...........#.....#############.....#...........",
    "................##.#########.##................",
    "................#....#####....#................",
    "...............#.....##o##.....#...............",
    ".............#.#....##ooo##....#.#.............",
    "...........#####.....##o##.....#####...........",
    "...........##o##.....#####.....##o##...........",
    "..........##ooo##......#......##ooo##..........",
    "...........##o##...............##o##...........",
    "...........#####...............#####...........",
    ".............#...................#............."
  ] };

  const bud = { x: 30, y: 18, rows: [
    "......................#########.......................",
    "...................###############....................",
    ".................######o#o#o#o######..................",
    "..............######ooo#ooo#ooo#o####.................",
    ".............######o#o#o#o#o#o#o#o#####...............",
    "...........####oo#ooo#ooo#ooo#ooo#oo####..............",
    ".........######o#o#o#o#o#o#o#o#o#o#o#o###.............",
    "........####ooo#ooo#ooo#ooo#ooo#ooo#ooo###............",
    ".......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...........",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###..........",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.........",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###........",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##........",
    "...###ooo###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###.......",
    "..###o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "..##ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##......",
    ".####o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.....",
    ".##oo#ooo#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##.....",
    ".##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "####ooo#oo####o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###....",
    "###o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##....",
    "##ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##....",
    "###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "##o#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o##...",
    "###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "##ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##...",
    "###o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "##o#ooo#ooo#ooo#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#o##...",
    "###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    ".##oo#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo##...",
    ".##o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o###...",
    ".###ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#ooo#o##...",
    ".####o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#####.",
    "..##o#ooo#ooo#ooo#ooo#ooo#o###ooo#ooo#ooo#ooo#ooo#####",
    "..###o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o######",
    ".####oo#ooo#ooo#ooo#ooo#o#o#####ooo#ooo#ooo#ooo#o#o###",
    "#####o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#######.",
    "##o###ooo#ooo#ooo#ooo#o#o#o#o###o#ooo#ooo#ooo#o#o###..",
    "#######o#o#o#o#o#o#o#############o#o#o#o#o#o########..",
    ".###o#o#ooo#ooo#ooo#o#o#o#o#o###ooo#ooo#ooo#o#o####...",
    "..#######o#o#o#o#o###############o#o#o#o##########....",
    "..####o#o#ooo#ooo#o#o#o#o#o#o###o#ooo#o#o#o#o#o###....",
    "...##########o#o#o########o######o#o#############.....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#oo###.....",
    ".....#####################o##################o##......",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "......###########o########o################o###.......",
    ".......###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.......",
    "........##########o#######o################o##........",
    "........####o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o###........",
    ".........###########o####oo##############o###.........",
    "..........####o#o#o#ooo#ooo#o#o#o#o#o#o#o###..........",
    "...........##########o###o#############o###...........",
    "...........###o#o#o#ooo#ooo#o#o#o#o#o#oo###...........",
    "............##########o##o################............",
    ".............###o#o#o#ooooo#o#o#o#o#oo###.............",
    "..............##########oo##############..............",
    "..............####o#o#o#ooo#o#o#o#o####...............",
    "...............##########o############................",
    "................####o#o#o#o#o#o#o####.................",
    ".................###################..................",
    ".................###o#o#o#o#o#o#o###..................",
    "..................#################...................",
    "...................###############....................",
    "....................#############....................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 20, 1, 1);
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

  function spin(part, cx, cy, angle, dx=0, dy=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const w=part.rows[0].length, h=part.rows.length;
    const mx=part.x-cx+(w-1)/2, my=part.y-cy+(h-1)/2;
    const x0=Math.round(c*mx-s*my), y0=Math.round(s*mx+c*my);
    const reachX=Math.ceil((Math.abs(w*c)+Math.abs(h*s))/2);
    const reachY=Math.ceil((Math.abs(h*c)+Math.abs(w*s))/2);
    for(let y=y0-reachY;y<=y0+reachY;y++) {
      for(let x=x0-reachX;x<=x0+reachX;x++) {
        const u=Math.round(c*x+s*y)+cx-part.x;
        const v=Math.round(c*y-s*x)+cy-part.y;
        const color=part.rows[v]?.[u];
        if (color) dot(cx+x+dx,cy+y+dy,color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age=(frame+24)%64;
    paint(leaves);
    if(age<7) paint(bud);
    else {
      const spread=Math.min(1,(age-7)/13);
      for(let i=0;i<5;i++){
        const fall=i===4?Math.max(0,age-47):0;
        const a=(i-2)*Math.PI*.4*spread-fall*.04;
        spin(petal,55,56,a,Math.round(fall*1.1),Math.round(fall*1.8));
      }
      paint(heart);
    }
    return canvas;
  };
})();
return cherryblossom_mono;
},
function(){
const bonfirework_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bloom = { x: 47, y: 39, rows: [
    "............###...........",
    "...........#####..........",
    "...........##o##..........",
    ".....###...##o##...###....",
    "....#########o#########...",
    "....##o#####ooo#####o##...",
    "....###oo###o#o###oo###...",
    ".....##oooo#o#o#oooo##....",
    ".....###ooooo#ooooo###....",
    ".....###oooo#o#oooo###....",
    ".########ooo#o#ooo#######.",
    "######oooo###o###oooo#####",
    "##oooo####ooooooo###oooo##",
    "######oooo###o###oooo#####",
    ".########ooo#o#ooo#######.",
    ".....###oooo#o#oooo###....",
    ".....###ooooo#ooooo###....",
    ".....##oooo#o#o#oooo##....",
    "....###oo###o#o###oo###...",
    "....##o#####ooo#####o##...",
    "....#########o#########...",
    ".....###...##o##...###....",
    "...........##o##..........",
    "...........#####..........",
    "............###..........."
  ] };

  const fire = { x: -8, y: -9, rows: [
    ".......###.......",
    "......#####......",
    "......##o##......",
    "......#####......",
    ".....###o###.....",
    ".######o#o######.",
    "#######ooo#######",
    "###o#o#ooo#o#o###",
    "###ooooooooooo###",
    ".####ooooooo####.",
    "..####ooooo####..",
    "...##o#ooo#o##...",
    "...##ooo#ooo##...",
    "...##o#####o##...",
    "...###########...",
    "....####.####...."
  ] };

  const starlet = { x: -5, y: -5, rows: [
    ".....#.....",
    "....#o#....",
    "....#o#....",
    "...#ooo#...",
    ".##ooooo##.",
    "#ooooooooo#",
    ".##ooooo##.",
    "...#ooo#...",
    "....#o#....",
    "....#o#....",
    ".....#....."
  ] };

  const spark = { x: -3, y: -3, rows: [
    "...#...",
    ".#####.",
    ".##o##.",
    "##ooo##",
    ".##o##.",
    ".#####.",
    "...#..."
  ] };

  const ash = { x: -1, y: -1, rows: [
    ".#.",
    "###",
    ".#."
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const age=(frame+30)%48;
    if(age<16){
      for(let i=0;i<10;i++){
        const y=111-4*age+2*i;
        if(y<122) paint(i<4?spark:ash,60,y);
      }
      paint(bloom,0,60-4*age);
    } else {
      const u=age-16;
      if(u<18) paint(bloom);
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9;
        const radius=(j%2?58:39)*(1-(1-u/32)**3);
        if(u>3 && u<21) {
          const from=radius*(.22+u/42);
          const to=radius-14;
          for(let d=from;d<to;d+=.8){
            const x=60+Math.round(d*Math.cos(a));
            const y=51+Math.round(d*Math.sin(a)+u*u/44);
            dot(x,y,'#');
          }
        }
        for(let k=3;k>=0;k--){
          const r=Math.max(0,radius-4.5*k);
          const x=60+Math.round(r*Math.cos(a));
          const y=51+Math.round(r*Math.sin(a)+u*u/44);
          if(k===0 && u<21) paint(j%2 ? fire : starlet,x,y);
          else if(k<(32-u)/4) paint(k===0 ? spark : ash,x,y);
        }
      }
    }
    return canvas;
  };
})();
return bonfirework_mono;
},
function(){
const trophy_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 160;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const cup = { x: -5, y: 2, rows: [
    "......................#######################################################################################......................",
    "....................###########################################################################################....................",
    "...................#############################################################################################...................",
    "...................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#oo###...................",
    "..................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####..................",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...............",
    "............##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............",
    "...........##########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########...........",
    ".........#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#########.........",
    "........#######oooo##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##oooo#######........",
    ".......#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#######.......",
    "......######oo#ooooo#######################################################################################oo##ooo#ooo#######......",
    ".....#####o#o#o#oooo###########################################################################################oooo#o#o#o#####.....",
    "....#####ooooooooooooo#######################################################################################ooooooooooooo#####....",
    "...#####o#o#o#ooooo#o#o###o#o#o#ooooooo#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o###o###o###o###o#o#ooooo#o#o#o#####...",
    "...####ooo#ooooooo#ooo#####oooooooooooooooooooooooooooooooooooooo#oooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o####oo#ooooooo#ooo#o####...",
    "..######o#o#ooooo#o#o#o#####o#o#ooooooo#o#o#ooo#ooo#ooo#ooo#ooo#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#ooooo#o#o######..",
    "..####oooooooooooo#########oooooooooooooooooooooooooooooooooooo#####oooooooooooooo#o#o#o#o#o#o###o#o#o#o#########oooooooooooo####..",
    "..####o#o#o#ooo#############o#o#ooooooo#o#ooo#ooo#ooo#ooo#ooo#o#####o#ooo#ooo#ooo###o###o###o#######o###############ooo#o#o#o####..",
    ".####o#ooo#oooo############ooooooooooooooooooooooooooooooooooo#######ooooooooooooo#o#o#o#o#o#o###o#o#o#o############oooooo#ooo####.",
    ".#####o#o#oooo##############o#o#ooooooo#o#o#ooo#ooo#ooo#ooo#o#########o#ooo#ooo#ooo#o#o#o#o#o#####o#o#o##############oooo#o#o#####.",
    ".####ooooooooo#####....####oooooooooooooooooooooo##ooooooooo###########ooooooooo###o#o#o#o#o#####o#o#o#o####....#####ooooooooo####.",
    "####o#o#o#oooo####.....#####o#o#ooooooo#o#ooo#ooo################o##################o###o###o###o###o#######.....####oooo#o#o#o####",
    "####oo#ooo#ooo###......#####oooooooooooooooooooooo##########ooooo#ooooo##########o#o#o#o#o#o#####o#o#o######......###ooooo#ooo#####",
    "####o#o#o#oooo###......#####o#o#o#ooooo#o#o#ooo#oo########oo###########oo########oo#o#o#o#o#o###o#o#o#o#####......###oooo#o#o#o####",
    "####oooooooooo###......#####oooooooooooooooooooooo######oo###############oo######o#o#o#o#o#o#####o#o#o######......###oooooooooo####",
    "####o#o#o#oooo###.......####o#o#o#ooooo#o#ooo#ooo######oo#################oo########o###o#######o###o######.......###oooo#o#o#o####",
    "####oo#ooo#ooo###.......####oooooooooooooooooooooo####oo#########o#########oo####o#o#o#o#o#o###o#o#o#o#####.......###ooooo#ooo#####",
    "####o#o#o#oooo###.......######o#o#ooooo#o#o#ooo#oo###oo#######o###o#########oo###oo#o#o#o#o#####o#o#o######.......###oooo#o#o#o####",
    "####oooooooooo###.......#####ooooooooooooooooooooo###o#####o#o#o#o#o#o#o#####o###o#o#o#o#o#o###o#o#o#o#####.......###oooooooooo####",
    "####o#o#o#ooooo###.......#####o#o#ooooooo#ooo#ooo###o########o################o#####o###o#######o###o#####.......###ooooo#o#o#o####",
    ".####o#ooo#oooo###.......####ooooooooooooooooooooo##o####o#ooooo#o#o#o#o#o####o##o#o#o#o#o#####o#o#o#o####.......###oooooo#ooo####.",
    ".#####o#o#o#ooo###.......#####o#o#ooooooo#o#ooo#o##o######ooooooo#o###o########o##o#o#o#o#o###o#o#o#o#####.......###ooo#o#o#o#####.",
    ".####oooooooooo###.......#####oooooooooooooooooo###o#####ooooooooo#o#o#o#o#####o###o#o#o#o#####o#o#o######.......###oooooooooo####.",
    ".#####o#o#o#oooo###.......####o#o#ooooooo#ooo#o####o######ooooooo##############o####o###o#######o###o####.......###oooo#o#o#o#####.",
    "..#####ooo#ooooo###.......####ooooooooooooooo######o#####o#ooooo#o#o#o#o#o#####o#######o#o###o#o#o#o#####.......###ooo#ooo#oo####..",
    "..####o#o#o#ooooo###......######o#o#ooooo#o########o######o##oo###o###o###o####o########o#####o#o#o######......###ooooo#o#o#o####..",
    "..#####oooooooooo###......#####oooooooooooo#######o####o#o#o#o#o#o#o#o#o#o#o####o########o###o#o#o#o#####......###oooooooooo#####..",
    "...#####o#o#o#oooo###......#####o#o#ooooo#oo#######o######################o####o########o#######o#######......###oooo#o#o#o#####...",
    "...#####oo#ooo#ooo####.....#####ooooooooooooo######o#####o#o#o#o#o#o#o#o#oo####o#######o#####o#o#o######.....####ooooo#ooo######...",
    "....####o#o#o#oooo#####....#####o#o#ooooooo#ooo####o######o###o###o###o##oo####o####o#o#o###o#o#o#o#####....#####oooo#o#o#o####....",
    "....#####oooooooooo####.....####oooooooooooooooo###o#####o#o#o#o#o#o#o#ooo#####o###o#o#o#####o#o#o#####.....####oooooooooo#####....",
    ".....#####o#o#o#oooo#####...######o#o#ooooooo#ooo##o###################oo######o####o#######o###o######...#####oooo#o#o#o#####.....",
    ".....######ooo#ooooo######..#####ooooooooooooooooo##o####o#o#o#o#o#o#ooo#o####o##o#o#o#o###o#o#o#o#####..######ooo#ooo#oo#####.....",
    "......####o#o#o#o#ooo#######.#####o#o#ooooooooo#oo##o#####o###o###o##oo#######o##oo#o#o#####o#o#o#####.#######ooo#o#o#o#o####......",
    "......#####ooooooooooo############oooooooooooooooo###o#####o#o#o#o#ooo#o#####o###o#o#o#####o#o#o#############ooooooooooo#####......",
    ".......#####o#o#o#ooooo###########o#o#ooooooo#ooo####oo###########oo########oo######o#######o###o###########ooooo#o#o#o#####.......",
    "........#####o#ooo#oooooo##########ooooooooooooooo####oo#########o#########oo####o#o#o###o#o#o#o###########ooooooo#ooo#####........",
    ".........#####o#o#o#ooooo#o#########o#o#ooooooo#oo#####oo#################oo#####oo#o#####o#o#o#########o#ooooo#o#o#o#####.........",
    "..........#####oooooooooooooo#######oooooooooooooo######oo###############oo######o#o#####o#o#o########oooooooooooooo#####..........",
    "...........#####o#o#o#o#ooo#o#o#####o#o#ooooooooo#########oo###########oo###############o###o#######o#o#ooo#o#o#o#o#####...........",
    "............#####o#ooo#ooo#ooo#oo####ooooooooooooo##########ooooo#ooooo##########o#o###o#o#o#o#####ooo#ooo#ooo#ooo#####............",
    ".............#####o#o#o#o#o#o#o#o#####o#o#ooooooo################o################o#####o#o#o#####o#o#o#o#o#o#o#o#####.............",
    "..............#####ooooooooooooooo####ooooooooooo##ooooooooo###########ooooooooo#######o#o#o#####ooooooooooooooo#####..............",
    "...............#####o#o###o#o#o#o#o#####o#ooooooo#ooo#ooo#ooo#########ooo#ooo#ooo#######o#######o#o#o#o#o###o#o#####...............",
    "................#######ooo#####ooo#####ooooooooooooooooooooooo#######oooooooooooo####o#o#o#o####oo#oo####o#oo######................",
    ".................#######o#o#o#####o#####o#o#ooooooo#ooo#ooo#ooo#####ooo#ooo#ooo#####o#o#o#o#####o#####o#o#o#######.................",
    "..................########ooooooo########ooo#ooooooo#o#o#o#o#o#######o#o#o#o#o#####o#o#o#o########ooooooo########..................",
    "...................#########o#o#o#o#o#####o#o##oooooo###o###o#######o###o###o#######o###o#####o#o#o#o#o#########...................",
    ".....................###########oo#ooo#####o#o#ooooooo#o#o#o#o#o###o#o#o#o#o#####o#o#o#o#####o#ooo############.....................",
    ".......................#####################o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#####################.......................",
    ".........................####################o#o#ooooooooo#o#o#o#o#o#o#o#o#o###o#o#o#o####################.........................",
    "............................####################o##ooooooo##o###o###o###o###o###o###o##################............................",
    "................................###############o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o###############................................",
    "..........................................########o#ooooooooo#o#o#o#o#o#o#o#o#o#o########..........................................",
    "...........................................########o#o#ooooo#o#o#o#o#o#o#o#o#o#o########...........................................",
    "............................................########o###oo##o###o###o###o###o##########............................................",
    "..............................................#########o#o#o#o#o#o#o#o#o#o#o#########..............................................",
    "...............................................###########o#o#o#o#o#o#o#o###########...............................................",
    ".................................................############o#o#o#o#o############.................................................",
    "...................................................#############################...................................................",
    ".....................................................##########################....................................................",
    "....................................................###########################....................................................",
    "...................................................#############################...................................................",
    "..................................................####o#o#o#o#o#o#o#o#o#o#o#o####..................................................",
    "..................................................###ooooooooooooooooooooooooo###..................................................",
    "..................................................####o#o#o#o#o#o#o#o#o#o#o#o####..................................................",
    "..................................................###ooooooooooooooooooooooooo###..................................................",
    "..................................................####o#o#o#o#o#o#o#o#o#o#o#o####..................................................",
    "..................................................####ooooooooooooooooooooooo####..................................................",
    "...................................................#############################...................................................",
    "...................................................############################....................................................",
    ".................................................#######o#ooooo#o#o#o#o#o#o#####...................................................",
    "................................................#######o#o#ooo#o#o#o#o#o#o#o#####..................................................",
    "...............................................#######o#o#ooooo#o#o#o#o#o#o#######.................................................",
    ".............................................########ooo#ooooooo#ooo#ooo#ooo#######................................................",
    "............................................########o#o#o#ooo#o#o#o#o#o#o#o#o#######...............................................",
    "..........................................############################################.............................................",
    ".........................................##############################################............................................",
    ".......................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........................................",
    "......................................########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########.......................................",
    "....................................#########o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.....................................",
    "...................................#######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###########...................................",
    "...............................##########ooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo############...............................",
    ".............................#########################################################################.............................",
    "............................###########################################################################............................",
    "...........................#############################################################################...........................",
    "...........................####o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o####...........................",
    "..........................###############################################################################..........................",
    "..........................###o#o#o#o#o#o#o#o####ooooooooooooooooooooooooooooooooooo####o#o#o#o#o#o#o#o###..........................",
    "..........................######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..........................",
    "..........................###o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o###..........................",
    "..........................######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######################..........................",
    "..........................###o#o#o#o#o#o#o#o###oo#####ooooooooooooooooooooooo#####oo###o#o#o#o#o#o#o#o###..........................",
    "..........................######################o##o##o#o#o#o#o#o#o#o#o#o#o#o##o##o######################..........................",
    "..........................###o#o#o#o#o#o#o#o###o##ooo##ooooooooooooooooooooo##ooo##o###o#o#o#o#o#o#o#o###..........................",
    "..........................######################o##o##o#o#o#o#o#o#o#o#o#o#o#o##o##o######################..........................",
    "..........................###o#o#o#o#o#o#o#o###oo#####ooooooooooooooooooooooo#####oo###o#o#o#o#o#o#o#o###..........................",
    ".........................#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################.........................",
    "........................#######################ooooooooooooooooooooooooooooooooooooo#######################........................",
    ".......................#####o###o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o###o###o#######.......................",
    ".......................####o#o#ooo#ooo#ooo#ooo#######################################o#ooo#ooo#ooo#o#o#o####.......................",
    ".......................###o###o#o#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#o###o#####.......................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    ".......................#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###.......................",
    ".......................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.......................",
    "........................###################################################################################........................",
    ".........................#################################################################################.........................",
    "..........................###############################################################################.........................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 23, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48;
    const y=-Math.round(8*Math.max(0,Math.sin(t*Math.PI/24)));
    paint(cup,0,y);
    if(t>=6 && t<=21) glint(19+Math.round(5.4*(t-6)),y+6,[3,6,8,6][t%4]);
    return canvas;
  };
})();
return trophy_mono;
},
function(){
const linkchain_mono = (() => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 164;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const navy = { x: 5, y: 39, rows: [
    "..............................................########.......................",
    "..........................................################...................",
    ".......................................######################................",
    ".....................................##########################..............",
    "...................................###########oooooooo##########.............",
    "..................................########ooooooooooooooo#########...........",
    ".................................#######oooooo#o#o#o#ooooooo#######..........",
    "................................######ooooo#o###o###o###oooooo######.........",
    "...............................#####oooo#o#o#o#o#o#o#o#o#o#oooo######........",
    "..............................#####oooo###o###o###o###o###o##oooo#####.......",
    ".............................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####......",
    "............................#####oooo###o###o###o###o###o###o###o#######.....",
    "...........................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o####.....",
    "..........................#####oooo###o###o###o###o###o###o###o##########....",
    ".........................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o########...",
    "........................#####oooo###o###o###o###o###o###o###o#############...",
    ".......................#####oooo#o#o#o#o#o#o#o#######o#o#o#o###o###o#######..",
    "......................#####oooo###o###o###o###############o################..",
    ".....................#####oooo#ooo#o#o#o#o###############o###o###o###o#####..",
    "....................#####oooo#oooo##o###o###################################.",
    "...................#####oooo#ooooo#o#o#o########....#######o###o###o###o####.",
    "..................#####oooo#oooo##o###o######.........######################.",
    ".................#####oooo#ooooo#o#o#o######...........######o###o###o######.",
    "................#####oooo#oooo##o###o######.............#####################",
    "...............#####oooo#ooooo#o#o#o######..............#######o###o###o#####",
    "..............#####oooo#oooo##o###o######................####################",
    ".............#####oooo#ooooo#o#o#o######.................####o###o###o#######",
    "............#####oooo#oooo##o###o######..................####################",
    "...........#####oooo#ooooo#o#o#o######...................######o###o###o#####",
    "..........#####oooo#oooo##o###o######...................#####################",
    ".........#####oooo#ooooo#o#o#o######....................#####o###o###o#######",
    "........#####oooo#oooo##o###o######.....................####################.",
    ".......#####oooo#ooooo#o#o#o######.....................####o###o###o###o####.",
    "......#####oooo#oooo##o###o######.....................######################.",
    ".....#####oooo#ooooo#o#o#o######.....................########o###o###o######.",
    "....#####oooo#oooo##o###o######.....................#######################..",
    "....####oooo#ooooo#o#o#o######.....................########o###o###o#######..",
    "...#####ooo#oooo##o###o######.....................#########################..",
    "...####ooo#ooooo#o#o#o######.....................########o###o###oo##o####...",
    "..#####oo#oooo##o###o######.....................##################o#######...",
    "..####oo#ooooo#o#o#o######.....................########o###o###ooo#o#####....",
    "..####oo#oooo#o###o######.....................##################o########....",
    ".####ooo#ooo#o#o#o######.....................########o###o###ooo#o######.....",
    ".####oo#ooooo###o######.....................##################o########......",
    ".####ooooooo#o#o#o####.....................########o###o###ooo#o######.......",
    ".####oo#ooo###o######.....................##################o########........",
    "####oo#ooooo#o#o#####....................########o###o###ooo#o######.........",
    "####oo##ooo#o########...................##################o########..........",
    "####oo#ooooo#o#o####...................########o###o###ooo#o######...........",
    "####ooo#ooo###o#####..................##################o########............",
    "####oo#o#o#o#o#o####.................########o###o###ooo#o######.............",
    "####oo##o###o#######................##################o########..............",
    "####oo#o#o#o#o#o#####..............########o###o###ooo#o######...............",
    "####ooo###o###o######.............##################o########................",
    ".####ooo#o#o#o#o######...........########o###o###ooo#o######.................",
    ".####oo#o###o###o######.........##################o########..................",
    ".####ooo#o#o#o#o#o#######....##########o###o###ooo#o######...................",
    ".#####oo##o###o###o#############################o########....................",
    "..####oo#o#o#o#o#o###################o###o###oo##o######.....................",
    "..####ooo###o###o###########################o##########......................",
    "..#####ooo#o#o#o###o###o#######o###o###o###oo##o######.......................",
    "...####oooo###o###########################o##########........................",
    "...#####oo#o#o###o###o###o###o###o###o###oo##o######.........................",
    "....#####oo#o###########################o##########..........................",
    ".....####ooo###o###o###o###o###o###o###o###o######...........................",
    ".....#####o###########################o##########............................",
    "......#######o###o###o###o###o###o###o###o######.............................",
    ".......###########################o############..............................",
    "........#######o###o###o###o###o###o###o######...............................",
    ".........####################################................................",
    "..........#######o###o###o###o###o##########.................................",
    "...........################################..................................",
    ".............##########o###o##############...................................",
    "..............##########################.....................................",
    "................######################.......................................",
    "...................################..........................................",
    ".......................########.............................................."
  ] };

  const aqua = { x: 39, y: 5, rows: [
    "..............................................########.......................",
    "..........................................################...................",
    ".......................................######################................",
    ".....................................##########################..............",
    "...................................###########oooooooo##########.............",
    "..................................########ooooooooooooooo#########...........",
    ".................................#######oooooooooooooooooooo#######..........",
    "................................######ooooo#o#o#o#o#o#o#oooooo######.........",
    "...............................#####ooooooooooooooooooooooooooo######........",
    "..............................#####oooo#ooo#ooo#ooo#ooo#ooo#ooooo#####.......",
    ".............................#####oooooooooooooooooooooooooooooooo#####......",
    "............................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.....",
    "...........................#####oooooooooooooooooooooooooooooooooo#o####.....",
    "..........................#####oooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o######....",
    ".........................#####oooooooooooooooooooooooooooooooooo#o#o######...",
    "........................#####oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o#####...",
    ".......................#####ooooooooooooooooooo#####oooooooooo#o#o#o#o#####..",
    "......................#####oooo#ooo#ooo#ooo#o###########ooo#o#o#o#o#o#o####..",
    ".....................#####ooooooooooooooooo##############ooo#o#o#o#o#o#####..",
    "....................#####oooo#ooooo#o#o#o###################o###o###o#######.",
    "...................#####ooooooooooooooooo#######....#######o#o#o#o#o#o#o####.",
    "..................#####oooo#ooooooo#ooo######.........######o#o#o#o#o#o#####.",
    ".................#####ooooooooooooooooo#####...........######o#o#o#o#o#o####.",
    "................#####oooo#ooooo#o#o#o######.............####o###o###o###o####",
    "...............#####ooooooooooooooooo#####..............#####o#o#o#o#o#o#####",
    "..............#####oooo#ooooooo#ooo######................#####o#o#o#o#o#o####",
    ".............#####ooooooooooooooooo#####.................####o#o#o#o#o#o#####",
    "............#####oooo#ooooo#o#o#o######..................#######o###o###o####",
    "...........#####ooooooooooooooooo#####...................####o#o#o#o#o#o#####",
    "..........#####oooo#ooooooo#ooo######...................######o#o#o#o#o#o####",
    ".........#####ooooooooooooooooo#####....................#####o#o#o#o#o#o#####",
    "........#####oooo#ooooo#o#o#o######.....................####o###o###o#######.",
    ".......#####ooooooooooooooooo#####.....................####o#o#o#o#o#o#o####.",
    "......#####oooo#ooooooo#ooo######.....................######o#o#o#o#o#o#####.",
    ".....#####ooooooooooooooooo#####.....................######o#o#o#o#o#o#o####.",
    "....#####oooo#ooooo#o#o#o######.....................########o###o###o######..",
    "....####ooooooooooooooooo#####.....................######o#o#o#o#o#o#o#####..",
    "...#####ooo#ooooooo#ooo######.....................######o#o#o#o#o#o#o######..",
    "...####oooooooooooooooo#####.....................######o#o#o#o#o#ooo#o####...",
    "..#####oo#ooooo#o#o#o######.....................########o###o###ooo#o#####...",
    "..####ooooooooooooooo#####.....................######o#o#o#o#o#ooo#o#####....",
    "..####ooooooooo#ooo######.....................######o#o#o#o#o#ooo#o######....",
    ".####oooooooooooooo#####.....................######o#o#o#o#o#ooo#o######.....",
    ".####oo#ooooo#o#o######.....................########o###o###ooo#o######......",
    ".####ooooooooooooo####.....................######o#o#o#o#o#ooo#o######.......",
    ".####oo#ooo#ooo#o####.....................######o#o#o#o#o#ooo#o######........",
    "####ooooooooooooo####....................######o#o#o#o#o#ooo#o######.........",
    "####ooo#ooo#o#o######...................########o###o###ooo#o######..........",
    "####oooooooooooo####...................######o#o#o#o#o#ooo#o######...........",
    "####ooo#ooo#ooo#####..................######o#o#o#o#o#ooo#o######............",
    "####oooooooooooo####.................######o#o#o#o#o#ooo#o######.............",
    "####ooo#o#o#o#o#####................########o###o###ooo#o######..............",
    "####ooooooooooooo####..............######o#o#o#o#o#ooo#o######...............",
    "####ooo#ooo#ooo#o####.............######o#o#o#o#o#ooo#o######................",
    ".####oooooooooooo#####...........######o#o#o#o#o#ooo#o######.................",
    ".####oo#o#o#o#o#o######.........########o###o###ooo#o######..................",
    ".####ooooooooooooo#######....########o#o#o#o#o#ooo#o######...................",
    ".#####ooooo#ooo#ooo#################o#o#o#o#o#ooo#o######....................",
    "..####oooooooooooooo###############o#o#o#o#o#ooo#o######.....................",
    "..####ooo#o#o#o#o###o###########o###o###o###oo##o######......................",
    "..#####ooooooooooo#o#o#o#######o#o#o#o#o#o#ooo#o######.......................",
    "...####oooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######........................",
    "...#####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######.........................",
    "....#####oo#o###o###o###o###o###o###o###o###o######..........................",
    ".....####ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######...........................",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######............................",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o######.............................",
    ".......#####o###o###o###o###o###o#ooo###o######..............................",
    "........#######o#o#o#o#o#o#o#o#o#ooo#o#o######...............................",
    ".........#######o#o#o#o#o#o#o#o#o#o#o#o######................................",
    "..........#######o#o#o#o#o#o#o#o#o#o########.................................",
    "...........#########o###o###o###o##########..................................",
    ".............##########o#o#o#o############...................................",
    "..............##########################.....................................",
    "................######################.......................................",
    "...................################..........................................",
    ".......................########.............................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%40;
    const gap=Math.round(12*Math.max(0,Math.sin((t-19)*Math.PI/20)));
    paint(navy,-gap,gap);
    paint(aqua,gap,-gap);
    if(gap<12){
      paint(navy,0,0,(x,y,color)=>{ if(x+y>120) dot(x-gap,y+gap,color); });
      if(t>4&&t<12) glint(68,49,2*(4-Math.abs(t-8)));
    }
    return canvas;
  };
})();
return linkchain_mono;
}
]);
