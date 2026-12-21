window.pixelBatch("1711-iso",[
function(){
const hairclip_iso = (() => {
  // ヘアピン　38コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d"
  };
  const clasp = { x: -30, y: -19, rows: [
    ".............................................KKKKKKKKKK.......",
    "..........................................KKKERRRRREEEEKK.....",
    ".......................................KKKERRRPPRRRRRRREEKK...",
    "....................................KKKERRRPPPPRRPPPPPRREEEK..",
    ".................................KKKERRRPPPPPRRRRRRRRCCCRREK..",
    "..............................KKKERRRPPPPPPRRRRRRRRRAWAAARREK.",
    "...........................KKKEERRPPPPPPPRRRRRRRRRRRAAAAARREK.",
    "........................KKKEERRPPPPPPPPRRRRMMMMRRRRRAAAAAREEEK",
    ".....................KKKEERRRPPPPPPPRRRRRMMMMMMMMMRRSAAADREEEK",
    "..................KKKEERRRPPPPPPPPRRRRMMMMMMMMMMMMRRSSSBDREEEK",
    "...............KKKEERRRPPPPPPPPRRRRMMMMMMMMKKKKMMRRRRSSBREEEMK",
    ".............KKEERRRPPPPPPPPRRRRRMMMMMMMMKK....KKRRRRRRRREEEMK",
    "...........KKEERRPPPPPPPPPRRRRMMMMMMMMKKK......KRRRRRRRREEEMMK",
    "..........KEERPPPPPPPPPRRRRRMMMMMMMKKK........KRRRRRRRREEEMMK.",
    "........KKERPPPPPPPPPRRRRMMMMMMMMKK.........KKRRRRRRREEEEMMMK.",
    "......KKEEPPPPPPPPRRRRRMMMMMMMKKK..........KRRRRRRRREEEEMMMK..",
    ".....KEEPPPPPPPRRRRRMMMMMMMMKK............KRRRRRRRREEEMMMMK...",
    "....KEPPPWPPPRRRRMMMMMMMMKKK............KKRRRRRRRREEEMMMMK....",
    "...KEPPWWPPRRRRMMMMMMMMKK..............KRRRRRRRRREEEMMMMK.....",
    "...KPWWPPPRRRMMMMMMMKKK...............KRRRRRRRREEEEMMMKK......",
    "..KEWPPPRRRRMMMMMKKK................KKRRRRRRRREEEMMMMK........",
    ".KEPWPPRRRRMMMMKK..................KRRRRRRRRREEEMMMMK.........",
    ".KEWPPRRRRMMMKK...................KRRRRRRRREEEEMMMMK..........",
    "KEWPPRRRRMMMK....................KRRRRRRRREEEMMMMKK...........",
    "KEPRRRRRRMMK...................KKRRRRRRREEEEMMMMK.............",
    "KPRRRRRRRMK...................KRRRRRRRREEEEMMMMK..............",
    "KRRRRRRRRK...................KRRRRRRREEEEMMMMKK...............",
    "KERRRRRRRK.................KKRRRRRRREEEEMMMMK.................",
    "KERRRRRRRRK...............KRRRRRRRREEEEMMMMK..................",
    "KERRRRRRRRK..............KRRRRRRREEEEMMMMKK...................",
    "KEERRRRRRRK............KKRRRRRRREEEEMMMMK.....................",
    "KEERRRRRRRK...........KRRRRPRREEEEEMMMMK......................",
    "KEERRRRRRRK..........KRRRPPRREEEEMMMMKK.......................",
    "KEERRRRRRRRKK......KKRRRPRREEEEEMMMMK.........................",
    "KEEERRRRRRRRRKK..KKRRRPPRREEEEEMMMMK..........................",
    "KEEERRRRRRRRRRRKKRRRPPRREEEEEMMMMKK...........................",
    "KMEEERRRRRRRRRRRRRPPRRREEEEEMMMMK.............................",
    ".KMEEEERRRRRRRRRPPRRREEEEEEMMMMK..............................",
    "..KEEEEERRPPPPPPRRREEEEEEMMMMKK...............................",
    "..KMEEEEEERRRRRRREEEEEEMMMMMK.................................",
    "...KMEEEEEEEEEEEEEEEEMMMMMMK..................................",
    "....KMEEEMEEEEEEEEEMMMMMMKK...................................",
    ".....KMMEMMMMMMMMMMMMMMKK.....................................",
    "......KKMMMMMMMMMMMMMKK.......................................",
    "........KKMMMMMMMMMKK.........................................",
    "..........KKKKKKKKK..........................................."
  ] };
  const pin = { x: -22, y: 4, rows: [
    "...KKKKK...",
    "..KCCCCCK..",
    ".KWWWWWCCK.",
    "KCWWWWWCCCK",
    "KCWWWWWCCCK",
    "KCCCCCCCCCK",
    "KSCCCCCCCDK",
    "KBACCCCCBDK",
    "KBSAAAASDDK",
    ".KSSSSSBDK.",
    "..KSSSSBK..",
    "...KKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 35, 1, 1);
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
    const t = frame % 38;
    paint(clasp);
    const snap=pulse(t,4,8,16,19)-.18*pulse(t,18,20,21,24);
    const endX=14+Math.round(2*snap);
    const endY=-7+Math.round(11*snap);
    for(const [width,color,lift] of [[6,"D",0],[4,"B",0],[3,"A",-1]]){
      stroke(-17,9+lift,endX,endY+lift,width,color);
    }
    stroke(-14,5,-7,2+Math.round(2*snap),1,"W");
    paint(pin);
    return canvas;
  };
})();
return hairclip_iso;
},
function(){
const dentalfloss_iso = (() => {
  // デンタルフロス　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Z: "#267cbb", X: "#39cbea",
    d: "#71d4fc", n: "#bcf7fd", Q: "#104a64"
  };
  const caseTop = { x: -27, y: -33, rows: [
    ".............................KKKKKKKKK........",
    ".........................KKKKXXXXXXXXXKK......",
    "....................KKKKKXXXXXXXXXXXXXXXKK....",
    "...............KKKKKXXXXXXXXXXXXnnnnXnnXXXK...",
    "...........KKKKXXXXXXXXWWWXQQnnnnnnnnnnnXXXK..",
    ".........KKXXXXXXXXQWWWXXXXXQnnnZZZZZZZnnnXZK.",
    "......KKKXXXXXXXXXQXXXXXXXXQZZZZZZZZZZZZnnXZK.",
    ".....KXXXXXXXXnnnnQQXXXQQQQQZZZZXXXXXXXZZnXXK.",
    ".....KXXXXXXXXWWWWZQQQQZZZZZXXXXdddXXXXXZZnXZK",
    "....KZZXXXXnWWZZZZZZZZZXXXXXddddddddddXXXZnXZK",
    "...KZZZZXXnWnZZZZZXXXXXddddddddddddddddXXXnXZK",
    "..KZZZZXXnWZZZZXXXdddddddddddddddddddddXXXnXZK",
    ".KZZZZXXXWZZZZXXddddddddddddddddddddddddXXnXZK",
    ".KZZZZXXnZZZZXddddddddddddddddddddddddddXXnXZK",
    ".KZZZZXXWZZZXXddddddddddddddddddddddddddXXXXZK",
    ".KZZZXXXWZZXXdddddddddddddddddddddddddddXXXZZK",
    "KZZZZXXnWZZXdddddddddddddddddddddddddddXXnXZK.",
    "KZZZZXXWZZXXdddddddddddddddddddddddddddXXXXZK.",
    "KZZZZXXWZZXdddddddddddddddddddddddddddXXXXZZK.",
    "KZZZZXXnZZXddddddddddddddddddddddddddXXXXZZK..",
    "KZZZZXXnZZXddddddddddddddddddddddddddXXXXZK...",
    "KZZZZXXnZZXddddddddddddddddddddddddXXXXXZK....",
    "KZZZZXXXZZXXddddddddddddddddddddXXXXXZZZZK....",
    "KZZZZZXXnZZXddddddddddddddddXXXXXXXXXZZZK.....",
    ".KZZZZXXnnZXXddddddddddXXXXXXXXXZZZZZKKK......",
    ".KZZZZXXXXnZXXXXddXXXXXXXXXXZZZZZZZZZK........",
    "..KZZZZXXXXnnXnXXXXXXXXZZZZZZZZZKKKKK.........",
    "...KZZZZXXXXXXXXXXZZZZZZZZZZKKKK..............",
    "....KZZZZZZZXXZZZZZZZZZKKKKK..................",
    ".....KKZZZZZZZZZZZKKKKK.......................",
    ".......KKKKXZZKKKK............................",
    "...........KKK................................"
  ] };
  const holder = { x: -27, y: -18, rows: [
    "..............................KKKKKKKK.KKKK.......",
    "..................KKKKKKKKKKKKXXXXXXXQKWWWSK......",
    "............KKKKKKXXXXXXXXXXXXXnnnnBWWWSSSSK......",
    "..........KKXXXXXXXnnnnnnnnnnnnnnnnBSSSCCSBXKK....",
    ".........KXXXnnnnnnnnnnnnnnnnnnnnnnSCCCSSSBXXXK...",
    ".......KKXXnnnnnnnnnnnnnnnnnnnnnnnBSSSSSSBnnnXXK..",
    ".....KKXXnnnnnnnnnnnnnnnnnnnnnnnnnBSSSSSSBnnnnXK..",
    "....KXXXnnnnnnnnnnnnnnnnnnnnnnnnnnBSSSSSBBnnnnXXK.",
    "..KKXXnnnnnnnnnZZZnnnnnnnnnnnnnnnnSSSSBBBBnnnnnXZK",
    ".KXXnnnnnnnnnZZZQZZZnnnnnnnnnnnnnBSSBBBBBnnnnnnXXK",
    "KXXnnnnnnnnnZZQQQQQZZnnnnnnnnnnnnBBBBBBBnnnnnnXXZK",
    "KXXWnnnnnnnnZQQQQQQQZnnnnnnnnnnnnnnBBBnnnnnnnXXZZK",
    "KXXnWnnnnnnnZZQQQQQZZnnnnnnnnnnnnnnnnnnnnnnXXXXZQK",
    "KXXnnWWnnnnnnZZZQZZZWnnnnnnnnnnnnnnnnnnnXXXXXXZZQK",
    "KXXnnnnWWWnnnnnZZZWnnnnnnnnnnnnnnnnnXXXXXXXXXZZZQK",
    "KXXXnnnnnnWWWWWnnnnnnnnnnnnnnnnnXXXXXXXXXXZZZZZQQK",
    "KZZXXnnnnnnnnnnnnnnnnnnnnnnXXXXXXXXXXXZZZZZZZQQQQK",
    "KZZZXXXnnnnnnnnnnnnnnnnXXXXXXXXXXXZZZZZZZZZQQQQXK.",
    "KBZZZZXXnnnnnnnnnnnXXXXXXXXXXXZZZZZZZZZZQQQQQddXK.",
    "KQBBZZZXXXXXXXXXXXXXXXXXXZZZZZZZZZZZQQQQQnnnnddXK.",
    ".KZZBZZZXXXXXXXXXXXXXZZZZZZZZZZQQQQQQnWnnnnnnddXK.",
    ".KZXZBBZZZZXXXXXXZZZZZZZZZQQQQQQCCCCCnXnnnnnnddXK.",
    ".KZXZZZBBBZZZZZZZZZZZZQQQQQQdddCdCCCCCnnnnnnnddXK.",
    ".KZXZZZZQQBBBBZZZQQQQQQCWWWWCCCdCdCCCCnXnnnnnddXK.",
    ".KZXZZZZXXXdQQBBBQQWWnnWWWddZZZCCddCCCnXnnnnnddXK.",
    "KBZXZZZZXXXWWWWWWWWWXnWWWdCCZZZZZCdCCCnXnnnnnddXK.",
    "KBZXZZZZdXdWWWWWWWWWnCWWddCZZZZZZCdCCCnXnnnndddXK.",
    "KBZXZZZZdXdWWWWWWWWXnWWWdCZZZZZZZCdCCCnXnnnndddXK.",
    "KBZXZZZZdXdWWWWWWWWXnCWCdCZZZZZZCddCCCnXnnnndddXK.",
    "KBZXZZZZZXdnWWWWWWWXnCCCdCZZZZZZCdCCCnXXnnnndddXK.",
    "KBZZXZZZZXdnWWWWWWWXnCCCddCZZZZCdCCWnnXZnnnddddXK.",
    "KBZZXZZZZXdnWWWWWWWXnCCCCdCCCCCdCCWCnXXnnnddddXBK.",
    "KBZZZXZZZXdnnWWWWWWXnCCCCCdddddCWWCCXXZnndddddXBK.",
    "KBZZdXZZZXdnnnWWWWWXXnCCCCCCCCCCCCnnXZnnddddddXBK.",
    "KBZZddXZZXddnnnnnnWZXnnCCCCCCCCWnnnXZnnndddddXBK..",
    "KBZZddXZZXddnnnnnnnnXXnnnCCCCCCCXXXXndddddddXZBK..",
    "KBZZddddZXddnnnnnnnnZXXXnnnCnnnnXXXZddddddddZBBK..",
    "KBZZddddZXdddnnnnnnnnZXXXXXnXXXXZZZddddddddXBBK...",
    "KBZZddddZXddddnnnnnnnnZZXXXXXXXXddddddddXXXZBBK...",
    ".KZZddddZXddddCCnnnnnnndZZZXZZZZddddddddZZZBBK....",
    ".KBZddddBZXdddddCddddddddddZddddddddXXXXZBBBK.....",
    ".KBZZdddBZXddddddCdCCddCddddddddXXXXZZZZBBBBK.....",
    "..KZZdddBZXXddddddCddCCdddddXXXXZZZZZZBBBBKK......",
    "..KBZddddBZZXddddddddddXXXXXZZZZZZZZBBBBKK........",
    "...KZZdddBZZZXdXXddXXXXZZZZZZZZZBBBBBBBK..........",
    "....KKdddBBBZZXZZXXZZZZZZZZZBBBBBBBBKKK...........",
    "......KKddBBBZZZZZZZZZZBBBBBBBBBKKKK..............",
    "........KKBBBBBBBBZBBBBBBBBBKKKK..................",
    "..........KKBBBBBBBBBBBKKKKK......................",
    "............KKBKKBBKKKK...........................",
    "..............K..KK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 39, 1, 1);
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
    const t = frame % 50;
    paint(caseTop,0,2);
    paint(holder);
    const pull=pulse(t,1,17,22,38);
    const slack=pulse(t,22,29,31,43);
    for(const [width,color] of [[3,"B"],[1,"W"]]){
      let prev=-7;
      for(let x=-11;x<=9;x++){
        const phase=(x+11)/20;
        const y=-7-Math.round(phase*5+(1+9*pull-4*slack)*Math.sin(phase*Math.PI));
        stroke(x-1,prev,x,y,width,color);
        prev=y;
      }
    }
    stroke(9,-13,11,-13,2,"A");
    return canvas;
  };
})();
return dentalfloss_iso;
},
function(){
const powdercompact_iso = (() => {
  // コンパクトパウダー　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", S: "#818db3", A: "#acbfdf", C: "#deeeff",
    W: "#fffefa", G: "#ffbf24", Y: "#fff18b", H: "#773520",
    w: "#ffa472", m: "#961f45", t: "#ffc69a", p: "#ff80a2",
    g: "#7439a2", y: "#cf785b", u: "#ffccd5", F: "#fff4d0",
    I: "#ffe1a0", J: "#af5126", r: "#d03c6a"
  };
  const lid = { x: -32, y: -32, rows: [
    ".......................KKKKKKKKKKK................",
    "...................KKKKmppppppppppKKK.............",
    "................KKKmpppppprrrrrrrrrrpKK...........",
    "..............KKmppppprrrrppppppppprrrrKK.........",
    ".............KmpppprrrppppWWuuuuuuuuppprrKK.......",
    "...........KKmppprrrppuWWWmmmmmmmmmuuuupprrK......",
    "..........KmpppprrppuWWmmgggggggggggmmuuuprrK.....",
    ".........KmppprrppuWWmggggggggggggggggmmuuprrK....",
    "........KmppprrpuWWmggggggggggggggggggggmuuprrK...",
    ".......KmppprppWWmgggggggggggggggggggggggmuuprK...",
    "......KmppprppWmggggggggggggggggggggggggggmuuprK..",
    ".....KmppprpWWmggggggggggggggggggggggggggggmuprK..",
    "....KmppprpWumgggggggggggggggggggggggggggggmuuprK.",
    "...KmrrprpWumgggggggggggggggggggggggggggggggmuprK.",
    "...KmrrrrWumggggggggggggggggggggggggggggggggmuprK.",
    "..KmrrrrpWmgggggggggggggggggggggggggggggggggmuurK.",
    "..KmrrrrWumgggggggggggggggggggggggggggggggggmuurmK",
    "..KmrrrpWmggggggggggggggggggggggggggggggggggmuurmK",
    ".KmrrrrWumggggggggggggggggggggggggggggggggggmuurmK",
    ".KmrrrpumgggggggggggggggggggggggggggggggggggmuprmK",
    ".KmrrrpumgggggggggggggggggggggggggggggggggggmuprK.",
    ".KmrrrpumgggggggggggggggggggggggggggggggggggmuprK.",
    "KmrrrruumggggggggggggggggggggggggggggggggggmuprmK.",
    "KmrumruumggggggggggggggggggggggggggggggggggmuprmK.",
    "KmrumruumgggggggggggggggggggggggggggggggggmuprrK..",
    "KmrumruumgggggggggggggggggggggggggggggggggmuprmK..",
    ".KmumrpumggggggggggggggggggggggggggggggggmuprrK...",
    ".KmrrrpumgggggggggggggggggggggggggggggggmupprmK...",
    ".KmrrrpuumgggggggggggggggggggggggggggggmuuprmK....",
    ".KmrrmrpumggggggggggggggggggggggggggggmuuprmK.....",
    "..KmrmrpuumggggggggggggggggggggggggggmupprmK......",
    "..KmrrmrpuumgggggggggggggggggggggggmuupprmmK......",
    "...KmrmrrpuumggggggggggggggggggggmmuuprrmKK.......",
    "....KmrmrrpuummggggggggggggggggmmuupprrmK.........",
    ".....KmrmrrpuuummgggggggggggmmmuupprrmmK..........",
    "......KmrmrrppuuuummmmmmmmmuuuupprrrmmK...........",
    ".......KKrmmrrpppuuuuuuuuuupppprrrmmKK............",
    ".........KKrmmrrrrppppppppprrrrmmmKK..............",
    "...........KKrmmmrrrrrrrrrrmmmmKKK................",
    ".............KKKrmmmmmmmmmmmKKK...................",
    "................KKKKKKKKKKKK......................"
  ] };
  const mirror = { x: -21, y: -24, rows: [
    "................SSSSSSSSS........",
    ".............SSSWWCCCCCCSSSS.....",
    "..........SSSWCCWWCCCCCCCCCSSS...",
    ".........SSWWCCWWCCCCCCCCCCAASS..",
    ".......SSWWWCCCWCCCCCCCCCCCAAASS.",
    "......SWWWWWCCWWCCCCCCCCCCAAAAAS.",
    ".....SWWWWWCCWWCCCCCCCCCCAAAAAASC",
    "....SWWWWWWCCWWCCCCCCCCCCAAAAAACC",
    "...SWWWWWWCCWWCCCCCCCCCCAAAAAACCC",
    "..SWWWWWWCCWWCCCCCCCCCCAAAAAACCCC",
    ".SSWWWWWWCCWWCCCCCCCCCCAAAAAACCCC",
    ".SWWWWWWCCWWCCCCCCCCCCAAAAAACCCCC",
    "SSWWWWWCCWWCCCCCCCCCCAAAAAACCCCCC",
    "SWWWWWWCCWWCCCCCCCCCCAAAAAACCCCCC",
    "SWWWWWCCWWCCCCCCCCCCAAAAAACCCCCCC",
    "SWWWWCCWWCCCCCCCCCCAAAAAACCCCCCC.",
    "SWWWWCCWWCCCCCCCCCCAAAAAACCCCCCC.",
    "SWWWCCWWCCCCCCCCCCAAAAAACCCCCCC..",
    "SWWCCWWCCCCCCCCCCAAAAAACCCCCCC...",
    "SWWCCWWCCCCCCCCCCAAAAAACCCCCC....",
    "SWCCWWCCCCCCCCCCAAAAAACCCCCC.....",
    ".CCWWCCCCCCCCCCAAAAAACCCCCC......",
    ".CCWWCCCCCCCCCCAAAAAACCCCC.......",
    "..WWCCCCCCCCCCAAAAAACCCC.........",
    "...CCCCCCCCCCCAAAAACCCC..........",
    ".....CCCCCCCCAAAAAAC.............",
    "........CCCCAAAAA................"
  ] };
  const caseBase = { x: -22, y: -7, rows: [
    ".....................KKKKKKKKKKK.....................",
    "...............KKKKKKpppppppppppKKKKKK...............",
    "............KKKppppuuuuuuuuuuuuuuuppppKKK............",
    "..........KKpppuuuuuuuuuuuuuuuuuuuuuuupppKK..........",
    "........KKpppuuuuWWummmmmmmmmmmmmuuuuuuupppKK........",
    "......KKpppuuWWWWmmHHHHHHHHHHHHHHHmmmuuuuupppKK......",
    ".....KpppuuWWmmmHHHHHHHyyyyyyyHHHHHHHmmmuuuupppK.....",
    "....KpppuWWmmHHHHyyyyyyyyyyyyyyyyyyyHHHHmmuuupppK....",
    "...KppuWWummHHHyyyyyyyyyyyyyyyyyyyyyyyHHHmmuuuuppK...",
    "..KpppWuumHHHyyyyyyyyyywwwwwwwyyyyyyyyyyHHHmuuupppK..",
    ".KpppWuumHHyyyyyywwwwwtttttttttwwwwwyyyyyyHHmuuupppK.",
    ".KppuWumHHyyyywwwtttttttttttttttttttwwwyyyyHHmuuuppK.",
    "KpppWummHyyywwwtttIIIIIIIIItttttttttttwwwyyyHmmuupppK",
    "KppuWumHyyywwttIIFFFFIIIIIIIttttttttttttwwyyyHmuuuppK",
    "KppWuumHyywwtIFFFFFFFIIIIIIItttttttttttttwwyyHmuuuppK",
    "KppuuumyywwtIIFFFFIIIIIIIIItttttttttttttttwwyymuuuppK",
    "KppuuumywwtIIIIIIIIIIIIIIItttttttttttttttttwwymuuuppK",
    "KppuuumywwtIIIIIIIIIIIIItttttttttttttttttttwwymuuuppK",
    "KpppuummwwttIIIIIIIIIttttttttttttttttttttttwwmmuupppK",
    ".KppuuumwwwtttttttttttttttttttttttttttttttwwwmuuuppK.",
    ".KpppuuuwwwwtttttttttttttttttttttttttttttwwwwuuupppK.",
    ".KppppuuuwwwwtttttttttttttttttttttttttttwwwwuuupppmK.",
    ".KpmppuupuwwwwwtttttttttttttttttttttttwwwwwuuuuppmmK.",
    ".KppmpppuppwwwwwwtttttttttttttttttttwwwwwwuuupppmmmK.",
    ".KpppmpppWuppwwwwwwwwwtttttttttwwwwwwwwwwuuppppmmmmK.",
    ".KpppppmppWWuppwwwwwwwwwwwwwwwwwwwwwwwwuuppppmrrmmmK.",
    "..KpppppmmppWWuppwwwwwwwwwwwwwwwwHHHHuuppppmmrrrmmK..",
    "...KrpppppmmppWWWppppuuwwwwwwwuHHGYYYHpppmmrrrrrmK...",
    "...KprppppppmmmppWWWupppppppppHYYFFFGJHmmprrrrrrmK...",
    "....KprrppppppppmmmmmpppppppppHGGFFFGGJHpprrrrrrK....",
    ".....KpprppppppppppppmmmmmmmmmHJGGGGGJJHpprrrrrK.....",
    "......KpprrpppppppppppppppppppHJJGGGJJJHpprrrrK......",
    ".......KppprrppppppppppppppppppHJJJJJJHppprrrK.......",
    "........KpppprrpppppppppppppppppHJJJJHrrprrmK........",
    ".........KppppprrrrrpppppppppppppHHHHrpppmmK.........",
    "..........KKpppppppprrrrrrrrrrrrrrpppprrmKK..........",
    "............KKppppppppppppppppppppprrrrKK............",
    "..............KKKpppppppppppppppprrrKKK..............",
    ".................KKKKKpppppppppKKKKK.................",
    "......................KKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 40, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const swing=pulse(t,2,18,22,42);
    const height=1-swing*.17;
    stretch(lid,-4,2,1,height);
    stretch(mirror,-4,2,1,height);
    if(t<31){
      const stripe=Math.round(t*1.5)-33;
      each(mirror,(x,y,c)=>{
        const v=Math.round(2+(y-2)*height);
        if(Math.abs(x+Math.round(v*.65)-stripe)<=2)dot(x,v,"W");
      });
    }
    paint(caseBase);
    return canvas;
  };
})();
return powdercompact_iso;
},
function(){
const makeupbrush_iso = (() => {
  // メイクブラシ　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", D: "#502743", B: "#575677", S: "#818db3",
    C: "#deeeff", W: "#fffefa", G: "#ffbf24", Y: "#fff18b",
    O: "#e67926", H: "#7d3842", s: "#f28370", p: "#ffa698",
    u: "#ffe1cf", F: "#fff4d0", I: "#ffe1a0", J: "#b95950",
    j: "#a04a3a"
  };
  const grip = { x: -31, y: -10, rows: [
    "..........................KK...............",
    ".........................KOHK..............",
    "........................KOOOHK.............",
    ".......................KGYOOOHK............",
    "......................KGYYYOOOHK...........",
    ".....................KGYYYYYOOOHK..........",
    ".....................KGYYYFYYYOOHK.........",
    "....................KGYYYFFFFYYOOHK........",
    "...................KGYYYFFFFYYYYOOHK.......",
    "..................KGYYYYFFFYYYYOOOOHK......",
    ".................KGYYYYFFFFYYYGGOOOOHK.....",
    "................KHGYYYFFFFYYYYGGGOOOOHK....",
    "...............KHHYOYFFFFYYYYGGGGGOOOOHK...",
    "..............KHGYHYOFFFYYYYGGGGYGGOOOOHK..",
    "..............KHHGHYOFFYYYYGGGGYGGGGOOOOHK.",
    "..............KDHGGHFOFYYYGGGGYGGGGGGOOOOHK",
    ".............KDBHHFHFFOYYGGGGYGGGGGGOGOOHK.",
    "............KDBBHHHFHYOYYGGYYGGGGGOOGOOHK..",
    "...........KDBBBSHHGHYYOGGYGGGGGGOOGOOHK...",
    "..........KBBBSSCHHHGHYGOYGGGGGGOOGOHHK....",
    ".........KBBBSSCSSHHHIHGYGOOGGOOGGOHHK.....",
    "........KBBBSSCSSSBHHHIIHGGGOOOGOOHHK......",
    ".......KBBBSSCSSSBBBHHHHIIGGOOGOOHKK.......",
    "......KBBBSCCSSSBBBBBHHHHGHHOGOOHK.........",
    ".....KBBBSCSSSBBBBBBDDHHHHHOHHHHK..........",
    "....KBBBSCSSSBBBBBBDDDDHHHHHOHHK...........",
    "...KBBBSCSSSBBBBBDDDDDDKKHHHHHK............",
    "..KDBBSCSSSBBBBBDDDDDDKKKKKHHK.............",
    ".KDBBSCSSSBBBBBDDDDDDKKKK..KK..............",
    ".KDBBBSSSBBBBBDDDDDDKKKK...................",
    ".KDBBBBSBBBBBDDDDDDKKKK....................",
    "KKDDBBBBBBBBDDDDDDKKK......................",
    "KKDDBBBBBBBDDDDDDKKK.......................",
    "KKDDDBBBBDDDDDDDKKK........................",
    ".KDDDBBDDDDDDDDKKK.........................",
    ".KKDDDDBBDDDDDKKK..........................",
    "..KKDDDDDDDDDKKK...........................",
    "..KKKDDDDDDDKKK............................",
    "...KKKKKKKKKKK.............................",
    ".....KKKKKKK...............................",
    ".......KKK................................."
  ] };
  const bristles = { x: -7, y: -29, rows: [
    "..............ssppsppspuuuu............",
    "...........puuuuuuuppppuuuupp..........",
    ".........uuuuuuuuuuuuupppuppuuu........",
    "........uuWWWuWWWWWWuuuuppppuuup.......",
    ".......puuWWuuWWWWWWWuuuuupppupuu......",
    "......JuuuuuuWWWWWWWWuuuuuuppppuuu.....",
    ".....Jppuuuuuuuuuuuuuuuuuuuppppuuuu....",
    "....JJppuuuupppppuuuuuuuuuuupppuuuuu...",
    "....jpuuuuupppppuuuuuuuuuuppuuppuuuu...",
    "...ppuuuuuppppuuuuuuuuuuuuppppupuuuuu..",
    "..pppuuuuppppuuuuuuuuuuuuppppppupppuu..",
    "..pppuuuppppppppuuuuuuuppppppppupppuuu.",
    "..ppuuupppppppppppppppppppppppppupppuu.",
    ".HppuupJspppppppppppppppppppppppppppuu.",
    ".HppupjjJsppppppppppppppppppppppppppuu.",
    ".HppppjjjjJJppppppppppppppppppppuuppuuu",
    ".HpppjjJJJJJJJpppppppppppppppuuupppppuu",
    "HHpppJJJJJJJJssJpppppppppppppppppppppuu",
    "HHppHHjjjJJJJsJJsssssppppppppppppppuuuu",
    "HHppHHHHjJJJsssJJsspssppppppppppuuuuuuu",
    "HHpjjJJJJHJJsJJsJsssssppppppppuuuuuuuu.",
    "HHjjjjjjjHJsJssJsspssppppppuuppppsuuuu.",
    "HHHHHHHHjHJJJJsJsssspspspspppssssppppp.",
    "HHHHHHHjHJJJjsJJsJJsssspssssssssuuuuup.",
    "HHHHHHjjHJsjsJJJJsJsJsssssusssppuuuuu..",
    ".HHHHjjHHJjJJJJsJsJsJpsspssJJppppuuuu..",
    ".HHHHjHHJJJJjJJJJsJsJssJJJJsuuppppuuu..",
    ".HHHHHHJJJjjJJJjsJssJJJssppspusppppp...",
    ".HHHHHHjJjHjJJJJsJsJjspsspppssuuppp....",
    ".HHHHHHjHHjjJJjJssJjsJpssssspspuuup....",
    ".HHHHHHHHHjjJJjsJJjssJsssssppssppu.....",
    "..HHHHHHHHjJJHjJjjJssJssssspppssp......",
    "...HHHHHHHjJjHJjJJJssJspssssppps.......",
    "....HHHHHHHHHjJJjJJssJJpssssspp........",
    ".....HHHHHHHHHJJjJJssJJssssss..........",
    "......HHHHHHHHHHjJJJsJJsssJs...........",
    "........HHHHHHHHHHJJJJJss..............",
    "............HHHHHjJJJ.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
    paint(grip);
    const press=pulse(t,1,14,18,32)-.22*pulse(t,30,35,37,43);
    warp(bristles,6,(x,y)=>[x+press*Math.max(0,-y-4)*.2,y-press*Math.max(0,x-5)*.2]);
    return canvas;
  };
})();
return makeupbrush_iso;
},
function(){
const washbowl_iso = (() => {
  // 洗面器　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", W: "#ffffff", Z: "#117d92", X: "#38bec1",
    z: "#79ede0", n: "#bbfff5", Q: "#154467"
  };
  const bowl = { x: -32, y: -25, rows: [
    "......................KKKKKKKKKKKKKKKKKKK........................",
    "..................KKKKWWWWWWWWWWWWWWWWWWWKKKKK...................",
    "...............KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWnKKK................",
    "............KKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWnKKK.............",
    "..........KKWWWWWWWWWWWWZZZZZZZZZZZZZZZZZWWWWWWWWWWnKK...........",
    ".........KWWWWWWWWWZZZZZZQQQQQQQQQQQQQQQZZZZZZWWWWWWWnKK.........",
    ".......KKWWWWWWWZZZZQQQQQQQQQQQQQQQQQQQQQQQQQZZZZWWWWWnnK........",
    "......KWWWWWWWZZZQQQQQQQQQXXXXXXXXXXXXXQQQQQQQQQZZZWWWWWnKK......",
    ".....KWWWWWWZZQQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXQQQQQQZZWWWWnnK.....",
    "....KWWWWWZZQQQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQQQQZZWWWnnK....",
    "...KWWWWWZZQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQQZZWWWnnK...",
    "..KWWWWWZZQQXXXXXXXXXXXnnnnnnnnzzzzzzzXXXXXXXXXXXXXXXQQZZWWWnnK..",
    "..KWWWWZQQQXXXXXXXXnnnnzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXQQQZWWnnK..",
    ".KWWWWZZQXXXXXXXnnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWXXXXXXQZZWWnnK.",
    ".KWWWWZQXXXXXXnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWWXXXXXQZWWnnK.",
    "KnWWWZQXXXXXnnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWXXXXXQZWnnnK",
    "KnWWWZQXXXXnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWzXXXQZWnnnK",
    "KnWWWZXXXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWzzXXXZWnnnK",
    "KnWWWZXXXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzWzzXXZWnnnK",
    "KnWWWZXXXzzzzzzzzzzzzzzzzznnnnnnnnnnnnnnnnnzzzzzzzzzzzzzzzXZWnnnK",
    "KznWWWXXXzzzzzzzzzzzzznnnnnnnnnnnnnnnnnnnnnnnnnzzzzzzzzzzzXWnnnzK",
    "KXnWWWXXXzzzzzzzzzzznnnnnzzzzzzzzzzzzzzzzznnnnnnnzzzzzzzzzXWnnnXK",
    "KQznWWWXXzzzzzzzzznnnzzzzzzzzzzzzzzzzzzzzzzzzznnnnnzzzzzzzWnnnzQK",
    ".KXnnWWXXzzzzzzzznnzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnzzzzzznnnnXK.",
    ".KQznnWWXXzzzzzznnzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnzzzznnnnzQK.",
    "..KXznnWWXXzzzzznzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnzzznnnnzXK..",
    "..KQXznnnWWXzzzznzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnzznnnnzXQK..",
    "...KQXzznnWWXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnznnnnzzXQK...",
    "...KZQXzznnnWWXXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnnnnzzXQZK...",
    "....KZQXXzznnnWWWXzzzzzzzzzzzzzzzzzzzzzzzzzzzzzznnnnnnzzXXQZK....",
    "....KXZZQXzzznnnWWWWXzzzzzzzzzzzzzzzzzzzzzzzzznnnnnnzzzXQZZQK....",
    "....KXXZZQQXXzzznnnnWWWWWWWzzzzzzzzzzzzWWWWWWnnnnzzzXXQQZQZQK....",
    ".....KXXZZZQQXXzzzznnnnnnnnWWWWWWWWWWWWnnnnnnnzzzzXXQQZZQZQK.....",
    ".....KXXXZZZZQQXXXzzzzzzznnnnnnnnnnnnnnnzzzzzzzXXXQQZZQQXZQK.....",
    "......KXXXWZZZZQQQXXXXXzzzzzzzzzzzzzzzzzzzXXXXXQQQZZQQZXZQK......",
    "......KXXXzWnZZZZZZQQQQXXXXXXXXXXXXXXXXXXXQQQZZZZZQQXXXZZQK......",
    ".......KXXXWznzZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQXXXXZZZK.......",
    ".......KXXXzWznzzzZZZZZZZZZZZZZZZZZZZZZZZQQQQQQXXXXXXZZZQK.......",
    "........KXXzWznzzzzzzzZZZZZZZZZZZZZZZZZZZQQXXXXXXXXXXZZZK........",
    "........KXXXzWznzzzzzzzzzzzzzZZZZZZZzzzzzzXXXXXXXXXXZZZQK........",
    "........KXXXzWzzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXZZZQK........",
    ".........KXXXzWzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXXZZQK.........",
    ".........KXXXzzWWzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXZZZQK.........",
    "..........KXXzzzzWzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXZZZK..........",
    "...........KXXzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXXZZK...........",
    "............KXzzzzzzzzzzzzzzzzzzzzzzzzzzzXXXXXXXXXZZK............",
    ".............KKXXXXnnXXXXXXXXXXXXXXXXXXXXXXXZZZZQQKK.............",
    "...............KKXXXXnnnnXXXXXXXXXXXXXXXXXXXZZZZKK...............",
    ".................KKXXXXXXnnnnnnnnXXXXXXXXXXXZZKK.................",
    "...................KKKXXXXXXXXXXXXXXXXXXXXXKKK...................",
    "......................KKKKKKXXXXXXXXXKKKKKK......................",
    "............................KKKKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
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
    paint(bowl);
    const phase=Math.PI*t/27;
    for(let i=0;i<8;i++){
      const u=phase+(i-4)/12;
      const x=Math.round(20*Math.cos(u));
      const y=Math.round(7*Math.sin(u))-6;
      span(x,y,2,i>1&&i<6?"W":"n");
    }
    if(t>=14&&t<=22)shine(-9,9,Math.min(3,t-14,22-t));
    return canvas;
  };
})();
return washbowl_iso;
},
function(){
const garbagebag_iso = (() => {
  // ごみ袋　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181427", D: "#25223a", B: "#373a59", S: "#525e83",
    A: "#8897b7", C: "#daefff"
  };
  const sack = { x: -29, y: -17, rows: [
    ".........................KKKKKKKKKKK........................",
    "........................KDDDDDDDDDDDK.......................",
    "......................KKDDDDDDDDDDDDDK......................",
    ".....................KDDSSSSSDBBBBBDDDK.....................",
    "....................KDDSSAAADDSSSSBBDDDK....................",
    "..................KKDDAAAAASDDSSSSDBBBDDK...................",
    ".................KDDDAAAAASDDDBSASDDBBBDDK..................",
    "................KDDDAAAAASSDDDBBSASDDBBBDDK.................",
    "...............KDDDAAAAASSDDDDBBSSAADDSBBDDK................",
    "..............KDDBAAAAASSDDDDSBBBSSSADSSBBBDK...............",
    ".............KDDBACAASSSSDDDDSBBBSSSDADSSSBBDK..............",
    "............KDDBCCAASSSSDDDDSSBBBBSSSDAASSSSBDK.............",
    "...........KDDBACCASSSSSDDDDSBBBBBSSSDDDASSSSBDKK...........",
    "..........KDDBACCASSSSSDDDDSSBBBBBSSSSDDDAASSSSDDK..........",
    ".........KDDBAACCASSSSSDDDDSSBBBBBBSSSDDDDDASSSSDDK.........",
    "........KDDBSACCASSSSSBDDDSSBBBBBBBSSSSDDDDSSSSSDDDK........",
    "........KDDBAACCASSSSBDDDDSSBBBSBBBSSSSDDDDDSSSSSDDDK.......",
    ".......KDDBSACCASSSSBBDDDSSSBBSSBBBSSSSSDDDDDSSSSBDDDK......",
    ".......KDDBSAAAASSSSBDDDDASSBBSSBBBBSSSSDDDDDSSSSBBDDK......",
    "......KDDBBAAAASSSSBBDDDASSBBBSSBBBBBSSSSDDDDDSSSBBDDK......",
    "......KDDBSAAAASSSBBBBSASSSBBBSSSSBBBBSSSDDDDDSSSSBBDDK.....",
    ".....KDDDBSAAASSSSBBBSASSSSBBBSSSSBBBBBBSSDDDDSSSSBBDDK.....",
    ".....KDDBSAAAASSSBBBSSSSSSBBBBSSSBBBBBBBBBDDDDDSBBBBDDK.....",
    "....KDDDBSAAASSSSBBSSSSSSSBBBSSSBBBSSSBBBBBDDDDBBBBBDDK.....",
    "....KDDBBSSAASSSBBBSSSSSSSSSSSSBBSSSSSSSSSBDDDDBBBBBBDDK....",
    "...KDDDBSSSSSSSSBBSSBSSSSSSSSBBBSSSSSSSSBBBBDDDBBBBBBDDK....",
    "...KDDDBSSSSSSSSBSSAABSSSSSSBBSSSSSSSSBBBBBBBDDDBBBBBDDK....",
    "...KDDBBSSSSSSSBAAABBBSSSSBBBSSSSSSSBBBBBBBBBBBDBBBBBDDK....",
    "...KDDBBSSSSSSAASSBBBBBSBBBSSSDSSSSBBBBBBBBBBBBSBBBBBBDDK...",
    "..KDDDBSSSSSSASSSSBBBBBBBBSSSSDDSSBBBBBBBBBBBBBBSBBBBBDDK...",
    "..KDDBBSSSSSSSSSSBBBBBBBSSSSSSSDDBBBBBBBBBBBBBBBBSBBBBDDDK..",
    "..KDDBBSSSSSSSSSBBBBBDDSSSBBBBBDDDBBBBBBBBBBBBBBBBSSBBBDDK..",
    ".KDDDBSSSSSSSSSBBBBDDDBBBBBBBBBDDDBBBBBBBBBBBBBBBBBBSSBDDK..",
    ".KDDBBSSSSSSSSSBBDDDDBBBBBBBBBBDDDDBBBBBBBBBBBBDBBBBBBBDDDK.",
    ".KDDBBBBBDDDDDDDDDDDBBBBBBBBBBBBDDDDBBBBBBBBBDDDBBBBBBBBDDK.",
    ".KDDBDDDDDDDDDDDDDDBBBBBBBBBBBBBDDDDBBBBBBBBDDDBBBBBBBBBDDDK",
    ".KDDDDDDDDDDDDDDDDBBBBSSBBBBBBBBDDDDDBBBBBBDDDDBBBBBBBBDDDDK",
    "KDDBBBDDDDDDDDBBBBBBSSBBBBBBBBBBDDDDDBBBBDDDDDBBBBBBBDDDDDDK",
    "KDDDBBBBBBBSSSSSSSSSBBBBBBBBBBBBBDDDDBBBDDDDDDBBBBBBDDDDDDK.",
    "KDDDDDBBDBBDDDBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDBBBBBDDDDDDDDK.",
    ".KDDDDDDDDDBBDDDBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "..KKDDDDDDDDDBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "....KKDDDDDDDDDDDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.....",
    "......KKKKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKDDDDDKKKK........",
    ".............KKDDDDDDDDDDDDDDDDDDDDDDDKK...KKKKK............",
    "...............KKDDDDDDDDDDDDDDDDDDDKK......................",
    ".................KKKKKKKKKDDDDDDDDKK........................",
    "..........................KKKKKKKK.........................."
  ] };
  const tie = { x: -14, y: -30, rows: [
    ".........................DD...",
    "......................DDDDBD..",
    "...DDD..............DDDDBBBDD.",
    ".DDDDDDDDD.........DDDBBBBBBDD",
    "DDBAADDDDDD.......DDBBBAASBBDD",
    "DDBBBAAABDDD.....DDBBAASSBBBD.",
    "DDSSSBBBABDDD...DDBBASSSSBBDD.",
    "DDBSSSSSSABDDD.DDBBASSSSBBBDD.",
    ".DBBSSSSSSBBDDDDDBASSSSSBBDD..",
    "..DBBSSSSSSBBDDDBSSSSSSBBBDD..",
    "...DBBSSSSSSSBDBSSSSSSBBBDDD..",
    "....DBBSBBBBBBBBDSSSSBBBDDD...",
    "....DDDBBBSSSSBBBBDDBBBDDDD...",
    ".....DBSAAAABBSSSBBBDDDDDD....",
    "......BBBBBBBBBBBSSBBDDDD.....",
    "......DBBBBBBBBBBBBSBDDD......",
    ".......DDBBBBBBBBBBBDDD.......",
    "........DDDBBBBBBBBDDDD.......",
    ".........DDDDDDDDDDDDD........",
    "............DDDDDDDD.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const sag=pulse(t,1,12,14,24)-.38*pulse(t,23,28,32,43);
    const bounce=pulse(t,6,16,18,29)-.45*pulse(t,25,32,34,46);
    stretch(sack,0,25,1+.05*sag,1-.078*sag);
    drape(tie,(x,y)=>[x+Math.max(0,-14-y)*.39*bounce,y+Math.round(sag*3)]);
    return canvas;
  };
})();
return garbagebag_iso;
},
function(){
const hotwaterbottle_iso = (() => {
  // 湯たんぽ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", B: "#575677", S: "#818db3", C: "#deeeff",
    W: "#fffefa", R: "#fa3a48", E: "#bb1531", M: "#781935",
    P: "#ff827e", u: "#ffccd5", F: "#fff4d0"
  };
  const bottle = { x: -21, y: -32, rows: [
    "................BBBBBBBBB..................",
    "..............BBWWWWWWWWWBB................",
    ".............BWWWWWWWWWWWWWB...............",
    "............BWWWCCCCCCCCWWWWB..............",
    "............BCCWWWWWWWWWWWCCB..............",
    "..........MMBCCCCWWWWWWWCCCCBMM............",
    ".........MPPBSCCCCCCCCCCCCCBBPPM...........",
    "........MPPPBSCCCCCCCCCCCSSBBPPPM..........",
    ".......MPPPPBSCCCCCCCCCCSSSBBPPPPM.........",
    ".......MPPPPBSCCCCCCCCCCSSSBBPPPPM.........",
    ".......MPPuPBSSSCCCCCCCCSBBBBPPPPM.........",
    ".......MRPPuuBSSSSSSSSSSSBBBPPPPMM.........",
    ".......MRRPPPuBBSSSSSSSSSBBPPPPMMM.........",
    ".......MERRRRPPPBBBBBBBBBPPPREEMMM.........",
    ".......MEERRRRRRRPPPPPPPRRRREEEMMM.........",
    "........MERRRRRRRRRRRRRRRRRREMMMM..........",
    ".........MRRRRRRRRRRRRRREEEEMMMM...........",
    "........PPMMRRRRRRRRRRRREEEEMMMPR..........",
    "......PPPuuEMMMMMRRRRRRRMMMMMMRRPPE........",
    ".....PPuuFFEERRRRMMMMMMMRREEMMRRRRRR.......",
    "....RPuFFPRRERRRRRRRRRRRRRMMMRRRRRRRRE.....",
    "...EPPFPPRRRRRRRRRRRRRREEEMMRRRRRRRRRRE....",
    "...PPuFPRRRRRRRRRRRRRRREEERRRRRRRRRRRRRM...",
    "..RPuFPRRRRRRRRRRRRRRRRuRERRRRRRRRRRRRRRM..",
    ".ERPPPPRRRRRRRRRRRRRRERuRERRRERRRRRRRRRRE..",
    ".EPPPPRRRRRRRRRRRRRuRERuRERuRERRRRRRRRRRRM.",
    ".RPPPPRRRRRRRRRRRERuRERuRERuRERRRERRRRRRRM.",
    "ERPPPPRRRRRRRRRuRERuRERPRERuRERuRERRRRRRRM.",
    "ERPPPRRRRRRRRERuRERuRERPRERuRERuRERRRERRRMM",
    "EMPPPRRRRRRuRERuRERPRERPRERPRERuRERuRERRRMM",
    "EMPPPRRRRRRuRERuRERPRERPRERPRERuRERuRERRRRM",
    "EMPPPRRRRRRuRERPRERPRERPRERPRERPRERuRERRRRM",
    "EMPPPRRRRRRuRERPRERPRERPRERPRERPRERuRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRERPRERPRERPRERPRERPRERPRERRRRM",
    "EMPPPRRRRRRPRMRPRERPRERPRERPRERPRERPRMRRRRM",
    "EMRPPRRRRRRPRMRPRERPRERPRERPRERPRERPRMRRRRM",
    "EMRPPRRRRRRRRMRPRMRPRERPRERPRERPRMRRRMRRRRM",
    "EMRPPRRRRRRRRMRPRMRPRERPRERPRERPRMRRRMRRRRM",
    "EMRRPPRRRRRREERRRMRPRMRPRERPRMRRRMRREERRREM",
    "EMRRPPRRRRREEERRRMRPRMRPRERPRMRRRMREEERRREM",
    "EMRRPPRRRRRRRRRREERRRMRPRMRRRMRREERRRRRRREM",
    "EEMRPRPRRRRRRRREEERRRMRPRMRRRMREEERRRRREEEM",
    "MEMRRPRRRRRRRRRRRRRREERRRMRREERRRRRRRREREMM",
    "MEEMRRPRRRRRRRRRRRREEERRRMREEERRRRRRREREEMM",
    ".ERMRRRPRRRRRRRRRRRRRRRREERRRRRRRRRREREEMM.",
    ".MERMRRRRRRRRRRRRRRRRRREEERRRRRRRRREREEEMM.",
    ".MMEREEERRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMM.",
    "..MEEREEEERRRRRRRRRRRRRRRRRRRRREEEEEEEEMM..",
    "..MMEERREEEERRRRRRRRRRRRRRRRREEEEEEEEEMMM..",
    "...MMMEMRRREEEEEEEEEEEEEEEEEEEEEEEEEMMMM...",
    "....MMMEMMERREEEEEEEEEEEEEEEEEEEEEEMMMM....",
    ".....MMMMMMMMMEEEEEEEEEEEEEEEEEEMMMMMM.....",
    ".......MMMMMMMMMMMMMMMMMMMMMMMMMMMMM.......",
    "..........MMMMMMMMMMMMMMMMMMMMMMM.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const swell=pulse(t,0,17,21,46);
    warp(bottle,4,(x,y)=>{
      const weight=Math.max(0,Math.min(1,(y+8)/20));
      const wobble=Math.sin(t*Math.PI/21)*weight*pulse(t,16,24,43,58);
      const spread=Math.round(2*weight*swell);
      const u=x-Math.round(wobble);
      const inset=Math.max(0,Math.min(spread,Math.abs(u)-18));
      return [u-Math.sign(u)*inset,y];
    });
    return canvas;
  };
})();
return hotwaterbottle_iso;
},
function(){
const pocketwatch_iso = (() => {
  // 懐中時計　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", W: "#fffefb",
    R: "#f33743", G: "#ffc523", Y: "#ffed76", O: "#d97a12",
    H: "#883b20", a: "#1b2b61", F: "#fffbd0", I: "#ffe1ab",
    J: "#ad531d"
  };
  const watch = { x: -27, y: -31, rows: [
    "......................KKKKK............................",
    "...................KKKGGGGGKKK.........................",
    ".................KKGYYFFFYYYGOKK.......................",
    "................KGYFFFFFFFFFYYGOK......................",
    "...............KGYFFFYGOOOGGYYYGOK.....................",
    "..............KGYFFYJJJJHHHHHGYYGJK....................",
    "..............KYFFYJKKKKKKKKKHOYGOK....................",
    ".............KGYFYJK.........KHGYOJK...................",
    ".............KGFFGK...........KJGGJK...................",
    ".............KGFFOK...........KJGGJK...................",
    ".............KGYFOK...........KJGOJK...................",
    ".............KOYFYK.HHHHHHHHH.KOGOHK...................",
    ".............KJGYYHHYYGGGGGYYHHGGJHK...................",
    "..............KOGHYGGGGGGGGGGGYHJHK....................",
    "..............KJOHGGGGGKKKKKKKKKKKK....................",
    "...............KJHGKKKKGGGYYYYGGGOKKKK.................",
    "................KKKGYYYFFFFFFFFFFYYGGOKK...............",
    "...............KKGYFFFFFFFFFFFFFFFFFFYGGKK.............",
    ".............KKYYFFFFFYYGGGHHHOGGGYYFFFYGOKK...........",
    "............KGYFFFFYGHHOOIIIFIIIOOHHGYYFFYGOK..........",
    "...........KYFFFFYGHOIFFWWWWWWWFFFFIOHOGYFYYOK.........",
    "..........KYFFFWGOIFWWWWWWWWWWWWWWWFFFIOOGYYYGK........",
    ".........KYFFWWHOFWWWWWWDDWWWWWWWWWWWFFFOHOYYYGK.......",
    "........KYFWWGOFWWWWWWWWDDWWWWWWWWBWWWWFFFOOGYYGK......",
    ".......KYFWFGOWWWWWWWWWWDDWWWWWWWWBWWaWWWFFOJGYYOK.....",
    "......KYFWFGOWWWWBWWWWWWDDWWWWWWWWBWaaaWWWFFOJGYGOK....",
    ".....KGFWFGOWWWWWWBWWWWWWWWWWWWWWWWaaaWWWWWFFOJGYGJK...",
    ".....KYFWYOWWWWWWWBWWWWWWWWWWWWWWWaaaaWWWWWWFFOOYYOK...",
    "....KGFWYHIWWWWWWWWWWWWWWWWWWWWWWaaaaWWWWWBWFFIHGYGJK..",
    "....KYWFGOWWWWWWWWWWWWWWWWWWWWWWaaaaaWWWBBWWWFFOJGYOK..",
    "...KGFFYHWWWWWWWWWWWWWWWWWWWWWWWaaaaWWWWWWWWWWFFHOYGJK.",
    "...KYFFGOWWWWWWWWWWWWWWWWWWWWWWaaaaWWWWWWWWWWWFFOJGGOK.",
    "..KJYFFHIWWBBBWWWaBBWWWWWWWWWWaaaaaWWWWWWWWWWWFFIHGGOK.",
    "..KJFFYOWWWWWWWWaaaaBBaWWWWWWaaaaaWWWWWWWWWWWWWFFOOGGK.",
    ".KHGFFYOWWWWWWWWWaaaaaBBaWWWWaaaaWWWWWWWWWWDDDDFFOOGGJK",
    ".KHGFFGOWWWWWWWWWWWaaaaaBBaaaaaaWWWWWWWWWWWDDDDFFOJGGJK",
    ".KJGFFGOWWWWWWWWWWWWWaaaaaaaaaaaWWWWWWWWWWWWWWWFFOJGGJK",
    ".KJGFFGOWWWWWWWWWWWWWWWaaaaaaaaWWWWWWWWWWWWWWWWFFOJGGJK",
    "KHJGFFGOWWWDDDDWWWWWWWWWWWaaaaWWWWWWWWWWWWWWWWWFFOJGGJK",
    "KHJGFFGOWWWDDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFOJGGJK",
    "KHJGYFGOFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFOJGOHK",
    "KHJJYFYOFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFOOGOOK",
    "KHJJYFYHIWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBFFIHOGOK.",
    "KHJGGFFGOFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFOJGGJK.",
    "KHHGOYFGHFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFFHOGOHK.",
    ".KHJGGFYOOFWWWWWBWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFOHOYJOK.",
    ".KHJGOYFGHIFWWBBWWWWWWWWWWWWWWWWWWWWWWWWWWWFFFIHOYOHK..",
    ".KHJJGGYYGOFFWWWWWWWWWWWWWWWWWWWWWWWWWBWWWFFFFOJGYJOK..",
    ".KHHJGOYYYOOFFWWWWWWWWWWWWWWWWWWWWWWWWWBWFFFFOHOYOHK...",
    "..KHJJGOYYGJOFFFWWWWWWBWWWWWWWWWWWWWWWWBFFFFOHOGYJOK...",
    "..KHHJJGGYYGJOFFFFWWWWBWWWWWWWDDWWWWWFFFFFFOHOGYJOK....",
    "...KHJJJJGYYGOOFFFFFWWBWWWWWWWDDWWWFFFFFFFOHOYYJOOK....",
    "...KHHJJJJGYYGOHOFFFFFFFWWWWWWDDFFFFFFFFOHJOYOJOOK.....",
    "....KHHJJJJOGYYGJOIFFFFFFFFFFFDDFFFFFFIOHOYYOJOOK......",
    ".....KHHJJJJOGYYGOJHOIFFFFFFFFFFFFFIOHHJOYGOJOOK.......",
    "......KHHJJJJJOGYYGOOHHOOIIIFIIIOOHHJOOGGOJHOOK........",
    ".......KHHJJOOOOOGGYGGOOJJJHHHHJJJOOGGGOJHOOOK.........",
    "........KHHJOGGOOJOGGGGGGGGGGGGGGGGGOOJHOOOOK..........",
    ".........KHHOOOGGOOJJOOGGGGGGGGGOOOJJHOOOOOK...........",
    "..........KHHHOOOGGJJJJJJJJJJJJJHHJOGGGOOHK............",
    "...........KKHHHOOJGGGGGGJJJJJJJGGGGOOOHKK.............",
    ".............KKHHHJJJJJJJGGGGGGGJJOOOHKK...............",
    "...............KKHHHHHJJJJJJJJJJJHHHKK.................",
    ".................KKKKHHHHHHHHHHHKKKK...................",
    ".....................KKKKKKKKKKK......................."
  ] };
  const pin = { x: -2, y: 3, rows: [
    "..HHH..",
    ".HFFYH.",
    "HFFFYGH",
    "HYYYGOH",
    "HGYGGHH",
    ".HOOHH.",
    "..HHH.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    const t = frame % 84;
    paint(watch);
    const angle=Math.floor(t/2)*Math.PI/21-Math.PI/2-.16;
    const dx=Math.cos(angle),dy=Math.sin(angle);
    stroke(1-Math.round(dx*5),6-Math.round(dy*4),1+Math.round(dx*15),6+Math.round(dy*13),1,"R");
    paint(pin);
    if(t>16&&t<27)shine(-19,-6,Math.min(3,27-t,t-16));
    return canvas;
  };
})();
return pocketwatch_iso;
},
function(){
const sleepingbag_iso = (() => {
  // 寝袋　62コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", W: "#ffffff", G: "#ffbf24", Y: "#fff18b",
    O: "#e67926", H: "#773520", b: "#1552af", a: "#15295e",
    c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const bag = { x: -27, y: -31, rows: [
    "............ccccccccccc...............................",
    "..........ddddddddddccccc.............................",
    "........dddnnnndddddddcccc............................",
    "......cddnnnnnnddddddddccccc..........................",
    ".....ddnnnnnnnndddddddddcccc..........................",
    "....ddnnnnnnnnnddddddddddcccc.........................",
    "...cdnnnnnnnnndddaaaaaaaaccccc........................",
    "...dnnnnnnnnndaaaaaaDDDaaaaccca.......................",
    "..ddnnnnnnnnaaaaDDDDDDDDDDaacca.......................",
    "..ddnnnnnndaaaDDDDDDDDDDDDDDacaa......................",
    ".cddnnnndaaaDDDDDDDBBBBBBBBDDaca......................",
    ".dddddddaaaDDDDDBBBBBBBBBBBBDaba......................",
    ".dddddddaaDDDDDBBBBBSSSSSBaaBDba......................",
    "bddddddaaDDDDBBBBSSSSSSSaaaaaaaaa.....................",
    "cdddddaaDDDDBBBBSSSSSaaadddddddDDDDD..................",
    "bcddddaaDDDBBBBSSSaaadddddddddDHHYHHD.................",
    "bcdddaaDDDBBBBSSaacdddddddddddDHYYYHHD................",
    "bcdddaaDDDBBBaaacdddddddddddddDGYYYYHD................",
    ".ccddaaDDBaaaacdddddddddddddddDHGYYYGHD...............",
    ".bccdaaDaaaaadddddddddddddddddDHGYHYYHD...............",
    ".bbccaaaaaadddddnnnnddddddddddDHGGYOYHD...............",
    ".abaaaaaaadddnnnWWnndddddddddddDHGGYGGD...............",
    "..bbaaaaadddnnWWnnnndddddddaaaaDHHGGGHDa..............",
    "..abaaaaddnnWWnnnnndddddaaadddddDHHGHHDAa.............",
    "...abaaddnnWnnnnndddddaacddddddddDDDDDADDa............",
    "....aadddWWnnnnnddddaacddddddddddddddDDBDba...........",
    "....adddWnnnnddddddacdddddddddddddddddDBDAba..........",
    "....addddddddddddaadddddddddddddddddddDAADDa..........",
    "....adddddddddddacddddddddddddddddddddcDDBDD..........",
    "....addddddddddaddddddnndddddddddddddaaaDDBA..........",
    "....acddddddddadddddnndddddddddddaaaaddddAADD.........",
    "....accccccccaddddnnddddddddddaaaddddddddDDBDDa.......",
    "....aacbccccaddddnddddddddddaacdddddddddddDDBADa......",
    "....aabcbbbadddnndddddddddaacddddddddddddddAABDba.....",
    ".....aabbccaddnddddddddddacdddddddddddddddddDBDDa.....",
    ".....aaabbaddddddddddddaadddddddddddddddddddDDBADa....",
    "......aaaaadddddddddddacddddddddddddddddddddcAABDD....",
    ".......aaaacdddddddddaddddddnndddddddddddddcccDDBD....",
    "........aaaacdddddddadddddnndddddddddddaaaaaaaaDBAD...",
    "...........acccccccaddddnnddddddddddaaacdddddddAABD...",
    "...........acbccccaddddnddddddddddaacdddddddddddDBDD..",
    "...........aabbbbbaddnndddddddddaacdddddddddddddDDBAa.",
    "...........aaabbcaddnddddddddddacddddddddddddddddAADD.",
    "............aaabbaddddddddddddaddddddddddddddddddDDBDa",
    ".............aaaaadddddddddddadddddddddddddddddddcDBDA",
    "..............aaaacdddddddddadddddnnddddddddddddccDAAD",
    "...............aaaccddddddcaddddnndddddddddddddccccDBD",
    ".................abcccccccadddnnddddddddddddddcccccDBA",
    ".................aabcccccadddndddddddddddddddccccccAAD",
    ".................aabbbbbbadnndddddddddddddddccccccbDBD",
    "..................aabbbbadndddddddddddddddcccccccbbDBD",
    "..................aaaabbadddddddddddddddccccccccbbbDDD",
    "...................aaaaaacddddddddddddcccccccccbbbaDDD",
    "....................aaaaaccddddddddcccccccccccbbbbaaaa",
    "......................aaaacccccccccccccccccccbbbaaaaa.",
    ".........................acccccccccccccccccbbbbaaaaa..",
    "........................abaccccccccccccccbbbbbaaaaa...",
    ".........................abbbbbbbcccccbbbbbbaaaaaa....",
    "..........................aaabbbbbbbbbbbbbaaaaaaa.....",
    "..........................aaaaabbbbbbbbaaaaaaaaa......",
    "...........................aaaaaaaaaaaaaaaaaaaa.......",
    ".............................aaaaaaaaaaaaa............",
    "...............................aaaaaaaa..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    warp(bag,3,(x,y)=>{
      const lag=Math.max(0,y+7)*.33;
      const lift=pulse(t-lag,0,10,19,36);
      const fill=Math.max(0,Math.min(1,(y+11)*.15));
      const center=y*.65-1;
      return [center+(x-center)/(1+.12*lift*fill),y];
    });
    return canvas;
  };
})();
return sleepingbag_iso;
},
function(){
const watercanister_iso = (() => {
  // ポリタンク　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", u: "#ffc4bc"
  };
  const tank = { x: -28, y: -32, rows: [
    "........................................KKKKKK............",
    "......................................KKCCCCCCK...........",
    "...................................KKKCCWWWWWWCK..........",
    ".................................KKCCCWWCCCCCCWCK.........",
    "...............................KKCCWWWCCCAAAACCWCK........",
    "..............................KCCWWCCCCAACCCCACCCCK.......",
    ".............................KCWWCCCCAACCCCCCCACCCK.......",
    "............................KCWCCCCAACCCCSSCCCCCCCK.......",
    "...........................KCWCCCAACCCCSBBSSCCCCCCK.......",
    "..........................KCWCCAACCCCSBBSBKSCCCCCCK.......",
    ".........................KCWCCCACCCSBBKKKKBSCCCCCSK.......",
    "........................KKCWCCCACCBBKK...KBSSCCCCSK.......",
    "......................KKCCCWCCCACSBK......KSSCCCCSKK......",
    "....................KKCCWWCWCCCACSBK....KKWSSCCCCSCBKK....",
    ".................KKKCCWWWWWCCCCACSBK..KKWWWSSCCSSSWCCBK...",
    "...............KKCCCWWWWWWWCCCCCCSBKKKWWWWWSSSSSSWWWWCBK..",
    ".............KKCCWWWWWWWWWWCCCCCSSBKWWWWWWWSSSSWWWWCCCCK..",
    "..........KKKCCWWWWWWWWWWWCCCCCCSSWWWWWWWWWSSWWWWCCCCCCBK.",
    "........KKCCWWWWWWWWWWWWWWCCCCSSSSWWWWWWWWWWWWWCCCCWCCCBK.",
    "......KKCWWCCCCCCCCCWWWWWWCCSSSSWWWWWWWWWWWWWCCCCWWCCCCCBK",
    "....KKCCWCCCCCCCCCCCCCWWWWSSSSWWWWWWWWWWWWWCCCCWWCCCCCCBBK",
    "...KCCCWCCCCCCCCCCCCCCCWWWSSWWWWWWWWWWWWWCCCCWWCCCCCCCCBBK",
    "...KCWWCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWWWCCCCWWCCCCCCACCCBBK",
    "..KWWWWCCCCCCCCCCCCCCCCCWWWWWWWWWWWWWCCCCWWCCCCCWCSACCCBBK",
    "..KCWWWACCCCCCCCCCCCCCCBWWWWWWWWWWWCCCCWWCCCCCCWCCCACCCBBK",
    ".KCCCCWSCCCCCCCCCCCCCCSBWWWWWWWWWCCCCWWCCCCCCCWCCCSACCCBBK",
    ".KWCCCCSACCCCCCCCCCAASBBWWWWWWWCCCCWWCCCCCCACCWCCSSACCCBBK",
    "KCCWWCCCAAAACCCCCCASSBBWWWWWWCCCCWWCCCCCCASSCWCCCSSACCCBBK",
    "KBCCCWWCCAAAAAAAAASSSBWWWWWCCCCWWCCCCCCASSACWCCCSASACCCBBK",
    "KBSACCCWWCCCAAAAAASWWWWWWCCCCWWCCCCCCASSAACWCCCSSASACCCBBK",
    "KBSAAACCCWWCCCWWWWWWWWWCCCCWWCCCCCCASSAAACWCCCSSAASACCCBBK",
    "KBSAAAAACCCWWCCCCCCCCCCCCWWCCCCCCASSAAAACWCCCSSAAASACCCBBK",
    "KBSAAACAAACCCWWCCCCCCCCWWCCCCCCASSAAAAAACWCCCSAAAASACCCBBK",
    "KBSAAACAAAAACCCWWWWWWWWCCCCCCASSAAAAAAACWCCCSAAAAASACCCBBK",
    "KBSAAACAAAAAAACCCCCCCCCCCCCASSAAAAAAAACWCCCSSAAAASAACCCBBK",
    "KBSAAACAAAAAAAAAACCCCCCCCCCCAAAAAAAAACWCCCSSAAAAASAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCAWWWCCCCCCCAACWCCCSSAAAAAASAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCCCCCWWWWWWCCCWCCCCSAAAAAAASAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCACCCCCCCCCWWWWWWCCCCCCCAAASAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCSSCCCCCCCCCCWCCCWWWWWWCCCCSAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCASSSSCCCCCCWCCCCCCCCCCWWWWCAACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCAASSSSSSSSWCCCCCCCCCCCCCCCCCACCCBBK",
    "KBSAAACAAAAASAAAACWWWWCAAAAAASSSWCCCCSSSCCCCCCCCCCSACCCBBK",
    "KBBAAACAAAAASAAAACWWWWCAAAAAAAAWCCCCSSSSSSSSSSCCCSAACCCBBK",
    "KBBAAACAAAAASAAAACWWWWCAAAAAAACWCCCSSAAAAAAAASSSSAAACCCBBK",
    "KBBAAACAAAAASAAAACWWWWCAAAAAACWCCCSSAAAAAAAASSSAAAACCACBBK",
    "KBBAAACAAAAASAAAAAWWWWCAAAAAAWCCCCSAAAAAAASSSAAAACCCACBBK.",
    "KBBAAACAAAAASAAAAAWWWWCAAAAAWCCCCSAAAAAASSSAAAACCCAACBBBK.",
    "KBBAAACAAAAASAAAAAWWWWCAAAAWCCCCSSAAAASSSAAAACCCAACCBBBK..",
    "KBBAAACAAAAASAAAAAWWWWCAAAWCCCCSSAAAASSAAAACCCAACCBBBBBK..",
    "KBBAAAACCAAASAAAAAWWWWCAACWCCCSSAAASSAAAACCCAACCBBBBBKK...",
    "KBBAAAAAASSASAAAAAWWWWCAAWCCCCSAASSAAAACCCAACCBBBBBKK.....",
    "KBBSAAAAAAASSAAAAAWWWWCAWCCCCSASSAAAACCCAACCBBBBBKK.......",
    "KBBSAAAAAAAAAAAAAAWWWWCCCCCCSSSAAAACCCAACCBBBBBKK.........",
    "KBBSSAAAAAAAAAAAAAWWWWCACCCSSAAAACCAAACCBBBBBKK...........",
    ".KBSSSAAAAAAAAAAAAWWWWCSSCSSAAACCAACCCBBBBBKK.............",
    ".KBSSSSSAAAAAAAAAAWWWWCASSSAACCAACCBBBBBBKK...............",
    ".KBBSSSSSSAAAAAAAAWWWWCAASACCAACCBBBBBBKK.................",
    "..KBBBSSSSSSAAAAAAWWWWCAACCAACCBBBBBKKK...................",
    "...KKBBBSSSSSSAAAAWWWCCCCAACCBBBBBKK......................",
    ".....KKBBBSSSSSSAAWCCCCAACCBBBBBKK........................",
    ".......KKBBBSSSSSSCCCAACCBBBBBKK..........................",
    ".........KKBBBSSSSSSCCCBBBBBKK............................",
    "...........KKBBBBBBBBBBBBBKK..............................",
    ".............KKKKKKKKKKKKK................................"
  ] };
  const stopper = { x: -23, y: -21, rows: [
    ".....KKKKKKKKKKK.....",
    "...KKPPPPPPPPPPPKK...",
    "..KPPPPuuuuuRPPPPPK..",
    ".KPPPuuRRRRRRRRRPPPK.",
    "KPPuuRRRRRRRRRRRRRPPK",
    "KPPRRRRRRRRRRRRRRRPPK",
    "KPPRRRRRRRRRRRRRRRPPK",
    "KRPPPRRRRRRRRRRRPPPMK",
    "KRRPPPPPRRRRRPPPPPEMK",
    "KRRRRRPPPPPPPPPRREEMK",
    "KERRRRRRRRRRRRRRREEMK",
    "KERRRRRRRRRRRRRRREMMK",
    ".KRRRRRRRRRRRRRRMMMK.",
    "..KRRRRRRRRRREEEMMK..",
    "...KKRRRRRRRREEEKK...",
    ".....KKKKKKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const t = frame % 48;
    const twist=pulse(t,2,14,18,32);
    const up=-Math.round(3*twist);
    paint(tank);
    for(let y=-11+up;y<-7;y++){
      span(-21,y,17,"B");
      span(-20,y,15,y%2?"S":"C");
    }
    paint(stopper,0,up);
    for(let i=0;i<3;i++){
      const x=-19+i*4+Math.round(7*twist)%4;
      stroke(x,-11+up,x,-9+up,1,"E");
      dot(x+1,-11+up,"P");
    }
    return canvas;
  };
})();
return watercanister_iso;
}
]);
