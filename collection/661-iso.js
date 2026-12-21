window.pixelBatch("661-iso",[
function(){
const basketweaver_iso = (() => {
  // 竹細工の職人　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", t: "#ffdab3", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const weaver = { x: -4, y: -1, rows: [
    "......................KKKKKKK..............................",
    "..................KKKKDDDDDDDKKKK..........................",
    "................KKDBBBBBBBBBDDDDDKK........................",
    "...............KBBBBBBBBBBBBBDDDDDqK.......................",
    ".............KKBBBBBBBBBBBBBBBDDDDDDKK.....................",
    "............KBBBBBBBBBBBBBBBBBBDDDDDqqK....................",
    "...........KBBBBBBBBBBBBBBBBBBBDDDDDDqqK...................",
    "..........KDBBBBBBBBBBBBBBBBBBBDDDDDDDqqK..................",
    "..K.......KBBBBBBBBBBBBBBBBBBBBDDDDDDDqqK..................",
    ".KAKK....KBBBBBBBBBBBBBBBBBBBBWWWWWWDDqqqK.................",
    ".KAAAKKKKDBBBBBBBBBBBBBBBBWWWWWWWWWWWWWDqDK................",
    "..KAAAAWWWWCBBBBBBBBBBWWWWWWWWWWWWWWWWWWWWWKK..............",
    "..KAAAWWWWWCCBBBBBWWWWWWWWWWWWWWWWWWWWWWWWWWWK.............",
    "...KAWWWWWWCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK............",
    "...KWWWWWWCCCAWWWWWWWWWWWWWWCCCWSSWWWWWWWWWWWWSK...........",
    "...KACWWWCCCAAWWWWWWWWWWCCCCSSSSSSSSSWWWWWWWWWSK...........",
    "....KCCCCCCAASWWWWWCCCCCSSSSSSSSDDSSSSSSSWWWWSSK...........",
    "....KACCCCAASSWWCCCWSSSSSSSSDDDDDDDDDSSSSSSSSSK............",
    ".....KAAAAASSSSSSSSSSSSSDDDDDDDDDDttttttDSSSSDK............",
    "......KSSSSSSSSSSSSSDDDDDDDtDDDDDtttttttttssHK.............",
    ".......KDDDDDDFFFttDDDDDDDttttDDttttttttttssHK.............",
    "......KAqDDDDFFFFFttDDDDDtttttttttttttttKKssHK.............",
    "....KKAAWDDDFFFFsFttsDDDDttttKKKtttttttKKWKsHK.............",
    "...KAAWWAqDDFFFsFsttsDDDttttKKWWKttttttKKKKHHK.............",
    "..KAAAAAAqqDtFsFttsssDDtttttKKWWKttttttKDDKHHK.............",
    ".KAAAAAAAAqqttttttssHDttttttKKKKKtttttssKKHHHK.............",
    "KAAAAAAAAKKqsttttssHHtttttttKDDDKttttssssHHHK..............",
    ".KAAAAAAK.KqqsssssHHtttttttttKKKtttsssssHHHHK..............",
    "..KAAAAK.KLLDqHHHHHttttttPPPPtttttsHHHsHHHHKK.....KKKKK....",
    "...KAKK.KLLLLDqqqqqstttttPPPPttsssssssHHHHNNNKKK.KFFFttK...",
    "....K..KLLLLLLLDDqqqssssttssssssssssHHHHHUUUNNNNKFFFFFttK..",
    "......KULLLLLLLLDDDDDsssssssssssssHHHHHHUUUUUUUNFFFFFFtttK.",
    "......KLLLLLLLLLLUDDDDHHssssssHHHHHHHHHUUUUUUUUtFFFFFttttsK",
    "......KULLLLLLLLUUUUUNDDHHHHHHHHHHHHHUUUUUUUUUUtFFFFtttttsK",
    "......KULLLLLLLUUUUUNNNVUUUUUHHHNVNUUUUUUUUUUUUtttttttttssK",
    "......KUUUUUUUUUUUUNNNNVUUUUUUNNNVVVNUUUUUUUUUUtttttttttsHK",
    "......KUUUUUUUUUUUNNNNVVUUUUUNNNNCVVVVNNUUUUUUUttttttttsHHK",
    "......KNUUUUUUUUUNNNNVVVCUUUUNNNVCVVVVVVVNUUUUUUtttttssHHK.",
    ".......KNNNUUNNNNNNNVVVVVCCUNNNVCVVVNNNVVVVNNUUUUsssssHHK..",
    "........KNNNNNNNNNVVVVVVVVVCNNNCVVVNNNNNVVVVVVNNNNHHHHHK...",
    "........KNVNNNNVVVVVVUUVVVVVCCVCVVNNNNNNVVKKVVVVVVVVKKK....",
    "........KNNNVVVVVVVVUUUUVVVVVVCVVVNNNNNNVVK.KKKVVKKK.......",
    "........KNNNNNVVVVVVVVNNNNVVVVVVVNNNNNNVVVK....KK..........",
    "........KHHNVVVVVVVVVVVVNNNVVVVVVNNNNNNVVVK................",
    ".......KHHHHHVVVVVVVVVVVVVVNNVVVNNNNNNVVVVK................",
    "......KHHHHHHHHVVVVVVVVVVVVVVNNNNNNNNNVVVK.................",
    ".......KHHHHHHHHHVVVVVVVVVVVVVVNHHHHNVVVVK.................",
    "........KHHHHHHHHHHVVVVVHHHHHHHHHHHHHVVVVK.................",
    ".........KKHHHHHHHHHHHHHHHHHHHHHHHHHHHVVBK.................",
    "..........KNNHHHHHHHHHHHHHHHHHHHHHHHHVVVBDK................",
    ".........KSSNNNHHHHHHHHHHHHHHHHHHHHHVVVBDDK................",
    ".........KSSSNNNNHHHHHHHHHHHHHHHVVVVVVBDDDK................",
    "........KSSSSSVNNNNHHHHHNVVVVVVVVVVVVBDDDK.................",
    "........KBSSSSSVVNNNNNNNNVVVVVVVVVVVDDDDDK.................",
    "........KBBSSSSSSVVVVVVVVVVVVVVVVVDDDDDKK..................",
    ".........KBBBBBBBBBVVVVVVVVVVVVVDDDDDKK....................",
    ".........KBBBBBBBBBBBBVVVVVVVKKKKKKKK......................",
    "..........KBBBBBBBBBBBDDDDDDK..............................",
    "...........KKDDDDDDDDDDDDDKK...............................",
    ".............KKDDDDDDDDDKK.................................",
    "...............KKKKKKKKK..................................."
  ] };
  const basket = { x: 19, y: 29, rows: [
    ".............K....K....K.............",
    "........K...KIK..KIK..KIK...K........",
    ".......KIK..KIK..KIK..KIK..KIK.......",
    "...K...KIK.KHIHKKHIHKKHIHK.KIK...K...",
    "..KIK.KHIHKKHIHKKHIHKKHIHKKHIHK.KIK..",
    "..KIK.KHIHKKHIHGGHIHGGHIHKKHIHK.KIK..",
    ".KHIHKKHIHGHHIHHHHIHHHHIHHGHIHKKHIHK.",
    ".KHIHGGHIHHHHHHHHHHHHHHHHHHHIHGGHIHK.",
    ".KHIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIHK.",
    ".KHIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIHK.",
    "KGHHHHHHHHHJJJJJJJJJJJJJJJHHHHHHHHHGK",
    "KGHHHHHJJJJJJJJJJJJJJJJJJJJJJJHHHHHGK",
    "KIHTHJJJJJJJJJJJJJJJJJJJJJJJJJJJHTHIK",
    "KIHTHJJJJJJJJJJJJJJJJJJJJJJJJJJJHTHIK",
    "KIHTHJJJTJJJJJJJJJJJJJJJJJJJTJJJHTHIK",
    "KOHTHJJHTHJJJTJJJJTJJJJTJJJHTHJJHTHHK",
    "KOHTHJJHTHJJHTHJJHTHJJHTHJJHTHJJHTHHK",
    "KOHTHIIHTHJJHTHJJHTHJJHTHJJHTHIIHTHOK",
    "KOHTHYOHTHIJHTHJJHTHJJHTHJIHTHOJHTHOK",
    "KOHTHOYYYOIIHTHIIHTHIIHTHOOOYYYJHTHOK",
    "KOYYOHOOOYYIHTHIIHTHIIHTHYYYOOOJOYYOK",
    "KOOOYYHHHOOIHTHYYYYYYIHTHOOOHHOYYOOOK",
    "KOHHOOIHOHHIHTHOOOOOOIHTHHHHOHYOOHHOK",
    "KOHOHHIHTHYYYYOHHHHHHIOYYYOHTHOHHOHOK",
    "KOHTHYOHTHOOOOYYIHTHYYYOOOOHTHOOHTHOK",
    "KJHTHOYYYOHHHHOOIHTHOOOHHHOOYYYJHTHOK",
    "KJHTHHOOOYYIHOHHIHTHHHHOHYYYOOOJHTHHK",
    ".KHTHOHHHOOIHTHYYYYYYIHTHOOOHHHJHTHK.",
    ".KHTHOOHOHHIHTHOOOOOOIHTHHHHOHHHHTHK.",
    ".KHHHOOHTHOOHTHHHHHHHIHTHJJHTHHHHHHK.",
    "..KKKKKHTHOOHTHOOHTHOOHTHJJHTHKKKKK..",
    "......KHHHKKHTHOOHTHOOHTHKKHHHK......",
    ".......KKK.KHHHKKHHHKKHHHK.KKK.......",
    "............KKK..KKK..KKK............"
  ] };
  const hand = { x: -7, y: -7, rows: [
    "......KKK......",
    "....KKtttKK....",
    "...KFFFFttsK...",
    "..KFFFFFFttsK..",
    ".KFFFFFFFttssK.",
    ".KFFFFFFtttssK.",
    "KtFFFFFtttsssHK",
    "KtttttttttsssHK",
    "KststttttssssHK",
    ".KstsstsssssHK.",
    ".KsssssssssHHK.",
    "..KsssssssHHK..",
    "...KssssHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };
  const rim = { x: 17, y: 38, rows: [
    "..HHH...............................HHH..",
    ".HGOOHH...........................HHGOOH.",
    "HGGGGOOH.........................HGGGGOHH",
    "HHGGGGOOHH.....................HHGGGGOOHH",
    "HHHGGGGGOOHHH...............HHHGGGGGOOHHH",
    ".HHHHGGGGGGOOHHHHHH...HHHHHHGGGGGGOOHHHH.",
    "..HHHHGGGGGGGGGGGOOHHHGGGGGGGGGGGOOHHHH..",
    "...HHHHHGGGGGGGGGGGGGGGGGGGGGGGOOHHHHH...",
    ".....HHHHHHGGGGGGGGGGGGGGGGGOOHHHHHH.....",
    "......HHHHHHHHHHHGGGGGOOHHHHHHHHHHH......",
    "........HHHHHHHHHHHHHHHHHHHHHHHHH........",
    "...........HHHHHHHHHHHHHHHHHHH...........",
    ".................HHHHHHH................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const t = frame % 60;
    const weave=pulse(t,3,19,27,42),finish=pulse(t,36,45,51,59);
    const handX=18+Math.round(17*weave+6*finish);
    const handY=39+Math.round(4*Math.cos(t*.54)*weave+4*finish);
    paint(weaver);
    paint(basket);
    for(let x=15;x<=52;x++){
      const curve=6-Math.round(.018*(x-37)**2);
      const y=39+curve+Math.round(2*Math.sin((x-handX)*.46)-9*(1-weave)*(52-x)/37);
      if(weave>.3&&x%10<2&&x>handX) continue;
      dot(x,y+2,"H");
      dot(x,y+1,"G");
      dot(x,y,"I");
    }
    if(finish>0) stretch(rim,37,44,finish,1);
    stroke(9,36,handX,handY,9,"K");
    stroke(9,36,handX,handY,7,"N");
    stroke(9,35,handX,handY-1,3,"U");
    paint(hand,handX,handY);
    return canvas;
  };
})();
return basketweaver_iso;
},
function(){
const paperfish_iso = (() => {
  // 泳ぐ折り紙の鯉　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", I: "#ffdf9e"
  };
  const tail = { x: -1, y: 8, rows: [
    ".K...................",
    "KMK..................",
    "KMMK.................",
    ".KMMK................",
    ".KMRMK...............",
    ".KMRRMK..............",
    "..KMRRMK.............",
    "..KMWRRMK............",
    "..KMWWRRMK...........",
    "...KWWWRRMK..........",
    "...KMWWWRRMK.........",
    "...KMWWWWRRMK........",
    "...KMWWWWWRRMK.......",
    "....KWWWWWWRRMK......",
    "....KMWWWWWWWRMK.....",
    "....KMWWWWWWWWRMK....",
    ".....KEEWWWWWWWRMK...",
    ".....KAAEEEWWWWWRMK..",
    ".....KAAAAAEEWWWWRMK.",
    "....KMAAAAAAAEEEWWMMK",
    "....KMAAAAAAAAAAEEWMK",
    "....KMAAAAAAAAAAAAAK.",
    "....KAAAAAAAAAAAAMMK.",
    "...KMAAAAAAAAAARMMK..",
    "...KMAAAAAAARRMMMMK..",
    "...KMAAAARRRRMMMMK...",
    "..KMRAARRRRMMMMMK....",
    "..KMRRRRRRMMMMKK.....",
    "..KMRRRRRMMMKK.......",
    ".KMMRRRMMMMK.........",
    ".KMRRRMMMKK..........",
    ".KMRMMMKK............",
    ".KMMMMK..............",
    "KMMMKK...............",
    "KMKK.................",
    ".K..................."
  ] };
  const fish = { x: 12, y: 14, rows: [
    "..................KKK........................",
    "................KKDDDKKK.....................",
    "..............KKDDDWWDDDKKKK.................",
    "............KKDDDWRRWWWWDDDDKKK..............",
    ".........KKKDDDWWWARRRREEEDDDDDKK............",
    ".......KKDDDDWWWWWAWRRRREEEEEEDDDK...........",
    ".....KKDDDDRPWWWWWWARRRRREEEEEEEEDK..........",
    "...KKDDDCRPPPPWWWWWAWRRRRRREEEEEEEDK.........",
    ".KKDDDCRPPPPPPPWWWWWAWRRRRRREEEEEEEDK........",
    "KDDDCRRRRPPPPPPPWWWWAWWRRRRRREHHHHHEK........",
    "KDCRRRRRRRRPPPPPWWWWAWWRRRRRRHYYYYGHDK.......",
    "KDCRRRRRRRRRRPPPPWWWWAWWRRRRHYYYYYGGHDK......",
    "KDCRRRRRRRRRRRRPPPWWWAWWWRRHYYYYKKKGOHDK.....",
    ".KCRRRRRRRRRRRRRRPPWWWAWWWHGYYYKWWKKOHHDK....",
    ".KCRRRRRRRRRRRRRRRRWWWAWWWHGYYYKWWKKOHHEDK...",
    ".KCRRRRRRRRRRRRRRRRRWWAWWWHGYYYKKKKKOHHEEK...",
    ".KCMMRRRRRRRRRRRRRRRRWWAWWHGGGGKKKKKOHHEEDK..",
    ".KDMMMEEERRRRRRRRRRRRRWAWWHOGGGKKKKKHHHEEEDK.",
    "..KDMMMEEEMMRRRRRRRRRRWAWWWHOGGOKKKHHHWWWAADK",
    "...KDMMMEEMMMMEERRRRRRRWAWWWHOOOOOHHHWSSSACK.",
    "....KKDMMEMMPRMMMEERRRRRAWWWWHHHHHHHSSAAAADK.",
    "......KDMEMMPRRRMMMMEEWRRAWSSSHHHHHAAAAAACK..",
    ".......KDMMPRRRRRRMMMMEESASCCCCCCAAAAAAACDK..",
    "........KMMPRRRRRRRRMMMMMMCCCCCAAAAAAAADDK...",
    "........KMMPRRRRRRRMMMMEMMCCCAAAAAAAAAACDK...",
    "........KMMPRRRRRRMMMEEEMMCAAAAAAAAAAACCK....",
    "........KMPRRRRRMMMMEEEEMMCAAAAAAAAAACCDK....",
    "........KMPRRRRMMMEEEEEEEMCAAAAAAAAAACCK.....",
    "........KMRRRRMMMMMEEEEEECAAAAAAAAAACCDK.....",
    "........KMRRRMMKKKMMEEEEECAAAAAAAAACDDK......",
    ".......KMRRMMMK...KDMMEEECAAAAAAADDDDK.......",
    ".......KMRMMKK.....KDMMMECAAAAADDDDKK........",
    ".......KMMMK........KKMMMAAAADDDDKK..........",
    ".......KMKK...........KDMAADDDDKK............",
    "........K..............KDMDDDKK..............",
    "........................KKDKK................",
    "..........................K.................."
  ] };
  const fan = { x: 10, y: -1, rows: [
    "..................KKK..............",
    "............KKKKKKHHHKK............",
    "........KKKKHHHHHGGGHHHKK..........",
    ".......KHHHHHGGOYIIIGGHHHKK........",
    "......KHHHGGGIIIIGGGIIYGHHHKK......",
    "....KKHHGOIIIGGOYGGGGOIIGGHHHK.....",
    "...KHHHGIIOYGGGGOYGGGOYGIIGGHHK....",
    "..KHHGIIGGOYGGGGOYGGGOYGGGIIYHK....",
    ".KHGGIGGGGGOYGGGOYGGGOYGGGGYGGHK...",
    "KHGOYGGGGGGOYGGGOYGGOYGGGGOYGGHK...",
    "KHGGOYGGGGGGOYGGOYGGOYGGGGYGGGGHK..",
    ".KHGGOYYGGGGOGYGGOYGOYGGGOYGGGGHK..",
    ".KHGGGOGYGGGGOYGGOYGOYGGGYGGGGGGHK.",
    ".KHGGGGOOYGGGOGYGOYGOYGGOYGGGGGGHK.",
    ".KHHGGGGGOYGGGOYGOYGOYGGYGGGGGGOYHK",
    "..KHGGGGGGOYGGGOYOGYOYGOYGGGGGYYGHK",
    "..KHGGGGGGGOYYGOYGOYOYGYGGGGOYGGHK.",
    "..KHGGGGGGGGOGYGOYOYOYOYGGGYYGGGHK.",
    "..KHHGGGGGGGGOGYOGOYYGYGGGYGGGGHK..",
    "...KHGGGGGGGGGOGYOOOYOYGYYGGGGGK...",
    "...KHGGGGGGGGGGOOOOOYYGYGGGGGGHK...",
    "...KHHGGGGGGGGGGGOOOOYYGGGGGGHK....",
    "...KHHGGGGGGGGGGGGOOYOGGGGGGGHK....",
    "....KHHHHHGGGGGGGGGOGGGGGGGGHK.....",
    "....KHHHHHHHHHHHGGGGGGGGGGGGK......",
    ".....KKKKKKHHHHHHHHHHHHGGGGHK......",
    "...........KKKKKKKKKKHHHHHHK.......",
    ".....................KKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 52;
    const phase=t*Math.PI/26,unfold=pulse(t,4,18,37,49),y=Math.round(2*Math.sin(phase));
    turn(tail,15,27,.3*Math.sin(phase*3)*180/Math.PI,0,y,true);
    stretch(fan,28,21,.6+.4*unfold,.21+.79*unfold,0,y);
    paint(fish,0,y);
    if(t>=19&&t<30) star(27,6+y,3,"Y");
    return canvas;
  };
})();
return paperfish_iso;
},
function(){
const sloth_iso = (() => {
  // 枝を渡るナマケモノ　80コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", O: "#ca7026",
    H: "#733828", w: "#dec0a1", p: "#ff90b5", y: "#9b7d71",
    V: "#154336", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", k: "#63515a"
  };
  const branch = { x: -3, y: 0, rows: [
    ".....................................................KKKKKKK...",
    "................................................KKKKKIIIJJJJK..",
    "............................................KKKKIIIIIIIJIIIJJK.",
    ".......................................KKKKKIIIIIIIIIIJIIHIIJHK",
    "..................................KKKKKIIIIIIIIIITTTTTJIHHHIJHK",
    "..............................KKKKIIIIIIIIIITTTTTIIIIIJIHHHIJHK",
    ".........................KKKKKIIIIIIIIIITTTTIIIIIIIJJJJIHHHIJHK",
    "....................KKKKKIIIIIIIIIITTTTTIIIIIIIJJJJOOOJIIHIIJHK",
    "...............KKKKKIIIIIIIIIITTTTTIIIIIIIIJJJJOOOOOOOOJIIIJHK.",
    "...........KKKKIIIIIIIIIITTTTTIIIIIIIIJJJJJOOOOOOOJJHHHHJJJHK..",
    "......KKKKKIIIIIIIIITTTTTIIIIIIIIIJJJJOOOOOOOOJJHHHHHHHHHKKK...",
    "...KKKIIIIIIIITTTTTTIIIIIIIIIIIJJJOOOOOOOJJHHHHHHHHHKKKKK......",
    "..KIIIIITTTTTTIIIIIIIIIIIIIOOOOOOOOOJJHHHHHHHHHHKKKK...........",
    ".KIITTTTIIIIIIIIIIIIIIOOOOOOOOOOJJHHHHHHHHHKKKKK...............",
    "KOIIIIIIIIIIIIIIIOHHOOOOOOOJJHHHHHHHHHKKKKK....................",
    "KOIIIIIVVIIIIOOOHHOOOOJJHHHHHHHHHHKKKK.........................",
    "KOOIIIVVUVVHHHHHOJJHHHHHHHHHHKKKKK.............................",
    "KHOOOHVUUUVVVJJHHHHHHHHHKKKKK..................................",
    "KHHOOVVUUULUVVVHHHHKKKKK.......................................",
    ".KHHVVUUULUUUVVKKKK............................................",
    "..KHVUUUULUUUVVVK..............................................",
    "...KVUUULUUUUUVVK..............................................",
    "...KVUUULUUUUUVVK..............................................",
    "...KVUULUUUUUVVK...............................................",
    "...KVUULUUUUVVK................................................",
    "..KVUULUUUVVVVK................................................",
    "..KVUULUUVVVVK.................................................",
    "..KVULUUVVVVK..................................................",
    "..KVUUVVVVKK...................................................",
    "..KVUVVVKK.....................................................",
    "..KVVKKK.......................................................",
    "...KK.........................................................."
  ] };
  const fur = { x: 2, y: 1, rows: [
    "..............................KKKKKKK....",
    ".............................KFFwFFyFK...",
    ".............................KFFwFFyFK...",
    "............................KFFwFFwFFkK..",
    "........KKKKKKK.............KFFwFFwFFkK..",
    ".......KFFwFFyFK...........KyFFwFFwFFkDK.",
    ".......KFFwFFyFK...........KyFwwFwyFykDK.",
    "......KFFwFFwFFkK..........KywwwwyyykkDK.",
    "......KFFwFFwFFkK..........KyyyyyyyykkDK.",
    ".....KyFFwFFwFFkDK.........KkyyyyyykkDDK.",
    ".....KyFwwFwyFykDK..........KyyyyykkkDK..",
    ".....KywwwwyyykkDK..........KkkkkkkkDDK..",
    ".....KyyyyyyyykkDK..........KKkkkkDDDKK..",
    ".....KkyyyyyykkDDK..........KyKDDDDDKkK..",
    ".....KKyyyyykkkDKK..........KyyKKKKKkkK..",
    ".....KKkkkkkkkDDKDK.........KyyyyyyykkK..",
    ".....KDKkkkkDDDKkDK.........KyyyyyyykkK..",
    "......KDKDDDDDKkkDK.........KyyyyyyykkK..",
    "......KDyKKKKKykkDK.........KyyyyyyykkK..",
    "......KDyyyyyyyykDK........KyyyyyyyykkK..",
    "......KDyyyyyyyykkK........KyyyyyyyykkK..",
    "......KDyyyyyyyykkDKKKKKK.KyyyyyyyykkDK..",
    "......KDyyyyyyyyyyyyyyyyyKyyyyyyyyykkDK..",
    ".......KDyyyywwwwwwwwyyyyyyyyyyyyykkDK...",
    ".......KDyywwwwwwwwwwwwyyyyyyyyyykkDDK...",
    ".......KywwwwwwwwwwwwwwwyyyyyyyyykkDK....",
    "......KywwwwwwwwwwwwwwwwyyyyyyyyyyDK.....",
    ".....KwwwwwwwwwwwwwwwwwwyyyyyyyyyyyK.....",
    "....KywwwwwwwwwwwwwwwwwwyyyyyyyyyyykK....",
    "...KywwwwwwwwwwwwwwwwwwwyyyyyyyyyyyykK...",
    "..KyywwwwwwwwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    "..KywwwwwwwwwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    ".KyywwwwwwwwwwwwwwwwwwwwwwwyyyyyyyyykkDK.",
    ".KyywwwwwwwwwwwwwwwwwwwwwwwwwyyyyyyykkkK.",
    ".KyyywwwwwwwwwwwwwwwwwwwwwwwwwyyyyykkkkK.",
    "KyyyywwwwwwwwwwwwwwwwwwwwwwwwwwyyyykkkkDK",
    "KyyyyyywwwwwwwwwwwwwwwwwwwwwwwwyyyykkkDDK",
    "KyyyyyyyyyywwwwwwwwwwwwwwwwwwwwwyykkkkDDK",
    "KyyyyyyyyyywwwwwwwwwwwwwwwwwwwwwykkkkkDDK",
    "KyyyyyyyyyywwwwwwwwwwwwwwwwwwwwwkkkkkDDDK",
    ".KyykyyyyyyywwwwwwwwwwwwwwwwwwwwkkkkDDDK.",
    ".KyyykyyyyyywwwwwwwwwwwwwwwwwwwwkkkkDDDK.",
    ".KyyykyyyyyyywwwwwwwwwwwwwwwwwwkkkkDDDDK.",
    "..KyyykyyyyyyywwwwwwwwwwwwwwwwkkkkDDDDK..",
    "..KkyykyyyyyyyyywwwwwwwwwwwwwkkkkDDDDDK..",
    "...KkyykkkkyyyyyyyywwwwwwwwkkkkDDDDDDK...",
    "....KkkyyyykyyyyyyyyykkkkkkkkkDDDDDDK....",
    ".....KkkkkyykyyyykkkkkkkkkkkDDDDDDDK.....",
    "......KkkkkkkkkkkkkkkkkkkkDDDDDDDDK......",
    ".......KDkkkkkkkkkkkkkkDDDDDDDDDDK.......",
    "........KKDDDkkkkkkDDDDDDDDDDDDKK........",
    "..........KKDDDDDDDDDDDDDDDDDKK..........",
    "............KKKKDDDDDDDDDKKKK............",
    "................KKKKKKKKK................"
  ] };
  const face = { x: 18, y: 21, rows: [
    ".............KKKKKKKKK.............",
    "..........KKKyyyyyyyyyKKK..........",
    "........KKywwwwwwwyyyyyyyKK........",
    ".......KywwwwwwwwwwyyyyyyyyK.......",
    "......KwwwwwwwwwwwwwyyyyyyyyK......",
    ".....KwwwwwwwwwwFFFFFFFFFyyyyK.....",
    "....KwwwwwwwwwFFFFFFFFFFFFFyyyK....",
    "...KwwwwwwwwFFFFFFFFFFFFFFFFFykK...",
    "..KywwwwwwFFFFFFFFFFFFFFFFFFFFykK..",
    ".KywwwwwwFFFFFFFFFFFFFFFFHHHHHFkkK.",
    ".KywwwwwFFFFFFFFFFFFFFFFHHHKKHHHkK.",
    ".KywwwwwFFFHHHHHHFFFFFFHHHKKWKHHHK.",
    "KyywwwwFFHHHHKKHHHFFFFFHHHKKKKHHHDK",
    "KyyywwwFHHHHKKWKHHHFFFFHHHKHHKHHHHK",
    "KyyywwwHHHHHKKKKHHHFFFFFHHHKKHHHHHK",
    "KyyyyywHHHHHKHHKHHFFFFFFHHHHHHHHHHK",
    "KyyyyyHHHHHHHKKHHHFFKKKFFHHHHHHHHFK",
    "KyyyyyHHHHHHHHHHHFKwwKKKKFFHHHHHFFK",
    "KyyyyyyHHHHHHHHHFFKKKKKKKFFFpppFFFK",
    "KyyyyyyFHHppppFFFFKKKKKKKFFFFFFFFFK",
    "KyyyyyyFFFppppFFFFFFKKKFFFFFFFFFFFK",
    ".KyyyyyyFFFFFFFFFFFFFFFFFFFHFFFFFK.",
    ".KyyyyyyFFFFFFFHFFFFFFFFFFHFFFFFFK.",
    ".KkyyyyyyFFFFFFFHHFFFFFFHHFFFFFFDK.",
    "..KkyyyyyFFFFFFFFFHHHHHHFFFFFFFFK..",
    "...KkyyyyyFFFFFFFFFFFFFFFFFFFFFK...",
    "....KkkkyyyFFFFFFFFFFFFFFFFFFFK....",
    ".....KkkkkkkFFFFFFFFFFFFFFFFFK.....",
    "......KkkkkkkkFFFFFFFFFFFFFDK......",
    ".......KDDkkkkkkFFFFFFFFFDDK.......",
    "........KKDDDDDDDDDDDDDDDKK........",
    "..........KKKDDDDDDDDDKKK..........",
    ".............KKKKKKKKK............."
  ] };
  const claw = { x: -7, y: -7, rows: [
    "...KKKKKKKKK...",
    "..KFFwwFFyFFK..",
    "..KFFwFFwyFFK..",
    ".KFFwwFFwFFykK.",
    ".KFFwFFwwFFykK.",
    "KyFFwFFwwFFykDK",
    "KyFFwFFwyFFykDK",
    "KyFwwFwyyFykkDK",
    "KyyyyyyyyykkkDK",
    "KkyyyyyyykkkDDK",
    ".KkyyyykkkkDDK.",
    ".KkkkkkkkkDDDK.",
    "..KDkkkDDDDDK..",
    "...KKDDDDDKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 80;
    const reach=pulse(t,8,36,53,77),swing=Math.sin(Math.PI*reach);
    const x=23+Math.round(25*reach),y=11-Math.round(5*reach)+Math.round(9*swing);
    const dx=Math.round(3*reach);
    paint(branch);
    bend(fur,(j,v)=>dx*Math.max(0,(v-8)/37));
    const elbow=21+Math.round(reach*16);
    for(const [width,color] of [[10,"K"],[8,"k"],[5,"y"]]){
      stroke(19+dx,34,elbow,y+14,width,color);
      stroke(elbow,y+14,x,y,width,color);
    }
    paint(claw,x,y);
    paint(face,dx,Math.round(2*swing));
    return canvas;
  };
})();
return sloth_iso;
},
function(){
const hookblade_iso = (() => {
  // 紅銅の鉤剣　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    o: "#ff6b22", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const sword = { x: -1, y: 0, rows: [
    "........................................KKKKKKKKK..........",
    "......................................KKHHHHHHHHHKK........",
    ".....................................KHJJJIIIIIIJHHK.......",
    "...................................KKJJJIITTToooIoHHKK.....",
    ".................................KKHJJIITTTToooooIIJHHK....",
    "................................KHJJIITTTTTooooooooIJHHK...",
    "...............................KHJTITTTTTooooooooooooJHK...",
    "..............................KHJTITTTTToooooooooooosJJHK..",
    ".............................KHJTFTTTTTooooJJJoooooosoJHK..",
    "...........................KKHJTFTTTTToJJJJJJJJJooooosoJHK.",
    "..........................KHHJIFTTTTToJJJHHHHHHHHJooosoJHK.",
    ".........................KHHJIFTTTTToJJHHHHKKKHHHJooosoJJHK",
    "..........KKK...........KHHJIFTTTTToJHHHHKK...KKHHoooosJJHK",
    ".........KHHHK.........KHHJFFTTTTToJHHHKK.......KHJooIsJJHK",
    "........KHOOOHK.......KHHTFTTTTTToJJHHK.........KHHooIsJHHK",
    ".......KHGYGOOHK.....KHHTFTTTTTToJJHHK.........KHHJooIoJHK.",
    ".......KHGGYGOOHK..KKHHTFTTTTTToJJHHHKK........KHHJoIsoJHK.",
    "......KHHGGYGOOHK.KHHHIFTTTTTTooJHHHKHHKK....KKHHJooIoJHHK.",
    ".......KHHGGYGOOHKHHHITTTTTTTooJJHHKKHJHHKKKKHHHoooIsJJHHK.",
    ".......KHHGGYGOOHHHHHHTTTTTTooJJHHK..KHJJHHHHHJoooIsoJHHK..",
    "........KHHGGYGOOYYYYGHHTTTooJJHHHK..KHJJJJHJooooIsoJJHHK..",
    "........KHHGGGYYYnnnddGGHTooJJJHHK...KHHJssooooosooJJHHK...",
    ".........KHHGGYYnnnnddcGOHoJJJHHK.....KHJoossoJsJJJHHHK....",
    ".........KHHHGYdWWnnddcbOHJJJHHK......KHHHJJJJJJJHHHHK.....",
    "..........KHHYYdWWnnddcbOOHJJHK........KHHHHHJJHHHHHK......",
    "...........KHGYddddddccbOOHJHHK.........KKHHHHHHHHKK.......",
    "...........KHGYdddddccbQOHHHHK............KKHHHKKK.........",
    "...........KHGGccccccbbQOHHHK...............KKK............",
    "...........KHGGGbccbbQQOHHOHHKK............................",
    "...........KKHGGGQQQQQOHHGOOOHHK...........................",
    "........KKKKBHOOOOOOOOHHHYYGOOOHK..........................",
    "......KKKKKDBBHHOOOOHHHHGGGYYGOOHK.........................",
    "....KKKKGGGKKBBHHHHHHHHOGGGGGGOOHK.........................",
    "...KKKYYYYYGGKKDDHHHHHHHHOGGGGOOHHK........................",
    "..KKYYYYYYYYGGOKDKJKKKHHHHHOOOOHHK.........................",
    "..KKYYYYYKYYGGOKKKK...KKHHHHHHHHHK.........................",
    ".KKYYYYKKKKKGGGOKK......KKHHHHHHK..........................",
    ".KKYYYKKKBKKKGOOKK........KKHHKK...........................",
    "KKGYYYKKKKDDKGOOHKK.........KK.............................",
    "KKGGYKK...KDKKOOHKK........................................",
    "KKGGGGK...KKKOOHHKK........................................",
    ".KKGGGK...KKKOOHKK.........................................",
    ".KKOGGGKKKKKOOHHKK.........................................",
    "..KKOOOOOKOOOHHKK..........................................",
    "..KKHOOOOOOHHHHKK..........................................",
    "...KKKHHHHHHHKKK...........................................",
    "....KKKKHHHKKKK............................................",
    "......KKKKKKK..............................................",
    "........KKK................................................"
  ] };
  const silk = { x: 5, y: 40, rows: [
    "......KK........................",
    "...KKKaaK.......................",
    ".KKaaccbaK......................",
    "KaccccccbaK.....................",
    "KaadccccbbaK....................",
    ".KacddcccbbK......KKKKKK........",
    ".KaaccddccbbKKKKKKaaaaaaKK......",
    ".KaaccccdcbbbaaaaaabbbbbbaKK....",
    "..KabccccddccbbbbbbcccbbbbbaKK..",
    "..KabccccccddccccccccbbbbbbbbaK.",
    "..KaabcccccccccccccbbbbbbbbaaaaK",
    "...KabbccccccddddddddddaaaaaKKK.",
    "...KaabbbccccbbbbbbbbbbaaaKK....",
    "....KaabbbbbbbbbbbbbbbbbbaaK....",
    ".....KKaabbbbbbaaaabbbbbbbaaK...",
    ".......KaabbaaaaaaaaaaaabbbaaK..",
    "........KKaaaaaKKKKKKaaaaaaaaaK.",
    "..........KKKKK......KKKKKKaaaaK",
    "...........................KKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 8, 1, 1);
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
    const t = frame % 66;
    paint(sword);
    const phase=t*Math.PI/33;
    each(silk,(x,y,c,i)=>{
      dot(x,y+Math.round((i/7)*Math.sin(phase*2-i*.24)),c);
    });
    if(t>=8&&t<=40){
      const k=t-8,a=(k-12)*.225-Math.PI*.87;
      const x=k<12?21+k:Math.round(43+9*Math.cos(a));
      const y=k<12?21-k:Math.round(12+9*Math.sin(a));
      star(x,y,k%9<4?3:2,"F");
    }
    return canvas;
  };
})();
return hookblade_iso;
},
function(){
const gratinbread_iso = (() => {
  // パングラタン　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const loaf = { x: 0, y: 21, rows: [
    ".......................KKKKKKKKKKK.......................",
    ".................KKKKKKIIIIIIIIIIIKKKKKK.................",
    "..............KKKIIIIIIIIIIIIIIIIIIIIIIIKKK..............",
    "...........KKKIIIIIIIIHHHHHHHHHHHHHIIIVVVIIKKK...........",
    ".........KKIIIIIIIHHHHHHHHHHHHHHHHHHHVUUUVIIIIKK.........",
    "........KIIIIIIHHHHHHHFFFFFFFFFFFFFHVLLLUUVIIIIIK........",
    "......KKIIIIIVVVHHFFFFFFFFFFFFFFFFVVULLLUVVVIIIIIKK......",
    ".....KIIIIIHVUUUVFFFFWWWWWWWWWWWWVUVUUUUVUUUVHIIIIIK.....",
    "....KIIIIIHVLLLUUVWWWWWWWWPPPWWWVLLVUVVVLLLUUVHIIIIIK....",
    "...KIIIIIVVULLLUVVVWWWWWPPPPPPPVULLLVUUUVLVVVNVHIIIIIK...",
    "..KIIIIIVUVUUUUVUUUVWWPPPWPPPPPPPUUVLLLUUVUUUVVHHIIIIIK..",
    ".KTIIIIVLLVUVVVLLLUUVPPPPPWPPPPPPPVULLLUVLLLUUVFHHIIIITK.",
    ".KIIIIVULLLVUUUVLLUUPPPPPPPWPPPPPPEUUUVVULLLUVVVFHHIIIIK.",
    "KTIIIIVUUUVLLLUUVUUEPPPPPPPPPPPPPPEUUVUVUUUUVUUUVFHIIIITK",
    "KTIIIIVUUVULLLUUNVUEPPPPPPEEEPPPPEERVLLVUVVVLLLUUVHIIIITK",
    "KTIIIIHVUVUUUUUUNVNEFFFFPEEEEPPPPERRULLLVUUUVLLUUNVIIIITK",
    "KTIIIIHFVVUUUUUNVVVEPPPPPPWPPPPPRRRRUUUVLLLUUVUUUNVIIIITK",
    "KTIIIIHFFVVUUNNVVVVEPPPPPPPPPPPRRRRVUUVULLLUUNVUNVVIIIITK",
    "KTIIIIHFFFFVVVVVNNNEPPPPPPWPPPPRRRRWVUVUUUUUUNVNVVHIIIITK",
    "KTTIIIIFFFFFVVVNNNNEEPPPPPWPPPPRRRRRRVVUUUUUNVVVVFIIIITTK",
    "KOTIIIIIFFFFWWNNNNNWEEPPPPWPPPPRRRRRRRVVUUNNVVVVFIIIIITHK",
    "KOTTIIIIIFFFFWGGNNWWWEEEPPPPPEEEEWWWWWWWVVVVVNNNIIIIITTHK",
    "KOOTTIIIIIFFFFWWGGWWWWEEEEEEEEEWWWWWWWWWWVVVNNNNIIIITTHHK",
    "KOOOITIIIIIFFFFFWWGGGGWWEEEEEWWWWWWWWWWWWFFNNNNNIIITTHHHK",
    "KOOOOITTIIIIIFFFFFWWWWGGGGWWWWWWWWWWWWWFFFFFNNNIITTTHHHHK",
    "KOOOOOITTIIIIIIFFFFFFWWWWWWWWWWWWWWWFFFFFFIIIIIITTTHHHHHK",
    ".KOOOOOITTTIIIIIIIFFFFFFFFFFFFFFFFFFFFFIIIIIIITTTJHHHHHK.",
    ".KOOOOOOIOTTTTIIIIIIIIFFFFFFFFFFFFFIIIIIIIITTTTJJHHHHHHK.",
    "..KOOOOOOIIOTTTTTIIIIIIIIIIIIIIIIIIIIIIITTTTTJJJHHHHHHK..",
    "..KJOOOOOOOIIIOTTTTTTTTIIIIIIIIIIITTTTTTTTJJJJJHHHHHHHK..",
    "...KJOOOOOOOOOIIOOOTTTTTTTTTTTTTTTTTTTJJJJJJJHHHHHHHHK...",
    "....KJJOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHHHHHK....",
    ".....KJJJOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJJHHHHHHHHHK.....",
    "......KJJJJTTTTOOOOOOOOOJJJJJJJJJJJJJJJJHHHHHHHHHHK......",
    ".......KHJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHK.......",
    "........KKHJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHKK........",
    "..........KKHJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHHHKK..........",
    "............KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK............",
    "..............KKKHHHHHHHHHHHHHHHHHHHHHHHKKK..............",
    ".................KKKKHHHHHHHHHHHHHHHKKKK.................",
    ".....................KKKKKKKKKKKKKKK....................."
  ] };
  const lid = { x: 1, y: 14, rows: [
    "....................KKKKKKKKKKKKKKK....................",
    "................KKKKTTTTTTTTTTTTOOOKKKK................",
    ".............KKKTTTTIIIITTTTTTTTTTTTOOOKKK.............",
    "..........KKKTTIIIIIIIIIIIIITTTTTTTTTOOOOOKKK..........",
    "........KKTTIIIIIIIIIIIIIIIIITTTTTTTTTTOOOOOOKK........",
    ".......KTTIIIIIIIIIIIIIIIIIIIITTTTTTTTTOOOOOOOOK.......",
    ".....KKTTIIIIIIIIIIIIIIIIIIIIITTTTTTTTTTOOOOOOOOKK.....",
    "....KTTTIIIIIIIIIIIIIIIIIOOIIITTTTIIOOTTOOOOOOOOOJK....",
    "...KTTTIIIIIIIIOOIIIIIIIIOOIIITTTIIIOOTTOOOOOOOOOOJK...",
    "..KTTTIIIIIIIIIOOIIIIIFIIOOIITTTIFIIOOTOOOOOIIOOOOJJK..",
    "..KTTTIIIIIIFIIOOIIIIFIIIOIITTTIFIIIOTTOOOOIIIOOOOJJK..",
    ".KTTTTTIIIIFIIIOIIIIIFIIOOTTTTTIFIIOOTOOOOIFIIOOOOJJJK.",
    ".KTTTTTTIIIFIIOOIIIIFIIIOOTTTTIFIIIOOOOOOIFIIIOOOOJJJK.",
    "KOTTTTTTTIFIIIOOIIIIFIIOOTTTTTIFIIOOOOOOOIFIIOOOOJJJJHK",
    "KOTTTTTTTIFIIOOTTTIFIIIOOTTTTIFIIIOOOOOOIFIIIOOOOJJJHHK",
    "KOOTTTTTIFIIIOOTTTIIIIOOTTTTTIIIIOOOOOOOIFIIOOOOJJJJHHK",
    "KOOOTTTTIIIIOOTTTTIIIOOTTTTTTIIIOOOOOOOIFIIIOOOJJJJJHHK",
    "KOOOOTTTIIIOOTTTTTIIOOTTTTTTOIIOOOOOOOOIIIIOOOJJJJJHHHK",
    ".KOOOOOTIIOOTTTTTTOOOOTTOOOOOOOOOOOOOOOIIIOOOJJJJJHHHK.",
    ".KOOOOOOOOOOOTTTTTOOOOOOOOOOOOOOOOOOOOOIIOOOJJJJJHHHHK.",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHJHHK..",
    "..KOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHJHHHK..",
    "...KOJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJHJJHHHK...",
    "....KJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHJHHHHK....",
    ".....KKJJJOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJHHHHJHHHKK.....",
    ".......KJJJJOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHJJHHHK.......",
    "........KKJJJJJJJJJJJJJJJJJJJJJJJJJHHHJJJJHHHKK........",
    "..........KKKHJJJJJJJJJJJJJJJJJJJJJJJJHHHHKKK..........",
    ".............KKKHHHHHHHJJJJJJJHHHHHHHHHKKK.............",
    "................KKKKHHHHHHHHHHHHHHHKKKK................",
    "....................KKKKKKKKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const k=(t+28)%66,open=pulse(k,3,20,44,60);
    paint(loaf);
    if(open>.6){
      for(const [x,y,delay] of [[18,38,0],[29,36,7],[39,40,3],[22,34,11]]){
        const age=(k+delay)%13;
        if(age>10) continue;
        const r=1+Math.floor(age/4);
        disc("T",x,y,r);
        disc("F",x,y-1,r-1);
        dot(x-1,y-1,"W");
      }
    }
    paint(lid,Math.round(2*open),-Math.round(16*open));
    return canvas;
  };
})();
return gratinbread_iso;
},
function(){
const hangglider_iso = (() => {
  // 風を切るハンググライダー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", q: "#363047", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const pilot = { x: 8, y: 14, rows: [
    ".................KKK........................",
    "................KDCqK.......................",
    "...............KDCqqqK......................",
    "...............KDCqqqK......................",
    "..............KDCDqqqDK.....................",
    "..............KDCDqqqCDK....................",
    ".............KDCDDqqqCDK....................",
    ".............KDCDDqqqDCDK...................",
    "............KDCDDKqqqDDCDK..................",
    "............KDCDDKKqqqDCDK..................",
    "...........KDCDDK.KqqqDDCDK.................",
    "...........KDCDDK.KqqqDDDCDK................",
    "..........KDCDDK..KqqqKDDCDK................",
    "..........KDCDDK..KqqqKKDDCDK...............",
    ".........KDCDDK...KqqqKKDDDCDK..............",
    "........KDCDDDK...KqqqK.KDDCDK..............",
    "........KDCDDK....KqqqK..KDDCDKK............",
    "....KKKKDCDDK.....KqqqK..KDDDdddKKK.........",
    "...KaaaaDCDDK.....KqqqK..KddddddddcK........",
    "..KbbbbbbaDKK.....KqqqK.KdddddddddccK.......",
    ".KabbbbbbbbbbKKKK.KqqqKKdddddddddddcbK......",
    "KaabbbbbbddbbbbbbKKKqqqKdddddddddddcbK......",
    "KaabbbbbbbbddddbbbbbbqqdddddddddddccbaK.....",
    "KaabbbbbbbbbbbbddddbbbbddddddQQQQdccbaK.....",
    ".KaaabbbbbbbbbbbbbbdbbbddddddQnnnQQQQQK.....",
    "..KaaaaaabbbbbbbbbbacbbbddddQQQQQnnnQQK.....",
    "...KaaaaaaaaabbbbbbabcbbbdddQQQQQQQQQQK.....",
    "..KDCCaaaaaaaaaaabbaabcbbbccccQQQQQQQQK.....",
    "..KDDDDCaaaaaaaaaaaaaabcbbbcccssFFFssDK.....",
    "..KDDDDDDDaaaaaaaaaaaaabcbbbbbssssssDCDK....",
    "...KKKDDDDDDaaaaaaaaaaaabcbbbbasssssDDCDK...",
    "......KKKKDDDDDDDDDaaaaaabccbbbbsssKDDCDK...",
    "..........KKKKKDDDDDDDDDaabbccbbFFtKKDDCDK..",
    "...............KKKKKDDDDDaaabbcFFFtsKDDDCDK.",
    "....................KKKKDDaaaabFFttsCCCDCDK.",
    "........................KKKKaaatttsHDDDCCCDK",
    "............................KKaassHDDDDDDDDK",
    "..............................KKKKKKKKDDDDDK",
    "......................................KKKKK."
  ] };
  const wing = { x: 2, y: 0, rows: [
    "...KK...................................................",
    "..KMMKKK................................................",
    "..KMRRPPKK..............................................",
    "...KMRRRPPKKK...........................................",
    "...KMRRRRRPPPKK.........................................",
    "....KMRRRRRRRPPKKK......................................",
    "....KMRGGRRRRRRPPPKK....................................",
    ".....KMRGGGGRRRRRRPPKKK.................................",
    ".....KMRGGGIIGGRRRRRPPPKK...............................",
    "......KMRGGGGIIIGGRRRRRPPKKK............................",
    "......KMMRGGGGGGIIGGRRRRRPPPKK..........................",
    ".......KMRGGGGGGGGIIIGGRRRRRPPKKK.......................",
    ".......KMMRGGGGGGGGGGIIIGGRRRRPPPKK.....................",
    "........KMRRGGGGGGGGGGGGIIIGGRRRRPPKKK..................",
    "........KMMRGGGGGGGGGGGGGGGIIGGGRRRPPPKK................",
    ".........KMRRGGGGGGGGGGGGGGGGIIIGGGRRRPPKKK.............",
    ".........KMMRRCCCCCGGGGGGGGGGGGGIIIGGGRRPPPKKK..........",
    "..........KMRBBBBBGCCCCCCCCCGGGGGGGIIIGGRRRPPMKK........",
    "..........KMMRYYYYBBBBBBBBBBCCCCCCCCCCIIGGGRRPPPKKK.....",
    "..........KMRYTTTTTTTTTYYYYYBBBBBBBBBBCCCCCCCCCRPPMKK...",
    "..........KMRYYTTTTTTTTTTTTTTTTTTTTTTTBBBBBBBBBCCCCCMKK.",
    ".........KMRYYYYTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTBBBBBMMK",
    "........KMRYYYYYYYTTTTTTTTTTTTTTTTTYYYYYYYYYYGGGRRMMMMMK",
    ".......KMRRYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGRRRRMMMMMMKKK.",
    ".......KMRYYYYYYYYYYYYYYYYYYYYYYGGGGRRRRRMMMMMMMKKKK....",
    "......KMRYYYYYYYYYYYYYYYYGGGGGRRRRRRRMMMMMMKKKKK........",
    ".....KMRGYYYYYYYYYYGGGGGRRRRRRRRMMMMMMMKKKK.............",
    "....KMMRYYYYGGGGGGRRRRRRRRRRMMMMMMMKKKK.................",
    "....KMRGGGGGRRRRRRRRRRRRMMMMMMKKKKK.....................",
    "..KKMRRRRRRRRRRRRRRMMMMMMMKKKK..........................",
    ".KRRRRRRRRRRRRRMMMMMMKKKKK..............................",
    ".KMMRRRRRRMMMMMMMKKKK...................................",
    ".KMRRRMMMMMMMKKKK.......................................",
    "KMMMMMMMKKKKK...........................................",
    "KMMMKKKK................................................",
    ".KKK...................................................."
  ] };
  const ribbon = { x: -4, y: 26, rows: [
    "..........MMMMM.",
    "....MMMMMMMMMMMM",
    "...MMMMMMRRRRMMM",
    "..MMMRRRRYYYMMM.",
    "..MMRYYYYMMMMMM.",
    ".MMRMMMMMMMMMM..",
    "MMRMMMMMMMMMM...",
    "MMMMM...........",
    ".MMMM...........",
    ".MMM............",
    ".MMM............",
    "..M............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
    const phase=t*Math.PI/30,bank=.19*Math.sin(phase);
    const dy=Math.round(3*Math.sin(phase*2));
    turn(pilot,26,17,bank*.45*180/Math.PI,0,dy,true);
    turn(wing,26,17,bank*180/Math.PI,0,dy,true);
    const x=26+Math.round(-18*Math.cos(bank)-12*Math.sin(bank));
    const y=17+dy+Math.round(12*Math.cos(bank)-18*Math.sin(bank));
    turn(ribbon,8,29,(bank+.42*Math.sin(phase*5))*180/Math.PI,x-8,y-29);
    return canvas;
  };
})();
return hangglider_iso;
},
function(){
const riceears_iso = (() => {
  // 実りの稲穂　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", J: "#aa5128"
  };
  const blades = { x: -1, y: 20, rows: [
    "............................................K...........",
    ".....K.....................................KVK..........",
    "....KVK...................................KVLVK.........",
    "...KVLVKK................................KVULVK.........",
    "....KVLVVK..............................KVNLVK..........",
    ".....KVLNVK.............................KVULVK..........",
    ".....KVNLNVKK..........................KVULNVK.......K..",
    "......KVNLUVVK........................KVNULVK......KKVK.",
    ".......KVULUNVK......................KVNULNVK.....KVVLVK",
    "........KVULUNVKK....................KVNULNVK...KKVULVK.",
    "........KVNULUNVVK..................KVNULUNVK.KKVVULVK..",
    ".........KVNLUUNNVK................KVNUULNVK.KVVNULVK...",
    "..........KVNLUUNNVKK.............KVNNULUNVKKVNULLVK....",
    "...........KVNLUUNNVVK............KVNUULNNVVVNULUVK.....",
    "...........KVNNLUUUNNVK..........KVNUULUNVVNNULUVK......",
    "............KVNNLUUUNNVK........KVNNUULNVVNUULUVK.......",
    ".............KVNULUUUNNVK.......KVNUULVVNNUULUNVK.......",
    "..KKK.........KVNULUUUNVK......KVNNUUVNNUUULNNVK........",
    ".KVVVKKKKKK...KVNNULUUNVK......KVNUVVNNUUULNNVK.........",
    "KVLLUVVVVVVKKKKKVNNLUUUVK.....KVNNVNNNUULLNNVK..........",
    ".KVVLLLUUNNVVVVVVVNULUUNVK....KVNVNNUUULUNNVK...........",
    "..KKVVULLLUUUNNNNVVVVUUNVK...KVNVNNUUULUNNVK..KKKK......",
    "....KKVVNULLLUUUUNNNNVUNVK...KVNVNUUULUNNVKKKKVVVVK.....",
    "......KKVVNUULLLUUUUNVUUVK...KVVNNUULUVVVVVVVVNULLVK....",
    "........KKVVNNUULLUUUNVUVK..KVNVNUVVVVNNNNNUULLLNVK.....",
    "..........KKVVNNUULUUNVUVK..KVVNNVNNNNUUUULLLUNVVK......",
    "............KKVVNNULUUVLNVKKVNVNVNNUUUULLLUUNVVKK.......",
    "..............KKVNNULUNVUVKKVVNVNNUUULLUUNNVVKK.........",
    "................KVNUULUVUVKVNVNVNUULLUUNNVVKK...........",
    ".................KVNUULNVVKVVNVNUULUUNNVVKK.............",
    "..................KVNULUVVKVNVNULLUNNNVKK...............",
    "...................KVNULVLVVVNLLUUNNVVK.................",
    "....................KVNULVVVNLUUUNNVKK..................",
    ".....................KVNULVLLUUNNNVK....................",
    "......................KVUVLNUUNNVVK.....................",
    ".......................KVVNUUNNVKK......................",
    ".......................KVNUNNNVK........................",
    "........................KVNNVVK.........................",
    ".........................KVVKK..........................",
    "..........................KK............................"
  ] };
  const early = { x: -2, y: 10, rows: [
    ".................KKK.........",
    "..............KKKHHHK........",
    "............KKHHHYYYHK.......",
    "...........KHHHYYHYYHHK......",
    "..........KHYYYHYHHJHYHK.....",
    ".........KHYYYYHHHYHYYHHK....",
    ".........KHHHHJHYHYHYYYHK....",
    "........KHHYYYHYYHYYHYYHHK...",
    "........KHYYYYHHYYHYHYGGHHK..",
    "........KHHHYJHYHYHGGHGTHHK..",
    ".......KHYYYHYYYHGGHTHGTHHHK.",
    "......KHYYYYHHYYYHTHTHGTHGHK.",
    "......KHHHHJHYHYYHTHTHHHHGHK.",
    ".....KHHYYYHYYHYGGHHHKKKHGHK.",
    ".....KHYYYYHHYYHGTHKK..KHGHK.",
    ".....KHHHYJHYHYHGTHK...KHGHK.",
    "....KHYYYHYYYHGGHTHK...KHGHHK",
    "...KHYYYYHHYYYHTHHK....KHHGHK",
    "...KHYYYJHYHYYHTHK......KHGHK",
    "..KHYHHHJYYHYGGHHK......KHGHK",
    "..KHHYYYHYYYHGTHK.......KHGHK",
    "..KHYYYYHHYYHGTHK.......KHGHK",
    "..KHYYYJHYHGGHTHK.......KHGHK",
    ".KHYYYHJYYHGTHHK........KHGHK",
    ".KHYHHHJYYYHTHK.........KHGHK",
    ".KHHYYYHYYYHTHK.........KHGHK",
    ".KHYYYYHHYGGHK..........KHGHK",
    ".KHYYYHHYHGTHK..........KHGHK",
    "KHYYYHYYYHGTHK.........KHGHHK",
    "KHYYYHYYYYHTHK.........KHGHHK",
    "KHYGGHYYYYHHK..........KHGHK.",
    "KHGGTHYYYGGHK..........KHGHK.",
    ".KHHHKHYYGTHK..........KHGHK.",
    "..KKKKHYYGTHK..........KHGHK.",
    "......KHYGTHK..........KHGHK.",
    ".......KHHHK...........KHGHK.",
    "........KKK............KHGHK.",
    ".......................KHGHK.",
    "......................KHHGHK.",
    "......................KHGHHK.",
    "......................KHGHK..",
    "......................KHGHK..",
    "......................KHGHK..",
    "......................KHGHK..",
    "......................KHGHK..",
    "......................KHHHK..",
    ".......................KKK..."
  ] };
  const late = { x: 25, y: 5, rows: [
    ".........KKK....................",
    "........KHHHKKK.................",
    ".......KHYYYHHHKK...............",
    "......KHHYYHYYHHHK..............",
    ".....KHYHJHHYHYYYHK.............",
    "....KHHYHHYHHHYYYYHK............",
    "....KHYYYHYHYHJYHHHK............",
    "...KHHYYHYYHYHYHYYYHK...........",
    "..KHHYYYHYHYYYHHYYYYHK..........",
    "..KHHYYHYYHYYHYHJYHHHK..........",
    ".KHHHYGHYHYYYHYHYHYYYHK.........",
    ".KHGHGGHYHYYHYYYHHYYYYHK........",
    ".KHGHHHHGHYGHYYHYHJYHHHK........",
    ".KHGHKKKHHGHYYYHYHYHYYYHK.......",
    ".KHGHK..KKHHYYHYYYHHYYYYHK......",
    ".KHGHK....KHYGHYYHYHJYHHHK......",
    ".KHGHK....KHGHYYYHYHYHYYYHK.....",
    ".KHGHK.....KHHYYHYYYHHYYYYHK....",
    ".KHGHK......KHYGHYYHYHJYYYHK....",
    "KHHGHK......KHGHYYYHYHJHHHGHK...",
    "KHGHHK.......KHHYYHYYYHYYYHHK...",
    "KHGHK.........KHYGHYYHHYYYYHK...",
    "KHGHK.........KHGHYYHYHJYYYHK...",
    "KHGHK..........KHHYYHYHJYYGGHK..",
    "KHGHK...........KHYHYYYHJHHHHK..",
    "KHGHK...........KHGHYYYHHYYYHK..",
    "KHGHK............KHYYYYHHYYYYHK.",
    "KHGHK............KHYYYHYHYYYYHK.",
    "KHGHK............KHYGGHYHYYYGGHK",
    "KHGHK............KHGGHYYYHYYGTHK",
    "KHGHK.............KHHHYYYHYYGTHK",
    "KHGHK..............KHYYYYGHYGTHK",
    "KHGHK..............KHYYYGHKHHHK.",
    "KHHGHK.............KHYGGTHKKKK..",
    "KHHGHK.............KHGGTHK......",
    ".KHGHK..............KHHHK.......",
    ".KHGHK...............KKK........",
    ".KHGHK..........................",
    ".KHGHK..........................",
    ".KHGHK..........................",
    ".KHGHK..........................",
    ".KHGHK..........................",
    ".KHGHK..........................",
    ".KHGHHK.........................",
    ".KHHGHK.........................",
    "..KHGHK.........................",
    "..KHGHK.........................",
    "..KHGHK.........................",
    "..KHGHK.........................",
    "..KHGHK.........................",
    "..KHHHK.........................",
    "...KKK.........................."
  ] };
  const center = { x: 17, y: -3, rows: [
    ".........KKK............",
    "........KHHHK...........",
    ".......KHYHHHK..........",
    "......KHHHYHHHK.........",
    ".....KHYHHHYYYHK........",
    "....KHHHYHHYYYYHK.......",
    "....KHYHHYHJHHHHK.......",
    "...KHHHYHYHHYYYHHK......",
    "..KHHYHHYYHHYYYYHK......",
    "..KHHHYHYHYHJHHHHK......",
    ".KHHHHHYYHYHHYYYHHK.....",
    ".KHGHHHYHYYHHYYYYHK.....",
    ".KHGHHHYHYHYHJHHHHK.....",
    ".KHGHKHHYYHYHHYYYHHK....",
    ".KHGHKKHYHYYHHYYYYHK....",
    ".KHGHKKHYHYHYHJHHHHK....",
    ".KHGHKKHHYYHYHHYYYHHK...",
    ".KHGHK.KHYHYYHHYYYYHK...",
    ".KHGHK.KHYHYHYHJYYYHK...",
    ".KHGHK.KHHYYHYHHHHGGHK..",
    ".KHGHK..KHYHYYHYYYHTHK..",
    ".KHGHK..KHYHYHHYYYYHHK..",
    ".KHGHK..KHHYHYHJYYYHHK..",
    "KHHGHK...KHYHYHJYYGGHK..",
    "KHGHHK...KHHYYYJHHHTHK..",
    "KHGHK....KHHYYYHYYYHHK..",
    "KHGHK....KHYYYHHYYYYHK..",
    "KHGHK....KHYYHYHJYYYHK..",
    "KHGHK....KHYGHYHJYYGGHK.",
    "KHGHK....KHGHYYYJHHHTHK.",
    "KHGHK.....KHHYYYHYYYHHK.",
    "KHGHK.....KHYYYHHYYYYHK.",
    "KHGHK.....KHYYHYHYYYYHK.",
    "KHGHK.....KHYGHYHYYYGGHK",
    "KHGHK.....KHGHYYYHYYGTHK",
    "KHGHK......KHHYYYHYYGTHK",
    "KHGHK......KHYYYYGHYGTHK",
    "KHGHK......KHYYYGHKHHHK.",
    "KHGHK......KHYGGTHKKKK..",
    "KHGHK......KHGGTHK......",
    "KHGHK.......KHHHK.......",
    "KHHGHK.......KKK........",
    "KHHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHK..................",
    ".KHGHHK.................",
    ".KHHGHK.................",
    "..KHGHK.................",
    "..KHGHK.................",
    "..KHGHK.................",
    "..KHGHK.................",
    "..KHGHK.................",
    "..KHHHK.................",
    "...KKK.................."
  ] };
  const husk = { x: 30, y: 17, rows: [
    "..KKK....",
    ".KHHHK...",
    "KHGGGHK..",
    "KHGYGGHK.",
    "KHGYGGHK.",
    "KHGGYGGHK",
    "KHGGYGGHK",
    "KHGGYGGHK",
    ".KHGGGGHK",
    ".KHGGGGHK",
    "..KHGGGHK",
    "...KHHHK.",
    "....KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 72;
    const wind=pulse(t,9,26,32,56);
    turn(early,22,54,-.09*wind*180/Math.PI,0,0,true);
    turn(late,29,54,.13*wind*180/Math.PI,0,0,true);
    paint(blades);
    turn(center,21,54,.18*wind*180/Math.PI,0,0,true);
    if(t>30&&t<59){
      const age=t-31;
      turn(husk,34,23,.17*age*180/Math.PI,Math.round(5*Math.cos(age*.27)),Math.round(age*1.1),true);
    }
    return canvas;
  };
})();
return riceears_iso;
},
function(){
const accordionlist_iso = (() => {
  // 項目を展開　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", U: "#4db349", L: "#adec55",
    d: "#64ceff", Q: "#0b5263"
  };
  const header = { x: -3, y: -8, rows: [
    "................................................KKK......",
    "............................................KKKKbbbK.....",
    "........................................KKKKbbbbbbbbKK...",
    "....................................KKKKbbbbbbbbbbQQQbK..",
    "................................KKKKbbbbbbbbbbQQQQddQQbK.",
    "............................KKKKbbbbbbbbbbQQQQddddddQQQQK",
    ".......................KKKKKbbbbbbbbbbQQQQddddddddCBccQQK",
    "...................KKKKbbbbbbbbbbbQQQQddddddddWWWWCBccQQK",
    "...............KKKKbbbbbbbbbbbQQQQddddddddWWWWWWWWCBccQQK",
    "...........KKKKbbbbbbbbbbQQQQQddddddddWWWWWWWWWWWWCBccQQK",
    ".......KKKKbbbbbbbbbbQQQQdddddddddWWWWWWWWWWWWWWWWCBccQQK",
    "....KKKbbbbbbbbbbQQQQdddddddddWWWWWWWWWWWWWWWWWWWWCBccQQK",
    "...KbbbbbbbbbQQQQddddddddWWWWWWWWWWWWWWWWWWWWWWWWWCBccQQK",
    "..KbbbbbbQQQQddddddddWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCBccQQK",
    "..KbbbQQQddddddddWWWWWWWWWWWWWdccWWWWWWWWWWWWWWWWWCBccQQK",
    ".KbbbQdddddddWWWWWWWWWWWWdddddcccWWWWWWWWWWWWWWWWWCBccQQK",
    "KbbbbQdddWWWWWWWWWWWWddddccccccccWWWWWWWWWWWWWCCCCBBQQQK.",
    "KbbbQcBCWWWWWWWWWddddcccccccccWWWWWWWWWWWWCCCCBBBBQQQQQK.",
    "KbbQccBCWWWWWddddccccccccWWWWWWWWWWWWWCCCCBBBBQQQQQQQQK..",
    "KbbQccBCWWWWcccccccccWWWWWWWWWWWWWCCCCBBBBQQQQQQQQQQQK...",
    "KbbQccBCWWWWcccccWWWWWWWWWWWWWCCCCBBBBQQQQQQQQQQQQKKK....",
    "KbbQccBCWWWWcWWWWWWWWWWWWCCCCCBBBBQQQQQQQQQQQQKKKK.......",
    "KbbQccBCWWWWWWWWWWWWWCCCCBBBBBQQQQQQQQQQQQKKKK...........",
    "KbbQccBCWWWWWWWWWCCCCBBBBQQQQQQQQQQQQQKKKK...............",
    "KbbQccBCWWWWWCCCCBBBBQQQQQQQQQQQQQKKKK...................",
    "KbbQccBCWCCCCBBBBQQQQQQQQQQQQQKKKK.......................",
    "KbbQccBCCBBBBQQQQQQQQQQQQKKKKK...........................",
    ".KbQcQBBBQQQQQQQQQQQQKKKK................................",
    "..KQQQQQQQQQQQQQQKKKK....................................",
    "...KQQQQQQQQQKKKK........................................",
    "....KKQQQKKKK............................................",
    "......KKK................................................"
  ] };
  const toggle = { x: 36, y: -2, rows: [
    ".K..........",
    "KaKK........",
    "KaaaKK......",
    "KadaaaKK....",
    "KacdcaaaKK..",
    "KaccddcaaaK.",
    "KaccccdccaaK",
    "KaccccccaaK.",
    "KaccccaaKK..",
    "KaccaaKK....",
    "KaaaKK......",
    "KaKK........",
    ".K.........."
  ] };
  const bodyPanel = { x: -2, y: 13, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSccbK",
    "KQQbccSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSccbK",
    "KQQbccSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSccbK",
    "KQQbcccccccccccccccccccccccccccccccccccccccccccccccccbK",
    "KQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    "KQQbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const entry = { x: 10, y: 19, rows: [
    "..LLL............................",
    "LWWLLLU..........................",
    "LWWLLLU...AAAAAAAAAAAAAAAAAAAASS.",
    "LLLLLLU...SSSSSSSSSSSSSSSSSSSSSS.",
    "LLLLLUV...SSSSSSSSSSSSSSSSSSSSSS.",
    "UUUUUVV..........................",
    "..VVV............................",
    ".................................",
    "CCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 16, 1, 1);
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
    const t = frame % 60;
    const k=(t+33)%60,open=pulse(k,5,25,44,55);
    const dy=Math.round(15*(1-open));
    function expand(part,pivot,scale,offset){
      const h=Math.round(part.rows.length*scale);
      const top=pivot+offset+dy+Math.round((part.y-pivot)*scale);
      for(let j=0;j<h;j++){
        const row=part.rows[Math.floor((j+.5)*part.rows.length/h)];
        for(let i=0;i<row.length;i++){
          const x=part.x+i;
          if(row[i]!==".") dot(x,top+j+Math.floor((x-26)*-.24),row[i]);
        }
      }
    }
    if(open>0){
      const bottom=16+Math.round(35*open);
      expand(bodyPanel,16,open,0);
      for(let i=0;i<3;i++){
        const show=Math.min(1,Math.max(0,(bottom-16-10*i)/10));
        if(show>0) expand(entry,18,show,10*i);
      }
    }
    paint(header,0,dy);
    turn(toggle,41,4,90*pulse(k,3,13,44,54),0,dy,true);
    return canvas;
  };
})();
return accordionlist_iso;
},
function(){
const armorbreak_iso = (() => {
  // 鎧を破る　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828"
  };
  const plate = { x: -1, y: -1, rows: [
    "........................................KKKKKKK.........",
    "......................................KKAAAAAAAKK.......",
    "....................................KKCCCCCCAAAASKK.....",
    "...................................KACKCCCCCCAAAASSK....",
    ".........KKKKKKK..................KACKDKKCCCCCAAAASSK...",
    ".......KKAAAAAAAKK...............KACKDDDBKKCCCAAAASSBK..",
    ".....KKCCCCCCAAAASKKK............KCCKDDBBBDKKCAAAASSBK..",
    "....KACCCCCCCCAAKKDDDKK.........KAKKDDBBBBBDDKKAAASSSBK.",
    "...KACCCCCCCCKKKDDDDDDDKK.......KKDDDBBBBBWDDDDKAASSSBK.",
    "..KACCCCCCCKKDDBDDDDDDDDDKK...KKDDDBBBBBBWAADDDKASSSSBDK",
    "..KCCCCCCCKDDDBBBBDDDDDDDDDKKKDDDDBBBBBBWAAAADDKASSSBBDK",
    ".KACCCCCCCKDDBBBBBBDDDDDDDDDDDDDDBBBBBBWAAAAADDKSSSSBBDK",
    ".KACCCCCCCKDBCBBBBBBBDDDDDDDDDBBBBBBBWWAAAAAADKASSSBBBDK",
    "KAACCCCCCCKDBCWBBBBBBBBDDDBBBBBBBBBBWAAAAAAAADKSSSSBBBDK",
    "KAACCCCCCCKDBWWWWBBBBBBBBBBBBBBBBBBWAAAAAAAADDKSSSBBBCDK",
    "KAAACCCCCCKDAWWWWWWBBBBBBBBBBBBBBBWAAAAAAAAADDKSSBBBCBBK",
    "KAAAAAAAAKDDAWWWWWWWWBBBBBBBBBBWWWAAAAAAAAAADDKSBBCCBBBK",
    "KSCBBAAAAKDDAWWWWWWWWWWBBBWWWWWAAAAAAAAAAAAADDKCCCBBBBBK",
    "KBBCCBAAAKDDAWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAADDKBBBBBBBK.",
    "KBBBBCBBAKDDAWWWWWWWWWCCCWAAAAAAAAAAAAAAAAAADDKBBBBBBK..",
    "KBBBBBCCBKDDCWWWWWWWWWCCCWAAAAAAAAAAAAAAAAADDKKKBBBBK...",
    ".KBBBBBBCKDACWWWWWWWWCCCCWAAAAAAAAAAAAAAAMMMMMMMKBBK....",
    "..KBBBBBBKDACWWWWWWWCCCCCWAMMMMMMMMMMMMPPPPPPPRRKKK.....",
    "..KBBBKKKKDACMMMMMMMMMMMMMMPPPPPPPPPPPPRRRRRRRRRK.......",
    "...KBKMMMMMMMRPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRK.......",
    "....KKRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRK.......",
    ".....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMMMMMK.......",
    "......KRRRRRRRRRRRRRRRRRRRRRMMMMMMMMMMMMMMMMMMMMK.......",
    "......KRRRRRRRMMMMMMMMMMMMMMMMMMMMMMMMMMMADDKKKK........",
    "......KMMMMMMMMMMMMMMMMMMMMMAAAAAAAASSSSAADDK...........",
    "......KMMMMMMMWCCCCCCCCCCWAAAAAAAASSSSSSAADDK...........",
    ".......KKDDBAWWCCCCCCCCWCWAAAAAAASSSSSSBSADDK...........",
    "........KDDBBBCCCCCCCWWWCWAAAAAASSSSSBBWSBDK............",
    "........KDDBAWBBCCCCWWWCCWCAAASSSSSBBWWSSDDK............",
    "........KDDBBCWWBBWWWWWCCWCAASSSSBBWWSSSSDDK............",
    "........KDDBBACCWWBBWWCCCWCSSSSBBWWSSSSSSDDK............",
    ".........KDDBACWWWWWBBCCCWSSSBBWWSSSSSSSBDDK............",
    ".........KDDBACCWWWWWWBBCWSBBWWSSSSSSSSSBDK.............",
    ".........KDDSACCWWWWWCWWBWBWWSSSSSSSSSSBBDK.............",
    ".........KDDBSSCCWWWCCCCWWWSSSSSSSSSSSSBDDK.............",
    ".........KDDBACSSWWWCCCCCWSSSSSSSSSSSSBBDDK.............",
    ".........KDDBBACCSSCCCCCCWSSSSSSSSSSSABDDK..............",
    ".........KDDBBACCCCSSCCCCWSSSSSSSSSSSBBDDK..............",
    ".........KDDBBACCCCCCSSCCWSSSSSSSSSSABDDK...............",
    "..........KDDBAAACCCCCCSSWSSSSSSSSAABBDDK...............",
    "..........KDDBBBAAACCCCCCWSSSSSAAAABBDDK................",
    "..........KDDBBBBBAAACCCCWSSAAAAABBBBDDK................",
    "..........KDDBBBBBBBAAACCWCAAAABBBBBDDK.................",
    "..........KDDDDBBBBBBBAAAWCAABBBBBBDDDK.................",
    "...........KDDDDDBBBBBBBAAABBBBBBDDDDK..................",
    "............KKDDDDDBBBBBBBBBBBBDDDDKK...................",
    "..............KKDDDDDDBBBBBBBDDDDKK.....................",
    "................KKDDDDDDBBBDDDDDK.......................",
    "..................KKDDDDDDDDDDKK........................",
    "....................KKDDDDDDKK..........................",
    "......................KKDDKK............................",
    "........................KK.............................."
  ] };
  const stud = { x: -5, y: -5, rows: [
    "...KKKKK...",
    "..KYYYYGK..",
    ".KYYYYYGGK.",
    "KYYWWYYGGOK",
    "KYYWWYGGGOK",
    "KGYYYGGGOOK",
    "KGGGGGGOOHK",
    "KOGGGGOOHHK",
    ".KOOOOOHHK.",
    "..KHHHHHK..",
    "...KKKKK..."
  ] };
  const flare = { x: 6, y: 1, rows: [
    "...................M....................",
    "...................M....................",
    "..................MMM...................",
    "..................MRM...................",
    "..................MRM...................",
    "..................MRM...................",
    ".................MMRRM..................",
    ".................MRYRM..................",
    ".................MRYRM.................M",
    ".................MRYRMM..............MM.",
    "................MMYYYRM............MMMM.",
    "................MMYYYRM...........MMMM..",
    "................MMYYYRMM........MMMMM...",
    "...............MMRYYYRMM......MMMMMMM...",
    "...............MMRYYYRMM.....MMMMMRM....",
    "...............MMRYWYRRM...MMMMMRRM.....",
    "MMMM...........MMYYWYYRMMMMMMMMRRMM.....",
    ".MMMMMMMMMM...MMMYYWYYRMMMMMMRRRMM......",
    "..MMMMMMMMMMMMMMMYYWYYRMMMMRRRRMM.......",
    "...MMRRMMMMMMMMMRYYWYYRRMMRRRRMMM.......",
    "....MMRRRRRMMMMMRYYWYYRRRRRRRMMM........",
    ".....MMMRRRRRRRMYYYWYYRRRRRRMMM.........",
    "......MMMRRRRRRRYYYWYYYRRRRMMMM.........",
    ".......MMMMRRRRRYYYWYYYRRRRRMM..........",
    "........MMMMMRRRYYYWYYYRRRRRRMM.........",
    ".........MMMRRRRYYYWYYYRRRRRRMMM........",
    ".........MMMRRRRYYYWYYYRRRRRRRMM........",
    "........MMMRRRRRRYYWYYYRRRRRRRRMM.......",
    "........MMRRRRRRRYYWYYRRRRRRRRRRMM......",
    ".......MMMRRRRRRRYYWYYRMRRRRRRRRRMM.....",
    ".......MMRRRRRMRRYYWYYRMMMRRRRRRRRM.....",
    "......MMRRRRMMMMRYYWYYRMMMMMMRRRRRMM....",
    "......MRRRRMMMMMRYYWYYMMM.MMMMMMRRRMM...",
    ".....MMRRRMMMMMMRYYWYYMMM....MMMMMRRMM..",
    ".....MRRRMMMM.MMRYYWYYMM........MMMMMM..",
    "....MRRRMMM....MRRYWYYMM...........MMMM.",
    "....MRMMMM.....MRRYWYRMM..............MM",
    "...MRMMMM......MMRYWYRMM................",
    "...MMMMM.......MMRYYYRM.................",
    "..MMMM..........MRYYYRM.................",
    "..MMM...........MRYYYMM.................",
    ".MMM............MRYYYMM.................",
    ".M..............MMYYYMM.................",
    "M................MRYRM..................",
    ".................MRYRM..................",
    ".................MRYRM..................",
    ".................MRYRM..................",
    "..................RRM...................",
    "..................MRM...................",
    "..................MRM...................",
    "..................MRM...................",
    "...................M....................",
    "...................M....................",
    "...................M...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const crack=pulse(t,8,17,49,54),split=pulse(t,17,27,39,51);
    const gap=Math.round(split*4);
    if(split>0) stretch(flare,25,25,split,.91+.09*Math.sin(t*1.5));
    each(plate,(x,y,c,i,j)=>{
      const cut=25+Math.round(2*Math.sin(j*.51));
      const dir=x<cut?-1:1;
      const broken=y<crack*54&&(x===cut||x===cut-1);
      dot(x+dir*gap,y,broken?"K":c);
    });
    const lift=Math.round(12*pulse(t,15,24,27,41));
    paint(stud,8-gap,16-lift);
    paint(stud,44+gap,11-lift);
    return canvas;
  };
})();
return armorbreak_iso;
},
function(){
const pollresult_iso = (() => {
  // 投票する　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    U: "#4db349", L: "#adec55", T: "#ea9647", J: "#aa5128",
    f: "#49266a"
  };
  const box = { x: 0, y: 14, rows: [
    "...................................K.....................",
    ".................................KKhKK...................",
    "...............................KKhhhhhKK.................",
    ".............................KKhhhhhhhhhKK...............",
    "...........................KKhhhhhhhhhhhhhKK.............",
    ".........................KKhhhhhhhhhhhhhhhhhKK...........",
    ".......................KKhhhhhhhhhhhhhhhhfhhhhKK.........",
    ".....................KKhhhhhhhhhhhhhhhhffKKfhhhhKK.......",
    "...................KKhhhhhhhhhhhhhhhhffKKKKKKfhhhhKK.....",
    ".................KKhhhhhhhhhhhhhhhhffKKKKKKKfihhhhhhKK...",
    "...............KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhKK.",
    ".............KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiK",
    "...........KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihK",
    ".........KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhK",
    ".......KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhK",
    ".....KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhhhK",
    "...KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhhhhhK",
    ".KKhhhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhhhhhhhK",
    "KihhhhhhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhhhhhhhhhK",
    "KgiihhhhhhhhhhhffKKKKKKKfiihhhhhhhhhhhhiihhhhhhhhhhhhhhhK",
    "KgggiihhhhhhhhfKKKKKKKfiihhhhhhhhhhhhiihhhhhhhhhhhhhhhhhK",
    "KgggggiihhhhhhhffKKKfiihhhhhhhhhhhhiihhhhhhhhhhhhhhhhhhhK",
    "KgggggggiihhhhhhhffiihhhhhhhhhhhhiihhhhhhhhhhhhhhhhhhhhhK",
    "KgggggggggiihhhhhiihhhhhhhhhhhhiihhhhhhhhhhhhhhhhhhhhhhhK",
    "KgggggggggggiihhhhhhhhhhhhhhhiihhhhhhhhhhhhhhhhhhhhhhhhhK",
    "KgggggggggggggiihhhhhhhhhhhiihhhhhhhhhhhhhhhhhhhhhhhhhhhK",
    "KgggggggggggggggiihhhhhhhiihhhhhhhhhhhhhhhhhhhhhhhhhhhhhK",
    "KgggggggggggggggggiihhhiihhhhhhhhhhhhhhhhhhhhhhhhhhhhhghK",
    "KgggggggggggggggggggiiihhhhhhhhhhhhhhhhhhhhhhhhhhhhhgghhK",
    "KgggggggggggggggggggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhgghhhfK",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhhhhhhhhhhhgghhhfffK",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhhhhhhhhhgghhhffffK.",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhhhhhhhgghhhffffKK..",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhhhhhgghhhffffKK....",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhhhgghhhffffKK......",
    "KgggggggggggggggggggghhihhhhhhhhhhhhhhgghhhffffKK........",
    "KfggggggggggggggggggghhihhhhhhhhhhhhgghhhffffKK..........",
    "KfffggggggggggggggggghhihhhhhhhhhhgghhhffffKK............",
    ".KffffggggggggggggggghhihhhhhhhhgghhhffffKK..............",
    "..KKffffggggggggggggghhihhhhhhgghhhffffKK................",
    "....KKffffggggggggggghhihhhhgghhhffffKK..................",
    "......KKffffggggggggghhhhhgghhhffffKK....................",
    "........KKffffggggggghhhgghhhffffKK......................",
    "..........KKffffggggghgghhhffffKK........................",
    "............KKffffgggghhhffffKK..........................",
    "..............KKffffghhffffKK............................",
    "................KKfffffffKK..............................",
    "..................KKfffKK................................",
    "....................KKK.................................."
  ] };
  const front = { x: 20, y: 26, rows: [
    "..................................i",
    "................................iih",
    "..............................iihhh",
    "............................iihhhhh",
    "..........................iihhhhhhh",
    "........................iihhhhhhhhh",
    "......................iihhhhhhhhhhh",
    "................fffffihhhhhhhhhhhhh",
    "..............ffYYYYYffhhhhhhhhhhhh",
    ".............fYGGGGYYYOfhhhhhhhhhhh",
    "............fGGGOOOOOYYOfhhhhhhhhhh",
    "...........fYGGOOGGGGTYOJfhhhhhhhhh",
    "..........ifGGOOGGGGGTTOOfhhhhhhhhh",
    "........iifYGOOGGGGGGTTOOJfhhhhhhhh",
    "......iihhfYGOOGGGGGGTTOOJfhhhhhhhh",
    "....iihhhhfYGOTGGGGGTTTOJJfhhhhhhgg",
    "..iihhhhhhfYYOTGGGGTTTOOJJfhhhhgg..",
    "hihhhhhhhhfYYOTTTTTTTTOOJHfhhgg....",
    "hhhhhhhhhhfOYOOTTTTTTOOJJHfgg......",
    "hhhhhhhhhhfOOOOOTTTOOOJJHHf........",
    "hhhhhhhhhhhfOOOOOOOOOJJHHf.........",
    "hhhhhhhhhhhfJOOOOJJJJJHHHf.........",
    "hhhhhhhhhhhhfJJJOOOOOHHHf..........",
    "hhhhhhhhhhhhhfHJJJHHHHHf...........",
    ".hhhhhhhhhhhhhffHHHHHff............",
    ".hhhhhhhhhhhhgg.fffff..............",
    ".hhhhhhhhhhgg......................",
    ".hhhhhhhhgg........................",
    ".hhhhhhgg..........................",
    ".hhhhgg............................",
    ".hhgg..............................",
    ".gg................................"
  ] };
  const vote = { x: 16, y: 6, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKK.",
    "KSSSSSSSSSSSSSSSSSSSSSSSSK",
    "KSWWWWWWWWWWWWWWWWWWWWWWSK",
    "KSWWWWWWWWWWWWWWWWWWWWWWSK",
    "KSWWWWWWWWWWWWWWWWWWWWWWSK",
    "KSWWWWWWWWWWWUWWWWWWWWWWSK",
    "KSWWWWWWWWUUULLUUWWWWWWWSK",
    "KSWWWWWWUULLLUUUUUUWWWWWSK",
    "KSWWWWWWULUWWWWWUUUWWWWWSK",
    "KSWWWWWULUWWWWWWWUUUWWWWSK",
    "KSWWWWWLUUWWWWWWWUUUWWWWSK",
    "KSWWWWUUUWWWWWWWWWUUUWWWSK",
    "KSWWWWUUUWWWWWWWWWUUUWWWSK",
    "KSWWWWUUUWWWWWWWWWUUUWWWSK",
    "KSWWWWVUUUWWWWWWWUUUVWWWSK",
    "KSWWWWVUUUWWWWWWWUUUVWWWSK",
    "KSWWWWWVUUUWWWWWUUUVWWWWSK",
    "KSWWWWWVUUUUUUUUUUUVWWWWSK",
    "KSWWWWWWVVUUUUUUUVVWWWWWSK",
    "KSWWWWWWWVVVVUVVVVWWWWWWSK",
    "KSWWWWWWWWWVVVVVWWWWWWWWSK",
    "KSWWWWWWWWWWWWWWWWWWWWWWSK",
    "KSWWWWWWWWWWWWWWWWWWWWWWSK",
    "KSCCCCCCCCCCCCCCCCCCCCCCSK",
    "KSCCCCCCCCCCCCCCCCCCCCCCSK",
    "KSSSSSSSSSSSSSSSSSSSSSSSSK",
    ".KKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 5, 1, 1);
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
    const t = frame % 60;
    const drop=pulse(t,6,26,46,55);
    paint(box);
    if(drop<1){
      const y=Math.round(30*drop);
      each(vote,(x,h,c,i,j)=>{
        const skew=Math.round((j-22)*.23*(1-drop)),u=x+skew;
        const v=h+y+Math.floor((29-u)*.5);
        if(v<=28+Math.floor((29-u)*.5)) dot(u,v,c);
      });
    }
    paint(front);
    if(t>24&&t<48){
      disc("G",38,42,7);
      disc("Y",37,41,5);
      disc("W",35,40,2);
      if(t<34) star(36,40,4,"W");
    }
    return canvas;
  };
})();
return pollresult_iso;
}
]);
