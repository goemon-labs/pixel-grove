window.pixelBatch("1131-iso",[
function(){
const spinach_iso = (() => {
  // ほうれん草　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", R: "#df5366", M: "#972648", P: "#ffadb1",
    V: "#0f3f33", N: "#136539", U: "#2b9d36", L: "#87d344"
  };
  const west = { x: -4, y: 4, rows: [
    ".........KKKKKKKKK............",
    ".......KKNNNNNNNNNKK..........",
    ".....KKUUUUUUUNNNNNNK.........",
    "....KUUUUUUUUUUUNNNNNK........",
    "....KUUUUUUUUUUUUNNNNNK.......",
    "...KUUUUUULLUUUUUUNNNNNK......",
    "..KNUUUULLLUUUUUUUNNNNNNK.....",
    ".KNUUUUULUVLUUUUUUUNNNNNNK....",
    ".KNUUUULUUULUUUUUUUNNNNNNVK...",
    ".KNUUUULUUUVLUUUUUUUNNNNNVK...",
    "KNNUUULUUUUUVLUUUUUUNNNNNNVK..",
    "KNNUUUUUUUUUULUUUUUUNNNNNNVK..",
    "KNNUUUUUUUUUUULUUUUUNNNNNNVVK.",
    "KNNUNUUUUUUUUULUUUUUNNNNNNVVK.",
    "KNNNUNNUUUUUUUULUUUUNNNNNNVVK.",
    ".KNNUUUNNUUUUUULUUUUNNNNNNVVVK",
    ".KNNNUUUUNNNNNNNVUUUNNNNNNVVVK",
    ".KNNNUUUUUUUUUUULUUUUNNNNNNVVK",
    "..KNNUUUUUUUUUUULUUUUNNNNNNVVK",
    "..KVNUUUUUUUUUUULVUUUUNNNNNVVK",
    "..KVNNUUUNNNNUUUULUUUUNNNNNVVK",
    "...KNNUUUUUUUNNNNLUUUUNNNNNVVK",
    "...KVNNUUUUUUUUUULVUUUNNNNVVVK",
    "....KNNNUUUUUUUUUULUUNNNNNVVVK",
    "....KNNNNUUUUUUUUULUNNNNNNVVK.",
    ".....KNNNNNUUUUUUUUVNNNNNVVVK.",
    "......KNNNNNNNNNNNNVNNNNVVVK..",
    ".......KNNNNNNNNNNNNVNNVVVVK..",
    "........KVNNNNNNNNNNVVVVVVK...",
    ".........KVVNNNNNNNVVVVVVK....",
    "..........KKVVVVVVVVVVVVK.....",
    "............KKVVVVVVVVVK......",
    "..............KKKVULUNVK......",
    "................KVULUNNVK.....",
    ".................KUULNNVK.....",
    ".................KVULUNNVK....",
    ".................KVUULNNVK....",
    "..................KVULUNNK....",
    "..................KVUULNNK....",
    "...................KVULUNNK...",
    "...................KVUULNNK...",
    "....................KVULUNNK..",
    "....................KVUUUNNK..",
    ".....................KVUNNVK..",
    ".....................KVVNVVK..",
    "......................KVVVK...",
    ".......................KKK...."
  ] };
  const east = { x: 21, y: 3, rows: [
    ".................KKKKKKKKKKKKK......",
    "...............KKNNNUUUUUUUUUNK.....",
    "..............KNNNUUUUUUUUUUUUNK....",
    ".............KNNNUUUUUUUUUUUUUUNK...",
    "............KNNNUUUUUUUUUUUUUUUUVK..",
    "...........KNNNUUUUUUULLLUUUUUUUNVK.",
    "..........KNNNUUUUULLLUUUUUUUUUUUVK.",
    "..........KNNUUUUULUUUUUUUUUUUUUUVVK",
    ".........KNNUUUUULUUUUUUUUVUUUUUUNVK",
    "........KNNNUUNLLUUUUUUUUVUUUUUUUNVK",
    "........KNNUUUNUUUUUUUUULVUUUUNNUNVK",
    ".......KNNNUULNUUUUUUUULVUUUNNNNUNVK",
    ".......KNNNUULNUUUUUUULVUUNNNNNNUNVK",
    ".......KNNUULUNUUUUUUULVNNNNNNNNUNVK",
    ".......KNNUULUNUUUUUULVNNNNNNNNNNVVK",
    "......KNNNUULUNUUUUULVNNNNNNNNNNNVVK",
    "......KNNNULUUNUUUULNVNNNNNNNVNNNVVK",
    "......KNNNULUUNUUULNVNNNNNNVVNNNNVVK",
    "......KNNNLUUUNUULNVVVVVVVVNNNNNNVK.",
    "......KNNNLUUUUNNLVNNNNNNNNNNNNNNVK.",
    "......KNNNUUUUUULVNNNNNNNNNNNNNNNK..",
    ".......KNNNUUUULVNNNNNNNNNNNNNNNVK..",
    ".......KNNNUUNLNNNNNNNNNNNNNNNNVK...",
    ".......KNNNNNVLNNNNNNNNNNNNNNNVK....",
    "........KNNNVLNNNNNNNNNNNNNNNVVK....",
    "........KNNVLNNNNNNNNNNNNNNNVVK.....",
    ".........KNLNNNNNNNNNNNNNNVVVK......",
    "..........KLNNNNNNNNNNNNVVVVK.......",
    ".........KLUVNNNNNNNNNVVVVKK........",
    "........KLUUUVVVVVVVVVVVKK..........",
    ".......KLUUUNNVVVVVVVKKK............",
    "......KVLUUNNVVVKKKKK...............",
    "......KLUUNNVVVK....................",
    ".....KVUUUNNVVK.....................",
    "....KVUUUNNVVK......................",
    "...KVUUUNNVVK.......................",
    "..KVUUUNNVVVK.......................",
    "..KUUUNNVVVK........................",
    ".KVUUUNNVVK.........................",
    "KVUUUNNVVK..........................",
    "KUUUNNVVK...........................",
    "KVUNNVVVK...........................",
    "KVVNVVVK............................",
    "KVVVVVK.............................",
    ".KKKKK.............................."
  ] };
  const north = { x: 11, y: -3, rows: [
    "............KKKKKKKK.........",
    "..........KKVVNNNNNNKK.......",
    "........KKVVNNNNNNNNNNK......",
    ".......KVVNNNUUULUUUNNNK.....",
    "......KVVNNUUULLLLUUUNNNK....",
    ".....KVVNNUULLLLLLUUUUUNNK...",
    "....KVVNNUULLLLLLVUUUUUUNNK..",
    "...KVVNUUULLLLLLLVUUUUUUUNK..",
    "...KVVUUUULLLLLLVLUUUUUUUNNK.",
    "..KVVUUUULLLLLLLVUUUUUUUUUNK.",
    "..KVVUUULLLLLLLLVUUUUUUUUUNNK",
    ".KVVUUUULLLLLLLLVUUUUUUUUUNNK",
    ".KVUUUULLLLLLLLVUUUUUUUNUUUNK",
    ".KVUUUULLLLLLLLVUUUUUUNUUUUNK",
    "KVUUUUUNLLLLLLUVUUUUUUNUUUNNK",
    "KVUUUUULNLLLLUUUUUUUUNUUUNNNK",
    "KVUUUUULNLLUUUVUUUUUNUUNNNNNK",
    "KVUUUUUULNUUUUVUUUNNUUNNNUNNK",
    "KVUUUUUUUUNNUUVUUNUUUNNNUNNNK",
    "KVVUUUUUUUUUNNVUNUUUUNNUNNNNK",
    "KVVUUNUUUUUUUUUUUUUUNNNUNNNNK",
    "KVVUUUNUUUUUUUUUUUUUNNUNNNNVK",
    "KVVUUUUNNUUUUUUUUUUNNUNNNNNVK",
    "KVVUUUUUUNUUUUUUUUNNUNNVNNNK.",
    "KVVNUUUUUUNNUVUUUUUUNNVNNNVK.",
    ".KVVNUUUUUUUNNUUUUNNNVNNNNVK.",
    ".KVVNNUUUUUUUVUUUNNVVNNNNVK..",
    ".KVVVNNUUUUUUVUUVVVNNNNNNVK..",
    "..KVVNNNUUUUUVUNNNNNNNNNVK...",
    "..KVVVNNNUUNNUNNNNNNNNNVVK...",
    "...KVVVNNNNNNUNNNNNNNNVVK....",
    "...KVVVVNNNNNUNNNNNNNVVK.....",
    "....KVVVVNNNVLNNNNNVVVK......",
    ".....KVVVVVNVLNNNVVVVK.......",
    "......KKVVVVVLVVVVVKK........",
    "........KKVVVLVVVKK..........",
    "..........KVLLNNK............",
    ".........KLLLNNVK............",
    ".........KLLLNNVK............",
    ".........KLLLNNK.............",
    ".........KLLLNNK.............",
    ".........KLLLNNK.............",
    ".........KLLLNNK.............",
    ".........KLLLNNK.............",
    "........KLLLNNVK.............",
    "........KLLLNNVK.............",
    "........KLLLNNK..............",
    "........KLLLNNK..............",
    "........KVLNNVK..............",
    "........KVVNVVK..............",
    ".........KVVVK...............",
    "..........KKK................"
  ] };
  const front = { x: 20, y: 20, rows: [
    "................KKKKKKKKK.......",
    "..............KKUUUUUUUUUKK.....",
    "............KKUUUUUUUUUUUUUK....",
    "...........KUUUUUUUUUUUUUUUUK...",
    "..........KUUUUUUUUUUUUUUUNNNK..",
    "........KKUUUUUUUUUUUUNNNNNUNNK.",
    ".......KVUUUUUUUUUUUNNNNNNUUUNK.",
    "......KVNNNUUUUUNUUNNNNNNNUUNNNK",
    ".....KVVNNNNNNNUUNNNNNNNNUUUNNNK",
    ".....KVUUNNUUUUNNNNLNNNNUUUUUNNK",
    "....KVVUUUUNNNNNNLLNNNNUUUUUNNNK",
    "....KVVUUNNNNNNNLNNNNUUUUUUUNNNK",
    "...KVVUUUUNNNNLLNUUUUUUUUUUNNNNK",
    "...KVVNUUUNNLLUUUUUUUUUUUUNNNNVK",
    "...KVVNUUUULUUUUUUUUUUUUNNNNNNVK",
    "...KVVNUUULUUUUUUUUUUUUNVVNNNNK.",
    "...KVVNNULUUUUUUUUUUVVVVNNNNNVK.",
    "...KVVNNLNUVVVVVVVVVNNNNNNNNVK..",
    "...KVVVNLNNNNNNNNNNNNNNNNNNVVK..",
    "...KVVVLNNNNNNNNNNNNNNNNNNVVK...",
    "...KNVLVNNNNNNNNNNNNNNNNNVVK....",
    "..KNLLVVVNNNNNNNNNNNNNNVVKK.....",
    ".KNLLLUVVVVNNNNNNNNNNVVVK.......",
    "KNLLLUUNVVVVVVVVVVVVVVKK........",
    "KLLLUUNNNKKVVVVVVVVKKK..........",
    "KNLUUNNNK..KKKKKKKK.............",
    "KNNUNNNK........................",
    "KNNNNNK.........................",
    ".KKKKK.........................."
  ] };
  const base = { x: 15, y: 36, rows: [
    "....N......N....",
    "..NNNN....LNN...",
    "NNLNNNN..NLNNN..",
    "NNLNNNN.NNLNNUN.",
    "NNULNNNNULNUUUN.",
    "KNULUUNUULUUUUNK",
    "KNNULUUUULUUUUNK",
    "KNNULUUUULUUUUNK",
    "KNNUULUULUUUUMK.",
    ".KMMULUULUUUMMK.",
    ".KMRRMMULURRRMK.",
    ".KNRRPRRRRRRRMK.",
    "..KMRPRRRRRRMMK.",
    "..KMRRPRRRRRMK..",
    "..KMRRPRRRRRMK..",
    "...KMRPRRRRRMK..",
    "...KMRRPPRRMMK..",
    "...KMMRRRRRMMK..",
    "....KMRRRRMMK...",
    "....KMMRMMMMK...",
    ".....KMMMMMK....",
    "......KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 64;
    const phase=t*Math.PI/32;
    [west,east,north,front].forEach((leaf,i)=>{
      const angle=.085*Math.sin(phase-i*.58);
      bend(leaf,(j,y)=>(39-y)*angle,i===0?-3:i===3?0:-2);
    });
    paint(base);
    return canvas;
  };
})();
return spinach_iso;
},
function(){
const chili_iso = (() => {
  // 唐辛子　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201b2a", W: "#fffefd", R: "#ff3022", E: "#c61427",
    M: "#931433", P: "#ff8370", V: "#12482e", N: "#18733a",
    U: "#39ad32", L: "#91df38", I: "#ffdf9e"
  };
  const pod = { x: 6, y: 7, rows: [
    ".............KKKK....................................",
    "...........KKMMMMKKKK................................",
    ".........KKMMMEEEEMMMKK..............................",
    "........KMMMEEEERRRREEMKK............................",
    ".......KMMMERRRPPPRRRREEMK...........................",
    "......KMMMERRRPPPPPPPPRREMK..........................",
    ".....KMMEERRRRPPPPPPPPPRRRMK.........................",
    "....KMMEERRRRPPPPPPPPPPPPRREK........................",
    "...KMMEERRRRPPPPPPPPPPPPPPRREK.......................",
    "..KMMMEERRRPPPPEPPPPPPPPPPPREK.......................",
    ".KMMMEERRRRPPPEPPPPPPPPPPPPPREK......................",
    ".KMMEERRRRPPPEPPPPPPPPPPPPPPREMK.....................",
    ".KMEERRRRRRRERRRRRRRRPPPPPPPPREK.....................",
    "KMMERRRRRRRRERRRRRRRRRRPPPPPPREMK....................",
    "KMEEERRRRRRRERRRRRRRRRRRRPPPPPRMK....................",
    "KMEEERRRRRRERRRRRRRRRRRRRRPPPPREMK...................",
    "KMMEEERRRRRERRRRRRRRRRRRRRPPPPRRMK...................",
    "KMMEEERRRRRRRRRRRRRRRRRRRRRPPPRREMK..................",
    ".KMMEEEPRRRRRRRRRRRRRRRRRRRRPPRREMK..................",
    ".KMMEEERPRRRRRRRRRRRRRRRRRRRPPRREMK..................",
    ".KMMMEEERPRRRRRRRRRRRRRRRRRRRPRREMK..................",
    "..KMMEEERRPPRRRRRRRRRRRRRRRRRRRRREMK.................",
    "...KMMEEERRRPPPPRRRRRRRRRRRRRRRRREMK.................",
    "...KMMEEEEERRRRRPPRRRRRRRRRRRRRRREMK.................",
    "....KMMEEEEEEEERRRPRRRRRRRRRRRRRREMK.................",
    ".....KMMMEEEEEEEEERPPRRRRRRRRRRRREEMK................",
    "......KKMMMEEEEEEEEERPRRRRRRRRRRREEMK................",
    "........KKMMMEEEEEEEERRRRRRRRRRRREEMK................",
    "..........KKMMMMEEEEEERRRRRRRRPRRREMMK...............",
    "............KKMMMMEEEEEERRRRRRRPRREEMK...............",
    "..............KKMMMMEEEEERRRRRRPRRREMMK..............",
    "................KKMMMMEEEERRRRRRPRREEMK..............",
    "..................KMMMMEEEERRRRRPRRREMMK.............",
    "...................KKMMMEEERRRRRRPRREEMK.............",
    ".....................KMMEEEERRRRRPRRREMMK............",
    "......................KMMEEEERRRRRPRRREMK............",
    ".......................KMMEEEERRRRRPPREMMK...........",
    "........................KMMEEEEERRRRRPREMMK..........",
    ".........................KMMMEEEERRRRRRREMMK.........",
    "..........................KMMMEEEEERRRRRREEMKK.......",
    "...........................KMMMMEEEEERRRRRREMMKK.....",
    "............................KKMMMMEEEEEERRRREMMMKK...",
    "..............................KKMMMMEEEEEEEEEEEMMMKK.",
    "................................KKMMMMMEEEEEEEEEEMMMK",
    "..................................KKKKMMMMMMMMMMMMKK.",
    "......................................KKKKKKKKKKKK..."
  ] };
  const stem = { x: -1, y: -2, rows: [
    ".....KKK....................",
    "..KKKVVVKKK.................",
    ".KVVNNUUVVVKK...............",
    ".KLLLUULUUNVVK..............",
    "KLLLLLUULLUUVVK.............",
    "KVLLLNNUUULLUUVK............",
    ".KKVVVVNNUUULLUVK...........",
    "...KKKVVVNNUULUNVK..........",
    "......KKVVVNUULUVK..........",
    "........KVVNNULUVVK.........",
    ".........KVVNULUNVK.........",
    ".........KVVNUUUNVVKK.......",
    "..........KVNNUUNVVVVKKKK...",
    "..........KVVNUUNNNVVVVVVK..",
    "..........KVVNLLLLUUUNNVVV..",
    ".........KVVLLUUUUUNNNNNNVV.",
    "........KVVNNUUUUNNVVVNNNNV.",
    "........KVNNNUUNNNNNVVVVVVVV",
    ".......KVVNNUUNNNNNNVV......",
    "......KVVNNNUNNNNNNNNV......",
    "......KVVNNNNNNNVVVNNVV.....",
    "......KVVNNVNNNNVVVVVVV.....",
    "......KVNNVVVNNVV..VVVV.....",
    "......KVNVVVVNNV.....VV.....",
    "......KVVVKVVNVV............",
    "......KVKK.KVVV.............",
    ".......K...KVV..............",
    "...........KV...............",
    "............K..............."
  ] };
  const glint = { x: 24, y: 13, rows: [
    "III......",
    "IWWI.....",
    "..WWW....",
    "....WW...",
    ".....W...",
    "......I..",
    ".......I.",
    "........I",
    "........I"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const snap=Math.sin(t*Math.PI/3)*pulse(t,0,5,9,21);
    bend(pod,(j,row)=>Math.max(0,row-23)*snap*.13);
    paint(stem);
    const trail=pulse(t,10,24,24.5,40);
    paint(glint,Math.round(3*trail),Math.round(4*trail));
    if(t>=23&&t<33)line("P",33,28+t-23,34,28+t-23);
    return canvas;
  };
})();
return chili_iso;
},
function(){
const coconut_iso = (() => {
  // ココナッツ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", S: "#a396ac", A: "#c3bacd", C: "#ede7f2",
    W: "#fffefb", O: "#c36b32", H: "#703422", T: "#e99147",
    F: "#ffe6a9", I: "#ffc779", J: "#9c4926"
  };
  const shell = { x: -3, y: -6, rows: [
    "..........................KKKKKKKKKKK..........................",
    ".....................KKKKKHHHHHHHHHHHKKKKK.....................",
    ".................KKKKHHHJJJJJJJJJJJJJJJHHHKKKK.................",
    "...............KKHHHJJJJOOOOOOOOOOOOOOOJJJJHHHKK...............",
    ".............KKHHJJOOOOOCCCCWWWWWWWCCCCOOOOOJJHHKK.............",
    "...........KKHJJJOOOCCWWWWWWWWWWWWWWWWWWWCCOOOJJJHKK...........",
    "..........KHJJOOOCCWWWWWWWWWWWWWWWWWWWWWWWWWCCOOOJJHK..........",
    "........KKHJOOOCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCOOOJHKK........",
    ".......KHJJOOCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCOOJJHK.......",
    "......KHJOOOCWWWWWWWWWWWSSSSSSSSSSSSSSSWWWWWWWWWWWCOOOJHK......",
    ".....KHJOOCCWWWWWWWWWSSSSSSSSSSSSSSSSSSSSSWWWWWWWWWCCOOJHK.....",
    "....KHJOOCCWWWWWWWWSSSSSSSSSSSSSSSSSSSSSSSSSWWWWWWWWCCOOJHK....",
    "...KHJOOCCWWWWWWWSSSSSSSSAAAAAAAAAAAAASSSSSSSSWWWWWWWCCOOJHK...",
    "...KJJOCCWWWWWWWSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSWWWWWWWCCOJJK...",
    "..KHJOICWWWWWWWSSSSAAAAAAAAAAAAAAAAAAAAAAAAASSSSWWWWWWWCIOJHK..",
    "..KJOOCCWWWWWWSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSWWWWWWCCOOJK..",
    ".KHJOICWWWWWWSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSWWWWWWCIOJHK.",
    ".KJOOCCWWWWWSSAAAAAAAAAAAAAACCCCCCCAAAAAAAAAAAAAASSWWWWWCCOOJK.",
    ".KJOOCWWWWWWSAAAAAAAAAACCCCCCCCCCCCCCCCCAAAAAAAAAASWWWWWWCOOJK.",
    "KHJOICWWWWWWSAAAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAASWWWWWWCIOJHK",
    "KHJOICWWWWWWAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAWWWWWWCIOJHK",
    "KHJOICWWWWWWAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAWWWWWWCIOJHK",
    "KHJOICWWWWWWAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAWWWWWWCIOJHK",
    "KHJOICCWWWWWAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAWWWWWCCIOJHK",
    ".KJOOICWWWWWAACCCCCCCCCCCWWWWWWWWWWWWWCCCCCCCCCCCAAWWWWWCIOOJHK",
    ".KJOOICCWWWWWCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCWWWWWCCIOOJK.",
    ".KHJOIICWWWWWCCCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCWWWWWCIIOJHK.",
    ".KJJOOICCWWWWCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCWWWWCCIOOJHK.",
    ".KJHJOIICCWWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCWWWWCCIIOJHHK.",
    ".KJHJJIIICCWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCWWWCCIIOJJHHK.",
    ".KJJHJOIIICCWWWCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCWWWCCIIOOJHHHK.",
    ".KJJOHJOIIIICWWWCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCWWWCIIIOOJHHHHK.",
    ".KJJJOHJOOIIICCWWWCCCCCCCWWWWWWWWWWWWWCCCCCCCWWWCCIIIOOJHHHHHK.",
    "..KJJHOHJOOIIIICWWWWCCCCCCCCCCCCCCCCCCCCCCCWWWWCIIIOOOJOHHHHK..",
    "..KJJOHOHJJOOIIIICCWWWWCCCCCCCCCCCCCCCCCWWWWCCIIIIOOJOOHHJHHK..",
    "..KJJJOHOHHJOOOIIIIICCWWWWWWCCCCCCCWWWWWWCCIIIIIOOOOOHHHJHHHK..",
    "...KJJOOHOHHJJOOOFFIIIIICCCCWWWWWWWCCCCIIIIIIIOOOJOHHHHJHHHHK..",
    "...KHJJOOHHTOHJJJOOFFFFIIIIIIIIIIIIIIIIIIIIOOOJJJHHHHHJHHHHK...",
    "....KJJHOTHHTOOHHJJOOOOFFFFFFIIIIIIIIFFFOOOOJJHHHHHHHHHHHHK....",
    "....KHJJHOTHOOOOHHTTJJJJOOOOOFFFFFFFFOOJJJJHHHHHHHHHJHHHHHK....",
    ".....KHJJHOTHOOOOHHOTTTHJJJJJJJJJJJJJJJHHHJJHHHHHHHJHHHHHK.....",
    ".....KHJJJHJTTOOOOHHOHOOOOHHHHHHHHHHHJJJJJJJHHJHHHJHHHHHHK.....",
    "......KHJJJHHTTOOOOHHOHOOOJJJJJJJJJJJJJJJJJJJJHHHJHHHHHHK......",
    ".......KHJJJHHTTTOOOOHOHOJOJJJJJJJJJJJJJJJJJHHHJJHHHHHHK.......",
    "........KHHJJHHTTHJTOOHJHJJOJJOJJJJJJJJJJJJJHHJHHHHHHHK........",
    "........KHHHJJHHJTHJTJJHHOJJJJJOOJJJJJJJJJJHHJHHHHHHHHK........",
    ".........KHHHJJHJJTHJTJJHHHJJJJJJOOJJJJJJJJHHHHHHHHHHK.........",
    "..........KKHHHJHJJJHJTJJHJHHJJJJJJOOOJJJJHHJHHHHHHKK..........",
    "............KHHHHJJJJHJTJJHJOJJJJJJJJJJJJJHJHHHHHHK............",
    ".............KHHHHHJJJHJTJJJHJOJJJJJJJJJHHJHHHHHHK.............",
    "..............KKHHHHHHJJJJJJJHJOJJJJJJHHHJHHHHHKK..............",
    "................KKHHHHHHHHHJJJHJOJJHJHHHJHHHHKK................",
    "..................KKHHHHHHHHHHHHHOHJHHHHHHHKK..................",
    "....................KKKHHHHHHHHHHHOHHHHHKKK....................",
    ".......................KKKKHHHHHHHHHKKKK.......................",
    "...........................KKKKKKKKK..........................."
  ] };
  const gleam = { x: 14, y: 9, rows: [
    "..........WWW...WWW",
    ".......WWWW........",
    "....WWWW...........",
    "..WWW..............",
    "WW................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 18, 1, 1);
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
    const rock=Math.sin(t*Math.PI/30);
    const shift=x=>Math.round((x-28)*.09*rock);
    const height=shell.rows.length;
    for(let i=0;i<shell.rows[0].length;i++){
      const x=shell.x+i;
      const offset=shift(x);
      for(let j=0;j<height;j++){
        const c=shell.rows[j][i];
        if(c!==".")dot(x,shell.y+j+offset,c);
      }
    }
    paint(gleam,Math.round(4*rock),-Math.round(rock));
    return canvas;
  };
})();
return coconut_iso;
},
function(){
const mango_iso = (() => {
  // マンゴー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", R: "#f13422", E: "#bb162b",
    P: "#ff7962", G: "#ffd132", Y: "#ffeb72", O: "#d76622",
    H: "#792e22", N: "#237942", U: "#4db349", T: "#ff9128",
    F: "#fff3bc", I: "#ffd18b", J: "#ae4621"
  };
  const fruit = { x: 1, y: -3, rows: [
    "........................KKKK...........................",
    ".......................KHUUUK..........................",
    ".......................KUUUUUK.........................",
    "......................KHNUUUHK.........................",
    "......................KHNUNNHHK........................",
    "......................KHHUNNNHK........................",
    ".......................KHNUNNHK........................",
    ".......................KHNUNNHHK.......................",
    "................KKKKKKKKHNUNNHHKKKK....................",
    "..............KKEEEEEEEEHHNUNNHEEEEKKK.................",
    "............KKRRRRRRRRRREHNUNNHHERRRRRKK...............",
    "..........KKRRRRRRRRRRREEHNNNNHHEERRRRRRKK.............",
    ".........KRRRRRRRRRRRREEHHHHHHHHHEERRRRRRRKK...........",
    "........KRRRRRRRRRRRRPPEEHHHHHHHEERRRRRRRRRRK..........",
    ".......KEERPPPPPPPPPPPPPEEEHHHEEERRRRRRRRRREOK.........",
    "......KEEERPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRREOK........",
    ".....KEEERPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREOK.......",
    "....KEEERRPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRREEOK......",
    "...KEEEERRPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRREEOK.....",
    "...KEEERRPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRREEOOK....",
    "..KEEEERPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRREEOJK...",
    "..KEEERPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRREEOOK...",
    ".KEEEERPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRTTTTTEEEOJK..",
    ".KEEEEPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRTTTTTTTOOOK..",
    ".KEEEEPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRTTTTTTTOOOJK.",
    "KJEEEPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRTTTTTTTOOOJK.",
    "KEEEEPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRTTRTTTTTTTTOTTTOOJK.",
    "KEEEEPPPPPPPPPPPPPPPPPRRRRRRRRRRRTTTTTTTTTTTTTOOOOOOOJK",
    "KEEEEPPPPPPPPPPPPPPPPRRRRRRRRRTTTTTTTTTTTTTTTTOOOOOOOJK",
    "KEEEEPPPPPPPPPPPPPPPRRRRRRRRTTTTTTTTTTTTTTTTTTOOOOOOOJK",
    "KEEEEPPPPPPPPPPPPPRRRRRRRRTTTTTTTTTGIIIIIIIGGGTOOOOOOJK",
    "KEEEERPPPPPPPPPPRRRRRRRRTTTTTTTTGGGGGGGGGGGIGGTTTOOOOJK",
    "KEEEERRRPPPPPRRRRRRRRRRTTTTTTTGGGGGGGGGGGGGGITTTTOOOOJK",
    "KEEEERRRRRRRRRRRRTRRRTTTTPTTGGGGGGGGGGGGGGGGYTTTOOOOJJK",
    "KJEEERRRRRRRRRRRRRRRTRTTTTGGGGGGGGGGGGGGGGGYGTTTOOOOJJK",
    "KJEEERRRRRRRRRRRRRRTTTTTGTGGGGGGGGGGGGGGGGGYTTTTOOOOJJK",
    "KJEEERRRRRRRRRRRRTTTTTTGGGGGGGGGGGGGGGGGGGYGTTTOOOOOJK.",
    ".KEEERRRRRRRRRRRTTTTTGGGGGGGGGGGGGGGGGGGYYGTTTTOOOOJJK.",
    ".KEEERRRRRRRRRTTTTTTGGGGGGGGGGGGGGGGGYYYGGGTTTOOOOOJJK.",
    ".KJERRRRRRRRRTTTTTTGGGGGGGGGGGGGGYYYYGGGGGTTTTOOOOJJK..",
    ".KTTTRRRRRRTTTTTTGGGGGGGGGGGGGGYYGGGGGGGGTTTTOOOOJJJK..",
    ".KTTTRRRRTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNOJJK...",
    ".KTTTRRTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGTTTGNNNOJJK....",
    ".KTTTTTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNNJJJK....",
    ".KOTTTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNNJJJK.....",
    ".KOTTTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNNJJJK......",
    ".KOTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNOJJJK.......",
    "..KOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNOJJJK........",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNOJJJK.........",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNNJJJKK..........",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNOJJJK............",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGGGTTTNNNNJJJKK.............",
    "..KOTGGGGTGGGGGGGGGGGGGGGGGGTTTNNNNOJJJK...............",
    "...KTGGGGGTGGGGGGGGGGGGGGGGTTTNNNNJJJKK................",
    "...KTGGGGGGTTGGGGGGGGGGGGGTTNNNNJJJKK..................",
    "...KOTGGGGGGGTTTGGGGGGGGTTTNNNJJJKK....................",
    "....KTGGGGGGGGGGTTTGGGTTTNNNJJJKK......................",
    "....KOTGGGGGGGGGGGGGGTTNNNJJJKK........................",
    ".....KOOOOOOOOOOOOOOOOOOOOKKK..........................",
    "......KJJJJJJJJJJJJJJJJKKK.............................",
    ".......KKKJJJJJJJJKKKKK................................",
    "..........KKKKKKKK....................................."
  ] };
  const glint = { x: 7, y: 13, rows: [
    "...........III.",
    ".........IIIIII",
    ".......IIWWWWII",
    "......IWWWWWWI.",
    ".....IWWWWWWWI.",
    "....IWWWWWWWI..",
    "...IWWWWWWWI...",
    "...IWWWWWWI....",
    "..IIWWWWII.....",
    "..IIIIII.......",
    ".IIIII.........",
    "IWWI...........",
    "IWWI...........",
    "WWI............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const roll=Math.sin(t*Math.PI/24);
    paint(fruit);
    paint(glint,Math.round(roll*2),Math.round((1-Math.cos(t*Math.PI/24))*2));
    const sparkle=pulse(t,15,20,21,26);
    if(sparkle){
      const d=Math.round(2*sparkle);
      line("F",26-d,39,26+d,39);
      line("F",26,39-d,26,39+d);
    }
    return canvas;
  };
})();
return mango_iso;
},
function(){
const chestnut_iso = (() => {
  // 栗　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", O: "#bc501b", H: "#652321",
    T: "#e79244", I: "#ffc773", J: "#913017"
  };
  const nut = { x: -3, y: -2, rows: [
    "............................K................................",
    "...........................KHKK..............................",
    "...........................KHHHK.............................",
    "..........................KHHJHHK............................",
    "..........................KHHJJHK............................",
    "..........................KHHJJHHK...........................",
    ".........................KHHJJJJHHK..........................",
    ".........................KHHJJJJJHK..........................",
    "........................KHHJOJJJJHHKK........................",
    ".......................KHHJOOJJJJJHHHKK......................",
    "......................KHHJOOJJJJJJJJHHHKK....................",
    ".....................KHHJOOIJJJJJJJJJJHHHKK..................",
    "....................KHHJOOIOOJTJJJJJJJJJHHHKK................",
    "..................KKHHJOIIOOOTTJJJJJJJJJJHHHHKK..............",
    "................KKHHJOOIOOOOOTOTJJJJJJJJJJJHHHHK.............",
    "...............KHHJJOTITOOOOTOOTOJJJJJJJJJJJJHHHK............",
    ".............KKHHJOOTITOOOOOTOOOTOJJJJJJJJJJJJJHHK...........",
    "...........KKHHJOOOTITTOOOOTOOOOTOOJJJJJJJJJJJJJHHK..........",
    "..........KHHJJOOTIITTOOOOOTOOOOOOOOJJJJJJJJJJJJJHHKK........",
    ".........KHHJJOOTITTTTOOOOTOOOOOJOOOJJJHJJJJOJJJJJHHHK.......",
    "........KHHJJOOTITTTTOOOOOTOJOOOJOOOOJJHJJJJJOJJJJJHHHK......",
    ".......KHHJJOOTTTTTTTOOOTTOOJOOOOJOOOJJJHJJJJOJJJJJJHHHK.....",
    "......KHHJOOTTTTTTTTTTOOTOOOJOOOOJOOOJJJHJJJJJOJJJJJHHHHK....",
    "......KHJOOTTTTTTTTTTTOTOOOOJOOOOJOOOOJJJHJJJJJOJJJJJHHHK....",
    ".....KHJOOTTTTTTTTTTTOOTOOOOJOOOOOJOOOJJJHJJJJJOJJJJJJHHHK...",
    "....KHJOOOTTTTTTTTTTTOTOOOOOJOOOOOJOOOJJJJHJJJJJOJJJOJJHHK...",
    "...KHHJOOTTTTTTTTTTTOOTOOOOOJOOOOOJOOOJJJJHJJJJJOJJJOJJJHHK..",
    "...KHJOOOTTTTTTTTTTTOTOOOOOOJOOOOOOJOOOJJJHJJJJJOJJJJOJJHHK..",
    "..KHHJOOOTTTTTTTTTTOOTOOOOOJOOOOOOOJOOOJJJHJJJJJJOJJJOJJHHHK.",
    "..KHJOOOTTTTTTTTTTTOTOOOOOOJOOOOOOOJOOOJJJHJJJJJJOJJJOJHJHHK.",
    "..KHJOOOTTTTTTTTTTOOTOOOOOOJOOOOOOOJOOOJJJJHJJJJJOJJJOJHJHHHK",
    "..KHOOOTTTTTTTTTTTOTOOOOOOJOOOOOOOOJOOOJJJJHJJJJJOJJJJOHJHHHK",
    ".KHJOOOTTTTTTTTTTOOTOOOOOOJOOOOOOOOJOOOJJJJHJJJJJJOJJJOJHHHHK",
    ".KHOOOOOOTTTTTTTTTTOOOOOOOJOOOOOOOOJOOJJJJJHJJJJJJOJJJOJHJHHK",
    "KHJOOOOOOOOOOTTTTOOHHHHHHHHHHHHHHHHHOOJJJJJHJJJJJJOJJJOJHJHHK",
    "KHJJOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJJOJJHJHHK",
    "KHHJJHHHHOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJOJHJJHHK",
    "KHHHJJOOHHHIIIIHTTTHHHHHHTTTTTTTHHHHHHHHHHHHHHHHJJJJJJHHJHHHK",
    "KHHHJJJIIIIIIIIIIIIITTTTTHHHHHHHTTTTTOOOHHHHHHHHHHJHHHJHJHHHK",
    "KHHHHIIIIIIIIIIIIIIIIIIIIITOIITTIIIIIITTOOOOHHHHHHHHJJJHHHHHK",
    "KHHHHHHOTTIIIIIIIIIIIIIIIIIIIOIOIIIIIIIIIIIOOOOHHHHHHJHJHHHHK",
    "KHHHHHOITITTTTTTTIIIIIIIIIIIIOIIIIIIIIIIIIIIIIOOOHHHHHHHHHHHK",
    "KHHHHOTTTTITTTTTTTTTIIIIIIIIIIIOIIOIIIIIIIIITTOOOOOHHHHHHHHHK",
    ".KHHOTTTTOTTOIIITTTTTTTIIIIIIIIIIIIIIIIITTTTTTTOOOOOHHHHHHHK.",
    ".KHOOTTTTTTTTTTTIIITTTTTTTTTTTTTTTTITTITTTTTTTTOOOOOOHHHHHHK.",
    ".KHOOTTTTTTTTOTTOTTTTTTTTTTTTTTTTTTTTITTTTTTTTTTOOOOOOHHHHK..",
    ".KHOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOTTTTTTTTOOOOOOHHHHK..",
    "..KOOOTTTTTTTTTTTITTTTTTTTTTTTTTTTTTTTTOTTOTTTTTOOOOOOHHHK...",
    "...KOOOTTTTTTTTTTOITTTITTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHHK....",
    "....KOOOOTTTTTTTTTTTOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOHHHK....",
    ".....KOOOOTTTTTTTTTTTTOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOHHHK.....",
    "......KHOOOOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOHHHK......",
    ".......KKHOOOOOOTTTTTTTOTTTTOTTTTTTTTTTTTOOOOOOOOOHHKK.......",
    ".........KKHHOOOOOOOTTTTTTITTTTTTTTTTOOOOOOOOOOHHHHK.........",
    "...........KKKHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHKKK..........",
    "..............KKKHHHHHOOOOOOOOOOOOOOOOOHHHHHHKKK.............",
    ".................KKKHHHHHHHHHHHHHHHHHHHHHKKKK................",
    "....................KKKKKKHHHHHHHHHKKKKKK....................",
    "..........................KKKKKKKKK.........................."
  ] };
  const reflection = { x: 5, y: 16, rows: [
    "............WWI.",
    "..........WWWWII",
    "........IWWWWWII",
    ".......IWWWWWWII",
    "......IWWWWWWWI.",
    ".....IWWWWWWWII.",
    ".....WWWWWWWII..",
    "....IWWWWWWIII..",
    "....IWWWWWIII...",
    "...IIWWWWIII....",
    "...IIWWIIII.....",
    ".IIIIIIII.......",
    "IWWWIII.........",
    "IWWWI...........",
    "IIIII...........",
    ".III............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 56;
    const sway=Math.sin(t*Math.PI/28);
    const lean=(j,y)=>(44-y)*.068*sway;
    bend(nut,lean);
    bend(reflection,(j,y)=>lean(j,y)-sway*3,Math.round(1-Math.cos(t*Math.PI/28)));
    return canvas;
  };
})();
return chestnut_iso;
},
function(){
const peanut_iso = (() => {
  // 落花生　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", O: "#da8e40", H: "#824321", T: "#f6b95a",
    F: "#fff2bd", I: "#ffdb8b", J: "#b26428"
  };
  const hull = { x: -3, y: -3, rows: [
    "..........................................KKKKK..............",
    "......................................KKKKOOOOOKKK...........",
    "....................................KKOOOOOOOOOOOOKK.........",
    "..................................KKOOOOOOTTTOOTTTTOKK.......",
    ".................................KOOOOOOOOOTOOTTTTTTTHK......",
    "................................KOOOOOOOTIIOOOOOOTTTTTHK.....",
    "...............................KOOOOIITTTTIOOITTTTOOOOOHK....",
    "..............................KOOOIOITTTTTIOOITTTTTTOOOHHK...",
    ".............................KOOOTIOITTTTTIOTITTTTTOOTTTHHK..",
    ".............................KOOTTOOITTTTTIOIITTTTTOTTTTTHK..",
    "............................KOOOTIOOITFFFIIOIIIITTTOTTTOJOHK.",
    "...........................KOOOTTIOFFFTOOOOOOOOOOTOTTTTOJJHK.",
    "...........................KOOTIIIFOOOOOOTIOIITOOOOOTTTTJJHK.",
    "..........................KOOOOOOFOOIIIIIITOIIIITTOOOOOJJJHHK",
    "..........................KOOOIIFIOOITTTTIOOITTTTOOTTTTOJJHHK",
    ".........................KOOOITFTIOOITTTTIOOTTTTTOTTTOOOJJHHK",
    "........................KOOOOITTTIOOITTTTIOITTTTTOTTTOOOJJHHK",
    ".......................KOOOIOITTTIOOITTTTIOITTTTTOTTOOOOJHHHK",
    ".....................KKOOOTIOIIIIIOOITTTTIOITTTTTOTOOOOOJHJHK",
    "..................KKKOOOOOOOOOOOOOOIIITTIOOTTTTTTOTOOOOJHHJHK",
    "..............KKKKOOOOOIITTTOTTIIIOOOOTIIOTTTTTTTOTTTJJJHJHHK",
    "...........KKKOOOOOOOIOTTTTOOTTTTIOIIOOOOOTTTTTTTOOJJJJJHJHK.",
    ".........KKOOOOOOOTTTOTTTTTOTTTTTTOITITOOOOOOOOOOOJOOOJJJHHK.",
    "........KOOOOOOIIIIIIOIIIIIOITTTIOITTTTTOOOOOOOOTJOOOJJHJHHK.",
    "......KKOOOOOOOOOOOOOOOOOOOOOIIIIOITTTTTOTTTTTTOTJOOJJHJHHK..",
    ".....KOOOOOTIOITTTTTIOITTIIOIOOOIOTTTTTTOTTOOOOOOJOJJJJJHHK..",
    "....KOOOOTTIOOITTTTTIOITTTIOIIIOOOTTTTTOOTOOOOOOOJJJJJJHHK...",
    "....KOOOTTIIOTITTTTTIOITTTIOITTTOTOOOTTOOTOOOOOOJJJJJJHHK....",
    "...KOOOTTTIOOIITFFTTIOITTTIOTTTTOTTTTOOOJTOOOOOJJJJJJHHHK....",
    "..KOOOIIITOOOFFFOOTIIOIITTIOTTTTOTTTTTTTTTTTTTJJJJJHHHHK.....",
    "..KOOOOOOOOOFOOOOOOOOOOOIIIOTTTTOTTTOJJJJJJJJJJJJJHHHKK......",
    ".KOOOIIIIITFOITTTIIIIOOOOOOOTTTTOJJJJOJJJJJJJJJHHHHHK........",
    ".KOOTTTTTIFOTITTTTTIOOIITOOOOOOJJJJJJJJJJJJJHHHHHHKK.........",
    ".KOOTTTTTFOOIITTTTTIOITTTTOTTTTTJOOOJJHJJHHHHHHKKK...........",
    "KOOOTTTTTIOOITTTTTTIOITTTTOTTTOTJOOJJJJHHHHKKKK..............",
    "KOOOTTTTTIOOITTTTTIOOTTIITOTTOOOJJJJJHHHKKK..................",
    "KOTOTIIOOOOOIIITTTIOIIITTTOTOOOOJJJJHHKK.....................",
    "KOTTOOOOOOOOFFFIIITITTTTTTOTOOOOJJJHHK.......................",
    "KOTOOTTIIIOFIOOOOTIOTTTTTTOJTOOJHJHHK........................",
    "KOOTOTTTTOOFTIIOOOOOTTTTTTJJJJJJJHHK.........................",
    "KOTTOTTTTOFTTTTTTOOOOOOOOOJJOJJJHHK..........................",
    "KOTTOTTTTOTTTTTTTOOTTTTTTTOJOJJJHHK..........................",
    ".KTTOTTTTOTTTTTTOOTTTOOOOOOJJJJHHK...........................",
    ".KTTOTTTTOTTTTTTOOTTOOOOOOOJJJJHHK...........................",
    ".KHTOTTTTOTTTTTTOOTOOOOOOOJJJJHHK............................",
    "..KHOOOOOOOTTTTOOTTOOOOOOJJHJHHK.............................",
    "..KHHTTTOTOOOOOJJJJOOOOJJJJJHHHK.............................",
    "...KHHOTJTOTTTTJJJJJJJJJJJJHHHK..............................",
    "....KHOJOOOOOOOJOOOJJJJJJJHHHK...............................",
    ".....KHJJJJJJJJJJJJJJHJJJHHHK................................",
    "......KHHHHHJJHHJHHHJJJHHHHK.................................",
    ".......KKJJHHHHHJJJJHHHHHKK..................................",
    ".........KKHHHHHHHHHHHHKK....................................",
    "...........KKKHHHHHKKKK......................................",
    "..............KKKKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 17, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const roll=pulse(t,3,8,9,14)-.8*pulse(t,14,19,20,26);
    const lift=Math.round(2*Math.abs(roll));
    each(hull,(x,y,c)=>{
      dot(x+Math.round(1.5*roll),y+Math.round((x-27)*.09*roll)-lift,c);
    });
    return canvas;
  };
})();
return peanut_iso;
},
function(){
const friedegg_iso = (() => {
  // 目玉焼き　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", A: "#c7b6b7", C: "#eee5dc", W: "#fffef8",
    G: "#ffbe06", Y: "#ffe138", O: "#e37413", H: "#792e22",
    T: "#ff9621", F: "#fff3bc", I: "#ffd18b", J: "#b04d18"
  };
  const white = { x: -3, y: 0, rows: [
    "..............................KKKKKKKKKKKKKKK....................",
    ".........................KKKKKTCCCCCCCCCCCCCTKKK.................",
    "......................KKKCCCCCCCWWWWWWWWWWIICCCTKK...............",
    "...................KKKCCCCWWWWWWWWWWWWWWWWWWIIICCTK..............",
    ".................KKTCCCWWWWWWWWWWWWWWWWWWWWWWWWIICTK.............",
    "................KTCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWICAK............",
    ".............KKKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCTK...........",
    "...........KKCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCKKK.........",
    ".........KKCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCTK........",
    "........KTCCWIIIIIWWWWWWWWWWWWCCCCCWWWWWWWWWWWWWWWWWWWCCCKK......",
    ".......KTCWWIWWWWWWWWWWWWCCCCCCAAAAACCCCWWWWWWWWWWWWWWWWCCTK.....",
    ".......KCCIIWWWWWWWWWWWCCCCAAAAAAAAAAAAACCWWWWWWWWWWWWWWWCCTK....",
    "......KACIWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWWWWCCK....",
    "......KACWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWWWCTK...",
    ".....KTCCWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWWCAK...",
    ".....KTACWWWWWCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWCCTK..",
    ".....KTACWWWWWCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWCCTK..",
    ".....KOACCWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWCCTK..",
    ".....KOACCWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWCATK..",
    "....KKCCWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWCATK..",
    "...KTCCWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWCCAOK..",
    "...KCCWWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWCCATOK..",
    "..KACWWWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWCCOJK..",
    ".KTCWWIWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWWCCK...",
    ".KACWWCWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWWWCAK..",
    "KTCCWWTWWWWWWWCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWWWWWWWWWWCTK.",
    "KTCCWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWCAK.",
    "KTCCWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWCAK.",
    "KTACWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWOAOK",
    "KTACWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWCCWWWCWWOAOK",
    "KOAACWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWCCWWWIIWOAAOK",
    "KOTACCWWWWWWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWOCATJK",
    "KJOAACCWWCIWCCWWWWCCCAAAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWWOCAAOK.",
    ".KOOACWWWWCWCWWWWWWCCCAAAAAAAAAAAAAAAAAAAAAAACWWWWWWWWWWCCAAAOOK.",
    ".KJOACCWWWWTWWWCWWWWWCCCAAAAAAAAAAAAAAAAAAACWCCCCCCCCCCCAAAAOOJK.",
    "..KOAACCWWWWWWWWCCWWWWWCCCCAAAAAAAAAAAAACCWWWCAAAAAAAAAAAATOOJK..",
    "..KJOAAACCCCCCCWWWCCWWWWWCCCCCCAAAAACCCCWWWWCAAAAAAAAAAATOOOJK...",
    "...KOOAAAAAAAAACCWWWCCWWWWWWWWCCCCCWWWWWWWCCAATOOOOTOOOOOOJJK....",
    "...KJOOTTAAAAAAACCCWWWCCCWWWWWWWWWWWWWWWCCCAATOJOOOOOOOJJJKK.....",
    "....KJOOOOOOOOTAAACCCCWWWCCCCWWWWWWWWCCCCAAATOJKJJJJJJJKKK.......",
    ".....KJJJOOOOOOOTAAAAACCCCCCCCCCCCCCCAAAAATOOJK.KKKKKKK..........",
    "......KKKJJJJJJOOOTAAAWWWWAAAAAAAWWWWAAATOOOJK...................",
    ".........KKKKKKJJOOOOTAAAAWWWWWWWAAAATOOOOJJK....................",
    "...............KKJJOOOOOOOOTTTTTOOOOOOOOJJJK.....................",
    ".................KKJJJJJOOOOOOOOOOOJJJJJJKK......................",
    "...................KKKKKJJJJJJJJJJJJJJKKK........................",
    "........................KKKKKKKKKKKKKK..........................."
  ] };
  const yolk = { x: 14, y: 6, rows: [
    "........YYYYYYYYYG.............",
    ".....YYYYYYYYYYYYYYYG..........",
    "....YYYYYYYYYYYYYYYYYGG........",
    "..YYYYYYYFFFYYFFYYYYYYYGG......",
    "..YYYYYWWWWWFYYYYYYYYYYGGG.....",
    ".YYYYFWWWWWWFFGGGGGGGYYYGGG....",
    "YYYYYWWWWWWWFGGGGGGGGGGYYGGG...",
    "YYYYFWWWWWWFFGGGGGGGGGGGGGGGO..",
    "YYYYFWWWWWFFGGGGGGGGGGGGGGGGGH.",
    "YYYFFFFFFFFFGGGGGGGGGGGGGGGGGO.",
    "YYYYFFFFFFGGGGGGGGGGGGGGGGGGGOH",
    "GYFFFFFFGGGGGGGGGGGGGGGGGGGGGOJ",
    "GGFFFGGGGGGGGGGGGGGGGGGGGGGGGOO",
    "GGFFFGGGGGGGGGGGGGGGGGGGGGGGGOO",
    "GGGGYGGGGGGGGGGGGGGGGGGGGGGGGOO",
    "JGGGGYGGGGGGGGGGGGGGGGGGGGGGOOJ",
    "JGGGGGGGGGGGGGGGGGGGGGGGGGGGOOJ",
    "JTGGGGGGGGGGGGGGGGGGGGGGYIGTOOJ",
    "HJTGGGGGGGGGGGGGGGGGGGGYIGTOOJH",
    ".JOTGGGGGGGGGGGGGGGGGYYIGTOOOJ.",
    ".HJOTTGGGGGGGGGGGGGYYIITTOOOJH.",
    "..JJOTTTGGGGGGGGGYYIITTTOOOJJ..",
    "...JJOOTTTTGGGGGGIITTTOOOOJJ...",
    "....JJJOOTTTTTTTTTTTOOOOJJJ....",
    ".....HJJJOOOOOOOOOOOOOJJJH.....",
    "......HJJJJJOOOOOOOJJJJJH......",
    "........HHJJJJJJJJJJJHH........",
    "............HHHHHHH............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 40;
    const jiggle=Math.sin(t*Math.PI/4)*pulse(t,1,4,6,23);
    paint(white);
    stretch(yolk,29,33,1+jiggle*.1,1-jiggle*.12,Math.round(jiggle),0);
    return canvas;
  };
})();
return friedegg_iso;
},
function(){
const sausage_iso = (() => {
  // ソーセージ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", W: "#fffefb", R: "#d94020", E: "#ac2a1b",
    M: "#7e1933", P: "#ff8550", O: "#d76622", H: "#571b20",
    T: "#ff9260", F: "#fff3bc", I: "#ffd18b", J: "#881e1a"
  };
  const casing = { x: -2, y: -1, rows: [
    "........................KKKKKKKKKKKK............................",
    "....................KKKKRRRRRRRRRRRRKKK.........................",
    "..................KKRRRPPPPPPPPPRRRRRRRKKK......................",
    "................KKRRPPPPPPPPPPPPPPPRRRRRREKK....................",
    "..............KKRRPPPPPPPPPPPPPPPPPPPRRRRRREK...................",
    ".............KRRPPPPPPPPPPHHPPPPPPPPPPPRRRRRRKK.................",
    "...........KKRPPPPPPPPPPPPPJHHPPPPPPPPHHRRRRRREK................",
    "..........KRRPPHHPPPPPPPPTTHJHHPPPPPPPPJHHRRRRREKK..............",
    ".........KRRPPPPJHHPPPPPPPTTHJJHPPPPPTTHJHHRRRRREEK.............",
    "........KRPPPPTTHJHHPPPPPPPIHHHJHPPPPPTTHJJHRRRRREEK............",
    ".......KRPPPPPPTTHJJHPPPPPPPIHHHJHPPPPPIHHHJHRRRRRREK...........",
    "......KRPPPPPPPPIHHHJHPPPPPPPIHHHJHPPPPPIHHHJHRRRRREEK..........",
    ".....KRPPPPPPPPPPIHHHJHPPPPPPTIHHHJHPPPPPIHHHJHRRRRREEK.........",
    "....KRPPPPPPPPPPPPIHHHJHPRRRRRTIHHJHHPPPPTIHHHJHRRRRREEK........",
    "...KRPPPPPPPPPPPPPTIHHHJHRRRRRRTTHHJHPPPPPTIHHJHHRRRRREEK.......",
    "...KRPPPPPPPPPPPPPPTIHHJHHRRRRRRTTHHJHRPPPPTTHHJHRRRRRREK.......",
    "..KRRPPPPPPPPPPPPPPRTTHHJHRRRRRRRTTHHHRRRPPPTTHHJHRRRRRREK......",
    "..KRPPPPPPPPPPPPPPRRRTTHHJHRRRRRRRTTHHHRRRPPPTTHHHRRRRRREEK.....",
    ".KRRRPPPPPPPPPPPPRRRRRTTHHHEEEERRRRTTHHRRRRPPPTTHHHRRRRRREEK....",
    ".KRRRPPPPPPPPPPPRRRRRRRTTHHHEEEEERRRPPRRRRRRPPPTTHHRRRRRRREK....",
    ".KRRRPPPPPPPPPPRRRRRRREETTHHEEEEEERRRRPPRRRRRPPPPTRRRRRRRREEK...",
    ".KRRRRPPPPPPPPRRRRRRREEEEETEJJEEEEERRRRRPPRRRPPPPPTRRRRRRREEK...",
    ".KRRRRRRPPPRRRRRRRRREEEEEJJJJJJJEEEERRRRRRPRRRPPPPTRRRRRRREEJK..",
    ".KERRRRRRRRRRRRRRRREEEEEJJJHHHHJJEEEERRRRRRPRRRPPPPIIRRRRREEJK..",
    ".KEERRRRRRRRRRRRRREEEEEJJHHHKKKKJJEEEERRRRRRPRRPPPPIIRRRREEEJK..",
    "..KERRRRRRRRRRRRREEEEEJJHHKK....KHJEEEERRRRRRRRRPPRTRRRRREEEJK..",
    "..KEEERRRRRRRRREEEEEEJJHHK.......KKJEEEERRRRRRRRRRRRRRRREEEEJK..",
    ".KMMEEEEERRREEEEEEEEJJHHK..........KJEEERRRRRRRRRRRRRRREEEEJHK..",
    ".KRRJEEEEOOEEEEEEEEJJHHK............KJEEERRRRRRRRRRRRREEEEEJHK..",
    ".KMPPJEEEEEOOEEEOOJJHHK..............KEEEERRRRRRRRRRREEEEEJHMKK.",
    "KMMRRRJJJEEEEOOOJJHHHK................KEEERRRRRRRRREEEEEEJJHMMMK",
    "KMMMRRRRJJJJJJJJHHHKK.................KJEEEEERRREEEEEEEEJJHMMMMK",
    "KMMMRRRRRRHHHHHHHKK....................KJEEEEEEEEEEEEEEJJHHRRMMK",
    ".KMMMRRRRMMMMKKKK.......................KJEEEEEEEEEEEJJJHHOOOMMK",
    "..KMMRRRMMMKK............................KJJJEEEEEJJJJHHHRRRRMMK",
    "...KMMRMMMK...............................KKJJJJJJJJHHHRJRRRMMK.",
    "....KMMMMK..................................KKHHHHHHHMMMJRRRMK..",
    ".....KMKK.....................................KKKKKKKMMMRRRMMK..",
    "......K..............................................KMMMRMMK...",
    "......................................................KMMMMK....",
    ".......................................................KKMK.....",
    ".........................................................K......"
  ] };
  const gloss = { x: 6, y: 14, rows: [
    "...FF",
    "..WWF",
    ".WWW.",
    "IWW..",
    "II...",
    "I...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 22, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const puff=pulse(t,2,11,13,26)+.55*pulse(t,27,33,34,44);
    function arc(layer,offset){
      each(layer,(u,y,c)=>{
        const x=u+offset;
        const bow=Math.max(0,1-((x-29)/24)**2);
        dot(x,y-Math.round(bow*puff*3),c);
      });
    }
    arc(casing,0);
    arc(gloss,Math.round(2*puff));
    return canvas;
  };
})();
return sausage_iso;
},
function(){
const salmonfillet_iso = (() => {
  // 鮭の切り身　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", R: "#ff6243",
    E: "#e6442b", P: "#ff9163", F: "#fff4da", I: "#ffd2a8",
    J: "#bb3429"
  };
  const fillet = { x: -3, y: -2, rows: [
    "................KKKKK...........................................",
    "..............KKJJJJJKKKKK......................................",
    "............KKJJJEEEEJJJJJKK....................................",
    "..........KKJJEEEEEEEEEEEJJJKKK.................................",
    ".........KJJEEERRPIPPRRRREEEEJJKK...............................",
    "........KJJEERRPIIFIPPIPPPPREEEJJKKKK...........................",
    ".......KJJEERPIIFFFPIIFIPPPPPPRREEJJJKKKK.......................",
    "......KJEEEPPIFFFIIIFFIPPPPPPIPPPRREJJJJJKKKKK..................",
    ".....KJEERPPIFFIPIFFIIPPPPPIIFIPPPPPPRREJJJJJJKKKK..............",
    "....KJEERPPPFFIPPIFIPPPPPIIFFIPPPPPPPPIPPRREEEJJJJKK............",
    "...KJJERRPFFFIPPIFIPRRRRIFFIIPPPPPPPIIFIPPPPPPREEEJJKKK.........",
    "...KJEERPFIFIPPPIFIRRRRRIFIRPPPPPPIIFFIPPPPPPPIPPPREJJJKK.......",
    "..KJJERRPIFIPPRRIFIRRRRIFIRRRRRRPIFFIIPPPPPPIIFIPPPPREJJJKK.....",
    "..KJEERPPIFIPRRRIFIRRRRIFIRRRRRRIFIIRRRPPPIIFFIPPPPPPIPEEJJK....",
    ".KJJERPPIFIRRRRIFIRRRRIFIRRRRRRRIFIRRRRRRIFFIIPPPPPIIFIPPEEJKK..",
    ".KJERRPIFIPRRRRIFIRRRRIFIRRRRRRIFIRRRRRRIFIIRRRRRIIFFIPPPPIEEJK.",
    "KJJERPPIFIRRRRRIFIRRRRIFIRRRRRRIFIRRRRRRIFIRRRRRIFFIIPPPIIFIEJJK",
    "KJERRPPPFIIRRRRIFIRRRIFIRRRRRRIFIRRRRRRIFIRRRRRRIFIRRRIIFFIPREJK",
    "KJERPPPPIIIRRRIFIRRRRIFIRRRRRIFIRRRRRRIFIRRRRRRIFIRRRIFFIIRRRRJK",
    "KJERRPPPPIIIRRIFIRRRIFIRRRRRRIFIRRRRRRIFIRRRRRRIFIRRRIFIRRRRREJK",
    "KJJERRRPRIIIRRIFIRRRIFIRRRRRIFIRRRRRRIFIRRRRRRIFIRRRRIFIIRRREJJK",
    "KJJERRRRRRIIIRRFIIRRIFIRRRRRIFIRRRRRRIFIRRRRRRIFIRRRRRFIIIRJJJDK",
    "KJJERRRPRRIIIRRIIIRRRFIIRRRRRFIIRRRRRRFIIRRRRRRFIIRRRPIIIRJJJDCK",
    "KDJEERRRPPRIIIRIIIRRRIIIRRRRRIIIRRRRRRIIIRRRRRRIIIIPPRRIEJJDDCBK",
    "KBDJEEERRRPIIIRRIIIRRIIIRRRRRRIIIRRRRRRIIIRRRRRPIIIIEEEJJJDCCBBK",
    "KBBDJJEERRRPIRRRIIIRRRIIIRRRRRIIIRRRRRRRIIIPPPPRREEEEJJJDDCBBBDK",
    "KDBBDJJEERRRRPRRIIIRRRIIIRRRRRRIIIRRRRRPPIIIREEEEJJJJDDDCCBBBDDK",
    "KDDBBDDJEEERRRPPIIIRRRRIIIRRRRRIIIRPPPPRRREEEEJJJJDDDCCCBBBDDBDK",
    "KDDBBBBDJJEEERRRPIIIRRRIIIRRRRRPIIIRRREEEEEJJJJDDDCCCSBBBBDDBDDK",
    "KDDDBBBSDDJJEEERRIIIIPRRIIIIIIIRRIREEEEJJJJJDDDCCCSSSBBBBBDDDDDK",
    "KDDDDBBBSADDJJEEERIRRIIIIIIRRRREEEEEJJJJJDDDCCCSSSSBBBBBDDDDDDDK",
    "KDDDDDBBBSAADDJJJEERRRRRREEEEEEEEJJJJJDDDCCCASSBBSBBBBBDDDDDDDK.",
    "KDDDDDDBBBAAACDDJJJEEEEEEEEEEJJJJJDDDDCCCAAASSSSBBBBBDDDDDDDDK..",
    ".KDDDDDDBSBSAACCDDDJJJJJJJJJJJJDDDCCCCAAAASSBBSBBBBBDDDDDDDKK...",
    "..KDDDDDBSSSSAAACCCDDDDDDDDDDDDCCCAAAABAASSSSSBBDBDDDDDDDDK.....",
    "...KDDDDDBSSSSAAAAACCCCCCCCCCCCCAAAAAAASSBBSBBBBBDDDDDDDKK......",
    "....KDDDDBDBSBSSAAAAAAACCCCCCCCAAAABAASSSSSBBDBDDDDDDKKK........",
    ".....KKDDBBBSSSSBAABAAAAAAAABBAAAAASSSDDSBBBBBDDDDKKK...........",
    ".......KDDBBBBSSSSSAAAAAABBAAAAABASSSSSSBBDBDDDKKK..............",
    "........KKDDBDBSSSSSAABBAAAAAAASSSSDDSBBBDDDKKK.................",
    "..........KKDDDBDDSDDSSSSSSSSDSSSSSSBBDDDKKK....................",
    "............KKDDBBBSSSSSSSDSSSSSDDDDDDKKK.......................",
    "..............KKDDDSSSSDSSSSSSSDDDKKKK..........................",
    "................KKKDDDDDDDDDDDDKKK..............................",
    "...................KKKKKKKKKKKK................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const t = frame % 48;
    paint(fillet);
    const sweep=t*2-3;
    each(fillet,(x,y,c)=>{
      const d=x+Math.round(y/2)-sweep;
      if(d>=0&&d<=4&&"BSAC".includes(c))dot(x,y,d<3?"W":"C");
    });
    const glint=pulse(t,23,27,28,33);
    if(glint){
      const n=Math.round(2*glint);
      line("W",38-n,11,38+n,11);
      line("W",38,11-n,38,11+n);
    }
    return canvas;
  };
})();
return salmonfillet_iso;
},
function(){
const drumstick_iso = (() => {
  // 骨付き肉　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2e1525", S: "#8b7383", A: "#b3a0a8", C: "#eae1d6",
    W: "#fffefb", G: "#ffa52a", O: "#d34a14", H: "#6f211c",
    T: "#f97017", F: "#fff3bc", I: "#ffd576", J: "#9e2b16"
  };
  const roast = { x: -4, y: -2, rows: [
    "........................................KKKKKKK.................",
    "....................................KKKKJJJJJJJKKK..............",
    "..................................KKJJOOOOOOOOOOJJKKK...........",
    "................................KKJTTTTTTTTTTTOOOOJJHKK.........",
    "...............................KTTTTTTTGGGTTTTTTOOOOJJHK........",
    ".............................KKTTTGGGGGGGGGGGGTTTTOOOOJHK.......",
    "............................KTTTGGGGGGGGGGGGGGGGTTTOOOOJJK......",
    "...........................KTTGGGGGGGGGGIGGGGGGGGTTTOOOOJJK.....",
    "..........................KTTGGGGGGIIIIIIIIIGGGGGGTTTOOOOJHK....",
    ".........................KTTGGGGGIIIIIIIIIIIIIGGGGTTTTOOOJJHK...",
    ".........................KTGGGGIIIIIIIIIIIIIIIGGGGGTTTTOOOJJHK..",
    "........................KTGGGGIIIIIIIIIIIIIIIIGGGGGTTTTTOOJJHK..",
    "........................KTGGGIIIIIIIIIIIIIIIIIGGGGGTTTTTOOOJJHK.",
    ".......................KTGGGIIIIIIIIIIIIIIGGIIGGGGGTTTTTTOOJJHK.",
    ".......................KTGGIIIIIIIIIIIIGGGGIIIGGGGGTTTTTTOOOJJHK",
    ".......................KGGGIIIIIIIIIIGGGGGIIIGGGGGGTGTTTTOOOJJHK",
    "......................KOGGGIIIIIIIGGGGGGGGIIGGGGGGTTTGTTTOOOJJHK",
    "......................KTGGGIIIIGGGGGGGGGGIIGGGGGGGTTTTGTTTOOJJHK",
    "......................KTGGGIIGGGGGGGGGGGIIGGGGGGGTTTTTGTTTOOOJHK",
    "......................KTGGGIIGGGGGGGGGGIGGGGGGGGGTTTTTTGTTOOOJJK",
    "......................KTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTGTTOOOJJK",
    ".....................KOTTGGGGGGGGGGGGGGGGGGTGGGTTTTTTTTGTTOOOJJK",
    ".....................KOOTGGGGGGGGGGGGGGGGGGGGGOTTTTTTTTGTOOOJJHK",
    ".....................KOOTTGGGGGGGGGGGGGGGGGOGTOTTTTTTTIITOOOJJHK",
    "....................KHOOTTTGGGGGGGGGGGGGGGGTOTTGTTTTTTIITOOOJJHK",
    "....................KHHOTTGGGGGGGGGGGGGGGTTTTTTTTTTTTTIITOOOJJHK",
    "...................KHHJOTTGGTTTTTGGGTTTTTOTTTTTTTTTTTTTTOOOOJJHK",
    "...................KHHJTTGGTTTTTTTTTTTTTOTTTTTTTTTTTTTTTOOOJJHHK",
    "...................KHJJTTGTTTIITTTTTTTTOTTTTTTTTTTTTTTTOOOOJJHHK",
    "..................KHHJTTTTTIITTTTTTTTTOTTTTTTTTTTTTTTTTOOOJJJHK.",
    "..................KHJJTTTTITTTTTTTTTTOTTTTTTTTTGTTTTTTOOOJJJHHK.",
    ".................KHJJJTTTITTTTTTTTTTOTTTTTTTTTTTTOTTTOOOJJJHHK..",
    ".................KHJJTTTTITTTTTTTTTOTTTTTTTTTTTTOTTTOOOJOJJHHK..",
    "................KHJJJTTTITTTTTTTTTTTTTTTTTTTTTTTTTOOOOJOJJHHK...",
    "................KHJJTTTITTTTTTTTTTTTTTTTTTTTTTTTTOJJJJOJJHHK....",
    "...............KHJJJTTTTTTTTTTOOOOOTTTTTTTTTTTOOOJOOOOJJHHHK....",
    "...............KHJJTTTTTTTTTOOOTOOOOOOOOOOOOOOOJJOOOOJJHHHK.....",
    "..............KKJJJTTTTTTTTOOOOGOOOOOOOOOOOOOOJOOOOOJJHHHK......",
    ".............KWWKJJOTTTTTTOOOOOOOOOOOOOOOOOOJJOOOOJJJHHHK.......",
    "............KWWWKHJJGTTTTOOOOOOOOOOOOOOOOJJJOOOOJJJHHHKK........",
    "...........KWWWWKHHJOGTOOOOOOOOOOOOOOOJJJOOOOJJJJHHHHK..........",
    ".....KKKKKKWWWWWKHHJJOGOOOOOOOOOOOOJJJJJJJJJJJJHHHHKK...........",
    "...KKWWWWWWWWWWWWKHHJOOGOOOOOOOOOJJJJJJJJJJJJHHHKKK.............",
    "..KWWWWWWWWCWWWWWKHHJJOOGGOOOOOJJJJJJJJJJJJHKKKK................",
    ".KWWWWWWWWWCCWWWWCKHHJJOOOGGOJJJJJJJJJJJJKKK....................",
    "KWWWWWWWWWWCCAWWCCAKJHHJJOOJJJJJJJJJJJJKK.......................",
    "KWWWWWWWWWWCCWWCCAASKJJHJJJJJJJJJJJJJKK.........................",
    "KWWWWWWWWWWWWACCAASSKKKJHHJJJHHJJJJKK...........................",
    "KWWWWWWWWCCCWWWWCSSK...KKJHHHJJJJKK.............................",
    "KWWWWWWCCCCCCCCWWWCK.....KKKKKKKK...............................",
    "KCWWWCCCCCCCCCCCCWCCK...........................................",
    "KACCCCCCCCCACCCCCWCCK...........................................",
    ".KACCCCCCCACCCCCCWCCAK..........................................",
    "..KAAAAAWACCCCCCCCCCAK..........................................",
    "...KKSSSWACCCCCCCCCAAK..........................................",
    ".....KKKAWCCCCCCCCCASK..........................................",
    ".......KAWCCCCCCCCAASK..........................................",
    "........KCCCCCCCCAASK...........................................",
    "........KACCCCCAASSSK...........................................",
    ".........KSAAAASSSSK............................................",
    "..........KKKKKKKKK............................................."
  ] };
  const shineMark = { x: 19, y: 5, rows: [
    "...........FFFFF.",
    ".........FFFFFFFF",
    ".......FWWWWWFFFF",
    "......FWWWWWWFFFF",
    ".....FWWWWWWWFFF.",
    "....FWWWWWWWFFF..",
    "...FWWWWWWWFFF...",
    "..FFWWWWWWFFF....",
    "..FFWWWWWFFF.....",
    "..FFFFFFFF.......",
    "...FFFFF.........",
    ".FFFF............",
    "FFFFF............",
    "FFFF.............",
    ".F..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const bounce=Math.max(0,1-((t-15)/6)**2);
    const y=-Math.round(3*bounce);
    paint(roast,0,y);
    const shift=Math.round(2*Math.sin(t*Math.PI/24));
    paint(shineMark,shift+2,y+1+Math.abs(shift));
    return canvas;
  };
})();
return drumstick_iso;
}
]);
