window.pixelBatch("431-iso",[
function(){
const saxophonist_iso = (() => {
  // 街角のサックス奏者　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", b: "#2a56ae", s: "#cc7751", a: "#202e63",
    t: "#ffdab3", i: "#cbb7ff", g: "#7241b1", F: "#fff2ce",
    J: "#aa5128", j: "#482333", f: "#49266a"
  };
  const shoes = { x: 3, y: 33, rows: [
    ".....................KKK..........",
    "...................KKDDDKK........",
    "..................KBBBBBDDK.......",
    ".................KBBBBBBBDqK......",
    ".....KKK.........KBBBBBBBDDK......",
    "...KKDDDKK......KqBBBBBBBDDqK.....",
    "..KBBBBBDDK.....KqBBBBBBBDDqK.....",
    ".KBBBBBBBDqK....KqBBBBBBBDDqK.....",
    ".KBBBBBBBDDK....KqBBBBBBBDDqK.....",
    "KqBBBBBBBDDqK...KqBBBBBBBBDqK.....",
    "KqBBBBBBBDDqK...KqBBBBBBBBDDK.....",
    "KqBBBBBBBDDqK...KqBBBDDDDDDDqK....",
    "KqBBBBBBBDDqK...KqBDDDDDDDDDDKK...",
    "KqBBBBBBBBDqK....KDDDDDBBBBBDDDK..",
    "KqBBBBBBBBDDK....KDDDDDDDDDDBBDDK.",
    "KqBBBDDDDDDDqK...KDDDDDDDDDDDDDDDK",
    "KqBDDDDDDDDDDKK..KCDDDDDDDDDDDDDDK",
    ".KDDDDDBBBBBDDDK.KCCDDDDDDDDDDDDDK",
    ".KDDDDDDDDDDBBDDKKqCCCDDDDDDDDDDCK",
    ".KDDDDDDDDDDDDDDDKKqCCCCCDDDDDCCCK",
    ".KCDDDDDDDDDDDDDDKKqqqCCCCCCCCCCK.",
    ".KCCDDDDDDDDDDDDDK.KqqqqqCCCCCKK..",
    ".KqCCCDDDDDDDDDDCK..KKqqqKKKKK....",
    "..KqCCCCCDDDDDCCCK....KKK.........",
    "..KqqqCCCCCCCCCCK.................",
    "...KqqqqqCCCCCKK..................",
    "....KKqqqKKKKK....................",
    "......KKK........................."
  ] };
  const player = { x: -3, y: -3, rows: [
    ".............KKKK............KK..............",
    ".........KKKKqqqqKKKK....KKKKqqKK............",
    ".......KKqqqqaaaaqqqqKKKKqqqqaaqqKK..........",
    "......KqqaaaaaaaaaaaaqqqqaaaaaaaaqqK.........",
    ".....KqaabbbbbbbbbbaaaaaaaaaaaaaaaaqK........",
    ".....KqabbbbbbbbbbbbbaaaaaaaaaaaaaaqK........",
    "....KqaabbbbbbbbbbbbbbbbaaaaaaaaaaaaqK.......",
    "....KqabbbbbbbbbbbbbbbbbbbaaaaaaaaaaqK.......",
    "...KqaabbbbbbbbbbbbbbbbaaaaaaaaaaaaaqK.......",
    "...KqabbbbbbbbbbbbaaaaaaaaaaaaaaaaMMqK.......",
    "...KqbbbbbbbbbbaaaaaaaaaaaaaaaMMMMMMaqK......",
    "..KqabbbbbbbbbaaaaaaaaaaaaMMMMMMMMRRaqK......",
    "..KqbbbbbbbbbaaaaaaaaaaMMMMMMMRRRRRRMqKK.....",
    ".KqabbbbbbbbaaaaaaaMMMMMMMMRRRRRaaaaMqqqKKK..",
    "KqMMMMMMbbbaaaaMMMMMMMMRRRRRaaaaabbbbbaaqqqK.",
    "KqMRRRMMMMMMMMMMMMMMRRRaaaaabbbbbaaaaabbbaaqK",
    "KqMMMMRRRRRRMMMMRRRaaaabbbbbaaaaaaaaaaaaaaqK.",
    "KqMMMMMMMMaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaqK..",
    "KqaaaaaaabbbbbbbbbaaaaaaaaaaaaaaaaBBBaaqqK...",
    "KqbbbbbbbaaaaaaaaaaaaaaaaaaaBBBBBBaaaaqKK....",
    "KDqqaaaaaaaaaaaaaaaaaaBBBBBBaaaaaaqqqqKK.....",
    "KDDBqaaaaaaaaaBBBBBBBBaaaaaqqqqqqqDDDDqqK....",
    "KDDDBqaBBBBBBBaaaaaaqqqqqqqDDDDDDDqqqqqqK....",
    "KDDDDDqqqqqqqqqqqqqqqqqqqqqqqqDqqqqSqqqqK....",
    "KDDDDDDDDtttDDDDDDqqqqqqSSSqqqDqqSSqqqqK.....",
    "KDDDDDDDDtttDDDDDDDqqqSSqqqqqqssqqqqqqqK.....",
    ".KDDDDDDDstttssssHsqqSqqqqqqqsssqqqqqqHK.....",
    ".KDDDDDDDsssssssHHsqqqqqqqqqqsssqqqqqHK......",
    "..KDDDDDDDssssHHHsssqqqqqqqqsssHHHqqHHK......",
    "..KDDDDDDDDHHHHHsssssqqqqqqsssHHHHHHHK.......",
    "...KDDDDDDDDDHHssssssssqqqssHHHHHHHHHK.......",
    "....KqDDDDDDDDDHHssssssssHHHHHHHHHHHgK.......",
    ".....KKqDDDDDDDDHHHHHHHHHHHHHHHHHHHgggK......",
    ".......KDqqqqqqqqHHHHHHHHHHHHHHHHHggggfK.....",
    "......KDDffqqqqqqqqHHHHHHHHHHHHHggggggfK.....",
    "......KDDffggigggqffWHHHHHHHHHggggggggffK....",
    "......KDDfggggigggggWWDDDDDDDgggggggggffK....",
    "......KDffgggggigggggiWDDDDDDggggggggfffK....",
    "......KDffggggggigggiiWWDDDDDggggggggfffK....",
    ".....KDDfgggggggigiiggiWDDDDWfggggggffffK....",
    ".....KDDfggggggggiggggigWDDDWfgggggffffK.....",
    ".....KDDfgggggggggggggiffWDDWffffffffffK.....",
    ".....KDDggggggggggggggfifWWDWfffffffffK......",
    ".....KDfggggggggggggggfiffWWfffffffffK.......",
    ".....KDfgggggggggggggffffffWfffffffDDK.......",
    "....KDDgggggggggggggfffffffffffffffDDK.......",
    "....KDDgggggggggggGGfffffffffffffffDDK.......",
    "....KDDggggggggfffGGffffffffffffffDDK........",
    "....KDgggggfffffffffDfffffffffffffDDK........",
    "....KDggffffffffffDDDDDffffffffffDDDK........",
    "...KDDffffffffffDDDKKKDDDffffffDDDKK.........",
    "...KDDffffffffDDDKK...KKDDDffDDDKK...........",
    "...KDDDDDDDDDDDKK.......KKKDDDKK.............",
    "....KKKKDDDDDKK............KKK...............",
    "........KKKKK................................"
  ] };
  const sax = { x: 3, y: 25, rows: [
    "...........................KKK...........KKKKKKKKK......",
    "........................KKKYOOK........KKFFFFFFFFFKK....",
    ".......................KqqqqYOOKK.....KFFFFFFHYYYYFFK...",
    ".......................KqqqqqqqOOK...KFYFHjjjjjjjjjYFK..",
    ".......................KqqqqqqqYOOKKKFFFHjjjjjjjjjjjYFK.",
    "....KKKKK...............KHqqqqqtttssFFHHjjjjjjjjjjjjjYFK",
    "...KiiiggK...............KHHGGtttttssYHHHjjjjjjjjjjjHYYK",
    "..KiiiiiggK...............KHHOtttttssYHHHHjjjjjjjjjHHYYK",
    ".KiiiiiiiggKK..............KYsttttsssHYHHHHHHHHHHHHHYYJK",
    "KfiiiiiiiiiggK.............YYGtttssssHYYHHHHHHHHHHHYYJJK",
    "KgiiiiiiiiiiggK.KKKKKKKKK.GYGGJssssssHGYYYYYYHYYYYYYJJK.",
    "KfgiiiiiiiiiiggKiiiiiisssKKGGOssssssHKGGGYYYYYYYYYOJJK..",
    "KfggiiiiiiiiiiiiiiiitttttssKJYsssssHHKKGGGGGGGGGOOOJK...",
    "KffggiiiiiiiiiiiiisttttttsssYYYHHHHHK..KOGGGGGGGOOOOK...",
    ".KffggiiiiiiiiiiiitttttttssYYGYYOOHK...KOOGYGGGGGOOOK...",
    "..KffggiiiiiiiiiisttttttssGYGGJYOOHK....KOOGYGGGGOOK....",
    "...KffgggiiiiiiiissttttssssGGOYGOOHK....KOOGYGGGGOOK....",
    "....KffgggiiiiiiisssssssssssJHYGOOHK.....KOOGYGGOOOK....",
    ".....KfffggiiiiiiisssssssssHYYYOOHHK.....KOOGGGGOOK.....",
    "......KfffggggggggssssssssHYYGYOOHK......KHOOOGGOOK.....",
    ".......KKffgggggggggHssHHHGYGGJYOOK......KYYYGOOHK......",
    ".........KffffffffffffHHHKKGGOYYOOHK....KYYYGGOOHK......",
    "..........KfffffffffKKKKK.KHJGYYYOOKKKKKYYYGGOOHHK......",
    "...........KKKKKKKKK.......KHGYYYYYYYYYYYYGGOOHHK.......",
    "...........................KHHGYYYYYYYYYYGGOOHHK........",
    "............................KHGGYYYYYYYYGGOOHHK.........",
    "............................KHHGGGGGGGGGGOOHHK..........",
    ".............................KHHOOOOOOOOOOHHK...........",
    "..............................KHHHHHHHHHHHHK............",
    "...............................KHHHHHHHHHHK.............",
    "................................KKKKKKKKKK.............."
  ] };
  const fingers = { x: 25, y: 33, rows: [
    "........HHHH",
    "........stts",
    "........HHHH",
    ".........sts",
    ".HHHHH......",
    ".stttt......",
    "HHHHHH......",
    "sstttt......",
    ".HHHHH......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const sway=.079*Math.sin(t*Math.PI/12),angle=sway*180/Math.PI;
    paint(shoes);
    turn(player,16,40,angle,0,0,true);
    turn(sax,16,40,angle,0,0,true);
    turn(fingers,16,40,angle,0,t%8<4?1:-1);
    if(t%12<5)star(44,28+Math.round(27*sway),1,"F");
    return canvas;
  };
})();
return saxophonist_iso;
},
function(){
const icetortoise_iso = (() => {
  // 氷山ガメ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    P: "#ff8980", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    Z: "#10959a", X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const shell = { x: -1, y: -2, rows: [
    ".....................K........................",
    "....................KQK.......................",
    "....................KnK.......................",
    "...................KQCQK......................",
    "...................KnCQK......................",
    "...................KCCWQK.....................",
    "..................KQCCCQK.....................",
    "..................KnCCCQK.....................",
    ".................KQCCCCWQK......K.............",
    ".................KdCCCCWQK.....KQK............",
    ".................KCCCnCCQK.....KnQK...........",
    "................KQCnnnCCcQK...KQCQK...........",
    "..........K.....KdWnnncCcQK...KnCQQK..........",
    ".........KQK....KnWnnncccQQK.KQCCWQK..........",
    ".........KnQK..KQWnnnnccccQK.KnCCCQQK.........",
    "........KQCQKKKKdWnnnnccccQKKQWCCCcQK.........",
    "........KnCQQKKQWnnnnndcccQQKnCCCCWQQK........",
    ".......KQCCWQKKQWnnnnndccccQKWCCCCWcQK........",
    ".......KnCCCQQKdWnnnnndccccQQKCCnCCcQQK.......",
    "......KQWCCCcQKWnnnnnndccccQQKnnnCCccQK.......",
    "......KnCCCCWQQKnnnnnndcccccQKnnddCccQQK......",
    ".....KQWCCCCWcQKnnnnnndcccccQQKdddccccQK......",
    "....KKnCCCnCCcQQKnnnnndcccccQQKdddccccQQK.....",
    "...KKQWCnnnCCccQKnnnnddccccccQKdddcccccQKK....",
    "...KKnWnnnddCccQQKnddddccccccQQKddcccccQQK....",
    "..KKQWnnddddccccQKdddddccccccQQKddccccQQKaK...",
    "..KKnWndddddccccQQKddddcccccccQQKdccQQKKaaK...",
    "..KQWdddddddcccccQKddddcccccccQQKdQQQKaaaaK...",
    "..KdddddddddcccccQQKdddcccccQQQKQQQQKaaaaaK...",
    ".KQQQdddddddccccQQKddddcccQQQKKKQQKKaaaaaaQK..",
    "QKKKQQQdddddccQQKKQQQddcQQQKKbbbKKbbaaaaaaQK..",
    ".KcaKKQQQQddQQQKKKQQQQQQQKKbbbbbbbbaaaaacaQK..",
    ".KcaaaKKQQQQQQKbbbKKKQQKKbbbbbbbbbaaaaccaaQK..",
    ".KcaccaaKKQQKKbbbbbbbKKbbbbbbbbbaaaaccaaaaQK..",
    ".KcaaaccaaKKaaaaabbbbbbbbbbbbaaaaaccaaaaaaQK..",
    ".KbaaaaaccaaaaaaaaaaabbbbaaaaaaaccaaaaaaaaQK..",
    ".KbaaaaaaaccaaaaaaaaaaaaaaaaccccaaaaaaXaaQQK..",
    ".KbbXaaaaaaaccccccaaaaaaccccaaaaaaaaXXaaQQQK..",
    "..KbbXXaaaaaaaabaaccccccaabaaaaaaaXXaaQQQQKZK.",
    "..KabbbXXaaaabbaaaaaaaaaaaabaaaaXXaaaQQQQQKZK.",
    ".KdKabbbaXXXbaaaaaaaaaaaaaabaXXXaaaaQQQQQKZZK.",
    ".KddKabbbbaaaXXXXXaaaaaXXXXXbaaaaaQQQQQQKZZZK.",
    ".KddnKaaabbbaaaaaaXXXXXaaaaaaaaaQQQQQQQKdZZQK.",
    ".KddddKaaaaaaaaaaaaaaaaaaaaaaaQQQQQQQQKddddQK.",
    ".KdddddKKaaaaaaaaaaaaaaaaaaQQQQQQQQQKKddddddK.",
    ".KdddddddKQQaaaaaaaaaaaQQQQQQQQQQQQKKddddddddK",
    ".KZdddddddKKKQQQQQQQQQQQQQQQQQQQKKKZKdddddddQK",
    "..KddddddddddKKKQQQQQQQQQQQQQKKKddZZKdnddndZQK",
    "..KZdddddddddddQKKKKKKKKKKKKKddddZZZKdnnZnnQQK",
    "..KZddnddnddndZQK.....KddddddddddZZQKZZZZZQQK.",
    "..KZZdWndnnZnnQQK.....KddddddddddddQKZZZZZQK..",
    "...KZZZZZZZZZQQK......KZddddddddddddKKKKKKK...",
    "....KZZZZZZZZQK........KdddddddddddddK........",
    ".....KKKKKKKKK.........KZdddddddddddQK........",
    ".......................KZddnddnddndZQK........",
    ".......................KZZdWndnnZnnQQK........",
    "........................KZZZZZZZZZQQK.........",
    ".........................KZZZZZZZZQK..........",
    "..........................KKKKKKKKK..........."
  ] };
  const head = { x: 26, y: 11, rows: [
    "..................K.............",
    ".................KBK............",
    ".................KBK............",
    "................KBCBK...........",
    "................KBCBK...........",
    "................KCWBBK..........",
    "................KCWCBK..........",
    "...............KBCWCBBK.........",
    "...............KBWCCBBK.........",
    "...............KCWCCBBK.........",
    "..............KBCWCCBBBK........",
    "..............KBCWCCBBBK........",
    "..............KBWCCCCBBBK.......",
    "............KKdCWCCCCBBBdKK.....",
    "...........KdnBCCCCCCBBBBdZK....",
    "..........KdnnBBCCCCBBBBBddZK...",
    ".........KdnnnnBBBCBBBBBddddZK..",
    "........KdnnnnnnnBBBBBddddddZZK.",
    "........KdnnnnnnnnnBddddddddZZK.",
    ".......KddnnnnnnnnndKKKdddddZZZK",
    ".....KKddddnnnnnnndKKWWKdddZZZZK",
    "....KddddddddnnddddKKWWKdddZZZZK",
    "...KdddddddddddddddKKKKKddZZQZZK",
    "..KddddddddddddddddKBBBKdZZZZZQK",
    ".KddddddddddddddddddKKKdZZZZZZQK",
    "KQddddddZdddddddPPPddddZZZZZZQQK",
    "KZdddddddZdddddPPPPPdZZZZZZZQQQK",
    "KZdddddddZZdddddPPPZZZZZQQZQQQK.",
    "KZddddddddZZZZZZZZZZZZZZZZQQQK..",
    "KQZddddddddZZZZZZZZZZZZZQQQQK...",
    "KQZZddddddddZZZZZZZZZZQQQQQK....",
    "KQQZZddddddZZZQQQQQQQQQQQKK.....",
    ".KQQZZZZZZZZZZZZQQQQQQKKK.......",
    "..KQQZZZZZZZZQQQQQQKKK..........",
    "...KQQQQQQQQQQQQKKK.............",
    "....KQQQQQQQQKKK................",
    ".....KKKKKKKK..................."
  ] };
  const frost = { x: 43, y: 2, rows: [
    ".........WWWnn.....",
    "........WWWWWnn....",
    ".......WWWWWWnnn...",
    "......nWWWWWWnnnn..",
    ".....nWWWWWWnnnnn..",
    "..WWWWnWWWWnnnnnd..",
    ".WWWWWnnnnnnnnnnd..",
    ".WWWWWnnnnnnWWWWn..",
    "nWWWWWnnnnnWWWWWnn.",
    "nWWWWnnnnnnWWWWnnnd",
    "nnnnnnnnndnWWWnnnnd",
    ".nnnnnnnnWWnnnnnnnd",
    ".nnnnnWWWd.nnnnnnd.",
    "..dnnWddd.nnnnddd..",
    "...WWd..nn.........",
    "..W...nn..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 60;
    const k=(t+22)%60;
    const stretch=Math.min(1,Math.max(0,(k-5)/13),Math.max(0,(52-k)/14));
    paint(shell);
    paint(head,Math.round(7*(stretch-1)),-Math.round(2*stretch));
    if(k>=18&&k<38){
      const x=Math.floor(((k-18)%10)/2);
      paint(frost,x-3,-x);
      disc("W",46+x,13-x,2);
      star(55+x,6+x,2,"n");
    }
    if(k>9&&k<21)star(19,6,2,"W");
    return canvas;
  };
})();
return icetortoise_iso;
},
function(){
const meerkat_iso = (() => {
  // 見張りのミーアキャット　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", q: "#363047", h: "#512531",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const tail = { x: -6, y: 37, rows: [
    "...KKK...............................",
    "..KDDDK..............................",
    ".KDDDDDK.............................",
    ".KDDDDDDK.......................K....",
    "KjDDDDDDHK....................KKHKK..",
    ".KjDDDDDDHK.................KKOOOHHK.",
    ".KjDDDDDDHHK...............KOOOTOJHhK",
    ".KhjDDDDDDHHK............KKOOTTOOJHHK",
    ".KhjDDDDDDDDHKK......KKKKOOOTOOOJJHhK",
    "..KhjDDDDDDDDHHKKKKKKHHOOOTTOOJJJHHhK",
    "...KjjDDDDDDDDOHHHHOOOOOTTOOOJJJHHhhK",
    "....KjjDDDDDDDOOOOOOTTTTOOOJJJHHhhhK.",
    ".....KjjDDDDDDjTTTTTOOOOOJJJJHHhhhK..",
    "......KjjjDDDjOOOOOOOJJJJJJHHhhhKK...",
    ".......KhjjjjjJJJJJJJJJJJHHhhhhK.....",
    "........KhhjhJJJJJJJJHHHHhhhhKK......",
    ".........KKhhhhHHHHHHhhhhhhKK........",
    "...........KKhhhhhhhhhhKKKK..........",
    ".............KKKKKKKKKK.............."
  ] };
  const legs = { x: 15, y: 35, rows: [
    ".....................KKKKK.........",
    "...................KKTTTOOKK.......",
    "..................KTTTTTTOOJK......",
    ".................KOTTTTTTTOOJK.....",
    "......KKKKK......KTTTTTTTTOOOK.....",
    "....KKTTTOOKK...KTTTTTTTTTOOOJK....",
    "...KTTTTTTOOJK..KTTTTTTTTTOOOJK....",
    "..KOTTTTTTTOOJKKOTTTTTTTTTOOOJHK...",
    "..KTTTTTTTTOOOKKOTTTTTTTTOOOOJHK...",
    ".KTTTTTTTTTOOOJKOTTTTTTTTOOOJJHK...",
    ".KTTTTTTTTTOOOJKOTTTTTTTOOOOJJHK...",
    "KOTTTTTTTTTOOOJHKTTTTTTOOOOOJJHK...",
    "KOTTTTTTTTOOOOJHKOOTTOOOOOOJJJHK...",
    "KOTTTTTTTTOOOJJHKOOOOOOOOOOJJHHK...",
    "KOTTTTTTTOOOOJJHKOOOOTTTTTTJJHHK...",
    "KOTTTTTTOOOOOJJHKOOOTTTTTTTTTTHK...",
    "KOOOTTOOOOOOJJJHKJOHTTTTTTTTTTTTK..",
    "KOOOOOOOOOOOJJHHKJJHTTTTTTTTTTTTTK.",
    "KOOOOOTTTTTTJJHHKKJJHTTTTTHTTHTTTK.",
    "KJOOOTTTTTTTTTTHKKHJHHHTTTHTTHTTTHK",
    ".KJOHTTTTTTTTTTTTKKHHHHHHHTTTHTTHHK",
    ".KJJHTTTTTTTTTTTTTKKKHHHHHHHHHHHHK.",
    "..KJJHTTTTTHTTHTTTK..KKKKKKHHHKKK..",
    "..KHJHHHTTTHTTHTTTHK.......KKK.....",
    "...KHHHHHHHTTTHTTHHK...............",
    "....KKHHHHHHHHHHHHK................",
    "......KKKKKKHHHKKK.................",
    "............KKK...................."
  ] };
  const body = { x: 17, y: 17, rows: [
    "...........KKKKK...........",
    ".........KKTTTTOKK.........",
    "........KTIITTTTTOK........",
    ".......KIIIIIITTTTOK.......",
    "......KIIIIIIIITTTTOK......",
    ".....KIIIIIIIIITTTTTOK.....",
    "....KIIIIIIIIIIITTTTOOK....",
    "...KTIIIIIIIIIIITTTTOOJK...",
    "...KIIIIIIIIIIIITTTTOOOK...",
    "..KTIIIIIIIIIIIIIFFFOOOJK..",
    "..KTIIIIIIIIIIIFFFFFFFOJK..",
    "..KIIIIIIIIIIIFFFFFFFFFJK..",
    ".KTIIIIIIIIIIIFFFFFFFFFJJK.",
    ".KTIIIIIIIIIIFFFFFFFFFFFJK.",
    ".KTIIIIIIIIIIFFFFFFFFFFFJK.",
    ".KTHIIIIIIIIIFFFFFFFFFFFIK.",
    ".KTTHHIIIIIIFFFFFFFFFFFFFK.",
    ".KTTIIHHIIIIFFFFFFFFFFFFFK.",
    "KOTTTIIIHIIIFFFFFFFFFFFFFIK",
    "KOTTTTTTHIIIFFFFFFFFFFFFFIK",
    "KOTTTTTTTHIIFFFFFFFFFFFFFIK",
    ".KTJTTTTTIIIFFFFFFFFFFFFFIK",
    ".KTTJJTTTIIIFFFFFFFFFFFFFIK",
    ".KOTTTJJTIIIFFFFFFFFFFFFFIK",
    ".KOOTTTJTIIIFFFFFFFFFFFFFIK",
    ".KOOOTTTJIIIIFFFFFFFFFFFIIK",
    ".KOOOOOTJIIIIFFFFFFFFFFFIIK",
    "..KOOOOOOOIIIFFFFFFFFFFFIK.",
    "..KJOOOOOOIIIIFFFFFFFFFIIK.",
    "..KJOOOOOOIIIIFFFFFFFFFIIK.",
    "...KJOOOOOOIIIIFFFFFFFIIK..",
    "...KJJJJOOJIIIIIIFFFIIIIK..",
    "....KJJJJJJJIIIIIIIIIIIK...",
    ".....KJJJJJJJIIIIIIIIIK....",
    "......KHJJJJJHIIIIIIIK.....",
    ".......KHHHHHHHHIIIKK......",
    "........KHHHHHHHHHK........",
    ".........KKHHHHHKK.........",
    "...........KKKKK..........."
  ] };
  const head = { x: 10, y: 1, rows: [
    ".................KKKKKKKKK....KKKKK.....",
    ".....KKK......KKKTTTTTTTOOKKKKOOOJJK....",
    "...KKOJJKK.KKKTTTIITTTTTTTTOOOOOOOJJK...",
    "..KOOOOOJHKTTIIIIIIIIITTTTTTOOOJOOJJHK..",
    ".KOOOjjjJJTIIIIIIIIIIIITTTTTTOOOJjJJHK..",
    ".KOOjjjjTTIIIIIIIIIIIIITTTTTTOOOOJJJHjK.",
    "KJOOjjjTTIIIIIIIIIIIIIITTTTTTTOIIJJJHjK.",
    "KJOjjjTTIIIIIIIIIIIIIIITTTTTTIIIIIJJJjK.",
    "KJOjjjTTIIIIIIIIIIIIIIITTTTIIIIIIDDDDK..",
    "KJJjjTTIIIIIIIIIIIIIDDDTTIIIIIIDDDDDDDK.",
    "KHJJjTTTIIIIIIIIIDDDDDDDDIIIIIIDDDjjDDDK",
    ".KHJOTTTIIIIIIIIDDDDDDDDDDIIIIDDDjjWWDDK",
    ".KHHTTTTTIIIIIIDDDDDjjjDDDDIIIDDDjjWWDDK",
    "..KjOTTTIIIIIIIDDDDjjWWjDDDIIIDDDjHHjDDK",
    "...KOTTTTIIIIIDDDDDjjWWjDDDIIIDDDDjjDDDK",
    "...KOOTTTTIIIIDDDDDjjjjjDDDIIIDDDDDDDDDK",
    "...KOOOTTTTIIIDDDDDjHHHjDDDFDDDDDDDDDDHK",
    "...KJOOOOTTTIIDDDDDDjjjFFFFDDDDDDqDDDDHK",
    "....KOOOOOOOOIDDDDDDDFFFFFFDjjjjjqITIIK.",
    "....KJOOOOOOOOIDDDDDDFFFFFFDjjjjjqIIIHK.",
    ".....KJJOOOOOOOIDDDDFFFFFFFFqqHqqIIITK..",
    ".....KJJJJJOOOPPPPDDFFFFFFFFFFHIIIITTK..",
    "......KJJJJJJJPPPPIIIIFFFHFFIHHIIITTTK..",
    ".......KJJJJJJJJJJIIIIIIIIHHHIIIITTTK...",
    "........KKJJJJJJJJJJJTIIIIIIIITTTTTTK...",
    "..........KHJJJJJJJJJJJTTTTTTTTTTTKK....",
    "...........KKKHHHHHHHHHHHHHTTTKKKK......",
    "..............KKKHHHHHHHHHKKKK..........",
    ".................KKKKKKKKK.............."
  ] };
  const paws = { x: 21, y: 30, rows: [
    ".....................KKKKK...",
    "....KKK.............KJOJJJK..",
    "..KKTJJKK..........KHOOOJJHK.",
    ".KHTTTJJHK.........KOOOOOJHK.",
    ".KTTTTTJJHK........KOOOOOJJK.",
    "KHOTTTTTJJHK.......KOOOOOJJHK",
    "KHOOTTTTTJJHKKKKKKKKHOOOOOJHK",
    "KHHOOTTTTTTTTTTJJJOJJOOOOOJHK",
    ".KHHOOTTTTTTTTTTJJHOJOOOOOJHK",
    ".KHHHOOTTTTTTTTTTJJOOOOOOJJHK",
    "..KHHHOOTTTTTTTTOJJHOOOOJJJHK",
    "...KHHHOOTTTTTTOOJJHOOOJJJHHK",
    "....KHHHOOOOOHOOJJHHOOJJJHHK.",
    ".....KHHHJJJJJHHHHHJOJJJHHK..",
    "......KHHHHHHHHHHHHHHHHHHK...",
    ".......KKHHHHHHHHKKHHHHHK....",
    ".........KKKKKKKK..KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    const up=Math.max(0,Math.min(1,(k-6)/11,(52-k)/13));
    const y=Math.round((1-up)*10);
    turn(tail,22,46,.14*Math.sin(t*Math.PI/15)*180/Math.PI,0,0,true);
    paint(legs);
    for(let j=y;j<body.rows.length;j++){
      const row=body.rows[Math.floor((j-y)*body.rows.length/(body.rows.length-y))];
      for(let i=0;i<row.length;i++)if(row[i]!==".")dot(body.x+i,body.y+j,row[i]);
    }
    turn(head,31,23,.2*up*Math.sin(k*Math.PI/10)*180/Math.PI,0,y,true);
    paint(paws,-Math.round(3*up),Math.round(y*.64)-Math.round(up*3));
    return canvas;
  };
})();
return meerkat_iso;
},
function(){
const vikingaxe_iso = (() => {
  // 北海の両刃斧　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", h: "#512531",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", J: "#aa5128",
    z: "#9cffe7", n: "#bcf4ff", Q: "#0b5263"
  };
  const axe = { x: 0, y: -1, rows: [
    "................KKKKKKKKK..............................",
    ".............KKKDDDDDDDDDKK............................",
    "...........KKDDDDDDSSSSDDDDKK..........................",
    "..........KDDDDDSCCCCCCCCSDDDKK...........KKKKK........",
    ".........KDDDDSCCCCWWWWWCCCSDDDK.........KYYYGGK.......",
    "........KDDDDCCCWWWCCCCCCCCCCSDDK.......KYYYYYGGK......",
    ".......KDDDCCCWWCCCCCCCCCCCCCCCDK......KYYYYYYGGOK.....",
    "......KDDDCCCWCCCCCCCCCCCCSSSSDDDK.....KYYYYYYGGOK.....",
    ".....KDDDCCWWCCCCCCCCSSSSBBBBSDDK.....KGYYYYYGGGOHK....",
    ".....KDDCCWCCCCCCCCSSBBBBBBBBDDDK....KJGYYYYGGGOOHK....",
    "....KDDDCWCCCCCCCSSBBBBBBBBBSDDK....KJOOGGGGGGGOOHK....",
    "....KDDCCWCCCCCSSSBBBBBBAABBDDDK...KJOTOGGGGGOOOHK.....",
    "...KDDCCWCCCCCSSBBBBBBAAABBSDDKKKKKJOTOOOOGOOOOHHK.....",
    "...KDCCCWCCCSSBBBBBAAAAAAOBDDDKGGGJOTOOOJOOOOHHHK......",
    "..KDDCCWCCCSSBBBBAAAAAAABOOSYYYYYYGGGOOJJJHHHHHK.......",
    "..KDDCCWCCCSSBBBAAAAAAABOYYYYYXXXXZGGGOJJHHhhKK........",
    "..KDDCWCCCSSBBBBAAAAAAABOYYYzzzzzXXXZGGOHHhhK..........",
    "...KDCCCCCSSBBBAAAAAAAAOYYYzzzzzzzXXXZGOOhhK...........",
    "...KDCCCCCSBBBBAAAAAAAAOYYXzWWWzzzXXXZZOOhK............",
    "...KDCCCCSSBBBAAAAABBBOGYYzzWWWzzzXXXZZOOHK............",
    "...KDDDCCSBBBBBBBBBBBBBGYXzzWWWzzXXXZZZZOHK............",
    "....KDDDSSBBBBBBBBBBBBDGYXXzzzzzXXXXZZZZOHK....K.......",
    "....KDDDSSSSSSBBBBBDDDDGGXXXXXXXXXXZzZZQOHK..KKDKK.....",
    ".....KDDDDSSSSSSSSDDDDKGGXXXXzzXXXzzZZZQOHKKKDDDDDK....",
    "......KDDDDDDDSSDDDDKKKGGZXXXXXzzzZZZZQQHHKDDDDDCDDK...",
    ".......KKDDDDDDDDDDK..KOGGZZZZZZZZZZZZQHHHDDDDSSCSDK...",
    ".........KKKKDDDDKK..KJOOGZZZZZZZZZZQQQHHDDDSBBSCCDDK..",
    ".............KKKK...KJOTOOOZZZZZZZZQQQHHHDSBBBBSCCSDK..",
    "...................KJOOTOOOOQZZZQQQQQHHHOBBBBBBSCCCDDK.",
    "..................KJOOTOOJHOOOQQQQQHHHHYOOBSBBBCCCCSDK.",
    ".................KJOOTOOJJJHHHHHHHHHHYOOBSSSBBSCCCCCDDK",
    "...............KKJOOTOOJJJHHhhKHHHBYOOBBSSSBBBSCCCWCDDK",
    "..............KBJOOTOOJJJHHhhK.KDDBOSSSSSSSBBBSCCCWCSDK",
    ".............KBBBOTOOJJJHHhhK.KDDBBBSSSSSSBBBBSCCCWCSDK",
    ".............KDBBBOOJJJHHhhK..KDDBBBSSSSSSBBBSCCCCWCSDK",
    ".............KDDBBBJJJHHhhK..KDDDBBBSSSSSSBBBSCCCCWCSDK",
    "..........K.KJODDBBBJHHhhK..KDDDBBBSSSSSSBBBSCCCCWCCDDK",
    ".........KBKJOTODDBBBHhhK...KDDSBBBSSSSSSBBSSCCCCWCCDDK",
    "........KBBBOTOOODDBBBhK...KDDDSBBBSSSSSBBBSCCCCCWCSDDK",
    "........KDBBBOOOJJDDBBBK...KDDSSBBBSSSBBBBSSCCCCWCCDDK.",
    "....K...KDDBBBOJJJHDDBBBK..KDDSSBBBSBBBBBBSCCCCCWCSDDK.",
    "..KKOKKKJODDBBBJJHHhDDBDK..KDDDSSBBBBBBBBSCCCCCWCCDDDK.",
    ".KYYYOOJOOTDDBBBHHhhKDDDK...KDDSSBBBBBBSSSCCCCWCCDDDK..",
    "KGYYYYOOOTOODDBBBhhK.KKK....KDDSSBBBBSSSSCCCCCWCCDDDK..",
    "KGYYYYYOOOOJJDDBBBK.........KDDSSBBSSSSCCCCCCWCCDDDK...",
    "KGGYYYYYOOJJJHDDBBBK........KDDDSSSSCCCCCCCWWCCDDDK....",
    "KHGGYYYYYOOJHHhDDBDK.........KDDSSCCCCCCCWWCCCDDDK.....",
    "KHHGGYYYYYOOHhhKDDDK.........KDDDDCCCCCWWCCCDDDDK......",
    ".KHHGGYYYYYOOhK.KKK...........KDDDDCCCWCCCCDDDDK.......",
    "..KHHGGYYYYYOOK................KDDDCCCCCCCDDDKK........",
    "...KHHGGYYYYGOHK................KKDDDDDDDDDKK..........",
    "....KHHGGYYYGOOK..................KKKKDDDKK............",
    ".....KHHGGGGGOHK......................KKK..............",
    "......KHHGGGOOHK.......................................",
    ".......KHHHOHHHK.......................................",
    "........KHHHHHK........................................",
    ".........KKKKK........................................."
  ] };
  const arc = { x: 48, y: 22, rows: [
    ".....n.......",
    "....nnn......",
    ".....nCn.....",
    ".....CCC.....",
    "......CWC....",
    "......CCWn...",
    ".......CWC...",
    "........CWC..",
    "........CWC..",
    ".........CWC.",
    ".........CWC.",
    ".........CWC.",
    ".........nWCC",
    "..........CWC",
    "..........CWC",
    "..........CWC",
    "..........CWC",
    "..........CWC",
    ".........CWC.",
    ".........CWC.",
    ".........CWC.",
    ".........CWC.",
    "........CWCn.",
    "........CWC..",
    "........WCC..",
    ".......CWC...",
    ".......WCC...",
    "......WCC....",
    ".....nnC.....",
    "....nnn......",
    "...nnn.......",
    "..nnn........",
    ".nnn.........",
    "nnn..........",
    ".n..........."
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
    const swing=Math.max(0,Math.min(1,(t-12)/6,(37-t)/13));
    const windup=t<12?Math.sin(t*Math.PI/12):0;
    turn(axe,17,35,(.48*swing-.14*windup)*180/Math.PI,0,0,true);
    if(t>=14&&t<=20)paint(arc,0,(t-17)*2-2);
    if(t===18||t===19)star(52,51,3,"W");
    return canvas;
  };
})();
return vikingaxe_iso;
},
function(){
const oyakodon_iso = (() => {
  // 親子丼　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    V: "#154336", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const bowl = { x: -2, y: 13, rows: [
    "..........................K..............................",
    "........................KKLKK............................",
    ".......................KLLLLUK...........................",
    "......................KLLLLLLUK..KKKK....................",
    "......................KLLLLLUUKKKUUUUK...................",
    ".....................KLLLLLLUUVUUUUVVUK..................",
    "..................KKKKLLLLLUUUVUUVVVVVUK.................",
    "................KKUUUUULLLLUUVVVVVVLVUK..................",
    "...............KUUUUUUUUUULUVVVVVLLUUUHKK................",
    ".............KKKUUUVVVVVVVLVVVVVLUUUUUTHWKKK.............",
    "...........KKWWWUULLVVVVVVLVVVLLUUUUUTTJHWWWKK...........",
    "........KKKWWWWYUUUVLLLLVVLVLLUUUUUUTJTJHWWWWWKKK........",
    "......KKPWWWWYYYUUUUUUUULLLLVJUUUUTTTTTJHGGWWWWWPKK......",
    ".....KPPWWWWYYHHTUUUUUUUUUUVVVTTTTTTTJJHFFGGGWWWWPPK.....",
    "....KPPWWWWWHHIITJTUUUUUUUUVVVJTTTTJJJHHHYGGGGWWWWPPK....",
    "...KPPWWWWWHTJTTTTJTTUUUUTTTVVVJJJJJJHTTTHGGGGWWWWWPPK...",
    "..KPPWWWWWWHTTJTTTTJTHHIITJTVVVHHJHHHTJTTTHGGGOGWWWWPPK..",
    ".KPPDWWWWYHJTTTJTTTTHTJTTTTJTVVVHHJTTTTJTTJHGOGGGWWWDPPK.",
    ".KPDDWWWYYHJTTTTTTTJHTTJTTTTJVVVHHTJTTTTJTJHOOGGGWWWDDPK.",
    "KPPDAWWWYYHJJTTTTJJHJTTTJTTTHHVTTTHTJTTTTTJHOGGGGOWWADPPK",
    "KRRDAWWGGYYHJJJJJJJHJTTTTTHHIITJTTTHTTTTJJHGGGGGOWWWADRRK",
    "KRRDAAWWGGGGHHHJHHHHJJTTTHTJTTTTJTTJHTJJJHGGGGGOOWWAADRRK",
    "KERDDAAWGGGGGGGHGYYYHJJJJHTTJTTTTJTJHJJJHGGGGOOOWWAADDRMK",
    "KERRDAAAWGGGGGGGGYYFYHHHHJTTTJTTTTTJHHHHOOOOOOWWWAAADRRMK",
    ".KERRDAAAWWOOOOOGGYYYYYGHJTTTTTTTJJHHGOOWWWWWWWWAAADRRMK.",
    ".KEERRDAAAAWWWWWWGGGGGGGHJJTTTTJJJHGOOOWWWWWWWAAAADRRMMK.",
    ".KEEERRDDAAAAWWWWGGGGGGGGHJJJJJJJHOOOWWWWWWWAAAADDRRMMMK.",
    ".KERPERRRDDAAAAAWWGGGGGGGGHHHJHHHWWWWWWWWAAAAADDRRRMMMMK.",
    "..KERPPRRRRDDAAAAAAAOOOOOOOWWHWWWWWWWAAAAAAADDRRRMMMMMK..",
    "..KEERRPPRRRRRDDDAAAAAAAAAAAAAAAAAAAAAAADDDRRRMMMMMEMMK..",
    "...KEERPRPPRRRRRRRDDDDDAAAAAAAAAAADDDDDRRRREEMMMMEMMMK...",
    "....KERRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMEEMMMMK....",
    ".....KBRRRRPPPPPPRRRRRRRRRRRRRRRRRRREEEEEEERREMMMMqK.....",
    "......KBBRRRRRPPPPPPRRRRRRRRRRRRRRRREEERRRREEMMMqqK......",
    ".......KBDDRRRRRRRRPPPPPPPPPPPPPPPPPPREEEEEEEMqqqK.......",
    "........KDDDDDRRRRRRRRRRRRRRRRRRRRRREEEEEEEqqqqqK........",
    ".........KKDBDDDDDDRRRRRRRRRRRRRRRRREEqqqqqqqqKK.........",
    "...........KDBBDDDDDDDDDDDDDDDDDDDDqqqqqqqqqqK...........",
    "............KKDBBDDDDDDDDDDDDDDDDDDqqqqqqqqKK............",
    "..............KKDBBBBBDDDDDDDDDDDDqqqqqqqKK..............",
    "...............KqqDDDDBBBBBDDDDDDDqqqqKKKK...............",
    "................KqDDDDBBDDDDDDDDDDDqKKKKK................",
    ".................KKDDDDDDDDDDDDDqqqqKKKK.................",
    "...................KKKDDDDDDDDDDqqqKKK...................",
    "......................KKKKKKKKKKKKK......................"
  ] };
  const lid = { x: -2, y: 13, rows: [
    "..........................KKKKK..........................",
    ".....................KKKKKSSSSSKKKKK.....................",
    "................KKKKKBBSBCCCCCBBBSBBKKKKK................",
    ".............KKKBBBBBSBCCBBBBBBBBBBSBBBBBKKK.............",
    "...........KKBBBBBBBSBCBBBBBBBBBBBBBSBBBBBBBKK...........",
    "........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK........",
    ".......KDqBBBBBBBBBFBBBBBBBBBBBBBBBBBFBBBBBBBBBqDK.......",
    ".....KKqDBBBBBBAAAFFBBBBBBBBBBBBBBBBqFFBBBBBBBBBDqKK.....",
    "....KqDDBBBBAAABBBYYBBBBBBBBBBBBBBDqqYYBBBBBBBBBBDDqK....",
    "...KqDDBBBBABBBCCCYYDBBBBBBBBBBBBDDqqYYBBBBBBBBBBBDDqK...",
    "..KqDDDBBAABBCCBBBOYDDDBBBBBBBBBBDqqqYHBBBBBBBBBBBDDDqK..",
    ".KqqDDDBABBCCBBBBBOOYDDDBBBBBBBDDqqqYHHBBBBBBBBBBBDDDqqK.",
    ".KqDDDDDBBCBBBBBBBBOGGGDBBBBBDDDDqOHHHBBBBBBBBBBBDDDDDqK.",
    ".KqqDDDDDBBBBBBBBBBBGGGGGGBBBDDGOOOHHBBBBBBBBBBBDDDDDqqK.",
    "KPDqDDDDDDBBBBBBBBBBBBBGGGGGGGGGOOBBBBBBBBBBBBBDDDDDDqqPK",
    "KRDDqDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDqqqRK",
    "KRRDDqDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDqqqRRK",
    "KERRDDDqDDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDqqqqRRMK",
    "KEERRDDDDqqDDDDDDDDDDBBBBBBBBBBBBBBBDDDDDDDDDDqqqqqqRRMMK",
    ".KEERRRDDDDDqqDDDDDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqRRRMMK.",
    "..KEEERRqDDDDDDDqqqDDDDDDDDDDDDDDDDDDDqqqqqqqqqqqRRMMMK..",
    "...KEEEERRRqqDDDDDDDDDDDDqqqqqqqqqqqqqqqqqqqqqRRRMMMMK...",
    "....KKEEEEERRRqqqqqqqqqqqqqqqqqqqqqqqqqqqqqRRRMMMMMKK....",
    "......KKEEEEEERRRRRqqqqqqqqqqqqqqqqqqqRRREEMMMMMMKK......",
    "........KKKEEERRRRRRRRRRRRRRRREEEEEEEEEEEEEMMMKKK........",
    "...........KKKKKRRRRRRRRRRRRREEEEEEEEEEEEKKKKK...........",
    "................KKKKKKKKKKKRREKKKKKKKKKKK................",
    "...........................KKK..........................."
  ] };
  const wisp = { x: -2, y: 0, rows: [
    ".CC..",
    "CWC..",
    "CWWC.",
    ".WWC.",
    ".CWWC",
    "..CWC",
    "..WWC",
    ".CWW.",
    ".CW..",
    "..C.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 15, 1, 1);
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
    const t = frame % 60;
    const k=(t+26)%60;
    const lift=Math.max(0,Math.min(1,(k-6)/11,(53-k)/13));
    each(bowl,(x,y,c)=>{
      if(y>=25-Math.round(15*lift))dot(x,y,c);
    });
    if(k>=13&&k<42){
      const age=(k-13)%15;
      for(const sign of [-1,1]){
        const x=26+sign*(17+Math.round(age/2));
        each(wisp,(u,v,c,i,j)=>dot(u+x+Math.round(Math.sin(j+t)),v+22-age,c));
      }
    }
    turn(lid,26,29,-.18*lift*180/Math.PI,Math.round(3*lift),7-Math.round(27*lift),true);
    return canvas;
  };
})();
return oyakodon_iso;
},
function(){
const lodge_iso = (() => {
  // 山の丸太小屋　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    T: "#ea9647", J: "#aa5128", j: "#482333", Q: "#0b5263"
  };
  const hut = { x: -1, y: -1, rows: [
    "................KKKKK........................................",
    "...............KWWWjjKK......................K...............",
    "...............KWWWWWjjKK..................KKKKK.............",
    "...............KWWWWWWWjjKK..............KKKKCKKKK...........",
    "..............KWWWWWWWWWWjjKK..........KKKKCCCCCKKKK.........",
    ".............KWWWWWWWWWWWWWjjKK......KKKKCCCCDCCCCKKKK.......",
    "............KWWWWWWWWWWWWWWWWjjKKK..KKKCCCCDDDDDCCCCKKK......",
    "............KWWWWWWWCCCWWWWWWWWjjjKKKWCCCDDDDDDDDDCCCWKK.....",
    "...........KWWWWWWWWCCCCCWWWWWWWWjjjKSWWCCDDDDDDDCCWWAKK.....",
    "..........KWWWWWWWWCCCCCCCCWWWWWWWWjKBSSWWCCDDDCCWWAABKK.....",
    ".........KWWWWWWWWWWWCCCCCCCCWWWWWWWKBBBSSWWCCCWWAABBBKK.....",
    ".........KWWWWWWWWWWWWWWCCCCCCCWWWWWWKBBBBSSWWWAABBBBKK......",
    "........KWWWWWWWWWWWWWWWWWCCCCWWWWWWWKBBBBBBSCABBBBSSKK......",
    ".......KWWWWWWWWWWWWWWWWWWWWCWWWWWWWWKBDBBBBBBBBBSSDSKK......",
    ".......KWWWWWWWWWWWWWWWWWWWCWWWWWWWWWKBBDDBBBBBSSDDSSKK......",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKBBBBDDBASDDSSSSKK......",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKBBBBBBDDDSSSSSSKK......",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKBBBBBBBASSSSSSSKKK.....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKDDBBBBBASSSSSDDKWWKK...",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKDDDDBBBASSSDDDDKWWWWKK.",
    "..KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKDDDDBASDDDDKKWWWWWWWK",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAJKKDDDDDDDKKAAJWWWWWWK",
    ".KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAJJJJKKDDDKKJJJJAAJWWWWK",
    "KWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAJJJJJJJKKKJJJJJJJJAAJKK.",
    ".KWCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAJJJJJJJJJJJJJHHJTJJJK...",
    "KCCCCCCCWWWWWCCWWWWWWWWWWWWWWWWWWCAAJJJJJJJJJJJJHHJTTJJOJK...",
    ".KCCACCCCCCCCWWWWWWWWWWWWWWWWWWWWCAJJJJJJJJJJJHHJTTJJJJOJK...",
    "KAAACCAAWCCCWWWWWWWWWWWWWWWWWWWWCAAJJJJJJJJJHHJTTJJJJHJJHK...",
    "KjAAAACCAAWWWWWWWWWWWWWWWWWWWWWCAAJJJJJJJJHHJTTJJJJHHHJKK....",
    ".KjjAAAACCAAWWWWWWWWWWWWWWWWWWWCAJJJJJJJHHJTTJJJJHHHQHJOJK...",
    "..KHjjAAAACCAAWWWWWWWWWWWWWWWWCAJJJJJJHHJTTJJJJHHHQQQHJOJK...",
    ".KOOOOjjAAAACCAAWWWWWWWWWWWWWCAAJJJJHHJTTJJJJHHHQQQQQHJJHK...",
    ".KOOOJJHjjAAAACCAAWWWWWWWWWWCAAJJJHHJTTJJJJHHHQQQQQQQHTKK....",
    ".KJJJJHOjQjjAAAACCAAWWWWWWWWCAJJHHJTTJJJjHHHQQQQQQQQQHTOJK...",
    "..KHOHHHjQbQjjAAAACCAAWWWWWCAAJJJTTJJJjjjHQQQQQQQQQQQHOOJK...",
    ".KOOOOJHjQbQQQjjAAAACCAAWWCAAJJJJJJJjjjJjHQQQQQQQQQQQHJJHK...",
    ".KOOOJJHjQbQQQHQjjAAAACCAACAJJJJJJjjjJJJjHQQQQQQQQQQQHTKK....",
    ".KJJJJHOjHbQQQHQQQjjAAAACCAAJJJJjjjJHJJJjHQQQQQQQQQQQHTOJK...",
    "..KHOHHHjQHHQQHQQQQQjjAAAAAJJJjjjJJJHJJJjHQQQQQQQQQQQHOOJK...",
    ".KOOOOJHjQbQHHHQQQQbQjjjAAJJJJjjJOJJHJJJjHQQQQQQQQQQQHJJHK...",
    ".KOOOJJHjQbQQQHHQQQbQjHHjJJJJJjjJOJJHJJJjHQQQQQQQQQQQCTKK....",
    ".KJJJJHOjQQbbQHQHHQbQjOOHHJJJJjjJOJJHJJJjHQQQQQQQQQCCCCOJK...",
    "..KHOHHHjQQQQbHQQQHHQjHHOOTJJJjjJOJJHJJJjHQQQQQQQCCCCCOOJK...",
    ".KOOOOJWjjjQQQHbbQQbQjjHHTTJJJjjJOJJHYYJjHQQQQQCCCCCJOJJHK...",
    ".KOOOJJHWWjjjQHQQbbbQjHHjTTJOJjjJOJJHYYJjHQQQCCCCCJJJJHKK....",
    ".KJJJJHOHHWWjjHQQQQbQjOOHHjOjJjjJOJJHJJJjHQCCCCCJJJJJjK......",
    "..KKHHHHOOHHWWjjjQQQQjHHOOTTOOjjJOJJHJJJjCCCCCJJJJJjKK.......",
    "....KjHHHHOOHHWWjjjQQjjHHTTTOJjjJOJJHJJJjHCCJJJJJjKK.........",
    ".....KKjHHHHOOHHWWjjjjHHjTTOOJjjJOJJHJJJjOJJJJJjKK...........",
    ".......KKjHHHHOOHHWWjjOOHHjOjJjjJOJJHJJJjJJJJjKK.............",
    ".........KKjHHHHOOHHWHHHOOTTOOjjJOJJHJJJjJJjKK...............",
    "...........KKjHHHHOOHHjHHTTTOJjjJOJJHJJjjjKK.................",
    ".............KKjHHHHOOHHjTTOOJjjJOJJJjjjKK...................",
    "...............KKjHHHHOOHHjOjJjjJJJjjjKK.....................",
    ".................KKjHHHHOOTTOOjjJjjjKK.......................",
    "...................KKjHHHTTTOJjjjjKK.........................",
    ".....................KKjHTTOOJjjKK...........................",
    ".......................KKOOOJjKK.............................",
    ".........................KjjjK...............................",
    "..........................KKK................................"
  ] };
  const smoke = { x: -6, y: -5, rows: [
    "....SSSSSSSS..",
    "..SSCCCCCCCAS.",
    ".SCCCCCCCCCCAS",
    "SACCCCCCCCCCAS",
    "SCCCCCCCCCCAAS",
    "SACCCCCCCCAASS",
    "SAAAACCCAAASSS",
    "SSAAASAAASSSS.",
    ".SSSSSSSBBBS..",
    "..SSBBBBBSS...",
    "....SSSSS....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const k=(t+18)%60,lit=k>5&&k<47;
    paint(hut);
    for(let j=0;j<10;j++)for(let i=0;i<9;i++){
      const c=i===4||j===4||j===5?"H":lit?(j<4?"Y":"G"):"b";
      dot(42+i,33+j-Math.round(i/2),c);
    }
    for(let i=0;i<2;i++){
      const age=(t+i*10)%20;
      if(age<16)paint(smoke,44-Math.round(age*.9),5-Math.round(age*.42));
    }
    return canvas;
  };
})();
return lodge_iso;
},
function(){
const fern_iso = (() => {
  // 巻き葉のシダ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };
  const fronds = { x: -1, y: 7, rows: [
    "...................................................K..........",
    "..........K.......................................KVK.........",
    ".........KVK.....................................KVUVK........",
    "........KVLVK....................................KVUUVK.......",
    ".......KVULVK....................................KVUUVKKK.....",
    ".....KKKVULVK..K..............................K..KVUUUVVVK....",
    "....KVVVUULNVKKVK............................KVKKVNNUVVLVKK...",
    "....KVLVVLNNVKVLVK..........................KVUVKVNNUVLVVVVK..",
    "...KKVVLVVNNVVULVK..........................KVUUVVNNVVLVUUNVK.",
    "..KVVUVVLVVNVNULVK..K.......................KVNUUVVVVLVVLLLLVK",
    ".KVUUUUVVLVVNULNNVKKVK...................K..KVNUUNVLLVVLNNNVK.",
    "KVUUUUNNVVLVVULNNVKVLVK.................KVKKVNNUUVVLVVNNNVVK..",
    ".KVVVNNNVVVLVVLNNVVULVK................KVUVKVNNUVVLVVVNVVKK...",
    "..KKKVVVNNVVLVVNNVULNVK................KVUUVVNNNVLVVUUVVK.....",
    ".....KVNUUUVVLVNVUULNVK................KVNUUNVNVVLVUUUUUVK....",
    "....KVUUUUUUVLVVNUULNVK................KVNUUUNVVLVVLLLLLLVK...",
    "...KVUUUUUNNVVLVNULNNVK..K..........K.KVNNUUUNVVLVNNNNNVVK....",
    "....KVVVNNNNVVLVVVLNNVK.KVK........KVKKVNNNUUVVLVVNNVVVKK.....",
    ".....KKKVVVVNVVLLVVNNVKKVLVK......KVUVKVNNNUVVLVVNVVKKK.......",
    "........KVVUUUVVVLVNNVVVULVK......KVUUVVNNNVVLVVUUUUVVK.......",
    ".......KVUUUUUUUVLVVVVNULNVK......KVNUUNVNNVLVVUULLLLLVK......",
    "......KVUUUUUNNNVVLVVNUULNVK......KVNUUUNVVVLVLLLNNNNVK.......",
    ".......KVVNNNNNNNVLVVNULNNVK......KVNNUUNNVLVVNNNNNVVK........",
    "........KKVVVNNVVVVLVNULNNVK......KVNNUUNNVLVVVNNVVKK.........",
    "..........KKKVKNNNVLVVLNNNVK.K..K.KVNNUUUVVLVNKVVKK...K.......",
    "......K...KVVKVKUNVVLVLNNNVKKVKKVKKVNNNUUVLVVKVKNVVK.KVK......",
    ".....KVKKKVUKVLVKUUVLVVNNNVVVLKVUVKVNNNUVVLVKVUVKLLKKVUVK.....",
    "....KVLVVKKVKVLNVKUVVLVNNVVNULKVUUVVNNNVVLVKVNUVKNKVVUUVK.....",
    "....KVULNVVKKVULNVKNVLVVVNNULNKVNUUNVKVVLVVKVNUNVKVNNUUVK.....",
    "....KVULNNNVVNULNVKNVVLKVNUULNKVNUUUKVKLVVKVNNUNVVNNUUUVKK....",
    "...KKVNULNNVVNULNNVKVVKVKNULNNKVNNUKVUVKVKVNNUUNVVVVVVVVVVK...",
    "..KVVVVVVVVVVVVLNNNVKKVLVKULNNKVNNUKVUUVKKVNNVVVVLLLLLLLLVK...",
    "..KVLLLLLLLLLLVVVVNVKVULVKULNNKVNNUKVUUNVKKVVVLLLVVVVVVVVVK...",
    "..KVVVVVVVVVVVLLLVVKKVULNVKNNKKVNNNKVUUUVVVVVLVVVVVNLUNVKK....",
    "...KKVNUUNNVNVVVVLVVVUULNVKNKVKVNNKVNNUUVVLLLVVUUVKVNLNVK.....",
    "....KVNUNNVVUUUNVVLVVVULNVKKVUVVNNKVNNUUVLVVVVNLUVKKVLUVK.....",
    "....KVUUNVKVUUNNVVVLLVVNNNVKVUUVVNKVNNUVVLVVKVNNLUVKKVLVK.....",
    "....KVUVVKVUUNNVKVVVVLVVNNVKVNKKNVKVNNVVLVVNVKVVNLVK.KVK......",
    ".....KVKKKVUNVVKVNUUVVLVVNVKKKKVKKKVNVVLVVUUNVKKVVK...K.......",
    "......K...KVVKKVUUUUUVVLVVKKVKVUVVKKVVLVVLLLUUVKKK............",
    "...........KKKVUUUUNNNVVLVVVNKVUUNVVVLVVNNNNLLLVK.............",
    "..............KVVVNNNNNVVLVVUKVUUUNVLVVNNNNNVVVK..............",
    "...............KKKVVVVVKVVLVUKVUUUVVLVKVVVVVKKK...............",
    "..................KKKKKKVVLVKVNNUVVLVVVKKKKK..................",
    ".....................KVVUVVLKVNNVVLVVUNVK.....................",
    "....................KVUUUUVLKVNVVLVVUULLVK....................",
    ".....................KVNUUVVKVNVLVVLLLNVK.....................",
    "......................KVVNNVVKVVLVNNNVVK......................",
    ".......................KKVVNNKVLVVNVVKK.......................",
    ".........................KKVVKVVVVVKK.........................",
    "...........................KKKKKKKK..........................."
  ] };
  const tip = { x: 23, y: -2, rows: [
    "............KK..........",
    ".........KKKNNKKK.......",
    ".......KKNNUUNNNNKK.....",
    ".....KKNUUULLUUUNNVK....",
    "....KVUULLLUULLLUNNVK...",
    "...KVULLUUUNNUUULUNNVK..",
    "..KVULUUNNNNVVNNULUNNVK.",
    ".KVULUNNNVNNNNNVVULUNNVK",
    ".KULUNNVVUUUUUNNVULLUNNK",
    ".KULUNNVULLLLLUNNVULUNNK",
    "KVUNUNNULLUUULLUNNULUNNK",
    "KUUUNVVULUNNNULUNNULUNNK",
    "KUUUNNVULUNNVULUNNULUNNK",
    "KULUNNULUNNVULUNNVULUNNK",
    "KULUUNVULUNNVUNNVULLUNNK",
    "KULUUNNULUNNVVNVNULUNNVK",
    "KVULUNNULLUNNNNUULUNNVVK",
    "KVULUNNVUULUUUULLLUNNVVK",
    ".KULUNNVVNULLLLUUUNNVVK.",
    ".KULUNVVVVVUUUUNNNNVVK..",
    ".KVVNVVKKVVVNNNNVVVVVK..",
    ".KVVVVVK.KVVVVVVVVKKK...",
    "..KKKKK...KKKKKKKK......"
  ] };
  const bud = { x: 20, y: -13, rows: [
    ".K..........",
    "KVKK........",
    "KVUVKK......",
    "KVUUUVKK....",
    "KVULUUUVK...",
    ".KVULUUUVK..",
    ".KVULUUUUVK.",
    ".KVUULUUUVK.",
    ".KVUULUUUUVK",
    ".KVVUULUUUK.",
    "..KVVULUUVK.",
    "...KVVULUK..",
    "....KKVUVK..",
    "......KVK...",
    ".......K...."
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
    const t = frame % 72;
    const k=(t+31)%72;
    const u=Math.max(0,Math.min(1,(k-4)/26,(69-k)/17));
    const y=39-Math.round(22*u);
    paint(fronds);
    for(let j=54;j>=y;j--){
      const x=27-Math.round(1.5*Math.sin((j-y)/7));
      line("V",x-2,j,x+2,j);
      line("U",x-1,j,x+1,j);
      dot(x-1,j,"L");
    }
    const spread=Math.min(1,Math.max(0,(k-22)/15),Math.max(0,(61-k)/14));
    if(spread>0)for(let i=0;i<3;i++)turn(bud,27,0,spread*(i-1)*.96*180/Math.PI,0,y+i*5,true);
    turn(tip,27,17,-.84*spread*180/Math.PI,0,y-17,true);
    return canvas;
  };
})();
return fern_iso;
},
function(){
const yoyo_iso = (() => {
  // 星のヨーヨー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    F: "#fff2ce"
  };
  const loop = { x: 17, y: -8, rows: [
    "......KKKKK......",
    "....KKCCCCCKK....",
    "...KBCWWWWWCBK...",
    "..KBCWCCCCCWCBK..",
    ".KBCWCKKKKKCWCBK.",
    ".KBWCK.....KCCBK.",
    ".KCCK.......KCCK.",
    "KBCCK.......KCCBK",
    "KBCCK.......KCCBK",
    "KBBCK.......KCBBK",
    ".KBCK.......KCBK.",
    ".KBBCK.....KCBBK.",
    ".KBBBCKKKKKCBBBK.",
    "..KBBBCCCCCBBBK..",
    "...KBBBBBBBBBK...",
    "....KKBBBBBKK....",
    "......KKKKK......"
  ] };
  const spool = { x: 2, y: 10, rows: [
    "..................KKKKKKKKKK...........",
    "...............KKKPPPPPPPPPPKK.........",
    ".............KKPPPPPPPPPPPPPPPKK.......",
    "...........KKRPPPPPPPPPMMMMPPPPPK......",
    "..........KRPPPPPPPMMMMMMMMMMMPPPK.....",
    ".........KRPPPPPPMMMMMMMMMMMMMMMPPK....",
    ".......KKRPPPPPPMMMMKKKKKKKKMMMMMPK....",
    "......KMRPPPPPPMMMKKKKKKKKKKKKKMMMPK...",
    "......KRRPPPPMMMKKKKKKKKKKKKKKKKMMMK...",
    ".....KRRPPPPPMMKKKKKKKKKDDDKKKKKKMMMK..",
    "....KMRPPPPPMKKKKKKKKDDDDDDDDDKKKKMMK..",
    "...KMRRPPPPMKKKKKKKDDDDDDDDDDDDKKKKMMK.",
    "...KRRPPPPMMKKKKKKDDDDDDDDDDDDDDKKKKMK.",
    "..KMRRPPPPMKKKKKKDDDDDDDDDDDDDDDDKKKMMK",
    "..KRRPPPPMKKKKKKDDDDDDDDDDDDDDDDDDKKMMK",
    ".KMRRPPPPMKKKKKDDDDDDDDDDDDDDDDDDDKKKMK",
    ".KMRRPPPMKKKKKDDDDDDDDDDDDDDDDDDDDKKKMK",
    ".KMRPPPPMKKKKKDDDDDDDDDDDDDDDDDDDDDKKMK",
    "KMRRPPPPKKKKKDDDDDDDDDDDDDDDDDDDDDDKKMK",
    "KMRRPPPMKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KMRRPPPMKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KMRRPPPMKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK",
    "KMRRPPPMKKKKDDDDDDDDDDDDDDDDDDDDDDDKKMK",
    "KMRRPPPKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKMK",
    "KMRRPPPKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "KMRRPPPKKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "KMRRPPPMKKKKDDDDDDDDDDDDDDDDDDDDDDKKKK.",
    "KMRRPPPMKKKKDDDDDDDDDDDDDDDDDDDDDKKKK..",
    "KMMRRPPMKKKKKDDDDDDDDDDDDDDDDDDDDKKKK..",
    "KMMRRPPMKKKKKDDDDDDDDDDDDDDDDDDDKKKK...",
    ".KMRRRPPMKKKKDDDDDDDDDDDDDDDDDDKKKKK...",
    ".KMMRRPPMKKKKKDDDDDDDDDDDDDDDDKKKKK....",
    "..KMRRRPPKKKKKKDDDDDDDDDDDDDDKKKKK.....",
    "..KMMRRPPMKKKKKKDDDDDDDDDDDDKKKKKK.....",
    "...KMMRRPPMKKKKKKDDDDDDDDDKKKKKKK......",
    "...KMMMRRPPMKKKKKKKKDDDKKKKKKKKK.......",
    "....KMMMRRRPMKKKKKKKKKKKKKKKKK.........",
    ".....KMMMRRRRMKKKKKKKKKKKKKMK..........",
    "......KMMMMRRRRMMKKKKKKKKMKK...........",
    ".......KKMMMMMRRRRMMMMMMKK.............",
    ".........KKMMMMMMMMMMKKK...............",
    "...........KKKKKKKKKK.................."
  ] };
  const face = { x: 9, y: 13, rows: [
    ".....................KKKKK...............",
    ".................KKKKPPPPPKKKK...........",
    "..............KKKMPPWWPPPPPPPPKK.........",
    "............KKMMPWWWPPPPPPPPPPPPK........",
    "..........KKMMPWWPPPMMMMMMMMPPPPPK.......",
    ".........KMMEPWPPMMMGGGGGGGGGGPPPPK......",
    "........KMMRWWPMMMGGEEEEEEEEEGGGPPPK.....",
    ".......KMMRWPPMMGGEEEEEEEEEEEEEGGPPPK....",
    "......KMMEWPPMMGEEEERRRRRRRRREEEGGPPPK...",
    ".....KMMEPWPMMGEEERRRRRRRRRRRRREEGGPPRK..",
    "....KMMEPWPMMGEEERRRRRRRRRRRRRRREEGGPPK..",
    "....KMERWPMMGEEERRRRRRRRRRRRRRRRREEGPPRK.",
    "...KMMEPWPMGEEERRRRRRRRRRRRRRRRRRREEGPPK.",
    "...KMERWPMMGEERRRRRRRRRRRRRRRRRRRRREGPPK.",
    "..KMMERPPMGEERRRRRRRRRRRRRRRRRRRRRREEGPRK",
    "..KMEWWPMMGEERRRRRRRRRRRRRRRRRRRRRREEGPRK",
    ".KMMEWWPMMEERRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    ".KMMEWWPMGEERRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    ".KMMEWWMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    ".KMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREGPRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRRREPRRK",
    "KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRRRREGPRK.",
    ".KMEERPPMGERRRRRRRRRRRRRRRRRRRRRRRREGPRK.",
    ".KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRREGPPRK.",
    ".KMMEERPMMGERRRRRRRRRRRRRRRRRRRRRREGPRK..",
    ".KMMEERRPMMGRRRRRRRRRRRRRRRRRRRRREGPRRK..",
    "..KMMEERPMMGGRRRRRRRRRRRRRRRRRRREGPPRK...",
    "..KMMEERRPMMGGRRRRRRRRRRRRRRRRREGPPREK...",
    "...KMMEERRPMMGGRRRRRRRRRRRRRRREGPPREK....",
    "...KMMEEERRPMMGGRRRRRRRRRRRRRGGPPRRK.....",
    "....KMMEEERRPMMGGGRRRRRRRRRGGMPPRRK......",
    ".....KMMEEERRPPMMGGGGGGGGGGMPPRREK.......",
    "......KMMEEERRRPPMMMMMMMMPPRPRREK........",
    ".......KMMEEEERRRRRPPPPPRRRRREEK.........",
    "........KKMMEEEEERRRRRRRRREEEKK..........",
    "..........KMMMEEEEEEEEEEEEEKK............",
    "...........KKKMMMEEEEEEEKKK..............",
    "..............KKKKKKKKKK................."
  ] };
  const emblem = { x: 19, y: 19, rows: [
    ".............H.............",
    "............HYH............",
    "............HYH............",
    "...........HGFYH...........",
    "...........HGFYH...........",
    "...........HFFYYH..........",
    "..........HGFYFYH..........",
    "..........HGFYFYH..........",
    "......HHHHGGFYFYYHHHH......",
    ".HHHHHYYYYYFGYFYYGGGGHHHHH.",
    "HYYYYYYYYYYFGYYYGGGGGGGGYYH",
    ".HGYYYYYYYYYGYYYGGGGGYYYYH.",
    "..HGGGYYYYYYYYYGGGYYYYYYH..",
    "...HGGGGGYYYYYYYYYYYYYYH...",
    "....HGGGGGGGYYYYYYYYYYH....",
    ".....HGGGYYYYYYYYYYYYH.....",
    "......HYYYYYYYYGGGYYH......",
    "......HYYYYYGYYYGGGGH......",
    "......HYYYYGGYYYYGGGH......",
    "......HYYYYGGYYYYYGGH......",
    "......HYYYGGGYYYYYGGGH.....",
    ".....HYYYGGGGHYYYYYGGH.....",
    ".....HYYGGGHH.HHYYYYGH.....",
    ".....HYYGHH.....HHYYGH.....",
    ".....HYHH.........HHYH.....",
    "......H.............H......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 16, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const k=(t+16)%48;
    const down=Math.max(0,Math.min(1,(k-3)/12,(44-k)/14));
    const y=Math.round((down-1)*11),x=Math.round(3*Math.sin(t*Math.PI/24));
    paint(loop);
    paint(spool,x,y);
    for(let j=6;j<32+y;j++){
      const u=25+Math.round((x-12)*(j-6)/(26+y));
      line("B",u-1,j,u+1,j);
      dot(u,j,"W");
    }
    paint(face,x,y);
    turn(emblem,32,33,k*30,x,y);
    return canvas;
  };
})();
return yoyo_iso;
},
function(){
const partyorder_iso = (() => {
  // 隊列を入れ替える　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", J: "#aa5128"
  };
  const helm = { x: -2, y: 10, rows: [
    "............KKKKKKK............",
    ".........KKKccccbGGKK..........",
    ".......KKccccccGYYGGGKK........",
    ".....KKccccccGYYGGYGGGGK.......",
    "....KcccccccccGGGGYGGGGbK......",
    "...KcccccccccccGGGGYGGGbbK.....",
    "..KcccccccccccccGGGYGGGbbaK....",
    "..KcccccccccccccGGGGYGGbbbK....",
    ".KcccccccccccccccGGGYGGGbbaK...",
    ".KcccccccccccccccGGGYGGGbbbK...",
    "KcccccccccccccccccGGYGGGbbbbK..",
    "KcccccccccccbbbbbbGGGYGGbbbbBK.",
    "KbcccccccbbbbbbbbbGGGYGGbbbbbK.",
    "KbccccBYYGbbbbbbbbbGGYGbbbBBBBK",
    "KbBBBBYYYYGbbbbbbbbGGBBBBBBaaK.",
    "KbbBBYYYYGGObbbBBBBBBBaaaKKaaK.",
    "KbbBBGYYGGOHBBttKKttttttKKWKaK.",
    ".KbbaGGGGOOHastKKWKtttttKKKKK..",
    ".KbbaaOOOOHaastKKKKtttttKHHKK..",
    "..KbaaaHHHaaastKHHKttttttKKHK..",
    "..KaaaaaaaaaasttKKtttttttttHK..",
    "...KaaaaaaaaastttttttttttttHK..",
    "....KaaaaaaaassssssssssssssK...",
    "....KaaaaaaaaaaaaaaaaassHHHK...",
    ".....KaaaaaaaaaaaaaHHssHHHK....",
    "......KKaaaaaaaaassssHHHHK.....",
    "........KsaasssssssHHHHHK......",
    ".........KHHsssHHHHHHHHK.......",
    "..........KKHHHHHHHHHKK........",
    "............KKKKKKKKK.........."
  ] };
  const hat = { x: 28, y: 5, rows: [
    "...............KK..............",
    "...........KKKKMMK.............",
    ".........KKMMMRRMMK............",
    "........KMMMRRRRRRMKK..........",
    "........KMRRRPPRRRRRMK.........",
    ".......KMMPPPPPRRRRRRMK........",
    ".......KMRPPPPRRRMMKMMMK.......",
    "......KMMPPPPPRRRRMMKKK........",
    "......KMRPPPPRRRRRRMMKKKKK.....",
    "......KMPPPPRRRYYGRRMHHRRRKK...",
    ".....KMRPPPRRRYYYYGHHHHHRRRRK..",
    "....KHHHHHHHHYYYYGGOHHHHRRRRRK.",
    "...KRHHHHHHHHGYYGGOHHHHHHRRRRRK",
    "..KRRHHHHHHHHGGGGOOHHHHMMMRRRRK",
    ".KRRMHHHHHHHHHOOOOHHHMMMRRRRRMK",
    "KRRRMMMMMMMHHHHHHHMMMMRRRRRRMMK",
    "KRRPPRRMMMMMMMMMMMMRRRRRRRRMMK.",
    "KMRRRPPRRRRRRMMMMRRRRRRRRMMMK..",
    "KMMRRRRPPPPPPPPPRRRRRRRMMMMK...",
    ".KMMMRRRRRRRRRRRRRRMMMMMMMssK..",
    "..KMMMMMMMMMMMMMMMMMMMMMtssssK.",
    "..KOOMMMMMMMMMMMMMMMMttttsKKsK.",
    "..KOOOJJJJMMMMMttKKttttttKKWKK.",
    "..KJOOJJJJJJJJJtKKWKttttsKKKKHK",
    "..KJOOJJJJJJJJttKKKKtttssKHHKHK",
    "..KJJOJJJJJJJJttKHHKttssssKKHHK",
    "..KJJJJJJJJJJttttKKttsssssssHK.",
    "...KJJJJJJJJJPPPtttssssssssHHK.",
    "...KJJJJJJsssPPPssssssssssHHHK.",
    "....KJJJJJJssssssssssHHHsHHHK..",
    "....KHJJJJJJssssssssssssHHHK...",
    ".....KHHJJJJJssssssssHHHHHK....",
    "......KKHHHHHHHHHHHHHHHHHK.....",
    "........KHHHHHHHHHHHHHKKK......",
    ".........KKKHHHHHHHKKK.........",
    "............KKKKKKK............"
  ] };
  const arrow = { x: 9, y: -2, rows: [
    "...................KKKKKKK............K....",
    "............KKKKKKKHHHHHHHKK.........KHK...",
    "..........KKHHHHHHHHHHHHHHHHKKK.....KHHK...",
    "........KKHHHHHHGGGGGGGGGGGHHHHKK..KHHHK...",
    "......KKHHHHGGGYYYYYYYYYYYYYGHHHHKKHHGHHK..",
    ".....KHHHGGYYYYGGGGGGGGGGGGGYYGHHHHHGGHHK..",
    "....KHHHGYYGGGGGGGGGGGGGGGGGGGYYGHHGGGGHK..",
    "....KHHGYGGGGGHHHHHHHHHHHHHGGGGGYYGGGGGHK..",
    "...KHHYYGGGGHHKKKKKKKKKKKKKHHGGGGGYYGGGHHK.",
    "..KHHYGGGGHHKK.............KKKHHGGGGGGGGHK.",
    ".KHHGGGHHKKK.................KHHGGGGGGGGHK.",
    ".KHGGHHKK...................KHGGGGGGGGGGHK.",
    "KHHHHHK....................KHGGGGGGGGGGGGHK",
    "KHHHHK....................KHHHHHHHHGGGGGGHK",
    "KHHKK......................KKKKKKKHHHHHHHHK",
    "KHK...............................KKKKKKKK.",
    ".K........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const half=t%36;
    const u=Math.min(1,Math.max(0,(half-8)/18));
    const step=t<36?u:1-u;
    const x=Math.round(29*(1-Math.cos(step*Math.PI))/2);
    const y=Math.round(12*Math.sin(u*Math.PI))*(t<36?1:-1);
    const lift=Math.round(Math.sin(u*Math.PI)*3);
    paint(arrow,0,-lift);
    turn(arrow,29,25,180,0,lift);
    paint(helm,x,-y);
    paint(hat,-x,y);
    return canvas;
  };
})();
return partyorder_iso;
},
function(){
const fingerprint_iso = (() => {
  // 指紋で認証　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", Y: "#fff28a", a: "#202e63", c: "#258ee8",
    V: "#154336", L: "#adec55", Z: "#10959a", z: "#9cffe7"
  };
  const trim = { x: -3, y: -6, rows: [
    "...................................................KKKK..",
    ".............................................KKKKKKBBBBK.",
    ".........................................KKKKBBBBBBWWWABK",
    "........................................KBBBBWWWWWWAAWABK",
    ".......................................KBAWWWAAAAAAAAWABK",
    "......................................KDBAAAAAAAAAABAWABK",
    ".....................................KDDBAAAABBBBBBBAWABK",
    "..............KKKK...................KDDDBBBBDDDDDDBAWABK",
    "........KKKKKKBBBBK..................KDDDDDDDDDDDDDBAWABK",
    "....KKKKBBBBBBWWWABK..................KDDDDKKKKKKDDBAWABK",
    "...KBBBBWWWWWWAAAABK...................KKKK.....KDDBAWABK",
    "..KBAWWWAAAAAAAAAABK............................KDDBAWABK",
    ".KDBAWAAAAAAAABBBBK.............................KDDBAWABK",
    "KDDBAWAABBBBBBDDDK..............................KDDBAWABK",
    "KDDBAWABDDDDDDDDK...............................KDDBAAABK",
    "KDDBAWABDDDDKKKK................................KDDDBBBK.",
    "KDDBAWABKKKK....................................KDDDDDK..",
    "KDDBAWABK........................................KDDDK...",
    "KDDBAWABK.........................................KKK....",
    "KDDBAWABK................................................",
    "KDDBAWABK................................................",
    "KDDBAWABK................................................",
    "KDDBAWABK................................................",
    "KDDBAAABK................................................",
    "KDDDBBBK.................................................",
    "KDDDDDK..................................................",
    ".KDDDK...................................................",
    "..KKK....................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    ".........................................................",
    "....................................................KKK..",
    "...................................................KBBBK.",
    "..................................................KBAAABK",
    ".................................................KDBAWABK",
    "................................................KDDBAWABK",
    "................................................KDDBAWABK",
    "................................................KDDBAWABK",
    "................................................KDDBAWABK",
    "................................................KDDBAWABK",
    "....KKK.........................................KDDBAWABK",
    "...KBBBK........................................KDDBAWABK",
    "..KBAAABK....................................KKKKDDBAWABK",
    ".KDBAWABK................................KKKKBBBBBBWWWABK",
    "KDDBAWABK...............................KBBBBWWWWWWAAAABK",
    "KDDBAWABK..............................KBAWWWAAAAAAAAAABK",
    "KDDBAWABK.............................KDBAAAAAAAAAABBBBK.",
    "KDDBAWABK............................KDDBAAAABBBBBBDDDK..",
    "KDDBAWABK.....KKKK...................KDDDBBBBDDDDDDDDK...",
    "KDDBAWABKKKKKKBBBBK..................KDDDDDDDDDDDKKKK....",
    "KDDBAWABBBBBBBWWWABK..................KDDDDKKKKKK........",
    "KDDBAWABWWWWWWAAAABK...................KKKK..............",
    "KDDBAWWWAAAAAAAAAABK.....................................",
    "KDDBAAAAAAAAAABBBBK......................................",
    "KDDBAAAABBBBBBDDDK.......................................",
    "KDDDBBBBDDDDDDDDK........................................",
    "KDDDDDDDDDDDKKKK.........................................",
    ".KDDDDKKKKKK.............................................",
    "..KKKK..................................................."
  ] };
  const ridges = { x: 4, y: 4, rows: [
    ".................aaaaaaaaaaaa...............",
    ".............aaaaaccccccccccaaaaa...........",
    "...........aaaccccaaaaaaaaaaccccaaa.........",
    ".........aaaccaaaaa........aaaaaccaa........",
    "........aaccaaa.....aaaaaaa....aaacaa.......",
    "......aaacaaa...aaaaacccccaaaa...aacaaa.....",
    ".....aaccaa...aaaccccaaaaacccaaa..aaccaa....",
    "....aacaaa..aaaccaaaaa...aaaaccaa..aaacaa...",
    "....acaa...aaccaaa..........aaacaaa..aacaa..",
    "...aaca...aacaaa....aaaaaaa...aaccaa..aaca..",
    "..aacaa..aacaa...aaaacccccaaaa.aaacaa..acaa.",
    "..acaa..aacaa..aaacccaaaaacccaa..aacaa.aaca.",
    ".aaca..aacaa.aaaccaaaa...aaaacaa..aaca..acaa",
    ".acaa..acaa.aaccaaa.........aacaa..acaa.aaca",
    ".aca..aaca..acaaa..aaaaaaaa..aacaa.aaca..aca",
    ".aca..acaa.aaca...aaccccccaa..aaca..aca..aaa",
    "aaca.aaca..acaa..aacaaaaaacaa..aca..aca.....",
    "acaa.acaa.aaca..aacaa....aacaa.acaa.acaa....",
    "aca..aca..acaa..acaa......aaca.aaca.aaca....",
    "aca..aca..aca...aca..aaa...aca..aca..aca....",
    "aaa..aca..aca...aca..aca...aca..aca..aca....",
    ".....aca..aca...aca..aca...acaa.aca..acaa...",
    ".....aca..aca...aca..aca...aaca.acaa.aacaa..",
    ".....aca..aca..aaca..aca....aca.aaca..aaca..",
    "....aaca..aca..acaa..aca....aca..aca...acaa.",
    "..aaacaa..aca..aca..aaca....aca..acaa..aacaa",
    ".aaccaa..aaca..aca..acaa....acaa.aaca...aaca",
    "aacaaa..aacaa..aca..aca..aaaaaca..acaa...aaa",
    "acaa....acaa..aaca..aca..aca.acaa.aacaa.....",
    "aaa....aaca..aacaa..aca..aca.aaca..aacaa....",
    "......aacaa..acaa..aaca.aaca..acaa..aacaa...",
    "....aaacaa..aaca...acaa.acaa..aaca...aacaa..",
    "..aaaccaa..aacaa..aaca..aca....acaa...aaca..",
    ".aaccaaa..aacaa...acaa.aaca....aacaa...aaa..",
    ".acaaa..aaacaa...aaca..acaa.....aacaa.......",
    ".aaa...aaccaa...aacaa.aaca.......aacaa......",
    "......aacaaa...aacaa..acaa.aaa....aaca......",
    "......acaa....aacaa..aaca..acaa....aaa......",
    "......aaa....aacaa..aacaa.aaccaa............",
    "............aacaa...acaa..acaaca............",
    "............acaa...aaca...acaaaa............",
    "............aaa....acaa...aaa...............",
    "...................aaa......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    const t = frame % 60;
    const k=(t+13)%60;
    paint(trim);
    const y=Math.round(3+Math.min(1,k/37,(60-k)/12)*45);
    each(ridges,(x,v,c)=>{
      dot(x,v+Math.floor((x-26)*-.19),v<y?(c==="a"?"V":"L"):c);
    });
    if(k<38||k>=48){
      for(let i=2;i<=50;i++){
        const v=y+Math.floor((i-26)*-.19);
        dot(i,v,"Z");
        dot(i,v-1,i>=6&&i<=18?"W":"z");
      }
    }else star(41,36,k<43?3:1,"Y");
    return canvas;
  };
})();
return fingerprint_iso;
}
]);
