window.pixelBatch("1791-iso",[
function(){
const analogstick_iso = (() => {
  // アナログスティック　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const socket = { x: -32, y: -11, rows: [
    ".........................KKKKKKKKKKKKK...........................",
    "....................KKKKKCCCCCCCCCCCCCKKKKK......................",
    "................KKKKCCCCCCCCCCCCCCCCCCCCCCCKKKK..................",
    ".............KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK...............",
    "...........KKCCCCWWWCCCCBBBBBBBBBBBBBBBBBCCCCCCCCCKK.............",
    "..........KCCCWWWCCCWBBBBBBBBBBBBBBBBBBBBBBBBCCCCCCCKK...........",
    "........KKCCWWCCCBWWBBBBDDDDDDDDDDDDDDDDDBBBBBBBCCCCCAKK.........",
    ".......KCCWWCCCBWWBBDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBCCCCCAK........",
    "......KCCWCCCBWWBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBCCCCAK.......",
    ".....KCCWCCBWWBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBCCCAKK.....",
    "....KCCWCCWWBDDDDDDDDDDDKKKKKKKKKKKKKKKKKDDDDDDDDDDDBBBCCCAAK....",
    "...KCCWCCWBBDDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDDBBBCCCAAK...",
    "..KCCWCCWBDDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDDBBCCCAK...",
    ".KCCCWCBWDDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDDBBCCCAK..",
    ".KCCWCCWBDDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDDBBCCCAAK.",
    ".KCCWCWBDDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDDBBCCAAK.",
    "KCCWCWBBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBBCCCAK.",
    "KCCWCCBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBCCCAAK",
    "KCCCCCBDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDBCCCAAK",
    "KCCCCCBDDKKKKKKKKKKKKKKKDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKDDBCCCAAK",
    "KCCCCCBDDKKKKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKDDBCCCAAK",
    "KACCCCBDDKKKKKKKKKDDDDDDDDDBBBBBBBBBBBDDDDDDDKKKKKKKKKKADDBCCAAAK",
    "KSCCCCCBDKKKKKKKDDDDDDDBBBBBBBBBBBBBBBBBBBDDDDDKKKKKKKKADBCCCAASK",
    "KSCCCCCBDKKKKKDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBDDDDDKKKKKAKDBCCCAASK",
    "KBSCCCCCBDKKKDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKADBCCCAASBK",
    "KDSACWCCCDKKDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKKAKDCCCAAASDK",
    "KDSSACWCCCDKDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKAKDCCCAAASSDK",
    "KDBSSACWWCCBKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDAKBCCCAAASSBDK",
    ".KDBSSACWWCCCDKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKDCCCCAAASSBDK.",
    ".KDDBSSACWWWCCCKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKCCCCCAAASSBDDK.",
    ".KDDDBSSAACWWWCCCKKBBBBBBBBBBBBBBBBBBBBBBBBBBBKKCCCCCAAAASSBDDDK.",
    "..KDDDBSSSACCWWWCCCCKKBBBBBBBBBBBBBBBBBBBBBKKCCCCCCCAAASSSBDDDK..",
    "...KDDDBBSSAACCCWWWWCCCCKKKKBBBBBBBBBKKKKCCCCCCCCCAASSSSBBDDDK...",
    "...KDDDDBBSSSAAACCCCWWWCCCCCCCCCCCCCCCCCCCCCCCCAASSSSSSBBDDDDK...",
    "....KDBDDDBBSSSSAAAACCCCCCCCCCCCCCCCCCCCCCCAAASSSSSSSBBDDDDDK....",
    ".....KKBDDDDBBBSSSSAAAAAACCCCCCCCCCCCCAASSSSSSSSSSBBBDDDDDKK.....",
    ".......KBBDDDDBBBBSSSSSSAAAAAAAAAASSSSSSASSSSSSBBBBDDDDDDK.......",
    "........KBBBDDDDDBBBBBBSSSSSSSSSSSSSSSSSSSBBBBBBDDDDDDDDK........",
    ".........KKBBBDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDKK.........",
    "...........KKBBBBDDDDDDDDDBBBBBBBBBBBBBDDDDDDDDDDDDDKK...........",
    ".............KKKBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.............",
    "................KKKBBBBBBBDDDDDDDDDDDDDBBDDDDDKKK................",
    "...................KKKKKBBBBBBBBBBBBBBBBBKKKKK...................",
    "........................KKKKKKKKKKKKKKKKK........................"
  ] };
  const pad = { x: -22, y: -17, rows: [
    "...............KKKKKKKKKKKKKKK...............",
    "...........KKKKdnnnnnnnnnnndddKKKK...........",
    ".........KKdnnnnnnnnnnnnnnnnnnndddKK.........",
    ".......KKnnnnnnnWWWWWWWWbbnnnnnnnnddKK.......",
    "......KnnnnnWWWWbbbbbbbbbbbbbbbnnnnnddK......",
    "....KKnnnnWWWbbbbcccccccccccbbbbbnnnnddKK....",
    "...KdnnnWWbbbcccccccccccccccccccbbbnnndddK...",
    "..KdnnWWWbbcccccccccccccccccccccccbbbnndddK..",
    "..KnnWWbbbcccccccccccccccccccccccccbbbnnddK..",
    ".KnnWnbbcccccccccdddddddddddcccccccccbbnnddK.",
    "KdnWnnbccccccdddddddddddddddddddccccccbnndddK",
    "KnnnnbbccccdbbbdddbbbdddbbbdddbbbdccccbbnnddK",
    "KnnnnbcccdddabbdddabbdddabbdddabbdddcccbnnddK",
    "KnnnnbccddddnnndddnnndddnnndddnnnddddccbnnddK",
    "KnnnnbcdddddddddddddddddddddddddddddddcbnnddK",
    "KnnnnbcdddddddddddddddddddddddddddddddcbnnddK",
    "KdnnnncdddddbbbdddbbbdddbbbdddbbbdddddcnndddK",
    "KcnnnnbdddddabbdddabbdddabbdddabbdddddbnnddbK",
    "KcdnnnndddddnnndddnnndddnnndddnnndddddnndddbK",
    "KccdnnnndddddddddddddddddddddddddddddnndddbbK",
    "KbccdnnnndddddddddddddddddddddddddddnndddbbbK",
    "KacccdnnnnndddddddddddddddddddddddnnndddcbbaK",
    "KabcccdnnnnnndddddddddddddddddddnnnndddcbbbaK",
    "KaabcccddnnnnnnnndddddddddddnnnnnnddddcbbbaaK",
    "KaaabbcccdddnnnnnnnnnnnnnnnnnnndddddcbbbbaaaK",
    ".KaaabddcccdddddnnnnnnnnnnndddddddccbbbbaaaK.",
    "..KaaabbdddccccdddddddddddddddccccbbbbbaaaK..",
    "..KabaaabbbdddcccccccccccccccccbbbbbbaaaaaK..",
    "...KbbaaaabbbbdddccccccccccbbbbbbbbaaaaaaK...",
    "....KKbbaaaaabbbbbbbbbbbbbbbbbbbaaaaaaaKK....",
    "......KbbbaaaaaaaaabbbbbbbaaaaaaaaaaaaK......",
    ".......KKbbbbaaaaaaaaaaaaaaaaaaaaaaaKK.......",
    ".........KKbbbbbbaaaaaaaaaaabaaaaaKK.........",
    "...........KKKKbbbbbbbbbbbbbbaKKKK...........",
    "...............KKKKKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function oval(x,y,rx,ry,c) {
    for(let j=-ry;j<=ry;j++){
      const w=Math.floor(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry))));
      for(let i=-w;i<=w;i++)dot(x+i,y+j,c);
    }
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const radius=pulse(t,3,14,48,59);
    const angle=2*Math.PI*Math.max(0,Math.min(1,(t-14)/34));
    const x=Math.round(8*radius*Math.cos(angle));
    const y=-9+Math.round(5*radius*Math.sin(angle));
    paint(socket);
    for(const [size,color] of [[8,"K"],[6,"D"]]){
      for(let j=0;j<=16;j++){
        oval(Math.round(x*j/16),9+Math.round((y-9)*j/16),size,size-2,color);
      }
    }
    stroke(-3,9,x-3,y,2,"B");
    paint(pad,x,y);
    return canvas;
  };
})();
return analogstick_iso;
},
function(){
const leaderboard_iso = (() => {
  // ランキング　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76", O: "#d97a12", H: "#883b20", T: "#f79f2a",
    F: "#fffbd0", I: "#ffe1ab", J: "#ad531d", j: "#512131"
  };
  const silver = { x: -31, y: -3, rows: [
    "............C............",
    "..........CWWCC..........",
    "........CWWCCWWCC........",
    "......CWWCCCCCCWWCC......",
    "....CCCCCCCCCCCCCCCCC....",
    "..CCCCCCCCCCCCCCCCCCCCC..",
    "WWCCCCCCCCCCCCCCCCCCCCCCW",
    "AWWCCCCCCCCCCCCCCCCCCCWWB",
    "AWCWWCCCCCCCCCCCCCCCWWSBB",
    "AWCCCWWCCCCCCCCCCCWWSSSBB",
    "AWCCCCAWWCCCCCCCWWSSSSSBB",
    "AWCCCCAAAWWCCCWWSSSSSSSBB",
    "AWCCCCAAAAAWWWSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "ACCCCCAAAAAACSSSSSSSSSSBB",
    "AACCCCAAAAAACSSSSSSSSSSBB",
    "AAAACCAAAAAACSSSSSSSSSSBB",
    "ASAAAAAAAAAACSSSSSSSSSBBB",
    "AASSAAAAAAAACSSSSSSSSBBBB",
    "DAAASSAAAAAACSSSSSSBBBBBD",
    "DDDAAASSAAAACSSSSSBBBBDDD",
    ".DDDDAAASSAACSSSSBBBDDDD.",
    "...DDDDAAASSCSSBBBDDDD...",
    ".....DDDDAAASSBBDDDD.....",
    ".......DDDDABBDDDD.......",
    ".........DDDDDDD.........",
    "...........DDD..........."
  ] };
  const bronze = { x: 7, y: 4, rows: [
    "............T............",
    "..........TIITT..........",
    "........TIITTIITT........",
    "......TIITTTTTTIITT......",
    "....TTTTTTTTTTTTTTTTT....",
    "..TTTTTTTTTTTTTTTTTTTTT..",
    "IITTTTTTTTTTTTTTTTTTTTTTI",
    "OIITTTTTTTTTTTTTTTTTTTIIH",
    "OITIITTTTTTTTTTTTTTTIIJHH",
    "OITTTIITTTTTTTTTTTIIJJJHH",
    "OITTTTOIITTTTTTTIIJJJJJHH",
    "OITTTTOOOIITTTIIJJJJJJJHH",
    "OITTTTOOOOOIIIJJJJJJJJJHH",
    "OOTTTTOOOOOOTJJJJJJJJJJHH",
    "OOOOTTOOOOOOTJJJJJJJJJJHH",
    "OJOOOOOOOOOOTJJJJJJJJJHHH",
    "OOJJOOOOOOOOTJJJJJJJJHHHH",
    "jOOOJJOOOOOOTJJJJJJHHHHHj",
    "jjjOOOJJOOOOTJJJJJHHHHjjj",
    ".jjjjOOOJJOOTJJJJHHHjjjj.",
    "...jjjjOOOJJTJJHHHjjjj...",
    ".....jjjjOOOJJHHjjjj.....",
    ".......jjjjOHHjjjj.......",
    ".........jjjjjjj.........",
    "...........jjj..........."
  ] };
  const gold = { x: -13, y: -9, rows: [
    "............YYY............",
    "..........YYFFYYY..........",
    "........YYFFFFFFYYY........",
    "......YYFFFFYYFFFFYYY......",
    "....YYYYFFYYYYYYFFYYYYY....",
    "..YYYYYFYYYYYYYYYYYYYYYYY..",
    "FFYYYYYYYYYYYYYYYYYYYYYYYFF",
    "GFFFYYYYYYYYYYYYYYYYYYYFFFJ",
    "GFYFFFYYYYYYYYYYYYYYYFFFOJJ",
    "GFYYYFFFYYYYYYYYYYYFFFOOOJJ",
    "GFYYYYGFFFYYYYYYYFFFOOOOOJJ",
    "GFYYYYGGGFFFYYYFFFJOOOOOOJJ",
    "GFYYYYGGGGGFFFFFJOOOOOOOOJJ",
    "GYYYYYGGGGGGGFJOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GYYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GGYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GGYYYYGGGGGGGYOOOOOOOOOOOJJ",
    "GOYYYGGGGGGGGYOOOOOOOOOOJJJ",
    "GGYYYGGGGGGGGYOOOOOOOOOJJJJ",
    "HHGYYOGGGGGGGYOOOOOOOJJJJJH",
    "HHHHGGOGGGGGGYOOOOOOJJJJHHH",
    "..HHHHGOOGGGGYOOOOOJJJHHH..",
    "....HHHHGOOGGYOOOOJJHHH....",
    "......HHHHGOOYOOJJHHH......",
    "........HHHHGOOJHHH........",
    "..........HHHJHHH..........",
    "............HHH............"
  ] };
  const star = { x: -14, y: -11, rows: [
    "..............KKK............",
    ".............KYOOK...........",
    "............KOWGOOK..........",
    "............KYWGOOHK.........",
    "...........KOWYGGOOK.........",
    "..........KOYWYGGOOHK........",
    "......KKKKKOWYYGGGOOKKK......",
    ".KKKKKOOOOOYWYYGGGOOOOOKKKK..",
    "KOOOOOOOFFFWYYYGGGYYYGOOOOOK.",
    "KOOFFWWWWWFFFYYGGYYYYYYYYGOHK",
    ".KOOFFFFFFFFFFYYYYYYYYYYGOHHK",
    ".KHOOOFFFFFFYYOOYYYYYYGGOHHHK",
    "..KHOOOGFYYYYYYOOOOGGGOOHHHK.",
    "...KHHOOOYYYYYYGOOOOOOOHHHK..",
    "....KHHOOYYYYYYGGOOOOOHHHK...",
    ".....KKOGYYYYYYGGGOOOOHHK....",
    "......KOYYYYYYYGGGOOOOHK.....",
    "......KOYYYYYYOGGGGOOOHK.....",
    ".....KOOYYYYOOOOOGGGOOOK.....",
    ".....KOGYYOOOHHOOOOGGOOHK....",
    ".....KOGOOOHHHHHHOOOOGOHK....",
    "......KOOHHHHHKKHHHOOOOHK....",
    "......KHHHHHKK..KKHHHHHHK....",
    ".......KHHKK......KKHHHHK....",
    "........KK..........KKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 56;
    const grow=pulse(t,0,11,35,53);
    const central=pulse(t,4,16,36,55);
    warp(silver,0,(x,y)=>[x,28+(y-28)/(.73+.27*grow)]);
    warp(bronze,0,(x,y)=>[x,28+(y-28)/(.74+.26*grow)]);
    warp(gold,0,(x,y)=>[x,28+(y-28)/(.72+.28*central)]);
    const y=-13-Math.round(6*central+4*pulse(t,10,16,17,22)+2*pulse(t,21,25,26,30));
    paint(star,0,y);
    if(t>12&&t<21)shine(-3,y-3,Math.min(t-12,21-t,2));
    return canvas;
  };
})();
return leaderboard_iso;
},
function(){
const crouch_iso = (() => {
  // しゃがむ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", d: "#40cdff"
  };
  const head = { x: -11, y: -11, rows: [
    "........KKKKKKK........",
    "......KKcccccccKK......",
    "....KKddddddcccccKK....",
    "...KcdddddddddccccbK...",
    "..KcddddWWddddcccccbK..",
    "..KdddWWWWddddcccccbK..",
    ".KcddWWWWWddddccccccbK.",
    "KccddWWWWddddcccccccbaK",
    "KccdddddddddcccccccbbaK",
    "KccdddddddcccccccccbbaK",
    "KcccdddddccccccccccbbaK",
    "KcccccccccccccccccbbbaK",
    "KcccccccccccccccccbbaaK",
    "KccccccccccccccccbbbaaK",
    "KcccccccccccccccbbbaaaK",
    "KbccccccccccccbbbbaaaaK",
    ".KbccccccccccbbbbaaaaK.",
    "..KbbcccccbbbbbbaaaaK..",
    "..KabbbbbbbbbbaaaaaaK..",
    "...KabbbbbbaaaaaaaaK...",
    "....KKaaaaaaaaaaaKK....",
    "......KKaaaaaaaKK......",
    "........KKKKKKK........"
  ] };
  const foot = { x: -9, y: -8, rows: [
    "...KKKKKKKK..........",
    "..KbbccccbbKKK.......",
    ".KbbccddcccccbK......",
    "KbbccddddddcccbKK....",
    "KbbbccdddddddcccbK...",
    "KabbccccddddddcccbK..",
    "KabbbccccccddccccbbK.",
    "KDabbbbcccccccccccbK.",
    "KDaabbbbcccccccccbbbK",
    ".KDaaabbbbbbccccbbbbK",
    "..KDDaabbbbbbbbbbbbaK",
    "...KDDaaaabbbbbbbbaaK",
    "....KKDDaaaaaaaaaaaDK",
    "......KKDDDDaaaaDDDK.",
    "........KKKDDDDDDKK..",
    "...........KKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const t = frame % 60;
    const squat=pulse(t,3,18,31,47);
    const hipX=-4-Math.round(8*squat);
    const hipY=2+Math.round(8*squat);
    const shoulderX=-1+Math.round(squat);
    const shoulderY=-10+Math.round(15*squat);
    const hx=2+Math.round(6*squat);
    const hy=-20+Math.round(14*squat);
    // 肩から手先、腰から足先へ、丸みをつけてつなぎます。
    function limb(x,y,u,v,size,core,light){
      const steps=Math.max(Math.abs(u-x),Math.abs(v-y),1);
      const segments=[[size+1,"K",0,0],[size,"a",0,0],[size-1,core,0,-1],[size-3,light,-1,-2]];
      for(const [r,color,dx,dy] of segments){
        for(let k=0;k<=steps;k++){
          const cx=x+Math.round((u-x)*k/steps)+dx;
          const cy=y+Math.round((v-y)*k/steps)+dy;
          for(let j=-r;j<=r;j++){
            const w=Math.floor(Math.sqrt((r+.35)**2-j*j));
            span(cx-w,cy+j,2*w+1,color);
          }
        }
      }
    }
    for(const side of [1,-1]){
      const footX=side===1?10:-8;
      const footY=side===1?20:26;
      const kneeX=(side===1?6:-7)+Math.round(11*squat);
      const kneeY=(side===1?10:14)+Math.round(2*squat);
      const core=side===1?"b":"c", light=side===1?"c":"d";
      limb(kneeX,kneeY,footX,footY-3,3,core,light);
      limb(hipX,hipY,kneeX,kneeY,4,core,light);
      disc(core,kneeX,kneeY+2,3);
      paint(foot,footX,footY);
      disc("c",footX-1,footY-4,3);
      span(footX-2,footY-6,3,"d");
    }
    limb(hipX,hipY,shoulderX,shoulderY,6,"c","d");
    disc("c",hipX,hipY,4);
    paint(head,hx,hy);
    const elbowX=-7+Math.round(squat*11);
    const elbowY=-4+Math.round(squat*12);
    limb(shoulderX-1,shoulderY+1,elbowX,elbowY,4,"b","c");
    limb(elbowX,elbowY,elbowX+11,elbowY+4,4,"c","d");
    disc("c",elbowX+1,elbowY,3);
    span(elbowX,elbowY-2,4,"d");
    return canvas;
  };
})();
return crouch_iso;
},
function(){
const sleepstatus_iso = (() => {
  // 睡眠状態　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", C: "#def3ff", W: "#ffffff", P: "#ff8a79",
    G: "#ffb91e", Y: "#ffe55c", O: "#ec8215", H: "#773520",
    b: "#1252ba", a: "#12286e", c: "#108cf1", d: "#40cdff",
    I: "#fff49d", j: "#492134", n: "#9af4ff"
  };
  const face = { x: -29, y: -29, rows: [
    "........................KKKKKKKKKKK........................",
    "....................KKKKYYYYYYYYYYYKKKK....................",
    ".................KKKYYYYYYYYYYYYYGGYYYGKK..................",
    "..............KKKYYYYYYYYYYYYYYYYYYYGGGYGKK................",
    ".............KYYYYYIIIIIYYYYYYYYYYYYYYYGGGGKK..............",
    "...........KKYYYIIIIIIIIIYYYYYYYYYYYYYYYGGGGGK.............",
    "..........KYYYIIIIIIIIIIIIYYYYYYYYYYYYYYYYGGGGKK...........",
    ".........KYYIIIIIIIIWWIIIIYYYYYYYYYYYYYYYYYGGGGGK..........",
    ".......KKYYIIIIIIWWWWWWIIIYYYYYYYYYYYYYYYYYYGGGGGK.........",
    "......KYYYIIIIIIWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYGGGOK........",
    "......KYYIIIIIWWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYGGGGOK.......",
    ".....KYYIIIIIWWWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYYGGGGOK......",
    "....KYYYIIIIWWWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYYYYGGGOK......",
    "...KYYYIIIIWWWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYYYYYYGGOOK.....",
    "...KYYYIIIIWWWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOOK....",
    "..KYYYYIIIWWWWWWWIIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOK....",
    "..KYYYYIIIWWWWWWIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOOK...",
    "..KYYYYYIIIWWIIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOK...",
    ".KYYYYYIIIIIIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOOK..",
    ".KYYYYYIIWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGOOK..",
    ".KYYYYYIIWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOK.",
    ".KYYYYYIIYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOK.",
    ".KYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOK.",
    ".KYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKYGGGGOOK.",
    "KGYYYYYYYYYYYYYYKKYYYYYYYYYKKYYYYYYYYYYKKYYYYYYYKKYGGGGGOHK",
    "KGYYYYYYYYYYYYYYKKKYYYYYYYKKKYYYYYYYYYYKKKYYYYYKKKYGGGGGOHK",
    "KGYYYYYYYYYYYYYYYKKKYYYYYKKKYYYYYYYYYYYYKKKKKKKKKYYGGGGGOHK",
    "KGYYYYYYYYYYYYYYYYKKKKKKKKKYYYYYYYYYYYYYYYKKKKKYYYYGGGGGOHK",
    "KGYYYYYYYYYYYYYYYYYYKKKKKYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOHK",
    "KGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYPPGGGGOHK",
    "KGGYYYYYYYYYYYYPPPYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYPPPPPPGGOHK",
    "KGGYYYYYYYYYYPPPPPPPYYYYYYYYYYYYYYYYYYYYYYYYYYYPPPPPPPGOOHK",
    "KGGGYYYYYYYYPPPPPPPPPYYYYYYYYYYYYYYYYYYYYYYYYYYPPPPPPGGOHHK",
    "KGGGYYYYYYYYYPPPPPPPYYYYYYYYYYYYYYYYYYYYYYYYYYYYYPPGGGGOHHK",
    "KGGGGYYYYYYYYYYPPPYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGOGOHHK",
    ".KGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGOOHHK.",
    ".KGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYOOOYYYYYYYYYYGGGGGGOGOHHK.",
    ".KGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYOOHHHYYYYYYYYYGGGGGGOGHHHK.",
    ".KGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYOOHYYYYYYYYGGGGGGGOGOHHHK.",
    "..KGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGOGHHHK..",
    "..KGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGOGHHHHK..",
    "...KGGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGOGOHHHK...",
    "...KOGGGGGGGGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGOGHHHHK...",
    "....KOGGGGGGGGGGYYYYYYYYYYYYYYYHHHYYGGGGGGGGGGGGOGHHHHK....",
    "....KOOGGGGGGGGGGGYYYYYYYYYYYYHjjjHGGGGGGGGGGGGGGHHHHHK....",
    ".....KOOGGGGGGGGGGGGGYYGGGGGGHjjjjjHGGGGGGGGGGGGHHHHHK.....",
    "......KOOOGGGGGGGGGGGGGGGGGGHjjjjjjjHGGGGGGGGGGHHHHHK......",
    "......KOOOOGGGGGGGGGGGGGGGGGHjjjjjjjHGGGGGGGGGHHHHHHK......",
    ".......KOOOOOGGGGGGGGGGGGGGGHHjPPPjHHGGGGGGGHHHHHHHK.......",
    "........KOOOOOGGGGGGGGGGGGGGGHHPPPHHGGGGGGGHHHHHHHK........",
    ".........KOOOOOOGGGGGGGGGGGGGGHHHHHGGGGGGOHHHHHHHK.........",
    "..........KOOOOOOOGGGGGGGGGGGGGGGGGGGGGOHHHHHHHHK..........",
    "...........KKOOOOOOOOOGGGGGGGGGGGGGOOOHHHHHHHHKK...........",
    ".............KOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHK.............",
    "..............KKOOOOOOOOOOOOOOOOOHHHHHHHHHHKK..............",
    "................KKHHOOOOOOOOHHHHHHHHHHHHHKK................",
    "..................KKHHHHHHHHHHHHHHHHHHHKK..................",
    "....................KKKKHHHHHHHHHHHKKKK....................",
    "........................KKKKKKKKKKK........................"
  ] };
  const bubble = { x: 0, y: -14, rows: [
    "..............dddddcc...........",
    "...........ddddddddddccc........",
    ".........dddnnnnnnndddcccc......",
    "........ddnnnnnnnnnnnddcccb.....",
    ".......ddnWWWnnnnnnnnndddccb....",
    "......ddnnWWWWWWnnnnnnndddcbb...",
    ".....ddnWWWWWWWWnnnnnnnndddcbb..",
    "....dddnWWWWWWWWnnnnnnnndddcbba.",
    "....dddnWWWWWWWWnnnnnnnnddddbba.",
    "....ddnnnWWWWWWnnnnnnnnnndddbba.",
    "...cddnnnWWWWWnnnnnnnnnnnddddbaa",
    "...cddbddWWWWnnnnnnnnnnnnddddbaa",
    "...cdbdddddnnnnnnnnnnnnndddddbaa",
    "...cdddddddddnnnnnnnnnnndddddaaa",
    "...cbdddddddddnnnnnnnnnndddCdaaa",
    "...bddddddddnnnnnnnnnnnddddCaaaa",
    "...dddddddnndddnnnnnnnddddCdaaaa",
    "..ddddddnndddddnnnnnndddddCaaaa.",
    ".bddddnnddddddddnnnddddddCdaaaa.",
    ".ddddnddddddddddddddddddCdaaaaa.",
    "dddddddddddddddddddddddCdaaaaa..",
    ".bdddddddddddddddddddCCaaaaaa...",
    ".bbbbbddddddddddddCCCaaaaaaa....",
    "...bbbbbbdddddbbaaaaaaaaaaa.....",
    "......bbbbbbbbbbaaaaaaaaaa......",
    "..........bbbbbbbaaaaaaa........",
    "..............bbbaaaa..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 40, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const breathe=pulse(t,0,15,19,39);
    const swell=.44+.35*breathe;
    paint(face);
    const x=6+Math.round(4*breathe), y=12+Math.round(4*breathe);
    warp(bubble,16,(u,v)=>[1+(u-x)/swell,6+(v-y)/swell]);
    stroke(6,9,11+Math.round(3*breathe),13,3,"b");
    stroke(6,9,11+Math.round(3*breathe),13,1,"n");
    if(breathe>.56){
      const lip=17+Math.round(breathe);
      span(2,lip,3,"P");
    }
    return canvas;
  };
})();
return sleepstatus_iso;
},
function(){
const vibrate_iso = (() => {
  // バイブレーション　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const phone = { x: -16, y: -27, rows: [
    ".....KKKKKKKKKKKKKKKKKKKK.........",
    "...KKSSSSSSSSSSSSSSSSSSSSKK.......",
    "..KSSSCCCCCCCCCCCCCCCCCCCCSKK.....",
    ".KSSSSSSSDDDDDDDDDDDDDDDDDCCCKK...",
    ".KSSSSSDAAAAAAAAAAAAAASSSSSSSSDK..",
    "KDDASSDSAAAAAAAAAAAAAASSSSSSSSSDK.",
    "KDDADSDBSSSSSSSSAAAAAAASSSSSSSBDK.",
    "KDDADDBBBBBBBBBBBBBBBBBBBBBBBBBBDK",
    "KDSADDBBBKKKKKKKKKKKKKKKKKKKKBBBDK",
    "KDSADDBBKaaaaaaaaaaaaaaaaaaaaKBBDK",
    "KDSADDBKannnnnWnnnnndddddddccaKBDK",
    "KDSADDBKannnnWnnnnndddddddcccaKBDK",
    "KSSADDBKannnnWnnnnndddddddcccaKBDK",
    "KSSADDBKannnWnnnnndddddddccccaKBDK",
    "KSSADDBKannWnnnnddddddddcccccaKBDK",
    "KSSADDBKanWnnnnndddddddccccccaKBDK",
    "KSDADDBKanWnnnnddddddddccccccaKBDK",
    "KSDADDBKaWnnnnddddddddcccccccaKBDK",
    "KDBADDBKannnnddddddddccccccccaKBDK",
    "KDBADDBKannnnddddddddccccccccaKBDK",
    "KDBADDBKannnddddddddccccccccbaKBDK",
    "KDBADDBKannddddddddccccccccbbaKBDK",
    "KDBADDBKannddddddddccccccccbbaKBDK",
    "KDBADDBKanddddddddccccccccbbbaKBDK",
    "KDBADDBKaddddddddccccccccbbbbaKBDK",
    "KDBADDBKadddddddccccccccbbbbcaKBDK",
    "KDBADDBKadddddddccccccccbbbccaKBDK",
    "KDDADDBKaddddddccccccccbbbbccaKBDK",
    "KDDADDBKadddddccccccccbbbbcccaKBDK",
    "KDDADDBKadddddcccccccbbbbccccaKBDK",
    "KDDADDBKaddddccccccccbbbccccbaKBDK",
    "KDDADDBKadddccccccccbbbbccccbaKBDK",
    "KDDADDBKaddccccccccbbbbccccbbaKBDK",
    "KDDADDBKaddcccccccbbbbccccbbbaKBDK",
    "KDDADDBKadccccccccbbbccccbbbbaKBDK",
    "KDDADDBKaccccccccbbbbccccbbbbaKBDK",
    "KDDADDBKacccccccbbbbccccbbbbbaKBDK",
    "KDDADDBKaccccccbbbbccccbbbbbbaKBDK",
    "KDDADDBKaccccccbbbccccbbbbbbbaKBDK",
    "KDDADDBKacccccbbbbccccbbbbbbbaKBDK",
    "KDDADDBKaccccbbbbccccbbbbbbbbaKBDK",
    "KDDADDBKacccbbbbccccbbbbbbbbbaKBDK",
    "KDDADDBKacccbbbccccbbbbbbbbbbaKBDK",
    "KDDADDBKaccbbbbccccbbbbbbbbbbaKBDK",
    "KDDADDBKacbbbbccccbbbbbbbbbbbaKBDK",
    "KDDADDBBKaaaaaaaaaaaaaaaaaaaaKBBDK",
    "KDDADDBBBKKKKKKKKKKKKKKKKKKKKBBBDK",
    "KDDADDBBBBBBBBBBBBCCCBBBBBBBBBBBDK",
    "KDDADDBBBBBBBBBBBCWWCCBBBBBBBBBBDK",
    ".KDDADBBBBBBBBBBSWWCCCSBBBBBBBBBDK",
    ".KDDADBBBBBBBBBBSCCCCCSBBBBBBBBBDK",
    "..KDDADBBBBBBBBBSSCCCSSBBBBBBBBDK.",
    "...KDDDDBBBBBBBBBSSSSSBBBBBBBBDDK.",
    "....KKDDDBBBBBBBBBSSSBBBBBBBBDDK..",
    "......KKDDDDDDDDDDDDDDDDDDDDDKK...",
    "........KKKKKKKKKKKKKKKKKKKKK....."
  ] };
  const pulseOne = { x: 17, y: -10, rows: [
    ".KKK...",
    "KbbbK..",
    ".KbdbK.",
    ".KbdbK.",
    ".KbdbK.",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    "..KbdbK",
    ".KbdbK.",
    ".KbdbK.",
    ".KbdbK.",
    "KbbbK..",
    ".KKK..."
  ] };
  const pulseTwo = { x: 22, y: -17, rows: [
    ".KKK......",
    "KbbbKK....",
    ".KbnnbK...",
    "..KbnnbK..",
    "..KbnnbK..",
    "..KbnnbK..",
    "...KbnnbK.",
    "...KbnnbK.",
    "...KbnnbK.",
    "...KbnnbK.",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "....KbnnbK",
    "...KbnnbK.",
    "...KbnnbK.",
    "...KbnnbK.",
    "...KbnnbK.",
    "..KbnnbK..",
    "..KbnnbK..",
    "..KbnnbK..",
    ".KbnnbK...",
    "KbbbKK....",
    ".KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const t = frame % 40;
    const level=pulse(t,0,5,7,12)+pulse(t,14,19,22,27);
    const shake=Math.round(1.1*level*Math.sin(t*Math.PI*.75));
    for(const part of [pulseOne,pulseTwo]){
      each(part,(x,y,c)=>{
        const dx=x+Math.round(level);
        dot(-dx,y,c);
        dot(dx,y,c);
      });
    }
    stretch(phone,0,0,.86,1,shake);
    return canvas;
  };
})();
return vibrate_iso;
},
function(){
const notificationsoff_iso = (() => {
  // 通知オフ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", R: "#fa3447",
    E: "#c31838", M: "#871742", P: "#ff8a79"
  };
  const bell = { x: -27, y: -31, rows: [
    ".........................AAAAA.........................",
    ".......................ACCCCCCAA.......................",
    "......................ACWWWWWWCAA......................",
    ".....................CWWWCAAAACCAA.....................",
    "....................AWWWA.....SACAS....................",
    "....................CWWS.......BAAA....................",
    "...................ACWA.........AAAB...................",
    "...................AWWA.........BAAB...................",
    "...................ACWSCC.....CCBAAB...................",
    "...................ACCCCCCCCCCCCCCSB...................",
    "..................AABCCCCCCCCCCCCCBDB..................",
    "................AAAABCCCCCCCCCCCCCBDDDD................",
    "..............AAAAASBBBCCCCCCCCCBBBDDDDDD..............",
    "..............ASASWWWWBBBBBBBBBBBBBDDDDDD..............",
    ".............SSSWWWWWWWABBBBBBBSSBBDDDDDDD.............",
    "............AAAWWWWWWWWACCAAAAASSSBBBDDDDDD............",
    "...........AAAWWWWWWWWWCCAAAAAAASSSBBBDDADDD...........",
    "...........SSAWWWWWWWWWCCCAAAAASSSSSBBBBDADD...........",
    "..........ASAWWWWWWWWWWCCCAAAAAASSSSBBBBDADDD..........",
    ".........AAAAWWWWWWWWWACAAAAAAAASSSSSBBBDDADDD.........",
    ".........SSSWWWWWWWWWWCCCAAAAAAAASSSSBBBBDADDD.........",
    ".........SAAWWWWWWWWWCCCCCAAAAAAASSSSSBBBDDADD.........",
    ".........SAAWWWWWWWWWCCAAAAAAAAAASSSSBBBBBDADD.........",
    ".........SSAWWWWWWWWCACCAAAAAAAAASSSSSBBBBBDAD.........",
    "........SSSSWWWWWWWAACCCCAAAAAAAASSSSSBBBBDDADD........",
    "........SSSWSWWWWAAAACCCCAAAAAAAAASSSSSBBDDDADD........",
    "........SSSWSAAAAAAACCCAAAAAAAAAAASSSSSBBDDDDDD........",
    "........SSSWSAAAAAAAAACCAAAAAAAAAASSSBBBBDDDDDD........",
    "........SSSWSAAAAAAAAAAAAAAAAAASSSSSSBBBBDDDDDD........",
    "........SSSWAAAAAAAAAAAAAAAAAAASSSSSSBBBBDDDBDD........",
    "........SSSWSAAAAAAAAAAAAAAAAAASSSSSSBBBBBDDBDD........",
    ".......SSSSSAAAAAAAAAAAAAAAAAAASSSSSSBBBBBDDBDDD.......",
    ".......SSSSWWWAAAAAAAAAAAAAAAAASSSSSSSBBBBDDBDDD.......",
    ".......SSSSWWWAAAAAAAAAAAAAAAAAASSSSSBBBBBDDDBDD.......",
    "....CBSSSSSWWWAAAAAAAAAAAAAAAAASSSSSSBBBBBDDDBDDDBC....",
    "...CBSBSSSSWWWAAAAAAAAAAAAAAAAASSSSSSBBBBBDDDBDDDDBC...",
    "..CBBBBSSSSWCWAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDBDDDDBBC..",
    ".CCBBBBBSSSSCAAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDDBDDDDBCC.",
    "CCCBBBBBSSSCAAAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDDBDDDDDCCC",
    "CCCBBBBSSSSCAAAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDDDBDDDDCCC",
    "CWCBBBBSSSCSAAAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDDDDDDDDCCC",
    "SCWCBBSSSSSCCAAAAAAAAAAAAAAAAAASSSSSSSBBBBDDDDDDDDDCCCS",
    "SSCWWSSSSSSSSCCAAAAAAAAAAAAAAAASSSSSSSBBDDDDDDDDDDCCCSS",
    "BSSCCWSSSSSSSSSSSSSSAAAAAAAAAAASSSSBBBBBBDDDDDDDDCCCSSB",
    "DBSSCCWWSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBDDDDDCCCCSSBD",
    "DBBSSSWWWWWWSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBDDDCCCSSSABBD",
    ".DBBSSSSWWCCWWWWWSSSSSSSSSSSSSSSSSSSBBBBBCCCCCSSSAABBD.",
    ".DDBBBSSSSWWWWWCCWWWWWSSSSSSSSSSSSSCCCCCCSSSSSSAABBBDD.",
    "..DDBBBBBSSSSSSWWWWSSCCCCCCCCCCCCCSSSSSSSSSSAAABBBDDD..",
    "...DDDBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAABBBBDDDD...",
    ".....DDDDBBBBBBBBBBSSSSSSSSSSSSSSSSAAABBBBBBBDDDDD.....",
    ".......DDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDD.......",
    "..........DDDDDDDBBBBBBBBBBBBBBBBBBBDDDDDDDDD..........",
    ".............DDDDDDDDDDDDDDDDDDDDDDDDDDDDD.............",
    "..................DDDDDDDDDDDDDDDDDDD..................",
    "....................SSSSSSSSSSSSSBBBD..................",
    "....................SSSSSSSSSSSSBBBDD..................",
    "....................BSSSSSSSSSBBBBDDD..................",
    ".....................BSSSSSSBBBBBDDD...................",
    ".....................BBBBBBBBBBBDDDD...................",
    "......................DBBBBBBBDDDDD....................",
    "........................DDDDDDDDD......................",
    "..........................DDDDD........................"
  ] };
  const slash = { x: -28, y: -27, rows: [
    "..MWWWM..................................................",
    ".MWWWWPM.................................................",
    "MEWWWPPPM................................................",
    "MRRRRRPPPM...............................................",
    "EERRRRRPPPM..............................................",
    "MERRRRRRPPPM.............................................",
    "MEERRRRRRPPPM............................................",
    ".MEERRRRRRPPPM...........................................",
    "..MEERRRRRRPPPM..........................................",
    "...MEERRRRRRPPPM.........................................",
    "....MEERRRRRRPPPM........................................",
    ".....MEERRRRRRPPPM.......................................",
    "......MEERRRRRRPPPPM.....................................",
    ".......MEERRRRRRPPPPM....................................",
    "........MEERRRRRRPPPPM...................................",
    ".........MEERRRRRRRPPPM..................................",
    "..........MEERRRRRRRPPPM.................................",
    "...........MEERRRRRRRPPPM................................",
    "............MEEERRRRRRPPPM...............................",
    ".............MEEERRRRRRPPPM..............................",
    "..............MMEERRRRRRPPPM.............................",
    "................MEERRRRRRPPPM............................",
    ".................MEERRRRRRPPPM...........................",
    "..................MEERRRRRRPPPM..........................",
    "...................MEERRRRRRPPPM.........................",
    "....................MEERRRRRRPPPM........................",
    ".....................MEERRRRRRPPPM.......................",
    "......................MEERRRRRRPPPM......................",
    ".......................MEERRRRRRPPPM.....................",
    "........................MEERRRRRRPPPM....................",
    ".........................MEERRRRRRPPPM...................",
    "..........................MEERRRRRRPPPM..................",
    "...........................MEERRRRRRPPPM.................",
    "............................MEERRRRRRPPPM................",
    ".............................MEERRRRRRPPPM...............",
    "..............................MEERRRRRRPPPPM.............",
    "...............................MEERRRRRRPPPPM............",
    "................................MEERRRRRRPPPPM...........",
    ".................................MEERRRRRRRPPPM..........",
    "..................................MEERRRRRRRPPPM.........",
    "...................................MEERRRRRRRPPPM........",
    "....................................MEEERRRRRRPPPM.......",
    ".....................................MEEERRRRRRPPPM......",
    "......................................MMEERRRRRRPPPM.....",
    "........................................MEERRRRRRPPPM....",
    ".........................................MEERRRRRRPPPM...",
    "..........................................MEERRRRRRPPPM..",
    "...........................................MEERRRRRRPPPM.",
    "............................................MEERRRRRRPREM",
    ".............................................MEERRRRRRRRM",
    "..............................................MEERRRRRREE",
    "...............................................MEERRRRREM",
    "................................................MEEEREEEM",
    ".................................................MEEEEEM.",
    "..................................................MMEMM.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 40, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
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
    const t = frame % 44;
    const ring=t<12?Math.sin(t*Math.PI/5)*(1-t/13):0;
    turn(bell,0,-19,.11*ring*180/Math.PI,0,0,true);
    const block=pulse(t,2,13,31,42);
    const scale=.77+.23*block;
    warp(slash,2,(x,y)=>[x/scale,(y-1)/scale]);
    return canvas;
  };
})();
return notificationsoff_iso;
},
function(){
const unlink_iso = (() => {
  // リンク解除　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", Y: "#fff18b",
    O: "#e67926", H: "#773520"
  };
  const link = { x: -7, y: -30, rows: [
    "......................KKKK.............",
    "..................KKKKSSSSKKK..........",
    "...............KKKSSCCCCCCSSDKK........",
    ".............KKDCCCCWWWCCCCCSSDKK......",
    "...........KKDCCCWWWCCCCCCCCCCSSDK.....",
    "..........KDCCCWWCCCCCCCCCCCCCCSSDK....",
    ".........KDCCWWCCWCCCCCCCCCCCCCCSSDK...",
    "........KDCCWCCWWCCCCCAACCCCCCCCCSSDK..",
    ".......KDCCWCWWCCCAAAAAAAACCCCCCCASBK..",
    "......KDCCWCWCCCAAAAAASSAAAACCCCCCSSDK.",
    ".....KDCCWCWCCAAAASSSSBBBBAACWCCCCASBK.",
    "...KKDCCWCWCCAAASSBBBBBBBBBAACWCCCASSK.",
    "..KBBBBWCWCCAASSBBBBDDKKKDBBACWCCCASSDK",
    ".KBBBSBBCWCAASSBBBDKKK...KKBACWCCCASSDK",
    "KDBBASSSBCAASSBBDKK.......KDACWCCCASSDK",
    "KDBSSASSSBASSBBDK.........KDACWCCCASSDK",
    "KDBBSSASSBBSBBDK..........KDCCCCCCASSDK",
    "KDDBSSSASSBBBDK...........KACCCCCCASSDK",
    ".KDDBSSSSBBDDK...........KDCCCCCCAASBDK",
    ".KBDDBBSBBBDK...........KDCCCCCCCASSBK.",
    ".KDBDDBBBBDDK..........KDCCCCCCCAASBBK.",
    "..KDBDDDDDDK..........KDCCCCCCCAASSBDK.",
    "...KKKDDDDK.........KKDCCCCACCAASSBBK..",
    "......KKKK.......KKKDCCCCCACCAASSBBDK..",
    "................KBBBBCCWWACCAASSBBDK...",
    "...............KBBBSBBWCACCAASSBBDK....",
    "..............KDBBASSSBACCAASSBBDK.....",
    "..............KDBSSASSSBCAASSBBDK......",
    "..............KDBBSSASSBBASSBBDK.......",
    "..............KDDBSSSASSBSSBBDK........",
    "...............KDDBSSSSBBDBBDK.........",
    "...............KBDDBBSBBBDBDK..........",
    "...............KDBDDBBBBDDKK...........",
    "................KDBDDDDDDK.............",
    ".................KKKDDDDK..............",
    "....................KKKK..............."
  ] };
  const partner = { x: -31, y: -5, rows: [
    "...............KKKK....................",
    "..............KBBBBKKK.................",
    ".............KBBBCBBSDK................",
    "...........KKDBBWCCCBSDK...............",
    "..........KDCDBCCWCCCBBK...............",
    ".........KDCCDBBCCWCCBBK...............",
    "........KDCCCWDBCCCWCCBDK..............",
    ".......KDCCCWCDDBCCCCBBDK..............",
    "......KDCCCWCWCDDBBCBBBDK..............",
    ".....KDCCCWCWCAADDBBBBDDK..............",
    "....KDCCCWCWCAAASDDDDDDK...............",
    "...KDCCCWCWCAASSBBBDDDK................",
    "...KACCWCWCAASSBBBDKKK.......KKKK......",
    "..KDCCWCWCAASSBBDKK.........KBBBBKKK...",
    "..KACCWWCCASSBBDK..........KBBBCBBSDK..",
    ".KDCCWCWCAASBBDK..........KDBBWCCCBSDK.",
    ".KACCWCWCASSBDK...........KDBCCWCCCBBK.",
    ".KACWCWCAASBBK...........KDDBBCCWCCBBK.",
    "KDACCCWCASSBDK..........KDCCDBCCCWCCBDK",
    "KDACCCCCASSBK..........KDCCCDDBCCCCBBDK",
    "KDACCCCCASSDK.........KDCCCCCDDBBCBBBDK",
    "KDACCCCCCSSDK.......KKDCCCCCCWDDBBBBDDK",
    "KDACCCCCCCSSDK....KKDCCCCCCWWAADDDDDDK.",
    "KDAACCCCCCCSSDKKKKSCCCCCCCWCAASSBDDDK..",
    ".KBAACCCCCCCCSSSCCCCCCCCCCCAASSBBDKK...",
    ".KBBACCCCCCCCCCCCCCCCCCCCCAAASBBDK.....",
    ".KDBAACCCCCCCCCCCCCCCCCCCAASSBBDK......",
    "..KDBAACCCCCCCCCCCCCCCCAAASSBBDK.......",
    "...KBBAAACCCCCCCCCCAAAAAASSBBDK........",
    "...KDBBAAAACCCCAAAAAAAASSBBBDK.........",
    "....KDBBBAAAAAAAAAAAASSBBBBDK..........",
    ".....KDBBBBAAAAAAASSSBBBBDKK...........",
    "......KKDBBBBSSSSSBBBBBDKK.............",
    "........KKDBBBBBBBBBDKKK...............",
    "..........KKKDDDDDKKK..................",
    ".............KKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const release=pulse(t,3,11,20,37);
    const gap=Math.round(2*release)-1;
    paint(link,gap,-gap);
    paint(partner,-gap,gap);
    const burst=pulse(t,6,10,14,21);
    if(burst){
      for(const [x,y] of [[-9,-7],[-6,6],[7,9]]){
        const length=Math.round(1+burst);
        const ox=Math.round(x*.59), oy=Math.round(y*.59);
        const ex=Math.round(x*(burst*.72+.6)), ey=Math.round(y*(burst*.72+.6));
        stroke(ox,oy,ex,ey,length+2,"H");
        stroke(ox,oy,ex,ey,length,"O");
        stroke(ox,oy,ex,ey,1,"Y");
      }
    }
    return canvas;
  };
})();
return unlink_iso;
},
function(){
const lasso_iso = (() => {
  // 投げなわ選択　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", B: "#4b5b91", A: "#accafa", W: "#ffffff",
    b: "#1252ba", a: "#12286e", c: "#108cf1", d: "#40cdff"
  };
  const loop = { x: -31, y: -26, rows: [
    "..........................KKKKK.................................",
    ".....................KKKKKbbbbbKKKK.............................",
    "...................KKbbbbdddddccbbbKK...........................",
    ".................KKbddddddddddddddccbKK.........................",
    "...............KKbddddddddddddddddddccbKK.......................",
    ".............KKbdddddddddcccccddddddddccbKKKK...................",
    "...........KKbddddddccccccccccccccddddddccbbbKKK................",
    ".........KKbddddddcccddccccbbbccccccddddddddccbbKKKK............",
    "........KbddddddcccddcbbbbaaaaabbbccccdddddddddccbbbKKK.........",
    "......KKbdddddcccddcbaaaaaaaKaaaaaabccccdddddddddddccbbKK.......",
    ".....KbdddddcccddcbaaaaKKKKK.KKKKaaaabccccccddddddddddccbK......",
    "....KbddddcccddcbaaaaKK..........KKaaaabcccccccddddddddccbK.....",
    "...KbddddccddcbaaaaKK..............KKaaaabbbcccccccdddddccbK....",
    "..KadddcccdcbaaaaKK..................KKaaaaaabbcccccdddddccbK...",
    "..KbdddcddcbaaaKK......................KKKKaaaaabbbcccddddccbK..",
    ".KadddcdcbaaaKK............................KKKaaaaaabbccdddccaK.",
    ".KbddddccaaaK.................................KKKKaaaabcdddccbK.",
    "KadddcccbaKK......................................KKKaabcdddccaK",
    "KbdddcccaaK..........................................KaacdddccbK",
    "KbdddccbaK............................................KabdddccbK",
    "KbdddccbaK............................................KabdddccbK",
    "KbdddccbK..............................................KbdddccbK",
    "KbdddccbK.............................................KadddcccbK",
    "KbdddccbK.............................................KbdddcccaK",
    "KbcdddccaK............................................KbdddccbaK",
    "KacdddccbK...........................................KadddcccbaK",
    "KabccddccaK..........................................KbdddcccaK.",
    "KaacdcdccbK........................................KKbdddcccbaK.",
    ".KabccddccbKK.................................KKKKKbddddccccaaK.",
    ".KaacccdddccbK...........................KKKKKbbbbdddddccccbaK..",
    "..KabcccdddccbKKKK.....................KKbbbbdddddddddccccbaaK..",
    "..KaabccccdddccbbbKKK................KKbddddddddddddcccccbaaK...",
    "...KaabccccddddddccbbKK............KKbddddddddddddccccccbaaK....",
    "....KaabcccdddddddddccbK..........KbdddddddddcccccccccbaaaK.....",
    ".....KaaabcccddddddddccaK........KadddddccccccccccccbaaaaK......",
    "......KaaabccccccdddcccbK........KbdddcccccccccbbbbaaaaKK.......",
    ".......KKaaabccccccccccaK........KbdddccccbbbbaaaaaaaKK.........",
    ".........KaaaabbbcccccbaK.......KadddcccbaaaaaaaKKKKK...........",
    "..........KKaaaaaabbbaaaK.......KbdddcccaaaKKKKK................",
    "............KKKKaaaaaaaK........KbdddccbaKK.............K.......",
    "................KKKKKKK.........KbcdddccaK............KKbKK.....",
    "................................KacdddccbK...........KbdccbK....",
    "................................KabcdddccaK.........KbdddccaK...",
    "................................KaacdddccbK........KbdddcccbK...",
    ".................................KabcdddccaK.....KKadddccccaK...",
    ".................................KaacddddccbKKKKKbbbdddcccbaK...",
    "..................................KabcdddddccbbbddddddcccbaaK...",
    "..................................KaaccddddddddddddddccccaaK....",
    "...................................KabcccdddddddddddccccbaK.....",
    "...................................KaabccccdddddcccccccbaaK.....",
    "....................................KaaabcccccccccccccbaaK......",
    ".....................................KaaaabcccccccbbbaaaK.......",
    "......................................KKaaaabbbbbaaaaaaK........",
    "........................................KKaaaaaaaaaKKKK.........",
    "..........................................KKKKKKKKK............."
  ] };
  const knot = { x: -20, y: 0, rows: [
    "......................KKKKKKK........",
    ".....................KbbbbbbbKK......",
    "...................KKbdddddccbbK.....",
    "..................KbbddddddddccbK....",
    ".................KbdddddddddddccbK...",
    "...............KKbddddWWWWcddddccbK..",
    "....KKKK......KbbdddWWccccccdcdccbK..",
    "...KbbbbKKKK.KbddddWccccbbbcccddccbK.",
    "..KbddccbbbbKbdddWWccccbaaabcdcdccbK.",
    ".KbdddddddccbdddWccccbbaaaaabdcdccbaK",
    ".KbcdddddddddddcccccbaaaKKKabdcdccbaK",
    "KabcccddddddddddcccbbaKKK.KabdcdccbaK",
    ".KabcccccaaddddddddaabbbbKKbddccccbaK",
    ".KaabbcccccaaddddaaddddccbbbdcdcccbaK",
    "..KaaabbbbccbbaaaddddddddddddcdccbaK.",
    "...KKaaaaabbbcbbbbcdddddddddddcccbaK.",
    ".....KKaaaaaabbbccbbbbbbddddcccccbaK.",
    ".......KKKKaaaaabbbcccccbbbbbcccbaK..",
    "...........KKKaaaaabbbbcccccccbbaaK..",
    "..............KKKaaaaaabbbbbbbaaaK...",
    ".................KKKaaaaaaaaaaaKK....",
    "....................KKKKaaaaaKK......",
    "........................KKKKK........"
  ] };
  const end = { x: 20, y: 12, rows: [
    "...KKKKK...",
    "..KAWAAAK..",
    ".KWWWWAAAK.",
    "KAWWWAAAABK",
    "KAWWAAAAABK",
    "KAAAAAAAABK",
    "KAAAAAAABBK",
    "KAAAAAABBBK",
    ".KBBBBBBBK.",
    "..KBBBBBK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    paint(loop);
    paint(knot,0,2);
    paint(end);
    const points=[[-18,0],[-18,-5],[-13,-9],[-6,-12],[1,-11],[8,-9],[14,-7],[18,-4],[13,-1],[5,-2],[-3,1],[-11,2],[-18,0]];
    const reveal=pulse(t,0,12,35,47);
    for(let i=0;i<points.length-1;i++){
      if(reveal*12<i+1)break;
      const [x,y]=points[i], [u,v]=points[i+1];
      const start=(t%8)/8;
      const a=Math.round(x+(u-x)*start);
      const b=Math.round(y+(v-y)*start);
      stroke(a,b,a+1,b,3,"b");
      span(a,b,2,"W");
    }
    return canvas;
  };
})();
return lasso_iso;
},
function(){
const indent_iso = (() => {
  // インデント　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", d: "#40cdff", n: "#9af4ff"
  };
  const bounds = { x: -32, y: -5, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK.",
    "..KKBAWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABK",
    ".KBAWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCABBK",
    "KCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCABBBBK",
    "KSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBK",
    "KSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDK",
    "KSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDK.",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK..",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......."
  ] };
  const row = { x: -1, y: -4, rows: [
    ".....BAAAAAAAAAAAAAAAAAAAAAAAAA..",
    "...BAWWWWWWWWWWWAAAAAAAAAAAAAACAB",
    ".BAWWAAAAAAAAAAAAAAAAAAAAAAACCABB",
    "CWWCCCCCCCCCCCCCCCCCCCCCCCCCABBBB",
    "SASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBB",
    "SASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBD",
    "SASSSSSSSSSSSSSSSSSSSSSSSSSBBBDD.",
    "DBBBBBBBBBBBBBBBBBBBBBBBBBBBDD...",
    "DDDDDDDDDDDDDDDDDDDDDDDDDDDDD....",
    ".DDDDDDDDDDDDDDDDDDDDDDDDDD......"
  ] };
  const marker = { x: -30, y: -15, rows: [
    ".....b....................",
    "...bbnbb..................",
    ".bbnnnnnb.................",
    ".dnnnWnnnbb...............",
    "addWWWWWnnnb..............",
    "addnWWWWWnnnbb............",
    "acddnnWWWWWnnnb...........",
    "acddddnnWWWWnnnba.........",
    "acddddddnnWnnnnnnba.......",
    "acddddddddnnnnnnnnba......",
    "acddddddddddnnnnnnnnba....",
    "acddddddddddddnnnnnnnba...",
    "acddddddddddddddnnnnnnnba.",
    "acddddddddddddddddnnnnnnba",
    "acdcddddddddddddddddnnddba",
    "abdcdddddddddddddddddddcba",
    "abdcddddddddddddddddbdcbba",
    "abdcccccccccccccccbbcbbaaa",
    "abdcccccccccccccbbccbaaaa.",
    "abdccccccccccccbccbaaaa...",
    "abdccccccccccbbcbaaaa.....",
    "abdccccccccbbcbaaaaa......",
    "abdccccccbbcbbaaaa........",
    "abdcccccbccbaaaa..........",
    "abdcccbbcaaaaaa...........",
    "abccbbcaaaaaa.............",
    "abcbcaaaaaa...............",
    "abcaaaaaa.................",
    "aaaaaaaa..................",
    ".aaaaa....................",
    "...a......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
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
    const t = frame % 44;
    paint(bounds,0,-23);
    paint(bounds,0,23);
    const push=pulse(t,4,15,19,34);
    const shift=pulse(t,6,17,23,36);
    const ratio=1-.3*shift;
    for(const offset of [-7,7]){
      warp(row,8,(x,y)=>[31+(x-31)/ratio,y-offset]);
    }
    const dx=Math.round(7*push);
    warp(marker,10,(x,y)=>[-28+(x+28-dx)/.94,y/.88]);
    return canvas;
  };
})();
return indent_iso;
},
function(){
const tableview_iso = (() => {
  // 表形式　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#191837", D: "#32305b", B: "#4b5b91", S: "#738ec5",
    A: "#accafa", C: "#def3ff", W: "#ffffff", b: "#1252ba",
    a: "#12286e", c: "#108cf1", Z: "#079865", X: "#20df88",
    d: "#40cdff", z: "#98ffbb", n: "#9af4ff", Q: "#08583e"
  };
  const table = { x: -31, y: -32, rows: [
    ".................................................KK.......",
    "...............................................KKDDKK.....",
    ".............................................KKDCADDDKK...",
    "...........................................KKDCCAAASADDKK.",
    ".........................................KKDCCAAASSAAAbDDK",
    ".......................................KKDCCAAASSAAAAcbaDK",
    ".....................................KKDCCAAASSAAAAnccbaDK",
    "...................................KKDCCAAASSAAAAddcccbaDK",
    ".................................KKDCCAAASSAAAAdddccccbaDK",
    "...............................KKDCCAAASSAAAAdddccccccbaDK",
    ".............................KKDCCAAASSAAAAdddccccccbbaaDK",
    "...........................KKDCCAAASSAAAAdddccccccbbbbaDDK",
    ".........................KKDCCAAASSAAAAdddccccccbbbbaaDDDK",
    ".......................KKDCCAAASSAAAAdddccccccbbbbaaaaDDDK",
    ".....................KKDCCAAASSAAAAdddccccccbbbbaaaaWADDDK",
    "...................KKDCCAAASSAAAAdddccccccbbbbaaaaWWWADDDK",
    ".................KKDCCAAASSAAAAdddccccccbbbbaaaaWWWWCADDDK",
    "...............KKDCCACASSAAAAdddccccccbbbbaaaaWWWWCCCADDDK",
    ".............KKDCCACCSSAAAAdddccccccbbbbaaaaWWWWCCCCCADDDK",
    "...........KKDCCACCSSAAAAnddccccccbbbbaaaaWWWWCCCCCCCADDDK",
    ".........KKDCCACCSSAAAAnnnccccccbbbbaaaaWWWWCCCCCCCCCADDDK",
    ".......KKDCWACCSSAAAAnnnccccccbbbbaaaaDDWWCCCCCCCCCCDDDDDK",
    ".....KKDCWWCCSSAAAAnnnccccccbbbbaaaaWADDCCCCCCCCCCDDDDDDDK",
    "...KKDCWWCCSSAAAAWnnccccccbbbbaaaaWWWADDCCCCCCCCDDDDWADDDK",
    "..KDCWWACSSAAAAWnnccccccbbbbaaaaWWWWCADDCCCCCCDDDDWWWADDDK",
    "..KWWAASSAAAAWnnccccccbbbbaaaaWWWWCCCADDCCCCDDDDWWWWAADDDK",
    ".KAAASSAAAAWnnccccccbbbbaaaaWWWWCCCCCADDCCDDDDWWWWAAAADDDK",
    "KABSSAAAAcnnccccccbbbbaaaaWWWWCCCCCCCADDDDDDWWWWAAAAAADDDK",
    "KABBBAADbcccccccbbbbaaaaWWWWCCCCCCCCCADDDDWWWWAAAAAAAADDDK",
    "KABBBBSabcccccbbbbaaaaDDWWCCCCCCCCCCDDDDWWWWAAAAAAAAAADDDK",
    "KABBBBSabcccbbbbaaaaWADDCCCCCCCCCCDDDDDDWWAAAAAAAAAADDDDDK",
    "KABBBBSabcbbbbaaaaWWWADDCCCCCCCCDDDDWADDAAAAAAAAAADDDDDDDK",
    "KABBBBSabbbbaaaaWWWWCADDCCCCCCDDDDWWWADDAAAAAAAADDDDWADDDK",
    "KABBBBSaabaaaaWWWWCCCADDCCCCDDDDWWWWAADDAAAAAADDDDWWWADDDK",
    "KABBBBSaaaaaWWWWCCCCCADDCCDDDDWWWWAAAADDAAAADDDDWWWWCADDDK",
    "KABBBBSDDaWWWWCCCCCCCADDDDDDWWWWAAAAAADDAADDDDWWWWCCCADDDK",
    "KABBBBSDWWWWCCCCCCCCCADDDDWWWWAAAAAAAADDDDDDWWWWCCCCCADDDK",
    "KABBBBSDWWCCCCCCCCCCDDDDWWWWAAAAAAAAAADDDDWWWWCCCCCCCADDDK",
    "KABBBBSDCCCCCCCCCCDDDDDDWWAAAAAAAAAADDDDWWWWCCCCCCCCCABBK.",
    "KABBBBSDCCCCCCCCDDDDWADDAAAAAAAAAADDDDDDWWCCCCCCCCCCBBBDK.",
    "KABBBBSDCCCCCCDDDDWWWADDAAAAAAAADDDDWADDCCCCCCCCCCBBBBDK..",
    "KABBBBSDCCCCDDDDWWWWAADDAAAAAADDDDWWWADDCCCCCCCCBBBBDDK...",
    "KABBBBSDCCDDDDWWWWAAAADDAAAADDDDWWWWCADDCCCCCCBBBBDDKK....",
    "KABBBBSDDDDDWWWWAAAAAADDAADDDDWWWWCCCADDCCCCBBBBDDKK......",
    "KABBBBSDDDWWWWAAAAAAAADDDDDDWWWWCCCCCADDCCBBBBDDKK........",
    "KABBBBSDWWWWAAAAAAAAAADDDDWWWWCCCCCCCADDBBBBDDKK..........",
    "KABBBBSDWWAAAAAAAAAADDDDWWWWCCCCCCCCCABBBBDDKK............",
    "KABBBBSDAAAAAAAAAADDDDDDWWCCCCCCCCCCBBBBDDKK..............",
    "KABBBBSDAAAAAAAADDDDWADDCCCCCCCCCCBBBBDDKK................",
    "KABBBBSDAAAAAADDDDWWWADDCCCCCCCCBBBBDDKK..................",
    "KABBBBSDAAAADDDDWWWWCADDCCCCCCBBBBDDKK....................",
    "KABBBBSDAADDDDWWWWCCCADDCCCCBBBBDDKK......................",
    "KABBBBSDDDDDWWWWCCCCCADDCCBBBBDDKK........................",
    "KABBBBSDDDWWWWCCCCCCCADDBBBBDDKK..........................",
    "KABBBBSDWWWWCCCCCCCCCABBBBDDKK............................",
    "KABBBBSDWWCCCCCCCCCCBBBBDDKK..............................",
    "KABBBBSDCCCCCCCCCCBBBBDDKK................................",
    "KABBBBSDCCCCCCCCBBBBDDKK..................................",
    "KBBBBBSDCCCCCCBBBBDDKK....................................",
    "KBBBBBSDCCCCBBBBDDKK......................................",
    "KBBBBBSDCCBBBBDDKK........................................",
    ".KBBBBDDBBBBDDKK..........................................",
    "..KKBBDBBBDDKK............................................",
    "....KKBDDDKK..............................................",
    "......KKKK................................................"
  ] };
  const cursor = { x: -2, y: -8, rows: [
    "..............KKK.",
    "............KKQQQK",
    "..........KKQQXXQK",
    "........KKQQXXWZQK",
    "......KKQQXXWWzZQK",
    "....KKQQXXWWzzzZXK",
    "..KKQQXXWWzzzzXXXK",
    ".KQQXXWWzzzzXXXXQK",
    ".KXXWWzzzzzzXXXXQK",
    "KQZWzzzzzzzzXXQQK.",
    "KQZzzzzzzzXXQQQQK.",
    "KQZzzzzzXXQQQQKK..",
    "KQZzzzXXQQQQKK....",
    "KQZzXXQQQQKK......",
    "KQXXQQQQKK........",
    "KQQQQQKK..........",
    "KQQQKK............",
    ".KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 43, y + 40, 1, 1);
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
    const t = frame % 54;
    paint(table);
    const index=Math.floor(t/6);
    const i=index%3, j=Math.floor(index/3);
    const x=-23+16*(j===1?2-i:i);
    const y=-7+9*j+Math.floor(-x/2);
    paint(cursor,x,y);
    if(t%6<3){
      for(let k=1;k<=4;k++)dot(x+k,y+2+Math.ceil(-k/2),"W");
      dot(x+1,y+3,"W");
      dot(x+2,y+2,"W");
    }
    return canvas;
  };
})();
return tableview_iso;
}
]);
