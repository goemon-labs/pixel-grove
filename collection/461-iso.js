window.pixelBatch("461-iso",[
function(){
const archaeologist_iso = (() => {
  // 古代遺跡の研究家　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", s: "#f39964",
    t: "#ffdab3", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const scholar = { x: -4, y: -2, rows: [
    "..................KKK......................",
    ".............KKKKKIIIKKKKK.................",
    "..........KKKIIIIIIOIIIIITKKK..............",
    ".........KIIIIIIIOOIOIIIIIITTK.............",
    ".......KKIIIIIIIOIIIIOOIIIIITTKK...........",
    "......KIIIIIIIIOIIIIIIIOIIIITTTOK..........",
    ".....KIIIIIIFFIOIIIIIIIOIIIIITTTOK.........",
    "....KIIIIIFFIIOIIIIIIIIIOIIIITTTOOK........",
    "....KIIIIFIIIOIIIIIIIIIIOIIITTTTOOKKKK.....",
    "...KIIIIIFIIIOIIIIIIIIIIIOIITTTTOOJTTTKK...",
    "...KIIIIFIIIIOIIIIIIIIIIIOITTTTTOOJTTTTTK..",
    "...KIIIFIIIIIOIIIIIIIIIIIIOTYYGOOJJJJTTTTK.",
    "..KJJJJIIIIIOIIIIIIIIIIIITOYYYYGJJJJJTTTTTK",
    "..KJJJJJJJJIOIIIIIIIIIIITTYYYYGGOJJJJTTTTTK",
    ".KTJJJJJJJJJJJJIIIIJJJJJJJGYYGGGOJJTTTTTTHK",
    "KTTTTJJJJJJJJJJJJJJJJJJJJJGGGGGOJJJTTTTTHHK",
    "KTTTTTTTTJJJJJJJJJJJJJJJJJJOOOOJKKKKKKKKKK.",
    "KHTTTOTTTTTTTJJJJJJJJKKKKKKKJJJKttsKKK.....",
    "KHHTTKKKKKKKKKKKKKKKKJJKKKJJKKKttKKCCCKK...",
    ".KKKKOOOOOJJJJJJJJJtJKKCCCKKttttKWWWWCCCK..",
    "..KJOOOOOOJJJJJJJJJtKWWWWCCCKttKWWWWWDCCCK.",
    "..KJOOOOOOOJJJJJJJtKWWWWWWCCCKtKWWWWDWWCCK.",
    "..KJJOOOOOOOJJJJJtKWWWWWWDCCCAKCWWWDDWWDCBK",
    "..KJJJOOOOOttJJJtDKWWWWWDWWCCCKCCCCDDDDDABK",
    "..KJJJJJOOtttJJJDKCWWWWDDWWDCAKCCCCDDDDDABK",
    "..KJJJJJJJttDDJDDKCCCCCDDDDDCABKCCCCDDDABK.",
    "..KJJJJJJstttDDDDKCCCCCDDDDDAABKACCCCDABBK.",
    "..KJJJJJJJsttsssHtKCCCCCDDDAABKsKAAAABBBK..",
    "...KJJJJJJsssssHHtKCCCCCCDAABBKssKKBBBKK...",
    "...KJJJJJJJssHHHsssKACCAAAABBKsssssKKKHK...",
    "....KJJJJJJJHHHsssssKAAAABBBKsssHsHHHHK....",
    ".....KJJJJJJJJJJsssssKKBBBKKHssHsHHHHK.....",
    "......KHJJJJJJJJsssssssKKKsssHHsHHHHHK.....",
    ".......KHHJJJJJJJHssssssssssssHHHHHHK......",
    ".......KCWHHHHHHHHHHsssssssHHHHHHHHHK......",
    "......KCWWWWHHHHHHHHHHHHHHHHHHHHAAHHHK.....",
    "......KCWWWWWWWWWHHHHHHHHHHHHCCAAHHHHHK....",
    ".....KCCWWWWWWWWWWHHHHHHHCCCCHHHHHHHHHK....",
    ".....KCCWWWWWWWWWWHHGGHHHHHHHHHHHHHHHHK....",
    ".....KCCWWWWWWWWWWHHGGHHHHHJJJJJJJJJHHK....",
    "....KCCCCWWWWWWWWWJJJJJJJJJJJJJJJJJJHHK....",
    "....KCCCCCWWWWWWWWJJJJJJJJJJJJJJJJJJHHK....",
    "....KACCCCCCCCCCCHHJJJJJJJJJJJJJJJJJHHK....",
    "....KACCCCCCCCCCCHHJJOOOOOOOOOOOOJJJHHK....",
    "....KACCCCCCCCCCCHHJJOIIIIIIIIIIOJJJHHHK...",
    ".....KACCCCCCCCCCHHHJOOOOOOOOOOOOJJJHHHK...",
    ".....KAACCCCCCCCCHHHJOOOOOOOOOOOOJJHHHHK...",
    ".....KAAAAACCCCCCHHHJOOOOOOOOOOOOJJHHHHK...",
    "......KAAAAAAAAAAHHHJOOOOOOOOOOOOJJHHHHK...",
    "......KSAAAAAAAAAHHHHOOOOOOOOOOOOJJHHHHK...",
    ".......KSSAAAAAAHHHHHJJJJJJJJJJJJJJHHHHK...",
    "........KSSSSAAAHHHHHJJJJJJJJJJJJJJHHHHK...",
    ".........KSSSSSSHHHHHHJJJJJJJJJJHHHHHHK....",
    "........KOKKSSSSHHHHHHJJJJHHHHHHHHHHKKK....",
    ".......KTIIIKBBBHHHHHHHHHHHHHHHHHHKKjjK....",
    "......KTTTTTTKKKBBBBBBBBHHHHHHHHKKHjjK.....",
    ".....KOOTTTTTOOOKKKKKKKKKKKKKKKKHHjjK......",
    ".....KOOOOOOOOOOJJJHjK...KjHHHjjjjjK.......",
    ".....KJOOOOOOOJJJJHjjK....KKKKKKKKK........",
    "......KJJJJJJJJJHHjjK......................",
    ".......KHJJJJHHHHjjK.......................",
    "........KjHHHjjjjjK........................",
    ".........KKKKKKKKK........................."
  ] };
  const urn = { x: 30, y: 21, rows: [
    "..........KKKKKKKKK............",
    ".......KKKIIIIIIIIIKKK.........",
    ".....KKIITTTTTTTTTTTIIKK.......",
    "....KIITTTjjjjjjjjjTTTIIK......",
    "...KIITjjjjjjjjjjjjjjjTIIK.....",
    "...KTTTjjjjjjjjjjjjjjjTTTK.....",
    "...KTTTjjjjjjjjjjjjjjjTTTK.....",
    "...KOTTTTTjjjjjjjjjTTTTTHK.....",
    "...KJOTTTTTTTTTTTTTTTTJHHK.....",
    "...KJJOTTTTTTTTTTTTOOJHHHK.....",
    "....KJOOOOTTTTTTTTOJJHHHK......",
    "...KOTTOOOOOOOOOOJJJJHJJJK.....",
    "..KOTTTOTTOOOOOOOJJJJHHJJHK....",
    "..KOTTTHHHHTTTTTTHHHHHJJJJK....",
    ".KOOTTTJTTTHHHHHHOOJJHJJJJHK...",
    ".KOOTTTJOOTTTTTTTOOHHHJJJJHK...",
    "KJOOTTTTOOOOOOOOOJJHHJJJJOOjK..",
    "KHHHOOOTTTOOOOOOOJJJJJJOOHHHK..",
    "KOHHHHHOOOTOOOOOOOOJJOOHHHHjK..",
    "KJOOHHHHHHOOOOOOOOOOOHHHHHHjK..",
    "KJOOOOOHHHHHHHHHHHHHHHHJJHHjK..",
    "KJOOOOOOOOHHHHHHHHHHHJJJJHHjK..",
    "KJJOOOOOOOOOOOOJJJJJJJJJsssjK..",
    "KJJJOOOOOOOOOJJJJJJJJJJttttsK..",
    "KJJJJJJOOOJJJJJJJJJJJJtttttssK.",
    ".KJJJJJJJJJJJJJJJJJJJttttttsssK",
    ".KJJJJJJJJJJJJJJJJJJJtttttssssK",
    "..KJJJJJJJJJJJJJJJJJHstttssssHK",
    "..KJHHJJJJJJJJJJJJHHHssssssssHK",
    "...KJJHHJJJJJJJJJHHHHsssssssHHK",
    "....KHJJHHJJJJHHHHHHHHsssssHHK.",
    ".....KHHHHHHHHHHHHHHjjjssHHHK..",
    "......KHHHHHHHHHjjjjjjKKHHHK...",
    ".......KjjjjjjjjjjjjjK..KKK....",
    "........KKKjjjjjjjKKK..........",
    "...........KKKKKKK............."
  ] };
  const motif = { x: 34, y: 41, rows: [
    "...........G..........",
    "GG........GGG........G",
    "..GGG....GGHGG.....GG.",
    ".....GGGGGHHHGGGGGG...",
    "YY.....GGHYYYHGG.....Y",
    "..YYY.GGHHYYYHHGG..YY.",
    ".....YYGGHHHHHGGYYY...",
    "........GGGHGGG.......",
    "..........GGG.........",
    "...........G.........."
  ] };
  const brush = { x: 1, y: 30, rows: [
    "......KKK........................................",
    "....KKSSSKK......................................",
    "...KCCWCCSSK.....................................",
    "..KCWWWWWCSSK....................................",
    ".KACWWWWWWCSSKK..................................",
    ".KAWWWWWWWWCCSSK...........................KK....",
    "KBACWWWWWWWWWCSSK......................KKKKOOK...",
    "KBACWWWWWWWWWWCSSKKKKK........KKKKKKKKKOOOOOOOK..",
    "KBAACWWWWWWWWWWtttttssK......KWAAAAAOOOOOIIIIOK..",
    ".KBAACWWWWWWWWttttttsssKKKKKKAAAAAAAOIIIIOOOOOOK.",
    ".KBBAACWWWWWWtttttttssssJJJJJAAAAAAAOOOOOOTTTTOK.",
    "..KBBAACCWWWsttttttsssssHOOOOAAAAAAAOOTTTTOOOOOOK",
    "...KBBAAACJJsttttttsssssHJJJJAAAAAAAOOOOOOOOOOOOK",
    "....KBBAAHOOstttttssssssHHHHHSAAAAAAOOOOOOOOOKKK.",
    ".....KBBBHJJssssssssssssHHHHHSSAAASSOOOKKKKKK....",
    "......KBBHHHsssssssssssHHKKKKKSAAASSBKK..........",
    ".......KKBHHHsssssssssHHK.....KKKKKKK............",
    ".........KBBBBssssssHHHK.........................",
    "..........KKBBBHHHHHHHK..........................",
    "............KKKKKKKKKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
    const k=(t+20)%60;
    paint(scholar);
    paint(urn,-2);
    const u=Math.max(0,Math.min(1,(k-4)/26,(60-k)/9));
    each(motif,(x,y,c,i)=>{if(i<motif.rows[0].length*u)dot(x-2,y,c);});
    const sweep=k<36?Math.sin(k*Math.PI/6):0;
    turn(brush,14,42,(.19*sweep+.19*u)*180/Math.PI,Math.round(2*sweep-5*u),0,true);
    if(k>29&&k<42)star(43,46,2,"Y");
    return canvas;
  };
})();
return archaeologist_iso;
},
function(){
const bellfairy_iso = (() => {
  // 鈴の妖精　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    a: "#202e63", c: "#258ee8", m: "#981859", p: "#ff90b5",
    u: "#ffcedc", d: "#64ceff", r: "#de4180"
  };
  const bell = { x: 6, y: -2, rows: [
    "......KK.........................KKK........",
    ".....KqqKKK.....................KqqqKKK.....",
    "....KqaaqqqK...................KqaaaqqqK....",
    "...KqaaaaaaqK.................KqaaaaaaaqK...",
    "..KqaaaacaaaqK.......KKK.....KqaaacaaaaqK...",
    "..KqaaacccaaaqK...KKKqqqKKK.KqaaaccccaaaqK..",
    ".KqaaaccccccaaqK.KqqqYGGqqqKqaaacccdcccaqK..",
    "KqaaacdccccccaaqKqYYYYYYGGGqqaacccddcccaaqK.",
    "KqaaccdddcccccaaqYYYYYYYYGGOaaccddddcccaaqK.",
    "KqaacccddddccccaYYYWWWYYYGGGOccdddddcccaaaqK",
    "KqaacccddddddcccYYYWWWYYYGGGOcddddddcccaaaqK",
    "KqaaaccddddddddGYYYYYYYYGGGGOHddddddcccaaaqK",
    "KqaaacccdddddddGYYYYYYYGGGGOOHddddddcccaaqK.",
    ".KqaacccdddddddGYYYYYYGGGGGOOHdccccccccaaqK.",
    ".KqaaccccccccccGGGGGGGGGGGOOOHcccccccccaaqK.",
    ".KqaaccccccccccGGGGGGGGGGOOOHHcccccccccaaqK.",
    ".KqaaaccccccccccGGGGGGGOOOOHHccccccccccaqK..",
    ".KqaaaccccccccccOOOOOOOOOOHHHcccccccccaaqK..",
    ".KqaaaccccccccccaOOOOOOOHHHHaccccccccaaaqK..",
    "..KqaaacccccccaaaaHHHHHHHHHaaaacccccaaaaqK..",
    "...KqaaaccccaaaaqqqqqHHHqqqqqaaaaccaaaaqK...",
    "...KqaaaacaaaaqquuuuuqqquppppqaaaaaaaaaqK...",
    "....KqaaaaaqqquuuuuuuuuuupppppqqaaaaaaqK....",
    "...KppqaaqqWWWuuuuuuuuuuupppppppqqaaqqrK....",
    "...KpuuqquWWWuuuuuuuuuuupppppppppqqqprrK....",
    "..KppuuuuWWWWuuuuuuuuuupppppppppqqWWqrrmK...",
    "..KppuuuuWWWuuuuuqqquuppppppppppqqWWqrrmK...",
    "..KpppuuuuuuuuuuqqWWqpppppppppppqqqqqrrmK...",
    "..KppppuuuuuuuuuqqWWqpppppppppppqBBBqrrmK...",
    ".KppppppuuuuuuuuqqqqqppppppppppppqqqrrrmmK..",
    ".KppppppppppppppqBBBqpppppppppppppRRRRRmmK..",
    ".KpppppppppppppppqqqppppppppppppppRRRRRmmK..",
    ".KpppppppppRRRRRpppppppMppppMpppprRRRRRmMK..",
    ".KrppppppppRRRRRppppppppMpMMppppprrrrmmmMK..",
    ".KpppppppppRRRRRrrrrrrrrrMrppppprrrrrmmmpK..",
    "KrruupppprrrrrrrrrrrrrrrrrrrrrrrrrrrmmmmurK.",
    "KMrppuurrrrrrrrrrrrrrrrrrrrrrrrrrrrrrruurMK.",
    ".KMrrrruurrrrrrrrrrrrrrrrrrrrrrrrrrruurrMK..",
    ".KMMMrrrruuuuurrrrrrrrrrrrrrrrrruuuurrMMMK..",
    "..KKMMMrrrrrrruuuuuurrrrrruuuuuurrrrMMMKK...",
    "...KrMMMMMMrrrrrrrrruuuuuurrrrrrrrMMMMMK....",
    "...KrrrMMMMMMMMMMrrrrrrrrrrMMMMMMMMMMMMK....",
    "....KrrrmMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK.....",
    ".....KrrrrmrMMMMMMMMMMMMqqqMMMMMMMMMMK......",
    ".....KmrrrrrmmmmmmmMMMMqqqqqmmmmMMMMMK......",
    "......KmrrrrrrmmmmmmmmmqqqqqmmMMMMMMK.......",
    ".......KmmrrrrrrrmmmmmqqqqqqqMMMMMMK........",
    "........KmmmmrrrrrrmmmmqqqqqMMMMMMK.........",
    ".........KMmmmmmmmmmmmmqqqqqMMMMMK..........",
    "..........KKMMmmmmmmmMMMqqqMMMMKK...........",
    "............KKMMMMMMMMMMqqMMMKK.............",
    "..............KKKMMMMMMMqqKKK...............",
    ".................KKKKKKKKK.................."
  ] };
  const wing = { x: -1, y: 9, rows: [
    ".K..................",
    "KSKK................",
    "KSSSKK..............",
    "KSCSSSKK............",
    "KSCWCSSSKK..........",
    "KSCWWCCSSSKK........",
    "KSCWWWWCCSSSK.......",
    "KSCWWWWWCCCSSK......",
    "KSCWWWWWWCCCSSK.....",
    ".KSCWWWWWWWCSSK.....",
    ".KSCCWWWWWWWCSSK....",
    "..KSCWWWWWWWWCSSK...",
    "..KSSCWWWWWWWCCSSK..",
    "...KSCCWWWWWWWCSSK..",
    ".KKKSSSCWWWWWWCCSSK.",
    "KSSSSSSSSWWWWWWCSSK.",
    ".KSCCCSCCSSWWWWCSSK.",
    "..KSCCWWWCWSWWWCSSK.",
    "...KSCCWWWWWWWWCSSK.",
    "....KKSCCWWWWWWCSSK.",
    "......KSSSCWWWWCSSK.",
    "...KKKSSSCSSSWWCSSSK",
    "..KSSSSSSSCCCCCCSSSK",
    "...KSSSCCCCCCCCCSSSK",
    "....KKSSSCCCCCCCSSSK",
    "......KSSSSCCCCCSSSK",
    ".......KSSSSSSCCSSSK",
    "........KKSSSSSSSSSK",
    "..........KKKKSSSSSK",
    "..............KKKKK."
  ] };
  const note = { x: -8, y: -2, rows: [
    ".......KKKK........",
    "......KOOOOKK......",
    "......KOOOOOOKK....",
    "......KOYYOOOOOKK..",
    "......KOYOYYYOOOOK.",
    "......KOYOKOOYYOOK.",
    "......KOYOKKKOOOOOK",
    "......KOYOK..KOOOOK",
    "....KKKOYOK...KOOOK",
    "..KKYYGOYOK...KOOOK",
    ".KYYYYYGGOK....KKK.",
    "KYYYYYYGGOK........",
    "KGYYYGGGOHK........",
    "KGGGGGGOOHK........",
    ".KOOOOOHHK.........",
    "..KKHHHKK..........",
    "....KKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const a=t*Math.PI/24,x=Math.round(2*Math.sin(a)),y=Math.round(2*Math.cos(2*a));
    for(const side of [-1,1]){
      each(wing,(u,v,c)=>{
        const flap=Math.round((13-u)*.58*Math.sin(a*6));
        dot((side<0?u:54-u)+x,v+y+flap,c);
      });
    }
    turn(bell,27,10,.16*Math.sin(2*a)*180/Math.PI,x,y,true);
    const age=t%24;
    if(age>=3&&age<21){
      const dir=t<24?1:-1;
      paint(note,27+dir*Math.round(age*.95),41+Math.round(4*Math.sin(age/4)));
    }
    return canvas;
  };
})();
return bellfairy_iso;
},
function(){
const shiba_iso = (() => {
  // お手をする柴犬　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", t: "#ffdab3", p: "#ff90b5", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const curl = { x: -3, y: 20, rows: [
    ".........KKKKKKKK...........",
    "........KJTTTTJJJKKKK.......",
    ".......KTIIIIIITTTJJJK......",
    "......KTIIIIIIIIIIITJJK.....",
    ".....KTIIIIIIIIIIIIITJJK....",
    "....KOIIIIIFFFFFIIIIITJJK...",
    "...KHTIIIIFIIIIIIIIIIIOJJK..",
    "...KTIIIFFITTTTTIIIIIITJJHK.",
    "..KTIIIFIIIFFFFTTTTIIIIOJJK.",
    ".KOIIIFIITFFFFFFFFTTIIITJJHK",
    "KHTIIIFIFFFFFFFFFFTTIIITJJHK",
    "KHTIIFIFFFFFFFFFFFTTIIIOJJHK",
    "KHTIIFIFFFFFTTTFFFTTIITOJJHK",
    "KHTIFIIFFFTTTFFFFFTTIIOOJJHK",
    "KHOIIIIITTTIFFFFFFTTITOJJHHK",
    "KHOTIIIIIIIIFFFFFTTIIOOJJHK.",
    "KHOTIIIIIIJIFFFTTTIITOJJHHK.",
    "KHHTIIIIIITOITTTIIIOOOJJHK..",
    ".KHOIIIIIIIIIIIIIOOOOJJHHK..",
    ".KHOTIIIIIIIITITTTTTTJJJK...",
    ".KHOOTIIIIIIIIIIIIIIIITJJK..",
    ".KHHOOTIIIIIIIIIIIIIIIIOJJK.",
    "..KHHOOTIIIIIIIIIIIIIIITJJHK",
    "...KHHOOOTIIIIIIIIIIIIIOJJHK",
    "....KHHOOOTIIIIIIIIIIITOJJHK",
    ".....KHHJOOOTTTTTTTTTOOOJJHK",
    "......KHHHOOOOOOOOOOOOOJJHHK",
    ".......KHHHJJJJJJJJJJJJJHHK.",
    "........KKHHHHHHHHHHHHHHHK..",
    "..........KHHHHHHHHHHHHHK...",
    "...........KKKKKKKKKKKKK...."
  ] };
  const dog = { x: 8, y: -1, rows: [
    ".........KK...........................KK.....",
    "........KHHKKK.......................KHHKKK..",
    ".......KHHHHHHKK....................KHHHHHHK.",
    "......KHHHHHHHHHK..................KHHHHOHHK.",
    ".....KHHOOOOOHHHHK................KHHHHOOHHK.",
    ".....KHHOOOOOOHHHHK..............KHHHHOOOHHK.",
    ".....KHHOOtOOOOHHHHKKKKKKKKKKKK..KHHHOOOsHHK.",
    "......KHOOttOOOOOHHHOOOOOOOOOOOKKHHHHOOssHHK.",
    "......KHHOtttOOOOOOTTTTTOOOOOOOOOOHHOOsssHHK.",
    "......KHHOOttttOTTTTTTTTTTOOOOOOOOOOOssssHHHK",
    "......KHHOOttOTTTTTTTTTTTTTOOOOOOOOOOJsssOHHK",
    ".......KHOOtOTTTTTTTTTTTTTTOOOOOOOOOOOJsssHHK",
    ".......KHOOOTTTTTTTTTTTTTTTTOOOOOOOOOOJJssHHK",
    ".......KHOOTTTTTTTTTTTTTTTTOOOOOOOIIIIJJJsHHK",
    ".......KHOOTTTTTTTTIIIIIITTOOOOOOOIIIIIJJJHHK",
    ".......KOOOTTTTTTTIIIIIIITOOOOOOOOOIIIIJJJJHK",
    ".......KOOOTTTTTTTIIIIIITTOOOOOOOOOOOOJJJJJHK",
    ".......KOOOTTTTTTTTTTTTTOOOOOOOOOOOOOKKJJJJK.",
    "......KOOOOOTTTTTTTTTKKKOOOOOOOOOOOOKKWKIIJHK",
    "......KOOOOOOTTTTTTTKKWWKOOOOOOOOOOOKKKKIIJHK",
    "......KOOOOOOOOOOOOOKKWWKOOOOOOOOOOOKHHKIIIHK",
    "......KOIIOOOOOOOOOOKKKKKFFFFFFFDFFFFKKIIIIHK",
    "......KOIIIIOOOOOOOOKHHHKFFFFDDDDDqqFFFIIIIHK",
    "......KOOIIIIIOOOOOOFKKKFFFFFDDDDDqqFFFFFIIHK",
    "......KJOIIIIIIIOOOFFFFFFFFFqDDDDqqqKFFFFFIIK",
    ".......KOOIIIIIIPPPPFFFFFFFFFqqqqqqKFFFFFFFIK",
    ".......KJOIIIIIIPPPPFFFFFFFFFKqqqKKKFFFFFFFFK",
    ".......KJJIIIIIIIFFFFFFFFFFFFFFFHFFFFFHFFFFFK",
    "........KJJIIIIIIFFFFFFFFHFFFFFHFHHFHHFFFFFFK",
    ".........KJIIIIIIFFFFFFFFFHHFHHFFFFHFFFFFFFFK",
    "........KKTJIIIIIFFFFFFFFFFFHFFFFFFFFFFFFFFFK",
    "......KKTTTTIIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFK.",
    ".....KTTTTTTTJIIIIIFFFFFFFFFFFFFFFFFFFFFFFK..",
    "....KTTTTTTTTTTJIIIIFFFFFFFFFFFFFFFFFFFFFK...",
    "...KTTTTTTTTTTOTTHIIIIFFFFFFFFFFFFFFFFFKK....",
    "..KOTTTTTTTTTTOTTTTTIIIIFFFFFFFFFFFFFJK......",
    "..KTTTTTTTTTTOOTTTTTIIIIIFFFFFFFFFFFIHK......",
    ".KOTTTTTTTTTTOOTTTTTIIFFFFFFFFFFFFFFFJK......",
    ".KTTTTTTTTTTTOOTTTTTIIFFFFFFFFFFFFFFFJK......",
    ".KTTTTTTTTTTTOOOTTTIIIFFFFFFFFFFFFFFFIK......",
    "KOTTTTTTOTTTOOOOOOOIIIFFFFFFFFFFFFFFFIK......",
    "KOOTTTOTTTTTTOOOOOOIIIFFFFFFFFFFFFFFFIK......",
    "KOOTTTTTTTTTTOOOOOOIIIFFFFFFFFFFFFFFFIK......",
    "KOOOTTTTTTTTTOOOOOOIIIFFFFFFFFFFFFFFFIJK.....",
    "KOOOTTTTTTTTTOOOOOOIIIFFFFFFFFFFFFFFFIJK.....",
    "KOOOTTTTTTTTTTOOOOOIIIFFFFFFFFFFFFFFFIJK.....",
    "KOOTTTTTTTTTJJJOOOOOIIIFFFFFFFFFFFFFIOJK.....",
    ".KOOTTTTTTTJOOJJJOOOIIIFFFFFFFFFFFFFIOJK.....",
    ".KOOTTTTTTJOOOOOJJOOIIIFFFFFFFFFFFFFIOJK.....",
    ".KOOOOOOOJOOOOOOOJJJJIIIFFFFFFFFFFFITOJK.....",
    ".KOOOOOOOOOOOOOOOOHJJIIIIFFFFFFFFFIIFOJK.....",
    ".KOOOOOOOOOOOOOOOOJHHHIIIFFFFFFFFFIWFFFK.....",
    ".KOOOOOOOOOOOOOOOJJFJHHIIIIFFFFFIIWWFFFIK....",
    "..KOOOOOOOOOOOFFFFFFFFFTIIIIIIIIIWWWFFFITK...",
    "..KJOOOOOOOOOFFFFFFFFFFTTTIIIIIWWWFFFFIITK...",
    "...KJJOOOOOOFFFFFFFFFFFTTTIKFFIFFFIFFIITTK...",
    "....KJJJJJJJFFFFFFFFFTTTTTIKKIIFFFIIIITTK....",
    ".....KHJJJJJTTFFFFTTTTTTIIIK.KIIIIIITTTK.....",
    "......KKHHHHHTTTTTTTTTIIIIK...KKTTTTTKK......",
    "........KKKKKKIIIIIIIIIIIK......KKKKK........",
    "..............KKKKKIKKKKK....................",
    "...................K........................."
  ] };
  const paw = { x: 22, y: 31, rows: [
    ".....KKK.........",
    "...KKJJJKK.......",
    "..KTTTTTJJK......",
    ".KOTTTTTOJHK.....",
    ".KOTTTTTOJJK.....",
    "KHOTTTTTOJJHK....",
    "KHOTTTTTTJJHK....",
    "KHOTTTTTTOJHK....",
    "KHOTTTTTTOJJK....",
    "KHOTTTTTTOJJHK...",
    "KHOOTTTTTOJJHK...",
    ".KHOTTTTTOJJHK...",
    ".KHOTTTTTTJJHK...",
    ".KHOTTTTTTOJHK...",
    ".KHOTTTTTTOJJK...",
    ".KHOTTTTTTOJJHK..",
    ".KHOOTTTTTOJJHK..",
    "..KHOTTTTTOJJHK..",
    "..KHOTTTTTOJJHK..",
    "..KHOTTTWWFJJHK..",
    "..KHOWWWWWWFFIK..",
    "...KWWWWWWWFFFIK.",
    "...KWWWWWWWFFFIK.",
    "..KFWWWWWWFFFFITK",
    "..KFWWWWWFFFFIITK",
    "..KFFFFIFFFIIITTK",
    "...KFFFIFFIIIITK.",
    "...KIIIIIIIITTTK.",
    "....KTIIIITITTK..",
    ".....KKKTTTKKK...",
    "........KKK......"
  ] };
  const tongue = { x: 34, y: 26, rows: [
    ".....HHH....",
    "...HHMMMHHH.",
    ".HHMpMpMMMMH",
    "HMMppMppMMMH",
    "HMMppMppMMMH",
    "HMpppMpppMMH",
    ".HpppMpppMH.",
    ".HpppppppMH.",
    ".HMpppppMMH.",
    ".HMpppppMMH.",
    "..HMpppMMH..",
    "...HHMMHH...",
    ".....HH....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 60;
    const k=(t+24)%60;
    const reach=Math.min(1,Math.max(0,(k-6)/14),Math.max(0,(52-k)/12));
    turn(curl,17,42,(.18+reach*.34)*Math.sin(t*Math.PI/6)*180/Math.PI,1,-1,true);
    paint(dog);
    turn(paw,28,37,-1.22*reach*180/Math.PI,Math.round(7*reach),1-Math.round(2*reach),true);
    if(k>=18&&k<43)paint(tongue,0,Math.round(Math.sin(t*Math.PI/5)));
    return canvas;
  };
})();
return shiba_iso;
},
function(){
const waterflask_iso = (() => {
  // 旅人の水筒　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    h: "#512531", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", Z: "#1b285e", X: "#3bd7bf", T: "#ea9647",
    d: "#64ceff", I: "#ffdf9e", J: "#aa5128", z: "#9cffe7",
    Q: "#0b5263"
  };
  const flask = { x: -4, y: 0, rows: [
    "........................KKKKKKK.......................",
    "..................KKKKKKOOOOOHHKKKK...................",
    "..............KKKKOOOOOOOOOOOOOOOHHKKKK...............",
    ".............KOOOOOOOOOOOOOOOOOOOOOOOHHKKKKK..........",
    "...........KKOOOOOOOOOOOJJJJJOOOOOOOBOOVVVVVKK........",
    "..........KOOOOOOOJJJJJJJHHHJJJJJODABBDNNNNVVVK.......",
    ".........KOOOOJJJJJHHHHHHHhhhHHHJJSSABBBBNNNNVVK......",
    ".......KKOOOOJJHHHHHhhhhhhhhhhhhhHDSSBDDDDBNNVVQK.....",
    "......KOOOOJJJHHhhhhhhhhhhKKKhhhhhDDSSDDDDDBNNVVK.....",
    ".....KOOOOJJHHHhhhhhKKKKKK...KKKKNDDDSBDDDDDDNVVQK....",
    "....KOOOOJJHHhhhKKKK.......KKKKKQNNDDDBDDDDDDDVVQK....",
    "...KOOOJJJHHhhhK.......KKKKVVVVVNNNNDDDDDDDDDDBVQK....",
    "..KhOOOJHHHhhKK.....KKKVVVVVVVVNNNNNNNDDDBDDDDDDQK....",
    "..KhOOOHHhhhK.....KKVVVVVNNNNNNNNNNNNNNDDDBDDDDBDHK...",
    "..KhOOOHHhhKKKKKKKVVVVNNNNNNNNNNNNNNNNNNDDDBBBBBBHHK..",
    "..KOOOJHHhKHHHHHVVVVNNNUUUUUQNNNNNNNNNNNNDDDDSBBDHHhK.",
    ".KhOOOJHHhHHJTJHHVNNUUUUUUUUNNNNNNNNNNNNNNNDDDBDDHHhK.",
    ".KhOOOHHhhHJJJTJHHUUULUUUUUQNNNNNNNNNNNNNNVVDDDDDHHhK.",
    ".KhOOOHHhKHJJJJTJHHHLUUUUUUQNNNNNNNNNNNNNNVVQhOOOHHhK.",
    ".KhOOOHHhKHJOJJJTTJHHUUUNNNQNNNNNNNNNNNNNVVQQhOOOHHhK.",
    ".KhOOOHHhKHHJOJJJJTJHHNhhhhhNNNNNNNNNNNNVVQQVhJOOOHHK.",
    ".KOOOJHHhKVHHJOJJJJTJhhGYGGGhhNNNNNNNNNVVQQNVhJOOOHHhK",
    "KhOOOJHHhVVVHHJOOJJJhYYYYYYGGGhNNNNNNNVVQQNNNVhOOOHHhK",
    "KhOOOHHhVVVUUHHJJOJhYYYYYYYYGGOhNNNNVVVQQNNNNVhOOOHHhK",
    "KhOOOHHhVVUULUHHHJhYYYzzzzzXZGGOhVVVVQQQNNNNNVhOOOHHhK",
    "KhOOOHHVVVULUUUNHHhYYzIIIzzXXZGOhQQQQQQNNNNNNNhOOOHHhK",
    "KhJOOOHVVUULUUNNNhGYXzIIIzzXXZQOHhQQQNNNNNNNNNhOOOHHhK",
    "KhJOOOVVVULUUUNNNhGYXzzzzzXXXZQOHhNNNNNNNNNNNNOOOJHHhK",
    "KhhOOOVVUULUUNNNNhGYXzzzzXXXXZQOHhNNNNNNNNNNNNOOOJHHhK",
    ".KhJOOVVUULUNNNNNhGGXXXXXXXXZZQOHhNNNNNNNNNNNNOOOHHhhK",
    ".KhJOVVVULUUNNNNNhGGZXXXXXZZZQQHHhNNNNNNNNNNNNOOOHHhK.",
    ".KhhOVVUULUUNNNNNNhGGZZZZZZQQQHHhHHNNNNNNNNNNNOOJHHhK.",
    "..KhOVVUUUUNNNNNNNhOOOQQQQQQQHHHhJHHNNNNNNNNNVOOJHHhK.",
    "..KhJVVUUUUNNNNNNNNhOOOOOOOHHHHhJTJHHHNNNNNNNQOOHHhhK.",
    "..KhJVVUUUUNNNNNNNNNhHHHHHHHHHhJJJTTJHHNNNNNNQOJHHhK..",
    "..KhhVVUUUUNNNNNNNNNNhhHHHHHhhJOJJJJTJHHNNNNVOOJHHhK..",
    "...KhVVUUUUNNNNNNNNNNNNhhhhhNHHJOJJJJTJHHNNNQOJHHhhK..",
    "...KhVVUUUUNNNNNNNNNNNNNNNNNNNHHJOOJJJTJHHNVQJJHHhK...",
    "....KVVVUUUNNNNNNNNNNNNNNNNNNNNHHJJOJJJJJHNQJJHHhhK...",
    "....KVVVUUUNNNNNNNNNNNNNNNNNNNNNHHHJOJJJJHVQJHHhhK....",
    "....KVVVUUUNNNNNNNNNNNNNNNNNNNNUUNHHJOJJJHQHHHhhK.....",
    "....KQVVVUUUNNNNNNNNNNNNNNNNNUUNNNNHHJJJHHQHhhhK......",
    ".....KVVVNUUNNNNNNNNNNNNNNNUUNNNNNNNHHHHHQHhhhK.......",
    ".....KQVVVNUUNNNNNNNNNNNNUUNNNNNNNNNNNNQQHhhKK........",
    "......KVVVNNUUNNNNNNNUUUUNNNNNNNNNNNNNQQhhhK..........",
    "......KQVVVNNNUUUUUUUNNNNNNNNNNNNNNNVQQhhhK...........",
    ".......KQVVVNNNNNNNNNNNNNNNNNNNNNNNVQQhhKK............",
    ".......KQQVVVVNNNNNNNNNNNNNNNNNNNVVQQKKK..............",
    "........KQQVVVVNNNNNNNNNNNNNNNNVVQQQK.................",
    ".........KQQQVVVVVNNNNNNNNNNVVVQQQQK..................",
    "..........KKQQQVVVVVVVVVVVVVQQQQQKK...................",
    "............KQQQQQQVVVVVQQQQQQQKK.....................",
    ".............KKKQQQQQQQQQQQQKKK.......................",
    "................KKKKKKKKKKKK.........................."
  ] };
  const cap = { x: -8, y: -7, rows: [
    ".....KKKKKKK.....",
    "...KKCCCCCCCKK...",
    ".KKCWWWWWWWAACKK.",
    "KCWWAAAAAAAAAACCK",
    "KAAAAAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAK",
    "KSAAAAAAAAAAAABDK",
    "KSSACCCCCCASSBSDK",
    "KSSAASAASAASSBSDK",
    "KSSAASAASAASSBSDK",
    "KSSAASAASAASSBSDK",
    "KBSAAAAAAAASSBDDK",
    "KBSSSAAAAAASBDDDK",
    ".KKSSSSSSSSBBDKK.",
    "...KKSSSSSSBKK...",
    ".....KKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 72;
    const k=(t+28)%72;
    const pour=Math.max(0,Math.min(1,(k-13)/14,(55-k)/12));
    const loose=Math.max(0,Math.min(1,(k-4)/10,(66-k)/10));
    const a=1.06*pour;
    const spout=(x,y)=>[21+Math.round((x-21)*Math.cos(a)-(y-29)*Math.sin(a)),29+Math.round((x-21)*Math.sin(a)+(y-29)*Math.cos(a))];
    const [u,v]=spout(41,16),[x,y]=spout(40,8);
    const px=Math.round(x*(1-loose)+loose*(u+6*Math.cos(a)));
    const py=Math.round(y*(1-loose)+loose*(v+13));
    turn(flask,21,29,a*180/Math.PI,0,0,true);
    for(let i=0;i<6;i++){
      const h=i/6;
      const j=Math.round(u+h*(px-u)+2*loose*Math.sin(Math.PI*h));
      const b=Math.round(v+h*(py-v));
      disc("D",j,b,1);
      dot(j,b,"A");
    }
    turn(cap,0,0,(.73-loose*1.23)*180/Math.PI,px,py,true);
    for(const start of [26,34]){
      const h=k-start;
      if(h>=0&&h<11){
        const x=49+Math.round(6*Math.sin(h*.15)),y=34+Math.round(h*h*.15);
        disc("b",x,y,2);
        disc("d",x,y,1);
        dot(x,y-1,"W");
      }
    }
    return canvas;
  };
})();
return waterflask_iso;
},
function(){
const lollipop_iso = (() => {
  // うずまきキャンディ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#257c51"
  };
  const stick = { x: -1, y: 0, rows: [
    "..............................KKKKKKKKKKK...................",
    "...........................KKKRRRRRRRRRRRKKK................",
    "........................KKKRRPPPPPRRRRRRRRRRKKK.............",
    ".......................KRRPPPPPPPPPPPRRRRRRRRRRK............",
    ".....................KKRPPPPPPPPPPPPPPRRRRRRRRRRKK..........",
    "....................KRPPPPPPPPPPPPPPPPPRRRRRRRRRRRK.........",
    "...................KRPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRK........",
    "..................KRPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRK.......",
    ".................KRPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRREK......",
    "................KRPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRREK.....",
    "...............KRPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRREEK....",
    "...............KPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRREK....",
    "..............KRPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRREEK...",
    ".............KRPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREEMK..",
    ".............KRPPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREEEK..",
    ".............KRPPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRREEEK..",
    "............KRPRPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRREEEMK.",
    "............KRPRPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRREEEMK.",
    "............KPRRPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRREEEEK.",
    "...........KRPRRPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRREEEMMK",
    "...........KRRRRRPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "...........KRRRRRRPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "...........KRRRRRRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRREEEEEMMK",
    "...........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMK",
    "...........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK",
    "...........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMK",
    "...........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMK",
    "...........KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMMK",
    "............KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMK.",
    "............KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMK.",
    "............KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMK.",
    ".............KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMMMK..",
    ".............KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMMK..",
    ".............KERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMMMK..",
    "..............KERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMMMMK...",
    "...............KERRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMMMMMK....",
    "...............KEEERRRRRRRRRRRRRRRRRREEEEEEEEEEMMMMMMMMK....",
    "...............KSEEEERRRRRRRRRRRRREEEEEEEEEEEEMMMMMMMMK.....",
    "..............KSWWEEEEEEERRRREEEEEEEEEEEEEEEMMMMMMMMMK......",
    ".............KSWWWWEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMK.......",
    "............KSWWWWCSEEEEEEEEEEEEEEEEEEEEMMMMMMMMMMMK........",
    "...........KSWWWWCSSSMEEEEEEEEEEEEEEEEMMMMMMMMMMMMK.........",
    "..........KSWWWWCSSSBBKMMMEEEEEEEEMMMMMMMMMMMMMMKK..........",
    ".........KSWWWWCSSSBBK.KMMMMMMMMMMMMMMMMMMMMMMMK............",
    "........KSWWWWCSSSBBK...KKKMMMMMMMMMMMMMMMMMKKK.............",
    ".......KBWWWWCSSSBBK.......KKKMMMMMMMMMMMKKK................",
    ".......KCWWWCSSSBBK...........KKKKKKKKKKK...................",
    "......KSWWWCCSSBBK..........................................",
    ".....KSWWWCCSSBBK...........................................",
    "....KSWWWCCSSSBK............................................",
    "...KSWWWCCSSSBBK............................................",
    "..KSWWWCCSSSBBK.............................................",
    ".KSWWWCCSSSBBK..............................................",
    "KBWWWCCSSSBBK...............................................",
    "KCCWCCSSSBBK................................................",
    "KBCCCSSSBBK.................................................",
    "KBSCSSSBBK..................................................",
    "KBBBBBBBK...................................................",
    ".KBBBBBK....................................................",
    "..KKKKK....................................................."
  ] };
  const candy = { x: 14, y: -1, rows: [
    ".....................RRR.....................",
    "................RRRRRRRRRRRRR................",
    ".............RRRRRRRRRRRRRRRRRRR.............",
    "...........RRPPPPPPPRRRRRRRRRRRRRR...........",
    "..........RPPPPPPPPPPPRRRRRRRRRRRRR..........",
    "........RPPPPPPWWWWWWWWWWWRRRRRRRRRRC........",
    ".......RPPPPPWWWWWWWWWWWWWWWWRRRRRRRRC.......",
    "......RPPPPWWWWWWWWWWWWWWWWWWWRRRRRRRRC......",
    ".....RPPPPWWWWWWWWWWWWWWWWWWWWWWRRRRRRRC.....",
    "....RPPPWWWWWWWWWWWWWWWWWWWWWWWWWRRRRRRCC....",
    "....RPPWWWWWWWWWPPPPPPPPPWWWWWWWWWRRRRRRC....",
    "...RPPPWWWWWWWPPPPPPPPPPPRRWWWWWWWWRRRRRRC...",
    "...PPPWWWWWWWPPPPPPPPPPPPRRRRWWWWWWRRRRRRC...",
    "..RPPWWWWWWWPPPPPPPPPPPPPRRRRRWWWWWWRRRRRRC..",
    "..RPPWWWWWWPPPPPPPPPPPPPPRRRRRRWWWWWRRRRRRC..",
    ".RRPWWWWWWPPPPPPPWWWWWWWPRRRRRRWWWWWCRRRRRCC.",
    ".RPPWWWWWPPPPPPPWWWWWWWWWWRRRRRRWWWWCRRRRRCC.",
    ".RPWWWWWWPPPPPPWWWWWWWWWWWWRRRRRWWWWCRRRRREC.",
    ".RPWWWWWPPPPPPWWWWWWWWWWWWWRRRRRRWWWCCRRRREC.",
    "RRRWWWWWPPPPPWWWWWWWWWWWWWWWRRRRRWWCCCRRRRECC",
    "RRWWWWWWPPPPPWWWWWWPPRPWWWWWRRRRRWWCCCRRRRECC",
    "RRWWWWWPPPPPPWWWWWPPPPPRWWWWRRRRRWWCCCRRRRECC",
    "RRWWWWWPPPPPWWWWWPPRRPRREWWWRRRRRWCCCCRRRRECC",
    "RRWWWWWPPPPPWWWWWPRRRRRRWWWRRRRRWWCCCCRRREECC",
    "RRWWWWWPPPPPWWWWWRRRRREWWWRRRRRRWCCCCRRRREECC",
    "RRWWWWWRPPPPWWWWWRRRRRRRRRRRRRRRCCCCCRRRRECCC",
    ".RWWWWWRRRRRWWWWWWRRRRRRRRRRRRRWCCCCCRRREECC.",
    ".RWWWWWWRRRRRWWWWWRRRRRRRRRRRRWCCCCCRRRREECC.",
    ".RRWWWWWRRRRRWWWWWWRRRRRRRRRRWCCCCCCRRREECCC.",
    ".RRWWWWWRRRRRRWWWWWWWRRRRRRRWCCCCCCRRRREECCS.",
    "..RWWWWWWRRRRRWWWWWWWWWWWWWWCCCCCCRRRREECCC..",
    "..RWWWWWWRRRRRRWWWWWWWWWWWWCCCCCCRRRREEECCS..",
    "...RWWWWWWRRRRRRWWWWWWWWWWCCCCCCRRRREEECCC...",
    "...RWWWWWWRRRRRRRRWWWWWWCCCCCCCRRRRREECCCS...",
    "....RCWWWWWRRRRRRRRRWWCCCCCCCRRRRRREEECCS....",
    "....RRCCWWWWRRRRRRRRRRRRRRRRRRRRRREEECCCS....",
    ".....RCCCCCWWRRRRRRRRRRRRRRRRRRREEECCCCS.....",
    "......RCCCCCCCCRRRRRRRRRRRRRRRREEECCCCS......",
    ".......RCCCCCCCCRRRRRRRRRRRRRREECCCCCS.......",
    "........RCCCCCCCCCCRRRRRRRRREECCCCCCS........",
    "..........CCCCCCCCCCCCCCCCCCCCCCCCS..........",
    "...........CCCCCCCCCCCCCCCCCCCCCCS...........",
    ".............CCCCCCCCCCCCCCCCCCS.............",
    "................CCCCCCCCCCCCS................",
    ".....................CCS....................."
  ] };
  const gloss = { x: 13, y: -2, rows: [
    "...................KKKKKKKKK...................",
    "...............KKKKPPPPPPPPPKKKK...............",
    ".............KKPPPPPP.....PPPPPPKK.............",
    "...........KKPPPP.............PPPPKK...........",
    "..........KPPP...................PPPK..........",
    ".........KPP........WWW............PPK.........",
    "........KPP.....WWWW................PPK........",
    ".......KPP...WWW.....................PPK.......",
    "......KPP....WW.......................PPK......",
    ".....KPP...WWWW........................PPK.....",
    "....KPP..WWWWWW.........................PPK....",
    "...KPP..WWWWWWW..........................PPK...",
    "...KP..WWWWWWW............................PK...",
    "..KPP.WWWWWWW.............................PPK..",
    "..KP..WWWWWW...............................PK..",
    ".KPP..WWWW.................................PPK.",
    ".KPP.WWW...................................PPK.",
    ".KP..WWW....................................PK.",
    "KPP..WWW....................................PPK",
    "KPP.........................................PPK",
    "KPP..CC.....................................PPK",
    "KP...CC......................................PK",
    "KP...........................................PK",
    "KP...........................................PK",
    "KP...........................................PK",
    "KP...........................................PK",
    "KPP.........................................PPK",
    "KPP.........................................PPK",
    "KPP.........................................PPK",
    ".KP.........................................PK.",
    ".KEE.......................................EEK.",
    ".KEE.......................................EEK.",
    "..KE.....................................P.EK..",
    "..KEE...................................P.EEK..",
    "...KE...................................P.EK...",
    "...KEE.................................P.EEK...",
    "....KEE...............................P.EEK....",
    ".....KEE...........................WW.PEEK.....",
    "......KEE..........................WWPEEK......",
    ".......KEE.........................PPEEK.......",
    "........KEE......................PP.EEK........",
    ".........KEE...................PP..EEK.........",
    "..........KEEE...............PP..EEEK..........",
    "...........KKEEEE.............EEEEKK...........",
    ".............KKEEEEEE.....EEEEEEKK.............",
    "...............KKKKEEEEEEEEEKKKK...............",
    "...................KKKKKKKKK..................."
  ] };
  const ribbon = { x: 1, y: 25, rows: [
    "....KKKK..........................",
    ".KKKaaaaKK........................",
    "KaaaccdaaaKK......................",
    "KaaacddddaaaKK....................",
    "KaacdddddddaaaKK..................",
    "KaacccdddddddaaaK.................",
    "KaccccccddddddaaaK................",
    "KaacccccccdddddaaK................",
    "KaacccccccccdddaaaK...............",
    "KaaaccaaccccccdddcaK..............",
    "KaaaccccaaaacdddddccK.............",
    ".KaaacccccccddddddccbK............",
    "..KaaaaaaaccddnnddccbKKKKKKK......",
    "..KbaaaaaaacddnndcccbaaaaaaaK.....",
    ".KbbbaaaaaacddddcccbbaacaaaaaK....",
    ".KaabbbbbbbccccccccbbacccaaaaK....",
    ".KaaaaaabbbbcccccbbbacccccaaaaK...",
    "KaaaaaKKKKKKbbbbbbbaacccccccaaaK..",
    ".KKKKK......KabbbaaacaaccccccaaK..",
    ".............KKaaaaccccaacccccaaK.",
    "..............KabbaacccccaacccaaK.",
    ".............KabbbaaaacccccaccaaaK",
    ".............KabbbbaaaacccccccaaK.",
    "............KabbbbbbaaaaccccccaaK.",
    "............KabbbbbbbaaaaaccccaK..",
    "...........KabbbbbbbbaaaaaaaaaaK..",
    "...........KabbabbbbbaaKaaaaaaK...",
    "..........KabaaaabbbaaK.KKKKKK....",
    "..........KaaaaKKaabaaK...........",
    ".........KaaKKK..KaaaaK...........",
    "..........KK......KKaaK...........",
    "....................KaK...........",
    ".....................K............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const a=t*Math.PI/24;
    paint(stick);
    turn(candy,36,21,7.5*t,0,0,true);
    paint(gloss);
    turn(ribbon,17,39,.19*Math.sin(3*a)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return lollipop_iso;
},
function(){
const seaplane_iso = (() => {
  // 湖の水上飛行機　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", d: "#64ceff",
    Q: "#0b5263"
  };
  const plane = { x: -1, y: 3, rows: [
    ".............................................KKKKK............",
    ".......KKK.................................KKqqqqqKKKK........",
    "....KKKqqqK..............................KKqqRPPPMqqqqK.......",
    "...KqqqMMMqK...........................KKqqRPPRRRPPPRMqK......",
    "..KqMRRRMMMqK........................KKqqRWWRRRRRRRRRRMqK.....",
    "..KqMRRRRRRMqK.....................KKqqRWWWWWWRRRRRRREEqK.....",
    "...KqMRRRRRRMqK..................KKqqRWWWWWWWWWWRRREERRRqK....",
    "...KqMRRRRRRRMqK...............KKqqRPPRRWWWWWWWWWEERRRRMqK....",
    "...KqMRRRRRRRMMqKKKK.........KKqqRPPRRRRRRWWWWWEEWWWRMMqK.....",
    "....KqMRRRRRRRMqqqqqKK.....KKqqRPPRRRRRRRRRRWEEWWWWMMMMqK.....",
    "....KqMRRRRRRRRMqEEEqqK..KKqqRPPRRRRRRRRRRREERWWWMMMMMqK......",
    "....KqMRRRRRRRRRMqPPEEqKKqqRPPRRRRRRRRRRREERRRRMMMMMqqK.......",
    ".....KqMRRRRRRRRRMqEEqKqqRPPRRRRRRRRRRREERRRRMMMMMqqDDK.......",
    "...KKqqMRRRRRRRRRMMqqqqRPPRRRRRRRRRRREERRRRMMMMMqqDDDDDK......",
    "..KqqPqMRRRRRRRRRRMqqRPPRRRRRRRRRRREERRRRMMMMMqqDDDKDDDK......",
    ".KqPPEEqMRRRRRRRRqqRPPRRRRRRRRRRREERRRRMMMMMqqDDDDDqDDDKK.....",
    "KqEEEEEqMRRRPPPqqRPPRRRRRRRRRRREERRRRMMMMMqqKKDDDDPPDDDqqK....",
    ".KqEEEEEqMMRRqqWWPRRRRRRRRRRREERRRRMMMMMqqQqqqDDDDRRDDDRMqK...",
    "..KqEEEEqMMqqWWWWWWRRRRRRRRRRRRRRMMMMMqqddQQqqDDDRRRDDDRRMqK..",
    "..KqEEEEEqqWWWWWWWWWWWRRRRRRRRRMMMMMqqdddddPPPDDDqRRDDDREEqK..",
    "...KqEEqqRPPRWWWWWWWWWWWRRRRRMMMMMqqdddddPPPPPPDRRqRRDEERRRqK.",
    "....KqqRPPRRRRRWWWWWWWWWWWRMMMMMqqQQddddPPPPPPPPCCAqqERRRRMqK.",
    "...KqRPPRRRRRRRRRRWWWWWWWMMMMMqqRRRRQQdPPPPPPPCCCCCAAqWRMMqK..",
    "...KqRRRRRRRRRRRRRRRWWWMMMMMqqWWWRRRRRQPPPPPPCCCCCCAABqMMMqK..",
    "..KqMRRRRRRRRRRRRRRRRMMMMMqqRWWWWWWRRRRPPPPPPCCCCCCAABqMMqK...",
    "..KqMMRRRRRRRRRRRRRMMMMMqqMMRRRWWWWWWRRPPPPPACCCCCCAABDqqK....",
    "...KqMMRRRRRRRRRRMMMMMqqMMMMMMRRRWWWWWRRPPPPACCCCCAAABDqK.....",
    "....KqMMMMMMMMMMMMMMqqKqqMMMMMMMRRRWWWRRRRRRACCCCAAABBDqK.....",
    ".....KqMMMMMMMMMMMqqDDDqRqqqMMMMMMRRRWERRRRRAAAAAAAABBDqK.....",
    "......KqqqqMMMMMqqDKDDDPPRRRqqMMMMMMMRRRRRRRBAAAAAABBDDqK.....",
    ".......KKKKqqqqqDDqqDDDRRRRRRRqqMMMMMMMEEEEEEBAAABBBDDqK......",
    "..........KDDDDDDqWWDDDRRRRRRRRRqqMMMMMMEEEEEBBBBBBDDDqK......",
    "..........KDDDDDDWWWDDDRRRRRRRRRRRqqqMMMMMMMMMDBBDDDDqK.......",
    "..........KKDDDDWWWWDDDWWRRRRRRRRRMMMqqMMMMMMMMMDDDqqK........",
    "........KKqqDDDDWWWWDDDWWWWRRRRRMMMMMqqqqMMMqqqqqqqDK.........",
    ".......KqqRPDDDRRRWWDDDWWWWWWRMMMMMqqAAAAqqqWWWqqqDDK....KKK..",
    "......KqRPPRDDDRRRRRRDWWWWWWMMMMMqqBBAAAAAAAAAAWWWqqqKKKKqqqK.",
    "......KqRRRRRDRRRRRRRRRWWWMMMMMqqDDBBBBBAAAAAAAAAAWWWqqqqWWAqK",
    ".....KqMRRRRRRRRRRRRRRRRMMMMMqqKDDDBBBBBBBAAAAAAAAAAAWWWWAABqK",
    ".....KqMMRRRRRRRRRRRRRMMMMMqqKK.KDDDqqBBBBBBBAAAAAAAAAAAAAABqK",
    "......KqMMRRRRRRRRRRMMMMMqqqKKK.KDDDKKqqqBBBBBBBAAAAAAAAAABqK.",
    ".......KqMMMMMMMMMMMMMMqqWWWqqqKKDDDK.KKKqqqBBBBBBBAAAAAABBqK.",
    "........KqMMMMMMMMMMMqqAAAAAWWWqqqDDK....KKKqqqBBBBBBBBBBBBqK.",
    ".........KqqqqMMMMMqqAAAAAAAAAAWWWqqqKKKKqqqKKKqqBBBBBBBBqqK..",
    "..........KKKKqqqqqBBBBBAAAAAAAAAAWWWqqqqWWAqK.KKqqqBBBqqKK...",
    "..............KKKqqBBBBBBBAAAAAAAAAAAWWWWAABqK...KKKqqqKK.....",
    ".................KKqqqBBBBBBBAAAAAAAAAAAAAABqK......KKK.......",
    "...................KKKqqqBBBBBBBAAAAAAAAAABqK.................",
    "......................KKKqqqBBBBBBBAAAAAABBqK.................",
    ".........................KKKqqqBBBBBBBBBBBBqK.................",
    "............................KKKqqBBBBBBBBqqK..................",
    "...............................KKqqqBBBqqKK...................",
    ".................................KKKqqqKK.....................",
    "....................................KKK......................."
  ] };
  const rotor = { x: -5, y: -16, rows: [
    ".....KK....",
    "..KKKDDK...",
    ".KDDDDDK...",
    ".KDDDDDDK..",
    "KDDBDDDDK..",
    "KDDBDDDDK..",
    "KDDBDDDDK..",
    ".KDBDDDDK..",
    ".KDDBDDDK..",
    ".KDDBDDDK..",
    ".KDDBDDDK..",
    "..KDBDDK...",
    "..KDBDDK...",
    "..KDDDDK...",
    "..KDDDDK...",
    "...KDDDK...",
    "...KDDDK...",
    "...KDDDK...",
    "...KDDDDK..",
    "...KDDDDK..",
    "...KDDDDK..",
    "...KDDDBK..",
    "..KDDDDBDK.",
    "..KDDDDBDK.",
    "..KDDDDBDK.",
    "..KDDDDBDK.",
    "..KDDDDBDDK",
    "..KDDDDBDDK",
    "..KDDDDDDDK",
    "..KDDDDDDK.",
    "..KDDDDDDK.",
    "...KKDDDK..",
    ".....KKK..."
  ] };
  const hub = { x: 46, y: 26, rows: [
    ".....K.....",
    "..KKKGKKK..",
    ".KGYYYYGOK.",
    ".KYYYYYGGK.",
    "KYYYYYGGOOK",
    "KGYYYGGGOHK",
    "KGGGGGGOOHK",
    ".KGGGOOOHK.",
    ".KHOOOHHHK.",
    "..KKKHKKK..",
    ".....K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const t = frame % 60;
    const k=(t+19)%60;
    const fly=Math.max(0,Math.min(1,(k-11)/21,(55-k)/15));
    const dy=-Math.round(8*fly);
    turn(plane,23,30,-.13*fly*180/Math.PI,0,dy,true);
    const x=-Math.round(1.4*fly),y=dy-Math.round(3.4*fly);
    const spin=Math.cos(t*Math.PI/3);
    each(rotor,(u,v,c)=>dot(51+x+u,31+y+Math.round(v*spin),c));
    paint(hub,x,y);
    if(fly<.68){
      for(let i=0;i<7;i++){
        const age=(k+3*i)%12;
        const v=48-Math.round(5*Math.sin(age*Math.PI/12))+i%3;
        disc("d",13+i-age,v,2);
        line("W",12+i-age,v-1,13+i-age,v-1);
      }
    }
    return canvas;
  };
})();
return seaplane_iso;
},
function(){
const snowdrop_iso = (() => {
  // 春待ちスノードロップ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };
  const stem = { x: -1, y: 0, rows: [
    "..........................KKKKKKKKKKK..........",
    "........................KKNNNNNNNNNNNKK........",
    ".......................KNNUUUUUUUUUNNNNKK......",
    ".....................KKNUUNNNNNNNNNUUNNNNKK....",
    "...................KKNNUNNNNVVLLLLVNNUUNNNNK...",
    "..................KNNUUNNNLLLLVVVVVVVNNUUNNNK..",
    ".................KNUUNNNLLVKKKKKKKKKVVVNNUNNK..",
    ".................KUNNNNLVKK.........KKVVVUNNVK.",
    "................KNUNNLLVK.............KKVUNNNK.",
    "................KUNNLVKK...............KVNUNNK.",
    "...............KNUNNLK..................KVUNNVK",
    "...............KUNNLVK..................KVUNNVK",
    "..............KNUNNLK...................KVUNNVK",
    ".K............KUNNLVK...................KVNNNVK",
    "KVK..........KNUNNLK.....................KVVVK.",
    "KVVK.........KUNNLVK......................KVK..",
    "KVVVK.......KNUNNLK........................K...",
    "KVUVK.......KUNNLVK............................",
    "KVLNVK.....KVUNNLK.............................",
    "KVLUVVK....KVUNLVK.............................",
    "KVNLNVVK...KVUNLVK.............................",
    "KVNLUNVK...KVUNLVK.............................",
    "KVNLUNVVK..KVUNLVK.............................",
    "KVNULUNVVK.KVUNLVK............K................",
    "KVVULUNVVK.KVUNLVK...........KVK...............",
    "KVVULUUNVVKKVUNLVK.........KKUVK...............",
    "KVVNULUNNVKKNUNLVK........KVUUVK...............",
    "KVVNULUUNVVKUNNLVK.......KVNUULK...............",
    "KVVNULUUNNVVUNLVK.......KVNUULVK...............",
    "KVVNUULUUNVVUNLVK.......KVNUULVK...............",
    ".KVNUULUUNVVUNLVK......KVNUULNVK...............",
    ".KVNUULUUUNVUNLVK.....KVVNUULNVK...............",
    ".KVVNUULUUNVUNLVK.....KVNUULUNVK...............",
    "..KVNUULUUNVVNLVK....KVVNUULUVVK...............",
    "..KVNUUULUNVVNLVK....KVVUULUUVVK...............",
    "..KVVNUULUUNVVLVK...KVVNULUUNVVK...............",
    "...KVNUUULUNVVNNK..KVVVUULUUNVVK...............",
    "...KVNNUULUNVVNNK..KVVNULUUNNVVK...............",
    "...KVVNUUULNVVVNVKKVVVUULUUNNVVK...............",
    "...KVVNNUULUVVVNVKKVVNULUUNNNVVK...............",
    "....KVNNUUULNVVNVKVVVUULUNNNNVVK...............",
    "....KVVNNUULNVVVNKVVVULUUNNNVVVK...............",
    "....KVVNNUUULVVVNKVVNULUNNNNVVK................",
    ".....KVNNNUULVVVNVVVNLUUNNNVVVK................",
    ".....KVVNNUUULVVVVVVULUNNNVVVK.................",
    ".....KVVNNNUULVVVVVVLUNNNVVVVK.................",
    "......KVVNNUUNVVVVVNLUNNNVVVK..................",
    "......KVVNNNUNVVVVVNLNNNVVVK...................",
    ".......KVVNNUUVVVVVLUNNVVVVK...................",
    "........KVVNNUNVVVNLNNNVVVK....................",
    "........KVVVNUNVVVLNNNVVVVK....................",
    ".........KVVNNNVVVLNNVVVVK.....................",
    "..........KVVNNVVNNNNVVVK......................",
    "...........KVVNVVNNNVVVVK......................",
    "...........KVVNVVNNVVVVK.......................",
    "............KVVVVNVVVVVK.......................",
    ".............KVVNNVVVVK........................",
    ".............KVVNVVVVK.........................",
    "..............KVVVVVK..........................",
    "...............KVVKK...........................",
    "................KK............................."
  ] };
  const bell = { x: 26, y: 8, rows: [
    "..............KKKKK.............",
    "............KKLLLUUKK...........",
    "...........KLLLLLLUUNK..........",
    "..........KLLLLLLLLUUNK.........",
    ".........KULLLLLLLUUUNVK........",
    ".........KULLLLLLUUUUNVK........",
    ".........KULLLLLUUUUNNVK........",
    ".........KUUUUUUUUUNNNVK........",
    ".........KNUUUUUUUNNNVVK........",
    "........KSSNNNNNNNNVVVSK........",
    ".......KSSWWVNNNNVVVVCSSK.......",
    "......KSSWWVVVVVVVVVVWCSSK......",
    "......KSSWWVVNNNNNNNVWWCSK......",
    ".....KSSWWVVVNNNNNNNVVWWSSK.....",
    ".....KSSWWVVNNNNNNNNNVWWCSK.....",
    ".....KSCWWVVNNNNNNNNNVVWWSSK....",
    "....KSSWWVVNNNNNNNNNNNVWWSSK....",
    "....KSCWWVVNNNNLLLNNNNVWWCSK....",
    "....KSCWWVVNNLLLLLLLNNVVWWSSK...",
    "...KSCWWWVVNNLLLLLLLNNVVWWSSK...",
    "...KSCWWWVVNLLLLLLLLLNVVWWWSK...",
    "..KSSCWWCVVNLLLLLLLLLNVVWWWSSK..",
    "..KSCWWCCVVNLNLLLLLNLNVVWWWSSK..",
    "..KSCWCCCCVNLLNLLLNLLNVVCWWWSSK.",
    ".KSSCCCCCCVNLLLNLLNLLNVVCCCWSSK.",
    ".KSSCCCCCCVVLLLNLNLLLVVCCCCCSSK.",
    ".KSCCCCCCSCVLLLLNLLLLVVCCCCCCSSK",
    ".KSCCCCSSSSVVLLLLLLLVVVCCCCCCSSK",
    ".KSCCCSSSSSSVLLLLLLLVVSSCCCCCSSK",
    "KSCCCSSSSKSSVVNLLLNVVVSSSCCCSSSK",
    "KSCSSSSKK.KKSVVVVVVVVKKKSSSCSSK.",
    "KSSSSKK.....KKSVVVVKK...KKSSSSK.",
    "KSSKK.........KKSSK.......KKSSK.",
    ".KK.............KK..........KK.."
  ] };
  const left = { x: 32, y: 17, rows: [
    "..........K..",
    "........KKAK.",
    ".......KAWAK.",
    ".....KKAWWAK.",
    "....KAAWWWAK.",
    "...KAAWWWWAK.",
    "...KAWWWWWWAK",
    "..KAAWWWWWWAK",
    "..KAAWCWWWWAK",
    "..KAWWCWWWWAK",
    "..KAWCWWWWWAK",
    ".KAAWCWWWWWAK",
    ".KAAWCWWWWWK.",
    ".KAWWCWWWWAK.",
    "KAAWCWWWWWAK.",
    "KAAWCWWWWWK..",
    "KAAWCWWWWWK..",
    ".KAWCWWWWK...",
    ".KAAWCWWWK...",
    ".KAAWCWWAK...",
    ".KAAWCWAK....",
    "..KAWWAAK....",
    "..KAWAAK.....",
    "..KAAKK......",
    "...KK........"
  ] };
  const right = { x: 41, y: 17, rows: [
    "..K..........",
    ".KAKK........",
    ".KAWAK.......",
    ".KAWWAKK.....",
    ".KAWWWAAK....",
    ".KAWWWWAAK...",
    "KAWWWWWWAK...",
    "KAWWWWWWAAK..",
    "KAWWWWAWAAK..",
    "KAWWWWAWWAK..",
    "KAWWWWWAWAK..",
    "KAWWWWWAWAAK.",
    ".KWWWWWAWAAK.",
    ".KAWWWWAWWAK.",
    ".KAWWWWWAWAAK",
    "..KWWWWWAWAAK",
    "..KWWWWWAWAAK",
    "...KWWWWAWAK.",
    "...KWWWAWAAK.",
    "...KAWWAWAAK.",
    "....KAWAWAAK.",
    "....KAAWWAK..",
    ".....KAAWAK..",
    "......KKAAK..",
    "........KK..."
  ] };
  const snow = { x: 33, y: 31, rows: [
    "......BBBBB......",
    "....BBCCCCABB....",
    "..BBWWWWWWCCABB..",
    ".BCWWWWWWWCCCASB.",
    ".BWWWWWWWWWCCWAB.",
    "BCWWWWWWWWWCAASSB",
    "BCWWWWWWWWWAAASBB",
    "BACWWWWWWWAAASSBB",
    ".BAACWWWAAASSSBB.",
    ".BSAAAAAASSSBBBB.",
    "..BBSSSSSSBBBBB..",
    "....BBBBBBBBB....",
    "......BBBBB......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const recoil=t>=12?Math.sin((t-12)*Math.PI/9)*(60-t)/48:0;
    const angle=.34*recoil;
    paint(stem);
    turn(bell,42,14,angle*180/Math.PI,0,0,true);
    const gap=.32*Math.max(0,Math.min(1,(t-11)/8,(53-t)/8));
    turn(left,42,14,(angle+gap)*180/Math.PI,0,0,true);
    turn(right,42,14,(angle-gap)*180/Math.PI,0,0,true);
    if(t<13||t>=53)paint(snow);
    else if(t<25){
      const age=t-12;
      const y=Math.round(age*age*.14);
      paint(snow,Math.round(age/2),y);
      disc("C",37,37+y,1);
    }
    return canvas;
  };
})();
return snowdrop_iso;
},
function(){
const pocketradio_iso = (() => {
  // 携帯ラジオ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", R: "#f43c49", O: "#ca7026",
    H: "#733828", q: "#363047", X: "#3bd7bf", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", k: "#63515a",
    Q: "#0b5263"
  };
  const radio = { x: -3, y: -6, rows: [
    "......................................................KKK...",
    ".....................................................KCCAK..",
    "....................................................KCCCCAK.",
    "...................................................KCCCCAASK",
    "...................................................KACCAASBK",
    "...................................................KAAAASSBK",
    "..................................................KASSSSSBK.",
    ".................................................KBASSBBBK..",
    ".................................................KASSBBKK...",
    "................................................KASSBBK.....",
    "...............................................KASSBBK......",
    "..............................................KASSBBK.......",
    ".............................................KBASSBK........",
    ".............................................KASSBBK........",
    "............................................KKKSBBK.........",
    ".....................................KKKKKKKHHHKKK..........",
    "...................................KKKKKHHHHHIIIIKK.........",
    "................................KKKKHHHHHIIIIIIIIIIK........",
    "............................KKKKHHHHHIIIIIIIIIIIIIIIKK......",
    ".........................KKKHHHHHIIIIIIIIIIIIIIIIIHHHIK.....",
    ".....................KKKKHHHHIIIIIIIIIIIIIIIIIHHHHIHHHHK....",
    ".................KKKKHHHHHIIIIIIIIIIIIIIIIHHHHIIIITTOOJHK...",
    ".........KKKKKKKKHHHHHIIIIIIIIIIIIIIIIHHHHIIIITTTTTTOOJHK...",
    ".......KKKKKKHHHHHIIIIIIIIIIIIIIIIHHHHIIIITTTTTTTTTTOOJHK...",
    ".....KKKKHHHHHIIIIIIIIIIIIIIIIIHHHIIIITTTTTTTTTTTTJJJOJHK...",
    "....KHHHHHIIIIIIIIIIIIIIIIIHHHHIIITTTTTTTTTTTTJJJJBBJOJHK...",
    "...KHHIIIIIIIIIIIIIIIIIHHHHIIIITTTTTTTTTTTJJJJBBBBFBJOJHK...",
    "..KHHIIIIIIIIIIIIIIHHHHIIIITTTTTTTTTTTJJJJBBBBFBFBFBJOJHK...",
    ".KHHIIIIIIIIIIIHHHHIIIITTTTTTTTTTTTTJJBBBBFBFBFFFBFBJOJHK...",
    ".KHIIIIIIIIHHHHIIIITTTTHHHTHHTTTTTTTJBFBFBFFFBFFFFFBJOJHK...",
    "KHHIIIIIIIHIIIITTTTHHHHkkkHkkHTHTTTTJBFFFBFFFFFFFFFBJOJHK...",
    "KHIIIIIIIHHTTTTTTTTkkkkKKKkKkkHHHTTTJBFFFFFFFFFFFFBBJOJHK...",
    "KHIIIIIIHOTTTTTTHHHKKKKKDBKKKKkkHTTTJBFFFFFFFFBBBBJJJOJHK...",
    "KHIIIIIIJOTTTTTHkkkBKDBKBBKKKKKKkHHTJBFFFFBBBBJJJJTTOOJHK...",
    "KHIIIIIHJOTTTTTkkKDBKBBKKKKDBKKKkHHTJBBBBBJJJJTTTTHTOOJHK...",
    "KHIIIIIHJOTTTHHKKKBKKKKKDBKBBKKKKkHTJBJJJJTTTTHHHHTTOOJHK...",
    "KHIIIIIHJOTTHHkKKKKBKDBKBBKKKKKBKkkHJJTTTTHHHHTTTTTTOOJHK...",
    "KHJJIIIHJOTTHkKDBKDBKBBKKKKDBKDBKkkHTTHHHHTTTTHTTTTTOOJHK...",
    "KHJJJIIHJOTHkKKBBKBKKKKKDBKBBKBKKKkHTTTTTTHHHHHHHTTTOOJHK...",
    "KHJJJJJHJOTHkKKKKKKBKDSSBBKKKKKBKKkHTTTTTTHHHHHHHHHTOOJHK...",
    "KHJJJJJHJOHkKKKDBKDBSSSSBBKDBKDBKKkHTTTTHHHHHHHHHHHHOOJHK...",
    "KHJJJJJHJOHkDBKBBKBSSSSSBBKBBKBKKKkHTTTHHHHHHHHHHHHHOOJHK...",
    "KHJJJJJHJOHkBBKKKKKSSSSBBBDKKKKBKKkHTTHHHHHHHHHHHHHHOOJHK...",
    "KHJJJJJHJHkKKKKDBKDSSSSBBDKDBKDBKkHTTTHHHHHHHHHHHHHHOOJHK...",
    "KHJJJJJHJHkKDBKBBKBBSSBBDDKBBKBKKkHTTHHHHHHHHHHHHHHHOOJHK...",
    "KHJJJJJHJHkKBBKKKKKBBBBDDBKKKKKKKkHTTHHHHHHHHHHHHHHTOOJHK...",
    "KHJJJJJHJHkKKKKDBKDBDDDKKKKDBKKKkHTTTHHHHHHHHHHHHHTTOOJHK...",
    "KHJJJJJHJHkKDBKBBKBKKKDKDBKBBKKKkHTTTHHHHHHHHHHHHHOOOOJHK...",
    "KHJJJJJHJHkkBBKKKKKBKDBKBBKKKKKkHTTTTHHHHHHHHHHHHOOOOOHHK...",
    "KHJJJJJHJHkkKKKDBKDBKBBKKKKKKKKHHTTTTTTHHHHHHHHOOOHHHHHK....",
    "KHJJJJJHJOHkKKKBBKBKKKKKDBKKKKkHTTTTTTOOHHHHHHHHHHHHHHK.....",
    "KHJJJJJHJOHHkKKKKKKBKDBKBBKKkkHTTTOOOOOOOOHHHHHHHHHHHHK.....",
    "KHJJJJJHJOHHkKKKKKDBKBBKKKKkkHTOOOOOOOHHHHHHHHHHHHHHHK......",
    "KHJJJJJHJOTTHkKKKKBKKKKKKKkHHOOOOOHHHHHHHHHHHHHHHHKKK.......",
    "KHJJJJJHJOTTHHkkkKKKKKKkkkHIIIIHHHHHHHHHHHHHHHKKKK..........",
    "KHJJJJJHJOTTTHHHkkkkkkkIIIIHHHHHHHHHHHHHHHKKKK..............",
    "KHJJJJJHJOTTTTTOHHHIIIIHHHHHHHHHHHHHHHKKKK..................",
    "KHJJJJJHJOTOOOOIIIIHHHHHHHHHHHHHHHKKKK......................",
    ".KJJJJJHJOOIIIIHHHHHHHHHHHHHHHHKKK..........................",
    "..KKJJJHJOOHHHHHHHHHHHHHHHHKKKK.............................",
    "....KJJHHHHHHHHHHHHHHHHKKKK.................................",
    ".....KKHHHHHHHHHHHHKKKK.....................................",
    ".......KJHHHHHHKKKK.........................................",
    "........KKHKKKK.............................................",
    "..........K................................................."
  ] };
  const dial = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKAqAKK....",
    "...KCCqqqAAK...",
    "..KCCCqqqAASK..",
    ".KCCCCqqqAASSK.",
    "KACCCCqqqAASSDK",
    "KACCCCqqqAASBDK",
    "KAAAAAqqqASSBDK",
    "KSAAAAACASSBBDK",
    "KSSAAAASSSBBDDK",
    ".KSSSSSSSBBDDK.",
    "..KBSSBBBBDDK..",
    "...KBBBBDDDK...",
    "....KKDDDKK....",
    "......KKK......"
  ] };
  const wave = { x: -2, y: -2, rows: [
    "..KKK.........",
    ".KQQQKKK......",
    "KQXXXQQQK.....",
    ".KQQQXXXQK....",
    "..KKKQQQXQK...",
    ".....KKKQXQK..",
    "........KQXQK.",
    "........KQXQK.",
    "........KQXQK.",
    ".........KQXQK",
    ".........KQXQK",
    ".........KQXQK",
    "..........KQK.",
    "...........K.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 60;
    const k=(t+21)%60;
    const tune=Math.min(1,Math.max(0,(k-3)/20),Math.max(0,(58-k)/12));
    paint(radio);
    const x=31+Math.round(11*tune);
    for(let y=7;y<=11;y++)line("R",x+4,y+25+Math.floor(-x*.26),x+5,y+25+Math.floor(-x*.26));
    turn(dial,0,0,(2.3*tune-1.15)*180/Math.PI,41,38,true);
    if(k>20&&k<46){
      const age=(k-21)%12;
      for(let i=0;i<3;i++)if(age>i*2)paint(wave,12+4*i,7-i*4);
      disc("D",19,37,age<6?5:4);
      disc("B",19,37,age<6?3:2);
    }
    return canvas;
  };
})();
return pocketradio_iso;
},
function(){
const tugmeter_iso = (() => {
  // 釣りの手応え　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", a: "#202e63", c: "#258ee8", U: "#4db349",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", Q: "#0b5263"
  };
  const meter = { x: -5, y: -1, rows: [
    "..................................KKKKKKKKK....................",
    "...........................KKKKKKKCCCCCCCCCKKKKK...............",
    "..........................KCCCCCCCCCCCCCCCCCCBCBKK.............",
    "........................KKBCCCCCCCSSSSSCSSSCCCCCCBK............",
    ".....................KKKCCCCSSSSSSSSSSSSSSSSSCSCCCBKK..........",
    "....................KBCCCCCSSSSSSSDDDDDDDDDSSSSSSCCCCK.........",
    "..................KKBCCWWSSDDDDDDDGGGGGDGGGDDSDSSSCCCCK........",
    ".................KBBCWWSSSSDGGGGGDGGGGGDGGGGDDRDSSSCCCCK.......",
    "................KBCCCSSSDDDDGGGGGDGGGGDDGGGGDDRRDDSSSCCBK......",
    "..............KKBCCWWSDDGGGDDGGGGDGGGGDGGGGDDRRRRDDSSSCCBK.....",
    ".............KBCCWWSSDDGGGGGDGGGGDGGGGDGGGGDDRRRRDDDDSSCCBK....",
    "............KBBCWSSSDDDGGGGGDGGGGGGGGGGGGGDDRRRRDDRDDSSSCBK....",
    "...........KBBCWSSSDUUDDGGGGGGGGGGGGGGGGGDDDRRRDDRRRRDSSSCBK...",
    "..........KDBCCSSDDUUUDDGGGGGGGGGGGGGGGGGDDRRRRDRRRRRRDSSCBBK..",
    "..........KBCCWSDDUUUUUDDGGGGGGGGGDDDDGGDDRRRRRRRRRRDDDSSSCBK..",
    ".........KBBCWSDDDUUUUUDDDGGGDDDDDaaDDDDDDRRRRRRRRRRDRRDSSCCBK.",
    "........KBBCWSSDUDDUUUUUDDGDDDDaaaaaaaaDaDDRRRRRRRDDRRRDSSSCBK.",
    ".......KBBCWSSDUUUDDUUUUUDDDaaaaaaaaaaaaaaDDDRRRRRDRRRRRDSSCBK.",
    "......KBBBCSSSDUUUUDUUUUUDDaaaaaaaaaaaaaaaaaDRRRRRRRRRRRDSSSBBK",
    ".....KBBBCSSSDUUUUUUUUUUDDaaaaaaaaaaaaaaaaaaDDDRRRRRRRDDDSSSCBK",
    "....KDBBBCSSDUUUUUUUUUDDDaaaaaaaaaaaaaaaaaaaaDDRRRRRDDDDRDSSCBK",
    "....KDBBBSSSDDDDDUUUUUDaaaaaaaaaaaaaaaaaaaaaaaDDRRRRRRRRRDSSCBK",
    "....KBBBCSSDUUDUDUUUUDDaaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRRDSSCBK",
    "...KDBBBCSSDUUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaaaDRRRRRRRRRDSSCBK",
    "...KBBBCSSDUUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaaaaDDRRRRRRRRDSSCBK",
    "..KDBBBCSSDUUUUUUUUUDaaaaaaaaaaaaaaaaaaaaaaaaaaDDRRRRDDDDDSABBK",
    "..KBBBBCSSDDDUUUUUUDDaaaaaaaaaaaaaaaaaaaaaaaaaaDDRRRAAAAAAAABBK",
    ".KDBBBBSSDUDDDDUUUUDaaaaaaaaaaaaaaaaaaaaaaaaaaAAAAAAAAAAAAABBBK",
    ".KDBBBCSSDUUUUUUUUUDaaaaaaaaaaaaaaaaaaaaAAAAAAAAAAAABBBBBBBBBBK",
    ".KBBBBCSSDUUUUUUUUDDaaaaaaaaaaaaaaAAAAAAAAAAAABBBBBBBBBBBBBBBK.",
    "KDBBBBCSSDUUUUUUUUDDaaaaaaaAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBK..",
    "KDBBBBCSSDUUUUUUUUDDaAAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBDKK...",
    "KDBBBBCSSDDDDDUAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBDDDDDKKK.....",
    "KDBBBBCSSAAAAAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKKKK........",
    "KDBBBBBAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKKK...............",
    "KDBBBBBAABBBBBBBBBBBBBBBBBBBBBBBDDDDKKKKKK.....................",
    "KDBBBBBBBBBBBBBBBBBBBBBBBDDDDDKKKKKK...........................",
    "KDBBBBBBBBBBBBBBBBBDDDDKKKKKKK.................................",
    "KDBBBBBBBBBBBDDDDKKKKKK........................................",
    "KDBBBBBDDDDKKKKKK..............................................",
    "KDDDDKKKKKK....................................................",
    ".KKKK.........................................................."
  ] };
  const needle = { x: 22, y: 3, rows: [
    ".....KKK....",
    "....KBWBK...",
    "....KBWBK...",
    "....KBWBK...",
    "....KBWBK...",
    "...KBWWBBK..",
    "...KBWWBBK..",
    "...KBWWWBK..",
    "...KBWWWBK..",
    "...KBWWWBK..",
    "...KBWWWBK..",
    "..KBBWWWBK..",
    "..KBBWWWBK..",
    "..KBWWWWBBK.",
    "..KBWWWWBBK.",
    "..KBWWWWBBK.",
    "..KBWWWWBBK.",
    ".KBBWWWWBBK.",
    ".KBBWWWWBBK.",
    ".KBBWWWWWBK.",
    ".KBBWWWWWBK.",
    ".KBWWWWWWBBK",
    ".KBWWWWWWBBK",
    "KBBWWWWWWBBK",
    "KBBWWWWWWBBK",
    "KBBBBBBBBBBK",
    "KBBBBBKKKKK.",
    ".KKKKK......"
  ] };
  const hub = { x: 21, y: 20, rows: [
    ".....KKKKK.....",
    "...KKYYYGGKK...",
    "..KYYYYYYGGGK..",
    ".KYYYYYYYYGGOK.",
    "KGYYYYYSYYGGOOK",
    "KYYYYSSSSBGGOOK",
    "KYYYYSSSSBGGOOK",
    "KGYYBSSSBBDOOOK",
    "KGGGGBBBBDOOOHK",
    "KGGGGBBBDDOOHHK",
    "KOGGGGGDOOOHHHK",
    ".KOOOOOOOOHHHK.",
    "..KHOOOHHHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  const fish = { x: 11, y: 37, rows: [
    "..............KKKKKKKKK.............",
    ".............KQQQQQQQQQK............",
    ".............KQQQQQQQQQKKKKKK.......",
    ".KK.........KQQQQQQXXXXXXXXXXKK.....",
    "KaaKK.......KQQXXXXXXzzzzzXXXXXKK...",
    "KaaaaKK....KQXXXzzzzzzzzzzzzXXXXZK..",
    ".KaaaaaKK.KKXzzzzzzzzzzzzzzqqXXXXK..",
    ".KacaaaaaKZXXzzzzzzzzzzzzXqqWqXXXZK.",
    ".KacccaaaaXXXXXzzzzzXXXXXXqqqqXXXZQK",
    ".KaaccccaZXXXXXXXXXXXXXXXXqQQqXXZZQK",
    "..KaccccQZXXXXXXZZZZZZXXXXXqqXXZZCCK",
    "..KaacccQZZXXXZZZZZZZZXXXXXXXXZZZCCK",
    "..KaacccQQZZXZZZZZZZZZXXXXXXZZZCCCQK",
    "..KaacccQQZZZZZZZZZZZXXXZZZZZQQCCQK.",
    ".KaacccaQQCCZZZZZZZZZZZZZZZCCCCQQCK.",
    ".KaaccaaaQQCCCCZZZZZZZZCCCCCCCCCKK..",
    ".KacaaaaKKQQCCCCCCCCCCCCCCCCCCCK....",
    ".KaaaaKK..KQQCCCCCCCCCCCCCCCCQK.....",
    "KaaaKK.....KKQQQCCCCCCCCCCQKKK......",
    "KaKK.........KKKQQQQQQQKKKK.........",
    ".K..............KKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const k=(t+32)%60;
    const tension=Math.min(1,Math.max(0,k/17),Math.max(0,(31-k)/10));
    const angle=-.88+tension*2.14+(k<31?.17*Math.sin(k*1.7):0);
    paint(meter);
    turn(needle,28,27,angle*180/Math.PI,0,0,true);
    paint(hub);
    const hop=Math.min(1,Math.max(0,(k-31)/16));
    turn(fish,29,48,-.34*Math.sin(hop*Math.PI*2)*180/Math.PI,0,-Math.round(8*Math.sin(hop*Math.PI)),true);
    if(k>=31&&k<=41)star(13,16,2,"W");
    return canvas;
  };
})();
return tugmeter_iso;
},
function(){
const chatpin_iso = (() => {
  // 固定する　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a"
  };
  const chat = { x: -6, y: 9, rows: [
    ".......................KKKKKKKKKKKKK.....................",
    "...................KKKKBBBBBBBBBBBBBKKKK.................",
    ".................KKBBBBBAAAAAAAAAAAAAABBKK...............",
    "..............KKKBBBAAAAAAASSSCCCCCCCSSSAAKK.............",
    "............KKBBBBAAAAASSCWWWWWWWWWWWWWWCCSSKK...........",
    "...........KBBBAAAAAASWWWWWWWWWWWWWWWWWWWWWCCSKK.........",
    ".........KKBBAAAAASCWWWWWWWWWWWWWWWWWWWWWWWWWCCSK........",
    "........KBBBAAAASCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSKK......",
    ".......KBBAAAAASWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWCCSK.....",
    "......KBBAAAASWWWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWCCSK....",
    ".....KBBAAAASWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK...",
    "....KBBAAAASWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSK...",
    "...KBBAAAASWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK..",
    "...KBAAAASWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSK..",
    "..KBBAAASWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK.",
    "..KBAAAASWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK.",
    ".KBBAAASWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSK.",
    ".KBAAAASWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASK",
    ".KBAAASWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASK",
    "KBBAAASWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASK",
    "KBAAAASWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCASK",
    "KBAAASSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSSK",
    "KBAAASAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSK.",
    "KBAAASAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASK.",
    ".KAAASAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASK.",
    ".KBAASAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCASK..",
    ".KBAAASCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASK..",
    "..KAAASAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASK...",
    "..KBAASACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSK...",
    "...KAAASACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCASSK....",
    "...KBAASACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCASSK.....",
    "....KAAASACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCASSK......",
    ".....KAASSACCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAASSK.......",
    "......KAASSAACCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCAASSK........",
    ".......KKASSAACCCCCWWWWWWWWWWWWWWCCCCCCCCCAASSKK.........",
    ".........KAASAAACCCCWWWWWWWWCCCCCCCCCCCAAASSSK...........",
    "..........KKASSAAAACCWWWWWWCCCCCCCCCAAAASSSKK............",
    "..........KBBAASSSAAAWWWWCCCCCCAAAAAAASSKKK..............",
    ".........KBBAAAASSSSWWWWCAAAAAAAASSSSSKK.................",
    ".........KBAAAASSSSWWWCSSSSSSSSSSSKKKK...................",
    "........KBBAAASSSCWWCKKKKKKKKKKKKK.......................",
    ".......KBBAAAASSCWWKK....................................",
    ".......KBAAAASSCWSK......................................",
    "......KBKAAASSCSKK.......................................",
    ".......KAAKASSKK.........................................",
    "........KKASKK...........................................",
    "..........KK............................................."
  ] };
  const pin = { x: 21, y: -1, rows: [
    ".....................KK.............",
    "...................KKPPKKK..........",
    "..................KPPPPPPPKK........",
    "................KKRPPPRRRPPPK.......",
    "...............KMMRWWWRRRRRPPK......",
    "...............KMMRPPRWRRRRRRPKK....",
    "...............KMMRPPPRWWRRRRRPRK...",
    "...............KMMRRPPRRRWRRRRRPK...",
    "...............KMMMRPPPRRRRRRRRRPK..",
    ".........KK....KMMMRRPPPRRRRRRRRRRK.",
    ".......KKRRKKK.KKMMMRRPPPRRRRRRRRPK.",
    ".....KKPPPPRRRKMRMMMMRRPPPRRRRRRRRRK",
    "....KMEPPPPPRRMRRPMMMRRRPPPPRRRRRRRK",
    "...KMERRPPPPPMRRPRRMMMMRRPPPPPRRRPRK",
    "...KMEERRPPMRRPPRRRRMMMMRRRPPPPPPPRK",
    "...KMEERRRMRRPRRRRRRRMMMMRRRRRPPRRRK",
    "...KMMERRRRMRRRRRRRRRRMMMMMRRRRRRRK.",
    "...KMMEERRRRMRRRRRRRRMMMMMMMMMMMMK..",
    "....KMEERRRRRMRRRRRRMMMMMMMMMMMMMK..",
    "....KMMEERRRRMMRRRRMMMMMMMMKKMKKK...",
    ".....KMMEERRRRMMRRRMMMMMMMK..K......",
    ".....KMMMEERRRRMMRMMMMMMMK..........",
    "......KMMEEERRRRMMMMMMMMRRK.........",
    "......KDMMEEERRRRRMMMMMMRRK.........",
    ".....KDSWMMEEERRRRRMMMMRRRK.........",
    ".....KSWSSMMMEERRRRRRMRRRRRK........",
    "....KDWSSSSMMMEEERRRRRRRRRK.........",
    "...KDWSSSSDKMMMEEEERRRRRRRK.........",
    "...KSSSSDDK.KKMMMEEEEERREK..........",
    "..KDSSDDKK....KKMMMMEEEEMK..........",
    ".KDSDDKK........KKMMMMMMK...........",
    ".KDDKK............KKKKKK............",
    "KDKK................................",
    ".K.................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 54;
    const k=(t+21)%54;
    const d=Math.round(6*Math.max(0,Math.min(1,(13-k)/5),Math.min(1,(k-42)/7)));
    const wobble=k>=13&&k<35?.24*Math.sin((k-13)*Math.PI/5)*(35-k)/22:0;
    turn(chat,24,30,wobble*180/Math.PI,0,0,true);
    paint(pin,d-4,2-d);
    if(k>=13&&k<18)star(20,33,3,"Y");
    return canvas;
  };
})();
return chatpin_iso;
}
]);
