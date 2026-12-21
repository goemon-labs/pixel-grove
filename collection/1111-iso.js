window.pixelBatch("1111-iso",[
function(){
const seagull_iso = (() => {
  // カモメ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#7c8da8",
    A: "#abbed9", C: "#dfe9f8", W: "#fffefa", G: "#ffbf2f",
    Y: "#fff28a", p: "#ffbfa5", J: "#a95c31"
  };
  const gull = { x: -3, y: 9, rows: [
    "..........................................KKKKKKKKK..............",
    "........................................KKWWWWWWWWWKK............",
    "......................................KKWWWWWWWWWWWWWK...........",
    ".....................................KCWWWWWWWWWWWWWWWK..........",
    "......................KKKKKKKKKKKKK.KCWWWWWWWWWWWWWWWWWK.........",
    ".KKK..............KKKKCCCCCCCCCCCCCKCWWWWWWWWWWWWWWWWWWWK........",
    "KBBBKKKKKKK.....KKCCCCCCCCWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWK.......",
    ".KBAAAAAAAAKKKKKCCCCCCCWWWWWWWWWWWWCWWWWWWWWWWWKKKWWWWWWWK.......",
    "..KBAAAAAAAAAAACCCCCCCWWWWWWWWWWWWCCWWWWWWWWWWKKWWKWWWWWWK.......",
    "...KBAACCCCAAACCCCCCCWWWWWWWWWWWWWCWWWWWWWWWWWKKWWKWWWWWWWK......",
    ".KKKBBAAAAACCCCCCCCCWWWWWWWWWWWWWWCWWWWWWWWWWWKKKKKWWWWWWWK......",
    "KBBBBBAAAWWAACCCCCCWWWWWWWWWWWWWWWCWWWWWWWWWWWKBBBKWWWWWWWK......",
    ".KBBBBBAAAAWWCCCCCCWWWWWWWWWWWWWWWCWWWWWWWWWWWWKKKWWWWWGGGGKK....",
    "..KKBBBBAAAASCCCCCCWWWWWWWWWWWWWWWCWWWWWWWWpppppWWWWGYYYYYYYGKK..",
    "....KKBBBAAASCCCCCCWWWWWWWWWWWWWWWCCWWWWWWWpppppWWWWGGGGGGGGYYGK.",
    "......KKBBBBSCCCCCCWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWJGGGGGGGGGGGK.",
    "........KKBBSSCCCCCCWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWJJJJJJJJJJGGGK",
    "..........KKSSSCCCCCWWWWWWWWWWWWWWWCCAWWWWWWWWWWWWWWWJJJJJKKKJJGK",
    "............KSSSCCCCCWWWWWWWWWWWWWWCCCAWWWWWWWWWWWWWWWWCKK...KKJK",
    "............KSSSSCCCCCWWWWWWWWWWWWWWCCCAWWWWWWWWWWWWWWCK.......K.",
    ".............KSSSSCCCCCWWWWWWWWWWWWWWCCCAAAWWWWWWWWWWCK..........",
    "..............KSSSSCCCCCCWWWWWWWWWWWWWCCCCWAAAWWWWWCCK...........",
    "...............KSSSSSCCCCCCWWWWWWWWWWWWWCCCCCCCCCCCKK............",
    "................KKSSSSSCCCCCCWWWWWWWWWWWWWCCCCCCCSK..............",
    "..................KSSSSSSSCCCCCCWWWWWWWWWWWWWCCSSK...............",
    "...................KKSSSSSSSSSCCCCCCCCCCCCCSSSSKK................",
    ".....................KKKSSSSSSSSSSSSSSSSSSSSSSK..................",
    "........................KKKKSSSSSSSSSSSSSSSKKK...................",
    "............................KKKKKKKKKKKKKKK......................"
  ] };
  const farWing = { x: 25, y: -5, rows: [
    "......................K.",
    "....................KKDK",
    "...................KDDDK",
    ".................KKDDDDK",
    "................KDDDDDDK",
    "..............KKDDDBDDK.",
    ".............KDDDDBDDDK.",
    "...........KKDDDBBDDDDK.",
    "..........KDDDDBDBBDDK..",
    ".........KDDDDBBBBDDK...",
    "........KDDDBABBBBDDDK..",
    ".......KDDDAABBBBDDDDK..",
    "......KDDAABSSSSBDDDK...",
    ".....KDDABSSSSSBDDDDK...",
    "....KDDASSSSSSBBBBDDK...",
    "...KDBSASSSSSSBBBDDK....",
    "..KDBBASSSSSSBBBBDDK....",
    "..KDBASSSSSSBBBBDDK.....",
    "..KDBSSSSSSSSBBDDK......",
    "..KBSSSSSSSSSBDKDDK.....",
    ".KDBSSSSSSSSBBBBDK......",
    ".KDSSSSSSSSSBBBDDK......",
    ".KDSSSSSSSSBBBDDK.......",
    ".KSSSSSSSSSBBDDK........",
    ".KBBBBSSSSBBDDDK........",
    ".KBBBBBBBBBDDDK.........",
    "KDBBBBBDDDDDDK..........",
    "KDDDDDDDDDDDK...........",
    "KDDDDDDDDDDDK...........",
    "KDDDDDDDDDDK............",
    ".KKKKDDDDDK.............",
    ".....KKKKK.............."
  ] };
  const up = { x: -2, y: -5, rows: [
    ".KK................................",
    "KDDKK..............................",
    "KDDDDKKK...........................",
    "KDDDDDDDKK.........................",
    ".KDDDDDDDDKK.......................",
    "..KDDDDCDSDDKK.....................",
    "...KDDDDCCSSDDKK...................",
    "..K.KDDDDBCCAWDDK..................",
    ".KDKKDDDDBBSCCWWDKK................",
    ".KDDDKDDDDBBSSCCWWCKK..............",
    ".KDDDDDDDDDBBSSACCWWCK.............",
    "..KDDDDDDDDDBBSSACCCWWKK...........",
    "...KDBDDDDDDBBSSSACCCCWCK..........",
    "....KDBBDDDDSSSSSAACCCCWCK.........",
    ".....KDDBBDDDSSSSSAACCCCWCK........",
    ".....KKDDDBBDDSSSSSACCCCWCCK.......",
    "....KDDKDDBBBBDBSSSSACCCCWCCK......",
    "....KDDDDDDBBBBBBSSSSACCCCWCK......",
    ".....KDDDDDDBBBBBBAAACACCCCWCK.....",
    ".....KDDDBDDDBBSSSBAAACCCCCCWCK....",
    "......KDDDBBDDBBSSSSAAACCCCCWCCK...",
    "......KDDDDDBBDBBSSSSAAACCCCCWCK...",
    ".......KDDDDBBBDDBSSSAAACCCCCCWCK..",
    "........KDDDDBBBDDBSSSAAACCCCCWCCK.",
    ".........KKDDDBBBBDBBSSAAACCCCCWCK.",
    "...........KDDDBBBBBAAAACCCCCCCWCK.",
    "............KDDDBBSSSAAAACCCCCCCCCK",
    ".............KDDDBBSSSAAAACCCCCCCCK",
    "..............KDDDDDSSSAAAAACCCCCC.",
    "...............KKDDDDDSSAAAAACCCA..",
    ".................KDDDDDSSAAAAAAAA..",
    "..................KKKKDDDDAAAAAA...",
    "......................KKKKK.DDDD..."
  ] };
  const flat = { x: -2, y: 20, rows: [
    ".................KKKKKKKKKKKKK.....",
    "............KKKKKDDDDDCCCCCCCCCCC..",
    ".........KKKDDDDDDCCCCWWWWWWWWWCCC.",
    "......KKKDDDDDDCCCWWWWCCCCCCCCCCCC.",
    "....KKDDDDDCCCWWWWCCCCCCCCCCCCCCCCC",
    "...KDDDDSCCCWWCCCCCCCCCCCCCCCCCCCCC",
    "..KDDDSSSSCCCCCCCCCCCCCCCCCCCCCCCS.",
    ".KDDDDDSSSSCCCCCCCCCCCCCCCCCCCSSS..",
    "KDDDDDDBBBBBCCCCCCCCCCCCCCSSSSSD...",
    "KDBBBBBDSSSSCCCCCCCCCCSSSSSSSSD....",
    "KDDDDDDDSSSBBBBBSSSSSSSSSSSDDK.....",
    ".KDDDDBBBBBSSSSSSSSSSSSDDDKKK......",
    "..KDDDDDDDDDDSSSSSSDDDDKKK.........",
    "...KKKKDDDDDDDDDDDKKKKK............",
    ".......KKKKKKKKKKK................."
  ] };
  const down = { x: -1, y: 22, rows: [
    ".........................K...CC....",
    ".......................KKCCWWWCC...",
    "......................KCWWWCCCCC...",
    "....................KKCWCCCCCCCCC..",
    "...................KAWWCCCCCCCCCA..",
    ".................KKAWCCCCCCCCCCAAAK",
    "................KDCWCCCCCCCCCAAAAK.",
    "...............KDWWCCCCCCCCCAAAADK.",
    ".............KKDWCCCCCCCCCCAAAABK..",
    "............KDAWCCCCCACCCAAAAABK...",
    "...........KDAACCCCAACCAAAAAASDK...",
    "..........KDAACCCAAAAAAAAAAASSK....",
    ".........KDDAACAAASAAAASSAASSK.....",
    "........KDDSAAAASSAAAASSSASDK......",
    "......KKDDBSAASSSSAASSSSSSDK.......",
    ".....KDDBBSSDSSBSASSSSSSSDDK.......",
    "....KDDBBSDDBBBSSSSSBSSBDDK........",
    "...KDDDDDDBBBBBDSSBBSSBDDK.........",
    "..KDDDDDDBBBBDDSBBBSBDDDK..........",
    "...KDDDDBBBBDBBBBBBBDDKK...........",
    "..KDDDDBBBDDDDBBBBDDKK.............",
    "..KDDDBBDDBDDDBBDDDK...............",
    ".KDDDDDBBDDDDBBDDKK................",
    "KDDDDBBDDDDDBDDDK..................",
    ".KKKBDDDDDDDDDKK...................",
    "..KDDDDDDDDDKK.....................",
    "..KDDDDDDKKK.......................",
    ".KDDDKKKK..........................",
    "..KKK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase=t*Math.PI/18;
    const spread=Math.cos(phase);
    const dy=Math.round(1.7*Math.sin(phase+.5));
    if(spread>=0)stretch(farWing,28,24,1,Math.max(.22,spread),0,dy);
    else stretch(down,26,26,.76,-spread*.9,13,dy);
    paint(gull,0,dy);
    if(Math.abs(spread)<.28)paint(flat,0,dy);
    else {
      const wing=spread>0?up:down;
      const height=Math.round(wing.rows.length*Math.abs(spread));
      const top=26+Math.round((wing.y-26)*Math.abs(spread))+dy;
      for(const edge of [true,false]){
        for(let j=0;j<height;j++){
          const row=wing.rows[Math.floor((j+.5)*wing.rows.length/height)];
          for(let i=0;i<row.length;i++){
            const c=row[i], x=wing.x+i, y=top+j;
            if(c==="."||c==="K")continue;
            if(edge) {
              if(x<26||Math.abs(y-dy-25)>4)disc("K",x,y,1);
            } else dot(x,y,c);
          }
        }
      }
    }
    return canvas;
  };
})();
return seagull_iso;
},
function(){
const heron_iso = (() => {
  // サギ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#322838", B: "#675a70", S: "#9993ae",
    A: "#abbcd6", C: "#deebf8", W: "#fffefa", G: "#ffbf2f",
    Y: "#fff28a", O: "#d58a4e"
  };
  const legs = { x: 11, y: 32, rows: [
    ".......K............K.......",
    "......KDK..........KDK......",
    "......KDK..........KDK......",
    ".....KDK..........KDK.......",
    ".....KDK..........KDK.......",
    "....KBDK.........KBDK.......",
    "....KBK..........KBK........",
    "...KBDK.........KBDK........",
    "...KBDK.........KBDK........",
    "...KDK..........KDK.........",
    "..KDDDK........KDDDK........",
    "...KDK..........KDK.........",
    "...KDK..........KDK.........",
    "...KDK..........KDK.........",
    "...KDK..........KDK.........",
    "...KDK...........KDK........",
    "...KDK...........KDK........",
    "....KDK..........KDK........",
    "....KDK..........KDKKKKKK...",
    "....KDK.......KKKOOGGGGGGKK.",
    "....KDK......KOOOKKOOOOOKGGK",
    "....KDK.......KKK..KOKKKOOK.",
    "....KDKKKKKK........KOK.KK..",
    ".KKKOOGGGGGGKK.......K......",
    "KOOOKKOOOOOKGGK.............",
    ".KKK..KOKKKOOK..............",
    ".......KOK.KK...............",
    "........K..................."
  ] };
  const plume = { x: -3, y: 17, rows: [
    ".................KKKKKKKKKKKK............",
    "..............KKKCCCCCCCCCCCCKKK.........",
    ".............KCCCCCCCWWWWWWWWWWCKK.......",
    "...........KKCCAAWWWWWWWWWWWWWWWWWKK.....",
    "..........KCAAWWWWWWWWWWWWWWWWWWWWWWK....",
    ".........KCACWWWWWWWWWWWWWWWWWWWWWWWWK...",
    "........KSCCWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    ".......KSCCWWWWWWWWWWWWWWWWWWAWWWWWWWWWK.",
    ".......KCCWWWWWWWWWWCWWWWWWWCAWWWWWWWWWK.",
    "......KCCWWWWCCWWWCCWWWWCCWWAWWWWWWWWWWWK",
    ".....KACWWCCCCWWCCCCWWCCCCWCAWWWWWWWWWWWK",
    "....KACCCCCCCCCCCCCWCCCCCCCAWWWWWWWWWWWWK",
    "...KACCCCCCCCAACCCCCCCCCCAAWWWWWWWWWWWWWK",
    "..KACCCCCCCAACCCCCACCCCCACAWWWWWWWWWWWWWK",
    ".KACCCAAAAAAACCCAACCCCAACAWWWWWWWWWWWWWWK",
    "KAAAAAAAAAAACCAAACCCCAAAAAWWWWWWWWWCWWWCK",
    ".KAAAAAAAAAAAAAAAAAAAAAWWWWWWWWWWWWCWWWBK",
    "..KKAAAAAAAAAAAAAACCWWWWWWWWWWWWWWCWWWCK.",
    "....KBBBBBSSSSCCCCCCCWWWWWWWWWWWCCWWWCK..",
    "...KBBBBBBBBSSSCCCCCCCCWWWWWWWCCWWWCSBK..",
    "....KKKKKKKKKSSSSCCCCCCCCCWWWWWWWCCBBK...",
    ".............KKSSSSSCCCCCCCCCCCCSBBBK....",
    "...............KKKSSSSSSSSSSSSSBBBBK.....",
    "..................KKKKKBBBBBBBKKKKK......",
    ".......................KKKKKKK..........."
  ] };
  const neck = { x: 18, y: 1, rows: [
    "..........KKKKKK......",
    ".......KKKCCCCSSK.....",
    ".....KKCCCWWWWCSSK....",
    "....KCCWWWWWWWCSSSK...",
    "...KCWWWWWWWWWCCSSK...",
    "..KSCWWWWWWWWCCSSSK...",
    "..KCWWWWWWWCCCCSSSK...",
    ".KSCWWWWWCCCCSSSSSK...",
    ".KCWWWWCCCCSSSSSSK....",
    "KSCWWWWCCCSSSSSSK.....",
    "KCCWWWWCCSSSSSKK......",
    "KCCWWWWCCSSKKK........",
    "KSCCWWWCCCSSK.........",
    "KSCCWWWWCWCSSK........",
    "KSSCCWWWCWWCSSKK......",
    ".KSCCCWWWCWWCCSSK.....",
    ".KSSCCCWWWWWWWCSSK....",
    "..KSSCCCCWWWWWWCSSK...",
    "...KSSSCCCWWWWWWCSSK..",
    "....KSSSCCCWWWWWCSSSK.",
    ".....KSSSCCCCWWWWCSSK.",
    "......KKSSSCCWWWWCSSSK",
    "........KSSSCCWWWCCSSK",
    ".........KSSCCWWWCCSSK",
    "..........KSCWWWWCCSSK",
    "..........KSCWWWWCCSSK",
    "..........KCCWWWCCSSSK",
    "..........KCWWWWCCSSSK",
    "..........CWWWWWCCSSSK",
    ".........CWWWWWCCSSSK.",
    "........SCWWWWCCCSSSK.",
    "........CCWWWCCCSSSSK.",
    "........SCCCCCCSSSSK..",
    "........SCCCCCSSSSK...",
    "........SSSCSSSSSK....",
    ".........SSSSSSS......",
    "..........SSSSS......."
  ] };
  const head = { x: 14, y: -1, rows: [
    "..............KKKKKKKKK.....................",
    "............KKWCWWWWWWWKK...................",
    "..........KKCCWWWWWWWWWWWKK.................",
    "........KKWCWWWWWWWWWWWWWWWK................",
    "......KKSWCCWWWWWWWWWWWWWWWK................",
    ".....KSSWWCWWWWWWWWWWWWWWWWWKKK.............",
    "....KSSWWCCWWWWWWWWWWWWWWYYYGGGKK...........",
    "...KSWWWWCCWWWWWWWWWWWWWOGGGYYYGGKK.........",
    "...KWWWWWCCCWWWWWWWWWWWWOGGGGGGYYGGKK.......",
    "..KWWWWSWWCCWWWWWWWWWWWWWGGGGGGGGYYGGKK.....",
    ".KWWSSSWWWCCCCWWWWWWWWWWWOOOOGGGGGGYYGGKK...",
    "KSSSKKKWWSSCCCCCWWWWWWWCCOOOOOOOOOOGGGGGGKK.",
    ".KKK..KSSSSSCCCCCCCCCCCCCKKKKKKOOOOOOOOOGGGK",
    ".....KSSK......CCCCCCCKKK......KKKKKKKKKKKK.",
    "......KK..........KKKK......................"
  ] };
  const eye = { x: 32, y: 3, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };
  const blink = { x: 31, y: 6, rows: [
    "DDDDDD",
    ".DDDDD"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 64;
    const peer=pulse(t,8,23,36,53);
    const x=Math.round(3*peer),y=-Math.round(4*peer);
    paint(legs);
    paint(plume);
    stretch(neck,27,27,1,1+.19*peer);
    paint(head,x,y);
    paint((t>25&&t<29)||t===50?blink:eye,x,y);
    return canvas;
  };
})();
return heron_iso;
},
function(){
const woodpecker_iso = (() => {
  // キツツキ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#31293e", B: "#544f6b", A: "#bbbdd7",
    C: "#ebeefa", W: "#fffefa", R: "#ff3032", M: "#951633",
    P: "#fc9373", O: "#d58a4e", T: "#f5b671", J: "#a95c31"
  };
  const grip = { x: 15, y: 28, rows: [
    "..................K..........",
    ".................KTK.........",
    "................KTTTK........",
    "................KTTTK........",
    "................KTTTK........",
    ".....K..........KTTTK........",
    "....KTK.........KTTTK........",
    "...KTTTK........KTTTK........",
    "...KTTTK........KOTTTK.......",
    "...KTTTK........KOTTTK.......",
    "...KTTTK.........KTTTK.......",
    "...KTTTK.........KTTTK.......",
    "...KTTTK.........KTTTK.......",
    "...KOTTTK........KTTTK.......",
    "...KOTTTK........KTTTKK......",
    "....KTTTK........KOOTTTKKK...",
    "....KTTTK......KKOOTTTTTTTK..",
    "....KTTTK.....KOOOOOTTTTTTTK.",
    "....KTTTK....KOOOOOKOOOTTTTTK",
    "....KTTTKK....KOOKK.KOOOOOTK.",
    "....KOOTTTKKK..KK....KKKOOOK.",
    "..KKOOTTTTTTTK..........KOK..",
    ".KOOOOOTTTTTTTK..........K...",
    "KOOOOOKOOOTTTTTK.............",
    ".KOOKK.KOOOOOTK..............",
    "..KK....KKKOOOK..............",
    "...........KOK...............",
    "............K................"
  ] };
  const body = { x: -2, y: 12, rows: [
    ".........................KKKKKKKK............",
    ".......................KKDDDDDDDDKKK.........",
    ".....................KKDDDDDDDDDDDDDK........",
    "....................KDDDDDDDDDDDDDDDDK.......",
    "...................KDDDDDKKDDDDDDDADDDKK.....",
    "..................KDDDKKKKKKKKDAACWWWWWWK....",
    ".................KDDKKKKKKKKKKKKKKWWWWWWWK...",
    "................KDDKKKKKKKKKKKKKKKKKWWWWWWK..",
    "................KKKKDDBWWWWDKKKKKKKKKKWWWWWK.",
    "...............KKKKDDWWWWWWWDKKKKKKKKKKKWWWK.",
    "..............KDKKDDWWWWWWWWDDDKKKKKKKKKKKWWK",
    "..............KKKDBWWWWWWWWWDDDDKKKKKKKKKKKKK",
    ".............KKKDBWWWWWWWWWWDDDDKKKKKKKKKKKKK",
    "............KKKDBBWWWWWWWWWWDDDDKWWKKKKKKKKKK",
    "............KKDDBWWWWWWWWWWWDDDKKWWKKKKKKKKKK",
    "...........KKDDBBWWWWWWWWWWDDDDKKWWWKKKKKKKKK",
    "...........KKDDBBWWWWWWWWWWDDDDKKWWWWKKKKKKKK",
    "..........KKDDBBBWWWWWWWWWDDDDDKWWWWWWKKKKKKK",
    "..........KKDDBBBWWWWWWWWDDDDDKKWWWWWWKKKKKKK",
    "..........KKDDBBBWWWWWWWDDDDDDKKWWWWWWWKKKWCK",
    ".........KKKDBBBBBWCWWDDWWWDDKKWWWWWWWWWWWWCK",
    ".........KKDDBBBBCCBCCDWDWDDKKKWWWWWWWWWWWWK.",
    ".........KKDDBBCCBDDCDDWDWDKKKWWWWWWWWWWWWCK.",
    ".........KKDBBCBBDCCDDWDWDKKKKWWWWWWWWWWWCK..",
    ".........KKDBBBBDCDDDDDDDKKKKWWWWWWWWWWWWCK..",
    ".........KDBBBDDBDDDCDDDKKKKCWWWWWWWWWWWCK...",
    "........KDDBDDDBDDCCDCDKKKKCCCWWWWWWWWWCK....",
    "........KBDDDDBDDCDDDDKKKKKCCCCWWWWWWCCDK....",
    ".......KDBDDBBDDKKKKKKKKKKAACCCCCCCCCCDK.....",
    ".......KBDDBDDKKKKKKKKKKAAAAAACCCCCCADK......",
    "......KBBDBBKKKKKKKKKKKRRAAAAAAAAAAADK.......",
    ".....KDBBBBDDKKKKKKKKRRRRRRAAAAAAADDK........",
    ".....KBBBBDDKDDDKKDDRRRRRRRRRDADDDKK.........",
    "....KBBBBDDKDDDDDDKKKKKRRRRDDDDDKK...........",
    "....KBBBDDKDDDDDDK.....KKKKKKKKK.............",
    "...KBBBDDKDKDDDKK............................",
    "..KDBDDDKKKKDKK..............................",
    "..KBDDDKK...K................................",
    ".KDDDDKK.....................................",
    ".KDDKK.......................................",
    "KDKK.........................................",
    ".K..........................................."
  ] };
  const head = { x: 6, y: -5, rows: [
    "......................KK...........................",
    "....................KKMMKKKK.......................",
    "..................KKMMRRMMMMKK.....................",
    "......KKKKK.....KKMMRRRRRRRMMMK....................",
    ".....KMMMMMKKKKKMMMRRRPPRRRRRMMK...................",
    "......KMMMMRRRMMMRRRRPPPPPPRRRMMK..................",
    ".......KKMMMRRRRRRRPPPPPPPPPRRRMMK.................",
    "......KKKKKMMMRRRPPPPPPPPPPPPPRRRMK................",
    "...KKKMMMMMMRPPPPPPPPPRRRRRPPPPRRRMK...............",
    ".KKMMRRRRRRPPPPPPPPPRRRRRRRRRRRRRRRMK..............",
    "KMMMMMMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK..............",
    ".KKKMMMMMMMRRRRRRRRRRRRRRRMMMMRRRRRRMK.............",
    "....KKKKMMMRRRRRRRRRMMMMMMMMMMMMRRRRRK.............",
    "........KMRRRRRRMMMMMMMMMWWWWMMMMMMRRK.............",
    ".......KRRRRMMMMMMMMMCWWWWWWWWWMMMMMMK.............",
    "......KRRMMMMMMMMMCCCWWWWWWWKKKWWMMMMMK............",
    ".....KMMMMMMMMMMBCCCCWWWWWWKKWWKWWWDBBKK...........",
    "....KMMMMMMMMMBBBCCCCWWWWWWKKWWKWWWDAABBKK.........",
    "...KMMMMKMMMMDDDDDCCCWWWWWWKKKKKWWWDBBAAABKK.......",
    "..KMMKKKKMMMDDDDDDDDCWWWWWWKJJJKWWWBBBBBBAAAKK.....",
    "...KK...KMMMDDDDDDDDDWWWWWWKJJJKWWWBBBBBBBBBAAKK...",
    ".......KMMMDDWWDDDDDDDWWWWWWKKKWWWDBBBBBBBBBBBBBKK.",
    ".......KMMDDWWWWWDDDDDWWWWWWWWWWWWDDDDDDDDBBBBBBBBK",
    ".......KMDDWWWWWWWWDDDDWWWWWWWWWWDDDDDDDDDDDDDDDKK.",
    "......KDDDWWWWWWWWWWDDDDDWWWWWWWDDDDDDDDDKKKKKKK...",
    "......KDDWWWWWWWWWWWWDDDDDDDDWWDDDWCKKKKK..........",
    ".....KDDWWWDDDWWWWWWWWDDDDDDDDDDDDCDK..............",
    ".....KDWWDDDDDDDBWWWWWWWDDDDDDDDDCDK...............",
    ".....KDDDDDDDDDDDDWWWWWWWDDDDDDDCDDK...............",
    "....KDDDDDDDDDDDDDDDWWWWWWDDDDDDDKK................",
    "....KDDDDDDDDDDDDDDDDWWWWWWDDDDKK..................",
    "....KDDDDDDDDD..DDDDDDWWWWDDDKK....................",
    "...KDDDDDD........DDDDDDWDDKK......................",
    "...KDDKKK..........DDDDDDKK........................",
    "....KK...............DD............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 48;
    const peck=pulse(t,6,9,10,16)+pulse(t,16,19,20,28);
    const windup=pulse(t,0,4,5,7);
    const x=Math.round(4*peck-2*windup);
    paint(grip);
    bend(body,(j,y)=>x*Math.max(0,32-y)/28);
    paint(head,x,Math.round(2*peck));
    return canvas;
  };
})();
return woodpecker_iso;
},
function(){
const lizard_iso = (() => {
  // トカゲ　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", Y: "#fff291", O: "#ca7026", V: "#164231",
    N: "#24783c", U: "#55b835", L: "#a3e638", F: "#fff2ce"
  };
  const backlegs = { x: 13, y: -1, rows: [
    "..........K......................",
    ".......K.KUK.....................",
    "......KUKUUUKK............K......",
    ".....KUUUKUKKUK........K.KUK.....",
    "......KUUKUKUUUK......KUKUUUKK...",
    ".......KUUNKUUK......KUUUKUKKUK..",
    ".....KKNNUUUKKUK......KUUKUKUUUK.",
    "...KKNNNNUUUUUUUK......KUUNKUUK..",
    "..KNNNNNNNUUKKUK.....KKNNUUUKKUK.",
    ".KNNNNNVNNUUUKK....KKNNNNUUUUUUUK",
    "KVNNNVVVVKKUK.....KNNNNNNNUUKKUK.",
    "KVVNNNVKK..K.....KNNNNNVNNUUUKK..",
    ".KVNNNVK........KVNNNVVVVKKUK....",
    ".KVNNNVK........KVVNNNVKK..K.....",
    ".KVVNNNK.........KVNNNVK.........",
    "..KVNNNVK........KVNNNVK.........",
    "..KVVNVVK........KVVNNNK.........",
    "...KVVVK..........KVNNNVK........",
    "....KVK...........KVVNVVK........",
    ".....K.............KVVVK.........",
    "....................KVK..........",
    ".....................K..........."
  ] };
  const whip = { x: 1, y: 4, rows: [
    "............K..........",
    "..........KKVK.........",
    ".....KKKKKNUVK.........",
    "....KNNNUUUVK..........",
    "...KNNUUNVVK...........",
    "..KVNUNVVKK............",
    "..KNUNVVK..............",
    ".KNUNVKK...............",
    "KVNUVVK................",
    "KVNUVK............KK...",
    "KNUNVK...........KVNK..",
    "KNUNNVK........KKNNUK..",
    "KNNNNVK......KKNNUUUNK.",
    "KVNNNNKK...KKNNUUUUNNK.",
    "KVVNUUUNKKKNUULLUUUNNK.",
    ".KVNNULLUUUULLUUUUNNNNK",
    "..KVNNUULLLLUUUUNNNNNNK",
    "..KVVNNNUUUUUUNNNNNNVVK",
    "...KVVVNNNNNNNNNNNVVVVK",
    "....KVVVVVVNNNNNVVVVVK.",
    ".....KKVVVVVVVVVVVVKK..",
    ".......KKVVVVVVVVKK....",
    ".........KKKKKKKK......"
  ] };
  const trunk = { x: 8, y: 10, rows: [
    ".........KKKKKKKKKKKKK................",
    ".......KKNNUUUUUUUUUUUKKK.............",
    "......KNNUUUULLLLLLLLUUUUKK...........",
    ".....KNNUUULLLLLLLLLLLLUUUUKK.........",
    ".....KNUUULLLYYYYYYLLLLLLUUUUKK.......",
    "....KNNULLLYYLLLLLLLLLLLLLLUUUUK......",
    "....KNNLLLLLLLLULLLULLULLLLLLUUUK.....",
    "....KNNUULLLLLNNUUNNUUNLLLLLLLUUUK....",
    ".....KNUUUULLLNUUNNUUNNUUUULLLLLUUK...",
    "....KNNNULUUUUUUUNUUUNNUUUUUUUULLUUK..",
    "...KUNNUUUUUUUUUUUUUNUUUUUUUUUUUUUUUK.",
    "..KVUULLLLLUULUUUUUUUUUUUUUUUUUUUUUUK.",
    "..KULLUUUUUUUULLLUUUUUUUUUUUUUUUUUUUK.",
    ".KVUUUUUUUUUNUUUULLLLLLLUUUUUUUUUUUUVK",
    ".KVUNUUUUUNNNNUUUUUUUUUUUUUUUUUUUUUUVK",
    ".KUNNNNNNNNNNNNNUUUUUULLUUNUUUUUUUUNVK",
    "KVUNNNNNNKVLLLNNNNUULLUUUUNNUUUUUUNVVK",
    "KVVUUNNNKKKLLLLLNNNNLUUUVUNNVUUUNNNVVK",
    ".KVVNUUNUULLLVLLLLNLNNNNUNNVVNNNNNLVK.",
    "..KVVVNUUULLKKLVLLLLLLNVUNNVNNNNLLVVK.",
    "...KVVUUULLLLLLLVVLLLLLVUNNVLLLLLVVK..",
    "....KKVUULLUKKLKKKVVVVLUNNVVLLVVVKK...",
    "......KKLLULLLK...KKKKVUNNNVVVVKK.....",
    "......KLLKLKLLLK.....KVVUUNNNKKKLK....",
    ".....KLLLKLKKLK.......KVVNUUNUULLLKK..",
    "......KLKLLLKK.........KVVVNUUULLKKLK.",
    ".......K.KLK............KVVUUULLLLLLLK",
    "..........K..............KKVUULLUKKLK.",
    "...........................KKLLULLLK..",
    "...........................KLLKLKLLLK.",
    "..........................KLLLKLKKLK..",
    "...........................KLKLLLKK...",
    "............................K.KLK.....",
    "...............................K......"
  ] };
  const face = { x: 29, y: 8, rows: [
    "................KKKKK........",
    "...............KLLLLUK.......",
    ".....KKKKKKKKKKLLLLLLUK......",
    "....KUUULLLLUULLLLLLLUUK.....",
    "...KUULLLFFFFFULLLLKKUUNK....",
    "..KUULLLFFFKKKFULLKKWKUNK....",
    ".KUULLLFFFKWWWKFNLKKKKUNK....",
    ".KUULLLFFKKWWWKKULKOOKNNK....",
    ".KUULLFFFKKKWKKKFNUKKNNNLK...",
    ".KUULLFFFKKKKKKKFNUUNNNLLLK..",
    "KNUUULFFFKOOOOKKFNNNNNLLLLLK.",
    "KNUUUUUFFKOOOOKKNNNYYLLLLLLK.",
    "KNNUUUUFFFKKKKKFNYYLLYYLLLLK.",
    "KNNNUUUUFFFKKKFNLLLLLLNNLLLK.",
    "KNNNUUNNNFFFFFNLLLLLLLNNLLLLK",
    ".KNNNUUUNNNNNLLLLLLLLLLLLLLYK",
    ".KNNNLLUUULVLLLLLLLLLLLLLLUYK",
    "..KNNNLLUUUUVVLLLLLLLLLLLVVYK",
    "...KNNLLLLUUUUVVVVVVVVVVVYYYK",
    "....KNNLLLLLYUUUUUUUUUUUYYYYK",
    ".....KNNLLLLLLYYYYYYYYYYYYYLK",
    "......KNNLLLLLLLLYYYYYYYYLLK.",
    ".......KKNNLLLLLLLLLLLLLLLK..",
    ".........KKKNLLLLLLLLLLLKK...",
    "............KKKKKKKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 19, 1, 1);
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
    const t = frame % 42;
    const taste=pulse(t,7,10,12,15)+pulse(t,16,19,20,23);
    for(const edge of [true,false])each(whip,(x,y,c)=>{
      if(c==="K")return;
      const u=x-2+Math.round(Math.sin(t*Math.PI/21)*Math.max(0,21-y)*.22);
      if(edge)disc("K",u,y,1);
      else dot(u,y,c);
    });
    paint(backlegs);
    paint(trunk);
    paint(face);
    if(taste){
      const x=53+Math.round(6*taste);
      stroke(53,26,x,28,2,"M");
      stroke(53,26,x,28,1,"P");
      stroke(x,28,x+1,26,1,"R");
      stroke(x,28,x+1,30,1,"R");
    }
    return canvas;
  };
})();
return lizard_iso;
},
function(){
const shark_iso = (() => {
  // サメ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1933", D: "#33223a", B: "#314475", S: "#4278ab",
    A: "#76bbe2", C: "#bcdef9", W: "#f4fdff", R: "#f43c49",
    M: "#7e1933"
  };
  const fork = { x: -3, y: 1, rows: [
    ".KK...................",
    "KBBKK.................",
    "KABBBKK...............",
    ".KAABBBK..............",
    "..KAAABBK.............",
    "..KSAAAABKK...........",
    "...KSAAAABBK..........",
    "...KBSAAAABBK.........",
    "....KSSAAAABBK........",
    "....KBSSAAAABBK.......",
    "....KBSSSAAAABK.......",
    ".....KBSSSAAAABK......",
    ".....KBSSSSAAABK......",
    ".....KBSSSSSAAABK.....",
    ".....KBSSSSSSAABK.....",
    "......KBSSSSSSAABK....",
    "......KBSSSSSSSABK....",
    "......KBSSSSSSSSSBK...",
    ".....KBBCCCCSSSSSBBK..",
    ".....KBCCCCCCCCCCSBBK.",
    "....KBBCCCCCCCCBBBBBBK",
    "...KBBCCCCCCCBBBBBBBK.",
    "...KBCCCCCBBBBBBBBBK..",
    "..KBBCCBBBBBBBBBBBK...",
    "..KBCBBBBBKKKKKKKK....",
    "..KBBBBBKK............",
    ".KBBBBKK..............",
    ".KBBKK................",
    "..KK.................."
  ] };
  const fin = { x: 18, y: -3, rows: [
    ".......KKK.....................",
    "......KBBBKK...................",
    "......KBBBBBKK.................",
    "......KBSABBBBKK...............",
    "......KBSSAABBBBK..............",
    "......KBSSSAAABBBK.............",
    "......KBSSSSAAAABBK............",
    "......KBSSSSAAAAABK............",
    ".....KBBSSSSSAAAABBK...........",
    ".....KBBSSSSSSAAAABK...........",
    ".....KBBSSSSSSAAAAABK..........",
    ".....KBBSSSSSSSAAAABK..........",
    ".....KBBSSSSSSSAAAAAK..........",
    ".....KBBSSSSSSSSAAAAK..........",
    ".....KBSSSSSSSSSAAAABK.........",
    "....KBSSSSSSSSSSSAAAAK.........",
    "...KBSSSSSSSSSSSSAAAAK.........",
    "..KBSSSSSSSSSSSSSSSAAK.........",
    ".KBBBBBBBBBBSSSSSSSSSBK........",
    "KBBBBBBBBBBBBBBBBBBBBBK........",
    ".KKKKKKKKKKBBBBBBBBBBBK........",
    "...........KKKKKKKKKKK.........",
    "...............................",
    "...............................",
    "...............................",
    "...............................",
    "...................KK..........",
    "..................KBBKK........",
    "..................KBBBBKKK.....",
    "..................KBBBBBBBKK...",
    "..................KBBBBBBBBBK..",
    ".................KBBBBBBBBBBK..",
    ".................KBBBBBSBBBBK..",
    ".................KBBBBBBSBBBBK.",
    "..................KBBBBBBSBBBK.",
    "...................KBBBBBBSBBK.",
    "....................KKBBBBBSBK.",
    "......................KBBBBBBBK",
    ".......................KKBBBBBK",
    ".........................KKKBBK",
    "............................KK."
  ] };
  const lower = { x: 28, y: 20, rows: [
    ".............KKKKKKK.........",
    ".........KKKKMMMMMMMKKKK.....",
    ".......KKMMMMMMMMMMMMMMMKK...",
    "......KMMMMMMMMMMMMMMMMMMMK..",
    "....KKMMMMMMMMMMMMMMMMMMMMMK.",
    "...KCMMMMMMMMMMMMMMMMMMMMMMMK",
    "..KCCMMMMMMMMMMMMMMMMMMMMMMMK",
    ".KCCCMMMMMMMMMMMMMMMMMMMMMMMK",
    "KCCCCMMMMMMMMMMMMMMMMMMMMMMMK",
    "KCCCCMMMMMMMMRRRRRRRRRMMMMMMK",
    "KCCCCCMMMMRRRRRRRRRRRRRRRMMWK",
    ".KCCCCCMMRRRRRRRRRRRRRRRRRWWK",
    "..KCCCCCWMRRRRRRRRRRRRRRRWWWK",
    "...KCCCCCCWWWRRRRRRRRRWWWWCK.",
    "....KKCCCCCCWWWWWWWWWWWWCCK..",
    "......KKCCCCCCCCCCCCCCCCCK...",
    "........KKKKCCCCCCCCCCKKK....",
    "............KKKKKKKKKK......."
  ] };
  const torso = { x: 7, y: 9, rows: [
    "...................KKKKKKKKKKKKK.......................",
    ".................KKBBSSSSSSSSSSSKKK....................",
    "...............KKBBSAAAAAAAAAAAAAABKK..................",
    ".............KKBSAAAAAAAAAAAAAAAAAAABKKK...............",
    "..........KKKBSAAAACCCCCCCCCCAAAAAAAAABBKK.............",
    "........KKBSSAAAACCAAAAAAAAAAACCCCAAAAAABBK............",
    "......KKBSSAAACCCAAAAAAAAAAAAAAAAAAAAAAAAABKK..........",
    "....KKBSSAAACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBK.........",
    "..KKBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBK........",
    "..BSSAAAAAAAAAAAAAAAAAAASSSSSSSSAAAAAAAAAAAAAASKK......",
    "BSSAAAAAAAAAAAAAASSSSSSSSSSSSSSSSSSSSSAAAAAAAAASBK.....",
    "BSSSAAAAAAAAASSSSSSSSSSSSSSSSSSSSSSSSKKKSSSAAAAASBK....",
    "BBSSSSAAASSSSSSSSSSBSSBSSBSSSSSSSSSSKKWWKSSSSSSAASBK...",
    ".BSSSSSSSSSSSSSSSSSBSSBSSBSSSSSSSSSSKKWWKSSSSSSSSSSK...",
    ".BSSSSSSSSSSSSSSSSBSSBSSBSSSSSSSSSSSKKKKKSSSSSSSSSSBK..",
    "KBBBBCCSSSSSSSSSSSBSSBSSBSSSSSSSSSSSKBBBKSSSSSSSSSSSBK.",
    ".KKBBBBCCCCCSSSSSSSBSSBSSBSSSSSSSSSSSKKKSSSSSSSBBSSSSK.",
    "...KKBBBCCWWWWSSSSSBSSBSSBSSSSSSSSSSSSSSSSSSSSSSSSSSSSK",
    ".....KKBBCCWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK",
    ".......KKBBCCWWWWWWWSSSSSSSSSSSSWWWWWWWWWWWWCCCCSSSSSK.",
    ".........KBBBCWWWWWWWWWWWWSSSSWDWWWWWWWWWWWWWCCCDDCCBK.",
    "..........KKBBCCWWWWWWWWWWWWWWWWDDWWWWWWWWWWWWDDCCBKK..",
    "............KBBBCCWWWWWWWWWWWWWWWWDDDDDDDDDDDDWCBKK....",
    ".............KBBBCCWWWWWWWWWWWWWWWCBBBBBBBBBBBBKK......",
    "..............KKBBBCCWWWWWWWWWWWCBBKKKKKKKKKKKK........",
    "................KKBBBCCCCWWWWWCBBKK....................",
    "..................KKBBBBBCCCCBBKK......................",
    "....................KKKBBBBBKKK........................",
    ".......................KKKKK..........................."
  ] };
  const teeth = { x: 39, y: 31, rows: [
    "DDDDDDDDDDDDD",
    "MWWWMWWWMWWWM",
    "MMWMMMWMMMWMM",
    "..W...W...W.."
  ] };
  const flipper = { x: 16, y: 26, rows: [
    "............AAAAA...",
    "...........AAAAAB...",
    ".........AAAAAAASSB.",
    "......KBAAAAAAASSBBK",
    "......KAAAAAAASSSBK.",
    ".....KBAAAAAASSSBBK.",
    ".....KAAAAASSSSBBK..",
    ".....KAAASSSSSSBBK..",
    "....KBAASSSSSSBBK...",
    "....KBAASSSSSBBK....",
    "...KBAASSSSSBBK.....",
    "...KBASSSSBBBK......",
    "..KBSSSSSBBBK.......",
    "..KBSSSSBBBK........",
    ".KBSSSBBBBK.........",
    ".KBSBBBBKK..........",
    "KBBBBBKK............",
    ".KKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const t = frame % 36;
    const beat=Math.sin(t*Math.PI/9);
    const bite=pulse(t,8,15,19,28);
    stretch(fork,12,24,1-.19*(1-Math.cos(t*Math.PI/9))/2,1,0,Math.round(beat*2));
    paint(fin);
    paint(lower,-Math.round(bite),Math.round(5*bite));
    paint(torso);
    if(bite>.5)paint(teeth);
    paint(flipper);
    return canvas;
  };
})();
return shark_iso;
},
function(){
const tuna_iso = (() => {
  // マグロ　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#16142d", D: "#202042", B: "#203772", S: "#346ba2",
    A: "#7fb4dd", C: "#badff1", W: "#f4fffb", G: "#ffcc29"
  };
  const crescent = { x: -4, y: -4, rows: [
    "..K...................",
    ".KBKK.................",
    "..KBBKK...............",
    "..KBBBBK..............",
    "...KBABBK.............",
    "...KBBABBK............",
    "....KBSABBK...........",
    "....KBBSABBK..........",
    ".....KBSSABBK.........",
    ".....KBBSABBBK........",
    "......KBSSABBK........",
    "......KBBSSABBK.......",
    ".......KBSSSABBK......",
    ".......KBBSSSABBK.....",
    "........KBSSSSABBK....",
    "........KBBSSSABBBK...",
    ".........KBSSSSABBK...",
    ".........KBSSSSABBBK..",
    ".........KBSSSSSABBK..",
    ".........KBSSSSSABBBK.",
    ".........KBSSSSSSABBK.",
    ".........KBSSSSSSSBBBK",
    ".........KBSSSSSSBBBK.",
    ".........KBSSSSSSBBBK.",
    "........KBBASSSSBBBK..",
    "........KBASSSSSBBK...",
    ".......KBBASSSSBBBK...",
    ".......KBASSSSBBBK....",
    "......KBBASSSBBBK.....",
    "......KBASSSBBKK......",
    ".....KBASSSBBK........",
    "....KBASSBBBK.........",
    "....KABSBBKK..........",
    "...KBBSBBK............",
    "..KBBBBBK.............",
    ".KBBBBKK..............",
    ".KBBBK................",
    "KBBKK.................",
    ".KK..................."
  ] };
  const tuna = { x: 8, y: -1, rows: [
    "........................K............................",
    "...............KKK.....KDK...........................",
    "..............KDDDK....KADK..........................",
    "..............KDDDDK..KDBADK.........................",
    "..............KDBDDDK.KDBADDK........................",
    "..............KDBSDDDKKDBBADDK.......................",
    "..............KDBBSDDKKBBBBADDK......................",
    "...........KK.KBBBSBDDDBBBBBADK......................",
    "..........KGGKDBBBBSDDDDDDDDADDKK....................",
    "........KK.KGGGBBDDDDDBBBBBBDDDDDKKK.................",
    ".......KGGKKGGGDDDBBBBBBBBBBBBBBBBDDKK...............",
    ".....KK.KGGGKDDBBBBBBBBBBBBBBBBBBBBBDDKK.............",
    "....KGGKKGGDDBBBBBBBBBBBBSSSSSBBBBBBBBDDK............",
    "..KK.KGGGDDBBBBBBBBSSSSSSSSSSSSSSSSBBBBBDKK..........",
    ".KGGKKGDBBBBBBBSSSSSSSSSSSSSSSSSSSSSSSBBBBDKK........",
    "..KGGDBBBBBSSSSSSSSSSSSCCCCCCCSSSBSSSSSSSBBDDK.......",
    ".KKDBBBBSSSSSSSSSSCCCCCSSSSSSSSSBSSSSSSSCCCSDDK......",
    ".DBBSSSSSSSSSSSCCCSSSSSSSSAAAAAABSSSSSCCKKKCCDDK.....",
    ".DSSSSSSSSSSSSSSSAAAAAAAAAAAAAABSSSSSSCKKWWKCSBDK....",
    ".DSSSSSSSSSSAAAAAAAAAAAAAAAAAAABSSSSSCCKKWWKCCSSDK...",
    ".DAAAAAAAAAAAAAAAAAAAAAAAAAAAABCSSSSSCCKKKKKCCSSSDK..",
    ".DCCCCCCCCCCCCCCCCCCCCCCCCCCCCBWSSSAACCKBBBKCCAASSDK.",
    "KDSCCCCCCCCCCCCCCCCCCCCCCCCWWWBWCSSAAACCKKKCCAAAAASDK",
    ".KKDSCCCCCCCWWWWWWWWWWWWWWWWWWBWCSSAAACCCCCCCAAAAADDK",
    "..KGGDDCCCCCCWWWWWWWWWWWWWWWWWBSCSSAAAAACCCWSSAAAADDK",
    "..KGGGGGDCCCCCCWWWWWWWWWWWWWWWBSCSSAAAAWWDDWWWWWDDDK.",
    "..KGGKGGGGCCCCCCCWWWWWWWWWWWWWBSCSWAAWWWWWWDDDDDCCDK.",
    "...KKKGGGGGGCCCCCCCWWWWWWWWWWWWBWCWWWWWWWWWWWCCCDDK..",
    ".....KGGKGGGGDCCCCCCCWWWWWWWWWWWBWCWWWWWWWWCCCDDKK...",
    "......KKKGGGGGDDCCCCCCCWWWWWWWWWBWWWWWWWWCCCDDKK.....",
    "........KGGKGGGKDDCCCCCCCCCWWWWWWBCCCCCCCCDDKK.......",
    ".........KKKGGGKDDDDDCCCCCCCCCCCCCCCCCCCDDKK.........",
    "...........KGGK.KDDBBDDDDCCCCCCCCDDDDDDKKK...........",
    "............KK..KDBBBBBDDDDDDDDDDDDKKKK..............",
    "................KDBBBDDKKKDBBBDKKKK..................",
    "................KDBDDDK...KBBDDK.....................",
    ".................KDDDK.....KBDK......................",
    ".................KDKK......KDDK......................",
    "..................K.........KDK......................",
    ".............................K......................."
  ] };
  const flipper = { x: 15, y: 19, rows: [
    "...............KKKKKKK.",
    ".............KKAAAAADDK",
    "...........KKAASSSSSSK.",
    ".........KKDASSSSSSSK..",
    ".......KKDAASSSSSSDK...",
    ".....KKDAASSSSSSDDK....",
    "....KDDASSSSSSDDKK.....",
    "..KKDSSSSSSDDDKK.......",
    ".KDDSSSDDDDDKK.........",
    "KDDDDDDDDDKK...........",
    ".KKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 24, 1, 1);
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
    const t = frame % 24;
    const a=Math.sin(t*Math.PI/6);
    const reach=1-.26*(1-Math.cos(t*Math.PI/6))/2;
    stretch(crescent,12,18,reach,1,0,Math.round(a));
    paint(tuna);
    bend(flipper,(j,y)=>(y-19)*Math.sin(t*Math.PI/12)*.25,Math.round(a));
    return canvas;
  };
})();
return tuna_iso;
},
function(){
const carp_iso = (() => {
  // コイ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", W: "#fffef8", O: "#c46727", H: "#6d3327",
    T: "#e69937", F: "#ffefb4", I: "#fed177", J: "#9a4623",
    j: "#492338"
  };
  const tail = { x: -2, y: 2, rows: [
    "..KKKKKK...............",
    ".KHHHHHHKK.............",
    ".KHJJJJJHHK............",
    ".KHJOJJJJHHK...........",
    ".KHJOTOJJJHHKK.........",
    "..KHOOTOJJJJHHK........",
    "..KHJOOTOJJJJHHK.......",
    "..KHJOOOTTOJJJHHK......",
    "..KHJOOOOOTOJJJHK......",
    "..KHJOOOOOOTOOJJHK.....",
    "..KHHJOOOOOOTOOJHHK....",
    "...KHJOTOOOOOTOOJHK....",
    "...KHJOOTTOOOOTOOJHK...",
    "....KHJOOOTTOOOTOOJHK..",
    "....KHJJOOOOTTOOTOOHK..",
    ".....KJJJOOOOOTTOOOJHK.",
    ".....KHJJOOOOOOOTTTJHK.",
    ".....KHJJOOHHHHHHHHOHK.",
    ".....KHJHHHOOOOOOTTOHHK",
    "....KHJJJOOOOOTTTOOOHHK",
    "....KHJJJOOOTTOOOOOOHHK",
    "....KHJJOOOTOOOOOOJHHHK",
    "...KHJJJOTTOOOOOJJHHHK.",
    "...KHJJOTOOOOOJJHHHKK..",
    "..KHJJJTOOOOJJJHHHK....",
    "..KHJJOOOOJJJJHHKK.....",
    ".KHHJJOOJJJJHHHK.......",
    ".KHJJJJJJJHHHKK........",
    "KHHJJJHHHHHKK..........",
    ".KHHHHHHKKK............",
    "..KHHKKK...............",
    "...KK.................."
  ] };
  const carp = { x: 9, y: -1, rows: [
    ".......................KKKKK.....................",
    ".....................KKHHHHHK....................",
    "....................KHHHHHJHK....................",
    "...................KHHTTTTTHHK...................",
    ".................KKHTTJJJJTJHK...................",
    "................KHHTJJJJJOJTHK...................",
    "..............KKHTTJJJJJJOJTHHK..................",
    ".............KHHTJJJJOJJJJOTHHKK.................",
    "............KHTTJJJHHHHHHHHHHHHHKK...............",
    "...........KHTJJJHJOOOOOOOOOOJJHHHKKK............",
    ".........KKHHJJHJOOOOOOOOOOOOOOJJHHHHKKK.........",
    "........KHHHJHJOOOTTTTTTTTTOOOOOOTTTTTTTKK.......",
    ".......KHHHHJTOOTTIIIIIIOOOOOOOTTTTIIIITTTK......",
    "......KHHHTTOTTTOOOOOOOOOOOOOOTTTIOIIIIIITTK.....",
    "...KKKHHJTOTTOOOOOOOOOOOOOOOOTTTIOIIFFFIIIITK....",
    ".KKHHHJOOTTOOOOOOOOOOOOOOOOOJTTIOIFFIIIFFIIITK...",
    "KHHHJOOOOOOOOOOOTTTTTTTTTTTJTTIOIFFFFFFIIFIITK...",
    "KHJOOOOOOOOOOOTTTTTTTTTTTTTJTTIOFFFFHHHHHIFIITK..",
    ".HOOOOOOOOOOTTTTTTTTTTTTTTTJTIIOFFFHHKKKHHFIITK..",
    ".OOOOOOOOOTTTTTTTTTTTTTTTTJJTIIOFFHHKKWWKHHFIITK.",
    ".HIIIOOTTTTTTTTTTTTTTTTTTTJJTIOFFFHHKKWWKHHFIITK.",
    ".HJOOIIITTTTTTTTTTIIIIIIIIJJTIOFFFHHKKKKKHHFIITK.",
    ".HJOOTTTTTTTTTTIIIIIIIIIIIJJTIOIFFHHKOOOKHHIIITK.",
    "KHJOOOTTTTTTTTIIIIIIIIIIIIJJTIOIFFHHHKKKHHHIIITK.",
    "KHJJOOTTTTTTTIIIIIIIIIIIIIIJJTIOIFFHHHHHHHIIIITHK",
    "KHHJJJOTTTTTIIIIIIIIIFFFFFFJJTIOIIFFHHHHHIIIITTHK",
    ".KHHHJJTTTTTIIIIIIIFFFFFFFFJJJTIOIIIFFFFIIIIITTK.",
    "..KKHHHJTTTTTIIIIIFFFFFFFFFFJJTIOIIIIIIIIIIITTHK.",
    "....KHHHJTTTTIIIIIFFFFFFFFFFJJJTIIIIIIIIIIITTTK..",
    ".....KKHHHJTTTIIIIFFFFFFFFFFFJJJTTIIIIIIIITTTHK..",
    ".......KKHHHJTTIIIIFFFFFFFFFFFJJJTTTIIIITTTTHK...",
    ".........KHHHHJTTIIIFFFFFFFFFFFJJJJTTTTTTTJHK....",
    "..........KKHHHHJTTTIIFFFFFFFFFFFJJJJJJJJJKK.....",
    "............KKHHHHJJOOTIIFFFFFFFFFFJJJJHKK.......",
    "..............KHHHHHHJJJJJOOOOJJJHHHHHKK.........",
    "..............KHJJHHHHHJJJJHHHHHHHKKKK...........",
    ".............KHJJJJJJHHHHHHHHJJJJHK..............",
    ".............KHJJHHHHHHKKKKKHHJJJHK..............",
    "............KHHHHHHHKKK.....KHHHJHK..............",
    "............KHHHKKKK.........KKHHK...............",
    ".............KKK...............KHK...............",
    "................................K................"
  ] };
  const fin = { x: 20, y: 23, rows: [
    ".............KKKK.",
    ".........KKKKHHHHK",
    "........KHHHHJTJHK",
    ".......KHHHJTTJJHK",
    ".....KKHHHJTJJOHK.",
    "....KHHHJTTJJOJHK.",
    "...KHHJJTJJJJOHHK.",
    "..KHHJJTJJJJOJHK..",
    "..KHHJTJJJJOJHK...",
    "..KHJJTJJJOJHHK...",
    ".KHHJTJJJOHHHK....",
    ".KHJTJJOOHHHK.....",
    ".KHTJJOHHHHK......",
    ".KJJJOHHHHK.......",
    "KHJHHHHHKK........",
    "KHHHHHKK..........",
    ".KHHKK............",
    "..KK.............."
  ] };
  const lower = { x: 45, y: 23, rows: [
    ".....KKKKK...",
    "...KKHHHHHK..",
    "..KHOOOOOOHK.",
    ".KHOTTTTTTOHK",
    "KHOOOOOOOOOHK",
    "KHOOOOOOOOHK.",
    ".KHOOOOOOHK..",
    "..KHHHHHKK...",
    "...KKKKK....."
  ] };
  const lip = { x: 40, y: 20, rows: [
    "............KKKK.....",
    "...........KTTTTK....",
    "..........KHTTTTTK...",
    "..........KHHTTTTHK..",
    "...........KHHHjjHK..",
    "..........jjKHHHHjjj.",
    ".......jjj...KKKK..j.",
    ".......jH...........j",
    "......jH............j",
    "......jH............j",
    "......jH...........j.",
    ".....jH..............",
    ".....jH..............",
    "....jH...............",
    "....jH...............",
    "...jH................",
    "jjjH.................",
    "HH..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 21, 1, 1);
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
    const wave=Math.sin(t*Math.PI/12);
    const gape=pulse(t,3,12,15,23)+pulse(t,26,34,36,44);
    bend(tail,(j,y)=>(y-19)*wave*.17,Math.round(wave*1.5));
    paint(carp);
    for(let row=0;row<3;row++){
      for(let x=18+(row%2)*3;x<=35;x+=6){
        const y=16+row*4-Math.round((x-18)/5);
        if(x<21&&row!==1)continue;
        line("I",x-2,y,x,y);
        line("J",x+1,y+1,x+1,y+2);
        line("J",x-1,y+3,x,y+3);
        dot(x-2,y+2,"O");
      }
    }
    paint(fin);
    paint(lower,0,Math.round(gape*2));
    if(gape>.4)stroke(52,24,56,25+Math.round(gape),4,"j");
    paint(lip,0,-Math.round(gape));
    return canvas;
  };
})();
return carp_iso;
},
function(){
const squid_iso = (() => {
  // イカ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291c36", S: "#7877ac", A: "#a5a9db", C: "#dedffc",
    W: "#fffef4", P: "#ff98ad", Z: "#14658c"
  };
  const longArms = { x: -5, y: 26, rows: [
    ".........................KKKK.........",
    ".......................KKCCCCK........",
    ".....................KKCCWWCCK.KKK....",
    "...................KKCCWWCCCCAKCCCK...",
    ".................KKCCWWCCCCAAKKWCCK...",
    "...............KKCCWWCCCCAAAKKAWCCCK..",
    "..............KCCWWCCCCAAAKK.KACWCCK..",
    "..............KWWCCCCAAAKK....KAWCCAK.",
    ".............KCWCCCAAAKK......KAWCCAK.",
    ".............KWCCCAAKK........KAWCCCK.",
    "............KCWCCAKK..........KACWCCK.",
    "............KWCCCAK............KAWCCAK",
    "...........KCWCCAK.............KCWCCAK",
    "...........KWCCCAK.............KWCCCAK",
    "......KKKKKCWCCAK.............KCWCCAK.",
    "....KKAAACCWCCCAK.............KWCCCAK.",
    "..KKAAAAAAWWCCAK.............KCWCCAK..",
    ".KAWWWWWAACCCCAK.............KWCCCAK..",
    "KAWWWWWAAAAAAAK............KKCWCCAK...",
    "KWWWWWAAAAAAAK............KCCWCCCAK...",
    "KAAAAAAAAKKKK...........KKCWWCCCAK....",
    ".KAAAKKKK...........KKKKCCWCCCCAK.....",
    "..KKK..............KCCCCAACCCAAK......",
    "..................KCCCCCAACCAAK.......",
    ".................KCCCCCAAAAAKK........",
    "................KCCCCCAAAAAK..........",
    "................KCCCCAAAAKK...........",
    "................KAAAAAAKK.............",
    "................KAAAAAK...............",
    ".................KKKKK................"
  ] };
  const arms = { x: -1, y: 19, rows: [
    "............KKKKK..............................",
    "...KK.....KKCCCAAKKK...........................",
    "..KCCKK.KKCCKKKKKKKAK..........................",
    ".KCCCCCKCCWKCCCCCAAKKKKK.......................",
    ".KAWWCCCWWKCWCCCCCCCCCAAK......................",
    ".KAAAWWWCKCWCCCCCKKKKKCASK.....................",
    "..KKAAACCKCWCKKKKCCCAAKASKKKKKKKK..............",
    "....KKAAKCKKKCCCCCCCCASKSKCAKCCAAKKK...........",
    "...KKKKKCKCCCCCCCCCCAASKKKCKCCCCCCAAKKK........",
    "..KCCCKCKCWCCCCCCAKKKSSKAAKKKCCCCCCCCAAKK......",
    ".KCCCCCKCWCCCAASSKCAAKKCCKCAAKKCCCCCCCCAAK.....",
    ".KAWWWWKCWCASSSSKCCCASKCKCCCCAAKSSCCCCWCASK....",
    ".KAAAAKCWCAASSSKKCCCASKCKSCCCCAAKKSSSCWCASK....",
    "..KKKKCWCAASSKKKCCCAASKCKSSCCCCCAAKSSCWCASK....",
    "..KKKCWCAASSK..KCCCASSKCCKSSSCCCCAAKKCWCAAK....",
    ".KCCCCWCASSK...KCCCASKCCCAKSSSCCWCASKSCWCASK...",
    "KCCCWWCCASK....KCCCASKCCCASKKSSCWCASKSCWCASK...",
    "KAWWCCCASSK...KCCCAASKCCCASK.KSCWCASKKCWCASK...",
    "KAAAAAAASK..KKCCWCASSKCWCASK..KCWCASKKCWCCSK...",
    ".KKKKSSSK..KCCWWCAASKCWCAASK..KCWCASKKSAWCCCK..",
    ".....KKK..KCWWCCAASSKWCAASSK..KCWCASKKSAAWWCCK.",
    ".........KCWCCAASSSKCCAASSK..KKCWCCSKSKSAACWCCK",
    ".........KSWCCSSSSKCCASSSK..KCCWCCASKSKKKAAAWAK",
    ".........KSWCCSSKKWCCSSSK..KCCWCCAASKSK..KKAAAK",
    "..........KCWCKKKSWCCSKK..KCCWCAAASKASK....KKK.",
    "..........KCWCK..KCWCK....KAWAAAKKKAASK........",
    "..........KAWAK..KCWCK....KAAAKKWCAASK.........",
    "..........KAAAK..KAWAK.....KKKCCWAAKK..........",
    "...........KKK...KAAAK.......KAWAAK............",
    "..................KKK........KAAAK.............",
    "..............................KKK.............."
  ] };
  const mantle = { x: 8, y: -5, rows: [
    ".................................KKKKK.........",
    "..............................KKKCCCCCKK.......",
    "............................KKCCCWWWWWCCKK.....",
    "..........................KKCCWWWWWWWWWCCSK....",
    "........................KKCCWWWWWWWWWWWWCASK...",
    "....................KKKKCCWWWWWWWWWWWWWWCCSSK..",
    "................KKKKSSSCCWWWWWWWWWWWWWWWCCASK..",
    "............KKKKSSSSACCWWWWWWWWWWWWWWWWWCCASSK.",
    "..........KKSSSSACCCCCWWWWWWWWWWWWWWWWWWCCAASK.",
    ".........KSSAAACCCCCCWWWWWWWWWWWWWWWWWWCCCAASK.",
    ".......KKSAAACCCWWCCWWWWWWWWWWWWWWWWWWWCCAAASK.",
    "......KSAAACCCWWWCWWWWWWWWWWWWWWWWWWWWWCCAACSK.",
    ".....KSSACCCWWWWCWWWWWWWWWWWWWWWWWWWWWCCCAACSK.",
    ".....KSAACWWWWWCWWWWWWWWWWWCCCWWWWWWWWCCAASCSK.",
    ".....KSAAAWWWWCWWWWWWWWWWWWCCCWWWWWWWCCCAASCSK.",
    ".....KSAAAWWWCWWWWWWWWWWWWWWWWWWWWWWWCCAAACCSK.",
    ".....KSSAAWWCCWWWWWWWWWWWWWWWWWWWWWWCCCAAWCCSK.",
    ".....KSSAAACCWWWWWWWCCCCCWWWWWWWWWWCCCAAAWACSSK",
    "......KSAACCWWWWWCCCWWWWWCCCWWWWWWWCCCAAWCACASK",
    "......KSAACWWWWWWWWWWWWWWWWWCWWWWWCCCAAAWACCASK",
    ".......KSCWWWWWWWWWWWWWWWWWWWCCWWCCCAAAWCACCASK",
    ".......KCCWWWWWWWWWWWWWWWWWWWWWCCCCAAASWACCCASK",
    "......KCWWWWWWWWWWWWWWWWWWWWWWWCCCCAAAWAACCCASK",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWCCCAAAWAACCCCASK",
    ".....KWWWWWWWWWKKKKKWWWWWWWWWWCCCAAASWACCCCCASK",
    "....KWWWWWWWWKKKKKKKKKWAWWWSWCCCAAASWAACCCCCASK",
    "...KWWWWWWWWKKKKKKWWWKKWAWWSCCCAAAASWACCCCCCASK",
    "..KWWWWWWWWKKKKKKWWWWKKKWAWCSCAAAASWAACCCCCCASK",
    "..KWWWWWWWWKKKKKKWWWWKKKWWACSAAAASWAACCCCCCCASK",
    ".KCWWWWWWWKKKKKKKWWWKKKKKWACSAAASAWACCCCCCCCAK.",
    ".KWWWWWWWWKKKKKKKKKKKKKKKWAASAASSWACCCCCCCCASK.",
    ".KWWWWWWWWKKCCKKKKKKKKKKKWAASASSAAACCCCCCCAASK.",
    "KCWWWWWWWWKKCCKKKKKKKKKKKWAASSAAAACCCCCCCCAASK.",
    "KCWWWWWWWWKKKKKKKKKKKKKKKWAASAAAACCCCCCCCAASK..",
    "KCWWWWPPPPPKZZZZZZZZZKKKWWAAAAAAAAAAACCCAAASK..",
    "KCCWPPPPPPPKKZZZZZZZKKKKWAASAAAAAAAAAAAAAASK...",
    ".KCWPPPPPWAWKKKKKKKKKKKWAAAAASSSSSSAAAAASSK....",
    ".KCCWWWWWWWAWKKKKKKKKKWAAASKKKKKKSSSSSSSSK.....",
    ".KCCCWWWWWWWAWWKKKKKWWAAASK......KKKKKKKK......",
    "..KCCCCWWWWWWAAWWWWWAAASSK.....................",
    "...KCCCCCCCCCCCAAAAAASSSK......................",
    "....KCCCCCCCCCCCCCSSSSSK.......................",
    ".....KSSCCCCCCCCSSSSSKK........................",
    "......KKSSSSSSSSSSSKK..........................",
    "........KKKSSSKKKKK............................",
    "...........KKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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
    const jet=pulse(t,3,11,12,30);
    const drift=pulse(t,5,15,21,43);
    const x=Math.round(jet*3),y=-Math.round(jet*3);
    for(const part of [longArms,arms]){
      for(const edge of [true,false])each(part,(u,v,c)=>{
        const long=part===longArms;
        const shift=long?-Math.sin(v*.25-t*Math.PI/12)*(v-27)*.078-drift:.11*(v-25)*Math.sin(t*Math.PI/12-v*.23);
        const a=u+x+Math.round(shift),b=v+y+(long?Math.round(drift):0);
        if(edge){
          if(c!=="K")disc("K",a,b,1);
        }else dot(a,b,c);
      });
    }
    stretch(mantle,24,25,1-.09*jet,1,x+Math.round(jet),y);
    return canvas;
  };
})();
return squid_iso;
},
function(){
const jellyfish_iso = (() => {
  // クラゲ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#182346", S: "#496dc8", A: "#859ffa", C: "#dbfcff",
    W: "#fffefd", Z: "#2481c5", X: "#4bcdef", z: "#a3f4fe",
    Q: "#284483"
  };
  const inner = { x: 1, y: 16, rows: [
    ".................KKKKKKKKKKKKKKK.................",
    "............KKKKKZZXXXXXXXXXXXZZKKKKK............",
    ".........KKKZXXXXXXXXXXXXXXXXXXXXXXXZKKK.........",
    "......KKKZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZKKK......",
    ".....KZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZK.....",
    "....KZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZK....",
    "...KZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZK...",
    "..KZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZK..",
    ".KZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZK.",
    ".KZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZK.",
    "KQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZQK",
    ".KQZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZQK.",
    ".KQQZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZQQK.",
    "..KQQZZZZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZZZZQQK..",
    "...KQQZZZZZZZXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZQQK...",
    "....KQQQQZZZZZZZZZZXXXXXXXXXXXZZZZZZZZZZQQQQK....",
    ".....KKQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQKK.....",
    ".......KKQQQQQQQQZZZZZZZZZZZZZZZQQQQQQQQKK.......",
    ".........KKKQQQQQQQQQQQQQQQQQQQQQQQQQKKK.........",
    "............KKKKKQQQQQQQQQQQQQQQKKKKK............",
    ".................KKKKKKKKKKKKKKK................."
  ] };
  const loop = { x: 14, y: 25, rows: [
    ".QXZZQ......",
    "..QXZZQ.....",
    "...QXZZQ....",
    "....QXZZQ...",
    ".....QXZZQ..",
    "......QXZZQ.",
    ".......QZZZQ",
    ".......QZZZQ",
    ".......QZZZQ",
    ".......QZZZQ",
    "......QXZZQ.",
    ".....QXZZQ..",
    "....QXZZQ...",
    "...QXZZQ....",
    "..QXZZQ.....",
    ".QXZZQ......",
    "QZZZQ.......",
    "QZZZQ.......",
    "QZQ.........",
    "QZQ.........",
    "QXQ.........",
    ".QXQ........",
    ".QXQ........",
    "..QXQ.......",
    "...QXQ......",
    "....QXQ.....",
    ".....QZQ....",
    "......QZQ...",
    ".......QZQ..",
    "........QZQ."
  ] };
  const right = { x: 33, y: 23, rows: [
    "........ZCXXZ",
    "........ZCXXZ",
    "........ZCXXZ",
    ".......ZCXXZ.",
    "......ZCXXZ..",
    ".....ZCXXZ...",
    "....ZXXXZ....",
    "...ZXXXZ.....",
    "..ZXXXZ......",
    ".ZXXXZ.......",
    "ZCXXZ........",
    "ZCXXZ........",
    "ZCXXZ........",
    "ZCXXZ........",
    "ZCXXZ........",
    ".ZCXXZ.......",
    "..ZXXXZ......",
    "...ZXXXZ.....",
    "....ZXXXZ....",
    "......ZXZ....",
    ".......ZCZ...",
    "........ZCZ..",
    ".........ZCZ.",
    ".........ZCZ.",
    ".........ZCZ.",
    ".........ZCZ.",
    "........ZXZ..",
    ".......ZXZ...",
    "......ZXZ....",
    ".....ZXZ.....",
    "....ZCZ......",
    "...ZCZ......."
  ] };
  const left = { x: 5, y: 25, rows: [
    "...ZCXXZ...",
    "....ZCXXZ..",
    ".....ZCXXZ.",
    ".....ZCXXZ.",
    "......ZCXXZ",
    "......ZCXXZ",
    "......ZXXXZ",
    "......ZXXXZ",
    "......ZXXXZ",
    ".....ZXXXZ.",
    "....ZCXXZ..",
    "...ZCXXZ...",
    "...ZCXXZ...",
    "..ZCXXZ....",
    ".ZCXXZ.....",
    "ZCXXZ......",
    "ZXXXZ......",
    ".ZXZ.......",
    ".ZXZ.......",
    ".ZXZ.......",
    "..ZCZ......",
    "..ZCZ......",
    "...ZCZ.....",
    "....ZCZ....",
    ".....ZCZ...",
    "......ZCZ..",
    "......ZXZ..",
    ".......ZXZ.",
    ".......ZXZ."
  ] };
  const frill = { x: 23, y: 25, rows: [
    ".SCWCCCAAS..",
    "..SCWCCCAAS.",
    "...SCWCCCAAS",
    "....SCWCCAS.",
    "....SCWCCAS.",
    "......SCWCS.",
    "....SCWCCAS.",
    "....SCWCCAS.",
    "...SCWCCAS..",
    "..SCWCCCAAS.",
    ".SCWCCCAAS..",
    "SCWCCCAAS...",
    "SCWCCAS.....",
    "SCWCCAS.....",
    ".SCWCS......",
    "SCWCS.......",
    ".SCWCS......",
    ".SCWCS......",
    ".SCWCCAS....",
    ".SCWCCAS....",
    "..SCWCCAS...",
    "...SCWCCAS..",
    "....SCWCCAS.",
    ".....SCWCS..",
    "......SCWCS.",
    ".......SCW..",
    ".....SCWCS..",
    ".....SCWCS.."
  ] };
  const bell = { x: -3, y: -3, rows: [
    "........................KKKKKKKKK........................",
    "....................KKKKQQQQQQQQQKKKK....................",
    ".................KKKQQQQZZZZZZZZZQQQQKKK.................",
    "...............KKQQZZZZZZXXXXXXXZZZZZZQQKK...............",
    ".............KKQQZZZXXzzzzzzzzzzzXXXXZZZQQKK.............",
    "...........KKQZZZXzzzzzzzzzzzzzzzzzzzXXXZZZQKK...........",
    "..........KQQZZXzzzzzzCWWWWCCCzzzzzzzzzXXXZZQQK..........",
    ".........KQZZXzzzzzWCCzWWWWzzzzzzzzzzzzzzXXXZZQK.........",
    "........KQZZzzzzzWWWWzzzXXXXXXXCCCCCCzzzzzzXXZZQK........",
    ".......KQZZzzzzWWWWWXXXXXXXXXCCCCCCCCCXzzzzzXXZZQK.......",
    "......KQZXzzzzWWWWWCCCCXXXXXCCCCXXXXCCCXXzzzzXXXZQK......",
    ".....KQZXzzzWWWWWCCCCCCCXXXXCCXXXXXXXCCZXXXzzzXXXZQK.....",
    "....KQZZzzzWWWWCCCXXXXCCCXXXCXXXXXXXXXCZXXXXXzzXXZZQK....",
    "...KQZZXzzWWWWCCXXXXXXXCCZXXCCXXXXXXXCCZXXXXXXzXXXZZQK...",
    "...KQZXzzzCWXXCXXXXXXXXXCZXXCCCXXXXCCCCZXXXXXXXzXXXZQK...",
    "..KQZZXzzCzzXXCCXXXXXXXCCZXXXCCCCCCCCCZZXXXXXXXzXXXZZQK..",
    "..KQZXXzzCzXXXCCCXXXXCCCCZXXXXCCCCCCZZXXXXXXXXXXXXXXZQK..",
    ".KQZZXXzCWWXXXXCCCCCCCCCZZXXXXXXZZZZXXXXXXXXXXXXXXXXZZQK.",
    ".KQZXXXzCWWXXXXXCCCCCCZZXXXXXXXXXXCCCCCCXXXXXXXXXzzXXZQK.",
    ".KQZXXXCzWWXXXXXXXZZZZXXXXXXXXXXCCCCCCCCCXXXXXXXXzzXXZQK.",
    ".KQZXXXzzzzXXXXXXXXXCCCCCCXXXXXCCCCXXXXCCCXXXXXXXzzXXZQK.",
    "KQZZXXXXzzzzXXXXXXCCCCCCCCCXXXXCCXXXXXXXCCZXXXXXXXXXXZZQK",
    "KQZZXXXXzzzzXXXXXCCCCXXXXCCCXXXCXXXXXXXXXCZXXXXXXXXXXZZQK",
    "KQZZXXXXXzzzzXXXXCCXXXXXXXCCZXXCCXXXXXXXCCZXXXXXXXXXXZZQK",
    "KQZZXZZZXXzzzzXXXCXXXXXXXXXCZXXCCCXXXXCCCCZXXXXXXXZZZZZQK",
    "KQKZZZZZZZXzzzzzXCCXXXXXXXCCZXXXCCCCCCCCCZZzXXXXZZZZZZZQK",
    "KQZZZZZZZZZXzzzzzCCCXXXXCCCCZXXXXCCCCCCZZzzXXXXZZZZZZZZZK",
    ".KZXZZZZZZZXXXZZZzCCCCCCCCCZZXXXXXXZZZZzzZZZXXXZXZZZZZZZK",
    ".KZZXXXXXZZKZZZZZZZCCCCZZZZXXXXXZZZzzzzZZZZZZZKZZXXXXXZZK",
    ".KQZZZZZZZQZZZZZZZZZzZZZZZZZzzZZZZZZZXZZZZZZZZZQZZZZZZZQK",
    "..KQQZZZQQKZXZZZZZZZZZZZZZZZZZZZZZZZZZZXZZZZZZZKQQZZZQQK.",
    "...KKQQQKKKZZXXXXXZZZXZZZZZZZZXZZZZZZZZZXXXXXZZKKKQQQKK..",
    ".....KKK..KQZZZZZZZQZZXXXXXZZZZXXXXXZZQZZZZZZZQK..KKK....",
    "...........KQQZZZQQKQZZZZZZZQQZZZZZZZQKQQZZZQQK..........",
    "............KKQQQKK.KQQZZZQQKKQQZZZQQK.KKQQQKK...........",
    "..............KKK....KKQQQKK..KKQQQKK....KKK.............",
    ".......................KKK......KKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 17, 1, 1);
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
    const squeeze=pulse(t,5,14,16,30);
    const rise=pulse(t,7,20,21,45);
    const dx=Math.round(1.35*Math.sin(phase)),dy=-Math.round(4*rise);
    stretch(inner,24,24,1-squeeze*.16,1,dx,dy);
    [loop,right,left,frill].forEach((leg,index)=>{
      const shifts=leg.rows.map((row,j)=>{
        const y=j+leg.y;
        return dx+Math.round((y-24)*.11*Math.sin(y*.19-phase*2+index*1.5));
      });
      each(leg,(x,y,c,i,j)=>disc("K",x+shifts[j],y+dy,1));
      each(leg,(x,y,c,i,j)=>dot(x+shifts[j],y+dy,c));
    });
    stretch(bell,24,24,1-.13*squeeze,1+.08*squeeze,dx,dy);
    return canvas;
  };
})();
return jellyfish_iso;
},
function(){
const crab_iso = (() => {
  // カニ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#32192a", W: "#fffefd", R: "#ff502e", E: "#cb2f25",
    M: "#99222b", P: "#ff9377", H: "#733828", T: "#ff983f",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const shell = { x: 8, y: 7, rows: [
    "...........................KKKKK.........",
    "..........................KRRRRRK........",
    ".............KKKKK.......KPPPPRRRK.......",
    "............KRRRRRK.....KRRRFFFFFRK......",
    "...........KPPPPRRRK...KRRRFFFFFFFRK.....",
    "..........KRRRFFFFFRK..KRRFFFFKKKFFK.....",
    ".........KRRRFFFFFFFRKKRRRFFFKKWWKFRK....",
    ".........KRRFFFFKKKFFRRRRFFFFKKWWKFFK....",
    "........KRRRFFFKKWWKFRTRRFFFFKKKKKFFK....",
    ".......KKRRFFFFKKWWKFFTERFFFFKHHHKFFK....",
    "......KRRRRFFFFKKKKKFFTERRFFFFKKKFFEK....",
    "....KKRTTERFFFFKHHHKFFTTERFFFFFFFFFRRK...",
    "...KRRTTTERRFFFFKKKFFETTEERFFFFFFFERRRK..",
    "..KRRTTTITERFFFFFFFFFTTTTEERFFFFFETRRRRK.",
    "..KRTTTITTEERFFFFFFFETTTTTMEEEEEMTTRRRRK.",
    ".KRRTTITTTTEERFFFFFETTTTTTMETEEEMTRRRRRRK",
    ".KRRTITTTTTTMEEEEEMTTTTTTTMMMMMMMRRRRRRRK",
    "KRRRTTTTTTTPPEPEEEMTTTTTTTTMMPMMRRPRRRRRK",
    "KRRRRTTTTTTTMMMMMMMTTTTTTTTTTTRRRRRRRRREK",
    "KRRRRRRTTTTTTMMMMMTTTTTTTTTRRRRRRRRRRRREK",
    "KERRRRRRRRTTTTTTTTTTTTTTRRRRRRRRRRRRRREEK",
    "KERRRRRRRRPPPRRRRRRHRRRRRRRRHRPPPPRRRREEK",
    "KEERRRRRRPPPPPRRRRRRHRMMMMMHRRPPPRRRRPEMK",
    "KEEERRRRRRRRRRRRRRRRRHHHHHHRRRRRRRRPPPEMK",
    "KMEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPMK.",
    ".KEEEERRRRRRRRRRRRRRRRRRRRRRRRRRIIPPPMMK.",
    ".KMEEEEPPRRRRRRRRRRRRRRRRRRRRRIIIIIPPMK..",
    "..KMEEEEPPPPRRRRRRRRRRRRRRIIIIIIIIIPMK...",
    "..KMMEEEEPPPIIITTTIIIIIIIITTTTIIIIMMK....",
    "...KMMMEEEPPPIIIIITTTTTTTTIIIIIIPMMK.....",
    "....KKMMMMEEPPPIIIIIIIIIIIIIIIMMMKK......",
    "......KMMMMMMMEEPPPIIIIIPMMMMMMKK........",
    ".......KKMMMMMMMMMMMMMMMMMMMMKK..........",
    ".........KKKMMMMMMMMMMMMMMKKK............",
    "............KKKKKKKKKKKKKK..............."
  ] };
  const limbs0 = { x: -2, y: 13, rows: [
    "........KKK..................",
    ".......KEEEK.................",
    "......KRRREEK................",
    ".....KMRRREEMK...............",
    ".....KMRRRREEK...............",
    ".....KMRRRREEMK..............",
    ".....KMMRRRREEK..............",
    "......KMRRRREEMK.............",
    ".....KKMMRRRREEEKKKKK........",
    "....KEEKMRRRRRREEEEEEKKK.....",
    "...KMTTKMMRRRRRRRRRREEEEK....",
    "..KMMRMRKMRRRRRRRRRRRRREEK...",
    "..KMRMMMKMMEERRRRRRRRRREEMK..",
    ".KMRMMMMMKMMMMEEEERRRRREEMK..",
    ".KRMMMKKKKKMMMMMMMMEEEEEMMK..",
    "KRMMMMKEEEEKKKMMMMMMMMMMMK...",
    "KMMMMKMTTTRRRRKKKKKMMMMMK....",
    ".KMMKMMRMEEEEEEEEEKKKKKK.....",
    ".KMKKMRMMMMMMMKKKKEEEEEK.....",
    "..KKMRMMMMMKKKEEEERRREEMKKK..",
    "..KMRMMMKKKEEERRRREEEEKKEEEK.",
    "..KRMMMK.KMTTTEEEEEEMKEEREEMK",
    ".KRMMMMK.KMRMEEEMMMMKERREEEMK",
    ".KMMMMK.KMRMMMMMMMKKEREEEEMMK",
    "..KMMK..KMRMMMMMKKEEREEEMMMK.",
    "..KMK..KMRMMMKKKKERREEEMMMK..",
    "...K...KRMMMK..KMTTTEEMMKK...",
    "......KMRMMMK..KMRMEMMMK.....",
    "......KRMMMK...KMRMMMMK......",
    "......KMMMK....KRMMMKK.......",
    ".......KMMK...KMRMMK.........",
    ".......KMK....KRMMMK.........",
    "........K.....KRMMK..........",
    "..............KMMMK..........",
    "...............KMK...........",
    "...............KMK...........",
    "................K............"
  ] };
  const limbs1 = { x: 30, y: 10, rows: [
    "..................KKK........",
    ".................KEEEK.......",
    "................KEERRRK......",
    "...............KMEERRRMK.....",
    "...............KEERRRRMK.....",
    "..............KMEERRRRMK.....",
    "..............KEERRRRMMK.....",
    ".............KMEERRRRMK......",
    "........KKKKKEEERRRRMMKK.....",
    ".....KKKEEEEEERRRRRRMKEEK....",
    "....KEEEERRRRRRRRRRMMKTTMK...",
    "...KEERRRRRRRRRRRRRMKRMRMMK..",
    "..KMEERRRRRRRRRREEMMKMMMRMK..",
    "..KMEERRRRREEEEMMMMKMMMMMRMK.",
    "..KMMEEEEEMMMMMMMMKKKKKMMMRK.",
    "...KMMMMMMMMMMMKKKEEEEKMMMMRK",
    "....KMMMMMKKKKKRRRRTTTMKMMMMK",
    ".....KKKKKKEEEEEEEEEMRMMKMMK.",
    ".....KEEEEEKKKKMMMMMMMRMKKMK.",
    "..KKKMEERRREEEEKKKMMMMMRMKK..",
    ".KEEEKKEEEERRRREEEKKKMMMRMK..",
    "KMEEREEKMEEEEEETTTMK.KMMMRK..",
    "KMEEERREKMMMMEEEMRMK.KMMMMRK.",
    "KMMEEEEREKKMMMMMMMRMK.KMMMMK.",
    ".KMMMEEEREEKKMMMMMRMK..KMMK..",
    "..KMMMEEERREKKKKMMMRMK..KMK..",
    "...KKMMEETTTMK..KMMMRK...K...",
    ".....KMMMEMRMK..KMMMRMK......",
    "......KMMMMRMK...KMMMRK......",
    ".......KKMMMRK....KMMMK......",
    ".........KMMRMK...KMMK.......",
    ".........KMMMRK....KMK.......",
    "..........KMMRK.....K........",
    "..........KMMMK..............",
    "...........KMK...............",
    "...........KMK...............",
    "............K................"
  ] };
  const pinch0 = { x: -4, y: 0, rows: [
    "..........K...........",
    "........KKMK..........",
    ".......KMRMK..........",
    ".....KKMRRMK..........",
    "....KMRRRMK...........",
    "...KMRRRRMK...........",
    "..KMRRRPMMK...........",
    "..KMRRPPMMK...........",
    ".KMRRPPPMMMK..........",
    ".KMRPPPPPMMKK.........",
    "KMRRPPPPPRRRRKKK......",
    "KMRRPPPPPPPPRRRRKK....",
    "KMRPPPWWWPPPRRRRRMK...",
    "KMRPPWPPPPPPRRRRRRMK..",
    "KMRPWPPPPPPPRRRRRREK..",
    "KMRPPPPPPPTTTTRRRREMK.",
    "KRRPPPPPPPRRRRRRREEMK.",
    "KRRRRRRRRRRRRRRRREEMMK",
    "KRRRRRRRRRRRRRRREEMMK.",
    ".KRRRRRRRRRRRRREEEMMK.",
    ".KRRRRRRRRRRRREEEMMK..",
    "..KRRRREEEEEEEEMMMMK..",
    "...KEEEEEEEEEEMMMMK...",
    "....KMEEEEEMMMMMMK....",
    ".....KKKMMMMMMMKK.....",
    "........KKKKKKK......."
  ] };
  const pinch1 = { x: 39, y: -3, rows: [
    "...........K..........",
    "..........KMKK........",
    "..........KMRMK.......",
    "..........KMRRMKK.....",
    "...........KMRRRMK....",
    "...........KMRRRRMK...",
    "...........KMMPRRRMK..",
    "...........KMMPPRRMK..",
    "..........KMMMPPPRRMK.",
    ".........KKMMPPPPPRMK.",
    "......KKKRRRRPPPPPRRMK",
    "....KKRRRRPPPPPPPPRRMK",
    "...KMRRRRRPPPWWWPPPRMK",
    "..KMRRRRRRPPPPPPWPPRMK",
    "..KERRRRRRPPPPPPPWPRMK",
    ".KMERRRRTTTTPPPPPPPRMK",
    ".KMEERRRRRRRPPPPPPPRRK",
    "KMMEERRRRRRRRRRRRRRRRK",
    ".KMMEERRRRRRRRRRRRRRRK",
    ".KMMEEERRRRRRRRRRRRRK.",
    "..KMMEEERRRRRRRRRRRRK.",
    "..KMMMMEEEEEEEERRRRK..",
    "...KMMMMEEEEEEEEEEK...",
    "....KMMMMMMEEEEEMK....",
    ".....KKMMMMMMMKKK.....",
    ".......KKKKKKK........"
  ] };
  const claw0 = { x: 4, y: 2, rows: [
    "....K........",
    "...KMK.......",
    "...KMMKK.....",
    "...KMMMMK....",
    "...KMTMMMK...",
    "..KMMRTRMMK..",
    "..KMRRRTRMK..",
    "..KMRRRRTMMK.",
    "..KMRRRRTRMK.",
    ".KMMRRRRRTMMK",
    ".KMRRRRRRTRMK",
    "KMMRRRRRRRRMK",
    "KMMMMRRRRRMMK",
    "..MMMMMRRMMM.",
    "....MMMMMMM..",
    "......MMM...."
  ] };
  const claw1 = { x: 40, y: -1, rows: [
    "........K....",
    ".......KMK...",
    ".....KKMMK...",
    "....KMMMMK...",
    "...KMMMTMK...",
    "..KMMRTRMMK..",
    "..KMRTRRRMK..",
    ".KMMTRRRRMK..",
    ".KMRTRRRRMK..",
    "KMMTRRRRRMMK.",
    "KMRTRRRRRRMK.",
    "KMRRRRRRRRMMK",
    "KMMRRRRRMMMMK",
    ".MMMRRMMMMM..",
    "..MMMMMMM....",
    "....MMM......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const t = frame % 48;
    const first=pulse(t,3,9,11,15),second=pulse(t,21,27,29,33);
    paint(limbs0);
    paint(limbs1);
    paint(pinch0,0,-Math.round(2*first));
    paint(pinch1,0,-Math.round(2*second));
    bend(claw0,(j,y)=>(13-y)*(.5*first+.08),-Math.round(first));
    bend(claw1,(j,y)=>(10-y)*(-.08-.5*second),-Math.round(second));
    paint(shell);
    return canvas;
  };
})();
return crab_iso;
}
]);
