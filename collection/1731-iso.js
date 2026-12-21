window.pixelBatch("1731-iso",[
function(){
const bullwhip_iso = (() => {
  // 鞭　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", G: "#ffbf55", Y: "#fff393", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", F: "#fff1c0", J: "#ab4e27",
    j: "#541f25"
  };
  const strand = { x: -32, y: -22, rows: [
    "......................KKKKKKKKK......................",
    ".................KKKKKTTOOOTOOJKKKKK.................",
    "..............KKKTTOOTTOTTTOOOTTOOOJKKK..............",
    "............KKTOTTOOTOOTTTTOJTTOOOTTTOJKK............",
    "..........KKOTOTTOOTOJTTTTOJHTOOOTTTOOOTOKK..........",
    ".........KOTOOTOOOTTJKKKKKKKKKKKTTOOOTTTTOJK.........",
    "........KOTTJOTJJOKKKOJJJJJJOTOJKKKOTTTTOOOOK........",
    ".......KOOTOJOOOKJJJJJJTTTOJJOOOOTOKKTOOTTTTOK.......",
    "......KTJOOJJOKJJOTOOTTTTOOJJOOTTOOJOKKOTTTOJJK......",
    ".....KOOJOOJJJJTOTJJOTOOOOOOJHTTOOTTTOJKTTOOOTOK.....",
    "....KOTJJOOJJOTJOTTJOTOJJOOOJTOJOOTTOOJHKOOTTTOJK....",
    "...KTJOOHJJKTTJOOOJJOJHJJOOJHOOJOTTOOOOTOKTTTOJJHK...",
    "..KJTJJJJHJOOOOJOJHHHHHHHHHHHHJHJOJJOTTOJJKOOOOOOHK..",
    "..KJOJJOHJTJJOHJJJHHHKKKKKKKKKKKHJJOTOOOJJJKOTTTOOK..",
    ".KTJOHHJJKOTJJJJHHHKK...........KKHJOOOOOOJKOTOJJHHK.",
    ".KOJOJHHJJJOJJJHHKK...............KKJJTTJJHHKOOOOOHK.",
    ".KJJJHHJKOJHHHHHK...................KOOJJJJjKOOTTOOK.",
    "KTOHHJHHKOJJJHHjK...................KOOOOOJHKOTOJJHHK",
    "KOJJHHHHKJHJHjHHK...................KJTJOJHHKTOJOOJHK",
    "KJJJHHHHKOHHHHHHK...................KJJOJJHjKJOTTOOJK",
    "KOHHHHHjKOJJHHjjK...................KOJOOJHHKOOJHJHHK",
    "KJJHHHHHKHHHjHHHHKK...............KKJHJHHHHHKOJJJHHHK",
    "KJJHHHHHJKHHHHHHHHHKK...........KKJJOOJJHHjKJJOOOJHHK",
    "KOHHHjHjHKJJjHjHHjHJJKKKKKKKKKKKOJHJHHHJJHHKJOJHJHHHK",
    ".KHHHHHHHKKHjHHHHJHjHHJOJHHOJHHJOJHJJHHjjHKKJJJHHHHK.",
    ".KHHHHHHHHKKHHHHjHHjjHHJHHHJHHHJHHHHJHOHHKKJOOOJJHHK.",
    ".KOHHHjHHHHKKHjJHHHHJHHjHHHJJHHHJHHjOOOOHHJJHJOJHHHK.",
    "..KHHHHHHjHHKKHHHHHjHHHHjHHjjHHjjHOOOOOJHHjJJHHHHHK..",
    "..KHHHHHjHHHHKKKHjHHjHjHHHHjHHHjOOOOOOJJHHjJOJHHHjK..",
    "...KHHHjHHHHHJOKOOHHjHjjjHHjjHOOOOOOJJJHHjjHHJHHHK...",
    "....KHHHHHHjHHHOOOOOOHHHjjjOOOOOOOJJJHHHjjJHHHHHK....",
    ".....KHHHHjHHjjJOOOOOOOOOOOOOTTOJJJHHHjjjJHHHHjK.....",
    "......KHjjHHHjjJJJOOOOOOOOOTTOJJJHHHjjjjHHHHHHK......",
    ".......KHHHHHjjjHJJJJOTTTTTJJJJHHHjjjjHHHHjjHK.......",
    "........KjHjjHHjjjHHJJJJJJJJHHHHjjjjHHjHHHjHK........",
    ".........KHHjHHHjjjjjHHHHHHHHjjjjjjHHHjjHHjK.........",
    "..........KKjHHjHHjjjjjjjjjjjjjjHHjjHHjHHKK..........",
    "............KKHHjHHjjjjjjjjjjjjHHjjHHjjKK............",
    "..............KKKHjjjHHjHjHHHjHHjjHHKKK..............",
    ".................KKKKKHHjjHjjjHKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };
  const grip = { x: -3, y: -2, rows: [
    "......KKKK..........................",
    ".....KYYGGK.........................",
    "....KYYFYGGK........................",
    "...KYYFYYGGHK.......................",
    "..KYYYFYGGGHKK......................",
    "..KYYFYYGGGHHHKK....................",
    ".KHYYYYYGGGHOHHOK...................",
    "KjYYYYYGGGHHOHOHHKKK................",
    "KHYYYYGGGGHHHOOOHHHOK...............",
    "KHGYYGGGGHHHOTTOOHOHHKK.............",
    "KHGGGGGOGHHHOOOTHOOOHHHK............",
    "KHGGGGOGHHHOOOOHOTTOOOHOKK..........",
    "KHGGGOGHHHOOOOOHOOOTTHOHHHKKKKK.....",
    "KHHGOGHHHOOOOOHOOOOOHOTOOHHYYGGK....",
    ".KHHHHHHOJJOOHOOOOOHOOOTTHYYFYGGK...",
    "..KHHjjjHJJJHOOOOOOHOOOOHYYFYYGGHK..",
    "...KKKjjjjHHOJOOOOHOOOOHYYYFYGGGHK..",
    "......KKjjjjJJJJOHOOOOOHYYFYYGGGHK..",
    "........KKjjjHJJHOOOOOHHYYYYYGGGHHK.",
    "..........KKjjjHOJJOOHOYYYYYGGGHHHjK",
    "............KjjjjHJJHOHYYYYGGGGHHHjK",
    ".............KKjjjjHOJHGYYGGGGHHHHjK",
    "...............KKjjjHJHGGGGGOGHHHHjK",
    ".................KKjjjHGGGGOGHHHHjjK",
    "...................KjjHGGGOGHHHHjjK.",
    "....................KKHHGOGHHHHjjK..",
    "......................KHHHHHjjjjK...",
    ".......................KHHjjjjjK....",
    "........................KKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 44;
    paint(strand);
    const flick=pulse(t,0,14,16,32);
    for(const [width,color] of [[5,"K"],[3,"J"],[1,"T"]]){
      let x=5,y=0;
      for(let i=1;i<=23;i++){
        const u=i/23;
        const sway=5*Math.sin(i*.24+t*Math.PI/22)*flick;
        const px=Math.round(5+u*19+sway*u);
        const py=Math.round(-i+Math.sin(u*6)*3+u*3);
        stroke(x,y,px,py,Math.max(1,width-(i>14?2:0)),color);
        x=px;y=py;
      }
    }
    paint(grip);
    return canvas;
  };
})();
return bullwhip_iso;
},
function(){
const nunchaku_iso = (() => {
  // ヌンチャク　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#302137", B: "#51405d", S: "#8b849f",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", I: "#ffd588", J: "#ab4e27",
    j: "#541f25"
  };
  const fixed = { x: -28, y: -26, rows: [
    "................KK..........",
    "...............KDDKKKK......",
    ".............KKDWWDDDDKKK...",
    "............KDDWWBWWWWDDDK..",
    "...........KDAWWBBBBBBWWWDK.",
    "...........KDAWWBBBBBBBWWDK.",
    "...........KDAAWWBBBBBBWWCK.",
    "...........KDSACAWWWWBBWWADK",
    "..........KDSACWAAAAAWWWAADK",
    "..........KDSACWAAAAAAAADDK.",
    "..........KDSACWAAAASASBDDK.",
    "..........KDSACWAAAASSSBDDK.",
    ".........KDBDCWAAAAASSSBDDK.",
    ".........KDBDCAAAAASSSBDDK..",
    "..........KDSDDAAAASSSBDDK..",
    "..........KDSSSDAAASSSBDDK..",
    ".........KDJOSSSSSSBSDDDDK..",
    ".........KDJOTIODDDBDDDKK...",
    ".........KDJOTIOOOJJHjDK....",
    ".........KDJOTIOOOJJHjDK....",
    "........KDJOTIOOOOJJHjDK....",
    "........KDJOTIOOOJJHjDK.....",
    "........KDJOTOOOOJJHjDK.....",
    "........KDJOTOOOOJJHjDK.....",
    ".......KDJOTOOOOOJJHjDK.....",
    ".......KDJOTOOOOJJHjDK......",
    "......KDDDOTOOOOJJHjDK......",
    "......KDDBBTOOOOJJHjDK......",
    ".....KDDBSBDOOOOJJHjDK......",
    ".....KDDBBBBBDDJDDDDK.......",
    ".....KDDDBSSBBDDDDDDK.......",
    ".....KDDBBBBBBBBDDDDK.......",
    "....KDDBSBDBBBBBDDDDK.......",
    "....KDDBBSBBDDDDDDDK........",
    "....KDDDBBSBBBDDDDDK........",
    "....KDDBBDBBBBBDDDDK........",
    "...KDDBSBBBBBBBDDDDK........",
    "...KDDBBSBBDDDDDDDK.........",
    "...KDDDBBSBBBBDDDDK.........",
    "...KDDBBDBBBBBDDDDK.........",
    "..KDDBSBBBBBBBDDDDK.........",
    "..KDDBBSSBDDDDDDDK..........",
    "..KDDDBBBBBBBDDDDK..........",
    "..KDDBBDDBBBBDDDDK..........",
    ".KDDBSBBBBBBDDDDDK..........",
    ".KDDBBSSBDDDDDDDK...........",
    ".KDDBBBBBBBBDDDDK...........",
    ".KDSDDDBBBBBDDDCDK..........",
    "KDSADDDDBBBDDDDADK..........",
    "KDSACAADDDDDDDADDK..........",
    "KDBACAAADDDDDDDDK...........",
    "KDBSCAAAAABSBBDDK...........",
    "KDSSSAAAAASSBBDDK...........",
    ".KDSSSSSASBDBDDDK...........",
    "..KDDSSSSBBDDDDK............",
    "...KKDDSSBDDDDK.............",
    ".....KKDDDKDDK..............",
    ".......KKK.KK..............."
  ] };
  const loose = { x: 3, y: -25, rows: [
    "...KKKKKKKKK...",
    "..KWWWWWWWWWK..",
    ".KWWBBBBBBBWWK.",
    "KCWWBBBBBBBWWCK",
    "KAWWBBBBBBBWWAK",
    "KAAWWWWWWWWWAAK",
    "KSACAAAAAAAAADK",
    "KSACWAAAAAASBDK",
    "KSACWAAAASSSBDK",
    "KSACWAAAASSSBDK",
    "KSACWAAAASSSBDK",
    "KSACWAAAASSSBDK",
    "KBDCAAAAASSSBDK",
    "KBSDDAAAASSDDDK",
    ".KSSSDDSSBDDDK.",
    ".KJOSSSTDDBHjK.",
    ".KJOTIOTOJJHjK.",
    ".KJOTIOTOJJHjK.",
    ".KJOTIOTOJJHjK.",
    ".KJOTIOTOJJHjK.",
    ".KJOTIOTOJJHjK.",
    ".KJOTOOOOJJHjK.",
    ".KJOTOOOOJJHjK.",
    ".KJOTOOOOJJHjK.",
    ".KJOTOOOOJJHjK.",
    ".KJOTOOOOJJHjK.",
    "KDDOTOOOOJJHjK.",
    "KDBBDDOOOJDDDK.",
    "KDBSBBBDDDDDDK.",
    "KDBBSSBBBBDDDK.",
    "KDDBBBBBBBDDDK.",
    "KDBBDDBBBDDDDK.",
    "KDBSBBBDDDDDDK.",
    "KDBBSSBBBBDDDK.",
    "KDDBBBBBBBDDDK.",
    "KDBBDDBBBDDDDK.",
    "KDBSBBBDDDDDDK.",
    "KDBBSSBBBBDDDK.",
    "KDDBBBBBBBDDDK.",
    "KDBBDDBBBDDDDK.",
    "KDBSBBBDDDDDDK.",
    "KDBBSSBBBBDDDK.",
    "KDDBBBBBBBDDDK.",
    "KDBBDDBBBDDDDK.",
    "KDBSBBBDDDDDDK.",
    "KDBBSSBBBBDDDCK",
    "KDBBBBBBBBDDDAK",
    "KKKDDBBBBDDDDAK",
    "KSAKKKKDDDDKKDK",
    "KSACAADKKKKBBDK",
    "KSACAAAAABSBBDK",
    "KBACAAAAASSBBDK",
    "KBSSSAAAASBDDDK",
    ".KSSSSSSSBBDDK.",
    "..KKKSSSSBKKK..",
    ".....KKKKK....."
  ] };
  const link = { x: -6, y: -4, rows: [
    "...KKKKKKK...",
    "..KCWWWWCSK..",
    ".KCWCKKKACAK.",
    "KAWKK...KKCBK",
    "KCCK.....KASK",
    "KAWKK...KKABK",
    ".KACSKKKSASK.",
    "..KSAAAASDK..",
    "...KKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 40, 1, 1);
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
    const swing=pulse(t,3,16,18,36)-.22*pulse(t,34,41,44,51);
    const pull=Math.round(swing*2);
    paint(fixed);
    turn(loose,10,-20,(-.07-.26*swing)*180/Math.PI,pull,-pull,true);
    paint(link,-8,-24);
    paint(link,9+pull,-26-pull);
    paint(link,1,-21-pull);
    stroke(-6,-24,-3,-22-pull,2,"C");
    stroke(5,-22-pull,9,-25-pull,2,"A");
    return canvas;
  };
})();
return nunchaku_iso;
},
function(){
const witchhat_iso = (() => {
  // 魔女の帽子　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", G: "#ffbf24", Y: "#fff18b", O: "#e67926",
    H: "#773520", i: "#bf8afe", h: "#8952c1", g: "#65348c",
    F: "#fff4d0", j: "#492134", f: "#381c53"
  };
  const hat = { x: -32, y: -25, rows: [
    "...........................KKKKK.................................",
    "..........................KfffffKKKKKK...........................",
    ".........................KffffffffggggK..........................",
    "........................KfffgggggggggggKK........................",
    ".......................KgggggggggggggggffK.......................",
    "......................KgggghhhhhhhhhhgggffK......................",
    "......................KggghhhhhhhhhhhggggffK.....................",
    ".....................KgghhhhhhhhhhhhhgggggfK.....................",
    "....................KfghhhhhhihhhhhghgggggffK....................",
    "....................KghhhhhiihhhhggggggggggfK....................",
    "...................KfghhhhiiihhhgggggggggggffK...................",
    "...................KghhhhiiihhgggggggggggggffK...................",
    "..................KfghhiiiihhggggghhhgggggggfK...................",
    "..................KghhiiiiiggghhhhhhhgggggffffK..................",
    ".................KfghhiiiigghhhhhhhhhhgfffffffK..................",
    ".................KghhiiigghhhhhhhhhhffffffffffK..................",
    "................KfghhiigihhhhhhhhhfffhhgggggfffK.................",
    "................KghhiiiiihhhhhhhhhhhhhhgggggfffK.................",
    "................KghhiiiihhhhhhhhhhhhhhhhgggggfffK................",
    "...............KfhhiiiiihhhhhhhhhhhhhhhhgggggfffK................",
    "..............KKghhiiiihhhhhhhhhhhhhhhhhgggggfffK................",
    ".............KjfhhiiiiihhhhhhhhhhhhhhhhhhgggggfffK...............",
    ".............KjjhhiiiihhhhhhhhhhhhhhhhhhhgggggffjK...............",
    ".............KjHjiiiiihhhhhhhhhhhhhhhhhhhhgggggjjfK..............",
    "...........KKjjHHHjhhhhhhhhhhhhhhhhhhhhhhhggggjjHjKKK............",
    ".........KKiijHHHHHjhhhhhhhhhhhhhhhhhhhhhgggjjjHHjgggKK..........",
    ".......KKiiihjHHOHHHjjhhhhhhhhhhhhhhhhhhhggjjjHHOHjfghgKK........",
    "......KiiiihhjHHHOOHHHjjjjhhhhhhhhhhhhhhggjjHHHOHHjffggggKK......",
    "....KKiiiihhjjHHHOOOOHHHjjjjjjhhhhhhhjjjjjjHHOOHHHjfffgghggK.....",
    "...KiiiiihhhjHHHHHOOOOOHHHHjjjjjjjjjjGGGGOjjOHHHHHjjfffgghggK....",
    "...KiiiiihhhjHHHHHOOOOOOOOOHHHHjjGGGGYYYYYOOjHHHHHHjfffgghhggK...",
    "..KiiiiihhhfjHHHHHHOOOOOOOOOOOOjFFFFFGGGGGGOjHHHHHHjjfffgghhggK..",
    ".KiiiiiihhhjjjHHHHHOOOOOOOOOOOjGYGGGGjjjGGGOjHHHHHHjjfffgghhgggK.",
    ".KiiiiiihhfjjjHHHHHHHOOOOOOOOOjGYGGjjjjjjGGOjHHHHHjjffffgghhhggK.",
    "KgiiiiiihhffjjHHHHHHHHHHHOOOOOjGYGjjjGGGGGGOjHHHjjjfffffgghhhgggK",
    "KgiiiiiihhhffjjjHHHHHHHHHHHHHOjGYGjjjGGGGGGOjHjjjjjfffffgghhhgggK",
    "KgiiiiiiihhhfffjjjHHHHHHHHHHHHjGYGjjjjjjjGGOjjjjjjfffffgghhhhgggK",
    "KghiiiiiihhhffffjjjjHHHHHHHHHHjGYGjjjjjjGGGOjjjjjffffffgghhhhgggK",
    "KgghiiiiiihhhfffffjjjjHHHHHHHHjGYGGjjGGGGGOjjjjfffffffgghhhhggggK",
    "KfghiiiiiiihhhffffffjjjjjjjjjHjOGGGGGGGGGOOjjffffffffgghhhhhgggfK",
    "KfgghhiiiiiihhhffffffffjjjjjjjjjOGGGGOOOOOjfffffffffghhhhhhggggfK",
    ".KfgghhiiiiiiihhhffffffffjjjjjjjjOOOOjjjjjffffffffghhhhhhhggggfK.",
    ".KffgghhhiiiiiiihhhffffffffffffffjjjjfffffffffffghhhiihhhggggffK.",
    "..KffggghhhiiiiiiihhhhfffffffffffffffffffffffghhhhiihhhgggggffK..",
    "...KffggghhhhhiiiiiiiihhhhfffffffffffffffghhhhhhiihhhhgggggffK...",
    "....KfffgggghhhhhhiiiiiiiiihhhhhhhhhhhhhhhhhhiiihhhggggggfffK....",
    ".....KffffgggghhhhhhhhhhhhhhhhhhhhhhhhhhhiiiihhhhggggggffffK.....",
    "......KfffffgggggghhhhhhhhhhhhhhhhhhhhiiihhhhggggggggfffffK......",
    ".......KKffffffgggggggghhhhhhhhhhhhhhhhhggggggggggffffffKK.......",
    ".........KKffffffffgggggggggggggggggggggggggggffffffffKK.........",
    "...........KKfffffffffffffgggggggggggggfffffffffffffKK...........",
    ".............KKKfffffffffffffffffffffffffffffffffKKK.............",
    "................KKKKfffffffffffffffffffffffffKKKK................",
    "....................KKKKKKKfffffffffffKKKKKKK....................",
    "...........................KKKKKKKKKKK..........................."
  ] };
  const point = { x: -11, y: -31, rows: [
    ".................fffff..................",
    ".............fffffggggff................",
    "............ffghhiiihgggff..............",
    "..........ffghiiiiihhhhgggff............",
    ".........ffghiiiiihhhhhhhgggf...........",
    "........fghhiiiiihhhhhhhhhgggf..........",
    "......fghhhiiiihhhhhhhhhhhhgggf.........",
    ".....fghhhiiiihhhhhhhhhhhhhhgggf........",
    "....fghhhiiiihhhhhhhhhhhhhhhhhggf.......",
    "....fghhiiihhhhhhhhhhhggghhhhhhggf......",
    "...fghhiiihhhhhhhhhggggggggghhhhgff.....",
    "...gghhiihhhhhhhhhggggggggggggghhgff....",
    "..gghhihhhhhhhhhggggggggfffggggghggff...",
    "..ghhhhhhhhhhggggggffffffffffgggggggf...",
    ".gghhhhhhggggggggfffffffffffffggggggff..",
    "gghhhgggggggggggffff.......fffffgggggf..",
    "fffffgggggggggfffff..........fffffgggff.",
    ".fffgggggggffffff..............ffffgggf.",
    "...fffffffffffff................fffffgf.",
    ".....ffffff.......................ffffff",
    "....................................ffff"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 54;
    const droop=pulse(t,2,18,22,39)-.22*pulse(t,37,43,45,51);
    paint(hat);
    drape(point,(x,y)=>[x,y+droop*Math.max(0,x-4)**2/52]);
    return canvas;
  };
})();
return witchhat_iso;
},
function(){
const saddle_iso = (() => {
  // 馬の鞍　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", A: "#acbfdf",
    W: "#fffefa", G: "#ffbf55", Y: "#fff393", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", I: "#ffd588", J: "#ab4e27",
    j: "#541f25"
  };
  const seat = { x: -31, y: -30, rows: [
    "................KKKKKKK........................................",
    "..............KKjjjjjjjK.......................................",
    "............KKjHHHHjjjjjK......................................",
    "..........KKjHHHHHJJHHHHjK.....................................",
    "........KKjjHHHHJTTTJJHHHjK..................KKKKKKKK..........",
    "......KKjjHHHHJTIIITTTOHHHjK...............KKIIIIIIITKK........",
    ".....KjjjHHHOIIITTTTOOOOOHHjKK............KIIIIIIIIIIITK.......",
    "....KjjHHHOIITTTTTOOOOOOJJHHHjKK..........KIIIIIIIIIIITTK......",
    "....KjHHOIITTTTTOOOOOOJJJJJJHHjjKK........KIIIIIIIIIIITTK......",
    "...KjjHOITTTTTOOOOOOJJJJJJOOOHHjjjKK......KITIIIIIIITTTIK......",
    "...KjHHOTTTTTOOOOOOJJJOOOOJJJJJHjjjjKK....KOjTTTTTTTTTTHK......",
    "..KjjHOTTTTTTOOOOOOJJOJHHHHJJJJJJHjjjjKK..KJHjjTTTTjjjJHK......",
    "..KjHOTTTTTTOOOOOOJJJOJJHHHHHHHHHJJHjjjjKKKJOHHjjjHHHHHHK......",
    "..KjJOOOTTTOOOOOOJJJOJJJJHHHHHHHHHHHHJjjjjKKOOOHHHOJJHHK.......",
    ".KjHjOOOOOOOOOOOJJJJJJJJJJHHHHHHHHHHHHHHHjjjjHOOOOOJJKK........",
    ".KjJJjjOOOOOOOOOJJJJJJJJJHJJHHHHHHHHHHHHHHHHHHJTJJHHHK.........",
    "KjHHJJJjjOOOOOOJJJJJJJJJJJHHJJHHHHHHHHHHHHHHJJJTJJHHHK.........",
    "KjjHHHJJJjjOOOOJJJJJJJJJJJHHHHJJHHHHHHHHHHHHHJTJJJHHHjK........",
    "KjjjHHHHJJJjjOOJJJJJJJJJJJJHHHHHHHHHHHHHHHHHJJTJJJHHHHjK.......",
    "KjHjjHHHHHJJJOOJJJJJJJJJJJJHHHHHHHHHHHHHHHHJJTJJJHHHHHjK.......",
    "KjHHjjHHHHHHJJJOOJJJJJJJJJJJHHHHHHHHHHHHHHJJTJJJJHHHIHjK.......",
    ".KjHHjjHHHHHHHJJJOOJJJJJJJJJJJHHHHHHHHHHHHJTJJJJHHHHIHjK.......",
    ".KjHHHjjHHHHHYHHHJJOOjJJJJJJJJJJHHHHHHHHJJJTJJJHHHHIHjjK.......",
    ".KjHOHHHjHHHYYGHHHHJJOOjjjJJJJJJJJJJJJJJJJTJHHHHHHHIHjHK.......",
    ".KjjOHHHHjjGYGGHHHHHHHJOOJjjjjjJJJJJJJjjjHHHHHHHHHIHjjHjK......",
    ".KjjOHHHHHjjGOOHHHHHHHHHHOOOOJJjjjjjjjJJOOHHHHHHHIjjjHHHK......",
    ".KjjjOHHHHHjjHjHHHHHHHHHHHHJJOOOOJJJJOOOJHHHHHHHIjjjHTHHjK.....",
    "..KjjOHHHHHHjjjjjHHHHHHHHHHHHHHHJOOOOHHHHHHHHHHjjjjHHHTHHjK....",
    "..KjjOHHHHHHjHjjjjjjHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjHHHHTHjK....",
    "..KjjjOOHHHHjHHJjjjjjjHHHHHHHHHHHHHHHHHYHHHHHHjjjjHHHHHJTHjK...",
    "..KjjjHHOOHHjHHJJOjjjjjjHHHHHHHHHHHHHHYYGHHHHjjjjHHHHHHHJTjK...",
    "...KjjjHHHOOjHHJJHHOjjjjjjHHHHHHHHHHHGYGGHHjjjjjHHHHHHHHJTHjK..",
    "....KjjjjHHHjjHJJOOHHHjjjjjjjjjjHHHHHHGOOjjjjjjHHHHHHHHHHJTjK..",
    ".....KKjjjjHjjHJJOOOOOHHjjjjjjjjjjjjjjjHjjjjjHHHHHHHHHHHHJTHjK.",
    ".......KjjjjjjHJJOOOOOOOOHjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHHHJHjK.",
    "........KjjjjjHTJJOOOOOOOOOOOHHHOjjjjjjjjHjjjHHHHHHHHHHHHHJHHjK",
    ".........KKjjjHTJJOOOOOOOOOOOOOOHHHHHOOJJHHjjHHHHHHHHHHHHJHHjjK",
    "...........KjjHJTJOOOOOOOOOOOOOOOOOOOOOJJHHjjHHHHHHHHHJJJHHHjjK",
    "...........KjjHJTJOOOOOOOOOOOOOOOOOOOOOJJHHjjHHHHHHJJJHHHHHjjjK",
    "...........KjjHHTJOOOOOOOOOOOOOOOOOOOOJJJHHjjjHHHHHHHHHHHHjjjK.",
    "...........KjjHHJTOOOOOOOOOOOOOOOOOOOOJJJHHjjjjjjHHHHHjjjjjjjK.",
    "...........KjjjHHTJOOOOOOOOOOOOOOOOOOOJJJHHjjjjjjjjjjjjjjjjjjK.",
    "...........KjjjHHJTJOOOOOOOOOOOOOOOOOOJJJHHjjjjjjjjjjjjjjjKKK..",
    "............KjjjHJJTJOOOOOOOOOOOOOOOOOJJJHjjjjKKKKjjjjKKKK.....",
    "............KjjjHHJJTJOOOOOOOOOOOOOOOJJJJHjjjK....KKKK.........",
    "............KjjjjHJJJTTOOOOOOOOOOOOJJJJJHjjjjK.................",
    "............KjjjjHHHJJJTTTJJOOOOOJJJJJJHHjjjK..................",
    ".............KjjjjHHHHJJJJJJJJJJJJJJJJHHjjjjK..................",
    ".............KjjjjjjHHHHJJJJJJJJJJJJJHHHjjjK...................",
    "..............KjjjjjjHHHHHJJJJJJHHHHHHHjjjjK...................",
    "...............KKjjjjjjHHHHHHHHHHHHHHjjjjjK....................",
    ".................KjjjjjjjHHHHHHHHHHHjjjjjjK....................",
    "..................KKjjjjjjjjjHHHHHjjjjjjjK.....................",
    "....................KjjjjjjjjjjjjjjjjjjKK......................",
    ".....................KKjjjjjjjjjjjjjjKK........................",
    ".......................KKKKKKjjjjjjKK..........................",
    ".............................KKKKKK............................"
  ] };
  const stirrup = { x: -11, y: -5, rows: [
    ".......KK..............",
    "......KjjKKKK..........",
    "......KjJJjjjKK........",
    "......KjJJJJJjjK.......",
    "......KjJJJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KjYYYYYHjK.......",
    "......KGOOOOOOHK.......",
    ".....KHGOjjjjjOHK......",
    ".....KHGOjjjjjOHK......",
    ".....KHHOOOOOOHHK......",
    "......KHHOOOOHHK.......",
    "......KjHHHHHHjK.......",
    "......KjJOJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KjJOJJJjjK.......",
    "......KBBBBBBBBBK......",
    ".....KBAAAAAAABBBK.....",
    "....KBABBWWBBBABBBK....",
    "...KBABWWDDDDDBABBBK...",
    "..KDAWWBDDDDDDDBABBBK..",
    "..KBWBBDDKKKKKDDBABBDK.",
    ".KDAWBBDK.....KDDABBDK.",
    ".KBWBBDDK......KDABBBK.",
    "KDAWBBDK.......KDBABBDK",
    "KDWBBDDK.......KDDABBDK",
    "KDWBBBKKKKKKKKKKKDABBDK",
    "KDBABBBBBBBBBBBBBBABBDK",
    "KDDAAWWWWWWWWWWWWAABBDK",
    ".KDBAAAAAAAAAAAAAAABDDK",
    ".KDBAAAAAAAAAAAAAAABDK.",
    ".KDDBBBBBBBBBBBBBBBDK..",
    "..KDDBBBBBBBBBBBBBDK...",
    "...KKKKKKKKKKKKKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 56;
    paint(seat);
    const angle=Math.sin(t*Math.PI/28)*.26;
    bend(stirrup,(_,y)=>-3-(4+y)*angle);
    return canvas;
  };
})();
return saddle_iso;
},
function(){
const kunai_iso = (() => {
  // クナイ　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const handle = { x: -32, y: -7, rows: [
    "......................KKK...............",
    ".....................KBCBK.....KKK......",
    "....................KDBBCBK.KKKDDDKK....",
    "....................KDBBBCBKCCCCCDDDK...",
    "....................KDDBBBCBCCCCCCDDDK..",
    ".....................KDDBBBCBCCCCCSDDK..",
    "......................KDDBBBCBACCCSSDDK.",
    ".......................KDDBBBCBWACSSDDK.",
    "......................KCCDDBBBBBCAASDDK.",
    ".....................KCCACDDBBBBBBSDDK..",
    "....................KCCBCWADDBBBBBBBDK..",
    "...................KCCWCBBWWDDBBBBBDK...",
    "..................KCCWCCCCBBCDDBBBBBK...",
    ".................KCCACCCCCCCBBDDBBBBBK..",
    "................KCCBCWACCCCCSSBDDBBBBBK.",
    "...............KCCWCBBWWACCSSDDDDDBBBBBK",
    "..............KCCWCCCCBBCAASDDDKKDDBBBBK",
    ".............KCCACCCCCCCBBSDDDK..KDDBBBK",
    "............KCCBCWACCCCCSSDBDK....KDDDK.",
    "........KKKKKCCCBBWWACCSSDDDK......KKK..",
    ".....KKKSSSSSCCCCCBBCAASDDDK............",
    "....KSAAAAAAACCCCCCCBBSDDDK.............",
    "...KAAACCCCCCCCCCCCCSSDBDK..............",
    "..KAACCCCCCCCCCCCCCSSDDDK...............",
    ".KSACCCASBBBSADSSSSSDDDK................",
    ".KACCCABBKKKBBSDSSDDDDK.................",
    "KSACCABKK...KKBSDDDDKK..................",
    "KSACCBK.......KDAASBK...................",
    "KSACAK.........KSASBK...................",
    "KSACAK.........KSASDK...................",
    "KSACCSK.......KBASBDK...................",
    "KSSACASKK...KKBSSSBDK...................",
    "KBBSAAASBKKKBSSSSBDDK...................",
    ".KBBSAAAAAAAAASSBDDK....................",
    ".KBBBSSSSASSSSBBDDDK....................",
    "..KBBBBBBBBBBBDDDDK.....................",
    "...KBBBBDDDDDBBDDK......................",
    "....KBBBBBBBBDDDK.......................",
    ".....KKKDDDDDKKK........................",
    "........KKKKK..........................."
  ] };
  const blade = { x: -10, y: -30, rows: [
    ".......................................AA",
    "....................................AACAS",
    ".................................AAAACAS.",
    "..............................AAAAASCADS.",
    "...........................AAAAAASSCADBS.",
    "........................AAAAAAASSSCADDS..",
    "......................AAAAAAASSSSCADDBS..",
    "...................AACCAAAASSSSSCADDDBS..",
    "................AAACCCAAASSSSSSCADDDBSB..",
    ".............AAACCCCAAASSSSSSSCADDDDBS...",
    "..........AAACCCCCAAASSSSSSSBCADDDDBBS...",
    ".......AAAACCCCAAAASSSSSSSSBCADDDDDBSB...",
    ".....AAACCCCCAAAASSSSSSSSSBCADDDDDBBS....",
    ".....ACCCCCAAAASSSSSSSSSBBCABDDDDDBBS....",
    "....AAACCAAAASSSSSSSSSSBBCABDDDDDBBSB....",
    "....AAAAAAASSSSSSSSSSSBBCABDDDDDDBBS.....",
    "...BAAAAASSSSSSSSSSSBBBCABDDDDDDDBSS.....",
    "...AAAASSSSSSSSSSSSBBBCBBDDDDDDDBBSB.....",
    "...AASSSSSSSSSSSSBBBBCBBDDDDDDDDBBSB.....",
    "..SSSSSSSSSSSSBBBBBBCBBDDDDDDDDBBSB......",
    "..SSSSSSSSSBBBBBBBBCBBDDDDDDDDDBBSB......",
    ".BSSSSSSSBBBBBBBBBCBBDDDDDDDDDBBBSB......",
    ".SSSSSSSSBBBBBBBBCBBDDDDDDDDDDBBSB.......",
    "BSSSSSSSSSSSSSBBCBBDDDDDDDDDDBBBSB.......",
    "DSSSSSSSSSSSSSSASBDDDDDDDDDDDBBBSB.......",
    ".DSSSSSSSSSSSSASBDDDDDDDDDDDBBBSB........",
    "..DSSSSSSSSSSASBBDDDDDDDDDDDBBBSB........",
    "...DSSSSSSSSASBBBDDDDDDDDDDBBBSSB........",
    "....DSSSSSSASBBBBDDDDDDDDDDBBBSB.........",
    "....DDSSSSABBBBBBDDDDDDDDDBBBSSB.........",
    ".....DDBSABBBBBBBDDDDDDDDDBBSSSB.........",
    "......DDABBBBBBBBDDDDDDDDBBBSSBB.........",
    ".......DBBBBBBBBBBDDDDDDDBBSSSB..........",
    "........DBBBBBBBBBDDDDDDBBSSSSB..........",
    ".........DBBBBBBBBDDDDDBBSSSSBB..........",
    "..........D.BBBBBBDDDDBBBSSSSB...........",
    "...........D.BBBBBDDBBBBSSSBBB...........",
    "............DDBBBBDBBBBBBBBB.............",
    "..............DDBBBBBBBBD................",
    "...............DDBBBDD...................",
    "................DDD......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function warp(part, pad, source) {
    const pixels=[];
    for(let j=-pad;j<part.rows.length+pad;j++){
      for(let i=-pad;i<part.rows[0].length+pad;i++){
        const x=part.x+i,y=part.y+j;
        const [u,v]=source(x,y);
        const c=part.rows[Math.round(v)-part.y]?.[Math.round(u)-part.x];
        if(!c || c===".")continue;
        dot(x-1,y,"K"); dot(x+1,y,"K");
        dot(x,y-1,"K"); dot(x,y+1,"K");
        pixels.push([x,y,c]);
      }
    }
    for(const [x,y,c] of pixels)dot(x,y,c);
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
    const t = frame % 46;
    paint(handle);
    const roll=pulse(t,0,16,20,40);
    warp(blade,1,(x,y)=>{
      const d=Math.round((x+y)*.15*roll);
      return [x+d,y+d];
    });
    if(t<26){
      const x=t;
      stroke(x,-x,x+3,-x-3,2,"W");
    }
    return canvas;
  };
})();
return kunai_iso;
},
function(){
const revolver_iso = (() => {
  // リボルバー　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Y: "#ffed76",
    O: "#d97a12", H: "#883b20", T: "#f79f2a", J: "#ad531d"
  };
  const pistol = { x: -32, y: -26, rows: [
    "...........K.....................................................",
    ".........KKDKK...................................................",
    "........KDDBDDKK.................................................",
    ".......KDDBBSBDDK................................................",
    ".......KDBSSSSSDDKK..............................................",
    ".......KDDBSSSSSBDDKK.....KKKKKK.................................",
    ".......KDDBBBSSSSSDDDKKKKKDDDDDDKK...............................",
    "........KDDBBBSBBSSBDDDDDDDDDDDDDDKKK............................",
    "........KDDBBBBBBBBBBBBBBBBBBBBBBBBDDKKK.........................",
    "........KDDBBBBBSSBBBBBBBBBBBBBBBBBBBDDDKK.......................",
    "........KBBBSSSSSSSBBBBBBBBBBBBBBBBBBBBBDDKK.....................",
    "........KBAAAAAAAASSBBBBBBBBBBBBBBBBBBBBBBDDK........KK..........",
    "........KBSSSSSSSSAASBBBBBBBBBBBBBBBBBBBBBDDDK......KDDKK........",
    "........KBSSSSSSSSSSABBBBBBBBBBBBBBBBBBBBBBSSSKK....KDSDDK.......",
    "........KBSSSSSSSSSSSSBBBBBBBBBBBBBBBBBBSSSSSSSSKKKKDSDSSK.......",
    ".........KSSSSSSSSSSSSSBBBBBBBBBBBBBBBBBSAASSSSSSSSKSDDDDDK......",
    ".........KSSSAAASSSSSBBBBBBBBBBBBBBBBBBBBSSAAASSSSSDDDDDDDK......",
    ".........KBBAAAAASSBBBBBBBBBBBDDDDDDDDBBBSSSSSAASSSSDDDDDDDK.....",
    ".........KBDAABAADBBBBBBDDDDDDDDDDDDDDBBBBBSSSSSAAASSDDDDDDKK....",
    ".........KBDAAAAADBBBBBBDDDDDDDDDDDDDDBBBBBBBBSSSSSAAASDDDSSSK...",
    "..........KDDAAADDBBBBBDDDDDDDDDDDDDDDBBBBBBBBBBBSSSSSAADSSSSK...",
    "..........KDDDDDDBBBBBBDDDDDDDDDDDDDDDBBBBBBBBBBBBBBSSSSSSSSSSK..",
    "..........KDDHDDDBBBBBBDDDDDDDDDDDDDDDDBBBBBDDBBBBBBBBBSSSSDDDSK.",
    ".........KDDDHHHDDDDDBBDDDDDDDDDDDDDDDDBBBBBBBDDDBBBBBBBSSDDKDDK.",
    ".........KDDJHHHHHDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBDDDBBBBSSDKKBDK.",
    ".........KDDOJJHHHHHDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBDDDSSDDKKBDDK",
    ".........KDJTOOJJHHHHHDDDDDDDDDDDDDDDDDBBBBDDBBBBBBBBBBSSDKKKKBDK",
    "........KDDOTOOOOJJHHHHDDDDDDDDDDDDDDDDBBBBBSSDDBBBBBBBSSDKKKKBDK",
    "........KDHTOOOOOOOJJHHDDDDDDDDDDDDDDDDBBBBBBBSSSDDDBBBSSDKKKKBDK",
    "........KDOTOOOOOOJJJHDDDDDKKKDDDDDDDDDDDBBBBBBBBSSBDDDSSDDKKBDDK",
    "........KHTOOOOOOOJJHHDDDDDK..KKKKDDDDDDDDDDDBBBBBBSSSBDSDDKKBDDK",
    ".......KDHTOOOOOOJJJHHDDDDK.......KKDDDDDDDDDDDDBBBBBBSSSDDDKDDDK",
    ".......KHTOOOOOOJJJHHDDDDDK........KDDBDDDDDDDDDDDDDBBBBSSDDDDDK.",
    "......KDHTOOOOOOJJJHHDDDDDDK.......KDBDDDKKDDDDDDDDDDDDDBSDDDDDK.",
    "......KHTOOOOOOJJJJHHDDDDDDDK......KDBDDDK.KKKKDDDDDDDDDDDSDDDK..",
    ".....KDHTOOOOOJJJJHHDDDKKDDDDK....KDBDDDK......KKKKDDDDDDDDDKK...",
    ".....KDTOOOOOJJJJJHHDDDKKKDDDDK..KDDBDDDK..........KKKKDDDKK.....",
    "....KDHTOOYYOJJJJHHDDDBDDKKKDKKKKDDBDDDK...............KKK.......",
    "....KDTOOYYYOHJJJHHDDDDBBDDDDDDDDBBDDDK..........................",
    "...KDHOOOYYOOHJJHHDDDDDDDBBBBBBBBDDDDK...........................",
    "...KDHOOOOOOHHJJHHDDDDDDDDDDDDDDDDDDK............................",
    "..KDHOOOOOHHHJJJHDDDDKKDDDDDDDDDDDKK.............................",
    "..KDHOOOOOJJJJJJHDDDK..KKDDDDDDDDK...............................",
    ".KDHOOOOOOJJJJJHHDDDK....KKKKKKKK................................",
    ".KDHOOOOHHHJJJJHHDDDK............................................",
    "KDHHHJHHJJJHHJJHHDDDK............................................",
    "KDHHHJJJJJJJJJJHHDDK.............................................",
    ".KDHHHJJJJJJJJHHDDDK.............................................",
    ".KDDHHHHJJJJJJHHDDDK.............................................",
    ".KDDDDHHHHHHJJHHDDDK.............................................",
    "..KKDDDDDHHHHHHHDDK..............................................",
    "....KKDDDDDDDHHHDDK..............................................",
    "......KKKDDDDDDDDDK..............................................",
    ".........KKDDDDKKK...............................................",
    "...........KKKK.................................................."
  ] };
  const cylinder = { x: -14, y: -22, rows: [
    "...K.KK....................",
    "..KBKSSKKK.................",
    ".KBAAAASSSKK...............",
    ".KACAWWAAASSKKK............",
    "KBCCCCCWWWAASSSKKK.........",
    "KBCCAAACCCWWAAASSBK........",
    "KBCCAAAAAACCWWAAASKKK......",
    "KBCCAAAAAAAACCCAAABBSKK....",
    "KBCCAAAAAAAAAAACCASSABBK...",
    "KBCCAAAAAAAAAAAAAADSASBBK..",
    "KBCCAAAAAAAAAAAAAASASSBBK..",
    "KBCCAAAAAAAAAAAAADSASSSBDK.",
    "KBCCAAAAAAAAAAAAADSASSSBBK.",
    "KBCCSSSAAAAAAAAAADSASSSBBK.",
    "KDCCSSSSSSAAAAAAADSASSSBBDK",
    "KDBBSSSSSSSSAAAAADSASSSBBDK",
    ".KDABSSSSSSSSSSAADSSSSSBBDK",
    ".KDDAAASSSSSSSSSSDBSSSSBBDK",
    "..KDDBBAAASSSSSSSSBSSSBBBDK",
    "...KDDDBBBAASSSSSSDBSSBBBDK",
    "....KDDDDDBBAAASSBDBBBBBBDK",
    ".....KKDDDDDBBBAABDDBBBBDK.",
    ".......KKKDDDDDBBBBDDBBDDK.",
    "..........KKDDDDDDDDDDDDDK.",
    "............KKKDDDDDKDDKK..",
    "...............KKKKK.KK...."
  ] };
  const grooves = { x: -7, y: 0, rows: [
    ".BBBBBBB.",
    "BDDDDDDDB",
    ".BBBBBBB.",
    ".........",
    ".........",
    ".........",
    ".BBBBBBB.",
    "BDDDDDDDB",
    ".BBBBBBB."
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
    const t = frame % 40;
    paint(pistol);
    paint(cylinder);
    const step=pulse(t,4,19,23,34);
    const rotate=Math.round(step*6);
    each(grooves,(x,y,c)=>{
      const v=-14+((y+1+rotate)%12)+Math.floor((x+2)*.34);
      dot(x,v,c);
    });
    if(t>=10&&t<=22){
      const x=-10+(t-10);
      line("W",x,-16+Math.floor((x+2)*.34),x+2,-16+Math.floor((x+4)*.34));
    }
    return canvas;
  };
})();
return revolver_iso;
},
function(){
const chessking_iso = (() => {
  // チェスのキング　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffdee", O: "#b17b59", H: "#835045",
    F: "#ffe8b8", I: "#ecbc86"
  };
  const king = { x: -20, y: -33, rows: [
    "..................HHHH...................",
    "...............HHHIIIIHH.................",
    "..............HIIIIIIFFFH................",
    "..............HIIIFFFFFIH................",
    "..............HIIIFFWFFIHHHH.............",
    "..............HIIIFFWFFIIIIIHH...........",
    ".............HHIIIFFWFFIIFFFFFH..........",
    ".........HHHHIIIIIFFWFFIFFFFFFH..........",
    "........HOOOOOOIFFFFWFFIFFFFFFH..........",
    "........HOOOFFFFWWWWWFFIFFFFFFH..........",
    "........HOOOFFWWFFFFFFFIFFFFFFH..........",
    "........HOOOFFFFFFFFFFFIFIIIIIH..........",
    "........HOOOFFFFFFFFFFFIIHHHHHF..........",
    "........HOOOFFFFFFFFFFFIHWWWWWWFF........",
    ".......WWHHOFFFFOOFFFFFIHFFFFWWWFF.......",
    "......WWWWWHHHHOOOFFFFFIHFFFFFFWWFF......",
    ".....FWWWWWFFFHOOOFFFFFIHFFFFFFFWFFF.....",
    ".....FWWWWWFFFHOOOFFFFFIHFFFFFFFWFFF.....",
    ".....FFWWWWFFFHOOOFFFFFIHFFFFFFFFFFF.....",
    ".....IFFWWWWFFFHHOFFFHHHFFFFFFFFFFFI.....",
    ".....HIFFFFWWWFFFHHHHFFFFFFFFFFFFFIH.....",
    "......HIFFFFFFWWWWFFFFFFFFFFFFFFFIH......",
    "......HHIIFFFFFFFFFFFFFFFFFFFFFIIHH......",
    ".......IHHIIIIFFFFFFFFFFFFFIIIIHHO.......",
    ".......IIIHHHHIIIIIIIIIIIIIHHHHOOH.......",
    "........IIFWFHHHHHHHHHHHHHHHIIIOH........",
    "........FIIFWFFFFFFFFFIIIIIIIIOOF........",
    "........FFIFWFFFFFFFFFIIIIIIIIOFF........",
    "........FFIIFWFFFFFFFFIIIIIIIOHFF........",
    "........IWFIIWWFFFFFFFIIIIIIHHFFI........",
    "........HIWWIIIWWFFFFFIIIOOOHFFIH........",
    "........HHIIWIIIIIIIIIIIIOOHFIIHH........",
    "........OHHIIIIIIIIIIIIIIOIIIIHHH........",
    ".........OIHHHIIIIIIIIIIIIIHHHHH.........",
    "..........IIIIHHHHHHHHHHHHHOHHH..........",
    "...........IIIIIIIIIIIIIOOOOHH...........",
    "............FFIIIIIIIIIIOOOHH............",
    "...........FFFFFWWFFFFFFIOOHHH...........",
    "...........FFFFFWWFFFFFFIOOOHH...........",
    ".........IFFFFFFWWFFFFFFIOOOHHHO.........",
    "......FOIFFFFFFFWWFFFFFFIIOOHHHHOO.......",
    "....FFIIIFFFFFFWWWFFFFFFFIOOOHHHOOO......",
    "...FFOIIFFFFFFFWWWFFFFFFFIIOOOHHHOOO.....",
    "..FFOIWIIFFFFFFWWWFFFFFFFIIOOOHHOOOOOI...",
    ".FFFOIIWIFFFFFFWWFFFFFFFFFIIOOOHOOOOOFI..",
    ".FFFOOIIWIFFFFWWWFFFFFFFFFIIOOOOOOOOOFIH.",
    ".FFFOHOIIWWIFFWWWFFFFFFFFFIIOOOOOOOHOFII.",
    "IFFFOHIOIIIWWWWWWFFFFFFFFFIOOOFFOOOHOFIIH",
    "IFFFFHHHOOIIIIWWWWWWWWWWOOOFFFOOOHHHFFIIH",
    "IIFWFHHHHIOOOOIIFFFFFFFFFFFOOOOOHHHHFIIHH",
    "IIIFWWHHHHHHIIOOOOOOOOOOOOOOOHHHHHHFIIIHH",
    "IIIIFFWHHHHHHHHHHIOOOOOOHHHHHHHHHHFIIIOHH",
    "IIIIIIFFWHHHHHHHHHHHHHHHHHHHHHHHFIIIOOOHH",
    "IIIIIIIIIFFWHHHHHHHHHHHHHHHHHFIIIIOOOOOHH",
    "IIIIIIIIIIIIFFFFFHHHHHHHFFFIIIIIOOOOOOOOH",
    ".IIIIFFIIIIFFFIIIIIIIIIIIIIIIIIIOOOOOOOO.",
    "..IIIIIFFIFFFFFFFFFIIIIIIIIIIIIIOOOOOOO..",
    "...IIIIIIFFFFFFFFFFIIIIIIIIIIIIIOOOOOO...",
    "....IIIIOOFFFFFFFFFIIIIIIIIIIIOOOOOOO....",
    "......IIIIOOOFFFFFFIIIIIIIOOOOIIOOO......",
    "........IIFFFOOOOOOOOOOOOOIIIIIIO........",
    "..........IIFFFFFFFIIIIIIIIIIOO..........",
    "...............IIIIIIIIIIO..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const bow=pulse(t,1,13,16,30)-.27*pulse(t,26,33,36,44);
    drape(king,(x,y)=>[x+Math.max(0,16-y)*.14*bow,y]);
    if(t>28&&t<40)shine(-3,-25,Math.min(3,40-t,t-28));
    return canvas;
  };
})();
return chessking_iso;
},
function(){
const chessqueen_iso = (() => {
  // チェスのクイーン　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#150f27", D: "#271c3b", B: "#422c59", S: "#69528b",
    A: "#ab92d3", C: "#ead8f9", W: "#fffefa", i: "#c8a2ff"
  };
  const queen = { x: -20, y: -30, rows: [
    "...................KKK...................",
    ".................KKAAAKK.................",
    "................KCCCCAASK................",
    "...............KACCWCAASSK...............",
    "...............KCWWCCAASSK...............",
    "............K.KAACCCAASSSBKKK............",
    "...........KDKKSAAAAAASSSDDDDK...........",
    "...K.......KDDKSAAAASSSSBDDDDK...........",
    "..KDK.....KDDSDKSSSSSSSBDDDDDDK......K...",
    "..KDAK....KDDSBDSSSSSSBDDDDDBDK.....KDK..",
    "...KSAK...KDSASDKBBBBBDDDDDASBDK...KSDK..",
    "...KBADK.KDDSCSBDKDDABDDDDDASBDK..KSBK...",
    "...KDSAKKKDBACSSDDDSABBDDDDASBBDK.KSBK...",
    "....KBABBKDBACSSBDSSDBBBDDASBSBBKKSBK....",
    "....KDSABBBAACASSSSSDDBBDDABBSBBDSBBK....",
    ".....KBASBBAACASSSSDASDBBBABBSBSSBBK.....",
    ".....KDSASAAAACSSSSDASDBBABBBSSBSBBK.....",
    ".....KDBASAAAACSSSSDSABDBBBBBBBSBBK......",
    "......KDSSSAAAAASSDSSASBBBBBBBSBBBK......",
    "......KDBSSSAAAAASDSSSSSSBBBBBBBBK.......",
    "......KDDSSSSSAAASSSSSSSSSSBBBBBBK.......",
    ".......KDBSSSSSSAASSSSSSSSSSBBBBK........",
    ".......KDDBSSSSSSSSSSSSSSSSSBBDBBK.......",
    ".......KBDDDDSSSSSSSSSSSSBBBDDBBBK.......",
    ".......KBBDDDDDSSSSBBBBBBBDDBBBBBK.......",
    ".......KABBBDDBDDDDDDDDDDDBBBBBBAK.......",
    ".......KDACBBDDDDDDDDDDDDDDBBBBADK.......",
    ".......KBDACCBBBBBBBBBBBBBBBBAADDK.......",
    ".......KBBDDACCCCBBBBBBBBBAAADDDDK.......",
    "........KBSSDDDAACCCCAAAAADDDDDDK........",
    ".........KSSSSDDDDDDDDDDDDDBDDDK.........",
    "..........KKSSSSSSSSSSSSBBBBDKK..........",
    "............KKSSSSSSSSSSBBBKK............",
    "............KSSSCSSSSSBBBDDDK............",
    "............KSSSCSSSSSBBBDDDK............",
    "...........KSSSSCSSSSSBBBDDDDK...........",
    ".........KKDSSSCSSSSSSBBBDDDDDKK.........",
    ".......KKDDSSSSCSSSSSSBBBDDDDDDDKK.......",
    "......KDDDSSSSCSASSSSSBBBDDDDDBDDDK......",
    "....KKDDDSSSSSCSSSSSSSBBBBDDDDDBDDDK.....",
    "...KADDDSSSSSCSSSSSSSSBBBBDDDDDBBDDDK....",
    "..KABDDSSSSSSSSSSSSSSSBBBBDDDDDBBBDDBK...",
    ".KAADDSSSSSSSSSASSSSSSBBBBBDDDBBBBBDDSK..",
    "KAABDDSSASSSSSSASSSSSSBBBBBDDBBBBBBDDBSK.",
    "KAABDDSSSAASSSSASSSSSSBBBBBBBBBBBBBDDBSSK",
    "KAABBDDSSSSAASSBBBBBBBBBBBBBBBBBBBDDBBSSK",
    "KAAABDDDSSSSSAAAAABBBBBBBBAAASSBBDDDBSSSK",
    "KAACBBDDDSSSSSBBBBAAAAAAASSSSBBBDDDBBSSSK",
    "KSAACBBDDDDSSBBBBBBBBBBSSBBBBBDDDDBBSSSSK",
    "KBSAACCBBDDDDDDBBBBBBBBBBBDDDDDDBBSSSSSDK",
    "KBSSAAACCBBDDDDDDDDDDDDDDDDDDDBBBSSSSSDDK",
    "KBSSSSAAACCCBBDDDDDDDDDDDDDBBBASSSSSSDDDK",
    "KBSSSSSSSAAACCCCCCBBBBBBBAAASSSSSSSBSSDDK",
    ".KSSSSSSSSSSSSAAAAAAAAASSSSSSSSSBBSSDDDK.",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSBBBBSSBBDDK..",
    "...KSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDK...",
    "....KSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBDK....",
    ".....KKSSSSSSSSSSSSSSSSSSSSBBBBBBBKK.....",
    ".......KKKSSSSSSSSSSSSSSSSSBBBBKKK.......",
    "..........KKKKKKSSSSSSSSSKKKKKK..........",
    "................KKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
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
    const up=-Math.round(4*pulse(t,1,17,21,39));
    paint(queen,0,up);
    for(let i=0;i<5;i++){
      const flash=pulse(t-i*4,5,8,9,12);
      const x=[-16,-7,0,8,16][i],y=[-21,-23,-25,-23,-21][i];
      if(flash>0)shine(x,y+up,Math.round(flash*2),i===2?"W":"i");
    }
    return canvas;
  };
})();
return chessqueen_iso;
},
function(){
const chessrook_iso = (() => {
  // チェスのルーク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#26192c", W: "#fffdee", O: "#b17b59", H: "#835045",
    F: "#ffe8b8", I: "#ecbc86"
  };
  const rook = { x: -24, y: -30, rows: [
    "......KKKK.............................KKKK......",
    ".....KWWWIKKK.......................KKKIWWWK.....",
    "...KKWWWWWWWFK.....................KFWWWWWWWKK...",
    "..KWWWWWWWWWFK.......KKKKKKKK......KFWWWWWWWWWK..",
    ".KWWWWWWWWWWWK.....KKWWWWWWWWKK....KWWWWWWWWWWWK.",
    ".KWWWWWWWWWWWFK...KWWWWWWWWWWWWK..KFWWWWWWWWWWWK.",
    ".KFWWWWWWWWWWWKKKKWWWWWWWWWWWWWKKKKWWWWWWWWWWWFK.",
    ".KFFFFWWWWWFFHFFFFWWWWWWWWWWWWWFFFFHFFWWWWWFFFFK.",
    ".KFFFFFFFFFFFHFFFFWWWWWWWWWWWWIFFFFHFFFFFFFFFOOK.",
    ".KFFFFFFFFFFIHFFFOWWWWWWWWWWWWIOFFFHIFFFFOOOOOOK.",
    ".KFFFFFFFFFIIHOOIIWWWWWWWWWWWWIIIOOHIIOOOOOOOOOK.",
    ".KFFFFFFFFFIIHIIFFFFFFFFFFFFFFIFFIIHIIOOOOOOOOOK.",
    ".KFFFFFFFFFIIHIFFFFFFFFFFFFFFFIFFFFHIIOOOOOOOOOK.",
    ".KFFFFFFFFFIIHIIIIFFFFFFFFFFFFIFFFFHIIOOOOOOOOOK.",
    ".KFFFFFFFFIIIHIIIHFFFFFFFFFFFFIIIIIHIIIOOOOOOOOK.",
    ".KFFFFFFFFIIIHIOOHFWFFFFFFFFFFIOOIIHIIIOOOOOOOOK.",
    ".KFFFFFFFFIIIHOOOHFWFFFFFFFFFFIOOOOOIIIOOOOOOOOK.",
    ".KFFFFFFFFIIIHOOOHFWFFFFFFFFFFIOOOOOIIIOOOOOOOOK.",
    ".KFFFFFFFFIIIHOOOHFWFFFFFFFFFFIOOOOOIIIOOOOOOOOK.",
    "..KFFFFFFFIIIHIIIHFWFFFFFFFFFFIIIIIOIIIOOOOOOOK..",
    "..KHFFFFFFIIIHIIIHFWFFFFFFFFFFIIIIIOIIIOOOOOOHK..",
    "..KIHHFFFFIIIIIIIHFFFFFFFFFFFFIIIIIOIIIOOOOHHHK..",
    "..KIIHHIFFFIIHHIIHFFFFFFFFFFFFIIIOOOIIOOOIHHHHK..",
    "..KOIIHHHHIIIIFHHHFFFFFFFFFFFFOOOFFIIIIHHHHHHHK..",
    "..KOOIFFHHHHIIIIIIIIIIIIIIIIIIIIIIIIIHHHHOOHHHK..",
    "...KOOWFFFHHHHHHHIIIIIIIIIIIIIIIHHHHHHHOOOOHHK...",
    "....KOIWWFFFFHHHHHHHHHHHHHHHHHHHHHHHIIOOOOHHK....",
    ".....KIIIWWFFFFFFHHHHHHHHHHHHHHHIIIIIIOOHHHK.....",
    "......KIIIIWWWFFFFFFFFFFFFFFFFFIIIIIIOHHHHK......",
    ".......KKIIIIIWWWWWWWWWWWWWWWWFIIOOOOOHHKK.......",
    ".........KIIIIIIIIIIIIIIIIIIIIIOOOOOOOHK.........",
    ".........KIIIFFWIIIIIIIIIIIIIIIOOIIOOOHK.........",
    ".........KIIIFFWWWWFOOOOOOOOOFIIIIIOOOHK.........",
    ".........KIIIFFWWWWFFFFFFFFFFFIIIIIOOOHK.........",
    ".........KIIIFFWWWWFFFFFFFFFFFIIIIIOOOHK.........",
    ".......KKIIIIFFWWWWFFFFFFFFFFFIIIIIOOOHHKK.......",
    "......KFFIIIIFFWWWWFFFFFFFFFFFIIIIIOOOHHFFK......",
    ".....KFFFIIIIFFWWWWFFFFFFFFFFFIIIIIOOOHHFFFK.....",
    "....KFFFFIIIIFFWWWWFFFFFFFFFFFFIIIIOOOIHFFFFK....",
    "....KFFFFIIIIFFWWWWFFFFFFFFFFFFIIIIOOOIHFFFFK....",
    "....KFFFFIIIFFFWWWWFFFFFFFFFFFFIIIIOOOIHFFFFK....",
    "...KFFFFFIIIFFFWWWWFFFFFFFFFFFFIIIIOOIHHFFFFFK...",
    "..KFOIWFFFIIFFFWWWWFFFFFFFFFFFFIIIIOOIOFFFFIOFK..",
    ".KFFOIFWFFFIFFFWWWWFFFFFFFFFFFFIIIIOIIFFFFFIOFFK.",
    ".KFOOIIFWWFFFFFWWWWFFFFFFFFFFFFIIIIIOFFFFFIHOOFK.",
    "KFFOOOHIIFWWFFFWWWWFFFFFFFFFFFFIIIIOFFFFIIHHOOFFK",
    "KFFOOOOHIIIFWWFFWWWFFFFFFFFFFFFIIFFFFFIIIHHHOOFFK",
    "KFFFOHOOIHIIIFWWWFFFFFFFFFFFFFFFFFFFIIIHHHHHOFFFK",
    "KIFWOOHOIIHHIIIIIWWWWWWWWWWWFFFIIIIIIHHHHHHOOFFHK",
    "KIFFWOOHHIIIIHHHIIIIIIIIIIIIIIIIIHHHOHHHHHOOFFFHK",
    "KIIFFWWOHHIIIIIIIHHHHHHHHHHHHHHHOOOOOHHHHOOFFFHHK",
    "KIIIFFFWOHHHHIIIIIIIIIIIIIIIIIOOOOOOHHHHOFFFFOHHK",
    "KIIIIFFFWWOOHHHHHIIIIIIIIIIIIIOOHHHHHOOFFFFFOOHHK",
    ".KIIIIIFFFWWWOOHHHHHHHHHHHHHHHHHHHOOFFFFFFOOOOHK.",
    "..KIIIIIFFFFFWWWFOOOHHHHHHHHHOOOFFFFFFFFIOOOOOK..",
    "...KIIIIFFFFFFFFWWWFFFFFFFFFFFFFFFFFFIIIIOOOOK...",
    "....KIIIFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIOOOOK....",
    ".....KIIFFFFFFFFFFFFFFFFFFFIIIIIIIIIIOOOIOOK.....",
    "......KKIFFFFFFFFFFFFFFFFFFIIIIIOOOOOIIIIKK......",
    "........KKFFFFFFFFFFFFFFFFFIOOOOIIIIIIIKK........",
    "..........KKKIFFFFFFFFFFFFFIIIIIIIIOKKK..........",
    ".............KKKKKIIFFFFFFFIIIIKKKKK.............",
    "..................KKKKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 38, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const slide=pulse(t,6,15,21,33);
    const x=Math.round(8*slide*(2-slide));
    paint(rook,x);
    if(t>=12&&t<24)span(x-10+(t-12),-4,6,"W");
    return canvas;
  };
})();
return chessrook_iso;
},
function(){
const chessbishop_iso = (() => {
  // チェスのビショップ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#151329", D: "#201b35", B: "#313359", S: "#485785",
    A: "#859bc8", C: "#ccfaff", n: "#bdffff"
  };
  const bishop = { x: -20, y: -29, rows: [
    "..................KKKKK..................",
    ".................KACCASK.................",
    "................KCCCCAASK................",
    "...............KACCCCAASBK...............",
    "...............KACCCCAASBK...............",
    ".............KKBAAAAAASSBBKK.............",
    "............KBBBSAAAASSBDBBBK............",
    "...........KBBBSBSSSSSBDDBBBK............",
    "..........KBBSSSABSBBBDDBBBBK............",
    ".........KBBSSSAAADDDDDSSBBK.............",
    "........KBBSSAAAAAAAASSSSBK.....K........",
    ".......KBBBSAAACCAAAASSSSK.....KDK.......",
    ".......KSSSSACCCCAAASSSSSK....KSBK.......",
    "......KSSSSAACCCAAAASSSSK....KSBDDK......",
    "......KSSSSACCCCAAASSSSK....KSBDDDK......",
    "......KSSSAACCAAAAASSSSK...KSBBDDDK......",
    "......KSSSAAAAAAAASSSSK...KSBBSDDDK......",
    "......KBSSSAAAAASSSSSKKKKKSDBBSDDDK......",
    "......KBSSSAAAASSSSSDDDDDSDBBSDDDDK......",
    "......KBBBSSSSSSSSSDDDDDSDBSSDDDDDK......",
    ".......KBBBBBSSSSBBDDDDSDBSDDDDDDK.......",
    ".......KBBBBBBBBBBBDDDSDSSDDDDDDDK.......",
    ".......KDBBBBBBBBBBBDSDSDDDDDDDDDK.......",
    "......KADDDBBBBBBBBBBDDDDDDDDDDDDAK......",
    "......KADDDDDDDDDDDDDDDDDDDDDDDDDAK......",
    "......KAADDDDDDDDDDDDDDDDDDDDDDDAAK......",
    "......KBAACCDDDDDDDDDDDDDDDDDDDAABK......",
    "......KSBAAACCCDDDDDDDDDDDDDDAAABDK......",
    "......KBSBBAAAACCCDDDDDDDAAAAABBDDK......",
    "......KBBAABBBBAAAAAAAAAAABBBBBBDDK......",
    ".......KBSSAAAABBBBBBBBBBBSSSBDDDK.......",
    "........KSSSSSAAAAAAAAAAASSBBDDDK........",
    ".........KKSSSSSSSSSSSSSBBBBBDKK.........",
    "...........KBBSSSSSSSSSSBBBDDK...........",
    "..........KBBBCBSASSBBBBBDDDDDK..........",
    ".........KBBBBCBSASSBBBBBDDDDDDK.........",
    ".......KKBBBBBCSAASSBBBBBDDDDDDBKK.......",
    "......KBBBBBBCBSAASSBBBBBBDDDDDDBBK......",
    ".....KBBBBBBBCSSAASSBBBBBBDDDDDDDBBK.....",
    "...KKBBBBBBBBBSSAASBBBBBBBBDSSDDDBBBK....",
    "..KABBBBBBBBBBSAASSBBBBBBBSSDDDDDBBBBK...",
    ".KAADBABBBBBBBSAASSBBBBBSSBDDDDDBBBBDSK..",
    "KAAADBBABBBBBSSAASSBBBBBBBBBDDDBBBBBDSSK.",
    "KAAADBBBABBBBSAAASSBBBBBBBBBDBBBBBBBDSSSK",
    "KAAABDBBBAABBBAAASSBBBBBBBBBBBBABBBDBSSSK",
    "KAAAADDDBBBAAAABBBBBBBBBBBBBBAABBDDDSSSSK",
    "KAAAAADDDDBBBBBAAAAAAAAAAAAAABBDDDDASSSSK",
    "KSACAAADDDDDDBBBBBBBBBBBBBBBDDDDDDASSSSSK",
    "KBSACCAADDDDDDDDDDDDDDDDDDDDDDDDDASSSSSDK",
    "KBSSSACCAADDDDDDDDDDDDDDDDDDDDDASSSSSSDDK",
    "KBSSSSSACCCADDDDDDDDDDDDDDDDDASSSSSSDDDDK",
    ".KSSSSSSSSACCCCCCDDDDDDDAAASSSSSSSSBDDDK.",
    "..KSSSSSSSSSSSSAAAAAAASSSSSSSSSSBBBBDDK..",
    "...KSSSSSSSAASSSSSSSSSSSSSSSBBBBBBBBDK...",
    "....KKSSSSSAAAAAAAASSSSSSSSBBBBBBBBKK....",
    "......KBSSSAAAAAAAASSSSSSSSBBBBBBDK......",
    ".......KKKBAAAAAAAASSSSSSSSBBBDKKK.......",
    "..........KKKBBBBAASSSSSBBBBKKK..........",
    ".............KKKKKKKKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 43, 1, 1);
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
    const shift=pulse(t,3,14,22,40);
    const step=Math.round(6*shift);
    paint(bishop,step,-step);
    if(t>=13&&t<=19){
      const p=t-13;
      stroke(2+p+step,-8-p-step,3+p+step,-9-p-step,2,"n");
    }
    return canvas;
  };
})();
return chessbishop_iso;
}
]);
