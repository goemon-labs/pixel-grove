window.pixelBatch("1361-iso",[
function(){
const badger_iso = (() => {
  // アナグマ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211725", D: "#30263a", B: "#514956", S: "#827883",
    A: "#ada7a8", C: "#efe5d7", W: "#fffefa", P: "#fc9373",
    I: "#ffde9b", J: "#a95c31"
  };
  const body = { x: -1, y: 0, rows: [
    "..................KKKKKKKKK...............................",
    "...............KKKAAAAAAASSKKK............................",
    ".............KKAAAAAAAASSSSSSSKKKK........................",
    "............KAAAAAASAAAAAAAAAAASSSKK......................",
    "...........KAAASSSAAACCCCCCCAAAAASSSK.....................",
    "..........KAASSSAAACCCCCCCCCCCAAAAASSKK...................",
    ".........KAASSAAAACCCCCCCCCCCCCCAAAAASSK..................",
    "........KAAASAAACCCCCCCCCCAAAAAAAAAAAAASKK................",
    ".......KAAASSAACCCAAAACCAAAAAAAAAAAAAAAASSK...............",
    ".......KAASSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSKK.............",
    "......KAASSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSK............",
    "......KAASSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSK...........",
    ".....KSASSSAAAAAAAAAAAAAAAAAAAAAAAASSAAAAASSSSK...........",
    "...KKKAASSSAAAAAAAAAAAAASSSAAAAAAAASSSSSSAASSSK...........",
    "..KBBKAASSAAAAASSAAAAASSSSSSSAAAAASSSSSSSSSSSSBK..........",
    ".KBBBKSASSAASBSSSSAASSSSSSSSSSSSAAASSSSSSSSSSSBK..........",
    "KBBBAKSASSSSBSSSSSSSSSSSSSSSSSSSSSSASSSSSSSSSSBBK.........",
    "KBBSSKSASSSSBSSSSSSSSSSSSSSSSSSSSSSSASSSSSSSSSBBBK........",
    "KBBSSKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBK.......",
    ".KBBSKSSKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBK.......",
    ".KBBSKSKDDSSSSSSSSDSSSBSSSSSSSSSSSSSSSSSSSSSSSBBBBK.......",
    ".KBBBBKKDBSSSSSSBBSDSSSBSSSSSSSSSSSSSSSSSSSSSSBBBBBK......",
    "..KBBBKKBSSSSSSSBBBBDSSSBSSSSSSSSSSSSSSSSSSSBBBBBBBK......",
    "...KKBBKBBSSSSSBBBBBDSSSSBBSSSSSSSSSSSSSSSBBBBBBBBBK......",
    ".....KKKBBBBSSBBBBBBDDBSSSSBBBSSSSSSSSSBBBBBBDDBBBBK......",
    ".......KDBBBBBBBBBBBDDDDDDDSSSSSSSSSBBBBBBDDDDDBBBBK......",
    ".......KDBBBBBBBBBBBDDDDDDDDDDDSSSBBBBDDDDDDDDDBBBBK......",
    ".......KDBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBBK......",
    ".......KDDBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBK.......",
    ".......KDDBBBBBBBBKDDDDDDDDDDBDDDDDDDDDDDDDDDDDBBBK.......",
    ".......KDDBBBBBBDDKDDDDDDDDDKBDDDDDDDDDDDDDDDDBBBK........",
    ".......KDDBBBBBBKDDKDDDDDDDKDDBKDDDDDDDDDDDDDDBBKK........",
    "........KDBBBKBBBKBDKDDDDDDKDDBDKKKDDDDDDDDDDDBKDK........",
    "........KDDBBBKBBKDDDKDDDDDKDBDBDDDKKDDDDDDDDDKDDK........",
    ".........KDDDBCCDDKDCCKDDDDKDBBBBDDDDKDDDDDDDDKDDK........",
    ".........KDDDDDKCCCDKKCKDDDKDSBBBBBBDKDDDDDDKKDDDDK.......",
    "..........KDDDDDDDDCKDKAKKKKDBSBBBDDDKDDDKKKDDDDDDK.......",
    "...........KKKKKKKKKDDDDKAAKDBSBBBDDDKKKKDDDDDDDDDK.......",
    "...................KDDDDDDDKDDBSBBDDDDKKDDBDDDDDDDK.......",
    "....................KKKKKKKKDDBSSBBDDDKKDDDBDDDDKDDK......",
    "...........................KDDBBBSSDDDK.KDDDBKDDDKDDK.....",
    "...........................KDDBBBBBDDDK.KDDDDDKDDKDDDK....",
    "...........................KDDBBBBBBKDDK.KDDDDAADDKDAAK...",
    "............................KDBBBKBBBKBDKKDDDDDKAAADKKAK..",
    "............................KDDBBBKBBKDDDKKDDDDDSADAKKSAK.",
    ".............................KDDDBCCDDKDCCKKKKKKKKASAKKKAK",
    ".............................KDDDDDKCCCDKKCK......KKKAK.K.",
    "..............................KDDDDDSCDCKKSCK........K....",
    "...............................KKKKKKKCSCKKKCK............",
    "......................................KKKCK.K.............",
    ".........................................K................"
  ] };
  const head = { x: 21, y: 1, rows: [
    "..........................KKK.............",
    "........................KKCCAKK...........",
    ".......................KCCCCCAAK..........",
    "......KKKKKKK.........KCCCCCCAAAK.........",
    ".....KDDDDDDDK.....KKKCCCCDDDAAABK........",
    "....KDCWWWCCADKKKKKAAAAADDDDDDDABDK.......",
    "...KDWWWWWWCCADAACCCCAAAAAASDDDABDK.......",
    "..KDWWWWWWWCCCADCCCCBBCCBAAASSDDBDK.......",
    ".KDWWWWDDDDDCCAADBBBCCWWCCDAASSDBDK.......",
    "KDCWWWDDDDDDDCAASDCCWWWWWWCDDASSDDK.......",
    "KDCWWDDDBBBBBDAASDWWWWWWWWWWDDDSSK........",
    "KDCWDDDBBBBBBBDSSDWWWWWWWWWWWDDDDBK.......",
    "KDCCDDDBBBBBBBDSSDWWWWWWWWWWWDDDDDBK......",
    "KDCCDDDBBBBBBBDSBDDDWWWWWWWWWWDDDDBK......",
    "KDACDDDBBBBBBBDSBDBDDDDWWWWWWWWDDDDBK.....",
    "KDAADDDBBBBBBBDBBDBBBBDDWWWWWWWWDDDBK.....",
    ".KDAADDDBBBBBDBBDBBBBBBBDWWWWWWWDDDDDK....",
    "..KDSADDDDDDDBBDBBBBBBBBBDDWWWWWWDDDDK....",
    "...KDSSDDDDDBBDBBBBBBBBBBBDDWWWWWWDDDK....",
    "....KDBBBSSBBDBBBBBBBBBBBBBDDWWWWWDDDK....",
    ".....KDDDDDSSBBBBBBBBBBBBBBBDWWWWWWDDK....",
    ".....KAACDDSDDBBBBBBBBBBBBBBBDWWWWWDDBK...",
    ".....KAACDDDDDBBBBBBBBBBBBBBBBWWWWWWDDK...",
    ".....KSACDDDDDDDBBBBBBBBBBBBBBDWWWWWDDK...",
    ".....KSACDDDDDDDDDDDBBBBBBBBBBBDWWWWDDKK..",
    ".....KSSACCDDDDDDDDDDDDDBBBBBBBDDWKKKKKKK.",
    ".....KSSSCCCCWDDDPPPPPDDDDDDDDDDDKKAAAKKKK",
    "......KSSCCCCCWWWPPPPPDDDDDDDDDDDKKSSKKKKK",
    "......KSSCCCCCCWWWWWWWWWWWWDDDDDDKKKKKKKKK",
    ".......KSSCCCCCCWWWWWWWWWWWWDDDDDDKKKKKKBK",
    ".......KBBBBCCCCCCWWWWWWWWWWWDDDDDDKKKKCK.",
    "........KBBBBBCCCCCCWWWWWWWWDWWDDDDDDWCBK.",
    ".........KBBBBBBCCCCCCWWWWWWWDDDDDDWWCCBK.",
    "..........KBBBBBBBBCCCCCWWWWWWWWWWWCCCBK..",
    "...........KDBBBBBBBBBCCCCCCCCCCCCCCBBBK..",
    "............KDDBBBBBBBBBBCCCCCCCCCBBBKK...",
    ".............KKDDDBBBBBBBBBBBBBBBBBKK.....",
    "...............KKKKDDDBBBBBBBBBBBKK.......",
    "...................KKKKKKKKBBBBKK.........",
    "...........................KKKK..........."
  ] };
  const eye = { x: 42, y: 19, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJIIJK",
    ".KKKK."
  ] };
  const closed = { x: 41, y: 23, rows: [
    "KK....KK",
    "KKKKKKKK",
    "..KKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 64;
    paint(body);
    const sniff=pulse(t,3,12,15,21)+.72*pulse(t,23,27,29,35)+.36*pulse(t,45,49,50,56);
    const blink=pulse(t,12,14,15,18)+pulse(t,39,40,41,43);
    for(const part of [head,blink>.5?closed:eye]){
      each(part,(x,y,c)=>dot(x,y-2+Math.round(sniff*(x-30)*.16),c));
    }
    return canvas;
  };
})();
return badger_iso;
},
function(){
const hyena_iso = (() => {
  // ハイエナ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291826", D: "#433244", B: "#605365", S: "#90849c",
    W: "#fffef8", R: "#f43c49", P: "#ff956e", O: "#c47534",
    H: "#633021", T: "#eea44e", I: "#ffdf97", J: "#9b4924",
    j: "#512629"
  };
  const tail = { x: 1, y: 20, rows: [
    "...........KKK...",
    ".......KKKKHHHK..",
    "......KHHHHHHHK..",
    "....KKHHHHHHHHHK.",
    "...KHHHHDDHHHHHK.",
    "..KHHDDBDDHHHHHHK",
    "..KDDBBBDDHHHHHHK",
    ".KHDBBBBBDDHHHHK.",
    ".KHDBBBBBDDHHHK..",
    ".KDBBBBBBDDHHK...",
    "KHDBBBBBDDDHK....",
    "KHBBBBBBDDKHK....",
    "KHBDDBBDDDKHK....",
    "KDDDDBDDDHKK.....",
    "KDDDDDDDDKHK.....",
    "KHDDDDDDHKHK.....",
    "KHHDDDDHKHK......",
    "KHHKDHHKHK.......",
    "KHKKHHKKK........",
    ".K..KHK..........",
    ".....K..........."
  ] };
  const body = { x: 7, y: 6, rows: [
    ".........................K...................",
    "........................KDK.....KK...........",
    ".......................KDDDK.KKKDDK..........",
    "...............D..KK..KDDDDKKDDDDDDK.........",
    "...............DDDDDKDDDBBDDDDDDDDDK.........",
    "..............DDDDDDDDBDBBBBBDDDDDDDK........",
    "..............DBDDDDBBBDBBBBBBBDDDDDDK.......",
    "..........DDDDDBBDBBBBDDBBBBBBBDDDDDDDK......",
    "...........DDDBBBBBBBBDDBBBBBBDDDDDDDDK......",
    "...........DDBBBBBBBBDDBBBBBBBDDDDDDDDDK.....",
    "..........DDBBBBBBBBBDDHHHHHHDDDDDDDDDDK.....",
    "........KDDBBBDDDBBBDDDHTTTJHHHHHHHDDDDK.....",
    "......KKDDBBDDDDDDDDDDDTTTTTTTTHHHHHDDDK.....",
    ".....KDDDDDHHDDDDDJJTTTTTTTTTTTTTHHHDDDK.....",
    "....KDDDJTTTTJDDJJjjjTTTTTTTTTTTTJJHHDDDK....",
    "....KDHJTTTTTTTTTjjjjjTTTTTTTTTTJJJHHDDDK....",
    "...KHHJOOOTTTTOTTTjjjTTTTTTTTTTTJJJHHHDDK....",
    "..KHHTjjjOOOOjjjOTTTTTTTTTTOTTTTJJJHHHDDK....",
    ".KHHTjjjjjOOOOOOOOOTTTTOOOOOOTTTJJJHHHHDK....",
    ".KHOTTjjjTOOOJOOOOOOOOOOOOOOOTTJJJJHHHHDK....",
    "..KTTTTTTOOOOOjjjOOOOjjjOOOOOOTJJJJHHHHHK....",
    "..OTTTTTTOjjjOHOOOOOjjjjjOOOOOOJJJJHHHHHK....",
    "..OOTTTTOjjjjjHOOOOOOjjjOOOOOOOOJJJJHHHDKK...",
    ".KOOOOOOOOjjjJHOjjjOOOOOOOOOOOOOJJJJHHHDDK...",
    "KHOOOOOOOOOOJJHjjjjjOOOOOOOOOOOOOJJJHHHDDK...",
    "KHOOOOOOOOOOJHHOjjjOOjjjOOOOOOOOOJJJHHDDDK...",
    ".KHOOOjjjOOJJHOOOOOOKOOOjjjOOOOOJJJJHHDDDK...",
    ".KHJOOOOOJJJHHIIOOOKHOTjjjjjOOOOJJJJHHDDDK...",
    ".KHOJJJJJJJHHIIIIIIKHOTOjjjOOOOOJJJJHDDDKK...",
    ".KHOjHJJHHHHJJJIIIHKHOTOOOOOOOOOJJJJHDDKHK...",
    "..KOOOOHHHKHHHJJIIIHHOTOOOOOOOOJJJJHDDKHK....",
    "..KHjjjOHHKHHHHHHHJIHOOjjjOOOOOJJHHHDDKHK....",
    "..KDDDOOOHHKKKKHHHHHHOOTOOOOOOOHHHHHDKJHK....",
    "..KDDDDDDHHK..KKKKKHKHOTOOOOOOKHHHHDKJHHK....",
    "..KBBDDDDDHHKKDDDDDKKHOTOjjjOOKHHHHKjJHHK....",
    "..KBBBBDDDDHHKDDDDDDKHOTOOOOOKHHDDKJJJHHK....",
    ".KDBBBBBBDDDDKDDDDDDKHOOOOOOOKKKKKJJJJHHK....",
    ".KDBBBBBBBDKDDKDDDDDKHOjjOOOHK..KDDDJJJHHK...",
    ".KDDDDDDKDDKDDKKKKDDDKOjjjOHHK..KDDDDDDHHK...",
    ".KDDDDDDKDDDDK....KKKKOjjjOHHK..KDDDDDDDHHK..",
    "..KKKKDDDDDKK........KOOOOOHHK..KDDDDDDDDHHK.",
    "......KKKKK..........KHOOOOHHK.KDDDDDDDDDDDK.",
    ".....................KDDDOOOHHKKDDDDDDDDDKDDK",
    ".....................KDDDDDDHHKKDDDDDDKDDKDDK",
    ".....................KBBDDDDDHHKDDDDDDKDDDDK.",
    ".....................KBBBBDDDDHHKKKKDDDDDKK..",
    "....................KDBBBBBBDDDDK...KKKKK....",
    "....................KDBBBBBBBDKDDK...........",
    "....................KDDDDDDKDDKDDK...........",
    "....................KDDDDDDKDDDDK............",
    ".....................KKKKDDDDDKK.............",
    ".........................KKKKK..............."
  ] };
  const ear = { x: 40, y: 0, rows: [
    ".......KKK.......",
    ".....KKOOOKK.....",
    "....KTTTTOOOK....",
    "...KTTTTTTOOOK...",
    "..KTTTTDDDOOOOK..",
    ".KOTTTDDDDDOOOJK.",
    ".KTTTDDDDDDDOOJK.",
    "KOTTDDDBBBDDDOJHK",
    "KOTTDDBBBBBDDOJJK",
    "KOOTDBBBBBBBDOJHK",
    "KOOODBBBBBBBDOJHK",
    "KOOODBBBBBBBDJJHK",
    "KOOODBBBBBBBDJJHK",
    "KOOODBBBBBBBDJHHK",
    ".KOOODBBBBBDJHHK.",
    ".KJOOODBBBDJHHHK.",
    "..KJJOODDDJHHHK..",
    "...KJJJJJJHHHK...",
    "....KHHHHHHHK....",
    ".....KKHHHKK.....",
    ".......KKK......."
  ] };
  const jaw = { x: 40, y: 26, rows: [
    ".KKKKKKKK..........",
    "KDDDDDDDDKKKKKKKKK.",
    "KDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDK",
    "KDDDDRRRRRRRRRRRRDK",
    ".KDDDDRRRRRRRRRRRDK",
    ".KDDDDRRRRRRRRRRDDK",
    ".KDDDDDRRPPPPPRRDDK",
    ".KDDDDDRRRRRRRRDDK.",
    ".KDDDDDDDRRRRDDDDK.",
    "..KDDDDDDDDDDDDDK..",
    "...KKDDDDDDDDDDK...",
    ".....KKDDDDDKKK....",
    ".......KKKKK......."
  ] };
  const head = { x: 26, y: 7, rows: [
    "..............KKKKKKK...............",
    "...........KKKTTTTTTOKKK............",
    ".........KKTTIIITTTTTTOOKK..........",
    "........KTIIIHHIITTTTTTOOOK.........",
    ".......KTIIHHHTTTIITTTTOOOOK........",
    "......KTIHOOTTIIIIIIITTTOOOOK.......",
    ".....KTHHOOTIIIIIIIIIIITTOOOJK......",
    "....KHHHOOOIIIIIIIIIIIIIITOOOK......",
    "...KHHHOOOIIIIIIIIIIIIIIIITOOJK.....",
    "...KHHOOOTIIIIIIIIIIIIIIIITTOJK.....",
    "..KHHHOOTIIIIIIIIIITTTTIIIITOJJK....",
    "..KHHOOOIIIIIIIIITTTTTTTTTTTTJJK....",
    ".KHHOOOTTTTIIIITTTTTTTTTTHTTTTJK....",
    ".KHOOOTTTTTTTTTTTTTTTTTTTTHTTTHK....",
    ".KOOOOTTTTTjTTTTTTTTTTTTTTTHDTHKKK..",
    ".KHOOOOTTTTjTTTTTTTTTTTTTTDDDDKKKKK.",
    ".KHOOOOTTTjTTTTTTTTTTTTTTDDDKKKKKKKK",
    "KHHHOOOTTTjTTTTTTTTTTTTTDDDDKKSSSKKK",
    "KHHHOOOOTjTTTTTTTTTTTTDDBBBBKKKKKKKK",
    "KHHHHOOOTjTTPPPPPIITTDDBBBBBKKKKKKKK",
    "KHHHHOOOjIIIPPPPPIIIIDBBBBBBBKKKKKDK",
    "KHHHOOOOIIIIIIIIIIIIDDBBDBBBBBKKKDDK",
    ".KKHOOOOIIIIIIIIIIIIDDBBBBBBBBBKBDDK",
    "...KOOOIIIIIIIIIIIIDDDDBBBDBBBBKDDDK",
    "..KOOOOHIIIIIIIIIIIDDDDDKKBBBBKKDDK.",
    "..KOOHHHHOIIIIIOOIIIDDDDDDKKKKDDDK..",
    "..KHHHHHHHOOIOOOHHHOODDDDDDDDDDDK...",
    "..KHHHKKHHHOOOOHHHHHHHHDDDDDDDDK....",
    "...KKK..KHHHOHHHHHKKKHHHHHKKKKK.....",
    "........KHHHHKHHHK...KKKKK..........",
    ".........KHKK.KHK...................",
    "..........K....K...................."
  ] };
  const nearEar = { x: 20, y: 1, rows: [
    "........KKK........",
    ".....KKKTTTKKK.....",
    "....KTIIIIITTOK....",
    "...KTIIIIITTTTOK...",
    "..KTIIIIDDDDDTTOK..",
    "..KIIIDDDDDDDDDOK..",
    ".KTIIDDDDBBBDDDDJK.",
    ".KTIIDDBBBBBBBJDJK.",
    ".KIIIDBBBBBBJJJDJK.",
    "KTITDDBBBBJJJJJDDHK",
    "KTTTDDBBBJJJJJJDDHK",
    "KTTTDDBBBJJJJJJDDHK",
    ".KTTTDBBJJJJJJJDHK.",
    ".KTTTDBBJJJJJJJDHK.",
    ".KOTTDBJJJJJJJJDHK.",
    "..KOOTDBJJJJJJDHK..",
    "..KJOOTODJJJJHHHK..",
    "...KJJJTTJJJHHHK...",
    "....KHHJJTTTTTTK...",
    ".....KKKHHHKKKK....",
    "........KKK........"
  ] };
  const eye = { x: 41, y: 17, rows: [
    "...HH..",
    "HHH....",
    "...KKK.",
    "..KKWWK",
    "..KKWWK",
    "..KKKKK",
    "..KJJJK",
    "...KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wag=Math.sin(t*Math.PI/18);
    const open=pulse(t,6,11,18,23)+pulse(t,25,29,32,37);
    const perk=pulse(t,15,19,20,25)+pulse(t,48,51,54,60);
    bend(tail,(j,y)=>(y-24)*wag*.18,Math.round(wag));
    paint(body);
    paint(ear,Math.round(perk));
    paint(jaw,-Math.round(open),Math.round(2*open));
    paint(head,1,-1);
    bend(nearEar,(j,y)=>-.22*perk*(18-y),Math.round(perk));
    const blink=pulse(t,40,42,43,45);
    if(blink>.75)stroke(43,23,47,23,2,"K");
    else stretch(eye,45,23,1,1-blink);
    return canvas;
  };
})();
return hyena_iso;
},
function(){
const flyingsquirrel_iso = (() => {
  // モモンガ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", S: "#90849c", W: "#fffef8", P: "#ff956e",
    O: "#bc6234", H: "#6b2d24", p: "#ffac92", T: "#ef9854",
    F: "#fff1d1", I: "#ffd29a", J: "#913d22"
  };
  const tail = { x: -1, y: 2, rows: [
    "....KKKKK.......................",
    "...KHHHHHKK.....................",
    "....KHHHHHHKK...................",
    "..KKKHJJHHHHHKK.................",
    ".KHHHJJJJJHHHHHK................",
    ".KHHJJJOOTJJHHHHK...............",
    ".KHJJJOOTTTJJJHHHK..............",
    ".KHJJJTTTIITTJJHHK..............",
    "KHHJJTTIITTITTOJHHK.............",
    "KHHJOTTITTTTIITOJHHK............",
    "KHJJOTITTTTTTTITOHHHK...........",
    "KHJJJOITTTTTTTTTTOHHK...........",
    "KHJJJOTTTTTTTTTTTTOHHK..........",
    ".KJJJJTTTTTTTTJTTTOOHHKK........",
    ".KHJTJTTTTTTTOOJTTTOOJHHK.......",
    ".KHJJTJOTTTTTTOOJTTTOOJHHK......",
    ".KHHJJTOOOOOTTTOOJJTTOOJJHK.....",
    "..KHJJJIOOOOOOOOOOOJOOOOJJHKK...",
    "..KHHJJJIIOOOOOOOOOOJJJJJJJJHK..",
    "...KHJJJJTIIOOOOOOOOOOOOJJJJJHK.",
    "....KHJJJJJTTOOOOOOOOOOOJJJJJHHK",
    "....KHHHJJJJJTTOOOOOOOOJJJJJJHHK",
    ".....KHHHJJJJJJTTOOOOOOJJJJJJHHK",
    "......KHHHJJJJJJJJJJOOJJJJJJJHHK",
    ".......KHHHHJJJJJJJJJJJJJJJJHHHK",
    "........KKHHHHHJJJJJJJJJJJHHHKK.",
    "..........KKHHHHHHHHJJJJHHHKK...",
    "............KHHHHHHHHHHHHKK.....",
    "...........KHHHHHHKKKKKKK.......",
    "............KKKKKK.............."
  ] };
  const back = { x: 10, y: -7, rows: [
    "....KKKKK...........................................",
    "...KIIIOOK..........................................",
    "..KIIIIJIOK.........................................",
    ".KIIJIIJIIIK........................................",
    "KOIIJIIJIIIHK.......................................",
    "KOIIJIIIIIIHK.......................................",
    "KOOOIIIIIJJHK.......................................",
    ".KOOOOOJJJHK...............................KKKKK....",
    "..KJJJJJHHKK..............................KIIIOOK...",
    "...KHHHHHKHHK............................KIIIIJIOK..",
    "...KKKKKKHHHHK..........................KIIJIIJIIIK.",
    "..KOOOOHHHHHHHK........................KOIIJIIJIIIHK",
    "..KOOOTOOOOHHHHKK......................KOIIJIIIIIIHK",
    "...KJOTTTOOOHHHHHK.....................KOOOIIIIIJJHK",
    "...KOJOTTTOOOOHHHHK...................KKKOOOOOJJJHK.",
    "...KOJOTTTTTOOOHHHHK................KKHHOKJJJJJHHK..",
    "....KOJTITTTTOOOHHHHK.............KKHHOOOOKHHHHHKK..",
    "....KOJOTITTTTTOOHHHHKKKKK......KKHHOOOOOOTKKKKKHK..",
    "....KOOJTTITTTTTOOOHHHHHHHKKKKKKHHOOOOOOTTJTOOHHK...",
    "....KOOJTTTITTTTTTOOHHHHHHHHHHHHOOOOOOTTTTJTOOOHK...",
    ".....KOOJTTITTTTTTTTOOOOOOOOOOOOOOOTTTTTTJTOOOOHK...",
    ".....KOOJTTTITTTTTTTTTOOOOOOOOOOOTTTTTTTJTTOOOHHK...",
    ".....KOOOJTTTITTTTTTTTTTTTTTTTTTTTTTTTTJTTTOOOHK....",
    ".....KHOOJTTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHHK....",
    "....KHHOOOJTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHHK....",
    "....KHHOOOJTTTITTTTTTTTTTTTTTTTTTTTTTTTTTTOOHHK.....",
    "....KHHHOTJTTIIIIITTTTTTTTTTTTTTTTTTTTTTTTOOHHK.....",
    "....KHHHOJIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTOHHK......",
    "...KHHIIIJIIIIIIFFFIIIIIIIITTTTTTTTTTTTTTTOHHK......",
    "...KHHIIIIIIFFFFFFFFFIIIIIIIIIIITTTTTTTTTOHHHK......",
    "...KHHIIIFFFWWWWWWWFFFFIIIIIIIIIIIIITTTTTOHHK.......",
    "..KHHHIIIFFFFFFFFFFWWWFFFIIIIIIIIIIIIIITTHHHK.......",
    "..KHHHHIIIFFFFFFFFFFFFWWFFFFIIIIIIIIIIIOOHHK........",
    "..KHHHTIIIFFFFFFFFFFFFFFFFFFFFIIIIIIIIOOHHHK........",
    "..KHHHTIIIFFFFFFFFFFFFFFFFFFFFFFIIIIIIOOHHK.........",
    ".KHHHHHIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIOHHHK.........",
    ".KHHHHHIIIIFFFFFFFFFFFFFFFFFFFFFFFIIIHHHHHK.........",
    "..KHHHHHIIIFFFFFFFFFFFFFFFFFFFFFFIIIIHHHHK..........",
    "...KKHHHHIIIFFFFFFFFFFFFFFFFFFFFFIIIIHHHHK..........",
    ".....KKHHHHIFFFFFFFFFFFFFFFFFFFFIIIIHHHHK...........",
    ".......KHHHHIIFFFFFFFFFFFFFFFFFFIIIIHHHHK...........",
    "........KKHHHIIIFFFFFFFFFFFFFFFIIIIHHHHK............",
    "..........KKHHHIIIFFFFFFFFFFFFFIIIIHHHHK............",
    "............KKHHHHIIIIFFFFFFFFIIIIIHHHK.............",
    "..............KHHHHHHHHHIIIFFFIIIIHKKK..............",
    "...............KKHHHHHHHHHHHHKIIIIK.................",
    ".................KKHHHHKKKKKK.KKKK..................",
    "...................KKKK............................."
  ] };
  const wing = { x: 4, y: 23, rows: [
    "...........KKKKKKK.........................................",
    "..........KHHHHHFFKK.......................................",
    ".........KHHJFFFFFFFKK.....................................",
    "........KHHJOOFFFFFFFFKK...................................",
    ".......KHHJOOTTFFFFFFFFFKK.................................",
    "......KHHJJOTTTTTFFFFFFFFFKKKKKKKKKKKKKKK..................",
    ".....KHHHJOOOTTTTTFFFFFFFFFFFFFFFFFFFFFFFK.................",
    "....KKKKKOOOOOTTITTFFFFFFFFFFFFFFFFFFFFFFFK........KK......",
    "...KIIIOOKOOOOOJTIITFFFFFFFFFFFFFFFFFFFFFFFK....KKKHHK.....",
    "..KIIIIJIOKJOOOOJTTIITFFFFFFFFFFFFFFFFFFFFFFKKKKHHHHHK.....",
    ".KIIJIIJIIIKJOOOOJOTTIIFFFFFFFFFFFFFFFFFFFFFFHHHHOKKKKK....",
    "KOIIJIIJIIIHKJJOOOJOTTTIIFFFFFFFFFFFFFFFFFFFFFOOOKIIIOOK...",
    "KOIIJIIIIIIHKJJJOOJOOOTTTIIITFFFFFFFFFFFFFFOOOOOKIIIIJIOK..",
    "KOOOIIIIIJJHKJJJJOOJOOOTTTTTIIIITFFFFFTTTTTTTOOKIIJIIJIIIK.",
    ".KOOOOOJJJHKHHHJJJOOJJOOOTTTTTTTIITTTTTTTTOOOOKOIIJIIJIIIHK",
    "..KJJJJJHHKHHHHHJJJOOOJJOOOOOOTTTTTTTTOOOOOOOJKOIIJIIIIIIHK",
    "...KHHHHHK.KKHHHHJJJOOOOJJOOOOOOOOOOOOTTOOOJJJKOOOIIIIIJJHK",
    "....KKKKK....KKHHHJJJOOOOTTTOOOOOOTTTTOOJJJJJJJKOOOOOJJJHK.",
    "...............KHHHJJJJOOOOOTTTTTTOOJJJJJJJJJJHHKJJJJJHHK..",
    "................KHHHJJJJJJJOOOOOJJJJJJJJHHHHHHHHHKHHHHHK...",
    ".................KHHHJJJJJJJJJJJJJJJHHHHHHHHKKKKK.KKKKK....",
    "..................KKHHJJJJJJJJJJJJHHHHKKKKKK...............",
    "....................KHHHHHJJJJJJHHHHKK.....................",
    ".....................KHHHHHHHHHHHHKK.......................",
    "......................KKKKKHHHHHKK.........................",
    "...........................KKKKK..........................."
  ] };
  const head = { x: 20, y: 3, rows: [
    "........KKK................KKK............",
    "......KKHHHKK............KKTTTKK..........",
    "....KKHHIIIHHKK.........KTIIITTOK.........",
    "...KHHTTTIIIIHHK..KKKKKKKIIIIITOK.........",
    "..KHITTIITTIIOOHKKTTTTTTOIIIHHHOOK........",
    "..KHTIITJJJJJIOHTTTTTTTIIIOOOHHHOK........",
    ".KHTITJJJJJJJJJJHIIIIIIIIIIIOOOHJHK.......",
    ".KHTITJJJJPPPJJJHIIIIIIIIIIIIIOOHHK.......",
    "KHIITJJJPPPPPPPJHHIIIIIIIIIIIIIIOOK.......",
    "KHIITJJJPPPPPPPJHHIIIIIIIIIIIIIIIOOK......",
    "KHIIIJJPPPPPPPPPHHIIIIIIIIIIIIIIIIOJK.....",
    "KHOIIJJPPPPPPPPPHHIIIIITTTTIIIIIIIOOK.....",
    "KHOIIJJPPPPPPPPPHHIIIITTTTTTTOOOIIIOJK....",
    ".KHOOIJJPPPPPPPHHIIIFFFFFFIIIIIIOOOOJK....",
    ".KHOOOJJPPPOOOOOHIFFFFFFFFFFFFFFFIOOJJK...",
    "..KHJOOOJOOPPHHHIFFFFFFFFFFFFFFFFFIOJJK...",
    "..KHJJJJOJJHHHHHFFFFFFFFFFFFFFFFFFFFIJK...",
    "...KHHHJHHHHHHHFFFFFFFFFFFFFFFFFFFFFFIKK..",
    "....KOHHHHHHHFFFFFFFFFFFFFFFFFFFFFFFKKKKK.",
    "....KIIIHHHFFFFFFFFFFFFFFFFFFFFFFFWKKSSKKK",
    "....KIIIFFFFFFFFFFFFFFFFFFFFFFFFWWWKKKKKKK",
    "....KIFFFFFFFFFFFFWWWFFFFFFFFFWWWWWWKKKKK.",
    "....KIIFFFFFFFFWWWWWWWWWWFFFWWWWWWWWWHKWIK",
    "....KIIFFFFFppppppWWWWWWWWWWWWWWWWWWHWWWFK",
    "....KIIIFFWWppppppWWWWWWWWWWWHWWWWWHWHHFK.",
    "....KIIIFFFWWWWWWWWWWWWWWWWWWWHHHHHWWWWIK.",
    ".....KIIIFFFFWWWWWWWWWWWWWWWWWWWWWWWWWIK..",
    "......KIIFFFFFFWWWWWWWWWWWWWWWWWWWWWFIK...",
    "......KIIIFFFFFFFWWWWWWWWWWWWWWWWWFFIIK...",
    ".......KIIIIFFFFFFFFFFWWWWWWWWFFFFIIIK....",
    "........KIIIIIFFFFFFFFFFFFFFFFFFIIIKK.....",
    ".........KKIIIIIIFFFFFFFFFFFFFIIIKK.......",
    "...........KKKIIIIIIIIIIIIIIIIIKK.........",
    "..............KKKIIIIIIIKKKKKKK...........",
    ".................KKKKKKK.................."
  ] };
  const eye = { x: 37, y: 16, rows: [
    "...HKKKKKH...",
    "..KKKKKWWWK..",
    ".KKKKKWWWWWK.",
    "HKKKKKWWWWWKH",
    "KKKKKKWWWWWKK",
    "KKKKKKKWWWKKK",
    "KKWWKKKKKKKKK",
    "KKWWWKKKKKKKK",
    "HKKWWKKKKKKKH",
    "HKKKKKKKKKKKH",
    ".KJJKKKKKJJK.",
    "..JJJJJIIIJ..",
    "...HJJJJJH..."
  ] };
  const blink = { x: 38, y: 22, rows: [
    "..........KK",
    "KK......KKKK",
    "KKKK..KKKKK.",
    ".KKKKKKK....",
    "...KKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 19, 1, 1);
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
    const t = frame % 64;
    const phase=t*Math.PI/32, drift=Math.round(1.4*Math.cos(phase));
    const wink=pulse(t,17,19,21,23)+pulse(t,52,54,55,57);
    for(const part of [tail,back,wing]){
      each(part,(x,y,c)=>{
        const u=x*.86;
        const flap=part===tail?Math.max(0,20-u)*.27*Math.sin(phase-.08*u)
          :part===wing?2*Math.sin(phase*2-u*.14):Math.sin(phase+u*.12);
        dot(x,y+Math.round(flap)+drift,c);
      });
    }
    paint(head,0,drift);
    if(wink===1)paint(blink,0,drift);
    else stretch(eye,43,22,1,1-wink,0,drift);
    return canvas;
  };
})();
return flyingsquirrel_iso;
},
function(){
const raccoon_plain_iso = (() => {
  // アライグマ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#342a39", B: "#564653", S: "#96898a",
    A: "#bfb4a8", C: "#ffeccf", W: "#fffefa", p: "#ffbfa5",
    I: "#ffde9b", J: "#a95c31"
  };
  const tail0 = { x: -1, y: 14, rows: [
    ".......KK.......................",
    "....KKKAAKKKKKKKKK..............",
    "..KKBBBCCCBBBBCAABKKKKKKKKKK....",
    ".KDBBBBCCCBBBBCCCCBBBBBBDDDDK...",
    ".KDBBBBCCCCBBBCCCCBBBBBBBDDDDK..",
    "KDDBBBBCCCCBBBBCCCBBBBBBBDDDDDK.",
    "KDDDBBBBACCBBBBCCCCBBBBBDDDDDDK.",
    "KDDDDBBBAACBBBBCCCCBBBBBDDDDDDDK",
    "KDDDDDBBAAABBBBCAAABBBBDDDDDDDDK",
    "KDDDDDDAAAABBBBAAAABBBDDDDDDDDDK",
    ".KDDDDDAAAABBBBAAAABDDDDDDDDDDK.",
    ".KDDDDDAAAADBBBAAAADDDDDDDDDDDK.",
    "..KDDDDSAAADDDDAAAADDDDDDDDDDK..",
    "...KDDSSSSADDDDAAAADDDDDDDDDDK..",
    "....KDSSSSDDDDDAASSDDDDDDDDDK...",
    "....KBBSSSDDDDSSSSDDDDDDDDDK....",
    ".....KBBBDDDDDSSSSDDDDDDDDDK....",
    "......KBDDDDDSSSSDDDDDDDDDK.....",
    ".......KKDDDDBBSSDDDDDDDDK......",
    ".........KDDBBBBDDDDDDDKK.......",
    "..........KKBBBBDDDDDDK.........",
    "............KKBDDDDKKK..........",
    "..............KKKKK............."
  ] };
  const tail1 = { x: -1, y: 12, rows: [
    ".......KK.......................",
    "....KKKBAKKKKK..................",
    "...KBBBBCCCBBBKKKKK.............",
    "..KDBBBBCCCBBBBCCABKKKKKKK......",
    ".KDDBBBBCCCBBBBCCCBBBBBBDDKKK...",
    ".KDDBBBBCCCBBBBCCCCBBBBBBDDDDK..",
    "KDDDDBBBACCBBBBCCCCBBBBBBDDDDDK.",
    "KDDDDDBBAACCBBBCCCCBBBBBBDDDDDK.",
    ".KDDDDDBAAAABBBCCCCBBBBBDDDDDDDK",
    ".KDDDDDDAAABBBBAAAABBBBDDDDDDDDK",
    ".KDDDDDAAAABBBBAAAABBBDDDDDDDDDK",
    "..KDDDDAAAABBBBAAAABBDDDDDDDDDDK",
    "..KDDDSSAAADDBBAAAADDDDDDDDDDDK.",
    "...KDDSSSSDDDDDAAAADDDDDDDDDDDK.",
    "...KDBSSSSDDDDAAAADDDDDDDDDDDK..",
    "....KBBSSDDDDDSSSSDDDDDDDDDDK...",
    ".....KBBSDDDDDSSSSDDDDDDDDDDK...",
    "......KBDDDDDSSSSDDDDDDDDDDK....",
    ".......KDDDDSSSSSDDDDDDDDDK.....",
    "........KDDBBBBBDDDDDDDDKK......",
    ".........KBBBBBDDDDDDDDK........",
    "..........KKBBDDDDDDDKK.........",
    "............KKKDDDKKK...........",
    "...............KKK.............."
  ] };
  const tail2 = { x: 0, y: 10, rows: [
    "......KK.......................",
    "...KKKBBKKKK...................",
    "..KDBBBBCCCBKKK................",
    ".KDDBBBBCCCBBBAKKK.............",
    ".KDDBBBBCCCBBBCCCAKKKKK........",
    "KDDDBBBBCCCBBBBCCCBBBBDKKK.....",
    "KDDDDBBBCCCBBBBCCCBBBBBBDDKK...",
    "KDDDDBBAACCBBBBCCCBBBBBBBDDDK..",
    "KDDDDDBAAAABBBBCCCBBBBBBBDDDDK.",
    "KDDDDDDAAAABBBBCCCBBBBBBDDDDDDK",
    ".KDDDDAAAAABBBBAAABBBBBDDDDDDDK",
    ".KDDDDAAAABBBBAAAABBBBDDDDDDDDK",
    ".KDDDSSAAADBBBAAAABBDDDDDDDDDDK",
    "..KDDSSSADDDDDAAAADDDDDDDDDDDDK",
    "..KDBSSSSDDDDDAAAADDDDDDDDDDDK.",
    "...KBBSSDDDDDAAAADDDDDDDDDDDDK.",
    "....KBBDDDDDDSSSSDDDDDDDDDDDK..",
    ".....KDDDDDDSSSSDDDDDDDDDDDK...",
    ".....KDDDDDSSSSSDDDDDDDDDDK....",
    "......KDDDBBSSSDDDDDDDDDDK.....",
    ".......KDBBBBBDDDDDDDDDDK......",
    "........KKBBBDDDDDDDDDKK.......",
    "..........KBDDDDDDDDKK.........",
    "...........KKKKDKKKK...........",
    "...............K..............."
  ] };
  const tail3 = { x: 1, y: 8, rows: [
    ".....KKK......................",
    "...KKBBBKKK...................",
    "..KDBBBBCCAKK.................",
    ".KDDBBBBCCCBBKK...............",
    "KDDDBBBBCCCBBBCKKK............",
    "KDDDBBBBCCCBBBCCCAKKK.........",
    "KDDDBBBACCCBBBCCCCBBBKKK......",
    "KDDDDBBAACCBBBCCCCBBBBBDKK....",
    "KDDDDDBAAACBBBCCCCBBBBBBDDKK..",
    "KDDDDDAAAABBBBCCCCBBBBBBBDDDK.",
    "KDDDDDAAAABBBBCCCCBBBBBBDDDDK.",
    "KDDDDAAAAABBBBAAAABBBBBDDDDDDK",
    ".KDDSSAAADBBBBAAAABBBBDDDDDDDK",
    ".KDSSSSAADDBBAAAABBBDDDDDDDDDK",
    "..KBSSSSDDDDDAAAADDDDDDDDDDDDK",
    "..KBBSSDDDDDAAAAADDDDDDDDDDDDK",
    "...KBBDDDDDDAAAADDDDDDDDDDDDK.",
    "...KBDDDDDDSSSSDDDDDDDDDDDDDK.",
    "....KDDDDDSSSSSDDDDDDDDDDDDK..",
    ".....KDDDSSSSSDDDDDDDDDDDDK...",
    "......KDBBBBSDDDDDDDDDDDKK....",
    ".......KBBBBDDDDDDDDDDDK......",
    "........KBBDDDDDDDDDDKK.......",
    ".........KKDDDDDDDDKK.........",
    "...........KKKKKKKK..........."
  ] };
  const tail4 = { x: 2, y: 6, rows: [
    ".....KK......................",
    "...KKDBKKK...................",
    "..KDBBBBAAKK.................",
    ".KDDBBBBCCCBKK...............",
    "KDDDBBBBCCCBBBKK.............",
    "KDDDBBBBCCCBBBCAK............",
    "KDDDBBBACCCBBBCCCKKK.........",
    "KDDDDBBACCCBBBCCCCBBKK.......",
    "KDDDDDBAACBBBBCCCCBBBBKK.....",
    "KDDDDDAAAABBBBCCCCBBBBBDKK...",
    "KDDDDAAAAABBBBCCCCBBBBBBDDK..",
    "KDDDDAAAABBBBBCCCBBBBBBBDDDK.",
    "KDDDSSAAABBBBAAAABBBBBBBDDDDK",
    ".KBSSSSADDBBBAAAABBBBBDDDDDDK",
    ".KBSSSSDDDDDAAAAABBBDDDDDDDDK",
    ".KBBSSDDDDDDAAAADDDDDDDDDDDDK",
    "..KBBDDDDDDAAAAADDDDDDDDDDDDK",
    "..KDDDDDDDSSAAADDDDDDDDDDDDDK",
    "...KDDDDDSSSSSDDDDDDDDDDDDDK.",
    "....KDDDSSSSSDDDDDDDDDDDDDK..",
    "....KDBBBSSSDDDDDDDDDDDDDK...",
    ".....KBBBBBDDDDDDDDDDDDDK....",
    "......KBBBDDDDDDDDDDDDKK.....",
    ".......KDDDDDDDDDDDDKK.......",
    "........KKDDDDDDDDKK.........",
    "..........KKKKKKKK..........."
  ] };
  const tail5 = { x: 2, y: 5, rows: [
    "....KKKKKKK...................",
    "...KDDBBBBAK..................",
    "..KDDBBBBBCCKK................",
    ".KDDDBBBBCCCCBK...............",
    ".KDDDBBBBCCCBBBKK.............",
    ".KDDDDBBBCCCBBBBAK............",
    ".KDDDDBBACCCBBBBCCKK..........",
    "KDDDDDBBAACCBBBCCCCBKK........",
    ".KDDDDDAAAABBBBCCCCBBBK.......",
    ".KDDDDAAAAABBBBCCCCBBBBKK.....",
    ".KDDDSAAAABBBBBCCCBBBBBBDK....",
    ".KDDSSAAAABBBBCCCCBBBBBBBDK...",
    ".KDSSSSAADBBBBAAAABBBBBBBDDK..",
    ".KBBSSSSDDDBBAAAABBBBBBBDDDDK.",
    "..KBSSSDDDDDDAAAABBBBBDDDDDDDK",
    "..KBBDDDDDDDAAAABBBDDDDDDDDDDK",
    "...KDDDDDDDAAAAADDDDDDDDDDDDDK",
    "...KDDDDDDSSSAADDDDDDDDDDDDDK.",
    "...KDDDDSSSSSSDDDDDDDDDDDDDDK.",
    "....KDBBBSSSSDDDDDDDDDDDDDDK..",
    ".....KBBBBSSDDDDDDDDDDDDDDK...",
    ".....KBBBBDDDDDDDDDDDDDDDK....",
    "......KBDDDDDDDDDDDDDDDKK.....",
    ".......KKDDDDDDDDDDDDKK.......",
    ".........KKDDDDDDDKKK.........",
    "...........KKKKKKK............"
  ] };
  const tail6 = { x: 4, y: 3, rows: [
    "....KKKKK...................",
    "...KDDBBBKK.................",
    "..KDDBBBBAAK................",
    ".KDDDBBBBCCCK...............",
    "KDDDDBBBBCCCBKK.............",
    "KDDDDBBBCCCCBBBK............",
    "KDDDDBBBCCCBBBBAK...........",
    "KDDDDDBAACCBBBBCAK..........",
    "KDDDDDAAACCBBBBCCCKK........",
    "KDDDDAAAAABBBBCCCCBBK.......",
    "KDDDAAAAAABBBBCCCCBBBK......",
    "KDDSSAAAABBBBCCCCBBBBBKK....",
    "KBSSSAAABBBBBCCCCBBBBBBDK...",
    "KBSSSSADDBBBAAAAABBBBBBBDK..",
    "KBBSSSDDDDBBAAAABBBBBBBDDDK.",
    ".KBSDDDDDDDAAAAABBBBBBDDDDDK",
    ".KDDDDDDDDAAAAABBBBBDDDDDDDK",
    ".KDDDDDDDSAAAADDDDDDDDDDDDDK",
    "..KDDDDSSSSSADDDDDDDDDDDDDDK",
    "..KDDBSSSSSSDDDDDDDDDDDDDDDK",
    "...KBBBSSSSDDDDDDDDDDDDDDDK.",
    "...KBBBBBDDDDDDDDDDDDDDDDK..",
    "....KBBDDDDDDDDDDDDDDDDDK...",
    ".....KDDDDDDDDDDDDDDDDDK....",
    "......KDDDDDDDDDDDDDKKK.....",
    ".......KKKDDDDDDDKKK........",
    "..........KKKKKKK..........."
  ] };
  const tail7 = { x: 5, y: 1, rows: [
    "......KK...................",
    "....KKDDKKK................",
    "...KDDBBBBBK...............",
    "..KDDDBBBBCAK..............",
    ".KDDDBBBBBCCCK.............",
    ".KDDDDBBBCCCCBK............",
    "KDDDDDBBBCCCBBBK...........",
    "KDDDDDBBACCCBBBCK..........",
    "KDDDDDBAACCBBBBCAK.........",
    "KDDDDDAAAACBBBBCCAK........",
    "KDDDDAAAAABBBBCCCCBK.......",
    "KDDSSAAAABBBBBCCCCBBK......",
    "KBSSSAAABBBBBCCCCBBBBK.....",
    "KBSSSSADBBBBBCCCCBBBBBKK...",
    "KBBSSSDDDBBBAAACCBBBBBBDK..",
    "KBBSDDDDDDBAAAAABBBBBBBDDK.",
    "KDDDDDDDDDAAAAABBBBBBBBDDK.",
    ".KDDDDDDDAAAAABBBBBBBDDDDDK",
    ".KDDDDDSSAAAADDDDDDDDDDDDDK",
    ".KDDDSSSSSSADDDDDDDDDDDDDDK",
    "..KBBBSSSSSDDDDDDDDDDDDDDDK",
    "..KBBBBSSDDDDDDDDDDDDDDDDDK",
    "...KBBBDDDDDDDDDDDDDDDDDDK.",
    "...KDDDDDDDDDDDDDDDDDDDDK..",
    "....KDDDDDDDDDDDDDDDDDDK...",
    ".....KKDDDDDDDDDDDDDDKK....",
    ".......KKDDDDDDDDDKKK......",
    ".........KKKKKKKKK........."
  ] };
  const body = { x: 15, y: 5, rows: [
    "..............KKKKKKK......................",
    "...........KKKAAAAAASKKK...................",
    ".........KKAAASAASSAAASSKK.................",
    ".......KKAAASAAAAAAAASSSSSKK...............",
    "......KAAASAAAACCCAAAAAASSSSK..............",
    ".....KAASAAACCCAASAAAAAAAASSSK.............",
    "....KAAAAACCAAAASAAAAAAAAAAASSKK...........",
    "....KAAACCAAAASSAAAAAAAAAAAAASSSK..........",
    "...KASACAAAAASAAAAAAAAAAAAAAASSSK..........",
    "..KAAAAAAAAASAAAAAAAAAAAAAAASSSSBK.........",
    "..KASAAAAAAASAAAAAAAAAAAAAAASSSSBBK........",
    ".KSSSAAAAAASASSSSAAAAAAAAAAASSSSSBBKK......",
    ".KSSAAAASSSSSSSSSSSAAAAAAAASSSSSSBBBBK.....",
    ".KSSAABSSSSSSSSSSSSSSAAAAAASSSSSSBBBBBK....",
    ".KSAASBSSSSSSSSSSSSSSSSAAASSSSSSSBBBBBK....",
    ".KSASSSAAAASSSSSSSSSSSSSSASSSSSSSBBBBBBK...",
    ".KSSSAAAAAAASSSSAASSSSSSSSSSSSSSSBBBBBBBK..",
    ".KSSAAAAAAAAASSASSAAASSSSSSSSSSSSBBBBBBBK..",
    ".KSAAAAAAAAAASSSSSSSSSSSSSSSSSSSSBBBBBBBBK.",
    ".KSAAAAAASSAASDSSSSSSSSSSSSSSSSSSSBBBBBBBK.",
    "..AAAAASSAASSSDSBSSSSSSSSSSSSSSSSSBBBBBBBK.",
    "..AAASSAAAAASSSDBSSSSSSSSSSSSSSSSSBBBBBBBBK",
    ".KAASAAAAAAASSSDBSSSSSSSSSSSSSSSSSBBBBBBBBK",
    ".KAAAAAAAAASSSSSDSSSSSSSSSSSSSSSSSBBBBBBBBK",
    ".KSAAAAAAASSSSSBDSSSSSSSSSSSSSSSSBBBBBBBBK.",
    ".KSSAAAASSSSBSBBDSSSSSSSSSSSSSSBBBBBBBBBBK.",
    ".KSBBSSSSSSBBSBDBBSSSSSSSSDDDDDDBBBBBBBBBK.",
    ".KBBBBBSSBBBBBBDDBBBDDDDDDDDDDDDBBBBBBBBK..",
    "KDBSBBBBBBBBBBBDDDSBBBDDDDDDDDDDBBBBBBBBK..",
    "KDDBBBBBBBBBBBDDDDSBBBBBDDDDDDDDBBBBBBBK...",
    "KDDBBBBBBBBBKBDDDDSBBBBBBBDDDDDDBBBBBBK....",
    "KDDBBBBBBBBBKKKKDKBSBBBBBBBBDDDDBBBBBKK....",
    "KDDBBBBBBBBBKDKDKDDSBBBBBBBBDDDDBBBKKDK....",
    "KDDBBBBBBBBDKDDKKDDSBBBBBBBDDDDDKKKDDDK....",
    ".KDDDBBBBKDDKDDKKBDBSSBBBBBDDDDDKDDDDDK....",
    ".KDDDDDDDKDDKDKKKBBBBBSBBBBKKKKKDDDDDDK....",
    "..KDDDDDDKDDDK..KBBBBBBBBBBKDDDDBBBBBDDKK..",
    "...KKKKKKKKKK...KBBBBBBBBBKKDBBDDDDDDDDDDK.",
    "...............KDBBBBBBBBBKKDDDBBBBBBDDKDDK",
    "...............KDDBBBBBBDDK.KDDDDDDDKDDKDDK",
    "...............KDDBBBBBDDDK.KDDDDDDDKDDKDK.",
    "...............KDDBBSSSSSDDKKKDDDDDDKDDDK..",
    "...............KDDBBBBBBBBBDDKKKKKKKKKKK...",
    "...............KDDBBBBBBBBDKDDK............",
    "................KDDDBBBBKDDKDDK............",
    "................KDDDDDDDKDDKDK.............",
    ".................KDDDDDDKDDDK..............",
    "..................KKKKKKKKKK..............."
  ] };
  const head = { x: 23, y: -1, rows: [
    ".....KKKKK...............................",
    "....KDDDDDKK.............................",
    "...KDDDDDDDDK.................KKKKK......",
    "..KDDDDCCDDDDK..............KKAAASSKK....",
    "..KDDCCCCCCCDDKK...........KSAAAAASSBK...",
    ".KDDCCCCCCCCCDDDK..........KAAADDDASSK...",
    ".KDDCCCDDCCCCCDDDKKKKK....KAAADDDDDSSBK..",
    "KDDDCCDDDDDDCCCDDDBBBBKKKKKAADDDDDDDSBK..",
    "KDDCCCDDDDDDDCCDDDSSSSBBBBBAADDDDDDDSBBK.",
    "KDDCCDDBDDDDDCCCDDDAAASSSSBBADDDDDDDSBBK.",
    "KDDCCDDBBBDDDDCCCDDAAAAAAASSSBBDDDDDDBBK.",
    "KDDCCDDDBBBBDDDCCDDAAAAAAAAAASBBDDDDDBDK.",
    "KDDDCCDDBBBBDDDCCCDAAAAAAAAAAASBBDDDDBDK.",
    "KDDDCCDDBBBBBDDDCCDDAAAAAAAAAAASSBDDBBDK.",
    ".KDDCCDDDBBBBDDCCDDDAAAAAAAAAAAAASBDBDDK.",
    ".KDDCCDDDDDBBCCDDDDAAAAAAAAAAAAAAASBDDK..",
    "..KDDCCCCCCCDDDDDAAAWWAAAAAAAAAAAAABDDK..",
    "..KDDCCCDDDDDDDAAAWWWWWWWAAAAAAACASSBK...",
    "...KDDDDDDDDSSSSWWWWWWWWWWAAAAACCWCSBK...",
    "...KDDDDDDSSSSWWWWWWWWWWWWWAAAACWCWWSBK..",
    "....KDDSSSSSWWWWWWWWDDDDWWWWCACWCCCCSBK..",
    "....KASSSSSWWWWWWWDDDDDDDDDWWCCCCDDDDBK..",
    "....KBSSSSCWWWWDDDDDDDDDDDDDCCCCDDDDDSBK.",
    "....KBSSSSWWWDDDDDDDBBDDDDDDDCCCDDDDDDBK.",
    "....KSSSSWWWDDDDBBBBBBBDDDDDDCCDDDDDDDBK.",
    "....KSSSWWWDDBBBBBBBBBBBDDDDDDCDDDDDDDDK.",
    "....KSSCWCDDBBBBBBBBBBBBBDDDDDDWWDDDDDDK.",
    "....KSCWCDDBBBBBBBBBBBBBBBDDDDWWWWWWDDDK.",
    "....KSCCDBBBBBBBBBBBBBBBDDDDDDWWWKKKKKDK.",
    "....KCCDBBBBDDDDBBBBBDDDDDDDDWWWKKAASKKBK",
    "...KCCDBBBDDDDDDDDDDDDDDDDWWWWWWKKKKKKKBK",
    "....KDBBDDDDDDDDDDDDDDDDDWWWWWWWWKKDKKDK.",
    "...KBBCDDDDDCCpppppDDDDDWWWWWWWWWWKDKWWK.",
    "...KBBBCCCCCCCpppppDDDWWWWWWWWWWWWDWWWWK.",
    "....KKBBBCCCCCCCCCDDWWWWWWWWWDWWWDDWWWWK.",
    "......KBBBCCCCCCCCCCCWWWWWWWWWDDDWWWWWK..",
    "......KBBBBBCCCCCCCCCCWWWWWWWWWWWWWWWK...",
    "......KBBBBBBBCCCCCCCCCWWWWWWWWWWWBBK....",
    ".......KKKKBBBBBCCCCCCCCCCCWWWWWBBBK.....",
    "...........KKBBBBBBBBBBBBBBBBBBBBKK......",
    ".............KKBBBBBBBBBBBBBBBBBK........",
    "...............KKKBBBBBBBBBBBKKK.........",
    "..................KKBBBBKKKKK............",
    "....................KKKK................."
  ] };
  const eye = { x: 43, y: 22, rows: [
    ".KKKK.",
    "KKKWWK",
    "KKKWWK",
    "KKKKKK",
    "KKKKKK",
    "KJIIJK",
    ".KKKK."
  ] };
  const shut = { x: 42, y: 25, rows: [
    ".......KK",
    "KK....KKK",
    "KKKKKKKK.",
    ".KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const rise=pulse(t,5,27,34,60);
    const blink=pulse(t,11,13,14,16)+pulse(t,49,51,53,55);
    paint([tail0,tail1,tail2,tail3,tail4,tail5,tail6,tail7][Math.round(7*rise)]);
    paint(body);
    paint(head,0,-3);
    if(blink>.75)paint(shut,0,-3);
    else stretch(eye,46,25,1,1-blink,0,-3);
    return canvas;
  };
})();
return raccoon_plain_iso;
},
function(){
const skunk_iso = (() => {
  // スカンク　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211729", D: "#322538", B: "#4f435b", S: "#837890",
    A: "#b0aabf", C: "#ebeefa", W: "#fffefa", P: "#fc9373",
    p: "#ffbfa5", I: "#ffde9b", J: "#a95c31"
  };
  const brush = { x: 2, y: -1, rows: [
    ".......................KKK............",
    "...................KKKKDDDKKK.........",
    "................KKKDDDDDDDDDDKK.......",
    "...............KDDDDDDDDAAAADDDK......",
    ".............KKDDDDACCWWWCCCCADDKK....",
    "............KDDDDACCWWWWWWWWCCADDDK...",
    ".........KKKDDDDAWWWWWWWWWCCCCCCADDK..",
    "........KDDDDDAWWWWWWWWCCCCCCCCCCADDK.",
    "......KKDDDDACWWWWWWWWWWWWCCCCAADDKK..",
    ".....KDDDDDACWWWWWWWWCCCCCCCCCCCAADK..",
    "....KDDDDDACWWWWCCCCCCCCCCCCCCCCCAAK..",
    "...KDDDDDSAWWWCCCCCCCCCAAAAAAAAAAAAAK.",
    "...KDDDDSAWWWCCCACCCCAAAAAADDDDDDDDDDK",
    "..KDDDDSSWWCCCAACCCCAAAAADDDDDDDDKKKK.",
    "..KDDDBSWCCCAADCCCAAAAADDDDDDDDDDDK...",
    "..KDDDSACCABBDCCCCAAADDDDDDKKKDDDDK...",
    ".KDDDSSCCSBBBDCCCAAADDDDDKK...KKKK....",
    ".KDDDSCSBBBBDCCCCAAADDDKK.............",
    "KDDDDSSSBBBDDCCCAAADDDK...............",
    "KDDDBSSBBBBDCCCCAAADDK................",
    ".KDDSSSBBBBDCCCAAADDDK................",
    ".KDBSSBBBBBDCCCAAADDK.................",
    ".KDBSSBBBBDDCCCAAADK..................",
    ".KDBSBBBBBDDDCCAAADK..................",
    "KDDBBBBBBBDDDCCCAADDK.................",
    "KDDDBBBBBBBDDCCCAADDK.................",
    "KDDDBBSBBBBDDCCCCAADK.................",
    ".KDDBBBSBBBBDDCCCAAADK................",
    ".KDDBBBSBBBDDDDACCCAADKK..............",
    "..KDDBBBSBBDDDDDAACCAADDK.............",
    "...KDDBBSBBBDDDDDDAACCADDK............",
    "....KDDBBSSBDDDDDDDDDACADDK...........",
    "....KDDBBBBSSDDDDDDDDDDCDDDK..........",
    "....KKDDBBBBBBDDDDDDDDDCDDDK..........",
    "...KDDDDDBBBBBBBDDDDDDDDCDK...........",
    "....KKDDDDBBBBBBBDDDDDDDCDK...........",
    "......KKDDDDDDBBBBDDDDDDDDK...........",
    "........KDDDDDDDDDDDDDDDDDK...........",
    ".......KDDDDDDDDDDDDDDDDDK............",
    "........KDDDDDDDDDDDDDDDDK............",
    ".........KKDDDDDDDDDDDDDDK............",
    "...........KKDDDDDDDDDDDDK............",
    ".............KKKKDDDDDDDK.............",
    ".................KKKKDDDK.............",
    ".....................KKK.............."
  ] };
  const body = { x: 13, y: 23, rows: [
    ".............KKKKKKKKK.....................",
    "...........KKAAWWWWWAAKK...................",
    "........KKKWWWWWWWWWWWWWKKK................",
    ".......KBAWWWWWWWWWWWWWWWWWK...............",
    ".....KKAAWWWWWWWWWWWWWWWWWWWKK.............",
    "....KBACWWWWWCCCWWWWCCCCWWWWWAKK...........",
    "...KBBAWWCCCCCCCCCCCCCCCCCCCWWCAK..........",
    "..KDBACCCCCCAACCCAAAACCCCCCCCCAAK..........",
    "..KBBACCASAAAAAAAAAAAAACCCCCCAABBK.........",
    ".KDBAAASSAAAAAAABBBAAAAAAACCAAABBBK........",
    ".KBBASSAAAAAAABBBBBBBBBAAAAAAABBBBDK.......",
    ".KBAASBBAABBBDDBBBBBBBBBBBBAAABBBBBDK......",
    "KDBBSBBBBBBBBBBDDDBBBBBBBBBBBBBBBBBDDK.....",
    ".KBBSBBBBBSSSBBBBBDBBBBBBBBBBBBBBBBBDDK....",
    ".KDBBBBBSSBBBBBDBBBDBBBBBBBBBBBBBBBBDDK....",
    ".KDBBBSSBBBBBBBKDBBBDBBBBBBBBBBBBBBBBDDK...",
    "..KDBBBBBBBBBBBKDBBBBBBBBBBBBBBBBBBBBDDK...",
    "..KBBBBBBBBBBBBDKDBBBBBBBBBBBBBBBBBBDDDK...",
    "...BBBBBBBBBBBDDKDDBBBBBBBBBBBBBBBBDDDDDK..",
    "...BBBBBBBBBBBDDDKDDDBBBBBBBBBBBBDDDDDDK...",
    "...KBBBBBBBBDDDDDKDDDDDBBBBBBBBBDDDDDDDK...",
    "..KDDBBBBBDDDDDDDKDDBDDDDBBBBBBDDDDDDDDK...",
    "..KDDDDDDDDDDDDDKDDDBDDDDDDBBDDDDDDDDDKK...",
    "..KDDBDDDDDDDDDDKDDDDBDDDDDDDDDDDDDDDDKK...",
    "..KDDBBBDDDDDDDKDDDDDBDDDDDDDDDDDDDDDKDDK..",
    "..KDDDDDDDDKKDDKBBDDDDBDDDDDDDDDDDDKKDDDK..",
    "...KDDDDDDKDDKKKDDBBDDBBDDDDDDDDDKKBBDDDK..",
    "....KDDDDDKDDKDKKKKKDDDDBBBDDDKKKBBBBBDDK..",
    ".....KKKKKKKKKKKKKDDKKKKKKKKKKDDBBBBBBBDDK.",
    ".................KDDBBBBBDDDKKDDDDDDDDDDKDK",
    ".................KDDBBBBBBDDK.KDDDDDDKDDKDK",
    ".................KDDBBBBBBDDDK.KDDDDDKDDKDK",
    ".................KDDDDDDDDDDKDK.KKKKKKKKKK.",
    "..................KDDDDDDKDDKDK............",
    "...................KDDDDDKDDKDK............",
    "....................KKKKKKKKKK............."
  ] };
  const head = { x: 27, y: 13, rows: [
    "......................KKKKK........",
    ".......KKK..........KKSSSBBKK......",
    ".....KKDDDKK.......KSSSSSSBBDK.....",
    "....KDDBBBDDK.....KSSSSSSSSBBDK....",
    "...KDSSSSBBBDK.KKKKSSSSSSSSBBDK....",
    "..KDSSSSDDDBBDKBBBWWCBSDDDDDBDDK...",
    ".KDSSSSDDDDDBBDCWWWWWWCBBDDDDDDK...",
    ".KDSSSDDDPPPDBDWWWWWWWWWCBBDDDDK...",
    "KDBSSDDDPPPPPDBDWWWWWWWWWCBBDDDK...",
    "KDBSSDDDPPPPPDBDWWWWWWWWWWCBBDDK...",
    "KDBBBDDDPPPPPDDDCCCWWWWWWWWCBBDK...",
    "KDBBBDDDPPPPPDDDCCCCCCWWWWWWCDDK...",
    "KDBBBDDBBBPPPDDDBBBCCCCCWWWWCCDDK..",
    ".KDBBBBDDPBBBDDBBBBBBBBCCCWWWCDDK..",
    ".KDBBBBDDDDDDDDBDDDDBBBBCCCCWCDDK..",
    "..KDBBBBDDDDDDDDDDDDDDDDDCCCCCCDDK.",
    "...KDBBBDDDDDDDDDDDDDDDDDDCCCCCDDK.",
    "...KDDDDDDDDDDDDDDDDDDDDDDDCCCCDDK.",
    "...KBBBDDDDDDDDDDDDDDDDDDDDCCCCDDK.",
    "...KBBBDDDDDDDDDDDDDDDDDDDDCCCCCDDK",
    "..KDBBBDDDDDDDDDDDDDDDDDDDDDCKKKKDK",
    "..KDBBDDDDDDDDDDDDDDDDDDDDDKKAAKKKK",
    "..KDBDDBDDDDDDDDDDDDDDDDDDDKKKKKKKK",
    "..KDDDBDDDDDDDDDDDDDDDDDDDCCKKKKKKK",
    "..KDDDBDDDDDpppppDDDDDDDDCCCCKKKKK.",
    "..KDDBDDDDDDpppppDDDDDDDCCCCCCKKCCK",
    ".KDDDDDDDDDDDDDDDDDDDDDCCCCCCDCCCCK",
    ".KDDDDDDDDDDAAAADDDDDDCCCCCCDCCCCK.",
    ".KDDDDDDDDDDDAACCCCCCCDCCCCCDCCAK..",
    "..KKDDDDDDDDDDAAACCCCCCDDDDDCAAAK..",
    "....KKDDDDDDDDDAAAACCCCCCCCAAAAK...",
    "....KDDDDDDDDDDDAAAAAACCCAAAAKK....",
    ".....KKDDDDDDDDDDDAAAAAAAAADK......",
    ".......KKKDDDDDDDDDDDDAAADDK.......",
    "..........KKKDDDDDDDDDDDDKK........",
    ".............KKKKDDDDKKKK..........",
    ".................KKKK.............."
  ] };
  const eye = { x: 46, y: 29, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJIIK",
    ".KKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
    const t = frame % 64;
    const spread=pulse(t,3,23,29,52);
    const eyeClose=pulse(t,23,25,26,28)+pulse(t,48,50,51,53);
    const sway=Math.sin(t*Math.PI/32);
    stretch(brush,24,36,1+spread*.1,1+spread*.11,Math.round(sway));
    paint(body);
    paint(head,1,-1);
    if(eyeClose===1)stroke(47,32,51,32,2,"K");
    else stretch(eye,48,32,1,1-eyeClose,1,-1);
    return canvas;
  };
})();
return skunk_iso;
},
function(){
const hermitcrab_iso = (() => {
  // ヤドカリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#453049", W: "#fffefd", R: "#ff4234",
    E: "#ca1e31", M: "#91162a", P: "#ff8862", O: "#c36b32",
    H: "#703422", T: "#e99147", F: "#ffe6a9", I: "#ffc779",
    J: "#9c4926"
  };
  const far = { x: 35, y: 13, rows: [
    "......................KKK....",
    "...................KKKRRRK...",
    "..................KRRRRRRRK..",
    ".................KRRRIIRPRRK.",
    "................KRRIIRRPRRK..",
    "...............KRRIRRRPRRRK..",
    "..............KRRRIRRPRRRKKK.",
    "..............KRRIRRRPRRRMMMK",
    "..............KRRRRRPRRRMMKMK",
    ".............KRRRRRPRRMMKKMK.",
    ".............KRRRRRRRMKKMMRK.",
    ".............KRRRRRRMMMMMRMK.",
    ".............KRRRRRRREMRRMMK.",
    "..........KKKKRRRREEEEREMMMK.",
    "......KKKKERRRREEEEEEREEMMK..",
    "...KKKERRRRRRRREEEEEEEMMMMK..",
    "..KERRRRRRRRRRRRMEEEMMMMMK...",
    ".KRRRRRRRRRRRRRRRMMMMMMMK....",
    "KMRRRRRRRRRRRRRRRRRMMMMK.....",
    "KRRRRRRRRRRRRRRRRREEEMMK.....",
    "KMRRRRRRRRRRRRREEEMMMMK......",
    "KMRRRRRRRRREEEMMMMMMMK.......",
    "KMMERRREEEMMMMMMMMKKK........",
    ".KMMMMMMMMMMMMKKKK...........",
    "..KMMMMMMMKKKK...............",
    "...KKKKKKK..................."
  ] };
  const legs = { x: 9, y: 30, rows: [
    ".........K................................",
    "........KEK...............................",
    ".......KEEMK...................KK.........",
    "......KMEEEK....K......K......KEMKK.......",
    "......KRPEEMK..KEK....KEKK....KEEEMKK.....",
    ".....KREEPEK..KEEMK...KEEMKK..KMEEEMMKK...",
    "....KMREEPMK.KMEEEK...KEEEMMK..KEERPEMMK..",
    "...KMREEEMK..KRPEEMK.KMERPEMMK.KMEERPEMK..",
    "..KMMREEEMK.KMREPEMK.KMEREPEMK.KMEERPEEMK.",
    "..KMREEEMK.KMREEPMK..KMEREPEMK..KMEEREEMK.",
    ".KMMREEMK.KMMREEEMK..KMEREEEMK...KMEREEEK.",
    "KMMREEMMK.KMREEEMK...KMEREEEMK....KMMREEMK",
    ".KMEEEMK.KMMREEMMK...KMEREEEMK.....KMEEEMK",
    ".KMMEEMK.KMREEEMK....KMMREEMK......KMMEEMK",
    "..KMEMK.KMMREEMMK....KMMREEMK.......KMEMK.",
    "..KMEMK..KMEEEMK.....KMMREEMK.......KMEMK.",
    "...KMK...KMMEEMK.....KMMREEMK........KMK..",
    "....K.....KMEMK.......KMEEEMK.........K...",
    "..........KMEMK.......KMMEEMK.............",
    "...........KMK.........KMEMK..............",
    "............K..........KMEMK..............",
    "........................KMK...............",
    ".........................K................"
  ] };
  const shell = { x: -1, y: -1, rows: [
    ".....................KKKKKKKKK...................",
    "..................KKKHHHHHHHHHKKK................",
    ".................KHHHIIIIIITTTHHHK...............",
    "...............KKHIIIIIIIIIIITTTOHKK.............",
    "............KKKHHIIIJFFIIIIIIITTTOHHK............",
    "...........KHHHIIFJJJJFFFIIIIIITTTOOHK...........",
    ".........KKHTHIIJJJJJFFFFIIIIIITTTTOOHK..........",
    "........KHHTHIIJJJJJIFFFIIIIIIIITTTOOOHK.........",
    ".......KHTIHIIJJJJIIIIIIFFIIIIIITTTTOOOHK........",
    ".......KHIIHIJJJIIIIFTTTTTTTIIIIIITTOOOHK........",
    "......KHIIHIIJJJIFFTTTTTTTTTTTTTTTTTOOOOHK.......",
    ".....KHTIHTIJJIIFTTTTTHHHHHTTTTTTTTTOOOOJHK......",
    "....KKHTIHIIJJITTTTTHHHHHHHJJTTTTTTTOOOOOHK......",
    "...KHHTIIHIJJITTTTTHHHHHHHJJJJTTTTTTOOOOOHK......",
    "..KHHHTIHTIJJITTTTTHHHIIIIIJJJJTTTTHHHHIIHHK.....",
    ".KHHJHTIHIIJIJTTTTHHIITTTTTIJJJJTHHFFFFFFFFHK....",
    "KHHJTHTIHIIJIJTTTTHHITTTTTTTIJJHHHFFFFFFFFFFIK...",
    "KHTTHOTHTIIJIJTTTHHIHTTTTTTTTJHHFFFWFFJJJJJJFK...",
    ".KHJHOTHTTIJIJTTTHHITTTTHTTTTHHFFFWFJJDDDDDDDJK..",
    ".KHJHOTHTTIJIJTTTHIIHTTHHHTTHHFFFWFJJDDDDDDDDDJK.",
    "..KHHOTHTTIJIJITTTIHHTTHHHTTHHFFWFJJDDDDDDDDDDJK.",
    "..KHHOOHOTTJIJITTTIIHHHHHHTHHFFWFJJDDDDDDDDDDDJK.",
    "..KHHHOHOTTJIJITTTTIHHHHHHHHHFWFJJDDDDDDDDDDDDDJK",
    "...KHHOHOTTTIJJTTTTIIHHHHTHHFFWFJDDDDDDDDDDDDDDJK",
    "...KHHOOHOTTIJJTTTTTIIIIIHHHFWFJJDDDDDDDDDDDDDDJK",
    "....KHOOHOTTJIJTTTTTTTTTTHHFFWFJDDDDDDDDDDDDDDDJK",
    ".....KHOHOOTTIJJJTTTTTTTTHHFFWJJDDDDDDDDDDDDDDDJK",
    ".....KHJOHOOOIJJJJTTTTTTTHHFWFJDDDDDDDDDDDDDDDJJK",
    "......KHJHOOOOIJJJJJTTTTHHIFWFJDDDDDDDDDDDDDDDJK.",
    ".......KHHOOOOOIIJJJJJJJHHIFFJJDDDDDDDDDDDDDDDJK.",
    ".......KHHHOOOOOIIJJJJJJHHIFFJDDDDDDDDDDDDDDDJJK.",
    "........KHHHOOOOOOIIJJJJHHIFFJDDDDDDDDDDDDDDDJK..",
    ".........KKHJOOOOOOOIIIIHHIFFJDDDDDDDDDDDDDDJJK..",
    "...........KHJOOOOOOOOOOHHIFFJDDDDDDDDDDDDDDJK...",
    "............KHJJOOOOOOOOHHIIFJDDDDDDDDDDDDDJJK...",
    ".............KHJJJJJJJJJJHHIFFJDDDDDDDDDDDJJK....",
    "..............KHHHJJJJJJJHHIIFJDDDDDDDDDDJJK.....",
    "...............KKHHHHHHHHHHHIIJDDDDDDDDDJJK......",
    ".................KHHHHHHHHHHIIIJDDDDDDDJJK.......",
    "..................KKKHHHHHHHHHIIIJJJJJJKK........",
    ".....................KKKKKKKKHHHIIHHKKK..........",
    ".............................KKKKKKK............."
  ] };
  const crab = { x: 27, y: 3, rows: [
    ".....................KKK......",
    "...................KKKKKKK....",
    "..................KKKPRRKKK...",
    ".......KKK.......KKPPPPPREKK..",
    ".....KKKKKKK....KKPPPPKKKREKK.",
    "....KKKPRRKKK...KKPPPKKKKKEKK.",
    "...KKPPPPPREKK.KKRPPKKKWWWKEKK",
    "..KKPPPPKKKREKKKKPPKKKKWWWKKKK",
    "..KKPPPKKKKKEKKKKRPKKKKWWWKKKK",
    ".KKRPPKKKWWWKEKKKRPKKIKKKKKKKK",
    ".KKPPKKKKWWWKKKKKRRKKKKKKKKKKK",
    ".KKRPKKKKWWWKKKKKRRKKKKKKKKKKK",
    ".KKRPKKIKKKKKKKKKERRKJJJJKKMKK",
    ".KKRRKKKKKKKKKKKKKEEEKKKKKMKK.",
    ".KKRRKKKKKKKKKKKKKMEEEKKKMMKK.",
    ".KKERRKJJJJKKMKK.KKMMMMMMMKK..",
    "..KKEEEKKKKKMKK..KMKKMMMKKK...",
    "..KKMEEEKKKMMKK..KMRPKKKMK....",
    "...KKMMMMMMMKMK..KRPRREEMK....",
    "....KKKMMMKKEMKKKMRPRREEMK....",
    ".....KKKKKRRRRRRRMRPREEMMK....",
    ".....KKPPPPPPPPPPRRRREEMK.....",
    "...KKPPPPPPPPPPPPPPPPREMK.....",
    "..KRPPPPPPPPPPPIIIPPPPREK.....",
    ".KRPPPPPPPPPIIIIIIIIIPPEEK....",
    ".KRPPPPPPPPIIIIIIIIIIIPPEK....",
    "KRRPPPPRRRRIIHIIIIIHIIIPEMK...",
    "KRRRPPPRRRRIIIHIIIHIIIIPEMK...",
    "KRRRRRPPPPIIIIHHHHIIIIIEEMK...",
    "KRRRRRRPPPPIIIIIIIIIIIEEMMK...",
    "KRRRRRRRPPPPIIIIIIIIIEEEMMK...",
    ".KRRRRRRRRRRPPPIIIREEEEMMK....",
    ".KERRRRRRRRRRRRRREEEEMMMMK....",
    "..KEERRRRRRRRREEEEEMMMMMK.....",
    "...KKEEEEEEEEEEEEMMMMMKK......",
    ".....KKMEEEEEMMMMMMMKK........",
    ".......KKKMMMMMMMKKK..........",
    "..........KKKKKKK............."
  ] };
  const arm = { x: 28, y: 30, rows: [
    "..KKKKK.............................",
    ".KPPPEEK............................",
    "KMPPPPEEK...........................",
    "KRPPPPEEMK..........................",
    "KMRPPPPEEK..........................",
    "KMRPPPPEEMK.........................",
    "KMMRPPPPEEK.......KKK...............",
    ".KMRPPPPEEMK....KKMMMKKKK...........",
    ".KMMRPPPPEEK..KKMMMMMMMMMKK.........",
    "..KMRPPPPEEMKKMMMMMRRRMMMMMK........",
    "..KMMRPPPPPPMMMMMRPPPPPPRRMMKK......",
    "...KMRPPPPPMMMMRPPRIIIRRPPRRMMK.....",
    "...KMMRPPPPMMRPPIIIRRRRRRRPPRMMK....",
    "....KMERRRRMMMRRRRRRRRRRRRRRPPRMK...",
    "....KMMERRRRMMMRRRRRRRRRRRRRRRRRRK..",
    ".....KMMMMMMMMMMRRRRRRRRRRRRRRRRRRK.",
    "......KMMMMMMMMMMRRRRRRRRRRRRRRRMMMK",
    ".......KKKKKKKMMMMMMMRRRRRRRMMMMMMK.",
    "..............KKMMMMMMMMMMMMMMMMKK..",
    "................KKKKMMMMMMMKKKKK....",
    "....................KKKKKKK........."
  ] };
  const claw = { x: 40, y: 28, rows: [
    "...........KKKK........",
    "........KKKMMMMKKK.....",
    "......KKMMMMRRRMMMK....",
    ".....KMMMRRPPPPPPMMK...",
    "....KMMMRPIIIIIPRRRMK..",
    "...KMMRPPIPPPPRRRRRRRK.",
    "..KMMRPIIPPPRRRRRMMMMMK",
    ".KMMRPIPPPRRRMMMMMMMKK.",
    ".KMMRPPPPRRRMMKKKKKK...",
    ".KMRPPPRRRRRMK.........",
    ".KMRPPRRRRRMMK.........",
    "KMMPRRRRRRMMK..........",
    "KMRRRRRRMMMK...........",
    "KMRRMMMMMMK............",
    "KMMMMMMMKK.............",
    ".KKMMMKK...............",
    "...KKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 48;
    const stride=Math.sin(t*Math.PI/8), pinch=pulse(t,9,15,20,28);
    const bob=Math.round(Math.cos(t*Math.PI/4));
    paint(far,0,bob);
    bend(legs,(j,y)=>(y-35)*stride*.16);
    paint(shell,0,bob);
    paint(crab,0,bob);
    paint(arm,0,bob);
    turn(claw,43,42,-5*Math.round(4*pinch),0,bob,true);
    return canvas;
  };
})();
return hermitcrab_iso;
},
function(){
const seaurchin_iso = (() => {
  // ウニ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#190f2c", D: "#2f1c48", B: "#513479", S: "#8557ac",
    i: "#e8c8ff", h: "#ab78e1"
  };
  const shell = { x: -19, y: -18, rows: [
    "...............BBBBBBB...............",
    "...........BBBBBSKBBBBBBBB...........",
    ".........BBSSSSSKKKBBBBBBBBB.........",
    ".......BBSSSSSSSSKSBBBBBBBBBBD.......",
    "......BSSSSSSSSSKKKSBBBBBBBBBBD......",
    ".....BSSSSSSSSSSKKSSBBBBBBBBBBBD.....",
    "....BSSSSSSSSSSKKKSSSBBBBBBBBBBDD....",
    "...BSSSSSSSSSSSSKSSSBBBBBBBBBBBDDD...",
    "..BBSSSSSSSSSSSSDSSSBBBBBBBBBBBBDDD..",
    "..BBSSSSSSSSSSSDDDSSBBBBBBBBBBBBDDD..",
    ".BBSSSSSSSSSSSSSDSSBBBBBBSDSKSKBSKDD.",
    ".BBSSSSSSSSSSSSDDDSBBBBSDDDKKKKKKKKD.",
    "BBBBSSSSSSSSSSSSDDBBBSDDDDDBKBKDDKDDK",
    "BBBSKSSSSSSSSSSSDBSSSBDDDBBBBBBDDDDDD",
    "BBBKKKKSSSSSSSSBSSDDDSSBBBBBBBBDDDDDD",
    "BBBBKKKKSSSSBBBBBDDDDDBBBBBBBBDDDDDDK",
    "BBBBBBKSKSDBBBBBDDDDDDDBBBBBBBDDDDDDK",
    "BBBBBBBKKKDDDSDBBDDDDDBBBBBBBDDDDDDDK",
    "BBBBBBBBKBDDDDDDBBDDDBBBDBBBDDDDDDDDK",
    "BBBBBBBBBBBBDBDBDBBBBBDDBDBDDDDDDDDKK",
    "BBBBBBBBBBBBBBBBBBDDDBBBDDDDDDDDDDDKK",
    "BBBBBBBBBBBBBBBBBBDDBBBBBBDDDDDDDDKKK",
    "DBBBBBBBBBBBBBBBBDDDBBBBDDDDDDDDDDKKK",
    ".DBBBBBBBBBBBBBBBBDBBBDDDDDBKDDDDKKK.",
    ".DDBBBBBBBBBBBBBBDDDDDDDDDDKKKDDKKKK.",
    "..DDDBBBBBBBBBBBBDDDDDDDDDDDBKDKKKK..",
    "..DDDDDBBBBBBBBKDDDDDDDDDDDDKKKKKKK..",
    "...DDDDDDDDDDDKKKDDDDDDDDDDDBKKKKK...",
    "....DDDDDDDDDBKKDDDDDDDDDDDKKKKKK....",
    ".....DDDDDDBKKKKDDDDDDDDDDKKKKKK.....",
    "......DDDDDKKKKDDDDDDDDDKKKKKKK......",
    ".......KDDDDKDDDDDDDDKKKKKKKKK.......",
    ".........KKDDDDDDKKKKKKKKKKK.........",
    "...........KKKKKKKKKKKKKKK...........",
    "...............KKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const t = frame % 72;
    const phase=t*Math.PI/36;
    disc("K",0,0,23,21);
    for(let band=0;band<3;band++){
      const count=[28,16,9][band];
      if(band===1)paint(shell);
      for(let i=0;i<count;i++){
        const angle=2*Math.PI*i/count+band*.28;
        const tilt=Math.sin(phase-angle*3+band)*.115;
        const start=[13,9,5][band],length=[18,12,8][band]-(i%2)*(band===0?5:2);
        const a=angle+tilt;
        const x=Math.round(start*Math.cos(angle)),y=Math.round(.93*start*Math.sin(angle))-band;
        const point=s=>[x+Math.round(length*Math.cos(a)*s),y+Math.round(length*(.94*Math.sin(a)-.13*band)*s)];
        const [u,v]=point(1),[mx,my]=point(.58),[tx,ty]=point(.82);
        const flick=Math.cos(phase-i*2*Math.PI/count)>.82;
        stroke(x,y,mx,my,band===0?5:4,"K");
        stroke(mx,my,tx,ty,3,"K");
        stroke(tx,ty,u,v,2,"K");
        stroke(x,y,mx,my,band===0?3:2,band===2?"B":"D");
        stroke(x-1,y-1,mx-1,my-1,1,y>5?"D":band===2&&x<2?"S":"B");
        if(flick||y<-6)stroke(mx,my,tx,ty,1,flick?"h":"S");
        if(band!==0&&y<2)dot(x-1,y-1,flick?"i":"S");
      }
    }
    return canvas;
  };
})();
return seaurchin_iso;
},
function(){
const lobster_plain_iso = (() => {
  // ロブスター　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", R: "#dd4127", P: "#fe8754",
    O: "#d34925", H: "#671d27", T: "#ffab63", I: "#fdd590",
    J: "#9c2721"
  };
  const farArm = { x: 24, y: 6, rows: [
    "............KKKK...",
    "..........KKJJJJK..",
    "........KKJRRRRJJK.",
    "......KKJRRRRRRJJHK",
    "....KKJRRRRRRRRJJHK",
    "...KJRRRRPRRRJJJHHK",
    "..KRRRRPPRRJJJHHHK.",
    ".KHRRPPRRJJJHHHHK..",
    ".KHRPRRJJJHHHHKK...",
    ".KHRPRJJHHHHKK.....",
    ".KHPRRJJHHKK.......",
    ".KRPRRJJHK.........",
    "KHPRRRJJHK.........",
    "KHRRRJJHHK.........",
    "KHRRRJJHK..........",
    "KHRRRJJHK..........",
    "KHRRRJJHK..........",
    "KHHJJJHHK..........",
    ".KHHHHHK...........",
    "..KHHHK............",
    "...KKK............."
  ] };
  const farTop = { x: 30, y: -1, rows: [
    ".............KKKKKK.......",
    "........KKKKKHHHHHHKKK....",
    ".......KHHHHHHRRRRRHHHK...",
    "......KHHHRPPPPPPRRRRHHK..",
    "....KKHHRPIIIIPRRRRRRRRHK.",
    "...KHHHPIIPPPRRRRRRHHHHHHK",
    "..KHHRIIPPPRRRRHHHHHHHKKK.",
    ".KHHRRPPPRRRRRHHHHKKKK....",
    ".KHHRPPRRRRRRHHHHK........",
    ".KHRPRRRRRRRHHHHK.........",
    ".KHRRRRRRRRHHHHK..........",
    "KHRRRRRRRRHHHKK...........",
    "KHRRRRRRRHHHK.............",
    "KHHHHHHHHHHK..............",
    ".KKKKHHHHKK...............",
    ".....KKKK................."
  ] };
  const farPalm = { x: 31, y: 6, rows: [
    "......K..............KK.",
    ".....KHKK..........KKHHK",
    "...KKHJJHKK....KKKKHHHHK",
    "..KHHJJJJJHKKKKHHHHJJHHK",
    ".KHHJJTTRRJJHHHJJJJJHHK.",
    "KHHJTTRRTTRRJJJJRRJJHHK.",
    "KHJTRRRRRRRRRRRRRJJHHK..",
    ".KHJJRRRRRRRRRRJJJJHK...",
    ".KHJJRRRRRRRRJJJJJHK....",
    "..KHJJJJRRRJJJJHHHK.....",
    "..KHHHJJJJJHHHHHKK......",
    "...KKHHHHHHHHHKK........",
    ".....KKKHHHKKK..........",
    "........KKK............."
  ] };
  const tail = { x: -1, y: 12, rows: [
    ".....KKK..............",
    "...KKHHHKKK...........",
    "..KHJJHHHHHK..........",
    ".KHHJJJJHHHHK.........",
    ".KHHJPJJJJHHHK........",
    ".KHJJJPJJJJHHK........",
    ".KHJJJJPJJJJHHK.......",
    ".KHHJJJJPJJJHHHK......",
    ".KHHJJJJJPJJJHHHK.....",
    "..KHHJJJJJPJJJHHK.....",
    "...KHHJJJJJPJJJHHK....",
    "...KKHJJJJJJJJJHHHK...",
    ".KKHHHRRRJJJJJJJHHK...",
    "KHHHRRRRRRRRRRRHHHHK..",
    "KHRRRIIITTTTTRRORRHK..",
    "KHRTTRRRRRRRRROOOOHHK.",
    "KHRRRRRRRRRRROOOOOOOK.",
    "KHHRRRRRRRRHOOOPOOOHK.",
    "KHHRRRRRRHHOOOPOOOOHHK",
    ".KHRRRHHHHOOOOPOOOHHHK",
    "..KHHHHHHHOOOPOOOOHHK.",
    "...KKHHHKHHOOOOOOHHK..",
    ".....KKK.KHOOOOOOHHK..",
    ".........KHHHOOOHHK...",
    ".........KHHHHHHHK....",
    "..........KKKHHHK.....",
    ".............KKK......"
  ] };
  const feelers = { x: 44, y: 12, rows: [
    "...............HH.",
    "............HHH...",
    "..........HHO.....",
    "........HHOO......",
    ".......HOO........",
    "......HO..........",
    ".....HO...........",
    ".....HO...........",
    "....HO............",
    "...HO.............",
    "...O..............",
    "..HO.....HHHHHHHHH",
    "..O....HHTTTTTTT..",
    ".HO..HHTT.........",
    ".O.HHTT...........",
    "HHHTT.............",
    "O................."
  ] };
  const torso = { x: 9, y: 11, rows: [
    "................KK...........................",
    "..............KKHHKK.........................",
    "............KKHRIRRHKKKKKKKKKK...............",
    "..........KKHHJPIRRRPPPPPPPPRRKK.............",
    "........KKHHIHRPIRRPPTTTTTTPPPRRKK...........",
    ".......KHHJRIJPIRRPTTTIIIIITPPPPRRKK.........",
    "......KHIHRIPJPIRTTTIITTTTTTPPPPPRRRK........",
    ".....KHRIHRIHJRRRTTTTTTTTTPPPPPPPPRRRK.......",
    "....KHRIPJRPHJRRRRTTTTTTPPPPPPPPKKKKRRK......",
    "...KHHRPPJRPPJJRRRRRRPPPPPPPPPPKKKWWKRRK.....",
    "..KHIHRPPJRRPHJRRRRRRRRPPPPPPPKKKKWWKKRK.....",
    ".KHIPHRRPHRRRHJRRRRJRRRRRPPPPPKKKKKKKKRRK....",
    "KHRPPHRRRHJRRHJRRRRRJRRRRRRRRRKKKKKKKKRRK....",
    "KHRPPHJRRHHJRHJRRRRRRJRRRRRRROKIIJKKKKORJK...",
    "KHRRRHHJRRHHJHJJRRRRRJRRRRRRROOKJKKKKOOOJK...",
    "KHRRRRHHJJHJHHJJRRRRRRJJJJRRROOOKKKKOPOOOK...",
    "KHJRRRHJHHJHJJHJJRRRRRRRRRJJJJJOOOOOOOPPOHK..",
    "KHHJJJJHJJHJHJHJJJRRRRRRRRRRRROOOOOOOOOOOOK..",
    ".KHHJJJJHHJJJHJHJJJRRRIIRRRRRROOOOOOOOOOOOHK.",
    ".KHHHHJJJJHHHKKHHJJJJRRIIIRRRROOOOOOOOHHHHOOK",
    "..KHHJHJJHKKK..KHHJJJJJRIIIIIROOOOOHHHOOOOOK.",
    "...KKHHHHK......KHHJJJJJIIIIIIIIIIIIIIIOOKK..",
    ".....KKKK........KHHJJJJJIIIIIIIIIIIIIOHK....",
    "..................KHHHJJJJIIIIIIIIIIJJHK.....",
    "...................KKHHHJJJJJIIIIIJJHHK......",
    ".....................KKHHHHHJJJJHHHHHK.......",
    ".......................KKKHHHHHHHHKKK........",
    "..........................KKKKKKKK..........."
  ] };
  const feet = { x: 9, y: 27, rows: [
    ".......KKK...............",
    "......KHHHK.KKK..........",
    ".....KHHRHKKHHHK.........",
    "....KHHPHHKHHRHKKKK......",
    "...KHHPHHKKHPHHKHHHKKKK..",
    "..KHPPHHKKHPRHKHHRHKHHHK.",
    ".KHPRHHKKHHPHHKHPHHKHRHK.",
    "KHPRHHK.KHPHHKHPRHKKPRHK.",
    "KHRHHK.KHPRHKHHPHHKKPRHK.",
    "KHRTHK.KHRHHKHPHHKKHPRHK.",
    "KHHRHK.KHRTKHPRHK.KHPHHK.",
    ".KHRHK.KHHRKHRHHK.KHPHK..",
    ".KHRHK..KHRKHRTHK.KHRHK..",
    ".KHRHHK.KHRKHHRHK.KHRTHK.",
    ".KHHRHK.KHRHKHRHK.KHHRHK.",
    "..KHRHK.KHHRKHRHK..KHRHK.",
    "..KHHHK..KHRKHRHHK.KHRHK.",
    "...KKK...KHHKHHRHK.KHRHHK",
    "..........KKKKHRHK.KHHRHK",
    ".............KHHHK..KHRHK",
    "..............KKK...KHHHK",
    ".....................KKK."
  ] };
  const arm = { x: 27, y: 26, rows: [
    "..KKKKK.................",
    ".KPPPJJK................",
    "KHPTPJJHK...............",
    "KRPIPPJJK...............",
    "KRPPIPJJHK..............",
    "KHRPIPRJHK..............",
    "KHRPTIPJJK..............",
    "KHRPPIPJJHK.............",
    ".KHRPTIRJHK.............",
    ".KHRPTIPJJK.............",
    ".KHRPPTPJJHKK...........",
    "..KHRPTPPJJKHK..........",
    "..KHRPPTPPHHKK..........",
    "..KHHRPPHHPPJJK.........",
    "...KHJRHPTTPPJJKK.......",
    "...KHHJRPPPTPPPJJKKK....",
    "....KHHJRRPPTTPPPPJJKK..",
    ".....KHHJRRPPPTTTPPPJJK.",
    "......KHHHJRRPPPPTTPJJHK",
    ".......KHHHJRRRRPPPPRJHK",
    "........KKHHHJRRRRRRJJHK",
    "..........KHHHHHJRRJJJHK",
    "...........KKHHHHHHHHHHK",
    ".............KKKHHHHHHK.",
    "................KKKKKK.."
  ] };
  const lowerTop = { x: 39, y: 31, rows: [
    ".............KKKK.......",
    ".........KKKKHHHHKKKK...",
    ".......KKHHHHHHHRRRRHK..",
    "......KHHHHPIIIIPPRRRHK.",
    "....KKHHHPIIPPPPRRRRRRHK",
    "...KHHHPIIPPPPRRRRRHKKK.",
    "..KHHPIIPPPPRRRHKKKK....",
    ".KHHRPPPPPRRRRHK........",
    ".KHHPPPPPRRRRKK.........",
    ".KHRPPPPRRRHK...........",
    ".KHPPPRRRRHK............",
    "KHRRRRRRRHHK............",
    "KHRRRRHHHHK.............",
    "KHHHHHHHHK..............",
    ".KKKKKKKK..............."
  ] };
  const palm = { x: 40, y: 40, rows: [
    ".....KKKKKK..........KK.",
    "....KHHHHHHKK....KKKKHHK",
    "..KKHHJJJHHHHKKKKJJJJJHK",
    ".KHHHJJRRRJJJJJJJRRRJHK.",
    "KHHJJRPPPRRRRRRRRRRJHHK.",
    "KHJRPPRRRPPPRRRRRRJJHK..",
    "KHHJRRRRRRRRRRRRJJJHHK..",
    ".KHHJRRRRRRRRRRJJJHHK...",
    ".KHHJJJRRRRJJJJJHHHK....",
    ".KHHHJJJJJJJJHHHHKK.....",
    "..KKHHHHHHHHHHHHK.......",
    "....KKHHHHHHKKKK........",
    "......KKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const t = frame % 56;
    const phase=t*Math.PI/28;
    const high=pulse(t,3,10,13,22),low=pulse(t,27,34,38,48);
    paint(farArm);
    turn(farTop,34,11,-4*Math.round(4*high),0,0,true);
    paint(farPalm);
    paint(tail);
    bend(feelers,(j,y)=>Math.sin(phase*2)*Math.max(0,27-y)*.19);
    paint(torso);
    paint(feet);
    paint(arm);
    turn(lowerTop,44,43,-4.5*Math.round(4*low),0,2,true);
    paint(palm,0,2);
    return canvas;
  };
})();
return lobster_plain_iso;
},
function(){
const flounder_iso = (() => {
  // ヒラメ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", O: "#ac6934", H: "#5f2f26",
    T: "#db934e", I: "#ffd88e", J: "#8c4c26"
  };
  const tail = { x: -1, y: 0, rows: [
    "...K.................",
    "..KHKK...............",
    "..KHHHKK.............",
    ".KHJHHHHK............",
    ".KHJJHHHHK...........",
    ".KHJJJJHHHK..........",
    ".KHJJJJJHHHK.........",
    "KHJJJOJJJHHHK........",
    "KHJJJOOJJJHHHK.......",
    "KHJJJTOOOJJHHK.......",
    ".KJJOOTOOOJJHHK......",
    ".KJJOOOTTOOJJHHK.....",
    ".KHJJOOOOTOOOJHHK....",
    ".KHJHHOOOOTOOOJHHK...",
    "..KJJJHHOOOTTOOJHHK..",
    "..KJTTOOHHHOOTOOJHK..",
    "..KHJJTTTOOHHOTOJHHK.",
    "..KHJJJOOTTTOHHOOHHK.",
    ".KHHJJJOOOOOTTOOOJHK.",
    ".KHHJHHHHHHHOOOOOOHK.",
    ".KHHJJOOOOOOTTOOJJHHK",
    ".KHHJJOOTTTTJJJJHHHHK",
    "KHHJJTTTJJJJJHHHHHHHK",
    "KHHJJJJJJJJHHHHHHHKK.",
    ".KHJJJJJHHHHHHHKKK...",
    ".KHJJHHHHHHHKKK......",
    "..KHHHHHKKKK.........",
    "..KHHKKK.............",
    "...KK................"
  ] };
  const fin = { x: 9, y: 0, rows: [
    "............................KKKK..................",
    ".......................KKKKKHHHHKK................",
    ".....................KKHHHHHHOOOHHKK..............",
    "..................KKKHHHOOOOJTOOJTHHKK............",
    "................KKHHHHOOJTOOJTOOJTOHHHK...........",
    ".............KKKHHHOOOOOJTOOJTOJTOOOOHHK..........",
    "..........KKKHHHHOOJTOOOJTOOJTOJTOOOJTHHK.........",
    "........KKHHHHHJTOOJTOOOJTOOJTOJTOOJTOOHK.........",
    "......KKHHHHOOOOJTOOJTOOJTOOJTOJTOOJTOOHHK........",
    ".....KHHHHOJTOOOJTOOJTOOOJTJTOJTOOJTOOOOHHK.......",
    "....KHHJTOOOJTOOOJTOJTOOOJTJTOJTOOJTOOOOJTK.......",
    "...KHHHOJTOOOJTOOOJTOJTOOJTJTOJTOJTOOOOJTHHK......",
    "..KHHHOOOJTTOOJTOOJTOJTOOJTJTJTOOJTOOOJTOOHK......",
    ".KHHJTTOOOOJTOOJTOOJTJTOOJTJTJTOJTOOOJTOOOHHK.....",
    "KHHOOOJTTOOOJTOOJTOJTOJTOJTOOOOOJTOOJTOOOOOHHK....",
    "KHOOOOOOJTTOOJTTOJTOJTJTOOOOOOOJTOOJTOOOOOJTTK....",
    "KHOOOOOOOOJTTOOJTOJTOOOOOOOOOOOOOOJTOOOOJTTOHHK...",
    "KHOOOOOOOOOOJTTOJTOOOOOOOOOOOOOOOJTOOOJTTOOOOHHK..",
    "KHOOOOOOOOOOOOJTTOOOOOOOOOOOOOOOOOOOJTTOOOOOOHHK..",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJTTOOOOOOOOOHHK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJTTTK.",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJTTTTTOOHHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJTTTOOOOOOOHHK",
    "KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK",
    "KHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK",
    ".KHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK",
    ".KHHOOOOOOOOOOJTTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.",
    "..KHHOOOOOOJTTTOOOOOOOOOOOOOOOOOOOOJTTOOOOOOOOHHK.",
    "...KHOOJTTTTOOOOOJTOOOOOOOOOOOOOOOOOOJTTOOOOOOHHK.",
    "...KHJTTOOOOOOOJTTOOOOOOOOOOOOOOOOJTOOOJTTTOOOHHK.",
    "....KHOOOOOOOJTTOOJTOOOOOOOOOOOOOOOJTOOOOOJTTOHHK.",
    "....KHHOOOOJTTOOOJTOOOOOOOOOOOOOJTOOJTTOOOOOJTTK..",
    ".....KHHOJTTOOOOJTOOJTOOOOOOJTJTOJTOOOJTOOOOHHK...",
    "......KHJTOOOOOJTOOJTOJTJTJTJTOJTOJTOOOJTOOHHK....",
    "......KHHOOOOOJTOOOJTOJTJTJTJTOJTOOJTOOOJTTHK.....",
    ".......KHHOOOJTOOOJTOJTOJTJTOJTOJTOJTOOOOHJTK.....",
    "........KHOOJTOOOJTOOJTJTOJTOJTOJTOOJTOOHHHK......",
    "........KHHJTOOOOJTOJTOJTOJTOJTOOJTOOJTHHHK.......",
    ".........KHOOOOOJTOOJTOJTOJTOJTOOJTOOOJTHK........",
    ".........KHHOOOJTOOOJTOJTOJTOOJTOOJTOHHHK.........",
    "..........KHHOOJTOOJTOOJTOJTOOJTOOJTHHHK..........",
    "...........KHOJTOOOJTOJTOOJTOOJTHHHHHKK...........",
    "...........KHHOOOOJTOOJTOOJTHHHHHKKKK.............",
    "............KHHHHHJTOOJTHHHHHHKKK.................",
    ".............KKHHHHHHHHHHHHKKK....................",
    "...............KKKKHHHHKKKK.......................",
    "...................KKKK..........................."
  ] };
  const body = { x: 9, y: 5, rows: [
    "..........................KKKK........................",
    ".....................KKKKKHHHHKK......................",
    "................KKKKKHHHHHJJJHHHKK....................",
    "............KKKKHHHHHHJJJJJJOOOHHHKK..................",
    "..........KKHHHHHJJJJJOOOOOOTTTOJHHHK.................",
    "........KKHHHJJJJOOOOOTTTTTTTTTTTOJHHKK...............",
    ".....KKKHHHJJJOOOTTTIIIITTTTTTTTTTOJHHHK..............",
    "...KKHHHHJJOOOTIIIIITTTTTTTJJJJJTTTOJHHHK.............",
    ".KKHHHJJOOTTTIITTTTTTTTTTTTJJJJJTTTTIIIIIK............",
    "KHHHJOOTTTIIITTTTTTJJJJJTTTTJJJJTTTIIIKKKIK...........",
    "KHJOOTTTIITTTTTTTTTJJJJJTOOOTTOOOOIIIKKWWKIKK.........",
    "KHJJOTTTTTTTTTTTTTTTJJJJOOOOOJOOOTIIIKKWWKITHK........",
    "KHJTTTTTJJJTTTJJJTTTTTOOOOOOOOJOOTIIKKKKKKKTHHK.......",
    "KHHJJOTTTTTTTOTOTTTTOOOOOOOOOOOJOTIIKKKKKKKTJHHK......",
    "KHHJJJOTTTTOTTTTTTTTTTTOOOOOJJJJOTIIKKKKKKKTOJHHK.....",
    "KHHJJJJJJJJJJOOOOOOOOOOTTOOOTOOOJTTIIHHHHKTTOOJHHK....",
    ".KHJJJJJJJJJJJJJJJJJJJOOOOOOOTOOJOTTIKKKKKTOOOOJHK....",
    ".KHHJJJJJJJJJJJJJJTJJOOOOOOOOOOOOJOTTTKKKTOOOOOOHHK...",
    "..KHHJJJJJJJJJJJJJJTOOOOTTTOOOOOOJIIIIITTOOOOOOOOHHK..",
    "...KHHJJJOTJJJJJJJJJOOOOOOOTTTOOOIIIKKKIOOOOOOOOOOHHK.",
    "...KHHJJJJOTTJJJJOOHHOTTTTTTOOOJIIIKKWWKIOOOOOOOOOOHK.",
    "....KHHJJJOOJJOOOOOOOHHOOOOOOOHTIIIKKWWKITOOOOOOOOOHHK",
    ".....KHHJJJOOOOOOOOOOOOHHHOOHHOTIIKKKKKKKTOOOOOOOOOJHK",
    "......KHHJJJOOOOOJJJOOOOOOHHOOOTIIKKKKKKKTOOOKOOOOOHHK",
    "......KHHHJJJOOOOTOOOOOOOOOOOOOTIIKKKKKKKTOOOOKOOOOHK.",
    ".......KHHHJJJOOOOTOOOJJJJJOOOOTTIIHHHHKTTOOOOOKKKKKK.",
    "........KHHJJJJOOOOOOOJJJJJOOOOOTTIKKKKKTOOOOOOHHHHHK.",
    "........KHHHJJJJOOOOOOTJJJJOOOOJOTTTKKKTOOOJJJJJJHHK..",
    ".........KHHHJJJJOOOOOOTTOOOOOOOOOTTTTTJJJJJJJJHHKK...",
    "..........KHHHJJJJOOOOOOOOOJJJJJJJJJTJJJJJJHHHHKK.....",
    "...........KHHHHJJJJJJJJJJJJJJJJJJJJJTJJHHHHHKK.......",
    "............KKHHHHJJJJJJJJJJJJJJJJJJJHHHHKKKK.........",
    "..............KHHHHHJJJJJJJJJJJJJHHHHHKKK.............",
    "...............KHHHHHHJJJJJHHHHHHHKKKK................",
    "................KKHHHHHHHHHHHHHKKK....................",
    "..................KKKKHHHHHKKKK.......................",
    "......................KKKKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 48;
    const phase=t*Math.PI/24;
    for(const part of [tail,fin]){
      each(part,(x,y,c)=>{
        const dy=part===tail?Math.sin(phase)*(13-x)*.28:Math.sin(phase*2+x*.24)*(y<22?-.95:.95);
        dot(x,y+Math.round(dy),c);
      });
    }
    paint(body);
    return canvas;
  };
})();
return flounder_iso;
},
function(){
const eel_iso = (() => {
  // ウナギ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#322531", B: "#4a4045", S: "#736465",
    A: "#caac83", C: "#ebeefa", W: "#fffefa", p: "#ffbfa5",
    F: "#fff0ca", J: "#a95c31"
  };
  const eel = { x: 0, y: 2, rows: [
    ".............................................DD...............",
    ".........................................DBSSSSBBBB...........",
    "......................................DDSSSSSSSSSSBBB.........",
    ".....................................DSSSSSSSSSSSSSSBBB.......",
    "....................................DSSSSSSSSSSSSSSSBBBB......",
    "...................................DSSSSSSSCCCCSSBBBBBBBB.....",
    "..................................DSSSSSSCCSSBBBBBBBBBBBBB....",
    ".................................DBSSSSCCSSBBBBBBBBBBBBBBBB...",
    "........DDDD....................DDSSSSCSSBBBBBBBBBBBBBBBBBBB..",
    ".....DDBBBBBBD..................DBSSSCSSBBBBBBBBBBBBBBBBBBBB..",
    "....DDBBSSSBBBDD...............DDBSSSCSSBBBBBDDDDKKKKKBBBBBBD.",
    "...DDBSSSSSSSBBBD..............DDBSSCSSBBBBDDDDDKKKKWWKBBBBBBD",
    "..DBSSSSSSSSSSSBBD.............DBBSSCSSBBDDDDDDDKKKKWWKDDBBBBD",
    ".DBBBBBSSSSSSSSSBBD...........DDBSSCSSBBBDDDDDDDKKKKKKKDDDKKBD",
    "DBBBBDDDDBBSSSSSSBB...........DDBSSSSBBBDDDDDDDDKKKKKKKDDDKKDD",
    ".DDDDDDDDDDBBBSSSBBD..........DBBSSSSBBBKDDDDDDDKJJJJKDDDDAAAD",
    "..DDDDDDDDDDDBBSSSBBD........DDBSSSSBBKKBKDDDDDDDKKKKDAAAAAFFD",
    "........DDDDDDBBSSSBBD.......DBBSSSBKKBBSBKDppppDDAAAAAAAFFFFD",
    "..........ADDDBBBSSBBDD....DDBBSSSBKBBSSBBBKppppFFFFFKFFFFFFAK",
    "..........DDDDDBBBSBBBBD.DDDBBBSSBKBSSSSBBBKFFFFFFFFFFKFFFFFK.",
    "...........ADDDDBBBBBBBBBDDBBBBSBBKBSSSBBBKFFFFFFFFFFFFKKKKK..",
    "...........DADDDBBBSBBBBBBBBBBSBBKBSSSSBDBKFFFFFFFFFFFFFFAAD..",
    "............ADDDDBBBSBBBBBBBBSBBBKBSSSBDBBKAAAFFFFFFFFFAADD...",
    "............DADDDBBBBSSBBBSSSBBBKBSSSDDBBKDAAAAAAAAAAAAADD....",
    "............DAADDDBBBBBSSSBBBBBBKBSBDBBBBKDDDDDAAAAADDDD......",
    ".............DADDDDBBBBBBBBBBBBDKBBBBBBKKA..DDDDDDDDD.........",
    ".............DAADDDDBBBBBBBBBBDDKBBBBKKAA.....................",
    "..............DAADDDDDBBBBBBDDDDKBBKKAAA......................",
    "..............DAAFDDDDDDDDDDDDDDDKKFAAAA......................",
    "...............DAAFDDDDDDDDDDDDDFFFFAAA.......................",
    "...............DAAFFDDDDDDDDDDDFCFFAAA........................",
    "................DAAFFDDDDDDDDFCCFFFAA.........................",
    "................DAAFFFFFDDDDCCCFFFAAD.........................",
    ".................DAAFCCCCCCCCCFFAAAD..........................",
    ".................DDAAFCCCCCCCFFAAADD..........................",
    "..................DDAAAFCCCFFAAADDD...........................",
    "...................DDDAAAAAAAAADD.............................",
    ".....................DDAAAAAADDD..............................",
    "......................DDDDDDDD................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 18, 1, 1);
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
    const t = frame % 48;
    const phase=t*Math.PI/24;
    for(const rim of [true,false])each(eel,(x,y,c)=>{
      const wave=Math.max(0,36-x*.87);
      const dy=Math.round(Math.sin(phase-wave*.138)*(.8+wave*.119));
      if(rim)disc("K",x,y+dy,1);
      else dot(x,y+dy,c);
    });
    return canvas;
  };
})();
return eel_iso;
}
]);
