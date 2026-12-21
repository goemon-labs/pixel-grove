window.pixelBatch("1141-iso",[
function(){
const tofu_iso = (() => {
  // 豆腐　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291b2d", B: "#90768b", S: "#ae96a2", A: "#cfbbc0",
    C: "#f2e2d6", W: "#fffefa", F: "#fffae6", I: "#fff1d9"
  };
  const curd = { x: -1, y: -1, rows: [
    ".........................KKKKKKKK...........................",
    ".......................KKWWWWWWWWKK.........................",
    ".....................KKWWWWWWWWWWWWKK.......................",
    "...................KKWWWWWWFFFFWWWWWWKK.....................",
    ".................KKWWWWWWFFIIIIIIWWWWWWKK...................",
    "...............KKWWWWWWFFIIFFFFFFIIWWWWWWKK.................",
    ".............KKWWWWWWFFIIFWWWWWWFFFIIWWWWWWKK...............",
    "...........KKWWWWWWFFIIFWWWWWWWWWWFFFIIWWWWWWKK.............",
    ".........KKWWWWWWFFIIFWWWWWWWWWWWWWWFFFIIWWWWWWKK...........",
    ".......KKWWWWWWFFIIFWWWWWWWWWWWWWWWWWWFFFFFWWWWWWKK.........",
    ".....KKWWWWWWFFIIFWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWWWKK.......",
    "...KKWWWWWWFFIIFWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWWWKK.....",
    "..KWWWWWWFFIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWWWKK...",
    ".KWWWWWFFIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWWWK..",
    "KWWWWFFIIFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWWK.",
    "KWWWWFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWK",
    "KWWWWFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWK",
    "KCWWWFFFFFFWWFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFWWWWWK",
    "KBCWWWWFFFFFFWWFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFWWWWCK",
    "KBCCCWWWWFFFFFFWWFFFFFFWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWCCK",
    "KBCCCCCWWWWFFFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWCCBK",
    "KBCIICCCCWWWWFFFFFFWWWWWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWCCAABK",
    "KBCIIIICCCCWWWWFFFFFFWWWWWWWWWWWWWWWWWWWWFFFFFFWWWWWCCCAAABK",
    "KBCIIIIIICCCCWWWWFFFFFFWWWWWWWWWWWWWWWWFFFFFFWWWWWCCCAAAAABK",
    "KBCIIIIIIIICCCCWWWWFFFFFFWWWWWWWWWWWWFFFFFFWWWWWCCCAAAAAAABK",
    "KBCIIIIIIIIIICCCCWWWWFFFFFFWWWWWWWWFFFFFFWWWWWCCCAAAAAAAAABK",
    "KBCIIIIIIIIIIIICCCCWWWWFFFFFFFFFFFFFFFFWWWWWCCCAAAACAACAAABK",
    "KBCIIIIIIIIIIIIIICCCCWWWWFFFFFFFFFFFFWWWWWCCCAAAAAAAASAAAABK",
    "KBCIIIIICIIIIIIIIIICCCCWWWWFFFFFFFFWWWWWCCCAAAAAAAAAAAAAAABK",
    "KBCIIIICCIIICIIIIIIIICCCCWWWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAABK",
    "KBCIIIIIIIIICIICIIIIIIICCCCWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAABK",
    "KBCIIIIIIIIIIIIIIIIIIIIIICCCCWCCCCCCCAAAAAAAAAAAAAAAAAAAAABK",
    "KBCIIIIIIIIIIIIIIIIIIIIIIIICCWCCCCCAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBCIIIIIIIIIIIIIIIIIIIIIIIIIIWCCCAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBCIIIIIIIIIIIIIIIIIIIIIIIIIIWCCCAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBSIIIIIIIIIIIIIIIIIIIIIIIIIIWCCCAAAAAAAAAAAAAAAAAAAAAAAAABK",
    "KBBSIIIIIIIIIIIIIIIIIIIIIIIIIWCCCAAAACAAAASAAAAAAAACAAAAASBK",
    ".KBBSCIIIIIIIIIIIIIIIIIIIIIIIWCCCAAAACAAAAAAAAASAAAAAAAASBBK",
    "..KBBSSCIIIIIIIIIIIIIIIIIIIIIWCCCAAAAAAAACAAAAASAAASAAASBBK.",
    "...KKBBSSCIIIIIIIIIIIIIIIIIIIWCCCAAAAAAAAAAAAAAAASSAASSBBK..",
    ".....KKBBSSCIIIIIIIIIIIIIIIIICCCCAAAAAAAAAAAAAASSAASSBBKK...",
    ".......KKBBSSCIIIIIIIIIIIIIIICCCCAAAAAAAAAAAASSAASSBBKK.....",
    ".........KKBBSSCIIIIIIIIIIIIICCCCAAAAAAAAAASSAASSBBKK.......",
    "...........KKBBSSCIIIIIIIIIIICCCCAAAAAAAASSAASSBBKK.........",
    ".............KKBBSSCIIIIIIIIICCCCAAAAAASSAASSBBKK...........",
    "...............KKBBSSCIIIIIIICCCCAAAASSAASSBBKK.............",
    ".................KKBBSSCIIIIICCCCAASSAASSBBKK...............",
    "...................KKBBSSCIIICCCCAAAASSBBKK.................",
    ".....................KKBBSSCCCCCCAASSBBKK...................",
    ".......................KKBBSSSSSSSSBBKK.....................",
    ".........................KKBBBBBBBBKK.......................",
    "...........................KKKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const jiggle=Math.sin(t*Math.PI/4.5)*pulse(t,2,5,9,27);
    bend(curd,(j,y)=>(49-y)*jiggle*.07);
    return canvas;
  };
})();
return tofu_iso;
},
function(){
const greentea_iso = (() => {
  // 緑茶　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251831", C: "#d6f9eb", W: "#fffef5", Y: "#f1ff83",
    V: "#3b6220", N: "#628f16", U: "#9aba21", L: "#cce83a",
    Z: "#328889", X: "#6dbbae", F: "#fff2ce", z: "#9de3cf",
    x: "#84cdbc", Q: "#1c505f"
  };
  const cup = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKKKKKK.....................",
    "................KKKKKCCCCCCCCCCCCCCCKKKKK................",
    ".............KKKCCCCWWWWWWWWWWWWWWWWWCCCCKKK.............",
    "..........KKKCCCWWWWWWQQQQQQQQQQQQQWWWWWWCCCKKK..........",
    "........KKCCWWWWWQQQQQQQQQQQQQQQQQQQQQQQWWWWWCCKK........",
    "......KKCCWWWWQQQQQQZZZZZZZZZZZZZZZZZQQQQQQWWWWCCKK......",
    ".....KCCWWWQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQWWWCCK.....",
    "....KCCWWWQQQZZZZZZZZZZVVVVVVVVVVVZZZZZZZZZZQQQWWWCCK....",
    "...KCWWWQQQZZZZZZVVVVVVVVVVVVVVVVVVVVVVVZZZZZZQQQWWWCK...",
    "..KCWWWQQZZZZVVVVVVVVVVNNNNNNNNNNNVVVVVVVVVVZZZZQQWWWCK..",
    ".KCCWWQQZZZVVVVVVNNNNNNNNNNNNNNNNNNNNNNNVVVVVVZZZQQWWCCK.",
    ".KCWWQQZZVVVVVNNNNNNNNUUUUUUUUUUUUUNNNNNNNNVVVVVZZQQWWCK.",
    "KCCWWQZZVVVNNNNNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNNVVVZZQWWCCK",
    "KCWWWZZVVVNNNUUUUUUUUULLLLLLLUUUUUUUUUUUUUUUNNNVVVZZWWWCK",
    "KCWWQZVVNNNUUUUULLLLLLLLLLLLLLLLLLLUUUUUUUUUUUNNNVVZQWWCK",
    "KCWWWZVNNNUUULLLFFFFFFFYLFFFLLLLLLLLLLUUUUUUUUUNNNVZWWWCK",
    "KCCWWZVNNUULLFFFFFFFFFYYYYYLLLLLLLLLLLLLUUUUUUUUNNVZWWCCK",
    "KzCWWZVNUULLFFFFFFFYYYYYYYYLLLLLLLLLLLLLLUUUUUUUUNVZWWCzK",
    "KXCCWWVNULLYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLUUUUUUUNVWWCCXK",
    "KZzCWWWNULYYYYYYYYYYYYYYYLLLLLLLLLLLLLLLLLUUUUUUUNWWWCzZK",
    "KQXzCWWWNLYYYYYYYYYYYYYLLLLLLLLLLLLLLLLLLLUUUUUUNWWWCzXQK",
    "KQZXzCCWWVLLLYYYYYYLLLLLLLLLLLLLLLLLLLLLLUUUUUUVWWCCzXZQK",
    "KZQZXzCCWWWLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUWWWCCzXZQQK",
    "KZQQZXzzCCWWWLLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUWWWCCzzXZQQQK",
    "KZZQQZZXzzCCWWWWLLLLLLLLLLLLLLLLLLLUUUUUZWWWWCCzzXZZQQQQK",
    "KZZXQQQZXXzzzCCCWWWWWLLLLLLLLLUUUUUZZWWWWCCCzzzXXZQQQQQQK",
    ".KZXXQQQQZXXXzzzCCCCWWWWWWWWWWWWWWWWWCCCCzzzXXXZQQQQQQQK.",
    ".KZXXXQQQQQZZXXXzzzzzCCCCCCCCCCCCCCCzzzzzXXXZZQQQQQZQQQK.",
    ".KZXXXxzQQQQQZZZZXXXXzzzzzzzzzzzzzzzXXXXZZZZQQQQQXXZQQQK.",
    ".KZXXXxzzzQQQQQQQZZZZZZXXXXXXXXXXXZZZZZZQQQQQQQXXXZZQQQK.",
    ".KZXXXxzzzCWQQQQQQQQQQQQZZZZZZZZZQQQQQQQQQQQQXXXXXZZQQQK.",
    ".KZZXXxzzzCWWWWQQQQQQQQQQQQQQQQQQQQQQQQQQQxxXXXXXXZZQQQK.",
    "..KZXXxxzzCWWWWWCCCQQQQQQQQQQQQQQQQQQQzzxxxxXXXXXXZZQQK..",
    "..KZXXxxzzCCWWWWCCCzzzzzzzzzzzzzzzzzzzzzxxxxXXXXXXZQQQK..",
    "..KZZXxxzzCCWWWWCCCzzzzzzzzzzzzzzzzzzzzxxxxXXXXXXZZQQQK..",
    "..KZZXxxzzCCWWWWCCCzzzzzzzzzzzzzzzzzzzzxxxxXXXXXXZZQQQK..",
    "...KZXXxzzCCCWWWCCCzzzzzzzzzzzzzzzzzzzzxxxZXXXzXXZZQQK...",
    "...KZZXxzzzCCWWWCCCzzzzzzzzzzzzzzzzzzzzxxxZXXXzXZZZQQK...",
    "...KZZXxxzzCCCWWCCCzCzzzzzzzzzzzzzzzzzxxxxZXXXzXZZQQQK...",
    "....KZZxxzzCCCCCCCCzCzzzzzzzzzzzzzzzzzxxxxZXXXzXZZQQK....",
    "....KZZZxzzzCCCCCCCzCzzzzzzzzzzzzzzzzzxxxZXXXzXXZZQQK....",
    ".....KZZxzzzCCCCCCCzCzzzzzzzzzzzzzzzzzxxxZXXXzXZZZQK.....",
    ".....KZZxxzzzCCCCCzzCzzzzzzzzzzzzzzzzxxxxZXXXzXZZQQK.....",
    "......KZZxzzzzCCCCzzzCzzzzzzzzzzzzzzzxxxxZXXXXZZZQK......",
    "......KZZXzzzzzzzCzzzCzzzzzzzzzzzzzzxxxxZXXXXZZZQQK......",
    ".......KZXXzzzzzzzzzzzCzzzzzzzzzzzzxxxxXZXXXXZZZQK.......",
    ".......KZZXzzzzzzzzzzzzzzzzzzzzzzzzxxxxZXXXXZZZQQK.......",
    "........KZXzzzzzzzzzzzzzzzzzzzzzzzxxxxXZXXXXZZZQK........",
    ".........KQXXzzzzzzzzzzzzzzzzzzzzxxxxXXXXXXZZZQK.........",
    "..........KZXXxxzzzzzzzzzzzzzzzzxxxxxXXXXXZZZQK..........",
    "...........KZZXxxxxxzzzzzzzzzzxxxxxxXXXXXZZQQK...........",
    "...........KQZZZZxxxzzzzzzzzxxxxxxxXXXXXQQQQQK...........",
    "...........KQXXZZXXXXxxxxxxxxxxxxxXXZZZZQQXXQK...........",
    "...........KQQXXXZZXXXXXXXXXXXXXZZZZZZZQXXXQQK...........",
    "...........KZQXXXXCCCXXXXXXXXXZZZZZZXXXXXXXQQK...........",
    "...........KZQQQXXXXXCCCCCCCCCXXXXXXXXXXXQQQQK...........",
    "............KZQQQQXXXXXXXXXXXXXXXXXXXXXQQQQQK............",
    "............KZZQQQQQXXXXXXXXXXXXXXXXXQQQQQQQK............",
    ".............KKZZQQQQQQQQQXXXXXQQQQQQQQQQQKK.............",
    "...............KZZZZQQQQQQQQQQQQQQQQQQQQQK...............",
    "................KKZZXXXXXQQQQQQQZZZZZQQKK................",
    "..................KKKKXXXXXXXZZZZZZKKKK..................",
    "......................KKKKKKKKKKKKK......................"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(cup);
    for(const start of [0,8]){
      const d=t-start;
      if(d<2||d>=28)continue;
      const r=Math.round(1+d*.48);
      for(let x=-r;x<=r;x++){
        const dy=Math.round(Math.sqrt(r*r-x*x)*.33);
        if(x<r*.4||d<17)dot(26+x,16-dy,d<20?"Y":"L");
        if(x>-r*.7)dot(26+x,16+dy,d<19?"F":"U");
      }
    }
    return canvas;
  };
})();
return greentea_iso;
},
function(){
const sodacan_iso = (() => {
  // 飲料缶　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", D: "#35314b", B: "#4a537e", S: "#6888b9",
    A: "#99bce6", C: "#dbf1ff", W: "#fffef9", b: "#1957b7",
    a: "#183783", c: "#128fea", d: "#48d4fc", n: "#9afaff"
  };
  const tin = { x: -1, y: -3, rows: [
    "................KKKKKKKKKKK................",
    "...........KKKKKWWWWWWWWWWWKKKKK...........",
    ".........KKWWWWWWBBBBBBBBBWWWWWWKK.........",
    ".......KKWWWBBBBBBBBBBBBBBBBBBBWWWKK.......",
    ".....KKWWBBBBBBAAAAAAAAAAAAABBBBBBWWKK.....",
    "....KWWWBBBAAAWWCCCCCCCCCAAAAAAABBBWWWK....",
    "...KWWBBBAACWWCCCCCCCCCCCCCCAAAAAABBBWWK...",
    "..KWWBBAACWWCCCCCCCCCCCCCCCCCCAAAAAABBWWK..",
    "..KWWBAACWCCCCCCCCCCCCCCCCCCCCCAAAAAABWWK..",
    "..KWWBACWCCCCCCCCCCCCCCCBBBBBBBCAAAAABWWK..",
    "..KWWAAWCCCCCCCCCCCCCCCBSSSSSSBBBAAAAAWWK..",
    "..KWWBACCCCCCCCCCCCCCCBSSSSSSSSSBBAAABWWK..",
    ".KSSWWAACCCCCCCCCCCCCCBBSSSSSSSSSBBAAWWSSK.",
    ".KSASWWAACCCCCCCCCCCCCCBBSSSSSSSSSBAWWSASK.",
    "KaSABSSWWAACCCCCCCCCCCCCBBBSSSSSSBWWSSBASaK",
    "KbcSABSSSWWAAACCCCCCCCCCCABBBBBBBWSSSBAScbK",
    "KacSSAABSSSWWWWAAAAAAAAAAAAAWWWWSSSBAASScaK",
    "KabcSSAWBBSSSSSSWWWWWWWWWWWSSSSSSBBAASScbaK",
    "KaabcSSSWWABBBSSSSSSSSSSSSSSSBBBAAASSScbaaK",
    "KaabbbcSSSWWWWAABBBBBBBBBBBAAAAASSSScbbbaaK",
    "KaabbbbcccSSSSWWWAAAAAAAAAASSSSSScccbbbbaaK",
    "KaabbbbbbbcccSSSSSSSSSSSSSSSSScccbbbbbbbaaK",
    "KaabbbbcbbbbbbcccccccccccccccbbbbbbccbbbaaK",
    "KaabbbbccccbbbbbbbbbbbbbbbbbbbbbccbccbbbaaK",
    "KaabbbbccccnnnnddbbbbbbbbbccccccccbccbbbaaK",
    "KaabbbbnnncnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnnncnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnnncnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnnncnnnndddddddccccccccccccbccbbbaaK",
    "KaabbbbnnncnnnndddddddccccccccccccbccbbbabK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbbbK",
    "KaabbbbnWWcnnnndddddddccccccccccccbccbbbbbK",
    "KaabbbbnWWcnnnndddddddccccccccccccbbbbbbbbK",
    "KaabbbbnWWcnnnndddddddccccccccccccbbbbbbbbK",
    "KaabbbbnWWcnnnndddddddccccccccccccbbbbbbbbK",
    "KaabbbbnWWcnnnndddddddcccccccccccbbbbbbbbbK",
    "KaabbbbnnncnnnndddddddcccccccccbbbbbbbbbbbK",
    "KaabbbbnnncnnnndddddddccccccccbbbbbbbbbbbbK",
    "KaabbbbnnncnnnndddddddcccccccbbbbbbbbbbbbbK",
    "KaabbbbnnncnnnndddddddcccccbbbbbbbbbbbbbbbK",
    "KaabbbbnnncnnnndddddddccccbbbbbbbbbbbbbbbbK",
    "KaabbbbccccnnnndddddddccbbbbbbbbbbbbbbbbbbK",
    ".KabbbbccccnnnndddddddcbbbbbbbbbbbbbbbbbbK.",
    ".KabbbbccccnnnndddddddbbbbbbbbbbbbbbbbbbbK.",
    "..KbbbbccccnnnndddddbbbbbbbbbbbbbbbbbbbbK..",
    "...KAbbccccnnnnddddbbbbbbbbbbbbbbbbbbbAK...",
    "...KACbccccnnnndddbbbbbbbbbbbbbbbbbbaCAK...",
    "...KBACaaccnnnndbbbbbbbbbbbbbbbbbbaaCABK...",
    "...KBAACaaccnnndbbbbbbbbbbbbbbbaaaaCAABK...",
    "....KBAACWaaacaaaaaaaaaaaaaaaaaaaCCAABK....",
    "....KSBBAACWWWaaaaaaaaaaaaaaaCCCCAABBDK....",
    ".....KSBBBAAACWWWWWWWWCCCCCCCCAAABBBDK.....",
    "......KKSBBBBAAAAAACCCCCAAAAAABBBBDKK......",
    "........KSSSBBBBBBBBBABBBBBBBBBBBBK........",
    ".........KKKAAAAABBBBBBBBBSSSSSKKK.........",
    "............KKKKAAAAAASSSSSKKKK............",
    "................KKKKKKKKKKK................"
  ] };
  const tab = { x: 9, y: 1, rows: [
    "..DDCCDDDD.......",
    "DDCCWBWWCCDD.....",
    "DCCBBBBBBWWCDD...",
    "DBCBSSSBBBWWWCD..",
    ".BCCSSSSSBWCCAWD.",
    "..BCCCSSSWWAAAWWD",
    "...BBCCCWWWAAAWWD",
    ".....BBCCCCWWWWBD",
    ".......BBBBCCBB.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 11, 1, 1);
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
    const lift=pulse(t,8,17,23,31);
    paint(tin);
    stretch(tab,21,6,1-.2*lift,1+.7*lift);
    if(lift>.2){
      const y=5-Math.round(3*lift);
      line("B",15,y,17,y);
      line("B",15,y-1,17,y-1);
    }
    const light=pulse(t,21,26,27,33);
    if(light){
      const n=Math.round(2*light);
      line("W",29-n,8,29+n,8);
      line("W",29,8-n,29,8+n);
    }
    return canvas;
  };
})();
return sodacan_iso;
},
function(){
const waterbottle_iso = (() => {
  // ペットボトルの水　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#4a537e", S: "#6888b9", A: "#99bce6",
    C: "#dbf1ff", W: "#fffef9", b: "#1957b7", a: "#183783",
    c: "#2b88ce", d: "#58c3f8", n: "#96e9ff"
  };
  const bottle = { x: -1, y: -3, rows: [
    "..............KKKKKKKKKKK..............",
    "............KKdddddddddddKK............",
    "..........KKdddddnnddddcdddKK..........",
    ".........KddddnnnddddddddcdddK.........",
    "........KdddnnddddddddddddcdddK........",
    "........KddnddddddddddddddccddK........",
    "........KdddccddddddddddcccdddK........",
    "........KbdddcccccccccccccdddbK........",
    "........KcbbdddcccccccccdddbbaK........",
    "........KcdbbbdddddddddddbbbcaK........",
    "........KcdcdbbbbbbbbbbbbbcbcaK........",
    "........KcdWdcdcbbbbbbbccbcbcaK........",
    "........KbccWWWcdccccccccbcbbaK........",
    "........KbbcdcdcdccccccccbcbaaK........",
    ".........KbbbcccdcccccccbbbaaK.........",
    ".........KWbbbccccccbbbbbbbaWK.........",
    ".........KCWWbccccccbbbbbbWWCK.........",
    ".........KCCWWWWWWWWWWWWWWWCCK.........",
    ".........KSCCCWWWWWWWWWWWCCCSK.........",
    "........KSCSSWCCCCCCCCCCCCSSCSK........",
    ".......KSSCWWWWWCCCCCCCSSSSCCCSK.......",
    ".....KKSSWWWWWWSSSWWWWWWWCCCCCSSKK.....",
    "....KSCSWWWWWWCWWWWWWWWWWWWWCCCSCSK....",
    "....KASSWWdddddddddddddddddddCCCSAK....",
    "...KACWWWdddddddddddddddddddddddCCAK...",
    "..KSAdWWWWddCWWWWWWWCCCCCCCdddddddASK..",
    "..KAddWWWWWWWnnnnnnnnnnnnnCCCCCddddAK..",
    ".KBddnWWWWCnnnnnnnnnnnnnnnnnCCCCnnddBK.",
    ".KcdnWWWWWnnnnnnnnnnnnnnnnnnnCCCCnndcK.",
    ".KcdnWWWWWCnnnnnnnnnnnnnnnnnCCCCnnndcK.",
    ".KccnWWWWWCCCnnnnnnnnnnnnnCCCCCnnnnccK.",
    "KBBccWWWWnnnCCCCCCCCCCCCCCCnnnnnnnccBBK",
    "KBBAcWWWWnnnnnnnnnnnnnnnnnnnnnndcccABBK",
    "KBBAAWWWWccdnnnnnnnnnnnnnnndccccccAABBK",
    "KBBAAcWWcccccccccccccccccccccccCCcAABBK",
    "KBBAAcWWWWdnnncccccccccccnndddcCCcAABBK",
    ".KdAAcWWWWdnnnnnnnnnnnnnnnndddcCCcAAdK.",
    ".KSdAcWWWWdnnnnnnnnnnnnnnnndddcCCcAdSK.",
    ".KBSddWWWWdnnnnnnnnnnnnnnnndddcCCddSBK.",
    "..KBccWWWWdnnnnnnnnnnnnnnnnddddCCccBK..",
    "..KBAAWcccCCCCCCCCCCCCCCCCCCCcCCcAABK..",
    "...KBAcWWWcccccccccccccccccccdCCcABK...",
    "...KBAcWWWdnnnnnnnnnnnnnnnddddCCcABK...",
    "...KSdAWWWdnnnnnnnnnnnnnnndddcCCAdSK...",
    "..KBBSdWWWWnnnnnnnnnnnnnnndddcCddSBBK..",
    "..KBBAccWWWnnnnnnnnnnnnnnndddCCccABBK..",
    "..KBBAAWWWWCCCCCCCCCCCCCCCCCcCCcAABBK..",
    ".KBBBAAWWWWcccccccccccccccccdCCcAABBBK.",
    ".KdBAAcWWWWdnnnnnnnnnnnnnndddcCccAABdK.",
    ".KdBAAcWWWdnnnnnnnnnnnnnnndddccccAABdK.",
    ".KSddAWWWWdnnnnnnnnnnnnnnnddddcccAddSK.",
    ".KBSddWWWWdnnnnnnnnnnnnnnnddddccdddSBK.",
    ".KBAcccWWWCnnnnnnnnnnnnnnnddCdddcccABK.",
    "KBBAAcccccCCCCCCCCCCCCCCCCCCCcccccAABBK",
    "KBcAAcWWWWcccccccccccccccccccdccccAAcBK",
    "KBccAcWWWWdnnnnnnnnnnnnnnnndddddccAccBK",
    "KBAcccWWWWddddddddddddddddddddddccccABK",
    "KBBAccWWWWdddddddddddddddddddccccccABBK",
    ".KBBAnWWWWcccccccccccccccccccccccnABBK.",
    "..KBBAAABBcccccccccccccccccccBBAAABBK..",
    "...KBBBBBKKKBBAnnnABBKBBAnnnABBBBBBK...",
    "....KKKKK...KBBAAABBK.KBBAAABBKKKKK....",
    ".............KBBBBBK...KBBBBBK.........",
    "..............KKKKK.....KKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 11, 1, 1);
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
    const t = frame % 60;
    paint(bottle);
    for(const [start,x,r] of [[0,19,2],[18,14,1],[37,23,1]]){
      const age=(t+60-start)%60;
      if(age>=40)continue;
      const y=51-Math.round(age*.62);
      const u=x+Math.round(Math.sin(age*.21)*1.2);
      if(age<5||age>35)dot(u,y,"W");
      else{
        disc("W",u,y,r);
        dot(u,y,"d");
        if(r>1)dot(u+1,y+1,"c");
      }
    }
    return canvas;
  };
})();
return waterbottle_iso;
},
function(){
const popsicle_iso = (() => {
  // アイスキャンディー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#221a33", B: "#2d5b95", S: "#378cd0", A: "#99bce6",
    C: "#cbffff", W: "#fffef9", O: "#ca7026", H: "#733828",
    c: "#20ade7", T: "#ea9647", d: "#54dbfa", I: "#ffdf9e",
    J: "#aa5128", n: "#94f6ff"
  };
  const stick = { x: 12, y: 32, rows: [
    "..........KKK.",
    "....KKKKKKHHHK",
    ".KKKHHHHHHJJHK",
    "KHHHHHHHJJTTHK",
    "KHHHHHJTTTTTHK",
    "KHHHJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTTTTHK",
    "KHJJJTTTTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTOTTHK",
    "KHJJJTITTTTTHK",
    "KHJJJTITTTTTHK",
    "KHJJJTITTTTTHK",
    "KHJJJTITTTTHHK",
    "KHJJJTITTJHHK.",
    ".KHJJJTJHHHK..",
    ".KHHHJJHHKK...",
    "..KKHHHKK.....",
    "....KKK......."
  ] };
  const drop = { x: 26, y: 29, rows: [
    "........K.",
    "......KKSK",
    "....KKSSSK",
    "..KKSSSSSK",
    ".KSSSSSSK.",
    ".KSSSSSSK.",
    ".KSSSSSSK.",
    "..KSCSSSK.",
    "..KSCSSK..",
    "..KSCSSK..",
    "..KSCSSK..",
    ".KSSCSSK..",
    ".KSCCCSK..",
    "KSCCCCCSK.",
    "KACCCCCAK.",
    "KAWWCCCAK.",
    "KAWWCCCAK.",
    "KAWWCCCAK.",
    "KAACCCAAK.",
    ".KAAAAAK..",
    "..KAAAK...",
    "...KKK...."
  ] };
  const ice = { x: -1, y: -3, rows: [
    "....................KKKKKKKKKK..........",
    "..................KKdnnnnnnnndKK........",
    "................KKdnnnCCCCCCCnndKK......",
    "..............KKdnnnCCWWWWWWCCCnndKK....",
    "............KKdnnnCCWWCCCCCCCCCCnnndK...",
    ".........KKKdnnnCCWWCCCCCCCCCCnnnndddK..",
    ".......KKBdnnCCCWWCCCCCCCCCCnnnnCCdddK..",
    ".....KKBdnnCCCWWCCCCCCCCCCnnnnCCddddddK.",
    "...KKBdnnCCCWWCCCCCCCCCCnnnCCCddddddddK.",
    "..KBdnnCCCWWCCCCCCCCCCnnnCCddddddddddcBK",
    "..KBnCCCWWCCCCCCCCCCnnCCCdddddnnnnnddcBK",
    ".KBdnnWWCCCCCCCCCCnCCCddnnnnnnnnnnnddcBK",
    ".KBnnnCCCCCCCCCCnCCddnnnnnnnSSSnnnnddcBK",
    "KBdnnnnCCCCCCCnCCddnnnnnnnnSSSSSnnnddcBK",
    "KSnnnnnCCCCCnnCdddnnnnnnnnnSSdddnnnddcBK",
    "KdddnnnnCCCCCCdddnnnnnnnnnSScdddcnnddcBK",
    "KScddddnCCCCnddnnnnnnnnnnnSScdddcnnddcBK",
    "KSccccdddCnCddnnnSSSnnnnnnSSndddCndddcBK",
    "KSccccccccCdnnnnSSSSSnnnnnSSndddCddddcBK",
    "KSccccccccdnnnnnSSdddnnnnnSSndddCddddcBK",
    "KSccccccccdWnnnSScdddcnnWnSSndddCddddcBK",
    "KSccccccccdWnnnSScdddcnnWnSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCnnWnSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCnnWdSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCddWdSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCddWdSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCddWdSSndddCddddcBK",
    "KSccccccccdWnnnSSndddCddddSSndddCddddcBK",
    "KSScccccccdWnnnSSndddCddCdSSndddCddddcBK",
    "KSScccccccdWnndSSndddCddCdSScdddCddddcBK",
    "KSScccccccdWnddSSndddCddCdSScdddCddddcBK",
    "KSScccccccdWdddSSndddCddddSScdddcddddcBK",
    "KSScccccccdddddSSndddCddddSScccccddddcBK",
    "KSScccccccdCdddSSndddCdddddCScccdddddcBK",
    "KSScccccccdCdddSScdddCdddddCCCCCdddddcBK",
    "KSScccccccdCdddSScdddCdddddddCddddddccBK",
    "KSScccccccdCdddSScdddcddddddddddddddccBK",
    "KSScccccccdddddSScccccdddddddddddddccBBK",
    "KSScccccccddddddCScccddddddddddddccccBK.",
    "KSScccccccddddddCCCCCddddddddddcccccBBK.",
    "KSScccccccddddddddCddddddddddcccccBBBK..",
    "KSSccccccccdddddWdddCdddddccccccBBBKK...",
    "KBSccccccccdddCddCddddddccccccBBBKK.....",
    ".KBSccccccccdddddddddcccccccBBBKK.......",
    ".KBBScccccccdddddddcccccccBBKKK.........",
    "..KBBBScccccccdddccccccBBBKK............",
    "...KBBBScccccccccccccBBBKK..............",
    "....KKBBBSccSccccccBBKKK................",
    "......KKBBBSSSSccBBKK...................",
    "........KKBBBBBBBKK.....................",
    "..........KKKKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 11, 1, 1);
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
    const drip=pulse(t,11,27,29,39);
    paint(stick);
    if(drip>.08){
      const width=.72+.28*drip;
      const height=Math.round(drop.rows.length*drip);
      for(const edge of [true,false]){
        for(let j=0;j<height;j++){
          const row=drop.rows[Math.floor((j+.5)*drop.rows.length/height)];
          for(let i=-4;i<=4;i++){
            const c=row[30-drop.x+Math.round(i/width)];
            if(!c||c==="."||c==="K")continue;
            const y=37+Math.round((drop.y-37)*drip)+j;
            if(edge)disc("K",32+i,y,1);
            else dot(32+i,y,c);
          }
        }
      }
    }
    paint(ice);
    const sweep=pulse(t,1,9,12,23);
    if(sweep){
      const x=10+Math.round(14*sweep);
      const y=10-Math.round((x-10)/2);
      line("W",x,y,x+3,y-1);
      if(sweep>.8){
        const d=Math.round((sweep-.8)*11);
        line("W",26-d,5,26+d,5);
        line("W",26,5-d,26,5+d);
      }
    }
    return canvas;
  };
})();
return popsicle_iso;
},
function(){
const acorn_plain_iso = (() => {
  // どんぐり　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", D: "#35172a", W: "#fffefd", O: "#c65b22",
    H: "#612326", T: "#f69c34", F: "#ffe6a9", I: "#ffd071",
    J: "#873821"
  };
  const acorn = { x: -2, y: -3, rows: [
    "............................KK.....................",
    "..........................KKDDKK...................",
    "........................KKDDJJDDK..................",
    ".......................KDJJJOJDDDK.................",
    ".......................KDJOOJDDDK..................",
    ".................KKKKKKDJOJJJDDK...................",
    ".............KKKKHOHHJJDJOJJDDKKKK.................",
    "..........KKKJHHOOTTOHJDOJJJDHOOTTKKKK.............",
    "........KKJJJJHHTTOOOHDJOJJDHHTTOOOHJHKKK..........",
    "......KKHHJJJJOHOOOOHHDOJJJDHHOOOOHHJJJHHKK........",
    ".....KOTTOHOOOODHOOOHDJOJJJDHHHOOODHJJJJHHOKK......",
    "....KTTOOOHOOOHODDOHHDJJJJDDHHHHODHHOJHHOOJJOK.....",
    "...KHOOOOHHOHHOHHODHHHHHJJDDHHHHDHHOHHHHJJOOOHK....",
    "..KJHHOOODHHOOTTOHOHHHHHHHHHHHHHHOOJJOHHOOOOHHHK...",
    "..KHOHHODHHHTTOOOHHOHHHHHHHHHHHHHJJOOOHDHOOOHHOHK..",
    ".KOOTTOHOOOHOOOOHHHTTOOHHHHHOOOHHOOOOHHODDHHOOJJOK.",
    ".KTTOOOHOOOHHOOODHHOOOOHHHOOOOHHDHOOODHHJJHHJJOOOK.",
    "KHOOOOHHOHHOHHODHOHHOOODHDHOOODHHDDODHHOHHJHOOOOHHK",
    "KDHOOODHHOOTTOHOHHOHHODHOHDDODHHOHHHHOOJJOHDHOOHHJK",
    "KHDDODHHHTTOOOHHOOTTOHOHHOHHHHOOTTOHHJJOOOHJDHHJJJK",
    "KHHJDJJHHOOOOHHHTTOOOHHOOTTOHHTTOOOHHOOOOHHJHHHJJJK",
    "KHHJJHHJHHOOODHHOOOOHHHTTOOOHHOOOOHHDHOOODHJHHHJJJK",
    "KDHHHJJJJJHODHJDHOOODHHOOOOHHDHOOODHJDDOHHJHHHDHJJK",
    "KDHHHJJJJJHDJJHJDDODHJDHOOODHJDDODHHJJHHJJJJJHHDDJK",
    ".KDHHJJJJHHJHHJHHJDJJHJDDODHHJJJDHHJHHHHJJJJJHHHHK.",
    ".KDDDHJJJDHHJJJJJHJHHJHHJDHHJHHHHJJJJJHHJJJJHHHHDK.",
    "..KDHDDJDHHHJJJJJHHJJJJJHHJJJJJHHJJJJJHDHJJJDHHDHK.",
    "..KHDHHDHHHHJJJJHHHJJJJJHHJJJJJHHJJJJHHHDDJDHDDHHK.",
    "..KHHDDHHHHDHJJJDHHJJJJHHHJJJJHHDHJJJDHHHHHHDDHHHK.",
    "..KHHHHDDHHHDDJDHHDHJJJDHDHJJJDHHDDJDHHHHHDDHHJJHK.",
    "..KHHJOHHDDHHHHHHHHDDJDHHHDDJDHHHHHHHHHDDDHHOJJJHK.",
    "..KHHJOTHHHDDDDHHHHHHDHHHHHHDHHHHHHDDDDDHHHOOJJJHK.",
    "..KHHOOTTTIHHHHDDDDHHHHHHHHHHHHHDDDDHHHHOOOOOOJJK..",
    "...KHOTTTTWWWHHHHHHHHDDDDDDDDDHHHHHHHHTOOOOOJOJJK..",
    "...KHOTTTIWWWWWFFFHHHHHHHHHHHHHHHTTTTTTOOOOOJOJJK..",
    "...KHOTTTFWWWWWFFFIITTTTTTTTTTTTITTTTTTOOOOOJOJJK..",
    "...KHOTTTFWWWWWFFIFFTTTTTTTTTTTTITTTTTTOOOOOJOJJK..",
    "...KHOTTTIWWWWWFFIFFTTTTTTTTTTTTITTTTTTOOOOOJOJJK..",
    "...KHOTTTIFWWWFFIIFFTTTTTTTTTTTTITTTTTOOOOOOJOJJK..",
    "...KHJTTTIIFFFFIIIITTTTTTTTTTTTTITTTTTOOOOOOJJJJK..",
    "...KHJOTTIIIIIIIIIITTTTTTTTTTTTTITTTTTOOOOOOJJJJK..",
    "...KHJOTTTIIIIIIIITTTTTTTTTTTTTTITTTTTOOOOOOJJJJK..",
    "...KHHOTTTIIIIIIITTTTTTTTTTTTTTTITTTTOOOOOOJOJJK...",
    "....KHJTTTTIIIIITTTTTTTTTTTTTTTTITTTTOOOOOOJJJJK...",
    "....KHJOTTTTTIOITTTTTTTTTTTTTTTITTTTOOOOOOJOJJHK...",
    ".....KHJTTTTTTOITTTTTTTTTTTTTTTITTTTOOOOOJOJJJK....",
    ".....KHJOTTTTTTOITTTTTTTTTTTTTTITTTOOOOOOJOJJJK....",
    "......KHJTTTTTTOITTTTTTTTTTTTTITTTOOOOOOJOJJJK.....",
    "......KHHJTTTTTTOTTTTTTTTTTTTTITTTOOOOOOOJJJHK.....",
    ".......KHJOTTTTTTOTTTTTTTTTTTTTTTOOOOOOOOJJJK......",
    ".......KHHJOTTTTTOTTTTTTTTTTTTTTOOOOOOOOJJJK.......",
    "........KHHJOTTTTTOTTTTTTTTTTTOOOOOOOOJJJJK........",
    ".........KHHJJTTTTTTTTTTTTTTTOOOOOOOOJJJJK.........",
    "..........KHHJJOTTTTTTTTTTOOOOOOOOOOJJJJK..........",
    "...........KKHHJJOOOTTOOOOOOOOOOOOJJJJHK...........",
    ".............KHHJJJJOOOOOOOOOOOJJJJJJKK............",
    "..............KKHHJJJJJJJJJJJJJJJJJKK..............",
    "................KKHHHJJJJJJJJJJJKKK................",
    "..................KKHHHHJJJJHHKK...................",
    "....................KKHHHHHHHHK....................",
    "......................KHHHHHHK.....................",
    "......................KHHHHHHK.....................",
    ".......................KHHHHK......................",
    "........................KKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 11, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean=Math.sin(t*Math.PI/30);
    bend(acorn,(j,row)=>(58-row)*lean*.072);
    return canvas;
  };
})();
return acorn_plain_iso;
},
function(){
const seedling_iso = (() => {
  // 双葉　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#ccfa5b", V: "#17492b", N: "#187635",
    U: "#4ab824", L: "#9ce735", I: "#edff92"
  };
  const stalk = { x: 19, y: 13, rows: [
    "................KKK...",
    "...............KUNNK..",
    "....KKK......KKUUUNNK.",
    "...KNNNK....KUUUUUUNVK",
    "..KLLLNNK..KUUUUUUNNVK",
    ".KULLLLNNKKUUUUUUNNVVK",
    "KVULLLLUNNUUUUUUNNVVK.",
    "KVUULLLLNUUUUUUNNVVK..",
    "KVVULLLLUUUUUUNVVVK...",
    ".KVUULLLUUUUUNNVVK....",
    ".KVVULLLUUUUUNVVK.....",
    "..KVUULLUUUUUNVK......",
    "..KVVULUUUUUNNVK......",
    "...KVUUUUUUUNVVK......",
    "...KVVUUUUUNNVK.......",
    "....KVUUUUUNVVK.......",
    "....KVVUUUNNVVK.......",
    "....KVVVUNNVVVK.......",
    "....KVUVLVVVNVK.......",
    "....KVULLVVNNVK.......",
    "....KVULLLUNNVK.......",
    "....KVULLLUNNVK.......",
    "....KVLLLLUNNVK.......",
    "....KULLLLUNNVK.......",
    "...KVULLLUUNNVK.......",
    "...KVLLLLUNNVVK.......",
    "...KULLLLUNNVK........",
    "..KVULLLUUNNVK........",
    "..KVLLLLUNNVVK........",
    "..KULLLLUNNVK.........",
    ".KVULLLUUNNVK.........",
    ".KVULLLUNNVVK.........",
    ".KVUUUUUNNVK..........",
    ".KVVUUUNNVVK..........",
    "..KVVNNVVVK...........",
    "...KVVVVVK............",
    "....KVVVK.............",
    ".....KKK.............."
  ] };
  const left = { x: -2, y: 1, rows: [
    "......KKKKKKKKK.................",
    "....KKVVVVVVVVVKK...............",
    "..KKVVVLLLLLUNNNVKKK............",
    ".KVVVLLLYYYYYLLLLUVVKK..........",
    "KVVLYYYIIIIIIIIYYLLUVVK.........",
    "KVUULYYYYYYYYYYIIIYLLNVK........",
    "KVNUULLYYYYLLLYYYYYYYLLNK.......",
    ".KVNUUNLLLLLLLLLLLLYYYLLNK......",
    ".KVNUUUNNLLLLLLLLLLLLLLLLVK.....",
    ".KVVNUUULNNLLLLLLLULLLLLLLVK....",
    ".KVVNNUUUUUNNNLLUULLLLLLLLNVK...",
    "..KVVNNLUUUUVVNULLLLLLLLLLLNK...",
    "..KVVNNULUUUUUVVNNLLLLLLLLLLVK..",
    "...KVVNNULUUUUUUVVNNLYYLLLLLNK..",
    "...KVVNNNULUUUUUUUVVNNLYYYLLUVK.",
    "....KVVNNNULUUUUUUUUVUNLLLLLLVK.",
    "....KVVVNNNULUUUUUUUUVUNLLLLLVVK",
    ".....KVVNNNNULLUUUUUUUVVNULLLNVK",
    "......KVVNNNNUULLUUUUUUUVNUULNVK",
    ".......KVVNNNNUUULLUUUUUUVNUNNVK",
    "........KVVVNNNNUUUUUUUUUUVNNNK.",
    ".........KVVVVNNNNUUUUUUUUUVNVK.",
    "..........KVVVVVNNNNNNNNNNNVVVK.",
    "...........KKVVVVVVVVNNNNNVVVK..",
    ".............KKVVVVVVVVVVVVVK...",
    "...............KKVVVVVVVVVVK....",
    ".................KKKKKKKKKK....."
  ] };
  const right = { x: 28, y: -1, rows: [
    "...................KKKKK......",
    "...............KKKKVVVVVKKKK..",
    ".............KKVVVUUUULLLLVVK.",
    "............KVVNUULLLLLLLLUVK.",
    "..........KKVNUULLYYYYYYLLLVK.",
    ".........KVNUULLYIIIYYLLLLLUVK",
    "........KNUULLIIIYYYLLLLLLUNVK",
    "......KKNULLYIYYYYLLLLVLUUUNVK",
    ".....KVNULLIIYYYLLLLVVUUUUNNVK",
    "....KVVNLLIYYYYLLLVVUUUUUUNVK.",
    "...KVVNULIYYYYLLVVUUUUUUUNNVK.",
    "...KVNULYYYYLLLVLUUUULUUUNNVK.",
    "..KVVULYYYYLLLVUUNNNLUUUNNNVK.",
    "..KVNLLLLLLLLVNNNULLUUUNNNVK..",
    ".KVNULLLLLLVVUUUULUUUUNNNVVK..",
    ".KVULLLLLLVUUUULLUUUUNNNNVK...",
    "KVNLLLLLLVUUULLUUUUUNNNNVK....",
    "KVNLLLLLVUULLUUUUUNNNNNVVK....",
    "KVNNLLLVUUUUUUUUUNNNNNVVK.....",
    "KVNNLLVUUUUUUUUUNNNNVVVK......",
    ".KNNLVUUUUUUUNNNNNVVVVK.......",
    ".KVNVNUUUNNNNNNNVVVVVK........",
    ".KVVNNNNNNNNNNVVVVVKK.........",
    ".KVVVNNNNVVVVVVVVKK...........",
    "..KVVVVVVVVVVVVKK.............",
    "...KKVVVVVVKKKK...............",
    ".....KKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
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
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const wind=Math.sin(t*Math.PI/30);
    const arc=Math.sin((t-5)*Math.PI/30);
    const dx=Math.round(2*wind);
    bend(stalk,(j,y)=>(45-y)*wind*.086);
    stretch(left,24,22,1,1+arc*.15,dx);
    stretch(right,29,21,1,1-arc*.12,dx);
    return canvas;
  };
})();
return seedling_iso;
},
function(){
const wheat_iso = (() => {
  // 小麦　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2b1626", G: "#ffbd19", Y: "#ffeb67", O: "#db7510",
    H: "#78311a", V: "#34501e", N: "#76771a", U: "#acb429",
    L: "#ddea55", T: "#ef9516", F: "#fff8cd", J: "#b44b15"
  };
  const wheat = { x: -3, y: -5, rows: [
    ".....................KK.....................",
    ".........KK.........KJTK....................",
    "........KJTK........KJTK....................",
    "........KJTK........KJTK.............KK.....",
    ".........KJTK.......KJTK............KJTK....",
    ".........KJTK.......KJTK............KJTK....",
    ".........KJTK.......KJHHK..........KJTK.....",
    ".........KJTK......KHOGGHK.........KJTK.....",
    "........KHKJTK.....KOYYGGHK........KJTK.....",
    "........KHHJTKK...KHGYYGGGHK......KJTK......",
    "........KHHHOOOKK.KHGYYYGGOK......KJTK......",
    "........KHHGGYGOOKKOGFFYGGOHK.....KJTK......",
    ".........KHGYYYYGOOOGFFYGGGHK....KJTKHK.....",
    "......KK.KHGGYFYYYOOGFFYGGGOK...KKJTHHK.....",
    ".....KJTKKHGGYYFYYYOOYYYGGGOHKKKOOOHHHK.....",
    ".....KJTKKHJGGYFYYYGOOYYGGGOHKGYGGOOHHK..KK.",
    "......KJTHKHGGYYYYYYGOHYGGGOGYYYYGOOHK..KJTK",
    "......KJTHHKJGGYYYYYGOOGGGGYYYFYGGOOHK..KJTK",
    ".......KJHHHOOOGGYYYYGOHGGYYFFYYGGOJHK.KJTK.",
    ".......KJHHGGYGOOGGTGGOOGGYFYYYGGOOJHK.KJTK.",
    ".......KJTHGYYYYGOOGGGOOGYYYYYYGGOJHKHKJTK..",
    "........KJHGGYFYYYOOGGOOGYYYYYGGOOJKHHKJTK..",
    "........KJHGGYYFYYYOOOOGYYYYGGGOOOOHHHJTK...",
    ".........KHJGGYFYYYGOOJGGYGTGGGYGGOOHHJTK...",
    "........KHJHGGYYYYYYGOHGGGGGGYYYYGOOHKJTK...",
    "........KHHJJGGYYYYYGOOGGGGYYYFYGGOOHJTK....",
    ".....KK.KHHHOOOGGYYYYGOHOOYYFFYYGGOJHJTK....",
    "....KJTKKHHGGYGOOGGTGGOOJGYFYYYGGOOJHTK.....",
    ".....KJTKKHGYYYYGOOGGGOOGYYYYYYGGOJHJHK.KK..",
    ".....KJTKKHGGYFYYYOOGGOOGYYYYYGGOOJKHHKKJTK.",
    ".K....KJTKHGGYYFYYYOOOOGYYYYGGGOOOOHHHKJTK..",
    "KVK...KJTKHJGGYFYYYGOOJGGYGTGGGYGGOOHHKJTK..",
    "KVVKK..KJHKHGGYYYYYYGOHGGGGGGYYYYGOOHKJTK...",
    ".KNVVK.KJHHKJGGYYYYYGOOGGGGYYYFYGGOOHKJTK...",
    ".KNNVVK.KHHHOOOGGYYYYGOHOOYYFFYYGGOJHJTK....",
    ".KVUNNVKKHHGGYGOOGGTGGOOJGYFYYYGGOOJHJTK....",
    ".KVULNNVVKHGYYYYGOOGGGOOGYYYYYYGGOJHJHK.....",
    "..KVULUNVVKGGYFYYYOOGGOOGYYYYYGGOOJJHHK.....",
    "..KVUULLNVVKGYYFYYYOOOOGYYYYGGGOOOOHHHK.....",
    "..KVNUULLNNVKGYFYYYGOOJGGYGTGGGYGGOOHHK.....",
    "...KVUUULLUNVKYYYYYYGOHGGGGGGYYYYGOOHK......",
    "...KVNUUULLLNVKYYYYYGOOGGGGYYYFYGGOOHK......",
    "...KVVUUVLLLLNVKGYYYYGOHOOYYFFYYGGOJHK......",
    "...KVVNUUVLLLLNVKGGTGGOOJGYFYYYGGOOJHK......",
    "....KVNUUUVLLLLNVKGGGGOOGYYYYYYGGOJHK.......",
    "....KVVNUUUVLLLLVVKGGGOOGYYYYYGGOOJK........",
    ".....KVNUUUVULLLUVKJOOOGYYYYGGGOOJHK........",
    ".....KVVNUUUVULLLNVKJJJGGYGTGGOOJHK.........",
    "......KVNNUUUVULLLNKHHHGGGGGGOOJHK..........",
    ".......KVNNUUUVLLLNVKTHGGGGOOJJHK...........",
    ".......KVVNNUUUVLLLNKTHJOOOJJJHK............",
    "........KVVNNUUUVLLNKTHJJJJJHHK.............",
    ".........KVVNNNUVULNNKGHHHHKKK..............",
    "..........KKVVNNNVLLNKGTJHK.................",
    "............KKVNNNNLNVKTJHK.................",
    "..............KKKNNNNNKTJHK.................",
    ".................KKVNNVKJHK.................",
    "...................KKVVKJHK.................",
    "....................KKKTJHK.................",
    "....................KTTTJHK.................",
    "....................KHTJJHK.................",
    "....................KHHHHHK.................",
    ".....................KHHHK..................",
    "......................KKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 13, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const gust=Math.sin(t*Math.PI/32);
    bend(wheat,(j,y)=>((55-y)/55)**2*gust*3.8);
    return canvas;
  };
})();
return wheat_iso;
},
function(){
const cactus_plain_iso = (() => {
  // サボテン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", Y: "#effd87", H: "#733828", V: "#12482e",
    N: "#177643", U: "#38af43", L: "#97dd4c", I: "#ffe998"
  };
  const left = { x: -3, y: 12, rows: [
    "......KKKKK....................",
    "....KKLLUUUKK..................",
    "...KLLLLLLUUUK.................",
    "..KLLLLLLLUUUUK................",
    ".KULLLLLLLNUUUNK...............",
    ".KLLLLLLUUNUUUNK...............",
    "KUYLULLLUUUNUUNVK..............",
    "KUUYULLLUUUNUUNVK..............",
    "KUUUYLLLUUUNUUNVK..............",
    "KUUUULLLUUUNUNNVK..............",
    "KUUUULLLUUUNNNVVK..............",
    "KVUUULLLUUUNNNVVK..............",
    "KINUULLLUUUNIVVVK..............",
    "KVHNLLLUUUUIVVNVK..............",
    "KVNULLLUUUINVNNVK..............",
    "KVNULLLUUUUNUNNVK..............",
    "KVNULLLUUUUNUNNVK..............",
    "KVIULLLUUUUNUNNVK..............",
    "KVNIILLUUUUNUNNVKKK............",
    "KVNULLLUUUUNUUUUNNNKKKKKK......",
    "KVNULLLUUUUNUUUUUUUUUUNNNKK....",
    "KVUNULLLLUUUUUUUUUUUUUUUUNNK...",
    "KVNNUULLLLUUUUUUUUUUUUUUUUNNK..",
    "KVNUUUUYLLLUUUUUUUUUUUUUUUNNVK.",
    "KVNUUUUUYLLLUUUUUUUUUUUUUUNNNK.",
    ".KVNUUUUYULUUUUUUUUUUUUUUUUNNK.",
    ".KVNNUUUUUUUUUUUUUUUUUUUUUNNNVK",
    ".KVVNNUUUUUUUUUUUUUUUUUUUUNNNVK",
    "..KVVNNUUUUUUUUUUUUUUUUUUUNNNVK",
    "...KVVNNNNUUUUUUUUUUUUUUUNNNVK.",
    "....KVVNNNNNNNNNUUUUUUNNNNNNVK.",
    ".....KVVVNNNNNNNNNNNNNNNNNNVVK.",
    "......KVVVVVVVVNNNNNNNNNNVVVK..",
    ".......KKKVVVVVVVVVVVVVVVVVK...",
    "..........KKKKKKVVVVVVVVKKK....",
    "................KKKKKKKK......."
  ] };
  const right = { x: 23, y: 6, rows: [
    "....................KKKKK......",
    "..................KKLLUUUKK....",
    ".................KLLLLLLUUUK...",
    "................KLLLLLLLUUUUK..",
    "...............KULLLLLLLNUUUNK.",
    "...............KLLLLLLUUNUUUNK.",
    "..............KUYLULLLUUUNUUNVK",
    "..............KUUYULLLUUUNUUNVK",
    "..............KUUUYLLLUUUNUUNVK",
    "..............KUUUULLLUUUNUNNVK",
    "..............KUUUULLLUUUNNNVVK",
    "..............KVUUULLLUUUNNNVVK",
    "..............KINUULLLUUUNIVVVK",
    "..............KVHNLLLUUUUIVVNVK",
    "..............KVNULLLUUUINVNNVK",
    "..............KVNULLLUUUUNUNNVK",
    "..............KVNULLLUUUUNUNNVK",
    "..............KVIULLLUUUUNUNNVK",
    "............KKKVNIILLUUUUNUNNVK",
    "......KKKKKKNUUUNULLLUUUUNUNNVK",
    "....KKNUUUUUUUUUNULLLUUUUNUNNVK",
    "...KUUUUUUUUUUUUUULLLUUUUUUNNVK",
    "..KUUUUUUUUUUUUUUUULLLUUUUNNNVK",
    ".KVUUUUUUUUUUUUUUUULLYUUUUNNNVK",
    ".KNUUUUUUUUUUUUUUUULLLYUUUNNNVK",
    ".KUUUUUUUUUUUUUUUUUULUYUUNNNVK.",
    "KVNUUUUUUUUUUUUUUUUUUUUUNNNNVK.",
    "KVNUUUUUUUUUUUUUUUUUUUUNNNNVVK.",
    "KVNUUUUUUUUUUUUUUUUUUUNNNNVVK..",
    ".KVNUUUUUUUUUUUUUUUNNNNNNVVK...",
    ".KVNNNNUUUUUUNNNNNNNNNNNVVK....",
    ".KVVNNNNNNNNNNNNNNNNNNVVVK.....",
    "..KVVVNNNNNNNNNNVVVVVVVVK......",
    "...KVVVVVVVVVVVVVVVVVKKK.......",
    "....KKKVVVVVVVVKKKKKK..........",
    ".......KKKKKKKK................"
  ] };
  const cactus = { x: 12, y: -3, rows: [
    "...........KKKKK...........",
    "........KKKUNNUUKKK........",
    "......KKLLNNNNNNNUUKK......",
    ".....KULNNNNUUNNNNUUNK.....",
    "....KLLNNNUUULUNNNNNUNK....",
    "...KLLNNNUULLNNUNNNNNUNK...",
    "..KNNNNNULLLLLNNUNNNNNNNK..",
    "..KNNNNLLUULLLNNUNNNNNVNK..",
    ".KNNNNULUULLLINNNUNNNNNVNK.",
    ".KNNNULUNULYILNNNNUNNNNVNK.",
    ".KNNNULUNULILUUNNNUNNINNVK.",
    "KNNNULUNUULHHUUUNNNYINNNVVK",
    "KNINUNUNULLLLUUUVNNINNNNVVK",
    "KNNIYNNNULLLLUUUVNNHHNNNVVK",
    "KNNUINNNULLLUUUUVNNUNNNNVVK",
    "KNUHHNNNULLLUUUUVNNUUNNNVVK",
    "KNUUNNNNULLLUUUUVNNUUNNNVVK",
    "KNNUNNNNULLLUUUUVNNUNNNNVVK",
    "KNNUNNNIULLLUUUUUVNUNNNNVVK",
    "KNNUNNNNIYLLUUUUUVNUNNNNVVK",
    "KNNUNNNNUILLUUUUUVNUNNNNVVK",
    "KNNUNNNNHHLLUUUUUVNUNNNIVVK",
    "KNNUNNNNULLLUUUUUVNUNYINVVK",
    "KNNUNNNNULLLUUUUUVNUNINNVVK",
    "KINUNNNNULLLUUUUUVNUNHHNVVK",
    "KNIYNNNNULLLUUUUUVNUNNNNVVK",
    "KNNINNNNULLLUUUUUVNNUNNNVVK",
    "KNHHNNNNULLLUUUUUVNNUNNNVVK",
    "KNNUNNNNULLLUUUIUVNNUNNNVVK",
    "KNNUNNNNULLLUYIUUVNNUNNNVVK",
    "KNNUNNNNULLLUIUUUVNNUNNNVVK",
    "KNNUNNNNULLLUHHUUVNNUNNNVVK",
    "KNNUNNNNULLLUUUUUVNNUNNNVVK",
    "KNNUNNNNULLLUUUUUVNNUINNVVK",
    "KNNUNNNNULLLUUUUUVNYINNNVVK",
    "KNNUNNNNULLLUUUUUVNIUNNNVVK",
    "KNNUNNNNULLLUUUUUVNHHNNNVVK",
    "KINUNNNNULLLUUUUUVNNUNNNVVK",
    "KNIYNNNNULLLUUUUUVNNNNNNVVK",
    "KNNINNNNILLLUUUUUVNNNNNNVVK",
    "KNHHNNNNUIYLUUUUUVNNNNNNVVK",
    "KNNUNNNNULILUUUUUVNNNNNNVVK",
    "KNNUNNNNUHHLUUUUUVNNNNNNVVK",
    "KNNUNNNNULLLUUUUUVNNNNNNVVK",
    "KNNUNNNNULLLUUUUUVNNNNNNVVK",
    "KNNUNNNNULLLUUUUUVNNNNINVVK",
    "KNNNNNNNULLLUUUUUVNNYINNVVK",
    "KNNNNNNNULLLUUUUUVNNINNNVVK",
    "KNNNNNNNULLLUUUUUVNNHHNNVVK",
    "KNNNNNNIULLLUUUUUVNNNNNNVVK",
    "KNNNNNNNIYLLUUUUUVNNNNNNVVK",
    "KNNNNNNNUIUUUUUUNNNNNNNNVVK",
    "KNNNNNNNHHUUUUUUNNNNNNNVVVK",
    "KNNNNNNUUUUUUUUUNNNNNNNVVVK",
    "KNVNNNVVUUUUUUUVVVNNNVVVVVK",
    ".KNVVVVVVUUUUUVVVVVVVVVVVK.",
    "..KNVVVVVVVUVVVVVVVVVVVVK..",
    "...KNNVVVVVVVVVVVVVVNVVK...",
    "....KKKNVVVVVVVVVVNNKKK....",
    ".......KKKKNVVVNKKKK.......",
    "...........KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 60;
    const open=(1-Math.cos(t*Math.PI/30))/2;
    bend(left,(j,y)=>-open*Math.max(0,36-y)*.13);
    bend(right,(j,y)=>open*Math.max(0,30-y)*.13);
    paint(cactus);
    return canvas;
  };
})();
return cactus_plain_iso;
},
function(){
const diamond_iso = (() => {
  // ダイヤモンド　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181534", C: "#d9fffc", W: "#fffefd", b: "#1545a1",
    c: "#168bea", d: "#4bd7ff", n: "#acf7ff"
  };
  const gem = { x: -3, y: -2, rows: [
    ".......................KKKKKKKKKKKKKKKKK........................",
    "....................KKKbbbbnnnnnbbbbbbbbKKKK....................",
    "................KKKKbbbbnddnnnnnnnnnnnnnbbbbKKK.................",
    "..............KKbbbbbndddddddddddddddddddddnnbbKK...............",
    ".............KbbbbnddddddddddddddddddddddddCCnnbbKK.............",
    "............KbbnddddddddddCCCCWWWnndddddddCCCCCnnbbKK...........",
    "...........KbnddddddddddCCCWWWWWCCCCCnnnnnnnCCCCCnnbbKK.........",
    "..........KbnndcddddddCCCCWWWWWCCCCCnnnnnnnnnCCCCCCCnbbKK.......",
    "........KKbnndccdddnCCCCCWWWWWCCCCCnnnnnnnnnnnnCCCCCCCnbbK......",
    ".......KbbnndccccnCCCCCWWWWWWWCCCCnnnnnnnnnnnnnnCCCCCCdCnbK.....",
    "......KbbnndcccWCCCCCCWWWWWWWCCCCnnnnnnnnnnnnnnnnCCCCdddnnK.....",
    ".....KbbnndcccccWCCCCWWWWWWWCCCCnnnnnnnnnnnnnnnnnnnCdddddnbK....",
    "....KbbnndcccccccWWCCCWWWWWCCCCnnnnnnnnnnnnnnnnnnnWnddddddnbK...",
    "...KbbnndcccccccccnWCCCCWWCCCCnnnnnnnnnnnnnnnnnnWWcdddddddcnK...",
    "...KbnndddcccccccddnWcCCCCCCCnnnnnnnnnnnnnnnnnWWcccddddddcccbK..",
    "..KbnnddddccccccdddccWWcCCCCnnnnnnnnnnnnnnnnWWcccccddddddcccnbK.",
    "..KnnddddcccccccdddccccWccnnnnnnnnnnnnnnnnWWcccccccdddddcccccnK.",
    ".KnndddccccccccdddccccccWWWWWWWWWWWWWWWWWWcccccccccdddddcccccdbK",
    "KnnddccccccccccddccccccCdddddddddddddddnnnnccccccccddddcccccccnK",
    "KnnncccccccccccdcccccCCCCddddddddddddddnnnnnccccccddddcccccccnCK",
    "KnWnncccccccccddccccCCCCCdddddddddddddnnnnnnncccccddddcccccnWCCK",
    "KnnWWnncccccccdccccCCCCCCCdddddddddddnnnnnnnnnccccdddccccnWWCCbK",
    "KCCnnWWncccccccccCCCCCCCCCCdddddddddnnnnnnnnnnncccdddccnWWCCCCK.",
    "KbCbbCnWWdccccccCCCCCCCCCCCCddddddddnnnnnnnnnnnnccddcnWWCCCCbK..",
    ".KbbCbbCnWWdccCCCCCCCCCCCCCCdddddddnnnnnnnnnnnnnncdnWWCCCCbbbK..",
    "..KbbcCbbCCWWWWCCCCCCCCCCCCCCdddddnnnnnnnnnnnnnnWWWWCCCCbbbbK...",
    "..KbbcddCbbCCCCWWWWWCCCCCCCCCCdddnnnnnnnnnWWWWWWCCCCCdbbbbbK....",
    "...KbbcdddCbbCCCCCCCWWWWWWCCCCdddnnnWWWWWWCCCCCCCCbbbbbbbbK.....",
    "....KbccddddnbbbbCCCCCCCCCWWWWWWWWWWCCCCCCCCCbbbbbdbbbbbbK......",
    ".....KbcdddddnnbCbbbbbbCCCCCCCCCCCCCCCCCbbbbbbbddddbbbbbK.......",
    ".....KbbcdddddnnbWCCCCdbbbbbbbbbbbbbbbbbccccbbbdddbbbbbK........",
    "......KbbcdddddnnbWCCCCnnnnnddddddddCcccccccbbdddbbbbbbK........",
    ".......KbbddddddnbCWCCCdnnnnddddddddCccccccbbddddbbbbbK.........",
    "........KbbddddddnbCWCCCdnnnnddddddCcccccccbbdddbbbbbK..........",
    ".........KbbdddddddbWCCCdnnnnddddddCccccccbbdddbbbbbK...........",
    "..........KbbdddddddCWCCCdnnnndddddCccccccbbddbbbbbK............",
    "...........KbbddddddbCWCCdnnnndddddCcccccbbdddbbbbK.............",
    "............KbbddddddbCWCCdnnndddddCcccccbbddbbbbK..............",
    ".............KbbddddddCWCCddnnnddddCccccbbddbbbbbK..............",
    "..............KbbbdddddCWCCdnnnddddCccccbdddbbbbK...............",
    "...............KbbbddddbCWCddnnddddCcccbbddbbbbK................",
    "................KbbbddddbWCddnnnddCccccbddbbbbK.................",
    ".................KbbbddddCWCddnnddCcccbbdcbbbK..................",
    "..................KbbbddddCWdddnndCcccbdcbbbK...................",
    "...................KbbbdddbWCddnndCccbbbbbbK....................",
    "....................KbbbdddCWdddndCccbbbbbbK....................",
    ".....................KbbbdddCCddnnCcbbcbbbK.....................",
    "......................KbbbdddCdddnCcbbbbbK......................",
    ".......................KbbbddCCddCcbbcbbK.......................",
    "........................KbbbbdCddCcbcbbK........................",
    ".........................KbbbbdCdCbbcbK.........................",
    "..........................KbbbbddCbcbK..........................",
    "...........................KbbbbCbbbbK..........................",
    "............................KKbbbbbbK...........................",
    "..............................KbbbbK............................",
    "...............................KKbK.............................",
    ".................................K.............................."
  ] };
  const left = { x: 2, y: 5, rows: [
    "..........W.......",
    ".........WWW......",
    "........WWWW......",
    ".......WWWWWW.....",
    "......WWWWWWWW....",
    ".....WWWWWWWWW....",
    ".....WWWWWWWWWW...",
    "....WWWWWWWWWW....",
    "...WWWWWWWWWWW....",
    "..WWWWWWWWWWW.....",
    ".WWWWWWWWWWW......",
    "WWWWWWWWWWWW......",
    ".WWWWWWWWWW.......",
    "..WWWWWWWWW.......",
    "...WWWWWWW........",
    ".....WWWW.........",
    ".CC...WWW.........",
    "..CCC..W..........",
    "...CCCC...........",
    ".....CCCC.........",
    "......WCCC........",
    ".......WCCC.......",
    "........WWCC......",
    ".........CWCC.....",
    "...........WCC....",
    "............CC....",
    ".............CC...",
    "..............CC..",
    "................C.",
    ".................C"
  ] };
  const center = { x: 16, y: 3, rows: [
    "........WWWWWW.......",
    ".......WWWWWWWWWWWWWW",
    "......WWWWWWWWWWWWWW.",
    ".....WWWWWWWWWWWWWWW.",
    "...WWWWWWWWWWWWWWWW..",
    "..WWWWWWWWWWWWWWWW...",
    ".WWWWWWWWWWWWWWWWW...",
    "WWWWWWWWWWWWWWWWW....",
    ".WWWWWWWWWWWWWWW.....",
    "..WWWWWWWWWWWWW......",
    "...WWWWWWWWWWWW......",
    "....WWWWWWWWWW.......",
    ".....................",
    ".....WWWWWWWWWWWWWWWW",
    "......WWWWWWWWWWWWWW.",
    ".......WWWWWWWWWWWW..",
    ".......WWWWWWWWWWW...",
    "........WWWWWWWWW....",
    ".........WWWWWWWW....",
    "..........WWWWWW.....",
    "..........WWWWW......",
    "...........WWW.......",
    "............W........",
    ".....................",
    "...CCCCCCnnnnnnnn....",
    "....CCCCCnnnnnnnn....",
    "....CCCCCCnnnnnnn....",
    ".....CCCCCnnnnnnn....",
    "......CCCCnnnnnnn....",
    "......CCCCCnnnnn.....",
    ".......CCCCnnnnn.....",
    "........CCCnnnnn.....",
    "........CCCCnnnn.....",
    ".........CCCnnnn.....",
    ".........nCCnnnn.....",
    "..........CCCnnn.....",
    "...........CCnnn.....",
    "...........nCnn......",
    "............CCn......",
    ".............Cn......",
    ".............nn......",
    "..............n......"
  ] };
  const right = { x: 31, y: 3, rows: [
    ".........CC................",
    ".........CCCCC.............",
    "..........CCCCCC...........",
    "..........CCCCCCCCC........",
    "...........CCCCCCCCCC......",
    "...........CCCCCCCCCCC.....",
    "............CCCCCCCCCCC....",
    "............CCCCWCCCCCC....",
    "............CCWWWCCCCCCC...",
    ".............WWWWCCCCCCCC..",
    "...........WWWWWWCCCCCCCCC.",
    "..........WWWWWWWCCCCCCCCC.",
    "........WWWWWWWWWCCCCCCCCCC",
    ".......WWWWWWWWWWCCCCCCCCC.",
    "........WWWWWWWWCCCCCCCCC..",
    ".........WWWWWWWCCCCCCC....",
    "...........WWWWWCCCCCC.....",
    "............WWWWCCCCC......",
    ".............WWW.CC........",
    "...............W.C.........",
    "...........................",
    "...........................",
    "................CC.........",
    ".............WCCC..........",
    ".......WWWWWCCCC...........",
    "....WWWWWWWCCCC............",
    "....WWWWWWWCCCC............",
    "....WWWWWWCCCC.............",
    "...WWWWWWCCCC..............",
    "...WWWWWWCCC...............",
    "...WWWWWCCC................",
    "...WWWWWCC.................",
    "..WWWWWCC..................",
    "..WWWWCC...................",
    "..WWWWCC...................",
    "..WWWCC....................",
    ".WWWCC.....................",
    ".WWWC......................",
    ".WWC.......................",
    ".WW........................",
    "WWW........................",
    "WW.........................",
    "W.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    paint(gem);
    [left,center,right].forEach((facet,i)=>{
      const light=pulse(t,3+i*6,8+i*6,9+i*6,14+i*6);
      if(!light)return;
      each(facet,(x,y,c,k,j)=>{
        if(j<=light*facet.rows.length)dot(x,y,c);
      });
    });
    const gleam=pulse(t,26,31,32,39);
    if(gleam){
      const r=Math.round(5*gleam);
      line("W",12-r,8,12+r,8);
      line("W",12,8-r,12,8+r);
      if(r>=3)disc("W",12,8,2);
    }
    return canvas;
  };
})();
return diamond_iso;
}
]);
