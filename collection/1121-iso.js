window.pixelBatch("1121-iso",[
function(){
const shrimp_iso = (() => {
  // エビ　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192a", W: "#fffefd", R: "#f75134", E: "#c82b2f",
    M: "#9f2231", P: "#ff916b", H: "#863537", T: "#ffa052",
    I: "#ffce90", J: "#aa5128"
  };
  const feet = { x: 21, y: 23, rows: [
    "................H.....",
    "...........H...HHH....",
    "......H...HHH..HTH....",
    ".H...HHH..HTH...THH...",
    "HHH..HTH...THH..HTH...",
    "HTH...THH..HTH...THH..",
    ".THH..HTH...THH..HTH..",
    ".HTH...THH..HTH...THH.",
    "..THH..HTH...THH..HTH.",
    "..HTH...THH..HTH...THH",
    "...THH..HTH...THH..THH",
    "...HTH...THH..THH.THHH",
    "....THH..THH.THHH.THH.",
    "....THH.THHH.THH.THHH.",
    "...THHH.THH.THHH.THH..",
    "...THH.THHH.THH..HHH..",
    "..THHH.THH..HHH...H...",
    "..THH..HHH...H........",
    "..HHH...H.............",
    "...H.................."
  ] };
  const tail = { x: 0, y: 18, rows: [
    ".........KKKKK....................",
    ".......KKRRRRRKK..................",
    "......KRRRRRRRRRK.................",
    ".....KRRRRRRRRRRRK................",
    "....KRRPPPPPPRRRRRK...............",
    "....KRPIIIIPPPRRRRK...............",
    "...KEPIIIIIPPPRRRRRK..............",
    "...KRPIIIIPPPRRRRRRK..............",
    "...KRRPPPPPPRRRRRREK..............",
    "...KERRRRRRRRRRRRREK..............",
    "..KRERRRRRRRRRRRRREK..............",
    ".KRPPERRRRRRRRRRREK...............",
    ".KRPIEERRRRRRRRREEK...............",
    "KRRPIIEEERRRRREEEK................",
    "KRRPPIIEEEEEEEEERRK...............",
    "KERRRPPPPPEEERRRRRK...............",
    "KERRRRRRRRRRRRRRREK...............",
    ".KERRRRRRRRRRRRRREK...............",
    ".KEERRRRRRRRRRRREK................",
    "..KEERRRRRRRRRREERK...............",
    "...KEEERRRRRREEERREK..............",
    "...KEEEEEEEEEERRRRREK.............",
    "...KEERREEEERRRRRRREEK....KKKK....",
    "....KERRRRRRRRRRRREEEEKKKKEEEEK...",
    ".....KEERRRRRRRRRREREEEEEERRRREK..",
    ".....KEEERRRRRRRRERRRRRRRRRRRRREK.",
    ".....KEEEEEEEEEEEERRPPPPPPPPPRREEK",
    "......KEEREEEEEERERRREERRRRRREEEK.",
    "......KEERRRRRRRRERPRRREEEEEEEEK..",
    ".......KEERRRRRRRERRPPRRRREEEKK...",
    "........KEEERRRREEERRRPPRRREEEK...",
    "........KEEEERRREEEEERRRPPRREEEK..",
    ".........KEEEEEREEEEEERRRRRRRREK..",
    "..........KKEEEEEEKKEEEEEERRRRREK.",
    "............KKKKEEK.KKEEEEEEEEEEEK",
    "................KK....KKKKKKKKKKK."
  ] };
  const abdomen = { x: 2, y: 5, rows: [
    "......................KKKKKKKKKK.........................",
    "....................KKERRRREMMMMKKKKKKKKKKK..............",
    "..............KKKKKKMRRRRRRRREMRRRRRRRRRRREKK............",
    "............KKERRRRMRRRRRRRRRPPPPPPPPRRRRRRREKK..........",
    "...........KERRRRRMERRRRRRRPPPPPPPPPPPPPPPRRRREKKK.......",
    "..........KERRRRRMERRPPPPPRPPPPPWWWWWWPPPPPPPPPPPPKKKKKK.",
    ".........KERRPPPPMEPPIIIIPRPPPPWPPPPPPPPPPPRRRRRRRPPPPRRK",
    "........KMEPPIIIIMPPIIIIIMRPPPWPPPPPPPPPPPPPRRRRRRRRRRRK.",
    "......KKMEPPIIIIMEPPIIIIPMRRPPPPPPPPPPPPKKKKKRRRRRRRRMK..",
    ".....KERMEPPIIIIMEPPPPPPMRRRRPPPPPPPPPPKKKWWWKRRRRRMMK...",
    "....KERPMEPPPPPPMEPPPPPPMRRRRRRPPPPPPPKKKKWWWKKRRRRMK....",
    "...KMPPIMEPPPPPPMEEPPPPPMERRRRRRRRPPPKKKKKWWKKKKRRREK....",
    "..KMPPIIMERPPPPPMEERRRRMMERRRRRRRRRRRKKKKKKKKKKKRRRRK....",
    ".KMEPPIIMEERRRRRMEERRRRMMERRRRRRRRRIIKKKKKKKKKKKRRRRK....",
    ".KMEPPPPMEERRRRRMMERRRRMMEERRRRRRIIIIKKKKKKKKKKKRRREK....",
    ".KMEPPPPMMERRRRRMMEERRRMMEERRRRIIIIIIKKKJJJJJKKKRRREK....",
    "KMMERPPPMMEERRRRRMEERRRRMMEERRIIIIIIIIKKJJJJJKKIRRREK....",
    "KMMERRRRRMMEERRRRMMEERRRMMEEERIIIIIIIIIKKKKKKKIIIRHEMK...",
    "KMMEERRRRMMEEERRRMMMEERRMMMEEEIIPPIIPIIIKKKKKIIIIHEMMK...",
    ".KMEERRRRRMMEEEERRMMEEEERMMEEEIIIPPIPIIIIIIIIIHHHEEMK....",
    ".KMMEERRRRRMMEEEEEEMMEEEEEMMEEEIIIIIIIIIIIIIIIIIIEMK.....",
    ".KMMEEERRRRRMMMEEEEEMMMEEEMMMEEEIIIIIIIIIIIIIIIIEMK......",
    "..KMMEEEERRRRMMMMMMMMMMMMMMMMMEEEIIIIIIIIIIIIIEEMK.......",
    "..KMMMEEEEEEEEEEMMMMMMMMMMMMMMMMEEEEIIIIIIIIEEEMK........",
    "...KMMMMEEEEEEEMMMMMMMMMMMMMMMMMMMEEEEEEEEEEEMMK.........",
    "....KMMMMMMMMMMMMMMMMKKMMMMMMMMMMMMMMMMMMMMMMKK..........",
    "....KMMMMMMMMMMMMMMKK..KKKMMMMMMMMMMMMMMMMKKK............",
    ".....KKMMMMMMMMMMKK.......KKKKMMMMMMKKKKKK...............",
    ".......KKKKMMMMKK.............KKKKKK.....................",
    "...........KKKK.........................................."
  ] };
  const feelers = { x: 11, y: -5, rows: [
    ".........................TTTTTTTTT..........",
    ".....................TTTTHHHHHHHHHTT........",
    "..................TTTHHHH.........H.T.......",
    "..................HHH..............H.T......",
    "....................................HHTT....",
    "........TTTTTTTTTTTTTT................H.T...",
    "......TTHHHHHHHHHHHHHHTTTT.............H.T..",
    "....TTHH..............HHHHTT............H.T.",
    "..TTHH....................HHT............HT.",
    "TTHH........................HTT...........HT",
    "HH...........................H.T..........HT",
    "..............................HHT.........HT",
    "................................T.........HT",
    "................................HT........HT",
    ".................................T........HT",
    ".................................HT......HT.",
    "..................................T.....HT..",
    "..................................H.....HT..",
    ".......................................HT...",
    "......................................HT...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 13, 1, 1);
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
    const t = frame % 42;
    const curl=pulse(t,6,16,17,30);
    bend(tail,(j,row)=>(row-25)*.26*curl,-Math.round(curl*2));
    paint(feet);
    paint(abdomen);
    bend(feelers,(j,row)=>(14-row)*.135*Math.sin(t*Math.PI/21));
    return canvas;
  };
})();
return shrimp_iso;
},
function(){
const starfish_iso = (() => {
  // ヒトデ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#381d2d", R: "#ff6724", E: "#de3820", Y: "#ffef95",
    H: "#99222a", T: "#ffa136", F: "#fff9dd", I: "#ffdc73"
  };
  const star = { x: -1, y: -4, rows: [
    "...........................RRR.............................",
    "..........................RTTTR............................",
    ".........................RTITTTR...........................",
    ".........................RTIYITR...........................",
    ".........................YTYFITI...........................",
    ".........................RTIIITR...........................",
    ".........................RTEEETR...........................",
    ".........................RTITTTR...........................",
    ".........................RTITTTE...........................",
    ".........................RTIYITE...........................",
    ".........................YTYFITIE..........................",
    ".........................RTIIITEE..........................",
    "........................RRTEEETEEE.........................",
    "........................RRTITTTEEE.........................",
    ".......................RRRTTITTTEEE........................",
    ".......................RRRTTITTTEEE........................",
    ".......................RRRRTIYITEEEE.................RRRR..",
    "..RRRRR...............RRRRYTYFITIEEE..............RRRTTTTR.",
    ".RTTTTRRRRR...........RRRRRTIIITEEEEE..........RRRTTTIYITTR",
    "RTIIYITTTTRRIR.......RRRRRRTEEETEEEERRRRRRRRRRTTTTIIIYFITTR",
    "RTTYFIIITTTTTTRRRRRRRRRRRRTITTTTTEERRRRRRRRTTTIYIITTTIIITTR",
    "RTTIIITTIIIYITTTTRRIRRRRIIIIIIITTTTRRRRYTTTIIIYFITTTTEEETRE",
    "ERTEEETTTTYFIIITTTTTTRRIIIIIIYITTTTTRTTTIIITTTIIITTTTTTRREH",
    "HERRTTTTTTIIITTIIIYITTIIIIIIYYYTTTTTTIIIYITTTTEEETTTRRREEHH",
    "HHEEERRRTTEEETTTTYFIITIIIIIIIYITTTTTTRTYFITTTTTTIERREEEHHHH",
    "HHHHHEEEERYRTTTTTIIITTIIYIIFFFIITTYTTRTIIITTTEEEEEEEHHHHHH.",
    ".HHHHHHHHERRRRRTTEEETTIYYYFFFFFIIYYYTREEEEEEEEEEEHHHHHHHH..",
    "..HHHHHHHHERRRRRRYRTTTTTYTIFFFIIITYTRREEEIEEEEEEHHHHHHH....",
    ".....HHHHHHERRRRRRRRTTTTTTIIIIIIITTRREEEEEEEEEEHHHHH.......",
    ".........HHHERRRRRRRRTTTTTYIIIIIYTRRREEEEEEEEEHHH..........",
    "..........HHHEERRRRRRTTTTYYYTTTYYYRREETTEEEEHHHH...........",
    "...........HHHHERRRRRRTTTTYTTTTRYRREETTTTTEHHHH............",
    "............HHHHERRRRRTRRRRRRRRRREEETTTTTTHHHH.............",
    ".............HHHHRIRRTITRRRRRREEEEETTTTTTTTH...............",
    "...............HRRRRTITTTTEEEEEEETITTTTYTTT................",
    "................RRRRIYITTTTTTTRRTTTIYITTTTT................",
    "................RRRTYFITTTTTTTRRRTTYFITTTTT................",
    "...............RRRTIIIITTTTTTTRRRRTIIITTTTTT...............",
    "...............RRTITEEETTTTTTTRRRIREEETTTTTT...............",
    "...............RTITTTTTTYTTTTTRRRRRRTTITTTTT...............",
    "..............RRTITTTTTTTTTTTERRRRRRTTTITTTTY..............",
    ".............RRIYITTTTTTTTTEEHEERRRRRTTTIYITT..............",
    ".............RTYFITTTTTTTEEHHHHHEERRRRTTYFITTR.............",
    "............RTIIIITTTTTEEHHHHHHHHHERRRRTIIITTR.............",
    "...........RTITEEETTTEEHHHHHH.HHHHHEERITEEETTTR............",
    "..........RTITTTTTTYEHHHHHH.....HHHHHEERTTTITTTR...........",
    "..........RTITTTTTEEHHHHH.........HHHHHERTTITTTRY..........",
    ".........RTIYITTREHHHHH............HHHHHERTTIYITR..........",
    "........RTIYFITTRHHHH................HHHHETTYFITTR.........",
    "........RTTIIITREHHH...................HHHRTIIITTR.........",
    "........RTTEEEREHH......................HHEREEETTR.........",
    "........ERTTTREHH........................HHERTTTRE.........",
    "........HERRREHHH.........................HHERRREH.........",
    "........HHEEEHHH..........................HHHEEEHH.........",
    "........HHHHHHH............................HHHHHHH.........",
    ".........HHHHH..............................HHHHH..........",
    "..........HHH................................HHH..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const flex=[0,1,2,3,4].map(i=>pulse((t+60-i*12)%60,0,7,9,19));
    for(const edge of [true,false])each(star,(x,y,c)=>{
      const dx=Math.round(flex[0]*Math.max(0,15-y)*.22);
      const sway=flex[x>28?1:4]*Math.max(0,Math.abs(x-28)-15)*.25;
      const curl=flex[x>28?2:3]*Math.max(0,y-36)*.23;
      const shift=x>28?-Math.round(curl):Math.round(curl);
      const u=x+dx+shift,v=y-Math.round(sway);
      if(edge)disc("K",u,v,1);
      else dot(u,v,c);
    });
    return canvas;
  };
})();
return starfish_iso;
},
function(){
const rhinobeetle_iso = (() => {
  // カブトムシ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c101f", D: "#382030", B: "#684552", W: "#fffefd",
    O: "#c66a37", H: "#632e2b", T: "#ffac60", I: "#ffe4ad",
    J: "#a75030"
  };
  const rearLegs = { x: 0, y: -1, rows: [
    "....................K........................................",
    "...................KDK.......................................",
    "..................KBDK.......................................",
    "..................KDBBK......................................",
    "...................KDBDK.....................................",
    "...................KDDBDK....................................",
    "..K................KDDDBDK...................................",
    ".KDK................KDDBDK...................................",
    "KBDK.................KDDBDK..................................",
    "KDBK.................KDDDBDK.................................",
    ".KDBK.................KDDDDDK................................",
    ".KDBDK................KDDDDDK................................",
    ".KDDDK................KDBBBDK................................",
    ".KDDBDK...............KDBBBDK................................",
    ".KDDBDK...............KDBBBDK................................",
    "..KDDBDK..............KDBBBDK................................",
    "..KDDBDK..............KDBBBDK................................",
    "...KDDBDKK............KDBBBDK................................",
    "...KDDBDBBKKK.........KDBBBDK................................",
    "...KDDDDBBBBBKK.......KDBBBDK................................",
    "....KDDDBBBBBBBK......KDBBBDK................................",
    ".....KDDDDBBBBBBK.....KDDBDDK................................",
    "......KKDDDDDBBDDK.....KDDDK..........K......................",
    "........KKDDDDDDK.......KDK..........KBKK....................",
    "..........KKKDDK.........K..........KBBBBKK..................",
    ".............KK....................KDDBBBBBK.................",
    "....................................KDDBBBBBKK...............",
    ".....................................KDDDBBBBBKK.............",
    "......................................KDDDDBBBBBK............",
    ".......................................KKDDDBBBBBK...........",
    ".........................................KKDDDBDBDK..........",
    "...........................................KDDDDDBDK.........",
    "............................................KKDDDDBDK........",
    "..............................................KKDDBDK........",
    "................................................KDDBDK.....K.",
    "................................................KDDDBDK..KKDK",
    ".................................................KDDDBDKKBBDK",
    "..................................................KDDBBBBKDK.",
    "...................................................KDDBDDDK..",
    "...................................................KDDDDKK...",
    "....................................................KDDDK....",
    ".....................................................KKK....."
  ] };
  const feet = { x: 0, y: 28, rows: [
    "................K........K...",
    "...............KBK......KBK..",
    "..............KBBBK....KBBBK.",
    "............KKBBBDDK..KDBBBDK",
    "...........KBBBBDDK...KBBBDDK",
    "..........KBBBBDDK...KDBBBDK.",
    ".........KBBBBDDK....KBBBDDK.",
    "........KBBBDDDK....KDBBBDK..",
    ".......KDBDDDDK.....KBBBDDK..",
    "......KDDBDDKK.....KDBBBDK...",
    "......KDBDDK.......KBBBDDK...",
    "......KDBDDK......KDBBBDK....",
    ".....KDBDDK.......KDBDDDK....",
    ".....KDBDDK......KDDBDDK.....",
    "....KDBDDK........KDBDK......",
    "....KBBDDK........KDDBDK.....",
    "..KKBBDDK.........KDDBDK.....",
    ".KBBDDDDK..........KDBDK.....",
    "KBDDDDDK...........KDBDK.....",
    "KDDKKKK............KDDBDK....",
    ".KK................KDDBDK....",
    "....................KDBBKK.K.",
    "....................KDDDBBKDK",
    "....................KDDDDKBDK",
    ".....................KKKKDDK.",
    ".........................KK.."
  ] };
  const front = { x: 31, y: 30, rows: [
    "...K..................",
    "..KBK.................",
    ".KBBBK................",
    "KDDBBBK...............",
    ".KDDBBBK..............",
    "..KDDBBBK.............",
    "...KDDBBBK............",
    "....KDDBBBK...........",
    ".....KDDBBBK..........",
    "......KDDBBBK.........",
    ".......KDDDBDK........",
    "........KDDBDDK.......",
    ".........KDDBDK.......",
    ".........KDDBDK.......",
    "..........KDDBDK......",
    "..........KDDBDK....K.",
    "...........KDBDKKKKKDK",
    "...........KDDBBBBBBDK",
    "...........KDDBDKDDDK.",
    "............KDDDDKKK..",
    "............KDDDK.....",
    ".............KKK......"
  ] };
  const elytra = { x: 1, y: 5, rows: [
    ".......................................K.....",
    "......................................KDK....",
    "...........KKKKKKKK..................KDDK....",
    "........KKKHHHHHHHHKKK..............KDDDK....",
    ".......KHHHHHHHHHHHHHHKK............KDDDK..K.",
    ".....KKHJJJJJJJJJJJHHHHHKK.........KDDJDKKKDK",
    "....KHJJJJJJJJJJJJJJJJHHHHK..KKKKKKDDJHDKDDDK",
    "...KJJJJJJJHOOOOOHHHHHJJHHHKKDDDDKKDDJHDDDDDK",
    "..KJJJJJJOTTTTTTTOOOHHHHJJDDJJJHHHDDJHDDDHDDK",
    ".KJJJJJOTTIIIIITTTOOOJHHHDJJJJJJJHDDJHDHHHDDK",
    ".KJJJJOTTIIIIITTTTOOOJJDDJJTTTTJJDDJHHHHHDDDK",
    "KJJJJJOTIIIIITTTTOOOJJDDJJTOOOOJJDDJHHHHHDDK.",
    "KJJJJJJOTTTTTTTOOOJJJDDHJJTOOOJJJDJHHHHHDDDK.",
    "KJJJJJJJJJOOOOOJJJJJKDHJJTOOOOJJDDJHHHHHDDK..",
    "KJJJJJJJJJJJJJJJJJJJDDHJTOOOOJJJDHHHHHHDDDK..",
    "KJJJJDDDDDDDJJJJJJJKDHHJOOOOOJJDDHHHHHDDDDKK.",
    "KDDDDKKKKKKKDDDDDDJDDHHJOOOOJJJDDDDHHDDDHHKK.",
    "KKKKKJHHHJJJKKKKKKKDDHHJJJJJJJJJJDDDDDDDHHKK.",
    "KHHJJJJJJJJJJJJJJJKDDHHJJJJJJJJJHHHDDDDHHHDK.",
    "KHHHJJOOOOOOHHJJJHDDDHHHJJJJJJJHHHHHHDDHHHDK.",
    "KHHHHJJJHHHHHHHHHJDDDHHHHHJJJHHHHHHHHHHHHHDK.",
    "KDHHHHHJJHHHHHHHHHDDDDHHHHHHHHHHHHHHHHHHHHDK.",
    ".KHHHHHHHJJHHHHHHHDDDDHHHHHHHHHHHHHHHHHHHDKK.",
    ".KDHHHHHHHHHJHHHHHKDDDHHHHHHHHHHHHHHHHHHHDKK.",
    ".KDHHHHHHHHHHHHHHHKDDDDHHHHHHHHHHHHHHHHHDDKK.",
    "..KDHHHHHHHHHHHHHHKDDDDDHHHHHHHHHHHHHHHDDKKK.",
    "..KDDHHHHHHHHHHHHHKDDDDDDHHHHHHHHHHHHHDDDKK..",
    "...KDDHHHHHHHHHHHHKKDDDDDDHHHHHHHHHHHDDDKKK..",
    "....KDDDHHHHHHHHHHHKDDDDDDDDDHHHHHDDDDDDKK...",
    "....KDDDDHHHHHHHHHHKKDDDDDDDDDDDDDDDDDDKKK...",
    ".....KDDDDDHHHHHHHHHKKDDDDDDDDDDDDDDDDKKK....",
    "......KKDDDDDDHHHHDDDKKDDDDDDDDDDDDDKKKK.....",
    "........KDDDDHDDDDHHHHKKKDDDDDDDDDDKKKK......",
    ".........KDDDDDDHHHHHHHKKKKKDDDDKKKKKK.......",
    "..........KKDDDDDDDDDDDDKKKKKKKKKKKK.........",
    "............KKDDDDDDDDDDDDDKKKKKKKK..........",
    "..............KKKKDDDDDDDDDKKKKK.............",
    "..................KKKKKKKKK.................."
  ] };
  const horn = { x: 33, y: -3, rows: [
    ".........KK.................",
    "........KDDKK...............",
    "........KDDDDK..............",
    "........KDHDDDKK............",
    "........KDHOHDDDK...........",
    ".........KDHOHHDDK........K.",
    ".........KDHOJHHDDK.....KKDK",
    ".........KDHHOJHHDDK...KDDDK",
    ".........KDDHHOHHDDK..KDDDDK",
    "..........KDDHHOHHDDKKDDHDDK",
    "...........KDDHHOHHDKKDHJDK.",
    "............KDDHHOHDDDDHJDK.",
    ".............KDDHJHHDDHJDDK.",
    "..............KDDHJHDHHJDDK.",
    "...............KDHJHHHJDDK..",
    "...............KDHJHHHJDDK..",
    "...............KDHJHHJDDK...",
    "...............KDTHHHHDDK...",
    "...............KHTHHHDDK....",
    "..............KDHTHHHDDK....",
    "..............KDTJHHDDK.....",
    "..............KDTHHHDDK.....",
    "........KKKKK.KHJHHHDDK.....",
    "......KKHHHHHKHJHHHDDK......",
    "....KKJJJJJHHHJHHHHDDK......",
    "...KJJJJJJJJHHJHHHHDDK......",
    "..KJJJJJJJJJHJHHHHHDDK......",
    ".KHJJJJJJJJHHHHHHHDDK.......",
    ".KJJJJJJJJHHHHHHHHDDK.......",
    "KHJJJJJJJJJHHHHHHDDDK.......",
    "KHJJJJJJKKKDDHHHHDDDK.......",
    "KHHJJJJKKWWKDDDHDDDDK.......",
    "KHHHHHHKKWWKDDDDDDDDK.......",
    "KHHHHHHKKKKKHDDDDDDDK.......",
    "KHHHHHHKOOOKHHHDDDDDK.......",
    "KHHHHHHHKKKHHHHDDDDDK.......",
    ".KHHHHHHHHHHHHDDDDDK........",
    ".KDHHHHHHHHHDDDDDDDK........",
    "..KDDHHHHDDDDDDDDDK.........",
    "...KDDDDDDDDDDDDDK..........",
    "....KKDDDDDDDDDKK...........",
    "......KKDDDDDKK.............",
    "........KKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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
    const t = frame % 54;
    const brace=pulse(t,3,10,29,40);
    const lift=pulse(t,9,22,26,39);
    paint(rearLegs);
    paint(feet);
    bend(front,(j,y)=>brace*(y-33)*.18);
    paint(elytra);
    bend(horn,(j,y)=>(1-lift)*Math.max(0,25-y)*.13,Math.round(2-4*lift));
    return canvas;
  };
})();
return rhinobeetle_iso;
},
function(){
const grasshopper_iso = (() => {
  // バッタ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", Y: "#fff176",
    H: "#733828", V: "#173e30", N: "#23733a", U: "#5eb531",
    L: "#acdf38", F: "#fff2ce", I: "#ffdf9e"
  };
  const feet = { x: 7, y: 2, rows: [
    "..........KKKKKK.....................................",
    ".........KNNNNNNK....................................",
    ".........KNNNNNNK....................................",
    "........KNUNNNNNNK...................................",
    "........KNNUNNNNNK...................................",
    ".......KVNNNUUNNNNK..................................",
    ".......KNNNNVVUNNNK..................................",
    ".......KNNNNVKVUNNNK.................................",
    "......KVNNNVKKVUNNNK.................................",
    "......KNNNNVK.KVUNNNK................................",
    "......KNNNNVK.KVNUNNK................................",
    ".....KVNNNVK...KVUNNNK...............................",
    ".....KNNNNVK...KVNUNNK...............................",
    ".....KNNNNVK....KVNNNNK..............................",
    "....KNNNNVK.....KVNNNNK..............................",
    "....KNNNNVK......KVNNNNK.............................",
    "...KVNNNVK.......KVNNNNK.............................",
    "...KNNNNVK........KVNNNNK............................",
    "...KNNNNVK........KVNNNNK...........K................",
    "..KVNNNVK..........KVNNNVK.........KNK...............",
    "..KNNNNVK..........KVNNNVK........KNNNKK.............",
    "..KNNNNVK...........KVVVNVK.......KVNNNNK............",
    ".KVNNNVK.............KVNVVK.......KVVNNNNK...........",
    ".KNNNNVK.............KVNVVK........KVVNNNNKK.........",
    ".KNNNNVK............KVNVVK..........KVVVNNNNK........",
    "KVNNNNNKK..........KVNVVVK...........KKVVNNNNK.......",
    "KVNNNNNNNK........KVNVVVK..............KVVNNNNK......",
    ".KVNNNNNNK........KVNVVK................KVVVNNNK.....",
    "..KVVNNNNVK......KVNVVK..................KKVNNNK.....",
    "...KVVVVVK.......KVVNVK....................KNNNK.....",
    "....KKVVK........KVVVNVK...................KVNNNK....",
    "......KK..........KVVNVKKKKK...............KVNNNK....",
    "...................KVVNNNNNVK...............KNNNKKK..",
    "...................KVVVVVVVVK...............KNNNNNNK.",
    "....................KVVVVVVVK...............KVNNNNNNK",
    ".....................KKKKKKK................KVVVNNNVK",
    ".............................................KKVVVVVK",
    "...............................................KKKKK."
  ] };
  const feelers = { x: 31, y: -2, rows: [
    ".D...........................",
    "DDDD.........................",
    ".DDND......................D.",
    "..DDND...................DDDD",
    "....DND.................DDND.",
    ".....DND..............DDNND..",
    ".....DND.............DNND....",
    "......DND...........DNDD.....",
    ".......DND..........DND......",
    ".......DND.........DND.......",
    "........DND........DND.......",
    "........DND.......DND........",
    ".........DND......DND........",
    ".........DND.....DND.........",
    "..........DND....DDD.........",
    "..........DND...DDD..........",
    "...........DDD..DDD..........",
    "...........DDD...D...........",
    "............D................"
  ] };
  const hopper = { x: -4, y: 6, rows: [
    "..............................................KKKKKKKK........",
    "............................................KKULLLLLLLKK......",
    "...........................................KULLLLIILLLLLK.....",
    ".........................................KKULLIIILLLLLLLLK....",
    ".....................................KKKKUULLILFFFFFFFLLLLK...",
    "................................KKKKKUUUUULIIFFFFKKKKFFLLLLK..",
    "..........................KKKKKKNUULLLLVULILLFFFKKKKWWKFLLLLK.",
    ".....................KKKKKNUUUULLLLLLLLUUILLFFFKKKKWWWKFFLLLK.",
    "..................KKKNUUUUULLLLULLLLLLVUULLLFFFKKKKWWWKKFLLLK.",
    "...............KKKNUUUULLLLUUUUULLLLLLUULLLFFFKKKKKKKKKKFFLLLK",
    "............KKKNUUULLLLUUUUUUUULLLLLLVUULLLFFFKKKKKKKKKKKFLLLK",
    ".........KKKNUULLLLUUUUUUUUUUUULLLLLLVUULLLFFFKKKKKKKKKKKFLLLK",
    "......KKKNULLLLUUUUUUUUUUUVVVVUULLLLLVUULLLFFFKKKKKKKKKKKFLLLK",
    "...KKKNLLLLUUUUUUUUUUUVVVVUUUUUULLLLLVUULLLFFFFKHHHHHHHKKFLLLK",
    ".KKNULLUUUUUUUUUUVVVVVUUUUUUUUUUUUUUUVUULLLLFFFKHHHHHHHKFYYYLK",
    "KNUUUUUUUUUUUUVVVUUUUUUUUUUUNNUUUUUUUVUULLLLFFFFKHHHHHKKFYYYLK",
    ".KUUVVNNNNNNNNNNNNNNNNNNNNNNNNUUUUUUUVUUULLLLFFFKKKKKKKFYYYYYK",
    "..KVUUUUUVVVVVVNNNNNNNNNNNNNVVVUUUUUUVUUULLLLLFFFFKKKKFFYYYNYK",
    "...KKVUULLLLLVVVVVVVVVVVVVVVVVVUUUUUUVVUULLLLLLFFFFFFFYYYYYYYK",
    ".....KVVULLLLLLLNLVVVVVVVVVVVVLNUUUUUUVUUULLLLLLYYYYYYYYYYYNNK",
    "......KVVVULLLLLNLLLLLNLLLLNLLLLNNUUUNVVUUULLLLLYYYYNNYYYNNYK.",
    ".......KKVVVULLLLNLLLLNLLLLLNLLLLNNNNNNVUUUULLLLLYYYYYNNNYYYK.",
    ".........KVVVVULLNLLLLLNLLLLNLLLLLVVVVVVVUUUULLLLYYYYYYYYYYK..",
    "..........KKVVVVVUUULLLNLLLLLNLLLLUUUVVVVVVUUUULLLLYYYYYYKK...",
    "............KKKKVVVVVVVUUULLLNLUUUUUUUUUUVVVUUUUUUUUUUUVK.....",
    "................KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVUUUUUUUVKK......",
    "....................KKKKVVVVVVVVVVVVVVVVVVVVVVVVVVVVKK........",
    "........................KKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };
  const fore = { x: 35, y: 24, rows: [
    "..KKK............",
    ".KNNNK...........",
    ".KLNNNK..........",
    "KVNLNNNK.........",
    ".KVNLNNNK........",
    "..KVNLNNNK.......",
    "...KVNLNNNK......",
    "....KVNLNNK......",
    ".....KVUNNVK.....",
    ".....KVUNNVK.....",
    ".....KVUNNVK.....",
    ".....KNUNNVK.....",
    ".....KUNNNVK.....",
    "....KVUNNVK......",
    "....KVUNNVK......",
    "....KVUNNNKKK....",
    "....KVUUNUNNNKK..",
    "....KVNNUUUUNNNK.",
    ".....KVVNNNUUUNK.",
    "......KVVVVNNNNVK",
    ".......KKVVVVVVK.",
    ".........KKKVVK..",
    "............KK..."
  ] };
  const jumper = { x: 3, y: 7, rows: [
    "..........KKK.................",
    ".........KUUUKKK..............",
    ".......KKULLLUUVK.............",
    "......KVUULYYLLUUK............",
    "......KVUUYLLYYLUUK...........",
    ".....KVVUYLLLLLYLUUK..........",
    ".....KVVUUULLLLLYLUUK.........",
    ".....KVVNUUULLLLLYLUUK........",
    "....KVVVNUUUULLLLLYLUUK.......",
    "....KVVVNUUULULLVLLYLUUK......",
    ".....KKNUNUUULULLVLLYLUUK.....",
    ".....KVUNNNUUUULLLVLLYLUK.....",
    ".....KVUNNNUUUUULLLVLLLUUK....",
    ".....KNUNNVNUUUUULLVLLLLUUK...",
    "....KVUNNNVNNUUUUULLVLLLUUVK..",
    "....KVUNNVVKNNUUUULLLVLLLUNVK.",
    "....KVUNNVK.KNNUUUULLLVLLUUVK.",
    "....KNUNNVK..KNNUUUULLLLLUUVK.",
    "...KVUNNNVK...KNNUUUUULLLUUVVK",
    "...KVUNNVVK....KNNUUUUUUUUUVVK",
    "...KVUNNVK......KNNNUUUUUUNVVK",
    "...KNUNNVK.......KKNNNUUUNNVVK",
    "..KVUNNNVK.........KNNNNNNVVK.",
    "..KVUNNVVK..........KKKVVVKK..",
    "..KNUNNVK..............KKK....",
    ".KVUNNNVK.....................",
    ".KVUNNVVK.....................",
    ".KVUNNVK......................",
    ".KNUNNVK......................",
    "KVUNNNVK......................",
    "KVUNNNVK......................",
    "KVNUNNNK......................",
    "KVVNUNNVK.....................",
    ".KVVUNLNNKKKK.................",
    "..KVNUULNNNNNKK...............",
    "..KVVNNULLLNNNNK..............",
    "...KVVVNNNNLLLNVK.............",
    "....KVVVVVVNNNNVK.............",
    ".....KKVVVVVVVVVK.............",
    ".......KKKKVVVVK..............",
    "...........KKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 20, 1, 1);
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
    const t = frame % 48;
    const squat=pulse(t,2,6,7,10)+pulse(t,21,23,24,30);
    const hop=Math.max(0,1-((t-15)/6.5)**2);
    const y=-Math.round(6*hop),top=y+Math.round(3*squat);
    paint(feet,0,y);
    bend(feelers,(j,row)=>(row-16)*.21*hop,top);
    paint(hopper,0,top);
    paint(fore,0,y);
    stretch(jumper,21,40,1+hop*.14,1-.13*squat,2-Math.round(hop),y);
    return canvas;
  };
})();
return grasshopper_iso;
},
function(){
const ladybug_plain_iso = (() => {
  // テントウムシ　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211729", D: "#32263a", B: "#584863", S: "#978299",
    C: "#daeaff", W: "#fffefd", R: "#ff303c", E: "#c9112d",
    M: "#8c1736", P: "#ff8980"
  };
  const far = { x: 0, y: 24, rows: [
    "..............KKK.........................................",
    "............KKDDDK...........KKK..........................",
    "..........KKDDDDDK..........KDDDK..........KKKK...........",
    "........KKDDDDDDDK..........KDDDK.........KDDDDKK.........",
    "......KKDDDDDDDDK...........KDDDK.........KDDDDDDKK.......",
    ".....KDDDDDDDDKK............KDDDK.........KDDDDDDDDKK.....",
    "....KDDDDDDDKK..............KDDDK..........KKDDDDDDDDKK...",
    "....KDDDDDKK................KDDDK............KKDDDDDDDDK..",
    "...KDDDDKK.................KDDDDK..............KKDDDDDDK..",
    "..KDDDDDK..................KDDDDK................KKDDDDK..",
    ".KDDDDDK...................KDDDK...................KDDDDK.",
    ".KDDDDK....................KDDDK...................KDDDDK.",
    "KDDDDK.....................KDDDK....................KDDDK.",
    "KDDDDK.....................KDDDK....................KDDDK.",
    "KDDDK......................KDDDK....................KDDDDK",
    ".KKK.......................KDDDDK...................KDDDDK",
    "...........................KDDDDK....................KDDDK",
    "............................KDDDK....................KDDDK",
    "............................KDDDK....................KDDDK",
    "............................KDDDDK....................KKK.",
    "............................KDDDDK........................",
    ".............................KDDDK........................",
    ".............................KDDDK........................",
    "..............................KKK........................."
  ] };
  const legs = { x: 3, y: 29, rows: [
    "...........KKK...............................",
    "..........KDDDK..............................",
    ".........KDDDDDK.....KKK..........KKK........",
    "........KDDDDDDK....KDDDK........KDDDK.......",
    ".......KDDDDDDDK...KDDDDDK......KDDDDDK......",
    "......KDDDDDDDK....KDDDDDK......KDDDDDK......",
    ".....KDDDDDDDK....KDDDDDDK......KDDDDDK......",
    "....KDDDDDDDK.....KDDDDDDK......KDDDDDK......",
    "...KDDDDDDDK.....KDDDDDDK.......KDDDDDK......",
    "...KDDSDDDK......KDDDDDDK.......KDDDDDK......",
    "..KDDDSDDK......KDDDDDDK........KDDDDDK......",
    "..KDDSBDDK......KDDDDDDK........KDDDDDK......",
    ".KDDDBDDK......KDDDDDDK.........KDDDDDK......",
    ".KDDDBDDK......KDDSDDDK.........KDDSDDDKK....",
    "KDDDBDDK.......KDDSDDDK.........KDDSDDDDDK...",
    "KDDBDDDK.......KDSBDDDK..........KSBDDDDDDK..",
    "KDDDDDK.........KDBDDDK...........KDBBDDDDDK.",
    ".KDDDK..........KDDBDDK............KDDBBDDDDK",
    "..KKK...........KDDBDDDK............KDDDBBDDK",
    "................KDDDBDDK.............KKDDDDDK",
    ".................KDDBDDK...............KDDDK.",
    ".................KDDDDDK................KKK..",
    "..................KDDDK......................",
    "...................KKK......................."
  ] };
  const feelers = { x: 37, y: -2, rows: [
    "....KKK................",
    "...KSSBK...............",
    "..KSSSSBK..............",
    ".KSSSSSBDK.............",
    ".KBSSSBBDK.............",
    ".KBBBBBDDK.............",
    "..KBBBDDK..............",
    ".KDDDDDK.........KKK...",
    ".KDDDKK.........KSSBK..",
    "KDDDK..........KSSSSBK.",
    "KDDDK.........KSSSSSBDK",
    "KDDDK.........KSSSSBBDK",
    "KDDDK.........KBBBBBDDK",
    "KDDDK.........KDBBBDDK.",
    "KDDDK........KDDDDDDK..",
    "KDDDK.......KDDDKKKK...",
    "KDDDK......KDDDK.......",
    "KDDDK.....KDDDK........",
    ".KDDDK....KDDDK........",
    ".KDDDK....KDDDK........",
    ".KDDDK....KDDDK........",
    ".KDDDK...KDDDK.........",
    ".KDDDK...KDDDK.........",
    ".KDDDK...KDDDK.........",
    "..KDDDK..KDDDK.........",
    "..KDDDK...KDK..........",
    "..KDDDK....K...........",
    "...KDK.................",
    "....K.................."
  ] };
  const beetle = { x: 0, y: 3, rows: [
    "..................KKKKKKKKK...............................",
    "..............KKKKRRRRRRRRRKKKK...........................",
    "............KKRRPPPPPRRRRRRRRRRKK.........................",
    "..........KKRPPPKKKKPPPPPPRRRRRRRKK.......................",
    "........KKRPPPPKKKKKKPPPPKKKKKRRRRRKK.....................",
    ".......KRPPPPPKKKKKKKPPRKKKKKKKKRRRRRK....................",
    "......KRPPPPPPKKKKKKRRRRKKKKKKKKRRRRRRK...................",
    ".....KRPPPPPPPPKKKKRRRRRKKKKKKKKKRRRRREK..................",
    "....KRPPKKKPPRRRRRRRRRRRRKKKKKKKKRRRRRREK.................",
    "...KRPPKKKKKRRRRWWWWPRRRRKKKKKKKKRRKKKREEK................",
    "..KRRPKKKKKKKRPWWWWWWPRRRRRKKKKKRRKKKKKREEK...............",
    "..KRPPKKKKKKKDWWWWWWWPDDRRRRRRRRRKKKKKKKEEK...............",
    ".KRRPPKKKKKKKPWWWWWWPPMRDDRRRRRRRKKKKKKKREEKKKK...........",
    ".KRPPPDKKKKKRPPWWWWPPRRMMMDDRRRRRKKKKKKKRKKKKKKKKK........",
    "KRRPDDRMKKKRRPWWPPPPPRRRRRMMDDRRRRKKKKKKKKBBBBBKKKKK......",
    "KRDDPMMRRRRRRRPPPPPRRRRRRKRRMMDDRRRKKKKBBBBBBBBBBBKKK.....",
    "KRRMMRRRKKKKRRRRRRRRRRRKKKKKRRMMDRKKWWWBBBBBBBBBBBBBKK....",
    "KRRRRRRKKKKKKRRRRRRRRRKKKKKKKRRRMKKWWWWWBBBBBBBBBBBBDKK...",
    "KRRRRRKKKKKKKKRRRRRRRRKKKKKKKRRRKKWWWWWWBBBBBBBBBBBBBDKK..",
    "KRRRRKKKKKKKKKRPPRRRRRKKKKKKKRRRKWWWWWWWBBBBBBBBBBBBBDDKK.",
    "KRRRRKKKKKKKKKRPPRRRRRKKKKKKKRRKKWWWWWWWBBBBBKKKBBBBBBDDK.",
    "KRRRRKKKKKKKKKRRRRRRRRKKKKKKKRRKKWWWWWWWBBBBKKKWWBBBBBDDKK",
    "KRRRRKKKKKKKKKRRRRRRRRRKKKKKRRKKBWWWWWWBBBBKKKWWWKBBBDDDDK",
    "KRRRRKKKKKKKKKRRRRRRRRRRRKRRRRKKBWWWWWBBBBKKKKWWWKKBBDDDDK",
    "KRRRRKKKKKKKKRRRRRRRKKKKRRRRRRKKBBWWWBBBBBKKKKKKKKKBBDDDDK",
    ".KRRRRKKKKKKRRRRRRKKKKKKKRRRRRKKBBBBBBBBBBKKKKKKKKKBDDDDDK",
    ".KRRRRRKKKKRRRRRRKKKKKKKKKRRRRKKBBBBBBBBBBKKKKKKKKKBDDDDDK",
    ".KDRRRRRRRRRRRRRKKKKKKKKKKKRREKKBBBBBBBBBBKKKKKKKKKDDDDDDK",
    "..KERRRRRRRRRRRRKKKKKKKKKKKREEKKBBBBBBBBBBBBBBBBBKDDDDDDDK",
    "...KEERRRRRRRRRRKKKKKKKKKKKEEEKKBBBBBBCCBBBBBBBBBDDDDDDDDK",
    "...KDEEERRRRRRRRRKKKKKKKKKEEEEKKDBBBBCCCCCBBBKKKDDDDDDDDDK",
    "....KDEEEEEERRRRRRKKKKKKKEEEEEKKKDBBCCCCCCCCBBDDDDDDDSDDK.",
    ".....KDEEEEEEEEEEEEKKKKEEEEEEMMKKDDDBCCCCCCCDDDDDDDDSDDDK.",
    "......KKMEEEEEEEEEEEEEEEEEMMMMMKKKDDDCCCCCCCCDDDDDSSDDDK..",
    "........KDMMEEEEEEEEEEEMMMMMMMMMKKKDDDDCCCCCDDDSSSDDDDKK..",
    ".........KKDMMMMMMMMMMMMMMMMMMMMMKKKDDDDDCCDDDDDDDDDDKK...",
    "...........KDDMMMMMMMMMMMMMMMMMMMMKKKDDDDDDDDDDDDDDDKK....",
    "............KKKDDDMMMMMMMMMMMMMMMMDKKKKDDDDDDDDDDDKKK.....",
    "...............KKDDDDDDDDDMDDDDDDDDDDKKKKKDDDDDKKKK.......",
    ".................KKKKKDDDDDDDDDDDDKKKKKKKKKKKKKKK.........",
    "......................KKKKKKKKKKKK......KKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 24;
    const phase=t*Math.PI/6;
    const step=Math.sin(phase);
    const a=Math.round(2*step),y=-Math.round(Math.abs(step));
    paint(far,a,-Math.round(Math.max(0,Math.cos(phase))*2));
    paint(legs,-a,Math.round(Math.min(0,Math.cos(phase))*2));
    bend(feelers,(j,row)=>Math.sin(phase/2)*(19-row)*.16,y);
    paint(beetle,0,y);
    return canvas;
  };
})();
return ladybug_plain_iso;
},
function(){
const sweetpotato_iso = (() => {
  // さつまいも　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#33152c", R: "#bf2a56", E: "#941c47", M: "#611737",
    P: "#e55573", H: "#622131", F: "#ffd0b0", I: "#ff96a1",
    J: "#9e4a35"
  };
  const root = { x: -3, y: -2, rows: [
    ".......................................................KK......",
    ".....................................................KKMMKKK...",
    "....................................................KMMMEMMMK..",
    "...................................................KMMEEEEEMMK.",
    ".................................................KKMEEEEHHHHHK.",
    "..............................................KKKMEEEEHHRJJEEMK",
    "..........................................KKKKMMEEEEHHJJJRREEMK",
    "......................................KKKKMMEEEEEERRRRRRRRREMK.",
    "...................................KKKMMEEEEEERRRRRRRRRRRREEMK.",
    ".................................KKMMEEEEERRRRRRRRRRRRRRRREEMK.",
    "...............................KKMMEEERRRRRPPPRRRRRRRRRRREEEMK.",
    "..............................KMMERRRPPPPPPPPRRRRRRRRRRRREEMK..",
    "............................KKMERPPPPPPPPPPRRRRRRRRRRRRRREEMK..",
    "..........................KKMERPPPPPPPPPPRRRRRRRRRRRRRRREEEMK..",
    ".........................KMERRPPPPPPPPPPPPPRRRRMHHRRRRRREEMMK..",
    "........................KERRPPPPPPPPPPPPPRRRRRMEERRRRRREEEMMK..",
    ".......................KERRPPPPPPPPPPPPRRRRRRRRPPRRRRRREEMMMK..",
    "......................KERPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEMMMK..",
    ".....................KERPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREMMMK...",
    "....................KERPPPPPPPPPPRRRRRRRRERRRRRRRRRRRRREMMMK...",
    "...................KERPPPPPPPPPPRRRRRRRRRRPRRRRRRRRRRRREMMMK...",
    "..................KERPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRREMMMK...",
    ".................KMPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREMMMK...",
    "................KMPPPPPPPPPPRRRRRRRRRRRRMHHRRRRRRRRRMHHEMMMK...",
    "...............KMPPPPPPPPPRRRRRRRRRRRRRMEERRRRRRRRRMEERMMMK....",
    "..............KMPPPPPPPPPRRRRRRRRRRRRRRRPPRRRRRRRRRRPPEMMMK....",
    "..............KPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMK.....",
    ".............KPPPPPPPPRRRRRRRPPPPPRRRRRRRRRRRRRRRRREEEEMMK.....",
    "............KRPPPPPPRRRRRRRPPRRRRRRRRRRRRRRRRRRRRREEEEMMK......",
    "...........KMPPPPPRRRRRRRRRRRRMHHRRRRRRRRRRRRRRRREEEEMMK.......",
    "...........KRPPPPRRRRRRRRRRRRMEERRRRRRRRRRRRRRRREEEEMMMK.......",
    "..........KMPPPRRRRRRRRRRRRRRRPPRRRRRRRRRRRRRREEMHHMMMK........",
    ".........KMRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMEERMMK.........",
    ".........KMPPRRRRRPPPPPRRRRRRRRRRRRRRRRRRREEEEEEPPMMK..........",
    "........KMRPRRRRPPMHHRRRRRRRRRRRRRRRRRRREEEEEEEEMMKK...........",
    "........KMPRRRPPRMEERRRRRRRRRRRRRRRRREEEEEEEEEMMMK.............",
    ".......KMRRRPPRRRRPPRRRRRRRRRRREEEEEEEEEEEEEMMMMK..............",
    ".......KERRRRRRRRRRRRRRRRRREEEEEEMHHEEEEEEMMMMKK...............",
    ".......KRRRRHMRRRRRRRRREEEEEEEEEMEEREEEEMMMMMK.................",
    "......KERRRMPRRRRRREEEEEEEEEEEEEEPPEMMMMMMMKK..................",
    "......KRRRRRRRREEEEEEEEEEEEEEMMMMMMMMMMMMKK....................",
    ".....KERRRRRREEEEEEEEEEEMMMMMMMMMMMMMMMKK......................",
    ".....KEERRRREEEEEEEEEEMMMMMMMMMMMMMMMKK........................",
    "....KEEERRREEEEEEEEEMMMMMMMMMMMMKKKKK..........................",
    "...KMEEEEREHHEEEEEMMMMMMMKKKKKKK...............................",
    "..KMEEEJJJHEEEEMMMMMMKKKK......................................",
    ".KMMEJJHHEEEEMMMMMMKK..........................................",
    "KHHJJEEEEEEMMMMMMKK............................................",
    ".KMMMMMMMMMMMMMKK..............................................",
    ".KMMMMMMMMMKKKK................................................",
    "..KMMMKKKKK....................................................",
    "...KKK........................................................."
  ] };
  const glow = { x: 16, y: 15, rows: [
    "...............II",
    "............IIFI.",
    "..........IFFF...",
    ".........IFII....",
    "........III......",
    "........I........",
    "......II.........",
    "....III..........",
    "....II...........",
    ".................",
    "..I..............",
    "..I..............",
    "II..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll=Math.sin(t*Math.PI/24);
    const shift=(j,y)=>(y-23)*.049*roll;
    bend(root,shift);
    bend(glow,(j,y)=>shift(j,y)+2*roll,Math.round(1.5*roll));
    return canvas;
  };
})();
return sweetpotato_iso;
},
function(){
const bellpepper_iso = (() => {
  // ピーマン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", Y: "#c6f581", V: "#12482e",
    N: "#137132", U: "#2ba937", L: "#7ddd35"
  };
  const pepper = { x: -3, y: 6, rows: [
    ".....................KKKKKKKKKKKKKKKKKKKKK...............",
    ".................KKKKVVVVVVVVVVVVLLLLLLUUUKKK............",
    "..............KKKLLLLLLLUUUUVVLLLLLLLLLLLUUUUKK..........",
    "............KKLLLLLLLLLLLLUULLLLLLLLLLLLLLUUUUNKK........",
    ".........KKKVLLLLLLLLLLLLLULLLLLLLLLLLLLLLUUUUUNNK.......",
    "......KKKNNNNVLLLLLLLLLLLULLLLLLLLLLLLLLLLUNNNNVNNK......",
    "....KKNNUUUUUNNNVLLLLLLLLLLLLLLLLLLLLLLLNUUUUUUNNNVKK....",
    "...KNNUUUUUUUUUNNNVLLLLLLLLLLLLLLLLLLLNUUUUUUUUUNNNVVK...",
    "..KNNUUUUUUUUUUUNNNVLLLULLLLLLLLLLLLLNUUUUUUUUUUUNNNNVK..",
    "..KNUUUUUUUUUUUUUNNNVLLUNNUNNNVLLLLLNUUUUUUUUUUUUUNNNNVK.",
    ".KNUUUUUUUUUYUUUUUNNNNNUUUUUUNNNVVLNUUUUUUUUUUUUUUUNNNVK.",
    ".KUUUUUUUUYYUUUUUUNNNUUUUUUUUUUNNNVVUUUUUUUUYYUUUUUNNNNVK",
    "KNUUUUUUUYUUUUUUUUNUUUUUUUUUUUUUNNNNVUUUUUUYUUYYYUUUNNNVK",
    "KUUUUUUUUYLUUUUUUNUVUUUUUUUUUUUUUNNNNVUUUUYLUUUUUUUUNNNVK",
    "KUUUUUUUYLLLUUUUNUVUUUUUUUUUUUUUUUNNNNVUULLLUUUUUUUUNNNNK",
    "KUUUUUUUYLLLUUUUUVUUUUUUUYUUUUUUUUUNNVNUULLLUUUUUUUUNNNNK",
    "KUUUUUUYULLLUUUUUVUUUUUYYUUUUUUUUUUNNNVVLLLLUUUUUUUUNNNNK",
    "KUUUUUUYULLLUUUUVUUUUUYULLUUUUUUUUUNNNVNLLLLUUUUUUUUNNNNK",
    "KUUUUUUUULLLUUUVUUUUUUYLLLLUUUUUUUUUNNNVLLLLUUUUUUUUNNNNK",
    "KUUUUUUUUULLUUUVUUUUUYULLLLUUUUUUUUUNNNVVLLUUUUUUUUNNNNVK",
    "KNUUUUUUUUUUUUUVUUUUUYULLLLUUUUUUUUUNNNVVUUUUUUUUUUNNNNVK",
    ".KUUUUUUUUUUUUUVUUUUYUULLLLUUUUUUUUUNNNVVUUUUUUUUUUNNNNVK",
    ".KUUUUUUUUUUUUVUUUUUUUULLLLUUUUUUUUUNNNVVUUUUUUUUUUNNNNK.",
    ".KNUUUUUUUUUUUVUUUULUUUULLUUUUUUUUUUNNNVVUUUUUUUUUNNNNVK.",
    ".KNUUUUUUUUUUUVUUUULUUUUUUUUUUUUUUUUNNNNVUUUUUUUUUNNNNVK.",
    ".KNUUUUUUUUUUUVUUUULUUUUUUUUUUUUUUUNNNNNVUUUUUUUUUNNNNVK.",
    ".KNNUUUUUUUUUUNUUUULUUUUUUUUUUUUUUUNNNNNVUUUUUUUUNNNNNVK.",
    "..KNUUUUUUUUUUUUUUULUUUUUUUUUUUUUUUNNNNVVUUUUUUUUNNNNVVK.",
    "..KNUUUUUUUUUUUNUUULUUUUUUUUUUUUUUUNNNNVVUUUUUUUUNNNNVK..",
    "..KNNUUUUUUUUUUNUUUUUUUUUUUUUUUUUUNNNNNVUUUUUUUUNNNNNVK..",
    "..KNNUUUUUUUUUUNUUUUUUUUUUUUUUUUUUNNNNNVUUUUUUUUNNNNVVK..",
    "..KNNNUUUUUUUUUNNUUUUUUUUUUUUUUUUUNNNNNVUUUUUUUNNNNNVVK..",
    "..KNNNUUUUUUUUUNNUUUUUUUUUUUUUUUUUNNNNVVUUUUUUUNNNNVVVK..",
    "...KNNNUUUUUUUUNNUUUUUUUUUUUUUUUUNNNNNVVUUUUUUNNNNNVVK...",
    "...KNNNNUUUUUUUNNNUUUUUUUUUUUUUUUNNNNNVVUUUUUUNNNNNVVK...",
    "...KNNNNUUUUUUUNNNUUUUUUUUUUUUUUNNNNNVVVUUUUUNNNNNVVVK...",
    "...KNNNNNUUUUUUNNNNUUUUUUUUUUUUUNNNNNVVVUUUUNNNNNNVVVK...",
    "....KNNNNNNUUUUNNNNUUUUUUUUUUUUNNNNNNVVUUUUNNNNNNVVVK....",
    "....KNNNNNNNNUNNNNNNUUUUUUUUUUUNNNNNVVVNNNNNNNNNVVVVK....",
    ".....KNNNNNNNNUNNNNNNUUUUUUUUUNNNNNNVVVNNNNNNNNNVVVVK....",
    ".....KVNNNNNNNUNNNNNNNUUUUUUUNNNNNNVVVVNNNNNNNNVVVVK.....",
    ".....KVVNNNNNNNUNNNNNNNUUUUUNNNNNNNVVVVNNNNNNNVVVVVK.....",
    "......KVVNNNNNNNUUNNNNNUNNNNNNNNNNVVVVNNNNNNNVVVVVK......",
    ".......KVVVNNNNNNVNNNNNUNNNNNNNNNVVVVVNNNNNNVVVVVK.......",
    "........KVVVNNNNVVVNNNNNUNNNNNNNNVVVVVVNNNVVVVVVK........",
    ".........KVVVVVVVVVVNNNNUUNNNNNNVVVVVVVVVVVVVVVK.........",
    "..........KVVVVVVVVVVNNNNNUUNNNVVVVVVVVVVVVVVVK..........",
    "...........KKVVVVVKVVVNNNNNNNNVVVVVVKKKVVVVVKK...........",
    ".............KKKKK.KVVVVNNNNVVVVVVVK...KKKKK.............",
    "....................KVVVVVVVVVVVVVK......................",
    ".....................KKVVVVVVVVVKK.......................",
    ".......................KKVVVVVKK.........................",
    ".........................KKKKK..........................."
  ] };
  const stem = { x: 10, y: -2, rows: [
    ".......KKK....................",
    "......KVLLKKKK................",
    "......KLLLLLVVK...............",
    ".....KVVLLLLLVVK..............",
    ".....KVVNLLLLLVVK.............",
    "......KVVNULLUNNVK............",
    ".......KKVNUUUNNVK............",
    "........KVNNLUUNVK............",
    "........KVNNLUUNVK............",
    ".........KVNLUUNNVK...........",
    ".........KVNLUUNNVK...........",
    ".........KVNLUUNNVKKKKKKKK....",
    "......KKKVNLUUUNNVVVVVVVVVK...",
    "......VVNNLUUUUUUNNNNNNNNVV...",
    "....VVNNUUUUUUUUUUUUUNNNVVVVV.",
    "...VNNUUUNNNUUUUUUNNNNVVVVVVVV",
    ".VNNNNVVNNNVNUUUNNNNNNVV......",
    "VVVV..VNNVVVVNUNVVNNNNNVV.....",
    ".....VNVVV..VNNNVVV..VNNVV....",
    ".....VVV.....VNVVV.....VVVV...",
    "....VV........VVV.........VV..",
    "...............V.............."
  ] };
  const left = { x: 4, y: 17, rows: [
    "..WW",
    ".WWW",
    ".WW.",
    "WW..",
    "WW..",
    "WW..",
    "W...",
    "....",
    "W..."
  ] };
  const middle = { x: 17, y: 21, rows: [
    "...WWW",
    "..WWW.",
    ".WWW..",
    ".WW...",
    "WWW...",
    "WW....",
    "W.....",
    "......",
    "W.....",
    "W....."
  ] };
  const right = { x: 40, y: 17, rows: [
    ".WW",
    "WWW",
    "WW.",
    "W..",
    "W.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 48;
    const rock=Math.sin(t*Math.PI/24);
    paint(pepper);
    bend(stem,(j,y)=>rock*(14-y)*.23);
    [left,middle,right].forEach((band,i)=>{
      const glow=pulse((t+48-i*9)%48,0,6,10,20);
      if(glow>0)stretch(band,band.x+1,21,1,glow);
    });
    return canvas;
  };
})();
return bellpepper_iso;
},
function(){
const garlic_iso = (() => {
  // にんにく　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#301a32", B: "#805475", S: "#ba8fb0", A: "#debbce",
    C: "#f9e4df", W: "#fffdf2", H: "#985439", T: "#efac6a"
  };
  const bulb = { x: -3, y: 12, rows: [
    ".......................KSSWWWWWWCCCSK.........................",
    ".......................KSSWWWWWWACCSBK........................",
    ".......................KSSWWWWWWAACSSK........................",
    ".......................KSSWWWWWWAACSSK........................",
    "......................KBSWWWWWWWWAASSBK.......................",
    ".....................KBSSWWWWWWWWAAASBK.......................",
    "....................KBBSCWWWWWWWWAAAASBK......................",
    ".............KKKKKKKBBSSWWWWWWWWWAAAASSSK.....................",
    "...........KKAAAAAAAASSWWWWWWWWWWWAAAASSSKKKKKKK..............",
    ".........KKAAAAAAAAASSWWWWWWWWWWWWAAAAAWSSWWWWAAKKK...........",
    "........KAAAAACWWWWSSWWWWWWWWWWWWWAAAAAAWCSWWWWWWAAK..........",
    ".......KAAACWWWWWWSSWWWWWWWCWWWWWWAAAACAAWWCSWWWWWCAKK........",
    "......KAAACWWWWWWSSWWWWWWWWCWWWWWWCAAAACAAWWCSWWWWWCCAK.......",
    ".....KAACCWWWWWWSSWWWWWWWWCWWWWWWWCAAAACAAAWWCSWWWWWCCAK......",
    "....KAACCWWWWWWSSSWWWWWWWWCWWWWWWWCAAAACCAAWWCCWWWWWWCCAK.....",
    "....KAACWWWWWWWSSWWWWWWWWCWWWWWWWWCAAAACCAAAWWCSWWWWWWCAK.....",
    "...KAACWWWWWWWSSSWWWWWWWWCWWWWWWWWWAAAAACCAAWWWCWWWWWWCCAK....",
    "...KACWWWWWWWASSWWWWWWWWCWWWWWWWWWWCAAAACCAAAWWCCWWWWWWCCAK...",
    "..KAACWWWWWWASSSWWWWWWWWCWWWWWWWWWWCAAAACCCAAWWWCWWAWWWCCAK...",
    "..KACWWWWWWWASSWWWWWWWWWCWWWWWWWWWWCAAAABCCAAAWWCCWWAWWWCCAK..",
    ".KAACWWWWWWAWSSWWWWWWWWWCWWWWWWWWWWCAAAAACCCAAWWCCWWAWWWCCAK..",
    ".KACCWWWWWWABSCWWWWWWWWCWWWWWWWWWWWCAAAAACCCAAAWWCSWWAWWCCASK.",
    ".KACWWWWWWAWSSCWWWWWWWWCWWWWWWWWWWWCAAAAACCCAAAWWCCWWAWWCCAAK.",
    ".KACWWWWWWAWSCWWWWWWWWWCWWWWWWWWWWWCCAAAACCCAAAAWCCSWWAWCCAAK.",
    ".KACWWWWWAWWSCWWWWWWWWWCWWWWWWWWWWWCCAAAACCCAAAAWCCSWWAWCCAAK.",
    ".KACWWWWWAWWSCWWWWWWWWCWWWWWWWWWWWWCCAAAACCCAAAAWCCSSWAWCCAAK.",
    "KSACWWWWWAWWSCWWWWWWWWCWWWWWWWWWWWCCCAAAACCCCAAAWCCSSWAWCCAASK",
    "KSACWWWWWAWWSSWWWWWWWWCWWWWWWWWWCWCCCAAAACCCCAAAWCCSSWACCCAASK",
    "KSACWWWWWAWWSSWWWWWWWWCWWWWWWWWWCWCCCAAAACCCCAAAWCCCSWWCCCAAK.",
    "KSACCWWWWAWWBSWWWWWWWWCWWWWWWWWWCWCCAAAAACCCCAAAWCCCWCCCCAAAK.",
    ".KSCCCWWWAWWBSWWWWWWWWCWWWWWWWWWCCCCAAAAACCCCAAWCCCSCCCCAAASK.",
    ".KSACCCWWAWWBSWWWWWWWWCWWWWWWWWCWCCCAAAAACCCAAACCCCSCCCAAAASK.",
    ".KSSCCCCWWWWCSWWWWWWWWWCWWWWWWWCCCCCAAAAACCCAAACCCCSCCAAAASK..",
    ".KSSACCCCCCCCBSWWWWWWWWCWWWWWWWCCCCCAAAAACCAAAACCCCAAAAAAASK..",
    "..KSSACCCCCCCBSWWWWWWWWCWWWWWWWCCCCCAAAACCAAAAACCCSAAAAAASSK..",
    "..KSSSACCCCCCCBWWWWWWWWCWWWWWWWCCCCCAAAACCAAAACCCCSAAAAASSK...",
    "...KSSSAACCCCCBSWWWWWWWCWWWWWWCCCCCAAAAACAAAAACCCSAAAAASSK....",
    "...KSSSSAAAAAAABWWWWWWWCWWWWWCCCCCCAAAAAAAAAACCCCAAASSSSK.....",
    "....KSSSSSAAAAAABWWWWWWWWWWWCCCCCCCAAAAAAAAAACCCSSSSSSSK......",
    ".....KSSSSSSSSSSSBWWWWWWWWWCCCCCCCCAAAAAAAAACCSSSSSSSKK.......",
    "......KKSSSSSSSSSSBWWWWWWWCCCCCCCCCAAAASSSSBBKKKKKKKK.........",
    "........KKSSSSSSSSSBBBSCCCCCCBBBBSSSSBBBBBBKK.................",
    "..........KKKKKKKKKKHBBBBBBBBBBBBHHTHHHHHKK...................",
    "....................KHKTBBBHHTHHTHHTHHKHK.....................",
    ".....................KKHHHTHHTHKTHHHHHKK......................",
    ".......................KHKHHHTHHHHHKHK........................",
    "........................K.KHKHHHKHK.K.........................",
    "...........................K.KHK.K............................",
    "..............................K..............................."
  ] };
  const skin = { x: 18, y: -1, rows: [
    "....S...........",
    "....SS..........",
    "...SCCS.........",
    "...SCCS.........",
    "..SCWWCS......SS",
    "..SCWWCCS....SSS",
    "...SCWWCCS..SCS.",
    "...SCWWWCCSSCCS.",
    "...SCWWWCSSSSCCS",
    "...SCWWWWCCSSCCS",
    "...SCWWWWWCCCCCS",
    "...SCWWWWWCCCCSS",
    "...SSWWWWWCCCCS.",
    "...SSCWWWWCCCCS.",
    "...SSCWWWCCCCCS.",
    "...SSCWWWCCCCCS.",
    "...SCCWWWCCCCSS.",
    "...SCWWWWCCCCSS.",
    "...SCWWWCCCCCSS.",
    "...CWWWCCCC..SS.",
    "..SCWWCCC.....S.",
    "..SWWCC.......S.",
    "..CWC...........",
    ".SCS............",
    ".SS.............",
    "SS..............",
    "S..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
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
    const sway=Math.sin(t*Math.PI/28);
    paint(bulb);
    const shift=(j,row)=>Math.max(0,14-row)*(.26*sway+.06*Math.sin(row/3+t*Math.PI/14));
    each(skin,(x,y,c,i,j)=>{
      if(y<13)disc("K",x+Math.round(shift(j,y)),y,1);
    });
    bend(skin,shift);
    return canvas;
  };
})();
return garlic_iso;
},
function(){
const ginger_iso = (() => {
  // しょうが　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", P: "#ff9192", O: "#d58737", T: "#efae55",
    F: "#fff4bb", I: "#ffd783", J: "#ae5e24"
  };
  const knob = { x: -2, y: 1, rows: [
    "....................................KKKKK......................",
    ".................................KKKTTTOJKKK...................",
    "................................KTTIIITTTTOJK..................",
    "...............................KTIIIIIIITTTOOK.................",
    "..............................KTIIIIIIIIITTTOOK................",
    ".............................KTIIIIIIIIIIITTTOJK...............",
    ".............................KTIIIIIIIIIIITTTOOK...............",
    ".........KKKKKKKK...........KTIIIIIIIIIIIIITTTOOK..............",
    ".......KKJTTTTTTOKK.........KTIIIIIIIIIIIIITTTOOK..............",
    "......KJTIIIIIITTTOKK.......KTIIIIIIIIIIIIITTTOOK..............",
    ".....KJIIIIIIIIITTTOOK.....KJTTIIIIIIIIIIITTTOOOJKKKKKK........",
    "....KJIIIIIIIIIIITTTOOK....KJTTIIIIIIIIIIITTOTOOJTTTTOJKK......",
    "....KTIIIIIIIIIIIITTOOK....KJOTTIIIIIIIIIOOOTOTIIIIIITTTOK.....",
    "...KJIIIIIIFFFFIIITTOOOK...KJOTTTIIIIIOOOTTTTIIIIJIIIITTTOK....",
    "...KTIIIIFFIIIIIIITOTOOK...KJOOTTTTIIITTTTTTIIIIJIIIIIITTTOK...",
    "..KJTIIIFIIIIIIIIIOTTOOK....KJIOTTTTTTTTTTTTIIIIJIIIIIIITTOOK..",
    "..KJTIIIIIIIIIIIOOTTTOOJK..KKJJIITTTTTTTTTJIIIIJIIIIIIIITTOOOK.",
    "..KJTTIIIIIIIIOOITTTOOOJKKKTTTTTTTTIIIITTTTTIIJIIIIIIIIITOTOOK.",
    "..KJOTTIIIIIIIIITTTTOOOJTTTTIIIIIIIIIIIIIIOITTJIIIIIIIIITOTOOJK",
    "..KJOTTTIIIIIITTTTTOOJTTTIIIIIIIIOIIJIIIIIOIIITTIIIIIIITOTTOOOK",
    "..KJOOTITTTTTTTTTTOOTIIITIIIIIIIIOIIJIIIIIOIIIITTIIIIIOOTTOOOOK",
    "...KOOJJIITTTTIIIOTIIIIITIIIIIIIIOIIJIIIIIOIIIITTIIIIOTTTTOOOJK",
    "...KJOOOJJIIIITJJIIIIIIITIIIIIIIOIIIJIIIIIOIIITTTIIITTTTTOOOOJK",
    "...KJOOOOOJJJJJOIIIIIIIIITIIIIIIOIIJIIIIIIOIITTTTITTTTTTOOOOOJK",
    "....KJOOOOOOOOOIIIIIIIIIITIIIIIIOIIJIIIIIIIOTTTTTOTTTTTOOOOOJJK",
    ".....KJJTTTTTTTTOIIIIIIIITIIIIIIOIIJIIIIIITOTTTTTOIIOOOOOOOOJK.",
    ".....KTIIIIIIIITTTOIOIIIITIIIIIIOIIIJIIITTTTOTTTOOJOIIOOOOOJJK.",
    "...KKIIIIIIIIIIJTTTOOIIIIITIIIIIIOIIJTTTTTTTOTTOOOOJOOOOOOJJK..",
    "..KJIIIIIIIIIIIJTTTOOIIIIIITTIIIIOTTTJTTTTTTTTOOOOOOJOOOJJJK...",
    "..KIIIIIIIIIIIIJTTTOOOIIIITTTTTTTOTTTJTTTTTTTOOOOOOOOJJJJJK....",
    ".KTIIIIIIIIIIIIIJTTOOOTTTTTTTTTTTTTTTTJTTTTOOOOOOJJJJJJJJK.....",
    "KJTIIIIIIIOIIIIIJTTOOOTTTTTTTTTTTTTTTTJTTOOOOOOOJJJJJJJKK......",
    "KOTIIIIIIIIOIIITJTTOOOOTTTTTTTTTTTTTTTTJJOOOOOOKKKKKKKK........",
    "KOTIIIIIIIIOIITTJTOOOOTOOTTTTTTTTTTTOOOOOJOOOOK................",
    "KOTIIIIIIIIIOTTTTJOOOOOOTOTTTTOOOOOOOOOOOOOOOK.................",
    "KOTTITTTTTTTOTTTOOJJOJOOOOOOOOOOOOOOOOOOOOOKK..................",
    "KOOTITTTTTTTTOTOOOOOJJOOOOOOOOOOOOOOOOOOOOJK...................",
    "KJOOOITTTTTTTOOOOOOOJJOOOOOOOOOOOOOOOOOTOOOK...................",
    "KJOOOOIIOOOOOOOOOOOJJKOOOOOOOOOOOOOOOTTOOOJK...................",
    ".KJOOOOOIIOOOOOOOOJJK.KKJOTOOOOOOOOTTTTOOOJK...................",
    ".KJJOOOOOOOOOOOOJJJJK..KJOOTTTTTTTTTTTOJJOJK...................",
    "..KJJJOOOOOOOOJJJJKK....KOOOTTTTTTTTTJJOOOJK...................",
    "...KJJJJJJJJJJJJJK......KJOJJJTTTTTJJOOOOJK....................",
    "....KKJJJJJJJJJKK........KJOOOJJJJJOOOOOOJK....................",
    "......KKKKKKKKK..........KJJOOOOOOOOOOOOJJK....................",
    "..........................KJJOOOOOOOOOJJJK.....................",
    "...........................KJJJOOOOOJJJJK......................",
    "............................KJJJJJJJJJJK.......................",
    ".............................KKJJJJJJKK........................",
    "...............................KKKKKK.........................."
  ] };
  const sprout = { x: 28, y: -2, rows: [
    "....KK.....",
    "..KKJJK....",
    ".KJJJPJK...",
    ".KJPPPJK...",
    ".KJPFFPJK..",
    ".KJPFPPJK..",
    ".KJFPPPPJK.",
    "KJPFPPPPJK.",
    "KJPPPPPPPJK",
    ".JPPPPPPPJ.",
    ".JJPPPPPJJ.",
    "...JJPPJJ..",
    ".....JJ...."
  ] };
  const bud = { x: 8, y: 5, rows: [
    ".......KK..",
    ".....KKJJK.",
    "...KKJJJPK.",
    "..KJJJPPPJK",
    "..KJPPPPPJK",
    ".KJJPPPPJJK",
    ".KJPPPPPJJK",
    "KJJPPPPPJK.",
    ".JPPPPPJJ..",
    "..JPPJJJJ..",
    "....JJJ...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const swell=pulse(t,4,9,10,16);
    paint(knob);
    paint(sprout,Math.round(swell),-Math.round(swell*2));
    paint(bud,0,-Math.round(2*pulse(t,15,20,21,26)));
    const gleams=[[5,31],[15,27],[22,24],[28,22],[37,21],[49,18]];
    gleams.forEach(([x,y],i)=>{
      const size=Math.round(1.6*pulse(t,5*i,5*i+4,5*i+5,5*i+10));
      if(size)line("F",x-1,y,x-1+size,y);
    });
    return canvas;
  };
})();
return ginger_iso;
},
function(){
const scallion_iso = (() => {
  // 長ねぎ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", S: "#82a79a", A: "#b8d0c4", C: "#dff3d7",
    W: "#fffef2", H: "#733828", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38", T: "#ea9647", I: "#ffdf9e"
  };
  const blade = { x: 18, y: -2, rows: [
    "...............LLLLLL.....",
    "..............VLVVVVLLL...",
    "..............ULLVUVVVLL..",
    ".............UUULLVUUVVLL.",
    ".............UUUULLVVUUVLL",
    "............UUUUUULLLVVVVL",
    "............UUUUUUUULLLLLL",
    "...........UULUUUUUUNNNV..",
    "...........ULLUUUUUUNNNV..",
    "..........UULUUUUUUNNNVV..",
    "..........ULLUUUUUUNNNV...",
    ".........ULLLUUUUUNNNNV...",
    ".........ULLLUUUUUNNNVV...",
    "........ULLLUUUUUNNNNV....",
    "........LLLLUUUUUNNNVV....",
    ".......ULLLLUUUUNNNNV.....",
    ".......LLLLUUUUUNNNVV.....",
    "......ULLLLUUUUNNNNV......",
    "......LLLLUUUUUNNNVV......",
    ".....LLLLLUUUUNNNNV.......",
    ".....LLLLUUUUUNNNV........",
    "....LLLLLUUUUNNNVV........",
    "...LLLLLUUUUUNNNV.........",
    "...LLLLLUUUUNNNVV.........",
    "..LLLLLUUUUUNNVV..........",
    "..ULLLLUUUUNNNV...........",
    ".VUULLUUUUUNNVV...........",
    ".UUUULUUUUNNVV............",
    "VNNUUUUUUUNNV.............",
    "..NNNNNUUNNVV.............",
    "....NNNNNNVV..............",
    "......NNNNVV..............",
    "........NVV..............."
  ] };
  const tube = { x: 23, y: 10, rows: [
    "..........................UNLNN......",
    "........................UULLVLLNN....",
    "......................UUULNNVVVLLN...",
    ".....................UULLLNNVVVVVLN..",
    "...................UULLLLLNNVVVVVVLN.",
    ".................UULLLLLLUUNNVVVVVLN.",
    "...............UUULLLLLLUUUNNVVVVVVLN",
    "..............UULLLLLLUUUUUUNNVVVVVNN",
    "............UULLLLLLLUUUUUUNNNNVVVVNN",
    "..........UULLLLLLLUUUUUUNNNNNNNNVVNN",
    ".........UULLLLLLLUUUUUNNNNNNVVVNNNN.",
    ".......UULLLLLLLUUUUUUNNNNNNVVV......",
    ".....UULLLLLLLLUUUUUNNNNNNVVVV.......",
    "...UULLLLLLLLUUUUUUNNNNNNVVV.........",
    ".VUULLLLLLLLUUUUUNNNNNNVVV...........",
    "VVVUULLLLLUUUUUUNNNNNVVV.............",
    "VVVNULLLLUUUUUNNNNNNVVV..............",
    ".VVVNULUUUUUNNNNNNVVV................",
    ".VVVNNNUUUUNNNNNVVV..................",
    "..VVVNNNUNNNNNNVVV...................",
    "..VVVNNNNNNNNVVV.....................",
    "..VVVVNNNNNNVV.......................",
    "...VVVNNNNVV.........................",
    "...VVVVNVV...........................",
    "....VVVV.............................",
    "....VV..............................."
  ] };
  const stalk = { x: -4, y: 16, rows: [
    "..............................L.................",
    "............................SLL.................",
    "...........................LLLS.................",
    "..........................LLLLSSS.LL.......LL...",
    "........................KLLLLLSSLLLL....LLLL....",
    ".......................KSLLLLWLLLLLL.LLLLLLUU...",
    "......................KSLLLLLLLLLLLLLLLUUUUU.UUL",
    ".....................KSCLLLLLLLLLLLLUUUUUUUUUUL.",
    ".....................KCLLLLLLLLLLLLUUUUUUUUUUL..",
    "....................KSWLLLLLLLLLLLUUUUUUUUUUL...",
    "...................KSCLLLCLWLLLLLUUUUUUUUUUL....",
    "..................KSCWLLCCWLLLLLUUUUUUUUUUL.....",
    "..................KCWLLWCWWLLLLUUUUUULUUUL......",
    ".................KCWWWWCCWLLLLUUULLLLUUULSK.....",
    "................KSWWWWCCWWLLWWCLLLCLLUULSSK.....",
    "...............KSWWWWWCWWLWWWCLLLCLLULLSSK......",
    "...............KCWWWWCWWWWWWCCLLCALLLSSSK.......",
    "..............KCWWWWWWWWWWWCCLCCALLLSSSK........",
    ".............KSWWWWWWWWWWWACCCCCLLLSSSK.........",
    "............KSWWWWWWWWWWWACCCCCALSSSSK..........",
    "............KWWWWWWWWWWWACCCCCALSSSSK...........",
    "...........KWWWWWWWWWWWACCCCCASSSSSK............",
    "..........KCWWWWWWWWWWACCCCCAASSSSK.............",
    ".........KSWWWWWWWWWWACCCCCAASSSSK..............",
    ".........KWWWWWWWWWWACCCCCAASSSSK...............",
    "........KWWWWWWWWWWWWCCCCAASSSSK................",
    ".......KWWWWWWWWWWWWCCCCAASSSSK.................",
    "......KWWWWWWWWWWWWCCCCAASSSSSK.................",
    "......KWWWWWWWWWWWCCCCAAASSSSK..................",
    "....KKWWWWWWWWWWWCCCCAAASSSSK...................",
    "...KIHHHWWWWWWWWCCCCAAASSSSK....................",
    "...KHHHHHHWWWWWCCCCCAASSSSK.....................",
    "...KHTHIHHHHWWWCCCCAASSSSK......................",
    "..KHITHHHHHHHWCCCCAASSSSK.......................",
    ".KHITKWHTHIHHHCCCAASSSSK........................",
    ".KHTHKHITHHIHHHCAAASSSK.........................",
    "KHTHKHITKHHHTHIHAASSSK..........................",
    "KHHHKHTHKSHITHHTHSSSK...........................",
    ".KHKHTHKKHITSHITHSSK............................",
    "..KKHHHKKHTHHITSSSK.............................",
    "....KHKKHTHKHTHKKK..............................",
    ".....K.KHHHHTHK.................................",
    "........KHKHHHK.................................",
    ".........K.KHK..................................",
    "............K..................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const phase=t*Math.PI/28;
    function leaf(part,across){
      const rows=[];
      each(part,(x,y,color)=>{
        const p=across?x:y+6;
        const d=across?y+Math.round(Math.max(0,x-30)*.14*Math.sin(phase-.9)):
                        x+Math.round(Math.max(0,23-y)*.16*Math.sin(phase));
        const row=rows[p]||(rows[p]={lo:d,hi:d,inks:[]});
        row.lo=Math.min(row.lo,d);
        row.hi=Math.max(row.hi,d);
        row.inks[d]=color;
      });
      const eased=(a,b,c)=>Math.round((a+2*b+c)/4);
      for(const edge of [true,false])rows.forEach(({lo,hi,inks},p)=>{
        const before=rows[p-1],after=rows[p+1];
        let left=lo,right=hi;
        if(before&&after){
          left=eased(before.lo,lo,after.lo);
          right=eased(before.hi,hi,after.hi);
        }
        for(let d=left;d<=right;d++){
          const x=across?p:d,y=across?d:p-6;
          if(edge)disc("K",x,y,1);
          else dot(x,y,inks[Math.max(lo,Math.min(hi,d))]||"N");
        }
      });
    }
    leaf(blade,false);
    leaf(tube,true);
    paint(stalk);
    return canvas;
  };
})();
return scallion_iso;
}
]);
