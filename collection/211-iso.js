window.pixelBatch("211-iso",[
function(){
const clown_iso = (() => {
  // 玉乗り道化師　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    F: "#fff2ce", J: "#aa5128"
  };
  const globe = { x: 12, y: 37, rows: [
    "...........KKKKKKKKK...........",
    ".........KKGGGGGGGGGKK.........",
    ".......KKGYYYYYYGGGGGGKK.......",
    "......KGYYYYYYYYYGGGGGGGK......",
    ".....KYYYWWYYYYYYYGGGGGGGK.....",
    "....KYYWWWWWYYYYYYMGGGGGGGK....",
    "...KGYWWWWWWYYYYYYRGGGGGGGOK...",
    "..KGYWWWWWWWYYYYYMRMGGGGGGGOK..",
    "..KGYWWWWWWYYYYYYRRRGGGGGGGOK..",
    ".KGYYWWWWWYYYYYYMRRRMGGGGGGOOK.",
    ".KGYYYWWYYYYYYYYRRRRMGGGGGGOOK.",
    ".KGYYYYYYYYYYYYMRRRRMMGGGGGOOK.",
    "KGGGYYMMMMMMMMMRRRRRRMMMMMMMMMK",
    "KGGGYYYMRRRRRRRRRRRRRRRRRRRRMHK",
    "KGGGGYYYMRRRRRRRRRRRRRRRRRRMOHK",
    "KGGGGGGGGMMRRRRRRRRRRRRRRRMOOHK",
    "KGGGGGGGGGGMMRRRRRRRRRRRMOOOHHK",
    "KGGGGGGGGGGGMRRRRRRRRRRMOOOOHHK",
    "KGGGGGGGGGGGMRRRRRRRRRRMOOOHHHK",
    ".KGGGGGGGGGGMRRRRRRRRRRRMOOHHK.",
    ".KGGGGGGGGGMRRRRRRMRRRRRMOHHHK.",
    ".KOGGGGGGGGMRRRRMMMMMRRRMHHHHK.",
    "..KGGGGGGGGMRRRMMMGMMMRRRHHHK..",
    "..KOGGGGGGGMRMMMGOOOOMMMRMHHK..",
    "...KOOGGGGMMMMGOOOOOOOHMMMHK...",
    "....KOOOOOMMOOOOOOOOHHHHHMK....",
    ".....KOOOOOOOOOOOOHHHHHHHK.....",
    "......KHHOOOOOOHHHHHHHHHK......",
    ".......KKHHHHHHHHHHHHHKK.......",
    ".........KKHHHHHHHHHKK.........",
    "...........KKKKKKKKK..........."
  ] };
  const body = { x: -2, y: -7, rows: [
    "......................................KKKKK..............",
    "................................KKKKKKaaaaaKK............",
    ".............KKKKK.............KaaaaaacccccaaKK..........",
    "........KKKKKMMMMMKK..........KaaccccccccccccaaKK........",
    ".......KMMMMMMMMMMMMKK.......KaacccCCCCCcccccccaaK.......",
    "......KMMRRRRRRRRRRMMMK.....KaacccCcccccccccccccaaK......",
    ".....KMMRRRRRRRPPPRRRMMKK..KaaccCCcccccccccccccccaK......",
    ".....KMMRRRPPPPPPPPPRRRMMKKKcccCccccccccccccccccccaK.....",
    "....KMMRRRPPPPPPPPPPPRRRRMMcccCcccccccccccccccccccaaK....",
    "...KMMMRRPPPPPPPPRRRRRRRRRccccccccccccccccccaacccccaGKK..",
    "..KMMMRRPPPRRRRRRRRRRRRRRcccccccccccccccccaaaaaaaaYYYYGK.",
    "..KKYYGPPRRRRRRRRRRRRRRRccccccccccccccccaaaaaaKKKYYYYYGOK",
    ".KYYYYYGORRRRRRRRRRRRRRaacccccccccccccaaaaaKKK..KYYYYGGOK",
    ".KYYYYYGORRRRRRRRRRRRRRRaaccccccccccccaaaaK.....KGYYGGGOK",
    "KGYYYYGGOHRRRRRRRRRRRRRRRaccccccccccccaaaaK.....KGGGGGOHK",
    "KGYYYGGGOHRRRRRRRRRRRRRRRRacccccccccccaaGGGK....KOGHHHHHK",
    "KOGGGGGOOHRRRRRRRRRRRRRRRRaacccccaaGGGGGaaaK.....KOOOHHK.",
    ".KGHHHHHHMMRRRRRRRRRRRRRRRRaaGGGGGGaaaaaaaaK......KKHKK..",
    ".KHOOOHHHMMRRRRRRRRRRRRRRGGGGaaaaaaaaaaKKKKK........K....",
    "..KKHHHKKMMMRRRRRRRRRGGGGMMMMaaaaKKKKKKFFFFFK............",
    "....KKK..KMMMRRRRGGGGRMMMMMKKKKKKFFFFFKKFFFFK............",
    "..........KMMRGGGRRMMMMMKKKFFFFFFFFFFKKWKFFFK............",
    "...........KMMRRMMMMMKKKFFFFFFFFFFFFFKKKKFFFFK...........",
    "...........KKMMMMMMKKFFFFKKFFFFFFFFFFKBBKFFFFK...........",
    "...........KOKMMKKKFFFFFKKWKFFFPPPPRFFKKFFFFFK...........",
    "...........KOOKKOOFFFFFFKKKKFFPWWPPRRFFFFFFFFK...........",
    "...........KJOOOOOFFFFFFKBBKFPPPPPRRREFFFFFFFK...........",
    "............KJOOOOOFFFFFFKKFFRPPPRRREMFFFFFFK............",
    "............KJJOOOOFPPPPFFFFFRRRRRREEMFFFFFFK............",
    "............BKJJJJOFPPPPFFFFFFEEEEEEMFMFFFFFK............",
    "...........BWWKJJJJJFFFFFFFFFFFMMMMMFMFFFFFKB............",
    "..........BWWWWKJJJJJFFFFFFFMMFFFFFMMFFFFFKCAB...........",
    "..........BWWWWWKHJJJJFFFFFFFFMMMMMFFFFFFKCCAB...........",
    "..........BWWWWWWKHHHHHFFFFFFFFFFFFFFFFFKABAAB...........",
    "..........BCWWWWBWKKHHHHHFFFFFFFFFFFFFKKCABABB...........",
    "..........BACCCCBWWWKKKHHHHHHFFFFFKKKKWCAABBBB...........",
    "...........BAAAABWWWWWWKKKKKKKKKKKABWCCCABBBB............",
    "............BBBBBCWWWWWBCWWWWWCCCABBCCAABBBB.............",
    "..............BBBACCCCCBACCCCCCAABBBAABBBB...............",
    "................KBAAAAAABAAAAAABBBBBBBBBBMK..............",
    "................KMBBBBBBBBBBBBBBBBBBBBBcbMCK.............",
    "...............KMMRRBBBBBRRBBBBBGOccccccbbCK.............",
    "..............KPMMRRRRRRRRRRRGYGGOccccbbbbMcK............",
    ".............KPRMMMMRRRRRRRRROGGOHcbbbbbMMMaK............",
    ".............KRRRRMMMMMMRRRRRRHHHbbbMMMMMccaK............",
    ".............KRRRRRRRRMMMMMMRRbbMMMMMMcccbbaK............",
    ".............KERRRRRRRRRRMMMMMMMMMMccccbbbbaK............",
    ".............KERRRRRRRRRRRaaMMMMcccccccbbaaK.............",
    ".............KaRRRRRRRRREEaaMKbbbbbbbbbbbaaK.............",
    ".............KaEERRRRRRREEMMMKKKbbbbbbbbbKK..............",
    "..............KEEEEEEEEEaaMMK...KKKKKKKKK................",
    "...............KKEEEEEEEaaKK.............................",
    ".................KKKKKKKKK..............................."
  ] };
  const left = { x: -6, y: 20, rows: [
    ".....KKK.KKK..............",
    "...KKWWWKCCCK.............",
    "..KWWWWWCCCCCK............",
    ".KWWWWWWCCCCCKKK..........",
    ".KWWWWWWCCCCCEEEKKKK......",
    "KWWWWWWWWCCCPPPEEEEEKKK...",
    "KWWWWWWWCCABPPPPPPPEEEEK..",
    "KCWWWWWCCCABPPPPPPPPPPEEK.",
    ".KCWWCCCCABRRPPPPPPPPPREEK",
    ".KACCCCAABBRRRRRRPPPPPREEK",
    "..KAAAAABBEEERRRRRRRRRREEK",
    "...KKBBBKMMMMMEEERRRRREEMK",
    ".....KKK.KKKKMMMMMEEEEEMMK",
    ".............KKKKMMMMMMMK.",
    ".................KKKKKKK.."
  ] };
  const right = { x: 35, y: 18, rows: [
    ".............KKK........",
    "............KWWWKKKKK...",
    "...........KWWWWWWWWWK..",
    "..........KKWWWWWWWWWCK.",
    "......KKKKbbWWWWWWWWWCAK",
    "....KKbbbccccWWWWWWWWCAK",
    "...KbcccccccccWWWWWWCCAK",
    "..KcccccccccccWWWWWCCABK",
    ".KccccccccccccCCCCCCAABK",
    "KaccccccccccccbACCAAABK.",
    "KacccccccccbbbbaBABBBK..",
    "KaaccccbbbbbaaaaaKKKK...",
    ".KaabbbbaaaaaaaKK.......",
    "..KaaaaaaaaaKKK.........",
    "...KaaaaKKKK............",
    "....KKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 16, 1, 1);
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
    const sway = Math.sin(t*Math.PI/20);
    const x = Math.round(2*sway);
    turn(globe,27,52,0.5*sway*180/Math.PI,x,0,true);
    paint(body,x);
    turn(left,15,30,0.48*sway*180/Math.PI,x,0,true);
    turn(right,40,28,0.48*sway*180/Math.PI,x,0,true);
    return canvas;
  };
})();
return clown_iso;
},
function(){
const eyebook_iso = (() => {
  // 封印の一つ目本　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    w: "#dec0a1", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", F: "#fff2ce", J: "#aa5128", j: "#482333",
    z: "#9cffe7"
  };
  const pages = { x: -2, y: -4, rows: [
    ".......................................................................S.",
    "......................................................................SS.",
    "....................................................................SSCS.",
    "...................................................................SCCCS.",
    "..................................................................SCCCCS.",
    "................................................................SCCCWCC..",
    "...............................................................SCCCWCCC..",
    "..............................................................CCCCWWCCC..",
    ".S..........................................................SCCCWWWCCCC..",
    ".SS........................................................CCCCWWWWCCCW..",
    ".SCSS.....................................................CCCCWWWWCCCWW..",
    ".SCCCS...................................................CCCCWWWWCCCWWWS.",
    "..CCCCS..................................................CCCWWWWWCCWWWCS.",
    "..CCWCCCS...............................................CCCAWWWWCCWWWWCS.",
    "..CCCWCCCS.............................................SCCAWWWWCCWWWWWCS.",
    "..CCCWWCCCC............................................CCWAWWWWCWWWWWWCS.",
    "..CCCCWWWCCCS.........................................SCWAWWWWCCWWWWWWCSS",
    "..WCCCCWWWCCCC........................................CWAWWWWWCWWWWWWCSSS",
    "..WWCCCWWWWCCCC......................................CCWAWWWWCCWWWWWWCSSS",
    ".SWWWCCCWWWWCCCC....................................SCWAWWWWCSWWWWWWWCSS.",
    ".SCWWWCCWWWWWCCC....................................CCAWWWWWCSWWWWWWWSS..",
    ".SCWWWWCCWWWWACCC..................................SCCAWWWWCCWWWWWWWCS...",
    ".SCWWWWWCCWWWWACCS.................................CCAWWWWWCCWWWWWWWS....",
    ".SCWWWWWWCWWWWAWCC.................................CCAWWWWWCCSSSWCWWS....",
    "SSCCWWWWWCCWWWWAWCC................................CCAWWWWWWCSSSSCSSS....",
    "SSSCWWWWWWCCWWWWAWC................................CWWAWWWWWCSSSSSCSS....",
    "SSSCWWWWWWCCWWWWAWCC...............................CWWAWWWWWCSSSSSCSSS...",
    ".SSCWWWWWWWSCWWWWAWCS..............................CWWAWWWWWCCSSCCCSSS...",
    "..SSWWWWWWWSCWWWWWACC..............................WWWAWWWWWCCCCSSSSSS...",
    "...SCWWWWWWWCCWWWWACCS.............................WWWWWWWWWCCSSSSSSSS...",
    "....SWWWWWWWCCWWWWWACC.............................CCWWWWWWWWCSSSSSSSS...",
    "....SWWCWSSSCCWWWWWACC.............................SCCCWWWWWWCSSSSS......",
    "....SSSCSSSSCCWWWWWACC..............................SSCCCWWWWCSS.........",
    "....SSSCSSSSCWWWWWWAWC................................SSCCCWWCSS.........",
    "....SSCSSSSSCWWWWWAWWC.................................SSCCCCCSSS........",
    "...SSSCCCSSSCWWWWWAWWC..................................SSSCCCSSS........",
    "...SSSSSSCCCCWWWWWAWWW....................................SSSCSSS........",
    "...SSSSSSSSCCWWWWWWWWW.....................................SSSSS.........",
    "...SSSSSSSSCCWWWWWWWCC.......................................S...........",
    "......SSSSSCWWWWWWCCCS...................................................",
    ".........SSCWWWWCCCSS....................................................",
    ".........SSCWWCCCSS......................................................",
    "........SSSCCCCCSS.......................................................",
    "........SSSCCCSSS........................................................",
    "........SSSCSSS..........................................................",
    ".........SSSSS...........................................................",
    "...........S............................................................."
  ] };
  const tome = { x: 11, y: -8, rows: [
    "..................................KKKK.....",
    "...............................KKKJJJJK....",
    "............................KKKJJJJJJJJKK..",
    ".........................KKKJJJJJJJJJJJJJK.",
    "......................KKKJJJJJJJJJJJJJGGGGK",
    "..................KKKKJJJJJJJJJJJJJGGGGGGGK",
    "...............KKKJJJJJJJJJJJJJJMOOGGGHGGGK",
    "............KKKJJJJJJJJJJJJJJMMMEOOGGHHGGGK",
    ".........KKKJJJJJJJJJJJJJJMMMEEEROOGGHGGGGK",
    ".....KKKKJJJJJJJJJJJJJMMMMEEERRRROOGGGGGGGK",
    "..KKKJJJJJJJJJJJJJJMMMEEEERRRRRREOOGGGOOOOK",
    ".KJJJJJJJJJJJJJJMMMEEERRRRRRREEEEOOOOOEEEMK",
    ".KJJJJJJJJJJJMMMEEERRRRRRREEEEEEEOOEEEEEEMK",
    ".KJJJJJJJMMMMMEERRRRRREEEEEEEEEEEEEEEEEEEMK",
    ".KjJJJMMMMMMMMRRRRREEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjJJMMMMMMjHRREEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjjMMMGGGGHEEEEEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjjGFFGGGGHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjGGFFGGGGHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjGGGGHHHHHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjGHHHHHHHMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjHHHHMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjHMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjjMMMMMMjHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjjMMMGGGGHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjjGFFGGGGHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjGGFFGGGGHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    "KjjjjGGGGHHHHHEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjGHHHHHHHMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjHHHHMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjHMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEEEEMK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEEEEGGGGK",
    ".KjjjjMMMMMMjMEjREEEEEEEEEEEEEEEEEEGGGGGGGK",
    "KjjjjjMMMMMMjHEjREEEEEEEEEEEEEEEEOOGGGHGGGK",
    "KjjjjjMMMGGGGHEjREEEEEEEEEEEEEEEEOOGGHHGGGK",
    "KjjjjjGFFGGGGHEjREEEEEEEEEEEEEEEEOOGGHGGGGK",
    "KjjjjGGFFGGGGHEjREEEEEEEEEEEEEEEEOOGGGGGGGK",
    "KjjjjGGGGHHHHHEjREEEEEEEEEEEEEEEEOOGGGOOOOK",
    ".KjjjGHHHHHHHMEjREEEEEEEEEEEEEEEEOOOOOMMMMK",
    ".KjjjHHHHMMMjMEjREEEEEEEEEEEEEEEMOOMMMWWJjK",
    ".KjjjHMMMMMMjMEjEEEEEEEEEEEEEMMMMMMWWWFFJjK",
    "KjjjjjMMMMMMjHEjEEEEEEEEEEMMMMMMWWWFFFwwJjK",
    "KjjjjjMMMGGGGHEEEEEEEEMMMMMMMWWWFFFwwwwwwjK",
    "KjjjjjGFFGGGGHEEEEEMMMMMMMWWWFFFwwwwwwjjjjK",
    "KjjjjGGFFGGGGHEEMMMMMMWWWWFFFwwwwwwjjjjjjjK",
    "KjjjjGGGGHHHHHMMMMMWWWFFFFwwwwwwjjjjjjjjjjK",
    ".KjjjGHHHHHHHMMMWWWFFFwwwwwwwjjjjjjjjjKKKK.",
    "..KjjHHHHMMMMWWWFFFwwwwwwwjjjjjjjjjKKK.....",
    "..KjjHMMMwFWWFFFwwwwwwjjjjjjjjjjKKK........",
    "..KjjjjjJwFFFwwwwwwjjjjjjjjjjKKK...........",
    "..KjjjjjJwwwwwwwjjjjjjjjjjKKK..............",
    "..KjjjjjJwwwwjjjjjjjjjKKKK.................",
    "..KjjjjjjjjjjjjjjjjKKK.....................",
    "...KjjjjjjjjjjjjKKK........................",
    "....KjjjjjjjjKKK...........................",
    ".....KKjjKKKK..............................",
    ".......KK.................................."
  ] };
  const eye = { x: 25, y: 11, rows: [
    ".............GGGGG..........",
    "..........GGGKKKK.GGGG......",
    "........GG.KKVVVKKKKK.G.....",
    ".......GKKVVVUUUVVVKKK.GG...",
    "......GKKVVLLLLKUUVVFKK..G..",
    "....GGKFVULLWWWKKKUNVFKK..G.",
    "...GKKFVVLLLWWWKKKKUVVFKK...",
    "..GKKFFVULLLWWWKKKKUNVFFKK..",
    ".G.KKFFVLLLLWWWKKKKUNVFFFKK.",
    "..KKFFVUULLKKKKKKKKKNVVFFFKK",
    ".KKFFFVUUUUKKKKKKKKKNVVFFKK.",
    "KKFFFFVUUUUKKKKKKzzKNVVFKKK.",
    ".KKFFFFVUUUUKKKKKzzNVVFFKK..",
    ".KKKFFFVUUUUKKKKKKKVVVFKKK..",
    "..KKKFFVVUUUKKKKKKKVVVKKK...",
    "..KKKKFFVNNNLKKKKKVVVKKK....",
    "...KKKKFFVVVNNVKVVVVKK......",
    ".....KKKKKVVVVVVVVVK........",
    ".......KKKKKKVVVKK..........",
    ".........KKKKK.............."
  ] };
  const lid = { x: 25, y: 10, rows: [
    "..........EEEEEEEEE..........",
    ".......EEEEEEEEEEEEEEE.......",
    ".....EEEEERRRRRRREEEEEEE.....",
    "....EERRRRPPPPPPRRRRREEEE....",
    "...ERRRRPPRRRRRRRRRRRRREEE...",
    "..ERRRPPRRRRRRRRRRRRRRRREEE..",
    "..RRRRRRRRRRRRRRRRRRRRRRREE..",
    ".ERRRRRRRRRRRRRRRRRRRRRRREEE.",
    ".ERRRRRRRRRRRRRRRRRRRRRRREEj.",
    "MEERRRRRRRRRRRRRRRRRRRRREEjEM",
    "MEEERRRRRRRRRRRRRRRRRRREjjEEM",
    "MEEEEERRRRRRRRRRRRRRREEjEEEEM",
    "MjjEEEEEEERRRRRRREEEEjjEEEEMM",
    "MMEjjEEEEEEEEEEEEEEjjEEEEEEMM",
    ".MMEMjjEEEEEEEEEEjjEMMEEEEMM.",
    ".MMMEMMjjjjjjjjjjMMMEEEEEMMM.",
    "..MMMEEMMMMMMMMMMEEEEEEEMMM..",
    "..MMMMMEEEEEEEEEEEEEEEMMMMM..",
    "...MMMMMMMEEEEEEEEEMMMMMMM...",
    ".....MMMMMMMMMMMMMMMMMMM.....",
    "......MMMMMMMMMMMMMMMMM......",
    "........MMMMMMMMMMMMM........",
    "..............M.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 24, 1, 1);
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
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const lift = Math.round(3*Math.sin(phase*2));
    for (const edge of [true,false]) each(pages,(x,y,c,i)=>{
      const distance = Math.max(0,18-Math.min(i,pages.rows[0].length-1-i));
      const v = y+lift+Math.round(distance*Math.cos(phase*2)*0.47);
      if (edge) disc("K",x,v,1);
      else dot(x,v,c);
    });
    paint(tome,0,lift);
    paint(eye,0,lift);
    if (t>=19 && t<23) paint(lid,0,lift);
    return canvas;
  };
})();
return eyebook_iso;
},
function(){
const chameleon_iso = (() => {
  // 虹のカメレオン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", Y: "#fff28a",
    O: "#ca7026", H: "#733828", m: "#981859", p: "#ff90b5",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", u: "#ffcedc",
    F: "#fff2ce", J: "#a84d2f", r: "#de4180"
  };
  const lizard = { x: -3, y: 0, rows: [
    ".................................KK............................",
    "................................KVVKKK.........................",
    "................................KVUUVVKKKK.....................",
    ".................................KUUUUUVVVKK...................",
    ".................................KVUUUUUUUVVKKKKKK.............",
    ".................................KVUUUUUUUULLLLLLLKK...........",
    ".................................KVULLUUULLLLLLLLLLLK..........",
    "..................................KULLLLLLLLLLLLLLLLLK.........",
    "...............................KK.KVULLLLLLLLYYFFFFFLLK........",
    "..............................KVVKKVULLLLLLYYFFFFFFFFFLK.......",
    ".............................KVVVVKVUNLLLLYYFFFFFFFFFFFNK......",
    "............................KVVVVVKVULLLLLYYFFFFFFFFFFFLK......",
    ".......................KK.KKKVZZLLKVNLLLLYYFFFFFFFFFFFFFNK.....",
    "......................KVVKLLZXZZLLKVNLLLLYYFFFFFFFFFFFFFNK.....",
    ".....................KVVLLLLZXZZLLKVNLLLLYYFFFFFFFFFFFFFNK.....",
    "....................KKLLLLLLZXZZLLKVNLLLLYYFFFFFFFFFFFFFNK.....",
    "...................KLLLZZLLLZXZZLLKVNLLLLYYFFFFFFFFFFFFFNK.....",
    "........KKKKKKKKKKKLLZXZZLLLXZZZLLKVNLLLLYYYFFFFFFFFFFFYNK.....",
    ".......KNUUUUUUKKKLLLZXZZLLZXZZLLLKVNNLLLYYYFFFFFFFFFFFYNK.....",
    "......KNUUUUUUKVVVLLLZXZZLLZXZZLLLKVUNLLLLYYYFFFFFFFFFYNUVK....",
    ".....KNUUUUUUUKVVLLLLZXZZLLZXZZLLLKVUNNLLLYYYYYFFFFFYYYNUVK....",
    "....KNUUUUUUUUUKVLLLLXZZZLLZZXZLLLKVUUNNLLLYYYYYYYYYYYNLVUVK...",
    "...KNUUUUULLLLLKLLLLZXZZLLLZZXZLLLKVUUUNNLLLLYYYYYYYNNLLLLLK...",
    "..KNUUUULLNNVVVKLLLLZXZZLLLLZZXZLLKVUUUUNNNLLLLLLLNNNLLLLLK....",
    ".KNUUULLNNNVVVVKULLLZXZZLLLLZZXZLLLKVUUUUNNNNNNNNNNNLLLLVVVK...",
    "KVUUULUNNNVVKKKKULLLZZXZLLLLLZZXZLLKVUUUULLNNNNNNNLLVVVVLUUK...",
    "KUUUUUNNNVVKKUKKUULLZZXZLLLLLZZZZZLKVUUUUUUUUUUUVVVVUUUYYUK....",
    "KUUUUUNNVVKKLUUKUUULLZZXZLLLLLZZZZUUKUUUUUUUYYYUUUUUYYYYVK.....",
    "KUUUUUNVVKKLULLKUUUUUZKKKKKLLLZZZZZUKVUUUUUUUYYYYYYYYYYVK......",
    "KUUUUUNVKKLULNLLKUUUUKNUNNNKUUUUZZZUKVUUUUUUUYYYYYYYYVVVK......",
    "KUUUUUNVKLUULNNLKUUUKNUUUNNVKUUUUUZZUKVVKKKKKUYYYYYYVVKK.......",
    "KUUUUUNVNNULNKNNLKUKNUUUUUNVKUUUUUUUUKVKNUNNNKYYYVVVKK.........",
    "KUUUUUNNKNNNKKNNLKKVUUUUUNNVKUUUUUUUUUKNUUUNNVKVVVKK...........",
    "KUUUUUUNNNNKKVUNLLKUUUUUNNNVKUUUUUUUUKNUUUUUNVKVKKNK...........",
    "KVUUUUUUNNNKKUUNNKNUUUUUNNVVKUUUUUNNKVUUUUUNNVKKUUNNK..........",
    "KVNUUUUUUUUUUUUUKVUUUUUNNVVKNLLLLLLLKUUUUUNNNVKUUUNNVK.........",
    "KVVNUUUUUUUUUUUUKUUUUUNNNVKNNNNNNNNKNUUUUUNNVVKUUUUNNK.........",
    ".KVVNUUUUUUUUUUUKVUUUUUNNNKVVVVVVVKVUUUUUNNVVKVUUUUNNVK........",
    "..KVVVNUUUUUUUUNKVNUUUUUNNVKKKVVVVKUUUUUNNNVKKVVUUUNNVK........",
    "...KVVVNUUUUUUNNKVVNUUUUUNNK.KKKKKKVUUUUUNNNK.KVUUUNNVK........",
    "....KKVVVVVVVVVVVKVVUUUUUNNNKKVUUUKVNUUUUUNNVKKVUUUNNVK........",
    ".....KKVVVVVVVVVVKKVVUULUUUUVKKVNNKVVNUUUUUNNKKVUUUNNVK........",
    ".....KHKKKKKKKKKKOOKVNULLLUUUUUKKVVKVVUUUUUNNNKVUUUNNVK.KKK....",
    ".....KHJOOOOOOOOOOOKVVNLUULLLUUUUKVKKVVUULUUUUVKKUUNNVKKOOOK...",
    ".....KHHHHJOOOOOOOOOKVLNNNUUULLUUNKJJKVNULLLUUUUUKKNNVKOOOOHK..",
    "......KHHHHHHHHJOOOOOKLVNNNNNUUUUNKTTKVVNLUULLLUUUUKNVKOOOOHK..",
    ".......KKKHHHHHHHHHHJKLVVVNNNNNNNNKOOOKVLNNNUUULLUUNKVKOOOHHK..",
    "..........KKKKKHHHHHHHKKKKKKKNNNNKOOOOOKLVNNNNNUUUUNKKOOHHHK...",
    "...............KKKKKHHHHHHHHHKKKKOOOOOOKLVVVNNNNNNNNKOOHHHKKK..",
    "....................KKKKKHHHHHHHHHJOOOOOKKKKKKKNNNNKOHHHHHTTTK.",
    ".........................KKKKKHHHHHHHHHJOOOOOOOKKKKHHHHHHTJJJTK",
    "..............................KKKKHHHHHHHHHHJOOHHHHHHOOHHTJJJTK",
    "..................................KKKKKHHHHHHHHHHHHOOOOHHTJJJTK",
    ".......................................KKKKKHHHHHHHHHHJHHHTTTHK",
    "............................................KKKKKHHHHHHHHHHHHHK",
    ".................................................KKKKKHHHHHHHK.",
    "......................................................KKKKKKK.."
  ] };
  const eye = { x: 43, y: 11, rows: [
    "..KKK..",
    ".KKWWW.",
    "KKKWWWK",
    "KKKWWWK",
    "KKKKKKK",
    "KKKKKKK",
    "KKVVVKK",
    ".KVVVK.",
    "..KKK.."
  ] };
  const tip = { x: -5, y: -4, rows: [
    "...mmmmm...",
    "..muuuppm..",
    ".muuuuuppm.",
    "muuuuuupprm",
    "mpuuuppprMm",
    "mpppppprrMm",
    ".mrrrrrMMm.",
    "..mMMMMMm..",
    "...mmmmm..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    paint(lizard);
    const watch = Math.round(1.2*Math.sin(t*Math.PI/12));
    paint(eye,watch);
    const reach = [0,3,8,12,12,10,6,3][t-12] || 0;
    if (reach) {
      const x=53+reach, y=25+Math.floor(reach/4);
      line("m",50,24,x,y-1,3);
      line("p",51,25,x,y);
      line("r",52,26,x,y+1);
      paint(tip,x,y);
    }
    return canvas;
  };
})();
return chameleon_iso;
},
function(){
const flail_iso = (() => {
  // 鎖付きの鉄球　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", h: "#512531",
    T: "#ea9647", I: "#ffdf9e"
  };
  const haft = { x: -3, y: -2, rows: [
    "................................KKK......",
    "..............................KKGGGKK....",
    ".............................KYYYYGGOK...",
    ".........................KKKKYYYYYYGGOK..",
    "........................KYYOYYYYAASGGOHK.",
    ".......................KYYYYYYYAAAASGOHK.",
    "......................KGGYYGGYAAAASSBOHDK",
    "......................KHGGGGGGSAASSBDOHDK",
    "......................KHHGGOGGSSSSBBDHHDK",
    ".......................KHHHGOGGBBBBDHHDK.",
    "........................KHHHOOOODDDHHDDHK",
    ".........................KOHHHOOOHHHDDOHK",
    ".........................KTIIHHHHHDDDOHHK",
    "........................KOTIIIIIDDDHHHHK.",
    "........................KTIIIIIITOHHHHK..",
    ".......................KOTIIIIIITOHHDK...",
    ".......................KTIIIIIITOOHDDK...",
    "......................KOTIIIIIITOHHDK....",
    "......................KTIIIIIITOOHDDK....",
    ".....................KOTIIIIIITOHHDK.....",
    ".....................KTIIIIIITOOHDDK.....",
    "...................KKOTIIIIIITOHHDK......",
    "................KKKhKTIIIIIITOOHDDK......",
    "...............KYYOOhhIIIIIITOHHDK.......",
    "..............KYYYYYOOIhIIITOOHDDK.......",
    ".............KGGYYYYYIYOOhITOHHDK........",
    ".............KHGGGYYYYYYYOOhOHDDK........",
    ".............KHHGGGGYYYYYYYOOHDK.........",
    "..............KHHHGGGGGYYYYYOODK.........",
    "..............KhHHHHGGGGGYYGGOHK.........",
    "...............KOhHHHHHGGGGGOOHK.........",
    "...............KOOOhHHHHHGGOOHHK.........",
    "...............KOTIOOhhHHHHHHHK..........",
    ".............K.KTTIIIOOhhHHHHK...........",
    "............KhKOTITTIIIOOhhDK............",
    "...........KhhhhIIIITTTOOhDK.............",
    "............KOhhhhIIIITOHHDK.............",
    ".............KOOhhhhITOOHDDK.............",
    "............KOTIOOhhhhOHHDK..............",
    "..........K.KTTIIIOOhhhHDDK..............",
    ".........KhKOTITTIIIOOhhDK...............",
    "........KhhhhIIIITTTOOhDDK...............",
    ".........KOhhhhIIIITOHHDK................",
    "..........KOOhhhhITOOHDDK................",
    ".........KOTIOOhhhhOHHDK.................",
    "........KKTTIIIOOhhhHDDK.................",
    ".......KhOTITTIIIOOhhDK..................",
    "......KhhhhIIITTTOOhDDK..................",
    ".......KOhhhhIIITOHHDK...................",
    ".......KTOOhhhhTOOHDDK...................",
    "......KOTIIOOhhhhHHDK....................",
    ".....KKTITIIIOOhhhDDK....................",
    "....KhOTIITTIITOOhhK.....................",
    "...KhhhhIIIITTOOHhDK.....................",
    "..KYYOOhhhIIITOHHDK......................",
    ".KYYYYYOOhhhTOOHDDK......................",
    "KGGYYYYYYYOOhhHHDK.......................",
    "KHGGGYYYYYYYOOhDDK.......................",
    "KHHGGGGYYYYYYYOOK........................",
    ".KHHHGGGGGYYYYYOOK.......................",
    "..KHHHHGGGGGYYGGOHK......................",
    "...KDHHHHHGGGGGOOHK......................",
    "....KDDHHHHHGGOOHHK......................",
    "....KDDDDDHHHHHHHK.......................",
    ".....KKDDDDDHHHHK........................",
    ".......KKKKKKKKK........................."
  ] };
  const link = { x: -7, y: -5, rows: [
    ".....KKKKK.....",
    "...KKBWWWBKK...",
    "..KWWWAAAWWAK..",
    ".KAAADDDDDAAAK.",
    "KBAADKKKKKDAABK",
    "KBAAK.....KAABK",
    "KBBADKKKKKDABBK",
    ".KBBBDDDDDBBBK.",
    "..KBBBBBBBBBK..",
    "...KKBBBBBKK...",
    ".....KKKKK....."
  ] };
  const iron = { x: -20, y: -20, rows: [
    "..........................K..............",
    ".........................KAK.............",
    "..........K.............KCAK.............",
    ".........KAKK..........KCABK.............",
    ".........KCABK........KCCABK.............",
    ".........KCABBKK.KKKKKCCCABK.............",
    ".........KCCABBBKSSSSSBBWABBK............",
    ".........KCCCABSSSSSSSSWBBBBK............",
    "..........KCCSSSSSSSSSWCBSBBKK...........",
    "..........KSSSSSAAAAACWBBSBBBBK..KKKKK...",
    ".........KSSSSAWWWADDWBBBSSBBBBKKCCCCAK..",
    ".........KSSSAWAAADDWDBBBSSBBBBCCCCAAK...",
    ".......KKSSAAWAAADDWDDDBBDSBBBBBCCABBK...",
    ".KKKKKKBSSSAWAAAADCDDDDDBDSBBBBBDABBK....",
    "KAABBBBBSSAAAAAAADDDDDDDDDSBBBBBDBBBK....",
    ".KCAAAASSSAAAAASSSDDDDDDDSSBBBBBBDBK.....",
    "..KCCCCSSSSSSSSSSSSDDDDDSSBBBBBBBDK......",
    "...KCCCSSSSSSSSSSSSSSSSSSSBBBBBBDDK......",
    "....KCCSSSSSSSSSSSSSSSSSSBBBBBBBDDK......",
    ".....KBSSSSDDCDDSSSSSSSSBBBBBBBBDDDK.....",
    ".....KBSSSDDCBBDDSSSSSSDDCDDBBBBDDDK.....",
    ".....KBBSDDWBBBBDDSSSSDDCCCDDBBDDDDK.....",
    "......KBBDWBBBBBBDSSSDDWCCCBDDBDBDCCK....",
    "......KBBWBBBBBDDDSBBDCCWCCCBDDDBDCCCK...",
    "......KBWBBDDDDDDBBBBDDCCWCCCDDBDDCCCCK..",
    ".....KBBBBBDDDDDBBDDCDDDDCWWCBDBDDAAAACK.",
    ".....KBBBBBBBBBBBDDCCBDDDDCCWCBDDBBBBBAAK",
    "....KBBABBBBBBBBDDWCCCBDDBDDCWBDDBBKKKKK.",
    "...KBBACCBBBBBBBDCCWCCBBDDDDDBWDKKK......",
    "...KAACCCCBBBBBBDDCWCCBBDDDBBDDK.........",
    "..KACCCCKKDDBBBBBDDCWCCBDDBDDDDK.........",
    "...KKKKK..KDDDDDDDDDCWCBDDDDDDK..........",
    "...........KKDDDDDDDDCWBDDDDCCK..........",
    "............KBBDDDDDDDWCDDBACCCK.........",
    ".............KBACDDDDDDWKBBBACCK.........",
    ".............KBACCCKKKKK.KBBBACK.........",
    ".............KBACCK.......KKBACK.........",
    ".............KBACK..........KKAK.........",
    ".............KACK.............K..........",
    ".............KAK.........................",
    "..............K.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 16, 1, 1);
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
    const angle = 0.49+0.29*Math.sin(t*Math.PI/24);
    paint(haft);
    for (let j=0;j<4;j++) {
      const x = 31+Math.round(5*j*Math.sin(angle));
      const y = 6+Math.round(5*j*Math.cos(angle));
      turn(link,0,0,90+((j%2 ? 0.6 : 0)-angle)*180/Math.PI,x,y,true);
    }
    paint(iron,31+Math.round(29*Math.sin(angle)),6+Math.round(29*Math.cos(angle)));
    return canvas;
  };
})();
return flail_iso;
},
function(){
const bento_iso = (() => {
  // 幕の内弁当　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdaac", J: "#aa5128"
  };
  const lunch = { x: -1, y: 13, rows: [
    "...........................KK.......................................",
    ".........................KKPPKK............KKK......................",
    ".......................KKPPPMPPKK........KKYYYKK....................",
    ".....................KKWWWWWWMMPPKK....KKYYYYYYYKK..................",
    "...................KKPWWWWWWWWWWWPPKKKKYYYYYYYYYYYKK................",
    ".................KKPWRPRRRWWWWWWWWCPKFFYYYYYYYYYYYFFK...............",
    "...............KWWWPPPPPPRRRWWWWWWWWKOOFFYYYYYYYFFGGK...............",
    ".............KKWWWPPPPPPPRRRECCWWWWWKOGTOFFYYYFFGGGGK...............",
    "...........KKPPWWWPPPPPPRRRRRWCCWWWWKOTGGTOFFFGGGYYGK...............",
    ".........KKWWWWWCRPPPPPRRRRRREWWCWWWKOOTTGGTYGGYYGGGK...............",
    ".......KKPWWWWWWWRRRRRRRRRRREMWWWWWWKOOTTTGTYYYGGGGGK...............",
    ".....KWWWWWWWWWWCRRRRRRRRRREEMWWWWCCKJJTGTGTYGGGGGJJK...............",
    "...KKWWWWWWWWWWCCCRRRRRRRREEMWWWWWWWKJJJTGGTYGGGJJJJK...............",
    ".KKPPWWWWWWWWWWWCWERRRRREEEMMWWWLLLRRKKJJJTTYGJJJJKKPKK.............",
    "KPPPMMCCCCWWWWWWWWWEEEEEEMMMWWCLLLPPPPRKKJJJJJJJKKMMMPPKK...........",
    "KEPPPCCCCCCCWWWWWWWCWMMMMMWWWWLLLPPPPPPRRKKJJJKKHHHMLLLLLUU.........",
    "KEEEPPPCCCCWCWWWWWCCWWWWWWWWWCLLPPPPPPPRRRRKKKVHHHHLLLLLLUUNK.......",
    "KEEEEEPPPCCCCCCCCCWWWWWWCCCCLLURPPPPPPRRRRRMNVVLLLLLLLLLLUUNNKK.....",
    "KEEEEEEEPPPCCCCCCWWWWWWWCWCLLLURPPPPKRRRKREMVVLLLLLLLLLLUUUNNPPKK...",
    "KEEEEEEEEEPPPCCCCWWWWWWCCWLLLLNRRRRRKRRRKREMVLLLLLULLLLUUUUNVMMPPKK.",
    "KEEEEEEEEEEEPPPCCCCCCCCCCCLLLLLRRRRRRRRRREEMHLLLLLUUUUUUUUNNVMMMPPPK",
    "KEEEEEEEEEEEEEPPPCCCCCCCCMULLLLRRRRRRRRREEMMHULLLLNUUUUUNNNVVMMPPRRK",
    "KEEREEEEEEEEEEEEPPPCCCCMRRUUUUMRRRRRRRREEMMEMUUUUUUNNNNNNNVVMPPRRRRK",
    "KEEERREEEEEEEEEEEEPPPCRRMMNUUMRRMERRREEEMMREEMUUUUUNVVVVVVVPPRRRRRRK",
    "KEEEEERREEEEEEEEEEEEPMMMMMHNMRRRMREEEEMMMRRREMMNNNNNNVVMMPPRRRRRRRRK",
    "KEEEEEEERREEEEEEEEEEEEMPPMMMMMRMRRMMMMMMMMREEMMVVVVVVVMPPRRRRRRRRRRK",
    "KEEEEEEEEERREEEEEEEEEEEEPPPMMMMMMRMRMMMMMMMMMMMHHMMMMPPRRRRRRRRRRRRK",
    "KMEEEEEEEEEERREEEEEEEEEEEEPPPMMMMMMRRMMMMMMMMMHMMMMPPRRRRRRRRRRRRRRK",
    "KMMMEEEEEEEEEERREEEEEEEEEEEEPPMMMMMMREMMMMMMMMMMMPPRRRRRRRRRRRRRRRRK",
    ".KMMMMEEEEEEEEEERREEEEEEEEEEEEPPPMMMMMMMMMHMMMMPPRRRRRRRRRRRRRRRRRRK",
    "..KKMMMMEEEEEEEEEERREEEEEEEEEEEEPPPMMMMMHMMMMPPRRRRRRRRRRRRRRRRRRRRK",
    "....KKMMMMEEEEEEEEEERREEEEEEEEEEEEPPMMMMMMMPPRRRRRRRRRRRRRRRRRRRRRRK",
    "......KKMMMMEEEEEEEEEERREEEEEEEEEEEEPPPMMPPRRRRRRRRRRRRRRRRRRRRRRRRK",
    "........KKMMMMEEEEEEEEEERREEEEEEEEEEEEPPPRRRRRRRRRRRRRRRRRRRRRRRRMMK",
    "..........KKMMMMEEEEEEEEEERREEEEEEEEEEEPRRRRRRRRRRRRRRRRRRRRRRRMMMMK",
    "............KKMMMMEEEEEEEEEERREEEEEEEEEPRRRRRRRRRRRRRRRRRRRRRMMMMKK.",
    "..............KKMMMMEEEEEEEEEERREEEEEEEPRRRRRRRRRRRRRRRRRRRMMMMKK...",
    "................KKMMMMEEEEEEEEEERREEEEEPRRRRRRRRRRRRRRRRRMMMMKK.....",
    "..................KKMMMMEEEEEEEEEERREEEPRRRRRRRRRRRRRRRMMMMKK.......",
    "....................KKMMMMEEEEEEEEEERREPRRRRRRRRRRRRRMMMMKK.........",
    "......................KKMMMMEEEEEEEEEERRRRRRRRRRRRRMMMMKK...........",
    "........................KKMMMMEEEEEEEEEPRRRRRRRRRMMMMKK.............",
    "..........................KKMMMMEEEEEEEPRRRRRRRMMMMKK...............",
    "............................KKMMMMEEEEEPRRRRRMMMMKK.................",
    "..............................KKMMMMEEEPRRRMMMMKK...................",
    "................................KKMMMMEPRMMMMKK.....................",
    "..................................KKMMMMMMMKK.......................",
    "....................................KKMMMKK.........................",
    "......................................KKK..........................."
  ] };
  const egg = { x: 43, y: 19, rows: [
    ".......KKK.......",
    ".....KKYYYKK.....",
    "...KKYYYYYYYKK...",
    ".KKYYYYYYYYYYYKK.",
    "KFFYYYYYYYYYYYFFK",
    "KOOFFYYYYYYYFFGGK",
    "KOGTOFFYYYFFGGGGK",
    "KOTGGTOFFFGGGYYGK",
    "KOOTTGGTYGGYYGGGK",
    "KOOTTTGTYYYGGGGGK",
    "KJJTGTGTYGGGGGJJK",
    "KJJJTGGTYGGGJJJJK",
    ".KKJJJTTYGJJJJKK.",
    "...KKJJJJJJJKK...",
    ".....KKJJJKK.....",
    ".......KKK......."
  ] };
  const sticks = { x: 44, y: 7, rows: [
    "..........KKK.............",
    ".........KHJHK............",
    ".........KTJHK.........K..",
    "........KHTHHK........KJK.",
    "........KTJHHK.......KIJJK",
    ".......KHTHHK.......KIJJHK",
    ".......KTJHHK.......KIJJHK",
    "......KHTHHK.......KIJJHK.",
    "......KTJHHK.......KIJJHK.",
    ".....KHTHHK.......KIJJHK..",
    ".....KTJHHK......KJIJHHK..",
    "....KHTHHK.......KIJJHK...",
    "....KTJHHK......KJIJHK....",
    "...KHTHHK.......KIJJHK....",
    "...KTJHHK......KIJJHK.....",
    "..KHTHHK......KJIJHHK.....",
    "..KTJHHK......KIJJHK......",
    ".KHTHHK......KJIJHK.......",
    ".KTJHHK.....KJIJHHK.......",
    "KHTHHK......KJIJHK........",
    "KHJHHK.....KJIJHK.........",
    "KHHHK......KJJJHK.........",
    "KHHHK.....KJJJHK..........",
    ".KKK......KHJHHK..........",
    "..........KHHHK...........",
    "...........KKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const h = Math.round(10*(1-Math.cos(t*Math.PI/26))/2);
    const x = -Math.round(h/3);
    paint(lunch);
    paint(egg,x,-h);
    paint(sticks,x,-h);
    return canvas;
  };
})();
return bento_iso;
},
function(){
const steamtrain_iso = (() => {
  // 小さな蒸気機関車　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", X: "#3bd7bf",
    F: "#fff2ce", I: "#ffdf9e", n: "#bcf4ff", Q: "#0b5263"
  };
  const engine = { x: -2, y: 5, rows: [
    "...............KK.....................................................",
    ".............KKAAKK...................................................",
    "...........KKAAAAAAKK.................................................",
    ".........KKAAAAAAAAAAKK...............................................",
    ".......KKAAAAAAAAAAAAAAKK.............................................",
    ".....KKAAAAAAAAAAAAAAAAAAKK...........................................",
    "...KKAAAAAAAAAAAAAAAAAAAAAAKK.........................................",
    ".KKAAAAAAAAAAAAAAAAAAAAAAAAAAKK.......................................",
    "KCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK.....................................",
    "KBBCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK..........KKKKKKKKK................",
    "KBBBBCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK......KKAAASSSAAAKK..............",
    "KDDBBBBCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAKK...KAASDDDDDDDSAAK.............",
    "KDDDDBBBBCCAAAAAAAAAAAAAAAAAAAAAAAAAAACK..KADDDDDDDDDDDAK.............",
    ".KKDDDDBBBBCCAAAAAAAAAAAAAAAAAAAAAAACCSK.KSSDDDDDDDDDDDSSK............",
    "..KbcDDDDBBBBCCAAAAAAAAAAAAAAAKKKKKKKSSK.KBSDDDDDDDDDDDSDK............",
    "..KbbncDDDDBBBBCCAAAAAAAAAAAAKFYYYYYFKDK.KBSSSDDDDDDDSSSDK............",
    "..KbbnQbcDDDDBBBBCCAAAAAAAKKKFYYYYYYYFKK.KBSSSSSSSSSSSBBDK............",
    "..KbbnQnQbcDDDDBBBBCCAAKKKDDDYYYYYYYYYK..KBSSSSSSSSSBBBBDK............",
    "..KbbnQnnnQbcDDDDBBBBCKDBBBBBYYYYYYYYYK..KBSSSSSSSSSBBBBDK............",
    "..KbbnQnnnWWQbcDDDDBBKBBBBBDDYYYYYYYYOK...KBBSSSSSSSBBDDK.............",
    "..KbbnQnWWnnnnQbcDDDKBBBBDDSSYYYYYYGGOKK..KBBBSBBBBBBBDDK.............",
    "..KbbnQnnnnnnnanQbcKBBBBDBSSSYYYYYYGGOBDKKKKKBSBBBBBBBKK..............",
    "..KbbnQnnnnnnnannXKBBBBBDSBBBYYYYYYGGOBBBDDKKBSSSSSBDqK...............",
    "..KbbnQnnnnnnnanXXKBBBBDBSBBBGYYYYYGGHBBBBGBDBSSSSSBDqK...............",
    "..KbbnQnnnnnnnaXXKBBBBDBSBBBBGGGGGGOOHBBBGBBOBSSSSSBDqK...............",
    "..KbbbQQXnnnXXaXXKBBBBDSBBBBBBGGGGGOOSSGGBBOBBSSSSSBDqKKKKKKK.........",
    "..KbYYbQQQXXXXaXXKBBBDBSBBBBBBBBBBBBBBGBSOOBBBSSSSSBDqBBBBBBDKK.......",
    "..KbbbYYbQQQXXaXXKBBBDSBBBBBBBBBBBBBBGBBOBSSBBSSSSSBDqBBBBBBBBDK......",
    "..KbbbbbYYbQQQaXXKBBBDBBBBBBBBBBBBBBBGBOBBBBDBSSSSSBDqBBBBBBBBBDK.....",
    "..KbbbbbbbYYbQQQXKqBBDqBBBBBBBBBBBBBGBBOBBBBDDBSSSSBqqBBSSSqBBBBDK....",
    "..KbbbbbbbbbYYbQQKqBBDqqqBBBBBBBBBBBGBOBBBBDBDBBBBBDqqSSqqqqqqBBBDK...",
    "..KaabbbbbbbbbYYbQKqBDqqqqqBBBBBBBBBGBOBBBDBABBBBBBDSqqqqqqqqqqBBDK...",
    "..KaaaabbbbbbbbbYYKqqDqqqqqqqqBBBBBGBBOBBDBABBBDBBBSqqqqYYYGGqqqBBDK..",
    "..KRRaaaabbbbbbbbbYKqqqqqqqqqqqqBBBGBOBBBDBBBBBBBBSqqqqFFFFFGGqqqBDK..",
    "...KMRRaaaabbbbbbbbbKqqqqqqqqqqqqqBGBOBBBDBBBBDBBBqqqqGFFFFFGGIqqBDK..",
    "...KMMMERaaaabbbbbbbbKqqqqqqqqqqqqqGBOBBBDBBBBDBBBqqqqYFFFFFGIIqqBDK..",
    "....KMMMMEEaaaabbbbbbKqqqqqqqqqqqqqGqOqBBDBBBBDBBBqqqqGYYYGGGIOqqBDK..",
    ".....KKMMMMEEaaaabbbbbKqqqqqqqqqqqqqGOqqDBBBBBDBBBqqqqGGGGGGIIOqqBDKK.",
    ".......KKMMMMEEaaaabbbbKKqqqqqqqqqqqGqOqDqqBBBDBBBqqqqIGGGGIIOOqqBDKRK",
    ".........KKMMMMEEaaaabbbcKKqqqqqqqqqGqOqDqqqqBDBBBqqqqqIIIIIOOqqqBDKPK",
    "...........KKMMMMEEaaaabccaKKqqqqqqqGqOqDqqqqBDBBBqqqqqqOOOOOqqqqDDKRK",
    ".............KKMMMMEEaaaaaaaRKKqqqqqqqOqqqqqqqDDBBqqqqqqqqqqqqqqBDKRRK",
    "...............KKMMMMEEaaaEEEPPKKqqqqqqqqqqqqqDDBBBqqqqqqqqqqqBBDDKRRK",
    ".................KKMMMMEEEEEEEEPPKKKKqqqqqqqqqBDDBBBqqqqqqqqBBBDDKRRK.",
    "...................KKMMMMEEEEEEEEPPPPKKKKqqqqqqDDDBBBqqqqqqBqBDDDKKK..",
    ".....................KKMMMMEEEEEEEEPPPPPRKKKKqqqDDDBBBBqqqqBBDDDKK....",
    ".......................KKMMMMEEEEEEEEPPPPPPRRKKKqDDDDBBBBBBDDDDK......",
    ".........................KKMMMMEEEEEEEEPPPPPPPPRKKDDDDDDDDDDDKKKK.....",
    "...........................KKMMMMEEEEEEEEPPPPPPPPPKKDDDDDDDKKPPPPKK...",
    ".............................KKMMMMEEEEEEEEPPPPPPPPPKKKKKKKPPPPPPPPKK.",
    "...............................KKMMMMEEEEEEEEPPPPPPPPPPPPPPPPPPPPPPPEK",
    ".................................KKMMMMEEEEEEEEPPPPPPPPPPPPPPPPPPPEERK",
    "...................................KKMMMMEEEEEEEEPPPPPPPPPPPPPPPEERRRK",
    ".....................................KKMMMMEEEEEEEEPPPPPPPPPPPEERRRRRK",
    ".......................................KKMMMMEEEEEEEEPPPPPPPEERRRRRRMK",
    ".........................................KKMMMMEEEEEEEEPPPEERRRRRRMMMK",
    "...........................................KKMMMMEEEEEEEEERRRRRRMMMMK.",
    ".............................................KKMMMMEEEEEPRRRRRMMMMKK..",
    "...............................................KKMMMMEEEPRRRMMMMKK....",
    ".................................................KKMMMMEPRMMMMKK......",
    "...................................................KKMMMMMMMKK........",
    ".....................................................KKMMMKK..........",
    ".......................................................KKK............"
  ] };
  const wheel = { x: -9, y: -9, rows: [
    "......KKKKKKK......",
    "....KKDDDDDDDKK....",
    "...KDDMMMRMMMDDK...",
    "..KDMMRRRRRRRMMDK..",
    ".KDMMRRRMMMRRRMMDK.",
    ".KDMRMRRRMRRRMRMDK.",
    "KDMRRMRCCCAARMRRMDK",
    "KDMRMMCCCCCABMMRMDK",
    "KDMRRRCCCCAABRRRMDK",
    "KDRRRRACCAAABRRRRDK",
    "KDMRRRAAAAABDRRRMDK",
    "KDMRMMBAABBDDMMRMDK",
    "KDMRRMRDBDDDRMRRMDK",
    ".KDMRMRRRMRRRMRMDK.",
    ".KDMMRRRMMMRRRMMDK.",
    "..KDMMRRRRRRRMMDK..",
    "...KDDMMMRMMMDDK...",
    "....KKDDDDDDDKK....",
    "......KKKKKKK......"
  ] };
  const rod = { x: 6, y: 38, rows: [
    "..KKK..................................",
    ".KCCAK.................................",
    "KCCCABKK...............................",
    "KACAABCBKKK............................",
    "KAAABDBCCCBKKK.........................",
    ".KDDDBBBBBCCCBKK.......................",
    "..KKKKBBBBBBBCCBKKKKK..................",
    "......KKKBBBBBBCCCCCAK.................",
    ".........KKKBBBBBCCCABKK...............",
    "............KKBBBACAABCBKKK............",
    "..............KKKAAABDBCCCBKKK.........",
    ".................KDDDBBBBBCCCBKK.......",
    "..................KKKKBBBBBBBCCBKKKKK..",
    "......................KKKBBBBBBCCCCCAK.",
    ".........................KKKBBBBBCCCABK",
    "............................KKBBBACAABK",
    "..............................KKKAAABDK",
    ".................................KDDDK.",
    "..................................KKK.."
  ] };
  const steam = { x: -10, y: -7, rows: [
    "...BBBBBBB..BBB....",
    "..BWWWWWWWBBWWWBB..",
    ".BWWWWWWWWWWWWWWCB.",
    "BWWWWWWWWWWWWWWWWCB",
    "BWWWWWWWWWWWWWWWWCB",
    "BCWWWWWWWWWWWWWWCCB",
    ".BCWWCCWWWWWWWWCCAB",
    "..BACCAAACWWWCCCAAB",
    "..BCCCCCCCCCCCAAASB",
    "..BACCCCCCCAAAASSSB",
    "...BSAAAAAAAASSSSB.",
    "....BBSSSSSSSSSBB..",
    "......BBBBBBBBB...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 36;
    const angle = t*Math.PI/6;
    for (let n=0;n<2;n++) {
      const age = (t+n*9)%18;
      if (age<3) disc("C",47-age,16-age,age+1);
      else paint(steam,48-age,15-Math.round(age*0.7));
    }
    paint(engine,0,Math.round(Math.sin(angle)));
    for (let i=0;i<3;i++) turn(wheel,0,0,t*30,9+16*i,41+6*i,true);
    paint(rod,Math.round(Math.cos(angle)*4),Math.round(Math.sin(angle)*4));
    return canvas;
  };
})();
return steamtrain_iso;
},
function(){
const aurora_iso = (() => {
  // 極夜のオーロラ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", h: "#9c6cfa",
    g: "#7241b1", Z: "#10959a", X: "#3bd7bf", z: "#9cffe7",
    n: "#bcf4ff", f: "#49266a", Q: "#0b5263"
  };
  const summits = { x: -2, y: 13, rows: [
    ".............................K..................................",
    "............................KaK.................................",
    "...........................KaAaK................................",
    "..........................KaWAAaK...............................",
    "..........................KaWAAAaK..............................",
    ".........................KaWWAAAAaK.............................",
    "........................KaCWWWAAAaK.............................",
    ".......................KaCWWWWAAAAaK.........K..................",
    ".......................KaCWWWWAAAAAaK.......KaK.................",
    "...............K......KaCWWWWCAAAAAAaK.....KaAaK................",
    "..............KaK....KaCCnWWWCAAAAAAAaK...KaWAAaK...............",
    ".............KaAaK..KaCnnWWWWCAAAAAAAAaK.KaCWAAAaKK.............",
    "............KaWAAaK.KannWWWWWCCAAAAAAACaKaCWWAAAAaaK............",
    "...........KaCWAAAaKaCnWWWWWWCCAAAAAAAACaaWWWWAAAAAaK...........",
    "..........KaCWWAAAAaCnWWWWWWWCCAAAAAAAAAaCnWWWAAAAAAaK..........",
    "..........KaCWWWAAabCnWWWWWWWCCAAAAAAAAAAaWWWWAAAAAAAaK.........",
    ".........KaCnnWWAabCCnWWWWWWWCCCAAAAAAAAACaWWWAAAAAAAAaK........",
    "........KannnWWWAabCnnWWCWWWCCCCCAAAAAAAAACaWWAAAAAAAAAaK.......",
    ".......KaCnWWWWWabCCnWWCCWWWCCCCCCAAACAAAACaWCCAAAAAAAAAaK......",
    ".......KaCnWWWWWabCCnCCCCCWCCCCgfCCAACCCAAACaCCCAAAAAAAAaK......",
    "......KaCCnWCWWabbCWnCCggCCCCCCgffCCAfCCCCACaCCgCCACCAAAAaK.....",
    "......KaCnWCCWCabCCnCCgghCCCCCggfffCCCffCCCCaaggfCCACCCAAaK.....",
    ".....KabCnCgCCabbCCnCggghhCCCCgaffffCCfffCCCaaggffCCffCCCCaK....",
    "....KabCCnbghCabbCCCbbghhhCCCggaaffffCffffCCCaaafffCffffCCaK....",
    "....KabCCbbhhabbCCCbbbghhhhCCggaafffffffffffCaaafffffffffaaaK...",
    "...KabCCbbbhabbbCCbbbbhhhhhCgggaaffffffffffffaaaffffffffffaaaK..",
    "...KabCbbbhhabbCCbbbbghhhhggggaaaffffffffffffaaaaffffffffffaaK..",
    "..KabbbbbhhabbbCbbbbghhhhgggggaaafffffffffffffaaafffffffffffaaK.",
    ".KabbbbbghgabbbbbbbghhhhggggggaaaaffffffffffffaaaaffffffffffaaK.",
    ".KabbbbghgabbbbbbbbaahgggggggaaaaafffffffffffffaaaaaaaaffffffaaK",
    "KabbbcnncgabbbbbaaaaaaaggggggaaaaaffffffffffaaaaaabbbbaaaaaaaaK.",
    ".KabbbccnnnncccaaaaaaaaagggggaaaaaafffffffaaaaaaccccccccbbaaaK..",
    "..KaabbbccccnnnncaaaaaaaaggggaaaaaafffffaaaaaaccccccccbbaaaaaK..",
    "..KbbaabbbccccccnncaaaaaaaagaaaaaaaffffaaannccccccccbbaaaaaaaK..",
    "..KabbbbbbbbccccccnncaaaaaaaaaaaaaaafaaannccccccccbbaggaaaaKK...",
    "..KaaabbbbbbbbccccccnncaaaaaaaaaaaaaannncccccccbbbaggaaaaKK.....",
    "...KKaaabbbbbbbbccccccnncaaaaaaaaccnnccccccccbbbaggaaaaKK.......",
    ".....KKaaabbbbbbbbccccccnnnnnnnnnnnccccccccbbbaggaaaKKK.........",
    ".......KKaaabbbbbbbbccWWWWcccccccWWccccccbbbaggaaaKK............",
    ".........KKKaaabbbbbbbbbccWWWWWWWcccccbbbbgggaaaKK..............",
    "............KKaaaaabbbbbbbbcccccccccbbbbggaaaKKK................",
    "..............KKaaaaaabbbbbbbbbcccbbbbggaaaKK...................",
    "................KKaaaaaaabbbbbbbbbbbggaaaKK.....................",
    "..................KKKaaaaaaaaaaaaaggaaKKK.......................",
    ".....................KKaaaaaaaaaaaaaKK..........................",
    ".......................KKaaaaaaaaaKK............................",
    ".........................KKKKKKKKK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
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
    const t = frame % 64;
    const phase = t * Math.PI / 32;
    for (let x = 0; x < 60; x++) {
      const h = Math.sin(phase - x / 8);
      const edge = Math.round(15 + h*5 + Math.cos(x/4 + phase)*3 + (x < 30 ? x/8 : (60-x)/8));
      const height = 11 + Math.round(3*Math.sin(phase*2 - x/3));
      for (let y=0; y<=height; y++) {
        const tint = y<2 ? "z" : y<5 ? "X" : y<8 ? "Z" : y<11 ? "Q" : "a";
        dot(x, edge-y, x%5===1 && y>2 ? "Z" : tint);
      }
    }
    for (const [x,y] of [[10,-2],[40,2],[49,24]]) star(x, y, Math.round(1.6 + Math.sin(phase*2+x)), "n");
    paint(summits);
    return canvas;
  };
})();
return aurora_iso;
},
function(){
const spyglass_iso = (() => {
  // 海賊の遠眼鏡　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", X: "#3bd7bf", T: "#ea9647", d: "#64ceff",
    J: "#aa5128", z: "#9cffe7", Q: "#0b5263"
  };
  const lens = { x: 20, y: -7, rows: [
    "...........................KKKK................",
    ".........................KKHHHHKKK.............",
    ".......................KKHHGGGGHHHK............",
    ".....................KKHHGHHHHHHYYHKK..........",
    "....................KHHGGHGGGGGGHHYHHK.........",
    "...................KHGGGHGGGDDDDDGHHYHK........",
    "..................KHGGGGGGGDDccddDDGHYHK.......",
    "..................KHGGGHGGDDccccddcDGHYHK......",
    ".................KHGGYYHGGDcccWddcccDGHYHK.....",
    "...............KKTHYYYYGGGDccWWWddcccDHGHK.....",
    ".............KKOOHYYYYYGGDccdWWWWddcccDHGHK....",
    "...........KKOOOTHYYYYYGGDccdWWWWWddccbDHGHK...",
    ".........KKOOOOOTHYYYYYGGDccddWWWWddcccDGGHK...",
    ".......KKOOOOOGTYHYYYYYGGDcccddWWWddbccbDHTHK..",
    ".....KKOOOOOGGGTYHYYYYYHGGcccdddWdWWdbccbDTHK..",
    "...KKGTOOOGGGGGOYHYYYYYHGGDccdddddWWdbbcbDHHK..",
    "..KOGGOOGGGGGYYOYHYYYYYHGGDcccdddddddbbbbDHJHK.",
    "..KOGTGGGGGYYYYJYHYYYYYHGGDccccdddddbbbbcaDHHK.",
    ".KOGYGGGGYYYYYYJYYHYYGGGHGGDccccdddbbbbbbaDHHK.",
    ".KGYTGGYYYYYYYYJYYHGGGGGHGGDccccbbbbbbbbbaDHOHK",
    "KGYYTYYYYYYYYYYJYYHGGGGGGGGDdcccbbbbbbbbzaaHOHK",
    "KGYYOYYYYYYYYGGJYGGHGGGGGHGGDddccbbbbbbbzaaDOHK",
    "KYYYOYYYYYYGGGGGJGGHGGGGTTGGGDddcbbbbbbbzbaDJHK",
    "KYYYJYYYYGGGGGGGJGGHGGTTTTHGGDdddcbbbbbbzbaDJHK",
    "KYYYJYYGGGGGGGGGGJGTHTTTTTJHGGDdddcbbbbbzaaDJHK",
    "KYYYJGGGGGGGGGGGGJTTHTTTJJJJHGGDccccbzzzbaDGGHK",
    "KYYYJGGGGGGGGGGTTTJTJHJJJJJOHGGGDccccbbbaaDHGHK",
    "KGYYJJGGGGGGGTTTTTHJJJHJJOOOOHGGGDcbbbbbaDDHHK.",
    "KGYGGJGGGGGTTTTTTTTHJOHOOOOOOOHGGGDDbbbaDDGJHK.",
    ".KGGGJJGGTTTTTTTTTTHOOOHOOOOOOJHHGGGDDDDDGHHK..",
    ".KGGGGJTTTTTTTTTTTTTHOOOHOOOJJJJJHHGGGGGGHJHK..",
    "..KGGTJJTTTTTTTTTTTTOHOOJHJJJJJJGGGHHHHHHJHK...",
    "..KTTTTJTTTTTTTTTTOOOOHJJJHHJJGGGGGGJJJJJHK....",
    "...KTTJHHTTTTTTTOOOOJJJJHJGGHGGGGGJJJJJHHK.....",
    "...KTJJJHTTTTTOOOOJJJJJJHHHGJHHHJJJJJHHKK......",
    "....KTJOHHTTOOOOJJJJJJHHHHHHHHHKHHHHHKK........",
    "....KTOOOHHOOOJJJJJJHHHHHHHHHKK.KKKKK..........",
    ".....KTOOOHHJJJJJJHHHHHHHHHKK..................",
    "......KOOOJHHHJJHHHHHHHHHKK....................",
    ".......KJJJJJHHHHHHHHHHKK......................",
    "........KKJJGGGHDDDDDKK........................",
    "..........KKHGJJJJJKK..........................",
    "............KKKKKKK............................"
  ] };
  const middle = { x: 7, y: 7, rows: [
    "....................KKKKKK.............",
    "..................KKHHHHHHKKKK.........",
    ".................KHHGGGGYYHHGGK........",
    "................KHGGGGYYYYYYHYYKK......",
    "...............KHGGGYYYYYYYYYHYYYK.....",
    "..............KHGGYYYYYYYYYYYYHYYGK....",
    "..............KHYYYYYYYYYYYYYYYHGGK....",
    "............KKHYYYYYYYYYYYYYYYGHGGGK...",
    "..........KKOOHYYYYYYYYYYYYYGGGGHGGGK..",
    "........KKGOOOHYYYYYYYYYYYGGGGGGGHGGK..",
    "......KKOGOOGYHYYYYYYYYYGGGGGGGGGHTTTK.",
    "....KKOOGOGGGYHYYYYYYYGGGGGGGGGTTTHTTK.",
    "...KOOOTYGGYYYHYYYYYGGGGGGGGGTTTTJHTTK.",
    "..KOOOGYGYYYYYHYYYYGGGGGGGTTTTTJJJHTTTK",
    ".KOOGGTYYYYYYYHYYGGGGGGGTTTTTJJJJOOHOOK",
    ".KGGGYOYYYYYYYYHGGGGGGTTTTTJJJJOOOOHOOK",
    "KGGYYYOYYYYGGGGHGGGGTTTTTJJJJOOOOOOHJJK",
    "KYYYYYJYYGGGGGGHGGTTTTTJJJJOOOOOOOOHJJK",
    "KYYYYYJYGGGGGGGGHTTTTJJJJOOOOOOOOJJHHHK",
    "KYYYYGJJGGGGGGGTHTTJJJJOOOOOOOOJJJJHHK.",
    "KYYGGGGJGGGGGTTTTHJJJJOOOOOOOJJJJGGHHK.",
    "KGGGGGGJGGGTTTTTJJHJOOOOOOOJJJJGGGGHK..",
    ".KGGGGGJJTTTTTTTTOHOOOOOOJJJJGGGGJHK...",
    ".KGGGGGTJTTTTTTTTOOHOOOOJJJGGGGJJJHK...",
    ".KGGGTTTJJJTTTTTTOOOHOJJJJGGGJJJJHK....",
    "..KTTTTTTHHOTTTOOOOJJHJJGGGGJJJJHK.....",
    "..KTTTTTTTHOTOOOOJJJJGHHGGJJJJHHK......",
    "...KTTTTTTHHOOOJJJJHHHHHHHHHHHKK.......",
    "....KTTTTOOHHHJJJHHHHHHHKKKKKK.........",
    "....KTTOOOOJJHHGHHHHHHKK...............",
    ".....KOOOJJJJHHHDDDDKK.................",
    "......KKJJJHHHHHHHKK...................",
    "........KHHHHHHHKK.....................",
    ".........KKKKKKK......................."
  ] };
  const grip = { x: -8, y: 15, rows: [
    "........................KKKKK..........",
    "......................KKHHHHHKK........",
    ".....................KHHGGGYYHHK.......",
    "...................KKHGGGYYYYYYHK......",
    ".................KKHHTHHHYYYYYYYHK.....",
    "...............KKHHTTTTTTHYYYYYYYHK....",
    ".............KKHHTTTTTTOOOHYYYYYYHK....",
    "...........KKHHTTTHHTOOOJJJHYYYGGGHK...",
    ".........KKHHHHTTTTTHHHJJJJJHGGGGGGHK..",
    "........KHHGGGGHHTOOTTJHJJJJHGGGGGTHK..",
    ".......KHGGGGYYYYHJJJJTJHJJJJHGGTTTHK..",
    "......KHGGGYYYYYYYHJJJJTHJJJJJHTTJJJHK.",
    "......KHGDDDDYYYYYYHYYJJJHJJJJHJJJOOHK.",
    ".....KHDDSSSSDYYYYYYHJJJJJHJHHHJOOOOHK.",
    "....KDDSSSSSCCDDYYGGGHJJJJHHHHHHOOOOHK.",
    "...KDSSSSSCCCCSSDGGGGHJJHHHHHHHHOOOJJHK",
    "..KDDDDSCCCCSSSSDGGGGTHHHHHHHHHHOJJJGHK",
    ".KDSSSSDDCSSSSSSSDGTTTHHOOHHHHHHJJGGHK.",
    "KDSQQQQSDDSSSSSSSBDTJJHHHHHHHHHHGGGGHK.",
    "KDSQXXQQSDDSSSSBBBDJJOOHHHHHHHHHGGJJHK.",
    "KSQXWWXQQSDSBBBBBBDOOOOHHHHHHDHGJJJHK..",
    "KSQXXXXQQSSDBBBBBBDOOOOHHHHDDDHJJJHK...",
    "KSQXXXXXQQSDBBBBBBDOOOJHHHHDDHHHHHK....",
    "KDSQXXXXQQSDDBBBBBDOJJJHDDDHHKKKKK.....",
    "KDSQXXXXQQQSDBBBBDDJJGGHDHHKK..........",
    "KDSSQXXQQQQSDBBDDDDGGGJHHKK............",
    ".KDSQQQQQQQSDDDDDDGGJJHKK..............",
    "..KDSQQQQQSDDDDDDGJJJJHK...............",
    "..KDBSQQQQSDDDDDJJJJJHK................",
    "...KDDSSSSDDDDDJJJJHHK.................",
    "....KKDDDDDDDKKHHHHKK..................",
    "......KDDDDKK..KKKK....................",
    ".......KKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 22, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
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
    const k = (t+25)%48;
    const extend = v => Math.round(6*Math.min(1,Math.max(0,Math.min(k-v,46-k-v/2)/6)));
    const a = extend(3)-6, b = a+extend(10)-6;
    paint(lens,b-5,2-Math.round(b/2));
    paint(middle,a-2,1-Math.round(a/2));
    paint(grip);
    if (k>=18 && k<29) star(47,6,5-Math.abs(k-23),"W");
    return canvas;
  };
})();
return spyglass_iso;
},
function(){
const savepoint_iso = (() => {
  // 記憶の羽根台　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", z: "#9cffe7", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const altar = { x: 1, y: 30, rows: [
    ".......................KKK.......................",
    ".....................KKXXXKK.....................",
    "...................KKXXXaXXXKK...................",
    ".................KKXXXabbbaXXXKK.................",
    "......K........KKXXXabbbbbbbaXXXKK........K......",
    ".....KaK.....KKXXXabbbbcccbbbbaXXXKK.....KaK.....",
    "....KanaK..KKXXXabbbbccbbbccbbbbaXXXKK..KanaK....",
    "...KandnaKKXXXabbbbccbbbbbbbccbbbbaXXXKKandnaK...",
    "...KandnaXXXabbbbccbbbbbbbbbbbccbbbbaXXXandnaK...",
    "..KanddanaabbbbccbbbbbbbbbbbbbbbccbbbbaanaddnaK..",
    ".KadndbbnabbbccbbbbbbbbbbbbbbbbbbbccbbbanbbdndaK.",
    ".KanddbbaabccbbbbbbbbbbbbbbbbbbbbbbbccbaabbddnaK.",
    "KaddddbbXacbbbbbbbbbbbbbbbbbbbbbbbbbbbcaXbbddddaK",
    "KaccddbXaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaaXbddccaK",
    "KZacccbXaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaaXbcccaQK",
    "KZacccXbaaabbbbbbbbbbbbbbbbbbbbbbbbbbbaaabXcccaQK",
    "KZZacccXaaaaabbbbbbbbbbbbbbbbbbbbbbbaaaaaXcccaQQK",
    "KbbacccXaaaanaabbbbbbbbbbbbbbbbbbbaanaaaaXcccaccK",
    "KbbbaccbXaaaznnaabbbbbbbbbbbbbbbaannzaaaXbccacccK",
    "KaabaabbaaaZZzznnaabbbbbQbbbbbaannzzQQaaabbaacaaK",
    "KaaaaaaaaaaZZZZzznnaabQQYQQbaannzzQQQQaaaaaaaaaaK",
    ".KKaaaaaaabZZZZZZzznQQQYYYQQQnzzQQQQQQcaaaaaaaKK.",
    "...KKaaaabbbbZZZZZQQQYYYWYGGQQQQQQQQccccaaaaKK...",
    ".....KKaaaabbbbZZQQQYYYWWWYGGQQQQQccccaaaaKK.....",
    ".......KKaaaabbbbZQYYYWWWWWGGGQQccccaaaaKK.......",
    ".........KKaaaabbbbQYYYYWYGGGQccccaaaaKK.........",
    "...........KKaaaabbbQGYYYYGGQcccaaaaKK...........",
    ".............KKaaaabbQGGYGGQQcaaaaKK.............",
    "...............KKaaaaQQGGGQQaaaaKK...............",
    ".................KKaaaQQGQQaaaKK.................",
    "...................KKaaQQQaaKK...................",
    ".....................KKaQaKK.....................",
    ".......................KKK......................."
  ] };
  const feather = { x: 8, y: -1, rows: [
    "................................KKK..",
    "..........................KKKKKKSSSK.",
    ".......................KKKSSSSSCCCSK.",
    ".....................KKSSSSCCCCWWCSSK",
    "....................KSSSCCCWWWWWCCSSK",
    "..................KKSSCCCWWWWWWCCCSSK",
    ".................KSSSCCWWWWWWWCYCCSSK",
    "...............KKSSCCCWWWWCWWCYCCCSSK",
    "..............KSSCCCWWWWCCWWWCYCCCSSK",
    ".............KSKCCWWWWWCWWWWCYCCACSK.",
    "..............KKCWWWWWWCWWWCYCCACCSK.",
    "...........KK..KCWWWWWWCWWCYBBAACCSK.",
    "..........KSSKKCWWWWWWCWWCYBBAACCSK..",
    ".........KSCCKKCWWWWWWCWCYBBAAACCK...",
    ".........KCCCKKWWWWWWWWCYBBAAACKK....",
    "........KSCCWKKWWWWWWWYYBBAAAAK......",
    "........KCCWWKWWWWWWWYYBBAAAAK.......",
    ".......KSCWWWKWWWWWWYYBBAAAKK........",
    "......KSCCWWWWAWWWWYYBBAAAK..KKK.....",
    "......KSCWWWWWAWWWYYBBAAKKKKKCSSK....",
    ".....KSCWWWWWWWWWYYBBACKKWWCCSSSK....",
    ".....KSCWWWWWWWWYYBBCCCWWCCCCSSK.....",
    "......KSCWWWWWWWYBBAWWWCCCCCSSSK.....",
    "......KKKWWWWWWYBBWWCCCCCCCSSSK......",
    ".....KSKKKWWWWYYBACCCCCCCSSSKK.......",
    ".....KSCWKKWWYYBBCCCCCCKKKKK.........",
    "....KSCWWWCWYYBBCCCCKKK..............",
    "...KSCWWWWWYYBBCCKKKKKKK.............",
    "...KSCWWWWWYBBAKKKKCCSSSK............",
    "...KSCWWWWYYBAAAAAAAASSK.............",
    "...KSSWWWYYBBAAAAAASSSK..............",
    "...KSSWWYYBBAAAAASSSKK...............",
    "....KSWYYBBAAAASSSSK.................",
    "....KSSYBBAAASSSSKK..................",
    "....KSYYBAASSSSKK....................",
    "....KYYBBSSSKKK......................",
    "....KYBBSKKK.........................",
    "...KYBBKK............................",
    "..KYBBK..............................",
    ".KYBBBK..............................",
    ".KYBBK...............................",
    "KYBBK................................",
    ".KBK.................................",
    "..K.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 12, 1, 1);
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
    const phase=t*Math.PI/24;
    paint(altar);
    const r=4+t%16;
    for(let i=0;i<60;i++){
      const a=i*Math.PI/30;
      dot(25+Math.round(r*Math.cos(a)),42+Math.round(r*Math.sin(a)/3),"z");
    }
    turn(feather,22,19,0.09*Math.sin(phase)*180/Math.PI,0,Math.round(3*Math.cos(phase)),true);
    for(let i=0;i<3;i++){
      const age=(t+8*i)%24;
      star(7+i*16+Math.round(2*Math.sin(phase+i)),38-age,age>19?1:2,"n");
    }
    return canvas;
  };
})();
return savepoint_iso;
},
function(){
const toggle_iso = (() => {
  // 切り替えスイッチ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };
  const off = { x: -18, y: -12, rows: [
    ".......................................KKKKKKKKKKK.............",
    "....................................KKKAAAAAAAAAAAKKK..........",
    ".................................KKKAAAAAABBBBBAAAAAAKKK.......",
    "...............................KKAAAABBBCCBBBBBBBBBBAAAAK......",
    ".............................KKAAAABBCCCDDDDDDDDDDBBBBAAAKK....",
    "...........................KKAAAABBCCDDDDSSSSSSSDDDDDBBBAAAK...",
    ".........................KKAAAABBCCDDSSSSSSSSSSSSSSSDDDBBAAAK..",
    ".......................KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSDDBBAAK..",
    ".....................KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSDBBAAK.",
    "...................KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAAK",
    ".................KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAAK",
    "...............KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBAAK",
    ".............KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBAAK",
    "...........KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBAAK",
    ".........KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAAK",
    ".......KKAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAAK",
    "......KAAAABBCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAADK",
    "....KKAAABCCCDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDBBAADDK",
    "...KAAABCCDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDBBAAADDK",
    "..KAAACCDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBAAADDDK",
    "..KACCBDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAAADDDDK",
    ".KACBBDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAAADDDDDDK",
    "KAABBDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACADDDDDDK.",
    "KAABBDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDK..",
    "KAABDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDK..",
    "KAABDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDK...",
    "KAABDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDDK....",
    "KAABBDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDDKK.....",
    "KAABBDSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDDDK.......",
    "KSAABBDSSSSSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDDDKK........",
    "KSSAABBDDSSSSSSSSSSSSSSSSSSSSDDDBBBAACCDDDDDDDDDDDDKK..........",
    "KSSAAABBDDDSSSSSSSSSSSSSSSSDDDBBBAACCBBDDDDDDDDDDKK............",
    "KSSSAAABBBDDDDDSSSSSSSSDDDDDBBBAACCBBBBDDDDDDDDKK..............",
    "KSSSSSAAABBBBDDDDDDDDDDDDBBBBAACCBBBBBBDDDDDDKK................",
    "KDSSSSSAAAABBBBBBBBBBBBBBBBACCCBBBBBBBBDDDDKK..................",
    ".KDSSSSSSSAAAAAABBBBBBAACCCCBBBBBBBBBBBDDKK....................",
    "..KSSSSSSSSSSAAAAAAAAACCABBBBBBBBBBBBDDKK......................",
    "..KDSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBDDKK........................",
    "...KDDSSSSSSSSSSSSSSBBBBBBBBBBBBBDDKK..........................",
    "....KKDSSSSSSSSSSSSSBBBBBBBBBBBDDKK............................",
    "......KDDDSSSSSSSSSSBBBBBBBBDDDKK..............................",
    ".......KKKDDDSSSSSSSBBBBBDDDKKK................................",
    "..........KKKDDDDDDDDDDDDKKK...................................",
    ".............KKKKKKKKKKKK......................................"
  ] };
  const on = { x: -18, y: -12, rows: [
    ".......................................KKKKKKKKKKK.............",
    "....................................KKKLLLLLLLLLLLKKK..........",
    ".................................KKKLLLLLLNNNNNLLLLLLKKK.......",
    "...............................KKLLLLNNNYYNNNNNNNNNNLLLLK......",
    ".............................KKLLLLNNYYYVVVVVVVVVVNNNNLLLKK....",
    "...........................KKLLLLNNYYVVVVUUUUUUUVVVVVNNNLLLK...",
    ".........................KKLLLLNNYYVVUUUUUUUUUUUUUUUVVVNNLLLK..",
    ".......................KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUVVNNLLK..",
    ".....................KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUVNNLLK.",
    "...................KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLK",
    ".................KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLK",
    "...............KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNLLK",
    ".............KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNLLK",
    "...........KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNLLK",
    ".........KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLK",
    ".......KKLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLK",
    "......KLLLLNNYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLVK",
    "....KKLLLNYYYVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVNNLLVVK",
    "...KLLLNYYVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVNNLLLVVK",
    "..KLLLYYVVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNLLLVVVK",
    "..KLYYNVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLLVVVVK",
    ".KLYNNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLLVVVVVVK",
    "KLLNNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYLVVVVVVK.",
    "KLLNNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVK..",
    "KLLNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVK..",
    "KLLNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVK...",
    "KLLNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVVK....",
    "KLLNNVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVVKK.....",
    "KLLNNVUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVVVK.......",
    "KULLNNVUUUUUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVVVKK........",
    "KUULLNNVVUUUUUUUUUUUUUUUUUUUUVVVNNNLLYYVVVVVVVVVVVVKK..........",
    "KUULLLNNVVVUUUUUUUUUUUUUUUUVVVNNNLLYYNNVVVVVVVVVVKK............",
    "KUUULLLNNNVVVVVUUUUUUUUVVVVVNNNLLYYNNNNVVVVVVVVKK..............",
    "KUUUUULLLNNNNVVVVVVVVVVVVNNNNLLYYNNNNNNVVVVVVKK................",
    "KVUUUUULLLLNNNNNNNNNNNNNNNNLYYYNNNNNNNNVVVVKK..................",
    ".KVUUUUUUULLLLLLNNNNNNLLYYYYNNNNNNNNNNNVVKK....................",
    "..KUUUUUUUUUULLLLLLLLLYYLNNNNNNNNNNNNVVKK......................",
    "..KVUUUUUUUUUUUUUUUUNNNNNNNNNNNNNNNVVKK........................",
    "...KVVUUUUUUUUUUUUUUNNNNNNNNNNNNNVVKK..........................",
    "....KKVUUUUUUUUUUUUUNNNNNNNNNNNVVKK............................",
    "......KVVVUUUUUUUUUUNNNNNNNNVVVKK..............................",
    ".......KKKVVVUUUUUUUNNNNNVVVKKK................................",
    "..........KKKVVVVVVVVVVVVKKK...................................",
    ".............KKKKKKKKKKKK......................................"
  ] };
  const button = { x: -14, y: -3, rows: [
    ".........KKKKKKKKKKK.........",
    ".......KKWWWWWWWWWWWKK.......",
    ".....KKWWWWWWWWWWWWWWWKK.....",
    "....KWWWWWWWCCCCCWWWWWWWK....",
    "...KWWWWWCCCCCCCCCCCWWWWWK...",
    "..KWWWWCCWWWWWWWWWWWCCWWWWK..",
    ".KWWWWCWWWWWWWWWWWWWWWCWWWWK.",
    ".KWWWCWWWWWWWWWWWWWWWWWCWWWK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWCK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWCK",
    "KCCWWWWWWWWWWWWWWWWWWWWWWWCCK",
    "KACWWWWWWWWWWWWWWWWWWWWWWWCBK",
    "KACCWWWWWWWWWWWWWWWWWWWWWCCBK",
    "KAACCWWWWWWWWWWWWWWWWWWWCCBBK",
    "KAAWWCCWWWWWWWWWWWWWWWCCCSBBK",
    "KAACCWWCCWWWWWWWWWWWCCCCSSBBK",
    "KAACCCCWWWWWCCCCCCCCCCASSSBBK",
    "KSAACCCCCCCCWWWWCCCCAAASSSBBK",
    "KSACAACCCCCCCCCCCCCAAAASSSBBK",
    ".KSCCCAAACCCCCCCCCCAAAASSSBK.",
    ".KSACCCCCAAACCCCCCCAAAASSBBK.",
    "..KAACCCCCCCCCCCCCCAAAASBBK..",
    "...KAAACCCCCCCCCCCCAAASBBK...",
    "....KAAAACCCCCCCCCCASSSBK....",
    ".....KKAAAAAAAAAAASSSSKK.....",
    ".......KKAAAAAAAAASSKK.......",
    ".........KKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 31, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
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
    const k=(t+15)%48;
    const u=Math.min(1,Math.max(0,Math.min(k-5,35-k)/8));
    const x=Math.round(25*(1-Math.cos(u*Math.PI))/2);
    paint(x<11 ? off : on);
    paint(button,x,-Math.round(x/2));
    if (k>=12 && k<=18) star(-2,13,4-Math.abs(k-15),"Y");
    return canvas;
  };
})();
return toggle_iso;
}
]);
