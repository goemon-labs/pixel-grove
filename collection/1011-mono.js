window.pixelBatch("1011-mono",[
function(){
const school_mono = (() => {
  // 学校　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 153;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const school = { x: 0, y: 12, rows: [
    "............................................................##...........................................................",
    "...........................................................####..........................................................",
    "..........................................................######.........................................................",
    "........................................................#########........................................................",
    ".......................................................####o#o####.......................................................",
    "......................................................####o#o#o####......................................................",
    ".....................................................####o#ooo#o####.....................................................",
    "....................................................####ooooooo#o#####...................................................",
    "...................................................####ooooo#ooooo#####..................................................",
    "..................................................####ooooo#o#ooooo#####.................................................",
    "................................................#####ooooo#o#o#ooooo#####................................................",
    "...............................................#####ooooooo#ooo#oooooo####...............................................",
    "..............................................#####ooooo#o#o#o#o#ooooo#####..............................................",
    ".............................................#####ooooo#o#o#o#o#o#ooooo######............................................",
    "............................................#####ooooo#o#o#####o#o#ooooo######...........................................",
    "...........................................#####ooooooo#oo######ooo#oooooo#####..........................................",
    ".........................................####o#ooooo#o#o####o####o#o#ooooo######.........................................",
    "........................................####o#ooooo#o#o####ooo####o#o#ooooo#o####........................................",
    ".........##################################o#ooooo#o#o####oooooo###o#o#ooooo#o##################################.........",
    "........##################################o#ooooooo#o####oooooooo###ooo#ooooooo##################################........",
    ".......##################################ooooo#o#o#o####oooo#ooooo###o#o#ooooo#o##################################.......",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o###############o###o#o#ooooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####......",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooo#o#o#o#######################o#o#ooo#o#####o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....###o#ooooooooooooooooooooooooo##oooooo#ooo#o########################oo#ooooooo####oooooooooooooooooooooooo#o###.....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#####ooooo#o#o#o############o##############o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####o###o#o#o#o###o#o#o#o#######o#ooo#o#o###########oooo#oooo###########o#o#o#o#o#######o#o#o#o#o#o###o#o#o#o####....",
    "...####o#o#o#o###o#o#o#o###o#o#####o#o#o#o#o##########ooooo###ooooo##########o#o#o#o#o#####o#o###o###o#o#o#o#o#o#o####...",
    "...###o#o###o###o#o###o###o#o####oo#ooo#ooo##########ooo#ooo#oooo#oo#####o####o#ooo#ooo#####o###o###o#o###o#o#o#o#o###...",
    "..###############################o#o#o#o#o####o#####ooooooooooooooooo######o###o#o#o#o#o###############################..",
    "..####o#o#o#o###o#o#o#o###o###o#o#o#o#o#o####oo####ooooooooooooooooooo####ooo###o#o#o#o#o#######o###o#o#o#o#o#o#o#o####..",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o####oo#####ooooooooooooooooooo#####o#o###############o#o#o#o#o#o#o#o#o#o#o#o####.",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o##############ooo####oo#ooooooooooooooo#oo####oooo#############o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###########################################o#o####ooooooooooooooooooooo####o#o#o#########################################",
    ".########################################ooooo####ooooooooooooooooooooo####ooooo########################################.",
    "..######################################oo#o#o####o#ooooooooooooooooo#o####o#o#o#######################################..",
    "...#####################################ooooo####o###ooooooooooooooo###o####oooo######################################...",
    "....####################################oo#o#o####o#ooooooooooooooooo#o####o#o#o#####################################....",
    "....####oooooooooooooooooooooooooooooo##oooooo####ooooooooooooooooooooo####ooooo###oooooooooooooooooooooooooooooo####....",
    "....####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#o####ooooooooooooooooooooo####o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    "....####oo#############o#############o##oooooo####ooooooooooooooooooooo####ooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#o#####o#ooooooooooooooo#o#####o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooo####ooooooooooooooooooo####oooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#oo#####ooooooooooooooooo######o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##oooooooo#####ooo#ooo#oooo#oo#####ooooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#ooo######ooooo###ooooo######o#o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooooo#######oooo#oooo#######oooooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#ooooo##########o##########ooo#o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##ooooooooooo###################oooooooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#oooooooo###############oooooo#o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooooooooooo###########oooooooooooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#ooooooooooooooo#ooooooooooooo#o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o#############################################o#############o#############oo####....",
    "....#####o#############o#############o#############################################o#############o#############o#####....",
    "....####oo#############o#############o##ooooooooooooooooooooooooooooooooooooooooo##o#############o#############oo####....",
    "....####oooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooo##oooooooooooooooooooooooooooooo####....",
    "....###ooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooo###....",
    "....###ooooooooooooooooooooooooooooooo###ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###ooooooooooooooooooooooooooooooo###....",
    "....###ooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooooooooooooo##ooooooooooooooooooooooooooooooo###....",
    "....###ooooooooooooooooooooooooooooooo#############################################ooooooooooooooooooooooooooooooo###....",
    "....####oooooooooooooooooooooooooooooo#############################################oooooooooooooooooooooooooooooo####....",
    "....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##oo#o#oo############################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####....",
    "....####oooooooooooooooooooooooooooooo##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###oooooooooooooooooooooooooooooo####....",
    "....####oo#############o#############o##oo#o#oo##o#o#o#o#o#####o#o#o#o#o###o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#oo####o###o#######o###o###o###o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#oo##o#o#o#o#o#####o#o#o#o#o###o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#oo####o###o#######o###o###o###o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#oo##o#o#o#o#o#####o#o#o#o#o###o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#oo####o###o#######o###o###o###o#o#o###o#############o#############o#####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....####oo#############o#############o##oo#o#oo##o#o#o#o#o#####o#o#o#o#o###o#o#o###o#############o#############oo####....",
    "....####oo#############o#############o##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###o#############o#############oo####....",
    "....#####o#############o#############o##oo#o#oo####o###########o###o###o###o#o#o###o#############o#############o#####....",
    "....####oooooooooooooooooooooooooooooo##ooooooo###o#o#####o###o#####o#o###oooooo###oooooooooooooooooooooooooooooo####....",
    "....####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo##oo#o#oo##o#o###o#########o###o#o###o#o#o###ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo####....",
    "....####oooooooooooooooooooooooooooooo##ooooooo###o#o#####o###o#####o#o###oooooo###oooooooooooooooooooooooooooooo####....",
    "....####################################oo#o#oo####o###########o###o###o###o#o#o#####################################....",
    "....####################################ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo#####################################....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo##o#o#o#o#o#####o#o#o#o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####oooooooooooooooooooooooooooooo##ooooooo###o#o#o#o#o###o#o#o#o#o###oooooo###ooooooooooooooooooooooooooooooo###....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooo####o###o#######o###o###o##oooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooooooooooooooooooooooooooooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###....",
    "....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###....",
    "....#################################################################################################################....",
    "....#################################################################################################################....",
    ".....###############################################################################################################....."
  ] };

  const windows = { x: 12, y: 53, rows: [
    "oooo#oooo.....oooo#oooo...................................................oooo#oooo.....oooo#oooo",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+",
    "oooo#oooo.....oooo#oooo...................................................oooo#oooo.....oooo#oooo",
    "#########.....#########...................................................#########.....#########",
    "oooo#oo+o.....oooo#oo+o...................................................oooo#oo+o.....oooo#oo+o",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+",
    "oooo#+o+o.....oooo#+o+o...................................................oooo#+o+o.....oooo#+o+o",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+",
    "ooo+#+o+o.....ooo+#+o+o...................................................ooo+#+o+o.....ooo+#+o+o",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+",
    "o+o+#+o+o.....o+o+#+o+o...................................................o+o+#+o+o.....o+o+#+o+o",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".................................................................................................",
    ".....................................o+o+o+o+o+...+o+o+o+o+o.....................................",
    ".....................................oooooooooo...ooooooooo+.....................................",
    "+o+o#o+o+.....+o+o#o+o+..............o+o+o+o+o+...+o+o+o+o+o..............+o+o#o+o+.....+o+o#o+o+",
    "oooo#oooo.....oooo#oooo..............##########...##########..............oooo#oooo.....oooo#oooo",
    "+o+o#o+o+.....+o+o#o+o+..............o+o+o+o+o+...+o+o+o+o+o..............+o+o#o+o+.....+o+o#o+o+",
    "#########.....#########..............oooo+o+o+o...ooooo+o+o+..............#########.....#########",
    "+o+o#o+o+.....+o+o#o+o+..............o+o+o+o+o+...+o+o+o+o+o..............+o+o#o+o+.....+o+o#o+o+",
    "oooo#+o+o.....oooo#+o+o..............oo+o+o+o+o...ooo+o+o+o+..............oooo#+o+o.....oooo#+o+o",
    "+o+o#o+o+.....+o+o#o+o+..............o+o+o+o+o+...+o+o+o+o+o..............+o+o#o+o+.....+o+o#o+o+",
    "ooo+#+o+o.....ooo+#+o+o...................................................ooo+#+o+o.....ooo+#+o+o",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+",
    "o+o+#+o+o.....o+o+#+o+o...................................................o+o+#+o+o.....o+o+#+o+o",
    "+o+o#o+o+.....+o+o#o+o+...................................................+o+o#o+o+.....+o+o#o+o+"
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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

  const { round:R, sin, cos, PI, floor } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%72;
    paint(school);
    paint(windows,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(35+4.15*t);
      dot(x,y,c==='+'&&t<31&&d>=0&&d<6?'o':c);
    });
    const angle=floor(t/3)*PI/12;
    stroke(60,47,65,49,1);
    stroke(60,47,60+R(8*sin(angle)),47-R(8*cos(angle)),1);
    disk(60,47,2);
    return canvas;
  };
})();
return school_mono;
},
function(){
const hospital_mono = (() => {
  // 病院　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const hospital = { x: 0, y: 8, rows: [
    ".............................###############################################################.............................",
    "............................#################################################################............................",
    "............................#################################################################............................",
    "............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####............................",
    "............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................",
    "............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................",
    "............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###............................",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................",
    "............................###o#########################################################o###............................",
    "............................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####............................",
    "............................#################################################################............................",
    "............................#################################################################............................",
    ".............................####o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o####.............................",
    ".............................####ooooooooooooooooooooo#############ooooooooooooooooooooo####.............................",
    ".............................####ooo#ooooooooooooooooo#############ooooooooooooooooo#o#o####.............................",
    ".............................####ooooooooooooooooooooo##o#o#o#o#o##oooooooooooooooooo#oo####.............................",
    ".............................####o#ooooooooooooooooooo###o###o#####ooooooooooooooooo#o#o####.............................",
    ".............................####ooooooooooooooooooooo##ooo#o#o#o##ooooooooooooooooooooo####.............................",
    ".............................####ooo#ooooooooooooooooo###o#o###o###ooooooooooooooooo#o#o####.............................",
    ".............................####ooooooooooooooooooooo##ooo#o#o#o##oooooooooooooooooo#oo####.............................",
    ".............................####o#oooooooooo############o###o##############oooooooo#o#o####.............................",
    ".............................####oooooooooooo###########ooo#o#o#o###########oooooooooooo####.............................",
    ".............................####ooo#oooooooo##o###o###o#o#o###o###o###o####oooooooo#o#o####.............................",
    ".################################oooooooooooo###ooooooooooo#o#o#o#o#o#o#o###ooooooooo#oo################################.",
    "#################################o#oooooooooo####o###o###o###o###o###o###o##oooooooo#o#o#################################",
    "#################################oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooo#################################",
    "###ooooooooooooooooooooooooooo###ooo#oooooooo##o###o###o###o###o###o###o####oooooooo#o#o###ooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooooooooo####o###o###o###o###o###o###o##oooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###oooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo#oooooooo##o###o###o###o###o###o###o####oooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooo###########o#o#o#o#o###########ooooooooo#oo####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#oooooooooo############o###o##############oooooooo#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####ooooooooooooooooooooo##o#o#o#o#o##ooooooooooooooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "#################################ooo#ooooooooooooooooo#####o###o###ooooooooooooooooo#o#o#################################",
    "#################################ooooooooooooooooooooo##o#o#o#o#o##oooooooooooooooooo#oo#################################",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooooooooooooooooooo###o###o#####ooooooooooooooooo#o#o###ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "####oooooooooooooooooooooooooo###ooooooooooooooooooooo##o#o#o#o#o##ooooooooooooooooooooo###oooooooooooooooooooooooooo####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#ooooooooooooooooo#############ooooooooooooooooo#o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####oooooooooooooooooooooooooo###ooooooooooooooooooooo#############oooooooooooooooooo#oo###oooooooooooooooooooooooooo####",
    "####oo###########################o#ooooooooooooooooooooooooooooooooooooooooooooooooo#o#o#############o#############oo####",
    "####oo############o##############ooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############o############ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#####ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##oooooooo##o##oooooooo####oooooo#############oo#############oo#############ooo#oo###oooooooo##o##oooooooo##ooo####",
    "####oo###o#o#o#o#####o#o#o#o#####o#oooo#############oo#############oo#############oo#o#o###o#o#o#o###o###o#o#o#o###oo####",
    "####oo##ooooooo###o##oooooooo####oooooo##ooooooooo##oo##ooooooooo##oo##ooooooooo##oooooo###oooooooo##o##ooooooo###ooo####",
    "#####o############o##############ooo#oo##ooooooooo##oo###ooooooo###oo##ooooooooo##oo#o#o#############o############oo#####",
    "####oo##ooooo#o###o##oooooo#o####oooooo##oooooooo###oo##ooooooooo##oo##oooooooo###ooo#oo###oooooo#o##o##ooooo#o###ooo####",
    "####oo###o#o#o#o#####o#o#o#o#####o#oooo#############oo#############oo#############oo#o#o###o#o#o#o###o###o#o#o#o###oo####",
    "####oo##ooo#o#o###o##oooo#o#o####oooooo##oooooo#oo##oo##ooooooo#o##oo##oooooooo###oooooo###oooo#o#o##o##ooo#o#o###ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#####ooo#oo##o#o#o#o#o##oo###o#o#o#o###oo##o#o#o#o#o##oo#o#o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##o#o#o#o###o##oo#o#o#o####oooooo##oooo#o#o###oo##ooooo#o#o##oo##oooo#o#o###ooo#oo###oo#o#o#o##o##o#o#o#o###ooo####",
    "####oo###########################o#oooo##o#o#o#o#o##oo##oo#o#o#o###oo##ooo#o#o#o##oo#o#o#############o#############oo####",
    "####oo############o##############oooooo##oo#ooo#oo##oo##ooo#ooo#o##oo##oooo#ooo###oooooo#############o############ooo####",
    "#####o############o##############ooo#oo#############oo#############oo#############oo#o#o#############o############oo#####",
    "####oooooooooooooooooooooooooo###oooooo#############oo#############oo#############ooo#oo###oooooooooooooooooooooooooo####",
    "####oo#ooo#ooo#ooo#ooo#ooo#ooo###o#oooo#############oo#############oo#############oo#o#o###ooo#ooo#ooo#ooo#ooo#ooo#oo####",
    "####oooooooooooooooooooooooooo###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooooooooooooooooooooooo####",
    "#####o############o##############ooo#ooooooooooooooooooooooooooooooooooooooooooooooo#o#o#############o############oo#####",
    "####oo############o##################################################################################o############ooo####",
    "####oo###o#o#o#o#####o#o#o#o###############################################################o#o#o#o###o###o#o#o#o###oo####",
    "####oo##oooooooo##o##oooooooo#####ooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooo##o##oooooooo##ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#######o###o###o###o###o###o###########o###o###o###o###o###o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##ooooooo###o##oooooooo#####o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o####oooooooo##o##ooooooo###ooo####",
    "####oo###########################o#o#o#o#o#o#o#o#o#o#o#############o#o#o#o#o#o#o#o#o#o#o#############o#############oo####",
    "####oo##ooooo#o###o##oooooo#o#####o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o####oooooo#o##o##ooooo#o###ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#######o###o###o###o###o###############o###o###o###o###o###o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##ooo#o#o###o##oooo#o#o#####o#o#o#o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#o#o#o####oooo#o#o##o##ooo#o#o###ooo####",
    "####oo###o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o###o###o#o#o#o###oo####",
    "####oo##o#o#o#o###o##oo#o#o#o##############################################################oo#o#o#o##o##o#o#o#o###ooo####",
    "#####o############o##################################################################################o############oo#####",
    "####oo############o##############oooo###############################################o#oo#############o############ooo####",
    "####oo###########################o#oo################################################o#o#############o#############oo####",
    "####oooooooooooooooooooooooooo###oooo###############################################oooo###oooooooooooooooooooooooooo####",
    "#####ooo#ooo#ooo#ooo#ooo#ooo#o###ooo#################################################o#o###o#ooo#ooo#ooo#ooo#ooo#ooo#####",
    "####oooooooooooooooooooooooooo###oooo###############################################o#oo###oooooooooooooooooooooooooo####",
    "####oo###########################o#oo################################################o#o#############o#############oo####",
    "####oo############o##############oooo###############################################oooo#############o############ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#####ooo#################################################o#o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##oooooooo##o##oooooooo####oooo###############################################o#oo###oooooooo##o##oooooooo##ooo####",
    "####oo###o#o#o#o#####o#o#o#o#####o#oo################################################o#o###o#o#o#o###o###o#o#o#o###oo####",
    "####oo##ooooooo###o##oooooooo####oooo###############################################oooo###oooooooo##o##ooooooo###ooo####",
    "#####o############o##############ooo#################################################o#o#############o############oo#####",
    "####oo##ooooo#o###o##oooooo#o####oooo###############################################o#oo###oooooo#o##o##ooooo#o###ooo####",
    "####oo###o#o#o#o#####o#o#o#o#####o#oo################################################o#o###o#o#o#o###o###o#o#o#o###oo####",
    "####oo##ooo#o#o###o##oooo#o#o####oooo###############################################oooo###oooo#o#o##o##ooo#o#o###ooo####",
    "#####o###o#o#o#o##o##o#o#o#o#####ooo#################################################o#o###o#o#o#o###o###o#o#o#o##oo#####",
    "####oo##o#o#o#o###o##oo#o#o#o####oooo###############################################o#oo###oo#o#o#o##o##o#o#o#o###ooo####",
    "####oo###########################o#oo################################################o#o#############o#############oo####",
    "####oo############o##############oooo###############################################oooo#############o############ooo####",
    "#####o############o##############ooo#################################################o#o#############o############oo#####",
    "####oooooooooooooooooooooooooo###oooo###############################################o#oo###oooooooooooooooooooooooooo####",
    "#################################o#oo################################################o#o#################################",
    "#################################oooo###############################################oooo#################################",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###oooo################################################o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###############################################o#oo####o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "####ooo#ooo#ooo#ooo#ooo#ooo#oo##############################################################ooo#ooo#ooo#ooo#ooo#ooo#oo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#############################################################o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "#########################################################################################################################",
    "#########################################################################################################################",
    ".#######################################################################################################################."
  ] };

  const left = { x: 45, y: 80, rows: [
    "################",
    "################",
    "##ooo#ooo#ooo###",
    "##oooooooooooo##",
    "##o#ooo#oooooo##",
    "##oooooooooooo##",
    "##ooo#ooooooo###",
    "##oooooooooooo##",
    "##o#ooooooo#o###",
    "##oooooooooo#o##",
    "##ooo#ooo#o#o###",
    "##oooooooo#ooo##",
    "##oooooooooooo##",
    "##ooooooooooooo#",
    "##oooooooooooo##",
    "##oooooooo#ooo##",
    "##o#ooo#o#o#o###",
    "##oooooo#ooo#o##",
    "##ooo#o#o#o#o###",
    "##oooo#ooo#ooo##",
    "##o#o#o#o#o#o###",
    "##oo#ooo#ooo#o##",
    "################",
    "################",
    "################"
  ] };

  const right = { x: 60, y: 80, rows: [
    "################",
    "################",
    "###ooo#ooo#ooo##",
    "##oooooooooooo##",
    "##oo#ooo#ooo#o##",
    "##ooooooooooo###",
    "###ooo#ooo#ooo##",
    "##oooooooooooo##",
    "##oo#ooo#ooo#o##",
    "##ooooooooooo###",
    "###ooo#ooo#o#o##",
    "##ooooooooo#oo##",
    "##oooooooooooo##",
    "##ooooooooooooo#",
    "###ooooooooooo##",
    "##ooooo#ooo#oo##",
    "##oo#o#o#o#o#o##",
    "##ooooooo#ooo###",
    "###ooo#o#o#o#o##",
    "##ooooo#ooo#oo##",
    "##oo#o#o#o#o#o##",
    "##ooo#ooo#ooo###",
    "################",
    "################",
    "################"
  ] };

  const walls = { x: 29, y: 80, rows: [
    "....############...............................############....",
    "...##############.............................##############...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooooooo#.............................#oooooooooooo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooo#ooo#.............................#ooooooooo#oo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooooooo#.............................#oooooooooooo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooo#ooo#.............................#ooooooooo#oo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooooooo#.............................#oooooooooooo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooo#ooo#.............................#ooooooooo#oo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooooooo#.............................#oooooooooooo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooo#ooo#.............................#ooooooooo#oo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooooooo#.............................#oooooooooooo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    "...#oooooooo#ooo#.............................#ooooooooo#oo#...",
    "...#ooooooo#o#oo#.............................#oooooo#o#ooo#...",
    ".###oooooooooooo###############################oooooooooooo###.",
    "###############################################################",
    "###############################################################",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooo####",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "###############################################################",
    "###############################################################",
    ".#############################################################."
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
    const t=frame%56, open=R(11*pulse(t,5,15,29,42));
    paint(hospital);
    paint(left,-open);
    paint(right,open);
    paint(walls);
    if(open)stroke(58,75,62,75,1,'o');
    return canvas;
  };
})();
return hospital_mono;
},
function(){
const apartment_mono = (() => {
  // マンション　12fps・84コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const block = { x: 5, y: 1, rows: [
    "............................................................................##################################.",
    "...........................................................................####################################",
    "...........................................................................####################################",
    "...........................................................................###ooooooooooooooooooooooooooooo####",
    "...........................................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........................................................................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####",
    "...........................................................................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "...........................................................................###o###o###o###o###o###o###o###o####",
    ".##############################################################################################################",
    "###############################################################################################################",
    "###################################################################################ooo#ooo#ooo#ooo#ooo#oo#####.",
    "####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###ooo#ooo#ooo#ooo#ooo#oo####..",
    "####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o####..",
    "###################################################################################o#o#o#o#o#o#o#o#o#o#o#####..",
    "##################################################################################o#o#o#o#o#o#o#o#o#o#o#o####..",
    ".##################################################################################ooo#ooo#ooo#ooo#ooo#oo####..",
    "..################################################################################o#o#################o#o####..",
    "..####ooooo##################oooooo##################oooooo##################oo####o#o#################o#####..",
    "..####ooooo###################ooooo###################ooooo###################o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oo####ooo##oooooooooooo###oo####..",
    "..####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oo####o#o##oooooooooo#o###o#####..",
    "..####ooooo###ooo#o#####o#####ooooo###ooo#o#####o#####ooooo###ooo#o#####o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##ooooo###o#o#oo##oooooo##ooooo###o#o#oo##oooooo##ooooo###o#o#oo##oo####ooo##oooooo#o#o#o###oo####..",
    "..####ooooo###o#o#o###########ooooo###o#o#o###########ooooo###o#o#o###########o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#o##oooo#o#o#o#o###o#####..",
    "..####ooooo###o#o#######o#####ooooo###o#o#######o#####ooooo###o#o#######o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####ooo#################oo####..",
    "..################################################################################o#o########################..",
    "..#################################################################################o#o###############oo######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#######o#o#o######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####ooo#oo######oooooooo######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#######o#o#o#o#o########..",
    ".##################################################################################o#####ooooooooo#####o#####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o#o#######o#o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooo#######ooo#oo####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#######o#o#o#o#o####..",
    ".##oo##########################################################################o####oo#######o#o#o#o#o#o#####..",
    ".#########################################################################################o#o#o#o#o#o#o#o####..",
    "..#################################################################################o###################oo####..",
    "..####ooooo###################ooooo###################ooooo###################o###o#o#################o#o####..",
    "..####ooooo##################oooooo##################oooooo##################oo####o#o##oooooooooooo###o#####..",
    "..####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####o###o#o###ooooooooooo###o#o####..",
    "..####ooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oo####ooo##oooooooooooo###oo####..",
    "..####ooooo###ooo#o###o#######ooooo###ooo#o###o#######ooooo###ooo#o###o#######o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#o##oooooooo#o#o###o#####..",
    "..####ooooo###o#o#o#####o#o###ooooo###o#o#o#####o#o###ooooo###o#o#o#####o#o###o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oo####ooo##oooooo#o#o#o###oo####..",
    "..####ooooo###o#o#######o#####ooooo###o#o#######o#####ooooo###o#o#######o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#o##oo#o#o#o#o#o###o#####..",
    "..####ooooo###o#o#######o#####ooooo###o#o#######o#####ooooo###o#o#######o#####o###o#o###################o####..",
    "..#################################################################################ooo#######################..",
    "..################################################################################o#o#################o######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####o#o#o#o#o######oooooo#####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#######o#o#o#o######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####ooo######ooooooooo########..",
    ".#################################################################################o#######o#o#o#o#######o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######ooooooooo######o#o#####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#o#######o#o#o#o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###oooooo######ooo#ooo#oo####..",
    ".##oo##########################################################################o####o#######o#o#o#o#o#o#o####..",
    ".########################################################################################o#o#o#o#o#o#o#o#####..",
    "..################################################################################o###################o#o####..",
    "..####ooooo##################oooooo##################oooooo##################oo####ooo#################oo####..",
    "..####ooooo###################ooooo###################ooooo###################o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#o##oooooooooooo###o#####..",
    "..####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oo####ooo##oooooooooo#o###oo####..",
    "..####ooooo###ooo#o###########ooooo###ooo#o###########ooooo###ooo#o###########o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##ooo#o###o#o#oo##oooooo##ooo#o###o#o#oo##oooooo##ooo#o###o#o#oo##oo####o#o##oooooo#o#o#o###o#####..",
    "..####ooooo###o#o#o#####o#####ooooo###o#o#o#####o#####ooooo###o#o#o#####o#####o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oooooo##o#ooo###o#ooo###oo####ooo##oooo#o#o#o#o###oo####..",
    "..####ooooo###o###############ooooo###o###############ooooo###o###############o###o#o###o#o#o#o#o#o###o#o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#o#################o#####..",
    "..################################################################################o#o########################..",
    "..#################################################################################ooo###############oo######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#o#o#o#######o#o#o######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####o#o#o#######oooooooo######..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o#######o#o#o#o#o########..",
    ".##################################################################################o#####ooooooooo#####oo####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######o#o#o#o#o#######o#o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####oooooooo#######o#o#o#####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####o#o#o#######o#o#o#o#o####..",
    ".##oo##########################################################################o####oo######oo#ooo#ooo#oo####..",
    ".#########################################################################################o#o#o#o#o#o#o#o####..",
    "..#################################################################################o#########################..",
    "..####ooooo###################ooooo###################ooooo###################o###o#####################o####..",
    "..####ooooo##################oooooo##################oooooo##################oo####o###o#o#o#o#o#o#o#o##o####..",
    "..####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####ooooo###o#o#o###o#o#####o###o###o#################o####..",
    "..####ooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oo####o#################o#######..",
    "..####ooooo###ooo#o###o#o#####ooooo###ooo#o###o#o#####ooooo###ooo#o###o#o#####o###o#######ooo#ooo#o#####o####..",
    "..####ooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oooooo##o#ooo###o#o#o###oo####o#####oooooooooo##o##o####..",
    "..####ooooo###o#o#o#######o###ooooo###o#o#o#######o###ooooo###o#o#o#######o###o###o###o###o#o#o#o#o#####o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#####ooooooooo###o#######..",
    "..####ooooo###o#o#######o#####ooooo###o#o#######o#####ooooo###o#o#######o#####o###o#######ooo#ooo#o#####o####..",
    "..####ooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oooooo##o#o#o###o#o#o###oo####o#####ooooo#ooo###o##o####..",
    "..####ooooo###o###############ooooo###o###############ooooo###o###############o###o###o###o#o#o#o#o#####o####..",
    "..#################################################################################o#####ooo#o#o#o###o#######..",
    "..################################################################################o#######o#o#o#o#o#####o####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####o#################o##o####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o###o#################o####..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o####o#################o#######..",
    ".#################################################################################o#####o###o###o###o###o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o##oooo#o#o#o#o#o#o##o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo##o###ooo#o###o###o#####o####..",
    ".##ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o##oooo#o#o#o#o#o#o#######..",
    ".##oooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oo##o###ooo###o###o###o###o####..",
    ".#############################################################################################################.",
    ".#############################################################################################################.",
    ".####oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".###oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.",
    ".###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.",
    ".#############################################################################################################.",
    ".#############################################################################################################.",
    "..###########################################################################################################.."
  ] };

  const light = { x: 18, y: 23, rows: [
    "oooooo..oooooo",
    "oooooo..oooooo",
    "oooooo..oooooo",
    "oooooo..oooooo",
    "oooooo..oooooo",
    "oooooo..oooooo",
    "oooooo..oooooo",
    "#ooo#o..#ooo#o",
    "oooooo..oooooo"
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%84;
    paint(block);
    const rooms=[[2,0],[0,2],[1,1],[2,3],[0,0],[1,3],[2,2],[0,1]];
    rooms.forEach(([col,row],i)=>{
      if(t>=4+i*5&&t<45+i*5)paint(light,24*col,23*row);
    });
    return canvas;
  };
})();
return apartment_mono;
},
function(){
const officetower_mono = (() => {
  // オフィスビル　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const tower = { x: 16, y: 0, rows: [
    "...........................#############################################################...",
    "..........................###############################################################..",
    "........................##################################################################.",
    "......................######ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo######",
    "....................#######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo########",
    "...................######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo##########",
    ".................######ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#oooo############",
    "...............######oooooooooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oooooo#############",
    ".............#######oooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo###############",
    "...........#######ooooooo#o#o#o#######################################oooo#################",
    ".........#######oooooo#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#############o#####",
    "........######ooooooooo#ooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###############o#####",
    "......######oooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#################o#####",
    "....#######oooooo#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo########################",
    "...######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo################o#o#o#####",
    ".######oooooooooooooooooooooooooooooooooooooooooooooooooooooooo#################ooo##o#####",
    "###############################################################################o###o#o#####",
    "#############################################################################oo#o#o########",
    "#############################################################################o###o###o#####",
    "######ooooooooooooooooooooooooooooooooooooooooooooooooooooo#############o#####o#o#o##o#####",
    "#######################################################################o#######o###o#o#####",
    "######ooo#################################################ooo#######ooooo#####o#o#o########",
    "#####o#o#################################################o#o#######o#o#######o###o###o#####",
    "#####oo#o################################################oo#o#####ooo#o#o#####o#o####o#####",
    "#####o#o#################################################o#o#######o###o#############o#####",
    "#####oooo################################################oooo#####o#o#o#o##################",
    "#####o#o#################################################o#o#########o###############o#####",
    "#####oo#o################################################oo#o#####o#o#o#o#########oo#o#####",
    "#####o#o#################################################o#o#######o###o#######o#o#o#o#####",
    "#####oooo################################################oooo#####o#o#########ooo#o########",
    "#####o#o#################################################o#o#################o###o###o#####",
    "#####oo#o################################################oo#o#################o#o#o##o#####",
    "#####o#o#################################################o#o###################o###o#o#####",
    "#####oooo################################################oooo#########ooo#####o#o#o########",
    "#####o#o#################################################o#o#########o#o#####o###o###o#####",
    "#####oo#o################################################oo#o#####ooooo#o#####o#o#o##o#####",
    "#####o#o#################################################o#o#######o###o#######o#####o#####",
    "#####oooo################################################oooo#####o#o#o#o#####o############",
    "#####o#o#################################################o#o#########o###############o#####",
    "#####oo#o################################################oo#o#####o#o#o#o############o#####",
    "#####o#o#################################################o#o#######o###o###########o#o#####",
    "#####oooo################################################oooo#####o#o#o#########ooo########",
    "#####o#o#################################################o#o#########o#######o#o#o###o#####",
    "#####oo#o################################################oo#o#####o##########oo#o#o##o#####",
    "#####o#o#################################################o#o###################o###o#o#####",
    "#####oooo################################################oooo###########o#####o#o#o########",
    "#####o#o#################################################o#o###########o#####o###o###o#####",
    "#####oo#o################################################oo#o#######ooooo#####o#o#o##o#####",
    "#####o#o#################################################o#o#######o#o#o#######o#####o#####",
    "#####oooo################################################oooo#####ooo#o#o#####o#o##########",
    "#####o#o#################################################o#o#########o#######o#######o#####",
    "#####oo#o################################################oo#o#####o#o#o#o############o#####",
    "#####o#o#################################################o#o#######o###o###########o#o#####",
    "#####oooo################################################oooo#####o#o#o#o#########oo#######",
    "#####o#o#################################################o#o#########o###########o###o#####",
    "#####oo#o################################################oo#o#####o#o#########ooo#o##o#####",
    "#####o#o#################################################o#o#######o#########o#o###o#o#####",
    "#####oooo################################################oooo#################o#o#o########",
    "#####o#o#################################################o#o#################o###o###o#####",
    "#####oo#o################################################oo#o#########ooo#####o#o#o##o#####",
    "#####o#o#################################################o#o#########o#o#######o###o#o#####",
    "#####oooo################################################oooo#####ooooo#o#####o#o#o########",
    "#####o#o#################################################o#o#######o#o#######o#######o#####",
    "#####oo#o################################################oo#o#####o#o#o#o#####o######o#####",
    "#####o#o#################################################o#o#######o###o#############o#####",
    "#####oooo################################################oooo#####o#o#o#o##################",
    "#####o#o#################################################o#o#########o###########o#o#o#####",
    "#####oo#o################################################oo#o#####o#o#o#########ooo##o#####",
    "#####o#o#################################################o#o#######o###########o###o#o#####",
    "#####oooo################################################oooo#####o##########oo#o#o########",
    "#####o#o#################################################o#o#################o###o###o#####",
    "#####oo#o################################################oo#o###########o#####o#o#o##o#####",
    "#####o#o#################################################o#o###########o#######o###o#o#####",
    "#####oooo################################################oooo#######ooooo#####o#o#o########",
    "#####o#o#################################################o#o#######o#o#######o###o###o#####",
    "#####oo#o################################################oo#o#####ooo#o#o#####o#o####o#####",
    "#####o#o#################################################o#o#######o###o#############o#####",
    "#####oooo################################################oooo#####o#o#o#o##################",
    "#####o#o#################################################o#o#########o###############o#####",
    "#####oo#o################################################oo#o#####o#o#o#o#########oo#o#####",
    "#####o#o#################################################o#o#######o###o#######o#o#o#o#####",
    "#####oooo################################################oooo#####o#o#########ooo#o########",
    "#####o#o#################################################o#o#################o###o###o#####",
    "#####oo#o################################################oo#o#################o#o#o##o#####",
    "#####o#o#################################################o#o###################o###o#o#####",
    "#####oooo################################################oooo#########ooo#####o#o#o########",
    "#####o#o#################################################o#o#########o#o#####o###o###o#####",
    "#####oo#o################################################oo#o#####ooooo#o#####o#o#o##o#####",
    "#####o#o#################################################o#o#######o###o#######o#####o#####",
    "#####oooo################################################oooo#####o#o#o#o#####o############",
    "#####o#o#################################################o#o#########o###############o#####",
    "#####oo#o################################################oo#o#####o#o#o#o############o#####",
    "#####o#o#################################################o#o#######o###o#############o#####",
    "#####oooo################################################oooo#####o#o#o####################",
    "#####o#o#################################################o#o#########o###########o###o#####",
    "#####oo#o################################################oo#o#####o#############o#o##o#####",
    "#####o#o#################################################o#o#########################o#####",
    "#####oooo################################################oooo###############o#o#o#o########",
    "#####o#o#################################################o#o#############o###o###o###o#####",
    "#####oo#o################################################oo#o###########o#o#o#o#o#o##o#####",
    "#####o#o###ooooooooooooooooooooooooooooooooooooooooooo###o#o#########################o#####",
    "#####oooo##oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooo#######o#o#o#o#o#o#o#o########",
    "#####o#o#################################################o#o#########o###o###o###o#########",
    "#####oo#o################################################oo#o#######o#o#o#o#o#o#o##########",
    "#####o#o#######################o#o#######################o#o###############################",
    "#####oooo######ooooo#ooooo#####ooo#####ooooo#ooooo#######oooo#######o#o#o#o#o##############",
    "#####o#o#######ooooo#ooooo#####o#o#####ooooo#ooooo#######o#o#########o###o################.",
    "#####oo#o######ooooo#ooooo#####ooo#####ooooo#ooooo#######oo#o#######o#o#o#o##############..",
    "#####o#o#######o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#######o#o############################...",
    "#####oooo######ooooo#oo#o######ooo#####ooooo#oo#o########oooo#######o#o################....",
    "#####o#o#######ooo#o#o#o#o#####o#o#####ooo#o#o#o#o#######o#o#########o###############......",
    "#####oo#o######oooo##oo#oo#####ooo#####oooo##oo#oo#######oo#o#######o##############........",
    "#####o#o#######o#o#o#o#o#o#####o#o#####o#o#o#o#o#o#######o#o#####################..........",
    "###############################################################################............",
    "#############################################################################..............",
    "###oooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#############...............",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o############.................",
    "########################################################################...................",
    "######################################################################.....................",
    ".###################################################################.......................",
    "..################################################################.........................",
    "...##############################################################.........................."
  ] };

  const glass = { x: 28, y: 22, rows: [
    "oo+ooo+ooo+o..+ooo+ooo+ooo..oo+ooo+ooo+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooooooo+..ooooooooooo+..ooooooooooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+ooo+..ooooooooo+oo..ooooooo+ooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooo+o+o+o+..ooooo+o+o+o+..ooooo+o+o+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "o+o+o+o+o+o+..o+o+o+o+o+o+..o+o+o+o+o+o+",
    "........................................",
    "........................................",
    "........................................",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+ooo+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooooooo+..ooooooooo+oo..ooooooooooo+",
    "+ooo+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+o+o+..ooooooo+o+o+..ooooooo+o+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooo+ooo+ooo+..ooooo+ooo+oo..ooo+ooo+ooo+",
    "++++++++++++..++++++++++++..++++++++++++",
    "........................................",
    "........................................",
    "........................................",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooooooo+..oooooooooooo..ooooooooooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+o+o+..ooooooo+o+o+..ooooooo+o+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+ooo+..ooooo+ooo+oo..ooooooo+ooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "o+o+o+o+o+o+..o+o+o+o+o+o+..o+o+o+o+o+o+",
    "........................................",
    "........................................",
    "........................................",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+ooo+o+o+o",
    "ooooooooo+o+..ooooooooo+o+..ooooooooo+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+ooo+o+o+o+o",
    "ooooooo+ooo+..ooooooooo+oo..ooooooo+ooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooo+o+o+o+o+..ooo+o+o+o+o+..ooo+o+o+o+o+",
    "+o+++o+++o++..+++o+++o+++o..+o+++o+++o++",
    "........................................",
    "........................................",
    "........................................",
    "oo+ooo+ooo+o..+ooo+ooo+ooo..oo+ooo+ooo+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooooooo+..ooooooooooo+..ooooooooooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+ooo+..ooooooooo+oo..ooooooo+ooo+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooo+o+o+o+..ooooo+o+o+o+..ooooo+o+o+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "o+o+o+o+o+o+..o+o+o+o+o+o+..o+o+o+o+o+o+",
    "........................................",
    "........................................",
    "........................................",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "oooooooooooo..oooooooooooo..oooooooooooo",
    "+o+ooo+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooooooo+..ooooooooo+oo..ooooooooooo+",
    "+ooo+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooooooo+o+o+..ooooooo+o+o+..ooooooo+o+o+",
    "+o+o+o+o+o+o..+o+o+o+o+o+o..+o+o+o+o+o+o",
    "ooo+ooo+ooo+..ooooo+ooo+oo..ooo+ooo+ooo+",
    "++++++++++++..++++++++++++..++++++++++++"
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%60;
    paint(tower);
    paint(glass,0,0,(x,y,c)=>{
      const d=x+R(y/2)-R(34+2.2*t);
      dot(x,y,c==='+'&&t<38&&d>=0&&d<7?'o':c);
    });
    return canvas;
  };
})();
return officetower_mono;
},
function(){
const bank_mono = (() => {
  // 銀行　12fps・52コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 152;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb', '+': '#10101a' };

  const facade = { x: 0, y: 3, rows: [
    "...........................................................###...........................................................",
    ".........................................................#######.........................................................",
    "........................................................#########........................................................",
    "......................................................#############......................................................",
    "....................................................#################....................................................",
    "..................................................#########ooo#########..................................................",
    ".................................................########ooooooo########.................................................",
    "...............................................########ooooooooooo########...............................................",
    ".............................................########oooooooooooooo#########.............................................",
    "............................................########ooooooo###ooooooo########............................................",
    "..........................................########oooooooo#####oooooooo########..........................................",
    "........................................########oooooooo#########oooooooo########........................................",
    "......................................########oooooooo######o######ooooooo#########......................................",
    ".....................................########ooooooo#######o###o#####ooooooo########.....................................",
    "...................................########ooooooo######o#ooooo#o######ooooooo########...................................",
    ".................................########ooooooo#####o#o#ooo#ooo#o#o#####ooooooo########.................................",
    "...............................########oooooooo#####o#o#ooo#o#ooo#o#o#####ooooooo#########...............................",
    ".............................#########ooooooo######o##oo###o###o#ooo########ooooooo#########.............................",
    "...........................#########ooooooo#####o#o#ooo#o#o#o#o#o#ooo#o#o#####ooooooo#########...........................",
    "..........................########ooooooo######o#ooo#o#o#o#o#o#o#o#o#ooo#o######ooooooo########..........................",
    "........................########ooooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#####oooooo#########........................",
    "......................#########oooooo######o###oo##o###o###o###o###o###ooo#o########oooooo#########......................",
    "....................#########ooooooo####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o####ooooooo#########....................",
    "...................########ooooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####ooooooo########...................",
    ".................########ooooooo######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######oooooo#########.................",
    "...............#########oooooo#####o###oo##o###o###o###o###o###o###o###o###o###ooo#o#######oooooo#########...............",
    "..............########oooooo######o#ooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooo#o######oooooo########..............",
    "............########oooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####oooooo########............",
    "..........########ooooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####oooooo#########..........",
    "........#########oooooo####o###ooo#o###o###o###o###o###o###o###o###o###o###o###o###o###oo##o######oooooo#########........",
    ".......########oooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####oooooo########.......",
    ".....########oooooo######o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o######oooooo########.....",
    "...########oooooo#####o#o#ooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooo#o#o#####ooooo#########...",
    "..########oooooo###################################################################################o#####oooooo########..",
    ".#######ooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooo#######.",
    ".#####oooooooo#############################################################################################oooooooo#####.",
    "####ooooooooooo###########################################################################################oooooooooo#####",
    "#########################################################################################################################",
    "#########################################################################################################################",
    "#####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#####",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.",
    ".####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.",
    "..###oooooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo###ooo######..",
    "..#####################################################################################################################..",
    "..#####################################################################################################################..",
    "...########################o#o###################o#o#o###o###o#o#o###o###o###################o########################...",
    "........####ooooooooooooo###o###ooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o###ooooooooooooo###o###ooooooooooooo####........",
    "........###ooooooooooooooo#####ooooooooooooooo#####o###o###o###o###o###o###ooooooooooooooo#####ooooooooooooooo###........",
    "........###ooooooooooooooo##o##ooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooo##o##ooooooooooooooo###........",
    "........###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###o###o###o###o###o###o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###........",
    "........###ooooooooooooooo##o##ooooooooooooooo##o#o#o#o#o#o#o#o#o#o#o#o#o##ooooooooooooooo##o##ooooooooooooooo###........",
    "........###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o###o#o#o###o###o#o#o###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###........",
    "........####################o###################o#o#o#o#o#o#o#o#o#o#o#o#o###################o####################........",
    ".........####################o###############################################################o##################.........",
    "..........###ooooooooooo##o#o#o##ooooooooooo#################################ooooooooooo##o#o#o##ooooooooooo###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#################################ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o#################################ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#o###ooo#ooo#o#o#################################ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o#o#o#o#######o#o#o#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooo#ooo#######o#ooo#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o#####o###ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooooooo#######ooooooo######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o###o#o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooo#ooo#######o#ooo#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o#####o###ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooooooo#######ooooooo######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooo#ooo#######o#ooo#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#o###ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######ooooooo#######ooooooo######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#############o#####o#############ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o###################o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o#####o###ooo#ooo#o#o#######o#o###o#####o###o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o#o###############o#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#######o###o#########o###o#######ooo#ooo#o#o###o#o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o###o#o#######o#o###o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o#####o###ooo#ooo#o#o#########oo#oo#####oo#oo#########ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o###o#o#######o#o###o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#######o#################o#######ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o#o###############o#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#o###ooo#ooo#o#o#######o#o###o#####o###o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o#o#o#o#######o#o#o#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o###o#####ooo#ooo#o#o#############o#####o#############ooo#ooo#o#o###o#####ooo#ooo#o#o###..........",
    "..........###ooooooooo#o##o#o#o##ooooooooo#o######o#o#o#o#######o#o#o#o######ooooooooo#o##o#o#o##ooooooooo#o###..........",
    "..........###ooo#ooo#o#o#####o###ooo#ooo#o#o#######o#o#o#o#####o#o#o#o#######ooo#ooo#o#o#####o###ooo#ooo#o#o###..........",
    ".........####ooooooooo#o##o#o#o##ooooooooo#o######o#o#o#o#######o#o#o#o######ooooooooo#o##o#o#o##ooooooooo#o####.........",
    "........###########################################o#o#o#o#####o#o#o#o###########################################........",
    "........####################o#####################o#o#o#o#######o#o#o#o#####################o####################........",
    "........###ooooooooooooooo#####ooooooooooooooo#####o#o#o#o#####o#o#o#o#####ooooooooooooooo#####ooooooooooooooo###........",
    "........###ooooooooooooooo##o##ooooooooooooooo####o#o#o#o#######o#o#o#o####ooooooooooooooo##o##ooooooooooooooo###........",
    "........###o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#####o#o#o#o#####o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o###........",
    "........####################o###############################################################o####################........",
    "........#########################################################################################################........",
    ".........#######################################################################################################.........",
    "..........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "..........###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........",
    "..........###o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###..........",
    ".......###########################################################################################################.......",
    "......#############################################################################################################......",
    "......#############################################################################################################......",
    "......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......",
    "......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###......",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###......",
    "...###################################################################################################################...",
    "..#####################################################################################################################..",
    "..#####################################################################################################################..",
    "..###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..",
    "..####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###..",
    "..###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..",
    "..#####################################################################################################################..",
    "..#####################################################################################################################..",
    "...###################################################################################################################..."
  ] };

  const medallion = { x: 46, y: 14, rows: [
    "..............#..............",
    "..........#########..........",
    "........#############........",
    "......########o########......",
    ".....#####+o+o#o+o+#####.....",
    "....####o+#ooooooo#+o####....",
    "...####o#oooooooooo##o####...",
    "...###o#ooooooooooo###o###...",
    "..###o#ooooo+o+o+o+o###o###..",
    "..###+ooooooooooooooo##+###..",
    ".###+#oooo+o+o+o+o+o+###+###.",
    ".###ooooooo+ooo+ooo+oo##o###.",
    ".###+ooo+o+o+o+o+o+o+o##+###.",
    ".###oooooooooooooooooo##o###.",
    "###o#ooo+o+o+o+o+o+o+o+##o###",
    ".###o#o+ooo+ooo+ooo+o+o+o###.",
    ".###+##o+o+o+o+o+o+o+++++###.",
    ".###o##oooooooooooooo+o+o###.",
    ".###+###+o+o+o+o+o+o+++#+###.",
    "..###+##ooo+ooo+ooo+o+o+###..",
    "..###o###o+o+o+o++++++#o###..",
    "...###o####oooo+o+o+o#o###...",
    "...####o#####+++++++#o####...",
    "....####o+####o+o+#+o####....",
    ".....#####+o+o#o+o+#####.....",
    "......########o########......",
    "........#############........",
    "..........#########..........",
    "..............#.............."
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

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%52;
    paint(facade);
    paint(medallion,0,0,(x,y,c)=>{
      const d=x+R(y/2)-(28+t*4.5);
      dot(x,y,c==='+'&&t>=5&&t<=17&&d>=0&&d<6?'o':c);
    });
    const flash=R(5*pulse(t,19,23,24,28));
    if(flash)glint(55,82,flash);
    const second=R(5*pulse(t,27,30,31,35));
    if(second)glint(65,83,second);
    return canvas;
  };
})();
return bank_mono;
},
function(){
const factory_mono = (() => {
  // 工場　12fps・72コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 157;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const works = { x: -2, y: 23, rows: [
    "...............#####################......................................................................................",
    "..............#######################.....................................................................................",
    ".............#########################....................................................................................",
    ".............####ooooooooooooooooo####....................................................................................",
    ".............###o#ooo#ooo#ooo#ooo#o###....................................................................................",
    ".............####o#o#o#o#o#o#o#o#o####....................................................................................",
    ".............###ooo#ooo#ooo#ooo#ooo###....................................................................................",
    ".............####o#o#o#o#o#o#o#o#o####....................................................................................",
    ".............#########################....................................................................................",
    "..............#######################.....................................................................................",
    "...............###o#ooo#ooo#o#o#o####.....................................................................................",
    "...............####o#o#o#o#o#o#o#o###.....................................................................................",
    "...............###o#ooooooooo#o#o#####....................................................................................",
    "...............####o#o#o#o#o#o#o#o####....#####################...........................................................",
    "..............####oooooooooooooooo####...#######################..........................................................",
    "..............####oooooooooooo#o#o####..#########################.........................................................",
    "..............####oooooooooooooooo####..###oooooooooooooooooo####.........................................................",
    "..............####oooooooooooo#o#o####..###o#o#o#o#o#o#o#o#o#o###.........................................................",
    "..............####oooooooooooooooo####..####ooo#ooo#ooo#ooo#oo###.........................................................",
    "..............####oooooooooooo#o#o####..###o#o#o#o#o#o#o#o#o#o###.........................................................",
    "..............####ooooooooooooooooo###..###oo#ooo#ooo#ooo#ooo####.........................................................",
    "..............#####o#o#o#o#o#o#o#o####..#########################.........................................................",
    "..............########################..########################.............##...................................##......",
    "..............#####o#o#o#o#o#o#o#o###########o#o#o#o#o#o#o#o#####..........######...............................######....",
    "..............####o#ooooooooo#o#o#o###########o#ooooooo#o#o#o####.........########.............................########...",
    "..............###o#o#o#o#o#o#o#o#o#######o###o#o#o#o#o#o#o#o#####.......#####o#####..........................######o####..",
    "..............####o#ooo#ooo#o#o#o#o####oooo###o#ooo#ooo#o#o#o####......#####oooo###.........................#####oooo###..",
    "..............###o#o#o#o#o#o#o#o#o###o#o#o#o##oooooooooo#o#o#####....######o#o#o####......................#####o#o#o#o###.",
    "..............####o#ooooooooo#o#####ooooooo####oooooooooooooo####...#####ooooooo#####....................#####ooooooo#####",
    "..............###o#o#o#o#o#o#o#####o#o#o#o#####ooooooooo#o#o#o###.#####o#o#o#o#######..................######o#o#o#o######",
    "..............####o#o#o#o#o#o####oooooooo######oooooooooooooo#########oooooooo#######................######oooooooo#######",
    "..............###o#o#o#o#o#####o#o#o#o#########ooooooooo#o#o#o#######o#o#o#o#########...............#####o#o#o#o##########",
    "..............####o#o#o#o####ooooooooo#########oooooooooooooo#####ooooooooo##########..............####ooooooooo##########",
    "..............###o#o#o#o#####o#o#o#o###########ooooooooo#o#o#o###o#o#o#o#############............######o#o#o#o############",
    ".............#####o#o#o####oooooooo#############ooo#ooo#o#o#####oooooooo#############..........######oooooooo#############",
    ".............####o#o#####o#o#o#o###############################o#o#o#o###############.........#####o#o#o#o################",
    ".............#####o####oooooooo#################ooooooo#o###oooooooo#################.......#####oooooooo#################",
    ".............####o#####o#o#o#o#########o#######o#o#o#o#####o#o#o#o###################......######o#o#o#o#########o########",
    ".............#######oooooooo##########o#########ooo#oo###oooooooo#########o#o########....#####oooooooo##########o#########",
    ".............######o#o#o#o###########o#o#######o#o#o#####o#o#o#o#########o#o#########...#####o#o#o#o###########o#o########",
    "............#####oooooooo#########ooo#oo########ooo###oooooooo#########oo#ooo########.#####oooooooo#########o#ooo#########",
    "..........#######o#o#o#o#########o#ooo#o#######o#####o#o#o#o###########o#ooo###############o#o#o#o#########o#ooo#o########",
    ".........#####oooooooo##########o#ooo#o############oooooooo#########o#o#ooo#o###########oooooooo##########o#ooo#o#########",
    ".......######o#o#o#o###########o#ooo#o#o#########o#o#o#o###########o#o#o#o#o###########o#o#o#o###########o#ooo#o#o########",
    "......#####oooooooo#########o#ooooooo#oo########oooooooo##########ooooooo#ooo########oooooooo#########ooo#ooo#ooo#########",
    "....#####o#o#o#o#o#########o#o#ooo#o#o#o#######o#o#o#o###########o#ooo#o#o#o#######o#o#o#o#o#########o#o#ooo#o#o#o########",
    "...#####oooooooo##########o#o#o#o#o#o#o######oooooooo#########o#o#o#o#o#o#o#o#####oooooooo##########o#o#o#o#o#o#o#########",
    "..#####o#o#o#o###########o#o#o#o#o#o#o#o###o#o#o#o###########o#o#o#o#o#o#o#o#####o#o#o#o###########o#o#o#o#o#o#o#o########",
    ".####oooooooo#########ooo#ooo#ooo#ooo#o###oooooooo#########oo#ooo#ooo#ooo#oo###oooooooo#########o#ooo#ooo#ooo#ooo#########",
    ".####o#o#o###########o#o#o#o#o#o#o#o#o###o#o#o#o###########o#o#o#o#o#o#o#o#o###o#o#o###########o#o#o#o#o#o#o#o#o#o########",
    "###ooooooo##########o#o#o#o#o#o#o#o#o###ooooooo#########o#o#o#o#o#o#o#o#o#o##ooooooo##########o#o#o#o#o#o#o#o#o#o#########",
    ".####o#o#################################o#o###################################o#o########################################",
    ".####oo###################################oo###################################oo#########################################",
    "..########################################################################################################################",
    "..########################################################################################################################",
    "..########################################################################################################################",
    "..########################################################################################################################",
    "...######################################################################################################################.",
    "....####################################################################################################################..",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o###...",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########################################o#oo###...",
    "......###o#o#################o#################o#################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####o#o#################o#################o#################o#o###########################################o#o####...",
    "......###o#o###o#o#o###o#o###o###o#o#o###o#o###o###o#o#o###o#o###o#o#o###oooooooooooooooooooooooooooooooooooo####o#o###...",
    "......####ooo##ooooo##ooooo###o##ooooo##ooooo##oo##ooooo##ooooo###ooo####oooooooooooooooooooooooooooooooooooo###o#oo###...",
    "......###o#o###o#o#o###o#o###o###o#o#o###o#o###o###o#o#o###o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####o#o##ooooo##ooo#o###o##ooooo##ooo#o###o##ooooo##ooo#o###o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####...",
    "......###o#o#################o#################o#################o#o#o###########################################o#o###...",
    "......####ooo##ooooo##o#o#o###o##ooooo##o#o#o##oo##ooooo##o#o#o###ooo####oooooooooooooooooooooooooooooooooooo###o#oo###...",
    "......###o#o###o#o#o###o#o###o###o#o#o###o#o###o###o#o#o###o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####o#o##ooooo##o#o#o###o##ooooo##o#o#o###o##ooooo##o#o#o###o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####...",
    "......###o#o###o#o#o###o#o###o###o#o#o###o#o###o###o#o#o###o#o###o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####o#o##oooo###o#o#o###o##oooo###o#o#o###o##oooo###o#o#o###o#o###########################################o#oo###...",
    "......###o#o###o#o#o###o#o###o###o#o#o###o#o###o###o#o#o###o#o###o#o#o###oooooooooooooooooooooooooooooooooooo####o#o###...",
    "......####o#o#################o#################o#################o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####...",
    "......###o#o#################o#################o#################o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####ooo#################o################oo#################ooo####oooooooooooooooooooooooooooooooooooo###o#oo###...",
    "......###o###ooooooooooooooooo#oooooooooooooooo##ooooooooooooooooo###o###########################################o#o###...",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooooooooooooooooooooooooooooooooooo###o#o####...",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####oooooooooooooooooooooooooooooooooooo###o#oo###...",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o###...",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o####...",
    "......###################################################################oooooooooooooooooooooooooooooooooooo##########...",
    "......###################################################################oooooooooooooooooooooooooooooooooooo##########...",
    "......###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oooo###...",
    "......####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####oo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o###o#o####...",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o###...",
    "......####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###########################################o#oo###...",
    "......###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###########################################o#o###...",
    "......#################################################################################################################...",
    "......#################################################################################################################...",
    ".......###############################################################################################################...."
  ] };

  const steam = { x: -13, y: -11, rows: [
    ".............######.........",
    "............########........",
    "...........###ooo####.......",
    "..........##o#o#o#o###......",
    "......#####ooooooooo###.....",
    "....########ooooooo#o###....",
    "...####oooooooooooooo###....",
    "..####o#o#ooooooooooo####...",
    ".###ooooooooooooooooooo###..",
    ".###ooooooooo#ooooo#ooo####.",
    ".##ooooooooo#oooooooooooo###",
    ".###ooooooo#ooooooo#o#o#o###",
    ".##ooo#####oooooooooooooo###",
    "####ooooooooooo#ooo#ooo#o###",
    "##ooooooooooooooooooooooo##.",
    "####o#o#o#o#o#o#o#o#o#o####.",
    ".####oooooooooooooooooo###..",
    "..######ooo#ooo#ooo#o####...",
    "...######oooooooo#######....",
    ".......#####o#o#######......",
    "........##########..........",
    "..........#######..........."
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
    const t=frame%72;
    for(const [x,y,lag] of [[23,29,0],[50,42,17]]){
      for(const offset of [0,18]){
        const u=(t+offset+lag)%36;
        const s=.8*pulse(u,-2,10,18,34);
        if(s>.13)stretch(steam,0,0,s,s,x+R(u*.36),y-3-R(u*.57));
      }
    }
    paint(works);
    return canvas;
  };
})();
return factory_mono;
},
function(){
const church_mono = (() => {
  // 教会　12fps・56コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const chapel = { x: 3, y: 1, rows: [
    ".....................................................#########.....................................................",
    "....................................................###########....................................................",
    "....................................................###########....................................................",
    "....................................................####ooo####....................................................",
    "....................................................####ooo####....................................................",
    "....................................................####ooo####....................................................",
    "..............................................##########ooo##########..............................................",
    ".............................................###########ooo###########.............................................",
    ".............................................###########ooo###########.............................................",
    ".............................................###ooooooooooooooooooo###.............................................",
    ".............................................###ooooooooooooooooooo###.............................................",
    ".............................................###ooooooooooooooooooo###.............................................",
    ".............................................###########ooo###########.............................................",
    ".............................................###########ooo###########.............................................",
    ".............................................###########ooo###########.............................................",
    "..............................................##########o#o##########..............................................",
    "....................................................###########....................................................",
    "....................................................###########....................................................",
    "....................................................#####o#####....................................................",
    "....................................................####o######....................................................",
    "....................................................###o#o#o###....................................................",
    "...................................................###o###o#####...................................................",
    "..................................................#####o#o#o#####..................................................",
    ".................................................#######o###o#####.................................................",
    "................................................#####o#o#o#o#o#####................................................",
    "...............................................#######o###o###o#####...............................................",
    "...............................................####o#ooo#o#o#o#o####...............................................",
    "..............................................######o#ooo###o###o####..............................................",
    ".............................................####o#ooooo#o#o#o#o#o####.............................................",
    "............................................######o#ooo###o###o###o####............................................",
    "...........................................####o#ooooooo#o#o#o#o#o#o####...........................................",
    "...........................................#####o#ooo#o#o###o###o###o###...........................................",
    "..........................................#####ooo#ooo#o#o#o#o#o#o#o#####..........................................",
    ".........................................#####o#o#o#o#o###o###o###o#######.........................................",
    "........................................#####ooooooooooo#o#o#o#o#o#o#o#####........................................",
    "........................................####o#o#ooo#o#o#o###o###o###o######........................................",
    ".......................................####o#o#ooo#ooo#o#o#o#o#o#o#o#o#o####.......................................",
    "......................................####o#o#o#o#o#o#o###o###o###o###o######......................................",
    ".....................................####o#ooooooooooooo#o#o#o#o#o#o#o#o#o####.....................................",
    "....................................####o#o#o#o#o#o#o#o#o###o###o###o###o######....................................",
    "....................................###o#o#ooooooo#ooo#o#o#o#o#o#o#o#o#o#o#o###....................................",
    "...................................###o###o#ooo#o#o#o#o###o###o###o###o###o#####...................................",
    "..................................#####ooooooooooooooooo#o#o#o#o#o#o#o#o#o#o#####..................................",
    ".................................#######o#o#o#o#o#o#o#o#o###o###o###o###o###o#####.................................",
    "................................###################################################................................",
    "...............................#####################################################...............................",
    "...............................######ooooooooooooooooooooooooooooooooooooooooo######...............................",
    "................................####o###o###o###o###o###o###o###o###o###o###o######................................",
    ".................................#################################################.................................",
    ".................................#################################################.................................",
    "..................................##########oooo##oo###o###o##oo###oooo##########..................................",
    ".........................................###oooo##o###########o####oooo###.........................................",
    ".........................................###oooo###o###########o###oooo###.........................................",
    ".........................................###oooo##o#####o#o########oooo###.........................................",
    ".........................................###oooo#######o#o#o#######oooo###.........................................",
    ".........................................###oooo####o###ooo#o######oooo###.........................................",
    ".........................................###oo#####o#o#ooooo#o#o#####oo###.........................................",
    ".........................................#########o#ooo#o#o#ooo#o#########.........................................",
    ".........................................######o#o#ooo#o#o#o#ooo#o#o######.........................................",
    ".......................................#########ooooo###o###o##ooo##o#######.......................................",
    ".....................................########o#ooo#o#o#o#o#o#o#o#ooo#o########.....................................",
    "....................................######o#ooooo#o#o#o#o#o#o#o#o#o#ooo#o######....................................",
    "..................................#######o#ooo#o#o#o###########o#o#o#ooo#o#######..................................",
    "................................########o#ooo###o###################o##oo###o######................................",
    "...............................######o#ooo#o#o#o#####oooo#oooo#####o#o#o#ooo#o######...............................",
    "............................########o#ooo#o#o#o#####o#########o#####o#o#o#ooo#o########............................",
    "...........................######o#o#ooo#o#o#o####o#############o####o#o#o#ooo#o#o######...........................",
    ".........................#######o##oo###o###o###########################o###o#ooo#########.........................",
    ".......................########o#ooo#o#o#o#o####o#################o####o#o#o#o#ooo#o########.......................",
    ".....................#######o#ooooo#o#o#o#o#o#########################o#o#o#o#o#o#ooo#o#######.....................",
    "....................#######o#ooo#o#o#o#o#o#####o###################o#####o#o#o#o#o#ooo#o#######....................",
    "..................######o##oo###o###o###o#####o#####################o#######o###o###o#ooo########..................",
    "................#######o#ooo#o#o#o#o#o########o#####################o########o#o#o#o#o#ooo#o#######................",
    "..............########o#ooo#o#o#o#o#o#####oo##o#####################o##oo#####o#o#o#o#o#ooo#o########..............",
    ".............######o#ooo#o#o#o#o#o#o#####ooo##o#####################o##ooo#####o#o#o#o#o#o#ooo#o######.............",
    "...........#########oo##o###o###o######oooo#############################oooo########o###o###ooo#o#######...........",
    ".........########o#ooo#o#o#o#o#o####oooooooo##o#####################o##oooooooo####o#o#o#o#o#ooooo########.........",
    "........######o#ooo#o#o#o#o#o######ooooooooo##o#####################o##ooooooooo######o#o#o#o#o#ooo#o######........",
    "......#######ooooo#o#o#o#o#o#####ooooooooooo##o#####################o##ooooooooooo#####o#o#o#o#o#ooooo#######......",
    "....########ooo#o###o###o######ooooooooooooo##o#####################o##ooooooooooooo########o###o###oo##o######....",
    "...######o#ooo#o#o#o#o#o#####ooooooooooooooo###o###################o###ooooooooooooooo#####o#o#o#o#o#ooo#o######...",
    "..######ooo#o#o#o#o#o#o#####ooooooooooooooooo#########################ooooooooooooooooo#####o#o#o#o#o#o#ooo######..",
    ".####o#ooo#o#o#o#o#o######ooooooooooooooooooo###o#################o###ooooooooooooooooooo######o#o#o#o#o#ooo#o####.",
    "####o###o###o###o#######o#####oooooooooooooooo#######################oooooooooooooooo#####o#####o###o###o###o######",
    "#####o#o#o#o#o#o######o#########ooooooooooooooo###o#############o###ooooooooooooooo#########o######o#o#o#o#o#o#####",
    "####o#o#o#o#o#o#####oo###########ooooooooooooooo####o#########o####ooooooooooooooo###########oo#####o#o#o#o#o#o####",
    "#####o#o#o#o#o####ooo#####oo######ooooooooooooooo####oooo#oooo####ooooooooooooooo#####oo######ooo####o#o#o#o#o#####",
    "####o###o#########oo####o###o#o####oooooooooooooo#################oooooooooooooo####o###o#o#####o#######o###o######",
    ".####o#o#o#####ooooo###ooo##oo#o###ooooooooooooo###################ooooooooooooo###ooo##oo#o###ooooo#####o#o#o####.",
    ".###o#o######oo#ooo#####oo##o#o#####ooooooooooo#########o#o#########ooooooooooo#####oo##o#o#####o#o#oo######o#o###.",
    ".####o#####oooooooo###oooo###ooo####oooooooooo#######ooo###o#oo######oooooooooo###oooo###ooo####ooooooo######o####.",
    ".##########oooo#o#o###ooo###o#o#o###ooooooooo#####o#o#o#####o#o#o#####ooooooooo###ooo###o#o#o###o#o#ooo###########.",
    "..#########oooooooo####ooo##oo#oo###oooooooo#####o#ooo#o###ooo#ooo#####oooooooo####ooo##oo#oo###ooooooo##########..",
    "...####.###oooo#ooo###o#o###o#o#o###oooooooo####o#o#o#o#####o#o#o#o####oooooooo###o#o###o#o#o###o#o#ooo####.####...",
    "....##..###oooooooo#################ooooooo####o#ooo#ooo###o#ooo#ooo####ooooooo#################ooooooo####..##....",
    "........###oooo#o#o#################ooooooo#####o#o#o#o#####o#o#o#o#####ooooooo#################o#o#ooo####........",
    "........###oooooooo####o#o###o#o####ooooooo####oo##oo##o###oo##oo##oo###ooooooo####o#o###o#o####ooooooo####........",
    "........###oooo#ooo###o#o###o#o#o###ooooooo###o#o#o#o#o#####o#o#o#o#o###ooooooo###o#o###o#o#o###o#o#ooo####........",
    "........###oooooooo###oo#o###ooo####oooooo####oo#ooo#ooo###o#ooo#ooo#####oooooo###oo#o###ooo####ooooooo####........",
    "........###oooo#o#o###o#o###o#o#o###oooooo####o#o#o#o#o#####o#o#o#o#o####oooooo###o#o###o#o#o###o#o#ooo####........",
    "........###oooooooo####o#o###o#o####oooooo###o#o###o###o###o###o###o#o###oooooo####o#o###o#o####ooooooo####........",
    "........###oooo#ooo###o#o###o#o#o###oooooo####o#o#o#o#o#####o#o#o#o#o####oooooo###o#o###o#o#o###o#o#ooo####........",
    "........###oooooooo###oo#o###ooo####oooooo###ooo#ooo#ooo###o#ooo#ooo#o###oooooo###oo#o###ooo####ooooooo####........",
    "........###oooo#o#o###o#o###o#o#o###oooooo####o#o#o###o#####o###o#o#o####oooooo###o#o###o#o#o###o#o#ooo####........",
    "........###oooooooo####o#o###o#o####oooooo###o#o#######o###o#######o#o###oooooo####o#o###o#o####ooooooo####........",
    "........###oooo#ooo#################oooooo####o#o###o#########o###o#o####oooooo#################o#o#ooo####........",
    "........###oooooooo#################oooooo###ooo###ooo#######ooo##oo#o###oooooo#################ooooooo####........",
    "........###oooo#o#o#################oooooo####o#o###o#########o###o#o####oooooo#################o#o#ooo####........",
    "........###ooooooo###################ooooo###o#o#######o###o#######o#o###ooooo###################oooooo####........",
    "........###oooo#oo###################ooooo####o#o#o###o#####o###o#o#o####ooooo####################o#ooo####........",
    "........###ooooooooooooooooooooooooooooooo###ooo#ooo#ooo###o#ooo#ooo#o###oooooooooooooooooooooooooooooo####........",
    "........###ooooooooooooooooooooooooooooooo####o#o#o#o#o#####o#o#o#o#o####oooooooooooooooooooooooooooooo####........",
    "........#####################################o#o###o###o###o###o###o#o#####################################........",
    "........######################################o#o#o#o#o#####o#o#o#o#o######################################........",
    "........####oooooooooooooooooooooooooooooo###########ooo###o#oo##########oooooooooooooooooooooooooooooo####........",
    "........####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####........",
    "........###################################################################################################........",
    ".........#################################################################################################.........",
    "..........###############################################################################################..........",
    "...........#############################################################################################..........."
  ] };

  const glass = { x: 51, y: 67, rows: [
    "......#o...oo......",
    "....o#o#...#o#o....",
    "...o#o#o...ooo#o...",
    "..o#o#o#...#o#o#o..",
    ".o#o#o#o...ooooooo.",
    ".#o#o#o#...#o#o#o#.",
    "#o#o#o#o...ooo#ooo#",
    "o#o#o#o..o..o#o#o#o",
    "........ooo........",
    ".......ooooo.......",
    "........ooo........",
    "o#o#o#o..o..##o###o",
    "#ooo#ooo...o#o#o#o#",
    ".#o#o#o#...#o###o#.",
    ".o#ooo#o...o#o#o#o.",
    "..o#o#o#...###o##..",
    "...o#ooo...o#o#o...",
    "....o#o#...#o##....",
    "......#o...o#......"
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
    paint(chapel);
    paint(glass);
    [[55,71],[65,71],[65,81],[55,81]].forEach(([x,y],i)=>{
      const step=(t-12*i+56)%56;
      if(step<14)disk(x,y,step<6?3:2,'o');
      if(step>=2&&step<=5)glint(x,y,5);
    });
    return canvas;
  };
})();
return church_mono;
},
function(){
const library_mono = (() => {
  // 図書館　12fps・60コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 156;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const library = { x: 1, y: 10, rows: [
    ".................................#############...........................#############.................................",
    "................................##################...................##################................................",
    "...............................#####################...............#####################...............................",
    "..............................###oooooooooo###########...........###########ooooooooo####..............................",
    "..............................###ooooooooooooooo########.......########oooooooooooooo####..............................",
    "..............................###oooooooooooooooooo######.....######ooooooooooooooooo####..............................",
    "............................#####oooooooooooooooooooo######.######ooooooooooooooooooo######............................",
    "...........................######oooooooooooooooooooooo#########ooooooooooooooooooooo#######...........................",
    "..........................#######oooooooooooooooooooooooo#####ooooooooooooooooooooooo########..........................",
    ".........................########ooooooooooooooooooooooooo###oooooooooooooooooooooooo#########.........................",
    ".........................#####o##oooooooooooooooooooooooo##oooooooooooooooooooooooooo#########.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................###o####oooooooooooooooooooooooo##oooooooooooooooooooooooooo###o#####.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................#####o##oooooooooooooooooooooooo##oooooooooooooooooooooooooo#########.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................###o####oooooooooooooooooooooooo##oooooooooooooooooooooooooo###o#####.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................#####o##oooooooooooooooooooooooo##oooooooooooooooooooooooooo#########.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................###o####oooooooooooooooooooooooo##oooooooooooooooooooooooooo###o#####.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".........................#####o##oooooooooooooooooooooooo##oooooooooooooooooooooooooo#########.........................",
    ".........................####o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o####.........................",
    ".###########################o####oo#o#o#o#o#o#o#ooooooooo##oooooooooooo#o#o#o#o#o#o#o###o#############################.",
    "#############################o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o#############################",
    "##############################o##oooooooooooooooooo#o#ooo##oooooo#o#ooooooooooooooooo##################################",
    "###ooooooooooooooooooooooo###o###ooooooooooooooooooooooo###ooooo#oooooooooooooooooooo####o###ooooooooooooooooooooooo###",
    "####o#o#o#o#o#o#o#o#o#o#o###o####oooooooooooooooooooooooo##oo#ooooooooooooooooooooooo###o#####o#o#o#o#o#o#o#o#o#o#o####",
    "###ooo#ooo#ooo#ooo#ooo#ooo###o###oooooooooooooooooooooooo##oooooooooooooooooooooooooo####o###o#ooo#ooo#ooo#ooo#ooo#o###",
    "####o#o#o#o#o#o#o#o#o#o#o#####o###################ooooooo##oooooooooo#########################o#o#o#o#o#o#o#o#o#o#o####",
    "###o#ooo#ooo#ooo#ooo#ooo#o###o#o#####################oooo##ooooooo#####################o#o###ooo#ooo#ooo#ooo#ooo#ooo###",
    "####o#o#o#o#o#o#o#o#o#o#o###o###o###o###o###o###########o##oooo#########o###o###o#######o#####o#o#o#o#o#o#o#o#o#o#o####",
    "###ooo#ooo#ooo#ooo#ooo#ooo###o#o#o#o#o#o#o#o#o#o#o#o#######oo######o#o#o#o#o#o#o#o#o#o#o#o###o#ooo#ooo#ooo#ooo#ooo#o###",
    "####o#############################################o###############o###o###########################################o####",
    "###################################################o#o#o#######o#o#o###################################################",
    "####################################################o###o###o###o######################################################",
    ".########o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#######o#o#o#o#o#######ooo#ooo#ooo#ooo#ooo#ooo#o#o#ooo#ooo#ooo########.",
    ".....###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####o#ooo#ooo#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo###o#ooo#o#o#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo####.....",
    ".....#####o#o#o#o#o#o#o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o###########o#o#o#o#o#######################################o#o#o#o#o###########o#o#o#o#o#o####.....",
    ".....###o#o#o#o#o#################o#o#o#o#####################################o#o#o#o#################o#o#o#o#####.....",
    ".....####o#ooo#o#######o###o#######ooo#oo##ooooooooooooooooooooooooooooooooo###ooo#o#######o###o#######ooo#ooo####.....",
    ".....###o#o#o#o#####o#o#####o#o#####o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#####o#o#####o#o#####o#o#o#####.....",
    ".....####o#o#o#####ooooo###ooooo#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####ooooo###ooooo#####o#o#o####.....",
    ".....###o#o#o#####ooo#oo###oo#ooo#####o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#####ooo#oo###oo#ooo#####o#o#####.....",
    ".....####o#o#####o#ooooo###ooooo#o#####o#######################################o#####o#ooooo###ooooo#o#####o#o####.....",
    ".....#####o#o###o#o#o#o#####o#o#o#o###o#o#####################################o#o###o#o#o#o#####o#o#o#o###o#o#####.....",
    ".....####o#o###ooooo#ooo###ooo#ooooo###o#o###ooooooooooooooooooooooooooooo###o#o###ooooo#ooo###ooo#ooooo###o#o####.....",
    ".....#####o####oo#ooo#oo###oo##oo#oo####o#o##ooo########################oo##o#o####oo#ooo#oo###oo##oo#oo####o#####.....",
    ".....####o#o###ooooooo#o###o#ooooooo###ooo###ooo########################oo##oo#o###ooooooo#o###o#ooooooo###ooo####.....",
    ".....###o#o###o#o#o#o#o#####o#o#o#o#o#####o##ooo########################oo####o###o#o#o#o#o#####o#o#o#o#o#########.....",
    ".....####o####oooooooooo###oooooooooo####o###ooo##oooooooo####oooooooo##oo###o####oooooooooo###oooooooooo####o####.....",
    ".....###o#o#############################o#o##ooo##ooooooo#####ooooooo###oo##o#o#############################o#####.....",
    ".....####o#####################ooo######oo###ooo##oooooooo####oooooooo##oo##oo#####################ooo######oo####.....",
    ".....###o#o#############o#######o#######o#o##ooo##o#ooo#o#####o#ooo#o###oo##o#o#############o#######o#######o#####.....",
    ".....####o#####ooo#####ooo#####ooo#######o###ooo##oooooo#o####oooooo#o##oo###o#####ooo#####ooo#####ooo#######o####.....",
    ".....#####o####ooo#####ooo##o###o#######o#o##ooo##ooo#ooo#####ooo#ooo###oo##o#o####ooo#####ooo##o###o#######o#####.....",
    ".....####o#####ooo#ooo#ooo#o#o#ooo######oo###ooo##oooooooo####oooooooo##oo##oo#####ooo#ooo#ooo#o#o#ooo######oo####.....",
    ".....#####o#####oo##o###o##ooo##o#######o#o##ooo##o#ooo#o#####o#ooo#o###oo##o#o#####oo##o###o##ooo##o#######o#####.....",
    ".....####o#####ooo#ooo#ooo#o#o#ooo#######o###ooo##oooooo#o####oooooo#o##oo###o#####ooo#ooo#ooo#o#o#ooo#######o####.....",
    ".....###o#o####ooo##o##oo###o###o#######o#o##ooo##ooo#o#o#####ooo#o#o###oo##o#o####ooo##o##oo###o###o#######o#####.....",
    ".....####o#####ooo#ooo#ooo#o#o#ooo######oo###ooo##oooo#ooo####oooo#ooo##oo##oo#####ooo#ooo#ooo#o#o#ooo######oo####.....",
    ".....###o#o#####oo##o###o#######o#######o#o##ooo##o#o#o#o#####o#o#o#o###oo##o#o#####oo##o###o#######o#######o#####.....",
    ".....####o###ooooooooooooooooooooooooo###o###ooo########################oo###o###ooooooooooooooooooooooooo###o####.....",
    ".....###o#o##ooooooooooooooooooooooooo##o#o##ooo########################oo##o#o##ooooooooooooooooooooooooo##o#####.....",
    ".....####o###############################o###ooo########################oo###o###############################o####.....",
    ".....#####o#############################o#o##ooo##o#o#o#o#####o#o#o#o###oo##o#o#############################o#####.....",
    ".....####o#########o#o#####o#o###########o###ooo###o#o#o#o#####o#o#o#o##oo###o#########o#o#####o#o###########o####.....",
    ".....#####o#########o######ooo##o#######o#o##ooo##o#o#o#o#####o#o#o#o###oo##o#o#########o######ooo##o#######o#####.....",
    ".....####o#########ooo#ooo#o#o#ooo######oo###ooo###o#o#o#o#####o#o#o#o##oo##oo#########ooo#ooo#o#o#ooo######oo####.....",
    ".....###o#o#####oo##o###o######ooo########o##ooo##o###########o#########oo####o#####oo##o###o######ooo############.....",
    ".....####o#####ooo#o#o#ooo#o#o#ooo#######o###ooo###o##o##o#####o##o##o##oo###o#####ooo#o#o#ooo#o#o#ooo#######o####.....",
    ".....###o#o####ooo##o##oo###o###o#######o#o##ooo##o##ooo######o##ooo####oo##o#o####ooo##o##oo###o###o#######o#####.....",
    ".....####o#####ooo#ooo#ooo#o#o#ooo######oo###ooo###o##o##o#####o##o##o##oo##oo#####ooo#ooo#ooo#o#o#ooo######oo####.....",
    ".....###o#o#####oo##o###o#######o#######o#o##ooo##o###########o#########oo##o#o#####oo##o###o#######o#######o#####.....",
    ".....####o#####ooo#o#o#ooo#o#o#ooo#######o###ooo###o#o#o#o#####o#o#o#o##oo###o#####ooo#o#o#ooo#o#o#ooo#######o####.....",
    ".....#####o##ooooooooooooooooooooooooo##o#o##ooo##o#o#o#o#####o#o#o#o###oo##o#o##ooooooooooooooooooooooooo##o#####.....",
    ".....####o###ooooooooooooooooooooooooo##oo###ooo###o#o#o#o#####o#o#o#o##oo##oo###ooooooooooooooooooooooooo##oo####.....",
    ".....#####o#############################o#o##ooo##o###########o#########oo##o#o#############################o#####.....",
    ".....####o###############################o###ooo#########o###########o##oo###o###############################o####.....",
    ".....###o#################################o##ooo##o###########o#########oo##o#####################################.....",
    ".....####o###############################o###ooo#########o###########o##oo##oo###############################o####.....",
    ".....###o###ooooooooooooooooooooooooooo###o##ooo##o###########o#########oo##o###ooooooooooooooooooooooooooo#######.....",
    ".....####o##ooooooooooooooooooooooooooo##o###ooo#########o###########o##oo###o##ooooooooooooooooooooooooooo##o####.....",
    ".....###o#################################o##ooo##o###########o#########oo##o#####################################.....",
    ".....####o###############################o###ooo#########o###########o##oo###o###############################o####.....",
    ".....#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##ooo##o#o#o#o#####o#o#o#o###oo##o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####.....",
    ".....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###ooo########################oo###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####.....",
    "....###############################################################################################################....",
    "....###############################################################################################################....",
    "....####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####....",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "....####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####....",
    "....###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###....",
    "....###############################################################################################################....",
    "....###############################################################################################################....",
    ".....#############################################################################################################....."
  ] };

  const under = { x: 61, y: 15, rows: [
    "..............oooooooooo",
    "............o#o#o#o#o#o#",
    "..........oooooooooooooo",
    "........o#o#o#o#o#o#o#o#",
    "......oooooooooooooooooo",
    "....o#o#o#o#o#o#o#o#o#o#",
    "..oooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooooooooooooooo",
    "o#o#o#o#o#o#o#o#o#o#o#o#",
    "oooooooooooo............",
    "o#o#o#o#o...............",
    "oooooo..................",
    "o#o....................."
  ] };

  const leaf = { x: 58, y: 10, rows: [
    "................###########....",
    "............#################..",
    "..........#########oooo#######.",
    "........######oooooooooooooo###",
    ".......####ooooooooooooooooo###",
    ".....####ooooooooooooooooooo###",
    "....####oooooooooooooooooooo###",
    "...###oooooooooooooooooooooo###",
    "..###ooooooooooooooooooooooo###",
    ".###oooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "##oo#ooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "##oo#ooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "##oo#ooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "###o#o#ooooooooooooooooooooo###",
    "##oooooooooooooooooooooooooo###",
    "##oo#ooooooooooo#ooo#ooo#ooo###",
    "##oooooooooooooooooooooooooo###",
    "###o#o#o#o#o#o#o#o#o#o#o#o#o###",
    "##ooooooooooooo################",
    "##oo#ooo#ooo##################.",
    "##ooooooooo#####..........###..",
    "###o#o#o####...................",
    "##ooooo###.....................",
    "##oo####.......................",
    "######.........................",
    ".####..........................",
    "..##..........................."
  ] };

  const turned = { x: 32, y: 10, rows: [
    "....###########................",
    "..#################............",
    ".#######oooo#########..........",
    "##ooooooooooooooo######........",
    "##oooooooooooooooooo####.......",
    "##oooooooooooooooooooo####.....",
    "##ooooooooooooooooooooo####....",
    "##ooooooooooooooooooooooo###...",
    "##oooooooooooooooooooooooo###..",
    "##ooooooooooooooooooooooooo###.",
    "##oooooooooooooooooooooo#o#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooo#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooo#o#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooo#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooo#o#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooooo#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooooooooooooooooooooo#o#o###",
    "##oooooooooooooooooooooooooo###",
    "##oooo#ooo#ooooooooooooooo#o###",
    "##oooooooooooooooooooooooooo###",
    "##oo#o#o#o#o#o#o#o#o#o#o#o#o###",
    "################oooooooooooo###",
    ".##################ooo#ooo#o###",
    "..###..........#####oooooooo###",
    "...................####o#o#o###",
    ".....................###oooo###",
    ".......................####o###",
    ".........................######",
    "..........................####.",
    "...........................##.."
  ] };

  function dot(x, y, color) {
    if (color === '.') return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 22, 1, 1);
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

  const { sin, cos, PI, abs, max } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const page=pulse(frame%60,4,21,30,49);
    paint(library);
    if(page>0){
      paint(under);
      const a=PI*page;
      stretch(page<.5?leaf:turned,60,43,max(.12,abs(cos(a))),1+.35*sin(a));
    }
    return canvas;
  };
})();
return library_mono;
},
function(){
const keep_mono = (() => {
  // 天守閣　12fps・64コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 158;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const keep = { x: -1, y: -2, rows: [
    "..................................##....................................................#..................................",
    ".................................####..................................................###.................................",
    "................................######...............................................######................................",
    "...............................########.............................................########...............................",
    "...............................###o#######.......................................###########...............................",
    "...............................###ooo#########...............................#########oo####...............................",
    "...............................###o#o##########.............................##########o#####...............................",
    "...............................###ooooo#########...........................########ooooo####...............................",
    "...............................###o#o#o#o#o#o####.........................####o#o#o#o#o#####...............................",
    "...............................###oooooooooooo####........................###ooooooooooo####...............................",
    "................................########o#ooo#####.......................#####ooo#o########................................",
    ".................................######oooooooo###.......................###ooooooo#######.................................",
    "..................................######o#o#ooo#############################ooo#o#o######..................................",
    "....................................###ooooooooo###########################oooooooo####....................................",
    "....................................####o#o#o#o#############################o#o#o#o####....................................",
    "....................................###ooooooooo###ooooooooooooooooooooo##ooooooooo####....................................",
    "....................................##############o#o#o#o#o#o#o#o#o#o#o#o##############....................................",
    ".....................................############ooo#ooo#ooo#ooo#ooo#ooo#o############.....................................",
    "......................................###############################################......................................",
    "..........................#............#############################################............#..........................",
    ".........................###...........############################################............###.........................",
    "........................#####################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########.....#######........................",
    ".......................#############################################################################.......................",
    ".......................##################o#o#o#o#ooo#o#o#o#o#o#o#o#o#o#ooo#o#o#o####################.......................",
    "........................##########################o#####################o##########################........................",
    "........................#####o#o#o#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#ooo#o#o#ooo#o#o#o#o#o#o#o#o#####........................",
    ".........................###o###########o###o#########o#############o#########o###o###########o####........................",
    ".........................###oo#o#o#o#ooo#o#ooo#ooo#o#ooo#o#o#o#o#o#ooo#o#ooo#ooo#o#ooo#o#o#o#oo###.........................",
    "..........................####oo####o#####o#####o#########################o#####o#####o####ooo####.........................",
    "..........................###o#ooooooo#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#ooooooo#o###..........................",
    "..........................###########ooooooooooooooooooooooooooooooooooooooooooooooooooo#########..........................",
    "...........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####...........................",
    "...........................#####################################################################...........................",
    "............................####################################################################...........................",
    "............................###################################################################............................",
    ".............................###############################o#################################.............................",
    "..............................###############################################################..............................",
    "...............................########oooooooooooooooooo#o#####o#oooooooooooooooooo########...............................",
    "....................................####o#ooooooooooooooo####o####ooooooooooooooo#o####....................................",
    "....................................###oooooooo#####ooooo###ooo####oooo#####oooooooo###....................................",
    "....................................####o#ooooo##o##ooo####ooooo####ooo##o##ooooo#o####....................................",
    "....................................###oooooooo##o##ooo###ooooooo###ooo##o##oooooooo###....................................",
    "....................................####o#ooooo##o##o####ooooooooo####o##o##ooooo#o####....................................",
    "..............#.....................###oooooooo##o#oo###ooooooooooo####o#o##oooooooo###.....................#..............",
    ".............###..................######o#ooooo###o####ooooooooooooo####o###ooooo#o####...................####.............",
    "............###########################oooooooooooo###oooo#######oooo###oooooooooooo##########.......##########............",
    "...........#############################o#ooooooo####ooooo###o###ooooo####ooooooo#o#############################...........",
    "...........############################oooooooooo###oooooo###o###oooooo####ooooooooo#######################o####...........",
    "............##################################o####ooooooo###o###ooooooo####o##################################............",
    "............#####o#o#o#o#o#o#o#ooo#oo########o####oooooooo###o###oooooooo####o########oo#ooo#o#o#o#o#o#o#o#####............",
    ".............###o#############o###o#####o###o####ooooooooo###o###ooooooooo####o###o#####o###o#############o####............",
    ".............###oooo#o#o#o#ooo#ooooo#ooo#o#o####oooooooooo###o###oooooooooo####o#o#ooo#ooooo#ooo#o#o#o#o#oo###.............",
    "..............####oooo##o#o###o#####o##########ooooooooooooooooooooooooooooo##########o#####o###o#o###ooo#####.............",
    "..............###o#o#ooooooooooo#o#ooo#o###########################################o#ooo#o#ooo#ooooooo#o#o###..............",
    "..............###############ooooooooooooo#######################################ooooooooooooooo#############..............",
    "...............####o#o#o#o#o#o#o#o#o#o#o#o#######################################o#o#o#o#o#o#o#o#o#o#o#o####...............",
    "...............#############################################################################################...............",
    "................############################################################################################...............",
    "................############################################o#o############################################................",
    ".................##########################################oo##o##########################################.................",
    "..................########################################o#####o########################################..................",
    "...................#########oooooooooooooooooooooooooooo#o#######o#oooooooooooooooooooooooooooo#########...................",
    ".........................###o#o#oooooooooooooooooooooo##o####o####o##oooooooooooooooooooooo#o#o###.........................",
    ".........................###ooooooo#####ooooooo#####o##o####ooo####oo#o#####ooooooo#####ooooooo###.........................",
    ".........................###o#o#ooo##o##ooooooo##o##o#o###ooooooo###o#o##o##ooooooo##o##ooo#o#o###.........................",
    ".........................###ooooooo##o##ooooooo##o#oo####ooooooooo####oo#o##ooooooo##o##ooooooo###.........................",
    ".........................###o#o#ooo##o##ooooooo###o#####ooooooooooo#####o###ooooooo##o##ooo#o#o###.........................",
    ".........................###ooooooo##o##ooooooo#oo#####ooooooooooooo#####o##ooooooo##o##ooooooo###.........................",
    "...#.....................###o#o#ooo#####oooooo##o#####ooooooooooooooo#####o##oooooo#####ooo#o#o###.....................#...",
    "..####...................###oooooooooooooooooooo####oooooo#######oooooo####oooooooooooooooooooo###...................####..",
    ".###########################o#o#ooooooooooooo######ooooooo###o###ooooooo######ooooooooooooo#o#o#####...........###########.",
    "############################ooooooooooooooooo####ooooooooo###o###ooooooooo#####oooooooooooooooo############################",
    "##########################################o#####oooooooooo###o###oooooooooo#####o##########################################",
    ".####o#o#################o##############oo#####ooooooooooo###o###ooooooooooo#####oo################################o#o####.",
    ".#####################o###o#o###o###o###o#####oooooooooooo###o###oooooooooooo#####o###o###o###o#o###o#####################.",
    "..###o#o#o#o#o#o#o#ooo#ooooo#ooo#ooo#o#o#####ooooooooooooo###o###ooooooooooooo#####ooo#ooo#ooo#ooooo#ooo#o#o#o#o#o#o#o####.",
    "..###ooo########o#o###o#####o###o#o########ooooooooooooooooooooooooooooooooooooo########o#o###o#####o###o#o########ooo###..",
    "...####ooooooooo#o#ooo#ooooo#ooo#o#o###################################################o#o#ooo#ooooo#ooo#o#ooo#ooooo#####..",
    "...#########oooooooooo##o#####o#############################################################o#####o####ooooooooo########...",
    "...####o#o#o#o#o#o#o#ooooooooooooooooo###############################################ooooooooooooooooooo#o#o#o#o#o#o####...",
    "....###################################################################################################################....",
    "....###################################################################################################################....",
    ".....##################################################################################################################....",
    ".....#################################################################################################################.....",
    "......###############################################################################################################......",
    ".......#############################################################################################################.......",
    "........##########o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o##########........",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "..............####o#ooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooo#o####..............",
    "..............###oooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##oooooo###..............",
    "..............####o#ooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooo#o####..............",
    "..............###oooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##oooooo###..............",
    "..............####o#ooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooooooo##o##ooo#o####..............",
    "..............###oooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####ooooooo#####oooooo###..............",
    "..............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..............",
    "..............###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..............",
    "..............####o#ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo#o####..............",
    "..............###############################################################################################..............",
    "..............###############################################################################################..............",
    ".............######o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#o#o#o#o#o#o#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#ooo#ooo#oo#####.............",
    ".............#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#####.............",
    "............#####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#######............",
    "............######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######............",
    "...........######o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#oo#######...........",
    "...........#####################################################################################################...........",
    "...........####o#ooo###o#ooooooooooo###ooooooooooo###ooooooooooooo###ooooooooooo###o#ooooooooooo###ooooooo######...........",
    "..........######o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o######..........",
    "..........#####o#o#o#o#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#o#o#o#o#o#o#ooo#ooo#ooo#oo##o#o#o#o#o#####..........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    ".........######o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o######.........",
    ".........#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######.........",
    "........###########################################################################################################........",
    "........####o#ooooooooooo###ooooooooooo###o#ooooooooooo###ooooooooooo###o#ooooooooooo###ooooooooooo###o#ooooo######........",
    ".......######o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#o#o#o#o#o#o#ooo#ooo#ooo#oo##o#o#o#o#o#o#o#o#ooo#ooo#ooo###o#o#o#o######.......",
    ".......#####o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#####.......",
    ".......####o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o######.......",
    "......######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######......",
    "......#####o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#o#ooo#ooo#ooo#ooo#o#o#o#o#o#######......",
    ".....#################################################################################################################.....",
    ".....#################################################################################################################.....",
    "....###################################################################################################################....",
    "....###################################################################################################################....",
    ".....#################################################################################################################.....",
    "......###############################################################################################################......",
    ".......#############################################################################################################......."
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

  function pulse(t, start, peak, hold, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - hold)));
  }

  const { round:R } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t=frame%64;
    paint(keep);
    for(const [x,lag] of [[41,5],[79,25]]){
      const r=R(6*pulse(t,lag,lag+5,lag+7,lag+14));
      if(r)glint(x,8,r);
    }
    return canvas;
  };
})();
return keep_mono;
},
function(){
const shrine_mono = (() => {
  // 神社　12fps・48コマ
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 154;
  const ctx = canvas.getContext('2d');
  const palette = { '#': '#10101a', o: '#fffffb' };

  const shrine = { x: -1, y: 3, rows: [
    "...............................................#...........................#...............................................",
    "............................................#######.....................#######............................................",
    "...........................................#########...................#########...........................................",
    "..........................................#####o#####.................#####o#####..........................................",
    ".........................................####ooooo####...............####ooooo####.........................................",
    ".........................................###ooooooo#####################ooooooo###.........................................",
    "........................................####ooooooo#####################ooooooo####........................................",
    ".......................................####ooooooooo###################ooooooooo####.......................................",
    ".......................................#####ooooooo#####################ooooooo#####.......................................",
    ".......................................#####ooooooo##ooooooooooooooooo##ooooooo#####.......................................",
    ".....................................########ooooo###o#o#o#o#o#o#o#o#o###ooooo######.......................................",
    "....................................######o####o####o#o#o#o#o#o#o#o#o#o####o####o####......................................",
    "...................................####o##oo#######o#ooo#ooo#ooo#ooo#ooo#######o######.....................................",
    ".................................#######################################################...................................",
    "................................#####o#o###########################################o#####..................................",
    "...............................###########o#o###############o#o###############o#o#########.................................",
    "..............................#####o#o#o#ooooo#o#o#o#o####ooooooo####o#o#o#o#ooooo#o#o######...............................",
    ".............................###########o#o###############o#o#o#o###############o#o##########..............................",
    "...........................######o#o#o#ooo#o#o#o#o#o###ooo#o###ooo#o###o#o#o#o#ooo#ooo#o######.............................",
    "..........................############o#o#############o#o#o#####o#o#o#############o#o###########...........................",
    "........................#####o#o#o#ooooo#o#o#ooo####oooooo#######oooooo####ooo#o#o#ooooo#o#o######.........................",
    ".......................#############o#o######oo#####o#o#o###ooo###o#o#o#####oo######o#o############........................",
    ".....................######o#o#o#o#ooo#o#o#ooo###o#ooo#o###ooooo###ooo#ooo###ooo#o#o#o#ooo#o#o#######......................",
    "...##..............#############o#o#######oo####o#o#o#####ooooooo#####o#o#o####oo#######o#o#############..............##...",
    "..######........#########o#o#ooooooo#o#ooo####ooooooo###ooooooooooo###ooooooo####ooo#o#ooooooo#o#o#########........######..",
    ".###########################o#o#o######oo#####o#o#o####ooooooooooooo####o#o#o#####oo######o#o#o###########################.",
    "#####################o#o#o#ooo#o#o#o#oo####ooo#ooo####ooooooo##oooooo###oo#ooo#o####oo#o#o#ooo#o#o#o#o#####################",
    "##########################o#o#o#####oo####o#o#o#o####ooooooo####oooooo####o#o#o#o####oo#####o#o#o##########################",
    "#####o#o#o###o#o#o#o#ooooooooo#o#ooo####oooooooo###ooooooo#######ooooooo###oooooooo####ooo#o#ooooooooo#o#o#o#o###o#o#o#####",
    ".###################o#o#o#o#####ooo#####o#o#o#####ooooooo#########ooooooo#####o#o#o#####ooo#####o#o#o#o####################",
    ".####o#ooo#ooo#ooo#ooo#ooo#o#o#oo####o#ooo#oo####ooooooo############oooooo#####ooo#ooo####oo#o#o#o#ooo#ooo#ooo#ooo#ooo#####",
    ".#####o#o#o#o#o#o#o#o########oo#####o#o#o#o####oooooooo######o#######ooooooo####o#o#o#o#####oo########o#o#o#o#o#o#o#o#####.",
    "..####oooooooooooooo#o#o#o#ooo####ooooooooo###ooooooo#######ooo#######ooooooo###ooooooooo####ooo#o#o#o#ooooooooooooooo####.",
    "...#####################ooo#######o#o#o#o####ooooooo#######oooooo######ooooooo####o#o#o#o#######ooo#######################.",
    "...####o#o#o#o#o#o#ooooo#o#####ooo#ooo#o####ooooooo#######oooooooo######ooooooo####ooo#ooo#o#####o#ooooo#o#o#o#o#o#o#####..",
    "....###########oooooo#########o#o#o#o#o###oooooooo######ooooooooooo######oooooooo###o#o#o#o#o#########oooooo#############..",
    ".....####ooooooo#o#o###o####oooooooooo###oooooooo######ooooooooooooo######oooooooo###oooooooooo####o###o#o#ooooooo#o####...",
    "......######################o#o#o#o#o###oooooooooo####oooooooooooooooo###oooooooooo###o#o#o#o#o########################....",
    ".......##o#ooo#ooo#o#o###o#ooo#ooo#o###################################################ooo#ooo#ooo###o#ooo#ooo#ooo####.....",
    ".......#o#o#o#o#o#o#o#################################################################################o#o#o#o#o#o#o##......",
    "........#ooo#ooo#o###o###############################################################################oo##ooo#ooo#o##.......",
    ".........##########################################################################################################........",
    ".........############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########.........",
    "........###########################################################################################################........",
    "........###########################################################################################################........",
    "........####oooooooo##o#################################################################################ooooooo####........",
    "........###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#######o#o#o###........",
    "........####o#o#o###o#####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####o#####o#o####........",
    "........###o#o#o###oooo######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######ooooo##o#o#o###........",
    "........####o#o###o#o#o#o#######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#########o#o#o###o#o####........",
    "........###o#o#o###ooooooo#########o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o########oooo#oooooo##o#o#o###........",
    "........############o#o#o###o#o###############################################################o#o#o#o#o############........",
    "........#############oooo#oooooo########################################################oooo#oooooooooo############........",
    ".........#######o#o#####o#o#o#o###o#o#############################################o#o###o#o#o#o#o#o#o#####o#######.........",
    "............###ooo#o#####oooooo#oooooo#oooooo#############################o#oooo##oooo#ooooooooooo#####o#o#o###............",
    "............####o#o#o#######o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#o#o#o#o###o#o###o#o#o#o#o#o#o#######o#o#o####............",
    "............###ooo#o#o##o#####oooooooooooooo#ooooo#ooooo##oooo##oooo##oooo#oooo#ooooooooooo#######o##ooo#o#o###............",
    "............####o#o#o###o#o#######o#o#o#o#o#o#o#o#o#o#o###o#o###o#o###o#o#o#o#o#o#o#o#o#########o#o###o#o#o####............",
    "............###ooo#o#o##oooooo########ooooooooooooooooo#ooooo#ooooo#oooooooooooooo##########ooooooo##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#############################################ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o#################################o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###o####oo##oo##oo#######ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###oo##oo##oo##o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###oo###oo##oo##oo##o####ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###o###o###o###o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###o####oo##oo##oo#######ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###oo##oo##oo##o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###oo###oo##oo##oo##o####ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###o###o###o###o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o#####################o#####################ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###############o#o###############o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###oo###oo##oo##oo##o####ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###o###o###o###o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###o####oo##oo##oo#######ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###oo##oo##oo##o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###oo###oo##oo##oo##o####ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###o###o###o###o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###o####oo##oo##oo#######ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###oo##oo##oo##o#o###o###o###o###o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o########oo##oo##oo###oo###oo##oo##oo##o####ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###############o#o###############o#####o#o#o###o#o#o#o###o#o#o####............",
    "............###ooo#o#o##o#ooooo##ooo#o#o#####################o#####################ooo#o#o##ooooo#o##ooo#o#o###............",
    "............####o#o#o###o#o#o#o###o#o#o#####o###############o#o###############o#####o#o#o###o#o#o#o###o#o#o####............",
    "...........###############oooo###############################oo###############o##############oooo###############...........",
    "...........###############o#o###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############o#o###############...........",
    "...........####ooooooo####oooo##ooooooooo####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#####ooooooo###oooo###ooooooooo###...........",
    "...........###o#o#o#o#o###o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o###o#o#o#o#o###...........",
    "...........###ooooooooo###oooo##ooooooooo####ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#oo###ooooooooo##oooo###ooooooooo###...........",
    "...........###o#o#o#o#o###o#o###o#o#o#o#o###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###o#o#o#o#o###o#o###o#o#o#o#o###...........",
    "...........##############ooooo###############o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###############ooooo##############...........",
    "..........#######################################################################################################..........",
    "..........#######################################################################################################..........",
    "..........####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........",
    "..........###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###..........",
    "..........####o#o#o#o#o#o#o#o#o#o#########################################################o#o#o#o#o#o#o#o#o#o####..........",
    "..........###ooo#ooo#ooo#ooo#ooo##########################################################oo#ooo#ooo#ooo#ooo#o###..........",
    "..........####o#o#o#o#o#o#o#o#o#o###ooooooooooooooooooooooooooooooooooooooooooooooooooo###o#o#o#o#o#o#o#o#o#o####..........",
    "..........#########################ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#ooo#o#########################..........",
    "..........##########################o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o##########################..........",
    "...........#####################################################################################################...........",
    ".............................#################################################################.............................",
    ".............................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####.............................",
    ".............................###o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o###.............................",
    "...........................######o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o######...........................",
    "..........................#######################################################################..........................",
    "..........................#######################################################################..........................",
    "..........................####ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo####..........................",
    "..........................###ooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo###..........................",
    "..........................####o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o#o####..........................",
    "..........................#######################################################################..........................",
    "..........................#######################################################################..........................",
    "...........................#####################################################################..........................."
  ] };

  const paper = { x: -7, y: -2, rows: [
    "......#######...",
    ".....#########..",
    "....##oooooo###.",
    "...###oooooo###.",
    "...###oooooo##..",
    "...##oooooo###..",
    "..###oooooo###..",
    "..##oooooo###...",
    ".###oooooo###...",
    ".##oooooo#####..",
    "###oooooooo####.",
    "##oooo#oooooo###",
    ".####oo#ooooo###",
    "..#####ooo#o###.",
    "....##ooooo###..",
    "...##oooooo##...",
    "..##oooooo###...",
    ".##oooooo###....",
    "##ooooooo##.....",
    ".###oooo##......",
    "..###oo###......",
    "...######.......",
    "....####........",
    "......#........."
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

  const { round:R, sin, PI } = Math;

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const phase=(frame%48)*PI/24;
    paint(shrine);
    [[30,56],[49,60],[71,60],[90,56]].forEach(([x,y],i)=>{
      const sway=.26*sin(phase-.52*i)+.08*sin(2*phase);
      paint(paper,0,0,(u,v,c)=>dot(x+u+R(sway*v),y+v,c));
    });
    return canvas;
  };
})();
return shrine_mono;
}
]);
