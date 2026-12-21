window.pixelBatch("1301-iso",[
function(){
const vendingmachine_iso = (() => {
  // 自動販売機　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffb91d",
    Y: "#ffec76", b: "#125195", c: "#178ada", h: "#9c6cfa",
    g: "#7241b1", N: "#237942", U: "#4db349", L: "#adec55",
    I: "#ffdf9e", J: "#aa5128"
  };
  const casework = { x: -13, y: -1, rows: [
    ".................................K.............",
    "...............................KKPKK...........",
    ".............................KKPPPWPKK.........",
    "...........................KKPPPWWPWWPKK.......",
    ".........................KKPPPWWPPPPPWWPKK.....",
    ".......................KKPPPWWPPPPPPPPPPPPKK...",
    ".....................KKPPPWWPPPPPPPPPPPPPPPPKK.",
    "...................KKPPPWWPPPPPPPPPPPPPPPPPPREK",
    ".................KKPPPWWPPPPPPPPPPPPPPPPPPRRREK",
    "...............KKPPPWWPPPPPPPPPPPPPPPPPPRRRRREK",
    ".............KKPPPWWPPPPPPPPPPPPPPPPPPRRRRKMREK",
    "...........KKPPPPPPPPPPPPPPPPPPPPPPPRRRRKKKMREK",
    ".........KKPPPPPPPPPPPPPPPPPPPPPPPRRRRKKAAKMREK",
    ".......KKPPPPPPPPPPPPPPPPPPPPPPPWRRRKKAACCKMREK",
    ".....KKPPPPPPPPPPPPPPPPPPPPPPPWWRRKKAAhhgCKMREK",
    "...KKPPPPPPPPPPPPPPPPPPPPPPPWWRRKKAACCWhgCKMREK",
    ".KKPPPPPPPPPPPPPPPPPPPPPPPWWRRKKAASCChWhgCKMREK",
    "KPPPPPPPPPPPPPPPPPPPPPPPWWRRKKAACSUNChIIgCKMREK",
    "KEEPPPPPPPPPPPPPPPPPPPWWRRKKAACCUWUNCIhhgCKMREK",
    "KEEEEPPPPPPPPPPPPPPPWWRRKKAAGGJCUWINChggBBKMREK",
    "KEEEEEEPPPPPPPPPPPWWRRKKAACCWGJCIIUNCgBBDDKMREK",
    "KEEEEEEEEPPPPPPPWWRRKKAASCCGWGJCUUNNBBDDDDKMREK",
    "KEEEEEEEEEPPPPWWRRKKAACScbCGIIJCNNBBDDDDCCKMREK",
    "KEEEEEEEEEMEPPRRKKAACCcWcbCIGGJCBBDDDDSSJCKMREK",
    "KEEEEEEEEEMEEPRMKARRECcWIbCGJJBBDDDDCCWGJCKMREK",
    "KEEEEEEEEEMEEPRMKCWRECIIcbCJBBDDDDcCCGWGJCKMREK",
    "KEEEEEEEEEMEEPRMKRWRECccbbBBDDDDCccbCGIIJCKMREK",
    "KEEEEEEEEEMEEPRMKRIIECbbBBDDDDCCcWcbCIGGJCKMREK",
    "KEEEEEEEEEMEEPRMKIRRECBBDDDDSSECcWIbCGJJBBKMREK",
    "KEEEEEEEEEMEEPRMKREEBBDDDDCCWRECIIcbCJBBDDKMREK",
    "KEEEEEEEEEMEEPRMKEBBDDDDhCCRWRECccbbBBDDDDRRREK",
    "KEEEEEEEEEMEEPRMKBDDDDChhgCRIIECbbBBDDDDRRRRREK",
    "KEEEEEEEEEMEEPRMKDDDCChWhgCIRRECBBDDDDRRDDDRREK",
    "KEEEEEEEEEMEEPRMKDSSNChWIgCREEBBDDDDRRDDKBDRREK",
    "KEEEEEEEEEMEEPRMKCWUNCIIhgCEBBDDDDRRDDAKSBDRREK",
    "KEEEEEEEEEMEEPRMKUWUNChhggBBDDDDRRDDAAAKSBDRREK",
    "KEEEEEEEEEMEEPRMKUIINCggBBDDDDRRRRCABBABSBRRREK",
    "KEEEEEEEEEMEEPRMKIUUNCBBDDDDRRRRRDBBGAAADDRRREK",
    "KEEEEEEEEEMEEPRMKUNNBBDDDDRRRRRRRDSGGADDMRRRREK",
    "KEEEEEEEEEMEEPRMKNBBDDDDRRRRRRRRRDAGDDKKMRRRREK",
    "KEEEEEEEEEMEEPRMKBDDDDRRRRRRRRRRRDDDKKKKMRRRREK",
    "KEEEEEEEEEMEEPRMKDDDRRRRMRRRRRRRRRKKKKKKMRRRREK",
    "KEEEEEEEEEMEEPRMKDRRRRMMMRRRRRRRKKKKKKKKMRRRREK",
    "KEEEEEEEEEMEEPRMRRRRMMKKMRRRRRKKKKKKKKKKMRRRREK",
    "KEEEEEEEEEMEEPRRRRMMKKKKMRRRKKKKKKKKKKKKMRRREEK",
    "KEEEEEEEEEMEEPRRMMKKLLMMRRKKKKKKKKKKSSMMRREEEEK",
    "KEEEEEEEEEMEEPRRMKLLMMRRKKKKKKKKKKSSMMRREEEEMMK",
    "KEEMEEEEEEMEEPRRMKMMRRKKKKKKKKKKSSMMRREEEEMMMMK",
    "KEEMMMEEEEMEEPRRMMRRKKKKKKKKKKSSMMPPEEEDDDDDMK.",
    "KEEEMMMMEEMEEPRRRRKKKKKKKKKKASMMPPEEEEMDDDDDK..",
    "KEEMEEMMMEMEEPRRRMKKKKKKKKAAMMPPEEEEMMMDDDDDK..",
    "KEEEMMEEMEMEEPRRRMKKKKKKAAMMPPEEEEMMMMMKKKKK...",
    "KEEEEEMMEEMEEPRRRMKKKKAAMMPPEEEEMMMMMKK........",
    "KEEEEEEEMEMEEPRRRMKKAAMMPPEEEEMMMMMKK..........",
    "KEEEEEEEEEMEEPRRRMKKMMPPEEEEMMMMMKK............",
    "KEEEEEEEEEMEEPRRRMMMPPEEEEMMMMMKK..............",
    "KMEDDDDEEEMEEPRRRMRPEEEEMMMMMKK................",
    "KMMDDDDEEEEEEPRRRREEEEMMMMMKK..................",
    ".KMDDDDEEEEEEPRREEEEMMMMMKK....................",
    "..KKMMMMEEEEEPEEEEMMMMMKK......................",
    "....KKMMMMEEEEEEMMMMMKK........................",
    "......KKMMMMEDDDDDMKK..........................",
    "........KKMMMDDDDDK............................",
    "..........KKMDDDDDK............................",
    "............KKKKKK............................."
  ] };
  const flap = { x: 6, y: 30, rows: [
    "SAAAAAAAASSSSSSSSSSS",
    "BBBBBBBBBBBBBBBBBBBB",
    "BBBBBBBBBBBBBBBBBBBB",
    "DDDDDDDDDDDDDDDDDDDD"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 30, y + 9, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(casework);
    const selection=Math.floor(t/3);
    for(let i=0;i<10;i++){
      const x=5+i%5*5,y=i<5?33:42;
      const lit=selection===i||(i===9&&t>=30&&t<39&&t%4<2);
      for(let j=0;j<2;j++){
        const v=y-Math.ceil((x+j)/2);
        dot(x+j,v,lit?"W":"c");
        dot(x+j,v+1,lit?"Y":"b");
      }
      if(lit)dot(x-1,y-Math.ceil((x-1)/2),"G");
    }
    const open=pulse(t,32,37,42,48);
    each(flap,(x,y,c)=>{
      const row=30+Math.round((y-30)*(1-.78*open));
      dot(x,22+row-Math.ceil(x/2),c);
    });
    return canvas;
  };
})();
return vendingmachine_iso;
},
function(){
const fuelpump_iso = (() => {
  // 給油機　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffb91d",
    N: "#237942", U: "#4db349", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e"
  };
  const hose = { x: 20, y: 4, rows: [
    "...KKKKKKKKKKKKK...............",
    "..KBBBBBBBBBSSBBKK.............",
    ".KBBBBBBBBBBBBSSSBKKK..........",
    "KDDBBBBBBBBBBBBBBSSBBKK........",
    ".KDDDDDDDDDDDDDDBBBSSBBK.......",
    "..KDDDDDDDDDDDDDDDBBBSSBK......",
    "...KKKKKKKKKKKKKDDDDDBBSBK.....",
    "................KKDDDDDBSBK....",
    "..................KKKDDBSBDK...",
    ".....................KDDBSBK...",
    "......................KDDBBBK..",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    ".......................KDBBBDK.",
    "...............K.......KDBBBDK.",
    "..............KBK......KDBBBDK.",
    ".............KBBBK.....KDBBBDK.",
    "............KDBBBDK....KDDBBBK.",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KDBBBDK",
    "............KDBBBDK.....KBBBDDK",
    "............KDBDBDK....KDBBBDK.",
    "............KDBDBDK....KBBBDDK.",
    "............KDBDBDK..KKBBBBDK..",
    "............KDDBDBKKKBBBBBDDK..",
    ".............KDBBDBBBBBBBDDK...",
    ".............KDDBBBBBBBDDDK....",
    "..............KDDDBBBDDDDK.....",
    "...............KDDDDDDDKK......",
    "................KKDDDKK........",
    "..................KKK.........."
  ] };
  const tank = { x: -12, y: -5, rows: [
    ".........................KKKKKK..........................",
    "......................KKKEEEPPPKKKK......................",
    "...................KKKEEEPPWWPPPPPPKKKK..................",
    "................KKKEEPPPWWWPPPPPPPPPPPEK.................",
    "..............KKEEPPPWWWPPPPPPPPPPPPEKK..................",
    "...........KKKEPPPWWWPPPPPPPPPPPPPEMMKK..................",
    "........KKKEPPWWWWPPPPPPPPPPPPPPMMMMMEMKK................",
    ".....KKKPPPWWWPPPPPPPPPPPPPPPMMMMMEEEEEMMK...............",
    "...KKPPPWWWPPPPPPPPPPPPPPPPMMMMEEEPPEEEEMK...............",
    "..KPPPWWPPPPPPPPPPPPPPPPPMMMEEEPPPRRREEEEK...............",
    "..KEPPPPPPPPPPPPPPPPPPMMMEEEPPPRRRMMRRREEK...............",
    ".KMEEPPPPPPPPPPPPPPPMMEEEWWPRRRMMMDDMRREEK...............",
    ".KMEEEPPPPPPPPPPPPMEEEWWWRRRMMMDDDAAMMREEK...............",
    ".KMEEEEEPPPPPPPPEEEWWWRRRMMMDDDAAAWADMREEK...............",
    ".KMEEEEEEEPPPPPEPWWRRRMMMDDDAAAWWWWADMREEK...............",
    ".KMEEEEEEEEPPMEERRRMMMWWWAAAWWWWWWWADMREEK...............",
    ".KMEEEEEEEEPMMEPMMMWWWAAAWWWAAWRWWWADMREEK...............",
    ".KMEEEEEEEEMMEEPDDWAAAWWWUUAAAARRWWADMREEKKKKKKKKK.......",
    ".KMEEEEEEEEMMRPMAWAWWWWWUUUUAARRRRAADMRKKKKKKKKKKKK......",
    ".KMEEEEEEEEMEPRMWWWWWWAUUUUAWWARRRRADMKBAAAAAAABBBKKK....",
    ".KMEEEEEEEEMEPMDAWWWWNNAUWWWWWWWRRWADKDACCCCCCCABBBKKK...",
    ".KMEEEEEEEEMEPMDAWWWNNAAWWWWWWWWWRWADKSSAAAAAAACAABBBKK..",
    ".KMEEEEEEEEMEPMDAWWNNNWWWWWWWWWWWWWADKDSSSSSSSSACCABBBKK.",
    ".KMEEEEEEEEMEPMDAWWNNNWWWWWWWWWWWWWADKDBSSSSSSSSAACABBDKK",
    ".KMEEEEEEEEMEPMDAWWNNWWWWWWWWWWWWWWADKDDDDDDDDBSSDDDSBDKK",
    ".KMEEEEEEEEMEPMDAWNNWWWWWWWWWWWWWWWADMKDDDDDDDDDDBBDDDDKK",
    ".KMEEEEEEEEMEPMDAWWWWWWWWWWWWWWCCCSSDRRKKKKKKDDDDBABBBDKK",
    ".KMEEEEEEEEMEPMDAWWWWWWWWWWWCCCCCCSSMRREEKKKGGGKKBABBBDKK",
    ".KMEEEEEEEEMEPMDAWWWWWWWWCCCCCCSSSDDMRREEKKKKKGKKBABBBKK.",
    ".KMEEEEEEEEMEPMDAWWWWWCCCCCCSSSDDDMMRRREEKKKKKGKKABBBDKK.",
    ".KMEEEEEEEEMEPMDAWWCCCCCCSSSDDDMMMKKMRREEKKDKKGKKABBBDKK.",
    ".KMEEEEEEEEMEPMDAWCCCCSSSDDDMMMKKKKKMRREEKKDKKGKKBBBBKK..",
    ".KMEEEEEEEEMEPMDSSCSSSDDDMMMKKKKKKMMMRREEKKDKKKKKBBBBKK..",
    ".KMEEEEEEEEMEPMDSSSDDDMMMKKKKKKMMMIIRRREEKKKDDDBBBBBDKK..",
    ".KMEEEEEEEEMEPRMDDDMMMKKKKKKMMMIIIRRRRREEKKKDDBBBBBBDKK..",
    ".KMEEEEEEEEMEPRMMMMKKKKKKMMMIIIRRRRRRRREEK.KKDDDDDDDKK...",
    ".KMEEEEEEEEMEPRRKKKKKKMMMIIIRRRRRRRRRRREEK.KKDDDDDDDKK...",
    ".KMEEEEEEEEMEPRMKKKMMMIIIRFRRRRRRRRRRRREEK..KKKKKKKKK....",
    ".KMEEEEEEEEMEPRMMMMIIIRRRFFMMRRRRRRRRRREEK...KKKKKKK.....",
    ".KMEEEEEEEEMEPRMIIIRRRRRRFFFMRRRRRRRRRREEK...............",
    ".KMEEEEEEEEMEPRRRRRRRRRRRFFFTMRRRRRRRRREEK...............",
    ".KMEEEEEEEEMEPRRRRRRRRRRFFFFTTMMRRRRRRREEK...............",
    ".KMEEEEEEEEMEPRPRRRRRRRFFFFTTTMMRRRRRRREEK...............",
    ".KMEEEEEEEEMEPRPRRRRRRFFFFFTTTMMRRRRRRREEK...............",
    ".KMEEEEEEEEMEPRPRRRRRRFFFFTTFFMRRRRRRRREEKK..............",
    ".KMEEEEEEEEMEPRPRRRRRMFTFTTTFMMRRRRRREEEEAAK.............",
    ".KMEEEEEEEEMEPRPRRRRRMFTTFFFMMRRRREEEMEEEAAK.............",
    ".KMEEEEEEEEMEPRPRRRRRMMFFFFMMRREEEMMMEEEAAAK.............",
    ".KMEEEEEEEEMEPRPRRRRRRRMMMMMEEEMMMEEEAAAACCK.............",
    "KAMMEEEEEEEMEPRRRRRRRRRRMEEEMMMEEEAAAACCCSSK.............",
    "KAAMMMEEEEEMEPRRRRRRRREEEMMMEEEAAAACCCSSSSSK.............",
    "KAAAAMMMEEEMEPRRRRREEEMMMEEEAAAACCCSSSSSSDDK.............",
    "KCAAAAAMMMEMERRREEEMMMEEEAAAACCCSSSSSSDDDDDK.............",
    "KSCCAAAAAMMMEEEEMMMEEEAAAAACCSSSSSSDDDDDDDDK.............",
    "KSSSCCAAAAAMEEEMEEEAAAAACCCSSSSSDDDDDDDDDKK..............",
    "KDSSSSCCAAAAEEEEAAAAACCCSSSSSDDDDDDDDDKKK................",
    "KDDDSSSSCCAAEAAAAACCCSSSSSSDDDDDDDDKKK...................",
    "KDDDDDSSSSCCAAACCCSSSSSSDDDDDDDDKKK......................",
    ".KDDDDDDSSSSCCCSSSSSSDDDDDDDDKKK.........................",
    "..KKDDDDDDSSSSSSSSDDDDDDDDDKK............................",
    "....KKDDDDDDSSSDDDDDDDDDKKK..............................",
    "......KKDDDDDDDDDDDDDKKK.................................",
    "........KKDDDDDDDDKKK....................................",
    "..........KKDDDKKK.......................................",
    "............KKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 13, 1, 1);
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
    const t = frame % 48;
    const fill=pulse(t,3,22,29,43);
    bend(hose,(j,y)=>1.4*Math.sin(t*Math.PI/24)*Math.max(0,y-26)/24);
    paint(tank);
    const a=-2.65+2.08*fill;
    const dx=Math.round(7*Math.cos(a));
    stroke(14,20,14+dx,20+Math.round(7*Math.sin(a)-dx/3),2,"M");
    disc("D",14,20,2);
    dot(13,19,"W");
    return canvas;
  };
})();
return fuelpump_iso;
},
function(){
const utilitypole_iso = (() => {
  // 電柱　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const wire = { x: -20, y: -11, rows: [
    "......................................KKK..",
    ".....................................KDDDK.",
    ".....................................KDDDK.",
    ".....................................KDDDK.",
    ".....................................KDDDK.",
    ".....................................KDDDDK",
    ".....................................KDDDDK",
    "......................................KDDDK",
    "......................................KDDDK",
    "......................................KDDDK",
    "......................................KDDDK",
    "......................................KDDDK",
    ".....................................KDDBDK",
    ".....................................KDDBDK",
    ".....................................KDDBK.",
    "....................................KDDBDK.",
    "..K.................................KDDBDK.",
    ".KDK...............................KDDBDK..",
    "KDDDK..............................KDDBDK..",
    "KDDDK.............................KDDBDK...",
    "KDDDK............................KDDDDDK...",
    "KDDDK...........................KDDDDDK....",
    "KDDDK............K..............KDDDDK.....",
    ".KDDDK..........KDK.............KDDDK......",
    ".KDDDK.........KDDDK.............KKK.......",
    ".KDDDK.........KDDDK.......................",
    ".KSDDK........KDDDK........................",
    ".KSDDK........KDDDK........................",
    ".KDSDK.......KDDDK.........................",
    "..KSDDK......KDDDK.........................",
    "..KSDDK.....KDDDK..........................",
    "...KSDDK...KKDDDK..........................",
    "...KDSDDKKKDDDDK...........................",
    "....KDSDDDDDDDK............................",
    ".....KDDDDDDDK.............................",
    "......KKDDDKK..............................",
    "........KKK................................"
  ] };
  const pole = { x: -27, y: -19, rows: [
    ".............................................KKKKK...",
    "............................................KWWWAAK..",
    "...........................................KAWWWAAAK.",
    "...........................................KDAAAAADK.",
    "............................................KDDDDDK..",
    "...................................KKKKK....KWWWAAK..",
    "..................................KWWWAAK..KAWWWAAAK.",
    "..........................KKK....KAWWWAAAKKKDAAAAADDK",
    "........................KKCCCKK..KDAAAAADKDDDDDDDDADK",
    ".......................KCCCAAACK..KDDDDDDDDDDDCCAABDK",
    "......................KCCCAAAAACK.KWWWAADDDDCCAABBBDK",
    ".......................KCCCAAACK.KAWWWAAADCCAABBBBDK.",
    ".......................KAACCCBBKKKDAAAAADCAABBBBDDK..",
    ".......................KAAASSBBKDDDDDDDDAABBBBDDKK...",
    ".......................KAAASSBDDDDDDCCAABBBBDDKK.....",
    "...............KKKKK...KAAASDDDDDDCCAABBBBDDKK.......",
    "..............KWWWAAK..KAADDDDDDCCAABBBBDDKK.........",
    ".............KAWWWAAAKKKDCAAACCCAABBBBDDKK...........",
    ".............KDAAAAADKDAAAAAAAAABBBBDDDDK............",
    "..............KDDDDDDDAAAAAAAAAAABDDSDDK.............",
    ".....KKKKK....KWWWAADDSAAAAAAAAADDKSDDK..............",
    "....KWWWAAK..KAWWWAAADBAAAAAAASBDKSDDKKKKKK..........",
    "...KAWWWAAAKKKDAAAAADCBSSAAAASBDDSDDDKDDDDDKK........",
    "...KDAAAAADKDDDDDDDDAABSSSSSSBBDSDDDDDWAAAWDDKKK.....",
    "....KDDDDDDDDDDDCCAABBBBDSSSSBBSDDDDCCAAAAACCDDDK....",
    "....KWWWAADDDDCCAABBBBDDAAASSBSDDCCAAAAAAAAAAACCDK...",
    "...KAWWWAAADCCAABBBBDDKKAAASSSBDCCAAAASAASBAAAACCDK..",
    "..KKDAAAAADCAABBBBDDKK.KAAASSBDDAAAAAASAASBAAAAAADK..",
    ".KDDDDDDDDAABBBBDDDSSKKKAAAAAADDAAAAAAAAAAAAAAAAADK..",
    "KDDDDDCCAABBBBDDKDDDDSSASSSSSSSDSAAAAAAAAAAAAAAADDK..",
    "KDDDACAABBBBDDKK.KKDDDDSSSSSSSSDBAAAAAAAAAAAASBBDDK..",
    "KDDDAABBBBDDKK.....KKDDSSSSSSSDDBBSSAAAAAAASSBDDDDK..",
    "KDDDBBBBDDKK.........KKBBSSSSSDDDBSSSSSSSSSBBBDDDK...",
    ".KDDBBDDKK............KBBSSSBBDDDSAWSSSSSSSBBBBDDK...",
    "..KDDDKK...............KASSSBBDDDSAWCCAAAAASSBBDDK...",
    "...KKK.................KAAASSBDDDSAWCCAAAAASSBBDDK...",
    ".......................KAAASSBDDDSAWCCAAAAASSBBDDK...",
    ".......................KAAASSBDDDSAWCCAAAAASSBBDDK...",
    ".......................KAAASSBDDDSAWCCAAAAASSBBDDK...",
    ".......................KAAASSBDDDSAWCCAAAAASSBBDDK...",
    ".......................KAAAAAADDDSACCCAAAAASSBBDDK...",
    "......................KASSSSSSDDDSACCCAAAAASSBBDDK...",
    "......................KSSSSSSSDDDSAAAAAAAAASSBBDDK...",
    "...................KKKKSSSSSSSSDDBAAAAAAAAASSBBDDK...",
    "..................KAAAAABSSSSSDDDBSSSAAAAAASBDDDDK...",
    "..................KDDDDDBSSSBBDDKDSSSSSSSSSBBDDDK....",
    "...................KKKKKASSSBBBK.KDDDSSSSSSBDDDK.....",
    ".......................KAAASSBBKKKKKKDDDDDDDKKK......",
    ".......................KAAAAAABAAAAAKKKKKKKK.........",
    "......................KASSSSSSSDDDDDK................",
    "......................KSSSSSSSSSKKKK.................",
    "...................KKKKSSSSSSSSSK....................",
    "..................KAAAAABSSSSSDDK....................",
    "..................KDDDDDBSSSBBDDK....................",
    "...................KKKKKASSSBBBK.....................",
    ".......................KAAASSBBKKKKK.................",
    ".......................KAAASSBBAAAAAK................",
    ".......................KAAASSBBDDDDDK................",
    ".......................KAAAAABBKKKKK.................",
    ".......................KAAAAABBK.....................",
    ".......................KAAAAASBK.....................",
    ".......................KSSAAABDK.....................",
    ".......................KSSSSSBDK.....................",
    "........................KKSSSKK......................",
    "..........................KKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 27, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const phase=t*Math.PI/30;
    bend(wire,(j,y)=>Math.sin(phase)*Math.max(0,y-3)/8,Math.round(Math.sin(phase*2)));
    paint(pole);
    [-20,-10,10,20].forEach((x,i)=>{
      const flash=pulse(t,i*8,i*8+5,i*8+6,i*8+11);
      if(flash>0)shine(x-1,-x/2-7,Math.round(2*flash));
    });
    return canvas;
  };
})();
return utilitypole_iso;
},
function(){
const roadmirror_iso = (() => {
  // カーブミラー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", G: "#ffa532",
    Y: "#ffdb74", O: "#d85a0d", H: "#87331e", T: "#ff7a16",
    J: "#b44610", n: "#9afaff"
  };
  const rim = { x: -24, y: -23, rows: [
    "...............KKKKKKKK.......................",
    "............KKKTTTTTTTTKKKK...................",
    "..........KKTTTTTTGGGGGGGGGKKK................",
    ".........KTTTTGGGGGYYYYYYYYYYGKK..............",
    ".......KKTTTGGGGYYYYYJJJJYYYYYYGKK............",
    "......KTTTGGGGYYYWJJYYYYYTDTTYYYGGK...........",
    ".....KTTTGGGGYYWJJTYTDDDDDDDDDDYYGGK..........",
    "....KTTTGGGYYYJJTTYDDDDDDDDDDDDDDYYGK.........",
    "....KTTGGGYYGJJTYYDDDDDDDDDDDDDDDDDYYK........",
    "...KTTGGGYYGJTTYDDDDDDDDDDDDDDDDDDDDDDK.......",
    "..KOTGGGYYGJTTYDDDDDDDDDDDDDDDDDDDDDDDDK......",
    "..KTTGGYYGJJTTYDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    ".KOTGGYYGJJTTYDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".KTTGGYGYJTTDYDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "KHTTGYGYJJTTYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "KHTGGYGYJTTDYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "KOTGGGYYJTTYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "KOTGGGYJJTDYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KOTGGYYJTTYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KOTTGYYJTTYDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KOTGGGYJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KOTGGGGJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KOTTTGGJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KHOTTGGJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KHOTTTGJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KHOTTTTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KHHOTTTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    ".KHOTTTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    ".KHOOTTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..KHOTTTJTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "..KHHOTTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "...KHOOTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "...KHHOOTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "....KHHOTJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".....KHHOOJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "......KHHOJJTDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".......KHHOJTTDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    ".......KOHHOJTTDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    ".......KOTTHHJTTDDDDDDDDDDDDDDDDDDDDDDDDTK....",
    ".......KOCCACHJTTDDDDDDDDDDDDDDDDDDDDDDTK.....",
    "......KCAAAAAAAJTTTDDDDDDDDDDDDDDDDDDDKK......",
    "......KAAAAAAAAAJJTTDDDDDDDDDDDDDDDDTK........",
    "......KAAAAAAAAAKKJJTTTDDDDDDDDDDDTKK.........",
    "......KSAAAAAABDK.KKJJTTTTTTDTTTTKK...........",
    "......KSAAAAASBDK...KKKKJJJJJJKKK.............",
    "......KBSAAAASDDK.......KKKKKK................",
    "......KBSSSSSBDDK.............................",
    ".......KOSSSSBHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KOYGGTTHK..............................",
    ".......KJGGGTTHK..............................",
    ".......KJOOOJJHK..............................",
    "........KOOOJJK...............................",
    ".........KKKKK................................"
  ] };
  const glass = { x: -13, y: -16, rows: [
    ".............SSSSS...............",
    "..........SSSSSSSSSSS............",
    "........BBSCCCCCCCCCSSS..........",
    "......BBBCCCCCCCCCCCCCSSS........",
    ".....BBCCCCCWWWCCCCCCCCCSS.......",
    "....BBCCCCCWWWWCCCCCCCCCCSS......",
    "...BBCCCCWWWWWWCCCCCCCCCCASS.....",
    "...BCCCCWWWWWWWCCCCCCCCCAAASS....",
    "..BBCCCWWWWWWWWCCCCCCCCCAAAASS...",
    "..BCCCCWWWWWWWCCCCCCCCCAAAAAAS...",
    ".BBCCCWWWWWWWWCCCCCCCAAAAAAAASS..",
    ".BCCCCWWWWWWWCCCCCCCAAAAAAAAAAS..",
    ".BCCCCWWWWWWCCCCCCCAAAAAAAAAAASS.",
    ".BCCCCWWWWCCCCCCCAAAAAAAAAAAAAAS.",
    "BBCCCCWWWCCCCCCAAAAAAAAAAAAAAAAS.",
    "BBCCCCCCCCCCAAAAAAAAAAAAAAAAAAAS.",
    "BBCCCWWCAAAAAAAAAAAAAAAAAAAAAAASS",
    "BBAAWWWAAAAAAAAAAAAAAAAAAAAAAAASS",
    "BBAAWWAAAAAAAAAAAAAAAAAAAAAAAAASS",
    ".BAAAAAAAAAAAAAAAAAAAAAAAAAAAAASS",
    ".BAAAAAAAAAAAAAAAAAAAAAAAAAAAAASS",
    ".BAAAAAAAAAAAAAAAAAAAAAAAAACCAAS.",
    ".BBAAAAAAAAAAAAAAAAAAAAAASCWWAAS.",
    "..BAAAAAAAAAAAAAAAAAAASSSSWWWSAS.",
    "..BBAAAAAAAAAAAAAAAASSSSSCWWCSSS.",
    "...BAAAAAAAAAAAAAASSSSSSSCCCSSS..",
    "...BBAAAAAAAAAAASSSSSSSSCCCCSSS..",
    "....BBAAAAAAASSSSSSSSSSSCCCSSS...",
    ".....BBAAAASSSSSSSSSSSSSCCCSSS...",
    "......BBASSSSSSSSSSSSSSSCCSSS....",
    ".......BBSSSSSSSSSSSSSSSSSSS.....",
    "........BBBSSSSSSSSSSSSSSSS......",
    "..........BBBSSSSSSSSSBSS........",
    "............BBBBBBBBBBB..........",
    "...............BBBBB............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 31, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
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
    const t = frame % 56;
    paint(rim);
    paint(glass);
    const sweep=t*1.2-11;
    each(glass,(x,y,c)=>{
      if((x-3)**2/196+(y-1)**2/237>1)return;
      const d=x+18+.55*(y+15)+(y-1)**2*.026-sweep;
      if(Math.abs(d)<1.9||Math.abs(d-5)<.6)dot(x,y,"W");
      else if(Math.abs(d)<3.2&&c!=="W")dot(x,y,"n");
    });
    return canvas;
  };
})();
return roadmirror_iso;
},
function(){
const barricade_iso = (() => {
  // バリケード　30コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#daeaff", W: "#fffef9", E: "#c21734",
    M: "#86122b", G: "#ffb91d", Y: "#ffec76", O: "#e95108",
    T: "#ff8912", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const works = { x: -3, y: -3, rows: [
    "......KK.......................................................",
    "....KKBYKKKKKKKKKK.............................................",
    "...KBYYYKCAAAAAAACK............................................",
    "..KBYYYKCAAAAAAAAACK...........................................",
    "..KDGYYKAAAAAAAAAAAKK..........................................",
    "..KGGGGKAAAAAAAAAAAKK..........................................",
    "..KGGGGKSAAAAAAAAADKBK.........................................",
    "..KGGGGKBAAAAAASSBDKKK.........................................",
    "..KGGGGKBSSSSSSBBDDKBYKK.......................................",
    "..KGGGGGKSSSSSSBBDKYYYYYKK.....................................",
    "..KGGGGGDKKKKKKKKKYYYYYYYYKK...................................",
    "..KGGGDDDDDDBDDDDDGYYYYYYYYYKK.................................",
    "..KGGDDDDDDBWBBDGGGGGYYYYYYYBBKK...............................",
    "..KGDDDDDDDBAWAGGGGGGGGYYYBBBBBBKK.............................",
    "..KDDDDDDDDKBASBGGGGGGGGGBBBBBBBBBKK...........................",
    "..KKKDDDDDDDKBSBGGGGGGGGDDDBBBBBBBBYKK.........................",
    "..KKKKKDDDDDGKKKGGGGGGDDDDDDDBBBBYYYYYKK.......................",
    "...KKKKKKDGGGGGGGGGGGGDDDDDDDDDBYYYYYYYYKKKKKKKKKK.............",
    ".....KKKKJJGGGGGGGGGDDDDDDDDDDDDGYYYYYYYKCAAAAAAACK............",
    ".....KJKKJJJJGGGGGGDDDDDDDDDDDGGGGGYYYYKCAAAAAAAAACK...........",
    ".....KJGYKKJJJJGGGDDDDDDDDDDDGGGGGGGGYYKAAAAAAAAAAAKK..........",
    "....KJJGYGGKKJJJKDDDDDDDDDDDGGGGGGGGGGGKAAAAAAAAAAAKK..........",
    "....KJJYGGGGJKKJKKKDDDDDDDGGGGGGGGGGGGDKSAAAAAAAAADKBK.........",
    "....KJGYGGGGJJJKKKKKKDDDDDGGGGGGGGGGDDDKBAAAAAASSBDKKK.........",
    "....KJGYGGGGJJJKBKKKKKKDGGGGGGGGGGGGDDDKBSSSSSSBBDDKYYKK.......",
    "....KJGYGGGJJJKKBBBKKKKJJGGGGGGGGGDDDDDDKSSSSSSBBDKYYYYYKK.....",
    "...KJJYGGGGJJJKKBBBBBKKJJJJGGGGGGDDDDDDDDKKKKKKKKKYYYYYYBBKK...",
    "...KJGYGGGGJJJKKBBBBBSSKKJJJJGGGDDDDDDDDDDDGBGGGGGGYYYBBBBBBK..",
    "...KJGYGGGJJJJK.KBBBBBSSSKKJJJKDDDDDDDDDDDGBWBBGGGGGGBBBBBBBBK.",
    "...KJGYGGGJJJK..KBBBSSSSSSBKKJKKKDDDDDDDGGGBAWAGGGGGDDDBBBBBBK.",
    "...KJYGGGGJJJK..KBASSSSSSSSSKKKKKKKDDDDDGGGKBASBGGDDDDDDDBBBBK.",
    "..KJGSSSGGJJJK...KDAASSSSSSSAAKKKKKKKDGGGGGGKBSBGGDDDDDDDDBBBK.",
    ".KKSSSSSSSJJK....KDDDAASSSAABBK..KKKKJJGGGGGGKKKDDDDDDDDDDBBYK.",
    "KAASSSSSSSSSKK...KDDDDDAAABBDDK....KKJJJJGGGGGGDDDDDDDDDDDYYYK.",
    "KDDAASSSSSSSAAK...KDDDDDSBDDDDK......KKJJJJGGGDDDDDDDDDDDGYYYK.",
    "KDDDDAASSSAABBK....KKDDDDDDDKK.......KJKKJJJKDDDDDDDDDDDGGYYYK.",
    "KDDDDDDAAABBDDK......KKDDDKK.........KJGYKKJKKKDDDDDDDGGGGYYYK.",
    ".KKDDDDDSBDDDDK........KKK..........KJJGYGGKKKKKKDDDDDGGGGYYYK.",
    "...KKDDDDDDDKK......................KJJYGGGGJKKKKKKDGGGGGGYYYK.",
    ".....KKDDDKK........................KJGYGGGGJJJKKKKJJGGGGGYYYK.",
    ".......KKK..........................KJGYGGGGJJJKBKKJJJJGGGYYYK.",
    "....................................KJGYGGGJJJKKBBBKKJJJJGYYYK.",
    "...................................KJJYGGGGJJJKKBBBBBKKJJJYYK..",
    "...................................KJGYGGGGJJJKKBBBBBSSKKJKK...",
    "...................................KJGYGGGJJJJK.KBBBBBSSSKBK...",
    "...................................KJGYGGGJJJK..KBBBSSSSSSBBK..",
    "...................................KJYGGGGJJJK..KBASSSSSSSSSKK.",
    "..................................KJGSSSGGJJJK...KDAASSSSSSSAAK",
    ".................................KKSSSSSSSJJK....KDDDAASSSAABBK",
    "................................KAASSSSSSSSSKK...KDDDDDAAABBDDK",
    "................................KDDAASSSSSSSAAK...KDDDDDSBDDDDK",
    "................................KDDDDAASSSAABBK....KKDDDDDDDKK.",
    "................................KDDDDDDAAABBDDK......KKDDDKK...",
    ".................................KKDDDDDSBDDDDK........KKK.....",
    "...................................KKDDDDDDDKK.................",
    ".....................................KKDDDKK...................",
    ".......................................KKK....................."
  ] };
  const lens = { x: -5, y: -7, rows: [
    "...KKKKK...",
    "..KGGGTOK..",
    ".KGIIGTTOK.",
    ".KIIGTTTOK.",
    "KTIGGTTTOEK",
    "KTGGGTTTOEK",
    "KTTTTTTOOEK",
    "KTTTTTOOEMK",
    "KOTTTOOEEMK",
    "KEOOOOEEMMK",
    "KEEEEEEMMMK",
    ".KOMMMMMMK.",
    "..KOOOOEK..",
    "...KKKKK..."
  ] };
  const lit = { x: -5, y: -7, rows: [
    "...KKKKK...",
    "..KFFFYGK..",
    ".KFFFGYYGK.",
    ".KFWWYYYGK.",
    "KYFWWYYYGTK",
    "KYFFFYYYGTK",
    "KYYYYYYGGTK",
    "KYYYYYGGTJK",
    "KGYYYGGTTJK",
    "KTGGGGTTJJK",
    "KTTTTTTJJJK",
    ".KGJJJJJJK.",
    "..KGGGGTK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 30;
    paint(works);
    for(let i=0;i<2;i++){
      const u=(t+i*15)%30,x=10+32*i,y=x/2-9;
      paint(u<11?lit:lens,x,y);
      if(u<11){
        line("G",x-3,y+3,x+3,y+3);
        if(u>1&&u<9)shine(x,y-1,3);
      }
    }
    return canvas;
  };
})();
return barricade_iso;
},
function(){
const manhole_iso = (() => {
  // マンホールのふた　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#31354e", B: "#4d6079", S: "#8698ad",
    A: "#afc7d3", C: "#daefff"
  };
  const rim = { x: -31, y: -14, rows: [
    ".......................KKKKKKKKKKKKKKKKK.......................",
    "..................KKKKKDDDDDDDDDDDDDDDDDKKKKK..................",
    "...............KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...............",
    ".............KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.............",
    "..........KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK..........",
    ".........KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.........",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDK",
    ".KDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDK.",
    ".KDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDK.",
    "..KDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDK..",
    "...KDDBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDK...",
    "....KDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDK....",
    ".....KBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDK.....",
    "......KBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDK......",
    ".......KBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBDDK.......",
    "........KKBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBDDKK........",
    "..........KKBBBSSSBBBBBDDDDDDDDDDDDDDDDDBBBBBBBDDDDKK..........",
    "............KKKBBBSSSSSSBBBBBBBBBBBBBBBBBDDDDDDDKKK............",
    "...............KKKBBBBBBSSSBBBBBBBBBBBBBDDDDDKKK...............",
    "..................KKKKBBBBBBBBBBBBBBBBBBDKKKK..................",
    "......................KKKKKKKKKKKKKKKKKKK......................"
  ] };
  const lid = { x: -31, y: -17, rows: [
    "......................KKKKKKKKKKKKKKKKKKK......................",
    "..................KKKKCCCCCCCCCCCCCCCCCCCKKKK..................",
    "...............KKKCCCCCCCCCCCCCCCCCCCCCCCCCCCKKK...............",
    "............KKKCCCCCCCBBBBBBBBBBBBBBBBBBBCCCCCCCKKK............",
    "..........KKCCCCCCCBBBBBAAADDDAAADDDAAABBBBBBCAAAAAKK..........",
    "........KKCCCCCCCBBDDDDSBSBSDSBSBSDSBSBSDDDDBBBBAAAAAKK........",
    ".......KCCCCCCCBDDDDDDDDBBBDDDBBBDDDBBBDDDDDDDDBBBAAAAAK.......",
    "......KCCCCCBBDAAADDDAAADDDAAADDDAAADDDAAADDDAAADBBBAAAAK......",
    ".....KCCCCBBDDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDDBBBAAAK.....",
    "....KCCCBBBDDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDDBBBAAAK....",
    "...KCCCBBDDDAAADDDAAADDDAAADDDAAADDDAAADDDAAADDDAAADDDBBAAAK...",
    "..KCCCBBDDDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDDDBBAAAK..",
    ".KCCCBBDDBBBBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBBBBDDBBAAAK.",
    ".KCCCBBDBSSSBDDAAADDDAAADDDAAADDDAAADDDAAADDDAAADDBSSSBDBBAAAK.",
    "KCCCBBDBDKKKDBSBSBSDSBSBSDSBSBSDSBSBSDSBSBSDSBSBSBDKKKDBDBBAAAK",
    "KCCCBBDSDKKKDSDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDSDKKKDSDBBAAAK",
    "KCCCBBBSDKKKDSBDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDBSDKKKDSBBBAAAK",
    "KAAABBBSDKKKDSBBDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDBBSDKKKDSBBBAAAK",
    "KAAABBBSDKKKDSBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBSDKKKDSBBBSSSK",
    "KAAABBDSDKKKDSDSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSDSDKKKDSDBBSSSK",
    "KAAABBDBDAAADBBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBBDAAADBDBBSSSK",
    "KDAAABBDBSSSBDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDBSSSBDBBSSSDK",
    ".KAAABBDDBBBSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSBBBDDBBSSSK.",
    ".KDAAABBDDDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDDDBBSSSDK.",
    "..KDAAABBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBSSSDK..",
    "...KDAAABBBDDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDSSSDDDDBBBSSSDK...",
    "....KDAAABBBDDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDBBBBBDDBBBSSSDK....",
    ".....KDAAAABBBDBBBDDDBBBDDDBBBDDDBBBDDDBBBDDDBBBDBBBSSSSDK.....",
    "......KDAAAAABBBDDDDDDDDSSSDDDSSSDDDSSSDDDDDDDDBBBSSSSSDK......",
    ".......KDDAAAAABBBBDDDDBBBBBDBBBBBDBBBBBDDDDBBBBSSSBBDDK.......",
    "........KKDDAAAAASBBBBBBBBBDDDBBBDDDBBBBBBBBBSSSBBBDDKK........",
    "..........KKDDDSSSSSSSBBBBBBBBBBBBBBBBBAAASSBBBBDDDKK..........",
    "............KKKDDDSSSSSSSSSSAAAAAAAAAAASSBBBBDDDKKK............",
    "...............KKKDDDDSSSSSSSSSSSSSSSBBBBDDDDKKK...............",
    "..................KKKKDDDDDDDDDDDDDDDDDDDKKKK..................",
    "......................KKKKKKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    paint(rim);
    const lift=4*pulse(t,7,14,17,21)+2*pulse(t,21,23,24,27)+pulse(t,30,33,33,35);
    each(lid,(x,y,c)=>{
      const rise=Math.round(lift*(1-(x+30)/60));
      for(let h=0;h<rise;h++)dot(x,y-h,"D");
      dot(x,y-rise,c);
    });
    return canvas;
  };
})();
return manhole_iso;
},
function(){
const guardrail_iso = (() => {
  // ガードレール　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const rail = { x: -1, y: -5, rows: [
    "..KK...........................................................",
    ".KWCK..........................................................",
    "KWWCBK.........................................................",
    "KWACBK.........................................................",
    "KSAWCK.........................................................",
    "KSAWCSK........................................................",
    "KSAWCSBKK......................................................",
    "KSAWWSWWWKK....................................................",
    "KSAWWSWWWWWKKK.................................................",
    "KSASWSCCCWWWWWKK...............................................",
    "KSASWSCCCCCWWWWWKKK............................................",
    "KSAAWSCCCCCCCCWWWWWKK..........................................",
    "KSAASSAAACCCCCCCWWWWWKK........................................",
    "KSAASSAAAAACCCCCCCCWWWWKKK.....................................",
    "KSAAASAAAAAAAACCCCCCCWWWWWKK...................................",
    "KSAAASSSSAAAAAAACCCCCCCWWWWWKKK................................",
    "KSAAASBBBSSAAAAAAAACCCCCCCWWWWWKK..............................",
    "KSAAASBBBBBSSSAAAAAAACCCCCCCWWWWWKKK...........................",
    "KSAAASSSSBBBBBSSAAAAAAACCCCCCCCWWWWWKK.........................",
    "KSAAASAAASSBBBBBSSSAAAAAAACCCCCCCWWWWWKKK......................",
    "KSAAASAAAAASSSBBBBBSSAAAAAAACCCCCCCCWWWWWKK....................",
    ".KAAASCCCAAAAASSBBBBBSSAAAAAAAACCCCCCCWWWWWKK..................",
    ".KBBASCCCCCAAAAASSSBBBBSSSAAAAAAACCCCCCCCWWWWKKK...............",
    "..KBASAAACCCCCAAAAASSBBBBBSSAAAAAAAACCCCCCCWWWWWKK........KK...",
    "...KKBAAAAACCCCCAAAAASSBBBBBSSSAAAAAAACCCCCCCWWWWWKKK....KCWK..",
    "....KBSSSAAAAACCCCCAAAASSSBBBBBSSAAAAAAAACCCCCCCWWWWWKK.KCCWBK.",
    ".....KKBBSSAAAAACCCCCAAAAASSBBBBBSSSAAAAAAACCCCCCCWWWWWKSCCAWK.",
    "......KBBBBSSSAAAAACCCCAAAAASSSBBBBBSSAAAAAAACCCCCCCCWWWSCWAWBK",
    ".......KKKBBBBSSAAAAACCCCCAAAAASSBBBBBSSSAAAAAAACCCCCCCWSWWASBK",
    "..........KKBBBBSSSAAAACCCCCAAAAASSSBBBBBSSAAAAAAACCCCCCSWWASBK",
    "............KKKBBBBSSAAAAACCCCCAAAAASSBBBBBSSAAAAAAAACCCSWWASBK",
    "...............KKBBBBSSAAAAACCCCCAAAAASSSBBBBSSSAAAAAAACSWWASBK",
    ".................KKKBBBSSSAAAAACCCCCAAAAASSBBBBBSSAAAAAASWSASBK",
    "....................KKBBBBSSAAAAACCCCCAAAAASSBBBBBSSSAAASSSASBK",
    "......................KKBBBBSSSAAAAACCCCCAAAASSSBBBBBSSASSAASBK",
    "........................KKKBBBBSSAAAAACCCCCAAAAASSBBBBBSSAAASBK",
    "...........................KKBBBBSSSAAAAACCCCAAAAASSSBBBSAAASBK",
    ".............................KKKBBBBSSAAAAACCCCCAAAAASSBSAAASBK",
    "................................KKBBBBSSSAAAACCCCCAAAAASSAAASBK",
    "..................................KKKBBBBSSAAAAACCCCCAAASAAASBK",
    ".....................................KKBBBBSSAAAAACCCCCASAAASBK",
    ".......................................KKKBBBSSSAAAAACCCSAAASBK",
    "..........................................KKBBBBSSAAAAACSAAASBK",
    "............................................KKBBBBSSSAAASAAASBK",
    "..............................................KKKBBBBSSASAAASBK",
    ".................................................KKBBBBSBBBBBBK",
    "...................................................KKKBBBBBBBBK",
    "......................................................KKBKKKKK.",
    "........................................................K......"
  ] };
  const mounts = { x: 8, y: -5, rows: [
    "...KKKKKKK...................................",
    ".KKWWWWWWWKK.................................",
    "KWWWWCCCCCWWK................................",
    "KWWWCCCCCCCWK................................",
    "KWWWWCCCCCWWK................................",
    "KSSWWWWWWWSSK................................",
    "KASSSSSSSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK................................",
    "KACCCCCCSSSBK......................KKKKKKK...",
    "KACCCCCCSSSBK....................KKWWWWWWWKK.",
    "KACCCCCCSSSBK...................KWWWWCCCCCWWK",
    "KACCCCCCSSSBK...................KWWWCCCCCCCWK",
    "KACCCCCCSSSBK...................KWWWWCCCCCWWK",
    "KACCCCCCSSSBK...................KSSWWWWWWWSSK",
    "KACCCCCCSSSBK...................KASSSSSSSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KSSSSSSSSSSSK...................KACCCCCCSSSBK",
    "KBAAABBBBBBBK...................KACCCCCCSSSBK",
    "KBAAABBBBBBBK...................KACCCCCCSSSBK",
    "KBBBBBBBBBBBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KACCCCCCSSSBK...................KACCCCCCSSSBK",
    "KSCCCCCCAASBK...................KACCCCCCSSSBK",
    "KSAAAAAASSBBK...................KACCCCCCSSSBK",
    ".KAAAAAASSBK....................KSSSSSSSSSSSK",
    "..KKKKKKKKK.....................KBAAABBBBBBBK",
    "................................KBAAABBBBBBBK",
    "................................KBBBBBBBBBBBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KACCCCCCSSSBK",
    "................................KSCCCCCCAASBK",
    "................................KSAAAAAASSBBK",
    ".................................KAAAAAASSBK.",
    "..................................KKKKKKKKK.."
  ] };
  const pins = { x: 11, y: 6, rows: [
    ".B...................................",
    "BCBB.................................",
    "DSWC.................................",
    ".DAAB................................",
    "..BBB................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".B...................................",
    "BCBB.................................",
    "DSWC.................................",
    ".DAAB................................",
    "..BBB...........................BBBB.",
    "................................DCWC.",
    ".................................SAAB",
    ".................................DBBB",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    ".....................................",
    "................................BBBB.",
    "................................DCWC.",
    ".................................SAAB",
    ".................................DBBB"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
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
    const t = frame % 52;
    paint(mounts);
    paint(rail);
    for(let j=2;j<7;j++){
      const x=Math.round((1.55*t-10-(j-2)*.7)*1.15+1);
      for(let d=0;d<10;d++){
        const u=x+d;
        if(u>=6&&u<=53&&(d<6||d>7))dot(u,j+Math.floor(u*.41),"W");
      }
    }
    paint(pins);
    if(t>=14&&t<18)shine(12,8,2);
    if(t>=32&&t<36)shine(44,21,2);
    return canvas;
  };
})();
return guardrail_iso;
},
function(){
const swing_iso = (() => {
  // ブランコ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#9dbae5", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffac20", b: "#1959be",
    a: "#143478", c: "#1f91f4", d: "#5dcaff", I: "#ffdf9e",
    J: "#aa5128", n: "#abefff"
  };
  const bars = { x: -31, y: -12, rows: [
    "...........KKKK................................................",
    "..........KbbbbKK..............................................",
    ".........KcdndddbKK............................................",
    "........KaccddddcbbKKK.........................................",
    "........KacdddddcbnbbbKKK......................................",
    "........KaadWWAdcbdnnKGGGKK....................................",
    ".........KacWAAcbaccKJWWGJKKK..................................",
    "..........KaASBbacccKJWWGJKbbKK................................",
    "..........KKKaaaabbcKJIGGJKnnbbKKK.............................",
    "..........KcdKKaaaaaKJIGGJKddnnbbbKK...........................",
    "..........KcdcbKKaaaKJIGGJKccddnnbbbKKKKK......................",
    ".........KccdbbaKKKKKJIGGJKcccccdnnnbKGGGK.....................",
    ".........KcdcbaaKcbaKJGGGJKbccccccddKJWWGJK....................",
    ".........KcdcbaKccbaKJJJJJKaabbcccccKJWWGJKKKK.................",
    ".........KcdcbaKccbbKKJJJKKaaaaabcccKJIGGJKbbbKK...............",
    "........KccdbbaKcccbaKKKK..KKaaaaabcKJIGGJKnnnbbKK.............",
    "........KcdcbaaKcccbaK.......KKKaaaaKJIGGJKcddnnbbKK...........",
    "........KcdcbaKKcccbbK..........KKaaKJIGGJKcccddnnbbK..........",
    "........KcdcbaKKacccbaK...........KKKJGGGJKcccccddcbbK.........",
    ".......KccdbbaKKacccbaK.............KJJJJJKabccccccbbaK........",
    ".......KcdcbaaK.KcccbaK..............KJJJKaaaabccccbbaK........",
    ".......KcdcbaK..KcccbbK...............KKKKKKaaaabbbbaaK........",
    ".......KcdcbaK..KacccbaK....................KKaaaaaaaK.........",
    "......KccdbbaK..KacccbaK......................KKaaaaKK.........",
    "......KcdcbaaK...KccKKKK......................KaKKKKaK.........",
    "......KcdcbaK....KKKabaKK......................KcccbbK.........",
    "......KcdcbaK...KKabbaaKK......................KacccbaK........",
    ".....KccdbbaK.KKabbaaaaKK......................KacccbaK........",
    ".....KcdcbaaKKabbaaaaaKbaK......................KcccbbK........",
    ".....KcdcbaKabbaaaaaKKcbaK......................KacccbaK.......",
    ".....KcdcbaKbaaaaaKKcccbbK......................KacccbaK.......",
    "....KccdbbaKaaaaKK.KacccbaK......................KcccbbK.......",
    "....KcdcbaaKaaKK...KacccbaK......................KacccbaK......",
    "....KcdcbaKaKK......KcccbbK......................KacccbaK......",
    "....KcdcbaKK........KacccccK......................KcccbaK......",
    "...KccdbbaK.........KcccccccK.....................KcccbbK......",
    "...KcdcbaaK.........KbcccccDK.....................KacccbaK.....",
    "...KcdcbaK..........KDccccbDK.....................KacccbaK.....",
    "...KcdcbaK..........KDbbbDDDK......................KccKKKK.....",
    "..KccdbbaK...........KbbbDDK.......................KKKabaKK....",
    "..KcdcbaaK............KKKKK.......................KKabbaaKK....",
    "..KcdcbaK.......................................KKabbaaaaKK....",
    "..KcdcbaK.....................................KKabbaaaaaKbaK...",
    ".KccdbbaK...................................KKabbaaaaaKKcbaK...",
    ".KcccccaK.................................KKabbaaaaaKKcccbbK...",
    "KcccccccK...............................KKabbaaaaaKK.KacccbaK..",
    "KbcccccDK..............................KabbaaaaaKK...KacccbaK..",
    "KDccccbDK..............................KaaaaaaKK......KcccbbK..",
    "KDbbbDDDK..............................KaaaaKK........KacccccK.",
    ".KbbbDDK................................KKKK..........KcccccccK",
    "..KKKKK...............................................KbcccccDK",
    "......................................................KDccccbDK",
    "......................................................KDbbbDDDK",
    ".......................................................KbbbDDK.",
    "........................................................KKKKK.."
  ] };
  const upright = { x: 3, y: 4, rows: [
    ".............ddd..",
    "............ddddc.",
    "...........dddddcb",
    "...........dWWAdcb",
    "...........cWAAcba",
    "..........KcASBbaK",
    "..........KcdaaaaK",
    "..........KcdcbaK.",
    "..........KcdcbaK.",
    ".........KccdbbaK.",
    ".........KcdcbaaK.",
    ".........KcdcbaK..",
    ".........KcdcbaK..",
    "........KccdbbaK..",
    "........KcdcbaaK..",
    "........KcdcbaK...",
    "........KcdcbaK...",
    ".......KccdbbaK...",
    ".......KcdcbaaK...",
    ".......KcdcbaK....",
    ".......KcdcbaK....",
    "......KccdbbaK....",
    "......KcdcbaaK....",
    "......KcdcbaK.....",
    "......KcdcbaK.....",
    ".....KccdbbaK.....",
    ".....KcdcbaaK.....",
    ".....KcdcbaK......",
    ".....KcdcbaK......",
    "....KccdbbaK......",
    "....KcdcbaaK......",
    "....KcdcbaK.......",
    "....KcdcbaK.......",
    "...KccdbbaK.......",
    "...KcdcbaaK.......",
    "...KcdcbaK........",
    "...KcdcbaK........",
    "..KccdbbaK........",
    "..KcdcbaaK........",
    "..KcdcbaK.........",
    "..KcdcbaK.........",
    ".KccdbbaK.........",
    ".KcccccaK.........",
    "KcccccccK.........",
    "KbcccccDK.........",
    "KDccccbDK.........",
    "KDbbbDDDK.........",
    ".KbbbDDK..........",
    "..KKKKK..........."
  ] };
  const seat = { x: -14, y: 24, rows: [
    "........RR...................",
    "......RPPPRR.................",
    "....RPPRRRPPRRR..............",
    "..RPPRRRRRRRPPPRR............",
    "RIIRRRRRRRRRRRRPPRRR.........",
    "EERIIRRRRRRRRRRRRPPPRR.......",
    "EEEERIIIRRRRRRRRRRRRPPPRR....",
    "EEEEEEERIPPRRRRRRRRRRRRPPRR..",
    "MMEEEEEEERRPPPRRRRRRRRRRRPPPR",
    "..MMEEEEEEEERRPPRRRRRRRRPPRRM",
    "....MMMEEEEEEERRPPPRRRPPRRMMM",
    ".......MMEEEEEEEERRPPPRRMMMMM",
    ".........MMMEEEEEEERRRMMMMMM.",
    "............MMEEEEEEEMMMMM...",
    "..............MMMEEEEMMMM....",
    ".................MMEEMM......",
    "...................MM........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 20, 1, 1);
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
    const t = frame % 40;
    const swing=Math.sin(t*Math.PI/20);
    const dx=Math.round(-4*swing),dy=Math.round(3*swing-4*swing**2);
    paint(bars);
    for(const side of [-1,1]){
      const x=8*side,y=3+side*3;
      const depth=27+dy-Math.round(side*3*.24*swing);
      stroke(x,y,x+dx,y+depth,3,"K");
      stroke(x,y,x+dx,y+depth,1,"A");
      for(let i=1;i<8;i++){
        const u=x+Math.round(dx*i/8),v=y+Math.round(depth*i/8);
        line("B",u-1,v,u+1,v);
        dot(u,v-1,"W");
      }
    }
    const height=Math.round(seat.rows.length*(1-.24*swing));
    for(const edge of [true,false])for(let j=0;j<height;j++){
      const row=seat.rows[Math.round(j*(seat.rows.length-1)/(height-1))];
      const y=30+dy+Math.round((seat.y-30)*(1-.24*swing))+j;
      for(let i=0;i<row.length;i++){
        if(row[i]===".")continue;
        const x=seat.x+i+dx;
        if(edge)disc("K",x,y,1);
        else dot(x,y,row[i]);
      }
    }
    paint(upright);
    return canvas;
  };
})();
return swing_iso;
},
function(){
const playgroundslide_iso = (() => {
  // 滑り台　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffb91d",
    Y: "#ffec76", I: "#ffdf9e", J: "#aa5128"
  };
  const steps = { x: -1, y: -7, rows: [
    ".............................KKK...............................",
    "............................KYGGKK.............................",
    "...........................KYWYYGGKK...........................",
    "..........................KYWYWWYYGGKK.........................",
    ".........................KYWYGYYWWYYGGK........................",
    "........................KYYYGGJJYYWWYGGK.......................",
    "........................KYYYGJJJJJYYYYGGK......................",
    ".............KKK........KYYYGJKKJJJJYYYGGK.....................",
    "............KYGGKK......KYYYGJK.KKJJJYYYGJK....................",
    "...........KYWYYGGKK....KYYYGJK...KKJYYYGJK....................",
    "..........KYWYWWYYGGKK..KYYYGJK.....KYYYGJK....................",
    ".........KYWYGYYWWYYGGK.KYYYGJK.....KYYYGJK....................",
    "........KYYYGGJJYYWWYGGKKYYYGJK.....KYYYGJK....................",
    "........KYYYGJJJJJYYYYGGKYYYGJK.....KYYYGJK....................",
    "........KYYYGJKKJJJJYYYGGKKKAAK.....KYYYGJK....................",
    "........KYYYGJK.KKJJJYYYGJKRKKKK....KYYYGJK....................",
    "........KYYYGJK...KKJYYYGJKMRRRRKK..KYYYGJK....................",
    "........KYYYGJK.....KYYYGJKMMMMMRRK.KYYYGJK....................",
    "........KYYYGJK....KKYYYGJKPMMMMMMRKKAAAAAK....................",
    "........KYYYGJK..KKRKYYYGJKPPPRRMMMRRKAAAAAK...................",
    "........KYYYGJKKKRRPKYYYGJKPPPPPPRMMMRKAAABK...................",
    "........KAAAAAKRRPPPKYYYGJKPRRRRRPPMMMRKASBK...................",
    ".......KAAAAAAAKRRIIKYYYGJKPPRRRRRPPRMRMKBBK...................",
    ".......KAAAAAABKRRRRKYYYGJKPPPRRRRPPRMMRKBK....................",
    ".......KSAAAASBKRRRRKYYYGJKPPPRRRRRPPRMMRK.....................",
    ".......KSSAASBBKPRRRKAAAAAKPPPPRRRRRPPRMRMK....................",
    "........KSAASBKEEPPKAAAAAAAKPPPPRRRRRPRMMRK....................",
    "........KKKKKKEEEEEKAAAAAABKPPPPPRRRRPPRMMRK...................",
    "........KWKMMEEEEEEKSAAAASBKIPPPPRRRRRPPRMRMK..................",
    ".......KDWSKKMMEEEEKSSAASBBKIPPPPPRRRRRPPMMRK..................",
    ".......KWASBBKKMMMEEKSAASBKRRIPPPPPRRRRRPRMMRK.................",
    ".......KWASBBDKKKKMMEKKKKKRRRPIPPPPPRRRRPPRMRMK................",
    "......KDWSSBBDKBKKKKEEEPRRRRRRIPPPPPRRRRRPPMMRK................",
    "......KSWSBBDKKK..KKMEEEPRRRRRRIPPPPPRRRRRPRMMRK...............",
    "......KWASBBDK..KKCCKMEEEPRRRRRRIPPPPPRRRRRPRMRMK..............",
    ".....KDWSSBBDKKKCCBBBKMEEPRRRRRRPIPPPPPRRRRPPMMRK..............",
    ".....KSWSBBDKKCWBBBBBKMEEEPRRRRRRIPPPPPRRRRRPRMMRK.............",
    ".....KWASBBDKWWBBBBBBKKMEEEPRRRRRRIPPPPPRRRRRPRMRMK............",
    ".....KWASBBDKBBBBBBKKSSKMEEPRRRRRRPIPPPPPRRRRRPMMRMK...........",
    "....KDWSSBBKBBBBBKKSSSBKMEEEPRRRRRRIPPPPPPRRRRPPMMRK...........",
    "....KWASBBDKBBBKK.KKKSBDKMEEEPRRRRRRIPPPPPRRRRRPRMRMK..........",
    "....KWASBBDKBKK..KKCBKBDKKMEEEPRRRRRRIPPPPPRRRRRPMMRMK.........",
    "...KDWSSBBDKK..KKCCBBKBDKKMMEEPRRRRRRIPPPPPPRRRRRPMMRRKK.......",
    "...KWASBBDK..KKCCBBBBKBDK.KMEEEPRRRRRRIPPPPPPRRRRPRMMMRRKKKKK..",
    "...KWASBBDKKKCCBBBBBBKDDK..KMEEEPRRRRRRPPPPPPRRRRRPPMMMMRRRRRK.",
    "..KDWSSBBDKCWBBBBBBBKBDK...KMMEEPRRRRRRRPPPPPPRRRRRRPPMMMMMMMMK",
    "..KWASBBDKWWBBBBBBKKSBDK....KMEEEPRRRRRRPPPPPPPRRRRRRRPPMMMMMPK",
    "..KWASBBDKBBBBBBKKSSBBDK.....KMEEEPRRRRRRPPPPPPPPRRRRRRRRRRPPEK",
    "..KWASBBDKBBBBKKKSSSBDDK.....KMMEEPRRRRRRRRRPPPPPPPRRRRRRPPEEEK",
    ".KDWSSBBKBBBKK..KDSBBDK.......KMEEEPRRRRRRRRRRRRPPPRRRRPPEEEEEK",
    ".KWASBBDKBKK....KDDDDDK........KMEEEPRRRRRRRRRRRRRRRRPPEEEEEEEK",
    ".KWASBBDKK.......KDDDK.........KMMEEPRRRRRRRRRRRRRRPPEEEEEEEMMK",
    "KDWSSBBDK.........KKK...........KMMEEPIIRRRRRRRRRPPEEEEEEEMMMK.",
    "KWASBBDK.........................KMEEEEEIIIIRRRPPEEEEEEEMMMKK..",
    "KWSSBBDK.........................KMMEEEEEEEEIIPEEEEEEEMMMKK....",
    "KDSBBDDK..........................KMMMEEEEEEEEEEEEEEMMMKK......",
    "KDDBDDK............................KKMMMMEEEEEEEEEMMMKK........",
    "KDDDDDK..............................KKKMMMMMEEEMMMKK..........",
    ".KKKKK..................................KKMMMMMMMKK............",
    "..........................................KKKMMKK..............",
    ".............................................KK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 44;
    paint(steps);
    if(t<30){
      for(let j=0;j<4;j++){
        const u=t-j;
        if(u<0||u>26)continue;
        const tail=Math.max(0,u-21);
        const x=Math.round(25+.84*u+tail*1.16);
        const y=Math.round(16+1.14*u-tail*tail/8);
        stroke(x,y,x+(u>22?1:3),y-1,1,u>23||j>1?"I":"W");
      }
    }
    return canvas;
  };
})();
return playgroundslide_iso;
},
function(){
const seesaw_iso = (() => {
  // シーソー　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231931", D: "#453049", B: "#59587b", S: "#7182ad",
    A: "#9dbae5", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", O: "#c36b32", b: "#1959be",
    a: "#143478", c: "#1f91f4", T: "#e99147", d: "#5dcaff",
    F: "#ffe6a9", I: "#ffc779", J: "#9c4926", n: "#abefff"
  };
  const foot = { x: -7, y: -1, rows: [
    "........KKKKKKKK........",
    ".......KDDDDDDDDK.......",
    ".......KDDDDDDDDK.......",
    "......KDDDDDDDDDDK......",
    "......KDDDDDDDDDDK......",
    "......KDDDDDDDDDDDK.....",
    "......KDDDDDDDDDDDK.....",
    ".....KDDDDDDDDDDDDK.....",
    ".....KDDDDDDDDDDDDDK....",
    ".....KDDDDDDDDDDDDDK....",
    "....KDDDDDDDDDDDDDDDK...",
    "....KDDDDDDDDDDDDDDDK...",
    "....KDDDDDDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDDDDDDDK..",
    "...KDDDDDDDDDDDDDDDDDK..",
    "...KDDDDDDDSSSDDDDDDDDK.",
    "...KDDDDDSSSSSSSSSSSDDK.",
    "..KDDDDSSSSSSSSSSSSSSSSK",
    "..KDDSSSSSSSSSSSSSSSSSDK",
    ".KKSSSSSSSSSSSSSSSSSBKK.",
    "KSSSSSSSSSSSSSSSSSBKK...",
    "KBBBSSSSSSSSSSSSBKK.....",
    "KBBBBBBBBBSSSSBBK.......",
    "KBBBBBBBBBBBBBKK........",
    ".KKKKKBBBBBBKK..........",
    "......KKKKKK............"
  ] };
  const top = { x: -30, y: -11, rows: [
    "..........RR.................................................",
    "........RRPPPRRR.............................................",
    "......RRPPRRRPPPRR...........................................",
    "....RRPPRRRRRRRRRM...........................................",
    "..RRPPRRRRRRRRRMMMTTT........................................",
    ".RPPRRRRRRRRRMMMMMTTTTTTT....................................",
    ".EERRRRRRRRMMMMMMITTTTTTTTTTT................................",
    "TEEEEEERRMMMMMMTTTIIIITTTTTTTTTTT............................",
    "OMMEEEEEEMMMMTTTTTTTTTIIIITTTTTTTTTTTT.......................",
    "OOOMMMMEEMMITTTTTTTTTTTTTTIIIITTTTTTTTTTTT...................",
    "OOOOOJJMMOOFFFFITTTTTTTTTTTTTTIIIITTTTTTTTTTTT......RR.......",
    "JJJOOOOOJJJJOOOFFIIITTTTTTTTTTTTTTIITTTTTTTTTTTTTTRRPPPRRR...",
    "JJJJJJJOOOOOJJJJJOOTIIIITTTTTTTTTTTTTTTTTTTTTTTTRRPPRRRPPPRR.",
    "...JJJJJJJJOOOOOOJJJJOOTIIIITTTTTTTTTTTTTTTTTTRRPPRRRRRRRRRM.",
    ".......JJJJJJJJOOOOOOJJJJOOOIIIITTTTTTTTTTTTRRPPRRRRRRRRRMMMI",
    "...........JJJJJJJJOTTTOOJJJJOOOIIIITTTTTTTRPPRRRRRRRRRMMMMMJ",
    "...............JJJJJJJJTTTTOOJJJOOOOIIIITTTEERRRRRRRRMMMMMMJJ",
    "...................JJJJJJJJTTTTTOOOOOOOOIIIEEEEEERRMMMMMMJJJJ",
    ".......................JJJJJJJJJTTTOOOOOOOOMMEEEEEEMMMMJJJJJJ",
    "............................JJJJJJJJOOOOOOOOOMMMMEEMMJJJJJJJJ",
    "................................JJJJJJJJOOOOOOOOOMMJJJJJJJJJ.",
    "....................................JJJJJJJJOOOOOOOJJJJJJJ...",
    "........................................JJJJJJJJOOOJJJJJ.....",
    "............................................JJJJJJJJJJ.......",
    "................................................JJJJ........."
  ] };
  const handle = { x: -7, y: -16, rows: [
    "..........KKK..",
    "........KKREEK.",
    "......KKRRRREMK",
    "....KKRWRRREEMK",
    "..KKRWWRRREEMMK",
    ".KRWWRRREEMMMK.",
    "KRWRRREEMMMMK..",
    "KMRREEMMMMKK...",
    "KMMMMMMMAK.....",
    ".KMMMMAASK.....",
    "..KKKKAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    ".....KAASK.....",
    "......KKK......"
  ] };
  const front = { x: -17, y: 1, rows: [
    "..........KKKKK...........",
    ".........KWWWASK..........",
    "........KWWWWAASK.........",
    ".......KWWWWWAASBK........",
    ".......KWWWWWAASBaK.......",
    ".......KAAAAAASSBaK.......",
    ".......KAAAAASSBDaaK......",
    ".......KSSSSSSBBDaaK......",
    "......KbbBSBBBDDbbaaK.....",
    "......KbbdDDDDDccbaaK.....",
    ".....KbbcdddcccccbaaaK....",
    ".....KbbddddccccccbaaK....",
    "....KbbcddddccccccbaaaK...",
    "....KbbdddddccccccbbaaK...",
    "...KbbcdddddcccccccbaaK...",
    ".KKKbbdddddccccccccbaaaK..",
    "KcnnncdddddcccccccccbaaK..",
    "KccccnnnnndcccccccccbaaaK.",
    "KcccccccccnnnnnccccccaaaK.",
    "KaaacccccccccccnnnnncbaaaK",
    "KaaaaaaaaaccccccccccnnncaK",
    ".KKaaaaaaaaaaaacccccccccaK",
    "...KKKKKKKaaaaaaaaaaacccK.",
    "..........KKKKKaaaaaaaaaK.",
    "...............KKKKKKaaaK.",
    ".....................KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
    paint(foot);
    const tiltY=.36*Math.sin(t*Math.PI/32);
    const angle=Math.atan(tiltY);
    turn(top,0,1,angle*180/Math.PI,0,0,true);
    for(const x of [-13,13]){
      const u=Math.round(x*(Math.cos(angle)-.24*Math.sin(angle)));
      const v=Math.round(x*(Math.sin(angle)+.24*Math.cos(angle)));
      bend(handle,(j,y)=>u-y*tiltY*.6,v);
    }
    paint(front);
    return canvas;
  };
})();
return seesaw_iso;
}
]);
