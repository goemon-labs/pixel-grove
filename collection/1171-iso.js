window.pixelBatch("1171-iso",[
function(){
const tennisball_iso = (() => {
  // テニスボール　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21192d", C: "#cddeca", W: "#fffff5", Y: "#ebff42",
    V: "#5c6a1d", N: "#879909", U: "#abcd0d", L: "#d3f51c",
    F: "#faff94"
  };
  const felt = { x: -28, y: -28, rows: [
    "........................LLLLLLLLL........................",
    "....................LLLLLLLLLLLLLLLLL....................",
    ".................LLLYYYYYYYYLLLLLLLLLLLL.................",
    "...............LLYYYYYYYYYYYYYLLLLLLLLLLLL...............",
    "..............LYYYYYYYYYYYYYYYYLLLLLLLLLLLL..............",
    "............LYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLU............",
    "...........LYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLU...........",
    "..........YYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLU..........",
    "........LYYYYYYYYYFFFFFYYYYYYYYYYYLLLLLLLLLLLLUUN........",
    "........YYYYYYYYFFFFFFFFYYYYYYYYYYLLLLLLLLLLLLLUU........",
    ".......LYYYYYYFFFFFFFFFFYYYYYYYYYYLLLLLLLLLLLLLUUN.......",
    "......LYYYYYYFFFFFFFFFFYYYYYYYYYYYLLLLLLLLLLLLLLUUN......",
    ".....LYYYYYYFFFFFFFFFFFYYYYYYYYYYYLLLLLLLLLLLLLLUUNN.....",
    ".....LYYYYYFFFFFFFFFFFYYYYYYYYYYYYLLLLLLLLLLLLLLUUUN.....",
    "....LYYYYYFFFFFFFFFFFYYYYYYYYYYYYYLLLLLLLLLLLLLLUUUNN....",
    "...LYYYYYYFFFFFFFFFFYYFFYYYYYYYYYYYLLLLLLLLLLLLLUUUNNN...",
    "...LYYYYYFFFFFFFFFFYYFFYYYYYYYYYYYYLLLLLLLLLLLLLUUUNNN...",
    "..LLYYYYYFFFFFFFFYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLUUUNNNV..",
    "..LLYYYYYFFFFFFYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLUUUNNNN..",
    "..LLYYYYYFFFYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLUUUNNNN..",
    ".LLLLYYFFFFFYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLUUUNNNNV.",
    ".LLLLYFYFFFYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLUULUNNNNV.",
    ".LLLLYFYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLUUUUNNNNV.",
    ".LLLLYYYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLUUUNNNNNV.",
    "LLLLLLYYYYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLUUUUNNNNNVV",
    "LLLLLLLYYYYYYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLUUUUNNNNNVV",
    "LLLLLLLLYYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLUUUUNNNNNNVV",
    "LLLLLLLLLLYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNNNVVV",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNNNNVVV",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNUNVVV",
    "LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNNUNNVVV",
    "LLLLLLLYLYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNUNNNVVVV",
    "ULLLLLYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNNVVVV",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNNVVVV.",
    ".LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNNNVVVV.",
    ".ULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNNNVVVVV.",
    ".ULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUNNNNNNNNVVVVVV.",
    "..ULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNNNVVVVV..",
    "..UULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUNNNNNNNNNVVVVVV..",
    "..NUULLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUNNNNNNNNNVVVVVVV..",
    "...UUULLLLLLLLLLLLLLLYYLLYLLLLUUUUUUUUNNNNNNNNNVVVVVVV...",
    "...NUUULLLLLLLLLLLLLLLLYLLLLUUUUUUUUNNNNNNNNNNVVVVVVVV...",
    "....NUUUUULLLLYLYYLLLLLLLUUUUUUUUUUNNNNNNNNNNVVVVVVVV....",
    ".....NUUUUUUULLLLLLLLUUUUUUUUUUUUNNNNNNNNNNNVVVVVVVV.....",
    ".....NNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNUNNNNNVVVVVVVVV.....",
    "......NNNNUUUUUUUUUUUUUUUUUUNNNNNNNUNNUNNNVVVVVVVVV......",
    ".......NNNNNUUUUUUUUUUUUUNNNNNNNNNNNNNNNVLVLVVVVVV.......",
    "........NNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVVVV........",
    "........VNNNNNNNNNNNNNLNNNLLNNNNNNNNNVVVVVVVVVVVV........",
    "..........NNNNNNNNNNLNNNLNNNNNNNNNNVVVVVVVVVVVV..........",
    "...........VNNNNNNNNNNNNNNNNNNNNVVVVVVVVVVUVUU...........",
    "............VVNNNNNNNNNNNNNNUVVVUVVVVVVVVVVVV............",
    "..............VVVVVNNNNNVVVVVVVVVVVVVVVVVVV..............",
    "...............VVVVVVVNNUVVUVVVVVVVVVVVVVV...............",
    ".................VVVVVVVVVVVVVVVVVVVVVVV.................",
    "....................VVVVVVVVVVVVVVVVV....................",
    "........................VVVVVVVVV........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 48;
    const air=Math.max(0,1-((t-14)/12)**2);
    const squash=pulse(t,24,27,28,32);
    const cy=Math.round(2*squash)-Math.round(5*air);
    const angle=-.5+Math.PI*(1-Math.cos(t*Math.PI/48))/2;
    const c=Math.cos(angle),s=Math.sin(angle);
    const sx=1+.09*squash,sy=1-.12*squash;
    for(const edge of [true,false])for(let j=-29;j<=29;j++){
      const y=Math.round(j/sy),row=felt.rows[y-felt.y];
      if(!row)continue;
      for(let i=-32;i<=32;i++){
        const x=Math.round(i/sx),base=row[x-felt.x];
        if(!base||base==="."||base==="K")continue;
        if(edge){disc("K",i,j+cy,1);continue;}
        const u=x*c+y*s,v=y*c-x*s;
        const seam=Math.abs(u)-8.5-.028*v*v;
        const shade=base==="V"||base==="N";
        let tone=base;
        if(Math.abs(seam)<1.7)tone=shade?"C":"W";
        else if(seam>0&&seam<3.05)tone=shade?"V":"U";
        dot(i,j+cy,tone);
      }
    }
    return canvas;
  };
})();
return tennisball_iso;
},
function(){
const volleyball_iso = (() => {
  // バレーボール　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", G: "#ffbd15", Y: "#ffdc29",
    O: "#ca7026", H: "#733828", b: "#1949ac", a: "#192961",
    c: "#187be1", g: "#fff5a1", T: "#ea9647", u: "#59cafa",
    d: "#2ba3ff"
  };
  const shell = { x: -30, y: -30, rows: [
    ".........................KKKKKKKKKKK.........................",
    ".....................KKKKCCCCCCCCCCCKKKK.....................",
    "...................KKCWWWWWWWWWWWCCCCCCCKK...................",
    ".................KKWWWWWWWWWWWWWWWWWCCCCCCKK.................",
    "...............KKWWWWWWWWWWWWWWWWWWWWCCCCCCCKK...............",
    ".............KKWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCKK.............",
    "............KWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAK............",
    "...........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAK...........",
    "..........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAK..........",
    ".........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAK.........",
    "........KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAK........",
    ".......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAK.......",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAK......",
    ".....KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAASK.....",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAAK....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAAK....",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCAAAASK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAAAK...",
    "..KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCAAAAASK..",
    "..KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAASK..",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAASSK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCAAAAASSK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCAAAAASSK.",
    ".KCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAAAASSK.",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCAAAAAASSBK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAAAASSBK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAAAASSSBK",
    "KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCAAAAAASSSBK",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCAAAAAAASSSBK",
    "KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCAAAAAASSSSBK",
    "KCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCAAAAAAASSSSBK",
    "KCCCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCAAAAAAASSSSBK",
    "KCCCCCCCCWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCAAAAAAASSSSBBK",
    "KCCCCCCCCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSBBK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSSBBK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAASSSSSBBK.",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSBBK.",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSBBBK.",
    ".KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSSBBBK.",
    "..KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSSBBBK..",
    "..KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAASSSSSSSBBBK..",
    "...KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAASSSSSSSBBBK...",
    "...KAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAASSSSSSSBBBBK...",
    "....KAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAASSSSSSSBBBBK....",
    "....KAAAACCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAASSSSSSSBBBBBK....",
    ".....KAAAAACCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAASSSSSSSBBBBBK.....",
    ".....KSAAAAAAACCCCCCCCCCCAAAAAAAAAAAAAAAASSSSSSSSBBBBBBK.....",
    "......KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBBBBBBK......",
    ".......KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSBBBBBBK.......",
    "........KSAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSBBBBBBK........",
    ".........KSSAAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSBBBBBBBK.........",
    "..........KSSSAAAAAAAAAAAAAAAAASSSSSSSSSSSSBBBBBBBK..........",
    "...........KSSSSSSAAAAAAAASSSSSSSSSSSSSSSBBBBBBBBK...........",
    "............KSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBK............",
    ".............KKSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBKK.............",
    "...............KKSSSSSSSSSSSSSSSSSBBBBBBBBBBKK...............",
    ".................KKBBBSSSSSSSBBBBBBBBBBBBBKK.................",
    "...................KKBBBBBBBBBBBBBBBBBBBKK...................",
    ".....................KKKKBBBBBBBBBBBKKKK.....................",
    ".........................KKKKKKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase=t*Math.PI/30;
    const rise=-Math.round((1-Math.cos(phase))*2);
    const sector=Math.PI*2/3;
    each(shell,(x,y,base)=>{
      if(base==="K"){dot(x,y+rise,"K");return;}
      const r=Math.hypot(x,y);
      const a=(Math.atan2(y,x)-phase/3+.27+.83*(r/29.4)**1.8+sector*4)%sector;
      const distance=r*Math.sin(Math.min(a,Math.PI/2));
      const panel=distance<9.1?"aabcd":distance<18?"HOTGY":"BSACW";
      const seam=Math.min(distance,r*(sector-a),Math.abs(distance-9.1),Math.abs(distance-18));
      const z="BSACW".indexOf(base);
      let col=panel[z];
      if(seam<.64)col=z<2?"a":"B";
      else if(seam<1.4)col=panel[Math.max(0,z-1)];
      else if((x+13)**2+(y+17)**2<22)col=distance<9.1?"u":distance<18?"g":"W";
      dot(x,y+rise,col);
    });
    return canvas;
  };
})();
return volleyball_iso;
},
function(){
const rugbyball_iso = (() => {
  // ラグビーボール　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", S: "#9a8390", A: "#cbbab9", C: "#f4e4d8",
    W: "#fffaf2", O: "#af4621", H: "#572020", T: "#ce6330",
    F: "#fff3bc", I: "#ffb267", J: "#842e1d"
  };
  const oval = { x: -30, y: -25, rows: [
    "......................................CCCCCCOJJJ.............",
    "................................OOOOACCCCCCCOOOOOJJJJ........",
    ".............................OOOOOOOACCCCCCCOOOOOOOJJJJ......",
    "..........................OOOOOOOOOOACCCCCCCCOOOOOOOJJJJH....",
    "........................OOOOOOOOOOOOAACCCCCCCOOOOOOOJJJJJH...",
    "......................OOOOOTTTTTTTOOOACCCCCCCCOOOOOOOJJHHHH..",
    "....................OOOOTTTTTTTTTTTTOAACCCCCCCOOOOOOOHHHHHJ..",
    "...................OOOTTTTTTTTTTTTTTTOACCCCCCCCOOOOOHHHHJJHH.",
    ".................OOOTTTTTTTTTTTTTTTTTTAACCCCCCCOOOHHHHJJJJHH.",
    "................OOTTTTTTTTTTIITTTTTTTTOACCCCCCCCHHHHJJJJJJHH.",
    "...............OOTTTTTTTTTIIIITTTTTTTTOAACCCCCCCCHHJJJJJJJHHH",
    "..............OOTTTTTTTTIIIIITTTTTTTTTOOACCCCCCCCJJOOJJJJJHHH",
    ".............OOTTTTTTTIIIIIIITTTTTTTTTOOOACCCCCCCCOOOJJJJJHHH",
    "............OOTTTTTTIIIIIIIITTTTTTTTTCOOOAACCCCCCCCOJJJJJJHHH",
    "...........OOTTTTTTIIIIIIITTTTTTTTTTWFCOOAHCCCCCCCCOJJJJJHHHH",
    "..........OOTTTTTTIIIIIIITTTTTTTTTTTHWFCWAAHCCCCCCCCJJJJJHHH.",
    ".........OOTTTTTIIIIIIIITTTTTTTTCTTTHCWFAAHHHCCCCCCAAJJJJHHH.",
    "........OOOTTTTIIIIIIIITTTTTTTTWFCTTHHCWCHHHACCCCCCAAAJJHHHH.",
    "........OOTTTTIIIIIIITTTTTTTTTTHWFCWWHHCWCHOOSCCCCAAAAAJHHHH.",
    ".......OOOTTTIIIIIIITTTTTTTTTTTHCWFAAAHCCFOOOOSCCCAAAAASHHHH.",
    "......OOOTTIIIIIIITTTTTTTTTCTTTTHCWCAHHHCCCOOOSSCAAAAAASSHH..",
    "......OOOTIIIIIIITTTTTTTTTWFCTTWHHCWCHHHHCHOOOOSAAAAAASSSSS..",
    ".....AAOTTIIIIITTTTTTTTTTTHWFCWAAHCCFOOOHHHOOOOOSAAAAASSSSS..",
    ".....CAATIIIITTTTTTTTTCTTTHCWFAAHHHCCCOOOOOOOOOJJSAAASSSSS...",
    "....CCCCAITTTTTTTTTTTWFCTTHHCWCHHHHHCHOOOOOOOOJJJJSASSSSSS...",
    "....CCCCWCTTTTTTTTTTTHWFCWWHHCWCHOOHHHOOOOOOOJJJJJJSSSSSS....",
    "...CCCCCWWCTTTTTTTTTTHCWFAAAHCCFOOOOOOOOOOOOJJJJJJJHHSSSS....",
    "...CCCCCWWWCTTTTTCTTTTHCWCAHHHCCCOOOOOOOOOOJJJJJJJHHHHHS.....",
    "..CCCCCCCWWWCTTTWFCTTWHHCWCHHHHCHOOOOOOOOOJJJJJJJHHHHHHH.....",
    "..CCCCCCCCWWWATTHWFCWAAHCCFOOOHHHOOOOOOOOJJJJJJJHHHHHHH......",
    "..OOCCCCCCCWWAATHCWFAAHHHCCCOOOOOOOOOOOOJJJJJJJJHHHHHHH......",
    ".JOOOCCCCCCCCCAOOHCWCHHHHHCHOOOOOOOOOOOJJJJJJJJHHHHHHH.......",
    ".OOOOOCCCCCCCCCAAHHCWCHOOHHHOOOOOOOOOOJJJJJJJJHHHHHHH........",
    ".OOOOOOCCCCCCCCHHAHCCFOOOOOOOOOOOOOOOJJJJJJJJHHHHHHHH........",
    ".OOOOOOOCCCCCCCCHHHHCCCOOOOOOOOOOOOJJJJJJJJJHHHHHHHH.........",
    ".OOOOOOOOCCCCCCCCHOHHCHOOOOOOOOOOOJJJJJJJJHHHHHHHHH..........",
    "JOOOOOOOOOCCCCCCCCAOHHHOOOOOOOOOJJJJJJJJJHHHHHHHHH...........",
    "JOOOOOOOOHCCCCCCCCAAOOOOOOOOOOOJJJJJJJJJHHHHHHHHH............",
    "JOOOOOOHHHHCCCCCCCCSOOOOOOOOOJJJJJJJJJJHHHHHHHHH.............",
    "JOOOOOHHHJJOCCCCCCCCSOOOOOOJJJJJJJJJJHHHHHHHHHH..............",
    "JJOOOHHHJJOOCCCCCCCCSSOOOJJJJJJJJJJJHHHHHHHHHH...............",
    ".JJOHHHJJOOOOCCCCCCCCSOJJJJJJJJJJJHHHHHHHHHHH................",
    ".JJHHHJOOOOOOOCCCCCCASSJJJJJJJJJHHHHHHHHHHHH.................",
    ".JHHJJOOOOOOOOCCAAAAAASJJJJJJJHHHHHHHHHHHH...................",
    "..HJJJJJJJJJJJJAAAAAAASSJJJJHHHHHHHHHHHHH....................",
    "..JJJJJJJJJJJJJAAAAAAAASJJHHHHHHHHHHHHH......................",
    "...JJJJJJJJJJJJJAAAAAAASHHHHHHHHHHHHH........................",
    "....HHJJJJJJJJJJAAASSSSSHHHHHHHHHHH..........................",
    "......HHHHHHHHHHHSSSSSSSHHHHHHHH.............................",
    "........HHHHHHHHHSSSSSSSHHHHH................................",
    ".............HHHHSSSSSS......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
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
    const t = frame % 48;
    const bounce=Math.max(0,1-((t-13)/10)**2);
    const tap=Math.max(0,1-((t-29)/6)**2);
    const tilt=(-.067*bounce+.05*tap)*180/Math.PI;
    const lift=Math.round(bounce*3.94+tap*2.25);
    turn(oval,0,0,tilt,0,-lift,true);
    return canvas;
  };
})();
return rugbyball_iso;
},
function(){
const tabletennis_iso = (() => {
  // 卓球ラケット　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#2e2136", B: "#45394e", S: "#655d73",
    A: "#acbfe0", R: "#fb283a", E: "#ca142e", M: "#88162d",
    P: "#ff766a", O: "#c36b32", H: "#703422", q: "#363047",
    T: "#e99147", F: "#ffe6a9", I: "#ffc779", J: "#9c4926"
  };
  const grip = { x: 0, y: 25, rows: [
    ".........................KKK......",
    ".......................KKJJJKK....",
    "......................KTTITTJJK...",
    ".....................KTIIIIITJJK..",
    "...................KKTIIIIIITOJHK.",
    "..................KTTIIIIIIIIOJJK.",
    ".................KTIIIIIIIIITOJJK.",
    "................KTIIIIIIIIIITOJJHK",
    "...............KTIFIIIIIIIITOOJHK.",
    ".............KKTIFIIIIIIIITOOJJHK.",
    "............KTTIFIIIIIIIITOOJJHHK.",
    "...........KTIFFIIIIIIITTOOJJHHK..",
    "..........KTIFIIIIIIIITOOOJJHHK...",
    ".........KTIFIIIIIIIITOOOJJHHK....",
    ".......KKTIFIIIIIIIITOOJJHHHK.....",
    "......KTTIFIIIIIIIITOJJJHHHK......",
    ".....KTIFFIIIIIIITIOJJJHHKK.......",
    "....KTIFIIIIIIIITIOJJJHHK.........",
    "...KTIFIIIIIIIIIIJJHJHHK..........",
    "..KTIFIIIIIIIIIOJJHHHHK...........",
    ".KOTIIIIIIIIIIOJHHHHHK............",
    ".KHHHHIIIIIIIOJHJHHKK.............",
    "KOIOOHHIIIIOOJHJHHK...............",
    "KHOIOOHHIIOJHHJHHK................",
    ".KOOIOOHHOJHJHHHK.................",
    ".KHOOIOOHHHJHHHK..................",
    ".KHHOOOOOHHHHKK...................",
    "..KHHOOOOHHHK.....................",
    "...KHHOOOOHK......................",
    "....KKKHHHHK......................",
    ".......KKKK......................."
  ] };
  const red = { x: 10, y: -9, rows: [
    "..........................KKKKKK.................",
    ".....................KKKKKRRRRRRKKKK.............",
    "...................KKRRRRRRRRRRRRRRRKK...........",
    ".................KKRRRRRRRRRRRRRRRRRRRK..........",
    "...............KKRRRRRRRRRRRRRRRRRRRRRRKK........",
    "..............KRRRRRRRRPPPPPPPPRRRRRRRRRRK.......",
    "............KKRRRRRRPPPPPPPPPPPPRRRRRRRRRRK......",
    "...........KRRRRRRPPPPPPPPPPPPPPPRRRRRRRRREK.....",
    "..........KRRRRRPPPPPPPPPPPPPPPPPPRRRRRRRRREK....",
    ".........KRRRRPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREK...",
    "........KRRRRPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRREK...",
    "........KRRRPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRREK..",
    ".......KRRRPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRREK..",
    "......KRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREK.",
    ".....KRRRPPPPPPFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRREK.",
    ".....KRRPPPPPPFFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "....KRRPPPPPPFFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "....KRRPPPPPFFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "...KRRPPPPPFFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "...KRRPPPPFFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "...KRPPPPPFFFFRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "..KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "..KRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "..KRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK",
    "..KRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK",
    "..KRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK",
    "..KRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK",
    "..KRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMK",
    "..KRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMK",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEHK",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMIK",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMOK",
    "..KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMHOK",
    "..KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPEEEEEMIHK",
    "..KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPREEEEMHOK.",
    "..KMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPREEEEMMIOK.",
    "..KHMERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPREEEEMMHOHK.",
    "..KIMEERRRRRRRRRRRRRRRRRRRRRRRRRRRRPREEEEEMHIOK..",
    "..KOHMERRRRRRRRRRRRRRRRRRRRRRRRRRRPEEEEEEMMIOHK..",
    "..KOHHEERRRRRRRRRRRRRRRRRRRRRRRRPPEEEEEEMMIOOK...",
    "..KHIHHEEERRRRRRRRRRRRRRRRRRRRPPEEEEEEEMMHOOHK...",
    "...KOIHHEEERRRRRRRRRRRRRRRRRPPEEEEEEEMMMHIOHK....",
    "..KJOIHHHEEEERRRRRRRRRRRRRRREEEEEEEEMMMHIOOK.....",
    ".KJJJOIHHHMEEEEEERRRRRREEEEEEEEEEEMMMHHIOOK......",
    ".KJJJOOIHHHMEEEEEEEEEEEEEEEEEEEEMMMMHIIOOHK......",
    "KJJFJJOOIHHHMMEEEEEEEEEEEEEEEEMMMMHHIOOOHK.......",
    ".KJIFJJOOIHHHMMMMMEEEEEEEEMMMMMMHHIIOOOHK........",
    "..KJIFJJOOIIHHMMMMMMMMMMMMMMMMHHIIOOOHHK.........",
    "..KJJIFJJOOOIIHHHHMMMMMMMMHHHHIIOOOOHKK..........",
    "...KJJIFJJOOOOIIIHHHHHHHHHIIIIOOOOHHK............",
    "....KJJIFJJJOOOOOIIIIIIIIIOOOOOOOHKK.............",
    ".....KJJIFJJJJOOOOOOOOOOOOOOOOHHKK...............",
    ".....KJJJIFJJJJJJOOOOOOOOOOHHHKK.................",
    "......KJJJJJJJJJJKHHHHHHHHKKKK...................",
    ".......KKJJJJJJKK.KKKKKKKK.......................",
    ".........KKJJKK..................................",
    "...........KK...................................."
  ] };
  const black = { x: 10, y: -9, rows: [
    "..........................KKKKKK.................",
    ".....................KKKKKBBBBBBKKKK.............",
    "...................KKBBBBBBBBBBBBBBBKK...........",
    ".................KKBBBBBBBBBBBBBBBBBBBK..........",
    "...............KKBBBBBBBBBBBBBBBBBBBBBBKK........",
    "..............KBBBBBBBBSSSSSSSSBBBBBBBBBBK.......",
    "............KKBBBBBBSSSSSSSSSSSSBBBBBBBBBBK......",
    "...........KBBBBBBSSSSSSSSSSSSSSSBBBBBBBBBDK.....",
    "..........KBBBBBSSSSSSSSSSSSSSSSSSBBBBBBBBBDK....",
    ".........KBBBBSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBDK...",
    "........KBBBBSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBDK...",
    "........KBBBSSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBDK..",
    ".......KBBBSSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBDK..",
    "......KBBBSSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    ".....KBBBSSSSSSAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBDK.",
    ".....KBBSSSSSSAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "....KBBSSSSSSAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "....KBBSSSSSAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "...KBBSSSSSAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "...KBBSSSSAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "...KBSSSSSAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "..KBBSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "..KBBSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "..KBBSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "..KBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDK",
    "..KBBSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDK",
    "..KBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDK",
    "..KBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDqK",
    "..KBBBBSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDqK",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDHK",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDqIK",
    "..KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDqOK",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDqHOK",
    "..KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSDDDDDqIHK",
    "..KqDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDDDDqHOK.",
    "..KqDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDDDDqqIOK.",
    "..KHqDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDDDDqqHOHK.",
    "..KIqDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBSBDDDDDqHIOK..",
    "..KOHqDBBBBBBBBBBBBBBBBBBBBBBBBBBBSDDDDDDqqIOHK..",
    "..KOHHDDBBBBBBBBBBBBBBBBBBBBBBBBSSDDDDDDqqIOOK...",
    "..KHIHHDDDBBBBBBBBBBBBBBBBBBBBSSDDDDDDDqqHOOHK...",
    "...KOIHHDDDBBBBBBBBBBBBBBBBBSSDDDDDDDqqqHIOHK....",
    "..KJOIHHHDDDDBBBBBBBBBBBBBBBDDDDDDDDqqqHIOOK.....",
    ".KJJJOIHHHqDDDDDDBBBBBBDDDDDDDDDDDqqqHHIOOK......",
    ".KJJJOOIHHHqDDDDDDDDDDDDDDDDDDDDqqqqHIIOOHK......",
    "KJJFJJOOIHHHqqDDDDDDDDDDDDDDDDqqqqHHIOOOHK.......",
    ".KJIFJJOOIHHHqqqqqDDDDDDDDqqqqqqHHIIOOOHK........",
    "..KJIFJJOOIIHHqqqqqqqqqqqqqqqqHHIIOOOHHK.........",
    "..KJJIFJJOOOIIHHHHqqqqqqqqHHHHIIOOOOHKK..........",
    "...KJJIFJJOOOOIIIHHHHHHHHHIIIIOOOOHHK............",
    "....KJJIFJJJOOOOOIIIIIIIIIOOOOOOOHKK.............",
    ".....KJJIFJJJJOOOOOOOOOOOOOOOOHHKK...............",
    ".....KJJJIFJJJJJJOOOOOOOOOOHHHKK.................",
    "......KJJJJJJJJJJKHHHHHHHHKKKK...................",
    ".......KKJJJJJJKK.KKKKKKKK.......................",
    ".........KKJJKK..................................",
    "...........KK...................................."
  ] };
  const side = { x: 10, y: -5, rows: [
    ".........................................KKK....",
    ".......................................KKIHHKK..",
    "......................................KDIRIHHDK.",
    ".....................................KDIRRRIHHK.",
    "....................................KDIRRRIOHHDK",
    "...................................KDIRRRIOOHHDK",
    "..................................KDIRRRIFOHHDDK",
    ".................................KDIRRRIFOHHDDK.",
    "................................KDIRRRIFOHHDDDK.",
    "...............................KDIRRRIFOHHDDDK..",
    "..............................KDIRRRIFOHHDDDK...",
    ".............................KDIRRRIFOHHDDDK....",
    "............................KDIRRRIFOHHDDDK.....",
    "...........................KDIRRRIFOHHDDDK......",
    "..........................KDIRRRIFOHHDDDK.......",
    ".........................KDIRRRIFOHHDDDK........",
    "........................KDIRRRIFOHHDDDK.........",
    ".......................KDIRRRIFOHHDDDK..........",
    "......................KDIRRRIFOHHDDDK...........",
    ".....................KDIRRRIFOHHDDDK............",
    "....................KDIRRRIFOHHDDDK.............",
    "...................KDIRRRIFOHHDDDK..............",
    "..................KDIRRRIFOHHDDDK...............",
    ".................KDIRRRIFOHHDDDK................",
    "................KDIRRRIFOHHDDDK.................",
    "...............KDIRRRIFOHHDDDK..................",
    "..............KDIRRRIFOHHDDDK...................",
    ".............KDIRRRIFOHHDDDK....................",
    "............KDIRRRIFOHHDDDK.....................",
    "...........KDIRRRIFOHHDDDK......................",
    "..........KDIRRRIFOHHDDDK.......................",
    ".........KDIRRRIFOHHDDDK........................",
    "........KDIRRRIFOHHDDDK.........................",
    ".......KDIRRRIFOHHDDDK..........................",
    "......KDIRRRIFOHHDDDK...........................",
    ".....KDIRRRIFOHHDDDK............................",
    "....KDIRRRIFOHHDDDK.............................",
    "...KDIRRRIFOHHDDDK..............................",
    "..KDIRRRIFOHHDDDK...............................",
    ".KDIRRRIFOHHDDDK................................",
    ".KIRRRIFOHHDDDK.................................",
    "KDOIRIFOHHDDDK..................................",
    "KDOOIOOHHDDDK...................................",
    "KDDOOOHHDDDK....................................",
    ".KDDHHHDDDK.....................................",
    ".KDDDDDDDK......................................",
    "..KKDDDKK.......................................",
    "....KKK........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const tilt=pulse(t,6,23,30,47);
    const width=Math.abs(Math.cos(Math.PI*tilt));
    paint(grip);
    if(width<.33)paint(side);
    else{
      const face=tilt<.5?red:black;
      for(const edge of [true,false])for(let y=-8;y<=47;y++)for(let x=8;x<=60;x++){
        const delta=(x+y-52)*(.5/width-.5);
        const col=face.rows[Math.round(y+delta)-face.y]?.[Math.round(x+delta)-face.x];
        if(!col||col==="."||col==="K")continue;
        if(edge)disc("K",x,y,1);
        else dot(x,y,col);
      }
    }
    return canvas;
  };
})();
return tabletennis_iso;
},
function(){
const dumbbell_iso = (() => {
  // ダンベル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1f172a", D: "#30263b", B: "#45425e", S: "#686981",
    A: "#979db9", C: "#daefff", W: "#fffef9"
  };
  const rear = { x: -13, y: -18, rows: [
    ".................KKKKKK..........",
    "...............KKDDDDDDKK........",
    "............KKKBBBBDDDDDDKK......",
    ".........KKKKKBBBBBBBDBBBBBKK....",
    "........KBBKBBBBBBBBSSSSSBBBBK...",
    ".......KBBBKSSBBBBSSBBBBDDBBBBK..",
    "......KSSBKSSSSSBSBBBBBBBBBDDBK..",
    ".....KSSSKSSSSSSSBBBBBBBBBBBDDBK.",
    "....KSSSKSSSSSSSBBBBBBBBBBBBBDBK.",
    "....KSSSKSSSSSSBBBBBBBBBBBBBBDDK.",
    "...KSSSKSSSSSSBBBBBBBDDDDBBBBDDBK",
    "..KAAAKAAASSSSBBBBBBDDDDDDBBBBDBK",
    "..KBBAKAAAAASBBBBBBDDDDDDDBBBBDDK",
    "..KBBKBBBAAABBBBBBDDDDDDDDDBBBDDK",
    ".KBBBKBBBBBABBBBBBDDDDDDDDDBBBDDK",
    ".KDDBKBBBBBBBBBBBDDDDDDDDDDBBBDDK",
    ".KDDKBBBBBBBBBBBBDDDDDDDDDDBBBDDK",
    ".KDDKDDBBBBBBBBBDDDDDDDDDDDBBBDDK",
    "KDDDKDDDDBBBBBBBDDDDDDDDDDBBBDDDK",
    "KDDDKDDDDDBBBBBDDDDDDDDDDDBBBDDDK",
    "KBBKDDDDDDBBBBBDDDDDDDDDDDBBBDDK.",
    "KBBKDDDDDDBBBBBDDDDDDDDDDDBBBDDK.",
    "KBBKDDDDDBBBBBBDDDDDDDDDDBBBDDDK.",
    ".KBKDDDDDBBBBBDDDDDDDDDDDBBBDDDK.",
    ".KBKBBDDDBBBBBDDDDDDDDDDBBBBDDK..",
    ".KBKBBBBDBBBBBDDDDDDDDDDBBBDDDK..",
    "..KKBBBBBBBBBBDDDDDDDDDBBBBDDK...",
    "..KKBBBBBBBBBBDDDDDDDDDBBBDDDK...",
    "...KBBBBBBBBBBBDDDDDDDBBBBDDK....",
    "....KBBBBBBBBBBDDDDDDBBBBDDDK....",
    "....KBBBBBBDBBBBDDDDBBBBDDDK.....",
    "....KBBBBBBBBBBBBBBBBBBDDDDK.....",
    ".....KDBBBBBBBBBBBBBBBDDDDK......",
    ".....KDDDBBBDBBBBBBBBDDDDK.......",
    "......KDDDDBBDBBBBBBDDDDK........",
    ".......KKDDBBDDDDDDDDDDK.........",
    ".........KKDBBDDDDDDDKK..........",
    "...........KKDBBBDDKK............",
    ".............KKKKKK.............."
  ] };
  const shaft = { x: -5, y: -5, rows: [
    "...KKKKK...........................................",
    "..KAAABBKK.........................................",
    ".KAWCCAABBKK.......................................",
    "KDACWWCCAABBKK.....................................",
    "KSACCCWWCCAABBKK...................................",
    "KDSACCCCWWCCAABBKK.................................",
    "KDSSAACCCCWWCCAABBKK...............................",
    "KDDSSSAACCCCWWCCAWBBKK.............................",
    ".KDDBSSSAACCCCWWCCWWBBKK...........................",
    "..KDDDBSSSAACCCCWWCCWABBKK.........................",
    "...KDDDDBSSSAACCCCWWACWWBBKK.......................",
    "....KKDDDDBSSSAACCCCAWCCWABBKK.....................",
    "......KKDDDDBSSSAACACCWWACWWBBKK...................",
    "........KKDDDDBSSSAACCCCAWCCWABBKK.................",
    "..........KKDDDDBSASAACACCWWACWWBBKK...............",
    "............KKDDDDBSSSAACCCCAWCCWABBKK.............",
    "..............KKDDDDBSASAACACCWWACWWBBKK...........",
    "................KKDDDDBSSSAACCCCAWCCWWBBKK.........",
    "..................KKDDDDBSASAACACCWWCCAABBKK.......",
    "....................KKDDDDBSSSAACCCCWWCCAABBKK.....",
    "......................KKDDDDBSASAACCCCWWCCAABBKK...",
    "........................KKDDDDBSSSAACCCCWWCCAABBK..",
    "..........................KKDDDDBSSSAACCCCWWCCABBK.",
    "............................KKDDDDBSSSAACCCCCCABBDK",
    "..............................KKDDDDBSSSAACCCCASBDK",
    "................................KKDDDDBSSSAAAASBBDK",
    "..................................KKDDDDBSSSSSSBBDK",
    "....................................KKDDDDBSSBBBDDK",
    "......................................KKDDDDDDDDDK.",
    "........................................KKDDDDDDK..",
    "..........................................KKKKKK..."
  ] };
  const near = { x: 17, y: -4, rows: [
    "..............KKKKKK.............",
    "............KKDDDDDDKK...........",
    "...........KBBBBDDDDDDKK.........",
    ".........KKBBBBBBBDBBBBBKK.......",
    "........KBBBBBBBBSSSSSBBBBK......",
    "........KSSBBBBSSBBBBDDBBBBK.....",
    ".......KSSSSSBSBBBBBBBBBDDBK.....",
    "......KSSSSSSSBBBBBBKKKKBDDBK....",
    ".....KSSSSSSSBBBBKKKDDDDKKDBK....",
    ".....KSSSSSSBBBBKBBBBDDDDDKKK....",
    "....KSSSSSSBBBBKBBBBBBBDBBBDKK...",
    "...KAAASSSSBBBKSSBBBBBSSSSSBBK...",
    "...KAAAAASBBBKSSSSSBBSBBBBBBBBK..",
    "..KBBBAAABBBKSSSSSSBSBBBBBBDDBK..",
    "..KBBBBBABBBKSSSSSSSBBBBBBBBDDBK.",
    "..KBBBBBBBBKSSSSSBBBBBBBBBBBBDBK.",
    ".KBBBBBBBBKAAASSSBBBBBBBBBBBBDDK.",
    ".KDDBBBBBBKBBAAABBBBBBBDDBBBBDDBK",
    ".KDDDDBBBBKBBBBBBBBBKKKKKDBBBBDBK",
    ".KDDDDDBBKBBBBBBBBBKAAABBKKBBBDDK",
    "KDDDDDDBBKDDBBBBBBKACCCAABBKBBDDK",
    "KDDDDDDBBKDDDDBBBKDACCCCCSSBKDDDK",
    "KDDDDDBBBKDDDDBBBKSACCCCCCCSBKDDK",
    "KDDDDDBBKDDDDDBBBKDSACCSCCCCSDKK.",
    "KBBDDDBBKDDDDDBBBKDSSASCCBBCSDKK.",
    "KBBBBDBBKBBDDBBBBKDDSSSCBBBSSDKK.",
    "KBBBBBBBKBBBBBBBBBKDDBSSBBCSSDKK.",
    "KBBBBBBBKBBBBBBBBBBKDDSSSSSSDDK..",
    "KBBBBBBBBKBBBBBBBBBDKDDSSSSDDKK..",
    ".KBBBBBBBKBBBBBDBBBBDKKDSSDDKK...",
    ".KBBBBBBDKBBBBBBBBBBBBBKKKKKDK...",
    ".KBBBBBBBBKBBBBBBBBBBBBBBDDDK....",
    "..KDBBBBBBKDDBBBDBBBBBBBDDDK.....",
    "..KDDDBBBDBKDDDBBDBBBBDDDDDK.....",
    "...KDDDDBBDBKKDBBDDDDDDDDKK......",
    "....KKDDBBDDDDKKBBDDDDDDK........",
    "......KKDBBDDDDDKKBBBKKK.........",
    "........KKDBBBDDKKKKK............",
    "..........KKKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 35, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const lift=pulse(t,6,16,26,41);
    const y=-Math.round(lift*6);
    const shake=t>=16&&t<27?[1,0,-1,0][t%4]:0;
    paint(rear,shake,y);
    paint(shaft,shake,y);
    paint(near,shake,y);
    return canvas;
  };
})();
return dumbbell_iso;
},
function(){
const whistle_iso = (() => {
  // ホイッスル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const whistle = { x: -5, y: 0, rows: [
    "....................................KKK.........................",
    "...................................KWWCKK.......................",
    "..............................KKKKKCCCWWCKK.....................",
    "............................KKSSSCCCCCCCWWCKK...................",
    "..........................KKSSSCCCAAACCDCCWWCKK.................",
    "........................KKSSSCCCAAAAADDKDDCCWWCKK...............",
    "......................KKSSSCCCAAAAADDKKKKKDDCCWWCKK.............",
    "....................KKSSSCCCCCCAADDKKBBKKKKKDDCCWWCKK...........",
    "..................KKSSSWCCCCCCCDDKKBBBBBBKKKKKDDCCCCCKK.........",
    "................KKWWWWWCCCCCCCDDKBBBBBBBBBBKKKKDDCCCCCCKK.......",
    ".....KKKKKKK...KWWWWWWWCCCCCCACWDDBBBBBBBBBBKDDWACCCCCCCCKK.....",
    "...KKCCCCCCCKKKWWWWWWDDDDCCCCAAAWWDDBBBBBBBDDWWAAAACCCCCCCCKK...",
    "..KCCCCCWWWCCKWWWWWDDDDDDDDDAAAAACWWDDBBBDDWWAAAAAAAACCCCCCCCKK.",
    ".KCCCWWWCCCCKWWWDDDAAAAAWWWCDBAAAACCWWDDDWWAAAAAAAAAAAACCCCCCWWK",
    ".KCWWCCBBBCKWWWDDAAAAAAWWWWCCCDBAASWCCWWWCCCCAAAAAAAAAAAACCWWCAK",
    "KCWCCBBBKKBKWWDDSAAAAAAWWWCCCCCDBSSSWWCCCCCCCCCAAAAAAAAAAWWCAAAK",
    "KCCCBBKK..KWWWDDSAAAAAAWWWCCCCCCDBSSSSWWCCCCCCCCCAAAAAAWWAAAAAAK",
    "KCCCBK....KWWDDSSAAAAAAWWWCCCCCCADBSSSSSWSCCCCCCCCCAAWWAAAAAKAAK",
    "KCCBBK...KWWWDSSAAAAAAAWWWCCCCCCAABSSSSSSSWWCCCCCCCWWAAAAAKKKAAK",
    "KCCBK....KWWDDSSAAAAAAWWWCCCCCCCAAABSSBSSSSSWWCCCWWCAAAAKKKKKAAK",
    "KCCBK....KWWDDSSAAAAAAWWWCCCCCCAAASBBSBSSSSSSSWWWCAAAAKKKKKKKAAK",
    "KCCCBK...KWWDDSSAAAAAAWWWCCCCCCAAASSBSBBSSSSSSSSCAAAKKKKKKKBBAAK",
    "KSCCBK...KWWDDSSAAAAAAWWWCCCCCCAAASSBBBBSSSSSSSSCAAKKKKKKBBBAAAK",
    ".KCCCBK..KWWDSSAAAAAAAWWWCCCCCCAAASSSBBBSSSSSSSSCAAKKKKBBBAAAADK",
    ".KSCCBBKKKWWDSSAAAAAAWWWCCCCCCCAAASSSBBBBSSSSSSSCAAKKBBBAAAADDDK",
    "..KSCCCBBKWWDDSAAAAAAWWWCCCCCCAAASSSSBBBBSSSSSSSCAABBBAAAADDDDK.",
    "...KSCCCCKWWDDSAAAAAAWWWCCCCCCAAASSSSBBBBSSSSSSSCAABAAAADDDDKK..",
    "....KSSCCKWWWDAAAAAAAWWWCCCCCCAAASSSSBBBBDSSSSSSCAAAAADDDDKK....",
    ".....KKSSKWWWDAAAAAAWWWWCCCCCCAAASSSSSBBBDDDSSSSCAAADDDDKK......",
    ".......KKKKWWDAAAAAAWWWCCCCCCAAAASSSSSBBBDDDDDDSAADDDDKK........",
    "..........KWWWDAAAAAWWWCCCCCCAAASSSSSBBBDDDDDDDDDDDDKK..........",
    "..........KWWWDAAAAAWWWCCCCCCAAASSSSSBBBDDDDDDDDDDSK............",
    "...........KWWBDAAAAWWWCCCCCCAAASSSSSBBBDDDDSSSSSSBK............",
    "...........KWWCDAAAWWWCCCCCCCAAASSSSSBBDDDSSSSSSBBK.............",
    "............KCCCDAAWWWCCCCCCAAAASSSSSBBDDSSSSSBBBK..............",
    ".............KCCBDAWWWCCCCCCAAASSSSSBBDDSSSSBBBBK...............",
    ".............KCCCBDWWWCCCCCCAAASSSSCBBDDSSBBBBBK................",
    "..............KCCCBBWWCCCCCCAAASSSCBBBDSBBBBBBK.................",
    "...............KCCABBCCCCCCCAAASSSCBBDDBBBBBKK..................",
    "................KCAAABBCCCCAAASSCCBBBDBBBBKK....................",
    ".................KAAAAABBBBBBBCCBBBBDBBBKK......................",
    "..................KAAAASSSBBBBBBBBBBBBKK........................",
    "...................KKAASSSSSSBBBBBBBKK..........................",
    ".....................KKSSSSSSBBBBBKK............................",
    ".......................KKKKKKKKKKK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 18, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const blow=pulse(t,3,5,10,13)+pulse(t,16,19,24,27);
    const offset=Math.round(Math.sin(t*Math.PI/2)*1.4*blow);
    paint(whistle,0,offset);
    const light=pulse(t,19,25,26,34);
    if(light){
      const r=Math.round(3*light);
      line("W",24-r,29+offset,24+r,29+offset);
      line("W",24,29+offset-r,24,29+offset+r);
    }
    return canvas;
  };
})();
return whistle_iso;
},
function(){
const bowlingpin_iso = (() => {
  // ボウリングのピン　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", B: "#515778", S: "#a7a5be", A: "#ccc8dc",
    C: "#eeeef7", W: "#fffefe", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980"
  };
  const pin = { x: -17, y: 0, rows: [
    "..............WWWWWCS..............",
    "............WWWWWWWWCAS............",
    "..........WWWWWWWWWWWCCAS..........",
    ".........WWWWWWWWWWWWCCAAS.........",
    "........WWWWWWWWWWWWWCCCAAS........",
    ".......WWWWWWWWWWWWWWCCCCAAS.......",
    ".......WWWWWWWWWWWWWWCCCAASS.......",
    "......WWWWWWWWWWWWWWWCCCCAASB......",
    "......CWWWWWWWWWWWWWCCCCAAASB......",
    "......CWWWWWWWWWWWWCCCCCAASSB......",
    "......CWWWWWWWWWWWCCCCCAAASSB......",
    "......CCWWWWWWWWCCCCCCAAASSBB......",
    "......CCCCCCCCCCCCCCCAAASSSBB......",
    ".......ACCCCCCCCCCCAAAASSBBB.......",
    ".......AACCCCCCCCAAAAASSSBBB.......",
    "........AAAAAAAAAAAASSSBBBB........",
    "........RRCCCCCCAAAAASSSBMM........",
    ".........ERRRRRRRREEMMMMMM.........",
    "..........RPPPPPPPRRRRRRM..........",
    "..........RRRPPRRRRRRRREM..........",
    "...........WWPPRRRRRRRAS...........",
    "...........WWWWWWWWCCAAS...........",
    "...........WWWWWWWWCCAAS...........",
    "...........RRWWWWWWCCARM...........",
    "...........RRPPPRRRRRRRM...........",
    "...........RRPPPRRRRRRRM...........",
    "...........RRPPPRRRRRRRM...........",
    "..........WWPPPPPPPPRRRCA..........",
    "..........WWWWWWWWWWWWCCA..........",
    ".........CWWWWWWWWWWWWWCAA.........",
    "........CCWWWWWWWWWWWWWCCAS........",
    ".......CCWWWWWWWWWWWWWWWCCAS.......",
    "......CCWWWWWWWWWWWWWWWWCCCAS......",
    ".....CCWWWWWWWWWWWWWWWWWWCCCAS.....",
    "....CCWWWWWWWWWWWWWWWWWWWWCCCAS....",
    "...CCCWWWWWWWWWWWWWWWWWWWWCCCAAS...",
    "..CCCWWWWWWWWWWWWWWWWWWWWWCCCCAAS..",
    "..CCCCWWWWWWWWWWWWWWWWWWWWCCCCAAS..",
    ".CCCCCWWWWWWWCWWWWWWWWWWWWWCCCAAAS.",
    ".CCCCCWWWWWWCCWWWWWWWWWWWWCCCCAAAS.",
    ".CCCCCWWWWWCCCWWWWWWWWWWWWCCCCAAAS.",
    "CCCCCCWWWWWCCWWWWWWWWWWWWWCCCCCAASS",
    "CCCCCCWWWWCCCWWWWWWWWWWWWCCCCCAAASS",
    "CCCCCCCWCCCCCWWWWWWWWWWWWCCCCCAAASS",
    "CCCCCCCCCCCCCWWWWWWWWWWWCCCCCAAAASS",
    "CCCCCCCWWCCCCWWWWWWWWWWWCCCCCAAAASB",
    "CCCCCCCWWCCCCWWWWWWWWWWCCCCCAAAASSB",
    "CCCCCCCCCCCCCWWWWWWWWWCCCCCCAAAASSB",
    ".CCCCCCCCCCCCCWWWWWWWCCCCCCAAAASSB.",
    ".CCCCCCCCCCCCCWWWWWWCCCCCCAAAASSSB.",
    ".CCCCCCCCCCCCCWWWWCCCCCCCAAAAASSSB.",
    "..CCCCCCCCCCCCWWWCCCCCCCAAAASSSBB..",
    "..CCCCCCCCCCCCWCCCCCCCCAAAAASSSBB..",
    "...AACCCCCCCCCCCCCAAAAAASSSSBBBB...",
    "...AAACCCCCCCCCCAAAAAAASSSSBBBBB...",
    "....AAAACCCCCCAAAAAAAASSSSBBBBB....",
    ".....SAAAAAAAAAAAAAAASSSSBBBBB.....",
    "......SAAAAAAAAAAAASSSSSBBBBB......",
    "......SAAAAAAAAAAASSSSSBBBBBB......",
    ".......BAAAAAAAAAAAAAAAAAAAB.......",
    "........BBSAAAAAAAAAAAAASBB........",
    "...........BBBSSSSSSSBBB..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const rock=Math.sin(t*Math.PI/10)*pulse(t,0,6,10,45);
    turn(pin,0,59,5.56*rock,0,0,true);
    return canvas;
  };
})();
return bowlingpin_iso;
},
function(){
const guitar_iso = (() => {
  // アコースティックギター　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#482426", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", O: "#c36b32", H: "#703422", w: "#997759",
    y: "#795142", T: "#e99147", F: "#ffe6a9", I: "#ffc779",
    J: "#9c4926"
  };
  const guitar = { x: -1, y: -6, rows: [
    "..............................................KKK...............",
    ".............................................KKKKK..............",
    "............................................KKWWAKK.............",
    "...........................................KKAWWAAKK............",
    "..........................................KKKKAAAKK.............",
    ".........................................KKKKKBBKDKKKK..........",
    "........................................KKWWAKKKDDDHHHK.........",
    ".......................................KKAWWAAKHHDDWAOHK........",
    "......................................KKKKAAAKKHIODBDOOHK.......",
    ".....................................KKKKKBBKDHIOOODOOOOHK......",
    "....................................KKWWAKKKDDDOOOOOOOOOOK......",
    "...................................KKAWWAAKKHDDWAOOOOOOWAHK.....",
    "....................................KKAAAKKKIODBDOOOOODBDOHK....",
    "....................................KKBBKDKIOOODOOOOOOODDDOHK...",
    ".....................................KKKDDDOOOOOOOOOOOOODDDKKK..",
    "......................................KKKDDWAOOOOOOWAOOOODKWAKK.",
    ".......................................KBDDBDOOOOODBDOOOOKWWAAKK",
    "........................KKKKKKKKK.....KJDBDDHFOOOOODDDOOOHKAABKK",
    "......................KKIIIIIIIIIKKK.KJDDDBDDHFOOOOODDDKKHKKBKK.",
    "....................KKIIOOOOOOOOOIIIKJDDDDDBDDHWAOOOODKWAKKKKK..",
    "...................KIIOOIFFFFFTTTOOOBDDDDDDDBDDBDOOOOKWWAAKKK...",
    "..................KIOOIFFIIIITTTTTTJDBDDDDDDDBDDDDOOHHKAABKK....",
    ".................KIOIFFIIIIITTTTTTJDDDBDDDDDDDBDDDDKKHKKBKK.....",
    ".................KIOIIIIIIITTTTTTJDDDDDBDDDDDDDBHDKWAKKKKK......",
    "................KIOIIIIIIITTTTTTBDDDDDDDBDDDDDDDDKWWAAKKK.......",
    "................KIOIIIIIITTTTTTJDBDDDDDDDBDDDDDDKKKAABKK........",
    "...............KIOIIIIIITTTTTTJDDDBDDDDDDDBDDDDK..KKBKK.........",
    ".............KKKIOIIIIITTTTTTJDDDDDBDDDDDDDBDDK....KKK..........",
    ".........KKKKIIIIIIIIITTTTTTBDDDDDDDBDDDDDDDDK......K...........",
    ".......KKIIIIOOOIIIIITTTTTTJDBDDDDDDDBDDDDDDK...................",
    "......KIIOOOOIIIIIHHHHHHHTJDDDBDDDDDDDBDDDDOIK..................",
    ".....KIOOIIIIIIIHHIIIIIIIHHDDDDBDDDDDDDBDDOOIK..................",
    "....KIOIIIIIFFIHIIIJJJJJJIHHDDDDBDDDDDDDDOOOIK..................",
    "...KIOIIIIFFFIHIIJKKKKKKKJHHHDDDDBDDDDDDOOOOIK..................",
    "..KIOIIIIFFFFIHIJKKKKKKKKKJHHHDDDDBDDDDOOOOIHK..................",
    "..KIOIIFFFFFIHIIKKKKKKKKKKKJHHHDDDDBDDOOOOOIJK..................",
    ".KIOIIFFFFIIIHIJKKKKKKKKKKKKJHHHDDDDDOOOOOOIJK..................",
    ".KIOIIFFFIIIIHIJKKKKKKKKKKKKKIIHHDDDOOOOOOIHJK..................",
    "KIOIIFFIIIIITHIJKKKKKKKKKKKKKJIHHHDOOOOOOOIJJK..................",
    "KIOIIIIIHIITTHIIKKKKKKKKKKKKKJIHOHOOOOOOOIHJK...................",
    "KIOIIIIJHHTTTTHIJKKKKKKKKKKKKJIHOOOOOOOIIHJJK...................",
    "KIOIIIDDJHHTTTHIIJKKKKKKKKKKKIIHOOOOOIIHHJJJK...................",
    "KIOIIIIDDJHHTTTHIJJKKKKKKKKKJIHOOOOOIHHJJJJK....................",
    "KIOIIIITDDFHHTTHHIIJKKKKKKKJIIHOOOOIHJJJJJJK....................",
    "KIOIIITTTDDFHHTTHHIIJJJJJJIIIHOOOOOIJJJJJJK.....................",
    "KIOIITTTTTDDFHHTTTHHIIIIIIIHHOOOOOIHJJJJJK......................",
    "KHIOTTTTTTTDDFHHTTTOHHHHHHHOOOOOOOIJJJJKK.......................",
    "KJIOTTTTTTTTDDFHHTOOOOOOOOOOOOOOOIHJJKK.........................",
    "KJHIOTTTTTTTTDDFHHOOOOOOOOOOOOOOOIJJK...........................",
    "KJJIOTTTTTTTTTDDFHHOOOOOOOOOOOOOIHJJK...........................",
    "KJJHIOTTTTTTTTTDDFHHOOOOOOOOOOOOIJJK............................",
    ".KJJIOTTTTTTTTOODDFHHOOOOOOOOOOIHJJK............................",
    ".KJJHIOTTTTTTOOOODDHDDOOOOOOOOOIHJK.............................",
    "..KJHHIOOTTTOOOOOODDDOOOOOOOOOIHHJK.............................",
    "..KJHHHIIOTOOOOOOOODOOOOOOOOOIHHHK..............................",
    "...KHHHHHIOOOOOOOOOOOOOOOOOOIHHHHK..............................",
    "...KHHHHHHIIIOOOOOOOOOOOOOIIHHHHK...............................",
    "....KHHHHHHHHIIIOOOOOOIIIIHHHHHHK...............................",
    ".....KHHHHHJJHHHIIIIIIHHHHHHHHHK................................",
    "......KHHHHJJJJJHHHHHHJHHHHHHHK.................................",
    ".......KKHHJJJJJJJJJJJJHHHHHHK..................................",
    ".........KHJJJJJJJJJJJJHHHHHK...................................",
    "..........KKKJJJJJJJJJJHHHKK....................................",
    ".............KKKJJJJJJKKKK......................................",
    "................KKKKKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(guitar);
    for(let i=0;i<6;i++){
      const wave=pulse(t,3+i*4,5+i*4,7+i*4,17+i*4);
      const color=i%2?"w":"y";
      for(let j=0;j<=32;j++){
        const bend=Math.round(wave*Math.sin(j*Math.PI/32)*Math.sin(t*2.1+i));
        if(i===0||i===5||wave>.3){
          dot(10+i+j,38+i-j+bend,wave>.32&&j<19?"I":color);
        }
      }
    }
    return canvas;
  };
})();
return guitar_iso;
},
function(){
const violin_iso = (() => {
  // バイオリン　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#32202c", B: "#60414c", O: "#bf3616",
    H: "#5f1d19", y: "#94755f", T: "#e96422", F: "#ffe7a4",
    I: "#ffae55", J: "#922517", k: "#634442"
  };
  const body = { x: -2, y: -5, rows: [
    ".............................................KK.................",
    "............................................KDDK......KKKKK.....",
    "...........................................KDBDDK...KKHOOOOKK...",
    "...........................................KDDBDDK.KHOIIIIIOHK..",
    "............................................KDDDDKKHOIOHHHHIOHK.",
    "........................................KK...KDDDDKOIHHTTTTHIOK.",
    ".......................................KDDK...KKDDHIHHTTHHTHOOHK",
    "......................................KDBDDK....KDHOHHTOIOTHHOHK",
    "......................................KDDBDDK.KKKOHOOHTOOOTHHOHK",
    ".......................................KDDDDKKDHOOHOOHHTTTHHOOHK",
    "........................................KDDDDDBOOOHHOOHHHHHOOHHK",
    ".........................................KKDDDOOOOOHHOOHHHOOHHK.",
    "..........................................KDDDDOOOOHHHOOOOHHHHK.",
    ".........................................KDBODDDOOOJHHHHHHHHHK..",
    "........................................KDBOOODDDOJJHHHHHHHDK...",
    ".......................................KDBBOOOODDDJHHHKKKDBDDK..",
    "..............................KK......KDBBHOOOOODDDHDDHKKDDBDDK.",
    ".........................KKKKKHHKKKKKKDBBDDHOOOJJDDDDDDHKKDDDDK.",
    ".......................KKHHHHHJJHHHHHDBBDDDHHJJJHHDDDDHHHKKDDK..",
    "....................KKKHHJJJJJTTJJJJDBBDDDDDHHHHHDDDDDDHK..KK...",
    "...................KHHHJJTTTTTIIIIIDBBDDDDDDDDHDDDDDDBDDK.......",
    "...................KHHJTTTTTIITTTTDBBDDDDDDDDDDDDDDHDDBDDK......",
    "...................KHHHJTTIITTTTTDBBDDDDDDDDDDDDDDHHHDDDDK......",
    "...................KHHHHJTTTTTTTDBBDDDDDDDDDDDDDDHHHKKDDK.......",
    "...................KHHHHJTTTTTTDBBDDDDDDDDDDDDDDHHHK..KK........",
    "....................KHHHHJTTTTDBBDDDDDDDDDDDDDDHHHK.............",
    ".............K.......KHHHJTTTDBBDDDDDDDDDDDDDDHHHK..............",
    "............KHK.......KHJTTTDBBDDDDDDDDDDDDDDHHHK...............",
    "............KHHK......KHJTTDBBDDDDDDDDDDDDDDHHHK................",
    "...........KHJJHKKKKKKHJTTDBBDDDDDDDDDDDDDDHHHHK................",
    "..........KKHJTJHHHHHHJTTDBBDDDDDDDDDDDDDDHHHJHK................",
    ".......KKKHHTTTTJJJJJJTTDBBDDDDDDDDDDDDDDHHHJJJHK...............",
    "......KHHHJJTTTTTTTTTTTTHDDDDDDDDDDDDDDDHHHJJJJHK...............",
    "....KKHJJJTTTTKKTTTTTTTOOHDDDDDDDDDDDDDHHHJJJJHHK...............",
    "...KHHJTTTTTTTKKKTTTTTOOOHHDDDDDDDDDDDHHHJJJJJHJK...............",
    "...KHJTTTTTTTITTKTTTTOOOOOHHDDDDDDDDDHHHJJJJJJHJK...............",
    "..KHJTTTTTTIIIKKKHTTOOOOOOOHHDDDDDDDHHHJJJJJJHHJK...............",
    ".KHJTTTTTIIIIKKHHIHOOOOOOOOTHHDDDDDHHHJJJJJJJHJK................",
    ".KHJTTTTIIIIKKTHHHFHOOOOOOTTTHHDDDHHHJJJJJJJJHJK................",
    ".KHJTTTIIIKKKTTTHHHFHOOOOTTTTTTHDHHHTJJJHHJJJHJK................",
    "KHJTTTIIIIKKKTTTOHHHFHOOOTTTTTTKKHHTJHHHHHHHHHK.................",
    "KHJTTTTITTTTTTDKOOHHHFHTTTTTTTTKKKTTHHHHJJHHHHK.................",
    "KHJTTTTTTTTTTDDDKOOHHHFHTTTTTTKKTKTHHHHHJJJJJHK.................",
    "KHJTTTTTTTTTKDBDDKOOHHHFHTTTTKKTTTJHHHHHJJJJJJK.................",
    "KHJTTTTTTTTKDBDDDDKTTHHHFHTTKKTTTJHHHHHHKKJJJJK.................",
    "KHJTTTTTTTTDDBDDDDDKTTHHHIHTKKTTJJHHHKKK..KKKJK.................",
    "KHHJTTTTTTKDBDDDDDDDKTTHHHKKKTTTJJHHK........K..................",
    "KJHJTTTTTODDBDDDDDDKKKTTHHHKKTTJJJHHK...........................",
    "KJHHJTTTODDBDDDDDDKKKTTTTHHHTTJJJJJHK...........................",
    "KJJHJTTOKDBDDDKKDKKKTTTTTTTTTJJJJJJHK...........................",
    ".KJHHJOODBBBBDDDKKKOOOTTTTJJJJJJJJJHK...........................",
    ".KJJHJDBBBBBBDDDDKOOOJJJJJJJJJJJJJJJHK..........................",
    "..KJHBBBBBBBDDDDDKKOJJJJJJJJJJJJJHHHHK..........................",
    "..KJBBBBBBDDDDDDDKKJJJJJJJJJJJJJHHHHHK..........................",
    "..KDBBBBDDDDDDDDKKKJJJJJJJJJJJJHHHHHHK..........................",
    ".KDDDDDDDDDDDDDKKKJJJJJJJJJJJJHHHHHHHK..........................",
    ".KDDDDDDDDDDDDKKKKJJJJJJJJJJJHHHHHHHHK..........................",
    ".KDDDDDDDDDDDKKKKJJJJJJJJJJJHHHHHKKKK...........................",
    ".KKDDDDDDDDKKKKKJJJJJJJJJHHHHHHHK...............................",
    "..KKKDDDKKKKKKKHHHHHHHHHHHHHHHHK................................",
    "...KKKKKKKKKKJJHHHHHHHHHHHHHHHHK................................",
    "....KKKKKKKJJJJHHHHHHHHHHHHHHKK.................................",
    ".....KKKKK.KKJJHHHHHHHHHHHHHK...................................",
    ".............KKKHHHHHHHHHKKK....................................",
    "................KKKKKKKKK......................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(body);
    for(let s=0;s<4;s++){
      const chord=pulse(t,s*4,5+s*4,15+s*4,29+s*4);
      for(let i=0;i<=31;i++){
        const vibration=Math.round(chord*Math.sin(i*Math.PI/31)*Math.sin(t*2.3-s));
        const tone=chord>.55&&s===Math.floor(t/6)%4?"I":s===0||s===3?"y":"k";
        dot(13+s+i,38+s-i+vibration,tone);
      }
    }
    const glow=pulse(t,17,25,28,40);
    if(glow>0){
      const x=5+Math.round(5*glow);
      line("F",x,44-x,x+2,44-x);
    }
    return canvas;
  };
})();
return violin_iso;
},
function(){
const saxophone_iso = (() => {
  // サックス　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", D: "#352033", B: "#735361", W: "#fffeff",
    G: "#ffbd19", Y: "#ffeb67", O: "#db7510", H: "#6d2f1a",
    F: "#fff8cd", I: "#fff0a1", J: "#b44b15"
  };
  const sax = { x: -1, y: -2, rows: [
    "..............KKKKK..............................................",
    "............KKJJJJJKKK...........................................",
    "...........KGHOHGGGJJJKK.........................................",
    "..........KGYHOHYYYGGGJJK........................................",
    ".........KHGYHHOHIYYYYGJJK.......................................",
    ".........KOGDHHOHYIIYYYGJJK......................................",
    "........KKDBBBHHOHYYIIYYGJJK.....................................",
    "......KKBBBBBBHHOHYYYYIYYGJJK....................................",
    ".....KBBBBBBBBDHOHYYYYYIYYGJJK...................................",
    "...KKBBBBBDDDDDHHOHYYYYIYYGJJHK..................................",
    "..KDBBBDDDDDDDDHHOHYYYYYIYGOJJK..................................",
    ".KDBBDDDDDDDDDDDHHHGYYYYIYYGJJK..................................",
    "KDDDDDDDDKKKHHHHHHHOGYYYIYYGJJHK.................................",
    ".KDDDDDKK...KKKHHHHOGYYYIYYGOJJK.................................",
    ".KDDKKK........KKKHOGYYYIYYGOJJK.....KKKKKKKK....................",
    "..KK..............KHGYYYIYYGOJJK...KKYYYYYYYYKKK.................",
    "..................KHGYYIYYYGOJJK..KYYYYYYYYYYYYYKKK..............",
    "..................KOGYYIYYYOOOJK.KYYYJJHHHHJWWYYYYYKK............",
    "..................KGYYYIYYHGOOHK.KYYJHHHHHHHHHWWWYYYYKK..........",
    ".................KHGYYIYYYOGIOHKKYYJHHHHHHHHHHHHHWWYYYYK.........",
    ".................KOGYYIYYHGOIOHKKYYJHHDDDDDDDHHHHHHJJYYYK........",
    ".................KOGYYYYYHGIOHHKKGYYHDDDDDDDDDDDHHHHHJYYYK.......",
    ".................KGYYYYYOOGIOHK.KFYYJDDDDDDDDDDDDDHHHHHJYYKK.....",
    "................KHGYYYYYHGOIOHK.KOFYJDDDDDDDDDDDDDDDHHHHJYYYK....",
    "................KOGYYYYYHGOIHHK.KHFWYJDDDDDDDDDDDDDDDHHHHJYYK....",
    "................KGYYYYYYHGIOHK...KWWWYJHHHHDDDDDDDDDDDHHHHJYYK...",
    "...............KHGYYYYYOOGIOHK...KHWWWWJHHHHHDDDDDDDDDDHHHHJYYK..",
    "...............KOGYYYYYHGOIOHK....KHWWWWJHHHHHHDDDDDDDDDHHHHJYYK.",
    "...............KGYYYYYYHGIOHHK....KHOWWWWJHHHHHHHDDDDDDDDHHHJYYK.",
    "..............KHGYYYYYYOGIOHK......KHOGWWWYDHHHHHHDDDDDDDDHHHYYK.",
    "..............KOGYYYYYHGOIOHK.......KHOGWFYYJDHHHHHDDDDDDDHHHJYYK",
    "..............KGYYYYYYHGOIHHK........KHOOGFFYYJDHHHHDDDDDDHHHJYYK",
    ".............KHGYYYYYYOGIOHK..........KHHOGGFFYYJJDDDDDDDHHHJYYGK",
    ".............KOGYYYYYHGOIOHK..........KJHHOOGGFFYYYJJJHHHHJJYYYGK",
    ".............KGYYYYYYHGOIHHK..........KJGYHHOOGGGYYYYYYYYYYYYYGOK",
    "............KHGYYYYYYOGOIHK..........KGOGYFYHHOOGGGGYYYYYYYYGGOHK",
    "............KOGYYYYYHGOIOHK..........KJGGYFYYHHHOOOGGGGGGGGGGOHK.",
    "............KOGYYYYYHGOIHHK.........KJJGYYFYYYGGHHHOOOOOOOOOOHK..",
    "............KGYYYYYYHGOIHK..........KGGGYFYYYGGGGGOHHHHHHHHHHK...",
    "...........KHGYYYYYYOGIOHK..........KYGYYFYYYGGGGOOOJJJJKKKKK....",
    "...........KOGYYYYYHGOIOHK.........KGGGYYYYYGGGGOOOJJJJJK........",
    "...........KGYYYYYYHGOIHHK.........KYGGGYYYYGGGOOOJJJJJK.........",
    "..........KHYYYYYYYOGOIHK.........KJYJGGGGYGGGOOOJJJJJK..........",
    "..........KYYYYYYYHGOIOHK.........KGYJJJGGGGGOOOJJJJJK...........",
    "..........KYYYYYYYHGOIHHK.........KYYYJJJJGGOOOJJJJJJK...........",
    "..........KYYYYYYYHOOOHK.........KYYYYIYJJJJOOJJJJJJK............",
    "..........KOYFYYYYHHHHHK........KYYYYIYYYJJJJJJJJJKK.............",
    "..........KOYFYYYYYHHHJK.......KYOYYYYYYYYJJJJJJOJK..............",
    "..........KOYFYYYYYYGJJK......KYHHOYYYYYYYYYJJGOOJK..............",
    "..........KHYYFYYYYYYGJJK....KYYYHHOYYYYYYYYYGOOJK...............",
    "..........KHOYFYYYYYYGJJHK..KGYYYYHHOYYYYYYYGGOOJK...............",
    "..........KHOYFYYYYYYYGGJJKKJYYYYYHHHOOYYYYGGOOJK................",
    "...........KHOYFYYYYYYYYGGGGJYYYYYYHHHYOOYGGOOJJK................",
    "...........KHOYYFYYYYYYYYYYYJYYYYYYYHHHHYOOOOJJK.................",
    "...........KHHOYFYYYYYYYYYYYJGYYYYYYYHHHHHOOJJK..................",
    "............KHHOYFYYYYYYYYYYJGYYYYYYYYHHHHHJJK...................",
    ".............KHOOYYYYYYYYYYYJGGYYYYYYYGGHHJJK....................",
    ".............KHHOOGYYYYYYYYYYJGGGYYYGGGOOJJK.....................",
    "..............KHHOOOYYYYYYYYYJJGGGGGGGOOJJK......................",
    "...............KHHJOOOYYYYYGGGJJOOOOOOOJJK.......................",
    "................KHHHJOOOYYOOOOOJJJJJJJJJK........................",
    ".................KHHHHJOOOOOOJJJJJJJJJKK.........................",
    "..................KKHHHHJJJJJJHHHHHKKK...........................",
    "....................KKHHHHHHHHHHKKK..............................",
    "......................KKKKKKKKKK................................."
  ] };
  const key = { x: -5, y: -4, rows: [
    "..KKKKKK...",
    ".KIWWIIYK..",
    ".KIWWIIYYK.",
    "KOIIIIIYYOK",
    "KOYYYYYYYOK",
    "KOOYYYYYOOK",
    "KHOOOOOOOHK",
    "KHHOOOOOHHK",
    ".KHHHHHHHK.",
    "..KKHHHKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 48;
    paint(sax);
    [[22,15],[20,23],[18,31],[15,39]].forEach(([x,y],i)=>{
      const press=pulse(t,3+i*6,6+i*6,10+i*6,14+i*6);
      stretch(key,0,0,1-press*.24,1-press*.23,x-Math.round(press),y+Math.round(press));
    });
    return canvas;
  };
})();
return saxophone_iso;
}
]);
