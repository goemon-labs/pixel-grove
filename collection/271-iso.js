window.pixelBatch("271-iso",[
function(){
const ringleader_iso = (() => {
  // サーカス団長　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 98;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", t: "#ffdab3", F: "#fff2ce", J: "#a84d2f"
  };
  const uniform = { x: -3, y: 21, rows: [
    "...........................KKKKKKKKKKKKK....",
    "...............KKKKKKKKKKKKMMMMKKYYYYYGGKK..",
    ".....KKKKKKKKKKMMMMMMMMMMMMMMMKGYYYYYYYGGOK.",
    "...KKYYYYYGGKKMMMMMMEEEEEEEEEEKYYYYYYYGGGOK.",
    "..KGYYYYYYYGGOKRRRRRRRRRRREGGKGYYYYYYYGGGOHK",
    "..KYYYYYYYGGGOKRRRRGGGGGGGGWWKGYYYYYGGGGOOHK",
    ".KGYYYYYYYGGGOHKGGGGGWWWWWWWWKGGGGGGGGGOOOHK",
    ".KGYYYYYGGGGOOHKGGWqqqqqqqqqqGKGGGGGGOOOHHK.",
    ".KGGGGGGGGGOOOHKGGGWqqqqqqqqqqKHOOOOOOHHHHK.",
    "..KGGGGGGOOOHHKRRGGGWqqqqqqqqqEKOHHHHHHHOK..",
    "..KHOOOOOOHHHHKRRRGGGqqqqqqqqqqKHKKHKKHKHK..",
    "..KKOHHHHHHHOKRRRRGGGGqqqqqWGEEEKEMK..K.K...",
    "..KKHKKHKKHKHKRRRRRGGGGWWWWWGEEEEEMK........",
    ".KMRKRKKKKKMKRRRYRRRGGGGWWWWEEEEEEMK........",
    ".KMRRKWWWCCKRRRYYYRGGGGGGWWGEEEEEEMK........",
    ".KMRKWWWWWCAKRRRGRRRYRGGGGWGEEEEEEEMK.......",
    ".KMKWWWWWWCCAKRRRRRRRRGRGGGGEEEEEEEMK.......",
    ".KKCWWWWWCCCASKRRRRRRRRGEGGEEEEEEEEMK.......",
    "..KCWWWWCCCAASKRGRRRGRREGEGYYEEEEEEMMK......",
    "..KCCCCCCCCASSKGYGRGYGRGMEEEEYYEEEEMMK......",
    "..KCCCCCCAAASBKRGRRRGGGMMMMMEEEYYEEEMK......",
    "..KAACCAAAASBBKRRRREGMMMMMMMMMMEEYYEMMK.....",
    "...KAAAAASSSBKRRREEGMMKKMMMMMMMMMMEEMMK.....",
    "....KSSSSSBBKRREEGGMMKKBKKKKMMMMMMMMMMK.....",
    "....KKBBBBBKEEEEGMMMKKqBBBBBKKKKMMMMMMMK....",
    "...KMMKKKKKEEEEMMMMK.KqBBBBBBBBBKKKKMMMK....",
    "...KMMEEEEEEEEMMMKK...KqBBBBBBBBBBBBKKK.....",
    "..KMMEEEEEEEMMMMKBBK..KqqBBBBBBBBBBBqK......",
    "..KMMEEEMMMMMMMKABBBK..KqqBBBBBBBBBqqK......",
    ".KMMMMMMMMMMMKKBBBBBBK..KqqqBBBBBBqqK.......",
    ".KMMMMMMMMKKKBBBBBBBBK...KKqqqqqqqqK........",
    "KMMMMMKKKKBBBBBBBBBBBqK....KKKqqqKK.........",
    "KMMKKK..KqqBBBBBBBBBqqK.......KKK...........",
    ".KK......KqqqBBBBBBqqK......................",
    "..........KKqqqqqqqqK.......................",
    "............KKKqqqKK........................",
    "...............KKK.........................."
  ] };
  const face = { x: 0, y: 8, rows: [
    "...........KKKKKKKKKKKKK...............",
    "........KKKHHHHHHtttttttKKK............",
    "......KKHHHHHHHHHttttttttttKK..........",
    ".....KHHHHHHHHHHtttttttttttttK.........",
    "...KKJHHHHHHHHHtttttttttttttttKK.......",
    "..KHJJHHHHHHHHtttttttttttttttttsK......",
    ".KHHJJHHHHHHHttttttttttttttttttsHKK....",
    "KKHHttHHHHHHHtttttttttttttttttHHsssK...",
    "KKHHttHHHHHHttHHHtttttttttttHKKssssKK..",
    "KKHtttHHHHHHtttttHHHttttttttKKWKsssKK..",
    "KKHtttHHHHHHtttttKKtttttttttKKKKsssKK..",
    "KKHsttHHHHHHttttKKWKttttttttKHHKsssKK..",
    "KKHHssHHHHHtttttKKKKttttttFtsKKssssKKK.",
    "KKHHHHHHHHHtttttKHHKttttttFsssssssKKKKK",
    ".KKHHHHHHHsttKtttKKttttttFFssKKKKKKKKK.",
    ".KKDHHHHHHHsttKKtttKKFFFFFssKKKKKKKKKK.",
    "..KKDHHHHHHssstKKKKKKKsssssKKKKKKKKKK..",
    "...KKDDDHHHHsssKKKKKKKKKKKKKKKKKKKKK...",
    "....KKDDDDDDDsssKKKKKKKKKsssKKKKKKK....",
    ".....KKKDDDDDDsssssKKKKssssssssKKK.....",
    "......KKKqqqqqqsssssssssssssssKK.......",
    "........KKKKqqqqqsssssssssssKKK........",
    ".........KKKKKKKKKKKKKKKKKKKKK.........",
    "............KKKKKKKKKKKKKKKK..........."
  ] };
  const hat = { x: -3, y: -8, rows: [
    "..............KKKKKKKKKKKKK....................",
    "..........KKKKBBBBBSSSSBBBBKKKK................",
    "........KKBBBBSSSSSDDDDDBBBBBBBKK..............",
    ".......KBBBBSSDDDDDDDDDDDDDDDDBBBK.............",
    "......KBBBSSDDDDDDDDDDDDDDDDDDDDBBK............",
    ".....KBBSSDDDDDDDDDDDDDDDDDDDDDDDDBK...........",
    "....KBBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBK..........",
    "....KBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDBK..........",
    "....KBBBBDDDDDDDDDDDDDDDDDDDDDDDDDBBK..........",
    ".....KBBBDBDDDDDDDDDDDDDDDDDDDDDDDBK...........",
    ".....KBBBBBBDDDDDDDDDDDDDDDDDDDDBBqK...........",
    ".....KBBBBBBBDDDDDDDDDDDDDDDDDBBBqqK...........",
    ".....KBBDDBBBBBBBBBDDDDDBBBBBBBDDqqK...KKK.....",
    "....KKDBDDBBDDBBBBBBBBBBBBBBYYYYGqqKKKKBBBKK...",
    "..KKSSDDBDBBDDDDDDDDDDDDDBBYYYYYGOqSSBBWCCBBK..",
    ".KSSSBRDBBBBDDDDDDDDDDDDDBBYYYYGGOMBBWWWWCCABK.",
    "KSSSBBERPBBBBBBBDDDDDDDDDDDGYYGGGOMBWWWWCCCABBK",
    "KBBBBBEEPPPBBBBBBBBBBBBBBDDGGGGGOHMBWWWCACCABBK",
    "KBBBBBDERPPPPPPPBBBBBBBBBRROGGOOHHqBCCCCACCABBK",
    "KDBBBBDDRRRRPPPPPPPPPPPPPRRROOOHHqqBCCACCCAABBK",
    "KDDDBBBDBRRRRRRRPPPPPPPPPEEEEEMMqqBBCCCCCAABBBK",
    ".KDDBBBBBBBDRRRRRRRRRRRRREEEEBqqqBqBACCAAABBDBK",
    "..KKBBBBBBBBBBDDRRRRRRRRRBBDDqqqqqqBBAAAABBDDBK",
    "....KKKBBBBBBBBBBBBBBBBBBDDDDqDDqqKKBBBBBBDDBK.",
    ".......KKKKKBBBBBBBBBBBBBDDDDKKKKK..KBBDDDBBK..",
    "............KKKKKKKKKKKKKKKKK........KKBBBKK...",
    ".......................................KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 30, 1, 1);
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
    const t = frame % 60;
    const lift=Math.min(1,Math.max(0,Math.min(t-5,50-t)/10));
    const bow=Math.min(1,Math.max(0,Math.min(t-15,41-t)/9));
    const x=Math.round(4*lift),y=-Math.round(9*lift);
    for(const r of [4,3]){
      for(let j=0;j<=21-y;j++){
        const u=30+Math.round((7+x)*j/(21-y));
        disc(r===4?"K":"E",u,28-j,r);
      }
    }
    paint(uniform);
    turn(face,18,27,bow*0.16*180/Math.PI,Math.round(3*bow),Math.round(2*bow));
    turn(hat,37,11,-0.075*lift*180/Math.PI,x,y-4,true);
    return canvas;
  };
})();
return ringleader_iso;
},
function(){
const snowyeti_iso = (() => {
  // 雪山のイエティ　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", Z: "#10959a",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const snowman = { x: -2, y: -5, rows: [
    "...........................K............................",
    "..........................KCK...........................",
    ".........................KCCK...........................",
    ".........................KCCCK..........................",
    "..................K.....KCWCCK......K.KKKKKKK...........",
    ".................KCK....KWWCCK.....KCKGGGGGGOKK.........",
    "................KCCCK.KKCWWWCCKKK.KCCGGGGGGGGOOK........",
    "................KCCCKKWCWWWWCCWWWKCCCGGGGGGGGGOOK.......",
    "........KKKKKKKKCCCCCWWWWWWWCCWWCCCCCGGGGGGGGGOOOK......",
    ".......KGGGGGGYKCCWCCWCWWWWWWCCCCCCWCCCGGGGCCGOOOHK.....",
    "......KGGGGGGCWCCWWCCCWWWWWWWCCCCCWWCWCCCCCCCGOOOOK.....",
    ".....KGGGGGGCCCCCWWCCWWWWWWWWCCCCWWWWWCCCCCCCOOOOOHK....",
    "....KGGGGGGCCCCCWWWWWWWWWWWWWdddddddWCCCCCCCOOOOOHHK....",
    "...KGGGGGGWCCCCWWWWWWWWWWdnnnnnnndddddddCCCCAOOOOHHK....",
    "...KGGGGGWCSSCCWWWWWWWWdnnnnddddddddddddddCCAAOOHHHK....",
    "..KGGGGGGSSCCCWWWWWWWWnnnnnnnnnnnndddddddddCAAOOHHHK....",
    "..KGGGGGSCCCCCWWWWWWdnnnnnnnnnnnnnnnndddddddZAAHHHK.....",
    "..KGGGGCSCCCCWWWWWWdnnnnnnnnnnnnnnnnnnnddddddZAHHHK.....",
    "..KGGGGSCCCCWWWWWWWnnnnnnnnnnnnnnnnnnnnndddddZAAHK......",
    "..KYGGCSCCCCWWWWWWdnnnnnnnnnnnnnnnnnnnnndKKddZZAK.......",
    "..KYYCSCCCCWWWWWWWnnnnnnnnnnnnnnnnnnnnnnKKWKddZASK......",
    "..KYYCCCCCCCCCWWWdnnnnnnnKKKnnnnnnnnnnnnKKKKddZQSK......",
    "...KYCCCCCCCCCCCCdnnnnnnKKWWKnnnnnnnnnnnKBBKdddQSK......",
    "...KYYCCCCCCCCCCCddnnnnnKKWWKnnnnnnnnnnndKKddddQSK......",
    "....KYCCCCCCCCCCWddnnnnnKKKKKnnnnnnnnnnndddddddQSK......",
    "....KKCCAAWWWCCCCdddnnnnKBBBKnnnnnQQQnnddddddddQSK......",
    "...KWKCAAAAAWCCCCdddddnnnKKKnnnnQQQQQQQddddddddQSK......",
    "...KWKAAAAAAAACCCddddddddnnnnnnnQQQQQQQdddddddQQKAK.....",
    "...KKAAAAAAAAACCCCddddddddddddddQQQQQQQdddddddQSKAAK....",
    "..KKAAAAAAAAAAACCCddddddddddddddddQQQddddddddQQKAAAAKK..",
    "..KCKKKKCCCCAAACCCCddddddddddddddddddddddDDdQQSKAAAAAAK.",
    "..KCCCCCKCCAAAAACCCZZddddddddDDWWDDDDWWDDddQQQKAAKKAAAAK",
    ".KCCCCCCKAAAAAAACCCCZZZddddddddWWDDDDWWdddQQQSKAAAKKKKK.",
    ".KCCCCCCCKAAAACCCCCCCCZZZddddddCWddddCWdQQQSSKAAAAK.....",
    "KCCKCCCCCCKAAAAAAAACCCCQQZZZdddddddddQQQQQSSKAAAAAAK....",
    ".KK.KCCCCCCKKAAAAAAAACCCCQQQQQQQQQQQQQQQSSKKAAAAAAAK....",
    "...KWWCCCCCCCKSAAAAAAAACCCCCCQQQQQQQCASSSKCCAAASSKK.....",
    "...KWWWCAAAAAAKKSSSAAAAAAAAAACCCCCCCAAAAKCCAAAASSK......",
    "...KWWWWAAAAAAAAKKSSAAAASAAAAAACCCCAAAKKCCCAAAASSK......",
    "...KCWWWWWAAAWWWWWKKAAASSSSAAAAAACAAKKCCCCAAAAASSK......",
    "...KCWWWWWWWWWWWWWWWKAKKKKKKAAAAAAKKCCCCCCAAAASSSK......",
    "...KCWWWWWWWWWWWWWWWWKWWWWWWKKAAKKWWWCCCCAAAAASSSK......",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWKKWWWWWWCCAAAAASSSSK......",
    "....KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAAASSSK.......",
    "....KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAASSSSK.......",
    "....KCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSSSSK.......",
    ".....KCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASSSSK........",
    ".....KCCCCCCCCCCCWWWCWWWWWWWWWWWWWWWWWWWAASSSSSK........",
    "......KCCCCCCCCCCCWCCCWWWWWWWWWWWWWWWWWASSSSSSKK........",
    "......KACCCCCCCCCCCCCCCWWWWWWWWWWWWWWAASSSSSSSKK........",
    ".......KAACCCCCCCCCCACCCWWWWWWWWWWWAAASSSSSSSKCAK.......",
    ".......KKAAACCCCCCCCCACCWWWWWWWWWWAASSSSSSSSKSAAK.......",
    "......KACKAAAAAAAAAAAAAAAWWWWWWWAAASSSSSSSSKCSAABK......",
    "......KACCKAAAAAAAAAAAAAAAWWWWAAASSSSSSSSSKAASAABK......",
    "......KACCCKSAAAAAAAAAAAAAAWAASSSSSSSSSSSKAASAABBK......",
    ".....KBAACCCKKSSAAAAAAAAAAAAAASSSSSSSSSKKAAASABBK.......",
    ".....KBBAACCCCKKSSSSSSSSSSSSSSSSSSSSSKKBSBBBSBBK........",
    ".....KBBAAAACCCCKKSSSSSSSSSSSSSSSSSKKBBBSBBBBBK.........",
    "......KBBBAAAAACCCKKKSSSSSSSSSSSKKKKKBBBBBBKKK..........",
    "......KBBBBAAAAAAAASAKKKKKKKKKKK.....KKKKKK.............",
    ".......KBBBBBBAAAASAAASABBK.............................",
    "........KKBBBBBBBBSBBBSBBK..............................",
    "..........KKBBBBBBSBBBBBK...............................",
    "............KKKBBBBBBKKK................................",
    "...............KKKKKK..................................."
  ] };
  const mitts = { x: -4, y: 26, rows: [
    "................................................KKKKKKK.......",
    "..............................................KKWWWWWWWKK.....",
    ".......KKKKKKK...............................KWWWWWWWWWWCK....",
    ".....KKWWWWWWWKK............................KWWWWWWWWWWWWCK...",
    "....KWWWWWWWWWWCK..........................KWWWWWWWWWWWWWCCK..",
    "...KWWWWWWWWWWWWCK......................KKKWWWWWWWWWWWWWWCCAK.",
    "..KWWWWWWWWWWWWWCCK...................KKdndddWWWWWWWWWWWWCCAK.",
    ".KWWWWWWWWWWWWWWCCAKKK..............KKnnnnnndddWWWWWWWWWWCCASK",
    ".KWWWWWWWWWWWWWWCdndddKK...........KdnnnnnnnddddZWWWWWWWCCCAAK",
    "KWWWWWWWWWWWWWWnnnnnndddKK........KdnnnnnnnndddddZWWWWWWCCCASK",
    "KWWWWWWWWWWWWdnnnnnnnddddZK.......KnnnnnnnnndddddZWWWWWCCCAASK",
    "KWWWWWWWWWWWdnnnnnnnndddddZK.....KdnnnnnnnnddddddZQWWWCCCCAASK",
    "KWWWWWWWWWWWnnnnnnnnndddddZK.....KddnnnQnndddddddZQWWCCCCAASSK",
    "KWWWWWWWWWWdnnnnnnnnddddddZQK....KdddddQdddQddddZZQCCCCCAAASSK",
    "KCWWWWWWWWWddnnnnnndddQdddZQK....KdddddQdddQddddZZQCCCCAAASSK.",
    "KAAWWWWWWWCdddddddQdddQddZZQK....KdddddQdddQdddZZQQCCAAAASSSK.",
    "KAAAACCCCCCdddddddQdddQddZZQK.....KddddQdddQdZZZQQCAAAAAAASK..",
    ".KAAAAACCCCdddddddQdddQdZZQQK.....KZdddQdddQZZZQQQAAAAAAASK...",
    ".KAAAAAAACAAddddddQdddQZZQQK.......KZZZZZZZZZZQQQAAAAAAASK....",
    ".KAAAAAAAAAAZdddddQddZQZQQQK........KKZZZZZQQQQKSAAAAAAKK.....",
    "..KAAAAAAAAAAZZZZZZZZZZQQQK...........KKQQQQQKK.KKAAAKK.......",
    "..KAKKKSAAAAAAKZZZZZQQQQKK..............KKKKK.....KAK.........",
    "...K...KKAAAKK.KKQQQQQKK...........................K..........",
    ".........KAK.....KKKKK........................................",
    "..........K..................................................."
  ] };
  const snowball = { x: 18, y: 28, rows: [
    ".......BBBBBBB.......",
    ".....BBWWWWWWCBB.....",
    "....BWWWWWWWWWCAB....",
    "...BWWWWWWWWWWWCAB...",
    "..BWWWWWWWWWWWWWCAB..",
    ".BWWWWWWWWWWWWWWCASB.",
    ".BWWWWWWWWWWWWWWWASB.",
    ".BWWWWWWWWWWWWWWWAAB.",
    "BWWWWWWWWWWWWWWWWASBB",
    "BWWWWWWWWWWWWWWWWASBB",
    "BCWWWWWWWWWWWWWWWASBB",
    "BCWWWWWWCWWWCWWWASSBB",
    "BCCWWWWWWWCWWWWWASBBB",
    ".BCCWWWCCWWWWWWASSBB.",
    ".BACCWWWWWWWWWASSBBB.",
    ".BSAACCWWWWWAASSBBBB.",
    "..BSAAAAAAAASSSBBBB..",
    "...BSSSASSSSSBBBBB...",
    "....BBSSSSSBBBBBB....",
    ".....BBBBBBBBBBB.....",
    ".......BBBBBBB......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
    const t = frame % 44;
    const age=(t+9)%44;
    const lift=Math.round(Math.max(0,(age-4)*(24-age)/3.3));
    const paws=Math.round(Math.min(1,Math.max(0,Math.min(8-age,age-1)/3,Math.min(age-20,27-age)/4))*6);
    paint(snowman);
    paint(mitts,0,-paws);
    paint(snowball,0,1-Math.round(lift*1.2));
    if(age>=24 && age<32){
      const k=age-24;
      for(let j=-2;j<=2;j++) disc("C",28+j*(4+k),39-Math.round(k*(7-k)*(j%2?0.8:0.45)),2);
    }
    return canvas;
  };
})();
return snowyeti_iso;
},
function(){
const whaleshark_iso = (() => {
  // 水玉ジンベエザメ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    q: "#363047", b: "#2a56ae", a: "#202e63", c: "#258ee8"
  };
  const tail = { x: -1, y: -4, rows: [
    ".K..........................",
    "KaK.........................",
    "KaaKK.......................",
    "KaaaaK......................",
    ".KaaaaK.....................",
    ".KabaaaK....................",
    ".KabbaaaK...................",
    ".KabbbaaK...................",
    "..KabbbaaK..................",
    "..KabbbaaK..................",
    "..KabbbbaaK.................",
    "..KabbbbbaK.................",
    "...KabcbbbaK................",
    "...KabccbbaK................",
    "...KabbccbbaK...............",
    "...KaabcccbaaK..............",
    "....KabcccbbaaK.............",
    "....KaaccccbaaaK............",
    "....KaabccccbaaK............",
    ".....KaaccccbaaaKK..........",
    ".....KaaccccbbaaaaKK........",
    ".....KaaccccbbbbaaaaKKK.....",
    "......KabcccbbbbbbaaaaaKK...",
    "......KabCccbbbbbbbbaaaaaKK.",
    "......KaCCCcbbbbbbbbbbaaaaaK",
    "......KabCccbbbbbbbbbbbaaaaK",
    ".....KaabcccbbbbbbbbbaaaaaaK",
    ".....KaaccccbbbbbbaaaaaaaaaK",
    ".....KaacccbbbbaaaaaaaaaaaK.",
    ".....KaacccbbbaaaaaaaaaaaaK.",
    "....KaabcccbbaaaaaaaaaaaaaK.",
    "....KaacccbbbaaaaaaaKKKKKK..",
    "....KabcccbbaaKKKKKK........",
    "...KaabccbbbaK..............",
    "...KaabccbbaaK..............",
    "...KabccbbbaK...............",
    "..KaabccbbaaK...............",
    "..KaabcbbbaK................",
    "..KabbbbbaaK................",
    "..KabbbaaaK.................",
    ".KabbbaaKK..................",
    ".KabaaaK....................",
    ".KaaaKK.....................",
    "KaaaK.......................",
    "KaKK........................",
    ".K.........................."
  ] };
  const upper = { x: 9, y: 2, rows: [
    "...............K.......................................",
    "..............KaK......................................",
    "..............KaaKK....................................",
    "..............KaaaaK...................................",
    ".............KaabaaaK..................................",
    ".............KaabbaaaK.................................",
    ".............KaabbbaaaK................................",
    ".............KabbbbbaaK................................",
    ".............KabbbbbbaaK.............KK................",
    ".............KabbbbbbaaK...........KKaaK...............",
    "............KaabbbbbbbaaK.......KKKaaaaK...............",
    "............KabbbbbbbbbaKKKKKKKKaaaaaaK................",
    "...........KKabbbbbbbbbbaaaaaaaaaabbbaK................",
    "........KKKaaabbbbbbbbbbaaaaabbbbbbbaK.................",
    ".KKKKKKKaabbbabbbbbbbbbbaabbbbbbbbbaaKK................",
    "KaaaaabbbbccabbbbbbbbbbbaaaaaabbbbaaaaaKKK.............",
    "KaabbbbcccccabbbbbCbbbbabbbcaaaaaaCcbbaaaaKK...........",
    ".KabbbbbCcccabbbbCCCbbbbbbbbbcaaaCCCccbbbaaaKK.........",
    ".KaabbbCCCcccccccbCbbbbWWWbbbbbbccCcccccCbbaaaK........",
    ".KaabbbbCbcccccbbbbbbbbWWWbbbbbbbbcccccCCCbbbaaK.......",
    ".KaabbbbbbbccCcccbbbbbbWWWbbbbCbbbbbccccCcccbbbaK......",
    "..KaabbbbbbbCCCcccccbbbbbbbbbCCCbbcccccccccccbbbaK.....",
    "..KaaabbbbbbbCcccWWWcccbbbbbbbCbcccWWWccccccccbbbaK....",
    "...KaaaAbbbbbbcccWWWccccccbbbccccccWWWccccccccbbbbaK...",
    "....KKaaAbbbbbbccWWWccWWWccccccccccWWWccccCccccbbbbaK..",
    "......KKaAbbbbbbccccccWWWccccccccccccccccCCCccccbbKKaK.",
    "........KaaAbbbbbbbccaWWWccccCccccccccccccCcccCcbKWKKaK",
    ".........KKaAbbbbbbbbacaccccCCCccccccccccccccCCCcKKKKaK",
    "...........KKAAbbbbbabbacacccCccccWWWcccccccccCcbbbbbbK",
    ".............KAAAbbbababbaccccccccWWWcccccccccbbbbbbbbK",
    "..............KAAAAabbababbcccKKKcWWWccccCccbbbbbbbbbbK",
    "...............KAAAAAabbabbbbKKWWKccccccCCCbbbbbbbbbbbK",
    "................KKAAAAAabbbbbKKWWKcccccccCbbbbbbbbbbAbK",
    "..................KAAAAAAbbbbKKKKKbbcccbbbbbbbbbbbCAbaK",
    "...................KAAAAAAbbbbKKKbbbbbbbbbbbbbbbCCbaaaK",
    "....................KAAAAAAbbbbbbbbbbbbbbbbbbbbCbbaaaK.",
    ".....................KKAAAAAAbbbbbbbbbbbbbbbbCCbAaaKK..",
    ".......................KAAAAAAbbbbbbbbbbbbbCCbAAAaK....",
    "........................KAAAAAAbbbbbbbbAACCbbAAAaK.....",
    ".........................KKAAAAAAbAAAAACCbbAAAAKK......",
    "...........................KAAAAAAAAAAAAAAAAAaK........",
    "............................KKaAAAAAAAAAAAAaKK.........",
    "..............................KKKKKKKAAAAKKK...........",
    ".....................................KKKK.............."
  ] };
  const jaw = { x: 33, y: 29, rows: [
    ".........................KKK....",
    ".....................KKKKqqqK...",
    ".................KKKKqqqqqqqqK..",
    ".............KKKKqqqqqqqqqqqqK..",
    ".........KKKKqqqqqqqqqqqqqqqqqK.",
    ".....KKKKqqqqqqqqqqqqqqqqqqqqqK.",
    "..KKKqqqqqqqqqqqqqqqqqqqqqqqqqK.",
    ".KqqqqqqqqqqqqqqqqqqqqqqqqqqqqAK",
    ".KqqqqqqqqqqqqqqqqqqqqqqqqqqqAAK",
    ".KqqqqqqqqqqqqqqqqqqqqqqqqqqqAAK",
    "KAqqqqqqqqqqqqqqqqqqqqqqqqqqCAAK",
    "KAAAqqqqqqqqqqqqqqqqqqqqqqCCCAAK",
    "KqACCAqqqqqqqqqqqqqqqqqqCCCCAAAK",
    ".KAACCCAqqqqqqqqqqqqqqCCCCCCAAK.",
    ".KAAAACCCAqqqqqqqqqqCCCCCCAAKK..",
    "..KAAAACCCCAqqqqCCCCCCCCAAAK....",
    "...KAAAACCCCCCCCCCCCCAAAAKK.....",
    "....KqAAAACCCCCCCCCAAAAKK.......",
    ".....KqAAAAAAAAAAAAAAKK.........",
    "......KKKqqqAAAAAAKKK...........",
    ".........KKKKKKKKK.............."
  ] };
  const flipper = { x: 17, y: 31, rows: [
    "..............KK...........",
    ".............KaaKK.........",
    "............KaabaaKK.......",
    "............KabbbbaaKK.....",
    "...........KaabbbbbbaaKK...",
    "...........KaccbbbbbbbaaKK.",
    "..........KaabbccbbbbbbbaaK",
    "..........KabbbbbcccbbbaaK.",
    ".........KaabbbbbbbbccaaaK.",
    "........KaabbbCCbbbbbbaaK..",
    "........KabbbbCCbbbbbaaK...",
    ".......KabbbbbbbbbbbaaaK...",
    ".......KabbbbbbbbbbaaaK....",
    "......KabbbbbbbbbaaaaK.....",
    ".....KabbCCbbbbaaaaKK......",
    "....KabbbCCbbaaaaaK........",
    "...KaabbbbaaaaaaaK.........",
    "...KabbbaaaaaaaKK..........",
    "..KabbaaaaaaKKK............",
    ".KaaaaaaKKKK...............",
    "KaaaKKKK...................",
    ".KKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 19, 1, 1);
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
    const phase=t*Math.PI/20;
    const y=Math.round(2*Math.sin(phase));
    turn(tail,15,22,0.23*Math.sin(phase*2)*180/Math.PI,0,y,true);
    turn(jaw,36,37,0.2*Math.max(0,Math.sin(phase))*180/Math.PI,0,y,true);
    paint(upper,0,y);
    turn(flipper,35,36,0.19*Math.sin(phase*2-1)*180/Math.PI,-3,y+1,true);
    return canvas;
  };
})();
return whaleshark_iso;
},
function(){
const boomstick_iso = (() => {
  // 魔導大砲　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", h: "#512531", T: "#ea9647",
    d: "#64ceff", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const truck = { x: -1, y: 21, rows: [
    "....................................KKKKKKK..........",
    ".................................KKKBBBBBBDKKK.......",
    "................................KBBBBBBBBBBBDDK......",
    "...............................KBBBTTTTTTTTBBBDK.....",
    "..............................KBBTTTTHHHTTTTTBBDK....",
    "..................KKKKKKKKKKKKBKOOTHHHHHHOTOTTBBDK...",
    ".................KHHHHHHHHHHHKKOKKTOHHHHHTOOTTTBBDK..",
    "................KHHHHHHHHHHHHHOOOOKKHHHHOTOHHTTBBDDK.",
    "...............KHHHHHHHHHHHHHHHOOOOOKKYYGOOHHHTTBBDK.",
    "..............KHHHHHHHHHHHHHHHHHOOOOOOKKGGOHHHHTHBDK.",
    ".............KHHHHHHHHHHHHHHHHHHHOOOOOOOKKOHHHHTHBDDK",
    "...........KKHHHHHHHHHHHHHHHHHHOOOOOOOOOOOKKHHHTTBDDK",
    "..........KHHHHHHHHHHHHHHHHHHOOOOOOOOOOOOOOOKKTTTBDDK",
    ".........KHHHHHHHHHHHHHHHHHOOOOOOOOOOOOOOOOOOOKKOBDDK",
    "........KHHHHHHHHHHHHHHHHGOOOOOOOOOOOOOOOOOOOOOTKBDDK",
    ".......KHHHHHHHHHHHHHHHHHJGGOOOOOOOOOOOOOOOGGTTJKBDDK",
    "......KHHHHHHHHHHHHHHHHHHJJJGGOOOOOOOOOOOGGOOJJJKBDDK",
    ".....KHHHHHHHHHHHHHHHHHHHJJJJJGGOOOOOOOGGOOOOJJJKBDDK",
    "....KHHHHHHHHHHHHHHHHHHHHJJJJJJJGGOOOGGOOOOOOJJJKDDK.",
    "...KKOHHHHHHHHHHHHHHHHHHHJJJJJJJJJGGGOOOOOOOOJJJKDDK.",
    ".KKOOOOOHHHHHHHHHHHHHHHHHJJJJJJJJJJOOOOOOOOOOJJJKDK..",
    "KTOOOOOOOOHHHHHHHHHHHHHHHHJJJJJJJJJOOOOOOOOOOJJhKDK..",
    "KHTTOOOOOOOOHHHHHHHHHHHHHHHHJJJJJJJOOOOOOOOHHhhhKK...",
    "KHHTTTOOOOOOOOHHHHHHHHHHTTHHHHJJJJJOOOOOOHHHHhhKK....",
    "KHHHHTTTOOOOOOOOHHHHHHTTOOOTHHHHJJJOOOOHHHHhhKKK.....",
    "KHHHHHHTTTOOOOOOOOHHTTOOOTTJJJHHHHJOOHHHHhhKKDK......",
    "KHHHHJHHHTTTOOOOOOTTOOOTTJJJJJJJHHHHHHHhhKKDKK.......",
    "KHHHHHJJHHHTTTOOTTOOOTTJJJJJJJJJJJHHHhhKKDKK.........",
    "KhHHHHHHJJHHHTTTOOOTTJJJJJJJJJJJJhhhhKKKKK...........",
    "KhhhHHHHHHJJHHHHTTTJJJJJJJJJJJJhhhhKK................",
    ".KhhhhHHHHHHJJHHHJJJJJJJJJJJJhhhhKK..................",
    "..KKhhhhHHHHHHJJJOJJJJJJJJJhhhhKK....................",
    "....KKhhhhHHHHHHHOJJJJJJJhhhhKK......................",
    "......KKhhhhHHHHHOJJJJJhhhhKK........................",
    "........KKhhhhHHHOJJJhhhhKK..........................",
    "..........KKhhhhHOJhhhhKK............................",
    "............KKhhhhhhhKK..............................",
    "..............KKhhhKK................................",
    "................KKK.................................."
  ] };
  const cannon = { x: -4, y: -4, rows: [
    ".........................................KKKKKKKK...........",
    ".......................................KKGGGGGGGGK..........",
    ".....................................KKGGGYYGGGGGGKK........",
    "...................................KKOGGYYDDDDDDGGGGK.......",
    ".................................KKOOOYYDDDaBBaaaDGGGK......",
    "...............................KKOOOOYGDDBBBaaaaaaaGGGK.....",
    "..............................KOOOOOOYGDDBaaaaaaaaaaGGGK....",
    ".............................KOOOOOOYGDDaBaaQQQQQQQaaGGK....",
    ".............................KOOOOGYGGDDaBaQQQQQQQQQaaGGK...",
    "...........................KKOOOGGGGGGDDaBQQQQQQQQQQQQaGGK..",
    ".........................KKDOOGGGGGGGDDaaaQQQQQQQQQQQQaGGK..",
    ".......................KKDDDGGGGGGGGGDDaaaQQQQQQQQQQQQQaGGK.",
    ".....................KKDDDDDGGGGGGYYGDDaaQQQQQQQQQQQQQQQGGK.",
    "...................KKDDDDDBBGGGGYYYYGDDaaQQQQQQQQQQQQQQQaGK.",
    ".............KKKKKKDDDDDBBBBGGSYYYYGHGDaaQQQQQQQQQQQQQQQQGGK",
    "...........KKOOOODDDDDBBBBBBSSYYYYYGHGDDaaQQQQQQQQQQQQQQQGGK",
    ".........KKOOOODDDDDBBBBBBSSYYYYYYYYGGDDaaQQQQQQQQQQQQQQQaGK",
    "........KOOOODDDDDBBBBBBSSBBYYYYYYYYGHDDaaQQQQQQQQQQQQQQQaGK",
    ".......KOOOOODDDBBBBBBSSBBBSYYYYYYYGGGGDDaQQQQQQQQQQQQQQQQGK",
    "......KOOOOODDBGBBBBBSBBBSSSYYYYYGGGGGHDDaaQQQQQQQQQQQQQQQGK",
    ".....KKOOOOGBOYGBBBBBBBSSSSSYYYGGGGGGGHGDDaQQQQQQQQQQQQQQQGK",
    "....KDOOGGGBBOYBBBBBBSSSSSSSBGGGGGGGGGGHDDaaQQQQQQQQQQQQQGHK",
    "...KDOGGGGGBOYGBBBBSSSSSSSBBBGGGGGGGGGGHGDDaaQQQQQQQQQQQQGHK",
    "...KDGGGGGGBOYBBBSSSSSSSBBBBBGGGGGGGGGGGHGDDaQQQQQQQQQQQQGHK",
    "..KDBGGGGGYBOYBSSSSSSSBBBBBBBBGGGGGGGGGGGHGDDaaQQQQQQQQQGHHK",
    "..KBBGGGYYYOYGSSSSSSBBBBBBBBBBGGGGGGGGGGGGHGDDaaQQQQQQQDGHK.",
    ".KBBBGYYYYYOYGSSSSBBBBBBBBBBBDDGGGGGGGGOOOGHHDDDaaaaaaDGHK..",
    ".KBBBYYYYYYOYGSSBBBBBBBBBBBDDDDDGGGGGOOOOOOGHHGDDDDDDGHHHK..",
    ".KBBBYYYYYYSYSGBBBBBBBBBBDDDDDDDDGGOOOOOOOOOGHHHHHHHHHHHK...",
    ".KBBBYYYYYYYYBGBBBBBBBBDDDDDDDDDDOOOOOOOOOOOOOOHHHHHHHHK....",
    ".KBSSYYYYYYGOBGBBBBBBDDDDDDDDDDDDDOOOOOOOOOOOHHHHHHHHKK.....",
    ".KSSSYYYYGGGOBGBBBBDDDDDDDDDDDDDDDDDOOOOOOOHHHHHHHHKK.......",
    ".KSSSYYGGGGGGOGBBDDDDDDDDDDDDDDDDDDDDOOOOHHHHHHHHKK.........",
    "KSSSBBGGGGGGGOBGDDDDDDDDDDDDDDDDDDDDDDqHHHHHHHHKK...........",
    "KSSBBBGGGGGGGGOGDDDDDDDDDDDDDDDDDDDDqqqqqKKKKKK.............",
    "KSSBBBGGGGGGGGODGDDDDDDDDDDDDDDDDDqqqqqKK...................",
    "KBSBBBBGGGGGGGGOGDDDDDDDDDDDDDDDqqqqqKK.....................",
    "KBBBBBBGGGGGGGGODGDDDDDDDDDDDDqqqqqKK.......................",
    ".KBBBDDDGGGGGGGGOGDDDDDDDDDDqqqqqKK.........................",
    "..KDDDDDDGGGGOOOOODDDDDDDDqqqqqKK...........................",
    "...KKDDDDDGOOOOOOOOODDDDqqqqqHK.............................",
    "....KDDDDDOOOOOOOOOOOOOqqqqHHHK.............................",
    ".....KDDDDDOOOOOOOOOOOHHHHHHHK..............................",
    "......KqDDDDDOOOOOOHHHHHHHHKK...............................",
    ".......KqDDDDDOOOHHHHHHHHKK.................................",
    "........KqqDDDqqHHHHHHHKK...................................",
    ".........KKKqqqqqKKKKKK.....................................",
    "............KKKKK..........................................."
  ] };
  const wheel = { x: -13, y: -14, rows: [
    "..........KKKKKKK..........",
    ".......KKKBBBBBBDKKK.......",
    "......KBBBBBBBBBBBDDK......",
    ".....KBBBTTTTTTTTBBBDK.....",
    "....KBBTTTTHHHTTTTTBBDK....",
    "...KBBOOTHHHHHHOTOTTBBDK...",
    "..KBBTTOTOHHHHHTOOTTTBBDK..",
    ".KBBTTHOOTHHHHOTOHHTTBBDDK.",
    ".KBHTHHHOYYYYYGOOHHHTTBBDK.",
    "KBBTTHHHYYYYYYGGOHHHHTHBDK.",
    "KBHTHHHHYYYAASGGOHHHHTHBDDK",
    "KBHTHHHYYYWWAASGOOHHHTTBDDK",
    "KBTTTTTYYAAAASSBOOTTTTTBDDK",
    "KBOOOOOGYSAASSBDOHOOOOOBDDK",
    "KBTOOOOGGSSSSBBDOHOOOOTBDDK",
    "KBTTHHHGGGBBBBDOHHHHHTHBDDK",
    "KBHTHHHHOGGDDDOHHHHHHTHBDDK",
    "KBHTHHHHOOOOOOHHHHHHTTHBDDK",
    "KBHTTHHHHHHHHHHHTHHHTHHDDK.",
    ".KHHTTHHOTOHHHHOTOHTTHBDDK.",
    ".KBHTTTHTOOHHHHOOTTTHHDDK..",
    ".KDBHTTOOOHHHHHHOOOHHDDDK..",
    "..KDHHTTOTTHHHTTTOHHDDDK...",
    "...KDHHHTTTTTTTTHHHDDDK....",
    "....KDDHHHHHHHHHHBDDDK.....",
    ".....KDDDHHHHHHDDDDDK......",
    "......KDDDDDDDDDDDKK.......",
    ".......KKKDDDDDDKK.........",
    "..........KKKKKK..........."
  ] };
  const orb = { x: 36, y: 3, rows: [
    "......QQQQQ......",
    "....QQddcccQQ....",
    "...QdddnnncccQ...",
    "..QddnnnnnnnccQ..",
    ".QcdnnWWWWWnncbQ.",
    ".QddnnWWWWWnncbQ.",
    "QcdnnWWWWWWWnnbaQ",
    "QccnnWWWWWWWnnbaQ",
    "QccnnWWWWWWWnnbaQ",
    "QcccnnWWWWWnnbbaQ",
    "QcccnnWWWWWnnbaaQ",
    ".QcccnnnnnnnbbaQ.",
    ".QbccccnnnbbbaaQ.",
    "..QbbcbbbbbaaaQ..",
    "...QbbbbbaaaaQ...",
    "....QQaaaaaQQ....",
    "......QQQQQ......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 16, 1, 1);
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
    const t = frame % 36;
    const age=(t+16)%36;
    const recoil=[0,2,4,4,3,2,1,1][age-12]||0;
    paint(truck);
    paint(cannon,-recoil,Math.round(recoil/2));
    paint(wheel,17,40);
    if(age>4 && age<=12) disc("d",44,11,Math.ceil((age-4)/2));
    if(age>=12 && age<18){
      const k=age-12;
      paint(orb,k*2,-Math.round(k*1.4));
      star(45-recoil,10+Math.round(recoil/2),6-k,"n");
    }
    return canvas;
  };
})();
return boomstick_iso;
},
function(){
const avocado_iso = (() => {
  // アボカドの半身　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff28a", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const fruit = { x: -5, y: 4, rows: [
    ".......................................KKKKKKKKKKK.......",
    "....................................KKKVVVVUUUVVVVKK.....",
    "..................................KKVVVUUUUUUUUUUUVVK....",
    "................................KKVVUUUUULLFFFLLUUUVVK...",
    ".............................KKKVVUUULLLLFFLLLFFFLUUUVK..",
    "...........................KKVVVUUULLLLLLYYYYYYYLLLUUVVK.",
    "........................KKKVVUUUULLLLLYYYYYYYYYYYLLLUUVK.",
    "......................KKVVUUULLLLLLLYYYYYYYIIIYYYYLLLUVVK",
    "...................KKKVVUUULLLLLLYFFFFFFFIIIIIIYYYLLLUUVK",
    ".................KKVVVUUULLLLLLFFFFFFFFFFFIIIIIYYYYLLUUVK",
    "..............KKKVVUUUUULLLLFFFFFFFFFFFFFFFIIIIYYYLLLUUVK",
    "............KKVVVUUUULLLLLFFFFFFFFFFFFFFFFFFIIIYYYLLLUVVK",
    "..........KKVVUUUUULLLLLYFFFFFFFFFFFFFFFFFFFIIYYYYLLUUVUK",
    ".........KVVUUULLLLLLYYFFFFFFFFFFFFFFFFFFFFFIYYYYLLLUVVUK",
    ".......KKVVUULLLLLLYYYFFFFFFFFFFFFFFFFFFFFFFYYYYLLLUUVUUK",
    "......KVVUUULLLLLLYYYFFTTTFFFFFFFFFFFFFFFFFFYYYLLLUUVVUNK",
    ".....KVVUULLLLYLYYTTTTTTTTTTTTFFFFFFFFFFFFFYYYYLLUUUVUUNK",
    "....KVUUULLLYLLYTTTTTTTTTTTTTTTTFFFFFFFFFFFYYYLLLUUVUUNNK",
    "...KVUUULLLYLYYTTTTTTTTTTTTTTTTTTFFFFFFFFFYYYYLLUUVUUUNNK",
    "..KVVUULLLLLYTTTTTTOOOOOOOOOTTTTTTFFFFFFFFYYYLLLUUVUUNNVK",
    "..KVUULLLLYYTTTTOOOOOOOOOOOOOOTTTTTFFFFFFYYYLLLUUVUUNNNVK",
    ".KVUULLLLYYTTTTOOOOOOOOOOOOOOOOTTTTFFFFFYYYLLLUUVVUNNNVVK",
    ".KVUULLYLYYTTTOOOOOOOOOOOOOOOOOOTTTTFFFYYYYLLLUVVUUNNNVK.",
    "KVUULLLLYYTTTOOOOOOOOJJJJJJJJOOOTTTTFFYYYYLLLUUVUUNNNVVK.",
    "KVUULLLYYYTTOOOOOOOJJJJJJJJJJJOOOTTTFIYYYLLLUUVUUUNNVVK..",
    "KVUULLLYYTTOOOOOOJJJJJJJJJJJJJJOOTTTIYYYYLLUUVVUUNNVVVK..",
    "KVUULLYYYTTOOOOOJJJJJJJJJJJJJJJJOTTTIYYYLLLUUVUUNNNVVK...",
    "KVUULLYYYTOOOOOJJJJJJJJJJJJJJJJJOTTTYYYLLLUUVUUNNNVVK....",
    "KVUULLYYYTOOOOJJJJJJJJJJJJJJJJJJTTTYYYYLLLUUVUUNNNVK.....",
    "KVUULLYYYTOOOJJJJJJJJJJJJJJJJJJJTTTYYYLLLUUVUUNNNVVK.....",
    "KVUULLYYYTOOOJJJJJJJJJJJJJJJJJJTTTYYYLLLUUVUUNNNVVK......",
    "KVUULLLYYYTOOJJJJJJJJJJJJJJJJJTTTTYYYLLUUVVUUNNVVVK......",
    "KUVUULLYYYTOOJJJJJJJJJJJJJJJJTTTTYYYLLLUUVUUNNNVVK.......",
    "KUVUULLLYYYTOOJJJJJJJJJJJJJJTTTTYYYLLLUUVUUNNNVVK........",
    "KUUVUULLLYYYTOOJJJJJJJJJJJOTTTYYYYLLLUUVUUUNNVVK.........",
    "KNUVVUULLLYYYTTOJJJJJJJJTTTTTYYYYLLLUUVVNUNNNVVK.........",
    "KNUUVUUULLLYYYYTTTTTTTTTTTTYYYYYLLLUUUVNUNNNVVK..........",
    "KNNUUVUUULLLYYYYYYYTTTYYYYYYYYYLLLUUUNNUNNNVVK...........",
    "KNNUUUVVUULLLLLYYYYYYYYYYYYYLLLLLUUVNUUUNNNVVK...........",
    "KVNNUUUVVUUULLLLLLYYYYYYYLLLLLLUUUVNUUUNNNVVK............",
    "KVNNNUUUUVVUUULLLLLLLLLLLLLLLUUUVNNUUUNNNVVK.............",
    "KVVNNNUUUUUVVUUUUULLLLLLLUUUUUVVNUUUUNNNVVVK.............",
    ".KVNNNNUUUUUUVVVUUUUUUUUUUUVVVUUUUUUNNNNVVK..............",
    ".KVVNNNNNUUUUUUUUVVVVVVVVVUUUUUUUUNNNNNVVK...............",
    "..KVVNNNNNNUUVNUUUUUUUUUUUUUUUUUNNNNNNVVK................",
    "..KVVVNNNNNNNNUUUUVVUUUUUUUUUUNNNNNNNVVVK................",
    "...KVVVNNNNNNNNVNNUUUUUUUUNNNNNNNNNNVVVK.................",
    "....KVVVVNNNNNNNNNNNNNNNNNNNNNNNNNVVVVK..................",
    ".....KVVVVVNNNNNNNNNNNNNNNNNNNNNVVVVVK...................",
    "......KVVVVVVNNNNNNNNNNNNNNNNNVVVVVVK....................",
    ".......KKVVVVVVVVNNNNNNNNNVVVVVVVVKK.....................",
    ".........KKVVVVVVVVVVVVVVVVVVVVVKK.......................",
    "...........KKVVVVVVVVVVVVVVVVVKK.........................",
    ".............KKKKVVVVVVVVVKKKK...........................",
    ".................KKKKKKKKK..............................."
  ] };
  const stone = { x: 4, y: 15, rows: [
    ".........HHHHHHHHH.........",
    ".......HHOOOOOOOOOHH.......",
    ".....HHOTTTTTTTOOOOOHH.....",
    "....HOTTTTTTTTTTTOOOOJH....",
    "...HOTTTTIITTTTTTOOOOOJH...",
    "..HOTTTIIIITTTTTTOOOOOJHH..",
    "..HOTTIIIIITTTTTTOOOOOJJH..",
    ".HOOTTIIIITTTTTTTOOOOOJJHH.",
    ".HOOTTIITTTTTTTTOOOOOOJJHH.",
    "HOOOTTTTTTTTTTTTOOOOOOJJHHH",
    "HOOOTTTTTTTTTTOOOOOOOJJJHHH",
    "HOOOTTTTTTTTTOOOOOOOOJJJHHH",
    "HOOOOOTTTTTOOOOOOOOOJJJHHHH",
    "HOOOOOOOOOOOOOOJOOOOJJJHHHH",
    "HOOOOOOOOOOOOOOOJJOJJJHHHHH",
    "HJOOOOOOOOOOOOOOOOJJJHHHHHH",
    ".HOOOOOOOOOOOOOOJJJJHHHHHH.",
    ".HJOOOOOOOOOOOJJJJJHHHHHHH.",
    "..HJJOOOOOOOJJJJJJHHHHHHH..",
    "..HHJJJHHJJJJJJJHHHHHHHHH..",
    "...HHJJJJHHJJJHHHHHHHHHH...",
    "....HHHHHHHHHHHHHHHHHHH....",
    ".....HHHHHHHHHHHHHHHHH.....",
    ".......HHHHHHHHHHHHH.......",
    ".........HHHHHHHHH........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    paint(fruit);
    const k=t-6;
    const height=Math.max(0,Math.round(k*(20-k)/6));
    const spin=Math.min(1,Math.max(0,k/20))*Math.PI*2;
    turn(stone,17,27,spin*180/Math.PI,Math.round(5*Math.sin(spin/2)),-height);
    return canvas;
  };
})();
return avocado_iso;
},
function(){
const treehouse_iso = (() => {
  // 木の上の秘密基地　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", o: "#ff6b22", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", F: "#fff2ce",
    J: "#aa5128", j: "#482333"
  };
  const oak = { x: -6, y: -5, rows: [
    "............................KKKKK......................................",
    ".........................KKKVVVVVKKK...................................",
    ".......................KKVVVUUUUUVVVKK.................................",
    "......................KVVLLLLLLUUUUUVVK................................",
    ".................KKKKKVLLLLLLULLUUUUUUVK......KKKKK....................",
    "..............KKKVVVVVLLLLLLLUULLUUUUUUVK..KKKVVVVVKKK.................",
    "............KKVVVUUUVLLLLLLLLLUUUUUUUUUUVKKVVVUUUUUVVVKK...............",
    "...........KVVLLLLLVLLLLLLLLLLUUUUUUUUUUNVVLLULLLUUUUUVVK..............",
    "..........KVLLLLLLVULLLLLLLLLUUULLLLUUUUVLLLLLLULLUUUUUUVK.............",
    ".........KVLLLLLLLVULLLLLLLLLULLUUUUUUUVLLLLLLLUULLUUUUUUVK............",
    "........KVLLLLLLLLVULLLLLLLLLLUUUUUUUUVLLLLLLLLUUUUUUUUUUNVK...........",
    ".......KVLLLLLLLLVUUULLLLLUUUUUUUUUUUVLLLLLLLLLUUULLLLUUUUNVK..........",
    "......KVULLLLLLLLVUUUUUUUUUUUUUUUUUUUVLLLLLLLLLULLUUUUUUUUNVK..........",
    "......KVULLLLLLLLVUUUUUUUUUUUUULUUUUUVULLLLLLLLLUUUUUUVVVVVVVKK........",
    "......KVULLLLLLLLVUUUUUUUUUUNNNLUUUUVUULLLLLUUUUUUUVVVUUUUUUUVVKK......",
    ".....KVUUULLLLLUUVUUUUNNNNNNNUNUUUUUVUUUUUUUUUUUUVVLLLLULLLUUUUVVK.....",
    ".....KVUUUUUUUUUUUVUUUUNNNNNNNUUUUUUVUUUUUUUUUUNVLLLLLLLUULUUUUUNVK....",
    ".....KVUUVVVVVVVUUVUUUUUUUUUUUUUUUUUVUUUUUUUUNNNVLLLLLLLUULUUUUUUNVK...",
    "....KKVVVUUUUUUUVVVNUUUUUUUUUUUUUUNNVUUUUNNNNNNVLLLLLLLLUUULLLLUUUVK...",
    "...KVVLLLLULLLUUUUVVNUUUUUUUUUUUNNNNNVUUUUUNNNUVLLLLLLLLULLUUUUUUUNVK..",
    "..KVLLLLLLLUULUUUUUNVNNUUUUUUUNNNNNNVVUUUUUUUUUVLLLLLLLLLUUUUUUUUUNVK..",
    "..KVLLLLLLLUULUUUUUUNVNNNNNNNNNNNNVVVVNUUUUUUUVUULLLLUUUUUUUUUUUUUNVVK.",
    ".KVLLLLLLLLUUULLLLUUUVVVNNNNNNNVVVVVVVVNUUUUUUKUUUUUUUUUUUUUUUUUUUNVVK.",
    ".KVLLLLLLLLULLUVVVVVUNVVVVVVVVVVVVVVVVKVNNNNKKHKUUUUUUUUNULUUUUUUUNVVK.",
    ".KVLLLLLLLLLVVKKUUUUVVVNNVVVVVVVVVVVKK.KVVKKHHHKVVNUUNNVVVVVVVVUUNNVVK.",
    "KVUULLLLUUVVUKHHKKKUUUUVVVVVVVVVVKKK..KKKKHHHHKUUUVVVVVLUUUUUUUVVNVVVK.",
    "KVUUUUUUVVLLLLKHHHHKKKUUUVVVKKKKK....KKKHHHHHHKLUUUUVVLLLLULLUUUUVVVK..",
    "KVUUUUUVULLLLLKHHHHHHHKKUUNVK.......KKHHHHHHHKULUUUUUNVLLLUULUUUUUVVK..",
    "KVUUNNVULLLLLLLKHHHHHHHHKKKNVK....KKHHHHHHHHJJKLUUUUUUNVLLUULLLLLUUVK..",
    "KVUUUUVLLLLLLLLKHHHHHHHHHHHKKK..KKHHHHHHHHJJHKUULLLLUUUVLUULLUUUUUUNVK.",
    ".KVUUVULLLLLLLLLKHHHHHHHHHHHHHKKHHHHHHHHJJHHKULLUUUUUUUNVLLUUUUUUUUUVK.",
    ".KVUVULLLLLLLLLLKHHHHHHHHHHHHHHHHHHHHHJJHHHHKLUUUUUUUUUNVUUUUUUUUUUUVVK",
    "..KVVULLLLLLLLLLUKHHHHHHHHHHHHHHHHHHHJHHHHHKUUUUUUUUUUUNVVNUUUUUUUUUVVK",
    "..KVUULLLLLLLLLLLUKHHHHHHHHHHHHHHHHHHJHHHHHKUUUUUUUUUUUNVVNNLUUUUUUNVVK",
    "..KVUUULLLLLLLUUUUKHHHHHHHHHHHHHHHHHJHHHHHHKUNULUUUUUUUNVVNNLUUUUUNNVVK",
    "..KVUUUUULLUUUUUUUUKHHHHHHHHHHHHHHHJHHHHHHKNNNNLUUUUUUNNVVUUUUUUUNNVVVK",
    "..KVUUUUUUUUUUUUUULKHHHHHHHHHHHHHHHJHHHHHHKNNUUUUUUUUNNVVVUUUUUNNNVVVK.",
    "..KVUUUUUUUUUUUUUNLUKHHHHHHHHHHHHHJHHHHHHKUUUUUUUUUNNNVVVUUUUUNNNVVVVK.",
    "..KVUUUUNUUUUNNNUUUUKHHHHHHHHHHHHJHHHHHHHKUUUUUUUUNNNVVVVUUUNNNNVVVVK..",
    "..KVUUUUUNNNNNNNNNUUUKHHHHHHHHHHJHHHHHHHKUUUUUUUNNNNVVVVNNNNNNVVVVVK...",
    "...KVUUUUUUNNNNNUUUUUKHHHHHHHHHHJHHHHHHHKUUUUNNNNNNVVVVVNNNNVVVVVVK....",
    "...KVUUUUUUUUUUUUUUUUUKHJJJJJJHJHHHHHHHHKNNNNNNNNVVVVVVVVVVVVVVVVK.....",
    "....KVUUUUUUUUUUUUUUNNKHJJJJJJHJJJJJHHHKVVVNNVVVVVVVVVKKVVVVVVVKK......",
    ".....KVNUUUUUUUUUUNNNNKHJJJJJJHJJJJJHHHKKVVVVVVVVVVVKK..KKKKKKK........",
    ".....KVNNNNUUUNNNNNNNNKHJJJJOOHJJJJJHHK..KKVVVVVVVKK...................",
    "......KVVNNNNNNNNNNNNVKHJOOOOHJJJJJHHHK....KKKKKKK.....................",
    ".......KVVVNNNNNNVVVVVKHJOOOOHJJJJJHHHK................................",
    "........KKVVVVVVVVVVVVKHJOOOOHJJJJJHHHK................................",
    "..........KKVVVVVVVVVVKHJOOOOHJJJJJHHHK................................",
    "............KKKVVVVVKKKHJOOOOHJJJJJHHK.................................",
    "...............KKKKK..KHHOOOOHJJJJJHHK.................................",
    "......................KHHOTOOHJJJJHHHK.................................",
    "......................KHHOTOOHJJJJHHHK.................................",
    "......................KHHOTOOJHJJJHHHK.................................",
    "......................KHHOTOOJHJJJHHHK.................................",
    "......................KHHOTOOJJHJJHHHK.................................",
    "......................KHOOTOOJJHJHHHHK.................................",
    "......................KHOOTOJJJHJHHHK..................................",
    "......................KHOOTJJJHJJHHHK..................................",
    ".....................KHHOTJJJJHJJJHHK..................................",
    "....................KHHOOTJJJJHJJJHHKK.................................",
    "...................KHHHOTJJJJHJJJJJHHHK................................",
    "...................KHJJJJJJJJHJJJJJHHHHK...............................",
    "..................KHJJJJHJJJJJHHHJJJHHHHKK.............................",
    ".................KHJJJHHHJJJJHHHHHHHHHHHHHK............................",
    "................KHJJHHHHHHJJJHHHHHHHHHHHHHHK...........................",
    "...............KHHHHHKKKKHJJHHHHKKKKKKKKKKK............................",
    "................KKKKK....KJHHHHK.......................................",
    ".........................KHHHKK........................................",
    "..........................KHK..........................................",
    "...........................K..........................................."
  ] };
  const hut = { x: 0, y: -5, rows: [
    "...............KK.......................................",
    "..............KooKKK....................................",
    ".............KoGGoooKKKK................................",
    ".............KGooGGGooooKKK.............................",
    "............KoGoooToGJGooooKKK..........................",
    "...........KoGoooTooJooGGGooooKKKK......................",
    "..........KoGoooTooJooooooGGJGooooKKK...................",
    "..........KGooooTooJoooooooJooGGGooooKK.................",
    ".........KoGoooTooJooooooooJoooooGJGoooK................",
    "........KoGoooTooJooooooooJooooooJooGGHHKK..............",
    ".......KoGoooTooJooooooooJoooooooJooooOHHHKK............",
    ".......KGooooToJooooooooJoooooooJooooOHOOHHHK...........",
    "......KoGoooTooJooooooooJooooooJooooHOHHHOOHHKK.........",
    ".....KoGoooTooJooooooGoJoooooooJooooOHHHHHHOHHHKK.......",
    "....KoGoooTooJooooooGoJoooooooJooooOHOHHHHHHOOHHHK......",
    "...KoGooooToJoooooooGoJooooooJooooOHHTOOHHHHHHOHHHKK....",
    "..KooGoooToJoooooooGoJoooooooJoooHOHOOOOJJHHHHHOOHHHKK..",
    ".KooGoooTooJooooooGoJoooooooJooooOHOOOJJOOOOHHHHHOOHHHK.",
    ".KHoooooooJooooooGooJooooooJooooOHOOJJOOOOOOOHHHHHHOHHHK",
    ".KHHHooooJoooooooGoJoooooooJoooHOHJJOOOOOOOHHOOOHHHHHHK.",
    ".KHHHHHoooooooooGoJoooooooJooooOHJOOOOOOOHHOOOHHjOHHHHK.",
    "..KKHHHHHooooooGoJoooooooJooooOHOOOOOOOHHOOOHHjjjOKKHK..",
    "....KKHHHHHooooooJoooooooJoooOHHOOOOOHHOOOHHjjYYjOK.K...",
    ".....KJJHHHHHoooJoooooooJooooOHOOOOHHOOOHHjjYYYYjHK.....",
    ".....KJJJOHHHHHooooooooJooooOHOOOHHOOOHHjjHHYYYYjOK.....",
    ".....KJJJJOOHHHHHooooooJoooOHHOHHOOOHHjjYYHHYYYYjOK.....",
    ".....KHHJJJJOOHHHHHoooJoooOHHHHOOOjjTjYYYYHHYYHHjOK.....",
    ".....KJJHHJJJJOOHHHHHoooooOHHOOOjjJjOjYYYYHHHHHHjHK.....",
    ".....KJJJOHHJJJJOOHHHHHooOHOOOjjJJJjOjYYYYHHHHYYjOK.....",
    ".....KJJJJOOHHJJJJOOHHHHHHHOjjJJJJJjHjYYHHHHYYYYjOK.....",
    ".....KHHJJJJOOHHJJJJOJHHHHjjOJJHJJJjTjHHHHHHYYYYjOK.....",
    ".....KJJHHJJJJOOHHJJJJJJHHjJOJJHJJJjOjHHYYHHYYYYjHK.....",
    ".....KJJJOHHJJJJOOHHJJJJJOjJOJJHJJJjOjYYYYHHYYjjTOK.....",
    ".....KJJJJOOHHJJJJOOHHJJJOjJOJJHJJJjHjYYYYHHjjTTOOK.....",
    ".....KHHJJJJOOHHJJJJOJHHJOjJOJJHJJJjTjYYYYjjTTOOOOK.....",
    ".....KJJHHJJJJOOHHJJJJJJHHjJOJJHJJGjOjYYjjTTOOOOHHK.....",
    "...KKOJJJOHHJJJJOOHHJJJJJOjJOJJHJGGjOjjjTTOOOOHHKK......",
    ".KKOOOOOJJOOHHJJJJOOHHJJJOjJOJJHJGJjHjTTOOOOHHKK........",
    "KTTOOOOOOOJJOOHHJJJJOJHHJOjJOJJHJJJjTTOOOOHHOOOKK..KK...",
    "KHHTTOOOOOOOJJOJHHJJJJJJHHjJOJJHJJJjOOOOHHOOOOOOOKKTTK..",
    "KHHHHTTOOOOOOJJJOOHHJJJJJOjJOJJHJJJjOOHHOOOOOOOOOTTKK...",
    "KHHHHHHTTOOJJOOOJJOOHHJJJOjJOJJHJJJjHHOOOOOOOOOTTOOOOKK.",
    "KjjHHHHHHTTOOOOOOOJJOJHHJOjJOJJHJJjjOOOOOOOOOTTOOOOOOOTK",
    "KjjjjHHHHHHTTOOOOOOOJJJJHHjJOJJHjjOOOOOOOOOTTOJJOOOOTTJK",
    ".KKjjjjHHHHHHTTOOOOOOOJJJOjJOHjjOOOOOOOOOTTOJJOOOOTTJJJK",
    "...KKjjjjHHHHHHTTOOOOOOOJOjHHjOOOOOOOOOTTOJJOOOOTTJJJJJK",
    ".....KKjjjjHHHHHHTTOOOOOOHHjOOOOOOOOOTTOJJOOOOTTJJJJJJjK",
    ".......KKjjjjHHHHHHTTOOHHHOOOOOOOOOTTOJJOOOOTTJJJJJJjjjK",
    ".........KKjjjjHHHHHHTTOOOOOOOOOOTTOJJOOOOTTJJJJJJjjjjK.",
    "...........KKjjjjHHHHHHTTOOOOOOTTOJJOOOOTTJJJJJJjjjjKK..",
    ".............KKjjjjHHHHHHTTOOTTOJJOOOOTTJJJJJJjjjjKK....",
    "...............KKjjjjHHHHHHTTOJJOOOOTTJJJJJJjjjjKK......",
    ".................KKjjjjHHTTHHTTOOOTTJJJJJJjjjjKK........",
    "...................KKjjjjHHHHHHTTTJJJJJJjjjjKK..........",
    ".....................KKjjjjHHHHHOJJJJJjjjjKK............",
    ".......................KKjjjjHHHOJJJjjjjKK..............",
    ".........................KKjjjjHOJjjjjKK................",
    "...........................KKjjjjjjjKK..................",
    ".............................KKjjjKK....................",
    "...............................KKK......................"
  ] };
  const ladder = { x: -1, y: -1, rows: [
    "..KK.........KK..",
    ".KTHK.......KTHK.",
    ".KTHK.......KTHK.",
    ".KTHKKKKKKKKKTHK.",
    "KHOTTTTTTTTTTOOHK",
    "KHOOOOOOOOOOOOOHK",
    "KHHHHHHHHHHHHHHHK",
    ".KTHKKKKKKKKKTHK.",
    ".KTHK.......KTHK.",
    ".KTHKKKKKKKKKTHK.",
    "KHOTTTTTTTTTTOOHK",
    "KHOOOOOOOOOOOOOHK",
    "KHHHHHHHHHHHHHHHK",
    ".KTHKKKKKKKKKTHK.",
    ".KTHK.......KTHK.",
    ".KTHKKKKKKKKKTHK.",
    "KHOTTTTTTTTTTOOHK",
    "KHOOOOOOOOOOOOOHK",
    "KHHHHHHHHHHHHHHHK",
    ".KTHKKKKKKKKKTHK.",
    ".KTHK.......KTHK.",
    ".KTHK.......KTHK.",
    "..KK.........KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 14, 1, 1);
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
    const t = frame % 60;
    const k=(t+29)%60;
    const n=Math.min(21,Math.max(0,Math.min(k-3,55-k)*2));
    paint(oak);
    each(ladder,(i,j,c)=>{
      if(j>=n) return;
      const x=Math.round(j*Math.sin(t*Math.PI/10-j/8)/15);
      dot(36+i+x,49+j-Math.floor(i/2),c);
    });
    paint(hut);
    if(k>9 && k<43){
      line("F",38,24,41,22);
      line("F",44,26,46,25);
    }
    return canvas;
  };
})();
return treehouse_iso;
},
function(){
const eclipse_iso = (() => {
  // 金環日食　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", a: "#202e63",
    o: "#ff6b22"
  };
  const corona = { x: -26, y: -26, rows: [
    ".....................MMMMMMMMMMM.....................",
    ".................MMMMGGGGGGGGGGGMMMM.................",
    "...............MMGGGGoooooooooooGGGoMM...............",
    ".............MMGGGooGGGGGGGGGGGooooGooMM.............",
    "............MGGooGGGGGGGGGGGGGGGGGooooooM............",
    "..........MMGGoGGGGGGGGGGGGGGGGGGGGGoooooMM..........",
    ".........MGGoGGGGGGGGYYYYYYYYYYYGGGGGGooooOM.........",
    "........MGGoGGGGGGYYYYYYYYYYYYYYYYYGGGGoooooM........",
    ".......MGGoGGGGGYYYYYYYYYYYYYYYYYYYYYGGGooooOM.......",
    "......MGGGGGGGYYWWYYYYYYYYYYYYGYYYYYYYYGGGoooOM......",
    ".....MGGoGGGGYWWWWYYYYYYYYYYYYYYYGYYYYYYGGooooOM.....",
    ".....MGoGGYGWWWWWYYYYYYYYYYYYYYYYYYGYYYYYGGoooOM.....",
    "....MGoGGYGWWWWWYYYYYYYYYYYYYYYYYYYYYGYYYYGGoooOM....",
    "...MGGGGYGWWWWWYYYYYYYYYYYYYYYYYYYYYYYGYYYYGGooOOM...",
    "...MGoGGYWWWWYYYYYYYYYYYYYYYYYYYYYYYYYYGYYYYGGooOM...",
    "..MGoGGYWWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGYYYGGoooOM..",
    "..MGoGYGWWYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGYYYGGooOM..",
    ".MGGGGYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYGGooOMM.",
    ".MGoGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGYYYGGooMM.",
    ".MGoGYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYGGooOM.",
    ".MGGGYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGYYGGooOM.",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYGoooMM",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYGoooMM",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGYYGoooMM",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MGoGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MooGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MooGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MooGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM",
    "MooGGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGYGoooMM",
    "MoooGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYooooMM",
    ".MooGGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYGoooMM.",
    ".MooGGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGYGoooMM.",
    ".MoooGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYooooMM.",
    ".MOooGGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGYYoooMMM.",
    "..MoooGGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGYYYoooMM..",
    "..MOooGGGYYYGYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGYYooooMM..",
    "...MOooGGYYYYGYYYYYYYYYYYYYYYYYYYYYYYYYGGGYYYoooMM...",
    "...MOOooGGYYYYGYYYYYYYYYYYYYYYYYYYYYYYGGGYYYoooMMM...",
    "....MOoooGGYYYYGYYYYYYYYYYYYYYYYYYYYYGGGYYYooooMM....",
    ".....MOooGGGYYYYGGYYYYYYYYYYYYYYYYYGGGGYYYooooMM.....",
    ".....MOOOooGGYYYYGGGYYYYYYYYYYYYYGGGGGYYYooooMMM.....",
    "......MOOOooGGYYYYYGGGGYYYYYYYGGGGGGYYYYooooMMM......",
    ".......MOOOOoGGGYYYYYGGGGGGGGGGGGGYYYGoooooMMM.......",
    "........MMOoOooGGGYYYYYYGGGGGGGYYYYGooooooMMM........",
    ".........MMOoOOooGGGGYYYYYYYYYYYGGoooooooMMM.........",
    "..........MMMMoOOoooGGGGGGGGGGGooooooooMMMM..........",
    "............MMMooOOoooooooooooooooooooMMM............",
    ".............MMMMMoooooooooooooooooMMMMM.............",
    "...............MMMMMMoooooooooooMMMMMM...............",
    ".................MMMMMMMMMMMMMMMMMMM.................",
    ".....................MMMMMMMMMMM....................."
  ] };
  const moon = { x: -18, y: -18, rows: [
    ".............DDDDDDDDD...............",
    "..........DDKKKKKKKKKDDDD............",
    "........DKKKKKKKKKKKKKKKDDD..........",
    ".......DKKKKKKKKKKKKKKKKKaDDa........",
    "......KKKKKKKKKKKKKKKKKKKKKaDa.......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKaDa......",
    "....KKKKKaaaaaaKKKKKKKKKKKKKKaDa.....",
    "...DKKKKaaaaKKaaKKKKKKKKKKKKKaaDa....",
    "..DKKKaaaKKKKKKKKKKKKKKKKKKKKKaaDa...",
    "..KKKKaaKKKKKKKKKKKKKKKKKKKKKKKaaa...",
    ".DKKKaaKKKKKKKKKKKKKKKKKKKKKKKKaaDa..",
    ".DKKKaaKKKKKKKKKKKKKKKKKKKKKKKKaaaa..",
    ".KKKKaKKKKKKKKKKKKKKKKKKKKKKKKKKaaaa.",
    "DKKKKaaKKKKKKKKKKKKKKKKKKKKKKKKKaDDa.",
    "DKKKKKaKKKKKKKKKKKKKKKKKKKKKKKKKaDaa.",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDa.",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDaa",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDaa",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDaa",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDaa",
    "DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaDaa",
    "DDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaa.",
    ".DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaa.",
    ".DKKKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaa.",
    ".DDKKKKKKKKKKKKKKKKKKKKKKKKKKKaaaaaa.",
    "..DaKKKKKKKKKKKKKKKKKaaaKKKKKaaaaaa..",
    "..DDKKKKKKKKKKKKKKKKaaKKKKKKKaaaaaa..",
    "...DaKKKKKKKKKKKKKKKaKKKKKKKaaaaaa...",
    "...aDaKKKKKKKKKKKKKKaKKKKKKaaaaaaa...",
    "....aDaaKKKKKKKKKKKKKKKKKKaaaaaaa....",
    ".....aDaaKKKKKKKKKKKKKKKKaaaaaaa.....",
    "......aDaaaaKKKKKKKKKaaaaaaaaaa......",
    ".......aDaaaaaaaaaaaaaaaaaaaaa.......",
    "........aaDaaaaaaaaaaaaaaaaaa........",
    "..........aaaDaaaaaaaaaaaaa..........",
    "............aaaaaaaaaaaaa............",
    "................aaaaa................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 36, 1, 1);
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
    const k=(t+32)%64;
    const dx=Math.round((k-32)*1.48);
    for(let i=0;i<16;i++){
      const a=i*Math.PI/8;
      for(let r=24;r<=28+i%2;r++){
        const x=Math.round(r*Math.cos(a)),y=Math.round(r*Math.sin(a));
        disc(r<=26?"O":"G",x,y,1);
      }
    }
    paint(corona);
    each(moon,(x,y,c)=>{
      if((x+dx)**2+y*y<=24**2) dot(x+dx,y,c);
    });
    if(Math.abs(dx)<8){
      const r=8-Math.abs(dx);
      star(15,-14,r,"Y");
      star(15,-14,Math.floor(r*0.7),"W");
    }
    return canvas;
  };
})();
return eclipse_iso;
},
function(){
const hourcandle_iso = (() => {
  // 燭台のろうそく　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    o: "#ff6b22", Z: "#10959a", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const stand = { x: -3, y: 8, rows: [
    "....................HHHHHHH................................",
    "................HHHHFFFFFFFHHHH............................",
    ".............HHHFFFFFFFWWWWWWFFHHH.........................",
    "............HFFFFWWWWWDZDWWWWWWWFFH........................",
    "...........HFFFWWWWWWWDZDWWIIIFFFFFH.......................",
    "..........HFFWWWWWWWWTDZDTTIIIIIFFFFH......................",
    ".........HFFFFWWWWWTTHDZDHTTTIIIIFFFFH.....................",
    ".........HFFFFIWWITTHHDDDHHTTIIIIFFFFH.....................",
    ".........HFFFFFFFITTTHDDDHTTTIIIIFFFFH.....................",
    "..........HFFFFFFFFITTTTTTTIIIIIFFFFH......................",
    "..........HFFFFWFFFIIIIIIIIIIIFFFFFFH......................",
    "..........HFFFFWFFFFFFFFFFFFFFFFFFFOH......................",
    "..........HFFFFWFFFFFFFFFFFFFFFFFTTOH......................",
    "..........HFFFFWFFFFFFFFFFFFFFFIITTOH.......KKKKKK.........",
    "..........HFFFFWFFFFFFFFFFFFIIIIITTOH.....KKYYYYYYKK.......",
    "..........HFFFFWFFFFFFFFFFFIIIIIITTOH....KYYGGGGGGYYK......",
    ".........HFFFFFFFFFFFFFFFFFIIIIIITTOH..KKYGGGGGGGGGGYK.....",
    ".........HFFFFFFFFFFFFFFFFFIIIIIITTOH.KYYGOOOOOOOOGGGGK....",
    ".........HFFFFFFFFFFFFFFFFFIIIIIITTOHKYGOOOOOOOOOOOGGGGK...",
    ".........HFFFFWWWFFFFFFFFFFIIIIIITTOHGGOOOOOHHHHHHOJGGGHK..",
    ".........HFFFFWWWFFFFFFFFFFIIIIIITTOHGOOOOHHKKKKKKHJGGGGK..",
    "..........HFIFWWWFFFFFFFFFFIIIIIITTOHOOOOHKK......KJOGGGHK.",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHOOOHK........KHJGGGHK.",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHOOHK..........KJGGGHK.",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHOHHK..........KJOGGGHK",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHOHK...........KJOGGGHK",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHHK............KJHGGGHK",
    "..........HIIFWWWFFFFFFFFFFIIIIIITTOHHK............KJHGGGHK",
    ".........KHIIFWWWFFFFFFFFFFIIIIIITTOHHK............KJOGGGHK",
    "........KHHIIFWWWFFFFFFFFFFIIIIITTTOHHK...........KJHGGGHHK",
    ".......KIHHIIFFFFFFFFFFFFFFIIIIITTTOHHIK..........KJHGGGHHK",
    ".....KKYYHHIIFFFFFFFFFFFFFFIIIIITTTOHHYYKK........KJHGGGHK.",
    "....KYYYYHHIIFFFFFFFFFFFFFFIIIIITTTOHHYYYYK.......KHHGGGHK.",
    "...KYYYJGHHTIFFFIIFFFFFFFFFIIIIITTTOHHHJYYYK......KHGGGHHK.",
    "..KYYJTTGGHTTIFFFFIIIIFFFFFIIIIITOOOHHHJJJYYK.....KHGGGHK..",
    ".KYYTTTTGGYHTIIIFFFFFFIIIIIIIIIOOOOHOHHJJJJYYK...KHGGGHHK..",
    "KYYTTTTTGGYYHHIIIIIFFFFFFFFITTTOOHHOOHHTJJJJYYK.KHHGGGHHK..",
    "KYYTTTTTGGYYYYHHIIIIIIIIIIITTTTHHOHOOHHTJJJJYYK.KHGGGHHK...",
    "KYYTTTTTGGYYYYYYHHHIIIIIIIITHHHGGOHOOHHTJJJJYYKKHGGGHHK....",
    "KYYTTTTTOGYYYYYYYYYHHHHHHHHHGGGGGOHOOHHTJJJJYYKHGGGGHHK....",
    "KYYTTTTTOOYYYYYYYYYYYYYYYYYYGGGGGOHOOHHTJJJJYYHGGGGHHK.....",
    "KGYYTTTTTOOYYYYYYYYYYYYYYYYYGGGGGOHOHHTJJJJYYHGGGGHHK......",
    "KGGYYJTTTTOGGYYYYYYYYYYYYYYYGGGGGOHHHJJJJJYYHHGGHHHK.......",
    "KGGGYYYJTTTGGGGGYYYYYYYYYYYYGGGOOHHHJJJJYYYHHHHHHHK........",
    "KGGGYYYYYJJTTGGGGGGGGGGGGGGGOOOOOHJJJJYYYYOHHHHHKK.........",
    "KOGGGGYYYYYYYJJJGGGGGGGGGGGGOOOJJJYYYYYYOOOHHHKK...........",
    "KOOGYYGGYYYYYYYYYYYYJJJJJJJYYYYYYYYYYGOOOOOHHHK............",
    ".KOOYYYYGGYYYYYYYYYYYYYYYYYYYYYYYGGGGGOOOOOHHK.............",
    "..KOGYYYYYGGGYYYYYYYYYYYYYYYYYYGGGGGGGOOOOHHK..............",
    "...KGGGYYYYYYGGGGYYYYYYYYYYYYYYGGGGGGGOOHHHK...............",
    "....KGGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGOHHHHK................",
    ".....KKGGGGGGGYYYYYYYYYYYYYYYYYGGOOOOOHHKK.................",
    ".......KKKGGGGGGGGGGGGGGGGGGGGOOOOOOOKKK...................",
    "..........KKKKGGGGGGGGGGGGGGGGOOOKKKK......................",
    "..............KKKKKKKKKKKKKKKKKKK.........................."
  ] };
  const fire = { x: 10, y: -6, rows: [
    "........H............",
    ".......HMH...........",
    ".......HMMH..........",
    "......HMoMMH.........",
    "......HMooMMH........",
    "......HMoooMH........",
    "......HMoooMMH.......",
    ".....HMoooooMMH......",
    ".....HMooGoooMMH.....",
    "....HMMooGGoooMMH....",
    "...HMMooGGGGoooMMH...",
    "..HMMoooGGGGooooMMH..",
    ".HMMoooGGYGGGooooMH..",
    ".HMMoooGGYYGGGooooMH.",
    ".HMMooGGYYYYGGGoooMH.",
    "HMMoooGGYYYYGGGGooMMH",
    "HMMooGGGYYYYYGGGooMMH",
    "HMMoooGGYYYYYYGGooMMH",
    ".HMMooGYYFFFYYGooMMH.",
    "..HMMooYZZdZZGGooMMH.",
    "...HMMoZZZdZZZooMMH..",
    "....HMMMZZDZZMMMHH...",
    ".....HHHHDDDMMHH.....",
    ".........HHHHH......."
  ] };
  const wax = { x: 23, y: 17, rows: [
    "...TTT...",
    "..TFFFT..",
    ".TFFFFFT.",
    ".TFWFFFT.",
    "TIFWFFFTT",
    "TIFWFFFTT",
    "TIFFFFFTT",
    ".TIFFFTT.",
    ".TOOOTTT.",
    "..TTTTT..",
    "...TTT..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 14, 1, 1);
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
    paint(stand);
    const flow=Math.sin(t*Math.PI/6)+Math.sin(t*Math.PI/12);
    each(fire,(x,y,c)=>dot(x+Math.round(flow*(15-y)/11),y,c));
    const drop=Math.round(15*(t/48)**2);
    for(let j=18;j<21+drop;j++){
      for(let x=25;x<30;x++) dot(x,j,x===25 || x===29?"I":"F");
    }
    paint(wax,0,drop);
    return canvas;
  };
})();
return hourcandle_iso;
},
function(){
const resetwheel_iso = (() => {
  // 運命のルーレット　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#258ee8", h: "#9c6cfa", o: "#ff6b22",
    U: "#4db349", X: "#3bd7bf", I: "#ffdf9e", r: "#de4180"
  };
  const rim = { x: -30, y: -22, rows: [
    "........................KKKKKKKKKKKKK........................",
    "....................KKKKIYYYYYYOYYYYIKKKK....................",
    ".................KKKYYYYYYYYYYGOYYYYYYYYYKKK.................",
    "..............KKKYYYYOYYYOOOOOOHOOOOYYYYYOYYKKK..............",
    "............KKIYYYYYGOOOHHHHHHHHHHHHHOOYGOYYYYIKK............",
    "...........KIYYYYYOOOHHHHHHHHHHHHHHHHHHOOHOYYYYYIK...........",
    ".........KKGYYYYOOHHHHHHHHHHHHHHHHHHHHHHHHHOOYYYYGKK.........",
    "........KGYYOYOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOYYYOGK........",
    ".......KGYYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGOYGK.......",
    "......KGYYOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHYYGK......",
    ".....KGYYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYYGK.....",
    "....KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK....",
    "...KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK...",
    "...KYYOYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYYOK...",
    "..KGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGOGK..",
    "..KGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOHGK..",
    ".KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK.",
    ".KGGYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYGGK.",
    "KIGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGIK",
    "KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK",
    "KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK",
    "KGYYOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYOGK",
    "KGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGOGK",
    "KGOOHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOOHGK",
    "KGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYYGGK",
    "KGGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGGK",
    "KYGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGYK",
    "KGGGYYHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYGGHK",
    "KGGGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGGHK",
    "KGGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYOGHHK",
    "KGGGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGOGHHK",
    "KGGGOOHYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYOOHHHHK",
    "KGGGGGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGGHHHK",
    "KOGGGGGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGGHHHHK",
    "KOGGGYGGGYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGGGOHHHHK",
    ".KOGGYYGGGYYOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHYYOGGGOOHHHK.",
    ".KOGGYYYGGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOYGOGGOOOHHHK.",
    "..KGGYYYYGOOHYOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHOOYOOHGOOOOHHK..",
    "..KOGYYYYYYGGGGYOOHHHHHHHHHHHHHHHHHHHHHHHHHOOYGGGGOOOOOOHHK..",
    "...KOGYYYYYYYGGGGYOYYOHHHHHHHHHHHHHHHHHYYOOYGGGGYOOOOOOOHK...",
    "...KOOGYYYYYYYYGGGGYGOOOHHHHHHHHHHHHHOOYGOGGGGYGGOOOOOOHHK...",
    "....KOGYGYYYYYYYYGGOOHGGGOOOOYYOOOOOGGGOOHGGGGGGGOOOOOHHK....",
    ".....KGGYGGYYYYYYYYYGGGGGGGGGYGOGGGGGGGGGGGGGGGGGOOOOHHK.....",
    "......KGGYYGGYYYYYYYYYYYYGGGGOOHGGGGYYYYGGGGGGGGGOOOHHK......",
    ".......KGGGYYGGYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGOHHHK.......",
    "........KGGGYYYGGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGHHHK........",
    ".........KKGGGYYYYYGGGGGYYYYYYYYYYYYYYYYGGGGGGGOOHKK.........",
    "...........KGGGGGYYYYYYYGGGYYYYYYYYYYYYYGGGGOOOOOK...........",
    "............KKGGGGGGYYYYYYYYYYYYYYYYYYYYGOOOOOOKK............",
    "..............KKKGGGGGGGYYYYYYYYYYYYYGGOOOOOKKK..............",
    ".................KKKGGGGGGGGGGGGGGGGGGGOOKKK.................",
    "....................KKKKGGGGGGGGGGGGGKKKK....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const center = { x: -9, y: -9, rows: [
    "......KKKKKKK......",
    "....KKIIIIIIIKK....",
    "...KIIYPPPPRYIIK...",
    "..KIYPWWPPPPRRYIK..",
    ".KIYYPWWPPPPRRYYIK.",
    "KIIYPPPPPPPRRRMYIIK",
    "KIYYRPPPPPPRRRMYYIK",
    "KYYYRRPPPRRRRMMYYYK",
    "KYYYYRRRRRRRMMYYYYK",
    "KYYYYMRRRRMMMMYYYYK",
    "KGYYYYYMMMMMYYYYYHK",
    "KGYYYYYYYYYYYYYYOHK",
    "KOYYYYYYYYYYYYYOOHK",
    "KOGYYYYYYYYYYGGOHHK",
    ".KGGYYYYYYYYGGGHHK.",
    "..KGGGYYYYYYGOOHK..",
    "...KGGGGGGGGOOOK...",
    "....KKGGGGGGOKK....",
    "......KKKKKKK......"
  ] };
  const pointer = { x: -10, y: -27, rows: [
    ".KKKKKKKKKKKKKKKKKK.",
    "KMMMMMMMMMGMMMMMMMMK",
    "KMRPPPPRYWWWGRRRRMMK",
    ".KMRPPPYYYYGGORRRMK.",
    ".KMRPPPGYYGGOORRMMK.",
    "..KMRPPGGGGOOHRRMK..",
    "..KMRPPPOOOOHRRMMK..",
    "...KMRPPRRHRRRRMMK..",
    "...KMRPPPRRRRRMMK...",
    "....KMRPPRRRRRMMK...",
    "....KMMPPRRRRRMK....",
    ".....KMRPRRRRMMK....",
    ".....KMMPPRRRMK.....",
    "......KMRPRRMMK.....",
    "......KMMRRRMMK.....",
    ".......KMRRMMK......",
    ".......KMMRMMK......",
    "........KMMMK.......",
    "........KMMMK.......",
    ".........KKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 36, 1, 1);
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
    const t = frame % 72;
    const k=Math.min(1,Math.max(0,(t-4)/46));
    const rotation=Math.PI*6*(1-(1-k)**2);
    const colors=["R","o","G","U","X","c","h","r"];
    paint(rim);
    for(let y=-17;y<=17;y++){
      for(let x=-23;x<=23;x++){
        const v=y*23/17.5;
        const r=Math.hypot(x,v);
        if(r>23) continue;
        const sector=(Math.atan2(x,-v)-rotation)*4/Math.PI+32.5;
        const i=Math.floor(sector)%8;
        const seam=Math.abs(sector-Math.round(sector))*r;
        let color=seam<1?"H":colors[i];
        if(i===0 && t>50 && t<68 && t%8<4) color="Y";
        if(r<10 && seam>=1) color="I";
        dot(x,y,color);
      }
    }
    paint(center);
    const sway=t>4 && t<48 ? 0.12*Math.sin(rotation*4):0;
    turn(pointer,0,-23,sway*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return resetwheel_iso;
},
function(){
const volume_iso = (() => {
  // 音量調節　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", Z: "#10959a", X: "#3bd7bf",
    d: "#64ceff"
  };
  const speaker = { x: -4, y: -1, rows: [
    "............................KKKKKKKK.........",
    "...........................KaaacccccKK.......",
    ".........................KKaaaccdcccccK......",
    "........................KaaaacddcccccccK.....",
    ".......................KaaaaddcccaaaaccaK....",
    "......................KaabadcccbbbbbaaccaK...",
    "....................KKaabbcdccbbbbbbbaaccK...",
    "...................KaaabbadccbbbbbbbbbaacaK..",
    "..................KaaabcacdccbbbbbbbbbaacaK..",
    "................KKaaabcdadccbbbbbabbbbbaccaK.",
    "...............KaaabbcdccccbbbbaaaaabbbaacaK.",
    ".........KK...KaaabbcdcacccbbbaaaaaabbbaacaK.",
    ".......KKAAKKKaaabbddccacccbbbaaaaaaabbbaccK.",
    ".....KKAAAAKKaaabbdcccacccbbbabbaaaaabbbaacaK",
    "...KKAAAAAKaaaabbdccccacccbbbbbbbbaaabbbaacaK",
    ".KKAAAAAAKaaabbcdcccccacccbbbbbccbaaaabbaacaK",
    "KCAAAAAAKaaabbddccccccaccbbbbbdcccaaaabbaacaK",
    "KBCCAAAAKaabbdcccccccacccbbbbcddcccaaabbaacaK",
    "KBBBCCAAKaabdccccccccacccbbbbdddcccaaabbaacaK",
    "KBBBBBCCKaabcccccccccacccbbbbdddcccaaabbaacaK",
    "KBBBBBBBKaabcccccccccacccbbbcdddcccaaabbaacaK",
    "KBBBBBBBKaabcccccccccacccbbbcddccccaaabbaacaK",
    "KBBBBBBBKaabccccccccbacccbbbccdccccaaabbaacaK",
    "KBBBBBBBKaabccccccccbacccbbbcccccccaaabbaacaK",
    "KBBBBBBBKaabccccccccbacccbbbcccccccaaabbaacaK",
    "KBBBBBBBKaabcccccccccacccbbbccccccbaabbbaacaK",
    "KBBBBBBBKaabcccccccccacccbbbccccccaaabbbaaaaK",
    "KBBBBBBBKaabcccccccccacccbbbccccccaaabbaacaaK",
    "KBBBBBBBKaabcccccccccacccbbbbccccbaaabbaacaK.",
    "KDBBBBBBKaabbccccccccacccbbbbbccbaaaabbaacaK.",
    "KDDDBBBBKaabbbbccccccacccbbbbbbbaaaabbaaaaaK.",
    ".KDDDDBBKaaabbbbcccccaaccabbabbaaaaabbaacaaK.",
    "..KKDDDDBKaaaabbbcccccacccbbaaaaaaabbbaacaK..",
    "....KKDDDDKKaaabbbbcccacccbbbaaaaaabbaaaaaK..",
    "......KKDDDDKaaaabbbccaaccabbaaaaabbaaacaK...",
    "........KKDDDKKaaabbbbaacccbbbbabbbbaaaaaK...",
    "..........KKDDDKaaaabbbacccabbbbbbbaaacaaK...",
    "............KKDDKKaaabbaaccaabbbbbaaacaaK....",
    "..............KKDDKaaaabaaccaaaaaaaaaaaK.....",
    "................KKKKKaaaaacccaaaaaaaaaaK.....",
    ".....................KKaaaacccaaaacaaaK......",
    ".......................KaaaaacccccaaaK.......",
    "........................KKaaaaaaaaaaK........",
    "..........................KaaaaaaaKK.........",
    "...........................KKaaKKK...........",
    ".............................KK.............."
  ] };
  const rail = { x: -2, y: 41, rows: [
    "....KKKKK.................................................",
    "...KBBBBBKKKKKK...........................................",
    "..KAAAAABBBBBBBKKKKKK.....................................",
    ".KACCCCCAAAAAABBBBBBBKKKKKK...............................",
    "KSACCCCCCCCCCCAAAAAABBBBBBBKKKKKK.........................",
    "KSACCCCCCCCCCCCCCCCCAAAAAABBBBBBBKKKKKK...................",
    "KSSAAACCDDDCCCCCCCCCCCCCCCAAAAAABBBBBBBKKKKKK.............",
    "KDSSSSAABBBDDDDDDCCCCCCCCCCCCCCCAAAAAABBBBBBBKKKKKK.......",
    "KDDSSSSSSSSBBBBBBDDDDDDCCCCCCCCCCCCCCCAAAAAABBBBBBBKKK....",
    ".KDDBBSSSSSSSSSSSBBBBBBDDDDDCCCCCCCCCCCCCCCCAAAAAABBBBK...",
    "..KDDDDBBBBBSSSSSSSSSSSBBBBBDDDDDDCCCCCCCCCCCCCCCCAAABBK..",
    "...KKKDDDDDDDBBBBBSSSSSSSSSSBBBBBBDDDDDDCCCCCCCCCCCCCABBK.",
    "......KKKKKKDDDDDDDBBBBBSSSSSSSSSSBBBBBBDDDDDDCCCCCCCASBBK",
    "............KKKKKKDDDDDDDBBBBBSSSSSSSSSSBBBBBBDDDCCCCASBBK",
    "..................KKKKKKDDDDDDDBBBBBSSSSSSSSSSBBBAAAASSBBK",
    "........................KKKKKKDDDDDDDBBBBBSSSSSSSSSSSSBBDK",
    "..............................KKKKKKDDDDDDDBBBBBSSSSSBBDDK",
    "....................................KKKKKKDDDDDDDBBBBBDDK.",
    "..........................................KKKKKKDDDDDDDK..",
    "................................................KKKKKKK..."
  ] };
  const thumb = { x: -1, y: 39, rows: [
    ".....KKKKK.....",
    "...KKCWCCCKK...",
    "..KCWWWWWCCAK..",
    ".KCWWWWWWCCASK.",
    ".KWWWWWWWCCAAK.",
    "KCWWWWWWCCCAASK",
    "KCWWWWWCCCCASSK",
    "KCCCCCCCCCAASBK",
    "KACCCCCCCAASSBK",
    "KACCCCCAAAASBBK",
    ".KAAAAAAASSSBK.",
    ".KSAAAASSSBBBK.",
    "..KBSSSSSBBBK..",
    "...KKBBBBBKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const level=Math.round(20+20*Math.cos(t*Math.PI/24));
    paint(speaker);
    paint(rail);
    for(let i=0;i<level;i++){
      const y=47+Math.round(7*i/40);
      dot(6+i,y-1,"X");
      dot(6+i,y,"X");
      dot(6+i,y+1,"Z");
    }
    paint(thumb,level,Math.round(7*level/40));
    for(let i=0;i<3;i++){
      const radius=9+i*8,active=level>3+i*13;
      for(const w of [2,1]){
        for(let j=-18;j<=18;j++){
          const a=j*0.042;
          const x=32+Math.round(radius*Math.cos(a));
          const y=21+Math.round(radius*Math.sin(a)+radius*0.18);
          disc(w===2?"a":active?"d":"S",x,y,w);
        }
      }
    }
    return canvas;
  };
})();
return volume_iso;
}
]);
