window.pixelBatch("1771-mono",[
function(){
const papaya_mono = (() => {
  // パパイア　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const fruit = { x: 5, y: -2, rows: [
    ".........................................................####.................................................",
    "...................................................################...........................................",
    ".................................................####################.........................................",
    "..............................................#########################.......................................",
    "............................................#############################.....................................",
    "...........................................##########oooooooooo############...................................",
    ".........................................#########o#ooo#ooo#ooo#oo###########.................................",
    "........................................#######ooooooooooooooooooooo##########................................",
    "......................................########ooo#ooo#ooo#ooo#ooo#ooo##########...............................",
    ".....................................#######ooooooooooooooooooooooooooo#########..............................",
    "....................................########ooo#ooo#o#o#o#o#ooo#ooo#ooo#o########.............................",
    "...................................#######oooooooooooooooooooooooooooooooo########............................",
    "..................................########ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo##########...........................",
    ".................................#######ooooooooooooooooooooooooooooooooooo#########..........................",
    "................................########ooo#o#o#ooooooooooooo#o#o#o#ooo#ooo##########.........................",
    "...............................#######ooooooooooooooooooooooooooooooooooooooo##o#####.........................",
    "...............................#######ooo#o#o#ooooooo#o#o#o#o#o#o#o#o#ooo#ooo###o#####........................",
    "..............................#######ooooooooooooooooooooooooooooooooooooooooo###o#####.......................",
    ".............................#######ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o####.......................",
    ".............................######ooooooooooooooooooooooooooooooooooooooooooooo########......................",
    "............................#######oo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo#########.....................",
    "............................######ooooooooooooooooooooooooooooooooooooooooooooooo########.....................",
    "...........................#######o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo########....................",
    "...........................#######ooooooooooooooooooooooooooooooooooooooooooooooooo#######....................",
    "..........................########ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o########...................",
    "..........................#######ooooooooooooooooooooooooooooooooooooooooooooooooooo#######...................",
    ".........................########oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#o#######..................",
    ".........................####o##oooooooooooooooooooooooooo#######ooooooooooo#oooooooo#######..................",
    "........................########o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#ooo#ooo########.................",
    "........................#######ooooooooooooooooooooooo#######o######oooooooooo#oooooooo######.................",
    "........................########ooo#o#o#o#o#o#o#o#o#o#####o###o#######o#o#o#o#o#ooo#ooo#######................",
    ".......................#######oooooooooooooooooooooo###o#o#o#o#o#o####oooooo#ooooooooooo######................",
    "......................########ooo#o#o#o#o#o#o#o#o#o#####o###o###o#######o#o#o#o#o#ooo#oo#######...............",
    "......................#######ooooooooooooooooooooo###o#o#o#ooooooo#o####oooooo#oooooooooo######...............",
    ".....................########oo#o#o#o#o#o#o#o#o#o#####o###o#######o#######o#o#o#o#o#ooo#oo######..............",
    ".....................#######ooooooooooooooooooooo##o#o#o#oo#######oo#o####oo#ooo#ooooooooo######..............",
    "....................#######oo#o#o#o#o#o#o#o#o#o#####o###o###########o#####o#o#o#o#ooo#ooo#o######.............",
    "...................########oooooooooooooooooooo####o#o#o#o#########o#o#o###ooo#ooo#oooooooo######.............",
    "..................########o#o#o#o#o#o#o#o#o#o#####o###o###############o#####o#o#o#o#ooo#ooo#######............",
    "..................#######ooooooooooooooooooooo###o#o#o#o#o#########o#o#o#####ooo#ooo#ooooooo######............",
    ".................#########ooo#o#o#o#o#o#o#o#o###o###o#o#o######o####o###o###o#o#o#o#o#ooo#ooo######...........",
    "................########oooooooooooooooooooo###o#o#o#####oo#######oo#o#o#o##oo#ooo#oooooooooo######...........",
    "...............#########ooo#o#ooooo#o#o#o#o###o###o#######o#######o###o#######o#o#o#o#o#ooo#oo######..........",
    "..............########oooooooooooooooooooo###o#o#o#########o#ooo#ooo#o#o#o###ooo#ooo#ooooooooo######..........",
    ".............#########ooo#o#ooooooo#o#o#o###o###o###########o###o#####o#o#####o#o#o#o#o#o#ooo#o######.........",
    "............#########oooooooooooooooooooo##o#o#o#############o#o#######o#o#####ooo#ooo#oooooooo######.........",
    "............########ooo#o#ooooooo#o#o#o###o###o###############o#########o#o###o#o#o#o#o#ooo#ooo######.........",
    "...........########oooooooooooooooooooo####o#ooo#o#####o###o#oo##########o####oo#ooo#ooo#ooooooo######........",
    "..........#########oo#o#ooooooo#o#o#o#####o#####o#o#######o#o###################o#o#o#o#o#ooo#ooo#####........",
    ".........#########ooooooooooooooooooo####o#######o#o#####o#o#oo#########oo#o###ooo#ooo#ooo#oooooo######.......",
    "........#########oo#o#ooooooo#o#o#o#####o#########o#o#o#o#o###o#####o###o#o#####o#o#o#o#o#o#ooo#o######.......",
    "........########ooooooooooooooooooo####o##########oo#oo######o#o#######o#o#o#####ooo#ooo#ooooooooo#####.......",
    ".......#####o##oo#o#ooooooo#o#o#o###################o###########o#####o#o###o###o#o#o#o#o#o#o#ooo#######......",
    "......#####o###ooooooooooooooooooo###o#oo#########ooo#########oo#ooooo#o#o#o#o##oo#ooo#ooo#ooooooo######......",
    "......########o#ooooooooo#o#o#o#o#####o#o#####o###o#o#########o###o###o###o#######o#o#o#o#o#ooo#ooo######.....",
    ".....########ooooooooooooooooooo###o#o#o#o#######o#o###########o#o#o#o#o#o#o#o###ooo#ooo#ooo#oooooo######.....",
    ".....#########ooooooooo#o#o#o#o#####o#o#o#o#####o###o#########o#o#o#o###o###o#####o#o#o#o#o#o#ooo#o#######....",
    "....########ooooooooooooooooooo####o#####o#oooooooooo#####o###ooo#####oo#o#o#o###o#ooo#ooo#ooooooooo######....",
    "....########ooo#ooooo#o#o#o#o#####o#######o###o#####o#########o###########o###o###o#o#o#o#o#o#o#ooo#######....",
    "...########ooooooooooooooooooo###o#########o#o#######oo######oo##########o#o#o###ooo#ooo#ooo#ooooooo#######...",
    "...#######ooo#ooooooo#o#o#o#o###o###########o#########o#o#o#o#o#########o###o#####o#o#o#o#o#o#ooo#oo#######...",
    "...#######oooooooooooooooooo###o############o#########oo#o#o#o###########o#o#o#####ooo#ooo#ooo#ooooo#######...",
    "..#######oo#ooooooo#o#o#o#o#############################o#o###o#########o#o###o###o#o#o#o#o#o#o#ooo#o#######..",
    "..#######oooooooooooooooooo####o#o#####o###o##########o######oo#####o####ooo#o####oo#ooo#ooo#oooooooo#######..",
    "..######o#ooooooo#o#o#o#o#o#####o#o#######o#o#####o###############################o#o#o#o#o#o#o#o#ooo#######..",
    "..######ooooooooooooooooooo##o#o#o#o#####o#o#o######o#########ooo#####o#######o####ooo#ooo#ooo#oooooo#######..",
    "..######ooooooooo#o#o#o#o#o###o###o#o#o#o#o###o#####o#########o###o#o#############o#o#o#o#o#o#o#ooo#o########.",
    ".######ooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#ooo###########o#o#o#o#########o#ooo#ooo#ooo#oooooooo########.",
    ".######oo#ooooooo#o#o#o#o#######o###o###o###o###o###o#########o#o###o#############o#o#o#o#o#o#o#o#ooo########.",
    ".######ooooooooooooooooooo###o#o#o#o#ooooo#o#o#o#o#oo#####o###oo#o#o#o#########o#o#ooo#ooo#ooo#oooooo########.",
    ".#####o#ooooooo#o#o#o#o#o#####o###o#o#####o###o###o###########o#o#o########o######o#o#o#o#o#o#o#ooo#o########.",
    ".#####oooooooooooooooooooo###o#o#o#o#######o#o#o#ooo#oo######o#####o#oo#######o##ooo#ooo#ooo#oooooooo#########",
    "######ooo#o#o#o#o#o#o#o#o###o###o#o#########o#o#####o###o#o#o#######o###########o#o#o#o#o#o#o#o#o#ooo###o#####",
    "######oooooooooooooooooooo###o#o#oo#########oo#######o#o#o#o#########o#ooooooo##oo#ooo#ooo#ooo#oooooo#########",
    "######o#ooo#o#o#o#o#o#o#o#####o#############o#########o###o###########o###o#oo##o#o#o#o#o#o#o#o#ooo#o#########",
    "######oooooooooooooooooooo###o#o#oo###################oo#o#############o#o#oo##o#ooo#ooo#ooo#oooooooo##o######",
    "######ooo#o#o#o#o#o#o#o#o###o###o#o#####o###############o###############o##o##o#o#o#o#o#o#o#o#ooo#ooo###o#####",
    "######oooooooooooooooooooo###o#o#o#o#######oo#########oo#o#o#####o###o#o#ooo###ooo#ooo#ooo#ooo#oooooo##o#o####",
    "######o#ooo#o#o#o#o#o#o#o#####o###o#o#####o#o#####o###o#o#o#o#######o#o##oo###o#o#o#o#o#o#o#o#o#ooo###########",
    "######ooooooooooooooooooooo##o#o#o#o#ooo#o#o#o############oo#o#####o#o#o#o###ooo#ooo#ooo#ooo#ooooooo###o#o####",
    "######ooo#o#o#o#o#o#o#o#o#o#####o###o###o###o#o#############o#o#o#o#o###o###o#o#o#o#o#o#o#o#o#ooo#oo####o#####",
    "######oooooooo#ooooooooooooo###ooo#o#o#o#o#o#o#oooo#########oo#o#o#o#o#o###ooo#ooo#ooo#ooo#ooooooooo###o#o####",
    "######o#ooo#o#o#o#o#o#o#o#o#o####oo###o###o###o###o#########o#o###o###o###o#o#o#o#o#o#o#o#o#o#o#ooo###o#######",
    "######oooooooo#oooooooooooooo####o#ooo#o#o#o#o#o#o###########o#o#o#ooo###ooo#ooo#ooo#ooo#ooo#ooooooo###o#o####",
    "#######oo#ooo#o#o#o#o#o#o#o#o#######o###o###o###o#o#########o###o#oo####o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o#####",
    "#######ooooooooo#oooooooooooooo####o#ooo#o#o#o#o#oo#####o###oo#oooo####ooooooo#ooo#ooo#ooo#oooooooo####o######",
    "########ooo#o#o#o#o#o#o#o#o#o#o#######o#ooo###o###o###########o#o#####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o#######",
    "########oooooooooo#ooooooooooooooo#####o#o#ooooo#o#o######oooo######oooooooo#ooo#ooo#ooo#oooooooooo##o#o######",
    "####o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#########o##oo#ooo#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#######o#####",
    "#####o###ooooooooooo#oooooooooooooooo############o#o############oooooooooooooo#ooo#ooo#ooo#ooooooo###o#o#####.",
    "######o###o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#######################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#####o######.",
    "#####o#o##oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooo####o#o#####.",
    ".#######o##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo####o########.",
    ".####o#o####oooooooooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo###o#o#o####..",
    ".#####o######oo#ooo#ooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o###o#####..",
    "..#####o#o####oooooooooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooo###o#o#o######..",
    "..######o##o###oo#ooo#ooo#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo###o###o######...",
    "..#####o#o#oo###oooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo##ooo#o#o#####...",
    "...#######o#######o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#o#o#######....",
    "...######o#o#oo####ooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooo###oooo#o######....",
    "....####o###o##oo#####ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#####ooo########.....",
    "....#####o#o#o#ooo#####ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooooooooooo###oooo#o#o#####.....",
    ".....#####o###o###o######oo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#####o#o###o#####......",
    ".....######o#o#o#ooooo#####ooooooooooooooooooooooooooooo#ooo#ooooooooooooooooooooooooo####oooo#o#o#####.......",
    "......######o###o##oo#oo######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo###o######.......",
    "......#####o#o#o#o#ooooooo#######ooooooooooooooooooooooooooooooooooooooooooooooooo####oooooo#o#o######........",
    ".......#######o###o###o#o#o#o########oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#o#o###o######.........",
    "........#####o#o#o#o#ooooooooooo##########oooooooooooooooooooooooooooooooooo#######ooooo#o#o#o######..........",
    "........########o###o###o#ooo#ooo#################ooo#ooo#ooo#ooo#ooo#o###########ooo#o#o###o######...........",
    ".........######o#o#o#o#o#ooooooooooo#o########################################oooooooo#o#o#o######............",
    "..........########o###o###o#o#o#o#o#o#o###o###############################o#o#o#o#o###o###o######.............",
    "...........######o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#############o#ooooooooooooo#o#o#o#o######..............",
    "............########o###o###o##oo#ooo#ooo#ooo#o#o###o###o###o###o#ooo#ooo#ooo#ooo###o##########...............",
    ".............########o#o#o#o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o########................",
    "..............########o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o##########.................",
    "................#########o#o#o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o##########..................",
    ".................###########o###o###o###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o###o###o#########....................",
    "...................##########o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o##########......................",
    "....................##############o###o###o###o###o###o###o###o###o###o###o############.......................",
    "......................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############.........................",
    "........................################o###o###o###o###o###o###o#################............................",
    "...........................########################o#o#o########################..............................",
    ".............................################################################.................................",
    "................................##########################################....................................",
    "....................................##################################........................................",
    "..........................................######################.............................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  function disk(x, y, r, color = '#') {
    const u = Math.round(x), v = Math.round(y);
    for (let j = -r; j <= r; j++) {
      const span = Math.floor(Math.sqrt((r + .22) ** 2 - j*j));
      for (let i = -span; i <= span; i++) dot(u + i, v + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%56;
    paint(fruit);
    const seeds=[[67,36],[59,43],[72,46],[50,50],[62,53],[43,59],[54,60],[72,59],[62,65],[79,66],[69,73],[44,72],[54,74],[60,81]];
    seeds.forEach(([x,y],i)=>{
      const flash=t-i*3;
      if(flash>=0&&flash<=7){
        disk(x-2,y-2,flash<5?2:1,'o');
        if(flash===2||flash===3) glint(x-1,y-2,4);
      }
    });
    return canvas;
  };
})();
return papaya_mono;
},
function(){
const durian_mono = (() => {
  // ドリアン　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 165;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const core = { x: 20, y: -2, rows: [
    ".....................................##..........................................",
    "..................................######.........................................",
    "..............................###########........................................",
    "...........................###############.......................................",
    ".........................############o####.......................................",
    "........................##############o####......................................",
    ".......................######o#o#o#####o###......................................",
    "......................#####ooooooooo########.....................................",
    "......................#####o#o#o#o#o########.....................................",
    "......................#####ooooooooo####o###.....................................",
    "......................#######o#o#o#####o#####....................................",
    ".......................###############o#o####....................................",
    ".......................##############o###o####...................................",
    ".......................#####ooooo#o#o#o#o#####...................................",
    "........................#####o#o###o###o######...................................",
    "........................####o#ooo#o#o#o#o#o####..................................",
    ".........................####o#ooo###o###o#####..................................",
    "..........................####ooooo#o#o#o#o#####.................................",
    "..........................#####o#o#o###o###o####.................................",
    "...........................###o#ooooo#o#o#o#o###.................................",
    "...........................######o#o#o###o#######................................",
    "............................####o#ooo#o#o#o#o####................................",
    "............................#######o###o###o######...............................",
    "............................####o#ooooo#o#o#o#####...............................",
    ".............................####o#ooo###o###o#####..............................",
    ".............................#####o#ooo###o#o#o####..............................",
    ".............................#######################.............................",
    "...........................#############o#############...........................",
    ".........................########o#o#o#o#o#o#o#o########.........................",
    ".......................######oo#ooo#ooo#ooo#ooo#ooo#######.......................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    ".................#####o#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#####.................",
    "................#####o#o#o#o#o#o#o###ooo#ooo###o#o#o#o#o#o#o#####................",
    "...............#####o#o#o#o#o#o#o##ooooooooooo##o#o#o#o#o#o#o#####...............",
    "..............#####o#o#o#o#o#o#o###ooo#ooo#ooo###o#o#o#o#o#o#o#####..............",
    ".............####oo#ooo#ooo#ooo###ooooooooooooo##oo#ooo#ooo#ooo#####.............",
    "............#####o#o#o#o#o#o#o#o#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#####............",
    "...........#####o#o#o#o#o#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o#o#####...........",
    "...........####o#o#o#o#o#o#o#o##oo#ooooooo#ooo#oo##o#o#o#o#o#o#o#o####...........",
    "..........###oo#ooo#ooo#ooo#oo#ooooooooooooooooooo##ooo#ooo#ooo#ooo####..........",
    ".........####o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.........",
    ".........###o#o#o#o#o#o#o#o#o##ooooooooooooooooooo##o#o#o#o#o#o#o#o#o###.........",
    "........###o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###........",
    ".......#####ooo#ooo#ooo#ooo#oo#ooooooooooooooooooo##ooo#ooo#ooo#ooo#oo####.......",
    ".......####o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####.......",
    "......####o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o####......",
    "......###o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###......",
    ".....###ooo#ooo#ooo#ooo#ooo#oo#oooooo#oooooooooooo##ooo#ooo#ooo#ooo#ooo#o###.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#####o####oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....####o#o#o#o#o#o#o#o#o#o#o##o##ooooooo##ooooooo##o#o#o#o#o#o#o#o#o#o#o####....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo##oo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####ooo#ooo#ooo#ooo#ooo#oo#ooooooooooooo#ooooo##ooo#ooo#ooo#ooo#ooo#oo###....",
    "...####o#o#o#o#o#o#o#o#o#o#o##oo#ooo#ooo#ooo##oo###o#o#o#o#o#o#o#o#o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo##oo#ooo#ooo#ooo#ooo#ooo#ooo####..",
    "..###o#o#o#o#o#o#o#o#o#o#o###ooo#ooooooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    ".###ooo#ooo#ooo#ooo#ooo#oo#ooooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#oo#ooooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o##oo#ooooooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#oo#ooooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#oooooooooo####o#####ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o###ooo#ooo###o#ooo#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#ooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oo#ooooooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo###oooo#ooooooooooooooo##ooo#ooo#ooo#ooo#ooo#ooo#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o##oo###o#ooooooooooo#o###o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o##o##ooooooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".###ooo#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo#o###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..####o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o####..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..###oo#ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#ooo####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o####...",
    "...###o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o###...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "....####ooo#ooo#ooo#ooo#ooo#ooo##ooooooooooooooooooo#oo#ooo#ooo#ooo#ooo#oo###....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o##oooo#oooooooooooooo##o#o#o#o#o#o#o#o#o#o####....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o###o#ooooooo#o#ooo###o#o#o#o#o#o#o#o#o#o####.....",
    ".....###ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#o###.....",
    "......###o#o#o#o#o#o#o#o#o#o#o#o###ooooo#ooo#o#o#o###o#o#o#o#o#o#o#o#o#o###......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooo#ooo##o#o#o#o#o#o#o#o#o#o####......",
    ".......####o#o#o#o#o#o#o#o#o#o#o###ooo#ooo#ooo##o##o#o#o#o#o#o#o#o#o#o####.......",
    ".......#####ooo#ooo#ooo#ooo#ooo#o#ooooooooooooo##oo#ooo#ooo#ooo#ooo#oo####.......",
    "........###o#o#o#o#o#o#o#o#o#o#o##oooooo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o###........",
    ".........###o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o###.........",
    ".........####o#o#o#o#o#o#o#o#o#o#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o####.........",
    "..........###oo#ooo#ooo#ooo#ooo#o#ooooooooooooo#ooo#ooo#ooo#ooo#ooo####..........",
    "...........####o#o#o#o#o#o#o#o#o##oo#ooo#ooo#oo##o#o#o#o#o#o#o#o#o####...........",
    "...........#####o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#o#o#####...........",
    "............#####o#o#o#o#o#o#o#o###ooo#ooo#ooo###o#o#o#o#o#o#o#o#####............",
    ".............####oo#ooo#ooo#ooo#oo#ooooooooooo##ooo#ooo#ooo#ooo#####.............",
    "..............#####o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o#o#o#o#o#o#####..............",
    "...............#####o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#####...............",
    "................#####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#####................",
    ".................#####o#ooo#ooo#ooo#o###o###ooo#ooo#ooo#ooo#####.................",
    "...................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######....................",
    ".....................######o#o#o#o#o#o#o#o#o#o#o#o#o#o######.....................",
    ".......................######oo#ooo#ooo#ooo#ooo#ooo#######.......................",
    ".........................########o#o#o#o#o#o#o#o########.........................",
    "...........................#############o#############...........................",
    ".............................#######################.............................",
    "................................#################................................",
    "........................................#........................................"
  ] };

  const leftHusk = { x: 5, y: 14, rows: [
    "............................................#...............",
    "...........................................###..............",
    "........................................#.###o#.............",
    ".......................................######o#.............",
    "......................................###o###o#.............",
    ".....................................####o#o#oo#######......",
    ".....................................####oo##oo##########...",
    "...................................######oooooooo#########..",
    "................................########o#ooo#o############.",
    ".........................#....##########oooooooo#####o#o####",
    "........................###.#############oo#ooo#o#####o#####",
    ".......................###o########o###o#ooooooo#####o#o####",
    ".......................####o####o#o#####o#ooo#o#o###o#o#####",
    ".......................####ooooo#o#o#o#oo#ooooooo####o#o####",
    "......................####ooooo#oo######o##oooo#o#####o#####",
    ".....................####oo#oooooooo###o#o#ooooooo#o#o#o####",
    "....................######o##oooo#o#o###o##oo#ooo#o###o#####",
    "...................####o#o#o#ooooo#oo##ooo##oooooo#o#o#o###.",
    "..................####o###o#o#o#o#o#o###o###ooo#o#o###o####.",
    ".................####o###o###o##oooo###o#o#o#ooo#ooo#ooo###.",
    "................####o#o#####o#o#o#o#o#######o###o#o###o####.",
    ".............######o#o#o#o###o#o#o#oo####o#ooo##oo#o#o#o###.",
    "............######o###o###o###o#o###o#o#####o#o###o###o####.",
    "...........###oooo#o#o#o###o#ooo#o#####o#o###ooo##oo#oo####.",
    "...........#####o#ooo#ooo#o###o#o#o###o#o#o#o#o#o#####o####.",
    "............#####ooooooooo#####ooo#o###o#o###o#ooooo#o#####.",
    "...........###o###ooooo#o#o###o#o#####o###o###o#o#o###o####.",
    "..........####oo###ooooo#oo####o###o#o#o#o#o#oo###oo#oo####.",
    "..........########o#o#o#o#o#o#######o#o#o#o#######o#o#o####.",
    ".........########ooo###ooo###o#o###o#o#o#o#o###o#ooo#o#####.",
    ".........#########ooooo#o#o###o#####ooo###o#######o###o###..",
    "........#####o#o####ooooooooooo######ooooooooo###ooo#o####..",
    "........####o#o#o####oooo#ooo#o#######ooo#ooo#o###o#o#o###..",
    ".......####o#o#o######oooooooo#o###o###ooooooo###ooo#o####..",
    ".......###o###o#########ooo#o#o#####o###ooo#o#o###o###o###..",
    "......#####o#o#o#######o#ooooooo###o##oo#ooo#oo##ooo#o####..",
    ".....#####o#o#ooo#o###o#o##oo#o#######o#o#o#o#o###o#o#o###..",
    "....###o#ooooooooo#o###ooo###o#o#######ooo##oo###ooo#o####..",
    "....###oooo#ooo#o#o###o#o#o###o###o#####o#o###o###o###o###..",
    ".....#####oooooooooo###o#ooo###o###o###o#ooo##o##ooo#oo###..",
    ".....#########ooo#o#####o#o#o#o###o#o###o#o#o#####o#o#o###..",
    "....#####o#oo###oo#o####oo#ooo#o###o#o##oo#ooo###o#o#o#####.",
    "....######o#o#o###o###o###o#o#####o###o###o#o#####o###o####.",
    "....###o##oo#ooo##oo###o##oo#####o#o#o###oo####o#o#o#oo####.",
    "....####o###o#o#o#####o#o#####o#o#o#o#o#######o#o#o#o#o####.",
    "....###o#o##oo#ooo#####o#o###o#o#o#o#o#o###o#o#o#o#o#o#####.",
    "...#######o#o#o#o#o###o###o###o###o###o###o###o#######o####.",
    "...####o#o###ooo#####o#o#o#o#o#o#######o#o#o#o#o###o#ooo###.",
    "...#####o#o###o###o#o#o#o#o#o#ooo#o###o#o#o#o##oo#o#o#o####.",
    "...####o#o#o#####o#o###o#ooooooooo#o#####o#ooooooo##oo#o###.",
    "...##########oo#o#####ooooo#ooo#o#o#####ooo#ooo#o#o#o#o####.",
    "...####o##oooooo#o#o##o###oooooooooo###o###ooooo#oo#oo#o###.",
    "..#####oo#ooo#o#o###o###o#####ooo#o#######o###o#o#o#o#o####.",
    ".###oooooooooo#ooo#o#o##oo#ooo###o#o#####o#oo###oo##oo#o####",
    "###oo#######o#o#o#####o###o#o#o###o###o###o#o#o###o#o#o#####",
    ".####ooo#oo###oo#o#o#o#o##oo#ooo###o###o##oo#ooo##o#oo#o####",
    "..####o#o#o#o###o###o#o#o###o#o#o#o###o#o###o#o#o#####o#####",
    "...####ooo#ooo###o#o#o#o#o##oo#ooo#o###o#o##oo#ooo#o#o#o####",
    "...#####o#o#o#o#######o###o###o#o#####o###o#o#o#o#####o#####",
    "...######ooo#ooo###o#o#o#o#o##oo#####o#o#o###oo####o#ooo####",
    "....######o#o#o###o#o#o#o#o#o#####o#o#o#o#o#######o#o#o#####",
    "....###o###oo####o###o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o####",
    "....##########o#######o###o###o###o###o###o#######o###o####.",
    "....#####o######ooo##o#o#o#o#######o#o#o#o#o#####o#o#ooo###.",
    ".....###o#####ooo#o###o#o#o###o###o#o#o#o#####o###o#o#o####.",
    ".....#######oooooo###o#o####oo#o###o#o#####ooo###ooo#o#####.",
    ".....#####o#ooo#o#o#######o#o#o###o#####o#o#o#o###o###o####.",
    "....###o#ooooooo#oo####o#ooooooo######oo#ooo#oo##ooo#o#####.",
    "...###o#ooo#####o#o#o#ooooooo#o#####o#o#o#o#o#o###o#o#o###..",
    "...##oooo###oo##oo#ooooooo###o#o###oooooo###oo###ooo#o####..",
    "..###o##o#o#o#o###o#ooo###o###o#####ooo###o###o###o###o###..",
    "...###oo#ooo#ooo#ooo###o#ooo###o###ooo#o#ooo##o##ooo#o####..",
    "....####o#o#o#o##oo#o#o#o#o#o#o####oo#o#o#o#o#####o#o#####..",
    ".....######ooo#o###ooo#ooo#ooo#o####oo#ooo#ooo###o#ooo####..",
    ".......#####o#o#######o#o#o#o#####o###o#o#o#o#####o#o#####..",
    ".........########o#######ooo#####o#o#####oo####o#o#o#o###...",
    ".........#####o#o#############o#o#o#o#o#######o#o#o#o####...",
    "..........#########ooo#oo####o#o#o#o#o#o###o#o#o#o#oo####...",
    "...........#####o#ooooo#o#####o###o###o###o###o#####o####...",
    "...........###oo#ooooooo###o#o#o#######o#o#o#o#o#o###o###...",
    "..........####o#oooo##o#o###o#o###o###o#o#o#o#####o#o####...",
    "..........###o#ooo#####oo##o####oo#o###o#o#####oooo#oo###...",
    "..........####ooo#o#o###o#####o#o#o###o#####o#o#o#o#o####...",
    "..........###ooo#ooo#oo####o#ooooooo######oo#ooo#oo##o###...",
    "..........##ooo#o#o#o#o#o#o#ooooo#o#####o#o#ooo#o#o#######..",
    "..........###o#ooo#ooo##oo#oooo##o#o###ooo#ooo##ooo##o####..",
    "...........#####o#o#o###o#o#oo####o#####o#o#o#####o#######..",
    "............###########o#ooo##oo###o###o#ooo##oo##o##o####..",
    ".............###########o#o###o#o#o#####o#oo##o#o#o#######..",
    ".................######oooo#oo#ooo#o###oooo#oo#ooooo#o####..",
    "....................##o#ooo#o#o#o#######oo##o#o#o#####o###..",
    "....................##o#oooo#ooo#####o#o#ooo#oo####o#o####..",
    "...................####oo#o#o#####o#o###ooo#o#######o#o###..",
    "...................###o#########o#######o##########o#o####..",
    "....................########o#o#o#####o#########o#####o###..",
    "....................###ooooo#ooo#####ooooo####oooo###oo###..",
    "....................###oo#o#o#######o#o#####o#ooo###o#o####.",
    "....................###o###########ooo###o#ooo#ooo###o#####.",
    ".....................###############o###o#o#o#o#o#####o####.",
    "......................########.########o#oooo##o#o###oo####.",
    ".................................###o###o#o#o###o###o#o####.",
    "..................................##oo##oo#oo#o##o###o#####.",
    "..................................########o#o#o#o#####o####.",
    "..................................###ooo##oo#ooo#o########..",
    "...................................###o###o##oo##########...",
    "....................................#######o#o##########....",
    ".....................................###.####o####..........",
    ".........................................####o##............",
    "..........................................###o#.............",
    "...........................................###..............",
    "............................................#..............."
  ] };

  const rightHusk = { x: 56, y: 14, rows: [
    "................#...........................................",
    "...............###..........................................",
    "..............#o###.........................................",
    "..............#o####........................................",
    ".............##o####...#....................................",
    "......#######ooo####..###...................................",
    "...##########o#o######o###..................................",
    "..#########oo#ooo#o###o####.................................",
    ".########o#o#o#o#o###oo#####................................",
    "####o#o###o#oo##o#o#ooo#o#####..............................",
    "###########o#####o#o#o#o########............................",
    "####o#o###o#o###o#oooo##o########...........................",
    "#########o#######o#o#o###o#########...#.....................",
    "####o#o###o#o###o#o##o##o###o#o#####.###....................",
    "###########o###o###o#################o###...................",
    "####o#o#o#o#####o#oo########o#o#o##ooo###...................",
    ".########o#######oo############o#o#oo####...................",
    ".###ooo#o###o###ooo#####o###ooo#oooo#####...................",
    ".####o#####o#o#o#o#o#######o#o#o#oo#######..................",
    ".###o#o#o##oo#oooo#########oo#oooo##o######.................",
    ".####o###o#o#o#oo########o#o#o#ooo##########................",
    ".###ooo#o#o#oooo##o#####ooo#ooooo###o#o#o####...............",
    ".####o#####o#o#o###o###o###o#o#o###o##########..............",
    ".#####o#o#ooo#oo##o#####o#ooo#o###o#####o#o####.............",
    ".####o###o###oo##########o#o#o#################.............",
    ".####oo#ooo#o###o#######o#o#o#o#o#####o#o#o#o###.#..........",
    ".####o###o#o###o#######o###o###o###################.........",
    ".#####o#ooo###o###o#o###o#o#o#o#########o#o#o###o###........",
    ".########o###o###############o#######o#o#o#o#ooo####........",
    "..####o#oo##o#o###o#o#####o#o#o#####o#o#ooo#ooo#####........",
    "..#######o#o###############o###########o#oooo######.........",
    "..####o##oo#o#o###o#o#o###o#o#######o#ooooo#########........",
    "..#######o###o###############o#######o#######o######........",
    "..####o#ooo#####o#o#o#o#o#######o###o#o###o#o###o####.......",
    "..#######o#################################o#########.......",
    "..####o#ooo###o#o#o#o#o#o#o###o#o###o###o#o#o#o#o#####......",
    "..#######o###o#o#o#o#o#oo####o#o#o#o#o#o#oo###########......",
    "..####o#ooo#o#o#ooo#oooo####ooo#ooo#oooooo####o#o#o####.....",
    "..###o###o#####o#o#o#o#####o###o#o#o#oo################.....",
    "..####o#ooo#o#ooo#ooo###o###o#ooo#ooo#######o#o#o#o####.....",
    "..###o#######o###ooo#o#######o#o#oo########o###########.#...",
    ".####oo#o#o#o#o#oo##o#o#####o#o#o###o#o###o#ooo#o#o#######..",
    ".####o#########o###o#######o###o###o#######o#o#o#o#o#o#o###.",
    ".#####o#o#o#o#o###o#o###o###o#o#o#o#o#####o#o#ooooooooo###..",
    ".####o#######o###o###############o#######o###o#o#########...",
    ".####oo#o#o#o###o#o#o#o#o#####o#o#o#o#o###o#o#####o#o####...",
    ".####o#########o###o###########o###o#######o###o###o#####...",
    ".###o#o#o#o###o#o#o###o#o#o###o#o#o###o###o###o#o#o######...",
    ".####o#o#########o###############o#######o###o###o#######...",
    ".###o#ooo#o#o#o#####o#o#o#o#o#######o#o#####o#o#o###o####...",
    ".######o###################################o###o#########...",
    ".###o#oo##o#o#o#o#o#o#o###o#o#o#o#o#o#o#o###o#o###o#o####...",
    ".######o#################################################...",
    "####o#ooo#o###o#o#o#o###ooo###o#o#o#o#o#o#o#####o#o#o####...",
    "#######o###o#o#########o###o#o#############o#o###########...",
    "####o#ooo#ooo#oo####o###o#ooo#ooo#o#o#o#o#o#o#oo####o####...",
    "#########o###ooooo#######o#o#ooooo#o#########o#o#o#######...",
    "####o#o#o#o#ooo#oooo####o#o#ooo#oooooo##o#o#o#o#ooo#o#####..",
    "#####o#####o#######o###o###o#######o#######o###o#o#oooo####.",
    "####o#o#o#o###o#o#o#####o#o#o#o#o#o###o#o#o#o##########oo###",
    "#####o###o###o###o###########o###o###############o###o#####.",
    "####ooo#o###o#o#o###o#####o#o#o#o###o#o#o#o###o#o#o#o#o###..",
    ".####o#####o###o###########o###o###############o###o#####...",
    ".###o#o#o#o#o#o###o#o#o###o#o#o###o#o#o#o###o#o#o#o#####....",
    ".####o###o###o###############o###############o###o#####.....",
    ".####oo#ooo#####o#o#o#o#o#######o#o#o#o###o#####o######.....",
    ".########o#############################################.....",
    ".#####o#ooo###o#o#o#o#o#o#o###o#o#o#o###o#####o###o####.....",
    "..#######o###############################o############......",
    "..####o#ooo#o#o###o#o#o#o###oo####o#o###o#o#o#o#######......",
    "..#######o#####o###########o###o#######o###o#o#o#####.......",
    "..####o#ooo#o#ooo#o#####o###o#ooo#o#####o#o#o#ooo#o###......",
    "..###########o###oo##o#######o#o#oo######o#####ooo####......",
    "..####o#o#o#o#o#ooooo#o#####o#o#ooooo#o#####o####oo####.....",
    "..#####o#######o###oo##o###o###o###ooo#o###o###o##oo####....",
    "...###ooo#o#o#o######oo#o###o#o#o####oo#o###o#o#o#ooo###....",
    "...####o#####o###o####o##########o####oo#o###o###o#####.....",
    "...###o#o#o#o###o#o#o##o######o#o#o#o#o#ooo#o#o#o#####......",
    "...####o#######o###o###oo######o###o###o#oo##########.......",
    "...###ooo#o###o#o#o#o#o###o###o#o#o#o#o###########..........",
    "...####o#o#######o###############o###############...........",
    "...###o#ooo#o#o#########o#o#o###########o######.............",
    "...####o#o#########################o#ooo#######.............",
    "...###o##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o####.............",
    "..#######o#######################o#####ooo#####.............",
    "..####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o###ooo#o##.............",
    "..#######o#o#######################o###o#ooo###.............",
    "..####o#ooooo#o#######o#####o#o###o#o#o#o#ooo###............",
    "..#######o###oo##o#######o#######o###o###o#o####............",
    "..####o#ooo#o#ooo#o###o#o#o#########o#o#o#o#o###............",
    "..#########o###o###o###o#o#o###########o#######.............",
    "..####o#o#o####oo#o###o#o#o#o#o#o#############..............",
    "..#######o###o##oo#######o##oo###o########..................",
    "..####o#o###o#o#o#o###o#o###ooo#o####.#.....................",
    "..###o#####o###o#o#o###o###o#o#o####........................",
    "..####o###o#o#o##oo###o#o#o#ooo#o###........................",
    ".####o#######o###oo######o####o#####........................",
    ".####oo###o###o#o#o#####o#o#o#o#o###........................",
    ".####o#####o######o########o###o####........................",
    ".#####o###o#o#####oo########o#oo####........................",
    ".########o####o####o###############.........................",
    ".#####o###o##oo#o#o######.########..........................",
    ".############ooo#######.....................................",
    "..##########o#o#o#####......................................",
    "...##########oo######.......................................",
    "....#########oo#o####.......................................",
    "...........##o#o####........................................",
    "............#o######........................................",
    "............#o#####.........................................",
    ".............###.#..........................................",
    "..............#............................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 21, 1, 1);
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
    const crack=pulse(frame%62,5,21,28,47),apart=R(crack*10);
    paint(core);
    for(const [husk,sign] of [[leftHusk,-1],[rightHusk,1]]){
      paint(husk,0,0,(x,y,c)=>{
        const dx=R(apart*max(0,1-(y-70)**2/2040));
        dot(x+sign*dx,y,c);
      });
    }
    return canvas;
  };
})();
return durian_mono;
},
function(){
const grapefruit_mono = (() => {
  // グレープフルーツ　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const citrus = { x: -2, y: 2, rows: [
    "........................................................#############........................................................",
    "................................................#############################................................................",
    "............................................#####################################............................................",
    "........................................#############################################........................................",
    ".....................................####################ooo#ooo#ooo####################.....................................",
    "...................................##############ooooooooooooooooooooooooooo##############...................................",
    "................................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############................................",
    "..............................###########ooooooooooooooooooooooooooooooooooooooooooo###########..............................",
    "............................##########oo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#oo##########............................",
    "..........................#########ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########..........................",
    ".........................########o#o#o#o#ooooooooooooo#################ooooooooooooo#o#o#o#o########.........................",
    ".......................########ooooooooooooooooooooo##o#o#o#o#o#o#o#o####ooooooooooooooooooooo########.......................",
    "......................#######ooo#oooooooooooooooooo##o#o#o#o#o#o#o#o#o#o##oooooooooooooooooo#ooo#######......................",
    "....................#######oooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooo###oooooooooooooo#######....................",
    "...................########o#o#ooooooo########ooooo##o###o###o###o###o####oooo###o#####ooooooo#o#o########...................",
    "..................######oooooooooooo####o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o#o##oooooooooooo######..................",
    ".................######o#ooooooooo###o#o#o#o#o##ooo##o#o#o#o#o#o#o#ooo#o##ooo##o#o#o#o#o###ooooooooo#o######.................",
    "................#####ooooooooooo##o#o#o#o#o#o#o##ooo##o#o#o#o#o#o#o#o#o###oo##o#o#o#o#o#o#o##ooooooooooo#####................",
    "...............######o#o#oooooo##o###o###o###o###ooo#o###o###oo##o##oo###ooo#o###o###o###o####oooooo#o#o######...............",
    "..............#####oooooooooo###o#o#o#o#o#o#o#o###oo##o#o#o#o#o#o#o#o#o##oo###o#o#o#o#o#o#o#o###oooooooooo#####..............",
    ".............#####oo#ooooooo###o#o#o#o#o#o#ooo#o##ooo##ooo#o#ooo#o#o#o##ooo##o#o#o#o#o#o#o#o#o##oooooooo#oo#####.............",
    "............#####oooooooooo###o#o#o#o#o#o#o#ooo#o#ooo#ooooo#o#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o##ooooooooooo#####............",
    "...........######o#oooooooo##o###o###o###o###o###o#ooo##ooo##o###o#o#o#ooo###o###o###o###o###o####oooooooo#o######...........",
    "..........#####oooooooooooo#o#o#o#o#o#o#o#o#o#ooo##ooo##ooo#o#o#o#ooo##ooo##ooo#o#o#o#o#o#o#o#o#o#oooooooooooo#####..........",
    "..........####oo#oooooooooo##o#o#o#o#o#o#o#o#o#o#o##oo#ooooo#o#o#o#o#o#oo##ooooo#o#o#o#o#ooo#o#o##oooooooooo#oo####..........",
    ".........#####oooooooooooooo##o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#o#o#o#o#ooo#ooooo#o#o#o#o#ooo#o#o##oooooooooooooo#####.........",
    "........#####o#o#oooooooooooo####o###o###o###o###o###oo##o###o###o####oo#ooooo#######o##oo###o##oooooooooooo#o#o#####........",
    "........####ooooooooooooooooooo###o#o#o#o#o#o#o#ooo##ooo##o#o#o#o#o##ooo##ooo#o#o#o#o#ooo#o###ooooooooooooooooooo####........",
    ".......####o#ooooooooo#####ooooo###o#ooooo#o###o#ooo##oo#ooo#o#o#ooo#oo##ooo#o#o#o#o#ooo#o###ooooo######oooooooo#o####.......",
    "......#####ooooooooo##o#o#o##ooooo##o#ooooo#o#o#o#ooo#oo##o#o#o#o#o##oo#ooo#o#o#o#o#ooo#o##ooooo##o#o#o##ooooooooo#####......",
    "......#####o#oooooo##o###o######oooo###oooo##o###o#o##ooo##o#o###o##ooo#oo#######o#ooo###oooo####o###o####oooooo#o#####......",
    ".....#####oooooooo##o#o#o#o#o#o##ooooo##ooo#o#o#o#o#o##oo#ooo#o#o#o#oo##o#o#o#o#o#o#o###oooo##o#o#o#o#o#o##oooooooo#####.....",
    ".....####ooo#oooo##o#o#o#ooo#o#o###oooo##o#o#o#o###o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o##oooo###o#o#o#o#o#o#o#ooooo#ooo####.....",
    ".....####oooooooo#o#o#o#o#o#ooo#o#o##oooo###ooo#o#o#o#o#oo#oo#o#o##oo#ooo#o#o#ooo###oooo##o#o#o#o#o#o#o#o#o#oooooooo####.....",
    "....#####o#oooooo####o###o###o#ooo#####oooo##o#o#o###o##oo#o#o#####oo####o###o####oooo###ooooo###o###o###o##oooooo#o#####....",
    "....####oooooooo##o#o#o#o#o#o#o#ooo#o#o##ooo###oo#o#o#o##oo#o#o#o#oo#oo#o#o#o####ooo##o#ooooo#o#o#o#o#o#o#o##oooooooo####....",
    "....#####ooooooo#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o#o#o#oo##o#o##oo#o#o#o#o###ooo###o#ooooo#o#o#o#o#o#o#o#o#ooooooo#####....",
    "...####oooooooo###o#o#o#o#ooo#o#o#o#o#ooo####ooo##ooo#o#o#oo##o##oo#o#o#o#o##oooo###ooo#ooo#o#o#ooo#o#o#o#o###oooooooo####...",
    "...####o#oooooo##o###o###o#oooo##o###o###o#####ooo###o####oo#o###oo##o#####ooo###o#o#o###o####oo#o###o###o####oooooo#o####...",
    "...####oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o#o##o#####o##o#o###ooo##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo####...",
    "...####o#oooooo##o#o#o#o#o#o#o#o#o#o###o#o#o#o#o##ooo##o#o#########o#o##ooo##ooo#o#o###o#o#o#o#o#o#o#o#o#o#o##oooooo#o####...",
    "..####ooooooooo#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o###ooo#######o#######ooo###o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooooooooo####..",
    "..#####o#oooooo##o###o###o#ooooooo###o###o###o###o####oo###ooo#ooo###oo##o###o###o###o###o#ooo#ooo#o#o###o####oooooo#o#####..",
    "..####oooooooooo##o#o#o#o#o#ooooooooooooo#o#o#o#o#o#o#####ooooooooo#####o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#o##oooooooooo####..",
    "..####oo#oooooooo######o#o#o#o#ooo#o#o#o#ooo#ooo#o#o#o#o##oo#ooo#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######oooooooo#oo####..",
    "..####ooooooooooooooooo################################o##oo#oo##oo##o#################################oooooooooooooooo####..",
    ".######o#oooooooooooooooooooooooooooooooooooooooooooooo##o#oo###oo#o##oooooooooooooooooooooooooooooooooooooooooooooo#o######.",
    ".#####oooooooooooooooo#################################o##oooo#oooo##o################################ooooooooooooooooo#####.",
    ".#####oo#oooooooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooo#oo##o#o#o#o#ooo#ooo#o#o#o#ooo#o#o#o#o######oooooooo#oo#####.",
    ".#####oooooooooo##o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#o#####ooooooooo#####o#o#o#o#o#o#ooooooooooooo#o#o#o#o#o##oooooooooo#####.",
    ".######o#oooooo##o###o###o#ooo#ooo###o###o###o###o####oo###ooo#ooo###oo##o###o###o###o###o##oooooo###o###o####oooooo#o######.",
    "######ooooooooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###ooo#######o#######ooo###o#o#o#o#o#o#o#o#ooooo#o#o#o#o#o#o#ooooooooo######",
    "#######o#oooooo##o#o#o#o#o#o#o#o#o#o###o#o#o#ooo##ooo##o#o#########o#o##ooo##o#o#o#o###o#o#o#o#o#o#o#o#o#o#o##oooooo#o#######",
    "#######oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo##ooo###o#o##o#####o##o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo#######",
    "#######o#oooooo##o###o###o###oo##o###o###o#o###ooo###o####oo#o###oo##o#####ooo###o#o#o###o####oooo###o###o####oooooo#o#######",
    "#######oooooooo###o#o#o#o#ooo#o#o#ooo#ooo###oooo##o#o#o#o#oo##o##oo#o#o#ooo##ooo####ooo#o#o#o#o#ooo#o#o#o#o###oooooooo#######",
    "##########oooooo#o#o#o#o#o#o#o#o#ooooo#o###ooo###o#o#o#o#oo##o#o##oo#o#o#o#o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#########",
    "########o#oooooo##o#o#o#o#o#o#o#ooooo#o##ooo####o#o#o#oo#oo#o#o#o#oo##o#o#o#oo###ooo##o#o#ooo#o#o#o#o#o#o#o##oooooo#o########",
    "###########oooooo####o###o###o#ooooo###oooo##o###o###o##oo###o###o#oo####o###o#o##oooo###o##oo###o###o###o##oooooo###########",
    "#####o###oooooooo#o#o#o#o#o#o#o#o#o##oooo###ooo#o#o#ooo#oo##o#o#oo#oo#o#o#o#o#ooo###oooo##o#o#ooo#o#o#o#o#o#oooooooo#########",
    "#####o###o#o#ooooo#o#o#o#o#o#o#o###oooo##o#o#o#o###o#o#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o##oooo###o#o#ooo#o#o#o##oooo#o#o###o#####",
    "#####o####o#oooooo##o#o#o#o#o#o##oooo###o#o#o#o#o#o#o##oo#o#o#o#ooo#oo##o#o#o#o#o#ooo##ooooo##o#o#o#o#o#o##oooooo#o##########",
    "#####o#######oooooo##o###o######oooo####oo###o###o#oo#ooo####o###o##ooo##o#######ooooo###oooo####o###o####oooooo#############",
    "#####oo####ooooooooo##o#o#o##ooooo##o#ooo#o#o#o#o#ooo#oo##o#o#o#o#o##oo#ooo#o#o#o#ooooo#o##ooooo##o#o#o##ooooooooo####o######",
    "#####o#o###o##ooooooo######ooooo###o#ooo#o#o###o#ooo##oo#ooo#o#o#ooo#oo##ooo#o#o#o#ooooo#o###ooooo#####ooooooooo#o#####o#####",
    "#####oooo###o#ooooooooooooooooo###o#ooo#o#o#o#o#ooo##ooo##o#o#o#o#o##ooo##ooo#o#o#o#o#o#o#o###ooooooooooooooooo#o###o#o######",
    "#####o#o#####o#o#oooooooooooo####o#ooo###o###o##ooo##oo##o###o###o####oo#o#o#o#######o###o###o##oooooooooooo#o#o#####o#######",
    "#####ooooo####o#oooooooooooo##o#o#ooo#o#o#o#o#ooooo#ooo#o#o#o#o#o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o##oooooooooooo#o#####o#o######",
    ".####o#o#o####oo#oooooooooo##o#o#ooo#o#o#o#o#ooooo##oo#o#o#o#o#o#ooooo#oo##o#o#o#o#o#o#o#o#o#o#o##oooooooooo##o####o###o####.",
    ".####oooooo####oo#ooooooooo#o#o#o#o#o#o#o#o#o#ooo##ooo##ooo#o#o#o#ooo##ooo##ooo#o#o#o#o#o#o#o#o#o#ooooooooo#oo####o#o#o#####.",
    ".####o#o#o#o#######oooooooo##o###o###o###o###o#o#o#ooo###o###o###ooooo#ooo###o###o###o###o###o####oooooooo#######o###o######.",
    ".####oooooooo####oo#oooooooo##o#o#o#o#o#o#o#o#o#o#ooo#o#ooo#o#o#o#ooooo#ooo#o#ooo#o#o#o#o#o#o#o###ooooooo#oo####o#o#o#o#####.",
    ".######o#o#ooo####oo#oooooooo##o#o#o#o#o#o#o#o#o##ooo##o#o#o#ooo#o#ooo##ooo##o#ooo#o#o#o#o#o#o###ooooooo##o####o###o########.",
    ".#####ooooooooo####oo#ooooooo###o#o#o#o#o#o#o#o###oo##o#o#o#o#o#o#o#o#o##oo###o#o#o#o#o#o#o#o###ooooooo#oo####o#o#o#o#o#####.",
    "..#####o#o#ooo#o#######o#oooooo##o###o###o###o###ooo#o##oo###oo##o###o###ooo#o###o###o###o####oooooo#o#######o###o###o#####..",
    "..####ooooooooooo####oo#oooooooo##o#o#o#o#o#o#o##oo###o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#o#o#o##oooooooo#oo####o#o#o#o#o#o####..",
    "..#####o#o#ooooo#o#####o##oooooooo###o#o#o#o#o##ooo##o#ooo#o#o#o#o#o#o#o##ooo##o#o#o#o#o###ooooooooo#o#####o###o###o#######..",
    "..#####oooooooooooo#####o#oooooooooo##o#o#o#o###ooo#o#o#o#o#o#o#o#o#o#o#o#ooo###o#o#o####oooooooooo#o#####o#o#o#o#o#o######..",
    "..#####o#o#o#ooooo#o#########o#ooooooo#########oooo##o###o###o###o###o####ooooo########ooooooo#o#########o###o#######o#####..",
    "...####ooooooooooooooo#####oo#ooooooooooo###ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooooooooooo#oo######o#o#o#o#o#o#o#####...",
    "...######o#o#o#ooooo#oo######o#o#oooooooooooooooooo##o#o#o#o#o#o#o#o#o#o##oooooooooooooooooo###o#######o###o###o###o######...",
    "...#####ooooooooooooooooo######oo#oooooooooooooooooo####o#o#o#o#o#o#o#o##oooooooooooooooooo#oo######o#o#o#o#####o#o#o#####...",
    "....#####o#o#o#o#ooo#o#o#o#######o#####o#ooooooooooooo#################ooooooooooooo#o#####o#######o#o###o#######o#######....",
    "....#####oooooo###oooooooooo#######oo#o#ooooooooooooooooooooooooooooooooooooooooooooo#o#oo########o#o#o#o#o#ooo#o#o######....",
    "....#####o#o#o#o#ooooooo#ooo#o########oo###o#ooooooooooooooooooooooooooooooooooo###o#oo########o#o#o#o#o###o###o###o#####....",
    ".....#####oooooooooooooooooooooo#########oo#o#o#ooooooooooooooooooooooooooooo#o#o#oo##########ooo#ooo#o#o#o#o#o#o#o#####.....",
    ".....######o#o#o#o#ooooooo#o#o#o#o###########o#########o#o#o#o#o#o#o#o#######o#o###########o#o#o#o#o#o###o#######o######.....",
    "......####ooooooooooooooooooooooooooo############oooooo#o#o#o#o#o#o#o#oooooo############o#o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    "......#####o#o#o#ooo#ooooooo#ooo#ooo#ooo#################ooo#ooo#ooo#################o#o#o#o#o#o#o#o#o#o###o###o#######......",
    ".......####ooooooooooooooooooooooooooooooooo#####################################oooo#ooo#ooo#ooo#ooo#o#####o#o#o#####.......",
    ".......######o#o#o#o#o#o#ooooooo#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#o#o#o#########o########.......",
    "........#####oooooo###ooo#oooooooooooooooooooooooooooooo#############oooooooooooo#o#o#o#o#o#o#o#o#o#####ooo#o#o######........",
    "........#####o#o#ooo#ooo###o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###o###o###o#####........",
    ".........#####ooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#####.........",
    ".........######o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o###o######.........",
    "..........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "...........######ooo#ooo#ooo#ooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o###o###o######...........",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo##o#o#o#o#o######............",
    "............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o###o#######............",
    ".............######ooooooooooo#ooooo#oooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o###o#o###o#o#o#o#######.............",
    "..............#######ooo#ooo#####oo###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o###oo##o#o#o#######..............",
    "...............######ooooooooo#ooooo#oooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#######...............",
    "................#######o#o#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#o#######................",
    ".................######oooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.................",
    "..................#######ooo#ooo#ooo#ooo#ooo#ooo##oo#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o###o###o#o#o#o#o#######..................",
    "...................#######oooooooooooooooo#ooooo###oooooooooooo#ooooo#ooo#ooo#ooo#o###o#o#ooo#ooo#o#######...................",
    "....................#######o#o#o#o#o#o#o#####o#o###o#o#o#o#o#o###o#o#o#o#o#o#o###########o#o#o#o#o#######....................",
    "......................########o#o#o#o#o#o###o#o#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o########......................",
    ".......................########o###o###o##oo###o###o###o###o###o###o#######o###o###o###o###o##########.......................",
    ".........................#########o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#########.........................",
    "..........................###########o###o###o########################o######o###o###o###o#########..........................",
    "............................##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########............................",
    "..............................#############o###o###o###o###o###o###o###o###o###o###o###########..............................",
    "................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############................................",
    "..................................###################o###o###o###o###o###o#################..................................",
    "....................................#####################################################....................................",
    ".......................................###############################################.......................................",
    "..........................................#########################################..........................................",
    "..............................................#################################..............................................",
    ".....................................................###################....................................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  const { round:R, sin, cos, PI, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(citrus);
    for(let i=0;i<10;i++){
      const phase=(t+60-i*6)%60;
      const a=(i+.5)*PI/5,r=24+R(phase*.8);
      if(phase<14) glint(60+R(r*cos(a)),48+R(.75*r*sin(a)),min(7,2*(13-phase),phase));
    }
    return canvas;
  };
})();
return grapefruit_mono;
},
function(){
const passionfruit_mono = (() => {
  // パッションフルーツ　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const rind = { x: -2, y: 2, rows: [
    ".......................................................###############........................................................",
    "................................................#############################.................................................",
    "...........................................#######################################............................................",
    "........................................################ooo#ooo#ooo#oo###############.........................................",
    ".....................................############o#o#o#o#o#o#o#o#o#o#o#o#o#o############......................................",
    "..................................##########o#ooo#ooo#ooooooooooooooooooo#ooo#ooo##########...................................",
    "................................#########o#o#o#ooooooooooooooooooooooooooooooo#o#o#o#########.................................",
    "..............................#######oo#ooooooooooooooooooooooooooooooooooooooooooo#ooo########...............................",
    "............................#######o#o#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#######.............................",
    "..........................######o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######...........................",
    ".........................######o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######..........................",
    ".......................#####ooo#ooooooooooooooooooooooooooooooooooo#ooooooooooooooooooooooooooo#o#####........................",
    "......................#####o#o#ooooooooooooooooooooooooooo#ooooooo#ooooooooooooooooooooooooooo#o#o#####.......................",
    "....................######ooooooooooooooooooooooo#oooooooooooo#oooooooooooooooooooooooooooooooooo#oo#####.....................",
    "...................######o#ooooooooooooo#oooooooooo#######################oooooooooo#ooooooooooooo#o######....................",
    "..................####o#ooooooooooooooooooooooo#####ooo#ooo#ooo#ooo#ooo#oo####ooooo#ooooooooooooooooooo####...................",
    ".................####o#oooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooo#o####..................",
    "................####o#ooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooo####.................",
    "...............####o#ooooooooooo#ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#ooooooooooo#o####................",
    "..............###oo#oooooooooooooooo##o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#ooooooooooooooo####...............",
    ".............####o#ooooooooooooooo###o#o#o#o#o#o#o#o###o###o###o###o###o###o#o#o#o#o#o#o###ooooooooooooooo#o####..............",
    "............####o#oooooooooooooo##ooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooooo##oooooooooooooooo####.............",
    "...........####o#ooooooooo#oooo##o#o#o#o#o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#o##oooo#ooooooooo#o####............",
    "..........####o#ooooooooooo#oo##ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oo#oooooooooooooooo####...........",
    "..........###o#ooooooooooooo###o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o###ooooooooooooo#o###...........",
    ".........###o#ooooooooooooo##oooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooooo##ooooooooooooooo###..........",
    "........#####ooooooooooooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#o#ooooooooooooo#####.........",
    "........####ooooooo#ooooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#oooooooooooooo###.........",
    ".......####o#ooooooooo#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#ooooooooo#o####........",
    ".......###ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#ooooooooooo#o###........",
    "......###o#ooooooooooo###o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o###ooooooooooo#o###.......",
    "......###ooooooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oo#oooooooooooo####.......",
    ".....####o#oooooooooo##o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o##oooooooooo#o####......",
    ".....###o#ooooooo#oo#oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooooo#oooo#ooooooo###......",
    ".....####ooooooooo#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#ooooooooo####......",
    "....####ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#oooooooooooo###.....",
    "....###o#oooooooooo##o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oooooooooo#o###.....",
    "....###ooooooooooo#oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo#oooooooooo####.....",
    "....###o#ooooooooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#ooooooooo#o###.....",
    "...###o#oooooooooo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oooo#ooooooo###....",
    "..#####ooooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#ooooooo#####...",
    ".#####ooooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooo#o#####..",
    ".######oooooooooo##o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oooooooooo######..",
    "######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo######.",
    "########ooooooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o##oooooooooo#######.",
    "######o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooo#o######.",
    "########oooo#o#o#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#ooooo#######.",
    "######o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooooo######.",
    "########ooooooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooooo#######.",
    "######o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooooooo#o#######",
    "#######o#oooooooo##o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oooooooo#o########",
    "########ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oooooooooo##o#####",
    "#######o#ooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#o#ooooo#o########",
    "#######oooooo#oooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oooooooooo#########",
    "##########oooooooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooooooooo##########",
    "########o#oooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oooooooo#o###o#####",
    ".##########oooooooo####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##oooooooo#o##########",
    ".#####o###ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#oooooooooo##o#######",
    ".########o##oooooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#o#ooooooo#o##########",
    ".#####o###o#ooo#oooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#ooooooo#####o#####",
    ".######o#####oooooooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o####oooooooo#o###########.",
    ".#####o#o##ooooooooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oooooooooo#####o######.",
    ".#############oooooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooooooooo#############.",
    ".#####o#oo##o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooooooo#o###o###o####.",
    "..#####o#o###o#ooooooo#o#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#ooooooo#o#############.",
    "..####o#ooo###o#ooooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooooo#ooo#o###o###o######.",
    "..#########o###o##oooooooo#o#o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#ooooooooo#o###############.",
    "..######o#o#o###o#ooooooooo##oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#o###o###o########.",
    "..#####o###o#####o#ooooooooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooooooooo#o#################.",
    "...#####o#ooooo###o#oooooooooo#oo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#oo#ooooooo#oo##o###o###o#####..",
    "...########o#o#####o##oooo#oooo##o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o##oooo#ooooo#o##################..",
    "...#####o#o#ooo#o###o#oooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo#o###o###o###o#######..",
    "...########o#o#o#####o##oooooooooo###o#o###o###o###o###o###o###o###o###o###o###o###o###o###oooooooooo##o####################..",
    "....####o#o#ooooooo###ooo#ooooooo#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo##oooooooooo#o#o###o###o###o###o####...",
    "....#########o#o#o#########ooooo#ooooo###o###o###o###o###o###o###o###o###o###o###o#o###ooooo#ooooo#########################...",
    "....######o#ooooooo#o####oo#ooooooooooooo###ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##ooooooooooooo#o#####o###o###o###o######...",
    "....#######o#ooooo#o#######o###oooooooooooo####o#o#o###o###o###o###o###o###o#o####oooooooooooo###o#########################...",
    ".....#####o#o#ooooooooo#o###o#o#ooooooooo#ooooo####ooooooooooooooooooooooo####ooooooooooooooo#ooo#####o###o###o###o#######....",
    ".....##########ooooo#o#o#######o###ooooo#oooooooooo#######################oooooooooo#ooooo###o############################....",
    ".....#####o#o#o#ooooooo#o#o#####ooo#o#oooooooooooooooooooooooo#oooooooooooo#ooooooooooooo#o#o#######o###o###o###o###o#####....",
    "......#####o###o#ooooo#o#o#o#######o####oooooooooooooooooo#ooooooo#oooooooooooooooooo####o###############################.....",
    "......######o#o#ooooooooooooo#o#######ooo#ooooooooooooooo#ooooooooooooooooooooooo#o#o#oo######o###o###o###o###o###o######.....",
    ".......############ooooo#o#o#o###########o######ooooooooooooooooooooooooooooo######o#####################################.....",
    ".......#####o#o#o#o#ooo#ooo#ooo#o#o#o#######ooo#o#o#o#ooooooooooooooooo#o#o#ooo#o#######o###o###o###o###o###o###o#######......",
    ".......########o###o#o#o#o#o#o#o###o###o#########o#o#o#################o#o#o############################################......",
    "........####o#o#o#o#o#o#ooooooooooo#o#o#o#o############oo#ooo#ooo#ooo#############o###o###o###o###o###o###o###o###o####.......",
    "........#####################o#o#o#o#######################################################################o###########.......",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o###o###o###o###o###o###o###o###o#####........",
    ".........######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o##########################################........",
    "..........######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o##oo###o######.........",
    "..........###############################################################################################o###########.........",
    "...........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o#######..........",
    "...........########o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###########################o###########...........",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o########...........",
    ".............########################################################################################o############............",
    ".............#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###oo##o########.............",
    "..............#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###########################o#############.............",
    "...............#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o#####..............",
    "................###############o#################################################################o#############...............",
    "................######o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o###o###o######...............",
    ".................######o###o###o#o#o###o#o#o###o###o###o###o###o###############################o##############................",
    "..................######o#o#o#o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o###o###o###o###o###o###o###o#ooo###o###o######.................",
    "...................##################o#########o#o#########################################o################..................",
    "....................######o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o###o###o###o###o###o###o###ooo#o###o###o######...................",
    ".....................######o###o###o###o#o#o###o###o###o###############################o#o################....................",
    "......................########o#o#o#o#o#ooooo#o#o#o#o#o###o###o###o###o###o###o###o##ooo##o###o##########.....................",
    ".......................####################o#o#####################################o#o##################......................",
    "........................########o###o###o###ooo#o###o###o###o###o###o###o###o###ooo#o###o###o#########........................",
    "..........................#######################o#o#########################o#o#####################.........................",
    "...........................###########o###o###o###o#ooooooo###o###o###o#ooooo#o###o###o###o#########..........................",
    ".............................############################o#o#o#o#o#o#o#o##########################............................",
    "..............................##########o###o###o###o###o###o###o###o###o###o###o###o############.............................",
    "................................###############################################################...............................",
    "..................................############o###o###o###o###o###o###o###o###o##############.................................",
    "....................................#######################################################...................................",
    "......................................######################o###o########################.....................................",
    ".........................................#############################################........................................",
    "............................................########################################..........................................",
    "................................................################################..............................................",
    "......................................................#####################..................................................."
  ] };

  const jelly = { x: 21, y: 26, rows: [
    "................................#####.........................................",
    "..............................##ooooo##......#####............................",
    ".............................#o#o#o#o#o#o#o###o#o###..........................",
    "...........................o#ooooooooooo#o#ooooooooo#.........................",
    "..................######o#o#o#ooooo#o#ooo#ooooooo#ooo#o#......................",
    "................##ooooo##o##oooooo####oo#ooooooo#ooooo#ooo#...................",
    "...............#o#o#o#o#o#o#o#o###o#######o#ooo#####o###o#o#o.................",
    "..............#o#ooo#ooo#o##oooo#######o#oooo##o####oo#o#oo#####..............",
    ".............#o#ooooo#o#o#o#o#oo#######o##ooo#######o###o###o#o###............",
    "............o#oooooo####ooo##oooo#####oo#oooo#######oo#o#ooooooooo#...........",
    "...........#o#o#o###o#####o#o#o#o#o#o#o#o#o#o#######o#o#o#ooo#o#o#o#..........",
    ".........ooo##oo#o#######oo##o##ooooo#######oooo#ooo#o#o#ooooo#o#ooo#o........",
    "........o#o#o#o#o#########o#o#o#########o#o###ooo###o###o#ooo#####o###o.......",
    ".......ooo#ooo#oooo#####oo#ooo#ooo#o#ooooooooo#####ooo#oooo##o####oo#o#o......",
    "......o#######o#o#o#o#o#o#######o#o#o#ooo#o#o#o#o#o#o###o#o#######o###o#o.....",
    ".....o##ooooo##o##oo#oo###ooooo##o#o#ooooo#o#ooo#ooo#o#o#oo#######oo#ooo#o....",
    ".....#ooo#ooo#o#o#######o#ooo#ooo###o#ooo#####o###o#####o#o#######o#o#o#o#....",
    "....#ooooooooooo#o#ooo#ooooooooooo#oooo##o####oo###ooooo##oooo#ooo#ooo#ooo#...",
    "...#o#ooooo#o#o#o#o#o#o#ooooo#o#o###o#o#######o###o#o#o#o###o#o###o#####o#o#..",
    "...#oooooo####ooo#oo##oooooo####oo#o#oo#######o#ooooooooooo########ooooo##oo..",
    "..o#o#oo##o####oo#o#o#ooo###o#####o#o#o########oo#ooo##oo#oo##o###ooo#ooo###o.",
    "..##oooo#######oo##oo#oooo#######oo##ooooo#ooo#oooooo####ooo#o##ooooooooooo#o.",
    "..o#o#o#########o#o#o#o#o#########o#o###o#o#####o#o##o####o#####o#ooo###o#o##.",
    ".ooo#oooo#####oo#ooo#o#oooo#####oo#o#oo####o#ooo##o#######oo#o#oooooo####ooo#o",
    ".#o#o#ooo#o#o#o#o#o#o#o#o#ooo#o#####o#o###o#o#o#o#########oo###oo#o##o####oo##",
    ".o#oo#####ooo##ooo#####o##ooo##ooooo####ooooooooooo######oo#oo#oooo#######oo#o",
    ".#o###o#o#####o###o#o#o#######o#o#o#o###o#ooo###o#o#####o###o###o#o#######o###",
    ".o#o#ooo#ooo#oo#ooooooooo#o#oooooooooo#o#oooo####ooo#ooo#####oo#oooo#####oo##o",
    ".#o#ooo#o#o#o##oooooo#ooo##oo#ooo##oo###o#o##o####o#####o#ooo#####ooo##oo###o#",
    "#ooooooo#oooo#ooooooo#oooo#oooooo####o#oooo#######oo##ooooooooo#o#####oo###ooo",
    "##o#ooo#####o#o#oooo####o###o#o##o######o#o#######o###ooooo#o#o###o#o###o#o#o.",
    "#ooo###o######oooo##o####o#oooo#######o##ooo#####oo#ooooooo#oo#o#ooo#ooo#ooo#.",
    "##o#o#######o#ooo##########oo#o#######oo##o#o###o###o#oooo####o#ooo#o#o#o#o#o.",
    "#oooo############o#######oo#oooo#####o#####ooooo####oooo##o##ooooooo#ooooo#o..",
    ".#o#o#######o#o#o#######o#####o#o#####o#o#o#####o#o#o#o#######o#ooo#####o###..",
    "..#o#ooo##ooooooooo#o#ooo######oooo#ooooooooo#oo#oo#oooo#####ooo###o#####o#...",
    "...###o###ooooooo#oo##o###o#o#o####oooooo#ooo###o#####ooo#####o#o#######o##...",
    ".....###ooooooo#ooooo###ooooooooo#ooooooo#ooooo##ooooo##ooo##oooo#######oo#...",
    "......o#o#oooo####o#o###ooooo#o#o#o#oooo####o###o#o#o#o###o#o#o#o#######o#....",
    ".......#oooo##o####oo#oo#ooo##oo##oooo##o#####ooooooooooo####o#o#ooo#ooo#.....",
    ".......#o#oo#######oo#o#oooo####o#ooo#########oooooo##ooo###o#o###o#o###......",
    ".......#oooo#######oo#oooo##o#####oo#########oooooo####ooo#ooo#oo#####........",
    "........##o#o#####o###o#o###########o#o#o#####o#o##o####o###o#o#o#o#..........",
    ".........#ooooo#ooo###oo#o########ooooooooo##oooo#######oo#o#ooo#oo...........",
    "..........##o#ooo###o###o#o#######ooooooo#oo##ooo#######o###o#o#o.............",
    "............#####o#ooo##ooooo#o#ooooooo#ooooo#oooo#####oo##ooo#o..............",
    "..................o#o#o###o#o#o#o#oooo####o#o###o#o###o###o#o.................",
    "....................#ooo#o######oooo##o####oo#o##ooooo###oo...................",
    ".......................#o#o#o#o#o#oo#######oo#o#o#####o#......................",
    "...........................ooo##oooo#######oo##ooo#o..........................",
    "................................##o#o#####o###................................",
    ".................................#ooooo#ooo#..................................",
    "..................................##o#ooo##...................................",
    "....................................#####....................................."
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

  function glint(x, y, r) {
    for (let i = -r; i <= r; i++) {
      const width = Math.floor((r - Math.abs(i)) ** 2 / (r * 3 || 1));
      for (let j = -width; j <= width; j++) {
        dot(x + i, y + j, 'o');
        dot(x + j, y + i, 'o');
      }
    }
  }

  const { round:R, sin, cos, PI, min } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%48,phase=t*PI/24;
    paint(rind);
    paint(jelly,0,0,(x,y,c)=>{
      const dx=R(2.4*sin(phase+.105*(y-60)));
      dot(x+dx,y+R(2*cos(phase)),c);
    });
    for(let k=0;k<3;k++){
      const beat=(t+16*k)%48;
      if(beat<9) glint([36,67,81][k],[50,38,62][k],min(beat*2,(8-beat)*2,6));
    }
    return canvas;
  };
})();
return passionfruit_mono;
},
function(){
const cacao_mono = (() => {
  // カカオの実　12fps・66コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const fruit = { x: 13, y: 1, rows: [
    "............................................###................................................",
    "..........................................#######..............................................",
    "........................................###########............................................",
    "......................................##############...........................................",
    "....................................##################.........................................",
    "..................................##########o###########.......................................",
    "................................#########o#o#o#o##########.....................................",
    "...............................###########o###o###o########....................................",
    ".............................########o#o#o#o#o#o#o#o#########..................................",
    "............................########o###o#######o###o##########................................",
    "..........................#########o#o#o#o#######o#o#o#o########...............................",
    ".........................#########o###o###############o##########..............................",
    ".......................########o#o#o#o#####o#ooo#####o#o#o#########............................",
    "......................##########o#########o#o###o#######o###o#######...........................",
    ".....................########o#o#o#####ooo###oo##########o#o#o########.........................",
    "....................##########o#######o###ooooooooo#######o###o########........................",
    "...................######o#o#o#o###o#oo#oooooooooooo#######o#o#o########.......................",
    "..................######o###o#####o#o###ooooooooooooo#######o###o#########.....................",
    ".................######o#o#o####oooooo#ooooooooooooooo#oo####o#o#o#o#######....................",
    "................######o###o#####o#o#o#ooooooooooooooooo#o#o###o###o########....................",
    "...............######o#o#o####oo#ooo##ooooooooooooooooo##ooo#####o#o#o#######..................",
    "..............######o###o#####o#o#o###ooooooooooooooo#oo##o#o#######o#########.................",
    ".............######o#o#o####oooooooo#ooooooooooooooooooo#oooooo####o#o#o#######................",
    ".............#####o###o#####o#o#o#o##oooooooooooooooooo###o#o#o#######o#########...............",
    "............#####o#o#o####oo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#####o#o#o#######..............",
    "...........#####o###o#####o#o#o#o#o#o#ooooooooooooooo#ooo#o#o#o#o#######o#########.............",
    "..........#####o#o#o####ooooooo#oooo#ooooooooooooooooooo#oooooooooo####o#o#o#######............",
    ".........#########o#####o#o###o######oooooooooooooooooo###o#o#o#o#o#######o########............",
    ".........######o#o####oo#o#oooooooo##oooooooooooooooo#oo#ooo#ooo#ooo#####o#o#o######...........",
    "........########o#####o#o#ooooooooooo#ooooooooooo###o#####o#o#o#o#o#o#######o########..........",
    "........#####o#o#o###ooo#ooooooooooooo#oooooooo##ooooooooo##ooooooooooo####o#o#o######.........",
    ".......#######o#####o#o#ooooooooooooooo#oooooo#oooooooooooo###o#o#o#o#o#######o#######.........",
    ".......####o#o#o###o#o##ooooooooooooooo##oooo#ooooooooooooooo#oo#ooo#ooo#####o#o#o#####........",
    "......######o#######o##ooooooooooooooooo##oo#oooooooooooooooo###o#o#o#o#o#######o#######.......",
    "......#####o#o####oooo#ooooooooooooooooo#oo##ooooooooooooooooo##ooooooooooo##o#o#o######.......",
    ".....#####o###o###o#o#ooooooooooooooooo#o#o#ooooooooooooooooooo#o#o#o#o#o#o###o###o######......",
    ".....####o#o#o###ooo##ooooooooooooooooooo###ooooooooooooooooooo##ooo##oo#ooo###o#o#o#####......",
    "....########o#####o#o#ooooooooooooooooooo##oooooooooooooooooo#oo####o#####o#o###o###o#####.....",
    "....#####o#o#o##ooooo#ooooooooooooooooooo##ooooooooooooooooooooo##ooooooo##oo####o#o#o####.....",
    "...#######o#####o#o#o#ooooooooooooooooo#o##oooooooooooooooooooo##ooooooooo##o#####o########....",
    "...######o#o###o#ooo#ooooooooooooooooooooo#oooooooooooooooooooo#ooooooooooo##oo##o#o#o#####....",
    "...#####o###o###o#o#o#ooooooooooooooooooo#ooooooooooooooooooo##ooooooooooooo##o#####o#######...",
    "..#####o#o#o###oooooo#ooooooooooooooooooo##oooooooooooooooooo##ooooooooooooo##oo###o#o#o####...",
    "..########o###o#o#o#o#ooooooooooooooooo#o###ooooooooooooooooo#ooooooooooooo#o#o#######o#####...",
    "..#####o#o#o##oo#ooo##ooooooooooooooooooo##oooooooooooooooooo#ooooooooooooooo#oo###o#o#o#####..",
    ".#######o#####o#o#o#o#ooooooooooooooo#o#o##oooooooooooooooooo#ooooooooooooooo#o#o###o###o####..",
    ".######o#o####oooooooo#ooooooooooooooooo#o##ooooooooooooooooo#ooooooooooooooo#oooo###o#o#####..",
    ".#####o###o###o#o#o#o###ooooooooooo#ooo###o#ooooooooooooooo##oooooooooooooo#oo##o#####o#######.",
    ".####o#o#o###ooo#ooo#o##oooooooooooooo###oo##ooo#ooooooooooo##ooooooooooooooo#oo#o###o#o######.",
    ".#######o#####o#o#o#o#o#o##oo#ooo#ooo#o#o#o####oo#####ooo#o#o#ooooooooooooooo#o#o#o#####o#####.",
    "#####o#o#o###ooooooooo###oo####ooooo#o#ooo##ooooooooo##ooo#oo#ooooooooooooooo#ooooo##o#o#o####.",
    "######o#######o#o#o###ooooooooo##oo#o#o#o#ooooooooooooo#o#o###o#ooooooooooo#o#o#o#o###o########",
    "#####o#o#o###ooo#oo#ooooooooooooo#o##ooo#ooooooooooooooo#o#####ooooooooooooo##oo#oo####o#o#####",
    "####o###o#####o#o##oooooooooooooo###o#o#ooooooooooooooooo#o#o##oo#ooo#ooo#o###o#o#o#####o######",
    "#####o#o#o###oooo#ooooooooooooooooo#oo##ooooooooooooooooo##oooo#oo##oo###o##oooooooo###o#o#####",
    "######o#######o###ooooooooooooooooo####ooooooooooooooooooo##o#o##oooooooo###o#o#o#o###o###o####",
    "#####o#o#o###ooo#ooooooooooooooooooo###ooooooooooooooooooo###oo#oooooooooo###ooo#ooo###o#o#####",
    "####o###o#####o##ooooooooooooooooooo##ooooooooooooooooooo#o#o###ooooooooo#o###o#o#o#####o######",
    "#####o#o#o###oo#ooooooooooooooooooooo#ooooooooooooooooooooo#oo#ooooooooooooo#ooooooo###o#o#####",
    "######o#######o#ooooooooooooooooooo#o#ooooooooooooooooooooo#o#ooooooooooooo#o#o#o#o###o###o####",
    "#####o#o#o###oo#ooooooooooooooooooooo#ooooooooooooooooooooo###ooooooooooooooo#oo#ooo###o#o#####",
    "####o###o#####o#oooooooooooooooooooo##ooooooooooooooooooo#oo##ooooooooooooooo###o#o#####o######",
    "#####o#o#o###o#oooooooooooooooooooooo#ooooooooooooooooooooo##ooooooooooooooooo#ooooo###o#o#####",
    "######o###o###o#ooooooooooooooooooo#o#ooooooooooooooooooooo##oooooooooooooo#oo##o#o###o###o####",
    "#####o#o#o###oo#ooooooooooooooooooooo#ooooooooooooooooooooo##ooooooooooooooooo#o#oo####o#o#####",
    "####o###o#####o#o#ooooooooooooooo#ooo#ooooooooooooooooooo#o###ooooooooooooooo###o#o#####o######",
    "#####o#o#o####o#ooooooooooooooooooooo##ooooooooooooooooooo##ooooooooooooooooooo#ooo##o#o#o#####",
    "######o###o###o##oooooooooooooooooo#####ooooooooooooooo#o####oooooooooooooo#oo##o#o###o########",
    "#####o#o#o#o##oo#ooooooooooooooooo#o#o##oooooooooooooooo###o#ooooooooooooooooo#o#oo##o#o#o#####",
    "########o#####o###ooo#ooooooo#ooo#o###o#o#ooo#ooo#ooo#o#o#o###ooooooooooooooo###o#######o######",
    "#####o#o#o#o###oo#oooooooooooooo#oo##ooo#ooooooooooooo#o#ooo#ooooooooooooooooo#ooo###o#o#o####.",
    ".#####o###o#####o###ooo#ooo#ooo####oo#####o#o#o#ooo#o#o#o#o##oo#ooooooooooo#oo##o#####o#######.",
    ".####o#o#o#o###o#oo#oooooooooo##oooooooo####oo#o#o#oo##o#ooo##oooooooooooooo##oo#####o#o######.",
    ".#######o###o###o#o###o#o#o#o##oooooooooo#######o#####o#o#o#o#ooooooooooo#o#o#o#o###o###o#####.",
    ".######o#o#o#o##oooooo####o###ooooooooooooo#oooo#oooooooo#oooo#ooooooooooo#o#oooo##o#o#o######.",
    "..####o###o#######o#o#o#o####oooooooooooooo###o#o#o#o###oo######ooo#ooo#o#o###o#######o######..",
    "..#####o#o#o#o###ooo#ooo#ooo#ooooooooooooooo#ooo#oo##ooooooooo###o#ooooo#o###ooo###o#o#o#####..",
    "..######o###o#####o#o#o#o#o#ooooooooooooooooo#o#o###ooooooooo#o###o#o#o#o###o#o#####o########..",
    "...####o#o#o#o#o##ooooooooo#ooooooooooooooooo#ooo##ooooooooooooo#####o###oooooo####o#o#o#####..",
    "...#######o###o#####o#o#o#o#ooooooooooooooo#o#o#o#ooooooooooooo#o#o#o#o#o#o#o#####o###o#####...",
    "...######o#o#o#o###o#ooo#oo#ooooooooooooooooo#oo#ooooooooooooooooo#o#ooo#ooo#o###o#o#o######...",
    "....####o###o###o###o#o#o##oooooooooooooooooo#####ooooooooooooooo###o#o#o#o#o###o###o######....",
    "....#####o#o#o#o#o###oooooo#ooooooooooooooooo#oo#ooooooooooooooooo#oooooooooo##o#o#o#o#####....",
    "....######o###o###o###o#o#o#ooooooooooooooo#o#o##oooooooooooooo#oo##o#o#o#o#######o#######.....",
    ".....######o#o#o#o####oo#oo#ooooooooooooooooo#o#ooooooooooooooooooo##ooo#oo####o#o#o######.....",
    ".....#######o###o#######o#o#o#ooooooooooo#o###oo###oooooooooooooo###o#o#o#o#####o###o####......",
    "......#####o#o#o#o#o###ooooo#ooooooooooooo##ooooooo#oooooooooooooo#ooooooo###o#o#o#o#####......",
    ".......#######o###o#####o#o##oo#ooooooo#oo#oooooooo##oooooooooo#oo##o#o#o#####o###o#####.......",
    ".......######o#o#o#o#o###ooo##oooooooooo##ooooooooooo#oooooooooo#o#o#ooo###o#o#o#o######.......",
    "........########o###o#####o#o##oo#ooo#o#o#ooooooooooo#ooo#ooo#o#o#o#o#o#####o###o######........",
    "........#####o#o#o#o#o#o###oooo##o#o#o#o#ooooooooooooo#ooooooo#o##oooo###o#o#o#o######.........",
    ".........#####o###o###o#####o#o#####o####oooooooooo#oo##ooo#o#o###o#o#####o###o#######.........",
    "..........#####o#o#o#o#o#o###ooo#ooo#ooo#ooooooooooooo#o#o#o#o###ooo###o#o#o#o#######..........",
    "..........######o###o###o#####o#o#o#o#o###ooooooooooo#########o#o#o#####o###o#######...........",
    "...........######o#o#o#o#o#o##ooooooooo#ooooooooooooooo#o#oooooooo###o#o#o#o#o#####............",
    "............######o###o###o#####o#o#o#o##oooooooooo#oo##o#o#o#o#o#####o###o#######.............",
    ".............######o#o#o#o#o#####ooo#ooo#ooooooooooooo#o#ooo#ooo###o#o#o#o#######..............",
    ".............#######o###o###o#####o#o#o###ooooooooooo###o#o#o#######o###o#######...............",
    "..............#######o#o#o#o#o####oooooo#ooooooooooo#o#oooooo####o#o#o#o#######................",
    "...............#######o###o###o#####o#o#o#o#ooo#ooo#o#o#o#o#######o###o#######.................",
    "................#######o#o#o#o#o#o###ooo##ooooooooooo#oo#o#####o#o#o#o#######..................",
    ".................#######o###o###o#####o#o##oo#ooo#oo##o#o#######o###o#######...................",
    "..................#######o#o#o#o#o#o###oooo#oo#o#oo#ooo####o#o#o#o#o#######....................",
    "...................#######o###o###o#####o#o#########o#####o###o###o#######.....................",
    "....................#######o#o#o#o#o#o###ooo#oo##ooo#####o#o#o#o########.......................",
    ".....................#######o###o###o#####o#o#o#o#######o###o##########........................",
    ".......................######o#o#o#o#o#o###ooooo#####o#o#o#o#o#######..........................",
    "........................##########o###o#####o#o#######o###o#########...........................",
    ".........................########o#o#o#o#o#######o#o#o#o#o#########............................",
    "..........................##########o###o#######o###o###o########..............................",
    "............................#######o#o#o#o#o###o#o#o#o#o########...............................",
    ".............................#########o###o###o###o###o#######.................................",
    "...............................########o#o#o#o#o#o#o#########..................................",
    "................................########o###o###o##########....................................",
    "..................................#########o#o#o#o########.....................................",
    "...................................###########o#########.......................................",
    ".....................................########o#o#######........................................",
    ".......................................###############.........................................",
    "........................................############...........................................",
    "..........................................#########............................................",
    "...........................................######..............................................",
    ".............................................##................................................"
  ] };

  const peel = { x: 16, y: 1, rows: [
    ".........................................###......................................",
    ".......................................#######....................................",
    ".....................................###########..................................",
    "..................................###############.................................",
    "................................###################...............................",
    "...............................#########++++#########.............................",
    ".............................#########++++++++########............................",
    "............................########++++++#+++++#######...........................",
    "..........................########++++++##o#+++++#######..........................",
    ".........................#######++++++######+++++++#######........................",
    "........................#######++++++#o#o#o+++o+o+++#######.......................",
    "......................#######+++++++#######++######++#######......................",
    ".....................#######+++++++###o###++o#o###o#+++######.....................",
    "....................######++++++++########+oo+#######+++######....................",
    "...................######++++++++#o#ooo#o++oooo#o+o#o#+++######...................",
    "..................######++++++++#####o###+#o#o+###+####+++######..................",
    ".................######++++++++###ooooo##+oooo+###++##o#+++######.................",
    "................######++++++++#####o####+o#ooo#####++###++++######................",
    "...............######+++++++++o#ooooo#o#+oooooo+o#o+++o#o++++######...............",
    "..............######+++++++++####o#o####+o#o#o#+###+++####++++######..............",
    "..............#####+++++++++##oooooo##o++ooooooo+#o#+++###o++++#####..............",
    ".............#####+++++++++####o#o#o###+oo#ooo#o+###++++###+++++#####.............",
    "............#####++++++++++#o#ooooooo#o+oooooooo+#o#o+++o#o#+++++#####............",
    "............#####+++++++++###o#o#o#o###+#o#o#o#o#+###++++###+++++######...........",
    "...........#####+++++++++#o#ooooooo###++ooooooooo+o##+++++o##+++++#####...........",
    "..........#####+++++++++#####ooo#o####++oo#ooo#oo+####++++####+++++#####..........",
    ".........#####++++++++++o#ooooooooo#o#+ooooooooooo+#o#+++++#o#++++++#####.........",
    ".........#####+++++++++####ooooo#o####+o#ooo#o#o#o+###+++++####+++++#####.........",
    "........#####++++++++++###ooooooooo##++ooooooooooo+###o+++++##o++++++#####........",
    "........#####+++++++++###ooooo#o#o###++ooooooo#ooo++###+++++###++++++#####........",
    ".......#####+++++++++#o#ooooooooooo#o++oooooooooooo+o#o++++++#o#++++++#####.......",
    ".......#####+++++++++###oooo#o#o#o###++ooooo#o#o#o#+###++++++###+++++++####.......",
    "......#####+++++++++##ooooooooooooo##+ooooooooooooo++#o#+++++#o##++++++#####......",
    "......#####+++++++++###ooo#o#o#o####++#ooooooo#ooo#++###++++++###+++++++####......",
    ".....#####+++++++++#o#ooooooooooo#o#++ooooooooooooo++#o#++++++o#o+++++++#####.....",
    ".....#####+++++++++###oooo#o#o#o####++#ooooo#o#o#o#o+###++++++###++++++++####.....",
    ".....####++++++++++###ooooooooooo#o#++oooooooooooooo+#o#+++++++###+++++++#####....",
    "....#####+++++++++###ooo#o#o#o#o####++#ooooooo#ooo#o++###++++++###+++++++#####....",
    "....####++++++++++o#ooooooooooooo#o#++oooooooooooooo++o#o++++++#o#++++++++####....",
    "...#####+++++++++###oooo#o#o#o#o####++#ooooo#o#o#o#o++###++++++####+++++++#####...",
    "...#####+++++++++#o#oooooooooooo##o+++oooooooooooooo++o##+++++++##o+++++++#####...",
    "...####++++++++++###oooo#o#o#o#o###+++#ooo#ooo#ooo#oo+###+++++++###++++++++####...",
    "..#####+++++++++o#ooooooooooooooo#o++oooooooooooooooo++#o#++++++o#o#+++++++#####..",
    "..#####+++++++++###ooo#o#o#o#o#o###++o#ooo#o#o#o#o#o#++###++++++####+++++++#####..",
    "..#####+++++++++##oooooooooooooo##o++oooooooooooooooo++###++++++##o#++++++++####..",
    "..####++++++++++###o#o#o#o#o#o#o###++o#ooo#ooo#ooo#oo++###++++++#####+++++++####..",
    ".#####+++++++++#o#ooooooooooooooo#o++oooooooooooooooo++#o#++++++o#o#o+++++++#####.",
    ".#####+++++++++####o#o#o#o###o#o###++o#ooo#o#o#o#o#o#++###++++++#####+++++++#####.",
    ".#####+++++++++###oooooooo###ooo##o++oooooooooooooooo++###++++++o#o#o#++++++#####.",
    ".####++++++++++####o#o#o#o###o#o###++o#ooo#ooo#ooo#oo++###++++++######+++++++####.",
    ".####+++++++++o#ooooooo+ooooooooo#o++ooooooooooooooooo+#o#++++++o#o#o#+++++++####.",
    ".####+++++++++###o#o#o#+#o#o#o#####++o#ooo#o#o#o#o#o#o+####+++++######+++++++####.",
    "#####+++++++++o##oooooo+ooooooo###+++ooooooooooooooooo++##o+++++o#o#o#+++++++#####",
    "#####+++++++++###o#o#o#+#o#o#o####+++o#ooo#ooo#ooo#ooo++###+++++#######++++++#####",
    "#####+++++++++o#oooooo++ooooooo#o#+++ooooooooooooooooo++o#o+++++o#o#o#o++++++#####",
    "#####+++++++++###o#o#o++#o#o#o####+++o#ooo#o#o#o#o#o#o++###+++++#######++++++#####",
    "#####+++++++++o##ooooo++ooooooo###+++ooooooooooooooooo++##o+++++o#o#o#o++++++#####",
    "#####+++++++++###o#o#o++#o#o#o####+++o#ooooooo#ooo#ooo++ooo+++++#######++++++#####",
    "#####+++++++++o#ooooo+++ooooooo#o#+++ooooooooooooooooo++o#o+++++o#o#o#o++++++#####",
    "#####+++++++++###o#o#+++#o#o#o####+++o#ooooo#o#o#o#o#o++###+++++#######++++++#####",
    "####++++++++++o##oooo+++ooooooo###+++ooooooooooooooooo++##o+++++o#o#o#o++++++#####",
    "####++++++++++###o#o#+++#o#o#o####+++o#ooooooo#ooo#ooo++###+++++#######+++++++####",
    "####++++++++#+o#oooo++++ooooooo#o#+++ooooooooooooooooo++o#o+++++o#o#o#o+++++++####",
    "####+++++++######o#o++++#o#o#o####+++o#o#o#o#o#o#o#o#o+####+++++#######+++++++####",
    "####++++++++#+o##ooo++++ooooooo###+++ooooooooooooooooo+###++++++o#o#o#o+++++++####",
    "####+++++++ooo###o#o++++#o#o#o####+++o#ooo#ooo#ooo#ooo+###++++++#######++++++#####",
    "####++++++++++o#ooo++++++oooooo#o#+++ooooooooooooooooo+#o#+++++#o#o#o#o++++++#####",
    "#####+++++++++###o#++++++o#o#o####+++o#o#o#o###o#o#o#o+###+++++########++++++#####",
    "#####+++++++++o##oo++++++oooooo###+++ooooooo###ooooooo+###+++++###o#o#o++++++#####",
    "#####+++++++++###o#++++++o#o#o####++++#ooo#oo##ooo#ooo+###+++++#######+++++++#####",
    "#####++++++++++#o#+++++++oooooo#o#o+++oooooooooooooooo+#o#+++++#o#o#o#+++++++#####",
    ".####++++++++++###+++++++o#o#o#o###+++#o#o#o#o#o#o#o#o+###+++++#######+++++++#####",
    ".####++++++++++###+++++++ooooooo##o+++oooooooooooooooo+###+++++###o#o#+++++++####.",
    ".#####+++++++++###+++++++o#o#o#o###+++#ooo#ooo#ooo#oo+####+++++######++++++++####.",
    ".#####+++++++++#o#o+++++++ooooooo#o+++ooooooooooooooo+o#o++++++#o#o#o+++++++#####.",
    ".#####++++++++++###++++#++#o#o#o###+++#o#o#o#o#o#o#o#+###+++++#######+++++++#####.",
    "..####++++++++++##o+++###+oooooo##o+++ooooooooooooooo+o##+++++o###o#++++++++#####.",
    "..#####+++++++++###++++#++#o#o#o###++++ooo#ooo#ooo#oo+###+++++######++++++++####..",
    "..#####+++++++++o#o#++ooo+ooooooo#o++++oooooooooooooo+o#o+++++o#o#o#+++++++#####..",
    "...####++++++++++###+++++++o#o#o###++++o#o#o#o#o#o#o####++++++#####++++++++#####..",
    "...#####+++++++++#o#+++++++ooooo##o++++oooooooooooooo#o#+++++#o###o++++++++####...",
    "....####+++++++++####++++++o#o#o####+++ooo#ooo#ooo#o+###+++++#####++++++++#####...",
    "....#####+++++++++o#o++++++oooooo#o#+++ooooooo#ooooo+#o#+++++#o#o#++++++++#####...",
    ".....####+++++++++###+++++++#o#o####+++o#o#o#####o#o###+++++#####+++++++++####....",
    ".....#####+++++++++###++++++ooooo#o#+++ooooooo#ooooo##o+++++##o#o++++++++#####....",
    "......####+++++++++###+++++++o#o####+++ooo#ooooooo#o###+++++####+++++++++####.....",
    "......#####+++++++++o#o++++++oooo#o#++++ooooooooooooo#o++++#o#o#++++++++#####.....",
    ".......####+++++++++###++++++o#o####++++#o#o#o#o#o#+###++++####+++++++++#####.....",
    ".......#####+++++++++#o#++++++ooo#o##+++ooooooooooo###+++++###+++++++++#####......",
    "........#####++++++++###++++++#o#o###+++oo#ooo#ooo####++++####+++++++++#####......",
    "........#####+++++++++o#o++++++oooo#o+++ooooooooooo#o#++++o#o+++++++++#####.......",
    ".........#####++++++++###++++++o#o###+++#o#o#o#o#o###++++####+++++++++#####.......",
    "..........#####++++++++###+++++oooo##+++ooooooooooo##++++#o#+++++++++#####........",
    "..........######+++++++####+++++#o####++oo#ooo#ooo###++++###+++++++++####.........",
    "...........#####++++++++o#o+++++ooo#o#+++oooooooo#o#++++o#o+++++++++#####.........",
    "............#####+++++++####+++++o####+++o#o#o#o####++++###++++++++#####..........",
    ".............#####+++++++#o#+++++oo###+++oooooooo#o#+++###++++++++#####...........",
    ".............######+++++++###+++++#####++o#ooo#o###++++###++++++++#####...........",
    "..............######++++++o#o#+++++oo#o++oooooooo#o+++o#o++++++++#####............",
    "...............######++++++####++++o###++o#o#o#o###+++###+++++++#####.............",
    "................######++++++##o#++++##o++oooooo###+++#o#+++++++######.............",
    ".................######++++++###++++####+o#ooo####+++###++++++######..............",
    "..................######++++++o#o++++#o#+oooooo#o#++o#o++++++######...............",
    "...................######+++++####+++###++#o#o####+####++++++#####................",
    "....................######+++++###o+++o##+ooooo##++###++++++#####.................",
    ".....................######+++++####++###+#ooo###+####+++++#####..................",
    "......................######+++++#o#++o#o+ooo#o#++o#o++++######...................",
    ".......................######+++++###++####o####+###++++######....................",
    "........................######+++++###+###oo##o###o#+++######.....................",
    ".........................#######++++#######o###+###+++######......................",
    "..........................#######++++#o#o#o+o#o#o#+++######.......................",
    "...........................#######++++########++#+++######........................",
    ".............................#######+++###o###++++#######.........................",
    "..............................#######+++#+#+#++++#######..........................",
    "...............................########+++++++++#######...........................",
    ".................................#######++++++########............................",
    "..................................########+++#######..............................",
    "....................................###############...............................",
    ".....................................############.................................",
    ".......................................#########..................................",
    ".........................................#####....................................",
    "...........................................#......................................"
  ] };

  const tip = { x: 49, y: -2, rows: [
    ".....######...........",
    "....#############.....",
    "...###############....",
    "..#################...",
    "..####o#o#o#o#o#####..",
    "..###o#o#o#o#o#o####..",
    ".#####ooooooooo#####..",
    ".####o#o#o#o#o#o#####.",
    ".###o#o#o#o#o#o#o####.",
    ".####o#o#o#o#o#o#####.",
    ".#####o###o###o######.",
    "#####o#o#o#o#o#o#o###.",
    "####o#o#o#o#o#o#o####.",
    "###o#o#o#o#o#o#o#o####",
    ".#####o###o###o#######",
    "..#####o#o#o#o#o#o####",
    "...#####o#o#o#o#o#####",
    "....#####o#o#o#o#####.",
    ".....#####o#########..",
    ".......############...",
    "........##########....",
    ".........#######......",
    "..........###........."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 20, 1, 1);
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

  function roll(part, cx, cy, angle, dx, dy, effect) {
    const h = Math.tan(angle/2), s = Math.sin(angle);
    paint(part, 0, 0, (x, y, c) => {
      const u = x-cx-Math.round((y-cy)*h);
      const v = y-cy+Math.round(u*s);
      effect(x, y, c, cx+dx+u-Math.round(v*h), cy+dy+v);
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
    const slide=pulse(frame%66,5,22,31,50);
    paint(fruit,R(7*slide),0);
    roll(peel,60,96,-.29*slide,-R(14*slide),0,(x,y,c,X,Y)=>{
      dot(X,Y,c==='+'?shade(X,Y,8):c);
    });
    paint(tip,R(7*slide),0);
    return canvas;
  };
})();
return cacao_mono;
},
function(){
const artichoke_mono = (() => {
  // アーティチョーク　12fps・62コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const bud = { x: 11, y: -2, rows: [
    ".................................................#.................................................",
    "................................................###................................................",
    "...............................................#####...............................................",
    "..............................................#######..............................................",
    ".............................................#########.............................................",
    ".............................................####o####.............................................",
    "............................................####o######............................................",
    ".........................#..................#####o#o###............................................",
    "........................###.................############...............#...........................",
    ".......................#####............#######o#o#o#######...........###..........................",
    "......................#######.......##########o################......#####.........................",
    ".....................####o####...#############oo#o#o#o############..#######........................",
    ".....................#########.###############o#############################.......................",
    "....................####oo###########o#o#o###o#o###o#o###o#o#o########oo####.......................",
    "....................########################o#####o###################o######......................",
    "....................###o#o#o###o#o#o#o#o####oo#oo##o#o#o###o#o#o#o###o#o#o###......................",
    "...................#########################o#####o#o#o#######################.....................",
    "...................###oo#o#o#o###o#o#o#o###ooooo#o#o#o#o###o#o#o#o###o#o#o####.....................",
    "..................####o#######o#############o#o###o#o#o#o###########o##########....................",
    "..................####oo###o#o#####o#o#o##oooo#o#o#o#o#o#####o#o###ooo#o#o#o###....................",
    "..................###o####################o#o#####o#o#o#o#########o#o###########...................",
    ".................####o#o##oo#o#o###o#o####oo#####o#o#o#o#o###o####oo#o###o#o#####..................",
    ".................#######o###o###o#########o#######o#o#o#o#o#######o#####o#########.................",
    ".......#........####oo#ooo#o#o#o#o###o###oo##o#o###o#o#o#o#######o#o#o#o#o#o#o#####........#.......",
    "......###......#####o#o#oo##o#o#o#o##########o######o#o#o#o#####o#o###o###o#########......###......",
    ".....#####....######oooooo#o#ooo#oo#####oo##oo#o###o#o#o#o#o#####ooo##oo#o#o#o#######....#####.....",
    "....#######..#######o#o#o###o#o#o#o#####o###o#######o#o#o#o#####o#o#####o###o#########..#######....",
    "...####o###########ooooooo#ooo#o#o#o####o##ooo#o#o###o#o#o#o###ooo#o#o#o#o#o#o###o#########o####...",
    "...#################ooooooo#o#o#o#o#o#############o###o#o#o###o#o#o##oo###o###o###########o#####...",
    "...###oo#######o###oooooooo#oooo#ooo#o#####o#o#o#o#####o#o###ooo#oo#oo#o#o#o#o#####o######oo#####..",
    "..##################o#o#o#o#o#o#o#o#o#####o###########o#o#####o#o#ooo###o###o####################..",
    "..#####o#o###o#o##ooooooooo#oo#o#o#o#o####oo#o#o#o#o###o#o##oo#ooooo#o#o#o#o#o#####o#o###o#o#o###..",
    "..################o##oo#ooo#o#o#o#o#o####oo#####o###o###o###o#o#o#o###o###o###o#########o#########.",
    ".####o#o#o#o###o##o###ooooo##ooo#ooo#o###ooo#o#o#ooo#o#####o#ooo#o#o#o#o#o#o#o#o###o#####o#o#o####.",
    ".###########o###########ooo###o#o#o#o###o###o###o#o#o#######o#o#oo##o###o###o###########o#########.",
    ".###oo###o#o############oooo#o#o#o#o####oo#ooo#o#o#o#o#####ooo#oo##o#o#o#####o#o###o###o#o###o#o###",
    ".#######################ooo##oo#o#o#o###ooo#oo##o#o#o#o###o#o#ooo#o###o#######o#######o############",
    ".####o#o#o#o#o#####o#o###ooo#ooo#ooo###ooooooo#o#ooo#ooo##oo#ooo###o#o###o#o###o#####ooo###o#o#o###",
    "######o###o###############o###o#o#o#####o#o#o###o#o#o#o#####o#o#o###o#################o############",
    "###o#o#oo##o#o#o###o#o#o###oo##o#o#o##ooooooo##o#o#o#o#o####oo#o#o#o####oo#o###o#####o#o#o#o#o#o###",
    "####o#o#o#o#o#o###o#####o###o#o#o#o###o#ooo#o#o#o#o#o#o#o###ooo###o#####o###########o#o###o###o####",
    "####ooooo##o#o#####o#o#o#o####oo#oo##oooooooo#oo#ooo#ooo#o##oooo#o#o###o#o#o#o#####o#o#o#o#o#o#o###",
    "####o#o#o###o#################o#o#####o#o#ooo#o#o#o#o#o#o#####o#######o###########o#o##############",
    "####oo#ooo#o#o###o#o#o#o#o#o###o#o###oooooooo#oo#o#o#o#o#o###o###o###o#o#o#o#o#####o###ooo#o#o#o###",
    "####ooo#o###o#o###########o#o###o###ooo#ooooo#o#o#o#o#o#o#o###o#####o#o###########o###ooo#o###o####",
    "####ooooooo#oo###o#oo##o#o#o#o######ooooooooo#oo#ooo#ooo#ooo##o####o#ooo###o#o#o##o#oooo#o#o#o#o###",
    "####o#ooo#o#########o###o###o#######o#o#o#ooo#o#o#o#o#o#o#o#######o#o#o#####o#####ooo##############",
    "####oo#ooo#o#o###o#ooo###o#o#o#o###oooooooooo#oo#o#o#o#o#o#o#######ooo###o#o#o#o##o##o#o#o#o#o#o###",
    "####o#o#ooo#######o#o#o###o#o#o#o###ooo#ooooo#o#o#o#o#o#o#o#o#####o#o#####o###o#######o###o###o####",
    ".###ooooooooo####oooooooo#oo#o#o#o###oooooooo#oo#ooo#ooo#ooo#####ooo###o#o#o#o#o###o#o#o#o#o#o#####",
    ".###o#o#o#o#o#####o#o#o#o###o###o#####o#o#o#o#o#o#o#o#o#o#o#####o#o#####o###o######################",
    ".###oo#oooooo####ooooo#ooo##oo#o#o#o###oooooo#oo#o#o#o#o#o#####ooo###o#o#o#o#o#o###o#o#o#o#o#o####.",
    ".#####o#o#ooo#####ooo#o#o#o#o#o#o#o#o###ooo#o#o#o#o#o#o#o#####o#o#####ooo#o###o#######o###o#######.",
    ".####ooooooooo###ooooooooooo#o#o#o#o#o####ooo#oo#ooo#ooo#o###ooo#o#o#ooo#o#o#o#o###o#o#o#o#o#o####.",
    "..####o#o#o#o#####o#o#ooo#o###o#o###o#######o###o#o#o#o#o###o#o#o##ooo##o###o###o################..",
    "..#####ooo#ooo###o#ooo#ooo#oo##o#o#o#o#o####oo#o#o#o#o#o###ooo#o#ooo#o#o#o#o#o#o###o#o#o#o#o#####..",
    "..####o#o#o#oo####o#o#o#ooo#o###o#o#o#o#o####o##o#o#o#o###o#o#ooooo###o###o###o#######o###o#####...",
    "...###ooooooooo##ooooooooooooo###o#o#o#o#o#####o#ooo#o###ooo#ooo#o#o#o#o#o#o#o#o###o#o#o#o#o####...",
    "...#####o#o#ooo###o#o#o#o#ooo#o#####o###o#######o#o#o###o#o#oo##o###o###o###o##################....",
    "....###ooo#ooo###o#ooo#ooo#ooo#o#o#o#o#o#o#o#####o#o###ooo#ooo#o#o#o#o#o#o#o#o#o###o#o#o#o#####....",
    "....####o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o#o#o###o###o###o###o#######o###o####....",
    "....#####oooooo###ooooooooooooooo##o#o#o#o#o#o###oo###oooooo###o#o#o#o#o#o#o#o#o###o#o#o#o#####....",
    "....######o#o#o###o#o#o#o#o#o#ooo###o###o###o#########ooo#o#####o###o###o###o##################....",
    "....#######ooo#o###ooo#ooo#ooo#ooo###o#o#o#o#o#o#####o#ooo###o#o#o#o#o#o#o#o#o#####o#o#o###o###....",
    ".....#######o#o#####o#o#o#o#o#o#ooo###o#o#o#o#o#o###o#o#o#o###o###o###o###o###o###o###o#######.....",
    ".....#######ooooo##ooooooooooooooooo#o#o#o#o#o#o###o#ooo#oo##o#o#o#o#o#o#o#o#o###o#o#o###o####.....",
    ".....#########o#o###o#o#o#o#o#o#o#oo####o###o#######ooo#o###o###o###o###o###o#################.....",
    ".....####o#o####oo##oo#ooo#ooo#ooo#oo##o#o#o#o#o###ooo#ooo#o#o#o#o#o#o#o#o#o#####o#o###o#o####.....",
    "......################o#o#o#o#o#o#o#o###o#o#o#o###o#ooo#o#####o###o###o###o#######o##########......",
    "......###o#o#o########oooooooooooooooo###o#o#o###ooo#ooo#o#o#o#o#o#o#o#o#o#o##oo#####o#o#o###......",
    "......################o#o#o#o#o#o#o#ooo#o###o#####o#ooo#o###o###o###o###o####################......",
    ".......####o#o#o#o#o###ooo#ooo#ooo#ooo###o#o#o###o#ooo#oo##o#o#o#o#o#o#o#o#########o#o#o####.......",
    ".......#################o#o#o#o#o#o#o#o###o#o#####o#o#o#o#o###o###o###o#####################.......",
    "........###o#o#o#o#o#o###ooooooooooooooo###o#o###ooo#ooo###o#o#o#o#o#o#o###o#o#o#o#o#o#o###........",
    "........##################o#o#o#o#o#o#o#o###o#####o#o#o#o###o###o###o######################........",
    ".........####o#o#o#o#o#o###ooo#ooo#ooo#oo##o#o###o#ooo#ooo#o#o#o#o#o#####o#o#o#o#o#o#o####.........",
    ".........#####################o#o#o#o#o#o###o#o###o#o#o#o#####o###o#######################.........",
    "..........###o#o#o#o#o#o#o####oooooooooooo#o#o#o###o#ooo#o#o#o#o#o#####o#o#o#o#o#o#o#o###..........",
    "..........######################o#o#o#o#o###o###o###o#o#o###o############################..........",
    "...........####o#o#o#o#o#o#o#######ooo#ooo#o#o#########ooo#o#######o#o#o#o#o#o#o#o#o####...........",
    "............##########################o#o#o#o##########################################............",
    "............#####o#o#o#o#o#o#o#o#################o#o###########o#o#o#o#o#o#o#o#o#o#####............",
    ".............#########################################################################.............",
    "..............#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..............",
    "...............#####################################################################...............",
    "................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####................",
    ".................#################################################################.................",
    "..................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..................",
    "...................#############################################################...................",
    "....................#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....................",
    ".....................#########################################################.....................",
    "......................#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######......................",
    "........................###################################################........................",
    ".........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.........................",
    "...........................#############################################...........................",
    ".............................########o#o#o#o#o#o#o#o#o#o#o#o#o########.............................",
    "...............................#####################################...............................",
    ".................................################o#################................................",
    ".................................#############################o####................................",
    ".................................####o#ooooooooo###o#o#o#o#o#######................................",
    "................................######o#o#ooo#o#o#o#o#o###o########................................",
    "................................#####o#ooooooooo#ooo#ooo#o#o#o#####................................",
    "................................########o#ooo#o#o#o#o#o############................................",
    "................................#####o#ooooooooo#o#o#o#o#o#o#######................................",
    "................................######o#o#ooo#o#o#o#o#o###o########................................",
    "................................#####o#ooooooooo#ooo#ooo#o#o#o#####................................",
    "................................########o#ooo#o#o#o#o#o############................................",
    "................................#####o#ooooooooo#o#o#o###o#o#######................................",
    "................................######o#o#ooo#o#o#o#o#o###o########................................",
    "................................#####o#ooooooooo#ooo#oo##o#o#o####.................................",
    "................................########o#ooo#o#o#o#o#o###########.................................",
    "................................#####o#ooooooooo#o#o#o###o#o######.................................",
    "................................######o#o#ooo#o#o#o#o#o###o#######.................................",
    "................................#####o#ooooooooo#ooo#oo##o#o#o####.................................",
    "................................########o#ooo#o#o#o#o#o###########.................................",
    "................................#####o#ooooooooo#o#o#o###o#o######.................................",
    "................................######o#o#ooo#o#o#o#o#o###o#######.................................",
    "................................#####o#ooooooooo#ooo#ooo#o#o######.................................",
    "................................########o#ooo#o#o#o#o#o##########..................................",
    ".................................######ooooooooo#o#o#o#o#o#######..................................",
    ".................................#######o#ooo#o#o#o#o#o#########...................................",
    "..................................#########ooooo#ooo#o#########....................................",
    "...................................###########################.....................................",
    "....................................#########################......................................",
    "......................................#####################........................................",
    "........................................################...........................................",
    ".............................................######................................................"
  ] };

  const leftLeaf = { x: 6, y: 40, rows: [
    ".....#.....................................................",
    "....###....................................................",
    "...#####...................................................",
    "..#######..................................................",
    ".#########.................................................",
    ".#####o####................................................",
    ".######o####...............................................",
    ".###o#o#o####..............................................",
    ".########o####.............................................",
    ".###o#o#o#o####............................................",
    ".########o#o#####..........................................",
    ".###o#o#o#o#o#####.........................................",
    ".##########o#o######.......................................",
    ".#o#o###o#ooo#o######......................................",
    ".####o#o###o#o#o#######....................................",
    ".#o##ooooo##ooo#o#o#####...................................",
    "#####o#o#o#####o#o#o######.................................",
    "#####oooooooo##oo#o#o######................................",
    ".######o#o#o#o###o#o#o#######..............................",
    "...###oooooooooo##ooo#o#o#####.............................",
    "..#ooo#o#o#o#o#o#o###o#o#o######...........................",
    "...##oooooooooooooo##oo#o#o#######.........................",
    "....####oooo#o#o#o#o###o#o#o#o#####........................",
    "....####oooooooooooooo##o#o#o#o######......................",
    ".....####o#o#ooooo#o#o#o###o#o#o#######....................",
    "......###oooooooooooooooo##oo#o#o#######...................",
    "......#####o#o#o#o#ooooo#o###o#o#o#o######.................",
    ".......####ooooooooooooooooo##o#o#o#o######................",
    "........###o#o#o#o#o#o#o#ooo#o#o#o#o#o######...............",
    "........####ooooooooooooooooooo###o#o#o#o#####.............",
    ".........####o#o#o#o#o#o#o#o#ooo###o#o#o#o#####............",
    "..........####oooooooooooooooooooo##o#o#o#o######..........",
    "...........####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o######.........",
    "............###oooooooooooooooooooooo#o#o#o#o######........",
    ".............####o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o####.......",
    "..............###oooooooooooooooooooooooo#o#o#o#o####......",
    "...............####o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o####.....",
    "................####ooooooooooooooooooooooo#o#o#o#o####....",
    ".................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..................####ooooooooooooooooooooo#o#o#o#o#o####..",
    "...................####o#o#o#o#o#o#o#o#o#oo##o#o#o#o#o###..",
    "....................#####oooooooooooooooooo###o#o#o#o#####.",
    ".....................######o#o#o#o#o#o#o#o#o###o#o#o#o####.",
    ".......................#####ooooooooooooooooo###o#o#o#o####",
    "........................#######o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".........................######oooooooooooooooo#o#o#o#o####",
    "...........................########o#o#o#o#o#o###o#o#o####.",
    "............................########ooooooooooo#o#o#o####..",
    "..............................#########o#o#o#o#o#o#o####...",
    "................................##########ooooo#o######....",
    "..................................####################.....",
    ".....................................################......",
    "........................................############.......",
    ".............................................####.........."
  ] };

  const rightLeaf = { x: 57, y: 40, rows: [
    "....................................................#.......",
    "...................................................###......",
    "..................................................#####.....",
    ".................................................#######....",
    "................................................#########...",
    "...............................................####o#o###...",
    "..............................................####o######...",
    ".............................................####o#o#o####..",
    "............................................####o#o#######..",
    "...........................................####o#ooo#o#o##..",
    "..........................................####o#o#########..",
    ".........................................####o#ooo#o#o#o##..",
    ".......................................#####o#o###########..",
    "......................................####oo#ooo#####o#o#o#.",
    "....................................######o#o#######o######.",
    "...................................#####oo#oo##o#o#o#o###o##",
    ".................................#####o#o#o###o###o########.",
    "................................#####ooo###o#o#o#o#o#####...",
    "..............................######o#o#####o###o###o####...",
    ".............................######ooo###o#o#o#o#o#o####....",
    "............................######o###o###o###o#ooo#####....",
    "..........................#####o#o###o#o#o#ooooo#o#o###.....",
    "........................######o#####o###ooooo###o######.....",
    ".......................#####oo###o#ooooooo#o#o#o#o####......",
    "......................######o####oooo#o###o###o#######......",
    "....................######o###oooo#o#o#o#o#o#o#o#####.......",
    "...................#####o#oooo##o###o###o###o#######........",
    "..................#####ooooo#o#o#o#o#o#o#o#o#o#o###.........",
    "................####oooo##o###o###o###o###o###o####.........",
    "...............###ooo##o#o#o#o#o#o#o#o#o#o#o#o####..........",
    ".............###ooo#####o###o###o###o###o###o####...........",
    "...........##ooo#o##oo#o#o#o#o#o#o#o#o#o#o#o####............",
    "..........#ooo##o#####o###o###o###o###o###o####.............",
    "........##oo##oo###o#o#o#o#o#o#o#o#o#o#o#o####..............",
    ".......#oo####o#####o###o###o###o###o###o####...............",
    "......#oo###oo###o#o#o#o#o#o#o#o#o#o#o######................",
    ".....#oo##o#o#####o###o###o###o###o########.................",
    "....#oo##ooo###o#o#o#o#o#o#o#o#o#o#o#####...................",
    "....#o##o#o#####o###o###o###o###o#######....................",
    "...##o#ooo###o#o#o#o#o#o#o#o#o#o#o#####.....................",
    "..###oo#o#o###o###o###o###o###o#######......................",
    "..###ooo#o###o#o#o#o#o#o#o#o#o######........................",
    ".###o#o#o###o###o###o###o###o######.........................",
    "####oo#ooo#o#o#o#o#o#o#o#o########..........................",
    "####o#o#o#####o###o###o#########............................",
    "###o#ooo#o#o#o#o#o#o#o########..............................",
    "####o#o#o###o###o###o########...............................",
    "###ooo#ooo#o#o#o#o########..................................",
    "####o#o#o#o###o##########...................................",
    ".#####oo#o#o#o#########.....................................",
    "..##################........................................",
    "...###############..........................................",
    ".....##########.............................................",
    "........####................................................"
  ] };

  const outer = { x: 38, y: 48, rows: [
    "......................#......................",
    ".....................###.....................",
    "....................#####....................",
    "...................#######...................",
    "..................#########..................",
    "..................###oo####..................",
    ".................####o######.................",
    "................####o#o#o####................",
    "................#########o###................",
    "...............####oo#o#o#####...............",
    "..............####oo###########..............",
    "..............####ooo#o#o#oo####.............",
    ".............####o#o#######o####.............",
    "............####ooo#o###o#o#o####............",
    "............###o#oo####o#####o####...........",
    "...........####oooo#o##oo#o#o#o####..........",
    "..........#####o#o#####o#o#o#o#o###..........",
    "..........###oooooooo#o#o#o#o#o#####.........",
    ".........####ooo#ooo##oo#o#o#o#o#####........",
    ".........###ooooooooo#ooo#ooo#ooo#####.......",
    "........###o#o#o#o#oo##o#o#o#o#o#o####.......",
    ".......####oooooooooo#o#o#o#o#o#o#o####......",
    "......####oo#ooo#ooo###o#o#o#o#o#o#o####.....",
    "......####oooooooooo##ooo#ooo#ooo#ooo###.....",
    ".....####o#o#o#o#ooo#o#o#o#o#o#o#o#o#####....",
    ".....###oooooooooooo#oo#o#o#o#o#o#o#o####....",
    "....#####ooo#ooo#ooo#o#o#o#o#o#o#o#o#o####...",
    "....###ooooooooooooo#oooo#ooo#ooo#ooo#o####..",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "...###oooooooooooooo#oo#o#o#o#o#o#o#o#o####..",
    "..####oo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.",
    "..####oooooooooooooo##ooo#ooo#ooo#ooo#ooo###.",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    ".####ooooooooooooooo##o#o#o#o#o#o#o#o#o#o####",
    ".####ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#####",
    ".###oooooooooooooooo##ooo#ooo#ooo#ooo#ooo####",
    ".####o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####oooooooooooooooo##o#o#o#o#o#o#o#o#o#o####",
    "#####ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooo##ooo#ooo#ooo#ooo#ooo####",
    ".####o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o####.",
    ".###ooooooooooooooooo#o#o#o#o#o#o#o#o#o#####.",
    ".####ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o###..",
    ".####oooooooooooooooo#ooo#ooo#ooo#ooo#o####..",
    "..#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o####...",
    "...###ooooooooooooooo###o#o#o#o#o#o#o####....",
    "....###o#ooo#ooo#ooo#o#o#o#o#o#o#o######.....",
    ".....####ooooooooooooo#oo#ooo#ooo######......",
    "......#####o#o#o#o#o#o#o#o#o#o#o######.......",
    ".......######oooooooooo#o#o#o#######.........",
    "........#########ooo#o#o#o#########..........",
    ".........########################............",
    "...........####################..............",
    "..............##############.................",
    "...................######...................."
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
    const open=pulse(frame%62,2,21,26,48);
    paint(bud);
    rotate(leftLeaf,44,85,-.196*open);
    rotate(rightLeaf,76,85,.196*open);
    stretch(outer,60,96,1,1-.17*open);
    return canvas;
  };
})();
return artichoke_mono;
},
function(){
const beansprout_mono = (() => {
  // もやし　12fps・54コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 161;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const seed = { x: 29, y: 0, rows: [
    ".......................############.....................................................",
    "....................##################..................................................",
    "..................######################................................................",
    "................##########################..............................................",
    "..............############o#o#o#############............................................",
    "............#########ooo#ooo#ooo#ooo##########..........................................",
    "...........#########o#o#o#o#o#o#o#o#o#o########.........................................",
    "..........#######oooooooooooooooooooooooo########.......................................",
    ".........#######o#o#o#o#ooo#ooo#ooo#o#o#o#o########.....................................",
    "........######oo#ooooooooooooooooooooooo#ooo##########..................................",
    ".......#######o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#############..............................",
    "......#####ooooooooooooooooooooooooooooooooooooo##############..........................",
    ".....#######o#o#ooo#ooooooooooo#ooo#ooo#ooo#o#o#o#################......................",
    "....######oo#ooooooooooooooooooooooooooooooooooo#ooo#################...................",
    "....######o#o#ooo#ooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o################.................",
    "...#####oooooooooooooooooooooooooooooooooooooo#oooooooooooo###############..............",
    "...#####o#o#ooooooooooooooooooo#ooo#ooo#ooo#o###ooo#o#o#o#o#o#o#############............",
    "..#####o#ooooooooooooooooooooooooooooooooooo#o#ooooooooo#ooo#ooo#oo##########...........",
    "..######o#ooooooooooo#ooo#ooo#ooo#ooo#ooo#o####oo#ooo#ooo#o#o#o#o#o#o##########.........",
    "..####oooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooo########........",
    ".#####o#o#ooooooooo#ooo#ooo#ooo#ooo#ooo#oo####o#ooo#o#o#ooo#ooo#o#o#o#o#o########.......",
    ".####ooo#ooooooooooooooooooooooooooooooooo###ooooooooo#ooooooooooooo#ooo#ooo######......",
    ".#####o#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#####ooo#ooooo#ooooooooooooo#o#o#o#o######.....",
    "#####ooooooooooooooooooooooooooooooooooo#o#o#ooooooooooo#ooooooooooooooooooooo######....",
    "######o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#######o#ooooooo#o#o#ooo#ooooooooooo#o#o#####....",
    "#####ooooooooooooooooooooooooooooooooooo#o###ooooooooooooo#ooooooooooooooooo#ooo#####...",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######ooo#ooo#ooo#ooo#ooo#ooo#ooooooo#o#o####...",
    "####oooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooo#oooooooooooooooooo#####..",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo########o#ooo#ooo#ooo#ooo###o#ooo#ooo#ooo#o#####..",
    "#####ooooooooooooooooooooooooooooooooo###o###ooo#ooooooooooooooooooo#o#o#ooooooo#o#####.",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########o#ooo#ooo#ooo#ooo#o#o#o#o###o#o#o#o####.",
    "####oooooooooooooooooooooooooooooooo#o#o#o#o#o#oooooooooooooooooooooooooooooooooooo#####",
    "####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#####",
    "#####ooo#ooooooooooooooooooooooooo#o#o###o#o#o#o#ooo#ooooooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo###########o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####oooooooooooooooooooooooooooooo#o#o#o#ooooo#o#o#oooooooooooooooooooooooooooooooo#####",
    "####o#o#o#o#o#o#ooo#ooo#ooo#ooo###########o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####ooo#ooo#ooooooooooooooooooo#o###o###ooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#oo#####",
    "####o#o#o#o#o#o#o#ooo#ooo#ooo###########o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#####",
    "#####ooooooo#ooooooooooooooo#o#o#o#o#o#ooooooooooooo#o#o#o#o#oooooooooooooooooooooo####.",
    "######o#o#o###o#o#o#o#o#####oo########o#o#o#o#o#o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o####.",
    ".####ooo#ooo#o#o#ooo#o#o#ooooo###o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#####.",
    ".#####o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..####oooooooooooooo#o#oooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####..",
    "..######o#o#o#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "...######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo######...",
    "...#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#########......",
    ".....######o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##########oo#ooo#ooo#o###########.......",
    "......########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o################################.........",
    ".......#######ooooooooooooooooooooooooooooooo################################...........",
    "........########o#o#o#o#o#o#o#o#o#o#o#o#o#o################################.............",
    "..........#########o#ooo#ooo#ooo#ooo#ooo##########.....#################................",
    "...........###########o#o#o#o#o#o#o#o###########..............####......................",
    ".............#################################..........................................",
    "...............#############################............................................",
    ".................#########################..............................................",
    "....................###################.................................................",
    "........................##########......................................................"
  ] };

  const tip = { x: 2, y: 97, rows: [
    "................................#......",
    "...............................###.....",
    "..............................#####....",
    ".............................###o###...",
    "............................###ooo###..",
    "...........................###oo#oo##..",
    "..........................###ooooooo##.",
    ".........................###oo#ooo#o###",
    ".......................####oooooooo###.",
    "......................####oo#ooo#o###..",
    "....................#####oooooooo###...",
    ".................######ooo#ooo#o###....",
    "...............######oooooooooo###.....",
    ".............######o#ooo#ooo#####......",
    "...........#####ooooooooooo#####.......",
    ".........######ooo#ooo#oo#####.........",
    ".......#####ooooooooooo######..........",
    "......####oo#ooo#oo########............",
    "....####oooooo###########..............",
    "...####ooo###########..................",
    "..###ooo#########......................",
    ".############..........................",
    "#########..............................",
    ".#####.................................",
    "..##..................................."
  ] };

  const stalk = { x: 19, y: 20, rows: [
    ".......................................................#####....................",
    ".....................................................#########..................",
    "....................................................###########.................",
    "...................................................######o######................",
    "..................................................####o#o#o#o####...............",
    ".................................................####ooooooooo####..............",
    "................................................####ooo#ooo#ooo####.............",
    "................................................###ooooooooooooo####............",
    "...............................................#####o#o#o#o#o#o#####............",
    "..............................................####ooooooooooooooo###............",
    "..............................................####o#ooooooooooo#o####...........",
    "..............................................###ooooooooooooooooo###...........",
    ".............................................#####o#ooooooooooo#o####...........",
    ".............................................####ooooooooooooooooo####..........",
    ".............................................####oo#ooooooooooo#oo####..........",
    ".............................................###oooooooooooooooo#o####..........",
    ".............................................###o#o#ooooooooooooo#####..........",
    ".............................................###oooooooooooooooo#o####..........",
    ".............................................###ooo#oooooooooooooo####..........",
    ".............................................###oooooooooooooooo#oo###..........",
    ".............................................#####o#ooooooooooooo#o###..........",
    ".............................................####oooooooooooooooooo###..........",
    "..............................................###oo#ooooooooooooo#o####.........",
    "..............................................###oooooooooooooooooo####.........",
    "..............................................####o#o#ooooooooooo#o#####........",
    "...............................................###oooooooooooooooooo####........",
    "...............................................#####ooooooooooooo#o#o###........",
    "...............................................####ooooooooooooooo#oo####.......",
    "................................................####o#o#ooooooooooo#o####.......",
    ".................................................###oooooooooooooo#ooo####......",
    ".................................................####oo#ooooooooooo#ooo####.....",
    "..................................................###ooooooooooooooo#oo####.....",
    "..................................................####o#o#ooooooooo#o#o#####....",
    "...................................................###ooooooooooooooooooo###....",
    "...................................................#####ooooooooooooooo#o####...",
    "....................................................###ooooooooooooooooooo###...",
    "....................................................####o#o#ooooooooo#o#o#####..",
    ".....................................................###ooooooooooooooooooo###..",
    ".....................................................####oo#ooooooooooo#ooo####.",
    ".....................................................####oooooooooooooooooo####.",
    "......................................................####o#ooooooooooo#o#o####.",
    "......................................................###ooooooooooooooooooo###.",
    "......................................................###oo#ooooooooooo#ooo#####",
    "......................................................####oooooooooooooooooo####",
    "......................................................####o#ooooooooooooo#o#####",
    "......................................................####oooooooooooooooooo###.",
    "......................................................###oo#ooooooooooooooo####.",
    "......................................................###oooooooooooooooooo####.",
    ".....................................................#####o#ooooooooooo#o#o####.",
    "....................................................####ooooooooooooooooooo###..",
    "..................................................######ooooooooooooooo#oo####..",
    "................................................######oooooooooooooooooooo###...",
    ".............................................#########o#ooooooooooooooo#o####...",
    "..........................................#########ooooooooooooooooooooo####....",
    ".......................................##########oo#ooooooooooooooooooo####.....",
    "....................................###########oooooooooooooooooooooooo####.....",
    ".................................###########o#o#o#o#ooooooooooooo#o#o#####......",
    "..............................###########oooooooooooooooooooooooooooo####.......",
    "............................##########o#ooo#ooo#ooooooooooooooo#ooo#####........",
    "..........................#########oooooooooooooooooooooooooooooooo####.........",
    "........................########o#o#o#o#o#ooooooooooooo#o###o#o#o#####..........",
    ".....................########ooooooooooooooooooooooooooo#ooooooo#####...........",
    "....................########ooo#ooo#ooooooooooo#ooo###o#ooo#ooo#####............",
    "..................#######ooooooooooooooooooooooooo#oooooooooo######.............",
    ".................#######o#o#o#o#ooooooooo#o#o###o#o#o#o#o########...............",
    "...............######ooooooooooooooooooooo#o#oooooooooo#########................",
    "..............######ooo#ooo#ooooooo#ooo###o#ooo#ooo###########..................",
    ".............#####oooooooooooooooo#o#ooooooooooo############....................",
    "............######o#o#o#ooooo###o#o#o#o#o#o##############.......................",
    "...........####oooooooooooooooooooooooooo############...........................",
    "..........####o#ooo#ooooooo#ooo#ooo#o#############..............................",
    ".........####oooooooooooooooooooooo###########..................................",
    "........####o#o#o#ooooooo#o#o#o############.....................................",
    "........###ooooooooooooooooooo#########.........................................",
    ".......###o#ooo#ooooooo#ooo#o#######............................................",
    "......####ooooooooooooooooo######...............................................",
    ".....#####o#o#ooooo#o#o#o#######................................................",
    "....####oooooooooooooooo#####...................................................",
    "....####ooo#ooooooo#ooo#####....................................................",
    "...####ooooooooooooooo#####.....................................................",
    "...###o#o#ooooo#o#o#o####.......................................................",
    "..####oooooooooooooo####........................................................",
    "..###oo#ooo#ooo#ooo####.........................................................",
    ".####ooooooooooooo####..........................................................",
    ".#####o#o#o#o#o#o####...........................................................",
    ".###oooooooooooo####............................................................",
    "####ooo#ooo#ooo####.............................................................",
    "###ooooooooooo####..............................................................",
    "####o#o#o#o######...............................................................",
    ".####ooooo######................................................................",
    "..#############.................................................................",
    "...##########...................................................................",
    "....#######.....................................................................",
    ".....####......................................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 18, 1, 1);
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
    const t=frame%54,sway=sin(t*PI/27);
    paint(seed);
    paint(tip,0,0,(x,y,c)=>{
      const wave=R(.29*max(0,23-x)*sin((t-6)*PI/27));
      dot(x+R(7*sway),y+wave,c);
    });
    paint(stalk,0,0,(x,y,c)=>dot(x+R(max(0,y-42)*sway*.10),y,c));
    return canvas;
  };
})();
return beansprout_mono;
},
function(){
const taro_mono = (() => {
  // 里芋　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 159;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const root = { x: 4, y: 0, rows: [
    "..............................................##############..................................................",
    ".........................................##########################...........................................",
    "......................................#################################.......................................",
    "....................................#######################################...................................",
    "..................................###########################################.................................",
    "................................################ooooooooooooooooo##############...............................",
    "...............................############ooo#ooo#ooo#ooo#ooo#ooo#ooo###########.............................",
    "..............................##########ooooooooooooooooooooooooooooooooo#########............................",
    ".............................########ooooooooooooooooooooooooooo#ooo#ooo#ooo#######...........................",
    ".............................#######ooooooooooooooooooooooooooooooooooooooooo#######..........................",
    "............................#######ooooooooooooooooooooooooooooooooooo#ooo#ooo######..........................",
    "............................######ooooooooooooooooooooooooooooooooooooooooooooo######.........................",
    "...........................#######oooooooooooooooooooooooooooooooooo#ooo#ooo#oo######.........................",
    "...........................####+##ooooooooooooooooooooooooooooooooooooooooo#ooo######.........................",
    "..........................#####++##ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo##+#####........................",
    ".........................#####++####ooooooooooooooooooooooooooooooooooooo#ooo#########........................",
    ".........................#####+######ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo###########.......................",
    "........................#####++####+####ooooooooooooooooooooooooo#o#o#ooo####+##########......................",
    "........................####++++###++######ooo#ooo#ooo#ooo#ooo#o#o#ooo######++###++#######....................",
    ".......................#####+++++####+++########ooooooooooooooooo#########++####++++#######...................",
    "......................#####+++++++#####++++#############################++#####+++++++######..................",
    ".....................#####+++++++++o#####++++++###################o##+++######+++++++++######.................",
    ".....................#####++++++++#o########+++++###############+++++########+++++++++++######................",
    "....................#####++++++++++oooo##########+++++++++++++++###########++++++++++++++######...............",
    "...................#####++++++++++++#o#o#################################+++++++++++++++++######..............",
    "..................#####++#+++++++++++ooooo++#########################++++++++++++++++++++++######.............",
    "..................#####+###+++++++++++#o#o#o#++++###############++++++++++++++++++++++##++++#####.............",
    ".................#####++####++++++++++++oooooooooo+++++++++++++++++++++++++++++++++++####++++#####............",
    "................#####++++###+++#++++++++++#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++##+++###++++++#####...........",
    "...............######+++++####+#+++++++++++ooooooooooooooooooooo++++++++++++++o##++####++++++++#####..........",
    "...............#####+++++++#####++#+++++++++++oooooo#o#o#o#o#o#++++++++++++####++#####+++++++++######.........",
    "..............#####++++++++#o#####++++++++++++++++oooooo+++++++++++++++#o#o#+++######+++++++++++#####.........",
    ".............#####++++++++#o#########+++++++####+++++++++++++++++#######++++########+++++++++++++#####........",
    "............######+++++++#++o#o##########++++++###o###o###o###o###++++++##########+++++++#+++++++#####........",
    "............#####+++++++++++###o#+##############++++++++++++++++++#############++++++++++##+++++++#####.......",
    "...........#####++++++++++++#+oooooo+########################################+++++++++#+++#+#++++++####.......",
    "..........######+#+++++++++++++o#o#o#o+++###############################+++++++++++++++#++#++#+++++#####......",
    "..........#####+###++++++++++++++ooooooooo+++++###################++++++++++++++++++++++#++#++#+##++####......",
    ".........#####++####+++++++++++++++o#o#o#o#o#o#o+++++++++++++++++++++++++++++++++++++++++#+#+++####+#####.....",
    ".........#####+++###++++++++++++++++++ooooooooooooooooooooooooooo+++++++++++++++++++++++++++#++###+++####.....",
    "........#####+++++####+++++++++++++++++ooooo#o#o#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++##+#####++++#####....",
    "........####+++++++####+++++++++++++++++++ooooooooooooooooooooooo++++++++++++++++++++++###++####++++++####....",
    ".......#####++++++++#####+++++++++++++++++++++++ooooooo+++++++++++++++++++++++++++++###+++#####+++++++#####...",
    ".......####++++++++++o######++++++++++++++++++++++++++++++++++++++++++++++++++++o#o#++++######++++++++#####...",
    "......#####+++++++++#o########+++++++++++++++#+++++++++++++++++++++++++++++######++++#######+++++++++++####...",
    "......####++++++++++ooooo#########+++++++#o###o+++++++++++++++++++++##o###o#+++++##########++++++++++++#####..",
    ".....#####+++++++++++o#o#o#############+++#+#+#######################+++++++############+++++++++++++++#####..",
    ".....####++++++++++++++oooooo+##################++++++++++++++++++++#################+++++++++++++++++++####..",
    "....######++++++++++++++#o#o#o#o++###############################################+++++++++++++++++++++++#####.",
    "....#######+++++++++++++++ooooooooo++++#####################################++++++++++++++++++++++++++#######.",
    "...#####+###+++++++++++++++++o#o#o#o#o#o++##++#######################++++++#+++++++++++++++++++++++++########.",
    "...#####+####++++++++++++++++++ooooooooooo#oooo++++++++++++++++++++++++++++##+++++++++++++++++++++++####+####.",
    "...####+++####+++++++++++++++++++ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++#+++#+#+++++++++++++++##+++####++####.",
    "..#####++++#####+#++++++++++++++++++ooooooooooooooooooooooooooooooooo++++#++#++#+++++++++++###+++#####+++#####",
    "..#####+++++######++++++++++++++++++++++oooooooo#o#o#o#o#o#o#o#o#o#o++++++#++#++#+++++++####+++######++++#####",
    "..#####++++++o#######++++++++++++++++++++++++++ooooooooo+++++++++++++++++++#+#+++#+#o#o#++++#######++++++#####",
    "..####++++++###o#########+++++++++++++++++++++++++++++++++++++++++++++++++++++######++++#########++++++++#####",
    "..####++++++#oo##o###########++++++++#o###o#+++++++++++++++++++++++++#o###o####+++++###########+++++++++++####",
    ".#####+++++#++#####o+##############++++++++###########################++++++++##############++++++++++++++####",
    ".#####++++++++##ooooooo+####################+++++++++++++++++++++++++####################+++++++++++++++++####",
    ".#####++++++++#++o#o#o#o#o+++#######################################################++++++++++++++++++++++####",
    ".#####+++++++++++++ooooooooooo+++++############################################+++++++++++++++++++++++++++####",
    ".######+++++++++++++++#o#o#o#o#o#o#o++++++++##########################++++++++++++++++++++++++++++++++++++####",
    ".#######+++++++++++++++++oooooooooooooooooooo++++++++++++++++++++++++++++++++++++++++++++++++++++++++##+++####",
    ".####+###++++++++++++++++++ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#++++#++++++++++++++++++++++++++####++####",
    ".####+####+++++++++++++++++++++ooooooooooooooooooooooooooooooooooooooo+++##+++++++++++++++++++o++++####+++####",
    ".####++#####++++++++++++++++++++++++oooooooooo#o#o#o#o#o#o#o#o#o#o#o#+#+++#+#++++++++++++++###+++#####++++####",
    ".####+++######++++++++++++++++++++++++++++++oooooooooo+++++++++++++++++#++#++#+++++++++#o#o#+++######++++#####",
    "#####+++++#######+++++++++++++++++++++++++++++++++++++++++++++++++++++++#++#++#++++#####++++#######++++++#####",
    "#####+++++oo#########++++++++++++++++++++++++++++++++++++++++++++++++++++#+#+#o###o#++++#########++++++++#####",
    "#####++++o#o#o###########++++++++++######+++++++++++++++++++++++++++##########+++++############++++++++++#####",
    "#####+++++oooooo+##############++++++++++#o#o#o#o#o#o#o#o#o#o#o#o#o#++++++++################+++++++++++++####.",
    "#####+++++++#o#o#o#+#####################+++++++++++++++++++++++++++#####################++++++++++++++++####.",
    "#####++++++++oooooooo#+++###########################################################++++++++++++++++++++#####.",
    "#####+#++++++++o#o#o#o#o#o#++++###############################################++++++++++++++++++++++++++#####.",
    "########+++++++++#oo#oo#ooooooooo++++++++############################+++++++++++++++++++++++++++++++++++#####.",
    ".####+###+++++++#++##+#o#o#o#o#o#o#o#o#o#o+++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++#####..",
    ".####+####+++++#+++#+#++ooooooooooooooooooooooooooooooooooooooooooo++++++++++++++++++++++++++++++++++#######..",
    ".####++####+++++++##+++++++ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o++++++++++++++++++++++++++++#+++########..",
    ".#####++####++++++#++++++++++++++oooooooooooooooooooooooooooooooooo++++++++++++++++++++++++#+#o#+++########...",
    ".#####+++#####+++++++++++++++++++++++++++ooooooooooo++++++++++++++++++++++++++++++++++++++####+++##########...",
    ".#####++++o######++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++###o+#+#######+#####...",
    "..####+++o#o########++++++++++++++++++++#++++++++++++++++++++++++++++++++++++++++++####++#+########+++####....",
    "..#####+++oooo#########+++++++++++++++++#++++++++++++++++++++++++++++++++++++#o#o#o+++++#########++++#####....",
    "..#####++++o#o#o############+++++++#########++++++++++++++++++++++++#########++++++############++#+++####.....",
    "...####+++++oooooo+###############++#++#++####o###o###o###o###o###o##+++++++++##############++#+++++#####.....",
    "...#####+++++o#o#o#o#++###################++++++++++++++++++++++++++####################++++++#+++++####......",
    "....####++++++++ooooooooo++#########################################################+++++++++++++++#####......",
    "....#####+++#+++++#o#o#o#o#o#++++#############################################+++++++++++++++++++++####.......",
    ".....####++###+++++++ooooooooooooo+++#++++###########################++++++++++++++++++++++++++++######.......",
    ".....#####+####+++++++++oo#o#o#o#o#o#o#o#o#+++++++++++++++++++++++++++++++++++++++++++++++++++++######........",
    "......####++#####++++++++ooooooooooooooooooooooooooooooooooooooooooo+++++++++++++++++++++#o#++########........",
    "......#####++######++++++++++ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++++++++++++++++####++#########.........",
    ".......#####++#######++++++++++++++ooooooooooooooooooooooooooooooooo++++++++++++++o###++++###########.........",
    ".......#####++++########+++++++++++++++++++oooooooooo+++++++++++++++++++++++#######++++#############..........",
    "........#####++ooo###########+++++++++o#o#o+++++++++++++++++++++++++o#o#o#o#o++++++##########++#####..........",
    ".........#####+o#o#o+#############+++++++++#########################+++++++++##############+++#####...........",
    ".........######+ooooooo+###################++++++++++++++++++++++++####################++++++######...........",
    "..........######++#o#o#o#o++#######################################################+++++++++######............",
    "...........######+++oooooooooo+++############################################+++++++++++++++#####.............",
    "............######++++###o#o#o#o#o#++++++++###########################++#++++++++++++++#+++#####..............",
    ".............######+++###+ooooooooooooooooo++++++++++++++++++++++++#+#+++#++++++++++++###+#####...............",
    "..............######+++###+++ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#+++#+++++++++##+++###+######...............",
    "...............######+++####++ooooooooo#oooooooooooooooooooooooooooo++#++++++#o#+++###########................",
    "................######+++#####+++++oooo#oooo#o#o#o#o#o#o#o#o#o#o#o#++++++####+++#############.................",
    ".................#######++#######+++#+#+++####ooooooo++++++++++++#o###o##++++##############...................",
    "..................#######+#o###########++#+++#####################+++++++#################....................",
    "...................######ooooo###############++++++++++++++++++++################+#######.....................",
    ".....................######o#o#o+#############################################+++#######......................",
    "......................#####oooooooo+######################################+++++#######........................",
    "........................#####o#o#o#o#o#++++++#####################+++++++++++########.........................",
    ".........................######ooooooooooooooo+++++++++++++++++++++++++++++#########..........................",
    "...........................########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o+++++++++#########............................",
    ".............................#######ooooooooooooooooooooooooooooo++++++#########..............................",
    "...............................########ooooooooo#o#o#o#o#o#o#o#o++++###########...............................",
    ".................................#############oooooooo++++++++++#############.................................",
    "....................................######################################....................................",
    "......................................##################################......................................",
    "..........................................###########################.........................................",
    "..............................................####################............................................",
    "...................................................###########................................................"
  ] };

  const hair = { x: 2, y: 7, rows: [
    "........................#...........................................................................................",
    "........................#...........................................................................................",
    ".........................#............................................................#.............................",
    ".........................##...#.......................................................#.............................",
    "..........................#...#......................................................##.............................",
    "..........................##...#.....................................................##.............................",
    "...........................#...##....................................................##.............................",
    "...........................##...#...................................................##..............................",
    "............................#....#..................................................##..............................",
    ".............................#...#..................................................#..............#................",
    ".............................##...#................................................##.............#.................",
    "..............................#...##...............................................#............###.................",
    "...............................#...#..............................................##...........###..................",
    "...............................##................................................##...........###...................",
    "................................##...............................................#...........###....................",
    "............................................................................................###.....................",
    "...............#............................................................................##......................",
    "...............#...........................................................................##.......................",
    "................#....#....................................................................##........................",
    "................##...#...................................................................###........................",
    ".................#....#.................................................................##..........................",
    "..................#....#...............................................................##...........................",
    "...................#....#...........................................................................................",
    "...................##...##..........................................................................................",
    "....................##...##.........................................................................................",
    ".....................##...#...............................................................................#.........",
    "......................##.................................................................................##.........",
    ".......................##...............................................................................##..........",
    ".......................................................................................................###..........",
    "..#....................................................................................................##...........",
    "...#..................................................................................................##............",
    "...##....#...........................................................................................###............",
    "....##....#.........................................................................................###.............",
    ".....#....##........................................................................................##..............",
    "......#....##......................................................................................##...............",
    ".......#....##....................................................................................##................",
    "........#....#......................................................................................................",
    ".........#....#.....................................................................................................",
    "..........#....#....................................................................................................",
    "..........##....#...................................................................................................",
    "............##.....................................................................................................#",
    ".............##..................................................................................................##.",
    "..............................................................................................................#.##..",
    "............................................................................................................##.##...",
    "...........................................................................................................##.##....",
    "..........................................................................................................##.##.....",
    "........................................................................................................##.##.......",
    ".......................................................................................................#####........",
    "......................................................................................................####..........",
    "......................................................................................................###...........",
    "....................................................................................................##..............",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "#......###..........................................................................................................",
    "###......###........................................................................................................",
    "...###.....###......................................................................................................",
    ".....###......##....................................................................................................",
    "........####........................................................................................................",
    "...........###......................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    "....................................................................................................................",
    ".............##.....................................................................................................",
    "..........###.......................................................................................................",
    ".......######.......................................................................................................",
    "......####..........................................................................................................",
    "...####.............................................................................................##..............",
    "####..................................................................................................###...........",
    "#.................................................................................................###....###........",
    ".....................................................................................................####...........",
    "........................................................................................................####........",
    "...........................................................................................................####.....",
    "..............................................................................................................#.....",
    "....................................................................................................................",
    "........................#...........................................................................................",
    ".......................#............................................................................................",
    ".....................##.............................................................................................",
    "....................###.............................................................................................",
    "...................###..............................................................................................",
    "...................#...................................................................#............................",
    "..................#.............#......................................................##...........................",
    ".................##.............#....................................................#..#...........................",
    ".................#............##......................................................#.##..........................",
    ".............................###......................................................##.#..........................",
    ".............................#.#.......................................................#.#..........................",
    "............................###........................................................##...........................",
    "............................#.#.........................................................#...........................",
    "............................#.#.........................................................##..........................",
    "...........................##......................................#.....................#..........................",
    "...........................#..............#........................##...............................................",
    "...........................#..............#............#.........##.##..............................................",
    "..........................##............##.............#..........##.#..............................................",
    "..........................#............###...........#.#...........##.#.............................................",
    "..........................#............#.#...........#.#............####............................................",
    ".......................................##............#.#.............#.##...........................................",
    "......................................#..............##.#.............#.............................................",
    "......................................#...............#.#.............##............................................",
    "......................................#...............#.#..............##...........................................",
    ".....................................#................#.................#...........................................",
    "......................................................#.................##..........................................",
    "......................................................#..................#..........................................",
    "......................................................#.............................................................",
    "......................................................#.............................................................",
    "......................................................#............................................................."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 18, 1, 1);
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

  function roll(part, cx, cy, angle, dx, dy, effect) {
    const h = Math.tan(angle/2), s = Math.sin(angle);
    paint(part, 0, 0, (x, y, c) => {
      const u = x-cx-Math.round((y-cy)*h);
      const v = y-cy+Math.round(u*s);
      effect(x, y, c, cx+dx+u-Math.round(v*h), cy+dy+v);
    });
  }

  const matrix = [[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]];
  function shade(x,y,density) {
    return matrix[y&3][x&3] < density ? '#' : 'o';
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

  const { round:R, cos, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52,turn=pulse(t,3,16,20,36)-.2*pulse(t,34,40,42,49);
    const dx=R(7*turn),angle=.13*turn;
    roll(root,60,76,angle,dx,0,(x,y,c,X,Y)=>{
      const n=x<20||x>85||y>104?12:x<50?6:8;
      dot(X,Y,c==='+'?shade(X,Y,n):c);
    });
    const quiver=R(cos(t*PI/2)*pulse(t,10,14,24,38));
    rotate(hair,60,76,angle,dx+quiver);
    stroke(91+dx,44,105+dx+quiver,37);
    stroke(18+dx,70,7+dx+quiver,62);
    stroke(96+dx,78,111+dx+quiver,70);
    return canvas;
  };
})();
return taro_mono;
},
function(){
const buttonmushroom_mono = (() => {
  // マッシュルーム　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 162;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const gills = { x: 7, y: 47, rows: [
    "...........................................#####################...........................................",
    "....................................###################################....................................",
    "................................###########################################................................",
    "............................###################################################............................",
    ".........................##################o#o#o#o#o#o#o#o#o#o#o##################.........................",
    "......................###############################################################......................",
    "....................#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############....................",
    "..................#######################################################################..................",
    "................#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########................",
    "..............###############################################################################..............",
    ".............########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########.............",
    "...........#####################################################################################...........",
    "..........#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######..........",
    ".........#########################################################################################.........",
    "........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####........",
    ".......#############################################################################################.......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#################################################################################################.....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####################################################################################################...",
    "...####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...",
    "..#######################################################################################################..",
    "..#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#########################################################################################################.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#########################o#o#################################################o#o#########################.",
    "#####o#o#o#o#o#o#o#o#ooooo#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o#ooooo#o#o#o#o#o#o#o#o#####",
    "####################ooo#####oo##o#########################################o##oo#####ooo####################",
    "#####o#o#o#o#o#ooooo#o#ooooo#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#ooooo#o#ooooo#o#o#o#o#o#####",
    "############o#o#######o#####o#####o#####################################o#####o#####o#######o#o############",
    "#####o#o#ooooo#o#ooooo#o#ooo#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#ooo#o#ooooo#o#ooooo#o#o#####",
    "######o#o#######oo######oo###oo###o#####################################o###oo###oo######oo#######o#o######",
    "###o#o#o#o#ooooo#o#ooooo#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooo#ooooo#o#ooooo#o#o#ooo###",
    ".#########o#o#####o#o#####o###o###o###o#############################o###o###o###o#####o#o#####o#o#########.",
    ".######ooo#o#o#ooo#o#ooooo#ooooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooooo#ooooo#o#ooo#o#o#ooo######.",
    ".###o#o######oo######oo###o#####oo##o###o#########################o###o##oo#####o###oo######oo########o###.",
    "..#####o#o#ooo#o#ooooo#o#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#ooo#ooo#o#ooooo#o#ooo#o#o#####..",
    "..######o#o#####o#o#####o###o#o###o###o###o#####o#o#####o#o#####o###o###o###o#o###o#####o#o#####o#o######..",
    "...###o##o#o#ooooo#o#ooo#o#ooo#ooo#o#o#ooo#ooo#o#ooo#o#ooo#o#ooo#ooo#o#o#ooo#ooo#o#ooo#o#ooooo#o#o##o###...",
    "...#########oo######o#####o#####o###o###o###o#####o##o##o#####o###o###o###o#####o#####o######oo#########...",
    "....######oooo#o#ooo#o#ooo#o#ooo#ooo#o#o#o#o#ooo#ooo#o#ooo#ooo#o#o#o#o#ooo#ooo#o#ooo#o#ooo#o#oooo######....",
    ".....###########o#######o###o#####o###o###o###o###o#####o###o###o###o###o#####o###o#######o###########.....",
    "......#######ooo#o#o#ooo#o#ooo#o#o#o#ooo#ooo#ooo#o#o#o#o#o#ooo#ooo#ooo#o#o#o#ooo#o#ooo#o#o#ooo#######......",
    ".......#######o#####oo####o#####o####o###o###o###o###o###o###o###o###o####o#####o####oo#####o#######.......",
    "........####o####ooo#o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#ooo#o##o####........",
    ".........#########o#####o#####o#########o#########################o#########o#####o#####o#########.........",
    "..........#########o#ooo#o#o#o#o#ooo#o#ooo#ooo#o#o#o#o#o#o#o#ooo#ooo#o#ooo#o#o#o#o#ooo#o#########..........",
    "...........##########oo#####o####oo#########o###o####o####o###o#########oo####o#####oo##########...........",
    ".............##########o#o#o#o#o#o#o#ooo#o#ooo#ooo#o#o#o#ooo#ooo#o#ooo#o#o#o#o#o#o#o##########.............",
    "..............############o#####o#####o#########o#########o#########o#####o#####o############..............",
    "................#############o#o#o#o#o#o#o#o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#############................",
    "..................###################o####o#####o####o####o#####o####o###################..................",
    "....................##########o######o#o#ooo#o#ooo#o#o#o#ooo#o#ooo#o#o######o##########....................",
    "......................################################################o##############......................",
    ".........................################o#o###################o#o################.........................",
    "............................#########################o#########################............................",
    "................................###########################################................................",
    "....................................###################################....................................",
    "...........................................#####################..........................................."
  ] };

  const stem = { x: 28, y: 62, rows: [
    "..........#############################################..........",
    "........#################################################........",
    ".......###################################################.......",
    ".......###################################################.......",
    "......#####ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####......",
    "......####o#ooooooooooooooooooooooooooooooooooooooo#oo#####......",
    "......#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####......",
    "......####o#ooooooooooooooooooooooooooooooooooooo#o#o######......",
    "......#####ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#####......",
    "......####o#ooooooooooooooooooooooooooooooooooooooo#oo#####......",
    "......#####o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#####......",
    "......####o#ooooooooooooooooooooooooooooooo#o#o#o#o#o######......",
    "......#####ooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo#####......",
    ".....######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####......",
    ".....#####o#o#o#o#o#o#o#o#o#ooooooooooo#o#o#o#o#o#o#o#o####......",
    ".....####o#o#o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#o#####......",
    ".....####oo#o#o#ooooooooooooooooooooooooooooooooooo#ooo#####.....",
    "....#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o####.....",
    "....####o#o#o#ooooooooooo#ooooooooooooooooooooooo#o#o#o######....",
    "...######o#ooooooooooooo#ooooooooooo#o#o#o#o#o#o#o#o#o#o#####....",
    "...#####ooo#ooooooo#ooooooooooooooooooo#ooooooooooo#ooo#o####....",
    "...####o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######...",
    "..######o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#####...",
    "..#####o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#####..",
    ".#####o#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo####..",
    ".######o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#####.",
    "#####o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####oo#ooo#ooooooo#ooooooooooooooo#ooo#ooooooooooo#ooo#ooo######",
    "#####o#o#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######",
    "#####o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#ooo######",
    "#####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "######o#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######",
    ".####o#o#o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o####.",
    ".#####o#ooo#o#ooooooooooooooooooooooooooooooooo#o#o#ooo#ooo#####.",
    "..#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..######o#o#ooooooo#o#o#o#o#o#o#o#o#o#o#ooooooooo#o#o#o#o######..",
    "...######o#ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#o#o######...",
    "....######o#ooooooooooooooooooooooooooooooooooooooo#ooo######....",
    ".....########ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o######.....",
    "......#########oooooooooooooooooooooooooooooooooo#o########......",
    ".......###########oooooooooooooooooo#o#o#o#o#o#o#o########.......",
    ".........##############ooooooooooooooooooooooo###########........",
    "...........###################oo#ooo#o#o###############..........",
    "..............#######################################............",
    "................###################################..............",
    "....................############################.................",
    ".........................###################....................."
  ] };

  const cap = { x: 0, y: 4, rows: [
    "..................................................###################....................................................",
    "............................................##############################...............................................",
    "........................................######################################...........................................",
    ".....................................############################################........................................",
    "..................................##################################################.....................................",
    "................................###############ooooooooooooooooooooooooo###############..................................",
    "..............................############oooooooooooooooooooooooooooooooooo#############................................",
    "............................###########ooooooooooooooooooooooooooooooooooooooooo###########..............................",
    "..........................##########oooooooooooooooooooooooooooooooo#ooo#ooo#ooo#oo##########............................",
    ".........................#########ooooooooooooooooooooooooooooooooooooooooooooooooooo#########...........................",
    ".......................########ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o########.........................",
    "......................########ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo########........................",
    ".....................#######oooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#oo#######.......................",
    "...................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#######.....................",
    "..................#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#######....................",
    ".................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...................",
    "................######oooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#######..................",
    "...............######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######.................",
    "..............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#######................",
    ".............######oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...............",
    "............######oo#ooooooooooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#####..............",
    "............#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.............",
    "...........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#######............",
    "..........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######...........",
    "..........#####o#ooooooo#ooooooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooo#ooo#o#o#o#o#ooo#ooo#o#o######...........",
    ".........#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######..........",
    ".........####ooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o######.........",
    "........#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####.........",
    ".......######ooo#ooo#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####........",
    ".......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooo#ooo####........",
    "......#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#o#o#o######.......",
    "......####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.......",
    ".....#####oo#ooo#ooooooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#####......",
    ".....####oooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o####......",
    "....#####ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o#o######.....",
    "....#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.....",
    "....#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooooooo#o#o#o#o#####....",
    "...#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo####....",
    "...#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooooo#o#o#o#o######...",
    "...####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####...",
    "..#####o#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooo#o#o#o######...",
    "..#####oooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo######..",
    "..#####ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#####..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..",
    ".#####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#ooooo#o#o#######..",
    ".#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#o#####.",
    ".####o#ooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#ooo#o#o#o######.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#####.",
    ".####ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#o#o###o####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooo#ooo#o#####.",
    "#####o#ooo#ooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#ooooo#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o######",
    "#####ooo#ooo#ooo#ooo#ooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o###o#####",
    "#####oooooooooooooooooooooooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o######",
    "#####o#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o######",
    "#####ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooooo#o###o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o####",
    "####oo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#ooooo#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o####",
    "#####ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#oooo##o###o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooooooo#o#o#o######",
    "####oo#ooo#o#o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#ooo#o#o#o#o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o######",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#ooooo#o#o#o#o#ooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#ooo###o###o#####",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o#o######",
    "#####o#ooo#ooo#ooo#ooooooooooo#ooooooooo#ooooooooooooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#####",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o######",
    "#####o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o###o###o###o#####",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#ooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o######",
    "#####o#o#o#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "#####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#o#o#o#o#####.",
    ".####o#o#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o###o###o###o####.",
    ".#####ooo#ooooooooooooooooooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooo#ooo#ooo#ooo#o#o#o#o#o#o#o#####.",
    ".######o#o#o#o#ooo#ooo#ooo#ooo#ooooooooooo###o###o###o#oooo##o###o###o###o###o#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o######.",
    ".#####ooooooooooooooooooooooooooooo#o#o#ooooooooooooooooooooooooooooooooooooo#o#o#o#ooooooooooooooooo#o#o#o#o#o#o#o####..",
    ".######o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###o###o###o#######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o######..",
    "..#####o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####..",
    "..#####oooooooooooooooo#ooooooooooooooooooooooo#########################ooooooooooooooooooooooooo#o#o#o#o#o#o#o#o#####...",
    "...####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#############################################o#o#o#o#o#######o###o###o######...",
    "...#####o#ooo#ooo#o#o#ooo#ooo#ooo#ooo#####################################################ooo#o#o#o#o#o#o#o#o#o#o####....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#########################################################o#o#o#o#o#o###o#o#o#o#####....",
    "....######o#o#o#o#o#o#o#o#o#o#o#######################..........############################o#o#o#o#o#o#o#o#o#o#####.....",
    ".....######o###o###o###o###o################.................................##################o###o###o###o########.....",
    ".....#######o#o#o#o#o#o#o#o#############................................................########o#o#o#o#o#o#o######......",
    "......#######o#o#o#o#o#o############.....................................................########o#o#o#o#o#o#######......",
    ".......#######o#o#o#o#o###########........................................................########o#o#o#o#o#######.......",
    "........###########o###########............................................................############o#########........",
    ".........####################................................................................##################..........",
    "..........#################...................................................................################...........",
    "............#############.......................................................................############.............",
    "...............########............................................................................#######..............."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 23, 1, 1);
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
    const t=frame%52,lift=pulse(t,3,17,21,34)-.18*pulse(t,32,37,39,48);
    const up=-R(10*lift);
    paint(gills,0,R(up/3));
    for(const side of [-1,1]){
      stroke(60+21*side,71,60+28*side,85,0,'o');
      stroke(60+23*side,71,60+37*side,81,0,'o');
    }
    paint(stem);
    paint(cap,0,up);
    return canvas;
  };
})();
return buttonmushroom_mono;
},
function(){
const peanutbutter_mono = (() => {
  // ピーナッツバター　12fps・58コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 155;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const jar = { x: 7, y: 9, rows: [
    "............................................###################............................................",
    "..................................#######################################..................................",
    "............................###################################################............................",
    "........................####################o#ooo#ooo#ooo#ooo#o####################........................",
    "....................##############ooooooooooooooooooooooooooooooooooooooo##############....................",
    ".................###########ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo###########.................",
    "...............########oooooooooooooo#################################oooooooooooooo########...............",
    ".............#######o#ooo#ooo#o#############################################o#ooo#ooo#o#######.............",
    "...........######ooooooooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooooooooo######...........",
    "..........######ooo#ooo#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#ooo######..........",
    ".........####ooooooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo####.........",
    "........####o#ooo#######o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#o####........",
    ".......###oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooooo###.......",
    "......####o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#o####......",
    ".....####ooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo####.....",
    ".....#####ooo###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#####ooo#####.....",
    ".....####oooo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooo####.....",
    ".....#####o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#####.....",
    ".....#####oooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo#####.....",
    ".....#######o#o#####o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o###o#o#######.....",
    ".....####o###ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo###o####.....",
    ".....###ooo#####oo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#####ooo###.....",
    ".....###oooo#####ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo####ooooo###.....",
    ".....####ooo########o#o#########o###o###o###o###o###o###o###o###o###o###o###o#######o#o#####o#oooo####.....",
    ".....####ooooo#o#######ooo###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########ooo#######ooooooo####.....",
    ".....#####oooooo##o#########ooo#############################################ooo###########ooooooo#####.....",
    ".....####o#ooooooooooooo##########ooo#################################ooo##########o#o#o#ooooooo#o####.....",
    ".....########oooooooooo#oooo################o#ooo#ooo#ooo#ooo#o######################ooooooooo##o#####.....",
    ".....####o#o###ooooooooooooooooooo#######################################o#o#o#o#ooooooooooo###ooo####.....",
    ".....#####o#######ooooooooooooooo#o#ooooooo#####################ooo#o#o#o#o#ooooooooooooo#####o#o#####.....",
    ".....####o#o#o#o#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####ooooooo####.....",
    "......############o#######ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#########o#o#o#o####......",
    "......#####o#o#o#ooooo#########ooooooooooooooooooooooooooooooooooooooooooooo###########o###ooo#oo#####.....",
    "......########o###o#o#o#ooo#############ooooooooooooooooooooooooooo#######################o#o#o########....",
    ".....########o#o#ooooooooooooooo###########################################o#o#o#o#o#o#o#ooooo####o#####...",
    "....##############o#o#o#ooooooooo#o#o#ooo#########################o#o#o#o#o#o#############o#o#####o#####...",
    "...#####oo#######ooooooooooooooooo#ooooooooooooooooooooooooooooooo#o#o#o#o#o#o#o###o###o########oo#o#####..",
    "...#####o#o#o#######o#o#ooooooooo#o#ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#################o#o#o#o####..",
    "..#####oooooooo#######oooooooooo#ooooooooooooooooooooooooooooooooooo#ooo#ooo#o#o#o#o###########oooooo#####.",
    "..####o#o#ooooo#o#########ooooooo#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###################o#o#o#####.",
    ".######ooooooooooooo############oo#ooooooooooooooooooooooooooooooo#o#o#o#o#############o#o#o#o##oo#ooo####.",
    ".#####o#ooooo#o#o#o#o#o##################oo#ooo#ooo#ooo#ooo#ooo#oo##################o#############o#o######",
    ".####ooooooooooooooooooooooo###################################################o#o#o#o#o#o#o#o#o##oooo#####",
    "######o#ooo###o#ooooo#o#o#o#o#o#o#o#####################################o#o#o#o#o#o#o#############o#o######",
    "#####o#ooooooo#ooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#oo##ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "######o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#####o#o######",
    "#####ooooooooooooooooo#ooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#############################o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#######o#######o######",
    "####oooooooooooooooooooooooo#o#o#o#o#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o#######o#######o######",
    "####oo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o###o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#o###o###o#o#o#o#######o#######o######",
    "####oooooooooooooooooo#ooooo#ooooooooooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o###########################o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooooooo#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o###o###o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o###o###o###o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooo#o#ooo#ooo#ooo#ooo#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o###o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#######o#######o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#####ooo#####",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o###############o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######",
    "####oo#ooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######",
    "####oooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#ooo#o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o######",
    "####oo#ooo#ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o######",
    "####ooooo##ooooooooooooooooo#ooooooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#ooooooooo#o#o#o#o#o#o#o#o#o####oooo#####",
    "####o#o#o###o#o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o######",
    "####oo#oo##ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooo#####",
    "####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o######",
    "#####oooooo##ooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oooooo#####",
    "######o#o#oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########oo#o#o######",
    "#####o#ooo#ooo##oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#ooo####.",
    ".#####o#o#o#ooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#o#####.",
    ".#####oooooooo#ooo###ooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####oooooooooooo#####.",
    "..######o#o#o#o#o#ooo#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######ooo#o#o#o#o#o######..",
    "..######oo#ooo#ooo#ooooo#########o#ooo#ooo#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o###########ooooooo#ooo#ooo#######..",
    "...#######o#o#o#o#o#o#o#ooo#####################################################ooo#o#o#o#o#o#o#o#######...",
    "....######ooooooooooooooooooooooo########################################ooooooooooooooooooooooo#######....",
    ".....#######o#o#o#o#o#o#o#o#o#o#o#ooo#ooo#########################ooo#ooo#o#o#o#o#o#o#o#o#o#o#########.....",
    "......#########ooo#ooo#ooo#ooo#ooo#ooo#ooooooooooooooooooooooooooo#ooo#ooo#ooo#ooo#ooo#ooo###########......",
    ".......###########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############........",
    ".........##############ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo################.........",
    "...........###################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######################...........",
    "..............###############################################################################..............",
    ".................#########################################################################.................",
    "....................##################################################################.....................",
    "..........................#####################################################............................",
    "....................................##############################........................................."
  ] };

  const swirl = { x: 22, y: -2, rows: [
    "...........................................###...............................",
    "..........................................######.............................",
    ".........................................#########...........................",
    "........................................###########..........................",
    "........................................###o#o######.........................",
    ".......................................####oo#ooo####........................",
    ".......................................####o#o#o#o####.......................",
    "......................................####o#o#o#o#o####......................",
    ".....................................####o#o#o#o#o#o####.....................",
    "....................................####o#ooo#ooo#ooo###.....................",
    "..................................#####o#o#o#o#o#o#o#####....................",
    ".................................#####o#o#ooooo#o#o#o####....................",
    "................................#####o#o#o#o#o#o#o#o#o####...................",
    "..............................#####oo#ooo#ooooooo#ooo#####...................",
    "............................#####o#o#o#o#o#o#o#o#o#o#o####...................",
    ".........................#######o#o#o#o#ooooooo#o#o#o#o###...................",
    ".....................##########o#o#o#o#o#ooo#ooo#o#o#o########...............",
    ".................#############ooo#ooo#ooooooooooo#ooo############............",
    ".............##############o#o#o#o#o#o#o#o#o#o#o#o#o###############..........",
    "...........#############o#o#o#o#o#o#ooooooooo#o#o#o#####o#o##########........",
    ".........##########o#o#o#o#o#o#o#o#o#ooo#ooo#o#o#o#o###o#o#o#o########.......",
    ".......########oo#ooo#ooo#ooo#ooo#ooooooooooo#ooo#o####oo#ooo#ooo######......",
    "......#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o######.....",
    ".....#####o#o#o#o#o#o#o#o#o#ooooooooooooo#o#o#o#o#####o#o#o#o#o#o#o#o####....",
    "....#####o#o#o#o#o#o#ooooooooooooooooooo#o#o#o#o#####o#o#o#o#o#o#o#o#o####...",
    "...####oo#ooo#ooo#ooooooooooooooooooooooo#ooo#oo####o#ooo#ooooooo#ooo#o####..",
    "..#####o#o#o#o#ooooooooooooooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o###..",
    ".#####o#o#o#o#ooooooooooooooooooo#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#####.",
    ".####o#o#o#o#ooooooo#ooo#ooo#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#ooo#ooooooooooooooooooo#ooo#ooo#ooo#######o#ooo#ooooooo#ooo#ooo#ooo####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#####",
    "####o#o#o#ooooooo#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#ooo#o#o#o#o#o#o#o#o####",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..#####oo#ooo#ooo#ooo#o#################o#ooo#ooooooo#ooo#ooo#ooo#ooo#o####..",
    "...######o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...",
    "....########o#o#o#o#o#o#########o#o#o#o#o#o#ooo#o#o#o#o#o#o#o#o#o########....",
    ".....##########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.....",
    ".......###############ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#############.......",
    "..........#####################o#o#o#o#o#o#o#o#o####################.........",
    ".............####################################################............",
    ".................############################################................",
    ".........................#############################......................."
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
    const melt=pulse(frame%58,0,18,30,51);
    paint(jar);
    paint(swirl,0,0,(x,y,c)=>{
      const dx=R(-.02*max(0,27-y)**2*melt);
      dot(x+dx,y+R(4*melt),c);
    });
    return canvas;
  };
})();
return peanutbutter_mono;
}
]);
