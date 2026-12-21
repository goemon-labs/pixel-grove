window.pixelBatch("361-iso",[
function(){
const magician_iso = (() => {
  // 手品師　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    c: "#c5d8ee", t: "#ffdab3", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", Z: "#10959a", f: "#49266a"
  };
  const magus = { x: -4, y: -3, rows: [
    "............................KKK................",
    "...............KKKKKKKKKKKKKqqqK...............",
    "............KKKDDDDDDDDqqqqqqqqK...............",
    "..........KKDDDDDDDqqqqqqqqqqqK................",
    ".........KDDDDDDqqqqqqqqqDDDqqKK...............",
    ".......KKDDDDqqqqqqqqDDDDDDqqqqqKK.............",
    "......KDDDqqqqqqqDDDDDDDDDqqqqqqqqKK...........",
    ".....KDDqqqqqDDDDDDDDDDDDDDqqqqqqqqqK..........",
    ".....KDDqqDDDDDDDDDDDDBBBBBBDDDDqqqqK..........",
    "....KDDDqDDDDDBBDDDDBBDDDDDDDDDDDqqqqK.........",
    "...KDDDqqDDBBBDDDDBBDDDDDDDDDDDDDqqqqK.........",
    "...KDDDqDDBDDDDDDDDDDDDDDDDqqDDDDDqqqK.........",
    "...KDDDDDBDDDDDDDDDDDqqDDDqqqqqDDDqqqqK........",
    "..KDDDDDBDDDDDqqDDDDqqqDDqqtqqqqqDDqqqK........",
    "..KDDDDBDDDDqqqDDDqqqqqDqqttttqqqqqqqK.........",
    "..KqDDDDDqqqqqqDDqqqqqqqqttttttsqqqqK..........",
    "..KqDDDqqqqqqqqDqqqqqqqqtttttttsssqsK..........",
    "..KqqDDDqqqqqqqqqqqqtqqtttttttssKKssHK.........",
    "..KqqDDDDDqqtqqqqqqttqttttttttsKKWKsHK.........",
    "..KqqqqDDtttttqqqqqtttKKKttttssKKKKsHK.........",
    "...KqqqqqtttttqqqqtttKKWWKttsssKZZKHHK.........",
    "...KqqqqqttttssqqttttKKWWKtsssssKKsHHK.........",
    "...KqqqqqsttsssqtttttKKKKKssssssssHHK..........",
    "....KqqqqssYssHHtttttKZZZKsssssssHHHK..........",
    ".....KqqqqYYGHHsssssssKKKsssssHsHHHHK..........",
    ".....KKqqYYYGOssssPPPPPsssHHHHsHHHHK...........",
    "......KKKqGGOqqsssPPPPPsssssssHHHHKK...........",
    ".....KKKKKKOKKKKssPPPPPsssssHHHHHKqqK..........",
    "....KfiiGKKKKKKKKsssssssssHHHHHHKDDqqK.........",
    "....KhiiGGKKKKKKKKHHHHHHHHHHHHHKBBDDqqK........",
    "....KiiiOGGGKKKKKKKKKHHHHHHHKKKBBBBDDqqK.......",
    "....KiiiiHOOOHHKKKKKKKKKKKKKRRBBBBBBDDqK.......",
    "...KhhiiiiihhhhhhgfKRRRPPPRMRqBBBBBBDDqqK......",
    "...KhhihhhhhhhhhhgfKRRRRRRRMRRqBBBBBBDDqK......",
    "...KhhhihhhhhhhhggfKRRRRMMMMMMqBBBBBBDDqK......",
    "....KhhihhhhhhhggfKBRRMMMWWWWMMqBBBBBBDDK......",
    "....KhhhihhhhhggffKBMMMCWWWWWCDqBBBBBBDDqK.....",
    "....KghhiiihhggfffKDMBBBWWWWWDDDqBBBBBBDDK.....",
    "...KffgggggiiifffKDDDBBBCWKWCDDDqBBBBBBDDK.....",
    "...KffffggggfffffKDDDDBBCWWWCDDDDqBBBBBBDDK....",
    "...KfffhgfffffffKDDDDDDBBCKCDDDDDqBBBBBBDDK....",
    "..KfffhgggggggfKDDDDDDDBBCWCDDDDDDqBBBBBBDDK...",
    "..KfffhggggggffKDDDDDDDDBBGCDDDDDDqBBBBBBDDK...",
    "..KffhggggggffKDDDDDDDDDDBCDDDDDDqqqBBBAAADDK..",
    "..KffhggggigfKDDDDDDDDDDDBBDDDqqqqqqBWWWWWAAK..",
    ".KffhggggigffKDDDDDDDDDDDDBDqqqqqqqqWWWWWWAASK.",
    ".KffhggggiffKqDDDDDDDDDDDDDKqqqqqqqAWWWWWWAASBK",
    ".KffgggiifffKqDDDDDDDDDDDKKBKqqqqKKAWWWWWAAASSK",
    "KfffiiiggfffKqqqqqqqqqqKKBBBBKqKKBKAWWWWAAAASBK",
    "KfiifffgffffKqqqqqqqqKKKqqBBBBKBBBKAAAAAAAASSBK",
    ".KKKffffffffKqqqqqqKK...KqqBBBBBBBKSAAAAASSSBBK",
    "....KKKfffffKKqqqKKSBK...KqqqBBBBBBKSSSSSSSBBK.",
    ".......KffffKBKKKBBBBBK...KqqqqqqqqqKBSSBBBBK..",
    "........KKffKBBBBBBBBBBK...KKKqqqqqKKKKBBBKK...",
    "..........KfKBBBBBBBBBBK......KKKKK....KKK.....",
    "...........KqqqBBBBBBBqK.......................",
    "............KqqqqqqqqqqK.......................",
    ".............KKKqqqqqKK........................",
    "................KKKKK.........................."
  ] };
  const hat = { x: 27, y: 22, rows: [
    "...........KKKKKKKKKKK...........",
    ".......KKKKKKKKKKKKKKKKKKK.......",
    ".....KKKKKKAAAAAAAAAAAKKKKKK.....",
    "....KKKAAAASSSSSSSSSSSAAAAKKK....",
    "...KKAAASSSKKKKKKKKKKKSSSAAAKK...",
    "..KKAASSKKKKKKKKKKKKKKKKKSSAAKK..",
    ".KKAASKKKKKKKKKKKKKKKKKKKKKSAAKK.",
    ".KKASKKKKKKKKKKKKKKKKKKKKKKKSAKK.",
    "KKSSSKKKKKKKKKKKKKKKKKKKKKKKSSSKK",
    "KKDSSKKKKKKKKKKKKKKKKKKKKKKKSSqKK",
    "KKDSSSKKKKKKKKKKKKKKKKKKKKKSSSqKK",
    ".KKDSSSSKKKKKKKKKKKKKKKKKSSSSqKK.",
    ".KKDDSSSSSSKKKKKKKKKKKSSSSSSqqKK.",
    "..KKDBBSSSSSSSSSSSSSSSSSSSqqqKK..",
    "...KKBBBBBBSSSSSSSSSSSDDDqqqKK...",
    "....KKKBBBBBBBBBBBBBBDDDDqKKK....",
    ".....KMKKKKBBBBBBBBBBDKKKKMK.....",
    ".....KDMRPPKKKKKKKKKKKRRRMKK.....",
    ".....KDDMMRPPRRRRRRRRRRMMKKK.....",
    ".....KDDBMMMMRRRRRRRMMMMqKKK.....",
    ".....KDDBBBMMMMMMMMMMMDqqKKK.....",
    ".....KDDBBBBBBBBBBBBDDDqqKKK.....",
    ".....KDDBBBBBBBBBBBBDDDqqKKK.....",
    ".....KqDBBBBBBBBBBBBDDDqqKKK.....",
    ".....KqqBBBBBBBBBBBBDDDqqKKK.....",
    "......KqDDBBBBBBBBBBDDDKKKK......",
    ".......KDDDDDBBBBBBBqqqKKK.......",
    "........KKDDDDDDDDDqqqqKK........",
    "..........KKKDDDDDDqKKK..........",
    ".............KKKKKKK............."
  ] };
  const baton = { x: 3, y: 15, rows: [
    "...................................KKK.",
    "..................................KWWWK",
    ".................................KWWWWK",
    "...............................KKWWWWWK",
    "..............................KWWWWWWK.",
    ".............................KWWWWWWK..",
    "............................KWWWWWWK...",
    "...........................KqWWWWKK....",
    ".........................KKBqWWWK......",
    "........................KDBDqqqK.......",
    ".......................KBBDDqqK........",
    "......................KBDDDqqK.........",
    ".....................KBDDqqqK..........",
    "....................KBDDqqqK...........",
    "....KKK....KKKK....KBDDqqKK............",
    "...KDDDKKKKKKKKKKKKBDDqqK..............",
    "..KBBBDDDKKWWCcKKKBDDqqK...............",
    ".KBBBBBBKWWWWWCAcAKDqqK................",
    ".KBBBBBBKWWWCCCAccAKqK.................",
    "KqBBBBBBKCCCCAASccAKK..................",
    ".KqBBBBBKcWSSScccAASKK.................",
    ".KqqBBBBKccccccAAASBKK.................",
    "..KqqDBBKAcccccAAAABKK.................",
    "...KqqqCBKAAAAAAAABKK..................",
    "....KKqCDKSAAAASSBBKK..................",
    "......KqqqKSSSSBBBKK...................",
    ".......KKqqKKKBKKKK....................",
    ".........KKqKKKKKK.....................",
    "...........K..K........................"
  ] };
  const dove = { x: 29, y: 14, rows: [
    "......K.........................",
    ".....KAK...........KKKKK........",
    ".....KAAK........KKWWWWWKK......",
    "......KAAKK.....KWWWWWWWWCK.....",
    "......KAAAAK....KWWWWWWWWCK.....",
    "..K....KAAAAK..KWWWWWWWWWCCK....",
    ".KCKK..KAAAAAKKKWWWWWKKWWCCK....",
    ".KCCCK..KAWWWWWWWWWWWKKKWGGKK...",
    "..KCCCKKWWWWWWWWWWWWWWKWCGGGGKK.",
    ".KKCCCCCWWWWWWWWWWWWWWWCCGGGGGGK",
    "KCCCCCCCCWWWWWWWWCCCCCCCAGGGKKK.",
    ".KCCCCCCCWWWWWWWCACCCCAAAAKK....",
    "..KKCCCCCWWWWWCCCCCAAAAAKK......",
    "....KCCCCCCCCCCCCCAAASSK........",
    ".....KACCCCCCCCCAAAASSSK........",
    "......KAACCCCAAAAAASSSK.........",
    ".......KAAAAAAAAASSSSK..........",
    "........KKSSSSSSSSSKK...........",
    "..........KKKKKKKKK............."
  ] };
  const wing = { x: 27, y: 6, rows: [
    "......K..............",
    ".....KAKK............",
    ".....KAAAK...........",
    ".K...KAWAAK..........",
    "KAKK.KAWWAAKK........",
    "KAAAK.KAWWWAAK.......",
    ".KAWAKKAWWWWAAK......",
    ".KAWWAAAAWWWWAAK.....",
    ".KAAWWWAAWCWWWAK.....",
    ".KAAWWWWAAWCWWAAK....",
    "..KACWWWWAWWCWWAAK...",
    "..KAACCWWWWWCWWWAAK..",
    "...KAAWCWWWWWCWWWAK..",
    "....KAAWCCWWWWCWWAAK.",
    ".....KAWWWCCWWCWWWAK.",
    ".....KAAWWWWCWWCWWAK.",
    "......KAAWWWWWWCWWAAK",
    ".......KAAWWWWWWWAAAK",
    "........KAAAWWWWWAAAK",
    ".........KKAAAAWWAAAK",
    "...........KKAAAAAAK.",
    ".............KKKAAK..",
    "................KK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const k=(t+30)%60;
    const lift=Math.min(1,Math.max(0,(k-17)/11),Math.max(0,(52-k)/9));
    paint(magus);
    paint(hat);
    if(lift>0){
      const dy=Math.round(15-21*lift);
      for(const part of [dove,wing])each(part,(x,y,c)=>{
        const shift=part===wing?Math.round(Math.sin(t*Math.PI/3)*(24-y)*.33):0;
        if(y+dy<=31)dot(x+shift,y+dy,c);
      });
    }
    const flick=Math.max(0,1-Math.abs(k-16)/9);
    turn(baton,16,36,(.4*flick-.06)*180/Math.PI);
    if(k>=16&&k<=24)star(40,27-(k-16),2,"Y");
    return canvas;
  };
})();
return magician_iso;
},
function(){
const starspider_iso = (() => {
  // 星糸のクモ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    q: "#363047", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    Z: "#10959a", J: "#aa5128", f: "#49266a"
  };
  const spider = { x: 2, y: 7, rows: [
    ".............KKKKKKKKK.........................",
    "..........KKKhhhhhhgggKKK......................",
    "........KKhhhhhhhhhhhggggKK....................",
    ".......KhhhhhhJhhiihhhgggggK...................",
    "......KhhhhhiiGJiiiiihhgggggK..................",
    ".....KhhhiiiiJYJiiiiihhhgggggK.................",
    "....KhhhiiiiiGYGJiihhhhhggggggK................",
    "...KhhiiiiiiJYYYJihhhhhhgggggggK...............",
    "..KhhhiiiiiiJYYYGJhhhhhhhggggggfK..............",
    "..KhhhhhiihJJYYYGJhhhhhhghggggggK..............",
    ".KhhhhhJJJJJWYYYYGJJJJJJJJJJggggfK.............",
    ".KJJJJJJJYYWWWYYYGGGGGGGGGJgggggfK.............",
    ".KhJYYYYYYYYWYYYYGGGGGGGGJggKKKKKKKKK..........",
    "KghhJYYYYYYYYYYYYGGGGGGGJgKKfggffffffKK........",
    "KghhiJJYYYYYYYYYGGGGGGJJKKggggggggggfffKK......",
    "KgghhihJYYYYYYYYGGGGGJJKgggggggggggggffffK.....",
    "KgghhhhhJJYYYYYGGGGGGJKgggggggggggggffffffK....",
    "KggghhhhhJYYYYGGGGGGGKgggggggggggggfffffffDK...",
    "KgggghhhhYYYYGGGGGGGKfgggggggggggggfffffKffDK..",
    "KggggggggYYGGGGGGGGGKfgggggggggggggfffKKWWKDK..",
    ".KggggggYYGGGGGJJGGKfgggggggKKKKKgffffKKWWKDDK.",
    ".KggggggYGGGGJJgJJJKfgggggggKKWWKfffffKKKKKDDK.",
    ".KggggggGGGJJgggggJKffgggggKKKWWKKfffKKKKKKKDK.",
    "..KgggggGJJJggggggKffffggggKKKKKKKffffKKKKKDDqK",
    "..KggggJJJggggggggKffffffffKKKKKKKffffKZZZKDqqK",
    "...KgggJggggggggggKffffffffKKKKKKKffffKKKKKDqqK",
    "....KggggggggggggggKfffffffKZZZZKKffffffKDqDqK.",
    ".....KfggggggggggggKffffffffKKKKKffffffDqWqqqK.",
    "......KfffgggggffffKffffPPPPPKKKKfffffqWWWqqqK.",
    ".......KDfffffffffffKfffPPPPPfffWWqqqqWWWWqqK..",
    "........KKDDDDDDDDDDKDffPPPPPffffWWWWqqWWqqqK..",
    "..........KKKDDDDDDDDKDDfffffffffqWWWqqqWqqK...",
    ".............KKKKKKKKKKDDDDDDDDDDDWWqqqqqqK....",
    ".......................KDDDDDDDDDDqWqqqqqK.....",
    "........................KKqqDDqqqqqqqqqKK......",
    "..........................KKqqqqqqqqqKK........",
    "............................KKKKKKKKK.........."
  ] };
  const leg = { x: -17, y: -10, rows: [
    "......K.............",
    ".....KBKK...........",
    "....KBBBfK..........",
    "....KBhBffKK........",
    "...KBBBhhfffKK......",
    "...KBBBDDhhfffK.....",
    "..KBBBDKDDfhhffKK...",
    "..KBBBDKKDDDfffffK..",
    "..KBBBK..KKDDDffffK.",
    ".KBBBDK....KKDDffffK",
    ".KBBBDK......KDDDfDK",
    "KDBDDK........KKDDDK",
    "KDDDDK..........KKK.",
    "KDDDK...............",
    "KDDDK...............",
    "KDDDK...............",
    "KDDK................",
    "KDDK................",
    "KDDK................",
    "KDK.................",
    "KDK.................",
    ".K.................."
  ] };
  const other = { x: -2, y: -10, rows: [
    ".............K......",
    "...........KKBK.....",
    "..........KfBBBK....",
    "........KKffBhBK....",
    "......KKfffhhBBBK...",
    ".....KfffhhDDBBBK...",
    "...KKffhhfDDKDBBBK..",
    "..KfffffDDDKKDBBBK..",
    ".KffffDDDKK..KBBBK..",
    "KffffDDKK....KDBBBK.",
    "KDfDDDK......KDBBBK.",
    "KDDDKK........KDDBDK",
    ".KKK..........KDDDDK",
    "...............KDDDK",
    "...............KDDDK",
    "...............KDDDK",
    "................KDDK",
    "................KDDK",
    "................KDDK",
    ".................KDK",
    ".................KDK",
    "..................K."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 11, 1, 1);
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
    const y=Math.round((1-Math.cos(a))*5);
    for(let j=-3;j<=10+y;j++){
      line("B",18,j,20,j);
      dot(19,j,j%4===0?"A":"W");
    }
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const angle=.60-i*.41+.19*Math.sin(2*a+i*1.9);
        turn(side===-1?leg:other,0,0,-side*angle*180/Math.PI,side===-1?12+i:35+i,18+5*i+y,true);
      }
    }
    paint(spider,0,y);
    if(t>=17&&t<=27)star(15,18+y,2,"W");
    return canvas;
  };
})();
return starspider_iso;
},
function(){
const stagbeetle_iso = (() => {
  // 森のクワガタ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", V: "#154336", U: "#4db349", L: "#87df73",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const beetle = { x: -2, y: -2, rows: [
    "................K.................................",
    "...............KDK................................",
    "......K.......KDDDK...............................",
    "...KKKHK.......KBDDKK.............................",
    "..KDDBDHK.....KjDBDHHK............................",
    ".KDDDBDDjK.....KjDBBHHK..................K........",
    "..KDDDBHHK......KjjHBHHK................KDK.......",
    "...KKjBHHjKKKKKKKKjjDHHjK..............KDDDK......",
    "....KjjBHKKDDDDDDDKKKHHjK...........KKKKDDDK......",
    ".....KjKKDDDDDDDDDDDDKKjK........KKKHHHBBDDK......",
    ".....KKDDDDDDDDDDDDDDDDKK.KKKKK.KHHBBBBHDDDjK.KKK.",
    ".....KDBBBBBBSSSBDDDDDDDKKDDDDDKKBBHHHHHjDjK.KjjjK",
    "....KHDBBBSSSBBBSSSDDDDKDDDDDDDDDKHHjjjjjjK..KjjjK",
    "...KHDDDBBBBBBBBBBBBBDKDDDDBBDDDDDKjjjjjKK..KjjjjK",
    "..KHHDDDDDBBBBBBBBBBBKDDBBBSSBBDDDKjKKKK....KjjjjK",
    "..KHDDDDDDDDBBBBBBBBKDDBSSSBBBBDDDDK.......KHjjjK.",
    "..KHDDDDDDDDDDDDDDDKDDDBBBBBBBDDDDDK......KHjjjjK.",
    "..KHDDKKDDDDDDDDDDDKDDBBBBBBBBDDDKKjKKKK.KHjjjKK..",
    "..KHDKKKKKDDDDDDDDKDDDBBBBBBBDDKKDDDDDDDKHjjKK....",
    "..KHHDKKKKKKDDDDDDKDDDDDBBDDDDKDDDDDBBBBjHjK......",
    "..KHHDDDKKKKKKDDDKDDDDDDDDDDDKDDDBBBBBBBHRjK......",
    "..KHHDDDDDKKKKKKDKDDDDDDDDDDKDDDBBBBBBBHRYRK......",
    "...KHHDBDDDDKKKKKKDDDDDDDDDDKDDDBBBBBBjjRRRK......",
    "...KHHHDBBDDDDKKKKDDDDDDDDDKDDDDDBBBBDDjRRRDK.....",
    "...KjHHDDDBDDDDDKKDDDDDDDDDKDDDDDDDDDDDDDRDDK.....",
    "....KjHHDDDBBDDDKDDDDDDDDDDKDDDDDDDDDDDDDDDDK.....",
    "....KjjHHDDDDBBDKjDDDDDDDDKDDDDDDDDDDDDDDDDDK.....",
    ".....KjjHHHDDDDBKjDDHDDDDDKDDDDDDDDDDDDDDDDjK.....",
    "......KjjHHHDDDDKjDDDHDDDDKDDDDDDKKKDDDDDDDK......",
    ".......KjjjHHHDDKjDDDDHDDDKDDDDDKRYRKDDDDDDK......",
    ".......KKjjjjHHHKjjDDDDHHHKjDDDDKRYRKDDDDDjK......",
    "......KBHKjjjjjjKjjDDDDDDDDKDDDKRRRRRKDDDDK.......",
    ".....KBHHjKKjjjjjKjjDDDDDDDKjDDDKRRRKDDDDjK.......",
    "....KjBHHjjKKKjjjKjjjjDDDDDjKjDDKRRRKDDDjjK.......",
    "....KBHHjjK...KKKKKjjjjjjjjjjKjDDKKKjDjjjK........",
    "...KjBHHjK........KKjjjjjjjKKKKjjjjjjjjjjK........",
    "..KKBDHjjK.......KjDKKKKKKK...KjjjjjjjjKKK........",
    ".KDDDDDjK........KjDHHjK......KKjjjKjjjjjjKKKKK...",
    "KDDDDDjK.........KDHHjjK......KjKKKjKjjjjjjjjjjK..",
    ".KDDKjK.........KjBHHjK.......KjjDHHKKjjjjjjjjjjK.",
    "..KK.K.........KKBHHjjK........KjDHHHHKKKKjjjjjjjK",
    "..............KHBHHjjK.........KjBBBBHHHHHKKKjjjjK",
    ".............KBBHHjjK..........KjjHHHBBBBBDHKKjjjK",
    "............KBHHHjjK............KjjjjjHHHDDDjKKKK.",
    "...........KBDHjjjK..............KjjjjjjjjDDDK....",
    "..........KjDDDjjK................KKKKjjjjDDDK....",
    "...........KDDDKK.....................KKKKKDDDK...",
    "..........KDDDK............................KDK....",
    "..........KDDDK.............................K.....",
    "...........KDK....................................",
    "............K....................................."
  ] };
  const twig = { x: 42, y: 5, rows: [
    "...........KKKKKK...",
    "..........KUUUUUVK..",
    ".........KUULUUUVVK.",
    "..KKKKK.KULLUUUUUVK.",
    ".KJOJJJKKLUUUUVUVVVK",
    "KIIIIIIIUUUUUVUUVVK.",
    "KIIIIIIIVUUUVUUVVVK.",
    "KIIIIIIIKUUVUUVVVK..",
    "KOOOOOJJKVVVVVVVK...",
    "KOOOOOJJJOVVVVVK....",
    "KHTOOOOOOJJHHKK.....",
    "KHTOOOOJJJHHK.......",
    "KHTOOOJJHHHK........",
    ".KTOOJJHHHK.........",
    ".KTHHJHHHK..........",
    ".KOTHHHJHK..........",
    ".KOTOHOJJK..........",
    ".KOTOOOJJHK.........",
    ".KHTOOOOJHK.........",
    ".KHTOOOHHHK.........",
    ".KHOOHHOJHK.........",
    "..KOOOOOJHK.........",
    "..KOOOOOJHK.........",
    "..KOOOOOJHK.........",
    "..KOOOOOJJK.........",
    "..KOTOOOJJHK........",
    "..KHTOOOOJHK........",
    "..KHTOOOOJHK........",
    "..KHTOOOOJHK........",
    "...KTOOOOJHK........",
    "...KOTOOOJHK........",
    "...KOTOJOJHK........",
    "...KOJJOOJJK........",
    "...KOTOOOJJHK.......",
    "...KHTOOOOJHK.......",
    "...KHOOOOOJHK.......",
    "...KHOOOOOJHK.......",
    "....KOOOOOJHK.......",
    "....KOOOOOJHK.......",
    "....KHOOOJJHK.......",
    "....KHJOJJJHK.......",
    "....KHHHHHHHK.......",
    ".....KHHHHHK........",
    "......KKKKK........."
  ] };
  const upper = { x: 35, y: 15, rows: [
    ".........KKKKKKKKK.......",
    ".......KKqqqqqqqqqKK.....",
    ".....KKqqDDDDDDDDDqqKK...",
    "...KKqqDDDBBBBBBBDDqqqK..",
    ".KKqDDDBBBDDDDDDDBBDDqqK.",
    "KqDDDBBDDDDDDDDDDDDBBDqK.",
    "KqqDDDDDDDDDDqqqqqDDDDqK.",
    ".KqDDDDqqqqqqqqqqqqqDDDK.",
    ".KqqDqqqqKqqqqKKKKKKqqDqK",
    "..KqqqqKK.KqqK......KqqqK",
    "..KqqKK...KqK........KqqK",
    "...KK......K..........KqK",
    ".......................K."
  ] };
  const lower = { x: 34, y: 25, rows: [
    "............K.............",
    "...........KqK..........K.",
    "..........KqqK.........KqK",
    ".KK......KqqqK.......KKqqK",
    "KqqKKK..KqqqqqK.....KqqDK.",
    "KqqqqqKKqqqqqqKKKKKKqqBqK.",
    "KqDDqqqqqqqqqqqqqqqqBBDqK.",
    "KqqDDDDDqqqqqqqqqqBBDDqK..",
    "KqqHqDDBBBBBBBBBBBDDDDqK..",
    ".KqqHHDDDDDDDDDDDDDDDqK...",
    "..KKqqHHDDDDDDDDDDDqqK....",
    "....KKqqHHHHHHHHHqqKK.....",
    "......KKqqqqqqqqqqK.......",
    "........KKKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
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
    const k=(t+22)%60;
    const lift=Math.min(1,Math.max(0,(k-14)/12),Math.max(0,(46-k)/11));
    const angle=-.55*lift*180/Math.PI;
    const gap=Math.round(4*Math.max(0,Math.min(1,(11-k)/6)+Math.min(1,(k-49)/6)));
    turn(twig,34,26,angle,0,0,true);
    turn(upper,34,26,angle,0,-gap,true);
    turn(lower,34,26,angle,0,gap,true);
    paint(beetle);
    return canvas;
  };
})();
return stagbeetle_iso;
},
function(){
const pendulum_iso = (() => {
  // 探鉱の振り子　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", d: "#64ceff", J: "#aa5128",
    n: "#bcf4ff", f: "#49266a"
  };
  const chain = { x: 8, y: -3, rows: [
    "..............KKKKKK...............",
    "............KKYYYGGGKK.............",
    "...........KYYYWWGGGGGK............",
    "..........KYYWWYYHGGGGGK...........",
    ".........KHYWYHHKHHHHGGGK..........",
    ".........KYYWKKK.KKKHHGGGK.........",
    "........KHYWYK......KHGGGK.........",
    "........KHYYYK......KHGGGK.........",
    "........KHYYYK.KKKK.KHGGGK.........",
    "........KHYYYKKYGGGKKHGGGK.........",
    "........KHHYYKYYGGGGKOOOK..........",
    ".........KHHKHYYGHGGGKOOK..........",
    "..........KHKYYYKHHGGKOK...........",
    "...........KHYYYKKHGGKK............",
    "...........KHYYYKKHGGGK............",
    "...........KHYYYKKKGGGK............",
    "...........KHKKKYYGKKOK............",
    "...........KKYYYYGGGGKK............",
    "...........KYYYYYGGGGGK............",
    "..........KHYYYYHHHHGGGK...........",
    "..........KYYYKYKKKHHGGGK..........",
    ".........KHYYYKHYYOKHGGGK..........",
    ".........KKKKKKKKKKKKKKKK..........",
    "........KKHHGHHHHHHHHHGHHKK........",
    ".....KKKHHGGYGYYYYYYYGGGGHHKKK.....",
    "....KHHHGGYYYYYHHHHHHGYGGGGHHHK....",
    "...KHYGGGYYYHHGYGHHHGHHYGGGGGYHK...",
    "..KHYGGGYYYHHHHHHGGGHHHHYGGGGGYHK..",
    ".KHYOGGGGYYYHHHHHHHHHHHYGGGGGGOYHK.",
    "KHYYOGGGGGYYYYHHHHHHHYYGGGGGGGOYYHK",
    "KHGGOOGWWWWWWYYYYYYYYGGGGGGGGOOGGHK",
    "KHGGGWWOGGGGGGGGGGGGGGGGGGGOOOGGGHK",
    "KHOGGGOOOOGGGGYYYOOOOOOGGOOOOGGGHHK",
    "KHJOGGGGOOOYYYYYYGGGGGGOOOOGGGGHHHK",
    "KHJJGGGGGGGOYYYYYGGGGGOOGGGGGGJHHHK",
    ".KHJOGGGGGGGOYYYYGGGGOGGGGGJJJHHHfK",
    ".KfHOOOOGGGGOOYYYGGGOGOOOOOHHHHHDK.",
    ".KfiHOOOOOOOOOOYYGOOOGJJJJJHHHHDDK.",
    ".KfhiHHHOOOOOOOOYOOOOOJJJJJHHHDDfK.",
    ".KfghhiiHHHHHOOOOOOOOOHHHHHDDiiDK..",
    "..KfgghhiiWWWHHHOHHHHHggggDiiDDfK..",
    "...KgggghhiiWiiiHhhhhhgggiiDDDfK...",
    "...KfggggghWiiiiihhhhhgiigDDDDK....",
    "....KfgggggiiiiiiiiiiiiggDDDDK.....",
    ".....KfgggggiiiiihhhghgggDDDfK.....",
    "......KgggggiiiiihhhggggDDDfK......",
    ".......KgggggiiiihhhggggDDfK.......",
    ".......KfggggiiiihhghggDDfK........",
    "........KfggghiiihhggggDDfK........",
    ".........KggggiiiihgggDDfK.........",
    "..........KgggiiiihgggDfK..........",
    "..........KfgghiiigggffK...........",
    "...........KfggiiigggffK...........",
    "............KgghiiggffK............",
    ".............KggiiggfK.............",
    "..............KghigfK..............",
    "..............KfhggfK..............",
    "...............KggfK...............",
    "................KhK................",
    ".................K................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a=t*Math.PI/24;
    const swing=-.48*Math.cos(a);
    turn(chain,25,4,swing*180/Math.PI,0,0,true);
    const k=(t+6)%48;
    if(k<=11){
      const y=34+Math.round(1.55*k), w=Math.floor(12*(55-y)/21);
      for(let x=-w;x<=w;x++){
        const u=25+Math.round(x*Math.cos(swing)-(y-4)*Math.sin(swing));
        const v=4+Math.round(x*Math.sin(swing)+(y-4)*Math.cos(swing));
        line("d",u,v,u+1,v);
        if(Math.abs(x)<w/2)dot(u,v-1,"n");
      }
    }
    return canvas;
  };
})();
return pendulum_iso;
},
function(){
const curry_iso = (() => {
  // カレーライス　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    o: "#ff6b22", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff"
  };
  const plate = { x: -4, y: 6, rows: [
    "....................KKK......................................",
    "................KKKKWWWKKKKK.................................",
    "..............KKWWWWWWWWWWWWKK...............................",
    "............KKWWWWWWWWWWWWWWWWKK.............................",
    "..........KKWWWWWWWWWWWWWWWWWWWWKK...........................",
    ".........KWWWWWWWWWWWWWWWWWWWWWWWWKKKKKK.....................",
    ".........KWWWWWWWWWWCCWWWWWWWWWWWWKnnnnnHKKK.................",
    "........KWWWWWWWWWWCCWWWWWWWWWWWWWWKKnHHHHHnKKK..............",
    ".......KWWWWWWWWCCWWWWWWWWWWCCWWHHHHHHHHoHHHHnnKKK...........",
    "......KKWWWWWWWCCWWWWWWWWWWCCWHHJJJJHHoooooHHHHnnnKK.........",
    ".....KWWWWWWWWWWWWWWWWWWWWWWHHJJJJJHToooooooTHJHHnnnK........",
    ".....KWWWWWWWWWWWWWWWWWCCWHHJJJJJJJHJTToooTTOHJJJHHnnKK......",
    ".....KWWWWWCCWWWWWWWWWCCWHJJJJJJJJJHJJJTTTOOOHJJJHJHnnnK.....",
    "....KKWWWWCCWWWWWCCWWWWWHJJJJJJJJJJHHJJJoOOOHHJHHoHHHHnnK....",
    "...KnKWWWWWWWWWWCCWWWWWHJJJJJJJJJJJHHHHJoOHHHHHoooooHHHnnK...",
    "..KnnKCCWWWWWWWWWWWWWWHJJJJIIIIIJJJHHHHHHHHHHToooooooTHHnnK..",
    ".KnnnKWWWWWWWWWWWWWWWWHJJJIJJJJJJHHTHHHHHHHHHJTToooTTOHHnnnK.",
    ".KnnnKWWWWWWWWWWCCWWWHJJJIHJJJJHHTTTTTHHHHJJHJJJTTTOOOHHnnnK.",
    "KnnnnKWWWWWCCWWCCWWWWHJJHHoHHJHITTTTTTTIHJJJHHJJJoOOOHHHnnnnK",
    "KnnnnKWWWWCCWWRWWWWWHHHHoooooHHJIITTTIIoHJJJHHHHJoOHHHHHHnnnK",
    "KnnnnKWWWWWRRPPPRRWWHHToooooooTHJJIIIoooHJJJJHHHHHHHHHJHHnnnK",
    "KccnnKCCWRPPRRRRRRRWHHJTToooTTOHJJJToooHHJJHJJHHHHTTHJJHHnccK",
    "KccnnAKCCRRRMRRRRRRRHHJJJTTTOOOHHHJToHHHHHHTHHJJHHHJJJJHHnccK",
    "KccnnnCKKMRRRMMMRMMPPRRJJJoOOOHHHHHHHHHHHTTTTTHHJJJJJJJHHnccK",
    "KcccnnACCKMMRPMMMMMRRRRRHJoOHHHHHHHHHHHITTTTTTTIHJJJJJHHncccK",
    "KbccnnnCCCKMRRRRRMRRRRRRHHHHHHHIIIHHHJHJIITTTIIoHJJJJJHHnccaK",
    "KbcccnnnCCCCMRRRRPMMMRMMHHHHHHIIIYYTHJHJJJIIIoooHJJJJHHncccaK",
    "KbbcccnnnCCCCMMMRRRMMMMMJHHHOOYYYTTTHJHHJJJToooHHJJJHHHcccaaK",
    ".KbbccWnnnCCCCMMMRRRRRRJJJHHOOOITTTHHJTTHHJToHHHHJJHHHcccaaK.",
    ".KbbbccWWnnCCCCCCMMMRMMJJJHHHHOITHHHHJJHHHHHHHHHJHHHHcccaaaK.",
    "..KbbccccWWnnCCCCCMMMMMHHJJHHHHHHHHHOOOJHHHHHHHHHHHHcccbaaK..",
    "...KbbcccccWWWnnCCCCCCCCCHHHHHHHHHHJJJJJJJHHHHHHHHcccbbaaK...",
    "....KbbbccccccWWWnnCCCCCCCCCHHHHHHHHHHHHHHHHHHHHHcccbaaaK....",
    ".....KbbbccccccccccnnnnnnCCCCCHHHHHHHHHHHHHHHHccccbbaaaK.....",
    "......KKbbbccccccccccccccnnnnnnnnnHHHHHHHHHccccbbbaaaKK......",
    "........KbbbbbccccccccccccccccccccccccccccccbbbbbaaaK........",
    ".........KKbbbbbbcccccccccccccccccccccccbbbbbbbbbaKK.........",
    "...........KKabbbbbbdcccccccccccccccccccbbbbbbbaKK...........",
    ".............KaaabbbbbbbdddddddddddddbbbbbbbaaaK.............",
    "..............KKKaaaabbbbbbbbbbbbbbbbbbbaaaaKKK..............",
    ".................KKKaaaaaaaaaaaaaaaaaaaaaKKK.................",
    "....................KKKKaaaaaaaaaaaaaKKKK....................",
    "........................KKKKKKKKKKKKK........................"
  ] };
  const spoon = { x: 16, y: -1, rows: [
    "....................................KKKK..",
    "..................................KKAAAAK.",
    ".................................KAAAWWAAK",
    "................................KAAWWAAAAK",
    "...............................KAAWAAAAAK.",
    "..............................KAAWAAAAAAK.",
    ".............................KKAWAAAAAAK..",
    "............................KAAWAAAAAAK...",
    "...........................KAAWAAAAAAK....",
    "..........................KAAWAAAAAKK.....",
    ".........................KAAWSSBBBK.......",
    "........................KAWWSSBBBK........",
    ".......................KAWASSBBKK.........",
    "......................KAWASSBBK...........",
    ".....................KAWASSBBK............",
    "...................KKAWASSBBK.............",
    "........KKKKKKK...KAAWASSBBK..............",
    ".....KKKWWWWWWWKKKAAWASSBBK...............",
    "....KWWWAAAAAAAWWWAWASSBBK................",
    "..KKWAASSSSSSSSSAAWSSBBBK.................",
    ".KWWASSSSSSSSSSSSSAWWBBK..................",
    ".KWASSCCCCCCCCCSSSSAWKK...................",
    "KWWSCCCCCCCCCCCCCSSSWWK...................",
    "KAACCCCCCCCCCCCCCCSSAAK...................",
    "KAAWCCCCCCCCCCCCCCSSAAK...................",
    "KSACWWCCCCCCCCCCCCSAADK...................",
    "KBAACCWWWWWWWWCCCSAAADK...................",
    "KBSAAACCCCCCCCCSAAABDDK...................",
    ".KBSAAAAAAAAAAAAAABDDK....................",
    ".KBSSAAAAAAAAAASSSDDDK....................",
    "..KKSSSSAAAAAAABBBDKK.....................",
    "....KSSSSSSSSSBBBBK.......................",
    ".....KKKSSSSSSBKKK........................",
    "........KKKKKKK..........................."
  ] };
  const bite = { x: 17, y: 12, rows: [
    ".............H.......",
    "...........HHTHH.....",
    ".....HHHHHHTTTTTHH...",
    "...HHWWWWITTTTTTTIH..",
    "..HWWWWWWJIITTTIIoH..",
    ".HWWWCCWJJJJIIIoooHH.",
    ".HWWCWWWJHJJJToooHJH.",
    "HWWWWWCJJHHHJToHHHJHH",
    "HWWWWWWJJJHHHHHHHJHHH",
    "HWWWWWWJJJJJHHHJJJHHH",
    ".HWWWWWWJJJJJJJOOHHH.",
    ".HCCCCCCJJJJOOOHHHHH.",
    "..HCCCCCAHHJHHHHHHH..",
    "...HHAAAAAHHHHHHHH...",
    ".....HHHHH.HHHHH....."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+25)%60;
    const u=Math.max(0,Math.min(1,(k-15)/14,(50-k)/12));
    const dx=Math.round(-4*(1-u)+2*Math.sin((k-15)*Math.PI/30));
    const dy=Math.round(5-11*u);
    paint(plate);
    paint(spoon,dx,dy);
    if(k>=13&&k<=50)paint(bite,dx,dy);
    return canvas;
  };
})();
return curry_iso;
},
function(){
const ferry_iso = (() => {
  // 港のフェリー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    q: "#363047", b: "#2a56ae", a: "#202e63", Z: "#10959a",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const ship = { x: 0, y: -6, rows: [
    "..........KKKKK..............................................",
    ".......KKKAAAAAKKK..........KKKKKK...........................",
    "......KAASqqqqqSAAK........KDDYYYYKKKK.......................",
    ".....KASqqqqqqqqqSAK.......KDDGGGGYYYYK......................",
    ".....KSSqqqqqqqqqSSK.......KDDGGGGGGGGK......................",
    ".....KSSqqqqqqqqqSSK.......KDDGGGGGGGGK......................",
    ".....KDSSSqqqqqSSSqK....K..KDDGGGGGGGK.......................",
    ".....KDSPSSSSSSDDDqK..KKWKKKDDKKKGGGGK.......................",
    ".....KDSPSSSSSDDDDqKKKWWWWWKDDK..KKKK........................",
    ".....KDDPDSSSSDDqqqKWWWWWWWKDDK..............................",
    ".....KRDPDDDDDDDqqMKWWWWWWWKDDKKK............................",
    ".....KWWWWDDDDDWWWWKWWWWWWWKDDKWWKK..........................",
    ".....KCWWWWWWWWWWWSKWWWWWWWKDDKWWWWKK........................",
    ".....KAWWWWWWWWWWASKWWWWWWWKDDKWWWWWWKK......................",
    ".....KACWWWWWWCCASSKWWWWWWWWKKWWWWWWWWWKK....................",
    ".....KRCCCCCCCAASSMKWWWWWWWWWWWWWWWWWWWWWKK..................",
    ".....KRPCCCCCCAASEMKWWWWWWWWWWWWWWWWWWWWWWWKK................",
    ".....KRPPPPPPPRREEMKWWWWWWWWWWWWWWWWWWWWWWWWWK...............",
    "....KKEPPPPPPPRREEMKnWWWWWWWWWWWWWWWWWWWWWWWAK...............",
    "....KKERPPPPPPRREMMKnddWWWWWWWWWWWWWWWWWWWAAAK...............",
    "....KCKRRRRPPPEEMMKQdddCCWWWWWWWWWWWWWWWAAdZAK...............",
    "....KCCKRRRRRREEMKCQQddCQnCWWWWWWWWWWWAAAadZAK...............",
    "....KCCQKKKRRRKKKCCQQQQCQnddCWWWWWWWAAdZAaZZAK...............",
    "....KCCQdddKKKSCCCCCCQQCQdddCCCWWWAAAadZAaaaAK...............",
    "....KCCQQddCKSSSSCCCCCCCQQddCCCCWAdZAaZZAaaaAKKK.............",
    "...KKCCQQQQCQKKSSSSCCCCCQQQQCCCCWadZAaaaAaAAAKWWKK...........",
    ".KKWKCCCCQQCQQdKKSSSSCCCCCQQCCCCWaZZAaaaAAAASKWWWWK..........",
    "KWSSKSCCCCCCQQQQCKKSSSSCCCCCCCCCWaaaAaAAAASSSKWWWAK..........",
    "KCCWKSSSCCCCCCQQCQdKKSSSSCCCCCCCWaaaAAAASSSSKWWAAAK..........",
    "KCCCCKSSSSCCCCCCCQQddKKSSSSCCCCCWaAAAASSSSKKWAAAAAK..........",
    "KaaCCCKKSSSSCCCCCQQQQCQKKSSSSCCCWAAASSSSKKWAAdZAAAK..........",
    ".KbbaCCCKKSSSSCCCCCQQCQQdKKSSSSCWASSSSKKWAAAadZAAAKKK........",
    ".KbbbbaCCCKKSSSSCCCCCCQQQQCKKSSSSSSSKKWAAdZAaZZAAAKWMKK......",
    "..KbbbbbaCCCMKSSSSCCCCCCQQCQdKKSSSKKWAAAadZAaaaAAAKSSWMKK....",
    "..KbbbbbbbaCMMMKSSSSCCCCCCCQQddKKKCWAdZAaZZAaaaAAAKWWSSWMK...",
    "..KbbbbbbbbbMaMCKKSSSSCCCCCQQQQCCCCWadZAaaaAaAAAASKWWWWSWCK..",
    "...KabbbbbbbMbMaCCKKSSSSCCCCCQQCCCCWaZZAaaaAAAASSSKAAWWWSWK..",
    "...KCCabbbbbMbMbaaCCKKSSSSCCCCCCCCCWaaaAaAAAASSSSKAAAAWWSWAK.",
    "....KCCCabbbMbMbbbaaCCKKSSSSCCCCCCCWaaaAAAASSSSKKAAAAAWWWSWK.",
    "....KCCCCCabMbMbbbbbbaCCKKSSSSCCCCCWaAAAASSSSKKAAAAAWWAWWWWWK",
    "....KMMCCCCCMaMbbbbbbbbaaCKKSSSSCCCWAAASSSSKKAAAAAWWAWWWWWWMK",
    ".....KMMMCCCMCMabbbbbbbbbaaCKKSSSSCWASSSSKKAAAAAWWWWWWWWWWCMK",
    ".....KMMMMMCCMMCaabbbbbbbbbaaCKKSSSSSSSKKWAAAWWWWWWWWWWWCCMK.",
    "......KKMMMMMCCCCCaaabbbbbbbbaaCKKSSSKKWWWWWWWWWWDDWWWCCaAMK.",
    "........KKMMMMMCCCCCaaabbbbbbbbaaCKKKWWWWWWWWWWWDKKDCCaaAMK..",
    "..........KKMMMMMCCCCCaaabbbbbbbbaaaaCCCCCWWWWWCCDDbaaaaMMK..",
    "............KKMMMMMCCCCCaaabbbbbbbbbbbbbbbCCCCCbbbbaaaaMMK...",
    "..............KKMMMMMMCCCCaaaabbbbbbbbbbbbbbbbbbbaaaaAAMMK...",
    "................KKMMMMMMCCCCaaaabbbbbbbbbbbbbbbbaaaAAAMMK....",
    "..................KKMMMMMMCCCCaaaabbbbbbbbaaaaaaaaAAAMMMK....",
    "....................KKMMMMMMCCCCaaaaaaaaaaaaaaaaAAAAMMMK.....",
    "......................KKMMMMMMCCCCaaaaaaaaaaaaAAAAAMMMMK.....",
    "........................KKMMMMMMCCCCCCCCCAAAAAAAAMMMMMK......",
    "..........................KKMMMMMMCCCCCCCAAAAAMMMMMMKK.......",
    "............................KKMMMMMMMMMCCAACMMMMMMKK.........",
    "..............................KKMMMMMMMMMMMMMMMMKK...........",
    "................................KKMMMMMMMMMMMMKK.............",
    "..................................KKKKKMMMMMKK...............",
    ".......................................KKKKK................."
  ] };
  const foam = { x: 0, y: 31, rows: [
    ".....QQQQQ..................................................",
    "..QWWWWWnZQQQ...............................................",
    ".QWWWWWWWnnnnQ..............................................",
    "QnnWWWWWnnnnnnQ.............................................",
    "ZdnnnnnnnnnQQQQQQQ..........................................",
    "QZddddnnQWWWWWWWZQQQQ.......................................",
    ".QZZddQQWWWWWWWWWnnnnQQ.....................................",
    "..QQQQnnnWWWWWWWnnnnnnnQ....................................",
    ".....ZddnnnnnnnnnnQQQQQQQ...................................",
    ".....QZddddddnnQWWWWWWWZQQQQ........................QQQQQ...",
    "......QQZdddddQnWWWWWWWnnnnnQ.....................WWWWWZQQ..",
    "........QQQQZQnnWWWWWWWnnnnnnQ....................WWWWWnnnQ.",
    "...........QQZdnnnnnnnnnnnnQQQQQQQ...............QWWWWWnnnnQ",
    "...........nnnnnddddnnnQWWWWWWWWWZQQQQ.........QQZdnnnnnnndZ",
    "..............QZZddddQQnWWWWWWWWWnnQQQQQQQ..QWWWWQddddnddddQ",
    "...............QQQQZQnnnWWWWWWWWQWWWWWWWZQQQWWWWWWQZdddddZQ.",
    "..................QQZddnnnnnnnnQnWWWWWWWnnQnnWWWWWnQQZZZQQ..",
    "....................QZddddddnnQnnWWWWWWWnnZdnnnnnnnnQQQQQ...",
    ".....................QQZZdddddZdnnnnnnnnnnQZddddnnnddddZQ...",
    ".......................QQQQZZZQZdddddnnndddQZZdddddddZZQ....",
    "...........................QQQQQZZdddddddddZQQQZZZZZQQQ.....",
    ".......................ddddddd..QQQQZZZZZQQQQ..QQQQQ........",
    "...................................QQQQQQQ.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    turn(ship,26,30,-.09*Math.sin(a)*180/Math.PI,0,Math.round(Math.cos(a)),true);
    each(foam,(x,y,c,i,j)=>dot(x+Math.round(Math.sin(j/2+2*a)),y+Math.round(Math.cos(a*2)),c));
    for(let j=0;j<4;j++){
      const k=(t+j*12)%48,x=48-k;
      const y=32+Math.round(Math.min(16,x*.45)+2*Math.sin(k/4));
      line("W",x,y,x+3,y);
      if(k<11)disc("W",x,Math.round(44-4*Math.sin(k/3)),1);
    }
    return canvas;
  };
})();
return ferry_iso;
},
function(){
const bamboofountain_iso = (() => {
  // 鹿おどし　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", l: "#cef58a",
    T: "#ea9647", d: "#64ceff", I: "#ffdf9e", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const spout = { x: -5, y: -5, rows: [
    ".......KKKKK.....................................",
    ".....KKNNNNNKKKKKK...............................",
    "....KNLLLLLNNNNNNNKKKKKK.........................",
    "...KVLLLLLLLLLLLLNNNNNNNKKKKK....................",
    "...KULLLLLLLLLLLLLLLLLLNNNNNNKKKKKK..............",
    "..KKULLLLLLLLLLLLLLLLLLLLVNLNNNNNNNKKKKKK........",
    "..KVUULLLLLLLLLLLLLLLLLLLVNLLLLLLLNNNNNNNKKKK....",
    "..KKVUUUULLLLLLLLLLLLLLLLVNLLLLLLLLLLLLLTTTTTK...",
    "..KKVNUUUUUUUUULLLLLLLLLLVNLLLLLLLLLLLLTTTVVVTK..",
    "..KKVVVNNUUUUUUUUUUUULLLLVLLLLLLLLLLLLLTTVVVVVVK.",
    "..KUKVVVVVNNNNNUUUUUUUUUVULLLLLLLLLLLLTTTVVVQVVK.",
    "..KUUKKKVVVVVVVVNNNNNUUUVNLUUUUULLLLLLTTVVVQQQVK.",
    "..KUUULUKKKVVVVVVVVVVVNNVNUUUUUUUUUUUUTTVVQQQQQVK",
    "..KUUULUUUUKKKKKKVVVVVVVVNVNNNNNUUUUUUTTVVQQQQQK.",
    "..KUUULUUUUUNVK..KKKKKKVVNVVVVVVVNNNNNTTVVQQQQQK.",
    "..KUULLUUUULNVK........KKNKKVVVVVVVVVVVTTVVQQQVK.",
    "..KLUULUUUUUULK..........K..KKKKKKVVVVVTTTVVQTK..",
    ".KUUUUUUUUUUUUUK..................KKKKKKTTTTTK...",
    ".KNUUUUUUUUUUUVK........................KKKKK....",
    ".KVUUUUUUUUUVVVK.................................",
    ".KVNNUUUUUNNVVVK.................................",
    "..KNNNNNNNVVVVK..................................",
    "..KUUNLNNNVVNVK..................................",
    "..KUUULUUUUUNVK..................................",
    "..KUUULUUUUUNVK..................................",
    "..KUUULUUUUUNVK..................................",
    "..KUUULUUUUUNVK..................................",
    "..KUUULUUUUUNVK..................................",
    "..KUUULUUUUUNVK......................KKK.........",
    "..KUUULUUUUUNVK....................KKTTTKK.......",
    "..KUULLUUUULNVK...................KOOOOOOOK......",
    "..KLUULUUUUUULK..................KOOOOOOOOOK.....",
    ".KUUUUUUUUUUUUUK.................KJOOOOOOOhK.....",
    ".KNUUUUUUUUUUUVK.................KJOOOOOJHhK.....",
    ".KVUUUUUUUUUVVVK.................KJOOOOOJHhK.....",
    ".KVNNUUUUUNNVVVK.................KJOOOOOJHhK.....",
    "..KNNNNNNNVVVVK..................KJOOOOOJHhK.....",
    "..KUUNLNNNVVNVK..................KJOOOOOJHhK.....",
    "..KUUULUUUUUNVK..................KJOOOOOJHhK.....",
    "..KUUULUUUUUNVK..................KJOOOOOJHhK.....",
    "..KUUULUUUUUNVK..................KJOOOOOJHhK.....",
    "..KUUULUUUUUNVK..................KJOOOOOJHhK.....",
    "..KUUULUUUUUNVK..................KJOOOOOJHhK.....",
    "..KUULLUUUULNVK..................KJOOOOOJHhK.....",
    "..KLUULUUUUUULK..................KJOOOOOJHhK.....",
    ".KUUUUUUUUUUUUUK.................KJOOOOOJHhK.....",
    ".KNUUUUUUUUUUUVKK................KJOOOOOJHhK.....",
    ".KVUUUUUAAAAAASSSKK..............KJOOOOOJHhK.....",
    ".KUUUUUULNNACCCSSSBK.............KJOOOOOJHhK.....",
    "KUUUUUUUUNNVAAACCCSBK............KJOOOOOJHhK.....",
    "KUUUUUUUNNNVAAASSSCBBK...........KHOOOOOJHhK.....",
    "KNNNNNNNNNVVAASSSSSCBDK..........KHJJOOOHhhK.....",
    "KSVNNNNVVVVAASSSSSBBBDK...........KJJJJJHhK......",
    "KSSAAVVVAAASSSSSSBBBBDK............KKJJJKK.......",
    "KSSSSSSSSSSSSSSSBBBBDDK..............KKK.........",
    "KBSSSSSSSSSSSSSBBBBDDDK..........................",
    ".KBSSSSSSSSSBBBBBBDDDK...........................",
    "..KBBBBBBBBBBBBBDDDDK............................",
    "...KDBBBBBBBBDDDDDDK.............................",
    "....KKDDDDDDDDDDDKK..............................",
    "......KKKKKKKKKKK................................"
  ] };
  const tube = { x: 3, y: 9, rows: [
    "..........................................KKK........",
    ".........................................KIIIKK......",
    "........................................KIIYIIIK.....",
    ".......................................KIYYHVHIIK....",
    "......................................KVIYHVVVVHIK...",
    "....................................KKUIIYVVVVVVHIK..",
    "..................................KKVULIIYVVQQQVVIK..",
    ".................................KVUULllIHHVQQQQVVIK.",
    "...............................KKUVLLlLLIHHVQQQQQVIK.",
    ".............................KKNVULVlLLLIHHVQQQQQVIK.",
    "............................KVUULVULVLUUUIHHQQQQQVVIK",
    "..........................KKUULllLVUUVUUUIHHHQQQQVVIK",
    "........................KKNULLlLLLLVUUVUUNIHHHQQQVIK.",
    ".......................KVUULllLLLUUUVUUVNNNIIHHHVIIK.",
    ".....................KKUULllLLLLUUUUUVUVNNNNIIIIIIK..",
    "...................KKNULLlLLLLUUUUUUNVUNVNNNVVIIIK...",
    ".................KKNUULllLLLUUUUUUUNNNVUVNNVVKKKK....",
    "................KVUULllLLLLUUUUUUNNNNNVUVVVVK........",
    "..............KKNULLlLLLLUUUUUUUNNNNNNVUVVKK.........",
    "............KKNUULllLLLLUUUUUUNNNNNNNNVVUVK..........",
    "...........KVUULllLLLLUUUUUUNNNNNNNNVVVVUVK..........",
    ".........KKVULLlLLLLUUUUUUUNNNNNNNVVVKKVKK...........",
    ".......KKVUUVllLLLLUUUUUUNNNNNNNNVVVK..K.............",
    "......KNUUVUlVLLLUUUUUUNNNNNNNNVVVKK.................",
    "....KKNULllVULVLUUUUUUNNNNNNNVVVVK...................",
    "..KKNUULlLLLVUUVUUUUNNNNNNNNVVVKK....................",
    ".KNUULllLLLLUVUUVUNNNNNNNNVVVKK......................",
    "KNULllLLLLLUUUVUVNNNNNNNVVVVK........................",
    ".KLlLLLLLUUUUUVUNVNNNNVVVVKK.........................",
    ".KLLLLLLUUUUUUNVUVNNNVVVKK...........................",
    "..KLLLUUUUUUNNNVUVNVVVVK.............................",
    "..KLUUUUUUNNNNNVUVVVVKK..............................",
    "..KUUUUUUNNNNNNVVUVVK................................",
    "...KUUUNNNNNNNVVVUVK.................................",
    "...KUNNNNNNNVVVVVKK..................................",
    "....KNNNNNNVVVVKK....................................",
    ".....KNNNVVVVKK......................................",
    ".....KNVVVVVK........................................",
    "......KVVVKK.........................................",
    "......KVKK...........................................",
    ".......K............................................."
  ] };
  const post = { x: 20, y: 24, rows: [
    "...KKKKK...",
    ".KKCAAACKK.",
    "KCAAAAAAACK",
    "KAAAAAAAAAK",
    "KAAAAAAAAAK",
    "KAAAIIOABBK",
    "KAAIIIOJBBK",
    "KBSOIOOJDDK",
    "KBSOOOJHDDK",
    "KJOSJJHBHhK",
    "KJOIOOOJHhK",
    "KJOIOOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOITOOJHhK",
    "KJOOOOOJHhK",
    "KHOOOOOJHhK",
    "KHJJJJJHhhK",
    ".KJJJJJHhK.",
    "..KKKKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const t = frame % 72;
    const k=(t+9)%72;
    const tip=Math.min(1,Math.max(0,(k-34)/10),Math.max(0,(58-k)/6));
    const angle=tip*1.06+(k>58&&k<64?.035*Math.sin((k-58)*Math.PI/3):0);
    paint(spout);
    const bottom=22+Math.round(10*tip);
    for(let y=9;y<bottom;y++){
      line("d",37,y,39,y);
      if((t+45-y)%7<4)dot(37,y,"W");
    }
    turn(tube,28,29,angle*180/Math.PI,0,0,true);
    if(k>40&&k<56){
      const x=28+Math.round(20*Math.cos(angle)+12*Math.sin(angle));
      const y=29+Math.round(20*Math.sin(angle)-12*Math.cos(angle));
      for(let j=y;j<50;j++){
        const u=Math.min(56,x+Math.round(Math.sqrt(j-y)*1.4));
        line("d",u,j,u+2,j);
        if((j+t)%6<4)dot(u,j,"n");
      }
    }
    paint(post);
    if(k>56&&k<62)star(5,39,2,"Y");
    return canvas;
  };
})();
return bamboofountain_iso;
},
function(){
const spinningtop_iso = (() => {
  // ひも独楽　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#455173", a: "#202e63", c: "#258ee8",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const top = { x: -2, y: -6, rows: [
    "........................KKKKKKK........................",
    ".......................KHHHHHHHK.......................",
    "......................KHIIIIIIIHK......................",
    ".....................KHIIIIIIIIIHK.....................",
    "....................KHIIIFIIIIIIIHK....................",
    "....................KHOIIIIIIIIIHHK....................",
    "....................KHOIIIIIIIIJHHK....................",
    "....................KHOIIIIIIOOJHHK....................",
    "....................KHOIITIIIOOJHHK....................",
    "....................KHOIITIIIOOJHHK....................",
    ".................KKKKHOIITIIIOOJHHKKKK.................",
    ".............KKKKYYYYHOIITIIIOOJHHYYYYKKKK.............",
    "..........KKKYYYYYYYYHOIITIIIOOJHHYYYYYYYYKKK..........",
    "........KKYFFFFFYYYOOHOIITIIIOOJHHOOYYYYYYYYYKK........",
    "......KKYFFFFFFOORRRRHOIITIIIOOJHHRRRROOYYYYYYYKK......",
    ".....KYFFFFFFFRRRRRRRHOIITIIIOOJHHRRRRRRRROYYYYYYK.....",
    "....KYFFFFFFRRRRRYYYYHOIITIIIOOJHHYYYYRRRRRROYYYYYK....",
    "...KYFFFFFRRRRYYYYYGGHOIITIIIOOJHHGGYYYYYRRRROOYYYYK...",
    "..KYYYYORRRRRYYYYGGGGHOITTIIIOOJHHGGGGYYYYRRRRROYYYYK..",
    ".KYYYYORRRREYYYYGGGGGHOITTIIIOOJHHGGGGGYYYYERRRROYYYYK.",
    "KTYYYYORRREYYYYGGGGGGHOITTIIIOOJHHGGGGGGYYYYERRROYYYYJK",
    "KYYYYORRREYYYYOGGGGGGHJITTIIIOOJHHGGGGGGOYYYYERRROYYYYK",
    "KYYYYORRREYYYYOGGGGGGHJOIIIIIOOHHHGGGGGGOYYYYERRROYYYYK",
    "KYYYYORRREYYYYOOGGGGGGHOOOOOOJJHHGGGGGGOOYYYYERRROYYYYK",
    "KTYYYYORREEYYYYOOGGGGGGHOOOOOJJHGGGGGGOOYYYYEERROYYYYJK",
    "KOYYYYORREEEYYYYOOOGGGGGHHHHHHHGGGGGOOOYYYYEEERROYYYYHK",
    "KOTYYYYORREEEYYYYOOOOOOOGGGGGGGOOOOOOOYYYYEEERROYYYYJHK",
    ".KOTYYYYOOREEEYYYYYOOOOOOOOOOOOOOOOOYYYYYEEEROOYYYYJHK.",
    ".KOOTYYYYYORREEEEYYYYYYOOOOOOOOOYYYYYYEEEERROYYYYYJHHK.",
    ".KOOOTYYFFYYORREEEEEEYYYYYYYYYYYYYEEEEEERROYYYYYYJHHHK.",
    "..KOOOTTYYFFFYYOORREEEEEEEEEEEEEEEEERROOYYYYYYYJJHHHK..",
    "..KEOOOOTTYYYFFFYYYOOORRRRRRRRRRROOOYYYYYYYYYOOHHHHMK..",
    "..KREOOOOOTIIYYYFFFYYYYYYYYYYYYYYYYYYYYYYYOOJJJHHHMMK..",
    "...KRREOOOTTTTIIIYYYYYYYYYYYYYYYYYYYYYTTOJJJJJHHMMMK...",
    "...KRRREROTTTTTTTTIIIIIIIIIIIIITTTTTTOOOJJJJJJMMMMMK...",
    "....KRRRPPRTTTTTTTTTTTTTTTTTTTTOOOOOOOOOJJJJMMMMMMK....",
    ".....KRRRRPPRRRTTTTTTTTTTTTTTTTOOOOOOOOOEMMEEEMMMK.....",
    ".....KabRRRPPPPRRRRRTTTTTTTTTTTOOOOEEEEEEEEEEMMaaK.....",
    "......KbbRRPPPPPPPPPPRRRRRRRRRRRRERRRRRREEEEEMaaK......",
    ".......KbbbbPPPPPPPPPPPPPPPPPPPRRRRRRRRREEEaaaaK.......",
    "........KcbbbbPPPPPPPPPPPPPPPPPRRRRRRRREEaaaaaK........",
    ".........KcccbbbbbbPPPPPPPPPPPPRRRRRaaaaaaaaaK.........",
    "..........KdddcccbbbbbbbbbbbbbbbbbbaaabaabbaK..........",
    "...........KcdddddcccccbbbbbbbbbbbbbbcbbbbaK...........",
    "............KccdddddddddddddddccccccccbbbaK............",
    ".............KOOddddddddddddddcccccccbbJHK.............",
    "..............KKOOOdddddddddddccccccJJJKK..............",
    "................KGYOOOOOOOdddOOOOOOJOHK................",
    ".................KKYYYYYYOOOOOGGGGOOKK.................",
    "...................KKYYYYYYYYGGGGOKK...................",
    ".....................KOOOOOOOOOJHK.....................",
    ".....................KDDSWAOSSSDK......................",
    "......................KDDWAASSDDK......................",
    "......................KDDWAASSDK.......................",
    "......................KDDWAASSDK.......................",
    "......................KDDSASSDDK.......................",
    ".......................KDDASSDK........................",
    ".......................KDDSSDDK........................",
    "........................KDDSDK.........................",
    "........................KDDDDK.........................",
    ".........................KDDK..........................",
    "..........................KK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 16, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    const tiltAngle=.17*Math.sin(a*3)*(1-Math.cos(a))/2;
    turn(top,24,49,tiltAngle*180/Math.PI,0,0,true);
    for(let j=0;j<3;j++){
      const phi=4*a+j*2*Math.PI/3;
      const x=Math.round(25+19*Math.cos(phi)),y=Math.round(16+8*Math.sin(phi));
      disc("F",x+Math.round((49-y)*tiltAngle),y+Math.round((x-24)*tiltAngle),1);
      if(Math.sin(phi)>.18){
        const u=25+Math.round(18*Math.cos(phi)+24*tiltAngle);
        const v=y+6+Math.round((x-24)*tiltAngle);
        line("P",u-1,v,u+1,v);
      }
    }
    return canvas;
  };
})();
return spinningtop_iso;
},
function(){
const jukebox_iso = (() => {
  // 曲を選ぶジュークボックス　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", F: "#fff2ce",
    I: "#ffdaac", J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const jukebox = { x: -6, y: -5, rows: [
    "..........................KKK.K...................",
    ".......................KKKPPPKPKKKK...............",
    "...................KKKKPPPPPPPPPPPPKK.............",
    "................KKKPPPPPPPPPPPPPPPPPPKK...........",
    "...............KPPPPPPPPPPPPPPPMMMPMPPPK..........",
    "..............KPPPPPPPPPPPPPMMMRRMMRMMMMKK........",
    "............KKPPPPPPPPPPMMMMRRRRRRRRRRRMMPK.......",
    "...........KPPPPPPPPPMMMRRRRRRRRRRRRRRRRMMMK......",
    "..........KKPPPPPPPPMMRRRRRRQQQQQQRQRRRRRRMMK.....",
    ".........KRRPPPPPPPMPRRRQQQQZZZZZZQZQQQRRRRMPK....",
    "........KRRRRRPPPMMPPRRRZZZZZZZZZZZZZQZQRRRRMMK...",
    ".......KRRRRRRRRPPPPPQQQZZZZZZZZZZZZZZZZQRRRRMK...",
    ".......KRRRRRRRMMPPPQZZZZZZZZZZDZZZZZZZZQQRRRRMK..",
    "......KRRRRRRRMMPPPQZZZZZZZZDDDDDDZZZZZZZQQRRRMK..",
    ".....KRRRRRRRMMPPQQZZZZZDDDDDDDDDDDDZZZZZZQRRRMK..",
    ".....KRRRRRRRRPPPQZZZZZDDDDDDDDDDDDDDZZZZZZQRRRMK.",
    "....KRRRRRRRMPPPQZZZZDDDDDDDDDDDDDDDDDDZZZZQRRRMK.",
    "....KRRRRRRMMPPQZZZZDDDDDDDDKDDBDDDDDDDZZZZQRRRMK.",
    "...KRRRRRRRMPPQZZZZZDDDDDDKKBBBKBBDDDDDZZZZZRRRMK.",
    "...KMRRRRRMRPQQZZZZDDDDDBBBBKKKKKKBBDDDDZZZZQRRMK.",
    "..KMMMMRRRRRPQZZZZDDDDDBBKKKKKKBKBKBBDDDZZZZQRRMK.",
    "..KMMMMMMMRRRZZZZDDDDBBBKKKKBBBBBKBKBBDDZZZZQRRMK.",
    "..KMMMMMMMRRQZZZZDDDBBBKBBBBKKKKKBKKBBDDZZTTOOJMK.",
    ".KMMMMMMMRRRQZZZDDDDBKKBKKKKRKKKKKBBKBBDZZIIIOOJHK",
    ".KMMMMMMMRRQZZZZDDDBKKBBKKRRRRRRKKBBKBBDTTTTTOOJHK",
    ".KMMMMMMMRRQZZZZDDBBKBKKRRRRRRRRMKKBKKHTTITTOOJJHK",
    ".KMMMMMMRRRQZZZDDBKKBKKKRRRRRRRRRMKHHHYTITTOOJJHHK",
    ".KMMMMMMRRRZZZZDDBKKBKKRRRRRYRRHHHHYYYGOTTOOOJHHHK",
    ".KMMMMMMRRQZZZZDDKKBKKMRRRYYHHHYYYYGGGGOOOOJJHHHHK",
    ".KMMMMMMRRQZZZZDDKKBKMRRHHHHYYYGGGGGGGOJOOJJHRRMK.",
    ".KMMMMMMRRQZZZZDBKKBHHHHYYYYGGGGGGGOOOHHJJHHHRRMK.",
    "KMMMMMMMRRTOZJZDBHHHYYYYGGGGGGGOOOOHHHDDZZZQRRRMK.",
    "KMMMMMMMRTIIOOJHHYYYGGGGGGGGOOOHHHHDDJDDZZZQRRRMK.",
    "KMMMMMMTTITTOOJYYGGGGGGGOOOOHHHDJDHHJDDDZZZQRRRMK.",
    "KMMMMMTTITTOOJJGGGGGOOOOHHHGYGGGDDDJHDDDZZZQRRRMK.",
    "KMMMMMTITTOOOJHGGOOOHHHHYYYYRGGGODDDDHJDZZZQRRRMK.",
    "KMMMMMOTTTOOJHHOOHHHDDJDYYPPPRGGODJDDDDDZZZQRRRMK.",
    ".KMMMMOOOOJJJHHHHJDHHJDYYPPPPRRMOHDDDJDDZZZQRRRMK.",
    ".KMMMMJOOOJHHZZDDDDDJHYYPPPPPRREOHHHJDDDZZZQRRRMK.",
    ".KMMMMHJJJHHZZZDJDDDDDYYPPPPRREMOHDJHDDDZZZQRRRMK.",
    ".KMMMMMMRHRQZZZDHHDJDGYRPPPPRREMOHDDDHJDZZZQRRRMK.",
    ".KMMMMMMRRRQZZZDDDJDDGYRPPPRREEMHHJDDDDDZZZQRRRMK.",
    ".KMMMMMMRRRQZZZDDJDHHGYRRRRREEMHHJDDDJDDZZZQRRRMK.",
    ".KMMMMMMRRRQZZZDDDDDJGGRRRRREMMHHDHHJDDDZZZQRHHHHK",
    ".KMMMMMMRRRQZZZDJDDDDOGEEEEEMMHHDDDJHDDDZZHHHYGGHK",
    ".KMMMMMMRRRQZZZDHHDJDDGGOEEEMHHHDDDDDHHHHHYYYGGGHK",
    ".KMMMMMMRRRQZZZDDDJDDDOOOOMMHHHDHDJHHHYYYYGGGGGGHK",
    ".KMMMMMMRRRQZZZDDJDHHJDOHHHHDJDHHHHYYYGGGGGGGHHHHK",
    ".KMMMMMMRRRQZZZDDDDDJHDDJDDHHHHYYYYGGGGGGGHHHMMMK.",
    ".KMMMMMMRRRQZZZDJDDDDDHDHHHHYYYGGGGGGGHHHHMMMKKK..",
    ".KMMMMMMRRRQZZZDHHDJHHHHYYYYGGGGGGGHHHMMMMKKK.....",
    "KMMMMMMMRRRQZZZDDHHHYYYYGGGGGGGHHHHMMMKKKK........",
    "KMMMMMMMRRRQZHHHHYYYGGGGGGGGHHHMMMMKKK............",
    "KMMMMMMMRRHHHYYYYGGGGGGGHHHHMMMKKKK...............",
    "KMMMMMHHHHYYYGGGGGGGHHHHMMMMKKK...................",
    "KMMMMMHYYYGGGGGGGHHHMMMMKKKK......................",
    ".KMMMMHGGGGGGHHHHMMMKKKK..........................",
    "..KMMMHGGGHHHMMMMKKK..............................",
    "...KKMHHHHMMMKKKK.................................",
    ".....KKMMMKKK.....................................",
    ".......KKK........................................"
  ] };
  const note = { x: 36, y: 0, rows: [
    "............K............",
    "...........KJKK..........",
    "..........KHGGJKK........",
    "..........KHYGGGJKK......",
    "..........KHYGGGGGJKK....",
    "..........KHYGGGGGGGJKK..",
    "..........KJYGGGGGGGGGJK.",
    ".........KHJYGGGGGGGGGJK.",
    ".........KHJYGGJJGGGGGJK.",
    ".........KHJYGGJHJGGGGGK.",
    ".........KHJYGGJHHHHGGGJK",
    ".........KHGYGGJKKKHHJGJK",
    ".........KHGYGGJK..KHHJJK",
    ".........KHGYGGJK...KHHJK",
    ".......KKKHGYGGJK....KHK.",
    ".....KKGGGGGGGGJK.....K..",
    "....KGYYYYYGGGGJK........",
    "...KGYFFYYYYGGGJK........",
    "..KGFFYYYYYGGGGJK........",
    ".KGYYYYYYYGGGGGJK........",
    "KHGGYYYYYGGGGGOK.........",
    "KHGGGGGGGGGGGOOK.........",
    "KHGGGGGGGGGGOOK..........",
    "KHOOGGGGGGOOOK...........",
    "KHHOOOOOOOOHK............",
    ".KHHHOOOHHKK.............",
    "..KKHHHKKK...............",
    "....KKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24;
    paint(jukebox);
    for(let j=0;j<13;j++){
      const u=(j-6)*Math.PI/12, light=(t+48-2*j)%48;
      const x=21+Math.round(14.5*Math.sin(u));
      const y=21-Math.round(14.5*Math.cos(u))+Math.floor((21-x)*.28);
      disc(light<25?"X":"Q",x,y,1);
      if(light<12)dot(x,y,"W");
    }
    for(let j=0;j<12;j++){
      const c=(t+j)%16<9?"n":"X";
      for(const x of [6,35]){
        const v=32+j+Math.floor((21-x)*.28);
        line(c,x,v,x+1,v);
      }
    }
    turn(note,46,19,Math.sin(2*a)*.15*180/Math.PI,-4,-Math.round(5*Math.abs(Math.sin(a))),true);
    return canvas;
  };
})();
return jukebox_iso;
},
function(){
const dashboard_iso = (() => {
  // アクセス分析　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", U: "#4db349", L: "#adec55",
    d: "#64ceff", n: "#bcf4ff"
  };
  const panel = { x: -6, y: -12, rows: [
    "..................................................K..........",
    "...............................................KKKBKK........",
    "............................................KKKBBBBCCKK......",
    "........................................KKKKBBBBCCCCCCCK.....",
    ".....................................KKKBBBBBCCCCCCCCCCBKK...",
    "..................................KKKBBBBCCCCCCCCCCCBBBABCK..",
    "...............................KKKBBBBCCCCCCCCCCCBBBAAACABBK.",
    "............................KKKBBBBCCCCCCCCCCBBBBAAACCCCCAABK",
    "........................KKKKBBBBCCCCCCCCCCBBBAAAACCCCCCWCCABK",
    ".....................KKKBBBBBCCCCCCCCCCBBBAAACCCCCCCWWWWCCABK",
    "..................KKKBBBBCCCCCCCCCCCBBBAAACCCCCCCWWWWWWWCCABK",
    "...............KKKBBBBCCCCCCCCCCCBBBAAACCCCCCWWWWWWWWWWWCCABK",
    "...........KKKKBBBBCCCCCCCCCCBBBBAAACCCCCCWWWWWWWWWWWWWWCCABK",
    "........KKKBBBBBCCCCCCCCCCBBBAAAACCCCCCWWWWWWWWWWWWWWWWWCCABK",
    ".....KKKBBBBSSSSSSCCCCCBBBAAACCCCCCCWWWWWWWWWWWWWWWWWWWWCCABK",
    "....KBBBBSSSSSSSSSSSBBBAAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCABK",
    "....KBSSSSSSSSSSBBBBAAACCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCWWCCABK",
    "...KBBSSSSSSSBBBAAAACCCCCCWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWCCABK",
    "..KBBSSSSSBBBAAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWCWWCWWWWWWWCCABK",
    ".KBBSSSSSSAAACCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWCCABK",
    ".KBSSSSSSBCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCABK",
    "KBBSSSSSBACCCWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCCABK",
    "KBSSSSSBACWWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWCCWWCCABK",
    "KBSSSSSACCWWWAWWWWWWWWWWWWWWWCWWCWWWWWWWWWWWWWWWWCWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWCWWCWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWCCWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWCWWCWWWWWWWWWWWWWWWWCWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWCWWCWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWCCWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWCWWCWWWWWWWWWWWWWWWWCWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWCWWCWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWCCWWWWWWWWWWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWCCWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWCWWCWWWWWWWWWWWWWWWWCWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWCWWWWWWWWWWWWWWWWCWWCWWWWWWWCCABK",
    "KBSSSSBACCWWWASWWWWWWWWWCCWWWWWWWWWWWWWWWWWWCWWWWSSSAWWWCCABK",
    "KBSSSSBACCWWWASWWWWWCCWWWWWWWWWWWWWWWWWWCCWWWSSSSAAAWWWWCCBK.",
    "KBSSSSBACCWWWASWCCWWWWWWWWWWWWWWWWWWCCWWWWSSSAAAAWWWWWWCCAK..",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWWWWWCWWWWWSSSAAAWWWWWWWCCCCABK..",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWWCWWCWWWSSSAAAWWWWWWWCCCCCCABK...",
    "KBSSSSBACCWWWASWWWWWWWWWWWWWCWWWWSSSAAAWWWWWWCCCCCCCAAABK....",
    "KBSSSSBACCWWWASWWWWWWWWWCCWWWSSSSAAAWWWWWWCCCCCCCAAABBBK.....",
    "KBSSSSBACCWWWASWWWWWCCWWWWSSSAAAAWWWWWWCCCCCCAAAABBBKKK......",
    "KBSSSSBACCWWWASWCCWWWWWSSSAAAWWWWWWWCCCCCCAAABBBBKKK.........",
    "KBSSSSBACCWWWASWWWWWSSSAAAWWWWWWWCCCCCCAAABBBKKKK............",
    "KBSSSSBACCWWWASWSSSSAAAWWWWWWCCCCCCCAAABBBKKK................",
    "KBSSSSBACCWWWASSAAAAWWWWWWCCCCCCCAAABBBKKK...................",
    "KBSSSSBACCWWWAAAWWWWWWWCCCCCCAAAABBBKKK......................",
    "KBSSSSBACCWWWWWWWWWWCCCCCCAAABBBBKKK.........................",
    "KBSSSSBACCWWWWWWCCCCCCCAAABBBKKKK............................",
    ".KSSSSBACCWWWCCCCCCCAAABBBKKK................................",
    "..KKSSBACCCCCCCCAAAABBBKKK...................................",
    "....KSBBACCCCAAABBBBKKK......................................",
    ".....KKSBAAAABBBKKKK.........................................",
    ".......KKBBBBKKK.............................................",
    ".........KKKK................................................"
  ] };
  const arrow = { x: 33, y: -3, rows: [
    ".............VV",
    "..........VVVLV",
    "........VVLLLUV",
    "......VVVLLLLUV",
    "...VVVLLLLLLUU.",
    ".VVLLLLLLLUUUU.",
    "VVVVLLLLLLUUUV.",
    ".VVVVUVULUUUUV.",
    "...VVVVVUUUUUV.",
    "....VVVVVUUUUV.",
    "......VVVVVUU..",
    ".......VVVVVU..",
    "........VVVVV..",
    ".........VVVV..",
    "..........VVV..",
    "...........V..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 20, 1, 1);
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
    const t = frame % 72;
    const k=(t+48)%72;
    paint(panel);
    const shift=x=>Math.floor((26-x)*.31);
    for(let i=0;i<3;i++){
      const x=12+11*i;
      const h=Math.round((9+5*i)*Math.min(1,Math.max(0,(k-i*7)/12),(72-k)/9));
      for(let j=0;j<h;j++){
        for(let l=0;l<8;l++){
          const y=36-j+shift(x+l);
          if(l===0)line("b",x-2,y-1,x,y);
          dot(x+l,y,l===0||l===7?"a":j===h-1?"n":l===2?"d":"c");
          if(j===h-1)line("d",x+l-2,y-1,x+l-1,y-1);
        }
      }
    }
    const reach=Math.round(34*Math.max(0,Math.min(1,(k-22)/22,(69-k)/6)));
    for(const r of [2,1]){
      for(let j=0;j<reach;j++){
        const y=j<10?22-j:j<17?12+(j-10)*.7:17-(j-17)*.55;
        disc(r===2?"V":"U",11+j,Math.round(y)+shift(11+j),r);
      }
    }
    if(reach>=32)paint(arrow);
    if(k>=44&&k<53)star(45,7+shift(45),2,"W");
    return canvas;
  };
})();
return dashboard_iso;
}
]);
