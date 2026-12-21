window.pixelBatch("761-iso",[
function(){
const newsboy_iso = (() => {
  // 新聞売りの少年　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", s: "#f39964", t: "#ffdab3", p: "#ff635d",
    V: "#154336", N: "#237942", T: "#ea9647", F: "#fff2ce",
    J: "#aa5128", j: "#482333"
  };
  const lad = { x: -3, y: -1, rows: [
    "............KKKKKKKKKKKKKKK................",
    ".........KKKKKKKKKKKKKKKKKKKKK.............",
    ".......KKKKKOOOOOOOOOJJJOOJKKKKK...........",
    "......KKKOOOOOOOOOTTJJJJJJJOJJKKK..........",
    "....KKKOOOOOOOTTTTJJJJJJJJJJHHJJKKK........",
    "...KKKOOOOOTTTJJJJJJJJJJJJHHOJJJJKKK.......",
    "..KKOOOOOOTJJJJJJJJJJJOHHHOOOOJJJHHKK......",
    ".KKOOOOOOTJJJJJJJJJOOHHOOOOOOJJJJJHjKK.....",
    ".KKOOOOTTJJJJJJJJJOHHOOOOOOOOOOOOOOHKKK....",
    "KKOOOOTOJJJJJJJJJOHOOOOOOOOOOOTTTOOOOjKK...",
    "KKOOOTOJJJJJJJJJJHOOOOOOOOTTTTOOOTTTTOOKK..",
    "KKOOOOJJJJJJJJJJOHOOOOOTTTOOOOOOOOOOOTTOKK.",
    "KKJOOJJJJJJJJJJOHOOOOOOOOOOOOOOOOOOOjjjjjKK",
    "KKJJJJJJJJJJJJOHOOOOOOOOOOOOjjjjjjjjjjjjKK.",
    ".KKJJJOOOOOOOOHOOOOOOOOjjjjjjjjjjjjjjjjKK..",
    ".KKHJJJJJJOOOOOOOOOOjjjjjjjjjjjjjjjjjjKK...",
    "..KKHJJJJJJjjjOOOjjjjjjjjjjjjjjjjjjKKKK....",
    "...KKKHHJJJJjjjjjjjjjjjjjjjjjjjjjKKHKK.....",
    "....KKKHHHHHjjjjjjjHHHHHHjjjjjjjKHHHHKK....",
    "...KKJJKKjHHHHHHHHHHjjjjjjjjjjKKHHHHtKK....",
    "...KKJJJJKKKjjjjjjjjjjjjjjjKKKttHHtttKK....",
    "..KKJJJJJJJJKKKKKKKKKKKKKKKtttttKKttttKK...",
    "..KKJJJJJJJttttHHHHHttKKtttttttKKWKtttKK...",
    "..KKJJJJJJtttttttHHttKKWKttttttKKKKtttKK...",
    "..KKHJJJJJtttttttttttKKKKttttttKJJKtttKK...",
    "..KKHJJJJJttsstttttttKJJKtttttttKKttttKK...",
    "..KKHHHJJJttssttttttttKKtttttttttPPPttKK...",
    "..KKHHHHHJttttttttPPPPPttttttttttPPPttKK...",
    "...KKHHHHHHtttttttPPPPPtttMMMMMttttttKK....",
    "...KKHHHHHHHtttstKKKKKttttMpppMttttttKK....",
    "....KKHHHHHHHKKKKCWWCCKKtttRRRttttttKKK....",
    ".....KKHHHKKKSKWWWWWWCCAKtttttHHHttKVVKK...",
    "....KKKKKKSSWKWWWWWWWWCCAKttHHHTHHKNVVKK...",
    "...KKKSSWWWWKCWWWWWWWCCCASKHHTTHHHNNVVKK...",
    "..KKSWWWWWWWKCWWWWWWCCCCASKTTHHHHHNNVVKK...",
    "..KKSWWWAAAAKCWWWWWCCCCAASKHHHHHHNNNVVKK...",
    "..KKSAAAWWWWKCCCCCFFFttAASKHHHHHNNNNVVKK...",
    "..KKSWWKKKKKKACCCFFFFFttSSKHHHWNNNNNVVKK...",
    ".KKKKKKjjjjOOKAAFFFFFFttsKHHHWNNNNNNVVKK...",
    "KKjOOOOOOOOOOOKtFFFFFtttsHKNVNNNNNNNVVKK...",
    "KKjOOOOOOOOOOOKtFFFFtttssHKNVGGNNNNNVVKK...",
    "KKjOOOOOOOOOOOKtttttttssHHKNVGGNNNNNVVKK...",
    "KKjJOOOOOOOOOOOKtttttssHHKNNVNNNNNNNVVKK...",
    "KKjJOOOOOHHHHHOOKsssssHHKNNNNVNNNNNNVVKK...",
    "KKjJOOOOOHYYGHOOOKHHHHHKNNNNNVGGNNNNVVKK...",
    "KKjJHHOOOHGGGHOOHHKKKKKNNNNNNVGGNNNNVVKK...",
    ".KKjJJHHHHGGGHHHJJJJjKNNNNNNNVNNNNVVVVKK...",
    ".KKjJJJJJHHHHHJJJJJJjjKNNNNNNVNVVVVVVVKK...",
    ".KKjJJJJJHHHHHJJJJJJjjKVNNNNVVVVVVVVKKK....",
    ".KKjJJJJJJJJJJJJJJJJjjKVVVVVVVVVVKKKKK.....",
    ".KKjJJJJJJJJJJJJJJJJjjKVVVVVVVVKKHHKKK.....",
    ".KKjJJJJJJJJJJJJJJJjjKKKVVVVKKKHHHHJHHK....",
    ".KKjjjjJJJJJJJJJJjjjKKKKKKKKHHHHHHHJHHHK...",
    ".KKjjjjjjjjjJJJjjjjKHHHKKHJJJJJJJJJHHHHjK..",
    "..KKKKKjjjjjjjjjjjKJJHHHKHJJJJJJJJHHHHjjK..",
    "...KKKKKKKKKKjjjjKJJHHHHjHHJJJJHHHHHHjjjK..",
    ".......KKKJJJKKKKJJHHHHHjKHHHHHHHHHjjjjK...",
    ".........KHHJJJJHHHHHHHjjKKjjHHHjjjjjjK....",
    "..........KHHHHHHHHHHjjjK..KKKjjjjjKKK.....",
    "...........KHHHHHHjjjjjK......KKKKK........",
    "............KKjjjjjjjKK....................",
    "..............KKKKKKK......................"
  ] };
  const paper = { x: 32, y: 4, rows: [
    ".......................K.",
    ".....................KKBK",
    "........KKK........KKBCBK",
    "....KKKKBBBK.....KKBCCCBK",
    ".KKKBBBBWWABK..KKBBCCCCBK",
    "KBBBBWWWWWWABKKBBCCCCWCBK",
    "KBAWWWWWWWWWABBCCCCWWWCBK",
    "KBAWWWWWWCCWWACCCWWWWWCBK",
    "KBAWWWCCCWWCCACWWWWWWWCBK",
    "KBAWCCWWWWWWWCCWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWCCCBK",
    "KBAWWWWWWWWWWACWWWCCWWCBK",
    "KBAWWWWWWAAWWACWCCWWWWCBK",
    "KBAWWWAAAWWAAACWWWWWWWCBK",
    "KBAWWWWWWWWWWACWWWWWWCCBK",
    "KBAWWWWWWWWWWACWWWWCCCCBK",
    "KBAAAAAAAAAWWACWWCCCCCABK",
    "KBBBBBBBBBBBWACCCCCCABBBK",
    ".KKKKKKKKKKBAACCCCBBBBKK.",
    "...........KBACCBBBBKK...",
    "............KBBBBBKK.....",
    ".............KBBKK.......",
    "..............KK........."
  ] };
  const hand = { x: 31, y: 22, rows: [
    ".....KKK.....",
    "...KKFttKK...",
    "..KFFFFFttK..",
    ".KFFFFFFttsK.",
    ".KFFFFFFttsK.",
    "KtFFFFFtttsHK",
    "KtFFFFtsssssK",
    "KttttttttssHK",
    ".KtttttsssHK.",
    ".KsssssssHHK.",
    "..KHsssHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 64;
    const k=(t+24)%64,raise=pulse(k,4,16,40,56),fold=pulse(k,11,19,37,46);
    const wave=Math.sin(k*Math.PI/6)*raise;
    const x=Math.round(3*raise+wave)-2,y=Math.round(11-15*raise+wave);
    paint(lad);
    stroke(30,35,37+x,28+y,7,"H");
    stroke(30,35,37+x,28+y,5,"t");
    if(fold<1)stretch(paper,37,28,.5+.5*fold,.72+.28*fold,x,y);
    else turn(paper,37,28,.12*wave*180/Math.PI,x,y,true);
    paint(hand,x,y);
    return canvas;
  };
})();
return newsboy_iso;
},
function(){
const oilooze_iso = (() => {
  // 虹油のしずく怪　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", q: "#363047",
    a: "#202e63", i: "#cbb7ff", g: "#7241b1", U: "#4db349",
    L: "#adec55", X: "#3bd7bf"
  };
  const pool = { x: -3, y: 33, rows: [
    ".......................KKKKKKKKKKKKKKKKK......................",
    ".................KKKKKKaaaaaaaaaaaaaaaaaKKKKKK................",
    ".............KKKKaaaaaaXXXXXXXXXXXXXXXgaaaaaaaKKKK............",
    "...........KKaaaaXXXXXXLLLLLLLLLLLLLLLLLLLXXgaaaaaKK..........",
    ".........KKaaaXXXXXLLLLKKKKKKKKKKKKKKKKKLLLLLLXggaaaKK........",
    ".......KKaaaXXXXLLKKKKKKKKKKKKKKKKKKKKKKKKKKKLLLLggaaaKK......",
    "......KaaaXXXXLWWWKKKKKDDDDDDDDDDDDDDDKKKKKKKKKKLLLggaaaK.....",
    ".....KaaXXXWWWWKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKLLLggaaK....",
    "....KaaXXWWLKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKLLLggaaK...",
    "...KaagWWULKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKLLLggaaK..",
    "..KaagWXUUKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKLLgggaaK.",
    "..KaagXXUUKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKLLgggaaK.",
    ".KKaagXXUUKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKLLgggaaKK",
    ".KKaaggXUULKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKLLLgggaaKK",
    ".KKDDDgXUUULKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKLLLUgggaaKK",
    "KDDiiiDDXUUULKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKLLXUgggaaKKK",
    "KDDDDDDDggUUUULKKKKKKKKDDDDDDDDDDDDDDDKKKKKKKKKKLLXXUgggaaKKKK",
    "KDDDDDDDggggUUUULLKKKKKKKKKKKKKKKKKKKKKKKKKKKLLLXXUggggagKKKK.",
    ".KKDDDKaaaggigUUUUULLLLKKKKKKKKKKKKKKKKKLLLLXXXXUggggaggKKKKK.",
    "...KKKKKKaaagiigUUUUUUULLLLLLLLLLLLLLLLLXXXXUUUggggaggKKKKKK..",
    "....KKKKKKKaaagiigggUUUUUUUUUUUUUUUUUUUUUUUggggggaggKKKKKKK...",
    ".....KKKKKKKKaaaaiiiiiiigggUUUUUUUUUgggggggggaggggKKKKKKKK....",
    ".......KKKKKKKKKKaaaaaaaiiiiiiiggggggggaaaggggKKKKKKKKKK......",
    "........KKKKKKKKKKKKKKKaaaaaaaaaaaaaaaaaggKKKKKKKKKKKKK.......",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...............",
    ".....................KKKKKKKKKKKKKKKKKKKKK...................."
  ] };
  const drop = { x: 7, y: 1, rows: [
    "......................K.....................",
    ".....................KKK....................",
    ".....................KKKK...................",
    "....................KKKKK...................",
    "....................KKaKKK..................",
    "...................KKKaaKK..................",
    "...................KKaDaKKK.................",
    "..................KKKDDaaKKK................",
    "..................KKDBDaaaKK................",
    ".................KKKBBDaaaKKK...............",
    ".................KKDBBBDaaaKK...............",
    "................KKDBBBBDaaaKKK..............",
    "................KDDBBBBBaaaaKKK.............",
    "...............KDDBBBBBBaXaaaKKK............",
    ".............KKKDDBBBBBBaaXXaaKKK...........",
    "............KKKDDBBBBBBBBaXXXXaKKK..........",
    "...........KKKDDDBBBBBBBBBaXXXXXKKK.........",
    "..........KKKDDDBBBBBBBBBBBBXXXXXKKK........",
    "........KKKKDDDWWWWWBBBBBBBBXXXXXXKK........",
    ".......KKKKDDWWWWWWWBBBBBBBBBXXXXXKKK.......",
    "......KKKKaWWWWWWWWBBBBBBBBBBBXXXXXKKK......",
    ".....KKKaaWWWWWWWWWBBBBBBBBBBBBXXXXXKKK.....",
    ".....KKaaWWWWWWWWWBBKKKKKKKKKBBBXXXXXKKK....",
    "....KKaaWWWWWWWWWKKKKKKKKKKKKKKKBXXXXXKKK...",
    "....KKaaWWWWWWWWKKKKKKKKKKKKKKKKKKKXXXaKK...",
    "...KKaaWWWWWWWKKKKYYYKKKKKKKKKKKKYYYXXXKKK..",
    "...KKaWWiiWWKKKKKYYWWWKKKKKKKKKKYYWWYKXXKK..",
    "..KKKaWiWDKKKKKKYYYWWWYKKKKKKKKGYYWWYGKaKK..",
    "..KKaaiDDKKKKKKKYYYWWWYKKKKKKKKGYYWWYGKKKK..",
    ".KKKaiDDDKKKKKKGYYYYYYYGKKKKKKKYYYYYYYKKKKK.",
    ".KKaiDDDKKKKKKKGYYYYYYYGKKKKKKKGYYYYYGKKKKK.",
    "KKKaaLDDKKKKKKKGYYYYYYYGKKKKKKKGYYYYYGKKKKK.",
    "KKKaDLDDKKKKKKKGYYYYYYYGKKKKKKKGYYYYYGKKKKK.",
    "KKaaaDLDKKKKKKKGYYYYYYYGKKKKKKKGGYYYGGKKKKKK",
    "KKaaaDLDKKKKKKKKGYYYYYGKKKKKKKKKGGGGGKKKKKKK",
    ".KKagaDLKKKKKKKKGGYYYGGKKKKKKKKKKGGGKKKKKKKK",
    ".KKgggDLLKKKKKKKKGGGGGKKKKKKKKKKKKKKKKKKKKK.",
    ".KKKgggaaLLKKKKKKKGGGKKKKPPPPKKKKKKKKKKXKKK.",
    ".KKKKggggKKLLKKKKKKKKKKKKKPPKKKKKKKKKKXKKK..",
    ".KKKKKggggKKKLLKKKKKKKKKKKKKKKKKKKKKKXKKKK..",
    "..KKKKKggggKKKKKKKKKKKKKKKKKKKKKKKKKXKKKK...",
    "..KKKKKKKggggKKKKKKKKKKKKKKKKKKKKKXXKKKKK...",
    "..KKKKKKKKgggggggKKKKKKKKggggggKXXKKKKKK....",
    "...KKKKKKKKggggggggggggggggggggXKKKKKKK.....",
    "....KKKKKKKKKggggggggggggggggggKKKKKK.......",
    "......KKKKKKKKKKKggggggggKKKKKKKKKKK........",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    ".........KKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKK............."
  ] };
  const bead = { x: -5, y: -5, rows: [
    "...KKKKK...",
    "..KBiiBDK..",
    ".KiWWiiBDK.",
    ".KiWWiiBDK.",
    "KBiiiiBBDqK",
    "KBiiiBBBDqK",
    "KDBBBBBDDqK",
    ".KBBBBDDqK.",
    ".KDDDDDqqK.",
    "..KqqqqqK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const up=pulse(t,8,19,24,32);
    const squash=pulse(t,1,6,7,10)+pulse(t,30,34,35,42);
    const dy=-Math.round(21*up);
    paint(pool);
    stretch(drop,28,46,1-.26*up+.26*squash,.83-.18*up-.29*squash,0,dy);
    if(t>30&&t<48)for(let j=0;j<6;j++){
      const k=(t-30)/18;
      const x=Math.round(27+(j%2?1:-1)*(14+k*(10+j)));
      const y=45-Math.round((11+j*2)*Math.sin(k*Math.PI));
      const s=Math.sin(k*Math.PI)*(.6+j%3*.25);
      stretch(bead,0,0,s,s,x,y);
    }
    return canvas;
  };
})();
return oilooze_iso;
},
function(){
const grebe_iso = (() => {
  // 湖のカイツブリ　76コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    b: "#2a56ae", w: "#dec0a1", y: "#9b7d71", d: "#64ceff",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const bird = { x: -1, y: 1, rows: [
    ".....................................KKKKK....................",
    "..................................KKKjjjjjKKK.................",
    "................................KKjjjjjjjjjjjKK...............",
    "...............................KjjjjjjHHHHHjjjjK..............",
    "..............................KjjHHHHHjjjjjHHjjjK.............",
    ".............................KjjHjjjjjjjjjjjjHHjjK............",
    "............................KjjHjjjjjjjjjjjjjjjjjjK...........",
    "...........................KjjHjjjjjjjjjGGGjjjjjjjjK..........",
    "...........................KjHjjjjjjjjGGKKKGGjjjjjjK..........",
    "...........................KHjjjjjjjjjGKKWWKGjjjjjjK..........",
    "..........................KjjjjjjjjjjGGKKWWKGGjjjjjjK.........",
    "..........................KjjjjjjjjjjGGKKKKKGGjjjjjjK.........",
    "..........................KjjjjjjjjjjGGKJJJKGGjjjjjjK.........",
    "..........................KHjjjjjjjjjjGGKKKGGjjjjKKjKK........",
    "..........................KHjjjjjjjjjjGGGGGGGjjKDDKKKKKK......",
    "..........................KHjjjjjjjjjjjjGGGjGGGKKKDDDKKKKKK...",
    "..........................KHHjjjjjjjjjjjjjjjGIIIIGKKKDDDDKKKK.",
    "..........................KHHHjjjjjjjjjjjjjjjGGGGGGGKKKKKDDKKK",
    ".K.......................KHHHHHjjjjjjjjjjjjjjGGGGGGGGGKKKKKKK.",
    "KjKK.....................KHHHHHHjjjjjjjjjjjjjjKKKKKKKKKKKKK...",
    "KjjjKK.............KKKKKKHHHHjHHHHjjjjjjjjjjjjjjKKKKKKK.......",
    "KjjjjjKKKK...KKKKKKjjjjjKHHHHHjHHHHHHjjjjjjjjjjjjJJK..........",
    "KjjjjjjjjjKKKjjjjjjjjjjjjHHHHHHjjjjjjjjjjjjjjjjjOJJK..........",
    ".KjjjjjjjjjjjjjjjjjjjjjjjjjjHHHOjjjjjjjjjjjjjjjOOJJK..........",
    ".KjjjjjjjjjjjjHHHHHHHHjjjjjjjjJOOOjjjjjjjjjjjOOOOJJK..........",
    ".KjjjjjHHHHHHHHJJJJJJHHHjjjjjjjOOOOOJJjjjOOOOOOOOJJK..........",
    ".KjjjjjHHHJJJJJHHHHHHJJJJHHjjjjjOOOOJJJJOOOOOOOOOJJK..........",
    ".KjjjjjHHHHHHHHyyyyHHHHHHJJHHjjjOOOOJJJJOOOOOOOOJJJK..........",
    ".KjjjjjHHHHHHHHHHHHyyyyHHHHHHHjjjOOOJJJJOOOOOOOOJJJK..........",
    ".KjjjjjjHHHHjjHHHHHHHHHyyHHHHHjjjJJJJJJJOOOOOOOJJJJK..........",
    ".KjjJjjjjjHHHjjjHHHjjHHHHyHHHHHjjjJJJJJJOOOOOOOJJJjK..........",
    "..KJJjjjHHjjHHjHjjjHjjjjjHHHHHHjjjJJJJJJOOOOOOJJJJK...........",
    "..KJJjjjHHHHjjjjHHHjjjHHHjjHHHHHjjjJJJJJOOOOOOJJJJK...........",
    "..KJJJjjjHHHHHHjjHHHHjjHHHHHHHHHjjjJJJJJOOOOOJJJJjK...........",
    ".KHJJJjjjjjHHHHHHHHHHHHHHHHHHHHjjjJJJJJJOOOOJJJJJjK...........",
    ".KHJJJjjjjjjjHHHHHHHHHHHHHHHHjjjjHJJJJJJJJJJJJJJjK............",
    ".KHJJJJjjjjjjjjHHHHHHHHHHHHjjjjjHHHHHHHHJJJJJJJjjK............",
    "..KHJJJJjjjjjjjjjjjHHHHHHjjjjjjIHHHHHHHHHJJJJJjjHK............",
    "..KHHJJJJwjjjjjjjjjjjjjjjjjjjjIIIHHHHHHHHHHjjjjjK.............",
    "..KHHHHJwwwwjjjjjjjjjjjjjjjjjIIIIIjHHHHHHjjjjjjK..............",
    "...KHHHHwwwwwwjjjjjjjjjjjjjjIIIIIIIjjjjjjjjjjjIK..............",
    "....KHHHwwwwwwwwjjjjjjjIIIIIIIIIIIIIjjjjjjjjjIIK..............",
    ".....KHHwwwwwwwwIIIIIIIIIIIIIIIIIIIIIjjjjjjjIIIK..............",
    "......KHwwwwwwwwwIIIIIIIIIIIIIIIIIIIIIIHHHIIIIK...............",
    ".......KHwwwwwwwwwIIIIIIIIIIIIIIIIIIIIIIHIIIIK................",
    "........KKwwwwwwwwwIIIIIIIIIIIIIIIIIIIIIIIIIK.................",
    "..........KwwwwwwwwwwIIIIIIIIIIIIIIIIIIIIIKK..................",
    "...........KKwwwwwwwwwwwIIIIIIIIIIIIIIIwKK....................",
    ".............KKKwwwwwwwwwwwwwwwwwwwwwKKK......................",
    "................KKKKwwwwwwwwwwwwwKKKK.........................",
    "....................KKKKKKKKKKKKK............................."
  ] };
  const fish = { x: 46, y: 16, rows: [
    "......K......",
    ".....KBK.....",
    "....KBABK....",
    "...KBAAABK...",
    "..KBAAKKABK..",
    "..KBAAKKABBK.",
    "..KBAWAAAABK.",
    "..KBAWAAAABK.",
    ".KBBAWAAAABK.",
    ".KBBAWAAAABK.",
    ".KBBAWAAABBK.",
    ".KBBAWAAABBK.",
    "..KBBAWAABBK.",
    "..KBBAAWBBK..",
    "..KBBBAABBK..",
    "...KBBABBK...",
    "...KBBABK....",
    "...KBABBBK...",
    "..KBABBBBBK..",
    "..KBABBBBBK..",
    ".KBABBKKBBBK.",
    ".KABKK..KKBBK",
    "KBKK......KK.",
    ".K..........."
  ] };
  const water = { x: 0, y: 41, rows: [
    "..................................................bbb...",
    "bdddd......................bbbbbbbb.........bbbbbbbbddd.",
    ".bddnnnnnddb.........bbdddddddddddddddbbbbbbbnnnndddddb.",
    "..bbdddddWWWWnnnndddddddddddddddWWWWWWWWWWnnnddddddddbb.",
    "...bbddddddddWWWWWWWWWWnnnnWWWWWnnnnnndddddddddddddbbbbb",
    "...bbbddddddddddddddddddddddddddddddddddddddbbbbbbbbbb..",
    "....bbbbddddddddddddddddddddddddddddddbbbbbbddddbbbb....",
    ".....bbbbbbdddddddddddddddddddddddbbbbddddbbbbbbbb......",
    ".......bbbbbbbbbbdddddddddddddddddddbbbbbbbbbb..........",
    "..........bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb..............",
    "..............bbbbbbbbbbbbbbbbbbbbbbb...................",
    ".......................bbbbbbbbbb......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const t = frame % 76;
    const k=(t+52)%76;
    const flip=pulse(k,5,17,25,37),dive=pulse(k,10,24,33,47);
    const dy=Math.round(40*dive+Math.sin(k*Math.PI/9.5)*1.5);
    const angle=1.48*flip,c=Math.cos(angle),s=Math.sin(angle);
    if(dive<1){
      for(let y=-2;y<=44;y++){
        const v=y-33-dy;
        for(let x=-2;x<=61;x++){
          const u=x-26;
          const i=Math.round(26+u*c+v*s)-bird.x;
          const j=Math.round(33-u*s+v*c)-bird.y;
          const pixel=bird.rows[j]?.[i];
          if(pixel&&pixel!==".")dot(x,y,pixel);
        }
      }
      if(k>=40&&k<65){
        const until=Math.max(0,44-dy-fish.y);
        const catchFish={...fish,rows:fish.rows.slice(0,until)};
        if(until)bend(catchFish,j=>j*.13*Math.sin(k*Math.PI/5),dy);
      }
    }
    paint(water);
    if(k>=12&&k<46)for(let j=0;j<6;j++){
      const f=((k+j*3)%16)/16;
      const x=26+Math.round((4+f*19)*(j%2?1:-1));
      const y=43-Math.round(Math.sin(f*Math.PI)*(4+2*j));
      disc("d",x,y,2);
      dot(x,y-1,"W");
    }
    return canvas;
  };
})();
return grebe_iso;
},
function(){
const thunderdrum_iso = (() => {
  // 雷鳴の背負い太鼓　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", a: "#202e63",
    c: "#258ee8", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const rim = { x: 4, y: 2, rows: [
    "...................KKKKKKKKKKKKK...................",
    ".................KKGGYYYYYYYYYGGKK.................",
    "...............KKGYYYYYYYYYYYYYYYGKK...............",
    ".............KKGYYYYYYYYYYYYYYYYYYYGKK.............",
    "............KGYYYYYYYYYYYYYYYYYYYYYYYGK............",
    "..........KKYYYYYYYYOOOOOOOOOOOYYYYYYYYKK..........",
    ".........KGYYYYYYOOOOOOOOOOOOOOOOOYYYYYYGK.........",
    "........KGYYYYYOOOOOOOKKKKKKKOOOOOOOYYYYYGK........",
    ".......KGYYYYYOOOOOKKK.......KKKOOOOOYYYYYGK.......",
    "......KGYYYYYOOOOKK.............KKOOOOYYYYYGK......",
    "......KGYYYYOOOOK.................KOOOOYYYYGK......",
    ".....KGYYYYOOOKK...................KKOOOYYYYGK.....",
    "....KGYYYYOOOK.......................KOOOYYYYGK....",
    "....KGYYYOOOK.........................KOOOYYYGK....",
    "...KGYYYOOOOK.........................KOOOOYYYGK...",
    "...KGYYYOOOK...........................KOOOYYYGK...",
    "..KGYYYOOOK.............................KOOOYYYGK..",
    "..KGYYYOOOK.............................KOOOYYYGK..",
    "..KGYYOOOK...............................KOOOYYGK..",
    ".KGGYYOOOK...............................KOOOYYGGK.",
    ".KGYYYOOK.................................KOOYYYGK.",
    ".KGYYOOOK.................................KOOOYYGK.",
    ".KGYYOOOK.................................KOOOYYGK.",
    ".KGYYOOOK.................................KOOOYYGK.",
    ".KGYYOOK...................................KOOYYGK.",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGYYOOK...................................KOOYYGHK",
    "KHGGYOOOK.................................KOOOYGGHK",
    ".KGGYOOOK.................................KOOOYGGK.",
    ".KGGYOOOK.................................KOOOYGGK.",
    ".KHGYYOOK.................................KOOYYGHK.",
    ".KHGGYOOOK...............................KOOOYGGHK.",
    "..KGGYOOOK...............................KOOOYGGK..",
    "..KHGGYOOOK.............................KOOOYGGHK..",
    "..KHGGYOOOK.............................KOOOYGGHK..",
    "...KHGGYOOOK...........................KOOOYGGHK...",
    "...KHGGGOOOOK.........................KOOOOGGGHK...",
    "....KHGGYOOOK.........................KOOOYGGHK....",
    "....KHHGGYOOOK.......................KOOOYGGHHK....",
    ".....KHGGGYOOOKK...................KKOOOYGGGHK.....",
    ".....KHHGGGYOOOOK.................KOOOOYGGGHHK.....",
    "......KHHGGGYOOOOKK.............KKOOOOYGGGHHK......",
    ".......KHHGGGGOOOOOKKK..KKK..KKKOOOOOGGGGHHK.......",
    "........KHHHGGGOOOOOOOKKPPRKKOOOOOOOGGGHHHK........",
    ".........KHHHGGGGOOOOOPPPPPRROOOOOGGGGHHHK.........",
    "..........KHHHHGGGGGOPPWWWPRREOGGGGGHHHHK..........",
    "...........KKHHHHGGGGPPWWWPRREGGGGHHHHKK...........",
    ".............KHHHHHGRPPPPPRRREMGHHHHHK.............",
    "..............KKHHHHRPPPPRRREEMHHHHKK..............",
    "................KKKHRRRRRRRREEMHKKK................",
    "...................KKRRRRREEEMKK...................",
    "....................KEEEEEEEMMK....................",
    ".....................KMEEEMMMK.....................",
    "......................KKMMMKK......................",
    "........................KKK........................"
  ] };
  const drum = { x: -13, y: -11, rows: [
    "..........KKKKKKK........",
    "........KKRRRGRRRKK......",
    ".......KRRRRGGGRRRRK.....",
    "......KRRRHHJGJHHRRRK....",
    ".....KRGRHJJJJJJJHRGRK...",
    "....KRGGGJJJJJJJJJGGGRK..",
    "...KRRRGJJJJJJJJJJJGRRRK.",
    "..KERRHJJJJJJJJJJJJJHRRK.",
    "..KERRJJJJJJJJJJJJJJJRRK.",
    ".KMERHJJJJJJJJJJJJJJJHRK.",
    ".KMRGHJJJJJJJJJJJJJJJHGMK",
    ".KEGGGJJJJJJJJJJJJJJJGGGK",
    ".KEEGHJJJJJJJJJJJJJJJHGMK",
    "KMEERHJJJJJJJJJJJJJJJHRK.",
    "KMEERRJJJJJJJJJJJJJJJRRK.",
    "KMMEERHJJJJJJJJJJJJJHRMK.",
    ".KMEEERGJJJJJJJJJJJGRMK..",
    ".KMEEEGGGJJJJJJJJJGGGMK..",
    ".KMMEEEGRHJJJJJJJHRGMK...",
    "..KMEEEMEEHHJGJHHMMMEK...",
    "..KMMEEEEMMMGGGMMMEEK....",
    "...KMMEEEEEMMGMMEEEK.....",
    "....KMMMEEEEEEEEEMK......",
    ".....KKMMMEEEEEMKK.......",
    ".......KKMMMMMKK.........",
    ".........KKKKK..........."
  ] };
  const skin = { x: -6, y: -7, rows: [
    ".....WFW.....",
    "...FFFFFFF...",
    "..FFDDDDDFF..",
    ".FFDFFDDDDFF.",
    "WFDFFFFDDDDFF",
    "WDDDDFFFDDDFF",
    "FDDDDFFFDDDFF",
    "WDDDFFDDDDDFI",
    "WDDFFDDFFFDFI",
    "WFDFFDDFFFDFI",
    "FWFDFFDDDDFII",
    ".FFFDDFDDFII.",
    "..FFFFFFIII..",
    "...IIIIIII...",
    ".....III....."
  ] };
  const bolt = { x: 14, y: 11, rows: [
    "........................aaa.....",
    "..................aaaaaaaaaa....",
    "...............aaaaaaaaaaaaa....",
    "..............aaaaaaaccccaa.....",
    ".............aaacdWWWddccaa.....",
    ".............aacdWWWWddcaa......",
    "............aaacdWWWddccaa......",
    "............aacdWWWWddcaa.......",
    "...........aaacdWWWddccaa.......",
    "...........aacdWWWWddcaaa.......",
    "..........aaacdWWWWdccaa........",
    ".........aaacdWWWWddcaaa.....aa.",
    ".........aacddWWWWddcaa...aaaaaa",
    "........aaacdWWWWddcaaaaaaaaaaa.",
    "........aacdWWWWWddcaaaaaaccaa..",
    ".......aaacdWWWWWdcaaaaccccaaa..",
    "......aaacdWWWWWddcccccddccaa...",
    "......aaaddWWWWWdccddWWdccaa....",
    ".....aaacdWWWWWddWWWWWddcaa.....",
    ".....aacddWWWWWWWWWWWWdcaaa.....",
    "....aaacdWWWWWWWWdWWWdccaa......",
    "....aacddWWWWWddcWWWdccaa.......",
    "...aaacdWWddccacdWWWdcaa........",
    "..aaacddcccaaaacWWWdcaaa........",
    "..aaaccccaaaaaccWWdccaa.........",
    ".aaaccaaaaaaaacdWWccaa..........",
    ".aaaaaaaa..aaacWWdcaa...........",
    "aaaaaa.....aaadWdcaa............",
    ".aa........aacWWccaa............",
    "...........aacWccaa.............",
    "...........aaddcaa..............",
    "..........aaadcaa...............",
    "..........aacccaa...............",
    "..........aaccaa................",
    "..........aacaa.................",
    "..........aaaa..................",
    ".........aaaaa..................",
    ".........aaaa...................",
    ".........aaa....................",
    "..........a....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const k=(t+36)%72,rumble=pulse(k,30,34,42,49),shake=Math.round(Math.sin(k*2.35)*rumble);
    paint(rim,shake);
    const points=[[14,44],[11,22],[29,8],[47,18],[46,41]];
    points.forEach(([x,y],i)=>{
      const p=pulse(k,4+i*6,6+i*6,7+i*6,12+i*6);
      paint(drum,x+shake,y);
      stretch(skin,0,0,1-.33*p,1-.3*p,x+shake,y+Math.round(p));
      if(p>.6)star(x-4,y-6,3,"Y");
    });
    if(rumble){
      stretch(bolt,29,14,1,rumble,shake);
      if(rumble===1)star(25,43,4,"Y");
    }
    return canvas;
  };
})();
return thunderdrum_iso;
},
function(){
const pavlova_iso = (() => {
  // ベリーのパブロバ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", m: "#981859", p: "#ff90b5",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", y: "#9b7d71",
    V: "#154336", U: "#4db349", F: "#fff2ce", I: "#ffdf9e",
    r: "#de4180", f: "#49266a"
  };
  const meringue = { x: -2, y: 13, rows: [
    ".......................KKKKKKKKKKKKK.......................",
    "..................KKKKKWWWWWWWWWWWWWKKKKK..................",
    "..............KKKKWWWWWWWWWWIIIWWWWWWWWWWKKKK..............",
    "............KKWWWWWWIIIIIIIIIIIIIIIIIIIWWWWWWKK............",
    "..........KKWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWKK..........",
    "........KKWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWKK........",
    ".......KWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWK.......",
    "......KWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWK......",
    ".....KWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWK.....",
    "....KWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWK....",
    "...KWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWK...",
    "..KWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWK..",
    "..KWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWK..",
    "..KWWWyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyWWWK..",
    ".KWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWK.",
    ".KWWWWWWIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWK.",
    ".KWWWWWWCIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWCK.",
    ".KWWWWWWCIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWCK.",
    "KWWWWWWWCAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWWCAK",
    "KWWWWWWWCAIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIWWWWWWCCAK",
    "KWWWWWWCCAWyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyWWWWWWWCCAK",
    "KWWWWWWCCAAWyyIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIyyWWWWWWWWCAAK",
    "KWWWWWWCABAWCyyyIIIIIIIIIIIIIIIIIIIIIIIIIIIyyyWWWWWWCWWCABK",
    "KCWWWWCCABAWCWWyyyyyIIIIIIIIIIIIIIIIIIIyyyyyWWWWWWWWCWCCABK",
    "KCCWCCCAABAWCAWWyyyyyyyyyyyyIIIyyyyyyyyyyyyWWWWWWWWWCACCABK",
    ".KCCCCAABABWCAWWCWWWWyyyyyyyyyyyyyyyyyWWWWWWWWWWCWWWCACABK.",
    ".KACCAABBABCCAWWCWWWWWWWWWWWyyyWWWWWWWWWWWWWWWWWCWWCCACABK.",
    ".KCAAABBAABCCAWWCAWWWWCWWWWWWWWWWWWWWWWWWWCWWWWWCAWCCAAABK.",
    "..KCBBBAABWCABWWCAWWWWCWWWWWWCWWWWWCWWWWWWCWWWWWCAWCABABK..",
    "..KACCAABBCCABWCCAWWWWCAWWWWWCWWWWWCWWWWWWCAWWWCCACCABBBK..",
    "...KAAABBCCAABWCCAWWWWCAWWWWWCAWWWWCAWWWWWCAWWWCCACAABBK...",
    "....KBBBCCAABWWCABWWWCCAWWWWWCAWWWWCAWWWWCCAWWWCABAABBK....",
    ".....KACCAABBWCCABWWWCCAWWWWCCAWWWCCAWWWWCCAWWCCABABBK.....",
    "......KAAABBCCCAABWWWCABWWWWCCAWWWCCAWWWWCABCCCAABBBK......",
    ".......KBBBCCCAABWWWCCABWWWWCABWWWCABWWWCCABCCAABBBK.......",
    "........KKACCAABBWCCCAABWWWCCABWWCCABWCCCAABCAABBKK........",
    "..........KAAABBCCCCAABCWCCCAABCCCAABCCCAABAAABBK..........",
    "...........KBBBAACCAABBCCCCAABCCCAABACCAABBBBBBK...........",
    "............KKBBBAAABBAACCAABBCCAABBBAAABBBBBKK............",
    "..............KKKBBBBBBBAAABBBAAABBBBBBBBBKKK..............",
    ".................KKKBBBBBBBBBBBBBBBBBBBKKK.................",
    "....................KKKKKBBBBBBBBBKKKKK....................",
    ".........................KKKKKKKKK........................."
  ] };
  const cream = { x: 5, y: 1, rows: [
    "..........KK..................................",
    ".........KVVKKK....................KKKK.......",
    ".........KVVUUVKKKK...........KKKKKVVVVK......",
    "..........KVVUUUUVVKK........KVVVVVUUVVK......",
    "..........KVVUUUUUUVVK......KVVVVUUUVVK.......",
    "...........KVVUUUUUUVVK....KVVVUUVUUVVK.......",
    "...........KVVUUUUUUUVK.KKKVVUUUVUUVVK........",
    "............KmmmmmmmUUVKMMMMMMMVUUVVVK........",
    "...........KmpppppppmUUMPPPPPRRMUVVVK.........",
    "..........KmpppppppppmMPPPPPPRRRMVVVK.........",
    ".........KmppWWWpppppMPPWWWPPPRREMVK..........",
    "........KmpppWWWppppMRPPWWWPPRRREEMK..........",
    "........KmppppppppppMPPPPPPPPRRREEMKKKK.......",
    ".....KKKWmppppppppPpMPPPPPPPRPRREEMWWWCK......",
    "....KfffffffppppppppMRPPPPPRRRREfffffffCK.....",
    "...KfiiiiihhfPpppppMMMMMMMRRRREfiiiiihhfCK....",
    "..KfiiiiiihhhfpppPMPPPPPRRMRPEfiiiiiihhhfCK...",
    ".KfiiWWWifihhgfppMPPPPPPRRRMEfiiWWWifihhgfK...",
    "KfhiiWWWfgfhhggfMPPWWWPPPRREMhiiWWWfgfhhggfK..",
    "KfiiiiiiifhhhggMRPPWWWPPRRREEMiiiiiifhhhggfCK.",
    "KfiiiiiiihhhmmmmmmmPPPPPRRMMMMMMMiiihhhhggfCCK",
    "KfhiiiiihhhmppppprrmPPPRPMPPPPPRRMihhhhggffCCK",
    "KfhhhhhhhhmpppppprrrmPRRMPPPPPPRRRMhhhgggffCCK",
    "KfhhhhhhhmppWWWppprrrmRMPPWWWPPPRREMhgggfffCCK",
    "KfghhhhhmrppWWWpprrrrrMRPPWWWPPRRREEMggffffCSK",
    "KWfgggggmpppppppprrrrrMPPPPPPPPRRREEMgffffCCSK",
    "KWWfggggmppppppprPrrrrMPPPPPPPRPRREEMffffCCSSK",
    "KCWWffffmrppppprrrrrrmMRPPPPPRRRREEMMfffCCSSK.",
    "KCCCCfffmrrrPrrrrrrrrmMRRRPRRRRREEEMMffCCSSK..",
    ".KCCCCCCmrrrrrrrPrrrmmMRRRRRRRPEEEMMMCCCCSK...",
    "..KCCCCCmrrrrrrrrrrmmmMERRRRRREEEMMMMCCCSSK...",
    "...KSSSSSmrrrrrrrrmmmmCMEEEEEEEEMMMMCCCSSK....",
    "....KKKCCCmrrrrrmmmmmCCCMEEEEEMMMMMSCSSSK.....",
    ".......KCCCmmmmmmmmmCCCCCMMMMMMMMMSSSSSK......",
    "........KSSSmmmmmmmCCCCCSSMMMMMMMSKKKKK.......",
    ".........KKKKKSSCCCCCCSSSSSSSSSSSK............",
    "..............KKKSSSSSSSKKKKKKKKK.............",
    ".................KKKKKKK......................"
  ] };
  const flute = { x: 0, y: 22, rows: [
    "...WWWC........................................WWWWW...",
    "..WWWWWF......................................WWWWWWW..",
    ".WWWWWWWF....................................WWWWWWWWW.",
    ".WWWWWWWF....................................WWWWWWCWW.",
    ".WWWWWWWFS...................................WWWWWWWFW.",
    "WWWWWWWWFA..................................WWWWWWWWWFF",
    "WWFWWWWWASWC................................WWWWWWWWWFA",
    "WWFWWWIFASSWF...............................WWWWWWWWWFS",
    "CWWFWWFAASAWWF..............................WWWWWWWWWFA",
    "FFFFFFAASASWWFWWWWC.........................WWWFWWWWWAS",
    "AFFFFAASSASWWFSWWWWFWWWWWC..WWWWWC..........FWWFWWWIFAS",
    "FAAAAASSAASWWFAWWWWWFWWWWWFWWWWWWWF.........FCWWFWWFAAS",
    ".FSSSSSAASWWWASWWWWWFWWWWWWFWWWWWWWF.........FFFFFFAAS.",
    ".AFFFFAASSWIFASWWWWWFSWWWWWFWWWWWWWF.........AFFFFAASS.",
    "..AAAAASSWWFAASWWWWWFAWWWWWFSWWWWWWFS.........AAAAASS..",
    "...SSSSSFFFAASFWWWWWASWWWWWFAWWWWWWFA..........SSSSS...",
    ".....AFFFFAASSFWWWIFASWWWWWASFWWWWWAS..................",
    "......AAAAASSWWFWWFAASWWWIFASFWWWIFAS..................",
    ".......SSSSSFFFFFFAASWFWWFAASWFWWFAAS..................",
    "............AFFFFAASSFFFFAASFFFFFAAS...................",
    ".............AAAAASSFFFFAASSFFFFAASS...................",
    "..............SSSSS.AAAAASS.AAAAASS....................",
    ".....................SSSSS...SSSSS....................."
  ] };
  const chip = { x: 33, y: 27, rows: [
    ".....SSSSS.....",
    "...SSWWWWWSS...",
    ".SSWWFFFFFFWSS.",
    "SSWFFWWWWWWWWSS",
    "SSFWWWWWWWWWWSS",
    "SWWWWWWWWWWWWAS",
    "SWWWWWWWWWWWWAS",
    "SWWWWWWWWWWWWAS",
    "SWWWWWWWWWWWAAS",
    "SWWWWWWWWWCCASS",
    "SCWWWWWCCCCAASS",
    "SACCCCCCCAAASSS",
    ".SACCCCAAAASSS.",
    ".SSAAAAAASSSS..",
    "..SSSSSSSSSS...",
    "...SSSSSSSS....",
    ".....SSSSS.....",
    ".......SS......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
    const crack=pulse(t,8,23,48,57),drip=pulse(t,15,41,47,59);
    paint(meringue);
    paint(cream);
    paint(flute);
    if(crack){
      stroke(33,28,40,34,6,"m");
      stroke(33,28,40,34,4,"R");
      const end=34+Math.round(drip*14);
      stroke(40,34,40,end,5,"M");
      stroke(40,33,40,end,3,"R");
      disc("E",40,end,2);
      dot(39,end-1,"P");
    }
    if(t<24)turn(chip,40,34,crack*2.1*180/Math.PI,Math.round(10*crack),Math.round(crack*crack*18));
    else if(t>48)stretch(chip,40,34,1-crack,1-crack);
    return canvas;
  };
})();
return pavlova_iso;
},
function(){
const streetcleaner_iso = (() => {
  // 街路の清掃車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", T: "#ea9647",
    d: "#64ceff", J: "#aa5128", n: "#bcf4ff"
  };
  const truck = { x: -1, y: 0, rows: [
    "...............KKK.....................................",
    ".............KKKKKKK...................................",
    "...........KKKKSAdKKKK.................................",
    ".........KKKKSAAdAAdKKKK...............................",
    ".......KKKKSAAdddddAAdKKKK.............................",
    ".....KKKKSAAdddddddddAAdKKKK...KKKKK...................",
    "...KKKKSAAdddddddddddddAAdKKKKKKKKKKKK.................",
    "..KKKSAAdddddddddddddddddAAdKKKWGGGWKKK................",
    ".KKSAAdddddddddddddddddddddAKWYYYYGGGWKK...............",
    "KKcSddddddddddddddddddddddddKGYYYYGGGGKKKK.............",
    "KKccSSddddddddddddddddddddddKGGGGGGGGGKKKKKK...........",
    "KKccccSSddddddddddddddddddddKYGGGGGGOOKBBBKKKK.........",
    "KKccndccSSddddddddddddddddddKYGGGGGYOOKCBBBBKKK........",
    "KKccnnndccSSddddddddddddddKKKOYGGGGYHHKWWCCBBBKK.......",
    "KKccnddnndccSSddddddddddKKBBKOYYYYYOHHKWWWWCCBKK.......",
    "KKccnddddnndccSSdddddddKBBWWWKKYYYYOKKWWWWWWWBBKK......",
    "KKccndddddddddccSSddddKBWWWWWWWKKKKKWWWWWWWWaCBKK......",
    "KKccndddddddddddccSSddKBCCWWWWWWWWWWWWWWWWaaaaBBKK.....",
    "KKccndddddddddddddccSSKBWWCCWWWWWWWWWWWWCaadcaCBKK.....",
    "KKccndddddddddddddddccKBWWWWCCCWWWWWWWCaaddnccaBBKK....",
    "KKccndddddddddddddddddKBWaaWWWWCCWWWCCaadnndccaCBKK....",
    "KKccnddddddddddbbdddddKBWaaaaWWWWCCCaadnndddcccaBBKK...",
    "KKccnddddddddddbbdddddKBWaddaaaaWWWaanndddddcccaCBKK...",
    "KKccnddddddddddbbddbbdKBWadddddaaaWaaddddddcccccaBBKK..",
    "KKccnddddddddddbbddbbdKBWadddddddaWWaadddddcccccaCBKK..",
    "KKccnddddddddddbbddbbdKBWadddddddaaWaadddddccccccaBBKK.",
    "KKccnddddddddddbbddbbdKBWaddddddddaWaacddddccccccaCBKK.",
    "KKccnddddddddddbbddbbdKBWaddddddddaWCaaddddcccccaaaBKK.",
    "KKccnddddddddddbbddbbdKBWaaaddddddaaWaadddccccaaaaCBKK.",
    "KKccdddddddddddbbddbbdKBWWWaaadddddaWCacddcccaaaCCCBKK.",
    "KKccccdddddddddbbddbbdKBWWWWWWaaaddaWCaadccaaaCCCCCBKK.",
    "KKSSccccdddddddddddbbdKBWWWWWWWWaaaaaCaacaaaCCYYYYCBKK.",
    "KKaaSSccccdddddddddbbdKBWWWWWWWWWWWaaWCaaaCCCCYYYYCBKK.",
    "KKaaaaSSccccddddddddddKBWWWWWWWWWWWWWWCaCCCCCCYYYYCBKK.",
    ".KKKaaaaSSScccddddddddKBWWWWWWWWWWWWWWCCCCCCCCCCCCCBKK.",
    "..KKKKaaaabSScccddddddKBWWWWWWWWWWWWWWCCGGGGCCCCCAABKAK",
    "....KKKKaaaabSScccddddKBWWWWWWWWWWWWWWCCGGGGCCCAACCBKBK",
    "......KKKKaaaabSSSccddKBWWWWWWWWWWWWWWCCGBGGCAACCBBBKBK",
    "........KKKKaaaabbSSccKBBBWWWWWWWWWWWWCDSBBBACCBBBBBKBK",
    "..........KKKKaaaabbSSKBBBBBWWWWWWWWWWCSSSSBBDBBBBBSBBK",
    "............KKKKaaaabbSSSBBBBBBWWWWWWWCDSSSSBBBBBSSBBBK",
    "..............KKKKaaaabbcSSBBBBBBBWWWAADDSSSSSBSSBBBBBK",
    "................KKKKaaaabdcSSBBBBBBBWWCDDDBSSSSSBBDBBDK",
    "..................KKKKaaaaaaaSSSBBBBBBBBDDDSSSSSSBBDDDK",
    "....................KKKKaaaKKDDDSSBBBBBBBSSDDBSSSSBBDK.",
    "......................KKKKKDDDDDDDSSBBBSSBBDDDSSSBBDK..",
    "........................KKDDDDDDDDDDSSSBBBBBBDSSSBBDK..",
    "..........................KKDDDDDDDDDSBBBBBDDSSSBBDDK..",
    "............................KKDDDDDDDSBBBDDDDSSSBBDK...",
    "..............................KKDDDDDSBDDDDKSSSBBDDK...",
    "................................KKDDDDDDDKKDSSSBBDK....",
    "..................................KKDDDKK.KSSSBBDDK....",
    "....................................KKK...KDSBBDDK.....",
    "..........................................KDDBDDDK.....",
    "..........................................KDDDDDK......",
    "...........................................KKKKK......."
  ] };
  const wheel = { x: -8, y: -8, rows: [
    ".....KKKKKKK.....",
    "...KKBBBBBBBKK...",
    "..KBBBBBBBBBBDK..",
    ".KBBBBBDDCBBBBDK.",
    ".KBBBWWDDCCABBDK.",
    "KBBBCWWDDWCASBDDK",
    "KBBBWWWSSSCAABDDK",
    "KBBCWWSSSSBAABDDK",
    "KBBCCCSSSBBASBDqK",
    "KBBADDDBBBDDDBDqK",
    "KBBBDDDDDDDDDDqqK",
    "KDBBSAAAASSBBDqqK",
    ".KDBBSSSSBBBDqqK.",
    ".KDDDDDBBBDqqqqK.",
    "..KqDDDDDqqqqqK..",
    "...KKqqqqqqqKK...",
    ".....KKKKKKK....."
  ] };
  const brush = { x: -10, y: -5, rows: [
    "........KKKKK........",
    "....KKKKGGGGGKKKK....",
    "...KGGYYYYYYYGGGGK...",
    "..KYYYYYOOOOOYYYGGK..",
    ".KGYYYYOOOOOOOYYGGGK.",
    ".KGYYYYYOOOOOYYYGGGK.",
    ".KGGGGYYYYYYYGGGGGGK.",
    ".KOGGGGGGGGGGGGGGGOK.",
    ".KOOGGGGGGGGGGGGGOOK.",
    "KTTTOOOOGGGGGOOOOTTTK",
    "KJTTTTOOOOOOOOOTTTTJK",
    ".KJTTTTTTTTTTTTTTTJJK",
    "..KJJJJJTTTTTJJJJJJK.",
    "...KKJJJJJJJJJJJJKK..",
    ".....KKKKKKKKKKKK...."
  ] };
  const leaf = { x: -5, y: -6, rows: [
    ".......H...",
    ".....HHTH..",
    "...HHTTTTH.",
    "..HTTTTYTTH",
    ".HTTTTYTTTH",
    ".HTTTYTTTTH",
    ".HTTYTTTTH.",
    "HTTYTTTTTH.",
    "HTYTTTTTTH.",
    "HTTTTTTTH..",
    ".HHTTTHH...",
    "...HHH....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 48;
    const y=Math.round(.7*Math.sin(t*Math.PI/6));
    paint(truck,0,y);
    for(const [x,v] of [[10,35],[30,43]])turn(wheel,0,0,t*15,x,v,true);
    for(let j=0;j<2;j++){
      const f=((t+24*j)%48)/48;
      const x=56-Math.round(11*f),h=54-Math.round(5*f**3);
      if(f<.9)turn(leaf,0,0,-.9*f*180/Math.PI,x,h-3*j);
    }
    for(const [x,h,spin] of [[50,42,1],[40,51,-1]]){
      paint(brush,x,h);
      for(let j=0;j<3;j++){
        const u=x-7+(j*5+15+spin*(Math.floor(t*2.5)%15))%15;
        stroke(u,h+2,u-spin,h+6,1,"H");
      }
    }
    return canvas;
  };
})();
return streetcleaner_iso;
},
function(){
const snowbridge_iso = (() => {
  // 雪のアーチ橋　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", Z: "#10959a",
    X: "#3bd7bf", z: "#9cffe7", Q: "#0b5263"
  };
  const river = { x: -1, y: 26, rows: [
    "......................................KKKKKKKKK.................",
    "......................KKKKKKKKKKKKKKKKQQQQQQQQQKKK..............",
    "..............KKKKKKKKQQQQQQQQQQQQQQQQQQQQQQQQQQQQKK............",
    ".............KQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQKKK.........",
    "...........KKQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZZZZZZZZQQQQKKK......",
    "..........KQQQQQQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQKK....",
    ".........KQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQK...",
    ".......KKQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQK...",
    "......KQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQZZZZZZZZZZQQQK..",
    ".....KQQQZZZZZZZZZZZZXXXXZZZZZZZZZZZZZZZZZQQZZZZQQQQQZZZZZZZQK..",
    "...KKQQZZZZZZZZZZZXXXZZZZXXXZZZZZZZZZZZQQQZZZZZZZZZZZQQQZZZZZQK.",
    "..KQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZQK.",
    ".KQQQZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQQZZZZZZZZZZZZZQQQZZZZZZZQQK.",
    "KQQZZZZZZZZZZZZZZZZZZZZZZZQQQQQZZZZZZZZZZZZZZZQQQQZZZQQQQZZZQQQK",
    "KQZZZZZZZZZZZZZzzzZZZZZZZZZZZZZZZZZZZZZZZZQQQQZZZZZZZZZZZQQQQQQK",
    "KQZZZZZZZZzzzzzZZZZZZZZZZZXXZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZQQK.",
    ".KQZZZZzzzZXXXXXZZZZZZXXXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXZZQQK..",
    ".KQZZZZXXXXZZZZZXXXXXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZKK...",
    ".KQQZXXZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZQK.....",
    ".KQQZZZZZZZZZZZZZZZZZZZZZQQZZZZZZZZZZZZZZZZZZZZZZZXXZZZQQK......",
    ".KQQQZZZZZZZQQQQQQZZZZQQQZZZZZZZZZZZZZZZZXXXXXXXXXZZZQQKK.......",
    "..KQQZZQQQQQZZZZZZQQQQZZZZZZZZZZZZZZZZZXXZZZZZZZZZQQQQK.........",
    "..KQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXZZZZZZZZZQQQQKK..........",
    "..KQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZXzzZZZZZZZZQQQQKK............",
    "...KKQQQQQQQQZZZZZZZZZZZZZZZZZZZXXzzZZZZZZZQQQQQKK..............",
    ".....KKQQQQQQQQQZZZZZZZZZZXXXXXzzzZZZZZZZQQQQQKK................",
    ".......KKKQQQQQQQQQZZZXXXXZZZzzZZZZZZZQQQQQQKK..................",
    "..........KKKKQQQQQQQQZZZZZzzZZZZZZZQQQQQQKK....................",
    "..............KKKQQQQQQQQZZZZZZZZQQQQQQQKK......................",
    ".................KKKQQQQQQQQZZZQQQQQQQKK........................",
    "....................KKKKQQQQQQQQQQQQKK..........................",
    "........................KKKKKKKKKKKK............................"
  ] };
  const stone = { x: -1, y: -4, rows: [
    "....................................................KKKK........",
    "...............................................KKKKKKKKKKK......",
    "...........................................KKKKKKKKKWWWWKKKK....",
    "......................................KKKKKKKKKBWWWWWWWWWWKKKK..",
    ".................................KKKKKKKKKKBWWWWWWWWWWWWWWWWKKK.",
    ".............................KKKKKKKKKBWWWWWWWWWWWWWWWWWWWWWWWKK",
    "........................KKKKKKKKKBBWWWWWWWWWWWWWWWWWWWWWWWWCCCKK",
    "...................KKKKKKKKKKBBWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCKK",
    "..............KKKKKKKKKKBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCBKK",
    "..........KKKKKKKKKBBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCBKK",
    ".....KKKKKKKKKBBBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCBBBBKK",
    "..KKKKKKKKBBBWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCBBBBSSSBBKK",
    ".KKKKBBBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCBBBBSSSSSBBKKKK.",
    "KKBBBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCBBBBBSSSSBBBKKKKKBBK.",
    "KKWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCBBBBBSSSSSBBKKKKKASSSKBBK.",
    "KKCCWWWWWWWWWWWWWWWWWWCCCCCCCCCCCBBBBBSSSSSBBKKKKKKBBBBASSSKBBK.",
    "KKCCCCCWWWWWWWWWWWCCCCCCCCCCBBBBBBSSSSBBBKKKKBASSSKDBBBASSSKBBK.",
    "KKCCCCCCCCWWWWCCCCCCCCCBBBBBBSSSSSBBKKKKKKBBBBASSSKDDDBASDDKBBK.",
    "KKBBCCCCCCCCCCCCCCBBBBBBSSSSSBBKKKKKBASSSKDBBBASSSKKDDDDDDDKWWK.",
    "KSKBBBBBCCCCCBBBBBBBSSSSBBBKKKKSKBBBBASSSKDDDBASDDKCKKDDDKKCCCK.",
    "KSSKKBBBBBBBBBBSSSSSBBKKKKKBASSSKDBBBASSSKKDDDDDDDKWWWKKKCCBBBK.",
    "KSSSSKKBBBBBSSSBBKKKKKSKBBBBASSSKDDDBASDDKCKKDDDKKCCCCCBBBBBBBK.",
    "KSSSWKBKKBBBBKKKKBBASSSKDBBBASSSKKDDDDDDDKWWWKKKCCBBBBBBBBBBBBK.",
    "KWWWCKBBBKKKKSKBBBBASSSKDDDBASDDKCKKDDDKKCCCCBBBBBBBBBBBBBBBBBK.",
    "KCCCCKBBBBASSSKDBBBASSSKKDDDDDDDKWWWKKKCCAAABBBBBBBBBBBBBBBBBBK.",
    "KWWCCKBBBBASSSKDDDBASDDKCKKDDDKKCCCCSBAACCCCBSSBBBBBBBBBBBBBBBK.",
    "KSSWWKDBBBASSSKKDDDDDDDKWWWKKKCBSSSSSBAAAAABCCSSSBBBBBBBDBDDDBK.",
    "KSSSSKDDDBASDDKCKKDDDKKCCCCCAAAABSSSBAAAAAABSSCCSBBBBBDDDDBBBBK.",
    "KSSSSSKDDDDDDDKWWCKKKCBSCCAAAAAABSSSBAAAAABSSSSSBCADDDBBDBBBBBK.",
    "KSSSSSSKKDDDKKCCCBBBBBSSCBAAAAAABSSSBAAAAABSSSSBAACABBBBDBBBBBK.",
    "KSSSSSSSSKKKCBBBBBBBBSSCSSBAAAAABSSKKKKKKBSSSSSBAAACBBBBDBBBBBK.",
    "KSSSSSSSSSSBBBBBBBBBDSCSSSBAAAAKKKK......KSSSSBAAAACABBBDBBBBBK.",
    "KSSSSSSSSSSBBBBBBBBDSCSSSSSBAKK...........KKSBAAAAAACABBDBDDDBK.",
    "KSDSSSSSSSSBBBBBBBDBCSSSSSSSK...............KDAAAAAACBDDDDBBBBK.",
    "KSSDDSSSSSSBBBBBBBACBSSSSSSK................KDAAAAABCSBBBBBBBBK.",
    "KSSSSDDSSSSBBBBBBDACABBSSSK..................KDAABBSCSBBBBBBBBK.",
    "KSSSSSDDDSSBBDDDDACAAAABKK...................KDBBSSSSCSBBBBBKK..",
    "KSSSSSDSSDDDDBBBBACAAAAAK....................KDSSSSSSCSBBKKK....",
    "KSSSSSDSSSSBBBBBACAAAAAAK.....................KDSSSSSCSKK.......",
    "KDDSSSDSSSSBBBBBACAAAAAK.......................KSSSSSCK.........",
    "KSSDDSDSSSSBBBBBCBAAAAAK.......................KSSKKKK..........",
    "KSSSSDDSSSSBBBBSCSBBBBK.........................KK..............",
    "KSSSSSSDDSSBBDDSCSSSSSK.........................................",
    "KSSSSSSSSDDDDBBSCSSSSSK.........................................",
    "KDDSSSSSSSSBBBDSCSSSSK..........................................",
    ".KDDDSSSSSSBBBSCSSSSSK..........................................",
    "..KDDDDSSSSBBBSCSSBBBK..........................................",
    "...KKDDKKSSBKKBCBBKKK...........................................",
    ".....KK..KKK..KKKK.............................................."
  ] };
  const clump = { x: 21, y: 1, rows: [
    "......BBBBBBB......",
    "....BBCWWWCCCBB....",
    "...BWWWWWWWWWCAB...",
    "..BWWWWWWWWWWWCAB..",
    ".BWWWWWWWWWWWWWAAB.",
    "BWWWWWWWWWWWWWWWAB.",
    "BWWWWWWWWWWWWWWWASB",
    "BWWWWWWWWWWWWWWWASB",
    "BCWWWWWWWWWWWWWASSB",
    ".BCWWWWWWWWWWWASSB.",
    ".BACWWWWWWWWWASSSB.",
    "..BAAAAAAAAASSSSB..",
    "...BSAAAASSSSSSB...",
    "....BBSSSSSSSBB....",
    "......BBBBBBB......"
  ] };
  const ring = { x: -13, y: -5, rows: [
    ".........zzzzzzzWWW........",
    "....zzzzzzzzzzzzzzzWWWW....",
    "..zzzzzzz.........zzzzzzz..",
    ".zzz...................zzz.",
    "zzz.....................zzz",
    "Xz.......................zX",
    ".XW.....................zX.",
    "..XWW..................XX..",
    "...XXWWWWW........XXXXXX...",
    "......XXXXXXXXXXXXXXX......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    paint(river);
    paint(stone);
    const age=t-12;
    if(t<25){
      const y=Math.round(.22*Math.max(age,0)**2);
      paint(clump,age>0?Math.round(2*Math.sin(age/3)):0,y);
    }
    for(const start of [24,32]){
      const f=(t-start)/21;
      if(f>=0&&f<1)stretch(ring,0,0,.24+f,.4+.67*f,30,43);
    }
    if(t>=25&&t<35)for(const s of [-1,1]){
      const k=t-25,y=42-Math.round(6*Math.sin(k*Math.PI/10));
      disc("z",30+s*k,y,2);
    }
    if(t>50)stretch(clump,30,8,(t-50)/14,(t-50)/14);
    return canvas;
  };
})();
return snowbridge_iso;
},
function(){
const stereoscope_iso = (() => {
  // 立体写真ビューア　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff"
  };
  const reel = { x: 4, y: 0, rows: [
    ".................KKKKKKKKKKKKK.................",
    "...............KKAAFFFFAAAAAAAKK...............",
    ".............KKFFFFFFFFFFFFAAAAAKK.............",
    "...........KKFFFFFFFBBBBBBBFFFFAAAKK...........",
    ".........KKFFFFFBFFFBaaaaaBFFFBFFAAAKK.........",
    "........KAFFFFBBBBFFBaaadaBFFFBBBFFAASK........",
    ".......KFFFFBBBaBBFFBaadaaBFFBBaBBBFASSK.......",
    "......KFFFBBBaadaBBFBaadaaBFFBaaaaBBBFSSK......",
    ".....KFFFFFBaaadaaBFBadaaaBFBBaaadaBFFFSSK.....",
    "....KAFFFFFBBaadaaBBBaaaaaBFBaaddaaBFFFFSSK....",
    "....KFFBFFFFBaadaaaBBBBBBBBBaadaaaBFFFFBSSK....",
    "...KFFFBBBFFFBadaaBAAAAAAAAABaaaaaFFFBBBBSSK...",
    "...KFFBBaBBFFBaaBAAAAFFFFFAAAABaaBFFBBaBBFSK...",
    "..KAFFBadaaBBFBFAAFFFFFFFFFFFAAFBFBBaaaaBBSSK..",
    "..KFFBBaadaaaBFAAFFFFFFFFFFFFFAAFBaaaaaaBBFSK..",
    ".KAFFBaaadaaaFAFFFFFFFFFFFFFFFFFAFBdddddaBBSBK.",
    ".KAFBBBaaadaBAAFFFFFFFFFFFFFFFFFAABaaaaaBBBFBK.",
    "KAAFFBBBaaaaAAFFFFFFSSSSSSSFFFFFFAABaaaBBBFFBBK",
    "KAAFFFFBBBaBAFFFFFFSCCCCCCCSFFFFFFABaBBBFFFFBBK",
    "KAAFFFFFFBBAAFFFFFSCCCCCCCCCSFFFFFAABBFFFFFFBBK",
    "KAFBBBBBBBBAAFFFFSCCCCCCCCCCCSFFFFAABBBBBBBBFBK",
    "KAFBaaaaaaBAFFFFFSCCCCCCCCCCCSFFFFFABaaaaaaBFBK",
    "KAFBadaaaaBAFFFFFSCCCCCCCCCCCSFFFFFABadaaaaBFBK",
    "KAFBaaddaaBAFFFFFSCCCCCCCCCCCSFFFFFABaaddaaBFBK",
    "KAFBaaaadaBAFFFFFSCCCCCCCCCCCSFFFFFABaaaadaBFBK",
    "KAFBaaaaaaBAFFFFFSCCCCCCCCCCCSFFFFFABaaaaaaBFBK",
    "KAFBBBBBBBBAAFFFFSCCCCCCCCCCCSFFFFAABBBBBBBBFBK",
    "KAAFFFFFFFBAAFFFFFSCCCCCCCCCSFFFFFAABFFFFFFFBBK",
    "KSAFFFFFBBaBAFFFFFFSCCCCCCCSFFFFFFABaBBFFFFFBBK",
    "KSAFFFBBBaaaAAFFFFFFSSSSSSSFFFFFFAABaaBBBFFFBBK",
    ".KSFBBBaaaaaBAAFFFFFFFFFFFFFFFFFAABadaaaBBBFBK.",
    ".KSAFBadddddaFAFFFFFFFFFFFFFFFFFAFBaadaaaBBBBK.",
    "..KSFBBaaaaaaBFAAFFFFFFFFFFFFFAAFBaaadaaBBFBK..",
    "..KSSFBaaaaaBFBFAAFFFFFFFFFFFAAFBFBaaadaBBBBK..",
    "...KSFBBaaBFFBaBBAAAAFFFFFAAAABBaBFFBaaBBFBK...",
    "...KSSFBBBFFFBaaaBBAAAAAAAAABBadaaFFFBBBBBBK...",
    "....KSSBFFFFBaaadaaBBBBBBBBBaaadaaBFFFFBBBK....",
    "....KBSFFFFBBaddaaBBBaaaaaBFBaadaaaBFFFFBBK....",
    ".....KBSFFFBadaaaaBFBaaadaBFBBadaaaBFFFBBK.....",
    "......KBSFBBBaaaaBBFBaadaaBFFBadaaBBBFBBK......",
    ".......KBBSBBBBaBBFFBaadaaBFFBBaBBBBBBBK.......",
    "........KBBBFBBBBBFFBadaaaBFFFBBBBFBBBK........",
    ".........KKBBBFBBFFFBaaaaaBFFFBBFBBBKK.........",
    "...........KKBBBFFFFBBBBBBBFFFFBBBKK...........",
    ".............KKBBBBBFFFFFFFBBBBBKK.............",
    "...............KKBBBBBBBBBBBBBKK...............",
    ".................KKKKKKKKKKKKK................."
  ] };
  const box = { x: -1, y: 15, rows: [
    "...............................................KKK.......",
    "..........................................KKKKKMMMKK.....",
    "....................................KKKKKKMMMMPPPMMMKK...",
    "...............................KKKKKMMMMMMPPPPPPPPPMMMKK.",
    "..........................KKKKKMMMMMMMPPPPPPPPPPPPPPPMMMK",
    ".....................KKKKKMMMMMMMMPPPPPPPPPPPPPPPPPPPPPMK",
    "...............KKKKKKMMMMMMMMMPPPPPPPPPPPPPPPPPPPPPPPEMMK",
    "..........KKKKKMMMMMMMMMMMPPPPPPPPPPPPPPPPPPPPPPPEEEEEMMK",
    ".......KKKMMMMMMMMMMMPPPPPPPPPPPPPPPPPKKKKKPPPEEEEERRRMMK",
    ".....KKMMMMMMMMMMPPPPPPPPPPPPPPPPPPPKKqqqqqKKEERRRRRRRMMK",
    "....KMMMMMMMMPPPPPPPPPPPPPPPPPPPPPKKqqqqqqqqqKKRRRRRRRMMK",
    "..KKMMMMMPPPPPPPPPPPPPPPPPPPPPPPPKqqqqqqKKKKKqqKRRRRRRMMK",
    ".KMMMPPPPPPPPPPPPPPPPPPPPPPPWWWWKqqqqqKKBBBBBKKqKRRRRRMMK",
    "KMPPPPPPPPPPPPPPPPPPPPPWWWWWRRRKqqqqKKSSSSSSBBBKKKRRRRMMK",
    "KMMPPPPPPPPPPPKKKKKWWWWPRRRRRRKqqqqKSSSSdddddccBBKKRRRMMK",
    "KMMEPPPPPPPPKKqqqqqKKRRRRRRRRKqqqqKSSSddbddddbbcbDKKRRMMK",
    "KMMEEPPPPPKKqqqqqqqqqKKRRRRRRKqqqKSSSdWWWddddbbbcbDKKRMMK",
    "KMMEEEEPPKqqqqqqKKKKKqqKRRRRKqqqKBSSddWWWddddbbbbbbDKKMMK",
    "KMMEEEMRKqqqqqKKBBBBBKKqKRRRKqqqKSSSdbWWWdddbbbbbbbDKKMMK",
    "KMMEEEMKqqqqKKSSSSSSBBBKKKRRKqqKBSScdbddddbbbbbbbbaaqKKMK",
    "KMMMEEKqqqqKSSSSdddddccBBKKRKqqKBSScdbbbbbbbbbbbbbaaqKKMK",
    "KMMMEKqqqqKSSSddbddddbbcbDKKKqqKBSScddbbbbbbbbbbbaaaqKKMK",
    "KMMMEKqqqKSSSdWWWddddbbbcbDKKqqKBSSccdabbbbbbbbbaaaaqKKMK",
    "KMMMKqqqKBSSddWWWddddbbbbbbDKqqKBBScccaabbbbbbbaaaaaqKKMK",
    "KMMMKqqqKSSSdbWWWdddbbbbbbbDKqqKBBBcccaaaaaaaaaanaaaqKKMK",
    "KMMMKqqKBSScdbddddbbbbbbbbaaKqqKBBBbccaaaaaaaaanaaaaqKKMK",
    "KMMMKqqKBSScdbbbbbbbbbbbbbaaqKqKBBBBbccaaaaaaanaaaaqqKKMK",
    "KMMMKqqKBSScddbbbbbbbbbbbaaaqKqKDBBBbbbbaaaaanaaaaaqqKKMK",
    "KMMMKqqKBSSccdabbbbbbbbbaaaaqKKqKDBBBbbbbaaaaaaaaaqqKKMMK",
    "KMMMKqqKBBScccaabbbbbbbaaaaaqKKKKDDDDBabbbbaaaaaaqqqKKMMK",
    "KMMMKqqKBBBcccaaaaaaaaaanaaaqKKEKKDDDDDDaaaaaaaqqqqKKEMMK",
    "KMMMKqqKBBBbccaaaaaaaaanaaaaqKKEEKKDDDDDDDDDqqqqqqKKEEMMK",
    "KMMMMKqKBBBBbccaaaaaaanaaaaqqKKEEMKKqqDDDqqqqqqqqKKEEEMMK",
    "KMMMMKqKDBBBbbbbaaaaanaaaaaqqKKMMMMKKKqqqqqqqqqKKKEEMMMK.",
    "KMMMMEKqKDBBBbbbbaaaaaaaaaqqKKMMMMMMKKKKqqqqqKKKKMMMMMK..",
    "KMMMMEMKKDDDDBabbbbaaaaaaqqqKKMMKKMMMMKKKKKKKKKMMMMMMK...",
    "KMMMMEMRKKDDDDDDaaaaaaaqqqqKKKKK..KMMMMEKKKKKMMMMMMKK....",
    "KMMMMEMRRKKDDDDDDDDDqqqqqqKK......KMMMMMMMMMMMMMMMK......",
    "KMMMMMMRRRKKqqDDDqqqqqqqqKK........KMMMMMMMMMMMKKK.......",
    "KMMMMMMRRRRKKKqqqqqqqqqKKK..........KMMMMKKKKKK..........",
    "KMMMMMMRRREEKKKKqqqqqKKKK............KKKK................",
    "KMMMMMEMMEEEEEKKKKKKKKKK.................................",
    ".KMMMMEEEMMMMMMMKKKKKMK..................................",
    "..KKMMMMMMMMMMMMMMMKKK...................................",
    "....KMMMMMMMMMMKKKK......................................",
    ".....KKMMMKKKKK..........................................",
    ".......KKK..............................................."
  ] };
  const lever = { x: 49, y: 19, rows: [
    ".....KKK.....",
    "...KKWWAKK...",
    ".KKWWAAWWAKK.",
    "KWWAAAAAAWWWK",
    "KBBWWAAAWWSSK",
    "KBBBBWWWSSSSK",
    "KBBBBBASSSSSK",
    "KDDBBBASSSDDK",
    "KDDDDBASDDDDK",
    ".KKDDDDDDDKK.",
    "...KKDDDKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const pull=pulse(t,6,18,23,35),click=pulse(t,13,19,47,48);
    turn(reel,27,23,click*30,0,0,true);
    paint(box);
    paint(lever,0,Math.round(12*pull));
    if(t>=18&&t<28){
      const r=Math.round(4*pulse(t,17,20,22,28));
      star(15,39,r,"n");
      star(39,33,r,"n");
    }
    return canvas;
  };
})();
return stereoscope_iso;
},
function(){
const lootchoice_iso = (() => {
  // 報酬を選ぶ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", U: "#4db349", L: "#adec55", d: "#64ceff",
    J: "#aa5128", n: "#bcf4ff"
  };
  const jewel = { x: 1, y: 7, rows: [
    "...........KKKK......",
    "......KKKKKddddK.....",
    ".....KddddnnnnddK....",
    "....KdnnnnWWWddddK...",
    "...KddnWWWnnndddddK..",
    "...KddWnnnnnddddddK..",
    "..KddWnnnnnndddddddK.",
    ".KddWnnnnnndddddnnaaK",
    "KddWdnndddddddnnaaaK.",
    ".KccdddnndddnnaaaaaK.",
    ".KbccccddnnnddaaaaK..",
    "..KccccddddddaaaabK..",
    "...KccccdddddaaaaK...",
    "...KbcccdddddaaaK....",
    "....KcccdddddaaaK....",
    ".....KcccdddaaaK.....",
    ".....KbccdddaabK.....",
    "......KccdddaaK......",
    "......KbcdddaK.......",
    ".......KbcdabK.......",
    "........KcdaK........",
    "........KbabK........",
    ".........KbK.........",
    "..........K.........."
  ] };
  const coin = { x: 22, y: 6, rows: [
    "........KKK..........",
    ".....KKKGGGKKK.......",
    "....KGYYYWWGGOKK.....",
    "...KYYWWWYYGGGOHK....",
    "..KGYWYJGOGJGGOOHK...",
    "..KYYWGGGOGGGGOOHHK..",
    ".KGYWGGGOYOGGGOOJHK..",
    ".KYWJGGGOYYGGGJOJHHK.",
    "KGYYGGGOOYYOGGGOJJHK.",
    "KGYJGGGOYYYYGGGJJJHHK",
    "KGGJGGOYYYYYYOGJJHHHK",
    "KGGJGYYYYYYYYYYOJHHHK",
    "KGGJOOYYYYYYYOOJJHHHK",
    "KOGJGOOOYYYOOGGJJHHHK",
    "KOOGGGGOYYOOGGGJHHHHK",
    ".KOOJGGGYYOGGGJHHHHHK",
    ".KOOOGGGYOOGGGJHHHHK.",
    "..KJOOGGGOGGGJHHHHHK.",
    "..KJJJJJGOGJHHHHHHK..",
    "...KHJJJJJJHHHHHHHK..",
    "....KHHHHHHHHHHHHK...",
    ".....KHHHHHHHHHHK....",
    "......KKKHHHHKKK.....",
    ".........KKKK........"
  ] };
  const berry = { x: 43, y: 1, rows: [
    ".................KK.",
    "..............KKKVVK",
    "..KKK.KKK....KVVVUVK",
    ".KVVVKHHHK.KKVVUUVK.",
    ".KVVVVVVHKKVVULUUVK.",
    "..KVVUVVHHVVULUUVVK.",
    "..KVVVUVHHVVLUUUVK..",
    "...KVVVUUHVLUUUVVK..",
    "....KPVVVULUUUVVK...",
    "...KRRRHVVUUVVRK....",
    "..KPRRRHHVVVRRREK...",
    ".KPRRPPPHHHRRRRREK..",
    ".KPRWWWPPHHRRRRREK..",
    "KRRPWWWPPPRRRRRRRMK.",
    "KRRPPPPPPPRRRRRRRMK.",
    "KRRPPPPPPPRRRRRRRMK.",
    "KRRRPPPPPRRRRRRREMK.",
    "KRRRRPPPRRRRRRRREMK.",
    "KRRRRRRRRRRRRRREMMK.",
    "KERRRRRRRRRRRRRMMMK.",
    ".KERRRRRRRRRREEMMK..",
    ".KEERRRREREEEEMMMK..",
    "..KEEEEEEEEEMMMMK...",
    "...KEEEEEEEMMMMK....",
    "....KMMMMMMMMMK.....",
    ".....KMMMMMMMK......",
    "......KKKKKKK......."
  ] };
  const finger = { x: 17, y: 27, rows: [
    ".........KKKKK.............",
    "........KBBBBBK............",
    ".......KBBBWWBBK...........",
    ".......KAWWWWBBBK..........",
    "......KBAWWWWABBK..........",
    "......KBAWWWWABBK..........",
    "......KBAWWWWABBK..........",
    "......KBAWWWWWBBKK.........",
    ".......KAWWWWWABBBKKKK.....",
    "...KK..KBWWWWWSAWAAABBK....",
    "..KBBKKKBWWWWWSWWWSAABBK...",
    ".KBBABBKBWWWWWSWWWSWWAABK..",
    "KBBAWAABBWWWWWSWWWSWWAWABK.",
    "KBWWWWWAAWWWWWSWWWSWWAWWABK",
    "KBBWWWWWWWWWWWSWWWSWWAWWABK",
    ".KBBWWWWWWWWWWSWWWWWWAWWABK",
    ".KBBAWWWWWWWWWWWWWWWWWWWABK",
    ".KBBBAWWWWWWWWWWWWWWWWWWABK",
    "..KBBBAWWWWWWWWWWWWWWWWWABK",
    "...KBBBWWWWWWWWWWWWWWWWWABK",
    "....KBBAWWWWWWWWWWWWWWWAABK",
    ".....KBBAWWWWWWWWWWWWWAAABK",
    ".....KBBBAWWWWWWBBBBBBBBBK.",
    "......KBBBBBBBBBBBBBBBBBK..",
    ".......KBGYYYYYYYYYYYYYBK..",
    "........KGGGGGGGGGGGGGBBK..",
    "........KGGGGGGGGGGGGGBBK..",
    "........KBBBBBBBBBBBBBBBK..",
    "........KBBBBBBBBBBBBBBBK..",
    ".........KBBBBBBBBBBBBBBK..",
    ".........KBBBBBBBKKKKKKK...",
    "..........KKKKKKK.........."
  ] };
  const frameGold = { x: -2, y: 1, rows: [
    ".....................KKKK....",
    "..............KKKKKKKGGGGK...",
    ".......KKKKKKKGGGGGGGYYYYGK..",
    "...KKKKGGGGGGGYYYYYYYGGGYGHK.",
    "..KGGGGYYYYYYYGGGGGGGHHGYGHK.",
    ".KGYYYYGGGGGGGHHHHHHHHHGYGHK.",
    "KHGYGGGHHHHHHHHHHHHHHKHGYGHK.",
    "KHGYGHHHHHHHHHKKKKKKKKHGYGHK.",
    "KHGYGHHKKKKKKK.......KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHGYGHK.",
    "KHGYGHK..............KHHGYGK.",
    "KHGYGHK...............KHGYGHK",
    "KHGYGHK...............KHGYGHK",
    "KHHGYGK...............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK..............KHGYGHK",
    ".KHGYGHK.......KKKKKKKGGGYGHK",
    ".KHGYGHKKKKKKKKGGGGGGGYYYYGHK",
    ".KHGYGHKGGGGGGGYYYYYYYGGGGHHK",
    ".KHGYGGGYYYYYYYGGGGGGGHHHHHK.",
    ".KHGYYYYGGGGGGGHHHHHHHHHHHK..",
    ".KHHGGGGHHHHHHHHHHHHHHKKKK...",
    "..KHHHHHHHHHHHHKKKKKKK.......",
    "...KHHHHKKKKKKK..............",
    "....KKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const pick=pulse(t,35,40,59,67),hop=Math.round(7*Math.sin(Math.PI*pulse(t,38,47,48,57)));
    const seek=pulse(t,2,12,16,25),left=pulse(t,24,34,60,71);
    const x=Math.round(19*seek-18*left);
    if(pick)stretch(frameGold,11,18,pick,pick);
    paint(jewel,0,-hop);
    paint(coin);
    paint(berry,-1);
    paint(finger,x-1,2+Math.round(Math.sin(t*Math.PI/9)*2)-Math.round(3*pick));
    if(pick>.75)star(3,6,3+Math.round(Math.sin(t*Math.PI/4)),"Y");
    return canvas;
  };
})();
return lootchoice_iso;
},
function(){
const wordwrap_iso = (() => {
  // 折り返して表示　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    b: "#2a56ae", a: "#202e63", o: "#ff6b22", d: "#64ceff",
    n: "#bcf4ff"
  };
  const panel = { x: -4, y: -18, rows: [
    "...........................................KK.......",
    ".........................................KKDDKKK....",
    "......................................KKKDDDDDDBKK..",
    "....................................KKDDDDDDDBBBBBK.",
    "..................................KKDDDDDDBBBSSSBBBK",
    "................................KKDDDDDDBBAAASSSSSBK",
    ".............................KKKDDDDDDBBAASSSaSSSSBK",
    "...........................KKDDDDDDDBBAASSaaaaaaSSBK",
    ".........................KKDDDDDDBBBAASSaaaaaaaaSSBK",
    ".......................KKDDDDDDBBAAASSaaaabbbaaaSSBK",
    ".....................KKDDDDDDBBAASSSaaaabbaaaaaaSSBK",
    "..................KKKDDDDDDBBAASSaaaaabbaaaaaaaaSSBK",
    "................KKDDDDDDDBBAASSaaaaabbaaaaaaaaaaSSBK",
    "..............KKDDDDDDBBBAASSaaaabbbaaaaaaaaaaaaSSBK",
    "............KKDDDDDDBBAAASSaaaabbaaaaaaaaaaaaaaaSSBK",
    ".........KKKDDDDDDBBAASSSaaaabbaaaaaaaaaaaaaaaaaSSBK",
    ".......KKDDDDDDDBBAASSaaaaabbaaaaaaaaaaaaaaaaaaaSSBK",
    ".....KKDDDDDDBBBAASSaaaaabbaaaaaannnaaaaaaaaaaaaSSBK",
    "....KDDDDDDBBAAASSaaaabbbaaaaaannnnnaaaaaaaaaaaaSSBK",
    "...KDDDDDBBAASSSaaaabbaaaaaaannnndddaaaaaaaaaaaaSSBK",
    "..KDDDDDBSASSaaaaabbaaaaaaannnndddddaaaaaaaaaaaaSSBK",
    "..KDDDDBBASaaaaabbaaaaaaannnnddddbbbaaaaaaaaaaaaSSBK",
    ".KDDDDDSSSaaabbbaaaaaannnnnddddbbbbbaaaaaaaaaaaaSSBK",
    "KDDDDDBSAaaabaaaaaaannnnnddddbbbbaaaaaaaaanaaaaaSSBK",
    "KDDDDBSASaabaaaaaannnndddddbbbbaaaaaaaaannnaaaaaSSBK",
    "KDDDDBSSaaaaaaaannnndddddbbbbaaaaaaaaannnndaaaaaSSBK",
    "KDDDDBSSaabaannnnnddddbbbbbaaaaaaaaannnndddaaaaaSSBK",
    "KDDDDBSSaabannnnddddbbbbbaaaaaaaannnnnddddbaaaaaSSBK",
    "KDDDDBSSaabandddddbbbbaaaaaaaaannnnnddddbbbaaaaaSSBK",
    "KDDDDBSSaabaddddbbbbaaaaaaaaannnndddddbbbbaaaaaaSSBK",
    "KDDDDBSSaabadbbbbbaaaaaaaaannnndddddbbbbaaaaaaaaSSBK",
    "KDDDDBSSaababbbbaaaaaaaaannnnddddbbbbbaaaaaaaaaaSSBK",
    "KDDDDBSSaababaaaaaaaaannnnnddddbbbbbaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabaaaaaaaaannnnnddddbbbbaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabaaaaaaannnndddddbbbbaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabaaaaannnndddddbbbbaaaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabaannnnnddddbbbbbaaaaaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabannnnddddbbbbbaaaaaaaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabandddddbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabaddddbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSBK",
    "KDDDDBSSaabadbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaSSBBK",
    "KDDDDBSSaababbbbaaaaaaaaanaaaaaaaaaaaaaaaaaaaaaSSBBK",
    "KDDDDBSSaababaaaaaaaaannnnaaaaaaaaaaaaaaaaaaaaSSBBK.",
    "KDDDDBSSaabaaaaaaaaannnnndaaaaaaaaaaaaaaaaaaaSSBBK..",
    "KDDDDBSSaabaaaaaaannnnddddaaaaaaaaaaaaaaaaSSSSSBBK..",
    "KDDDDBSSaabaaaaannnndddddbaaaaaaaaaaaaaaSSSSSBBBK...",
    "KDDDDBSSaabaannnnnddddbbbbaaaaaaaaaaaaSSSSBBBBBK....",
    "KDDDDBSSaabannnnddddbbbbbaaaaaaaaaaaSSSSBBBBBKK.....",
    "KDDDDBSSaabandddddbbbbaaaaaaaaaaaSSSSSBBBBKKK.......",
    "KDDDDBSSaabaddddbbbbaaaaaaaaaaaSSSSSBBBBKK..........",
    "KDDDDBSSaabadbbbbbaaaaaaaaaaaSSSSBBBBBKK............",
    "KDDDDBSSaababbbbaaaaaaaaaaaSSSSBBBBBKK..............",
    "KDDDDBSSaababaaaaaaaaaaaaSSSSBBBBKKK................",
    "KDDDDBSSaabaaaaaaaaaaaSSSSSBBBBKK...................",
    "KDDDDBSSaabaaaaaaaaaSSSSSBBBBKK.....................",
    "KDDDDBSSaaaaaaaaaaSSSSBBBBBKK.......................",
    "KDDDDBSSaaaaaaaaSSSSBBBBBKK.........................",
    "KDDDDBSSaaaaaSSSSSBBBBKKK...........................",
    "KDDDDBSSSSaSSSSSBBBBKK..............................",
    "KDDDDBSSSSSSSBBBBBKK................................",
    "KDDDDBBBSSSBBBBBKK..................................",
    ".KDDDBBBBBBBBKKK....................................",
    "..KKDDBBBBBKK.......................................",
    "....KKDDBKK.........................................",
    "......KKK..........................................."
  ] };
  const tip = { x: -2, y: -13, rows: [
    "............K.",
    "...........KHK",
    "..........KHHK",
    ".........KHoHK",
    ".........KooHK",
    "........KHYoHK",
    ".......KHYYoHK",
    "......KHoYYoHK",
    "......KoYYYoHK",
    ".....KHYYYYoHK",
    "....KHoYYYYoHK",
    "...KHoYYYYYoHK",
    "..KHoYYYYYYoHK",
    "..KHYYYYYoooHK",
    ".KHoYYYoooooHK",
    "KHoYGGooooooHK",
    ".KKHooGGGoooHK",
    "...KKHHooGGoHK",
    ".....KKHHHooHK",
    ".......KKHHHHK",
    ".........KKHHK",
    "...........KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 26, 1, 1);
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
    const t = frame % 60;
    const phase=(t+25)%60,bend=pulse(phase,7,23,31,39),insert=pulse(phase,30,39,49,58);
    paint(panel);
    const depth=x=>Math.floor(-.45*x),over=Math.round(13*(1-Math.max(bend,insert)));
    if(over>0){
      const u=40+over;
      stroke(37,25+depth(37),u,25+depth(u),6,"b");
      stroke(37,25+depth(37),u,25+depth(u),4,"d");
      stroke(37,24+depth(37),u,24+depth(u),2,"n");
    }
    if(bend>0){
      const height=Math.round(10*Math.min(1,bend*2)),left=Math.round(37*Math.max(0,2*bend-1));
      const x=50-left;
      for(const [c,w] of [["H",7],["o",5],["G",3]]){
        stroke(39,25+depth(39),50,25+depth(50),w,c);
        stroke(50,25+depth(50),50,25+depth(50)+height,w,c);
        stroke(50,25+depth(50)+height,x,25+depth(x)+height,w,c);
      }
      if(left>6)paint(tip,x-5,25+depth(x)+height);
    }
    if(insert){
      const x=Math.round(8+16*insert);
      stroke(x,35+depth(x),x+13,35+depth(x+13),5,"d");
      stroke(8,35+depth(8),x,35+depth(x),5,"n");
    }
    return canvas;
  };
})();
return wordwrap_iso;
}
]);
