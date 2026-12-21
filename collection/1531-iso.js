window.pixelBatch("1531-iso",[
function(){
const pocketlighter_iso = (() => {
  // ライター　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#cf321a", M: "#7a1536", P: "#ff7f7d", G: "#ff8219",
    Y: "#fff66a", q: "#363047", c: "#198be8", n: "#bdffff",
    r: "#c51a3a"
  };
  const body = { x: -15, y: -20, rows: [
    ".......KKKKKKKKK..............",
    "....KKKqqqqqqqqqKKK...........",
    "...KqqqCCCCCCCCCqqqK..........",
    "..KqCCCCCBBBBBCCCCCqK.........",
    ".KqCCCBBDDDDDBBBBCCCqK........",
    "KqCCBBDDDDDDDDDBBBBCCqK.......",
    "KqCCBDDDDDDDDDDDBBBCCqK.......",
    "KqCCBBDDDDDDDDDBBBBCCqK.......",
    "KqSCCCBBDDDDDBBBBCCCDqK.......",
    "KqSAWWCCCCCCCCCCCCCBDqK.......",
    "KqSAWWACCCCCCCCCSBBBDqK.......",
    "KqSAWWAABBBAABBBSBBBDqK.......",
    "KqSAWWAABBBAABBBSBBBDqKK......",
    "KqSAWWAABBBAABBBSBBBDqDDKK....",
    "KqSAWWAAAAAAAASSSBBBDqDDDDKK..",
    "KqSAWWAADDDAADDDSBBBDqDDDDDDK.",
    "KqBAWWAADDDAADDDSBBBDqDDDDDDK.",
    "KqBBSAAADDDAADDDSBDDDqDDDDDDDK",
    ".KqBSSSSAAAAAASBBDDDqDDDDDBDDK",
    "..KqqSSSSSSSSSBBBDqqDDDDBBDDMK",
    "..KDDqqqSSSSSSBqqqBBBBBBDDDrMK",
    "..KMRDDDqqqqqqqDDDDDDDDDDrrrMK",
    "..KMRRWDDDDDDDDDDDDDDDDDrrrrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRWPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRPPPRRRRRRRRRRRRRRRrErrMK",
    "..KMRRRRRRRRRRRRRRRRRRRRErrrMK",
    "..KMRRRPRRRRRRRRRRRRRRRRErrrMK",
    "..KMrRRRPPRRRRRRRRRRRRRErrrMMK",
    "..KMMrRRRRPPPRRRRRRRRRRrrMMMK.",
    "...KMMMrRRRRRRRRRRRRRrrMMMMK..",
    "....KKMMMMMMMMMMMMMMMMMMMKK...",
    "......KKMMMMMMMMMMMMMMMMK.....",
    "........KKKKKKKKKKKKKKKK......"
  ] };
  const roller = { x: -7, y: -6, rows: [
    "......KKK......",
    "...KKKSASKKK...",
    "..KSCSSSSSSSK..",
    ".KSSSCBBBASSSK.",
    "..KSCBCCABSSK..",
    ".KSCBCCCDSBSDK.",
    "KSSSBADDASBDDDK",
    ".KSABDAASBBBDK.",
    "..KDABBBBBBDK..",
    ".KDDDSBBBBDDDK.",
    "..KDBDDDDDDDK..",
    "...KKKDDDKKK...",
    "......KKK......"
  ] };
  const push = { x: 3, y: -13, rows: [
    ".......KK.....",
    ".....KKBBKK...",
    "...KKBBBBBBKK.",
    ".KKBBBBBBBBBSK",
    "KSSAABBBBBSSBK",
    "KDDSSAABSSBBBK",
    "KDDDDSSAABBBBK",
    "KDDDDDBBBBBBqK",
    "KqqDDDBBBBqqqK",
    "KqqqqDBBqqqqK.",
    ".KKqqqqqqqKK..",
    "...KKqqqKK....",
    ".....KKK......"
  ] };
  const fire = { x: -11, y: -34, rows: [
    "......K......",
    ".....KEK.....",
    ".....KEEK....",
    "....KEGEK....",
    "....KEGEEK...",
    "....KEGGEK...",
    "....KEGGEK...",
    "...KEGGGEK...",
    "...KEGYGGK...",
    "..KEEGYYGEK..",
    "..KEGYYYGGEK.",
    ".KEEGYYYYGEK.",
    "KEEGYYYYYGGEK",
    "KEGGYYnYYGGEK",
    "KEGGYnnnYGGEK",
    "KEEYcnnncGEEK",
    "KEEcnnnnncEEK",
    ".KEccnnnccEK.",
    "..KccnnnccEK.",
    "...KccnccEK..",
    "....KcccKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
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
    const t = frame % 56;
    const down=pulse((t+18)%56,5,10,35,39);
    const heat=pulse((t+18)%56,8,12,34,40);
    paint(body);
    paint(push,0,Math.round(down*3));
    turn(roller,0,0,down*1.7*180/Math.PI,6,-14,true);
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4+down*1.7;
      const x=6+Math.round(5*Math.cos(a)),y=-14+Math.round(5*Math.sin(a));
      dot(x,y,i%2?"D":"S");
    }
    if(heat>0&&heat<=.25)disc("c",-5,-14,2,1);
    else if(heat>0){
      const wave=Math.sin(t*Math.PI/4);
      stretch(fire,-5,-14,.83+heat*.16,heat*(.71+.11*wave),Math.round(wave));
    }
    return canvas;
  };
})();
return pocketlighter_iso;
},
function(){
const funnel_iso = (() => {
  // じょうご　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#ffad24", Y: "#ffde61",
    O: "#e56013", H: "#8e3920", q: "#471724", T: "#f8972a",
    I: "#ffcf78", J: "#b2501e"
  };
  const cone = { x: -26, y: -27, rows: [
    "...................KKKKKKKKKKKKKKK.............................",
    "..............KKKKKGYYYYYYYYYYYGGGKKKKK........................",
    "...........KKKGYYYYYYYYYYYYYYYYYYYYYGGOKKK.....................",
    ".........KKGYYYYYYYYYYYYYYYYYYYYYYYYYYYYGOKK...................",
    ".......KKYYYYYWWYYYYYGGJJJJJJJGGGYYYYYYYYYGOKK.................",
    "......KYYYYYWWYYOOOJJJJJJJJJJJJJJJJJJGYYYYYYGOK................",
    "....KKYYYYWWYOOOJJJJJJJJJJJJJJJJJJJJJJJJGGYYYYGKK..............",
    "...KGYYYWWGOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJOGYYYGOK..KKKKK......",
    "..KGYYWWGOOJJJJJJJOOOOOOOOOOOOOOOOOJJJGJJJJJOGYYGOKKqqqqqKK....",
    "..KYYWYOOJJJJJOOOOOOOOOOOOOOOOOOOOOOOOOGGJJJJJGYYGqqOOOOOqqK...",
    ".KYYWYOJJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGGJJJJGYYOTTTTTTOOqK..",
    "KGYYWOJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOGJJJJGYGJYYYYTTOJqK.",
    "KYYWYJJJOOOOOOOOOOTTTTTTTTTTTTTTTTTOOOOOOOOOGJJJOYGOYKKKKKTOJqK",
    "KYYYOJJOOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOJJJGYOK.....KOJqK",
    "KYYYJJOOOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOJJGYOK.....KOJqK",
    "KYYYJJOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOJJGGOK.....KOJqK",
    "KGYYGJOOOOTTTTTTTTTTTGGOHHHHHOGGGGTTTTTTTTTOOOOJOGGOTKKKKKOJHqK",
    "KGYYYJOOOOTTTTTTTTGGGYOHqqqqqHOYGGGGGTTTTTTOOOOJGGGJTTTTOOJHHqK",
    "KOGYYYOOOOTTTTTTGGGGGOHqqqqqqqHOGGGGGGGTTTTOOOOOGGOJOOOJJJHHqK.",
    "KJOYYYYOOOTTTTTGGGGGYYOHqqqqqHOYYGGGGGGGTTTOOOOGGOJJHJHHHHHqK..",
    "KJJOYYYYOOTTTTTGGGGGGYYOHHHHHOYYGGGGGGGGTTTOJGYGOJJJJHHHHqqK...",
    ".KJOOGYYYGOTTTTGGGGGGYYYYYYYYYYYGGGGGGGGTTJOYYGOJJJKqqqqqKK....",
    "..KJOOGYYIIGOTTTGGGGGGGYYYYYYYGGGGGGGGGTJOYYGOOJJJHKKKKKK......",
    "...KJJOOGYYIIIIOTTGGGGGGGGGGGGGGGGGGGOOGYYGGOJJJJHK............",
    "....KJJOOOGGYYYIIIIIOOOGGGGGGGJOOOOGGYYYGOOJJJJJHK.............",
    ".....KJJJOOOOGGYYYYYIIIIGGGGGGGGGYYYYGOOJJJJJJJHK..............",
    "......KJJJJOOOOOOGGGGGGGGGGGGGGYYGOOOJJJJJJJJJHK...............",
    ".......KTJJJJJOOOOOJOOOOOOOOOOOJJJJJJJJJJJJJJHK................",
    ".......KHTGGJJJJJJOJJJJJJJJJJJJJJJOJJJJJJOOJHK.................",
    "........KHTGYYYJJJJJJJJJJJJJJJJJJJJJJJOOOOJHK..................",
    ".........KHTGYYYYGGJJJJJJJJJJJJJJJTTTOOOOJHK...................",
    "..........KHTGYYYYGGGGGTTTTTTTTTTTTTOOOOJHK....................",
    "...........KHTGYYYYGGGGTTTTTTTTTTTTTOOOJHHK....................",
    "............KHTGYYYGGGGTTTTTTTTTTTTOOOJHHK.....................",
    ".............KHTGYYYGGGTTTTTTTTTTTOOOJHHK......................",
    "..............KHTYYYGGGGTTTTTTTTTTOOJHHK.......................",
    "...............KHGYYYGGGTTTTTTTTTOOJHHK........................",
    "................KHGYYYGGTTTTTTTTTOJHHK.........................",
    "................KHHGYYGGTTTTTTTTOJHHK..........................",
    ".................KHHGGYGGTTTTTTTJHHK...........................",
    "..................KHHGGGGTTTTTTJHHK............................",
    "...................KHHOGGTTTTOJHHK.............................",
    "....................KHHHHOOOOHHHK..............................",
    "....................KOHHHHHHHHJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGYYTTTOOJHK..............................",
    "....................KOGJJJJJJJJHK..............................",
    "....................KJJJJJJJJJJHK..............................",
    "....................KJJGJJJJJJJJK..............................",
    ".....................KJJGGGGGJJK...............................",
    "......................KJJJJJJJK................................",
    ".......................KKKKKKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 38, 1, 1);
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
    const t = frame % 52;
    const light=t*Math.PI/26;
    const a=.08*Math.sin(light);
    turn(cone,0,1,a*180/Math.PI,0,0,true);
    const x=Math.round(18*Math.cos(light)),y=Math.round(-13+7*Math.sin(light));
    line("Y",x-1,y,x+1,y);
    dot(x,y-1,"W");
    return canvas;
  };
})();
return funnel_iso;
},
function(){
const teabag_iso = (() => {
  // ティーバッグ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", B: "#575677", S: "#818db3", A: "#acbfdf",
    C: "#deeeff", W: "#fffefa", O: "#cb905e", H: "#82462c",
    y: "#9c6243", V: "#124135", N: "#167341", U: "#43b746",
    L: "#b1ed58", T: "#deb489", F: "#fff1c0", I: "#ffd588",
    J: "#ac6841", z: "#9dffeb"
  };
  const bag = { x: -27, y: -25, rows: [
    "...........KKKK.........................",
    "..........KBBBBKKKKKKKK.................",
    ".........KBCWWSCCCCCCCSKKKK.............",
    "........KBCWWWSCBBBBBCSBBBBK............",
    "........KCWWWASCBBBBBCSWWWCBK...........",
    ".......KBWWWWWSSSSSSSSSWWWWCBK..........",
    "......KBWWWWIWSSSSSSSSSWWWWCBBK.........",
    ".....KBCWWWIWIWWWWWWWWWAWWWWCBK.........",
    "....KBCWWWIWWIWWWWWWWWWAWWWWCABK........",
    "...KBCWWIIWWWWIWWWWWWWWWAWWWWCABK.......",
    "...KCWWIWWWWWWIWWWWWWWWWWAWWWCABBK......",
    "..KBWWIWWWWWWWWIWWWWWWWWWWAWWWCABBK.....",
    ".KBWWIWWWWWWWWWWWWWWWWWWWWAWWWCCABBK....",
    "KBCCCCCCWWWWWWWWWWWWWWWWWWWAWWWCCABK....",
    "KBCFFFWCCCCCCCCCCWWWWWWWWWWWAWWCCAABK...",
    "KBCFFWWWWWWWWWWWWCCCCCCCCCCWWWWWCCAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABK..",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABBK.",
    "KBCFFWWWWWWWWWWWWWWWWWWWWWWWWFFFCSAABBK.",
    "KBCFFIIIWWWWWWWWWWWWWWWWWWWWWFFFCSAABBK.",
    "KBCFFIIIIIIIIIWWWWWWWWWWWWWWWFFFCSAABBK.",
    "KBCFFIIIIIIIIIIIIIIWWWWWWWWWWFFFCSAABBK.",
    "KBCFFIIIIIIIIIIIIIIIIIIIIWWWWFFFCSAABBK.",
    "KBCFFIIIIIIIIIIIIIIIIIIIIIIIWFFFCSAABBK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFFCSAABBK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFFCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFFCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIWFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABK.",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFIIIIIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCFFFFFFIIIIIIIIIIIIIIIIIIIIFFCCSAAABBK",
    "KCCTTTTFFFFFFFFFFIIIIIIIIIIIIFFCCSAASBBK",
    "KCCWWWWTTTTTTTFFFFFFFFFFFIIIIFFCCSASABBK",
    "KBBBBCCWWWWWWWTTTTTTFFFFFFFFFFFCCSSABBK.",
    ".KKKKBBBBBBCCCWWWWWWTTTTTTTFFFFCCSABBK..",
    ".....KKKKKKBBBBBBCCCWWWWWWWTTTTCCABBK...",
    "...........KKKKKKBBBBBBCCCCWWWWCCBBK....",
    ".................KKKKKKBBBBBBCCCCBK.....",
    ".......................KKKKKKBBBBK......",
    ".............................KKKK......."
  ] };
  const tea = { x: -22, y: -3, rows: [
    ".....O..................",
    "...OOOOO................",
    ".OOOOOOOO...............",
    "OOOOOOOOOOO....OOO......",
    "OOOIOOOOOOOOOOOOOOOO....",
    "OTTOOOOOOIOOOOOOOOOOO...",
    "OITTyJJOIOOOOOOOOIOOOOO.",
    "OIyHOOTOOOOTTOOJIOJOOOOO",
    "OIOOOyOHJJOOOTOOOOOJOJJO",
    "OIJOyJJOHOOOJOOOOOTOOOJJ",
    "OIJOOJOOOOOOyJJHOOOJOOTJ",
    "OIJJOOOOyyOyOOHOHOOOJOyy",
    "OIOOOOOOOOOTOOOyyOOOOyHO",
    "OIOTOOJOOOOOTHJOOOOOHHOH",
    "OIOTOJOOOOOOHJOOOTTHJOHO",
    "OIOTJOOOOOOOOOOOOOOTOOOO",
    "OIOTOOOOOOOOJOIOOOOOOTTT",
    "OIOTOOOOOTTJOOOITTOOIOTT",
    "OOTTIOJJOIIOOOOOOIIJOIOO",
    "OTTTOTOTOOOOOOTTOOJIOTIO",
    "OHHHHOTTOOOJOTJJOOOOIOOI",
    "OOOOOOTOOJJHOOOOOOJOJJJO",
    "OJJJJOOyOOJOOOyOJJHOOOJJ",
    "....OJJJJJJJOOOyOJOOOOOJ",
    "............JJJJJJJOOyOy",
    "...................JJJJO"
  ] };
  const tag = { x: -9, y: -5, rows: [
    "...KKKKKKKKKKKK...",
    "..KVVVVVVVVVVVVK..",
    ".KVVzzzzzzzzzzVVK.",
    "KVVLzzzzzzzzzzLVVK",
    "KVNLLLLVVVVVLLLNVK",
    "KVNLLLLVNNNVLLLNVK",
    "KVNLLLLVVVVVLLLNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVNUUUUUUUUUUUUNVK",
    "KVVNNNNNNNNNNNNVVK",
    ".KVVNNNNNNNNNNVVK.",
    "..KVVVVVVVVVVVVK..",
    "...KKKKKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 39, 1, 1);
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
    const t = frame % 54;
    const a=Math.sin(t*Math.PI/27),lag=Math.sin((t-7)*Math.PI/27);
    const dx=Math.round(-a),dy=Math.round(lag*2);
    turn(bag,-9,-20,.065*a*180/Math.PI,0,0,true);
    turn(tea,-9,-20,.085*a*180/Math.PI,0,Math.round(lag));
    for(const [w,c] of [[4,"K"],[2,"W"]]){
      stroke(-9,-22,2,-27,w,c);
      stroke(2,-27,12+dx,-24,w,c);
      stroke(12+dx,-24,17+dx,-13,w,c);
      stroke(17+dx,-13,23+dx,1+dy,w,c);
    }
    turn(tag,0,0,.13*lag*180/Math.PI,23+dx,1+dy,true);
    return canvas;
  };
})();
return teabag_iso;
},
function(){
const hardhat_iso = (() => {
  // 作業用ヘルメット　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", W: "#fffefb",
    G: "#ffbd0a", Y: "#ffdf4b", O: "#c56411", H: "#883b20",
    q: "#292438", T: "#e58a0f", F: "#fffbd0", I: "#fff191",
    J: "#ad531d"
  };
  const hat = { x: -30, y: -24, rows: [
    ".....................KKKKKKKKKKK..............................",
    "...................KKYYYYYYYYYYYKK............................",
    ".................KKYYYYFFFFFFFYYYYKK..........................",
    "...............KKYYYYFFYYYYYYYFFYYYYKK........................",
    "..............KYYYYFFYYGGGGGGGYYFFYYYYKK......................",
    ".............KGYYYYYYGGGGGGGGGGGYYFFYYYYK.....................",
    ".............KGYYYYGGGGOOOOOOOGGGGYYYYYYYK....................",
    "............KOGGGGGGGOOOOOOOOOOOGGGGYYYYYYK...................",
    "..........KKYYOGGGGOOIIIYYYYYYYOOOGGGGYYYYYK..................",
    ".........KYYYYOOOOOOIIIYIIIIIYYYYOOOGGGYYYYYK.................",
    "........KYYYYIIIOOIIIIIIYYYYYIIIYYYOOOGGYYYYYK................",
    ".......KYYYIIIIIIIIIIIIIYYYYYYYYIIYYYOOGGYYYYYK...............",
    "......KYYYIIIIWWWIIIIIIIIYYYYYYYYYIYYYOOGGYYYYGK..............",
    ".....KYYYYIIIWWWWIIIIIIIIYYYYYYYYYYIIYGOOGGYYYYGK.............",
    "....KYYYYIIIWWWWIIIIIIIIIYYYYYYYYYYYYIIGOOGYYYYGK.............",
    "....KYYYYIIWWWWWIIIIIIIIYYYYYYYYYYYYYYYIGOOGYYYGGK............",
    "...KYYYYIIIWWWWIIIIIIIIIYYYYYYYYYYYYYYYGIGOGYYYYGK............",
    "...KYYYYIIWWWWIIIIIIIIIYYYYYYYYYYYYYYYGGIGGOYYYYGOK...........",
    "..KYYYYYIIWWWIIIIIIIIIYYYYYYYYYYYYYYYYGGGIGOGYYYGGK...........",
    "..KYYYYYYIIIIIIIIIIIIYYYYYYYYYYYYYYYYYGGGIGOGYYYYGK...........",
    ".KYYYYYYYIIIIIIIIIIIYYYYYYYYYYYYYYYYYYGGGGIGOYYYYGOK..........",
    ".KYYYYYYYYIIIIIIIIYYYYYYYYYYYYYYYYYYYGGGGGIGOGYYYGGK..........",
    ".KYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGIOGYYYGGK..........",
    "KGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGOGGGGGOK.........",
    "KGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGOGGGGGOK.........",
    "KGYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGOOOGGGOK..........",
    "KGYYYYYYYYYYqqqYYYYYYYYYYYYYYYYYYYGGGGGGGGGGOOOOOOOK..........",
    "KGYYYYYYYYYYDDDOYqqqYYYYYYYYYYYYYGGGGGGGGGGOOOOTOJKK..........",
    "KTYYYYYYYYYYDDDOYDDDOYqqqYYYYYYYGGGGGGGGGGGOOOTTTTGGKK........",
    "KTTYYYYYYYYYYOOYYDDDOYDDDOYYYYYGGGGGGGGGGGOOOOTTTTGGGGKK......",
    "KTTTYYYYYYYYYYYYYYOOYYDDDOYYYGGGGGGGGGGGGGOOOGGGGGYGGGGGK.....",
    "KOTTTYYYYYYYYYYYYYYYYYYOOYYYGGGGGGGGGGGGGOOGGGYYYGGGYGGGGKK...",
    "KOOTTTTYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGOOGGGYYYYYYYGGYGGGGK..",
    "KOOOTGGTTYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGOGGGGYYYYYYYYYYGGYGGK..",
    "KHOOOTTGGTTTYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGYYYYYYYYYYYYYYGGGGK.",
    ".KHOOOOTTGGTTTTTYGGYYYYYGGGGGGGGGGGTGGGGGYYYYYYIIYYYYYYYYYGGK.",
    ".KHOTOOOOOTGGGGGGTTTTTTTTTTGGGGGGTTTGGGGYYYYYYYYYIIIYYYYYYGGGK",
    ".KDHOTTOOOOOOTTTTGGGGGGGGGGTTTTTTTTGGGGGGYYYYYYYFFFYIIIIIIIGJK",
    "..KDHHOTTOOOOOOOOOOTTTTTTTTTTTTTOOGGGGGGGGGYYYYYYYYFFFFFFYYGGK",
    "..KqDDHHOTTOOOOOOOOOOOOOOOOOOOOOOOOOOGGGGGGGGGGGYYYYYYYGGGGOOK",
    "...KqBBHHHOTTTTOOOOOOOOOOOHHHHHOOOOOOOOOOOOGGGGGGGGGGGGGGOOOHK",
    "....KqDBBDHHOOOTTTTTTTTTTOOOHHHHHHHHOOOOOOOOOOOOOOOOOOOOOOHHK.",
    ".....KKqDBBDDHHHHOOOOOOOOOOOOOOHHHHHHHHHHHHHOOOOOOOOOHHHHHHK..",
    ".......KKqDBBBBBDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    ".........KKqqDDDBBBBBDDDDDDDDDDDDDDDDDHHHHHHHHHHHHHHHHHKKK....",
    "...........KKKqqqDDDDDDDDDDDDDDDDDqqqqqKKKKKKKHHHKKKKKK.......",
    "..............KKKKKqqqqqqqqqqqqqqqKKKKK.......KKK.............",
    "...................KKKKKKKKKKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 50;
    const nod=pulse(t,3,14,19,28)-.22*pulse(t,28,31,32,36);
    turn(hat,-21,15,-.098*nod*180/Math.PI,0,0,true);
    if(t>=27&&t<44){
      const x=t-45,y=-13+Math.round((x+7)**2/17);
      shine(x,y,t<30||t>39?1:2,"F");
    }
    return canvas;
  };
})();
return hardhat_iso;
},
function(){
const foodcan_iso = (() => {
  // 缶詰　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", V: "#0d4837",
    N: "#0d7951", U: "#21b55d", L: "#75ea81", X: "#9bffa5"
  };
  const tin = { x: -30, y: -30, rows: [
    "......................KKKKKKKKKKKKKKKKK......................",
    "................KKKKKKAAAACCCCCCAAAAAAAKKKKKK................",
    ".............KKKAACCCWWWWWWWWWWWWWWWCCCCCAAAAKKK.............",
    "..........KKKACCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAAKKK..........",
    "........KKACCWWWWWWWWCCCAAAAAAAAAAAAAAACCCCWWCCCAAAKK........",
    ".......KACWWWWWWCCASSSSSSSSSSBBBBBBBBBBBBBAAACCCCCAASK.......",
    ".....KKCWWWWWCASSSSDDDDDDDDDDDDDDDDDDDDDDDBBBBAACCCCAAKK.....",
    "....KACWWWWASSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBAACCCASK....",
    "...KCWWWWASSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBAACCAAK...",
    "..KCWWWCSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBAACAAK..",
    ".KAWWWASDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBSACASK.",
    ".KCWWASDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBSAAAK.",
    "KAWWCSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBAAASK",
    "KAWWADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAASK",
    "KCWWADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAASK",
    "KAWWADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAASK",
    "KACWCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAASK",
    "KSCWWADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAAABK",
    "KSACWCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAAABDK",
    "KBSACWCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDAAAASBDK",
    "KBSSACCCCADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAAAASBDDK",
    ".KBSSAACWWAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSAAAASBBDDK.",
    ".KBBSSSAACWWWAADDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSAAAAASBBDDDK.",
    "..KBBAASSAACCWWWWAADDDDDDDDDDDDDDDDDDDDDDDSSAAAAAAASBBBBDDK..",
    "..KUBBSASSSAAAACCWWWWWAAASSSSSSSSSSSSSAAAAAAAAAASSBBBBDDDVK..",
    "..KUUBSSAASSSSAAAAAAACWWWWWWWWWWWWWWWAAAAAAAASSBBBBBBDDDVVK..",
    "..KUUUUSSSAAASSSSSAAAAAAAAAAAAAAAAAAAAAASSSBBBBBSBBDDDNNVVK..",
    "..KUUUUUSSSSSAAASSSSSSSSSSSSSSSSSSSSSBBBBBBBBSSSBDDDDLNNVVK..",
    "..KUUUUUUUSSSSSSSAAAAASSSSSSSBBBBBBBBBBASSSSBBBBBDDNNLNNVVK..",
    "..KUUUUUUUUXXSSSSSSSSSAAAAAAAAAAAAAAAAABBBBBBBBBUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLSSSSSSSSSSSSSSSSSSSSSSBBBBBUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUSSSSSSSSSSSSSSSSSUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    "..KUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVK..",
    ".KWUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVWK.",
    ".KWUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVWK.",
    "KWAUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVAWK",
    "KWCUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVCWK",
    "KACUUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVCAK",
    "KACNUUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVCAK",
    "KACNNUUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNNVVCAK",
    "KACCNNUUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLNVVCCAK",
    "KAACCNNUUUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNNLVVCCAAK",
    "KBACCCNNNUUXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNNVVVCWCABK",
    "KBAWCCCNNNNXXXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVVVCWCAADK",
    ".KBAWWCCCNNNNXXLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUNVVVCWWCAABK.",
    ".KSBAAWWCCCNNNNNLLLLLUUUUUUUUUUUUUUUUUUUUUUUUNNNNVCWWCCAABDK.",
    "..KSBBAAWWWCCNNNNNNNNUUUUUUUUUUUUUUUUUUUNNNNNNNNCWWCCAABBDK..",
    "...KSBBAAACWWWWCNNNNNNNNNNNNNNNNNNNNNNNNNNNNNCWWWCCAAABBDK...",
    "....KSSBBAAACCCWWWCCCNNNNNNNNNNNNNNNNNNNCCCCWWCCCAAABBDDK....",
    ".....KKSSBBAAAACCCWWWWCCCCCCCCCCCCCCCCCCCCWWCCAAAABBDDKK.....",
    ".......KSSSBBBAAAACCCCWWWCCCCCCCCCCCCCCCCCCAAAABBBDDDK.......",
    "........KKSSSSBBBBAAAAAAACCCCCCCCCCCAAAAAAABBBBBBBDKK........",
    "..........KKKSAAABBBBBBBAAAAAAAAAAAAABBBBBBBBBBBKKK..........",
    ".............KKKAAAAAAAABBBBBBBBBBBBBSSSSSSBBKKK.............",
    "................KKKKKKAAAAAAAAASSSSSSSSKKKKKK................",
    "......................KKKKKKKKKKKKKKKKK......................"
  ] };
  const lid = { x: -25, y: -27, rows: [
    "...................AAAAAAAAAAAAA...................",
    ".............AAAAAAAAAAAAAAAAAAAAAAAAA.............",
    "..........AAAAAAAAABBBBBBBBBBBBBAAAAAAAAA..........",
    ".......AAAAAAABBWWWWWWWWCCCCCCCCCCBBBAAAAAAA.......",
    ".....AAAAAABBWWWCCCSSSSSSSSSSSSSCCCCCCBBAAAAAA.....",
    "....AAAABWWWWCCSSSSSSSSSSSSSSSSSSSSSCCCCCBBAAAA....",
    "...AAAAWWCCCSSSSSSAAAAAAAAAAAAAAASSSSSSCCCCBAAAA...",
    "..AAABBCCCSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSCCCBBAAA..",
    ".AAAABCCCSSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSCCCBAAAA.",
    ".AAABCCCSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSCCCBAAA.",
    "BAAABCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASCCCBAAAB",
    "BAAABCCCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASCCCBAAAB",
    "BAAAABCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCBAAAAB",
    ".BAAABBCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCBBAAAB.",
    ".BBAAAABCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCBAAAABB.",
    "..BBAAAABBCCCCAAAAAAAAAAAAAAAAAAAAAAACCCCBBAAAABB..",
    "...BBAAAAAABBCCCCCAAAAAAAAAAAAAAACCCCCBBAAAAAABB...",
    "....BBBAAAAAAABBBCCCCCCCCCCCCCCCCCBBBAAAAAAABBB....",
    "......BBBBAAAAAAAAABBBBBBBBBBBBBAAAAAAAAABBBB......",
    ".........BBBBAAAAAAAAAAAAAAAAAAAAAAAAABBBB.........",
    "............BBBBBBBAAAAAAAAAAAAABBBBBBB............",
    ".................BBBBBBBBBBBBBBBBB................."
  ] };
  const ringPull = { x: -9, y: -15, rows: [
    ".......KKKKK.......",
    "....KKKAAAAAKKK....",
    "...KACCCCCCCAASK...",
    "..KCCCWWWWWWCCASK..",
    ".KACWWWWWWWWWCCASK.",
    ".KCWWWCABBBACCCASK.",
    "KACWWCSBKKKBBACCASK",
    "KCWWCSKK...KKBACASK",
    "KCCWCK.......KACASK",
    "KACWCK.......KACASK",
    "KACWWAKK...KKSCASBK",
    "KSACCCASKKKSACAASBK",
    ".KSACCCCCCCCCAASBK.",
    ".KSSAAAWWWWCASSBBK.",
    "..KSSDCWWCCASDBBK..",
    "...KSDDAAAASDDBK...",
    "....KDDDDDDDDDK....",
    ".....KKDDDDDKK.....",
    ".......KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const t = frame % 54;
    const lift=pulse(t,7,20,25,39);
    const flip=pulse(t,3,14,28,44);
    paint(tin);
    stretch(lid,0,-26,1,1-.46*lift);
    stretch(ringPull,0,0,1,.62+.41*flip,0,-13-Math.round(3*lift));
    return canvas;
  };
})();
return foodcan_iso;
},
function(){
const sprayer_iso = (() => {
  // 霧吹き　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", b: "#1552af", a: "#15295e",
    c: "#148cef", Z: "#008c9a", X: "#1adac3", d: "#4dcfff",
    z: "#9effe4", n: "#a6f2ff", Q: "#104a64"
  };
  const container = { x: -26, y: -29, rows: [
    "............KKKKKK............................",
    "..........KKaaaaaaKKKKKKK.....................",
    "........KKadddddddddaaaaaKKK..................",
    "......KKaadnnnnnnnnddddbaaaaKK................",
    ".....KaanWWWWWWddddnnndddbbbbaKKK..KKK........",
    ".....KabddddddddddddddnnddddbbbaaKKaaaKK......",
    ".....KaddddddddddddddddddddddddbbaacccaaKK....",
    "....KabcccccccccdddddddddddddddaacccccccaaKK..",
    "....KaccccccccccccccddddddddddaddcccccccccaaK.",
    "....KbccccccccccccccccccddddddaabnncccccccndaK",
    "....KcccccccccccccccccccccccddaabbbnncccnnbbaK",
    "...KbbbbccccccccccccccccccccccaabbbbbnnnaaabaK",
    "...KaaabbbbbbbccccccccccccccccaabbbbbbcaaadaaK",
    "....KKaaaaabbbbbbbbcccccccccccaabbbbbbcaadddaK",
    "......KKKKaaabbbbbbbbbccccccccaaabbbbbcaadWdaK",
    "..........KKabbbbbbbbbbbbbccbaaaaaabbbcaadddaK",
    "............KabbbbbbbbbbbbbaaaaaaaaaabcaaadaaK",
    "...........KaabbbbbbbbbbbaaaaaKKKaaaaaaaaaaaK.",
    "..........KadabbbbbbbbbaaaaadaK..KKaaaaaaaaK..",
    ".........KacccaaaaaaaaaaaaccccaK...KKaaaKKK...",
    ".........KaccnaaaaaaaaaacccccaaK.....KKK......",
    ".........KacccnnccccccccccccaaaK..............",
    ".........KacccccnnnccccccccbaaaK..............",
    ".........KabcbcccccnnnccccbbaaaK..............",
    ".........KabbcbbccccccccccbbaaaK..............",
    "..........KabcccbbbbbbbbbbbaaaK...............",
    "..........KBaccccccccccbbbaaaBK...............",
    "..........KBBacccccccccbbbaaABK...............",
    "..........KBAnaaaaaaaaaaaaaAABK...............",
    "..........KBAnWnnnnSCSnnnnnAABK...............",
    "..........KBAnWnnnnSCSnnnnnAABK...............",
    "..........KBACnnnnnSCSnnnnnAABK...............",
    ".........KBBnCnnnnnSCSnnnnnAABBK..............",
    "........KBBACnnnnnnSCSnnnnnnAABBK.............",
    "........KBACnnnnnnnSCSnnnnnnnAABK.............",
    ".......KBBCnnnnnnnnSCSnnnnnnCAABBK............",
    "......KBBACnnnnnnnnSCSnnnnnnnCAABBK...........",
    ".....KBBAWnnnnnnnnnSCSnnnnnnnnCAABBK..........",
    "....KBBAWWWnnnnnnnnSCSnnnnnnnnnCAABBK.........",
    "....KBAAWWWnnnnnnnnSCSnnnnnnnnnCAAABBK........",
    "...KBBAWWWnnnnzzzzzSCSzzzzzzznnnCAABBK........",
    "...KBAAWWWzzzzXXXXXSCSXXXXXXXzzzzCAABBK.......",
    "..KBAAWWWzXXXXXXXXXSCSXXXXXXXXXXXzCzABBK......",
    "..KBAAWWWXXXXXXXXXXSCSXXXXXXXXXXXXCzzBBK......",
    ".KBBAWWWXXXXXXXXXXSSCSXXXXXXXXXXXXXCzzBBK.....",
    ".KBAzWWWXXXXXXXXXXSCSSXXXXXXXXXXXXXCzzzBK.....",
    ".KBAXWWWXXXXXXXXXXSCSXXXXXXXXXXXXXXCzzXBK.....",
    ".KBAXWWWXXXXXXXXXXSCSXXXXXXXXXXXXXXzCXXBBK....",
    ".KBAXWWWzzXXXXXXXXSCSXXXXXXXXXXXXzzXCXQBBK....",
    "KBBAXWWWXXzzzzXXXXSCSXXXXXXXXzzWzXXXXQQBBK....",
    "KBBAXWWWXXXXXXXzzSSCSzzzzzzzXXWWWXXXZQQBBK....",
    "KBAAXXWXXzXXXXXXXSCSSXXXXXXXXXXWXZZZZQQBBK....",
    "KBAAZXXXXXzXXXXXXSCSXXXXXXXXXXXXXZZZZQQBBK....",
    "KBAAZZXXXXzXXXXXXSCSXXXXXXXXXXXXXZZZZQQBBK....",
    ".KBAAZZXXXXzzXXXXSSSXXXXXXXXXXXXXZZZQQBBBK....",
    ".KBBCAZXXXXXXzzzzXXXXXXXXXXXXXXXXQQQQABBK.....",
    "..KBACCXXXXXXXXXXzzzXXXXXXXXXZZZQQQQAABK......",
    "..KBBAACCAXXXXXXXXXXXXXXXXXZZZZZQAAAABBK......",
    "...KKBAAACCCCAXXXXXXXXXXXXXZZAAAAAABBBK.......",
    ".....KKBAAAAACCCAAAAAAAAAAAAAAAAABBBBK........",
    ".......KKBBAAAAAAAAAAAAAAAAABBBBBBBKK.........",
    ".........KKBBBBAAAAABBBBBBBBBBBKKKK...........",
    "...........KKKKKKKKBBBBBBBBKKKK...............",
    "...................KKKKKKKK..................."
  ] };
  const trigger = { x: 0, y: -16, rows: [
    "......K........",
    "....KKQK.......",
    "..KKQQQK.......",
    ".KQQQZZQK......",
    "KQZZZZZQK......",
    "KQZXZZZQK......",
    ".KQZzZZZK......",
    ".KQZXzZZQK.....",
    "..KQZzZZQK.....",
    "..KQZXZZQQK....",
    "...KQZXZZQK....",
    "...KQQXZZQQK...",
    "....KQZXZZQQK..",
    ".....KQZXZQQK..",
    ".....KQQZXZQQK.",
    "......KQQZZQQK.",
    ".......KQQQZQQK",
    "........KQQQQQK",
    ".........KKQQK.",
    "...........KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 37, 1, 1);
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
    const squeeze=pulse(t,6,14,18,28);
    paint(container);
    turn(trigger,4,-12,.46*squeeze*180/Math.PI,0,0,true);
    for(let x=-18;x<=7;x++){
      const y=16+Math.round(Math.cos((x+t)/4)*(1+squeeze));
      if(x>=-7&&x<=-5)continue;
      for(let h=14;h<=18;h++)dot(x,h,h<y?"n":h===y?"z":"X");
    }
    // 引き金に合わせ、ノズルから七粒の水が順に広がる
    for(let i=0;i<7;i++){
      const age=t-10-i;
      if(age<0||age>8)continue;
      const x=21+Math.round(1.96*age);
      const y=-14+Math.round(.32*age+((i*5)%7-3)*(.55+age/4.6));
      disc("c",x,y,age<6?1:0);
      dot(x,y,"n");
    }
    return canvas;
  };
})();
return sprayer_iso;
},
function(){
const bathroomscale_iso = (() => {
  // 体重計　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", R: "#f33743", E: "#bd1734",
    P: "#ff8980", Z: "#008c9a", X: "#1adac3", z: "#9effe4",
    Q: "#104a64"
  };
  const base = { x: -31, y: -22, rows: [
    ".........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    "........KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK........",
    "......KKCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK......",
    ".....KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKK....",
    "....KCCWWWWWWWWWWWWWWWWWBBBBBBBBBBBBBBBWWWWWWWWWWWWWWWWWCCDK...",
    "....KCCWWWWWWWWWWWWWWWBBBAAAAAAAAAAAAABBBWWWWWWWWWWWWWWWCCDK...",
    "...KCCWWWWWWWWWWWWWWBBAAAAWWBWWBWWBWWAAABBBWWWWWWWWWWWWWWCCDK..",
    "...KCCWWWWWWWWWWWWWBBAAWWBWWBWWBWWBWWBWWAABBWWWWWWWWWWWWWCCDK..",
    "...KCCWWWWWWWWWWWWBBAAWWWWBWWWWBWWWWWBWWWWABBWWWWWWWWWWWWCCDK..",
    "...KCWWWWWWWWWWWWBBAAWWBWWBWWWWWWWWWBWWBWWWABBWWWWWWWWWWWCCDK..",
    "..KCCWWWWWWWWWWWBBAAWWWBWWWWWWWWWWWWWWWBWWWAABBWWWWWWWWWWWCCDK.",
    "..KCCWWWWWWWWWWWWBBWWBWWWWWWWWWWWWWWWWWWWBWWBBWWWWWWWWWCWWCCDK.",
    "..KCCWWWWWWWWWWWWBBAWWBWWWWWWWWWWWWWWWWWBWWABBWWWWWWWWWCWWCCDK.",
    "..KCWAWWWWWWWWWWWWBBWWWWWWWWWWWWWWWWWWWWWWWBBWWWWWWWWWWCWWCCDK.",
    ".KCCWAWWWWWWWWWWWWBBAWWWWWWWWWWWWWWWWWWWWWABBWWWWWWWWWWWCWWCCDK",
    ".KCCWAWWWWWWWWWWWWWBBAWWWWWWWWWWWWWWWWWWWABBWWWWWWWWWWWWCWWCCDK",
    ".KCWAWWWWWWWZZZZZWWWBAAWWWWWWWWWWWWWWWWWAABWWWZZZZZWWWWWCWWCCDK",
    ".KCWAWWWWWZZzzzzzZZWBBAWWWWWWWWWWWWWWWWWABBWZZzzzzzZZWWWCWWCCDK",
    "KCCWAWWWWZZzXXXXXXZZWBAAWWWWWWWWWWWWWWWAABWZZXXXXXXzZZWWCWWWCCK",
    "KCWWAWWWWZzXXXXXXXXZWBBAAAAAAAAAAAAAAAAABBWZXXXXXXXXzZWWCWWWCCK",
    "KCWAWWWWZXXXXXXXXXXXZWBBBBBBBBBBBBBBBBBBBWZXXXXXXXXXXXZWWCWWCCK",
    "KCWAWWWWZXZZZZZZZZZZZWWWWWWWWWWWWWWWWWWWWWZZZZZZZZZZZXZWWCWWCCK",
    "KCWAWWWWZXXzzzzzzzzXZWWWWWWWWWWWWWWWWWWWWWZXzzzzzzzzXXZWWCWWCCK",
    "KCWAWWWWZXXXXXXXXXXXZWWWWWWWWWWWWWWWWWWWWWZXXXXXXXXXXXZWWCWWCCK",
    "KAWAWWWWZXZZZZZZZZZZZWWWWWWWWWWWWWWWWWWWWWZZZZZZZZZZZXZWWCWWCCK",
    "KAWAWWWWZXXzzzzzzzzXZWWWWWWWWWWWWWWWWWWWWWZXzzzzzzzzXXZWWCWWCCK",
    "KAWAWWWWZXXXXXXXXXXXZWWWWWWWWWWWWWWWWWWWWWZXXXXXXXXXXXZWWCWWCCK",
    "KACAWWWWZXZZZZZZZZZZZWWWWWWWWWWWWWWWWWWWWWZZZZZZZZZZZXZWWCWWCCK",
    "KACAWWWWZXXzzzzzzzzXZWWWWWWWWWWWWWWWWWWWWWZXzzzzzzzzXXZWWCWWCAK",
    "KACAWWWWZXXXXXXXXXXXZWWWWWWWWWWWWWWWWWWWWWZXXXXXXXXXXXZWWCWWCAK",
    "KACAWWWWQZZZZZZZZZZZQWWWWWWWWWWWWWWWWWWWWWQZZZZZZZZZZZQWWCWWCAK",
    "KACAWWWWQZZzzzzzzzzZQWWWWWWWWWWWWWWWWWWWWWQZzzzzzzzzZZQWWCWWCAK",
    "KACWWWWWWQZZXXXXXZZQWWWWWWWWWWWWWWWWWWWWWWWQZZXXXXXZZQWWWCWWCAK",
    "KAAWWWWWWQQQZZZZZQQQWWWWWWWWWWWWWWWWWWWWWWWQQQZZZZZQQQWWWWWWCAK",
    "KAAWWWWWWWQQQQQQQQQWWWWWWWWWWWWWWWWWWWWWWWWWQQQQQQQQQWWWWWWWCAK",
    "KAACWWWWWWWWQQQQQWWWWWWWWWWWWWWWWWWWWWWWWWWWWWQQQQQWWWWWWWWCCAK",
    "KAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAK",
    "KDACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAADK",
    "KDAACCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAADK",
    "KDBAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAADDK",
    "KDBAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAADK.",
    "KDBBACCAWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAAACCCCAAAAAADDK.",
    "KDDBBBACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAABDDK..",
    ".KDDDBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDDK...",
    "..KDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDK...",
    "...KDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDK....",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........."
  ] };
  const axle = { x: -3, y: -8, rows: [
    ".KKKKK.",
    "KPPPRRK",
    "KRPRRRK",
    "KRRRREK",
    ".KKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 36, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const press=pulse(t,4,15,25,36),y=Math.round(press*2);
    paint(base,0,y);
    const a=-.76+1.32*press+.23*pulse(t,13,16,17,22);
    const x=Math.round(10*Math.sin(a)),v=y-6-Math.round(9*Math.cos(a));
    stroke(0,-6+y,x,v,2,"E");
    stroke(0,-6+y,x,v,1,"R");
    paint(axle,0,y);
    return canvas;
  };
})();
return bathroomscale_iso;
},
function(){
const plunger_iso = (() => {
  // ラバーカップ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", R: "#d93144", E: "#ba1e39",
    M: "#861736", P: "#f87f86", G: "#ffbf2f", O: "#cd702f",
    H: "#7e3823", I: "#ffd588", J: "#ab4e27", r: "#f0474d"
  };
  const shaft = { x: -5, y: -30, rows: [
    "...KKKKK...",
    ".KKIIIIIKK.",
    "KIIWWWIIIIK",
    "KIIIIIIIIIK",
    "KGIIIIIIIGK",
    "KOOIIIIIJHK",
    "KOOOOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOIOOOJJHK",
    "KOOOOOOJJHK",
    "KOOOOOJOJHK",
    "KOOOOOJOJHK",
    "KOOOOOJOJHK",
    "KOOOOOJOJHK",
    "KOGGGGGOJHK",
    "KOGGGGGOJHK",
    "KJOGGGGOHHK",
    "KJOOOOOJHHK",
    ".KKOOOOJKK.",
    "...KKKKK..."
  ] };
  const cup = { x: -22, y: -7, rows: [
    "..................KKKKKKKKK..................",
    "...............KKKRPPPPPRRRKKK...............",
    "..............KRPPPWWWWWPPPRRRK..............",
    ".............KRPWWWPPPPPPPPPRRRK.............",
    ".............KRRPPPPPPPPPPPRRRRK.............",
    ".............KRRPPRPPPPPRRRRRRRK.............",
    ".............KRRPPRRRRRRRRRRRRMK.............",
    "............KKRrPPRRRRRRRRRREEMKK............",
    "...........KrrRrPPrrrrrrrRRREEMRRK...........",
    ".........KKrrPRrrrrrrrrrrRRREEMrRRKK.........",
    "........KrrPPMERrrrrrrrrrRRREMMMrRREK........",
    ".......KrrPPPPERRRrrrrrrrRREMMMrrrRREK.......",
    "......KrrPPPPPMMRRRRRRRRREEEMMMrrrRREEK......",
    ".....KrrrPPWWPPPMMRRRRRRREEMMrrrrrRRREEK.....",
    ".....KrrrPWWWPPPPPPMMMMMMMrrrrrrrrRRREEK.....",
    "....KrrrPWWWPPPPPPPPPrrrrrrrrrrrrrRRREEEK....",
    "....KrrPWWWPPPPPPPPPrrrrrrrrrrrrrrRRREEEK....",
    "...KrrrPWWPPPPPPPPPrrrrrrrrrrrrrrRRRREEEMK...",
    "...KrrrPPPPPPPPPrrrrrrrrrrrrrrrrrRRREEEEEK...",
    "...KrrrPPPPrrrrrrrrrrrrrrrrrrrrrRRRREEEEEK...",
    "...KrrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRREEEEMK...",
    "..KRrrrrrrrrrrrrrrrrrrrrrrrrrrRRRRREEEEEMRK..",
    ".KRMrrrrrrrrrrrrrrrrrrrrrrrrrRRRRREEEEEEMMRK.",
    "KRRMRrrrrrrrrrrrrrrrrrrrrrrrRRRRREEEEEEMMMRRK",
    "KRRMMrrrrrrrrrrrrrrrrrrrrrrRRRRREEEEEEEMMMRRK",
    "KRRMMMrrrrrrrrrrrrrrrrrrrRRRRRREEEEEEEMMMMRRK",
    "KRRMMMMMrrrrrrrrrrrrrrrRRRRRREEEEEEEEMMMMMRRK",
    "KRRRMMMMMMMrrrrrrrrrRRRRRRRREEEEEEMMMMMMMRRRK",
    "KRRPPRMMMMMMMMRRRRRRRRRRRRREEEEMMMMMMMMRRRRMK",
    "KERRRPPRMMMMMMMMMMMMMMMMMMMMMMMMMMMMMRRRRRMMK",
    "KERRPRRPPRRMMMMMMMMMMMMMMMMMMMMMMMRRRRRREMMMK",
    ".KEREERRRPPPPPRRMMMMMMMMMMMMMRRRRRRRRRREEMMK.",
    ".KEEEPEEERRRRRPPPPPPPPPPPPPRRRRRRRRREEEEMMMK.",
    "..KEERRPPEEEPRRRRRRRRRRRRRRRRRRREEEREEMMMMK..",
    "...KKRRRRPPPEEEEEEPPPPPPPPEEEEEERRRRMMMMKK...",
    ".....KKRRRRRRPPPPPEEEEEEEEPPPRRREEEEMMKK.....",
    ".......KKRRRRRRRRRRRRRRRRRRRREEEEEEEKK.......",
    ".........KKKKRRRRRRRRRRRRRRRREEEKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const t = frame % 48;
    const push=pulse(t,3,14,17,23)-.23*pulse(t,22,25,26,32);
    paint(shaft,0,Math.round(push*10));
    stretch(cup,0,29,1+.19*push,1-.36*push);
    return canvas;
  };
})();
return plunger_iso;
},
function(){
const cottonswab_iso = (() => {
  // 綿棒　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#829abf", A: "#afc6e8",
    C: "#dbeaff", W: "#ffffff", n: "#a6f2ff"
  };
  const rod = { x: -22, y: -17, rows: [
    "........................................KKK..",
    "......................................KKnAAK.",
    ".....................................KnnnnABK",
    "....................................KnnnnAABK",
    "..................................KKnnnnAABBK",
    ".................................KnWnnAABBBK.",
    "................................KnWnnAABBBK..",
    "..............................KKWWnnAABBKK...",
    ".............................KnWnnAABBBK.....",
    "............................KnWnnAABBBK......",
    "..........................KKWWnnAABBKK.......",
    ".........................KnWnnAABBBK.........",
    "........................KnWnnAABBBK..........",
    "......................KKWWnnAABBKK...........",
    ".....................KnWnnAABBBK.............",
    "...................KKnWnnAABBBK..............",
    "..................KnWWnnAABBKK...............",
    ".................KnWnnAABBBK.................",
    "...............KKnWnnAABBBK..................",
    "..............KnWWnAABBBKK...................",
    ".............KnWnnAABBBK.....................",
    "...........KKnWnnAABBKK......................",
    "..........KnWWnAABBBK........................",
    ".........KnWnnAABBBK.........................",
    ".......KKnWnnAABBKK..........................",
    "......KnWWnAABBBK............................",
    ".....KnWnnAABBBK.............................",
    "...KKnWnnAABBKK..............................",
    "..KnWWnAABBBK................................",
    ".KnWnnAABBBK.................................",
    "KnnnnAABBKK..................................",
    "KBnAABBBK....................................",
    "KBBBBBBK.....................................",
    ".KBBBKK......................................",
    "..KKK........................................"
  ] };
  const swab = { x: 6, y: -26, rows: [
    "...............KKKKKKK.....",
    "............KKKCWWWWWCKKK..",
    "..........KKCWWWWWWWWWCCAK.",
    ".........KCWWWWWWWWWWWWCAAK",
    "........KWWWWWWWWWWWWWWCCAK",
    ".......KWWWWWWWCWWWWWWWCCAK",
    "......KWWWWWWWWWCWWWWWCCCAK",
    ".....KWWWWWWWWWWWCWWWWCCCAK",
    "....KWWWWWWWWWWWWWCWWCCCAAK",
    "...KWWWWWWWWWWWWWWCWWCCCAAK",
    "...KWWWWWWWWWWWWWWWWCCCAAK.",
    "..KWWWWWWWWWWWWWWWWCCCCAAK.",
    ".KCWWWWWWWWWWWWWWWCCCCAAK..",
    ".KCCWCWWWWWWWWWWWCACCAAAK..",
    ".KCWWCWWWWWWWWWWCACCAAAK...",
    "KCWCCCCWWWWWWWCCACCAAAK....",
    "KCCCCCCCWWWWCCCACCAAAK.....",
    "KCCCCCCCCCCCCAACCAASK......",
    "KSCCCCCCCCCAACCAAASK.......",
    ".KCCCCCCCAACAAAASSK........",
    ".KSCCCCCCCAAAASSKK.........",
    "..KCCCCCCAASSSKK...........",
    "...KKCCCSSSKKK.............",
    ".....KKKKKK................"
  ] };
  const lower = { x: -32, y: 3, rows: [
    "...............KKKKKKKK....",
    "............KKKAWWCCAAAK...",
    "..........KKAWWWWWWWCCAAK..",
    ".........KWWWWWWWAWWWCCAAK.",
    ".......KKWWWWWWCWWAAWCCAAK.",
    "......KWWWWWWWWWCWWWAACAAK.",
    ".....KWWWWWWWWWWWCWWWAWAASK",
    "....KWWWWWWWWWWWWWCWWCAWAK.",
    "...KWWWWWWWWWWWWWWCWCCAWSK.",
    "...KWWWWWWWWWWWWWWWCACWASK.",
    "..KWWWWWWWWWWWWWWWAACCWSSK.",
    ".KWWWWWWWWWWWWWWCACCCAASK..",
    ".KWWWWWCCCCCWWWCACCCAASSK..",
    ".KWWCCCWWWWWWWCACCCAASSK...",
    ".KWWWWWWWWWWCCCCCCAASSK....",
    ".KWWWWWWWWCCWCCCCAASSK.....",
    "KSCWWWWWCCCCCCCCAASSK......",
    ".KCCCWWCCCCCCCAASSSK.......",
    ".KSCCCCCCCCCAAASSSK........",
    ".KSSACCCCAAASSSSKK.........",
    "..KSSSSSSSSSSSKK...........",
    "...KKSSSSSSKKK.............",
    ".....KKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
    const t = frame % 46;
    const pressure=pulse(t,6,17,20,31),bow=Math.round(pressure*2);
    bend(rod,(_,y)=>pressure*2.5*Math.max(0,1-Math.abs(y)/12));
    paint(lower);
    stretch(swab,7,-6,1-.1*pressure,1-.16*pressure,-bow,bow);
    return canvas;
  };
})();
return cottonswab_iso;
},
function(){
const electricshaver_iso = (() => {
  // 電気シェーバー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#1552af",
    a: "#15295e", c: "#148cef", Z: "#008c9a", X: "#1adac3",
    d: "#4dcfff", n: "#a6f2ff"
  };
  const grip = { x: -18, y: -16, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDK",
    "KDBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaBBDDK",
    "KDDBBBaBBBBBBBBBBBBBBBBBBBBBBaaaBBDDK",
    "KDDBBBaBBBBBBBBBBBBBBBBBBBBBBaaaBBDDK",
    "KDSSBBBBBBBBBBBBBBBBBBBBBBBBBaaBBBDDK",
    ".KSSSSSBBBBBBBBBBBBBBBBBBBBBaaaBBBDK.",
    ".KDSSSSaBBBBBBBBBBBBBBBBBBBBaaaBBDDK.",
    ".KDASSSaBBBBBBBBBBBBBBBBBBBBaaaBBDDK.",
    ".KDASSSSBBBBBBBBDDDDDBBBBBBBaaBBBDDK.",
    ".KDSASSSBBBBBBDDnndddDDBBBBBaaBSBDDK.",
    ".KDDASSSBBBBBDnnnnnnddcDBBBBaaBSBDDK.",
    ".KDDSASSBBBBDdnnnnnnddcbDBBaaaSBBDDK.",
    ".KDDSASSBBBBDnnnnnnnddccDBBaaBSBDDK..",
    "..KDSASSaBBDdnnnnnndddccbDBaaBSBDDK..",
    "..KDDSASSBBDdnnnnnddddccbDBaaSBDDK...",
    "...KDSASSBBDdddddddddccbaDBaaSBDDK...",
    "...KDSASSBBDddddddddccbbaDaaSBDDK....",
    "...KDSASSBBDcdddddccccbaaDaaSBDDK....",
    "....KDASSBBBDcccccccbbbaDBaaSDDK.....",
    "....KDASSaBBDbccccbbbaaaDBaaSDDK.....",
    "....KDSASaBBBDbbbbbbaaaDBaaaSDDK.....",
    "....KDSASaBBBBDDaaaaaDDBBaaSBDDK.....",
    "....KDSASaBBBBBBDDDDDBBBBaaSBDDK.....",
    "....KDSASaaBBBBBKKKKKBBBBaaSBDDK.....",
    "....KDSASaaBBBBZZZZZZZBBaaaSBDDK.....",
    "....KDSSSaaBBBKZZZZZZZKBaaaBBDDK.....",
    "....KDSSSSaBBBBKKKKKKKBaaaaBBDDK.....",
    "....KDSSSSaaBBBBKKKKKBBaaaaBDDDK.....",
    ".....KSSSSaaBBBBBBBBBBaaaaaBDDDK.....",
    ".....KDSSSaaBBBBBBBBBaaaaaaBDDK......",
    ".....KDSSSaaaaaaaaaaaaaaaSSBDDK......",
    ".....KDDSSaSSSSSSSSSSSSSSaBBDDK......",
    ".....KDDSSaaaaaaaaaaaaaaaaBBDDK......",
    ".....KDDSSaDDDDDDDDDDDDDaaBBDDK......",
    ".....KDDDSBaaaaaaaaaaaaaaaBBDDK......",
    ".....KDDDSBAAaaaaaaaaaaaaaBDDDK......",
    ".....KDDDDBAAaaaaaaaaaaaaBBDDDK......",
    ".....KDDDDDAAaaaaaaaaaaaBBDDDDK......",
    "......KDDDDBBaaaaaaaaaaBBBDDDDK......",
    "......KDDDDBBBBBBaaaaaBBBBDDDK.......",
    ".......KDDDDBBDDDDDDDDDBBDDDDK.......",
    ".......KDDDDDDBBBBBBBBBDDDDDK........",
    "........KDDDDDDDDDDDDDDDDDDK.........",
    ".........KKDDDDDDDDDDDDDDDK..........",
    "...........KKDDDDDDDDDDDKK...........",
    ".............KKKKKKKKKKK............."
  ] };
  const foil = { x: -22, y: -31, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSK....",
    "...KSCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCSK...",
    "..KSCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCSK..",
    ".KSCCCCASSASSASSASSASSASSASSASSASSASSACCCCSK.",
    "KDSDDCSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASCDDSDK",
    "KBDBDDSCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCCSDBDDBK",
    "KWWWWDDCCBBWBBWBBCBBCBBCBBCBBCBBCBBCBBWWWWDDK",
    "KWWWWBDCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCCWWWWBDK",
    "KSSSSBDCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCCSSSSBDK",
    "KSSSSBDCBBWBBWBBCBBCBBCBBCBBCBBCBBCBBCSSSSBDK",
    "KSSSSBDCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCCSSSSBDK",
    "KBBBBBDCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCCBBBBBDK",
    "KBBBBBDAABBABBABBABBABBABBABBABBABBABBBBBBBDK",
    "KDBBBDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADBBBDDK",
    "KDDBDDDSCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSDDBDDDK",
    "KDDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDK",
    "KDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDK",
    ".KDDBBBSSBBBBBBBBBBBBBBBBBBBBBBBBBBBSSBBBDDK.",
    "..KDDDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDK..",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const on=t>=7&&t<35;
    const press=pulse(t,2,6,8,13)+pulse(t,30,34,36,40);
    paint(grip);
    if(on){
      line("X",-3,11,2,11,2);
      dot(0,11,"W");
    }
    disc(press>.5?"b":"c",0,2,4);
    line("d",-2,-1+Math.round(press),1,-1+Math.round(press),2);
    paint(foil,on?[0,1,0,-1][t%4]:0);
    return canvas;
  };
})();
return electricshaver_iso;
}
]);
