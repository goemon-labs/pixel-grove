window.pixelBatch("841-iso",[
function(){
const ironsword_iso = (() => {
  // 鉄の剣　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#434d71", S: "#6d84a9", A: "#a4c1de",
    C: "#daebf7", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", J: "#aa5128",
    j: "#482333"
  };
  const blade = { x: 12, y: -1, rows: [
    "................................................KK.",
    ".............................................KKKAAK",
    "..........................................KKKACCABK",
    "........................................KKACCCCABBK",
    ".....................................KKKWWCCCAABBBK",
    "..................................KKKWWWWCCCAABSBK.",
    "................................KKWWWWWCCCCAABSSBK.",
    "...............................KWWWWWWCCCAAABSSBBK.",
    "..............................KWWWWWCCCCAAABSSABK..",
    ".............................KWWWWCCCCBAAABSSAABK..",
    "............................KWWWWCCCCBAAABSSSABBK..",
    "...........................KWWWWCCCCBAAABSSSAABBK..",
    "..........................KWWWWCCCCBWAABSSSAAABK...",
    ".........................KWWWWCCCCBWAABSSSSAABBK...",
    "........................KWWWWCCCCBWAABSSSSAAABBK...",
    ".......................KWWWWCCCCBWAABSSSSAAABBK....",
    "......................KWWWWCCCCBWAABSSSSAAAABBK....",
    ".....................KWWWWCCCCBWAABSSSSAAACBBBK....",
    "....................KWWWWCCCCBWAABSSSSAAACBBBK.....",
    "...................KWWWWCCCCBWAABSSSSAAACBBBBK.....",
    "..................KWWWWCCCCBWAABSSSSAAACBBBBK......",
    ".................KWWWWCCCCBWAABBSSSAAACBBBBK.......",
    "................KWWWWCCCCBWAAABSSSAAACBBBBK........",
    "...............KWWWWCSCCBWAAABSSSAAACBBBBK.........",
    "..............KWWWWCSCCBWAAABSSSAAACABBBK..........",
    ".............KWWWWCSCBBWAAABSSSAAAACBBBK...........",
    "............KWWWWCSCBCWAAABSSSAAAACBBBK............",
    "...........KWWWWCSCBCWAAABSSSAAAACBBBBK............",
    "..........KWWWWCSCBCWAAABSSSAAAACBBBBK.............",
    ".........KWWWWCSCBCWAAABSSSAAAACBBBBK..............",
    "........KWWWWCSCBCWAAABSSSSAAACBBBBK...............",
    ".......KWWWWCSCBCWAAABSSSSAAACBBBBK................",
    "......KWWWWCSCBCWAAABSSSSAAACBBBBK.................",
    ".....KWWWWCSCBCWAAABSSSSAAACBBBBK..................",
    "....KWWWWCSCBCWAAABSSSSAAACBBBBK...................",
    "...KWWWWCSCBBBAAABSSSSAAACBBBBK....................",
    "..KWWWWCSCBBBBAABSSSSAAACBBBBK.....................",
    ".KWWWWCSCBBBBBABBSSSAAACBBBBK......................",
    "KBBWWCSCBBBBBBBBSSSAAACBBBBK.......................",
    "KBBBCCCBBBBBBBBSSSAAACBBBBK........................",
    "KBBBBCBBBBBBBBSSSAAAACBBBK.........................",
    ".KBBBBBBBBBBBSSSAAAACBBBK..........................",
    "..KBBBBBBBBBBSSAAAACBBBK...........................",
    "...KBBBBBBBBSSAAAACBBBBK...........................",
    "....KKBBBBBSSAAAACBBBBK............................",
    "......KBBBBSAAAACBBBBK.............................",
    ".......KBBBBSAACBBBBK..............................",
    "........KBBBBSCBBBBK...............................",
    ".........KBBBBBBBBK................................",
    "..........KKBBBBBK.................................",
    "............KBBBK..................................",
    ".............KBK...................................",
    "..............K...................................."
  ] };
  const grip = { x: -2, y: 37, rows: [
    "...................KKKKK...",
    "..................KHOHHHK..",
    ".................KTTTTJHHK.",
    "................KjTTTTOHHK.",
    "...............KJTjTTTJHHjK",
    "..............KJTTTjTOJHHjK",
    ".............KTTTTTTjJOHHjK",
    "............KjTTTTTJJjHHjK.",
    "...........KJTjTTTJJJHjjjK.",
    "..........KJTTTjTOJJHHjjK..",
    ".........KTTTTTTjJOHHjjK...",
    "........KjTTTTTJJjHHjjK....",
    "......KKJTjTTTJJJHjjjK.....",
    "....KKHJTTTjTOJJHHjjK......",
    "..KKHHHHHTTTjJOHHjjK.......",
    ".KHHHHGGHHTJJjHHjjK........",
    "KHHGWWWYGHHHJHjjjK.........",
    "KHHGWWWYYGGHHHjjK..........",
    "KHHYYYYYYYGGHHjK...........",
    "KHHGYYYYYYYGGHHK...........",
    "KHHGGGYYYGGGGHHK...........",
    "KHHHOGGGGGGGGHHHK..........",
    ".KHHHOGGGGGGGHHHK..........",
    "..KHHHOGGGGGGHHK...........",
    "...KHHHOOOOOOHK............",
    "....KKHHHHHHHK.............",
    "......KKKKKKK.............."
  ] };
  const guard = { x: 4, y: 26, rows: [
    ".....KKK.........................",
    "...KKHHHKKK......................",
    ".KKHHGGHHHHK.....................",
    "KHGYWWWWGHHHK....................",
    "KHOGWWWWYGGHHK...................",
    "KHOGGGGGGYGGHHK..................",
    ".KHOGGGGGGYGGHKKKKK..............",
    ".KHOOGGGGGGYHHHHHHHKK............",
    ".KHOOOGGGGHHYYYYYGGHHK...........",
    ".KHHOOOGGHYYYYYYYYGGOHK..........",
    "..KHHOOOHYYYYYYYWYYGGOHK.........",
    "...KKHOHGYYYYYWWYWYGGOJHK........",
    ".....KKHYYYYYWYYYYYYGOOHK........",
    ".....KHGYYGYYYYYYYYYYOOJHK.......",
    ".....KHGGYGYYYYYYYYYJJHJHK.......",
    ".....KHGGGGGJYYYYYJJJOHHHK.......",
    ".....KHGGGGGGJJYJJJJOHHHHHKK.....",
    ".....KHOGGGOGGJJJJJOHHHHHGHHK....",
    "......KHOOOOOOJJJOOHHHHHGYGOHK...",
    "......KHJOOOHOOJHHHOOHHHGGYGOHK..",
    ".......KHJJOOOHHHOOHHHHGGGGYGOHK.",
    "........KHJJJJOOOHHHHHOOGGGGYGHK.",
    ".........KHHHHHHHHHHHHOOOGGGGGOK.",
    "..........KKHHHHHHHKHHOOOOGGGGOHK",
    "............KKKKKKKKHHHOOOOOGGOHK",
    "....................KHHHOOOOOOHHK",
    ".....................KHHHOOOOOHK.",
    "......................KHHHHOOHHK.",
    ".......................KKHHHHHK..",
    ".........................KKHHK...",
    "...........................KK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 48;
    paint(blade);
    if(t>=6&&t<=26)each(blade,(x,y,c)=>{
      const d=x+Math.round(y/2)-Math.round(32+(t-6)*1.35);
      if(c!=="K"&&d>=0&&d<=2)dot(x,y,d===2?"C":"W");
    });
    if(t>=24&&t<=30)star(56,6,4-Math.abs(t-27),"W");
    paint(grip);
    paint(guard);
    return canvas;
  };
})();
return ironsword_iso;
},
function(){
const dagger_iso = (() => {
  // 短剣　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3e5275", S: "#627fa3",
    A: "#94b9d5", C: "#cdf2ff", W: "#fffefd", q: "#363047",
    j: "#482333"
  };
  const knife = { x: -2, y: -1, rows: [
    "..........................................................K.",
    "........................................................KKCK",
    "......................................................KKCCDK",
    "....................................................KKCCCDqK",
    "...................................................KCCCASAqK",
    ".................................................KKCCWASBAK.",
    "...............................................KKCCWWSCSAqK.",
    ".............................................KKCCWWCSCSBAqK.",
    "...........................................KKCCWWWASCSSAAK..",
    "........................................KKKCCWWWCASCSSBAAK..",
    ".....................................KKKSCWWWWCCACCSSBBAqK..",
    "..................................KKKSCWWWWWWCCACSSSSBAAqK..",
    "...............................KKKSCWWWWWWWCCAACSSSSBBAAK...",
    ".............KKK............KKKCWWWWWWWWWCCCASCSSSSSBBAqK...",
    "..........KKKqqqKKK.......KKCWWWWWWWWWWCCCAASCSSSSSBBAAqK...",
    "........KKqqqACCqqqK.....KCWWWWWWWWWCCCCAAASCSSSSSBBBAAK....",
    ".......KqqAACCCCCCAqK..KKWWWWWWWWCCCCAAAAASCSSSSSSBBAAqK....",
    "......KqAACCWWWWWCCAqKKCWWWWWWWCCCCAAAAAASWSSSSSSBBBAAqK....",
    "......KqACWWCCCCCWCAqKCWWWWWCCCCAAAAAAAACWSSSSSSBBBAAAK.....",
    "......KqAACCCCCCCCWCAqWWWCCCCCAAAAAAAAACWSSSSSSBBBBAAAK.....",
    "......KqAAACCCCCCCCCCAqCCCAAAAAAAAAAASCWSSSSSSSBBBAAAqK.....",
    "......KqAAAACCCCCCCCCAAqAAAAAAAAAAAASWWSSSSSSSBBBBAAAqK.....",
    "......KqBAAAACCCCCCCCCAqAAAAAAAAAAASWSSSSSSSSBBBBAAAAK......",
    "......KqBBAAAAAACCCCCCAAqqqqAAAAAASWSSSSSSSSBBBBBAAAqK......",
    "......KqBBBBAAAAAAAACCCAAAAAqqAAASWSSSSSSSSSBBBBAACAqK......",
    "......KqDBBBBAAAAAAAAAAWWCCCAAqqSWSSSSSSSSSBBBBAACADK.......",
    "......KqDDBBBBBAAAAAAWWCWWWCCASSqSSSSSSSSSBBBBBAACAqK.......",
    ".......KqDDDBBBBBAAAAWWWWWWCCAASBqSSSSSSSBBBBBAACADqK.......",
    "........KqDDDBBBBBBBWWCWWWWCCASSBqSSSSSSSBBBBBAACAqK........",
    ".........KqqDDDBBBBAWBCCCCCCAABBBqqSSSSSBBBBBAACADqK........",
    "..........KKqDDDDBBAABACCCCAASBBBqqSSSSBBBBBAAACAqK.........",
    "............KqqDDDDAABBAAAAASBBBBqAqBSBBBBBAAACADqK.........",
    ".............KKqqDDSAABSSSSSBBBBBqAAqBBBBBBAAACAqK..........",
    "...............KKqqSAAABBBBBBBBBqqCAqBBBBBAAACADqK..........",
    "................KBqDSSSSBBBBBBBqqAACAqBBBAAACAAqK...........",
    "...............KBSqDBSSSSSSBBBqqqAAACAqqAAACAADqK...........",
    "..............KDSSSqDBBBBBBBBqqqAAAAACCAqqCAAAqK............",
    ".............KjSDSSqDDDqBBqqqqBBBAAAAAACCAqqADqK............",
    "............KBSjSDSSqDDDDqqqBBBBBBAAAAAAACCAqqK.............",
    "...........KBSSSjDSSSqqDDDDDDBBBBBBAAAAAAAAAqqK.............",
    "..........KDSSSSSjDSSBqqqDDDDDDBBBBBBAAAAAABBqK.............",
    ".........KjSDSSSSjSDBqqDDqqqqDDDBBBBBBAAAAABBqK.............",
    ".....KKKKBSjSDSSSSjBqqDDjjKKKqqDDBBBBBBBBBBBDqK.............",
    "...KKDDDDSSSjDSSSSBjjjDjjK...KKqDDDBBBBBBBBDDqK.............",
    "..KDDSSSSDDSSjDSSBqqDDjjjK.....KqDDDDDBBBDDDqK..............",
    ".KDSACCCCASDDjSDBqqDDjjKK.......KqqDDDDDDDDqK...............",
    ".KDACWWWWCCSSDjBqqDDjjK..........KKqqqDDDqqK................",
    "KDSACWWWWCCCSSDjjjDjjK.............KKKqqqKK.................",
    "KDqAACCCCCCCASSDDDjjjK................KKK...................",
    "KDqAACCCCCCCCASqDjjKK.......................................",
    "KDqSAACCCCCCCASSqDK.........................................",
    "KDqqSAAACCCCAASSqDK.........................................",
    "KDqqSSAAAAAAAASSqDK.........................................",
    ".KDqqSSAAAAAASSSSDK.........................................",
    "..KDqqSSSSSSSSSSqDK.........................................",
    "...KDqqqSSSSSSSSqDK.........................................",
    "....KDqqqqSSSSqqDK..........................................",
    ".....KDDqqqqqqqqDK..........................................",
    "......KKDDDqqDDDK...........................................",
    "........KKKDDKKK............................................",
    "...........KK..............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 44;
    const angle = Math.sin(t*Math.PI/22)*.085;
    turn(knife,24,30,angle*180/Math.PI,0,0,true);
    if(t>=6&&t<=15){
      const d=Math.round(25*angle);
      star(50+d,7+d,Math.round(4*pulse(t,5,9,11,16)),"W");
    }
    return canvas;
  };
})();
return dagger_iso;
},
function(){
const spear_iso = (() => {
  // 槍　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#3e526b", S: "#7294af",
    A: "#9ac8db", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", O: "#ca7026",
    H: "#733828", I: "#ffdf9e", J: "#a84d2f", j: "#482333"
  };
  const ties = { x: 0, y: 11, rows: [
    "....K........................",
    "...KMKK......................",
    "...KMMMKK.....KKKK...........",
    "....KEMMMKKKKKMMMMKK.........",
    "....KMREMMMMMEEEEEMMKK.......",
    "....KMEREEEEEEPPRREEMMK......",
    "....KMMERREEPPRREERREEMK.....",
    ".....KMMEERREEEEEEEERREMK....",
    ".....KMMEEEEEEEEEEEEEEEEK....",
    "......KMMEEEEEMMMMMEEEEEEK...",
    ".......KKMMMMMMMMMMMMEEEEMK..",
    ".........KKMMMMMKKKKKMMEEEMK.",
    "......KKK..KKKKKKMMMMMMMMEEK.",
    ".....KMMMKKKKKMMMERRREMMMMMMK",
    "....KMMRRMMMMMMERRPPPRRREEEMK",
    "...KMMEERRRRMERRPPRRRRREEMMK.",
    "..KMEEEEERRRRRRPRRRRREMMMKK..",
    ".KMEEEEEEERRRRRRRRREEMMMK....",
    "KMMMMMMMEEERRRRRREEMMMMK.....",
    ".KKKKKKMMEEEEEEEEEMMMMK......",
    ".......KMMMEEEEMMMMMMK.......",
    "........KMMMMMMMMMMMK........",
    ".........KMMMMMKKKKK.........",
    "..........KKKKK.............."
  ] };
  const staff = { x: -3, y: -1, rows: [
    ".........................................................K.",
    ".......................................................KKCK",
    "......................................................KSCSK",
    ".....................................................KCCSK.",
    "...................................................KKCCSSK.",
    ".................................................KKSCASSBK.",
    "..............................................KKKSCCASBSBK.",
    "..........................................KKKKACCCCAWBSSK..",
    "........................................KKACCCCWWAAWBSSBK..",
    "......................................KKACCWWWWCAAWBSSSBK..",
    ".....................................KACWWWWWCCAAWBSSSBBK..",
    "...................................KKCWWWWWCCCAWWBSSSSBK...",
    "..................................KCCWWWWCCCAAWSBSSSSBBK...",
    ".................................KCCWWWWCCCAAWSBSSSSBCBK...",
    "................................KBWWWWWCCCAAWSBSSSSBCAK....",
    "................................KWWWWCCCCAAWSBSSSSBBCBK....",
    "...............................KCCWWCCCCAAWSBSSSSSBCAK.....",
    "...............................KCCWCCCCAAWSBSSSSSBACBK.....",
    "..............................KCCCCCCAAWWSBSSSSSBACAK......",
    ".............................KSACCCCAAWSSBSSSSSBBACBK......",
    ".............................KBEPEEEAWSSBSSSSSBBACAK.......",
    ".............................KPPPPREESSBSSSSSBACCABK.......",
    "............................KRMPPPPEEMBSSSSBACCAABK........",
    "...........................KRPPMPPREEMSSSSAACAABBK.........",
    "..........................KPPPPPMMREEMSSAAAAABBKK..........",
    ".........................KRMPPPPRRMEEMSBBBBBBKK............",
    "........................KRPPMPPRRREMMMBBBBBKK..............",
    ".......................KPPPPPMMRREEMMKKKKKK................",
    "......................KMMPPPPRRMEEMMK......................",
    "......................KMRMPPRRREMMMK.......................",
    "......................KMRRMMRREEMMK........................",
    ".....................KIMRRRRMEEMMK.........................",
    "....................KIOMMEEEEMMMK..........................",
    "...................KIOOJMMMMMMMK...........................",
    "..................KIOOJJHMMMMMK............................",
    ".................KIOOJJHHjjKKK.............................",
    "................KIOOJJHHjjK................................",
    "...............KIOOJJHHjjK.................................",
    "..............KOOOJJHHjjK..................................",
    ".............KOOOJJHHjjK...................................",
    "............KOOOJJHHjjK....................................",
    "...........KIOOJJHHjjK.....................................",
    "..........KIOOJJHHjjK......................................",
    ".........KIOOJJHHjjK.......................................",
    "........KIOOJJHHjjK........................................",
    ".......KIOOJJHHjjK.........................................",
    "..KKK.KIOOJJHHjjK..........................................",
    ".KAAAKIOOJJHHjjK...........................................",
    ".KAWAABOJJHHjjK............................................",
    "KBAAWWABJHHjjK.............................................",
    "KBBAAAAABHjjK..............................................",
    "KDBBAAAAAjjK...............................................",
    "KDBBBAAAABK................................................",
    ".KDBBBAAABK................................................",
    "..KDBBBBBDK................................................",
    "...KDDDDDK.................................................",
    "....KKDKK..................................................",
    "......K...................................................."
  ] };
  const knot = { x: 21, y: 20, rows: [
    "......K......",
    "...KKKMKKK...",
    "..KMMMRMMMK..",
    ".KMPPPPPREMK.",
    ".KMPPPPPRRMK.",
    "KMPPPPPRMREMK",
    "KMRPPPRMREMMK",
    "KMRRRRMREEMMK",
    ".KMRRMEEEMMK.",
    ".KMMMEEMMMMK.",
    "..KMMMMMMMK..",
    "...KKKMKKK...",
    "......K......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    const thrust=pulse(t,8,11,14,24);
    const d=Math.round(4*thrust-pulse(t,3,6,7,9));
    const wave=.20*pulse(t,9,14,16,22)-.16*pulse(t,15,21,22,31);
    turn(ties,27,26,(wave+.04*Math.sin(t*Math.PI/10))*180/Math.PI,d,-d,true);
    paint(staff,d,-d);
    paint(knot,d,-d);
    return canvas;
  };
})();
return spear_iso;
},
function(){
const woodenshield_iso = (() => {
  // 木の盾　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#788ca8",
    A: "#afc9d9", C: "#dfedfd", W: "#fffefd", O: "#ca7026",
    H: "#733828", q: "#363047", T: "#ea9647", J: "#aa5128",
    j: "#482333"
  };
  const shield = { x: -31, y: -32, rows: [
    "............................KKKKKKK.......................",
    ".......................KKKKKAAAAAAAKKK....................",
    ".....................KKAAAAAASSSSSSSSAKKK.................",
    "...................KKAAASSSSSSSSqqqqqqqSAKK...............",
    ".................KKAAASSSSSqqqqqqCCCCCCCqqSKK.............",
    "................KAAASSSSSqqqCCDDCDCCCCWWWCWqqK............",
    "..............KKAASSSSSqqqCSSDWWADCCCCWWWWWWCCKK..........",
    ".............KAAASSSSqqqCSSSSDCCSDCCCCWWWWWDDDCqK.........",
    "............KAASSSSSqqSSSSSSSDAADACCCCWWWWDWWCDCCK........",
    "...........KAASSSSqqqCSSSSSSSSDDAACCCWWWWWDCCADCCBK.......",
    "..........KAASSSSqqCSSSSSSSSSSSAjjjBCjjWWWDAASDCCABK......",
    ".........KAASSSSqqCASSSSSSSBjjjjHHHjjHjjjWWDDDCCAAABK.....",
    "........KAASSSSqqDDDASSSSSSjOHHHHHHjOHHHjjjjCCCAAAABBK....",
    ".......KAASSSSqqCWWCDSSSjjjjOHHHOOOjOOOHHHHjjCCAAASSSK....",
    ".......KASSSSqqCDCCADSjjjHHjTTTHOOOjTOOOHHHjjjAAASSSSBK...",
    "......KAASSSqqCCDAASDSjHHHHjTTTHOOOjTOOHJJJjOjjSSSSSBBK...",
    ".....KAASSSSqCCCDDDDAjHHOOOjTTTHOOOjTOHHHJJjOHjjSSSSBBBK..",
    ".....KASSSSqqWCCCCCjjHHOOOOjTTTHOOOjTOHOHJJjTHHjjSBBDDBK..",
    "....KAASSSqqWWWCCCjjOHHOOOOjTTTHOOOjTOHHHJJjTOHHjBBDWCDBK.",
    "....KASSSSqCWWWCCjjjOOHTOOOjTTHOOOOjTOOHJJJjTOHHHjDWCADBK.",
    "...KAASSSqqCWWWWCjHjTOHTOOOjTqqqqqqqTOOJJJJjTOJHHjDCASDBK.",
    "...KASSSSqCWWWWWjHHjTOHTOOOqqqSSSSSqqqJJJJJjTOJJHjDADDBBBK",
    "..KAASSSqqWWWWWWjHTjTOHTOOqSSSSBBBSSSSqJJJJjTOJJHHjDBBBBBK",
    "..KASSSSqCWWWWWjHTTjTOHTqqSSBBBCCCCCCASqqJJjTJOJHHjBBBBBBK",
    ".KAASSSqqWWWWWjjHTTjTOHTqSSBBCWWWWWCCCAAqJJjTJOJHHjBBBBBBK",
    ".KASSSSqCWWWWWjHHTTjTOHqSSBBCWWWWWWCCCCASqJjTJOJJHjBBBBBBK",
    ".KASSSqqCDDDDjHHTTTjTOqqSBBCWCWWWCCCCCCAASqjTJOJJHjBBBBBBK",
    ".KASSSqCDWWCDjHHTTTjTHqSBBCWCWWWWCCCCCCAASBjTJOJJHjBSSSSBK",
    "KAASSSqCDCCADjHTTTTjTHqSBqCWWWWCCCCCCCCAASBjTJOJJHjSSSSSBK",
    "KBSSSSqCDAASjHHTTTTjTqSSBqCWWWWWWWCCCCAAASSqTJOJJHjSSSSSBK",
    "KBBSSqqCCDDDjHHTTTTjTqSBqCCCWWWWWCCCCCAAASBqTJOJJHjSSSSSBK",
    "KBBSBqCCCCCCjHHTTTOjTqSBqCCCCWWCCCCCCAAASSBqTJOJJHjSAASSBK",
    "KBBSBqCCCCCCjHTTTTOjTqSBqACCCCCCCCCCAAAASABqTJHJHHjAAAAABK",
    "KBBSBqCAAAAAjHTTTTOjTqSBqACCCCCCCCCAAAASSABqTJHJHHjADDAABK",
    "KBBSBqCAAAAAjHTTTOOjTqSBqAACCCCCCAAAAASSABqqTJJJHHjDWCDBK.",
    "KBBSBqCAAAAAjHTTTOOjTqSSqqAAAAAAAAAAASSSABqqTHJJHjDWCADBK.",
    "KBBSBqCSSSSSjHTTTOOjTOqSqqSAAAAAAAASSSSABqqjTHJHHjDCASDBK.",
    "KBBSBqCSSSSSjHTHTOOjTOqSBqBSSAAAASSSSSABqqqjTHJHHjDADDBBK.",
    "KBBSBqCSSSSSjHHTHOOjTOqqSqqBSSSSSSSSBBBqqqqjTJJHjCCDCABK..",
    "KBBSBqCSSSSSjHHHHOOjTOOqSSqqBBSSSBBBBBqqqqJjTJHjjCCCCABK..",
    "KBBSBqCSBBBBjHHHHOOjTOOOqSSqqBBBBBBBqqqqqJJjTJHjCCCCABK...",
    ".KBSBqCBBBBBjHHHOOOjTOOOqqSSqqqqqqqqqqqqqJJjTHHAAAAAABK...",
    ".KBBBqCBBDDDDjHOOOOjTOOOOJqSSqqqqqqqqqqJJJHjOHjAAAAABK....",
    ".KBBSBCCDWWCDjHHOOOjTOOHJJJqqqSSqqqqqqJJJJHjOjjAAAAABK....",
    "..KBSBqCDCCADjHHOOOjTOOHJJJjTqqqqqqqTJJJJJHjjjAAAAABK.....",
    "..KBBBqCDAASBBjHHOOjTOOHJJJjTOOOOJJjTJJJJJHjjSASAAABK.....",
    "...KBSBCCDDDBSjjHHOjTOOHJJJjTOOOOJJjTJJJHHjjSSSSSABK......",
    "...KBBBqCBBBSSSjHHHjTOOHJJJjTOOOJJJjTJJJHHBDDDSSSBK.......",
    "....KBSBCBBBSSSSjjHjTOOHJJJjTOOOJJJjTHHJjjDWWCDSBBK.......",
    "....KBBBqCSSSSSSjjjjOOHHJJJjTOOOJJJjOHjjjBDCCADBBK........",
    ".....KBSBCSSSSSAAAjjOHHHHJJjTOOOHHHjOjjBBBDAASDBK.........",
    "......KBBqCSSSAAAAAjjHjHHHHjOHHHHHHjjBBBBBBDDDBK..........",
    ".......KBBCCSAAAADDDCjjjjHHjOHHHjjjCBBBBBBBBBBK...........",
    "........KBBCCAAAAWWCDCCCjjjCjjjjBBBBBBBBBBBBBK............",
    ".........KBBBCAADCCADCCCAAAASSSBDBBBBBBBBBBBK.............",
    "..........KKBBBADAASDCCCAAASSSDDCDBBBBBBBBKK..............",
    "............KBBBDDDDCCCAAAASSDWWADBBBBBBBK................",
    ".............KKBBBBCCCCAAAASSDCCSDBBBBBKK.................",
    "...............KKBBBCCAAAAASSDAADBBBBKK...................",
    ".................KKKBBBBBAABBBDDBBBKK.....................",
    "....................KKKBBBBBBBKKKKK.......................",
    ".......................KKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 40, 1, 1);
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
    const t = frame % 48;
    const slam=pulse(t,9,12,13,18)-.45*pulse(t,14,18,19,25);
    turn(shield,0,0,-.13*slam*180/Math.PI,-Math.round(2*slam),Math.round(slam),true);
    if(t>=24&&t<=37){
      const x=-4+t-24;
      const y=-6+Math.round((x-2)**2/8);
      star(x,y,Math.round(3*pulse(t,24,27,31,37)),"W");
    }
    return canvas;
  };
})();
return woodenshield_iso;
},
function(){
const woodenstaff_iso = (() => {
  // 木の杖　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#c47133", H: "#69311e", T: "#efad55",
    I: "#ffe295", J: "#9b4a25", j: "#482333"
  };
  const stick = { x: -3, y: -1, rows: [
    "..............................KKKKKKKKKKK...........",
    "............................KKOOOOOOOOOHHKK.........",
    "..........................KKOTTOOOOOOOOOOHHKK.......",
    "........................KKOTTOOOOIIIIIOOOOOHHK......",
    ".......................KOTTOOOOTTTTTTTIIOOOOHHK.....",
    "......................KTTOOOOITOOOOOOOOTTOOOOHHK....",
    ".....................KTTOOOIIOOOOOOOOOOOOTTOOOHHK...",
    "....................KOTOOIIOOOOTOOOOOTTOOOOOOOHHjK..",
    "...................KjTTOITOOOTOJJJJJJJOTTOOOOOOHHK..",
    "...................KTTOITTOOOJJJJJJJJJJOTOTOOOOHHjK.",
    "..................KOTOTITTTJJJJHHHjjjHJJJTOTTOOOHHK.",
    ".................KjTTOITTTJJJHHHjjjjjjjJOJTOTTOOHHjK",
    ".................KTTOITTTJJJHHjjjjKKKjjjJTTTOTHOJHjK",
    "................KOTTOTTTJOJHHjjjKK...KKjOTTTOTHOJHjK",
    "...............KjTTOTTTJOJHHjjKK..KKKKKjTTTTOTHOJHjK",
    "...............KOTOOTTJOJJHHjK...KOOOOHOTTTOTTHJHHjK",
    "............KKKjOTOTTTJOJHHjjK..KTTTTTTTTTTOTTHJHHjK",
    "...........KTTTTOOTTTTJJHHjjK..KTOJOOTHTTTOTTOHHHjjK",
    "...........KTIOOTTTTTTJJHHjK..KjTTOJJTTHTOTTTHJHHjK.",
    "..........KHTOOOTTTTTTJJHjjK..KJOTOOOOTHOTTTOHHHjjK.",
    "..........KHTOOOTHTTTTJJHjK...KjJHTTTTHHTTTOHJHHjK..",
    "..........KHHTTTTJTTTOJHHjK...KjJJHHHHHHTOHHJHHjjK..",
    "...........KHJTJJJJHHHHHHjK...KjjJJJHHHHHHJJHHjjK...",
    "...........KHHJTJJJHHHJJjjK....KjjHJJJJJJJHHHjjK....",
    "...........KHHJJTJJJJJJHjK......KjjjHJJJHHHjjjK.....",
    "...........KjjHJJJJJJJJHjK.......KjjjjjjjjjjjK......",
    "..........KjJJjjjjJJJJHHjK........KKjjjjjjjKK.......",
    "..........KjJTTOJJjjjHHjjK..........KKKKKKK.........",
    "..........KjJJJJOOOJHjjjK...........................",
    ".........KjHJJJJJJJJJHHjK...........................",
    "........KjjHHHHJJJJJJHHjK...........................",
    "........KjjHHHHHHHHJJJHjK...........................",
    "........KjJjjjHHHHHHHHjK............................",
    ".......KjHJJJJjjjjjHHHjK............................",
    "......KjjHHHHJJJJJJjjjK.............................",
    "......KjjHHHHHHHHJJJHjK.............................",
    "......KjJjjjHHHHHHHHjK..............................",
    ".....KjHJJJJjjjjjHHHjK..............................",
    "....KjjHHHHJJJJJJjjjK...............................",
    "....KjjHHHHHHHHJJJHjK...............................",
    "....KjJjjjHHHHHHHHjK................................",
    "...KjHJJJJjjjjjHHHjK................................",
    "...KjHHHHJJJJJJjjjK.................................",
    "...KjHHHHHHHHJJJHjK.................................",
    "....KjjjHHHHHHHHjK..................................",
    ".....KjOjjjjjHHHjK..................................",
    ".....KJOTTHJHjjjK...................................",
    "....KjJOTHJJHHjK....................................",
    "....KjOTTHJHHjjK....................................",
    "....KJOTTHJHHjK.....................................",
    "...KjOOTTHJHHjK.....................................",
    "...KJOTTOHHHjjK.....................................",
    "..KjOOTTJHHHjK......................................",
    "..KJOTTOHHHjjK......................................",
    ".KjOOTTJHHHjK.......................................",
    ".KJOTTOHHHjjK.......................................",
    "KjJOTOJHHHjK........................................",
    "KjJJJJHHHHjK........................................",
    "KjjJHHHHHjK.........................................",
    ".KjHHHHHHK..........................................",
    "..KjHHHHK...........................................",
    "...KHHjK............................................",
    "....KKK............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 11, 1, 1);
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
    const t = frame % 60;
    turn(stick,2,56,Math.sin(t*Math.PI/30)*.066*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return woodenstaff_iso;
},
function(){
const axe_iso = (() => {
  // 斧　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#40435e", S: "#677e9b",
    A: "#9eb8d2", C: "#daeeff", W: "#fffefd", O: "#ca7026",
    H: "#733828", q: "#363047", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const axe = { x: -1, y: -1, rows: [
    "..........................................KKKKK.............",
    ".........................................KTTTTHK............",
    "........................................KjTOOTTjK...........",
    ".......................................KjjTOOOOTjK..........",
    "...........................KKKKKKKK...KjjjTOOOOOTjK.........",
    "..........................KDDDDDDDDK..KOTjjTOOOOTjK.........",
    ".........................KDCCCCCCCBDKKOTTjjjTTOOTjjK........",
    "........................KDCCWWWWWAABDDOTTTjjjTTTTjjK........",
    ".......................KDCCWCCCCAAAASBDTTTOjjjjjjjK.........",
    "......................KDCCWCCCCAAAAAAABDTTOJHjjjjK..........",
    ".....................KDCCWCCCCAAAAAAAAABDOJHHjjKK...........",
    "....................KDCCWCCCCAAAAAAAAAAABDJHHjK.............",
    "...................KDCCWCCCCCAAAAAAAAAAADBDDjjK.............",
    "..................KDCCWCCCCCAAAAAAAAAAADSWSBDK..............",
    ".................KDCCWCCCCCAAAAAAAAAAADSWSSSBDK.............",
    "................KDCCWCCCCCAAAAAAAAAAADSWSSSSSBDK............",
    "...............KDCCWCCCCCAAAAAAAAAAADSWSSSASBBDK............",
    "..............KDBBACCCCCAAAAAAAAAAADSWSSSASBDBDK............",
    "..............KDBBBBACCAAAAAAAAAAACCSSSSASBBDDK..........K..",
    "..............KDBBBBBAAAAAAAAAAAACWCSBSASBBBDDK.........KBK.",
    "..............KDBBBBBBBAAAAAAAAADCCSSBASBBBDBDSKKKK...KKSSK.",
    "..............KDBBBBBBBBBAAAAAADWSSSBqSBBBBDBDASSSSKKKSSSCK.",
    "...............KDBBBBBBBBBAAAADWSSBBqSBBBBBDDCCCAASSSCCAACK.",
    "................KDBBBBBBBBBBADWSSSSASBBBBBDBDAAACCCCCAAACCBK",
    ".................KDBBBBBBBBBBSSSSSASBBBBBDBBDAAAAAAAAAASCCBK",
    "..................KDBBBBBBBBBSSSSASBBBBBDBBDAAAAAAAAASSCCCBK",
    "...................KDBBBBBBBBBSSASBBBBBDBBDSAAAAAAAASSSCCCBK",
    "....................KDDBBBBBBBSBBBBBBDDBDDSSSSSSSSSSSSCCCABK",
    ".....................KTDBBBBBBBBBBBBDBBDSSSSSSSSSSSSSSCCCABK",
    "....................KTTTDBBBBBBBBBBDBBDSSSSSSSSSSSSSSCCCACDK",
    "...................KTTTTTDBBBBBBBBDBBDSSSSSSSSSSSSSSSWCCACDK",
    "..................KTTTTTTODBBBBBBDBBDBSSSSSSSSSSSSSSWWCCABK.",
    ".................KOTTTTTOJJDDBBBBBDDBBSSSSSSSSSSSSSCWCCACDK.",
    "................KjTTTTTOJJHHjDDBBDBBBBBSSSSSSSSSSSSWWCCABDK.",
    "................KTTTTTOJJHHjjKKDDBBBBBBSSSSSSSSSSSWWCCCABK..",
    "...............KTTTTOTOJHHjjK..KDBBBBBBBSSSSSSSSSWWWCCABDK..",
    ".............KKTTTTOTOJHHjjK...KDBBBBBBBSSSSSSSSCWWCCCABDK..",
    "............KOTTTTOTOJJHHjK.....KBBBBBBBBSSSSSSSWWWCCABDK...",
    "...........KTTTTTTOOJHHHjjK.....KBBBBBBBBSSSSSSWWWCCACDDK...",
    ".........KKTTTTTTOOJHHHjjK......KBBBBBBBSSSSSSWWWCCACDDK....",
    "........KTTTTTTTOOJHHHjjK......KBBBBBBBBSSSSSWWWCCACBDK.....",
    ".......KTOTTTTOOOJHHHjjK.......KBBBBBBBSSSSWWWWCCACBDK......",
    "......KTOTTTOOOJJHHHjjK........KBBBBBBSSSSWWWWCCACBDDK......",
    "....KKTTTTOOTOJJHHHjjK.........KBBBBBBSSSWWWWCCABBDDK.......",
    "..KKTTIHTOTTOJJHHjjjK.........KBBBBBBSSSWWWWCAABBDDK........",
    ".KHTIIHHOTTOJJHHjjjK..........KBBBBBSSWWWWWCACBBDDK.........",
    ".KTIHHHOHHHJJHHjjKK..........KBBBBSSWWWWWCAACBDDDK..........",
    ".KHHHHHOHHJJHHjjK............KBSSSWWWWWCAACBBDDDK...........",
    ".KHHHHOHHHHHJjjK............KBBSWWWCCCCACBBDDDKK............",
    "KHHHHOHHJJHjjjK.............KBCCCCCBBBBBBDDDDK..............",
    "KHHHOHHJHHHHjK.............KBBBBBBBDDDDDDDDKK...............",
    "KHHHHJJHHHHKK..............KDDDDDDDDDDDDDKK.................",
    ".KHHJHHHHHHK...............KDDDDDDDKKKKKK...................",
    "..KHHHHHHHK.................KKKKKKK.........................",
    "...KHHHKKK..................................................",
    "....KKK....................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 40;
    const lift=pulse(t,3,10,12,17);
    const chop=pulse(t,12,17,19,29);
    turn(axe,6,46,(.21*chop-.105*lift)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return axe_iso;
},
function(){
const hammer_iso = (() => {
  // ハンマー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#32304a", B: "#505671", S: "#798daa",
    A: "#afc2dd", C: "#ddedf8", W: "#fffefd", O: "#ca7026",
    H: "#733828", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const mallet = { x: 0, y: -1, rows: [
    "...........................KKK..............................",
    ".........................KKDDDKK............................",
    ".......................KKDDACCDDKK..........................",
    ".....................KKDDACCCCCCDDKK........................",
    "...................KKDDACCCCCCCAAADDKK......................",
    ".................KKDDACCCCCCCAAAACCADDKK....................",
    "...............KKDDACCCCCCCAAAACCAAWAADDKK..................",
    ".............KKDDACCCCCCCCAAACCAAWWABAAADDKK................",
    "............KDDACCCCCCCCAAACCAAWWABBAAAAAADDKK..............",
    "...........KDWWCCCCCCCCAACCAAWWABBAAAAAAAAAADDKK............",
    "...........KDSBWWCCCCAACCAAWWABBAAAAAAAAAAAAASDDKK..........",
    "...........KDSASBWWAACCAAWWABBAAAAAAAAAAAAASSBBSDDKK........",
    "...........KDSAAASBCCAAWWABBAAAAAAAAAAAAASSBBSSSSSDDKK......",
    "...........KDSAAAAADBWWABBAAAAAAAAAAAAASSBBSSSSSSSSSDDKK....",
    "...........KDSAAAAADASBCCAAAAAAAAAAAASSBBSSSSSSASSDDWWDDK...",
    "...........KDSSAAAADACBSCCCAAAAAAAASSBBSSSSSSAASDDWWCCWWDK..",
    "...........KDSSSSAADACBAASCCCAAAASSBBSSSSSSAASDDWWCCCCCCCDK.",
    "...........KDSSSSSSDACBAAAASCCCSSBBSSSSSSAASDDWWCCCCCCCCDDDK",
    "...........KDSSSSSSDSCBAAAAAASCBBSSSSSSAASDDWWCCCCCCCCDDBDDK",
    "...........KDBSSSSSDSCBAAADAAAADSSSSSAASDDWWCCCCCCCCDDBBSDDK",
    "...........KDBBBSSSDSCBSDDADDAADASSAASDDWWCCCCCCCCDDBBSASDDK",
    "...........KDBBBBBSDSCBDWWWASDADAAASSDWWCCCCCCCCDDBBSAASSDDK",
    "...........KDBBBBBBDSCBDWWWASDADAAAADWCCCCCCCCDDBBSAASSSSDDK",
    "...........KDBBBBBBDBCBDAAASBDSDAAAADACCCCCCDDBBSAASSSSSSDDK",
    "...........KDBBBBBBDBCBDAASSBDSDSAAADAAACCDDBBSAASSSSSSSSDDK",
    "...........KDDDBBBBDBCBDBSBBDDSDSSSADAAAACBBSAASSSSSSSSSSDDK",
    "...........KDDDDDBBDBCBBDDDDDSSDSSSSDAAAACSAASSSSSSSSSSSSDDK",
    "............KDDDDDDDBCBBBBDBBBSDSSSSDAAAACSSSSSSSSSSSSSSBDDK",
    ".............KKDDDDDDCBBBBBBBBBDSSSSDAAAACSSSSSSSSSSSSSBBDDK",
    "...............KKDDDDDBBBBBBBBBDBBSSDAAAACSSSSSSSSSSSBBBBDDK",
    "...............KjKKDDDDDDBBBBBBDBBBBDAAAACSSSSSSSSSSBBBBBDDK",
    "..............KjHjjTIDDDDDDBBBBDBBBBDAAAACSSSSSSSSSBBBBBBDDK",
    ".............KjHOHHjTTTDDDDDDBBDBBBBDAAAACSSSSSSSSBBBBBBBDDK",
    ".............KjHTOOHjTTTODDDDDDDBBBBDAAAACSSSSSSBBBBBBBBBDDK",
    "...........KKjHTOTTOOjjOJJJDDDDDDBBBDAAAACSSSSSBBBBBBBBBDDDK",
    "..........KjKKjHOOOTTOHjJHJjjDDDDDDBDAAAACSSSSBBBBBBBBDDDDK.",
    ".........KjHjjTjHOOOOOOHjJjjKKKDDDDDDAAAACSSBBBBBBBBDDDDDK..",
    "........KjHOHHjjHHHOOOOHjjjK...KKDDDDAAAACSBBBBBBBDDDDDKK...",
    "........KjHTOOHjjHHHOOOOHjK......KKDDAAAACBBBBBBDDDDDKK.....",
    "......KKjHTOTTOOjjHHHHOOHjK........KDAAAACBBBBDDDDDKK.......",
    ".....KjKKjHOOOTTOHjHHHHHHHjK.......KDDAAACBBDDDDDKK.........",
    "....KjHjjOjHOOOOOOHjHHHHHHjK........KDDDAADDDDDKK...........",
    "...KjHOHHjjHHHOOOOHjjHHHHjK..........KKDDDDDDKK.............",
    "...KjHTOOHjjHHHOOOOHjjHjjK.............KKDDKK...............",
    "..KjHTOTTOOjjHHHHOOHjKjKK................KK.................",
    ".KHJjHOOOTTOHjHHHHHHHjK.....................................",
    ".KJJJjHOOOOOOHjHHHHHHjK.....................................",
    "KHJTJjHHHOOOOHjjHHHHjK......................................",
    "KHJJTTjHHHOOOOHjjHjjK.......................................",
    "KHJJJJTjHHHHOOHjKjKK........................................",
    "KHHJJJJJjHHHHHHHjK..........................................",
    ".KHHJJJJJjHHHHHHjK..........................................",
    ".KjHHJJJJJjHHHHjK...........................................",
    "..KHHHJJJJHjHjjjK...........................................",
    "...KHHHHHHHHjjjK............................................",
    "....KjHHHHHHHjjK............................................",
    ".....KKjjjjjjjK.............................................",
    ".......KKKKKKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const t = frame % 48;
    const wind=pulse(t,5,12,13,18);
    const strike=pulse(t,14,18,19,22)+.57*pulse(t,21,25,26,35);
    turn(mallet,14,42,(.22*strike-.11*wind)*180/Math.PI,0,Math.round(2*strike),true);
    return canvas;
  };
})();
return hammer_iso;
},
function(){
const shovel_iso = (() => {
  // スコップ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#4a5475", S: "#7084af",
    A: "#9cb5d1", C: "#daefff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", O: "#ca7026",
    H: "#733828", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const spade = { x: -3, y: -3, rows: [
    ".................KKK.....................",
    "................KMMMK....................",
    "...............KMPEEMK...................",
    ".............KKMPPPEEMK..................",
    "............KMMPPPREEMMK.................",
    "...........KMPPPPRREEMMK.................",
    "..........KMPPPPRREEMMMMK................",
    ".........KMPPPPRREEMPEEMMK...............",
    ".......KKMPWPRRREEKMPPEEMK...............",
    "......KMMPWPRREEEKKRRPEEMMK..............",
    ".....KMPPWPRREEMK.KMRPPEEMK..............",
    "....KMPWWPRREERK..KMRRPEEMMK.............",
    "...KMPWPPRREERK...KMMRPREEMK.............",
    "..KMPWPRRREERK....KMMPPREEMK.............",
    ".KMPWPRREEERK.....KMRPREEMMK.............",
    "KMMRPRREEMRK......KMPRREEMMK.............",
    "KMMRRREERRK......KMRPREEMMMK.............",
    "KMMMEEERMKKKKKKKKMMPRREEMMK..............",
    ".KMMMMRMRPEEEEEEEERPREEMMMK..............",
    "..KMMMMRRRPPPPPPPPPRREEMMK...............",
    "...KMMMMERRRRRRRRRRREEMMMHK..............",
    "....KMMMMMRRMMMRRRREMMMMIHHK.............",
    ".....KMMMMMEEEEMMMMMMMMMTIHHK............",
    "......KKMMMMMMMMMMMMMMMOTTIHHKK..........",
    "........KMMMMMMMMMMMMMJOOTTIIHHK.........",
    ".........KKKKKKKKKKKjjJJOOTTTIHHK........",
    "....................KjHJJOOTTTIHHK.......",
    ".....................KjHJJOOTTTIHHK......",
    "......................KjHHJJOOTTOHHK.....",
    ".......................KjjHJJOOTTOHHK....",
    "........................KjjHJJOOTTOHHK...",
    ".........................KjjHJJOOTTOHHK..",
    "..........................KKjHHJOOTTJHHK.",
    "............................KjjHJOTOJHHK.",
    ".............................KjjHJJJJHHjK",
    "..............................KjjJJJHHjK.",
    "...............................KjjHHHjjK.",
    "................................KjjjjjK..",
    ".................................KKjKK...",
    "...................................K....."
  ] };
  const blade = { x: 15, y: 17, rows: [
    ".......................K..................",
    "......................KSK.................",
    ".....................KSSSK................",
    ".....................KSSASK...............",
    "....................KSSACASK..............",
    "...................KSSACCCASKK............",
    "..............KKK.KSSSCCCWCASBK...........",
    ".............KBBBKKSSACCCCWCASBK..........",
    "............KBSSSBSSACSCCCCWCASBK.........",
    "...........KBAWASSBACSSSCCCCWAASBK........",
    "...........KBAAWWSSBSSASSSCCWCAASBK.......",
    "..........KBBAAAAWBSBAAASSSCCWCAASBK......",
    "...........KBBAAAAWBSBAAAASSCCWCAASK......",
    ".........KKSBBBSABAWBBCAAAASSCCWCASBK.....",
    "........KSSSSBBBSBBAWBBCCAAASSCCWCASK.....",
    ".......KSSSAAABBBSBBWBBCCCCAAASSWCASBK....",
    "......KSSSWWASSBBBSBBWBBCCCCCAASSWCASBK...",
    ".....KSSWWAACSSBBBBSBBWBBCCCCCAASWCASBK...",
    "....KSSWAAACSSSSBBBBSBAWBBCCCCAASSCCASBK..",
    "...KSWWAACCSSSSSSBBBBSBABBCCCCCAASSCASBK..",
    "..KSWAAACCSSSSSSSSABBBSBABBCCCCCASSCAASBK.",
    ".KSWSSAAACCSSSSSSSSAABBSBABBCCCCAASCAASBK.",
    "KBBSSSSAAACCCSSSSSSAAABBSBABBCCCCASSCAABK.",
    "KDBBBSSSAAACCCCSSSSSAAAABBBABCCCCAASCAABK.",
    "KDDBBBSSSAAACCCCCSSSSSAAABBBABCCCAASCAABK.",
    ".KDDBBBBSSAAACCCCCCSSSSSAAABBBBACAASCAASBK",
    "..KDBBBBBSSAAACCCCCCCSSSSAAAABAAAASCCAASBK",
    "...KDBBBBBBSAAACCCCCCCCSSSSAAAAAAASCAAASBK",
    "...KDDBBBBBBSAAAWCCCCCCCCSSSSAAASSSCAAASBK",
    "....KDDBBBBBBBAAAWWCCCCCCCCSSSSSCCCCAAASBK",
    ".....KDDDBBBBBBSAAAWWCCCCCCCCCCCCCCAAAABBK",
    "......KDDDDBBBBBSSAAAWWCCCCCCCCCCWWAAASBDK",
    ".......KKDDDDBBBBBSSAAAWWWWWWWWWWAAAASBBDK",
    ".........KKDDDDBBBBBSCCAAAAAAAAAAAAASSBDK.",
    "...........KKDDDDBBBBBSCCCAAAAASSSSSSBBDK.",
    ".............KKDDDDBBBBBSSCCCCCCCSBBBBDK..",
    "...............KKDDDDDBBBBSSSSBBBBBBBDDK..",
    ".................KKDDDDDBBBBBBBBBBBDDDK...",
    "...................KKKDDDDDDDDDDDDDDDK....",
    "......................KKDDDDDDDDDDDKK.....",
    "........................KKKKKKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 48;
    const dig=pulse(t,6,14,22,33);
    const lift=pulse(t,17,26,29,40);
    const d=Math.round(3*dig);
    const angle=-.135*lift*180/Math.PI;
    const dy=d-Math.round(2*lift);
    turn(spade,16,17,angle,d,dy,true);
    turn(blade,16,17,angle,d-1,dy,true);
    return canvas;
  };
})();
return shovel_iso;
},
function(){
const fishingrod_iso = (() => {
  // 釣り竿　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", O: "#ca7026",
    H: "#733828", q: "#363047", V: "#154336", U: "#4db349",
    L: "#adec55", T: "#ea9647", J: "#aa5128", j: "#482333"
  };
  const rod = { x: 15, y: 0, rows: [
    "....................................K.......",
    ".......................K.......KKKKKUKKKKK..",
    "......................KSK...KKKUUUUUUUUWWCK.",
    ".....................KSSSKKKUUULLLLLLLWWWCAK",
    ".....................KDSSSULLLLUUUUUVVCCCABK",
    "....................KKDSSSLUUUUVVVVVVVACABDK",
    "..................KKUUUDSSSUVVVVVKKKKKKBBDK.",
    ".................KUUULLDSSSVVVKKK......KKK..",
    "................KUULLUUVDSDVKK..............",
    "...............KULLUUVVVDDDK................",
    "..............KULUVVVVVVVKK.................",
    ".............KLLUVVVVVVVK...................",
    "........K..KKLUUVVVVVVKK....................",
    ".......KBKKULUUVVVVVVK......................",
    "......KBBBKLUUVVVVVKK.......................",
    "......KDBBBBUVVVVVK.........................",
    "......KDDBBBBVVVVK..........................",
    ".......KDDBBBBVVK...........................",
    "......KULDDDBBBVK...........................",
    ".....KULUVVDDBDK............................",
    "....KUULVVVVDDDK............................",
    "....KULVVVVVVVK.............................",
    "...KUULVVVVVVK..............................",
    "...KULVVVVVVVK..............................",
    "..KUULVVVVVVK...............................",
    "..KULUVVVVVK................................",
    ".KUULVVVVVVK................................",
    ".KULUVVVVVK.................................",
    "KUUVVVVVVVK.................................",
    "KUVUVVVVVK..................................",
    "KUVVVVVVVK..................................",
    "KVVVVVVVVK..................................",
    "KVVVVVVVK...................................",
    "KVVVVVVVK...................................",
    ".KVVVVVK....................................",
    "..KKKKK....................................."
  ] };
  const handle = { x: -3, y: 22, rows: [
    "....................KK.......................",
    "...................KAAKKK....................",
    "..................KBWWAABK...................",
    "..................KBBAWWAAKK.................",
    "..................KDBBAAAAABK................",
    "..................KDBBBAAAAABK...............",
    ".................KJODBBBBAAAAK...............",
    ".................KOTTDDBBBBAABK..............",
    "................KOOTTTDDBBBBBBK..............",
    "...............KJOTTTTTDDKKKKKKK.............",
    ".............KKKOTTTTTOKKCCCCCKKK............",
    "............KAAOOTTTTTKCCCCCCCCCKK...........",
    "...........KBWWAABTTTKCCCCBBBBBCCKK..........",
    "...........KBBAWWAABKCCCBBBBBBBBBCKK.........",
    "...........KDBBAAASKCCCBBBBCWCCCCACKK........",
    "...........KDBBBAASKCCBBBCWWWWWCCCASKK.......",
    "..........KJODBBBDKCCBBBCWWWBBBBBCAASKK......",
    "..........KOTTDDBBKCCBBCWWBBSCCCCSSASBKK.....",
    ".........KOOTTTDDKSCCBBCWBBCCqSSSqSSSSKK.....",
    "........KJOTTTTODKSCBBACWBCSqqqSqqqSSSDKK....",
    "........KOTTTTTOOKSCBBCCBBSSSqWWCqSSSSBKK....",
    ".......KOOTTTTOOJKSCBBCCBBSqSWWBBBSqSSBKK....",
    "......KOOTTTTOOJJKSCBBACBBqqqCCSBBBBqBDKKK...",
    ".....KJOTTTTTOOJHKDSBBACBBSqSADBSSBBBBDKKKK..",
    "...KKKOTTTTTOOJJHKDSCBAABBSSSqSDBBSBBWWWCAKK.",
    "..KAAOOTTTTOOJJHHjKDSBSAABBSqqqSDDBSCWWWCASKK",
    ".KBWWAABTTTOJJHHjjKDSBDSABBSSqSSSDDBCWWCCASKK",
    ".KBBAWWAAjOOJHHjjKKKDSBBSSBBSSSSSSSDCCCCAABKK",
    ".KDBBAAAAABJJHHjK..KKDSDBSSSBBBBBBDDACAAASBKK",
    ".KDBBBAAAAABHHjK....KKDDDBBBBBBBDDDDSAASSBDKK",
    "KHHDBBBBAAAAjjjK.....KKDDDDDDDDDDDDDDBBBDDKK.",
    "KHHHDDBBBBAABjK.......KKKDDDDDDDDDDKKKKKKKK..",
    ".KHHHDDBBBBBBK.........KKKKDDDDDDDKKKKKKKK...",
    ".KHHHHDDDDBBDK...........KKKKKKKKKK..........",
    "..KHHHHHDDDDjK.............KKKKKKK...........",
    "...KHHHHHHHjK................................",
    "....KKHHHHKK.................................",
    "......KKKK..................................."
  ] };
  const hook = { x: 45, y: 31, rows: [
    ".........KKK..",
    "........KWWAK.",
    ".......KWWWASK",
    ".......KAADSBK",
    ".......KSASSDK",
    "........KBBDK.",
    "........KDADK.",
    ".K......KDADK.",
    "KDK.....KDADK.",
    "KDDK....KDADK.",
    "KDDDK...KDADK.",
    "KDADDK..KDADK.",
    "KDADDDK.KDADK.",
    "KDADKDDKKDADK.",
    "KDADKKK.KDADK.",
    "KDDADK.KDADDK.",
    "KDDADKKKDWDDK.",
    ".KDDAADDWDDK..",
    ".KDDDDWWDDDK..",
    "..KDDDDDDDK...",
    "...KKDDDDK....",
    ".....KKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const phase=t*Math.PI/30;
    const down=1+Math.sin(phase);
    const dy=Math.round(2*down);
    const swing=Math.round(3*Math.sin(phase-.6));
    each(rod,(x,y,c)=>{
      const flex=Math.max(0,(x-19)/36)**2;
      dot(x,y+Math.round(flex*2*down),c);
    });
    paint(handle);
    for(let j=0;j<=29;j++){
      const x=55+Math.round(swing*j/29);
      dot(x,5+j+dy,"D");
      dot(x+1,5+j+dy,"S");
    }
    paint(hook,swing,dy);
    return canvas;
  };
})();
return fishingrod_iso;
},
function(){
const torch_iso = (() => {
  // たいまつ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#fa321e", E: "#ca2130", M: "#771933",
    G: "#ffbf1f", Y: "#fff451", O: "#ca7026", H: "#733828",
    o: "#ff6316", T: "#ff9615", F: "#fff9bb", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const stick = { x: 8, y: 21, rows: [
    "......KKKKKKKKKKK......",
    "...KKKTTTTOOOTTTTKKK...",
    "..KTTOOOOOOOOOOOOOTTK..",
    ".KTOOOOOOOOOOOOOOOOOTK.",
    "KTOOOOOOOOOOOOOOOOOOOTK",
    "KOOOOOOOOOOOOOOOOOOOOOK",
    "KOOOOOOOOOOOOOOOOOOOOOK",
    "KJOOOOOOOOOOOOOOOOOOOjK",
    "KJOOOOOOOOOOOOOOOOOOHjK",
    "KJOOOOOOOOOOOOOOOJHHHjK",
    "KJOOOOOOOOOOOOOJJJHHHjK",
    "KJOOOOOOOOOOOOOJJJHHHjK",
    "KJOOOOOOOOOOOOOJJJHHHjK",
    "KHOOOOOOOOOOOOOJJJHHHjK",
    "KHHOOOOOOOOOOOOJJJHHjjK",
    ".KHJJJOOOOOOOOOJJHjjjK.",
    "..KJJJJJJJJJJJJHHHjjK..",
    "..KjJOJJJJJJJJJHHHHK...",
    "..KjHJOOOOOOOJJJHHjK...",
    "..KjHJOTOOOOOJJJHHjK...",
    "..KjHJOTOOOOJJJJHHjK...",
    "...KHJOTOOOOJJJHHHjK...",
    "...KjJOTOOOOJJJHHHjK...",
    "...KjJOTOOOOJJJHHHjK...",
    "...KjJOTOOOOJHJHHHjK...",
    "...KjHJTOOOOJHJHHHK....",
    "...KjHJOTOOOJHJHHjK....",
    "...KjHJOTOOOHJJHHjK....",
    "....KjJOTOOOHJJHHjK....",
    "....KjJOTOOOHJJHHjK....",
    "....KjJOTOOJHJJHHjK....",
    "....KjJOTOOHJJHHHjK....",
    "....KjJOTOOHJJHHHjK....",
    "....KjHJOOOHJJHHHK.....",
    ".....KjJOOOHJJHHjK.....",
    ".....KjJOOJHJJHHjK.....",
    ".....KjJOJJJJJHHjK.....",
    ".....KjHHJJJHHHHjK.....",
    "......KjjjHHHHjjK......",
    ".......KjjjjjjjK.......",
    "........KKKKKKK........"
  ] };
  const fire = { x: 0, y: -1, rows: [
    "....................M...................",
    "...................MEM..................",
    "...................MEEM.................",
    "..................MEEEEM................",
    "..................MEEREEM...............",
    "..................MEEoREEM..............",
    "..................MERoREEEM.............",
    ".................MEERoRREEM.............",
    ".................MERooRRREEM............",
    "................MEEoRooRREEM............",
    ".....M.........MEERRoooRRREEM......M....",
    "....MEM.......MEERRRooooRREEM.....MEM...",
    "....MEEM.....MEERRooooooRREEEM...MEEM...",
    "....MEEM....MEERoooooToooREEEM...MEEM...",
    "....MEEEM..MEEERooooTToooREEEM..MEEEM...",
    "...MEREEM..MEEEooooTTToooREEEM..MEEEM...",
    "...MERREEMMEEERooooTTToooREEEM.MEEREEM..",
    "...MRRREEMEEEEooooTTTTooRREEEM.MERREEM..",
    "...MRRRREEEEEooooTTTTTooREEEM.MERRREEM..",
    "..MERRRREEEEooooTTTTTTooREEEMMEERRREEM..",
    "..MRRRRREEEooooTTTTTTTTooEEEEEERRRRREM..",
    ".MERRRoREEooooTTTTTTTTTToEERRRRRRoRREEM.",
    ".MERRRooREoooTTTTTTTTTTTooRRRRRRooRREEM.",
    "MERRRooooRoooTTTTTTTTTTTTooRRRooooRREEEM",
    "MERRRooooooooTTTTTTTTTTTTTToooTTooRREEEM",
    ".MERooooTTooTTTTTTTTTTTTTTTTTTTTooRRREM.",
    ".MERRoooTTTTTTTTTTTTTTTTTTTTTTTTooRRRM..",
    "..MERRooTTTTTTTTTTTTTTTTTTTTTTTToRRREM..",
    "...MERooTTTTTTTTTTTTTTTTTTTTTTTooRREM...",
    "....MRRoTTTTTTTTTTTTTTTTTTTTTTTooREM....",
    "....MERRoTTTTTTTTTTTTTTTTTTTTTToEEM.....",
    ".....MERRoTTTTTTTTTTTTTTTTTTTTooEM......",
    "......MERooTTTTTTTTTTTTTTTTTTooEM.......",
    ".......MEEooTTTTTTTTTTTTTTTToooM........",
    "........MMERoTTTTTTTTTTTTTTooMM.........",
    "..........MEEETTTTTTTTTTTTMMM...........",
    "...........MMMEEEEERoooEMM..............",
    "..............MMMMEEEEMM................",
    "..................MMMM.................."
  ] };
  const heart = { x: 8, y: 13, rows: [
    "..............G.........",
    "..............G.........",
    ".............GGG........",
    ".............GGG........",
    "............GGGG........",
    "...........GGGYGG.......",
    "..........GGGYYGG.......",
    ".........GGGYYYGG.......",
    "........GGGYYYYG......G.",
    "........GGGYYYYG.....GG.",
    "........GGGYYYGG.....GG.",
    "........GGYYYYG.....GGG.",
    "........GGYYFYG....GGGGG",
    "GG......GGYYFFGGG..GGYGG",
    "GGGG..GGGYYFFFYGGGGGYYGG",
    ".GGGGGGGYYYFFFFYGGGYYGGG",
    ".GGYYGGYYYFFFFFYYGYYYGG.",
    "..GGYYYYYYFFFFFFYFFYYGG.",
    "..GGGYYYFFFFFFFFFFYYGG..",
    "...GGGYFFFFFFFFFFFYYGG..",
    "....GGGGFFFFFFFFFYGGG...",
    "......GGGGFFFFFFGGG.....",
    "..........GGGGGG........"
  ] };
  const wrap = { x: 4, y: 29, rows: [
    "............................K..",
    "..KKKK...................KKKOK.",
    ".KOTTjKKK.............KKKTOOHjK",
    "KjHOOIIITKKKKKK.KKKKKKTOOOOOHjK",
    ".KjOOOOOIIIITTTKTTTTOOOOOOOHHjK",
    ".KjHOOOOOOOOOOOOOOOOOOOOOHHHjK.",
    "..KjJJOOOOOOOOOOOOOOOOHHHHHHjK.",
    ".KjjHHJJJJOOOOOOOJJHHHHHHHHjjK.",
    "..KjjjHHHHJJJJJJJJHHHHHHHjjHjK.",
    "..KjHJjjjjHHHHHHHHHHHHHjjHHjK..",
    "...KjJJJJJjjjjjjjjjjjjjHHHHjK..",
    "..KjjHHJJJJJJJJJJJJHHHHHHHjjK..",
    "...KjjjHHHJJJJJJJJHHHHHHjjHjK..",
    "...KjHJjjjjHHHHHHHHHHHjjHHjK...",
    "....KjJJJJOjjjjjjjjjjjHHHHjK...",
    "....KjHHJJJJJJJJJJJHHHHHHjK....",
    ".....KjjHHJJJJJJJJHHHHHHjK.....",
    "......KKjjjHHHHHHHHHHHjjK......",
    "........KKKjjjjjjjjjjjKK.......",
    "...........KKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 10, 1, 1);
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
    const t = frame % 36;
    const beat=t*Math.PI/18;
    paint(stick);
    bend(fire,(j,y)=>Math.max(0,30-y)*
      (.105*Math.sin(beat*2+y*.18)+.055*Math.sin(beat*5+y*.29)),Math.round(Math.sin(beat*3)));
    bend(heart,(j,y)=>(33-y)*.15*Math.sin(beat*3-.7+y*.166),Math.round(1.6*Math.cos(beat*2)));
    paint(wrap);
    return canvas;
  };
})();
return torch_iso;
}
]);
