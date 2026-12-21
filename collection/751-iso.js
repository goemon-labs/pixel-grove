window.pixelBatch("751-iso",[
function(){
const netcaster_iso = (() => {
  // 湖の投網漁師　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    d: "#64ceff", F: "#fff2ce", J: "#aa5128", j: "#482333",
    n: "#bcf4ff"
  };
  const fisher = { x: -6, y: -3, rows: [
    "................KKKKKKKKKKK................",
    ".............KKKKKKKKKKKKKKKKK.............",
    "..........KKKKKKddddddddddcKKKKKK..........",
    ".........KKKKddddddddddddddddcKKKK.........",
    "........KKdddddddddddnnnndddddccbKK........",
    ".......KKdddddddnnnnnddddddddddcccKK.......",
    "......KKddddddnndddddddddddddddcccbKK......",
    ".....KKdddddnndddddddddddddddddcccbbKK.....",
    "....KKdddddnddddddddddddddddddccccbbbKK....",
    "...KKKddddddddddddddddddddddddccccbbbKK....",
    "..KKKddddddddddddddddddddddddcbbbbbbbaKK...",
    ".KKbbbbbbbYYGddddddddddddbbbbbbbbbbbaaKK...",
    "..KKbbbbYYYYYGOdddddbbbbbbbbccccccbbbbKK...",
    "..KKbbbbYYYYYGObbbbcccccccccbbbbbbcccbbKK..",
    "...KKbbGYYYYGGOHcccbbbbbbbbbbbbbbbbbbccaKK.",
    "....KKbGYYYGGGOHbbbbbbbbbbbbbbbbbbbbbbbbKK.",
    "....KKbGGGGGGOOHbbbbbbbbbbbbbbbbbbbbaaaaaKK",
    ".....KKbGGGOOOHbbbbbbbbbbbbbbbaaaaaaaaaKKK.",
    "....KKbbHOOOHHHabbbbbbbbaaaaaaaaaaaKKKKKK..",
    "...KKbbbbbHHHaaaaaaaaaaaaaaaaaaKKKKttttKK..",
    "...KKbbbbbbaaaaKaaaaaaaaaaaKKKKttttttttKK..",
    "..KKbbbbbbKaaaKJKKKKKKKKKKKtttttttttttttKK.",
    ".KKbbbbbKKKaKKtttttttttttttttttttttKKtttKK.",
    "KKbbKKKKJJJKtttttttttttttKKKttttttKKWKttKK.",
    ".KKKKKKHJJJJttttttttttttKKWWKtttttKKKKttKK.",
    "..KK.KKHJJJtttttttttttttKKWWKtttttKHHKttKK.",
    ".....KKHHJJtttttJtttttttKKKKKttttttKKtttKK.",
    ".....KKHHHHttttsJJttttttKHHHKtttttttPPPtKK.",
    ".....KKHHHHHtttsJJJJtttttKKKttttttttPPPsKK.",
    "......KKHHHHttttJJJJJPPPPPttttHHHHHHHJJsKK.",
    "......KKHHHHHtttHJJJJPPPPPttHHHHHHHHHHJKK..",
    ".......KKHHHHHHHHHJJJJJJJtHHHHHHHHHHHHHJKK.",
    "........KKHHHHHHHHHJJJJJJJHHHHHHHHHHHHHHKK.",
    "........KKjHHHHHHJHHHJJJJJHHHttJJjjHHJJJKK.",
    ".........KKjjHHHHJJHHHJJJJJJJJjjjJJJJJJKK..",
    "........KKYKjjjjjjJHHHHHJJJJJJJJJHHJJJKK...",
    "........KKYYKKjjjjjjHHHHHHHJJJHHHHJJJKHKK..",
    "........KKYYYYKKjjjjHHHHHHHHHHHHHJJJKHHKK..",
    "........KKYYYYYYKKKjjHHHHHHHHHHHJJJKOHHKK..",
    "........KKYYYYYYYYYKKKKHHHHHHHHJJJKOOHHKK..",
    "........KKYYYYYYYYYYYYYKKHHHHHJJJKGOOHHKK..",
    "........KKGGYYYYYYYYYYGGGKKHHKKKKGGGOHHKK..",
    "........KKGGGGGGYYYGGGGGGGGKKOYGGGGGOHHKK..",
    ".......KKGGGGGGGGGGGGGGGGGGGGOYHHGGGOHHKK..",
    ".......KKGGGGGGGGGGGGGGGGGGGGOYHHGGGOHHHKK.",
    ".......KKHGGGGGGGGGGGGGGGGGGGGOYGGGGOOHHKK.",
    ".......KKHGGGHHHHHGGGGGGGGGGGGOYGGGGGOHHKK.",
    ".......KKHHGGGGGGGHHHHHGGGGGGGOYGGGGGOHHKK.",
    "......KKHHHGGGGGGGGGGGGGGGGGGGOYGGGGGOHHKK.",
    "......KKHHHOGGGGGGGGGGGGGGGGGGOGYGGGOOHHKK.",
    "......KKHHHOOOOOOGGGGGGGGGGGGGGOYGOOOHHHKK.",
    ".......KKHHOOOOOOOOOOOOOOOGGGGGOOOOHHHHHKK.",
    ".......KKKHHHHHHOOOOOOOOOOOOOOOOOHHHHHKKK..",
    ".......KKGKHHHHHHHHHHHHHHHOOOOOHHHHHKKBKK..",
    ".......KKOGKKKKKHHHHHHHHHHHHHHHHHHKKDDBDKK.",
    ".......KKOYYYYGGKKKKKKKKKKHHHHHHKKHDDDBDKK.",
    ".......KKOGGGGYYYYYOHDBKKBKKKKKKOHHDBBDDKK.",
    ".......KKHOGGGGGGOOODDBDKKBBBBBBBBBBDDDKK..",
    ".......KKHOOOOOOOHHDDDBDKKKDBBBBDDDDDDKK...",
    ".......KKBBOOOOOOHHDBBDDKKKKKKDDDDDKKKK....",
    "........KKBBBBBBBBBBDDDKK..KKKKKKKKKKK.....",
    ".........KKDBBBBDDDDDDKK......KKKKK........",
    "..........KKKKDDDDDKKKK....................",
    "...........KKKKKKKKKKK.....................",
    "..............KKKKK........................"
  ] };
  const hand = { x: -6, y: -6, rows: [
    "......K......",
    "...KKKtKKK...",
    "..KFFFFFttK..",
    ".KFFFFFFttsK.",
    ".KFFFFFFttsK.",
    "KtFFFFFtttsHK",
    "KtFFFFtssssHK",
    "KttttttttsssK",
    ".KtttttsssHK.",
    ".KsssssssHHK.",
    "..KHssHHHHK..",
    "...KKKHKKK...",
    "......K......"
  ] };
  const weight = { x: -3, y: -3, rows: [
    "..KKK..",
    ".KCCSK.",
    "KCWCSBK",
    "KCCSSBK",
    "KSSSBDK",
    ".KDDDK.",
    "..KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+24)%64,throwNet=pulse(k,7,23,36,58),wave=pulse(k,6,14,15,26);
    const x=26+Math.round(16*throwNet),y=32+Math.round(3*throwNet-12*wave);
    const width=4+9*throwNet,hx=18+Math.round(12*throwNet),hy=39-Math.round(8*wave+2*throwNet);
    paint(fisher);
    stroke(10,35,hx,hy,10,"H");
    stroke(10,35,hx,hy,8,"G");
    stroke(11,33,hx,hy-2,3,"Y");
    stroke(hx,hy,x,y,3,"B");
    stroke(hx,hy,x,y,1,"W");
    paint(hand,hx,hy);
    const rim=(j,s)=>{
      const v=(j-3)/3;
      return [x+Math.round(v*width*s),y+Math.round((17-v*v*5-1.5*v)*s)];
    };
    for(const [c,w] of [["S",3],["W",1]]){
      for(let j=0;j<=6;j++){
        stroke(x,y,...rim(j,1),w,c);
        if(j>0)for(const s of [.46,.74,1])stroke(...rim(j-1,s),...rim(j,s),w,c);
      }
    }
    for(let j=0;j<=6;j++)paint(weight,...rim(j,1));
    if(k>=24&&k<37)for(let j=0;j<7;j++){
      const h=Math.round(Math.sin((k-24)*Math.PI/12)*(4+j%3*3));
      disc("d",30+j*4,51-h,2);
      disc("n",30+j*4,50-h,1);
    }
    return canvas;
  };
})();
return netcaster_iso;
},
function(){
const cuckoohouse_iso = (() => {
  // からくり家の精　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", p: "#ff635d", T: "#ea9647", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const house = { x: -2, y: -1, rows: [
    "..............KKKK..............................",
    ".............KKKKKKKKKKKKK......................",
    "............KKRRMMKKKKKKKKKKKKK.................",
    "...........KKRPPRRRMMMMMMMKKKKKK................",
    "...........KKPRRPPPRRREMMMMMMMMKK...............",
    "..........KKRPRRRRRPPPRRRRMMMMMMKK..............",
    ".........KKRPRRRRRRRRRPMPPRRRMMMMKK.............",
    "........KKEPRRRRRRRRRRMRRRPPPRRREMKK............",
    "........KKRPRRRRRRRRRRMRRRRRRPPPRREKK...........",
    ".......KKRPRRRRRRRRRRMRRRRRRRRRRPPEEKKK.........",
    "......KKEPEERRRRRRRRRMRRRRRRRRRRREPEEKKK........",
    "......KKRPRREEERRRRRMRRRRRRRRRRREEEPEEMKK.......",
    ".....KKEPRRRRRREEERMRRRRRRRRRRRREMMEPEEMKK......",
    "....KKEPRRRRRRRRRREMRRRRRRRRRRREEMMMEPEEEKK.....",
    "....KKRPRRRRRRRRRRMREEERRRRRRRREMHKKMEPPEEKK....",
    "...KKEppRRRRRRRRRRMRRRREEERRRREHHHHHKMEEPEEKK...",
    "..KKEPRRppRRRRRRRMRRRRRRRREERHHHHKKKHHMEEPEEKK..",
    ".KKERPRRRRpppRRRRMRRRRRRRRRRHKKKKKKKKHHMMEPEEKK.",
    ".KKEPRRRRRRRRppRMRRRRRRRRRRRKKKKKKKKKKHKMMEPEEKK",
    "KKERRRRRRRRRRRRMppRRRRRRRRRHKKKKKKKKKKHTKMMEPEKK",
    "KKMMERRRRRRRRRRMRRpppRRRRRHHKKKKKKKKKKHTTKMMEEKK",
    "KKMMMMERRRRRRRMRRRRRRppRRRHKKKKKKKKKKKHTTTKMMEKK",
    "KKMMMMMMERRRRRMRRRRRRRRppRHKKKKKKKKKKKHTITOKMMKK",
    "KKMMMMMMMMEERMRRRRRRRRRRREHKKKKKKKKKKKHITTOKKMKK",
    ".KKKMMMMMMMMEERRRRRRRRRRREHKKKKKKKKKKKHTTTOKKKK.",
    "..KKKKMMMMMMMMMEERRRRRRREEHKKKKKKKKKKKHTTTOK.K..",
    "....KKKKKMMMMMMMMEERRRRREEHKKKKKKKKKKKHTTTHK....",
    ".....KJHHKKMMMMMMMMEERREEEHKKKKKKKKKKKHTHHOK....",
    ".....KJJJHHKKMMMMMMMMEEEEMHKKKKKKKKKKHHHTTOK....",
    ".....KJJJJJHHKKKMMMMMMMEEMHKKKKKKHHHHHTTTTOK....",
    ".....KJJOOJJJHHJKKMMMMMMMMHKHHHHHTHHTTTTTTOK....",
    ".....KJJJJOOJJJHHJKKKMMMMMHHTTTTHHTTTKKKTTOK....",
    ".....KJJJJJJOOJJJHHJJKKMMKTTTTHHTTTTKKWWKTOK....",
    ".....KHJJJJJJJOOJJJHHJJKKTTTHHTTTTTTKKWWKTHK....",
    ".....KJHHJJJJJJJOOJJJHHKKKHHTTTTTTTTKKKKKHOK....",
    ".....KJJJHHJJJJJJJJJJJKKWWKTTTTTTTTTKbbbKTOK....",
    ".....KJJJJJHHJJJJJJJJJKKWWKTTTTTTTTTHKKKTOOK....",
    ".....KJJJJJJJOOJJJJJJJKKKKKTTTTTTTHHTPPPPOOK....",
    ".....KJJJJJJJJJOOJJJJJKbbbKTTTTTHjTTTPPPPOOK....",
    ".....KjJJJJJJJJJJOOJJJJKKKTTTjHHjTTOOOOOOOOK....",
    ".....KjjjJJJJJJJJJJPPPPPjTTTHHjjTOOOOOOOOjjK....",
    "......KjjjjJJJJJJJJPPPPPjTHHTTTOOOOOOOOjjjK.....",
    ".......KKjjjjJJJJJJJJJJjjHTTTOOOOOOOOjjjKK......",
    ".........KKjjjjJJJJJJJJjjTTOOOOOOOOjjjKK........",
    "...........KKjjjjJJJJJJjjOOOOOOOjjjjKK..........",
    ".............KKjjjjJJJJjjOOOOOjjjjKK............",
    "...............KKjjjjJJJOOOOjjjjKK..............",
    ".................KKjjjjJOOjjjjKK................",
    "...................KKjjjjjjjKK..................",
    ".....................KKjjjKK....................",
    ".......................KKK......................"
  ] };
  const feet = { x: 3, y: 34, rows: [
    "...........................KKK........",
    "..........................KOOOK.......",
    ".........................KHGOOHK......",
    ".........................KHGOOHK......",
    "........KKK..............KHGOOHK......",
    ".......KOOOK.............KHGOOHK......",
    "......KHGOOHK............KHGOOHK......",
    "......KHGOOHK............KHGOOHK......",
    "......KHGOOHK............KHGOOHK......",
    "......KHGOOHK............KHGOOHK......",
    "......KHGOOHK...........KKHOOOHKK.....",
    "......KHGOOHK.........KKOOGGGOOOOKK...",
    "......KHGOOHK........KOGGGHHOGGGOOOK..",
    "......KHGOOHK.......KGGOOOHHHHOOGGOOK.",
    ".....KKHOOOHKK.....KHHOOHHHGHHHHHOOHHK",
    "...KKOOGGGOOOOKK....KHHHHHHHOHHHHHHHK.",
    "..KOGGGHHOGGGOOOK....KHHKKKHHHKKKHHK..",
    ".KGGOOOHHHHOOGGOOK....KK...KHK...KK...",
    "KHHOOHHHGHHHHHOOHHK.........K.........",
    ".KHHHHHHHOHHHHHHHK....................",
    "..KHHKKKHHHKKKHHK.....................",
    "...KK...KHK...KK......................",
    ".........K............................"
  ] };
  const door = { x: 23, y: 13, rows: [
    "........HH....",
    ".....HHHTTH...",
    "....HTTTIITHH.",
    "...HTTIITTTTTH",
    "..HTIIHTTTTTTH",
    "..HITTHTTTJTTH",
    ".HTTTTHTTTJTTH",
    ".HTTTTHTTTJTTH",
    "HOJTTTHTTTYTOH",
    "HOJTTTHTTYYGHH",
    "HOJTTTHTGYYGOH",
    "HOJOTTHTTGGHOH",
    "HOJOOTHTOOHOOH",
    "HOJOOOHOOOOOOH",
    "HOJOOOHOOOOOH.",
    "HOJOOOHOHHHH..",
    "HOOHHHHH......",
    ".HH..........."
  ] };
  const bird = { x: 14, y: 8, rows: [
    "................KKK...........",
    "..............KKdddKK.........",
    "............KKddWWddcKK.......",
    "...........KddWWddWWdccK......",
    ".........KKddWdddddddccK......",
    "........KnndddddddKKcccbK.....",
    ".KK....KnnnddddddKWWKccbK.....",
    "KbbKK.KnnnnddddddKKKKccbK.....",
    "KbbbbKccccccbddddcKKccGbK.....",
    ".KbbccccccccbbaccccccbGGGKK...",
    ".KbbccccccccbbbcccccbbGGGGGKK.",
    ".KbccccccddddbbaccbbbbGGGGGGHK",
    ".KbbcccddccbbbaabbbbbnHHHHHKK.",
    "..KbbddccbbbbbaabbbnnnHHKKK...",
    "..KbbbbbbbbbbaannnnnnnnaK.....",
    "..KbabbbbbbaaaannnnnnnnK......",
    "...KbbaaaaaaannnnnnnnnnK......",
    "....KKbbcccnnnnnnnnnnnK.......",
    "......KKbbbnnnnnnnnnnnK.......",
    "........KabbnnnnnnnnnK........",
    ".........KKaaannnnnKK.........",
    "...........KKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function line(color, x, y, u, v, width = 1) {
    const steps = Math.max(1, Math.abs(x - u), Math.abs(y - v));
    for (let i = 0; i <= steps; i++) {
      const a = x + Math.round((u - x) * i / steps);
      const b = y + Math.round((v - y) * i / steps);
      for (let k = 0; k < width; k++) {
        for (let j = 0; j < width; j++) dot(a + j, b + k, color);
      }
    }
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const pop=pulse(t,13,20,35,45),open=pulse(t,5,14,45,53);
    const j=Math.max(0,Math.min(1,(t-15)/15)),y=-Math.round(7*Math.sin(Math.PI*j));
    paint(feet,0,y);
    paint(house,0,y);
    stretch(door,24,19,1-open,1,0,y);
    if(pop){
      const x=Math.round(pop*19);
      stroke(30,23+y,30+x,23+y,5,"H");
      stroke(30,22+y,30+x,22+y,2,"G");
      stretch(bird,30,22,.4+.6*pop,pop,x,y);
      disc("K",29,38+y,3);
      line("P",28,39+y,30,39+y);
    }
    return canvas;
  };
})();
return cuckoohouse_iso;
},
function(){
const chinchilla_iso = (() => {
  // 砂浴びチンチラ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", q: "#363047",
    b: "#2a56ae", p: "#ff90b5", T: "#ea9647", u: "#ffcedc",
    I: "#ffdf9e", r: "#de4180"
  };
  const tail = { x: -3, y: 8, rows: [
    "........K........................",
    ".......KBK.......................",
    ".......KBBKKKK...................",
    "...KKK.KBCCCSSKK..K..............",
    "..KBBBKCCCCCCCSSKKBK.............",
    "..KBBBCCCCCCCCCSSBBK.............",
    "..KBBACCCCCCCCCASBBK.............",
    ".KBBBCCCCCCCCCCCSSBBK............",
    ".KBBBCCCCCCCCCCCSSBBK............",
    ".KBBBCCCCCCCCCCCSSBBK............",
    ".KBBBCCCCCCCCCCCSSBBK............",
    "KBBBACCCCCCCCCCCSSBBBK...........",
    "KBBBCCCCCCCCCCCCSSBBBK...........",
    ".KBBCCCCCCCCCCCCSSBBBK...........",
    ".KBBCCCCCCCCCCCASSBBBK...........",
    "..KBCCCCCCCCCCCASSBBBBK..........",
    "..KBCCCCCCCCCCCASBBBBBK..........",
    ".KBBCCCCCCCCCCCASBBBBBK..........",
    ".KBBCCCCCCCCCCCCSSBBBBK..........",
    "KBBBCCCCCCCCCCCCASBBBBK..........",
    ".KKBACCCCCCCCCCCCSSBBBK..........",
    "..KBACCCCCCCCCCCCSSBBK...........",
    "..KBAACCCCCCCCCCCASBBK...........",
    "...KBACCCCCCCCCCCCSSBK...........",
    "..KBBACCCACCCCCCCCASBBK..........",
    "..KBBBACCACCCCCCCCCCSSBK.........",
    "..KBBBACCCACACCCCCCCCSSBK........",
    "..KBBBAACCACAACCCCCCCCSSBK.......",
    "...KKKBACCCACACCCCCCCCCCSSK......",
    ".....KBAACCACCACCCCCCCCCCSSK.....",
    "......KBACCCCCCACCCCCCCCCCSSK....",
    "......KBAACCCCCCACCCCCCCCCCSSK...",
    ".......KBAACCCCCACCCCCCCCCCASBK..",
    ".......KBBAACCCCCAACCCCCCCCCSSK..",
    "........KBBAAACCCCCAAACCCCCCSSBK.",
    "........KBBBAAACCCCCCCCCCCCCSSBK.",
    ".........KBBBBAACCCCCCCCCCCASSBBK",
    "..........KBBBBAAACCCCCCCCCASSBK.",
    "...........KBBBBAAACCCCCCCAASBBK.",
    "............KBBBBBAAACCCAAASSBK..",
    ".............KBBBBBAAAAAAASSBBK..",
    "..............KKKKBBBSSSSSBBBK...",
    "..................KBBBBBBBBBK....",
    "...................KKBBBBBKK.....",
    ".....................KKKKK......."
  ] };
  const mouse = { x: 8, y: 2, rows: [
    "..............................KKKKKKK...............",
    "..........KKKKKKKKK.........KKqqqqqqqKK.............",
    "........KKqqqqqqqqqKK......KqqCCCCCAAqqK............",
    ".......KqqACCCCAAAAqqK....KqCCCCCCCCAAAqK...........",
    "......KqCCCCCCCCCAAAAqK..KqCCCCCuuuCAAAAqK..........",
    ".....KqCCCCCCCCCCCAAAAqKKqCCCCuuuuuuuAAASqK.........",
    "....KqCCCCWWWWWWWCAAAASqqCCCuuuuuuuuuupASSqK........",
    "...KqCCCCWuuuuuupppAAAASqCCCuuuuuuuuuuuASSqK........",
    "..KqCCCCWuuuuuuuuupppAASSqqqqqqqquuuuuupSSBqK.......",
    ".KqACCCWuuuuuuuuuuuuppASSSqAAAAAAqqquuuprSBqK.......",
    ".KqCCCWuuuuuuuuuuuuupppSSSqCCCCCCCCCqqqprSBqK.......",
    ".KqCCWuuuuuuuuuuuuuuuppSSSqCCCCCCCCCCCSqrSBqK.......",
    "KqACCpuuuuuuuuuuuuuuupprSSBqCCCCCCCCCCCCqqBqK.......",
    "KqACCpuuuuuuuuuuuuuuupprSSBqCCCWWWCCCCCCCSqqK.......",
    "KqAACpuuuuuuuuuuuuuuupprSSBqWWWCCCWWWCCCCCSqK.......",
    "KqAACpuuuuuuuuuuuuuuupprSBBqCCCCCCCCCCCCCCCSqK......",
    "KqAAAppuuuuuuuuuuuuuppprSBBqCCCCCCCCCCCCCCCSqK......",
    "KqAAAppuuuuuuuuuuuuuppprSBBqCCCCCCCCCCCCCCCCSqK.....",
    "KqAAAppppuuuuuuuuupppprrBBBqCCCCCCCCCCCCCCCCSBqK....",
    ".KqAAppppppuuuuupppppprrBBqCCCCCCCCCCCCCCCCCCBqK....",
    ".KqSApppppppppppppppprrrBBqCCCCCCqqqCCCCCCCCCBqK....",
    ".KqSSApppppppppppppprrrBBBqCCCCCqqWWqWWWWWWCCBBqK...",
    "..KqSSpppppppppppprrrrrBBqCCCCCCqqWWqWWWWWWWWBBqK...",
    "...KqSSpppppppppprrrrrBBqCCCCCWWqqqqqWCCCCCCCWWqK...",
    "....KqSSrppppprrrrrrrBBqCCCCCWWWqbbbqCCCCCCCCqqqqK..",
    ".....KqBSSrrrrrrrrrBBBqCCCCCCWWWWqqqCCCCCCCCqqqqqqK.",
    "......KqBBBBrrrrrBBBBqCCCCCCWWWWWWCCCCCCCCCqqqqqqqqK",
    ".......KqqBBBBBBBBBqqCCCCCCCPPPPPPCCCCCCSSSSSqqqqqK.",
    "......KACCqqqqqqqqqCCCCCCCCCPPPPPPCCCCCCCCCCCSSSSSqK",
    ".....KAACCCqSSAAAAAACCCCCCCCWWWWWWCCCCCSSCCCBCCCCqK.",
    ".....KACCCCCqSSSAAAAACCCCCCCWWWWWWCCCCCCBSSSBCCCCqK.",
    "....KAACCCCCqSSSSSSSSSSCCCCCCWWWWWWCCCCCCCBBSSSCqK..",
    "....KAACCCCCCqSSSSSSSSSSSCCCCWWWWWWWCCCCCCCCCCCSSqK.",
    "...KAAACCCCCCCqBSSSSSSSSSSSSBBBBBBBWWWCCCCCCCWWqqK..",
    "...KAAAACCCCCCCqqBSSSSSSSSBBWWWWWCCBBWWWWWWWWqqKK...",
    "...KAAAAACCCCCCCCqBBBBBBBBWWWWWWWWCCABWWWWWqqKK.....",
    "...KAAACCCCCCCCCCCqqqBBBBWWWWWWWWWCSSSBqqqqKK.......",
    "...KAACCCCCCCCCCCCAAAqqBCWWWWWWWSSSCAASBWWWK........",
    "...KAACCCCCCCCCCCCAAAASBCCWWWWWCCCCAAASBWWWK........",
    "...KACCCCCCCCCCCCAAAAASBACCCCCCCCCACCSSBWWWK........",
    "....KCCCCCCCCCCCAAAAASSSBACCCCCCCCCASSBWWWWK........",
    "...KAACCCCCCCCCAAAAAASSSBBAAAAAAAASSSBWWWWK.........",
    "...KAACCCCCCCCAAAAAASSSBBWBBSSqqqqqqqqqWWWK.........",
    "...KAAAAACAAAAAqqqqqqqqBBWWWqqCCCCCCWAAqqWK.........",
    "....KAAAAAAAqqqCCCWWWWWqqWWqCCCCCWWWWWWWSqK.........",
    "....KAAAAAAqACCCCWWWWWWWSqqACCCCWWWWWWWWWBqK........",
    "....KSSAAAqACCCCWWWWWWWWWBqACCCCCWWWWWWWSBqK........",
    ".....KSSSSqAACCCCWWWWWWWSBqAAAAAAAAAWSSSBBqK........",
    "......KSSSqSAAAAAAWWWWWSBBqqSSAASSSSSSBBBqK.........",
    ".......KKBBqSSSSSSSSSSBBBqBBqqBSSSBBBBBqqK..........",
    ".........KKBqqqBBBBBBBqqqBBBKKqqqqqqqqqKK...........",
    "...........KKKKqqqqqqqKKKKKK..KKKKKKKKK.............",
    "...............KKKKKKK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 16, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const roll=Math.max(0,Math.min(1,(t-13)/28)),tucked=pulse(t,6,16,38,50);
    const x=Math.round(4*Math.sin(roll*Math.PI)),y=-Math.round(tucked*(1+7*Math.sin(roll*Math.PI)**2));
    if(tucked<.96)stretch(tail,23,38,1-.7*tucked,1-.55*tucked,x+4,0);
    turn(mouse,32,28,roll*360,x,y,true);
    for(let j=0;j<14;j++){
      const seed=(j*7+t)%17;
      const dust=Math.round(Math.sin(seed*Math.PI/17)*tucked*(4+(j%4)*4));
      const u=3+j*4,v=51+(j*7)%4-dust;
      disc("T",u,v,j%3?1:2);
      dot(u,v-1,"I");
    }
    return canvas;
  };
})();
return chinchilla_iso;
},
function(){
const embertongs_iso = (() => {
  // 火蜥蜴の火ばさみ　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    p: "#ff635d", o: "#ff6b22"
  };
  const upper = { x: 7, y: 5, rows: [
    "..............................KKK..",
    ".............................KBDDK.",
    "............................KBBBqqK",
    "..........................KKBBBqqqK",
    ".........................KBBBqAqqqK",
    "........................KBBBqAqqqK.",
    ".......................KBBBAAqqqK..",
    "......................KBBqAqqqqK...",
    ".....................KBBqAqqqqK....",
    ".....................KBBAqqqqK.....",
    ".....................KBBAqqqK......",
    "....................KBBAqqqqK......",
    "....................KBBAqqqqK......",
    "....................KBAqqqqqK......",
    "...................KBBBqqqqK.......",
    "...................KBBqqqqqK.......",
    "..................KBBBqqqqqK.......",
    "..................KBBBDqqqqK.......",
    ".................KBBBDDqKKK........",
    ".................KBBBDqqK..........",
    "................KBBBDDqK...........",
    "................KBBBDqqK...........",
    "...............KBBBDDqK............",
    "...............KBBBDqqK............",
    "..............KBBBDDqK.............",
    "..............KBBBDqqK.............",
    ".............KBBBDDqK..............",
    ".............KBBBDqqK..............",
    "...........KKBBBDDqK...............",
    "..........KqqqqqDqqK...............",
    ".........KqEpEEEqqK................",
    "........KqRpppREEqK................",
    ".......KqRpppppEEqK................",
    ".......KqpppppREEMqK...............",
    "......KqRpPpppREEMqK...............",
    ".....KqRpPpppRREEMqK...............",
    ".....KqppPppRREEMqK................",
    "....KqRpPpppRREEMqK................",
    "....KqppPppRREEMqK.................",
    "...KqRpPpppREEMMqK.................",
    "..KqRpPpppRREEMqK..................",
    "..KqppPppRREEMqK...................",
    ".KqRpPpppREEEMqK...................",
    ".KqppPppREEEMqK....................",
    "KqMRPppRREEMMqK....................",
    "KqMRRpRREEEMqK.....................",
    "KqMRRRREEEMqK......................",
    ".KqMEEEEEMMqK......................",
    ".KqMMMMMMMqK.......................",
    "..KqqMMMqqK........................",
    "...KKqqqKK.........................",
    ".....KKK..........................."
  ] };
  const lower = { x: -3, y: 14, rows: [
    ".......................................................K.K.",
    ".....................................................KKDKqK",
    "....................................................KqSDqqK",
    "...................................................KqSqqqqK",
    "..................................................KqSqqqqqK",
    ".................................................KqSAqqSqqK",
    "............................................KKKKKqqAqqSqqqK",
    "......................................KKKKKKDqqqqAAqqSqqqK.",
    "....................................KKDDqqqqqAAAAqqqSqqqqK.",
    "..................................KKDSSSqAAAAqqqqqqSqqqqK..",
    ".................................KqSSBBBqqqqqqSSSSSqqqqK...",
    "...............................KKDSBBBBBqSSSSSqqqqqqqqK....",
    "..............................KqSSBBBDDqqqqqqqqqqqqqKK.....",
    ".............................KqSBBBDDDqqqqqqqqqqqqqK.......",
    "...........................KKDSBBBDDqqqqqqqqqKKKKKK........",
    "..........................KqSSBBDDDqqqKKKKKKK..............",
    "..................KKKKK.KKDSBBBDDqqqqK.....................",
    "................KKqqqqqKqSSBBBDDqqqKK......................",
    "...............KqqEpEEEqSBBBDDDqqqK........................",
    ".............KKqEppppREEqBBDDqqqqK.........................",
    "............KqqRppppppEEqDDDqqqKK..........................",
    "..........KKqEpppPpppREEMqqqqqK............................",
    "........KKqqRppPPpppRREEMqqqKK.............................",
    ".......KqqEppPPppppRRREEMqqK...............................",
    ".....KKqEpppPppppRRRREEMqKK................................",
    "....KqqRppPPppppRRREEEMMqK.................................",
    "...KqEpppPppppRRRREEMMMqK..................................",
    "..KqRppPPppppRRREEEMMqqK...................................",
    ".KqRpPPppppRRRREEMMMqKK....................................",
    ".KqpPppppRRRREEEMMqqK......................................",
    "KqMRppppRRREEEEMMqKK.......................................",
    "KqMRRpRRRREEEMMqqK.........................................",
    "KqMRRRRREEEEMqqKK..........................................",
    ".KqMEEEEEEEMqKK............................................",
    ".KqMMMMMEMqqK..............................................",
    "..KqqMMMqqKK...............................................",
    "...KKqqqKK.................................................",
    ".....KKK..................................................."
  ] };
  const coal = { x: 31, y: 5, rows: [
    "...........KKKK.......",
    "......KKKKKMMMMK......",
    ".....KMMMMMMMMMMK.....",
    "....KMMMEMEEoooEMKK...",
    "...KMMMEoMGGGGGoEMMK..",
    "...KMMEoGMYYYYYGoEMMK.",
    "..KMMEGGMYYYYYYGooEMMK",
    ".KMMEGGGMYYYYYGGGooEMK",
    "KMMEooGMYYYYYYGGooEEMK",
    "KMMoooMGYYYYYGGDooEMMK",
    "KMMMoooMGYYGGGDDDEEMMK",
    "KMMMDDDMGGYGGGDDDDEMMK",
    ".KMMDDDDDDYGoDDDDDDMMK",
    ".KMMEDDDDDoYDDDDDDMMMK",
    ".KMMMDDDDDDYoDDDDDMMK.",
    ".KMMMDDDDDYoEEDDDMMK..",
    "..KMMMMDDDDDEEEDMMK...",
    "...KKMMMMMDDEEMMMK....",
    ".....KKMMMMMMMMMK.....",
    ".......KKKKKKKKK......"
  ] };
  const joint = { x: 15, y: 27, rows: [
    ".....KKKKK.....",
    "...KKYYYYGKK...",
    "..KYYYWWCGGGK..",
    ".KYYWWWWCDAGOK.",
    "KGYYWWWWDDDGOHK",
    "KYYCWWWDDDABOOK",
    "KYYCCCDDDAADOOK",
    "KGYACDDDAABDOHK",
    "KGGGDDDAABDOOHK",
    "KGGGBDBBBDDOHHK",
    "KOGGGGDDDOOHHHK",
    ".KOOOOOOOOHHHK.",
    "..KOOOOOHHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const close=pulse(t,6,19,51,59),lift=pulse(t,19,30,40,51);
    const y=-Math.round(10*lift),gap=.21*(1-close);
    paint(coal,0,y);
    turn(upper,22,34,-gap*180/Math.PI,0,y,true);
    turn(lower,22,34,gap*180/Math.PI,0,y,true);
    paint(joint,0,y);
    if(lift>0)for(let j=0;j<4;j++){
      const f=(t+j*4)%16,x=42+Math.round(6*Math.sin(j*2+f/5)),h=22+y+Math.round(f*f/10);
      disc("o",x,h,1);
      dot(x,h-1,"Y");
    }
    return canvas;
  };
})();
return embertongs_iso;
},
function(){
const samosa_iso = (() => {
  // 三角のサモサ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const sauce = { x: -1, y: 4, rows: [
    "............KKKKKKK............",
    ".........KKKPRRRRRRKKK.........",
    "......KKKRRRIIIIIIIRRRKKK......",
    ".....KRRIIIIIIIIIIIIIIIRRK.....",
    "....KRIIIIUUUUUUUUUNIIIIIRK....",
    "...KRIIUUUUUUUULLLUUUUVIIIRK...",
    "..KRIIUUUUYYLLLUUULLUUUNVIIRK..",
    ".KRRIUUUULYYUUUUUUUULLUUNVIRRK.",
    ".KRIIUULLUUUUUUUUUUUUUUUNNIIRK.",
    "KRRIVULUUUUUUUUUUUUUULUUNNVIRRK",
    "KRRIVNUUUUUUUUUUUUULLUUNNNVIRRK",
    "KRRRVVNUUUUUUULLLLLUUUNNNVVRRRK",
    "KRRRIVVNNNUUUUUUUUUNNNNNVVIRRMK",
    "KRRRRVVVVNNNNNNNNNNNNNVVVVRRRMK",
    ".KRPRRVVVVVNNNNNNNNNVVVVVRRRMK.",
    ".KRRPPRRVVVVVVVVVVVVVVVRRRRMMK.",
    ".KERRRPRRRRVVVVVVVVVRRRRRRMMMK.",
    "..KERRRPPRRRRRRRRRRRRRRRRMMMK..",
    "..KEEEERRPPPPRRRRRRRRRMMMMMMK..",
    "...KEEEEEEEEEPPPPREEEMMMMMMK...",
    "....KMEEEEEEEEEEEEMMMMMMMMK....",
    ".....KKMMEEEEEEMMMMMMMMMKK.....",
    ".......KKMMMMMMMMMMMMMKK.......",
    ".........KKKMMMMMMMKKK.........",
    "............KKKKKKK............"
  ] };
  const inside = { x: 20, y: 8, rows: [
    "........HHHH............",
    "........HYYYHHHH........",
    ".......YYYYYYYHHH.......",
    "......YYFFFYYYYHH.......",
    ".....YYYFFFYYYYGHH......",
    ".....YYYYYYYYYGGHH......",
    ".....YYYYYYYYYGGHHH.....",
    ".....YYYYYYYYGGOHHH.....",
    ".....GYYYYYGGGOOHHHH....",
    "....HHGGGGYYYOOHHHHHH...",
    "....HHHGYYYYYYYHHHHHH...",
    "....HHHYYFFFYYYYHHHHHH..",
    "...HHHYYYFFFLLLUUHHHHH..",
    "...HHHYYYYYLLLLLUUHHHHH.",
    "..HHYYYYYYLLLLLLUUNHHHH.",
    "..YYYYYYYYLLLLLUUUNHHHHH",
    ".YYFFFYYYYULLLUUUNVHHHHH",
    "YYYFFFYYYYUUUUUUNNVHHHHH",
    "YYYYYYYYYGNUUUUNNVVYYHHH",
    "YYYYYYLLUGGNNNNNVVYYYYHH",
    "YYYYLLLLLUNHVVVVVFYYYYGH",
    "GYYYLLLLLUUHYYYYYYYYYGGH",
    "HGGULLLLUUNNYYYYYYYYYGGH",
    ".HGULLLUUUNVYYYYYYYYGGOH",
    ".HHUUUUUUNNVGYYYYYGGGOOH",
    ".HHHUUUNNNVYYYYYGGGGOOHH",
    ".HHYNNNNNVVYYYYYYYOOOHHH",
    "..HYYYVVVYYYFFFYYYYHHHHH",
    "..HYYYYYYYYYFFFYYYYGHHHH",
    "..HYYYYYYYYYYYYYYYGGHHHH",
    "..HGYYYYYYYYYYYYYYGGHHHH",
    "...HGGGGGYYYYYYYYGGOHHHH",
    "...HHGGGOGYYYYYGGGOOHHH.",
    "...HHHHOOOGGGGGGGOOHH...",
    ".....HHHHHHGGGOOOOH.....",
    ".........HHHHOOOH.......",
    ".............HH........."
  ] };
  const left = { x: 4, y: 2, rows: [
    ".........................K.....",
    "........................KJK....",
    "......................KKJTK....",
    ".....................KJTTTJK...",
    "....................KJTOGTJK...",
    "..................KKTTTOGTJJK..",
    ".................KJTTTOGGTJJK..",
    "................KJTTGGOGGTJJK..",
    "...............KJTTGGYOGGTJJK..",
    "..............KJJTGYYYOGGTJJK..",
    "..............KJTGYYYOGGGTJJK..",
    ".............KJTGYYYYOGGTTJJK..",
    "............KJTTGYYYGOGGTTJK...",
    "...........KJTTGYYOOGOGGTTJK...",
    "...........KTTTYYYTGOGGGTJJK...",
    "..........KJTTGYYYYGOGGGTJJK...",
    ".........KJTTGYYYYGOGGGGTJJK...",
    ".........KTTTYYYYYGOGGGGTJJJK..",
    "........KTTTYYYYYGOGGGGGTTJJK..",
    ".......KJTTTYYYYYGOGGGGTTTTJJK.",
    "......KJTTTYYYYYGOGGGGGTTTTJJK.",
    "......KJTTTYYYYYGOGGGGTTTTTTJJK",
    ".....KJTTTYYYYTTOGGGGGTTTTTJJJK",
    ".....KJTTTYYYTOTOGGGGTTTTTTJJK.",
    "....KJTTTGYYYTGOGGGGGTOOTTJJJK.",
    "....KJTTTYYYYYGOGGGGTTOOTTJJK..",
    "...KJJTTTYYYYGGGOGGGTTOOTJJJK..",
    "...KJTTTYYYYYGGGOGGTTTTTTJJK...",
    "...KJTTTYYYYGGGGOGGTTTTTTTJK...",
    "..KJTTTGYYYGGGGFOGGGTTTTTTJK...",
    "..KJTTTYYGGGGGGGGOGGTTTTTTJJK..",
    ".KJTTTTYGGGGGGGGGOGGGTTTTTJJK..",
    ".KJTITGGGIFFGGGGGGGGGGTTTTTJK..",
    "KJTTTIIGGOGTGGGGGGGGGGGTTTTJK..",
    "KJTTTGGIIGGGGGGGGGGGGGGTTTTJJK.",
    "KJTTTGGGGIIGGGGGGGGGGGGGTTJJJK.",
    ".KJTTTTGGGGIIGGGGGGGGTTTTTJJJK.",
    ".KJTTTTTTTGGGIIIIIIIIIIIIIJJK..",
    ".KJTTTTTTTTTTTTTTTTTTTTTTTJJK..",
    "..KJJOOTTTTTTTTTTTTTTTTTTJJJK..",
    "..KJJJJOOOOTTTTTTTTTTTTTTJJK...",
    "...KKJJJJJJOOOOTTTTTTOOOOOJK...",
    ".....KKKKJJJJJJOOOOOOJJJJJK....",
    ".........KKKJJJJJJJJJJJJJJK....",
    "............KKKKJJJJJJKKKK.....",
    "................KKKKKK........."
  ] };
  const right = { x: 28, y: 2, rows: [
    "..K...........................",
    ".KJKK.........................",
    ".KJOJKK.......................",
    ".KJOOOJK......................",
    "..KOTOOJK.....................",
    "..KOTTOOJK....................",
    "..KOTTTTOOK...................",
    "..KOTTTTTOOK..................",
    "..KOTTTGTTOOK.................",
    "..KJOTTGGYTTOK................",
    "..KJOTTTGGYTTJK...............",
    "..KJOTTTGGGYTTJK..............",
    ".KJJOTTTTGGGYTTJK.............",
    ".KJJOTTTTGGGYTTTJK............",
    ".KJJOOTTOTGGGYTTJJK...........",
    ".KJJOOTTTOGGGGYTTJJK..........",
    ".KJJOOOTTOGGGGGYTTJJK.........",
    "..KJJOOTTTOGGGGGYTTJJK........",
    "..KJJOOOTTTOGGGGGYTOJJK.......",
    "...KJJOOTTTOGGGGOTTTJJK.......",
    "...KJJOOOTTTOGGOOTYTTJJK......",
    "....KJJOOTTTTOGTGTGYTTJK......",
    "....KJJOOTTTTOGGGGGYGTOJK.....",
    "...KJJOOOTTTTGOGGGGGYGTJJK....",
    "...KJJOOTTTTTGGOGGGGYGTTJK....",
    "..KJJOOOTTTTGGGOGGGGGYTTOJK...",
    "..KJJOOOTTOTTGGGOGGGGYTTOJJK..",
    ".KJJOOOOTTOOGGGGGOGYGGYTTOJK..",
    ".KJJOOOOTTTTGGGGGOTGGGYTTOJJK.",
    ".KJJJOOOTTTTGGGGGGOGGGTTTOOJK.",
    "..KJJOOOTTTTGGGGGGOGTTTTTIIJJK",
    "..KJJJOOTTTGGGGGGGTTTTTIIOOOJK",
    "..KJJJOOTTTGGGGTTTTTIIIOJJOOJK",
    "...KJJOTTTTGGTTTTTIIOOJJOOJJK.",
    "...KJOOTTTTTTTTIIIOJJJOOJJJJK.",
    "...KJOOTTTTTTIIOJJJOOJJJJJKK..",
    "..KJJOOTTTIIIOJJOOOJJJJJKK....",
    "..KJOOOTIIOJJJOOOJJJJJKK......",
    "..KJOOIIJJJOOOJJJJJJKK........",
    ".KJOOOJJOOOOJJJJJJKK..........",
    ".KJOJJOOOJJJJJJKKK............",
    ".KJJOOOJJJJJJKK...............",
    "KJJJJJJJJJJKK.................",
    "KJJJJJJJJKK...................",
    ".KKJJJJKK.....................",
    "...KKKK......................."
  ] };
  const pea = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKLLUKK...",
    "..KLLLLLUUK..",
    ".KLWWLLLUUNK.",
    ".KLWWLLLUUNK.",
    "KULLLLLUUUNVK",
    "KULLLLUUUNNVK",
    "KUUUUUUUUNNVK",
    ".KUUUUUNNNVK.",
    ".KNNNNNNNVVK.",
    "..KNNNNVVVK..",
    "...KKVVVKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+29)%64,split=pulse(k,8,17,46,60);
    const f=Math.max(0,Math.min(1,(k-16)/26)),x=Math.round(5*split);
    paint(sauce,-1,-3);
    if(split>0)paint(inside);
    turn(left,28,37,-.11*split*180/Math.PI,-x,0,true);
    turn(right,31,37,.11*split*180/Math.PI,x,0,true);
    if(k>=16&&k<52){
      const hop=Math.abs(Math.sin(f*Math.PI*2))*(1-f)*9;
      const size=Math.min(1,(52-k)/6);
      stretch(pea,0,0,size,size,30+Math.round(f*17),35+Math.round(14*Math.min(1,f*2)-hop));
    }
    return canvas;
  };
})();
return samosa_iso;
},
function(){
const lumberyard_iso = (() => {
  // 丸太の製材所　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const shed = { x: 1, y: -1, rows: [
    "....................KKKK.....................................",
    "..................KKKKKKKKK..................................",
    "...............KKKKKDAAAKKKKK................................",
    ".............KKKKKDAASSSAAAKKKKK.............................",
    "..........KKKKKDDAASSSSSSSSAAKKKKKK..........................",
    ".......KKKKKKDSAASSSSSSSSSSBBAAAKKKKKK.......................",
    ".....KKKKKDDAAASSSSSSSSSSBBSSSSSAAAKKKKK.....................",
    "...KKKKDDSAASSSSSSSSSSSBBSSSSSSSSSSAAAKKKKK..................",
    "..KKKDDSAASSSSSSSSSSSBBSSSSSSSSSSSSSBBAAKKKKKK...............",
    ".KKDDSAASSSSSSSSSSBBBSSSSSSSSSSSSSBBSSSSAAAKKKKKK............",
    ".KKBCCSSSSSSSSSSBBSSSSSSSSSSSSSSBBSSSSSSSSSAAAKKKKKK.........",
    ".KKBBBCCSSSSSSBBSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSBAAKKKKK.......",
    ".KKBBBBBCCCSBBSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSBBSSSAAAKKKKK....",
    ".KKBBBBBBBBBCCSSSSSSSSSSSSBBSSSSSSSSSSSSSSBBSSSSSSSSAAKKKKK..",
    ".KKDDBBBBBBBBBCCSSSSSSSSBBSSSSSSSSSSSSSSBBSSSSSSSSSSSSAAAKKK.",
    ".KKDDDDDBBBBBBBBCCCSSSBBSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSACKK",
    "..KKKDDDDDBBBBBBBBBCBBSSSSSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSCCDKK",
    "...KKKKKDDDDDBBBBBBBBBCCSSSSSSSSSSBBSSSSSSSSSSSSSSSSSSCCDDDKK",
    ".....KKHKKKDDDDDBBBBBBBBCCCSSSSSBBSSSSSSSSSSSSSSSSSSCCDDDDDKK",
    "......KHJJJKKKDDDDBBBBBBBBBCCCBBSSSSSSSSSSSSSSSSSSCCDDDDDDDKK",
    "......KHJJJHJJKKKDDDDBBBBBBBBBCCSSSSSSSSSSSSSSSSCCDDDDDDAADKK",
    "......KHOOJHJJJHJKKKDDDDBBBBBBBBCCCSSSSSSSSSSSCCDDDDDDAADDDKK",
    "......KHJJOOJJJHJJJJKKDDDDDBBBBBBBBCCCSSSSSSCCDDDDDDAADDDKKK.",
    "......KHHHjjOOJHJJJHJJKKKDDDDBBBBBBBBBCCSSCCDDDDDDAADDDKKKK..",
    "......KHJOHHjjOOOJJHJJJJJKKKDDDDBBBBBBBBCCDDDDDDAADDKKKHK....",
    "......KHJOjjHHjjJOOHJJJHJJJJKKKDDDDBBBBBBBDDDDAADDKKHHHHK....",
    "......KHJOjjjjHHHjjOOOJHJJJJJJJKKKDDDBBBBBDDAADDKKHHHHHHK....",
    "......KJJOjjjjjjjHHjjJOOJJJHJJJJJJKKKDDDBBAADKKKHHHJHOOHK....",
    "......KJJOjjjjjjjjjHHHjHOOJHJJJJJJJJJKKKDDDKKHHHHHHOOHHHK....",
    "......KJJOjjjjjjjjjjjjHHjjOOOJJHJJJJJJJOKKKHHHHHHOOJHHHHK....",
    "......KJJOjjjjjjjjjjjjjjHHjjJOOHJJJJJJJJHHHOHHHOOHHHHHHHK....",
    "......KJJOjjjjKKjjjjjjjjjjHHHjjOOOJHJJJJHHHOHOOHHHHJHHHHK....",
    "......KJJOjjKKBBKKKKjjjjjjjjjHHjjJOOJJJJHHHOOHHHHHHJHHHHK....",
    "......KJJOKKBBBBBBBBKKKKjjjjjjjHHHjHOOJJHOOOHHHHHHHJHHHHK....",
    "......KJKKBBBBBBBBBBBBBBKKKKjjjjjjHHjJOOOHHHHHHHHHHJHHHHK....",
    "....KKKKBBBBBBBBBBBBBBBBBBBBKKKjjjjjHHJJHHHOHHHHHHHJHHHHK....",
    "..KKKKBBBBBBBBBBBBBBBBBBBBBBBBBKKKKjjJOHHHHOHHHHHHHJHHHHK....",
    ".KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKJHHHOHHHHHHHJJHHHK....",
    "KKSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKHOHHHHHHHJHHHHK....",
    "KKBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKHHHHHJHHHHK....",
    "KKBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKJJHHHHK....",
    "KKBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKHHK....",
    "KKBBBBBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK....",
    "KKBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    ".KKKBBBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBKK...",
    "..KKHJJJBBBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBBBBBBBSBKK...",
    "..KKHJJJHHHKBBBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBBBBBBBBBSSBBKK...",
    "..KKHJJJHHHKKKKKBBBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBBBSSBBBBKK...",
    "..KKHJJJHHHKjjjjKKKKBBBBBBBBBBBBBBBBBBBBSSSSBBBBSSBBBBBBKK...",
    "..KKHJJJHHHKKKjjjjHHKKKKBBBBBBBBBBBBBBBBBBBBSSSSBBBBBBBBKK...",
    "..KKHJJJHHHKK.KKjjjjHHHHKKKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKK....",
    "..KKHHHHHHHKK...KKjjjjHHHHHHKKKKBBBBBBBBBBBBBBBBBBBBBKKJK....",
    "...KKKKKKKKK......KKjjjjHHHHHHHHKKKKBBBBBBBBBBBBBBBKKJJJK....",
    "....KKKKKKK.........KKjjjjHHHHHHHHHHKKKKBBBBBBBBBHKJJJJJK....",
    "......................KKjjjjHHHHHHHHHHHHKKKHBBBHHHKJJJJjK....",
    "........................KKjjjjHHHHHHHHHHHOKHJJJHHHKJJjjjK....",
    "..........................KKjjjjHHHHHHHHHOKHJJJHHHKjjjjK.....",
    "............................KKjjjjHHHHHHHOKHJJJHHHKjjKK......",
    "..............................KKjjjjHHHHHOKHJJJHHHKKK........",
    "................................KKjjjjHHHOKHJJJHHHKK.........",
    "..................................KKjjjjHOKHHHHHHHKK.........",
    "....................................KKjjjjjKKKKKKKK..........",
    "......................................KKjjjKKKKKKK...........",
    "........................................KKK.................."
  ] };
  const log = { x: -2, y: 25, rows: [
    "......KK.........................",
    "...KKKTJKKKK.....................",
    "..KIIIIITTJJKKKK.................",
    ".KIIIIIIITTTJJJJKKKK.............",
    "KIIIIOOOIITITTTTJJJJKKKK.........",
    "KIIIOTOOOITTIIIITTTTJJJJKKK......",
    "KIIITTTOOITTIIIIIIIITTTTJJJKKK...",
    "KIIITTHOOITTIIIIIIIIIIIITTTJJJK..",
    "KIIITTTOOITTOOOIIIIIIIIIIIITOJJK.",
    "KTIIOTOOOTTTIIIOOOOIIIIIIIIITJJK.",
    ".KTIIOOOTTTTTTIIIIIOOOOOOOIITOJHK",
    ".KTTTTTTTTTOOOTTTTIIIIIIIIIITOJJK",
    "..KTTTTTTTOOOOOOOOTTTTIIIIITOOJHK",
    "...KKKTHHHHHJJOOOOOOOOTTTTTOOJJHK",
    "......KKKKHHHHHHJJOOOOOOOOOOOJJHK",
    "..........KKKKHHHHHHJJOOOOOJJJHK.",
    "..............KKKKHHHHHHJJJHHHHK.",
    "..................KKKKHHHHHHHKK..",
    "......................KKKKKKK...."
  ] };
  const saw = { x: 13, y: 22, rows: [
    "...............K...............",
    ".........K....KSK....K.........",
    "........KSK..KSSK..KKSK........",
    "........KSSKKKSSSKKSSSK........",
    "........KSSKCCCCCCCSSSK........",
    "....K..KSSWWWCCCCCCCAKKKKKK....",
    "...KSKKKWWWCCCCCCCCCCAASSSSK...",
    "...KSSSWWWCCCCCCCACCCCAASSK....",
    "....KSCWCCCCCCCCCAAACCAASK.....",
    "....KSWCCCCCCCCCCAAAAAAAAK.....",
    "....KCWWCCCCCCCCAAAAAAAAASKK...",
    ".KKKKCWWACCCCYYYGGAAAAAAASSSKK.",
    "KSSSCCWWAAACYYYYYGGAAAAAASBSSSK",
    ".KSSCCWAAAAYYYAABGGOAAAASSBSKK.",
    "..KSCCCAAAAYYAAAABGOAAAASSBK...",
    "...KCCCAAAAGYAAABDOOAAAASSBK...",
    "...KCCCAAAAGGBBBBDOHAAAASSBSK..",
    ".KKKACCAAAAOGGDDDOHHSSAASBBSSK.",
    "KSSSAACCAAAAOOOOOHHSSSSSSBBSSSK",
    ".KSSSAACAAAAAHHHHHSSSSSSBBKKKK.",
    "..KKSAAAAAAAAAAAASSSSSSBBBK....",
    "....KKAAAAAAAAAAAASSSSBBBSK....",
    ".....KSSAAAAAAAAAASSSBBBBSSK...",
    "....KSSSSSSSSAAAAASSSBBBSSSK...",
    "...KSSSSSSSSSSSSSBBSBBBKKSSK...",
    "....KKKKKKBBBBBBBBBBBSSK.KK....",
    ".........KSSBBBBBBBKSSSK.......",
    "........KSSSSKKSSKK.KSK........",
    "........KSSKK.KSSK..KSK........",
    ".........KK...KSK....K.........",
    "...............K..............."
  ] };
  const rail = { x: 1, y: 37, rows: [
    ".KK...................................................",
    "KAAKKKK...............................................",
    "KSSAAAAKKKK...........................................",
    "KBBSSSSAAAAKKKK.......................................",
    "KDDBCCBSSSSAAAAKKKK...................................",
    "KDDDCCDBBBBSSSSAAAAKKKK...............................",
    "KDDDDDDDDDDCCBBSSSSAAAAKKKK...........................",
    ".KKDDDDDDDDCCDDBBBCCSSSAAAAKKKK.......................",
    "...KKKKDDDDDDDDDDDCCBBBSSSSAAAAKKKK...................",
    ".......KKKKDDDDDDDDDDDDBBCCSSSSAAAAKKKK...............",
    "...........KKKKDDDDDDDDDDCCBBBBSSSSAAAAKKKK...........",
    "...............KKKKDDDDDDDDDDDDBCCBSSSSAAAAKKKK.......",
    "...................KKKKDDDDDDDDDCCDBBBBSSSSAAAAKKKK...",
    ".......................KKKKDDDDDDDDDDDDCCBBSSSSAAAAKK.",
    "...........................KKKKDDDDDDDDCCDDBBBCCSSSAAK",
    "...............................KKKKDDDDDDDDDDDCCBBBSSK",
    "...................................KKKKDDDDDDDDDDDDBBK",
    ".......................................KKKKDDDDDDDDDDK",
    "...........................................KKKKDDDDDDK",
    "...............................................KKKKDDK",
    "...................................................KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stroke(x, y, u, v, width, color) {
    const count = Math.max(1, Math.abs(x-u), Math.abs(y-v));
    const half = Math.floor(width/2);
    for (let k = 0; k <= count; k++) {
      const left = Math.round(x+(u-x)*k/count)-half;
      const top = Math.round(y+(v-y)*k/count)-half;
      for (let j = 0; j < width; j++) {
        for (let i = 0; i < width; i++) dot(left+i, top+j, color);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const cut=pulse(t,4,34,40,54);
    paint(shed);
    paint(log,Math.round(8*cut),Math.round(2*cut));
    if(cut>.28){
      const x=31+Math.round(30*(cut-.28)),y=40+Math.round((x-31)/4);
      stroke(31,40,x,y,6,"H");
      stroke(31,39,x,y-1,4,"T");
      stroke(31,38,x,y-2,1,"I");
    }
    turn(saw,28,37,t*180/7,0,0,true);
    paint(rail);
    if(t>9&&t<39)for(let i=0;i<4;i++){
      const k=(t+i*3)%12,x=21-k,y=35-Math.round(Math.sin(k*Math.PI/12)*(9+i*2));
      stroke(x,y,x+1,y+i%2,2,"T");
      dot(x,y,"Y");
    }
    return canvas;
  };
})();
return lumberyard_iso;
},
function(){
const balloonflower_iso = (() => {
  // 星のキキョウ　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff", f: "#49266a"
  };
  const bough = { x: 0, y: 16, rows: [
    ".......................................KKK................",
    "......................................KUNNK...............",
    ".....................................KUUUNVK..............",
    ".....................................KUUUNVK..............",
    "....................................KUUUNNVK..............",
    "...............K....................KUUUNVVK..............",
    "..............KNK..................KUUUNNVK...............",
    ".............KUNNK.................KUUUNVVK...............",
    "............KVVUNNK................KUUUNVK................",
    ".............KVUNNVK..............KUUUNNVK................",
    ".............KVVUNNK..............KUUUNVVK................",
    "..............KVUNNVK.............KUUUNVK.................",
    "..............KVVUNNK............KUUUNNVK.................",
    "...............KVVUNNK...........KUUUNVVK.................",
    "................KVUNNVK.........KUUUNNVK..................",
    "................KVVUNNK.........KUUUNVVK..................",
    ".................KVUNNVK........KUUUNVK...................",
    ".................KVVUNNK.......KUUUNNVK................KK.",
    "..................KVVUNNK......KUUUNVVK............KKKKVVK",
    "...................KVUNNVK.....KUUUNVK.........KKKKVVVVVK.",
    "...................KVVUNNK....KUUUNNVK.....KKKKVVVVVUUVVK.",
    "....................KVUNNVK...KUUUNVVK.KKKKVVVVVNUUUUVVK..",
    ".KKKKKKKKKKKKK......KVVUNNK..KUUUNNVKKKVVVVVNNUUULLNNVVK..",
    "KVVVVVVVVVVVVVKK.....KVUNNVK.KUUUNVVKVVVNNUUUUULLUNNVVK...",
    ".KVNUUUNNNVVVVVVKK...KVVUNNKKUUUNNVKVVNUUUUUULLUUNNVVK....",
    "..KVNNLLUUUUUNNNNVKK..KVVUNNKUUUNVVVVUUUUUULLUUNNNNVVK....",
    "...KVNNNLLLUUUUUNNVVKK.KVUNNVUUNNVVVUUUUULLUUNNNNNVVK.....",
    "....KVNNNNNLLLUUUNNVVVKKVVUNNUUNVVVUUUULLUUNNNNNNVVK......",
    ".....KVNNNNNNULLUUNNNVVVKVUNNVNNVVVVVVLUUNNNNNNNNVVK......",
    "......KVVNNNNNNULUUNNNVVVVVUNNVVVVVVVVVVNNNNNNNNVVK.......",
    ".......KVVNNNNNNNLLUUNNVVVVVNVVVVVVUVVVVVNNNNNNVVVK.......",
    "........KVVNNNNNNNNLUUNVVVVVVVVUVVVVUUVVVVNNNVVVVK........",
    ".........KVVNNNNNNNNLUUNVVVUVVULNVVVVVUUVVVVVVVKK.........",
    "..........KVVVNNNNNNNLLUVVVUVNNNNNVVVVVVUVVVVKK...........",
    "...........KVVVVVVNNNNNLUVVVVVVVVVNVVVVVVUUVVVVK..........",
    "............KVVVVVVVVVNNLVVVVVVVVVVVVVVVVVVUUVVVK.........",
    ".............KVVVVVVVVVVVVVVVKKKKKKVVVVVVVVVVUUVVKK.......",
    "..............KKKKKKKVVVVVVVVK.....KKKVVVVVVVVVUVVVK......",
    ".....................KUUUNNVK.........KVVVVVVVVVVVVVK.....",
    ".....................KUUUNVVK..........KKKKKKKKKKKKK......",
    "....................KUUUNNVK..............................",
    "....................KUUUNVVK..............................",
    "...................KUUUNNVK...............................",
    "...................KVUNNVVK...............................",
    "...................KVVVVVK................................",
    "....................KVVVK.................................",
    ".....................KKK.................................."
  ] };
  const violet = { x: -2, y: 8, rows: [
    ".....................K..................",
    "....................KfK.................",
    "...................KfgfK................",
    ".................KKfghgfK...............",
    "................KffghhgffK..............",
    "...............KffghhWhgffK.............",
    "..............KffghhWihggffK............",
    "........KKK..KffghhiWihggfffK...........",
    "......KKfffKKfffghiWiihhggffK...........",
    "....KKffffffffffgiiWiihhggffKK..........",
    "..KKfffffffffffffiiWiihhggffffKK........",
    ".KfffffgggggffffffiiWihhggffffffK.......",
    "KfghhhhhhhhggggfffiiWihffffggggffKK.....",
    ".KfghWihhhhhhggggffiWifggggghhhggffKK...",
    ".KfghhWWiiihhhhgYYYYYOOghhhhiihhhggffK..",
    "..KfghhiWWiiiihYYFFFFYOOhhiiiiiiihhggfK.",
    "..KffhhiiiWWWiYYFFFWFYYOgiiiiWWWWWWhhgfK",
    "...KfghhiiiiiOYFFFWFWYGGgfWWWiiiihhhgfK.",
    "...KffhhhhhiiOYYFFFWYYGOgfiiiiihhhhgfK..",
    "....KffghhhhhOYYYYYYYGGOgfiihhhhhggffK..",
    "....KffffgghhOOOGYYGGGOggffhhhhhggffK...",
    ".....KfffffgggOOOGGGOOggffgfhhgggffK....",
    "......KfffffffggOOgOgggffhhgffffffK.....",
    ".....KffffghfffggggggfffhhhgffffKK......",
    ".....KfffghhiiWifffffffiihhhgfKK........",
    "....KfffghhiiWiiihhgffiWiiihgffK........",
    "....KfffghhiiWiihhhgfhhWiiiihgffK.......",
    "....KffghhiiWiiihhgffhhiWiiihgffK.......",
    "....KffghiWWiiihhgffghhhiWiihgffK.......",
    "....KffgWWiihhhhgfffgghhiWiihgfK........",
    "....KffhhhhhhhhgfffffghhhiWhhgfK........",
    "....KfghhhhggggfffKffgghhiWhgffK........",
    "....KfgggggffffffK.KfffgghWhgffK........",
    ".....KffffffKKKKK...KffffgghgfK.........",
    "......KKKKKK.........KKffffggfK.........",
    ".......................KKKKffK..........",
    "...........................KK..........."
  ] };
  const bud = { x: 28, y: 3, rows: [
    "..............K.............",
    "............KKaKK...........",
    "..........KKaacbaK..........",
    "........KKaaccbaaaK.........",
    ".......KaadcccbcaccKK.......",
    "......KaddcccbcccacccK......",
    ".....KadccccbccccaccccK.....",
    "....KadcccncbcccccacccbK....",
    "...KadccnnbbcccdddcacccbK...",
    "...KccnnbbbcdcddddcacccbbK..",
    "..KccnbbccbcdcddddcacccbbK..",
    ".KabbcccccbcdcdddccacccbbaK.",
    "KaacdcccccbcdddddccacccbbaK.",
    "KaacddccccbcddddccccacbbbaK.",
    "KaacdddcccbddddcccccacbbbaaK",
    ".KaccddccbcdddccccccabbbbaaK",
    ".KacccddcbcdccccccccabbbaaK.",
    ".KaccccccbcdccccccccabbbaaK.",
    ".KaccccccbcdccccccbbabbaaaK.",
    "..KbcccccbccdccccbbabbbaaaK.",
    "..KabccccbccdccbbbbabbaaaK..",
    "..KabbbcccbccdbbbbbabaaaaK..",
    "...KabbbbbbbbdbbbbaaaaaaK...",
    "....KabbbbbbbbbbbbaaaaaK....",
    ".....KKbbbbbbbbbaaaaaaK.....",
    ".......KaaaabaaaaaaaaK......",
    "........KaaaabaaaaaKK.......",
    ".........KKaaaaaaKK.........",
    "...........KKKKKK..........."
  ] };
  const lobe0 = { x: -6, y: -18, rows: [
    "........a......",
    ".......aba.....",
    "......abcba....",
    "....aabccbaa...",
    "...aabccncbaa..",
    "..aabccdncbbaa.",
    ".aabccdndcbbaaa",
    "aaabcddndccbbaa",
    "aaabddnddccbbaa",
    "aaabddnddccbbaa",
    "aabcddnddccbbaa",
    ".abccddndccbaaa",
    ".abccddndccbaaa",
    ".abbcddndcbbaaa",
    ".aabcdddccbbaa.",
    "..aabcddcbbaa..",
    "...aacdcbaa....",
    "....aadcaa.....",
    ".....acaa......",
    "......a........"
  ] };
  const lobe1 = { x: -1, y: -8, rows: [
    "..........aaa........",
    "......aaaaabbaa......",
    "....aaabbbcccbbaa....",
    "...aabcccccccccbbaa..",
    "..aabcccccdddccccbba.",
    "..aaccccdddnnnnnnccba",
    ".aacccddnnnddddcccba.",
    ".accddnndddddcccbba..",
    "acddddddddcccccbbaa..",
    ".aaccccccccccbbbaa...",
    "..aaabbccccbbbbaa....",
    "....aaabbbbaaaaa.....",
    ".....aaaaaaaaa.......",
    "......aaaaaa.........",
    "........aa..........."
  ] };
  const lobe2 = { x: -3, y: -1, rows: [
    "...aaa..........",
    "..acaaaaaa......",
    "..adccbaaaa.....",
    "..addcccbbba....",
    ".aacddccccbba...",
    ".abbdnddcccbaa..",
    ".abbcdnddccbbaa.",
    ".abbcddnddccbaaa",
    "aaabccdndddcbbaa",
    "aaabbccdnddccbaa",
    ".aaabcccdndccba.",
    "..aabbccdndccba.",
    "..aaabbccdnccba.",
    "...aabbbccncbaa.",
    "....aaabbbccba..",
    ".....aaaabbcba..",
    ".......aaaabba..",
    "...........aa..."
  ] };
  const lobe3 = { x: -14, y: -1, rows: [
    "......aaaaaaaaa..",
    ".....aaaaaaaacca.",
    "....aaaabbbccdca.",
    "...aaaabbccdddca.",
    "...aaabccddndccaa",
    "..aaabccddnddcbaa",
    ".aaabccddnddccbaa",
    "aaabcccddnddccbaa",
    "aaabccddnddcccba.",
    "aaaccddndddccba..",
    ".aaccnndddccbaa..",
    ".abcnddccccaaa...",
    ".accccccccaaa....",
    ".accccaaaaaa.....",
    "..aaaaa.........."
  ] };
  const lobe4 = { x: -17, y: -10, rows: [
    "......aaaaa........",
    "...aaaaaaaaaaaa....",
    ".aaaabbbbaaaaaaa...",
    "abcccccccbbaaaaa...",
    "aacndccccccbbaaaa..",
    ".abcnndddccccbbaa..",
    ".aaccdnnndddccbaaa.",
    "..accddddnnddccbaa.",
    "..aaccdddddnnddcaa.",
    "..aacccdddddddddcaa",
    "...aabccccccdddddca",
    "...aaaabbcccccbaaa.",
    "....aaaaabbbaaaaa..",
    "......aaaaaaaaa....",
    "..........aaa......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const f=pulse(t,7,29,44,63);
    paint(bough);
    paint(violet);
    if(f<.9)stretch(bud,42,17,1-.54*f,1-.5*f);
    const petals=[lobe0,lobe1,lobe2,lobe3,lobe4];
    if(f>0)for(let j=0;j<5;j++){
      const size=Math.min(1,.18+Math.max(0,1.2*f-j*.09));
      stretch(petals[j],0,0,size,size,42,17);
    }
    if(f>.42){
      disc("b",42,17,5);
      disc("n",42,17,3);
      disc("G",42,17,2);
      star(41,16,1,"F");
    }
    return canvas;
  };
})();
return balloonflower_iso;
},
function(){
const bunsen_iso = (() => {
  // 実験のガスバーナー　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", o: "#ff6b22",
    X: "#3bd7bf", d: "#64ceff", F: "#fff2ce", J: "#aa5128"
  };
  const burner = { x: -1, y: 16, rows: [
    "................KKKKK............................................",
    ".............KKKKKKKKKKK.........................................",
    "............KKKKCCCCCKKKK........................................",
    "...........KKCCCDDDDDCCCKK.......................................",
    "..........KKCDDDDDDDDDDDCKK......................................",
    ".........KKCCDDDDDDDDDDDCCKK.....................................",
    "..........KKCDDDDDDDDDDDCKK......................................",
    "..........KKSCCCDDDDDCCCBKK......................................",
    "..........KKSAWWCCCCCSSBBKK......................................",
    "..........KKSAWWWAAAASSBBKK......................................",
    "..........KKSAWWWAAAASSBBKK......................................",
    "..........KKSAWWWAAAASSBBKK......................................",
    "..........KKSAWWWAAAASSBBKK......................................",
    "..........KKSAWWWAAAASSBBKK......................................",
    "..........KKSAWWWAAAKSSBBKK......................................",
    "..........KKSAWWWAAKKKSBBKK......................................",
    "..........KKSAWWWAAKKKSBBKK......................................",
    "..........KKSAWWWAAKKKSBBKK.............KKK......................",
    ".........KWKSAWWWAAKKKSBBKWK.....KKKKKKKKKKKKKK..................",
    "........KWWKSAWWWAAKKKSBBKWWKKKKKKKKKKKKEEEKKKKKK................",
    "........KAAKSAWWWAAAKSSBBKAAKKKKKYYYOOKKPPPEEEEKKKK..............",
    "........KAAKSAWWWAAAASSYYYGGKYYYJYYYYOOHKPPPPPPEEKKK.............",
    "........KSAKBAAAAAAAAYYYYYYGGOYJJJYYYYOOKPPPPPPPPEEKK............",
    ".......KKSAKBSSSSAAAYYYYYYYYGGOJJJYYYGOOHKPPPPPPPPEEKK...........",
    "......KBBSAAKSSSSSSSYYYYYYYGGGOJJJYYGGOOHKRRRPPPPPPEEKK..........",
    "....KKBBBSAACKKKKSSGYYYYYYYGGGOHJJJGGOOHHKRRRRRPPPPPEEKKKKKK.....",
    "...KDBBBBSAACAAAAKKGYYYYYYGGGGOHJJJOOOHHKMMEERRRPPPPREMKKKKKKK...",
    "..KDBBBBBSAACAAAAKHGYYYYYGGGGOOHJJJHHHHHKMMMMMMRRPPPPEEEEEEEKKK..",
    ".KADBBBBBSAACAAAAKHGGGGGGGGGOOOHHJHHHHKKKKKKKMMMRPPPPPPPPPPPEEKK.",
    "KADDBBBBBSAACAAAAAKOGGGGGGGOOOHHHHHKKKKKKKKKKKKMRRPPPPPPPPPPREMKK",
    "KADDDBBBBBAACAAAAAKHOGGGGOOOOHHKKKKAKK.......KKKMRRPPPPPPPPPREEKK",
    "KSDDDDBBBBBACAAAAAAKOOOOOOOOHHHDDDDSK.........KKMMRRRRRRRRRRREMKK",
    "KSSDDDDBBBBSSSAAAAAAAHOOOHHHHHDDDDSSK..........KKMMRRRRRRRRREEMKK",
    "KSSDDDDDDBBSSSSSSSSSSBBHHHHHDDDDDDSSK...........KKMMMEEEEEEEMMMKK",
    "KBSSDDDDDDDDDDSSSSSSSBBDDDDDDDDDDSSqK............KKMMMMMMMMMMMKK.",
    "KBBSSSDDDDDDDDDDDDDDDDDDDDDDDDDSSSqqK.............KKKKKKKKKKKKK..",
    "KBBSSSSSDDDDDDDDDDDDDDDDDDDDDSSSSDqqK..............KKKKKKKKKKK...",
    "KBBSSSSSSSSSDDDDDDDDDDDDDSSSSSSDDDqqK............................",
    "KDBSSSSSSSSSSSSSSSSSSSSSSSSSSBDDDDqqK............................",
    "KDDSSSSSSSSSSSSSSSSSSSSSSBBBBBDDDDqqK............................",
    ".KDDSSSSSSSSSSSSSSSSSSSSBBBBBBDDDqqK.............................",
    "..KDBBSSSSSSSSSSSSSSSSSSBBBBBBDqqqK..............................",
    "...KBBBBSSSSSSSSSSSSSSSSBBBBBqqqqK...............................",
    "....KKBBBBBBSSSSSSSSSSSSBDDDDqqKK................................",
    "......KKBBBBBBBBBBBBBBBBDDDDDKK..................................",
    "........KKKKBBBBBBBBBBBBDKKKK....................................",
    "............KKKKKKKKKKKKK........................................"
  ] };
  const tap = { x: 20, y: 36, rows: [
    "..MMM....",
    ".MEEEM...",
    "MMREEMM..",
    "MMPEEEM..",
    "MMPREEMM.",
    "MMMFFEMM.",
    ".MMFFEMM.",
    ".MMPEEEM.",
    ".MMPREEMM",
    ".MMMPEEMM",
    "..MMPEEMM",
    "..MMEEEMM",
    "..MMMMMMM",
    "...MMMMM.",
    "....MMM.."
  ] };
  const warm = { x: 10, y: 8, rows: [
    "......H.......",
    ".....HoH......",
    ".....HooHH....",
    "....HoooooH...",
    "....HooGoooH..",
    ".H..HooGGoooH.",
    "HoHHHooYGoooH.",
    "HooooooYGGooH.",
    "HoooooYYYGoooH",
    ".HooooYYYGGooH",
    ".HoGGGYYYYGooH",
    ".HooGGYYYYGoH.",
    ".HooGYYYYGooH.",
    "..HooYYGGGoH..",
    "...HHoooHHH...",
    ".....HHH......"
  ] };
  const hot = { x: 9, y: -2, rows: [
    "........a........",
    ".......aba.......",
    ".......abba......",
    "......abcba......",
    "......abcbba.....",
    ".....abcccba.....",
    ".....abcccbba....",
    ".....abccccba....",
    "....abbcdccba....",
    "....abccdccba....",
    "...abbcdddcca....",
    "...abbcdddccba...",
    "...abccdWdccba...",
    "..abbcddWddcba...",
    "..abbcddWWdcca...",
    "..abccdWWWddcba..",
    ".abbcddWWWddcba..",
    ".abbcddWWWWdcbba.",
    ".abbcddWXWWddcba.",
    "abbccddWXWWddcbba",
    "abbccdWWXXWWdcbba",
    ".abbcdWXXXWWcbba.",
    "..abcdWXXXXdcbba.",
    "..abbccXXXXcbba..",
    "...abbbbbWbbba...",
    "....aaabbbbaa....",
    ".......aaaa......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const flow=pulse(t,10,21,46,56),drift=Math.sin(t*Math.PI/4);
    paint(burner);
    turn(tap,24,43,flow*144);
    if(flow<.43)bend(warm,(j,y)=>(21-y)*.12*drift);
    else{
      const h=Math.round((1-flow)*12);
      const rows=Array.from({length:hot.rows.length-h},(_,i)=>hot.rows[Math.round(i*(hot.rows.length-1)/(hot.rows.length-1-h))]);
      bend({...hot,rows},(j,y)=>(21-y-h)*.06*Math.sin(j*.3+t*Math.PI/4),h);
    }
    return canvas;
  };
})();
return bunsen_iso;
},
function(){
const cursebreak_iso = (() => {
  // 呪いを解く　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", f: "#49266a"
  };
  const swirl = { x: 2, y: 3, rows: [
    "............K.............KKKKKKK.........................",
    "...........KfK.........KKKhhhhgggKKKKK....................",
    "..........KfffK.....KKKghhhiiiiiiiihggKKK.................",
    ".........KfKfK....KKghhhhiihhhhhhhhiiiihgKK...............",
    ".......KKfffK....KgghhhhhhhghghhhhhhhhhiihgK..............",
    "......KfgffK....KfgghhhhhghgghggggghhhhhhhhgK.............",
    "......KfffK...KKgggghhhghhggggggggggggghhhhhgK............",
    "......KgffK..KfggggggghggggggggggfffgggggghghgK...........",
    ".....KgggK..KfgggggggggggggggfffffffffffggghhhgKK.........",
    ".....KggfK.KffgggggggggggggfffffKKKKfffffffghggggK........",
    "....KgggfK.KffgggggggggggffffKKK....KKKKKfffgggggfK.......",
    "...KgggfK..KffgggggggggffffKK............KKfffgggggK......",
    "...KgggfK..KffgggggggggffKK................KffffgggK......",
    "..KfgggfK..KfffgggggggffK...................KKffggggK.....",
    "..KgggfK...KffffgggggffK......................KKffgggK....",
    ".KfgggfK...KfffffffffffK........................KffggK....",
    ".KhgggfK....KfffffffffK..........................KfgggK...",
    ".KfhggfK.....KfffffffK............................KfgfK...",
    ".KhgggfK......KKKKKKK....................KKKKKKK..KfffK...",
    "KhhhgffK................................KfffffffK..KfgfK..",
    "KghiggK................................KfffffffffK.KfffK..",
    "KfgigggK..............................KffffgggggffKKfffK..",
    "KfhihggK..............................KfffgggggggfK.KfffK.",
    "KfgigggfK.............................KffgggggggggK..KfK..",
    "KfhigggfK.............................KffgggggggggfK..KfK.",
    "KfgigggfK.............................KffgggggggggfK.KfffK",
    "KfhgiggfK.............................KffgggggggggfK..KfK.",
    "KfhhigggK.............................KffgghhhggggfK...K..",
    "KfgggiggfK.............................KfghhhhhgggfK......",
    "KffggigggK.............................KfghhhhggggfK......",
    ".KfgggiggfK............................KfghhhhhgggfK......",
    ".KfgggiggggKK..........................KffhhhhgggffK......",
    ".KffgggiigggfK..........................KfhhihhggfK.......",
    "..KfgggggigggKK.........................KfhhighggfK.......",
    "..KfgggggigggggKK.......................KhhihhgggfK.......",
    "..KffggggggggggggKKKK...................KhhighgggfK.......",
    "...KffgggggggggggggggKKK...............KfhihgggggfK.......",
    "....KffgggggggggggggggffK..............KhhihhgggffK.......",
    ".....KfggggggggggggggggffK............KfhihggggffK........",
    ".....KffgggggggggggggggfffK...........KfhihggggfK.........",
    "......KfffgggggggggggggfffK...........KhihggggffK.........",
    ".......KfffggggggggggggfffK..........KfhihgggffK..........",
    "........KfffgggggggggggfffK.........KKhihggggfK...........",
    ".........KffffggggggggffffK........KhiighgggffK...........",
    "..........KKffffgggggfffffK.......KKihhgggggfK............",
    "............KKffffffffffffK......KhihghggggffK............",
    "..............KffffffffffK.....KKhghhgggggffK.............",
    "...............KKfffffffK.....KhhhhghgggfffK..............",
    ".................KKKKKKK.....KhhhggggggfffK...............",
    "..............K.......K..KKKKgggggggggffKK................",
    ".............KfK.KKKKKgKKggggggggggffffK..................",
    "............KfffKffgfgggggggggggfffffKK...................",
    ".............KfKffffffgffggggfffffKKK.....................",
    "..............K.KfffffffffffffffKK........................",
    ".................KKKKKKKKKKfKKKK..........................",
    "...........................K.............................."
  ] };
  const skull = { x: 10, y: 6, rows: [
    "..............KKKKKKKKKKK..............",
    "............KKfffffffffffKK............",
    "..........KKffDDDDDDDDDDDffKK..........",
    "........KKffDBBBBBBBDDDDDDDffKK........",
    ".......KffBBBBBBSSSSBDDDDDDDDffK.......",
    "......KfDBBBSSSSBBBBBDDDDDDDDDDfK......",
    ".....KfBBBBSBBBBBBBBBDDDDDDDDDDDfK.....",
    "....KfDBBSSBBBBBBBBBDDDDDDDDDDDDDfK....",
    "...KfDBBSBBBBBBBBBBDDDDDDDDDDDDDDDfK...",
    "..KfDBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDfK..",
    "..KfDBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDfK..",
    ".KfDDBBBBBBBBBDDDDDDDDDDDDDDKKKDDDDDfK.",
    ".KfDBBBBDDDDDDDDDDDDDDDDDDKKKKKKKDDDfK.",
    "KfDDDBBDDDDKKKKKDDDDDDDDDKKKKKKKKKDDKfK",
    "KfDDDBBDDKKKKKKKKKDDDDDDDKKKgggKKKKDKfK",
    "KfDDDDBDDKKKKKKKKKKDDDDDKKKgiihggKKDKfK",
    "KfDDDDDDKKKKggggKKKKDDDDKKggihhggKKDKfK",
    "KfDDDDDDKKKgihhggKKKKDDDKKgggggggKKDKfK",
    "KfDDDDDDKKggiihgggKKKDDDKKgggggggKKDKfK",
    "KfDDDDDKKKgghhgggggKKDDDDKggggggKKKDKfK",
    "KfDDDDDKKKKggggggggKKDDDDDKKgggKKKKKKfK",
    "KfDDDDKKKKKKggggggKKDDDDDKKKKKKKKKKKKfK",
    ".KfDDDKKKKKKKggggKKKDDDDKKKKKKKKKKKKfK.",
    ".KfDDDKKKKKKKKKKKKKDDDDDKKKKKKKKKKKKfK.",
    "..KfDDKKKKKKKKKKKKKKKDDDDKKKKKKKKKKfK..",
    "..KfDKKKKKKKKKKKKKKKDDDDDKKKKKKKKKKfK..",
    "...KfKKKKKKKKKKKKKKKDDDDDDKKKKKKKKKfK..",
    "....KfDKKKKKKKKKKKKDDDDDDDSSSSKKKffK...",
    ".....KfDDKKKKKSSSSKKSSSSKKSSSSKKfKK....",
    "......KfKDKKKKSSSSKKSSSSKKSSSSKKfK.....",
    ".......KffKKKKSSSSKKSSSSKKBBBBKKfK.....",
    "........KfKKKKBBBBKKBBBBKKBBBBKfK......",
    "........KfKKKKBBBBKKBBBBKKBBBBKfK......",
    ".........KfKKKBBBBKKBBBBKKKKKKKfK......",
    "..........KfKKKKKKKKKKKKKKKKKKKfK......",
    "...........KfKKKKKKKKKKKKKKffffK.......",
    "............KfKKKKKffffffffKKKK........",
    ".............KfffffKKKKKKKK............",
    "..............KKKKK...................."
  ] };
  const left = { x: 15, y: 31, rows: [
    "..............K...",
    ".............KfK..",
    "...........KKhfK..",
    "..........KfhhfK..",
    ".........KhhhgfK..",
    ".......KKhhihfK...",
    "......KfhiihgfK...",
    ".....KfhiihhgfK...",
    "...KKfhiiihgffK...",
    "..KfhiiiihhgfffK..",
    ".KfhiiiihhgfffffK.",
    "KfhhhhhhhhgfffffK.",
    ".KffhggggggggffffK",
    "..KffhggggggggffK.",
    "...KffhgggggfffK..",
    "....KffhggfffKK...",
    ".....KffhggffK....",
    "......KfghgffK....",
    ".......KfghgffK...",
    ".......KffghffK...",
    "........KffggfK...",
    ".........KffgfK...",
    "..........KfffK...",
    "...........KfffK..",
    "............KffK..",
    ".............KfK..",
    "..............K..."
  ] };
  const right = { x: 26, y: 31, rows: [
    "...K.............",
    "..KfK............",
    "..KffK...........",
    "..KfhfKK.........",
    "..KfhiffK........",
    ".KfffhihfK.......",
    ".KfffhiihfK......",
    ".KfffhhiihfK.....",
    ".KffffhiiiifKK...",
    "..KfffhhiiiihfK..",
    "...KffhhiiiiihfK.",
    "...KfffhhhhiiihfK",
    "....KffhggggggfK.",
    "..KKffhhgggggfK..",
    ".KfffhhgggggfK...",
    "KfffhhhggggffK...",
    "KffhhhhgggffK....",
    "KffhhhggghfK.....",
    ".KfhhhgghfK......",
    ".KffhgghfK.......",
    ".KffhghfK........",
    ".KffhhfK.........",
    ".KffhffK.........",
    "..KfffK..........",
    "..KffK...........",
    "..KfK............",
    "...K............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function turn(part, cx, cy, degree, dx = 0, dy = 0, outline = false) {
    const theta = degree * Math.PI / 180;
    const c = Math.cos(theta), s = Math.sin(theta);
    const w = part.rows[0].length, h = part.rows.length;
    const x = part.x + (w-1)/2 - cx, y = part.y + (h-1)/2 - cy;
    const u = Math.round(c*x-s*y), v = Math.round(s*x+c*y);
    const rx = Math.ceil((Math.abs(c*w)+Math.abs(s*h))/2);
    const ry = Math.ceil((Math.abs(s*w)+Math.abs(c*h))/2);
    const sample = (a,b) => {
      const i = Math.round(c*a+s*b) + cx - part.x;
      const j = Math.round(c*b-s*a) + cy - part.y;
      return part.rows[j]?.[i] || ".";
    };
    const stride = rx*2+3, pixels = [];
    for (let b = -ry; b <= ry; b++) {
      for (let a = -rx; a <= rx; a++) {
        const color = sample(u+a,v+b);
        if (color !== "." && (!outline || color !== "K")) pixels[(b+ry+1)*stride+a+rx+1] = color;
      }
    }
    // 回転で生じる1ドットの突起やくぼみを整えてから外周を描きます。
    const solid = pixels.slice();
    if (outline) for (let k = stride; k < pixels.length+1; k++) {
      const neighbors = [pixels[k-1],pixels[k+1],pixels[k-stride],pixels[k+stride]].filter(Boolean);
      if (!pixels[k] && neighbors.length >= 3) solid[k] = neighbors[0];
      if (pixels[k] && neighbors.length<2) solid[k] = null;
    }
    for (let k = 0; k < (ry*2+3)*stride; k++) {
      let color = solid[k];
      if (!color && outline && (solid[k-1]||solid[k+1]||solid[k-stride]||solid[k+stride])) color = "K";
      if (color) dot(cx+u+k%stride-rx-1+dx, cy+v+Math.floor(k/stride)-ry-1+dy, color);
    }
  }
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  function star(x, y, s, color, core = "W") {
    for (let k = -s; k <= s; k++) {
      dot(x + k, y, color);
      dot(x, y + k, color);
    }
    if (s >= 2) for (const i of [-1, 1]) for (const j of [-1, 1]) dot(x+i, y+j, color);
    dot(x, y, core);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const breakApart=pulse(t,8,23,53,69),fade=pulse(t,29,40,53,64),y=Math.round(6*breakApart);
    turn(swirl,29,29,t*5,0,0,true);
    stretch(skull,29,24,1-fade,1-fade);
    turn(left,26,43,-.65*breakApart*180/Math.PI,-2*y,-y,true);
    turn(right,32,43,.65*breakApart*180/Math.PI,2*y,-y,true);
    if(t>=15&&t<44)for(let i=0;i<=Math.min(75,(t-15)*3);i++){
      const a=i*Math.PI/37.5,x=29+Math.round(22*Math.sin(a)),v=27-Math.round(22*Math.cos(a));
      disc("W",x,v,1);
      if(i===(t-15)*3)star(x,v,4,"Y");
    }
    if(fade)for(let i=0;i<10;i++){
      const a=i*Math.PI/5+.063*t,r=(10+8*(i%2))*fade;
      const x=29+Math.round(Math.cos(a)*r),v=27+Math.round(Math.sin(a)*r);
      disc("G",x,v,i%2+1);
      star(x,v,1,"Y");
    }
    return canvas;
  };
})();
return cursebreak_iso;
},
function(){
const offlineread_iso = (() => {
  // オフラインで読む　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#482333",
    n: "#257c51"
  };
  const right = { x: 26, y: 6, rows: [
    "...................KK......KK....",
    ".................KKKKK.KKKKFFKK..",
    "..............KKKKKaaKKFFWWWFjjK.",
    "............KKKKKaacaKWWWFFFFjjK.",
    "...........KKKaaacccaKFFFFFFFjjK.",
    "..........KKaaacccccaKFFFFFFFjjK.",
    ".........KFKacdcccccaKFFFFFFFjjK.",
    "........KFFKacdcccccaKFFFFFFFjjK.",
    "......KKFFWKacdcccccaKFFFFFFFjjK.",
    ".....KFFFWFKacdcccccaKFFFFFFFjjK.",
    "...KKFFWWFFKacdcccccaKFFFFFFFjjK.",
    "..KIFFWFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFWFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFHjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFTjK.",
    ".KIFFFFFFFFKacdcccccaKFFFFFFFTjK.",
    ".KIFFFFFFFFKacdcacccaKFFFFFFFTjjK",
    ".KIFFFFFFFFKacccaaacaKFFFFFFFTjjK",
    ".KIFFFFFFFFKaccaKaaaaKFFFFFFFTjjK",
    ".KIFFFFFFFFKaccaKKKaaKFFFFFFFTjjK",
    ".KIFFFFFFFFKacaKFFFKKFFFFFFFFTjjK",
    ".KIFFFFFFFFKaaKFFFFFFFFFFFFFFTjjK",
    ".KIFFFFFFFFKaaKFFFFFFFFFFFFFFTjjK",
    ".KIFFFFFFFFKaKFFFFFFFFFFFFFFFTHjK",
    ".KIFFFFFFFFFKFFFFFFFFFFFFFFFFTHjK",
    ".KIFFFFFFFFFFFFFFFFFFFFFFFFIITHjK",
    ".KIFFFFFFFFFFFFFFFFFFFFIIIIIITHjK",
    ".KIFFFFFFFFFFFFFFFFFIIIIIIIIITHjK",
    "KjIFFFFFFFFFFFFFIIIIIIIIIITTITHjK",
    "KjIFFFFFFFFFFFIIIIIIIIITTTITTTHjK",
    "KjIFFFFFFFFFIIIIIIIITTTIITTTTHHjK",
    "KjIFFFFFFFIIIIIIITTTIIITTTTHHHjjK",
    "KjIFFFFFFIIIIIITTIIIITTTTHHHjjjjK",
    "KjIFFFFIIIIIITTIIIITTTTHHHjjjjjjK",
    "KjIFFIIIIIITTIIIITTTTHHHjjjjjjjK.",
    "KjIFIIIIITTIIITTTTTHHHjjjjjjjKK..",
    "KjIIIIITTIIITTTTTHHHjjjjjjjKK....",
    "KjIIITTIIITTTTTHHHjjjjjjjKK......",
    "KjIITIIITTTTTHHHjjjjjjjKK........",
    "KjIIIITTTTTHHHjjjjjjjKK..........",
    "KjIITTTTTHHHjjjjjjjKK............",
    "KjjTTTTHHHjjjjjjjKK..............",
    "KjjTTHHHjjjjjjjKK................",
    "KjjHHHjjjjjjjKK..................",
    "KjjHjjjjjjjKK....................",
    ".KjjjjjjjKK......................",
    "..KKjjjKK........................",
    "....KKK.........................."
  ] };
  const left = { x: -2, y: 6, rows: [
    "....KK...........................",
    "..KKFFKKKK.......................",
    ".KjjFWWWFFKKKK...................",
    ".KjjFWFFWWWWFFKKKK...............",
    ".KjjFWFFFFFFWWWWWFKKK............",
    ".KjjFWFFFFFFFFFFFWWWFKK..........",
    ".KjjFWFFFFFFFFFFFFFFWFFK.........",
    ".KjjFWFFFFFFFFFFFFFFFWWFK........",
    ".KjjFWFFFFFFFFFFFFFFFFFWFKK......",
    ".KjjFWFFFFFFFFFFFFFFFFFFWFFK.....",
    ".KjjFWFFFFFFFFFFFFFFFFFFFWWFKK...",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFWFIK..",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFWFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjJFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    ".KjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjjTFWFFFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjJTFWWWFFFFFFFFFFFFFFFFFFFFFFIK.",
    "KjJTFFFFWWWWFFFFFFFFFFFFFFFFFFIK.",
    "KjJTIIFFFFFFWWWWFFFFFFFFFFFFFFIK.",
    "KjJTIIIIIIFFFFFFWWWFFFFFFFFFFFIK.",
    "KjJTIIIIIIIIIFFFFFFWWFFFFFFFFFIjK",
    "KjJTITTIIIIIIIIIIFFFFWFFFFFFFFIjK",
    "KjJTTTITTTIIIIIIIIIFFFWFFFFFFFIjK",
    "KjJJTTTTIITTTIIIIIIIIFFWWFFFFFIjK",
    "KjjJJJTTTTIIITTTIIIIIIIFFWFFFFIjK",
    "KjjjjJJJTTTTIIIITTIIIIIIFFWWFFIjK",
    "KjjjjjjJJJTTTTIIIITTIIIIIIFFWFIjK",
    ".KjjjjjjjJJJTTTTIIIITTIIIIIIFFIjK",
    "..KKjjjjjjjJJJTTTTTIIITTIIIIIFIjK",
    "....KKjjjjjjjJJJTTTTTIIITTIIIIIjK",
    "......KKjjjjjjjJJJTTTTTIIITTIIIjK",
    "........KKjjjjjjjJJJTTTTTIIITIIjK",
    "..........KKjjjjjjjJJJTTTTTIIIIjK",
    "............KKjjjjjjjJJJTTTTTIIjK",
    "..............KKjjjjjjjJJJTTTTjjK",
    "................KKjjjjjjjJJJTTjjK",
    "..................KKjjjjjjjJJJjjK",
    "....................KKjjjjjjjJjjK",
    "......................KKjjjjjjjK.",
    "........................KKjjjKK..",
    "..........................KKK...."
  ] };
  const cover = { x: 26, y: 2, rows: [
    "............................KK...",
    "..........................KKJJK..",
    "........................KKJJIIHK.",
    "......................KKJJIIOJHHK",
    "....................KKJJIIOOOJHHK",
    "................K.KKJJIIOOIOOJHHK",
    "..............KKKKJJIIOOIIIOOJHHK",
    "............KKKKaKIIOOIIIFIOOJHHK",
    "..........KKKKacaKOOIIIFFFIOOJHHK",
    "........KKKKacccaKIIIFFFFFIOOJHHK",
    ".......KKKacccccaKIFFFFFFFIOOJHHK",
    ".....KKKacdcccccaKFFFFFFFFIOOJHHK",
    "...KKJJKacdcccccaKFFFFFFFFIOOJHHK",
    ".KKJJJIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTIIOKacdcccccaKFFFFFFFFIOOJHHK",
    "KJIIOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcccccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacdcacccaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacccaaacaKFFFFFFFFIOOJHHK",
    "KJJTOOIKaccaKaaaaKFFFFFFFFIOOJHHK",
    "KJJTOOIKacaKFKKaaKFFFFFFFFIOOJHHK",
    "KJJTOOIKaaaKFFFKKFFFFFFFFFIOOJHHK",
    "KJJTOOIKaaKFFFFFFFFFFFFFFFIOOJHHK",
    "KJJTOOIKaKFFFFFFFFFFFFFFFIIOOJHHK",
    "KJJTOOIIKFFFFFFFFFFFFFFIIIIOOJHHK",
    "KJJTOOIIFFFFFFFFFFFFFIIIIIOOOJHHK",
    "KJJTOOIIFFFFFFFFFFFIIIIIOOOOJJHHK",
    "KJJTOOIIFFFFFFFFFIIIIIOOOOJJJHHHK",
    "KJJTOOIIFFFFFFFIIIIIOOOOJJJHHHHHK",
    "KJJTOOIIFFFFFIIIIIOOOOJJJHHHHHHHK",
    "KJJTOOIIFFFIIIIIOOOOJJJHHHHHHHHK.",
    "KJJTOOIIFIIIIIOOOOJJJHHHHHHHHKK..",
    "KJJTOOIIIIIIOOOOJJJHHHHHHHHKK....",
    "KJJTOOIIIIOOOOJJJHHHHHHHHKK......",
    "KJJTOOIIOOOOJJJJHHHHHHHKK........",
    "KJJTOOOOOOJJJJHHHHHHHKK..........",
    "KJJTOOOOJJJJHHHHHHHKK............",
    "KJJTOOJJJJHHHHHHHKK..............",
    "KJJTJJJJHHHHHHHKK................",
    "KJJJJJHHHHHHHKK..................",
    "KJJJHHHHHHHKK....................",
    "KJHHHHHHHKK......................",
    "KHHHHHHKK........................",
    "KHHHHKK..........................",
    "KHHKK............................",
    ".KK.............................."
  ] };
  const signal = { x: 28, y: -3, rows: [
    "........K............................",
    ".......KEK....KKKKKKKKK..............",
    "......KREEKKKKKKKKKKKKKKKK...........",
    ".....KMMREEKKKbbbbbbbbbKKKKK.........",
    "......KMMREEKnnnnnnnnncbbbKKKK.......",
    ".....KKKMMREEKccccccccnnncbbKKKK.....",
    "....KKKcKMREEMKccccccccccnncbbKKK....",
    "...KKcnnKMMREEKbbbbbbccccccnncbaKK...",
    "..KKcncccKMMREEKaaaaaaabcccccncbaKK..",
    ".KKcnccccbKMMREEKKKKKaaaaaccccncbaKK.",
    "KKcncccbbaaKMMREEKbbbKKKaaaacccncbaKK",
    "KKccccbaaaaKKMMREEKnnncbKKaaaccccbbKK",
    "KKcccbaaaKKcnKMMREEKccncbaKKaacccbaKK",
    "KKaabaaaKKcnccKMMREEKccncbbKKaaabaaKK",
    "KKaaaaaKcnncccbKMREEMKccnncbaKaaaaaKK",
    ".KKKKKKKcccccbaKMMREEKcccccbbKKKKKKK.",
    "..KKKKKKccccbaaaKMMREEKccccbaKKKKKK..",
    "......KKaabbaaaKKKMMREEKabbaaKK......",
    "......KKaaaaaaKK..KMMREEKaaaaKK......",
    ".......KKKKKKKK...KKMMREEKKKKK.......",
    "........KKKKKK..KKcKKMMREEKKK........",
    "...............KddddcKMMREEK.........",
    "..............KcdddccaKMREEMK........",
    "..............KcddccbaKMMREEK........",
    "..............KbcccbbaKKMMREEK.......",
    "...............KbbbbaK..KMMREEK......",
    "................KKaKK....KMMEMMK.....",
    "..................K.......KMMMK......",
    "...........................KMK.......",
    "............................K........"
  ] };
  const check = { x: -13, y: -13, rows: [
    "..........KKKKKKK..........",
    "........KKULLLUUUKK........",
    "......KKLLLUUUUUUUUKK......",
    ".....KLLUUUUUUUUUUUUUK.....",
    "....KLUUUULLLLLUUUUUUNK....",
    "...KLUULLLLLLLLLUUUWWWNK...",
    "..KLUULLLLLLLLLLUUWWWWWNK..",
    ".KULULLLLLLLLLLLUWWWWWWNVK.",
    ".KLUULLLLLLLLLLUWWWWWWWUNK.",
    ".KLUULLLLLLLLLUWWWWWWWVUNK.",
    "KULUUWWWLLLUUUWWWWWWWVVUNVK",
    "KUUUWWWWWUUUUUWWWWWWVVUUUVK",
    "KUUUWWWWWWUUUWWWWWWVVUUUUVK",
    "KUUUWWWWWWWUWWWWWWWVUUUUUVK",
    "KUUUVWWWWWWWWWWWWWVUUUUUVVK",
    "KUUUVVWWWWWWWWWWWVVUUUUUVVK",
    "KNUUUVVWWWWWWWWWVVUUUUUUVVK",
    ".KUUUUVVWWWWWWWVVUUUUUUVVK.",
    ".KNUUUUVVWWWWWVVUUUUUUUVVK.",
    ".KNNNUUUVVWWWVVUUUUUUUVVVK.",
    "..KNNNUUUVVVVVUUUUUUUVVVK..",
    "...KNNNNUUVVVUUUUUUVVVVK...",
    "....KNNNNNNUUUUUVVVVVVK....",
    ".....KVVNNNNVVVVVVVVVK.....",
    "......KKVVVVVVVVVVVKK......",
    "........KKVVVVVVVKK........",
    "..........KKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const shut=pulse(t,6,23,46,62),dx=-Math.round(11*shut);
    paint(right,dx);
    if(shut<=.5)stretch(left,28,20,1-2*shut,1,dx);
    else stretch(cover,28,20,2*shut-1,1,dx);
    paint(signal,-3,-2);
    const k=pulse(t,23,30,43,50)+.14*pulse(t,27,30,31,35);
    stretch(check,0,0,k,k,42,42);
    return canvas;
  };
})();
return offlineread_iso;
}
]);
