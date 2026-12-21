window.pixelBatch("331-iso",[
function(){
const conductor_iso = (() => {
  // タクトの指揮者　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", q: "#363047", s: "#f39964", t: "#ffdab3"
  };
  const maestro = { x: -3, y: -4, rows: [
    "................KKKKKKKKKKKK...............",
    "............KKKKAAAWWWWWWCCCKKK............",
    "........KKKKAACCWWWWWWWWWWWCCCAK...........",
    "......KKWWWWCCCWWWWWWWWWWWWCCCCAK..........",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWAAK.........",
    "....KWWWWWWWWCWWWWWWWWWWWWWWWWWWWCKK.......",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCK......",
    "..KWWWWWWWWWCCWWWWWWWWAWWWWWWWWWWWWWCK.....",
    "..KWWWWWWWWWCCCWWWWWWWAAWWWWWWWWWWWWCCK....",
    ".KCWWWWWWWWWCCCCCCCCCCCACCWWWWWWWWWWCCCK...",
    ".KCWWWWWWWWWWCCCCCACCCCAACCCWWWWWWWCCCCAK..",
    ".KCWWWWWWWWWCACCCCACCCCCAACCCCCCCCCCCCCAK..",
    ".KCCWWWWWWWCCCAAAACCCAAAAAACCCCCCCCCCCCAAK.",
    ".KCCCCWWCCCCCCCAAAAAAAAAAAAAACCCCCCCCCCAAK.",
    ".KCCCCCCCCCCCCCAAAAAAAASSSSSAAAAACCCCAAAK..",
    ".KACWWWWWCCCCCAAAASSSSSSSSSSSSAAAAAAAAAK...",
    ".KAWWWWWWCCCAAAAASSSttttSSSStttttsBBSSK....",
    ".KWWWWAAAWCCAAAASSSSBBttttStttttBBssssK....",
    "KCWWWWWWWWAAAAASSSStttBBtttttttBsKKsssHK...",
    "KWWWWWWWWCCCAASSSSttttttBBtttttsKKWKssHK...",
    "KWWWWWWWCCCCAASSStttttKKKttttttsKKKKssHK...",
    "KCWWWWWCCCCAASSstttttKKWWKttttssKHHKssHK...",
    "KCCCCCCCCCAAASSstttttKKWWKtttssssKKssHHK...",
    "KCCCCCCCCAAASSsstttttKKKKKtssssssssssHHK...",
    "KACCCCCCAAASSSsHtttttKHHHKssssssssssHHHK...",
    ".KAAAAAAAASSSsHHttttttKKKssssssssssHHHK....",
    "..KAAAAASSSSHHHssPPPPPssssssssssssHHHHK....",
    "...KSSSSSSSHHHssPPPPPPPssssssMMssHHHHK.....",
    "....KKKBBBBBsssssPPPPPsssssMMssMMHHHHK.....",
    ".......KBBBBBsssssssssssssssssHHHHKHK......",
    "........KDBBBBssssssssssssssHHHHKKMKK......",
    ".........KDDDDDBHssKKsssssHHHHHKMMMKBK.....",
    "..........KKDDDDDDKMMKKHHHHHHHKMMRMKBK.....",
    "...........KKKKKDDKMRRMKKKKKKKMRRRMKBqK....",
    "..........KqqBBBKKKMRRRRMMYYGMRRRRMMKBK....",
    ".........KqqDBBBBBKMRRRRRYYYYMRRRRMMKBK....",
    "........KqqDDBBBBBBKMRRRRYYYGMRRRRMMKBK....",
    "........KqqDDDDBBBBKMRRRRGGGMMMMMMMMKqK....",
    "........KqqDDDDDDBBKMRRMMMMMMKKMMMMMKqK....",
    ".......KqqDDDDDDBBBKMMMMKKKKKCCKKKKKqqK....",
    ".......KqqDDDDDBBBBKMMKKCCWCCCCBBBBqqqK....",
    ".......KqqDDDDDDDBBBKKBBDCGGCCDBBBqqqqK....",
    ".......KqqDDDDDDDDDDBBBBBCGGCCBBBqqqqqK....",
    ".......KqqDDDDDDDDDDDDBBBBCWCCBDqqqqqqK....",
    "......KqqqDDDDDDDDDDDDDDDBGGCBDDqqqqqqK....",
    "......KqqDDDDDDDDDDDDDDDDqGGCqqqqqqqqqK....",
    "......KqqDDDDDDDDqqqqqqqqqqKCKKqqqqqqqK....",
    "......KqqDDDDDDDqqqqqKKKKKKBKBBKKqqqqqK....",
    ".....KqqqDDDDDDqqKKKKqK.KqBBDDDDDKKKqqK....",
    ".....KqqqDDDDDqKKBBDDqK.KqDDDDDDDDDDKKK....",
    ".....KqqqDDDqqKBBBBDDqK.KqDDDDDDBBBDDDDK...",
    ".....KqqDDDqKKBBBBBDDqK.KKDDDDDDDDDBBBDDK..",
    ".....KqqDDqKBBBBBBBDDqK.KKDDDDDDDDDDDDDDDK.",
    "....KqqqDKKqBBDDDDDDDqK.KqKDDDDDDDDDDDDDDK.",
    "....KqqqK.KqDDDDDDDDDDDKKqBKDDDDDDDDDDDDDKK",
    "....KqKK..KqDDDDDDBBBDDDDKqBKKDDDDDDDDDDDKK",
    ".....K....KKDDDDDDDDDBBBDDKqDKKKDDDDDDDKKK.",
    "..........KKDDDDDDDDDDDDDDDKqqqqKKKKKKKKK..",
    "..........KqKDDDDDDDDDDDDDDKKqqqKKKKKKKK...",
    "..........KqBKDDDDDDDDDDDDDKKKKK...........",
    "...........KqBKKDDDDDDDDDDDKK..............",
    "...........KqqDKKKDDDDDDDKKK...............",
    "............KqqqqqKKKKKKKKK................",
    ".............KKqqqKKKKKKKK.................",
    "...............KKK........................."
  ] };
  const palm = { x: 27, y: 26, rows: [
    "....................K........",
    "..................KKWK.......",
    ".............KKK.KWWWWK......",
    "...KKKKKKKKKKCCCKWWWWKKKKKK..",
    "..KDDDDDDDDDDCCCKWWWWWWWWWWK.",
    ".KBBBBBBBBBBDCCCDWWWWWWWWWWWK",
    ".KBBBBBBBBBBBCCAWWWWWWWWWWAAK",
    "KqBBBBBBBBBBBCAWWWWWWWWWAAWWK",
    "KqBBBBBBBBBBCCAWWWWWWWAAWWWK.",
    "KqBBBBBBBBBBCAAWWWWWWWWWWWAK.",
    ".KqDDDDDBBBBCCAAWWWWWWWWAAK..",
    ".KqqqqqqqDDDCCAAAAAAAAAAKK...",
    "..KKqqqqqqqqCCCqAAAAAAKK.....",
    "....KKKKKKqqCCCqqqqKKK.......",
    "..........KKKKKKKKK.........."
  ] };
  const arm = { x: 7, y: 18, rows: [
    ".................................................K..",
    "................................................KWK.",
    "...............................................KWWWK",
    "..............................................KWWWK.",
    ".............................................KWWWK..",
    "............................................KWWWK...",
    "...........................................KWWWK....",
    "..........................................KWWWK.....",
    ".........................................KWWWK......",
    ".......................................KKWWWK.......",
    "......................................KWWWWK........",
    ".....KKK.............................KWWWWK.........",
    "...KKDDDKK..........................KWWWWK..........",
    "..KBBBBBDDK........................KWWWKK...........",
    ".KBBBBBBBDDK......................KWWWK.............",
    ".KBBBBBBBBDDK....................KWWWK..............",
    "KqBBBBBBBBBDDKK.................KWWWK...............",
    "KqBBBBBBBBBBDDDKKKKKKK..KKKKKKKKWWWK................",
    "KqBBBBBBBBBBBBBDDDDCCCKKWWWWWCCWWWHK................",
    ".KqBBBBBBBBBBBBBBBBCCCDWWWWWWCCCWHHK................",
    ".KqqBBBBBBBBBBBBBBBCCCWWWWWWWCCCAHK.................",
    "..KqqBBBBBBBBBBBBBCCCCWWWWWWWCCCAK..................",
    "...KqqBBBBBBBBBBBBCCCCWWWWWWCCCCASK.................",
    "....KqqBBBBBBBBBBBCCCCWWWWWCAACAASK.................",
    ".....KqqBBBBBBBBBBCCCCCCCCCCCCAASSK.................",
    "......KqqqDBBBBBBCCCCBCCCCCCCAAASK..................",
    ".......KqqqqqDDDDCCCCBAACCAAAAASSK..................",
    "........KKqqqqqqqCCCDHHAAAAAASSSK...................",
    "..........KKKqqqqCCCqHHHSSSSSSSK....................",
    ".............KKKKCCCqHHHqKKKKKK.....................",
    ".................KKKKKKKK..........................."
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
    const t = frame % 36;
    const beat=Math.floor(t/12),u=(t%12)/12;
    const strike=Math.sin(Math.PI*Math.pow(u,.76));
    paint(maestro);
    turn(palm,31,34,(-.23+.16*Math.sin(t*Math.PI/18))*180/Math.PI,0,0,true);
    turn(arm,14,35,(-.21+[.5,.3,.38][beat]*strike)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return conductor_iso;
},
function(){
const paperoni_iso = (() => {
  // 一つ目の提灯おばけ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", F: "#fff2ce", J: "#aa5128"
  };
  const shade = { x: -1, y: -2, rows: [
    "................KKKKKKKKKKKKKKK................",
    ".............KKKBBBBOOOOOOOBBBBKKK.............",
    "...........KKBBBBBOOOOOOOOOOOBBBBBKK...........",
    "..........KBBBBBqOOOOOOOOOOOOOqBBBBBK..........",
    ".........KBBBBqqqJOOOOOOOOOOOHqqqBBBBK.........",
    "........KSBBBBqqqJJJOOOOOOOHHHqqqBBBBSK........",
    "........KBBBBBqqqqJJOOOOJJJHHqqqqBBBBBK........",
    "........KBBBBBBBqqqqOOOOJJJqqqqBBBBBBBK........",
    "........KDBSSBBBBBBBqqqqqqqBBBBBBBBBBqK........",
    "........KDDBBSSBBBBBBBBBBBBBBBBBBBBBqqK........",
    "........KDDBBBBSSSSSSSSBBBBBBBBBBBDDqqK........",
    "........KDDBBBBBBBBBBBBBBBBBBBDDDDDDqqK........",
    "........KDDBBBBBBBBBBBBBBBBBDDDDDDDDqqK........",
    ".......KRRDDDBBBBBBBBBBBBBBBDDDDDDqqqEEK.......",
    "......KRRPPDDDDDDBBBBBBBBBBBDDDDqqqqRREEK......",
    ".....KERPPPPPDDDDDDDDDDDDDDDDDDDqqRRRREEMK.....",
    ".....KREEPPPPPPPPDDDDDDDDDDDDDRRRRRRRRMMMK.....",
    "....KRRRRRRRRRPPPPPPPPPPPPRRRRRRREEEEMEEEEK....",
    "...KRRPPPPPPPPRRRRRRRRRRRREEEEEEERRRREREEEMK...",
    "...KRRPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRREEEMK...",
    "..KEERPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRREEEMMK..",
    "..KRREERPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRMMMMMK..",
    ".KRRRRRPRRRRPPPPPPPPPPPRRRRRRRRRRRREEEMEEEEMMK.",
    ".KRRRRPPPPPPRRRRRRRRRRRRRRREEEEEEEERRREEEEEMMK.",
    ".KRRRRPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRREEEEEMMK.",
    "KREERRRPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEMMMMK",
    "KRRREERRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEMMMMMMK",
    "KRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEEMMMK",
    "KRRRRRRPPPPPRRRRRRRRRRRRRRREEEEEEEERRRREEMMMMMK",
    "KERRRRRRRRRRPPPPPPPPPPPPPPPRRRRRRRRREEEEEMMMMMK",
    "KREERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMMMK",
    "KRRREERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMMMMK",
    "KRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMEEEMMMK",
    "KEERRRRPPPPPRRRRRRRRRRRRRRREEEEEEEERRRREMMMMMMK",
    ".KRRRRRRRRRRPPPPPPPPPPPPPPPRRRRRRRREEEMMMMMMMK.",
    ".KEEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMMMMK.",
    ".KERREERRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMMMMMK.",
    "..KERRRPRRRRRRRRRRRRRRRRRRREEEEEEEEEEEMEEEMMK..",
    "..KEERRRPPPPPRRRRRRRRRRRRRREEEEEEERRRREMMMMMK..",
    "...KEEERRRRRRPPPPPPPPPPPPPPRRRRRRRMMMMMMMMMK...",
    "...KEREEERRRRRRRRRRREEEEEEEEEEEMMMMMMMMMMMMK...",
    "....KEREEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMMK....",
    ".....KERRREEEEEEEEEEEEEEEEEEMMMMMMMMMMMMMK.....",
    ".....KMMEERRRREEEEEEEEEEEEEEEEEEMEEEMMMMMK.....",
    "......KMMREEEERRRRRRRRRRRRRRRRRREMMMMMMMK......",
    ".......KMMEMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.......",
    "........KBREEMMMMMMMMMMMMMMMMMMMMMMMMBK........",
    "........KBBRREEEMMMMMMMMMMMMMMMMMMMMBBK........",
    "........KBDDDRRREEEEEEEEEEEEEEMEEMDDDqK........",
    "........KBDDDDDMRRRRRRRRRRRRRREMDDDDDqK........",
    "........KDDDDDDDDDMMMMMMMMMMMDDDDDDDDDK........",
    "........KBDDBBDDDDDDDDDDDDDDDDDDDDDDDqK........",
    "........KDDDDDBBBDDDDDDDDDDDDDDDDDDDDqK........",
    "........KDDDDDDDDBBBBBBBBBDDDDDDDDDqqqK........",
    ".........KDDDDBDDDDDDDDDDDDDDDDDDqqqqK.........",
    "..........KKDDDDBBBBDDDDDDDBDDDqqqqKK..........",
    "............KKDDBBBBBBBBDDDDDDDqqKK............",
    "..............KKKKKBBBBBDDDDKKKKK..............",
    "...................KKKKKKKKK..................."
  ] };
  const face = { x: 15, y: 9, rows: [
    "..........MMMMMMM..........",
    "........MMKKKKKKKMM........",
    ".......MKKYYYYYYYKKM.......",
    "......MKYFFFFFYYYYYKM......",
    ".....MKFFFFYYYYYYYYYKM.....",
    "....MKFFFYYYYGGGOKKKYKM....",
    "...MKFFFYYYYGGOOKKKKKYKM...",
    "..MKYFFYYYYGGOOKWWKKKKGKM..",
    "..MKFFFYYYGGOOKWWWWKKKOKM..",
    ".MKYFFYYYYGGOOWWWWWKKKKGKM.",
    ".MKYFFYYYGGOOKKWWWKKKKKOKM.",
    ".MKYFYYYYGGOOKKKWKKKKKKOKM.",
    "MKYYFYYYYGGOOKKKKKKKKKKOOKM",
    "MKYYFYYYGGGOKKKKKKKKKKKOGKM",
    "MKYYYYYYGGGOKKKKKKKKKKKOGKM",
    "MKYYYYYYGGGOKKKKKKKKKKKOGKM",
    "MKYYYYYYGGGOKKKKKKKKKKKOGKM",
    "MKYYYYYYGGGOKKKKKKKKKKKOGKM",
    "MKYYYYYYYGGOKKKKKKKKKKOOOKM",
    ".MKYYYYYYGGOKFFKKKKKKKOOKM.",
    ".MKYYYYYYGGOKFFKKKKKKKOOKM.",
    ".MKYYYYYYYGGKKKKKKKKKOOOKM.",
    "..MKYYYYYYGGOKKKKKKKKOOKM.K",
    "..MKGYYYYYYGGKKKKKKKOOOKMKK",
    "...MKGGGYYYYGGKKKKKOOOKMKW.",
    "KK..MKGGGYYYYGGKKKOGOKMKWW.",
    "KWWK.MKGGGGYYYYYYYOOKMWWWK.",
    ".WWWWKMKOOOOOOOOOOOKMWWWWK.",
    ".KWWWWWMKKOOOOOOOKKMKWWWK..",
    ".KWWWWKKMMKKKKKKKMMKKKWWK..",
    "..WWWWKKKKMMMMMMMKKKKKWK...",
    "..WWWKKKKKKKKKKKKKKKKKW....",
    "...WWKKKKKKKKKKKKKKKKK.....",
    "...W.KKKKKKKKKKKKKKKK......",
    "......KKKKKKKKKKKKKK.......",
    "........KKKKKK............."
  ] };
  const tongue = { x: 22, y: 37, rows: [
    ".....KKKK...........",
    "...KKMMMMKKKK.......",
    ".KKMMMMRRMMMMK......",
    "KMMMMRRRRRRMMMK.....",
    "KMMRRRRRERRRRMK.....",
    "KMMRRRRRERRPRMMK....",
    ".KMRRRRRERPPPRMK....",
    ".KMRRRRRERRPPPMMK...",
    ".KMRRRRRERRPPPMMK...",
    ".KMMRRRRERRRPPPMMK..",
    ".KMMRRRRERRRPPPMMK..",
    ".KMMRRRRERRRPPPMMMK.",
    ".KMMRRRRRERRPPPRMMK.",
    ".KMMRRRRRERRRPRRMMMK",
    ".KMMRRRRRERRRRRRRMMK",
    ".KMMRRRRRRERRRRRRMMK",
    ".KMMRRRRRRERRRRRRMK.",
    ".KMMMRRRRRRRRRRRMMK.",
    "..KMMRRRRRRRRRRRMMK.",
    "..KMMRRPPRRRRRRMMK..",
    "...KMMRRRPPPRRRMMK..",
    "...KMMMMRRRRMMMMK...",
    "....KMMMMMMMMMKK....",
    ".....KKKMMMMKK......",
    "........KKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 10, 1, 1);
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
    const a=t*Math.PI/24;
    const stretch=.98+.09*Math.sin(a);
    const h=Math.round(shade.rows.length*stretch);
    for(let j=0;j<h;j++){
      const row=shade.rows[Math.round(j*(shade.rows.length-1)/(h-1))];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(shade.x+i,shade.y+j,row[i]);
    }
    const y=Math.round((stretch-1)*27);
    paint(face,0,y);
    const length=Math.round(19*Math.min(1,.65+.68*Math.cos(a)));
    for(let j=0;j<length;j++){
      const row=tongue.rows[Math.floor(j*tongue.rows.length/length)];
      const shift=Math.round(.19*j*Math.sin(2*a-j/7));
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(tongue.x+i+shift,tongue.y+j+y,row[i]);
    }
    return canvas;
  };
})();
return paperoni_iso;
},
function(){
const goat_iso = (() => {
  // 崖っぷちの山羊　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", F: "#fff2ce",
    J: "#aa5128"
  };
  const body = { x: -2, y: 9, rows: [
    ".................................KKK...........................",
    "..............................KKKCCCKKK........................",
    ".............................KCCCCCCCCCK.......................",
    "............................KCCCCCCCCCCCK......................",
    ".K.........................KCCCCCCCCCCCCCK.....................",
    "KSK.......................KCCCCCCCCCCCCCCK.....................",
    "KSSKK...................KKCCCCCCCCCCCCCCCCK....................",
    "KSCSSK..........KKKKKKKKWCCCCCCCCCCCCCCCCCK....................",
    "KSCCSSK......KKKCCWWWWWWCMMMCCCCCCCCCCCCCCCK...................",
    "KSCCCSSK...KKCWWWWWWWWWWMMRMMCCCCCCCCCCCCCCK...................",
    "KSCCCCSSK.KCWWWWWWWWWWWCMMMRMMCCCCCCCCCCCCCK...................",
    ".KSCCCCSSKWWWWWWWWWWWWWCMMMMRRMMCCCCCCCCCCCK...................",
    ".KSCCCCCSWWWWWWWWWWWWWWCCMMMMMRMMCCCCCCCCCCK...................",
    ".KSCCCCCWWWWWWWWWWWWWWWCCCMMMMMRRRMMMCCCCCCK...................",
    ".KSCCCCCWWWWWWWWWWWWWWCCCCCMMMMMMMRRRRMMMCCK...................",
    ".KSSCCCWWWWWWWWWWWWWWWCCCCCCMMMMMMMMMMRRRMKKKK.................",
    ".KSSSCCWWWWWWWWWWWWWWWCCCCCCCCMMMMMMMMMMMMKCSSK................",
    ".KSSSCCCWWWWWWWWWWWWWWCCCCCCCCCMMMMMMMMMMMKCCSSK...............",
    "..KSSCCCWWWWWWWWWWWWWWCCCCCCCCCCCCCMMMMMMCKCCSSBK..............",
    "...KSCCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCKCCCCSSK..............",
    "....KCCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCKCCCCSSBK.............",
    "....KCCCCWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCKSACCCCSSK.............",
    "...KBACCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCBKBACCCBBBBKKKK.........",
    "...KBAACCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCBBKBBBDDDDDDDBKDKKK......",
    "...KBBAAACCCWWWWWWWWWWWWCCCCCCCCCCCCCBBKBKBDDSSDDDDDKADDDK.....",
    "....KBAAAAAAACCCWWWAAAAAACCCCCCCCCCCBBBKSKBDDDDSSDDDKCAAAAK....",
    "....KBBAAAAAAAAAAAAAAAAAAACCCCCCCCCBBBKBBBKKDDDDDDDqKAAAADK....",
    "....KBBBSAAAAAAAAAAAAAAAASSSSCCCBBBBBKDDDDDBKDDDDDqqKAAADDDK...",
    ".....KBBBSSAAAAAAAAAASSSSSSSSSBBBBBBKSSDDDDDKDDDDDqqKAAABDDDK..",
    "......KBBBSSSSSSSSSSSSSSSSSSBBBBBBBKDDDSSDDDKKDDDKKKAAABBBDDK..",
    ".......KBBBBSSSSSSSSSSSSSBBBBBBBBBKDDDDDDDDqKAKKKAAAAABBBBDDDK.",
    "........KBBBBBBBBBBBBBBBBBBBBBBBKKKDDDDDDDqqKAAAAAAAABBBBBBDDK.",
    "........KKKBBBBBBBBBBBBBBBBBBKKK.KKDDDDDDDqqKAAAAAADBBBBBBBDDK.",
    "........KCWKKKBBBBBBBBBBBKKKK....KDKKKDDDKKKAAAAABBDBBBBBBBDDK.",
    "........KCWWWCKKKKKKKKKKKBK......KDBSSKKKSSSSAABBBBDBBBBBBBDDK.",
    "........KCWWWCSBK.KCBDDDDDBK......KSSSSSSSSSSSBBBBBDBBBBBBBBDDK",
    "........KCWWWCSBK.KBDDDDDDDBK.....KSSSSSSSSSSSBBBBBDBBBBBBBBDDK",
    "........KCWWWCSBK.KDSSDDDDDDK.....KSSSSSSSSSSSBBBBBDBBBBBBBBDDK",
    "........KCWWWCSBK.KDDDSSSDDDK.....KSSSSSSSSSSBBBBBDBBBBBBBBBDDK",
    "........KCWWWCSBK.KDDDDDDDDqK.....KDBSSSSSSSSBBBBBDBBBBBBBDDDDK",
    "........KCBDDDDDBKKDDDDDDDDqK.....KDDDBSSSSSSBBBBDBBBBBBDDDDKK.",
    "........KBDDDDDDDBKDDDDDDDDqK.....KDDDDDDSSSSBBBDBBBBBDDDDKK...",
    "........KDSSDDDDDDKDDDDDDDqqK......KKDDDDDDSSBBBBBBDDDDDKK.....",
    "........KDDDSSSDDDKKDDDDDDqK.........KKKDDDDDDBBBDDDDDKK.......",
    "........KDDDDDDDDqK.KKKKKKK.............KKKKDDDDDDDDKK.........",
    "........KDDDDDDDDqK.........................KKKDDDKK...........",
    "........KDDDDDDDDqK............................KKK.............",
    "........KDDDDDDDqqK............................................",
    ".........KDDDDDDqK.............................................",
    "..........KKKKKKK.............................................."
  ] };
  const head = { x: 14, y: -4, rows: [
    "................KKK.........................",
    "...............KqqqKKK......................",
    "................KqqqqqK.....................",
    ".....KKKK.......KqqBqqqK....................",
    ".KKKKqqqqKK......KqqBqqK....................",
    "KqqqqqqqqqqK.....KqqqBqqK...................",
    ".KqqqBBBBBBqK.....KqqBqqqK..................",
    "..KKqqqBBBBBBKK...KqqqBqqKKK................",
    "....KKqqqqBBBBBKK..KqqqAAAAAKKK.............",
    "......KKqqqqBBBBBKKKCCWWWWWWWAAKK...........",
    "........KKqqqBBBBKCWWWWWWWWWWWWAAKK.........",
    "..........KqqqBBCWWWWWWWWWWWWWWWWASK........",
    "..........KqqqqCWWWWWWWWWWWWWWWWWASSK.......",
    "........KK.KqqAWWWWWWWWWWWWWWWWWWWASSK......",
    ".......KSSKKqqWWWWWWWWWWWWWWWWWWWWASSK......",
    "......KCCSSSKWWWWWWWWWWWWWWWWWWWWqqSSSK.....",
    "......KCCCCSSSWWWWWWWWWWWWWWWWWWqqWqSSK.....",
    "......KSCCCCCSSSWWWWWWWWWWWWWWWWqqqqSSBK....",
    ".....KSSCCPPCCCSSSWWWWqqqWWWWWWWqHHqSSBK....",
    "......KSSCCPPPPCCSWWWqqWWqWWWWWWAqqSSSBK....",
    ".......KSCCCPPPPPSWWWqqWWqWWWWFFFFFFFBBK....",
    ".......KSSCCCPPPSSWWWqqqqqWFFFFFFFFFPPPKKK..",
    "........KSSSCCPCSWWWWqHHHqFFFFFFFPPPPPPPPPK.",
    ".........KSSSSCSSAWWWWqqqFFFFFFFPPPPPPPHHPK.",
    "..........KKSSSSSAAAAAAAFFFFFFFPPHHPPPPHHPPK",
    "............KSASSAPPPAAAFFFFFFPPPHHPPPPPPPPK",
    ".............KSSAPPPPPAFFFFFFFPPPPPPPPPPPPK.",
    ".............KSSSSPPPSSFFFFFFFFPPPPPPPPPPK..",
    "..............KSSSSSSSSSFFFFFFFHPPPPPPPPFK..",
    "...............KBSSSSSSSFFFFFFFFHFPPHHFFK...",
    "................KKBBBBBBBFFFFFFFFHHHFFFK....",
    "..................KKBBBBBBFFFFFFFFFFFFK.....",
    "....................KKKBBBBBFFFFFFFKKK......",
    "......................KACCCCCCAKKKK.........",
    "......................KACCCCCAAK............",
    "......................KACCCCCAAK............",
    ".......................KCAACAAAK............",
    ".......................KAAACAAK.............",
    "........................KAAAAAK.............",
    "........................KAAAKAK.............",
    ".........................KAK.K..............",
    ".........................KAK................",
    "..........................K................."
  ] };
  const bell = { x: 25, y: 23, rows: [
    ".......K.......",
    "......KHK......",
    ".....KHHHK.....",
    ".....KHHHK.....",
    "...KKYYYYGKK...",
    "..KYYYYYYGGJK..",
    "..KYYYYYYGGJK..",
    ".KGYYYYYGGGJHK.",
    ".KGYYYYYYYJJHK.",
    ".KYGGGGGGGGGYK.",
    "KGGGGGGGGGGGGGK",
    "KJGHHHHHHHHHGHK",
    "KJHHHHHHHHHHHHK",
    ".KOHHHBBBHHHHK.",
    "..KKKOBBBJKKK..",
    ".....KDDDK.....",
    "......KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const shake=k=>k>=7&&k<=34?Math.sin((k-7)*Math.PI/6.75)*Math.sin((k-7)*Math.PI/27):0;
    paint(body);
    turn(head,34,21,.26*shake(t)*180/Math.PI,0,0,true);
    turn(bell,32,25,.58*shake(t-3)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return goat_iso;
},
function(){
const lure_iso = (() => {
  // 銀鱗のルアー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", Z: "#10959a", X: "#3bd7bf", n: "#257c51",
    Q: "#0b5263"
  };
  const body = { x: -1, y: 1, rows: [
    ".K.......................................................",
    "KQKK.....................................................",
    "KQQQK....................................................",
    ".KQQQK................KKKKKKKKKKKKKKKK...................",
    ".KZQQQKK...........KKKQQQQQQQQQQQQQQQQKK.................",
    ".KZZZQQQK........KKQQQQQQQQQQZZZZZZQQQQQKKK..............",
    ".KQZZZZQQKK....KKQQQQQQZZZZZZZZZZZZZZZQQQQQKK............",
    "..KZZXZZQQQK..KQQQQQQZZZZXXXXQXXXXXZZZZZZZQQQK...........",
    "..KZZZXZZZQQKKQQQQQZZZZQXXXXXXQXXXXXXZZZZPPPRRK..........",
    "..KQZZZXZZZZQQQSQQZZZXXXQXnnnnnQXXXXXXBZPPPPPRRKK........",
    "...KZZZZXZZZQQSQZQZZXXXXnQXXXXQXXXXXXXBPPPPPPRRRQK.......",
    "...KZZZZZXXZQCZZZZQXXnnnQXXXXQXXQXXXXBPPPPPWWKKRRQK......",
    "...KQZZZZZZXZZZZXXXQnXXQXXAXXXXXXQXZZBPPPPWWPKKKRQQK.....",
    "...KQZZZZZZZZZZXXXQXXXXXZZZAZZZZZZQZBRPPPPPPKKKKKMQQK....",
    "....KZZZZZZQQQQQQQQQAQQQZZZZAZZZZQZZBRRPPPKKKKKKKMQQQK...",
    "....KQZZZZQQQQQQWWWWWAWWQQQAQZZZQZZBZRRRRRKKKKKKKMZQQKK..",
    "....KQZZAAAACCWWWWWWWWAWWWAWWWQQQQQBQQRRRRKKKKKKKQQQQKCK.",
    "....KQZZAAAAWWWWWWWWWAWWAWWWWWAWWWWBWWRRRRKKKKKKKQQQQKCSK",
    "...KQQQAAAACCCCCCCCWAWWWWAWWWWWAWWWBWWWRRRRKKKKKQQQQQKCSK",
    "...KQQQAACCAAQCCCCCCCCCCCCACWWWWAWWWBWWWRRRRKKKWWCCSQKCSK",
    "...KQQACCAAQQQQCCCCCCCCCCACCCCCACCWWBWWWWMMMMMCCCCQQSKCSK",
    "...KQQAAAQQQQQKQCCWWWCCCACCCCCACCCCCBCCCCCCCCCCCCQCSSKSSK",
    "..KQQAAQQQQQKKSKQSCCCWWWWCCCCCCCCCCCCBCCCCCCCCCCCCCSSKSK.",
    "..KQQQQQQQKKCCSKKKQSCCCCCWWWWWWWWWCCCCBBCCCCCCCCCCSSKSK..",
    "..KQQQQQQKKKSSSK..KQQSCCCCCCCCCCCCCCCCCCBCCCCCCCSSSKKK...",
    "..KQQQQKKSSSSSK....KKQQSSCCCCCCCCCCCCCCCCBCCCCSSSSK......",
    ".KQQQKKKSSSSSK.......KKQQQSSSCCCCCCCCCCCCCCSSSSSKK.......",
    ".KQKK...KKKKK.........KKKKQQQSSSSSSSSSSSSSSSSSKK.........",
    "..K...................KSCCKKKKQQQQQQQSSQQQQKKK...........",
    "......................KSSSKKKSKKKKKKKKKKKKK..............",
    ".......................KSSSSSSSK.........................",
    "........................KSSSSSK..........................",
    ".........................KKKKK..........................."
  ] };
  const hook = { x: 17, y: 28, rows: [
    "......KKK......",
    ".....KBABK.....",
    ".....KWABK.....",
    ".....KWABK.....",
    ".....KWABK.....",
    ".....KWABK.....",
    ".....KWABK...K.",
    ".K...KWABK..KCK",
    "KAK..KWABK.KCCK",
    "KAAK.KWABKKBCCK",
    "KAWK.KWABKKCCCK",
    "KAWAKKWABKKWCCK",
    "KAAWKKWBABCWABK",
    "KBAWAKWBBABWABK",
    "KBAWKBWBBBAABBK",
    "KBABBWBBBBBBBBK",
    "KBBAWBBBKBBBBK.",
    "KBBBBBBK.KKKK..",
    ".KBBBBK........",
    "..KKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    const a=t*Math.PI/24;
    const tug=Math.max(0,1-Math.abs(t-17)/12);
    const x=Math.round(tug*5),y=-Math.round(tug*5);
    const swing=Math.sin(a*2-1.5)*(.19+.16*tug);
    turn(hook,24,30,swing*180/Math.PI,x+2,y,true);
    turn(hook,24,30,(.18+Math.sin(a*2-1)*.28)*180/Math.PI,x-15,y-5,true);
    paint(body,x,y);
    if(t>=10&&t<27)star(9+2*(t-10)+x,15+y,2,"W");
    return canvas;
  };
})();
return lure_iso;
},
function(){
const pretzel_iso = (() => {
  // 岩塩プレッツェル　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const knot = { x: -3, y: 0, rows: [
    "........................................KKKKKKKKKKKK............",
    ".......................................KOOOOOOOOOOHHKK..........",
    "......................................KTTTTIIIITTOOOHHK.........",
    "....................................KKTTIIITTTTIITTOOHHKK.......",
    "...................................KOTTTTTTTTTTTTIITOOOHHK......",
    "..................................KTTTTTTOOOOOOTTTTTTTOOHHK.....",
    "............KKKKKKKKKKK..........KTTTTTTOOOOOOOOOTTTTTTOOHHK....",
    "...........KOOOOOOOOOHHKK.......KTTTTTTOOOOOOOOOOOTTTTTOOOHHK...",
    "..........KTTTTTTTTTOOOHHKK....KTTTTTOOOOOJJJJJJOOOOTTTTOOHHjK..",
    "........KKTTTTTIIIITTTOOOHHK..KTTTTTOOOOOJJHHHHJJJOOTTTTOOOHHK..",
    ".......KOTTIIIITTTTIITTTOOHHKKOTTTTOOOOOJJHHjjjjHJJOOTTTOOOHHjK.",
    "......KTTTTTTOOOOOTTOTTTTOOHHjTTTTOOOOJJJHHjjjjjjjJJOTTTOOOHHjK.",
    ".....KTTTTTTOOOOOOOjOTTTTTOOHHTTTTOOOJJHHHjjKKKKjjjJOTTTTOOHHjK.",
    "....KTTTTTTOOOOOOOOjOOTTTTTOOHHTTOOOOJHHjjjK....KKjjOTTTTOOOHHK.",
    "...KOTTTTOOOOOJJJJJjJOOTTTTTOOHHOOOOJHHjjjK.......KjOOTTTOOOHHjK",
    "..KjTTTTOOOOOJJHHHJjJJOOTTTTTOOHHOOJJHHjKK........KjJOTTTOOOHHjK",
    "..KOTTTTOOOOJJHHjjjjjJJOOTTITTOOHHJJHHjjK.........KjJTTTTOOOHHjK",
    ".KjOTTTOOOOJJHHjjjjjjjJJOOTTITTOOOHHHjjK..........KjOTTTTOOOHHjK",
    ".KjOTTTOOOJHHHjjKKKjjjjJJOOTTITTTOOHHjK...........KjOTTTOOOOHHjK",
    ".KjTTTTOOOJHHjjK...KKjjjJJOOTTITTTOOOHHKK.........KjOTTTOOOJHHjK",
    ".KOTTTTOOOHHjjK......KjjjJJOOTTITTTTOOHHHKK.......KjTTTTOOOJHHjK",
    "KjOTTTOOOOHHjK.......KTTjjJJOOOTTTTTTOOOHHHKKKK...KOTTTTOOOHHjjK",
    "KjOTTTTOOJHHjK......KTTTTjjJJOOOTTTTTTTOOOHHOHHKKKjTTTTOOOOHHjK.",
    "KjOTTTTOOOHHjK.....KOTTTTOjjJJOOOOTTTTTTTOOOOOHHOHOTTTTOOOJHHjK.",
    "KjOOTTTOOOHHjK....KjTTTTOOOjjJJJOOOTTTTTTTTTTOOOHHTTTTOOOOJHHjK.",
    "KjJOTTTOOOHHjK....KTTTTTOOOJjjHJJOOOOTTTTTTTTTTOOHHTTTOOOJHHjjK.",
    "KjJOTTTTOOHHjK...KTTTTTOOOJJHjjjJJJOOOOTTTTTTTTOOOHHTOOOOJHHjK..",
    "KjjOTTTTOOOHHK..KTTTTTOOOJJHHjjjjHJJOOOOOOOTTTTOOOHHjOOOJHHjjK..",
    ".KjOOTTTOOOHHjKKTTTTTOOOJJJHHjKKjjjJJJOOOOOOOOOOOOHHjOOOJHHjK...",
    ".KjJOTTTTOOHHjKOTTTTOOOJJJHHjjK.KjjjHJJJOOOOOOOOOJHHjOOJHHjjK...",
    ".KjJOTTTTTOOHHjTTTTOOOOJJHHjjK...KKjjjHJJJJJOOOOJJHHjOJJHHjK....",
    ".KjjOOTTTTTOOHTTTTTOOOJJHHjjK......KjjjjHHHJJJJJJHHjjOJHHjjK....",
    "..KjJOOTTTTTOTTTTTOOOJJHHjjK........KKjjjjjjHHHHHHjjOJHHjjK.....",
    "..KjJJOOTTTTTTTTTOOOJJHHjjK.........KKKOjjjjjjjjjjjOJJHHjK......",
    "..KjjJJOOTTTTTTTOOOJJJHHjK........KKOOTTTTTTjjjjjjOJJHHjjK......",
    "...KjjJJOOTTTTTTOOOJJHHjjK.....KKKOTTTTTTTTTOOOOOOJJHHjjK.......",
    "....KjjJJOOTTTTTTTOOOHHjKKKKKKKOOTTTTTIITTOOOOOOJJJHHjjK........",
    ".....KjjJJOOTTTTTTTTOOOOOOOOOOTTTTTTIITTOOOOOOOJJHHHjjK.........",
    "......KjjJJOOOTTTTTTTTTTTTTTTTTTTTIITOOOOOOOOJJJHHjjjK..........",
    ".......KjjJJOOOOHTTTTTTTTTTTTIIIIITOOOOOOOOJJJHHHjjjK...........",
    "........KjjJJOOOOHHTTTTTTIIIITTTOOOOOOHHOJJJHHHjjjKK............",
    ".........KjjJJJOOOOHHOOOOOOOOOOOOOOHHHJJJJHHHjjjjK..............",
    "..........KjjHJJJOOOOHHHHHOOOOOOHHHOJJJHHHHjjjjKK...............",
    "...........KjjjHJJJOOOOOOOHHHHHHOJJJJHHHjjjjjKK.................",
    "............KjjjjHJJJJJJJJJJJJJJJJHHHHjjjjjKK...................",
    ".............KKjjjjHHHHHHHHHHHHHHHHjjjjjKKK.....................",
    "...............KKjjjjjjjjjjjjjjjjjjjjjKK........................",
    ".................KKjjjjjjjjjjjjjjjjKKK..........................",
    "...................KKKKKKKKKKKKKKKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 60;
    const k=(t+35)%60;
    paint(knot);
    const salt=[[6,18],[19,12],[42,5],[18,39],[33,24],[36,10],[52,18],[29,40],[11,12],[6,31],[43,28],[26,20]];
    for(let i=0;i<salt.length;i++){
      const [x,y]=salt[i],age=k-2*i;
      if(age<0||k>54+i%5)continue;
      const h=Math.max(0,Math.round((y+3)*(1-Math.pow(age/11,2))));
      line("I",x,y-h+1,x+1,y-h+1);
      line("W",x,y-h,x+(i%3?1:0),y-h);
    }
    if(k>=31&&k<53){
      const x=(k-30)*2;
      const y=23-Math.round(.25*x+10*Math.abs(Math.sin(x*Math.PI/27)));
      star(x,y,k%5<2?1:2,"Y","Y");
    }
    return canvas;
  };
})();
return pretzel_iso;
},
function(){
const bulldozer_iso = (() => {
  // 荒野のブルドーザー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const treads = { x: 1, y: 21, rows: [
    "...............KKKKKKKK.........................",
    "..............KDDBBDDDDKK.......................",
    ".............KBBBBBBBBDDDKK.....................",
    "............KBBDDDSDDDDBDDDKK...................",
    "...........KBBDDAAAASDDDDBDDDKK.................",
    "...........KBDDAAAAASSDDDDDBDDDKK...............",
    "..........KqBDAAAABASSBDDDDDDBDDDKK.............",
    ".....KKKKKKKKDAAABBBSSBDDDDDDDDBDDDKK...........",
    "....KDDBBDDDDKKABBBBDBBDDDDDSDDDDBDDDKK.........",
    "...KBBBBBBBBDDDKKBDDBBDDDDAAAASDDDDBDDDKK.......",
    "..KBBDDDSDDDDBDDDKKBBDDDDAAAAASSDDDDDBDDDKK.....",
    ".KBBDDAAAASDDDDBDDDKKDDDAAAABASSBDDDDDDBDDDK....",
    ".KBDDAAAAASSDDDDDBDDDKKDAAABBBSSBDDDDDDDDBDDK...",
    "KqBDAAAABASSBDDDDDDBDDDKKABBBBDBBDDDDDSDDDDDDK..",
    "KBBDAAABBBSSBDDDDDDDDBDDDKKBDDBBDDDDAAAASDDDDDK.",
    "KqBDSABBBBDBBDDDDDSDDDDBDDDKKBBDDDDAAAAASSDDDDK.",
    "KqBDSSSBDDBBDDDDAAAASDDDDBDDDKKDDDAAAABASSBDDDqK",
    "KqBDBSSSDBBDDDDAAAAASSDDDDDBDDDKKDAAABBBSSBDDDqK",
    ".KqDDBBBBBDDDDAAAABASSBDDDDDDBDDDKSABBBBDBBDDDqK",
    ".KqqDDBBDDDDDDAAABBBSSBDDDDDDDDBDDKSSBDDBBDDDDqK",
    "..KqqDDDDDDDDDSABBBBDBBDDDDDSDDDDDDKSSDBBDDDDDqK",
    "...KqqqDDDDDDDSSSBDDBBDDDDAAAASDDDDDKBBBDDDDDqK.",
    "....KKqqqDDDDDBSSSDBBDDDDAAAAASSDDDDKBDDDDDDqqK.",
    "......KKqqqDDDDBBBBBDDDDAAAABASSBDDDqKDDDDDqqK..",
    "........KKqqqDDDBBDDDDDDAAABBBSSBDDDqKqqqqqqK...",
    "..........KKqqqDDDDDDDDDSABBBBDBBDDDqKqqqqKK....",
    "............KKqqqDDDDDDDSSSBDDBBDDDDqKKKKK......",
    "..............KKqqqDDDDDBSSSDBBDDDDDqK..........",
    "................KKqqqDDDDBBBBBDDDDDqK...........",
    "..................KKqqqDDDBBDDDDDDqqK...........",
    "....................KKqqqDDDDDDDDqqK............",
    "......................KKqqqqqqqqqqK.............",
    "........................KKqqqqqqKK..............",
    "..........................KKKKKK................"
  ] };
  const cab = { x: 1, y: -2, rows: [
    "............KKK..............................",
    "..........KKPPPKK............................",
    ".........KPRRRRRPK...........................",
    ".........KRRRRRRRGKK.........................",
    "........KKRRRRRRRGGGKK.......................",
    "......KKGGRRRRREEGGGGGKK.....................",
    "....KKGGGGRRRRREEGGGGGGGKK...................",
    "..KKGGGGGGERRRREMGGGGGGGGGKK.................",
    ".KYYGGGGGGERRREEMGGGGGGGGGGGKK...............",
    ".KJJYYGGGGGGRREGGGGGGGGGGGGGGYK..............",
    ".KHHJJYYGGGGGGGGGGGGGGGGGGGYYOK..............",
    ".KHHHHJJYYGGGGGGGGGGGGGGGYYOOHK..............",
    "..KKHHHHJJYYGGGGGGGGGGGYYOOHHHK..............",
    "...KHOHHHHJJYYGGGGGGGYYOOHHHHK..KKKKK........",
    "...KHOQnHHHHJJYYGGGYYOOHHHHGHK.KAADAAK.......",
    "...KHOQnnnHHHHJJYYYOOHHHHdQQGHKADDDDDAK......",
    "...KHOQnnnnnHHHHJGOHHHHddnQQGHKAAADAABK......",
    "...KHOQnnnnWnnHHHHHHHdddndQQGHKSAAAASDK......",
    "..KHOQQnnnWnndddHHHQddddndQQGHKSSSSSBDK......",
    "..KHOQnnnnWnndddQOOQdddndddQGHKKSSSSBK.......",
    "..KHOQnnnWnnddddQOOQddnddddQGHKKSSSSDK.......",
    "..KHOQnnWnnnddddQOOQddnddddQQHKKSSSSDK.......",
    ".KKHOQnnnnndddddQOOQdndddddQGGGKSSSSDK.......",
    "KGOHOQQnnnndddddQOOQddddddGGGGGGSSSSDK.......",
    "KJYHOOOQQnddddddQOOQddddGGGGGGGGSSSSDK.......",
    "KJJHOOOOOQQQddddQOOQddGGGGGGGGGGSSSSDKK......",
    "KJJHHOOOOOOQQQddQOOQGGGGGGGGGGGGBSSSDGGKK....",
    "KJJJHHHOOOOOOQQQQOYYGGGGGGGGGGGGBSSBDGGYYK...",
    "KJJJJJHHHOOOOOOQQOOOYYGGGGGGGGGGGSSBGFFYOK...",
    "KHJJJJJJHHHOOOOOOOOOOOYYGGGGGGGGGGGYFFFFYK...",
    "KHHHJJJJJHHJJJOOOOOOOOOOYYGGGGGGGYYFFFFYYGK..",
    ".KHHHHJJJJJHHHHOOOOOOOHOOOYYGGGYYOOYFFYYGGKK.",
    "..KKHHHHJJJJJHHHHOOOOOHOOHOOYYYOOOOYYYYGGOOGK",
    "....KKHHHHJJJJHHHHHHOOHOOHOOHGOOOOOOGGGGOGGOK",
    "......KKHHHHJJJJHHHHHHHOOHOOHGOOOOOOOOOOHOOOK",
    "........KKHHHHJJJJHHHHHHOHOOHGOOOOOHHHHOOOOOK",
    "..........KKHHHHJJJJJJHHHHOOHGOOOHHHHOOOOOOOK",
    "............KKHHHHJJJJJJHHHHHGOHHHHOOOOOOOOOK",
    "..............KKHHHHJJJJJJHHHHHHHOOOOOOOOOOHK",
    "................KKHHHHJJJJJJHHHOOOOOOOOOOHHHK",
    "..................KKHHHHJJJJJJJOOOOOOOOHHHHK.",
    "....................KKHHHHJJJJJOOOOOOHHHHKK..",
    "......................KKHHHHJJJOOOOHHHHKK....",
    "........................KKHHHHJOOHHHHKK......",
    "..........................KKHHHHHHHKK........",
    "............................KKHHHKK..........",
    "..............................KKK............"
  ] };
  const scoop = { x: 17, y: 25, rows: [
    ".................................K......",
    "...............................KKBK.....",
    ".............................KKBBWK.....",
    "...........................KKBBWWCK.....",
    ".........................KKBBWWCCAK.....",
    ".......................KKBBWWCCCCADK....",
    ".....................KKBBWWCCCCCAADK....",
    "...................KKBBWWCCCCCCAAADK....",
    ".................KKBBWWCCCCCCAAAAADK....",
    "....KKK.........KBBWWCCCCCCAAAAAAABK....",
    "..KKCCAKK......KBWWCCCCCCCAAAAAAASBK....",
    ".KCCCCCABK.....KBBCCCCCCAAAAAAASSSBK....",
    "KACCCCCAABKK...KBBBCCCAAAAAAASSSSSBK....",
    "KCCCCCAAABBBKK.KBBBCAAAAAAASSSSSSSBDK...",
    "KACCCAAABBTOBBKKBBBAAAAAASSSSSSSSSBDK...",
    "KAAAAAABBDOTTOBBBBBAAAASSSSSSSSSSSBDK...",
    "KBAAABBBDDOOOTTOBBSAASSSSSSSSSSSSSBDK...",
    ".KBBBBDDDDOOOOOTBBSSSSSSSSSSSSSSSAADDK..",
    "..KKDDDKDDDDOOOOBBSSSSSSSSSSSSSAAAAADK..",
    "....KKK.KKDDDDODBBSSSSSSSSSSSAAAAAAAWWK.",
    "..........KKDDDDBBSSSSSSSSSAAAAAAAWWAAK.",
    "............KKDDBBSSSSSSAAAAAAAAWWAABBDK",
    "..............KDBBBSSSAAAAAAAAWWAABBDDK.",
    "..............KDBBBSAAAAAAAAWWAABBDDKK..",
    "..............KDBBAAAAAAAAWWAABBDDKK....",
    "..............KDBBBAAAAAWWAABBDDKK......",
    "..............KDBBBAAAWWAABBDDKK........",
    "...............KDBBBWWAABBDDKK..........",
    "................KDBBAABBDDKK............",
    ".................KKDBBDDKK..............",
    "...................KDDKK................",
    "....................KK.................."
  ] };
  const rock = { x: 45, y: 42, rows: [
    "........K.......",
    "......KKDKK.....",
    "....KKDDAADKK...",
    "...KDDAAAAAADK..",
    "..KDSAAAAAASDDK.",
    "..KDAAAAAASSBDK.",
    ".KDSAAAAASSBBDK.",
    ".KDAAAAASSSBBBDK",
    "KDAAAAASSSBBBBDK",
    "KDDSSSSSSSBBBBDK",
    "KDDSSSSSBBBBBDDK",
    ".KDDSBBBBBBBDDK.",
    ".KDDDDDBBBDDKK..",
    "..KKKKDDDDKK....",
    "......KKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 12, 1, 1);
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
    const k=(t+6)%48;
    const fall=Math.min(1,Math.max(0,(k-4)/11),Math.max(0,(42-k)/8));
    const roll=Math.min(1,Math.max(0,(k-13)/17),Math.max(0,(48-k)/11));
    const x=Math.round(3*roll);
    paint(treads,x);
    for(let j=0;j<6;j++){
      const top=7+j*4+k%4,bottom=9+j*4-k%4;
      for(let p=0;p<2;p++){
        dot(top+x+p,24+Math.round((top+p)/2),"B");
        dot(bottom+x+p,39+Math.round((bottom+p)/2),"B");
      }
    }
    paint(cab,x,Math.round(.65*Math.sin(t*Math.PI/3)));
    turn(rock,52,49,roll*1.5*180/Math.PI,Math.round(5*roll),-Math.round(Math.sin(roll*Math.PI)),true);
    turn(scoop,23,39,-.35*(1-fall)*180/Math.PI,x,0,true);
    return canvas;
  };
})();
return bulldozer_iso;
},
function(){
const hydrangea_iso = (() => {
  // 雨のあじさい　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", Y: "#fff28a", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", d: "#64ceff", n: "#bcf4ff"
  };
  const leaves = { x: -3, y: 24, rows: [
    "...........................KKK...............................",
    "..........................KNNNK..............................",
    "..........................KUNNK..............................",
    ".........................KVUNNVK.....................KKKKKKK.",
    ".KKKKKKKKKKKK............KVUNNVK..............KKKKKKKVVVVVVVK",
    "KVVVVVVVVVVVVKK..........KVUNNVK............KKVVVVVVVVVVNNNVK",
    ".KVNNNNNNNNNNNNKK........KVUNNVK..........KKVVVVVVVNNUUULLVK.",
    ".KVNLNNNNNNNNNNNNKK......KVUNNVK........KKVVVUUUUUUUUULLNNVK.",
    "..KVNLLUUUUUUUUUUNVKK....KVUNNVK......KKUUUUUUUUUUUULLNNNVK..",
    "..KVNNULLUUUUUUUUUNVVK...KVUNNVK....KKVUUUUUUUUUUULLUNNNVVK..",
    "...KNNNUULLUUUUUUUUNNVKK.KVUNNVK...KVVUUUUUUUUUULLUNNNNNVK...",
    "...KVNNUUUULLUUUUUUNNNVVKKVUNNVK..KVVVUUUUUUUULUUUNNNNNVVVK..",
    "....KNNNUUUUULLUUUUUNNNNVKVUNNVK..KVVUUUUUUULLUUUNNNNNVVVK...",
    "....KVNNNUUUNNNNNNNUUNNNNVVUNNVK.KVVUUUUUULLUUUUNNNNNNVVK....",
    ".....KNNNNNNUUUUULLUUUNNNVVUNNVKKVVUUUUULLUUUUNUNNNNNVVK.....",
    ".....KVNNNNUUUUUUUULUUUNNNVUNNVKKVUUUUULUUUUNNNUNNNNVVK......",
    "....KVVVNNNUUUUUNNNNNNUUNNVUNNVKVUUUULLUUUUNNNNUNNVVVK.......",
    ".....KKVNNNNUUUNUUUUULLUNNVUNNVVVUULLUUUNNUNNNNNVKKKK........",
    ".......KKNNNNUNUUUUUUUULUNVVNNVVULLUUNNNNNUNNNVVVK...........",
    ".........KNNNNNNNNNUUUUULUNVNNVLLUNNNNNNNNNVVVVVK............",
    "........KVVVNNNNNNNNNNNNNLLVNVLUNNNNNNVVVVVVVVVK.............",
    ".........KKVVVNNNNNNNVVVVVVLVVNNNVVVVVVVVVVVKKK..............",
    "...........KKVVVVVVVVVVVVVVVVVVVVVVVVVVVKKKK.................",
    ".............KKVVVVVVVVKKKVUNNVKKKKKKKKK.....................",
    "...............KKKKKKKK..KVUNNVK.............................",
    ".........................KVUNNVK.............................",
    ".........................KVUNNVK.............................",
    ".........................KVUNNVK.............................",
    ".........................KVUNNVK.............................",
    ".........................KVNNNVK.............................",
    "..........................KVVVK..............................",
    "...........................KVK...............................",
    "............................K................................"
  ] };
  const flowers = { x: -1, y: -1, rows: [
    "..................KKKK..............................",
    ".................KaaaaKKKKK...KKKK..................",
    "................KaiihhaaaaaK.KaaaaK.................",
    "..............K.KaiiihaiiaaaKaddccaK.K..............",
    "............KKaKaghiihiiaddcadddccaKKaK.............",
    "...........KaacaKaghhhiiadddcddcccaaahaKKKK.........",
    ".........KKadddcaaghhgaabcddcccddcaiihhaaaaK........",
    "........KaaadddccaiggaWYacccccaaddaiiihgiihaK.......",
    ".......KaddddddcaghhgaYaaaaccaWYadahiihiiihhaK......",
    ".......KadddccccaahhhgaddccaaaYacaighhhhihhhhaK.....",
    ".....KKacdddbcaaahagggadddcddcaaaiaaaaaahhhhgaK.....",
    "....KaaaacaaaaWYaihaaaacddccdaaahanncaWYagaggaK.....",
    "...KannccannaaYaiihhaaabccccanncannncaYaaahaaK......",
    "...KannncnnaiiahihiihadbccaaannncnncccaaiihhaKK.....",
    "..KabcnncnnaiiihhhiiiaddbaWYacnncccccbaaiiihhaaK....",
    "..KabcccbcahhiihhaaiabcccaYabcccccaacaiihiihiihaK...",
    "...KabnncaaghhhhaWYaabcccbacabbccaWYaiiihhhiiihhaK..",
    "...KannnaWYaghhhaYahhaaaabccabbbbaYahiihghaaihhhhaK.",
    "...KanncaYaagggagahhaddccaaaaaaccaaaahhhgaWYahhhgaK.",
    "..KaaaacaaaaaaacahhgadddcbddcaaaaddccahhhaYahhhggaK.",
    ".KaiihhaiihhaanncaggacddcdddaddcdddccagggaahagggaK..",
    ".KaiiihiiiaaannnccaaddcccddcadddcccccaaaaiihhaaaaK..",
    "KaghiihiianncnncnnadddccaacabcddccdcbabaaiiihhaaaK..",
    "KaghhhghhannncccnnaddccaWYaabccccaadccaiihiihhihaK..",
    ".KaghhgaaccnnbnaaabccccaYaccabbcaWYacaiiihhhhhihhaK.",
    ".KaiggaWYacccnaWYabccabbacccaabbaYacahiihghaaghhhhaK",
    ".KaiigaYaaacaaaYacabacabccaaaacccabcaghhhgaWYahhhgaK",
    "KaghhhaacccacccaaabacccabaccccaaaaabaggaaaaYahhhggaK",
    "KaghhhacdcccdcacccacdcccaacnccbcccaaaaahhhhahhgggaK.",
    ".KaggabcccccccacdcccccccaacccccncahhhahihhhahgaaaK..",
    "..KagabcccbccaccccccccccacbccccccahihhhhhhhgagaaK...",
    "...KaaabccbaaabccccbaadacnbccaacaghhhhhhhhgagaaK....",
    "....KKacbbaWYabbbccaWYaaccaaaWYaaghhhhaahhhaaaaK....",
    ".....KaccbaYababbbaaYaabcaccaYaaaaaihaWYahhaaaK.....",
    "....KabccccabccaaahhahabcacncaaccccahaYahhhgaK......",
    "....KabccccbcccaaahihhhaabcccccncccahhaghhhgaK......",
    ".....KabbbbabbahhhhhhhhhhabccccccccbahgggggaK.......",
    "......KabbaaabahihhhhhihhabcccaacccbagaaagaK........",
    ".......KaaKKaahhhhhhaahhhacbbaWYacbagaaaaaK.........",
    "........KK..KaghhhhaWYahabccbaYacccaaaaKKK..........",
    "............KagghhhaYahhabcccbaccccaaKK.............",
    ".............KagggggahhggabbbbbccccbaK..............",
    "..............KaaaghhhgaaaabaaabbbbaK...............",
    "...............KKagghggaKKKaKKKabbaK................",
    ".................KagggaK...K...KaaK.................",
    "..................KaaaK.........KK..................",
    "...................KKK.............................."
  ] };
  const drop = { x: -4, y: -6, rows: [
    "....a....",
    "...aba...",
    "..abbba..",
    "..abbba..",
    ".abnnnba.",
    ".anWnnda.",
    "anWWnndba",
    "annnnndba",
    "adnnddcba",
    ".adddcba.",
    "..abbba..",
    "...aaa..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    paint(leaves);
    const k=(t+10)%24;
    const hit=k>7&&k<16?Math.round(3*Math.sin((k-7)*Math.PI/9)):0;
    paint(flowers,0,hit);
    const x=t<14||t>=38?11:38;
    if(k<=8)paint(drop,x,-2+k*2);
    if(k>7&&k<12){
      disc("W",x-3,18-k,1);
      disc("n",x+4,19-k,1);
    }
    const age=(t+29)%48;
    if(age<31)paint(drop,53,33+Math.round(Math.max(0,age-20)**2*.15));
    return canvas;
  };
})();
return hydrangea_iso;
},
function(){
const tambourine_iso = (() => {
  // 鈴のタンバリン　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 75;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e"
  };
  const rim = { x: 0, y: 0, rows: [
    ".....................KKKKKKKKKKKKKKK..................",
    "....................KMMMMMMMMMPPPPRRKKKK..............",
    "..................KKMMMMMMMMMMMPPPPPPPRRKK............",
    "................KKPMMMMMMMMMMMMMPPPPPPPPRRKK..........",
    "..............KKPPPMMMMMMMMMMMMMTHHHHIIGPPRRKK........",
    "............KKPPPPPMMMMMMMMMMMMMTTTTTIGGPPPRRRK.......",
    "...........KPPPPPPHHMMMMMMMMMMMITTTTTGOHHHPPRRRK......",
    "..........KPPPPPHTTTTMMMMMMMMMIIIIIIITTTTTHPPRRRK.....",
    ".........KIIGPHHTTTTIIIIIIIIFFFFFFIIIIIITTTHPPRRRK....",
    "........KPIGGHTTTTIIIIIFFFFFFFFFFFFFFFIIIITTHPPRRK....",
    ".......KPPGOHTTTIIIIFFFFWWWFFFFFFFFFFFFFFIITTHPRRRK...",
    "......KPPPHHTTTIIIFFFWWWFFFFFFFFFFFFFFFFFFIITMMMMRK...",
    ".....KPPPHHTTIIIFFWWWFFFFFFFFFFFFFFFFFFFFFFIMMMMMMRK..",
    "....KPPPPHTTIIIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMK..",
    "....KPPPHTTIIFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMMK.",
    "...KPPPHTTIIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMMK.",
    "..KRPPPHTIIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMMMK",
    "..KPPMMMMIFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMMK",
    "..KPMMMMMMWWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMMK",
    ".KRMMMMMMMWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFMMMMMMMK",
    ".KMMMMMMMMWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTMMMMMMK",
    ".KMMMMMMMMWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHMMMMEK",
    "KMMMMMMMMMWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIHRRRMEEK",
    "KMMMMMMMMWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHRRRMEEK",
    "KMMMMMMMMWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHRRRIIGEK",
    "KMMMMMMMFFWWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHRRRIGGEK",
    "KMMMMMMFFFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIHRRRMGOHEK",
    "KMMMMMHFFFFFWWWFFFFFFFFFFFFFFFFFFFFFFFFFFFFHRRRRMEEEEK",
    "KERRPPHFFFFFFFFWFFFFFFFFFFFFFFFFFFFFFFFFFFHHRRRMEEEEMK",
    "KEMRPPHHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHHRRRMEEEEEMK",
    "KEMRRPPHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHRRRRMMEEEEEMK",
    "KEEMIIGPHFFFFFFFFFFFFFFFFFFFFFFFFFFFFFTHRRRRMMEEEEEMK.",
    ".KEMIGGPPHFFFFFFFFFFFFFFFFFFFFFFFFFFFHHRRMMMMMEEEEEMK.",
    ".KEHGOHRPPHFFFFFFFFFFFFFFFFFFFFFFFFTHRRMMMMMMMMEEEMMK.",
    ".KERHMRRRPPHFFFFFFFFFFFFFFFFFFFFFHHRRRMMMMMMMMMEEEMK..",
    ".KMRRHMRRRRPPHHFFFFFFFFFFFFFFFTHHRRRRMMMMMMMMMMEEMMK..",
    ".KMRRRHMMRRRRPPPHHHFFFFFFTHHHHPRRRRRMMMMMMMMMMMEMMK...",
    ".KMERRRHMMMMMMMMRPPPPPHHPPRRRRRRRRMMMMMMMMMMMMEEMMK...",
    "..KMRRRRHHMMMMMMMMRRRRRRRRRRRRRMMMMMMMMMMMMMMEEMMK....",
    "..KMRRRRRMMMMMMMMMMMRRRRRRRMMMMMMHHHMMMMMMMMEEMMK.....",
    "..KMMRRRRMMPPMMMMMMMMMMMMMMMMHHHHRRREMMMMMEEEMMMK.....",
    "...KMMRRRRMMMPPMMMMMMHHHHHHIIGRRRPPREEEEEEEMMMMK......",
    "...KMMMRRRMMMMMPPMMMMMRRRRRIGGPPPRRRREEEEEMMMMK.......",
    "....KMMMRRRMMMMMMPPPPPPPPPPGOHRRRRRRREEEMMMMMK........",
    ".....KMMMRRRRMMMMMMMMRRRRRRRRRRRRRRRREEMMMMKK.........",
    "......KMMMMRRRRMMMMMRRRRRRRRRRRRRRRRRMMMMMK...........",
    ".......KMMMMMRRRRRRRRRRRRRRRRRRRRRMMMMMMKK............",
    "........KMMMMMMMRRRRRRRRRRRRRRMMMMMMMMMK..............",
    ".........KKMMMMMMMMMMMMMMMMMMMMMMMMMMKK...............",
    "...........KKMMMMMMMMMMMMMMMMMMMMMKKK.................",
    ".............KKKMMMMMMMMMMMMMMKKKK....................",
    "................KKKKKKKKKKKKKK........................"
  ] };
  const metal = { x: -7, y: -3, rows: [
    "....KKKKKKK....",
    "..KKWWCCCCCKK..",
    ".KWWWCCCCCCCCK.",
    "KCCSCCCCCCCSSDK",
    ".KSSSSSSSSSSSK.",
    "..KSSSSSSSSSK..",
    "...KKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 24;
    const a=t*Math.PI/6;
    const dx=Math.round(2*Math.sin(a)),dy=-dx;
    const angle=.12*Math.sin(a);
    turn(rim,26,23,angle*180/Math.PI,dx,dy,true);
    const slots=[[25,4],[5,22],[48,16],[15,41],[41,36]];
    slots.forEach(([x,y],i)=>{
      const u=x+dx-Math.round((y-23)*angle);
      const v=y+dy+Math.round((x-26)*angle);
      const shake=Math.round(Math.sin(3*a+i*2));
      const slope=i===1?-1.18:i===2?1.18:(x-26)/26;
      turn(metal,0,0,slope*180/Math.PI,u,v+2+shake,true);
      turn(metal,0,0,(slope+.1*shake)*180/Math.PI,u,v-1-shake,true);
      if((t+6*i)%24<3)star(u-2,v-3,2,"W");
    });
    return canvas;
  };
})();
return tambourine_iso;
},
function(){
const lootbag_iso = (() => {
  // 戦利品の巾着　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#ffd29e", n: "#bcf4ff"
  };
  const bag = { x: 3, y: 9, rows: [
    "........................................K.....",
    "......................................KKHK....",
    ".....KK..............................KHHHHK...",
    "...KKHHKK..............KKK.........KKHHHJJHK..",
    ".KKHHHHHHKK..........KKHHHKKKK...KKHHHJJJJHK..",
    "KHHOTTHHHHHKK......KKHTJJHHHHHKKKHHHJJJJJHHHK.",
    "KHJJOOTTOOHHHKK..KKHTTJJJJJHHHHHHHJJJJJJJHHHHK",
    "KHJJJOOOTTTOOHHKKHTTJJJJJJJJJHHHJJJJJJJJJHHHHK",
    "KHHJJJOOOOOTTjjjjjjjjjjjjjjjjjjjJJJJJJJJJHHHK.",
    ".KHJJJJOOjjjjjjjjjjjjjjjjjjjjjjjjjjjJJJJHHHHK.",
    ".KHHJJJjjjjjjjjjjjjjjjKKKjjjjjjjjjjjjjJJHHHHK.",
    ".KHHJjjjjjjjjKKKKKKKKKKKKKKKKKKKKKjjjjjjHHHHK.",
    ".KHjjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjjjHK..",
    ".KjjjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjjjK..",
    ".KjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjK..",
    ".KjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjK..",
    ".KjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KjjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKjK..",
    "..KjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KHHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHK....",
    "..KHHHHjjKKKKKKKKKKKKKKKKKKKKKKKKKKKKKHHHK....",
    "..KHHHHHHjjjjKKKKKKKKKKKKKKKKKKKKKjjHHHHHK....",
    "...KHHHHHHHHHjjjjjjjjjKKKjjjjjjjHHHHHHHHHK....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "...KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "..KHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "...KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    ".......KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    ".........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "...........KKHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    ".............KKHHHHHHHHHHHHHHHHHHHKKKKK.......",
    "...............KKHHHHHHHKKKKKKKKKK............",
    ".................KKKKKKK......................"
  ] };
  const pouch = { x: 0, y: 21, rows: [
    "..........................................K........",
    ".........................................KHK.......",
    "........K...............................KHHK.......",
    ".......KJKK............................KHHJK.......",
    ".......KJJJKK.........................KHJJJKK......",
    "......KJJJJJJK.......................KJJHGGGHK.....",
    "......KJJJJJJJKK...................KKJHGGGGGHK.....",
    ".....KHGGIIHJJJJKKK...........KKKKKJJHGGGGGGHK.....",
    ".....KHGGGGIIIIHJJHKKKKK....KKYYGHJHIIGGGGGHHK.....",
    ".....KHGGGGGGGGIIIIHJHHHKKKKYYYYYGOIGGGGGHHHHK.....",
    ".....KHHHGGGGGGGGGGIIIIIJJJHYYYYYGGGGGGGHHHHHK.....",
    ".....KHHHHHHHGGGGGGGGGGGIIIYYYYYGGOOGGHHHHHHHK.....",
    ".....KJJHHHHHHHHHGGGGGGGGGGGYYYGGGOHGGHHHJHHHHK....",
    "....KJJJJJOOHHHHHHHHHGGGGGGGGGGGGOOHGGGGJJHHHHK....",
    "....KJJJJJOOOTOOHHHHHHHHHHHHGGGOOOHYYYGGHJJHHHHK...",
    "...KHJJJJOOOTOOOOJJHHHHHHHHHOOOOOHHHGYGGGJJJHHHK...",
    "..KHHJJJOOOOTOOOJJJHHHJJJJJJJGHHHHHHHGYGGHJJJHHHK..",
    ".KHHJJJOOOOTOOOOJJJHHHJJJJJJHYYGGHJJHHYGGGJJJHHHK..",
    ".KHHJJOOOOTOOOOJJJHHHJJJJJJJHYGGHHJJJHGYGGHJJJHHHK.",
    ".KHHJJOOOTOOOOOJJJHHHJJJJJJJHYGGHJJJJHHYGGHJJJHHHK.",
    ".KHHJOOOOTOOOOJJJJHHJJJJJJJJHYGGGJJJJJHGGGHHJJHHHK.",
    ".KHHJOOOTOOOOOJJJHHHJJJJJJJJHGYGGHJJJJHHHHHHHJHHHK.",
    "KHHHOOOOTOOOOJJJJHHJJJJJJJJJHHYGGHJJJJJHHHHHHJJHHK.",
    "KHHJOOOOTOOOOJJJJHHJJJJJJJJJJHYGGHJJJJJHHHHHJJJHHHK",
    "KHHOOOOTOOOOJJJJJHJJJJJJJJJJJHYGGHJJJJHHHHHHJJJHHHK",
    "KHHJOOOTOOOOJJJJHHJJJJJJJJJJJHGGGHJJHHHHHHHJJJJHHHK",
    "KHHJJOOTOOOOOJJJHJJJJJJJJJJJJHHHHHHHHHHHHHHJJJJHHHK",
    ".KHJJOOOOOOOOJJJJJJJJJJJJJJJJJHHHJJJJJHHHHJJJJHHHHK",
    ".KHHJJOOOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHK.",
    "..KHHHJJOOOOOOJJJJJJJJJJJJJJJJJJJJJJJJJOOJJJHHHHHK.",
    "..KHHHHJJJOOOOOJJJJJJJJJJJJJJJJJJJJOOOOJJJJHHHHHK..",
    "...KHHHHJJJJJOOOOOJJJJJJJJJJJJJOOOOJJJJJJJHHHHHK...",
    "...KHHHHHHJJJJJJJJOOOOOOOOOOOOOJJJJJJJJJJHHHHHHK...",
    "....KKHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHK....",
    "......KKHHHHHHHHHHHHHHHJJJJJJJJHHHHHHHHHHHHHKK.....",
    "........KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKKK.......",
    "...........KKHHHHHHHHHHHHHHHHHHHHHHHKKKK...........",
    ".............KKKKKKKKKKKKKKKKKKKKKKK..............."
  ] };
  const gold = { x: 8, y: 14, rows: [
    ".........KKK........",
    ".......KKYYYKK......",
    ".....KKYYYFFYYK.....",
    "....KOYYFFOOOYYK....",
    "...KOYYFOOYOOOYYK...",
    "..KHYYFGGYYYGGOYYK..",
    ".KHOYFGGGYYYGGGOYOK.",
    ".KHYYOGGYYYYYGGOYYK.",
    "KHHYYGGGYYYYYGGGYYK.",
    "KHOYYGGYYYYYYYGGYYOK",
    "KHOYYGGGYYYYYGGGYYOK",
    "KHOYYGGGYYYYYGGGYYOK",
    "KHHOYGGGGYYYGGGGYOK.",
    "KHHOYYGGGYYYGGGYYOK.",
    ".KHOOYGGGGYGGGGYOOK.",
    ".KHHOOYGGGGGGGYOOK..",
    "..KHHOOYYYGYYYOOOK..",
    "..KHHHOOOYYYOOOOK...",
    "...KHHHHOOOOOOHK....",
    "....KKHHHHHHHHK.....",
    "......KKKKKKKK......"
  ] };
  const gem = { x: 25, y: 14, rows: [
    ".....KKKKKKKKKKKK.....",
    "....KaaaaaaaaaaaaK....",
    "...KaaWWWWWWWndddaK...",
    "...KaWddnnnnnnnddaK...",
    "..KacWddnnnnnnndccaK..",
    ".KaaWccnnnnnnnnnccaaK.",
    ".KacccnnnnnnnnnncccaK.",
    "KacccccddddddddaaaaaaK",
    ".KaccccddddddddaaaaaK.",
    "..KaccccddddddaaaaaK..",
    "..KaacccddddddaaaaK...",
    "...KaacccddddaaaaK....",
    "....KacccddddaaaK.....",
    ".....KaccdddaaaaK.....",
    "......KaccddaaaK......",
    ".......KacdaaaK.......",
    ".......KaacaaK........",
    "........KaaaK.........",
    ".........KaK..........",
    "..........K..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 13, 1, 1);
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
    const t = frame % 60;
    const k=(t+23)%60;
    const pop=(start,length)=>k>start&&k<start+length?Math.sin(Math.PI*(k-start)/length):0;
    const open=pop(5,40);
    const h=bag.rows.length-Math.round(6*(1-open));
    for(let j=0;j<h;j++){
      const row=bag.rows[Math.floor(j*bag.rows.length/h)];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(bag.x+i,bag.y+bag.rows.length-h+j,row[i]);
    }
    const coin=pop(9,26),stone=pop(16,24);
    if(coin>0)turn(gold,17,24,360*coin,-Math.round(5*coin),Math.round(6-25*coin),true);
    if(stone>0)turn(gem,35,23,.45*stone*180/Math.PI,Math.round(2*stone),Math.round(6-22*stone),true);
    paint(pouch);
    if(k>19&&k<25)star(9,0,2,"W");
    if(k>26&&k<31)star(35,4,2,"W");
    return canvas;
  };
})();
return lootbag_iso;
},
function(){
const uploadbox_iso = (() => {
  // ファイルをアップロード　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const sheet = { x: 9, y: 4, rows: [
    "......................KKKK............",
    "...................KKKSSSSKK..........",
    ".................KKSSSSSAASSKKK.......",
    "..............KKKSSSSAAAWWSCSSSKK.....",
    "...........KKKSSSSSAAWWWWWSCCCSSSK....",
    "........KKKSSSSSAAAWWWWWWWSCCCCCCSKK..",
    "......KKSSSSSAAAWWWWWWWWWWSCCCCCCCSSK.",
    "...KKKSSSSAAAWWWWWWWWWWWWWSCCCCCCCCSSK",
    ".KKSSSSSAAWWWWWWWWWWWWWWWWSCCCCCSSSWAK",
    "KSSSSAAAWWWWWWWWWWWWWWWWWWSCCSSSWWWWAK",
    "KSSAAWWWWWWWWWWWWWWAWWWWWWSSSWWWWWWWAK",
    "KSSAWWWWWWWWWWWWAAAAWWWWWWSWWWWWWWWWAK",
    "KSSAWWWWWWWWWAAAAAAWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWAAAAAAWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWAAAAAWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWAAWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWAAWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWAAAAAWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWAAAAAAWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWAAAAAWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWAAWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWWWCCCWWWWAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWAAK",
    "KSSAWWWWWWWWWWWWWWWWWWWWCCCWWWWWAAAAAK",
    "KSSAWWWWWWWWWWWWWWWWWCCCWWWWWAAAAAAKK.",
    "KSSAWWWWWWWWWWWWWWWCCWWWWWWAAAAAKKK...",
    "KSSAWWWWWWWWWWWWCCCWWWWWAAAAAKKK......",
    "KSSAWWWWWWWWWCCCWWWWWAAAAAAKK.........",
    "KSSAWWWWWWCCCWWWWWWAAAAAKKK...........",
    "KSSAWWWWCCWWWWWWAAAAAKKK..............",
    "KSSAWCCCWWWWWAAAAAAKK.................",
    "KSSACWWWWWAAAAAAKKK...................",
    "KSSAWWWWAAAAAKKK......................",
    "KSSAWAAAAAKKK.........................",
    "KSSAAAAAKK............................",
    ".KSAAKKK..............................",
    "..KKK................................."
  ] };
  const tray = { x: -3, y: 13, rows: [
    ".......................................................KK....",
    "....................................................KKKQQKK..",
    "..................................................KKQQQQZZZK.",
    "................................................KKQQQZZZZZZQK",
    "...............................................KQQQZZZZZZZZQK",
    "...............................................KQZZZZZZnnnZQK",
    "...............................................KQZZQZnnXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    "...............................................KQZZQZnXXXXZQK",
    ".......KKK.....................................KQZZQZnXXXXZQK",
    ".....KKQQQKK...................................KQZZQZnXXXXZQK",
    "..KKKQQQZZZZK..................................KQZZQZnXXXXZQK",
    ".KQQQQZZZZZZQK.................................KQZZQZnXXXXZQK",
    "KQQZZZZZZZnnQK.................................KQZZQZnXXXXZQK",
    "KQZZZZZZnnXnQK.................................KQZZQZnXXXXZQK",
    "KQZZQZnnXXXnQK..............................KKKQQZZQZnXXXXZQK",
    "KQZZQZXXXXXnQK............................KKQQQQZZZQZnXXXXZQK",
    "KQZZQZXXXXXnQK.........................KKKQQQZZZZZQQZnXXXXZQK",
    "KQZZQZXXXXXnQK......................KKKQQQQZZZZQQQZZZnXXXXZQK",
    "KQZZQZXXXXXnQK....................KKQQQQZZZZZQQZZZnnnXXXXXZQK",
    "KQZZQZXXXXXnQK.................KKKQQQZZZZZQQQZZnnnXXXXXXXXZQK",
    "KQZZQZXXXXXnQK...............KKQQQQZZZZQQQZZZnnXXXQQXXXXXXZQK",
    "KQZZQZXXXXXnQK............KKKQQQZZZZZQQZZZnnnXXQQQXXXXXZZZQQK",
    "KQZZQZXXXXXnQK.........KKKQQQQZZZZQQQZZnnnXXXQQXXXXXXZZQQQQQK",
    "KQZZQZXXXXXnQK.......KKQQQQZZZZZQQZZZnnXXXQQQXXXXXZZZQQQQQKK.",
    "KQZZQZXXXXXnQK....KKKQQQZZZZZQQQZZnnnXXQQQXXXXXZZZQQQQQKKK...",
    "KQZZQZXXXXXnQK.KKKQQQQZZZZQQQZZZnnXXXQQXXXXXXZZQQQQQQKK......",
    "KQZZQZXXXXXnQKKQQQQZZZZZQQZZZnnnXXQQQXXXXXZZZQQQQQKKK........",
    "KQZZQZXXXXXnQQQQZZZZZQQQZZnnnXXXQQXXXXXZZZQQQQQKKK...........",
    "KQZZQZXXXXXnQQZZZZQQQZZZnnXXXQQQXXXXXZZQQQQQQKK..............",
    "KQZZQZXXXXXnQZZZQQZZZnnnXXQQQXXXXXZZZQQQQQKKK................",
    "KQZZQZXXXXXnQQQQZZnnnXXXQQXXXXXXZZQQQQQKKK...................",
    "KQZZQZXXXXXnQZZZnnXXXQQQXXXXXZZZQQQQQKK......................",
    "KQZZQZXXXXXnZnnnXXQQQXXXXXZZZQQQQQKKK........................",
    "KQZZQZXXXXXnnXXXQQXXXXXXZZQQQQQQKK...........................",
    "KQZZQZXXXXXXXQQQXXXXXZZZQQQQQKKK.............................",
    "KQZZQZXXXXXXQXXXXXZZZQQQQQKKK................................",
    "KQZZQZXXXXXXXXXXZZQQQQQQKK...................................",
    "KQZZQZXXXXXXXZZZQQQQQKKK.....................................",
    "KQZZQZXXXXZZZQQQQQKKK........................................",
    "KQZZQZXXZZQQQQQQKK...........................................",
    "KQZZQZZZQQQQQKKK.............................................",
    "KQZZQQQQQQKKK................................................",
    ".KZZQQQQKK...................................................",
    "..KKQKKK.....................................................",
    "....K........................................................"
  ] };
  const arrow = { x: 8, y: 11, rows: [
    "...................KKK.................",
    ".................KKaaaK................",
    "................KaaaccaKKK.............",
    "...............KaaacnncbaaK............",
    "..............KaaacndcncccaK...........",
    ".............KaaacnddccncncaKK.........",
    "............KaaacndddcccncncabK........",
    "............KaaanddddccccccnccbKKK.....",
    "...........KaaacdddddcccccccnnccaaK....",
    "..........KaaacndddddcccccccccccccbK...",
    ".........KaaadnddddddccccccccccccccbKK.",
    "........KaaadndddddddccccccccccccbbbbaK",
    "........KaaanddddddddcccccccccbbbaaaaK.",
    ".......KaaaddddddddddccccccccbbbaaaKK..",
    "......KaaadndddddddddcccccbbbaaaaKK....",
    ".....KaaadnddddddddddcccccbaaaaKK......",
    "....KaaadnddcccddddddcccccbaaKK........",
    "....KaaaccccaacddddddcccccbaaK.........",
    "...KaaacbbbaaacddddddcccccbaaK.........",
    "..KaaabbaaaaaacddddddcccccbaaK.........",
    ".KaaaaaaaaaaaacddddddcccccbaaK.........",
    "KaaaaaKKKaaaaacddddddcccccbaaK.........",
    ".KKKKK..KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddcccccbaaK.........",
    "........KaaaaacddddddccccaaaaK.........",
    "........KaaaaacdcccccaaaaaaaaK.........",
    "........KaaaaaccaaaaaaaaaaaKK..........",
    "........KaaaaaaaaaaaaaaKKKK............",
    "........KaaaaaaaaaaKKKK................",
    "........KaaaaaKKKKK....................",
    ".........KKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 5, 1, 1);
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
    const k=(t+27)%48;
    const u=Math.min(1,k/31,(48-k)/9);
    const lift=Math.round(13*u);
    paint(sheet,0,12-lift);
    paint(tray);
    paint(arrow,0,Math.round(5-6*u+Math.sin(t*Math.PI/6)));
    const length=Math.round(36*u);
    for(let i=0;i<length;i++){
      const x=10+i,y=51+Math.floor((28-x)*.38);
      dot(x,y-1,"L");
      dot(x,y,"U");
      dot(x,y+1,"N");
    }
    if(k>=31&&k<40)star(45,44,2,"W");
    return canvas;
  };
})();
return uploadbox_iso;
}
]);
