window.pixelBatch("1391-iso",[
function(){
const smokepuff_iso = (() => {
  // 煙　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#34324b", B: "#535272", S: "#7d84a2", A: "#afb9ce",
    C: "#dee6f1", W: "#fffcf3"
  };
  const plume = { x: -5, y: 30, rows: [
    "............KK....",
    "..........KKBBK...",
    "........KKBBBBBK..",
    ".......KBBBBBBBBK.",
    ".......KBBBABBBBBK",
    ".......KBBBABBBBBK",
    ".......KBBBAABBBBK",
    "......KBBBAAABBBBK",
    "......KBBBAAAABBBK",
    "......KBBBAAAABBBK",
    ".....KBBBAAAAABBBK",
    "....KBBBAAAAABBBK.",
    "....KBBAAAAAABBK..",
    "...KBBACAAAABBBK..",
    "..KBBACAAAABBBK...",
    "..KBACAAAABBBK....",
    ".KBBCAAAABBBK.....",
    ".KBACAABBBKK......",
    "KBBACABBKK........",
    "KBACAABBK.........",
    "KBACAABBK.........",
    "KBAAAABK..........",
    ".KBAABBK..........",
    ".KBAABBK..........",
    ".KBBABBK..........",
    "..KBABBK..........",
    "...KBBK...........",
    "...KBBK...........",
    "....KBK...........",
    ".....K............"
  ] };
  const cloud = { x: -13, y: -12, rows: [
    "..........KKKKKKKKK........",
    "........KKACCCCAAAAK.......",
    "......KKCWWCCCACAAAAK......",
    ".....KCWWWWWCCCAAAAAAK.....",
    "...KKCWWWWWWCCCAAAAAASK....",
    "..KWCWWWWWWWCCCAAAAAAASK...",
    ".KWWCWWWWWWCCCCAAAAAASSK...",
    ".KWWCWWWWWCCCCCAAAAAASSK...",
    "KCWWCCCCCCCCCCCAAAAAASBAK..",
    "KCWWCCCCCCCCCCCAAASASSBASK.",
    "KCWWACCCCCCCCCAAAASSSBBASSK",
    "KCCCCAAACCCAAAAAASSSSBBASSK",
    "KCCCCAAAAAAAAAAASSSSBBAASSK",
    ".KACCCAAAAAAAASSSSBBBAASSSK",
    ".KAACAAASSSSSSSSBBBBASSSSBK",
    "..KSACCCSSSSBBBBBBBASSSSSBK",
    "...KASSSCCCAASAAAAASSSSSBBK",
    "...KSAAAAAAAAASSSSSSSSSBBK.",
    "....KSAAAAAAAASSSSSBBBBBK..",
    ".....KSSAAASSSSSBBBBBBBK...",
    "......KSSSSSSSSSBBBBKKK....",
    ".......KBSSSSBBBBBBK.......",
    "........KKBBBBBBBKK........",
    "..........KKKKKKK.........."
  ] };
  const curl = { x: -10, y: -10, rows: [
    ".....KKKKKKKK.........",
    "....KCWWWCCAAKKK......",
    "...KWWWWWWCCAAAAKK....",
    "..KWWWWWWWCCAACAAAKK..",
    ".KCWWWWWWCCCAAAAAAASK.",
    ".KCWWWWWWCCCCCAAAAAAK.",
    ".KCCCCCCCCCAAACAAAAASK",
    ".KCCCCCCCCAAAACAAAASSK",
    ".KAACCCAAAAAASSCAAASSK",
    "KACAAAAAAAAASSAAAASSBK",
    "KACCAAAAAASSSAAAASSBBK",
    "KAAAASSSSSSSAAASSSBBK.",
    "KAAAAAASSAAAASSSSBBBK.",
    "KAAAAAAAASSSSSBBBBBK..",
    ".KAAAAAAAABBBBBBBBK...",
    ".KSSSSSSBBBSSBSBBBK...",
    "..KBSSSSBBSSSSBBBK....",
    "...KKBBBSSSSBBBBK.....",
    ".....KBBBBBBBBBK......",
    "......KKBBBBBKK.......",
    "........KKKKK........."
  ] };
  const speck = { x: -2, y: -2, rows: [
    ".KKK.",
    "KWCAB",
    "KCAAB",
    "KASBB",
    ".KKK."
  ] };
  const wisp = { x: -4, y: -3, rows: [
    "..KKKKK..",
    ".KWWWCAK.",
    "KCWWWCASK",
    "KCCCCCABK",
    "KACCAASBK",
    ".KSSSSBK.",
    "..KKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 13, 1, 1);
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
    const phase=t*Math.PI/30;
    bend(plume,(j,y)=>Math.sin(phase*3)*(57-y)*.08);
    function puff(part,s,x,y){
      if(s<.07)dot(x,y,"S");
      else if(s<.16)disc("B",x,y,1);
      else if(s<.3)paint(speck,x,y);
      else if(s<.46)paint(wisp,x,y);
      else stretch(part,0,0,s*.88,s*.92,x,y);
    }
    for(let i=0;i<6;i++){
      const age=t%10+i*10;
      const shape=(i+6-Math.floor(t/10))%2;
      const x=Math.round((3.4+age*.124)*Math.sin(age*.14+phase));
      const y=46-Math.round(age*.827);
      const size=(.54+.8*pulse(age,0,33,37,60))*Math.min(1,(60-age)/13);
      puff(shape?curl:cloud,size,x,y);
      if(age>35&&age<55){
        const s=.44*(55-age)/20;
        puff(curl,s,x+(shape?13:-14),y-6);
      }
    }
    return canvas;
  };
})();
return smokepuff_iso;
},
function(){
const explosion_iso = (() => {
  // 爆発　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#4c1029", W: "#fffdeb", R: "#ef360e", E: "#cd1914",
    M: "#951028", G: "#ffac0c", Y: "#ffec40", o: "#ff5b05",
    T: "#ff8000"
  };
  const blast = { x: -28, y: -28, rows: [
    "......................K...................................",
    ".....................KMK..................................",
    ".....................KMMK.................................",
    ".....................KMMK...............K.................",
    ".....................KMRMK.............KMK................",
    "....................KMMRRMK..........KKMMK................",
    "....................KMMRRMMK........KMMMMK................",
    "....................KMMRRRMK.......KMMMRMK................",
    "....................KMMRRRRMK.....KMMMRRMK................",
    "....................KMMRRRRMMK..KKMMMRRRK.................",
    ".........KK.........KMMRRRRRMMKKMMMMRRRMK.................",
    "........KMMKKK......KMRRRRRRMMKMMMRRRRRMK.................",
    "........KMMMMMKK...KMMRRRRRRRMMMMRRRRRRMK.................",
    "........KMMRRMMMKKKKMMRRRRoooooMRRRRRRRMK.................",
    ".........KMMRRRRMMMKMMoooooooooooooRRRMMK.................",
    ".........KMMRRRRRRMoooooooooooooooooooMMK.......KKKK......",
    "..........KMMRRRRRoooooooooooooooooooooKK.KKKKKKMMMMK.....",
    "..........KMMRRRoooooooooooooooooooooooooKMMMMRRRMMMK.....",
    "...........KMMRooooooooRRRRRRRRRRRooooooooRRRRRRMMMK......",
    "...........KMMooooooRRRRRRRRRRRRRRRRRooooooRRRRMMMK.......",
    "............KooooooRRRRRRRRRRRRRRRRRRRooooooRRMMMK........",
    "............KooooRRRRRRRRRRRRRRRRRRRRRRRooooRMMMK.........",
    "........KKKKooooRRRRRRRRRRRRRRRRRRRRRRRRRooooMMMK.........",
    "....KKKKMMMMoooRRRRRRRRRRRRRRRRRRRRRRRRRRRoooMMK..........",
    ".KKKMMMMRRRoooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoooK...........",
    "KMMMRRRRRRRoooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoooK...........",
    "KMMMMMRRRRRooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRooMKK.........",
    ".KMMMMMMRRRooRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRooMMMKK.......",
    "..KKMMMMMMRoRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoRMMMMKK.....",
    "....KKMMMMMoRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoRRRRMMMKK...",
    "......KKMMMoRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRoRRRRRRMMMKK.",
    "........KKMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK",
    "..........KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMK",
    ".........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMKK.",
    "........KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMMKKK...",
    ".......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMKKKK......",
    "......KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMKKK..........",
    ".....KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK............",
    "....KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK...........",
    "...KMMRRRRRRRMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRMK...........",
    "..KMMRRRMMMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRMK..........",
    ".KMMMMMMMMMMMMKKKMMRRRRRRRRRRRRRRRRRRMRRRRRRRRMMK.........",
    ".KMMMMKKKKKKKK..KMMRRRRRRRRRRRRRRRRMMMMMRRRRRRRMK.........",
    "..KKKK..........KMMRRRRRMMMMMRRRRRRMMKMMMMRRRRRMMK........",
    "................KMRRRRRRMMKMMMRRRRRMK.KKMMMMRRRRMK........",
    "................KMRRRRRMMKKMMMRRRRMMK...KKMMMMRRMMK.......",
    "...............KMMRRRRMMK..KMMMRRRMMK.....KKKMMMMMK.......",
    "...............KMMRRRMMK....KMMRRRMMK........KKMMMMK......",
    "...............KMMRRMMK......KMMRRMK...........KKMMK......",
    "...............KMMRMKK.......KMMRRMK.............KK.......",
    "...............KMMMK..........KMMRMK......................",
    "...............KMMK............KMMMK......................",
    "...............KMK.............KMMK.......................",
    "................K...............KMK.......................",
    ".................................K........................"
  ] };
  const flame = { x: -11, y: -11, rows: [
    ".........MMMMM.........",
    "......MMMTTTTTMMM......",
    ".....MTTTTTTTTTToM.....",
    "....MTGGGTTGGTTTooM....",
    "...MTYYYYGGTTGGTToRM...",
    "..MGYYYYYGGGTTTGGooRM..",
    ".MTYYYYYYYGGTTTTTGoREM.",
    ".MGYYYYYYYYTTToTTGoREM.",
    "MTGGYYYYYYGTTToTToGREEM",
    "MTGGGGYYYGTTTToTooRREEM",
    "MTTGGGGGTTTTToRoooRREEM",
    "MTTTTTTTTTTTooRooRREEEM",
    "MoTTTTTTTTTooRoooRREEMM",
    "MoToTTTTTooRRRooRREEEMM",
    "MRooTooooRRRooRRREEEMMM",
    ".MRooooRRRoooRRREoEEMM.",
    ".MERoooooooRRRRooEEMMM.",
    "..MERRRooooooooEEEMMM..",
    "...MEEEERREEEEEEEMMM...",
    "....MEEEEEEEEEEMMMM....",
    ".....MMEEEEEEMMMMM.....",
    "......MMMMMMMMMMM......",
    ".........MMMMM........."
  ] };
  const core = { x: -22, y: -21, rows: [
    ".............................Y................",
    "............................YY................",
    "...........G...............YYY................",
    "...........GY.............YYYY................",
    "...........GYYY..........YYYWY................",
    "............YYYY...GGGGGGYYWWY................",
    "............YYWYYYGYYYYYYYWWWY................",
    "............YYWWYYYYYYYYYWWWWYG...............",
    "............YYWWWYWWWYYYYWWWWYYGG.............",
    "...........GGYWWWWWWWWWWWWWWWYYYGG............",
    "..........GYYYWWWWWWWWWWWWWWWYYYYYG...........",
    ".........GYYYYWWWWWWWWWWWWWWWWWWYYYG..........",
    ".........GYYYWWWWWWWWWWWWWWWWWWWWYYYYYYYYG....",
    "........GYYYWWWWWWWWWWWWWWWWWWWWWWYYYYYYG.....",
    ".......GYYYWWWWWWWWWWWWWWWWWWWWWWWWWWWYY......",
    ".GYYYYYYYYYWWWWWWWWWWWWWWWWWWWWWWWWWWYY.......",
    "..GYYYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYY........",
    "....YYYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYG.......",
    ".....YYYWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYG.......",
    "......YYYWWWWWWWWWWWWWWWWWWWWWWWWWWYYYG.......",
    "......GYYWWWWWWWWWWWWWWWWWWWWWWWWWWYYYG.......",
    "......GYYWWWWWWWWWWWWWWWWWWWWWWWWWWYYYG.......",
    "......GYWWWWWWWWWWWWWWWWWWWWWWWWWWWYYYG.......",
    "......GYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYY.......",
    "......GGWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYY.....",
    "......GYYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYY....",
    "......YYWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYY..",
    ".....YYWWWWWWWWWWWWWWWWWWWWWWWWWWWWYYYYYYYYYY.",
    "....YYWWWWWWWWWWWWWWWWWWWWWWWWWWYYYYYYYYYYGGGG",
    "...YYWWWWWWYYYWWWWWWWWWWWWWWWWWYYYYYG.........",
    "..YYYYYYYYYYYYYYWWWWWWWWWWWWWWYYYYGG..........",
    ".YYYYYYY.GGGGYYYWWWWWWWWWWWWWWYYYGGG..........",
    "GGG.......GGGGYYWWWWWWYYYYWWWWWYYGG...........",
    "...........GGGGYYWWWWYYYYYYWWWWYYG............",
    "............GGGYYWWWYYYYYYYYWWWYY.............",
    "..............GYYWWWYGGGGGGYYWWYY.............",
    "...............YYWWYYGGGGGGGYYWYY.............",
    "...............YYWYYGGGGGG...YYYYG............",
    "...............GYYY............YYG............",
    "...............GYY..............YG............",
    "...............GY................G............",
    "...............G.............................."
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const age=(t+9)%36,pop=pulse(age,0,6,9,21);
    const bloom=.24+.76*pop;
    if(age>3&&age<20)disc("E",0,0,Math.round(22*pulse(age,3,9,16,20)));
    stretch(blast,0,0,bloom,bloom);
    for(let i=0;i<9;i++){
      const life=age-(i*5)%4;
      if(life<=0||life>=27)continue;
      const a=i*2*Math.PI/9+.2;
      const distance=Math.min(23,4+life*1.36);
      const x=Math.round(Math.cos(a)*distance),y=Math.round(.94*Math.sin(a)*distance);
      const size=.16+pulse(life,0,7,10,26)*(i%2?1.11:.86);
      stretch(flame,0,0,size,size,x,y);
      if(life>17&&life<24){
        const r=life<20?2:1;
        const sx=Math.round(29*Math.cos(a+.24)),sy=Math.round(27*Math.sin(a+.24));
        disc("o",sx,sy,r);
        disc("Y",sx,sy,r-1);
      }
    }
    const flash=.18+.89*pulse(age,0,4,6,20)+.13*pulse(age,25,30,32,36);
    stretch(core,0,0,flash,flash);
    return canvas;
  };
})();
return explosion_iso;
},
function(){
const fireball_iso = (() => {
  // 火の玉　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#661128", W: "#ffffed", R: "#fa3419", E: "#d7161c",
    M: "#9f112e", G: "#ffac0b", Y: "#ffe933", o: "#ff5b09",
    T: "#ff8412", F: "#fffa9c"
  };
  const fire = { x: 2, y: -7, rows: [
    "............................M............................",
    "............................MMM..........................",
    ".............................MMMM........................",
    ".............................MMEMMM......................",
    "............MM................MMEMMM.....................",
    ".............MMMMM............MMEEMMM....................",
    ".............MMMMMMMMM........MMMEEMMM...................",
    "..............MEEMMMMMMM.......MMEEEMMM..................",
    "..............MMEEEMMMMMMM.....MMMREEEMM.................",
    "...............MEEEEEMMMMMMM..MMMMRREEEMM................",
    "................MEEREEEEMMMMMMMMMMMRREEEMM...............",
    "................MMEERREEEEMMMMMMMMMRRREEEMM..............",
    "MM...............MEEERRREEEEMMMMMMMMRoRREEMMM............",
    ".MEE.............MMEEERRRREEEMMMMMMMRRooREEMMM...........",
    "..MERRM...........MMEEERooRREEMMMMMERRRooTTEEMM..........",
    "...MMRRRMMMMMM....MMEEERRoGooREMMMMEEGRooooTTEMMM........",
    ".....MERTRRMMMMMMMMMMEEERRoGoooRRRRRTTGGTTTTTTTMMME......",
    "......MERTTRRMMMMMMMMMEEERRoGGToooTTGGGGGGGGGTTTTMRE.....",
    ".......MMEoTTRRREEEMMMEEEERRooGGGGGGGGGGGGGGGGGTTTREE....",
    "........MMERoToRRREEEEEERRRRRoTTTGGGGGGGGGGGGGGGTTTREE...",
    ".........MMEERGGooRRRRRRRRRRRRTGGGGGGGGGGGGGGGGGGGTTEE...",
    "..........MMMERGGGooRRRRRRRooTTGGGGGGGGGGGGGGGGGGGTTTEE..",
    "...........MMMEEGGGYYooooooooTGGGGGGGGGGGGGGGGGGGGGTEEEM.",
    ".............MMMEEGGYYYTTTTTTGGGGGGGGGGGGGGGGGGGGGGGTEEE.",
    "..............MMMEEGGGYYYYGGGGGGGGGGYYGGGGGGGGGGGGGGTEEE.",
    ".............MMMMMEEGGGYYYYYGGGGYYYYYYGGGGGGGGGGGGGGGTEEM",
    ".......MMMMMMMMEEEEEEEGGGYYYYYYYYYYYYYGGGGGGGGGGGGGGGTEEM",
    "....MMMMEEEEEERRRRRRRRRGGGYYYYYYYYYYYGGGGGGGGGGGGGGGGTEEM",
    "......MMMMMEEEEERRooooooGGGGYYYYYYYYYGGGGGGGGGGGGGGGGTEEM",
    "..........MMMMMMEEERRoTTTTGGGYYYYYYYYGGGGGGGGGGGGGGGGTEMM",
    ".............MMMMMMMMEERTTTGGGGYYYYYYGGGGGGGGGGGGGGGGTEMM",
    ".................MMMMMEERoTTGGGGYYYYGGGGGGGGGGGGGGGGGTEMM",
    ".................MMMMMEERRoTGGGGGYYYGGGGGGGGGGGGGGGGGTMMM",
    ".................MMMMEEEERRTGGGGGGGYGGGGGGGGGGGGGGGGGTMMM",
    "................MMMMMEEEERRRTGGGGGGGGGGGGGGGGGGGGGGGTMMMM",
    "................MMMMEEEEERRRTGGGGGGGGGGGGGGGGGGGGGGGTMMMM",
    "...............MMMEEEEEGRRRRRTGGGGGGGGGGGGGGGGGGGGGTGMMM.",
    ".............MMMEEEEEEGRRRRRRTGGGGGGGGGGGGGGGGGGGGTGMMMM.",
    "...........MMMEEEEEEGGRRRRRTTTTGGGGGGGGGGGGGGGGGGGGMMMMM.",
    ".........MMMEEEEEEGGRRRRRTTTTTTTTGGGGGGGGGGGGGGGTGRMMMM..",
    ".......MMMMEEEEGGGRRRRRTTTTTTTooTTGGGGGGGGGGGGGGGRMMMM...",
    ".........MMMMMEEEEEEERRoooooooooooTTGGGGGGGGGGGRRRMMMM...",
    ".............MMMMMMEEEEEEooooooooooGGGGGGGGGGoRRRMoMM....",
    "................MMMMMMEEEEERRooooooooooooooRRRRMooMM.....",
    "..................MMMMMMMEEEERRRRoooooRRRRRRRMooMMM......",
    "....................MMMMMMMMEEERRRoooRRRRRMoooMMM........",
    "......................MMMMMMMMMMMMEEEooooooMMMM..........",
    "........................MMMMMMMM..MMMMMMMMMMM............"
  ] };
  const heart = { x: 27, y: 10, rows: [
    "..............FFFFF..........",
    "...........YYYYFFFYYFF.......",
    ".........YYYFFFFFFFFFYFY.....",
    "........YYFFFFWWWWWFFFFFY....",
    ".......YYFFFWWWWWWWWWFFFYY...",
    "......YYFFWWWWWWWWWWWWWFFYY..",
    ".YYY.YYFFWWWWWWWWWWWWWWFFFYG.",
    "FFFYYYYFWWWWWWWWWWWWWWWWFFYY.",
    ".FFWWWFFWWWWWWWWWWWWWWWWWFFYG",
    "..FFWWWWWWWWWWWWWWWWWWWWWFFYG",
    "...FFFWWWWWWWWWWWWWWWWWWWFFYG",
    "....YFFWWWWWWWWWWWWWWWWWWFFYG",
    "....YYFFWWWWWWWWWWWWWWWWWFFGG",
    "....YYFFWWWWWWWWWWWWWWWWWFFGT",
    "....YYFFWWWWWWWWWWWWWWWWFFFGT",
    "....YYYFFWWWWWWWWWWWWWWWFFGTT",
    "....YYYFFFWWWWWWWWWWWWWFFFGTT",
    ".....YYYFFWWWWWWWWWWWWWFFGTT.",
    ".....YYYYFFFWWWWWWWWWFFFGTTT.",
    "......YYYYFFFFWWWWWFFFFGTTT..",
    ".......YYYYYFFFFFFFFFYGTTT...",
    "........GYYYYYYFFFYYGTTTT....",
    ".........GGGGGGGGGGTTTTT.....",
    "...........TTTTTTTTTTT.......",
    "..............TTTTT.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 22, 1, 1);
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
    const t = frame % 32;
    const phase=t*Math.PI/16;
    for(const edge of [true,false]){
      fire.rows.forEach((row,j)=>{
        const y=fire.y+j, drift=3.7*Math.sin(phase*2+.35*y);
        for(let u=fire.x-4;u<fire.x+row.length;u++){
          const x=u>=36?u:Math.round((u-drift)/(1-drift/36));
          const color=row[x-fire.x];
          if(!color||color===".")continue;
          if(edge)disc("K",u,y,1);
          else dot(u,y,color);
        }
      });
    }
    const size=1+.09*Math.sin(phase*2);
    stretch(heart,43,22,size,size);
    for(let i=0;i<3;i++){
      const age=(t+i*5)%16;
      const x=24-Math.round(age*1.5);
      const y=[4,18,33][i]+Math.round(Math.sin(phase*2+i)*2)-(age>>1);
      const width=age<10?4:2;
      line(age<9?"o":"R",x,y,x+width,y+(width>>1),2);
      line(age<9?"G":"o",x,y,x+width-1,y+(width>>1)-1);
      if(age<9)dot(x+width,y+1,"Y");
    }
    return canvas;
  };
})();
return fireball_iso;
},
function(){
const slash_iso = (() => {
  // 斬撃　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffef9", b: "#0b61bb", a: "#153b84", c: "#1095ee",
    d: "#39d9ff", n: "#9af5ff"
  };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const u=(t+14)%36;
    const head=Math.min(1,.085+u*.07);
    const tail=Math.min(.94,Math.max(0,(u-16)/20));
    const bright=1-Math.min(1,Math.max(0,(u-14)/8));
    // 右上へ進む刃を対角線ごとに区切り、光の芯と内側の厚みを描く
    for(let diagonal=-61;diagonal<=61;diagonal++){
      const p=(diagonal+61)/122;
      if(p<tail||p>head)continue;
      const arc=4*p*(1-p);
      const taper=Math.min(1,(head-p)*6,(p-tail)*5);
      const half=1.12+Math.min(1,arc*5)+13.8*Math.pow(arc,1.27)*taper*(1-tail);
      const axis=61-arc*(29-1.5*p);
      const flash=bright*Math.max(0,1-(head-p)*3);
      const low=Math.ceil((axis+diagonal-half)/2);
      const high=Math.floor((axis+diagonal+half)/2);
      for(let x=low;x<=high;x++){
        const y=x-diagonal;
        const v=(x+y-axis)/half;
        const streak=Math.abs(v+.34-.12*p);
        let color=streak<.215+.22*flash?"W":streak<.39?"n":streak<.58?"d":"c";
        if(v>.48)color=v>.85?"a":v>.68?"b":v>.55&&p>.32&&p<.74?"d":"c";
        if(v<-.85)color="a";
        if(half<6.5&&color==="a")color="b";
        if(half<3.5)color=streak<.54?"W":"d";
        dot(x,y,color);
      }
    }
    return canvas;
  };
})();
return slash_iso;
},
function(){
const sparkle_iso = (() => {
  // きらめき　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffeff", G: "#ffbd19", Y: "#ffeb67", H: "#c55417",
    g: "#ffdb56", y: "#fff8bb", T: "#ef9516", J: "#e37712"
  };
  const glint = { x: -26, y: -30, rows: [
    "..........................Y...........................",
    "..........................YT..........................",
    "..........................YG..........................",
    ".........................YYGT.........................",
    ".........................YYGT.........................",
    ".........................YYGT.........................",
    ".........................YYGT.........................",
    ".........................YYGG.........................",
    "........................YyYGGT........................",
    "........................YygYGT........................",
    "........................YyyYGT........................",
    "........................yYyYGT........................",
    ".......................YygygGG........................",
    ".......................YygygYGT.......................",
    ".......................YygygYGT.......................",
    ".......................yYyyyYGT.......................",
    "......................YygyyygGG.......................",
    "......................YygyyygYGT......................",
    "......................YygyyygYGG......................",
    ".....................YyggyyyggYGT.....................",
    ".....................YyggyyyygYGG.....................",
    "....................YyggyyyyyggYGT....................",
    "...................YyYggyyyyyyggGG....................",
    "..................YyYggyyyyyyyggYGG...................",
    ".................YyYggyyyyyyyyyggYGG..................",
    "...............YYyYggyyyyyyyyyyyggYYGG................",
    "............YYYyyggyyyyyyyyyyyyyyyggYYGGG.............",
    "........YYYYyyyggyyyyyyyyyyyyyyyyyyyggYYYGGGG.........",
    ".....YYYyyyyYgyyyyyyyyyyyyyyyyyyyyyyyyygYYYYGGGG......",
    "..YYYYyyYYyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyYYYGGGGG...",
    "GGGGGYYYyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyYYYTTTTT.",
    ".TGGGGGYYYyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyYYYTTTTTTTT",
    ".JJTTGGGGYYYggyyyyyyyyyyyyyyyyyyyyyyyyyggYYYTTTTTTTTJJ",
    "...JJJTTGGGGYYYggyyyyyyyyyyyyyyyyyyyggYYYGGTTTTTTJJJ..",
    "......JJJTTTGGGYYggyyyyyyyyyyyyyyyggYGGGGTTTTTJJJ.....",
    ".........JJJJTGGGYgggyyyyyyyyyyygggGGTTTTTJJJJ........",
    ".............JJTGGYYggyyyyyyyyyggYGTTTTTJJ............",
    "...............JJTGTYggyyyyyyyggYGTTTTJJ..............",
    ".................JJTTYggyyyyyyggGJTTJJ................",
    "...................JTYggyyyyyggGJTTJ..................",
    "....................JTYggyyyygYGJTJ...................",
    ".....................TYggyyyggGJTT....................",
    "......................TYgyyygYGJTJ....................",
    "......................TYgyyygGJTT.....................",
    "......................TTgyyygGJTJ.....................",
    ".......................TYyyyYGTT......................",
    ".......................TYgygYGTJ......................",
    ".......................TTgygGJT.......................",
    ".......................TTgygGJT.......................",
    "........................TYyYGTT.......................",
    "........................TYyYGTJ.......................",
    "........................TTgGJT........................",
    "........................TTYGJT........................",
    ".........................TYGJT........................",
    ".........................TJJTT........................",
    ".........................TJJTJ........................",
    ".........................TJJT.........................",
    ".........................TJJT.........................",
    "..........................JJT.........................",
    "..........................JTT.........................",
    "..........................JTJ.........................",
    "...........................T..........................",
    "...........................J.........................."
  ] };
  const light = { x: -17, y: -20, rows: [
    ".................W.................",
    ".................W.................",
    ".................W.................",
    ".................W.................",
    ".................WW................",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    "................WWWW...............",
    "...............WWWWW...............",
    "...............WWWWW...............",
    "..............WWWWWWW..............",
    "..............WWWWWWW..............",
    ".............WWWWWWWWW.............",
    "...........WWWWWWWWWWWWW...........",
    ".........WWWWWWWWWWWWWWWWW.........",
    ".......WWWWWWWWWWWWWWWWWWWWW.......",
    "...WWWWWWWWWWWWWWWWWWWWWWWWWWWWW...",
    "WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW",
    "...WWWWWWWWWWWWWWWWWWWWWWWWWWWWW...",
    ".......WWWWWWWWWWWWWWWWWWWWW.......",
    ".........WWWWWWWWWWWWWWWWW.........",
    "...........WWWWWWWWWWWWW...........",
    ".............WWWWWWWWW.............",
    "..............WWWWWWW..............",
    "..............WWWWWWW..............",
    "...............WWWWW...............",
    "...............WWWWW...............",
    "................WWWW...............",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    "................WWW................",
    ".................WW................",
    ".................W.................",
    ".................W.................",
    ".................W.................",
    ".................W................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const u=(t+15)%48;
    const vertical=pulse(u,0,11,18,39);
    const width=pulse(u,5,16,21,43);
    const shine=pulse(u,9,17,21,35);
    const rx=Math.round(26*(.42+.58*width));
    const ry=Math.round(30*(.42+.58*vertical));
    for(const rim of [true,false]){
      for(let y=-ry;y<=ry+2;y++){
        const row=glint.rows[y>ry?30+y-ry-glint.y:Math.round(y*30/ry)-glint.y];
        for(let x=-rx;x<=rx+1;x++){
          const c=row[x>rx?27-glint.x:Math.round(26*x/rx)-glint.x];
          if(!c||c===".")continue;
          if(rim)disc("H",x,y,1);
          else dot(x,y,c);
        }
      }
    }
    stretch(light,0,0,.29+.77*shine,.29+.77*shine);
    return canvas;
  };
})();
return sparkle_iso;
},
function(){
const openhand_iso = (() => {
  // 手のひら　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", G: "#ffbf32", Y: "#ffdf72",
    O: "#df7414", H: "#78311a", T: "#f2911d", F: "#fff8cd",
    I: "#fff0a1"
  };
  const hand = { x: -24, y: -57, rows: [
    ".........................HHH............................",
    ".......................HHYYYHH..........................",
    "......................HIYYYYGGH.........................",
    "............HHH.......HYYWWIGGH.........................",
    "..........HHYYYHH....HYYIYYGGTTH........................",
    ".........HIYYYYGGH...HYYYYYGGTTH........................",
    ".........HYYWWIGGH...HYYYYYGGTTH.......HHH..............",
    "........HYYIYYGGTTH..HYYYYYGGTTH.....HHYYYHH............",
    "........HYYYYYGGTTH..HYYYYYGGTTH....HIYYYYGGH...........",
    "........HYYYYYGGTTH..HYYYYYGGTTH....HYYWWIGGH...........",
    ".........YYYYYGGTTH..HYYYYYGGTTH...HYYIYYGGTTH..........",
    ".........HYYYYYGGTT..HYYYYYGGTTH...HYYYYYGGTTH..........",
    ".........HYYYYYGGTTH.HYYYYYGGTTH...HYYYYYGTTOH..........",
    ".........HYYYYYGGTTH.HYYYYYGGTTH...YYYYYGGTTO...........",
    "..HHYHH..HYYYYYGGTTH.HYYYYYGGTTH..HYYYYYGGTOH...........",
    ".HYYYGGH..YYYYYGGTTH.HYYYYYGGTTH..HYYYYYGTTOH...........",
    "HYYWWIGTH.HYYYYYGGTT.HYYYYYGGTTH..YYYYYGGTTO............",
    "HYIYYGGTT.HYYYYYGGTTHHYYYYYGGTTH.HYYYYYGGTTH............",
    "YYYYYGGGTHHYYYYYGGTTHHYYYYYGGTTH.HYYYYYGGTOH............",
    "HYYYYGGGTHHYYYYYGGTTHHYYYYYGGTTH.HYYYYGGTTO.............",
    "HYYYYYGGGTHYYYYYGGTTHHYYYYYGGTTH.YYYYYGGTTH.............",
    ".YYYYYGGGTHHYYYYYGGTTHYYYYYGGTTHHYYYYYGGTOH.............",
    ".HYYYYYGGTTHYYYYYGGTTHYYYYYGGTTHHYYYGGGTTOH.............",
    "..YYYYYGGGTHGYYYYGGTTHYYYYYGGTTHYYGGGGGTTO..............",
    "..HYYYYYGGTGOGYYYGGTTOYYYYYGGTTOGGGGGGGGTH.......HHH....",
    "..HYYYYYYYGGGOGYYGGGGOGGGGGGGGGOGGGGGGGGOH....HHHHHHHH..",
    "...HYYYYYYGGGOGYYGGGGGOGGGGGGGOGGGGGGGGGOH...HHOOOOOOHH.",
    "...HYYYYYGGGGGOGGGGGGGOGGGGGGGOGGGGGGGGGHO.HHOTYYIIYTOH.",
    "....HYYYYYGGGGOTGYYYGGGGGGYYYGGGGGGGGGGGGOHHTYIIFFFGTOHH",
    ".....HYYYYGGGGOYYGGGYYYYYYGGGGGGGGGGGGGGGHHTIIFFYYYGGTOH",
    ".....HYYYYYGGGYTGGGGGGGGGGGGGGGGGGGGGGGGHOYIFFYYYYGGGTOH",
    ".....HYYYYYYGGGTGGGTTTTTGGGGGGGGGGGGGGHHYIIYYYYYYGGGTOOH",
    ".....HYYYYYYGGGTTTTYYYGGTTTGGGGGGGGGGHOYIYYYYYYGGGGGTOH.",
    ".....HYYYYYYYTTGYYYGGGGGGGGTTGGGGGGGHYIIYYYYYYGGGGGTOOH.",
    ".....HYYIYYTTGYYGGGGGGGGGGGGGTGGGOOTTIYYYYYOGGGGGGGTOH..",
    ".....HYYIYYYYYGGGGGGGGGGGGGGGGGOOTTTYYYYYYYGOGGGGGTOH...",
    ".....HYYIYYYYYYYYGGGGGGGGGGGGGOGTTYYYYYYYGGGOOGGTTOH....",
    ".....HYYIYYYYYYYYGGGGGGGGGGGGOGTYYYYYYYYYGGGGGOOTOH.....",
    ".....HYYIYYYYYYYGGGGGGGGGGGGOGTYYYYYYYYYGGGGGTTOHH......",
    ".....HOYIYYYYYYYGGGGGGGGGGGGOTGYYYYYYYYYGGGGTTOHH.......",
    ".....HOYIYYYYYYGGGGGGGGGGGGGOTYGGGGYYYYGGGGGTOHH........",
    ".....HOOYIYYYYGGGGGGGGGGGGGOTYGGGGGGGGGGGGGTTOHH........",
    ".....HHOTIYYYYGGGGGGGGGGGGGOTYGGGGGGGGGGGGTTOHH.........",
    "......HOTYIGYGGGGGGGGGGGGGGOTYGGGGGGGGGGGGTOHH..........",
    "......HOTTYGYGGGGGGGGGGGGGGGOYGGGGGGGGGGGTTOH...........",
    ".......HOTTGGYGGGGGGGGGGGGGGOYGGGGGGGGGGTTOHH...........",
    ".......HOOTGGYGGGGGGGGGGGGGGOTGGGGGGGGTTTOHH............",
    "........HOOTGGYGGGGGGGGGGGGGGTGGGGGGTTTOOHH.............",
    "........HHOOGGGYYGGGGGGGGGGGGTTTTTTTTOOHHH..............",
    ".........HHOTGGGGYGGGGGGGGGGGTTTTHOOOOHH................",
    "..........HHOTGGGGGGGGGGGGGGGGGGHOOOHHH.................",
    "...........HHOTOGGGGGGGGGGGGGGGTOOHHHH..................",
    "............HHOOOOGGGGGGGGGGGGGOOHHHH...................",
    ".............HHTGGOOOOOOOOOGGGGOOHH.....................",
    "..............HOGYYYYYYGGGGGGGGOOH......................",
    "..............HHGGGGGGGYYGGGGGGTOH......................",
    "..............HHGGGGGGGGGGGGGTTTOH......................",
    "..............HHTGGGGGGGGTTTTTTTOH......................",
    "..............HHHTTTTTTTTTTTTTTOOH......................",
    "..............HHHOOOOOOOOOOOOOOHHH......................",
    "...............HHOOOOOOOOOOOOOHHH.......................",
    ".................HHHHHHHHHHHHHH........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 66, 1, 1);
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
    const t = frame % 64;
    const wave=Math.sin(t*Math.PI/16)*pulse(t,1,8,48,62);
    const angle=Math.round(wave*3)*2;
    const lag=Math.sin((t-2)*Math.PI/16)*pulse(t,3,10,50,64);
    const shift=Math.round((lag-wave)*2);
    // 手首で振ったとき、小指の先だけが少し遅れて戻る
    let pose=hand;
    if(shift){
      const width=-14-hand.x;
      const rows=hand.rows.map((row,j)=>{
        if(hand.y+j>=-27)return row;
        return (hand.rows[j-shift]||row).slice(0,width)+row.slice(width);
      });
      pose={...hand,rows};
    }
    turn(pose,0,0,angle,0,0,true);
    return canvas;
  };
})();
return openhand_iso;
},
function(){
const bootprint_iso = (() => {
  // 靴跡　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#20172a", D: "#372638", B: "#594459", S: "#806477",
    A: "#9f8492", C: "#bda4aa", n: "#dcc2bc"
  };
  const sole = { x: 10, y: -1, rows: [
    "........................KKKKKKKKK..............",
    ".....................KKKKKKKKKKKKKKK...........",
    "...................KKKKKKKKKKKKKKKKKKK.........",
    ".................KKKKKKBBBBBBBBBBBKKKKKK.......",
    "................KKKKKBBBBSSSSSSSSSBBKKKKK......",
    "...............KKKKBBBSSSBBBBBBBBBSSBBKKKK.....",
    "..............KKKKBBSSBBBBBBBBBBBBBBBDBKKKK....",
    ".............KKKKBSSBBBBBDDDDDBBBBBBBBDBKKKK...",
    "............KKKKSSBBBBBDDBBBBBBBBBBBBBBDBKKKK..",
    "............KKKKDDBBBDDBBBBBBBBBBBBBBBBBDBKKK..",
    "...........KKKKKKKDDBBBBBBBBBBBBBBBBBBBBBDBKKK.",
    "...........KKKBBKKKKDDBBBBBBBBBBBBBBBBBBBDBKKK.",
    "..........KKKBSSBBKKKKDDBBBBBBBBBBBBBBBBBBDBKKK",
    "..........KKBBBBSSBBKKKKDDBBBBBBBBBBBBBBBBDBKKK",
    ".........KKBBBBBBBSSBBKKKKDDBBBBBBBBBBBBBBDBKKK",
    "........KKBBBBBBBBBBSSBBKKKKDDBBBBBBBBBBBBDBKKK",
    "........KKDDBBBBBBBBBBSSBBKDKKDDBBBBBBBBBBDBKKK",
    ".......KKKKKDDBBBBBBBBBBBBKDKKKKDDBBBBBBBBDBKKK",
    "......KKBKKDKKDDBBBBBBBBBDKKBBKKKKDDBBBBBBDBKKK",
    ".....KKBSBBKKDKKDDBBBBBBBKKBSBBBKKKKDDBBBBBBKKK",
    ".....KKBBSSBBKKDKKDDBBBBDKKBBSSBBBKKKKDDBBBBKKK",
    "....KKBBBBBSSBBKKDKKDDBBKKBBBBBSSBBBKKKKDDBDKKK",
    "...KKBBBBBBBBSSBBKKDKKDDKKBBBBBBBSSBBBKKKKDKKKK",
    "...KKBBBBBBBBBBSSBBKKDKKKBBBBBBBBBBSSBBBKKKKKKK",
    "..KKBBBBBBBBBBBBBBBBBKDKKDBBBBBBBBBBBBBBBBKKKK.",
    "..KKDBBBBBBBBBBBBBBBDKKBKKDDBBBBBBBBBBBBBDKKKK.",
    "..KKKDDBBBBBBBBBBBBDKKBSBBKKDDBBBBBBBBBBDKKKK..",
    ".KKKDKKDDBBBBBBBBBBKKBBBSSBBKKDDBBBBBBBBKKKKK..",
    ".KKDKBKKKDDBBBBBBBDKKBBBBBSSBBKKDDBBBBBDKKKK...",
    "KKKKBSBBKKKDDBBBBDKKBBBBBBBBSSBBKKDDBBDKKKK....",
    "KKDKBBSSBBKKKDDBDKKBBBBBBBBBBBSSBBKKDDKKKK.....",
    "KKKBBBBBSSBBKKKDKKBBBBBBBBBBBBBBSBBBKKKKK......",
    "KKBBDBBBBBSSBBKKDKDBBBBBBBBBBBBBBBBDKKKK.......",
    "KKDDBDDBBBBBSSBBKKKDDBBBBBBBBBBBBDDKKK.........",
    "KKKKDDBDDBBBBBBBBBKKKDDBBBBBBBBBDKKK...........",
    ".KKKKKDDBDDBBBBBBBBBKKKDDBBBBBBDKKK............",
    "..KKKKKKDDBDDBBBBBBBBBKKKDDBBDDKKK.............",
    "....KKKKKKDDBDDBBBBBBBBBKKKDDKKK...............",
    "......KKKKKKDDBDDBBBBBBDKDDKKKK................",
    "........KKKKKKDDBDDBBBDKDKKKK..................",
    "..........KKKKKKDDBBDDKKKKKK...................",
    "............KKKKKKDDKKKKKKK....................",
    "..............KKKKKKKKKKK......................",
    "................KKKKKKKK.......................",
    "..................KKKKK........................"
  ] };
  const heel = { x: -1, y: 34, rows: [
    "..........K.....................",
    ".........KKKK...................",
    "........KKKKKKK.................",
    ".......KKKBKKKKKK...............",
    "......KKKBSBBKKKKKK.............",
    ".....KKKBBBSSBBKKKKKK...........",
    "....KKKBBBBBBSSBBKKKKKK.........",
    "...KKKBBBBBBBBBSSBBKKKKKK.......",
    "...KKKDDBBBBBBBBBSSBBKKKKKK.....",
    "..KKKKKKDDBBBBBBBBBSSBBKKKKKK...",
    ".KKKKBKKKKDDBBBBBBBBBSSBBKKKKKK.",
    ".KKKBSBBKKKKDDBBBBBBBBBSBBBKKKKK",
    "KKKKBSBBBBKKKKDDBBBBBBBBBBBBBKKK",
    "KKKBSBBBBBBBKKKKDDBBBBBBBBBBDKKK",
    "KKKBSBBBBBBBBBKKKKDDBBBBBBBBKKK.",
    "KKKBSBBBBBBBBBBBKKKKDDBBBBBDKKK.",
    "KKKBSBBBDBBBBBBBBBKKKKDDBBDKKK..",
    "KKKBSBBBBDDBBBBBBBBBKKKKDDKKKK..",
    ".KKKBBBBBBBDDBBBBBBBBBKKKKKKK...",
    ".KKKBBBBBBBBBDDDDBBBBBBBKKKK....",
    "..KKKBDDBBBBBBBBBBBBDBBKKKKK....",
    "..KKKKKBDDDBBBBBBBDDBBKKKKK.....",
    "...KKKKKKBBDDDDDDDBBKKKKKK......",
    "....KKKKKKKKKBBBBBKKKKKKK.......",
    ".....KKKKKKKKKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 48;
    const cycle=(t+16)%48;
    const shades="KDBSACn";
    for(const part of [heel,sole])each(part,(x,y,c)=>{
      const delay=Math.round((x-y+59)/7.1);
      const ink=pulse(cycle,delay,delay+6,delay+16,delay+29);
      const tone=Math.min(6,shades.indexOf(c)+Math.round(3*(1-ink)));
      dot(x,y+(part===heel?3:0),shades[tone]);
    });
    return canvas;
  };
})();
return bootprint_iso;
},
function(){
const brokenheart_iso = (() => {
  // 割れたハート　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#29172d", W: "#fffffb", R: "#fa3745", E: "#cd1737",
    M: "#9b1136", P: "#ff7371", m: "#571e33", I: "#ffada0"
  };
  const left = { x: -28, y: -1, rows: [
    "...........KKKKKKKKK.........",
    ".........KKMMMMMMMMMKK.......",
    ".......KKMMMEEEEEEEMMMKK.....",
    "......KMMEEERRRRRRREEEMMK....",
    ".....KMMERRRRRPPPPPPRREMEK...",
    "....KMEERRRRPIIIPPPPPRREEEK..",
    "...KMEERRRIIIIWWIIPPPPRREEMK.",
    "..KMMERRPIIWWWWWWIPPPPRREEMK.",
    "..KMERRIIWWWWWWWWIPPPPRREEMK.",
    ".KMERRIWWWWWWWWWIIPPPRRREEMK.",
    ".KMERPIWWWWWWWWIIPPPPRREEMmK.",
    ".KMRRIWWWWWWWWIIIPPPRRREEMK..",
    "KMERPIIWWWWWIIIIPPPPRREEMmK..",
    "KMERIIIIIIIIIIPPPPPRREEMmK...",
    "KMEPPIIIIIIIIPPPPPRRREEMK....",
    "KMEPPPPPIIPPPPPPPRRREEMmK....",
    "KMEPPPPPPPPPPPPRRRREEMmK.....",
    "KMERPWWWPPPPPRRRRREEMmK......",
    "KMERPWWWPPPRRRRRRREEMK.......",
    "KmMRPWWWPRRRRRRRREEMmK.......",
    ".KMERPPPRRRRRRRRRREPMK.......",
    ".KMERPPPRRRRRRRRRRREPMK......",
    ".KMMERRRRRRRRRRRRRRREPMK.....",
    ".KmMEERRRRRRRRRRRRRRREPMK....",
    "..KMMERRRRRRRRRRRRRRRREPMK...",
    "..KMMEERRRRRRRRRRRRRRRREPMK..",
    "..KmMMEERRRRRRRRRRRRRRRREEMK.",
    "...KMMMEERRRRRRRRRRRRRRRREEMK",
    "...KmMMEERRRRRRRRRRRRRRREEMmK",
    "....KMMMEERRRRRRRRRRRRREEMmK.",
    "....KmMMMEERRRRRRRRRRREEMmK..",
    ".....KmMMMEERRRRRRRRREEMmK...",
    "......KmMMERERRRRRRREEMmK....",
    ".......KmMMEREERRRREEMmK.....",
    "........KMMMEREERREEMmK......",
    "........KmMMMEREEREEMK.......",
    ".........KmMMMEREEEMMMK......",
    "..........KmMMMMRREMMMK......",
    "...........KmMMMMERMMMK......",
    "............KmMMMMEMMMK......",
    ".............KmMMMMEMMMK.....",
    "..............KmMMMMMMMK.....",
    "...............KmmMMMMMK.....",
    "................KKmMMMMMK....",
    "..................KmMMMMK....",
    "...................KmMMMK....",
    "....................KmMMK....",
    ".....................KmMMK...",
    "......................KmMK...",
    ".......................KmK...",
    "........................K...."
  ] };
  const right = { x: -5, y: -1, rows: [
    "..............KKKKKKKKK...........",
    "............KKMMMMMMMMMKK.........",
    "..........KKMMEEEEEEEEEMMKK.......",
    ".........KMMERRRRRRRRREEEMMK......",
    "........KPMRRRRRPPPPPPRREEMMK.....",
    ".......KPPRRRPPPPIIIIPPRRREEMK....",
    "......KMPPRRPPIWWWIIIIPPRRREEMK...",
    "......KMPPPPWWWWWWWIIPPPPRRREMMK..",
    "......KMPPPWWWWWWWIIPPPRRPPRREMK..",
    "......KMPPWWWWWWWIIPPPPRRRRPRREMK.",
    ".....KMPPIIWWWIIIPPPPPRRRRRRPREMK.",
    ".....KMPPPIIIIPPPPPPPRRRRRRRPRRMK.",
    "....KMPPPPPPPPPPPPPRRRRRRRRRRPREMK",
    "...KMPPPIPPPPPPPPPRRRRRRRRRRRPREMK",
    "..KMPPPPIPPPPPPRRRRRRRRRRRRRRRREMK",
    "..KMPPPIPPPRRRRRRRRRRRRRRRRRRRREMK",
    ".KMPPRPPPPPRRRRRRRRRRRRRRRRRRRREMK",
    "KMPPRRRPPPRRRRRRRRRRRRRRRRRRRRREMK",
    "KmMMPRRRRRRRRRRRRRRRRRRRRRRRRPREMK",
    ".KmmMMPRRRRRRRRRRRRRRRRRRRRRRPRMmK",
    "..KKmMMPRRRRRRRRRRRRRRRRRRRRPREMK.",
    "....KmMMPRRRRRRRRRRRRRRRRRRRPREMK.",
    ".....KmmMMPRRRRRRRRRRRRRRRRRPEEMK.",
    "......KKmMMPRRRRRRRRRRRRRRRPEEEmK.",
    "........KmMMPRRRRRRRRRRRRRRPEEMK..",
    "........KMPPRRRRRRRRRRRRRRPEEEMK..",
    "........KMPPRRRRRRRRRRRRRRPEMEmK..",
    ".......KMPPRRRRRRRRRRRRRRPEEEMK...",
    "......KMPPRRRRRRRRRRRRRRPEEMEmK...",
    ".....KMPPRRRRRRRRRRRRRREEEMEMK....",
    ".....KMPPRRRRRRRRRRRRREEEMEMmK....",
    "....KMPPRRRRRRRRRRRRREEEEMEmK.....",
    "...KMPPRRRRRRRRRRRREEEEEMEMK......",
    "..KMPPRRRRRRRRRRRREEEEEMEMK.......",
    "..KMPPRRRRRRRRRREEEEEEMEMK........",
    ".KMPPRRRRRRRRREEEEEEEMMMmK........",
    ".KMMMRRRRRRREEEEEEEMMMMmK.........",
    ".KMMMRRRREEEEEEEEEMMMMmK..........",
    ".KmMMMREEEEEEEEEEMMMMmK...........",
    "..KMMMEEEEEEEEEEMMMMmK............",
    "..KMMMEEEEEEEEEMMMMmK.............",
    "..KMMMEEEEEEEMMMMMmK..............",
    "..KMMMEEEEEEMMMMmmK...............",
    "..KmMMMEEEEMMMMmKK................",
    "...KMMMEEEMMMMmK..................",
    "...KMMMEEMMMMmK...................",
    "...KMMMMMMMMmK....................",
    "...KMMMMMMMmK.....................",
    "...KMMMMMMmK......................",
    "...KmMMMmmK.......................",
    "....KMMmKK........................",
    "....KMmK..........................",
    "....KmK...........................",
    ".....K............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 14, 1, 1);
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
    const t = frame % 52;
    const split=pulse(t,6,14,28,45);
    const shake=t>13&&t<27?[0,1,0,-1][t%4]:0;
    const dx=1+Math.round(1.1*split),dy=Math.round(2*split);
    paint(left,-dx-shake,-dy);
    paint(right,dx+shake,dy);
    return canvas;
  };
})();
return brokenheart_iso;
},
function(){
const rssfeed_iso = (() => {
  // フィード配信　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", W: "#fffeff", G: "#ffb530", Y: "#ffe17a",
    O: "#f0650b", H: "#8d3218", T: "#ff8614", I: "#fff0a1",
    J: "#c5490c"
  };
  const dotMark = { x: -1, y: -18, rows: [
    ".......KKKKKKK......",
    ".....KKGGGGGGTKK....",
    "....KGYIIIYGGGGOK...",
    "...KGYIWWWIYGGGTOK..",
    "..KGYIWWWWIYYGGGTJK.",
    ".KHYIWWWWWIYYYGGTOK.",
    ".KGYIWWWWIYYYYGGGOJK",
    "KHGYIWWWIYYYYYGGGOJK",
    "KHGYIIIIYYYYYYGGGOJK",
    "KHGYIYYYYYYYYYGGGTJK",
    "KHGGYYYYYYYYYGGGTJHK",
    "KHTGGYYYYYYYGGGGTJHK",
    "KHOGGGYYYYYGGGGTJHHK",
    "KHHTGGGGGGGGGTTJHHK.",
    ".KHJOGGGGGGGTGJHHHK.",
    ".KHHJOOGGGGGJJHHHK..",
    "..KHHHJJJJJJHHHHK...",
    "...KHHHHHHHHHHHK....",
    "....KKHHHHHHHKK.....",
    "......KKKKKKK......."
  ] };
  const inner = { x: -3, y: -40, rows: [
    "....KKKKK...................................",
    "...KYJJJJKKKKK..............................",
    "..KOYGGJJJJJJJKKK...........................",
    ".KJOYIIIIIIIGJJJJKKK........................",
    ".KJOYIIWWWWWWIIIJJJJKK......................",
    "KHJOYGGGGIWWWWIIIIGJJJK.....................",
    "KHJOYTTTTTTGGIIIIYYGGJJKK...................",
    "KHJOYTTTTTTTTTTGIGGYYGGJJK..................",
    "KHJOYTTTTTTTTTTTTGGGGYYGJJKK................",
    "KHJOYOOOOTTTTTTTTTTGGGGYGGJJK...............",
    "KHJOYOOOOOOOOTTTTTTTTGGGYYGJJK..............",
    "KHJJYJJJJJJOOOOOTTTTTTTGGGYGJJK.............",
    "KHJJJJJJJJJJJJOOOOTTTTTTGGGYGJJK............",
    "KHHJJJJJJJJJJJJJOOOOTTTTTTGGYGJJK...........",
    ".KHHHHHHJJJJJJJJJJOOOTTTTTTGGYGJJK..........",
    "..KKKKKHHHHHJJJJJJJJOOOTTTTTGGYGJJK.........",
    ".......KKKKHHHJJJJJJJOOOTTTTTGGYGJJK........",
    "...........KKHHHJJJJJJJOOTTTTTGGYGJK........",
    ".............KKHHHJJJJJJOOTTTTTGGYGJK.......",
    "...............KKHHJJJJJJOOTTTTGGYGJJK......",
    ".................KHHHJJJJJOOTTTTGGYGJK......",
    "..................KKHHJJJJJOOTTTTGGYGJK.....",
    "....................KHHJJJJOOTTTTGGYGJJK....",
    ".....................KHHJJJJOOTTTTGGYGJK....",
    "......................KHHJJJJOOTTTGGYGJJK...",
    ".......................KHJJJJOOTTTTGGYGJK...",
    ".......................KHHJJJJOOTTTGGYGJK...",
    "........................KHHJJJOOTTTTGGGJJK..",
    ".........................KHJJJJOOTTTGGYGJK..",
    ".........................KHHJJJOOTTTTGYGJK..",
    "..........................KHJJJJOTTTTGGGJJK.",
    "..........................KHHJJJOOTTTGGYGJK.",
    "...........................KHJJJOOTTTGGYGJK.",
    "...........................KHHJJJOTTTTGYGJK.",
    "............................KHJJJOTTTTGGGJK.",
    "............................KHJJJOOTTTGGGJJK",
    "............................KHJJJOOTTTGGYJJK",
    "............................KHHJJOOTTTGGYGJK",
    ".............................KHJJOOTTTGGYGJK",
    ".............................KHJOOOOOOOOOOOK",
    ".............................KHJJJJJJJJJJJK.",
    ".............................KHJJJJJJJJJJJK.",
    ".............................KHHJJJJJJJJJK..",
    "..............................KHHHHHHHHHK...",
    "...............................KKKKKKKKK...."
  ] };
  const outer = { x: -3, y: -60, rows: [
    "....KKKKKK......................................................",
    "...KYJJJJJKKKKKK................................................",
    "..KOYGGGJJJJJJJJKKKK............................................",
    ".KJOYIIIIIIIIIGJJJJJKKK.........................................",
    ".KJOYIIIIWWWWWWIIIIJJJJKKK......................................",
    "KHJOYGGGGGIIWWWWWWWIIIJJJJKK....................................",
    "KHJOYTTTTTTTTGGGIWWIIIIIIJJJKK..................................",
    "KHJOYTTTTTTTTTTTTTGGIIIIIGGJJJKK................................",
    "KHJOYTTTTTTTTTTTTTTTTGGIIGYYGGJJKK..............................",
    "KHJOYOOOOOOTTTTTTTTTTTTTGGGGYYGJJJKK............................",
    "KHJOYOOOOOOOOOOOTTTTTTTTTTGGGGYYGJJJK...........................",
    "KHJJYJJJJJJJJOOOOOOTTTTTTTTTGGGGYGGJJK..........................",
    "KHJJJJJJJJJJJJJJJOOOOOTTTTTTTTGGGYYGJJKK........................",
    "KHHJJJJJJJJJJJJJJJJJOOOOOTTTTTTTGGGYGGJJK.......................",
    ".KHHHHHHHHJJJJJJJJJJJJJOOOOTTTTTTGGGYYGJJK......................",
    "..KKKKKKKHHHHHHJJJJJJJJJJOOOOTTTTTTGGGYGJJK.....................",
    ".........KKKKKHHHHJJJJJJJJJOOOTTTTTTGGGYGGJK....................",
    "..............KKKHHHHJJJJJJJJOOOTTTTTTGGYGGJKK..................",
    ".................KKKHHHJJJJJJJOOOTTTTTTGGYYGJJK.................",
    "....................KKHHHJJJJJJJOOOTTTTTGGYYGJK.................",
    "......................KKHHHJJJJJJOOOTTTTTGGYYGJK................",
    "........................KKHHHJJJJJJOOTTTTTGGYYGJK...............",
    "..........................KKHHJJJJJJOOTTTTTGGYGGJK..............",
    "............................KHHJJJJJJOOTTTTTGGYGJJK.............",
    ".............................KHHHJJJJJOOTTTTTGGYGJJK............",
    "..............................KKHHJJJJJOOTTTTTGGYGJK............",
    "................................KHHJJJJJOOTTTTTGGYGJK...........",
    ".................................KHHJJJJJOOTTTTGGYGJJK..........",
    "..................................KHHJJJJJOOTTTTGGYGJJK.........",
    "...................................KHHJJJJJOOTTTTGGYGJK.........",
    "....................................KHHJJJJOOTTTTGGYGJJK........",
    ".....................................KHHJJJJOOTTTTGGYGJK........",
    "......................................KHHJJJJOOTTTTGGYJJK.......",
    ".......................................KHJJJJOOTTTTGGYGJK.......",
    ".......................................KHHJJJJOOTTTTGGYGJK......",
    "........................................KHHJJJJOOTTTGGYGJK......",
    ".........................................KHHJJJOOTTTTGGYJJK.....",
    "..........................................KHJJJJOOTTTGGYGJK.....",
    "..........................................KHHJJJOOTTTTGGGJJK....",
    "...........................................KHJJJJOOTTTGGYGJK....",
    "...........................................KHHJJJOOTTTTGYGJK....",
    "............................................KHJJJJOTTTTGGYJJK...",
    "............................................KHHJJJOOTTTGGYGJK...",
    ".............................................KHJJJOOTTTTGYGJK...",
    ".............................................KHHJJJOTTTTGGYJJK..",
    "..............................................KHJJJOOTTTGGYGJK..",
    "..............................................KHJJJOOTTTTGYGJK..",
    "..............................................KHHJJJOTTTTGYGJK..",
    "...............................................KHJJJOOTTTGGYJJK.",
    "...............................................KHJJJOOTTTGGYGJK.",
    "...............................................KHHJJOOTTTGGYGJK.",
    "................................................KHJJJOTTTTGYGJK.",
    "................................................KHJJJOTTTTGYGJK.",
    "................................................KHJJJOOTTTGGGJK.",
    "................................................KHJJJOOTTTGGYJJK",
    "................................................KHHJJOOTTTGGYJJK",
    ".................................................KHJJOOTTTGGYGJK",
    ".................................................KHJJOOTTTGGYGJK",
    ".................................................KHJJOOTTTGGYGJK",
    ".................................................KHJOOOOOOOOOOOK",
    ".................................................KHJJJJJJJJJJJK.",
    ".................................................KHJJJJJJJJJJJK.",
    ".................................................KHHJJJJJJJJJK..",
    "..................................................KHHHHHHHHHK...",
    "...................................................KKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 68, 1, 1);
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
    const t = frame % 60;
    const pop=pulse(t,2,7,9,16);
    stretch(dotMark,9,-9,1+.075*pop,1+.075*pop,-1,2-Math.round(pop*2));
    for(const [arc,lag] of [[inner,8],[outer,20]]){
      const flash=pulse(t,lag,lag+6,lag+9,lag+22);
      const travel=(t-lag)*.092;
      each(arc,(x,y,c)=>{
        const d=Math.abs(Math.atan2(x,-y)-travel);
        if(flash>0&&d<.23&&c!=="K"&&c!=="H")dot(x,y,d<.11?"W":"Y");
        else if(flash>.5&&c==="T")dot(x,y,"G");
        else dot(x,y,c);
      });
    }
    return canvas;
  };
})();
return rssfeed_iso;
},
function(){
const eject_iso = (() => {
  // 取り出し　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", W: "#fffefd", b: "#1959be", a: "#143478",
    c: "#1f91f4", d: "#5dcaff", n: "#abefff"
  };
  const triangle = { x: -32, y: -1, rows: [
    "..............................KKKKK............................",
    ".............................KbbbbbK...........................",
    "............................KbnnnnnbK..........................",
    "...........................KbcnnnccbbK.........................",
    "..........................KbcnnnddccbbK........................",
    ".........................KbcnnnddddccbbK.......................",
    "........................KbcnnWWdddddccbbK......................",
    ".......................KbcnnWWWddddddccbbK.....................",
    "......................KbcnnWWWWdddddddccbbK....................",
    ".....................KbcnnWWWWdddddddddccbbK...................",
    "....................KbcnnWWWWdddddddddddccbbK..................",
    "...................KbcnnWWWWdddddddddddddccbbK.................",
    "..................KbcnnWWWWdddddddddddddddccbbK................",
    ".................KbcnnWWWWdddddddddddddddddccbbK...............",
    "................KbcnnWWWWdddddddddddddddddddccbbK..............",
    "...............KbcnnWWWWdddddddddddddddddddddccbbK.............",
    "..............KbcnnWWWWdddddddddddddddddddddddccbbK............",
    ".............KbcnnWWWWdddddddddddddddddddddddddccbbK...........",
    "............KbcnnWWWWdddddddddddddddddddddddddddccbbK..........",
    "...........KbcnnWWWWdddddddddddddddddddddddddddddccbbK.........",
    "..........KbcnnWWWWdddddddddddddddddddcccccccccccdccbbK........",
    ".........KbcnnWWWWdddddddddddddddddcccccccccccccccdccbbK.......",
    "........KbcnnWWWWdddddddddddddddcccccccccccccccccccdccbbK......",
    ".......KbcnnWWWWdddddddddddddcccccccccccccccccccccccdccbbK.....",
    "......KbcnnWWWWdddddddddddcccccccccccccccccccccccccccdccbbK....",
    ".....KbcnnWWWddddddddddcccccccccccccccccccccccccccccccdccbbK...",
    "....KbcnWWWdddddddddcccccccccccccccccccccccccccccccccccdccbbK..",
    "...KbcnnnddddddddcccccccccccccccccccccccccccccccccccccccdccbbK.",
    "..KbcnnnddddddcccccccccccccccccccccccccccccccccccccccccccdccbbK",
    ".KbbdddddddccccccccccccccccccccccccccccccccccccccccccccccccccbK",
    ".KbbcccnnnnnnnnnnnnnndddddddddddddddddddddcccccccccccccccccccbK",
    "KabbcccccccccccccccccccccccccccccccccccccccccccccccccccccccccbK",
    "KaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };
  const bar = { x: -32, y: 39, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK..",
    "...KbnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndbK.",
    "..KbndnnWWWWWWWWWWWWWWWWnnnWWWWWnnnnnnnnnnnnnnnnnnnnnddddddndbK",
    ".KbbddnnWWWWWWWWWWWWWWWWnnnWWWWWnnnnnnnnnnnnnnnnnnnnnddddddddbK",
    ".KbbdddddddddddddddddddddddddddddddddddddddddddddddddddddddddbK",
    "KabbcddddddddddddddddddddddddddddddddddddddddddddddddddddddddbK",
    "KabbcdcccccccccccccccccccccccccccccccccccccccccccccccccccccdcbK",
    "KabbcdcccccccccccccccccccccccccccccccccccccccccccccccccccccdcbK",
    "KabbcdcccccccccccccccccccccccccccccccccccccccccccccccccccccccbK",
    "KabbccddddddddddddddcccccccccccccccccccccccccccccccccccccccccbK",
    "KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KaaabaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabK.",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.",
    "KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK..",
    ".KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK...",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 14, 1, 1);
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
    const t = frame % 52;
    const press=pulse(t,4,8,11,16);
    const jump=pulse(t,10,16,17,27);
    const settle=pulse(t,27,29,30,34);
    const dy=Math.round(2*press-5*jump*(2-jump)+2*settle);
    paint(bar,0,1+Math.round(2*press));
    paint(triangle,0,dy);
    return canvas;
  };
})();
return eject_iso;
}
]);
