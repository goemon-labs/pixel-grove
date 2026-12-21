window.pixelBatch("1501-iso",[
function(){
const piggybank_iso = (() => {
  // 豚の貯金箱　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", S: "#ee5d83", W: "#fffefa", M: "#8b2442",
    q: "#291326", p: "#ff8293", u: "#ffbbbe", r: "#c93962"
  };
  const pig = { x: 0, y: 0, rows: [
    "...............................................KKKK..........",
    "................................KK............KqqqqK.........",
    "..............................KKMMKKK.......KKqMMMMqK........",
    ".........................KKKKKMMMppMMK.....KqqMMMMMqK........",
    ".....................KKKKuuuuuMppuupMMK...KqMMMuuuMqK........",
    "...................KKuuuuuuuuuMuWWWupSMKKKqMMMupppMqK........",
    ".................KKuuuuuuuqqrMpupprpuupMMqMMMMuprpMMqK.......",
    "................KuuuuuuuqqqqqMupprrrppupMMMMMupprppMqK.......",
    "..............KKuuuuuuqqqqqqqMuprrrrrrpppMMpMuprrppMqK.......",
    ".............KpuuuuuqqqqqqqruppprrrrrrrppSMpppprrrpMqK.......",
    ".....KKKK...KpuuuuqqqqqqqrruuppprrrrrrrrSSMupprrrrpMqK.......",
    "....KqqqqK..KuuuuurqqqqrruuuMppprrrrrrrrSSMpppprrrpMqK.......",
    "...KquuupqKKpuuuuWWrqrruuuuuMSpprrrrrrrSSMMppppprrMqK........",
    ".KKqupMMppqppuuuWWWWWuuuuuuuMMpprrrrrrrSSMMpppppppMqK........",
    "KqqqpqqKqpqppuuWWWWWWWuuuuuuuMppprrrrrSSSMMuuuppppMqK........",
    "KqpqpqKKqppppuuWWWWWWuuuuuuuuMMppprrrrSSMMppppuupppqK........",
    "KqpqpqqqprppuuWWWWWWuuuuuuuuuuMMSpprrSSMMMppppppupppK........",
    ".KqpuppprqppuuuWWWWuuuuuuuuuuuMMMSSpSSSMMpppppppppqqK........",
    "..KqrprrqpppuuuuuuuuuuuuuuuuuuuMMMSSSSMMpppppppppqqWqK.......",
    "...KqrpprpppWWWuuuuuuuuuuuuuuuuuMMMMSMMMpppppppppqqqqK.......",
    "....KqrpppppWWWpuuuuuuuuuuuuuuuuppMMMMMppppppppppqMMqK.......",
    ".....KqMrpppWWWppuuuuuuuuuuuuuuuppppppppppppppppppqqpK.......",
    "......KqqSpppppppppuuuuuuuuuuuuupppppqqqppppppppppppprK......",
    ".......KKSpppppppppppppuuuuuuuuuppppqqWWqppppppMMMMMMMKKK....",
    "........KrppppppppppppppppppppppppppqqWWqpppMMMMrrrrrrMMMK...",
    ".........KSpppppppppppppppppppppppppqqqqqppMMMrrrpuuuuuuuMK..",
    ".........KSSppppppppppppppppppppppppqMMMqpMMMrrpuuuWWuuuuuMK.",
    ".........KrSSppppppppppppppppppppppppqqqpMMMrrpuWWWuuuuuuuMK.",
    "..........KrSSpppppppppppppppppppppSSSppMMMrrpuWuuuuuuuMuuMK.",
    "..........KrrSSSpppppppppppppppppSuuuuSMMMMrruWuuuuuuuMMMupMK",
    "...........KrrSSSSppppppppppppppSSSSSSSMMMrrpuuuuMuuuuMMMppMK",
    "...........KrrSSSSSSpppppppppppppSSSSSMMMMrrpuuuMMMuuuMMMppMK",
    "............KrrSrSSSSSSSpppppppppppSSSMMMMrrpuuuMMMuuuuMpppMK",
    "............KqrrSSrrSSSSSSSSSSSSSSSSppMMMMrrppuuMMMuupppppMK.",
    "............KqprrrSrrrrSSSSSSSSSSSSSSppMMMMrrppppMppppppppMK.",
    "............KqppMrrSSrrrrrrrrrrrrrrrrrrMMMMrrpppuuuppppppMK..",
    "............KqpupMMrrSSrrrrrrrrrrrrrrrrrMMMMrrppppppppppMK...",
    "............KqpuppMMMMrSSSrrrrrrrrrrrrrrrMMMMrrrpppppprMK....",
    "............KqpupppMMMMMMMSSSSSSSSSSrMMMMMMMMMMrrrrrrMMK.....",
    "............KqrppppppMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK......",
    "............KqrppppprMMMMMMMMMMMMMMMMMMMMMMMprMMqKKKK........",
    ".............KqqpppprqqKKKMMMMMMMMMMMMMMMMppprqqK............",
    "..............KKqqqqqKK...KKKMMMMMMMMMMqKqqqqqKK.............",
    "................KKKKK.......KqpuppppprMqKKKKKK...............",
    "............................KqpuppppprMqK....................",
    "............................KqrppppppMMqK....................",
    "............................KqrppppprMMqK....................",
    ".............................KqqpppprqqK.....................",
    "..............................KKqqqqqKK......................",
    "................................KKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const t = frame % 52;
    const sway=pulse(t,3,14,17,24)-.65*pulse(t,22,29,30,38);
    turn(pig,30,43,sway*.095*180/Math.PI,0,-Math.round(1.6*Math.abs(sway)),true);
    if(t>=40&&t<=48){
      const x=12+(t-40)*2;
      shine(x,20-Math.round((x-12)*.32),Math.min(2,t-40,48-t));
    }
    return canvas;
  };
})();
return piggybank_iso;
},
function(){
const latexballoon_iso = (() => {
  // 風船　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a142a", W: "#fffefa", R: "#f92942", E: "#bf1134",
    M: "#851437", P: "#ff696d", p: "#ffacaa"
  };
  const rubber = { x: -20, y: -23, rows: [
    "................KKKKKKKKK................",
    ".............KKKRRRRRRRRRKKK.............",
    "...........KKRPPRRRRRRRRRRRRKK...........",
    ".........KKPPRRRRRRRRRRRRRRRRRKK.........",
    "........KRPRRPPPPPPPRRPPRRRRRRRRK........",
    ".......KPRPPPPPPPPPPPRRRPPRRRRRRRK.......",
    "......KPRPPpppppPPPPPRRRRRPPRRRRRRK......",
    ".....KPPPpWWWWpppPPPPPRRRRRRPRRRRRRK.....",
    "....KRPPpWWWWWWpppPPPPRRRRRRRPPRRRREK....",
    "...KRRPpWWWWWWWpppPPPPRRRRRRRRRPRRRREK...",
    "..KRRPpWWWWWWWWpppPPPRRRRRRRRRRRRRRREEK..",
    "..KRPPWWWWWWWWWppPPPPRRRRRRRRRRRRRRREEK..",
    ".KRRPpWWWWWWWWpppPPPRRRRRRRRRRRRRRRREEMK.",
    ".KRPPpWWWWWWWpppPPPRRRRRRRRRRRRRRRRREEEK.",
    ".KRPPpWWWWWWpppPPPPRRRRRRRRRRRRRRRRRREEK.",
    "KRRPPPpWWWWpppPPPPRRRRRRRRRRRRRRRRRRREEMK",
    "KRRRPPPpppppPPPPRRRRRRRRRRRRRRRRRRRRRPEMK",
    "KRRRPWPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRPEMK",
    "KRRRWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRPEMK",
    "KRRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK",
    "KRRRWWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK",
    "KRRRRWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK",
    "KRRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPMMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRpMMK.",
    ".KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPpMMK.",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRpMMK..",
    "..KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPpMMK..",
    "...KERRRRRRRRRRRRRRRRRRRRRRRRRRRRPpMMMK..",
    "...KMERRRRRRRRRRRRRRRRRRRRRRRRRRRPMMEK...",
    "...KMMERRRRRRRRRRRRRRRRRRRRRRRRRPMMEMK...",
    "....KMMERRRRRRRRRRRRRRRRRRRRRRRPMMEEK....",
    "....KMMMERRRRRRRRRRRRRRRRRRRRRMMMEEK.....",
    ".....KMMEMERRRRRRRRRRRRRRRRRMMMMEEMK.....",
    "......KMMEERMRRRRRRRRRRRRRMMMMEEEMK......",
    ".......KMMEERRMMRRRRRRRMMMMMEEEMMK.......",
    "........KMMEEEREEMMMMMMMMEREEEMMK........",
    ".........KKMMEERREEEEEEERREEEMMK.........",
    "...........KMMMEERREERRREEEMMKK..........",
    "............KMMMMEEEEEEEEMMMK............",
    ".............KMMMMMEEEMMMMKK.............",
    "..............KKMMPPPRRMMK...............",
    "................KKRRRRRKK................",
    ".................KMMRMMK.................",
    ".................KMRRRMK.................",
    "................KMRPRRRMK................",
    "................KMMMMMMMK................",
    ".................KKKKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 33, 1, 1);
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
    const t = frame % 48;
    const wave=t*Math.PI/24;
    const x=Math.round(3*Math.sin(wave)),y=-Math.round(1.6*Math.sin(wave+.4));
    for(const [width,color] of [[3,"K"],[1,"W"]]){
      let u=x,v=y+21;
      for(let k=1;k<=12;k++){
        const i=x+Math.round(k*(.28*Math.cos(wave-k/5)-.3*Math.sin(k/2)));
        stroke(u,v,i,v+1,width,color);
        u=i;
        v++;
      }
    }
    turn(rubber,0,20,Math.sin(wave-.8)*.045*180/Math.PI,x,y,true);
    return canvas;
  };
})();
return latexballoon_iso;
},
function(){
const coilspring_iso = (() => {
  // コイルばね　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const back = { x: -23, y: -9, rows: [
    "......................KKKKKKKKKKKK.............",
    ".................KKKKKSSSSSSSSSSSSKKKKK........",
    "..............KKKSSSSSSBBBBBBBBBBBBBBBBKK......",
    "...........KKKSSSSSSSSBBBBBBBBBBBBBBBBBBBKK....",
    ".........KKSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBBK...",
    ".......KKSSSSSBBBBBBBBBDDDDDDDDDDDBBBBBBBBBBK..",
    "......KSSSSSBBBBBBBBBBBDDDDDDDDDDDDDDDBBBBBBBK.",
    ".....KSSSSBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDBBBBBK.",
    "....KSSSBBBBBBBDDDDDKKKKKKKKKKKKKKKKDDDDBBBBBBK",
    "...KSSSBBBBBBDDDKKKK................KKKDBBBBDDK",
    "..KSSSBBBBBDDDKK......................KBBBDDDDK",
    "..KSSBBBBDDDKK.........................KDDDDDK.",
    ".KSSBBBBDDKK............................KDDDK..",
    ".KSBBBBBDK...............................KKK...",
    "KSBBBBBDK......................................",
    "KSBBBBBBK......................................",
    "KBBBBBBBK......................................",
    ".KBBBBDK.......................................",
    ".KBBDDDK.......................................",
    "..KKKKK........................................"
  ] };
  const front = { x: -23, y: -4, rows: [
    "...KKK.........................................",
    "..KAWWK........................................",
    ".KAAWCCK.......................................",
    "KAAACCCAK......................................",
    "KAAACAAAK......................................",
    "KAAACAAAK......................................",
    "KAAACACCWK.....................................",
    ".KAAACCCWKK..............................KKK...",
    ".KAAAACCWWWK............................KAAAK..",
    "..KSAAACWWWWKK.........................KAAAAAK.",
    "..KSAAAAWWWWWWKKK.....................KAAAAASSK",
    "...KAAAAWWWWWWWWWKKKKK.............KKKCAAASSSSK",
    "....KAAACWWWWWWCCWWAAAKKKKKKKKKKKKKACCCAAASSSBK",
    ".....KAACCCWWWWCCCCAAAAAAAAAAAAAAAAACCAAASSSBK.",
    "......KKAACCCWWAACCAAAAAAAAAAAAAAAAAAAASSSSBBK.",
    "........KKAAACCAAAAAAAAAAAAAAAAAAAAAAAASSBBDK..",
    "..........KKAAAAAAASSSSSSSSSSSSSSSSSASSBBBKK...",
    "............KKKSSSSSSSSSSSSSSSSSSSSBSSBBDK.....",
    "...............KKKSBBBBBBBBBBBBBBBBBBBKKK......",
    "..................KKKKKKKKDDDDDKKKKKKK.........",
    "..........................KKKKK................"
  ] };
  const end = { x: 15, y: -4, rows: [
    "....K....",
    "..KKCKK..",
    ".KWWWCAK.",
    ".KWCCCAK.",
    "KACCCASDK",
    ".KAAASBK.",
    ".KSSSBDK.",
    "..KKDKK..",
    "....K...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 19, 1, 1);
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
    const t = frame % 42;
    const press=pulse(t,2,13,16,21);
    const rebound=pulse(t,19,22,23,28)-.5*pulse(t,27,29,31,36);
    const height=1-.33*press+.055*rebound;
    const width=1+.055*press;
    const level=i=>Math.round(40-(40-6.7*i)*height);
    for(let i=0;i<6;i+=2)stretch(back,0,0,width,1,0,level(i));
    paint(end,Math.round(19*(width-1)),level(0));
    for(let i=1;i<6;i+=2)stretch(front,0,0,width,1,0,level(i));
    paint(end,Math.round(19*(width-1)),level(6));
    return canvas;
  };
})();
return coilspring_iso;
},
function(){
const pulley_iso = (() => {
  // 滑車　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#8893b6",
    A: "#abc4e5", C: "#daeaff", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", O: "#d97a12", H: "#883b20", q: "#363047",
    T: "#f79f2a", I: "#ffe1ab", J: "#ad531d"
  };
  const shackle = { x: -20, y: -31, rows: [
    "..................KKKKK................",
    "...............KKKRRRRRKKK.............",
    "..............KRPPPPPPPPREK............",
    ".............KPPWWWPPPPPPREK...........",
    "............KPPWPPPPPPPPPPREK..........",
    "...........KRPWPPPREEERPPPPREK.........",
    "...........KPPPPPEEMMMEERPPREK.........",
    "...........KPPPPEEMKKKMMERPPEK.........",
    "..........KRPPPREKK...KKMEPPREK........",
    "..........KRPPPEK.......KMPPREK........",
    "..........KRPPPEK.......KMRPREK........",
    "..........KRPPPK.........KRPRMK........",
    "..........KRPPPRKKKKKKKKKERREMK........",
    ".........KMRRRRRRRRRRRRRREEEEMKKK......",
    "........KRPMMPPPDTTTTODPPPPPPEEEEK.....",
    ".......KRPRRRTTGGGGIIGTTTORMMMPEEEKK...",
    ".....KKRPRRTGGGIIIIYYYGGGTTOEEEPPEEEK..",
    "....KRPPRTGGIIIYYYYYYYYYYGGTTOEEEEEEEK.",
    "...KRPRRGGYIYYYYYYYYYYYYYYYGGTOEEEEEEEK",
    "..KRPRTGGYIYYYYGGTTTTTTGGGYYGGTOJEEEEEK",
    ".KRPRRGGIIYYGGTJJJJJJJJJOTGGGGGTOEEEEEK",
    ".KRRRGGIYYYGTJJJJJJHHHHHJJOTGGGGTOEEEEK",
    ".KMRTGIYYYTJJJJDDDDDDDDDHHJJOTGGGTOEEMK",
    "..KTGYYYYTOJJDDDDDDDDDDDDDHHJOTGGTOJEMK",
    "..KTGYYYGOJDDDDDDDDDDDDDDDDDHJOTGGTOEMK",
    ".KTGYYYGOJDDDDDDDDDDDDDDDDDDDHJTGGTOJMK",
    ".KTGYYYTJDDDDDDDDDDDDDDDDDDDDDHOTGTOJMK",
    ".KTYYYGODDDDDDDDDDDDDDDDDDDDDDDJTGTTJMK",
    ".KGYYYTJDDDDDDDDDDDDDDDDDDDDDDDHOTTTOK.",
    "KTGYYYTDDDDDDDDDDDDDDDDDDDDDDDDDJTTTOJK",
    "KTGYYGTDDDDDDDDDDDDDDDDDDDDDDDDDJTTTOJK",
    "KTGYYGODDDDDDDDDDDDDDDDDDDDDDDDDJTTTOJK",
    "KTGYYGODDDDDDDDDDDDDDDDDDDDDDDDDJTTTOHK",
    "KOGGYGTDDDDDDDDDDDDDDDDDDDDDDDDDJTTTOHK",
    "KOTGYGTDDDDDDDDDDDDDDDDDDDDDDDDDJTTOJHK",
    "KJTGYYGDDDDDDDDDDDDDDDDDDDDDDDDDOTTOJHK",
    ".KOGGYGODDDDDDDDDDDDDDDDDDDDDDDJOTTOHK.",
    ".KOTGYGTDDDDDDDDDDDDDDDDDDDDDDDOTTOJHK.",
    ".KOOTGGGTDDDDDDDDDDDDDDDDDDDDDJTTTOJHK.",
    ".KJOTGGGGODDDDDDDDDDDDDDDDDDDJOTTOJHHK.",
    "..KOOTGGGTODDDDDDDDDDDDDDDDDJOTTOJHHK..",
    "..KJOOTGGGTOJDDDDDDDDDDDDDHOOTTOOJHHK..",
    "...KJOOTGGGGTOJDDDDDDDDDJJOTTTOOJHHK...",
    "....KJJOTTGGGTTOOJJJJJJOOTTTTOJJHHK....",
    ".....KOOOOTTGGGTTTTTTTTTTTTOOJHJJK.....",
    ".....KJJOJOOTTTTTTTTTTTTTOOJJHJHHK.....",
    "......KKJOOJOOOOTTTTTOOOOJJHJJHKK......",
    "........KJJJJJJJJOOOJJJJHHJJHHK........",
    ".........KKJJJJJJHHHHHJJJJHHKK.........",
    "...........KKJJJJJJJJJHHHHKK...........",
    ".............KKKDJJHHHDKKK.............",
    "................KKKKKKK................"
  ] };
  const drum = { x: -15, y: -15, rows: [
    "............KKKKKKK............",
    ".........KKKGGGGGGOKKK.........",
    "........KGYYIIIIIIYYGOK........",
    "......KKYIIIIIIIIIIIYYGKK......",
    ".....KGYIIIIYGGOOGGYIIYGOK.....",
    "....KGIIIIGGOOqqqOOTOYYYGOK....",
    "...KGIIIYGOOOqqqqqOOOTGYYGJK...",
    "...KYIIYGOOOOHqqqHOOOOOGYYGK...",
    "..KYIIYGOOOOOHHHHHOOOOOOGYGOK..",
    ".KTIIIGqqqOOOGYYYGOOOqqqOGYGJK.",
    ".KYIIGqqqqqOGGGGYYOOqqqqqOYGOK.",
    ".KYIIGHqqqHGGGGGGYYOHqqqHJGYOK.",
    "KOYIYOHHHHYGGGGGGYYOJHHHHOOYGHK",
    "KGIIGOGHHHGGGGGGYYYOJHHHGOJGGJK",
    "KGIIGOOGGYYGGGGYYYOOJHGGOOJGGJK",
    "KGIIOOOOOOYYYYYYYYOOJHOOOOJGGJK",
    "KGIIOOOOOOYYYYYYYOOJJHOOOOJGGJK",
    "KGYIGOOqqqOYYYYOOOJJHqqqOOJGOHK",
    "KJYIGOqqqqOOOOOOOJJHHqqqqOOGOHK",
    ".KGIYOHqqqHJJOJJJJHHHqqqHJOGJK.",
    ".KGYYOHHHHHOHJJJHHHOHHHHHJGOJK.",
    ".KJYYYGHHHGOOOHHHOOOGHHHGOGOHK.",
    "..KGYYGGGGOOOqqqqqOOOGGGJGOJK..",
    "...KGYYOJOOOOHqqqHOOOOJJGGJK...",
    "...KOGYYOJOOOHHHHHOOOJJGGOHK...",
    "....KOGYYGOJOGHHHGOJJOGGOHK....",
    ".....KJOGYGGOJGGGJOOGGOJHK.....",
    "......KKOGGGGGGGGGGGOOJKK......",
    "........KJJOOGGGGOOJJHK........",
    ".........KKKHJJJJHHKKK.........",
    "............KKKKKKK............"
  ] };
  const cheek = { x: -16, y: -15, rows: [
    "......K..........................",
    "....KKMK.........................",
    "..KKMMEK..................K......",
    ".KMMEERK.................KMKK....",
    "KMEERRRK.................KMEMKK..",
    "KMERPRRMK................KMPEMMK.",
    "KMMRPRREK................KMEPPMMK",
    ".KMRPRREK...............KMEEEPEMK",
    ".KMRRPREK...............KMEEPEEMK",
    ".KMERPREK...............KMEEPEMK.",
    ".KMMRPRRK.....KKKKK.....KMEEPEMK.",
    "..KMRPRRK...KKPPPRRKK...KEEEPEMK.",
    "..KMRRPRMK.KPPPPPPRRRK..KEEPEMMK.",
    "..KMRRPRMKKPPqqCWCCAREKKMEEPMMK..",
    "..KMRRPREKPPqqWWWWCCSREKMEEEMMK..",
    "..KMMRRPEKPPqCWWWWCCABEMEEEMMMK..",
    "...KMRRPRRPqqCWWWCCAABEMEEEMMMK..",
    "...KMRRRPRPqqCCCCCAASBEMEEEMMK...",
    "...KMRRRPRRqqACCCAASADEMEEEMMK...",
    "...KMMRRRRRqqSAAAAAABDMMEEMMMK...",
    "....KMRRRERqqqSSAABDDqMMEEMMMK...",
    "....KMMRRRRRqqqDDDDDqMMEEMMMK....",
    "....KMMRRREEqqqqqqqqqMMEMEMMK....",
    ".....KMMRRREEqqqqqqqMMEMEMMK.....",
    "......KMRRRRMMEMMMMMMEMEMMK......",
    ".......KMMRRRRMMMMMEEEMMMMK......",
    ".......KMMMMRRRRREEEEMMMMK.......",
    "........KMMMMMMRRMMMMMMMK........",
    ".........KMMMMMMMMMMMMMK.........",
    "..........KKMMMMMMMMMKK..........",
    "............KKKKMMMKK............",
    "................KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 56;
    paint(shackle);
    const shift=Math.round(3*Math.sin(t*Math.PI/28));
    for(const side of [-1,1]){
      const x=side*17-1,end=24+side*shift;
      stroke(x,-4,x,end,7,"K");
      stroke(x,-4,x,end,5,"H");
      for(let y=-6;y<=end+2;y++)for(let j=-2;j<=2;j++){
        const twist=(y+Math.round(j*.75)-side*shift+15)%5;
        const color=twist===0?"J":j===2?"H":twist===2&&j<=0?"I":j<1?"T":"O";
        dot(x+j,y,color);
      }
    }
    turn(drum,0,0,shift*18/Math.PI,1,0,true);
    paint(cheek,2,1);
    return canvas;
  };
})();
return pulley_iso;
},
function(){
const calibrationweight_iso = (() => {
  // 分銅　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", W: "#fffefb", G: "#ffb923", Y: "#ffe057",
    O: "#df7611", H: "#883b20", T: "#e7921e", F: "#fffaba",
    I: "#fff38e", J: "#aa5012"
  };
  const weight = { x: -24, y: -2, rows: [
    "...................KKKKKKKKKKK...................",
    "................KKKIIIIIIIIIIIKKK................",
    "..............KKIIIYYYYYYYGGYYIIIKK..............",
    "............KKIYYYYIIIIYYYYYYYGGGIIKK............",
    "...........KIYYYIWWWWIIIYYYYYYYYGGGIIK...........",
    "..........KIYYIWWIIIIIIYYYYYYYYYYGGGIIK..........",
    "..........KIYIWIIIIIIYYYYYYYYYYYYGGGGIK..........",
    "..........KYYYIIIIYYYYYYYYYYYYYYYGGGGYK..........",
    "..........KYGYYYYYYYYYYYYYYYYYYYGGGGGYK..........",
    "..........KYYGGYYYYYYYYYYYYYYYGGGGGGYYK..........",
    "..........KGYYGGGGGYYYYYYYGGGGGGGGGYYHK..........",
    "..........KGGIYYGFFFGGGGGGGGGGGGGYYHJHK..........",
    "..........KGGGIGYYYYFFFFFFFFYYYYYHHOJHK..........",
    "..........KOGGIIGGGYYYYYYYYYYYGTHTOOJHK..........",
    "..........KOTTGGIIGGYYYYGGGGGGGTTTOHHHK..........",
    "...........KTTTTGGGGGGGGGGGGGGGTTJHHHK...........",
    ".........KKIFFTTTGGGGGGGGGGGGGOOJJHIIYKK.........",
    "........KIFFIWOHTGGGGGGGGTTTTOOOJHOYYIIGK........",
    ".......KIFIWWOHHGIIGGGGGGTTTTOOOHHHOYYYIGK.......",
    "......KIFWWYOHHHGIIIIIIIIIIGGHOOHHHHOGGGIGK......",
    ".....KYFWYYOOHHHOIIIIIIIIIIGGHOOHHHHOOGGGYTK.....",
    ".....KIFYYYOOHHHOGIIIIIIIIIGGHOHHHHHOOGGGYGK.....",
    ".....KIFYYYOOOHHHGGGIIIIIIIGGHHHHHHOOOGGGYGK.....",
    ".....KIFYYYYOOOHHHGGGGGGGGGOOOHHHHOOOGGGGYTK.....",
    ".....KGFYYYYYOOOHHHHGGGGGGGOOHHHHOOOGGGGTYJK.....",
    "....KHJYIYYYYYOOOOOHHHHHHHHHHHOOOOOGGGGTYTHHK....",
    "....KHJJYIIWYYGGOOOOOOOOOOOOOOOOOGGGOOGYTHHHK....",
    "....KHHJJGIIWWIGGGGOOOOOOOOOOOGGGOOOTYGTHHHHK....",
    "....KHHJJJOYIIWWIIIGGGGGGGGGGOOOOTGYGTOHHJHHK....",
    "....KHHJJJOOOGYYIIYIIITTTTTTGGYYYGGJOOOHJJHHK....",
    "...KHHHJJOOOOTTTTGGYYYYYYYYYGGGTJOOOOOTTJJHHHK...",
    "...KHHHJJOOTTTTTTGGGGFFGYYYYTTTTOOOOGGTTJJHHHK...",
    "...KHHHJJOOTTGGYTGGGGFFGYYYYTTTTOOOOGGTTJJHHHK...",
    "...KHHHJJOOTTGGYYYYIIFFYGGGGTTTTOOOOGGTTJJHHHK...",
    "...KHHHJJOOTTGGYYYYIIFFYGGGGTTTTOOOOGGTTJJHHHK...",
    "..KHHHJJJOOTTGGYYYYIIFFYGGGGTTTTOOOOGGTTJJJHHHK..",
    "..KHHHJJOOOTTGGYYYYIIFFYGGGGTTTTOOOOGGTTTJJHHHK..",
    "..KHHHJJOOTTTGGYYYYIIFFYGGGGTTTTOOOOGGGTTJJHHHK..",
    "..KHHHJJOOTTGGGYYYYIIFFYGGGGTTTTOOOOOGGTTJJHHHK..",
    "..KHHHJJOOTTGGYYYYIIIFFYGGGGTTTTTOOOOGGTTJJHHHK..",
    ".KHHHJJJOOTTGGYYYYIIFFYYGGGGGTTTTOOOOGGTTJJJHHHK.",
    ".KHHHJJJOOTTGGYYYYIIFFYYGGGGGTTTTOOOOGGTTJJJHHHK.",
    ".KHHHJJOOOTTGGYYYYIIFFYYGGGGGTTTTOOOOGGTTTJJHHHK.",
    ".KHHHJJOOOTTGGYYYYIIFFYYGGGGGTTTTOOOOGGTTTJJHHHK.",
    ".KHHHJJOOTTTGGYYYYIIFFYYGGGGGTTTTOOOOGGGTTJJHHHK.",
    "KHHHHJJOOTTTGGYYYYIIFFYYGGGGGTTTTOOOOGGGTTJJHHHHK",
    "KHHGJJJOOTTGGGYYYYIIFFYYGGGGGTTTTOOOOOGGTTJJJHHHK",
    "KHHGJJJOOTTGGGYYYYIIFFYYGGGGGTTTTOOOOOGGTTJJJHHHK",
    "KHHHGJOOOTTGGGYYYYIIFFYYGGGGGTTTTOOOOOGGTTTJJHHHK",
    "KIHHGJOOOTTGGYYYYYIIFFYYGGGGGTTTTOOOOOGGTTTJJHHOK",
    "KIHHIJOOOTTGGYYYYYIIFFYYGGGGGTTTTOOOOOGGTTTJJHHOK",
    "KHIJJIIOOTTGGYYYYYIIFFYYGGGGGTTTTOOOOOGGTTTJJJOHK",
    "KHHIJJGITTTGGYYYYYIIFFYYGGGGGTTTTTOOOOGGGTTJJOHHK",
    ".KHHIIOOGTTGGYYYYYIIFFYYGGGGGTTTTTOOOOGGGTTOOHHK.",
    ".KHHHIIOTTTGGYYYYYIIFFYYGGGGGTTTTTOOOOGGGTOOHHHK.",
    "..KHHHHIIIGGGYYYYYIIFFYYGGGGGTTTTTOOOOOOOOJHHHK..",
    "...KKHHHHHIIIYYYYIIIFFYYGGGGGTTTTTOOOOOJJJJHKK...",
    ".....KKHHHHJJIIIIIIIFFYYGGGGGTOOOOOOOOJJJJKK.....",
    ".......KKHHJJJJJJOOIIOOOOOOOOOTTOOOOOOJJKK.......",
    ".........KKKJJJJJOOOOOOOOOOTTTTTOOOOOKKK.........",
    "............KKKKKKOOOOOOOOOTTTTKKKKKK............",
    "..................KKKKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 13, 1, 1);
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
    const rise=pulse(t,4,12,15,18);
    const bounce=pulse(t,18,20,21,23);
    const y=-Math.round(3*rise+bounce);
    paint(weight,0,y);
    if(t>=23&&t<=38){
      const x=Math.round((t-23)*2.4)-18;
      for(let i=0;i<22;i++){
        const u=x-Math.round(i/7);
        if(Math.abs(u)>14+Math.floor(i/5))continue;
        const v=30+i-Math.round(u*u/100);
        line("Y",u,v,u+1,v);
        if(i<8)dot(u,v,"W");
      }
    }
    return canvas;
  };
})();
return calibrationweight_iso;
},
function(){
const sawblade_iso = (() => {
  // 丸のこ刃　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#453049", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const hub = { x: -23, y: -18, rows: [
    "................BBBBAAAAAASBBBB................",
    ".............BBAACCCWWWWWWCCCAASBB.............",
    "...........BBCCWWWWAAAAAAAAAWWCCAABB...........",
    ".........BBCWWWAAAAAAAAAAAAAAAAAWCCABB.........",
    "........BCWWWAAAAAAAAAAAAAAAAAAAAAWCASB........",
    "......BBCWWAAAAAAAAAAAAAAAAAAAAAAAAACCABB......",
    ".....BACWWAAAAAAAAAAAAAAAAAAAAAAAAAAACCASB.....",
    "....BAWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACABB....",
    "....AWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACAB....",
    "...BCWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCSB...",
    "..BCWWAAAAAAAAAAAAACCWWWWCCSAAAAAAAAAAAAACASB..",
    "..AWWAAAAAAAAAAAACWWWAAAAAWWCSAAAAAAAAAAAACAB..",
    ".BCWWAAAAAAAAAAAWWWCWWWWWWCAWWCAAAAAAAAAAAAASB.",
    ".BCWAAAAAAAAAAAWWCWWWKKKKKCWCSWCAAAAAAAAAAACSB.",
    "BAWWAAAAAAAAAAWWCWWKKBBBBBKKCCSCSAAAAAAAAAAAABB",
    "BCWWAAAAAAAAACWWWWKBBBBBBBBBKCCCCSAAAAAAAAAAASB",
    "BCWAAAAAAAAAACWCWKBBB.....BBBKCSCSAAAAAAAAAAASB",
    "BCWAAAAAAAAAAWWCWKB.........BKCACSAAAAAAAAAAASB",
    "BCWAAAAAAAAAAWWWWKB.........BKAACSAAAAAAAAAAASB",
    "BCWAAAAAAAAAAWWCWK...........KASCSAAAAAAAAAAASB",
    "BCWAAAAAAAAAACWAWKB.........BKASCSAAAAAAAAAAASB",
    "BAWWAAAAAAAAASWSCCK.........KAAACBAAAAAAAAAAABB",
    "BACWAAAAAAAAAACWACKKK.....KKKAACSAAAAAAAAAAASBB",
    ".BCWAAAAAAAAAAACSSCCKKKKKKKAAAASAAAAAAAAAAAASB.",
    ".BACWAAAAAAAAAAACSSSACCCAAASAASAAAAAAAAAAAAABB.",
    "..SCWAAAAAAAAAAAASCSSASSAAAASBAAAAAAAAAAAAASD..",
    "..BACCAAAAAAAAAAAAABSAAAAABBAAAAAAAAAAAAAASBB..",
    "...BACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABB...",
    "....SACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABD....",
    "....BSACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASDB....",
    ".....BSACCAAAAAAAAAAAAAAAAAAAAAAAAAAAASBDB.....",
    "......BBSACAAAAAAAAAAAAAAAAAAAAAAAAAASBBB......",
    "........BSAACAAAAAAAAAAAAAAAAAAAAAASBDB........",
    ".........BBSAACAAAAAAAAAAAAAAAAAASSBBB.........",
    "...........BBBSAAAAAAAAAAAAAAASSBDBB...........",
    ".............BBBBSSSSSSSSSSSBBBDBB.............",
    "................BBBBDDBBDDDBBBB................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 72;
    const rotation=Math.PI*t/36;
    const pitch=Math.PI/6;
    // 研ぎ面を扇形に区切って手前に厚みをつける
    for(const layer of [2,1,0]){
      for(let y=-25;y<=25;y++)for(let x=-31;x<=31;x++){
        const r=Math.hypot(x,y/.8);
        if(r<19||r>30.3)continue;
        const angle=Math.atan2(y/.8,x);
        const q=(angle-rotation-(r-22)*.032+pitch*24)%pitch/pitch;
        const edge=(30.3-r)/15.6;
        if(r>22.6&&q>edge+.09)continue;
        if(layer===2){
          disc("K",x,y+1,1);
          disc("K",x,y,1);
        }else if(layer===1)dot(x,y+1,"D");
        else dot(x,y,q<.095?"W":q<.19?"C":q>edge?"B":"A");
      }
    }
    paint(hub);
    for(let y=-16;y<=16;y++)for(let x=-20;x<=20;x++){
      const r=Math.hypot(x,y/.8);
      if(r<11||r>19.6)continue;
      const light=Math.cos(2*(Math.atan2(y/.8,x)+rotation-.98));
      dot(x,y,light>.96?"W":light>.67?"C":light<-.49?"S":"A");
    }
    return canvas;
  };
})();
return sawblade_iso;
},
function(){
const switchlever_iso = (() => {
  // 切り替えレバー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", O: "#ca7026", H: "#883b20", b: "#455173",
    L: "#b1ed58", F: "#fffbd0"
  };
  const base = { x: -30, y: -5, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADDKK.........",
    ".........KKAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSAADDKK.......",
    "........KAACCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSAADDK......",
    "......KKACCAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAASSADDKK....",
    "....KKACCAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAASSADDKK..",
    "..KKACCAAAAAAAKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKAAAAAASSADDK.",
    ".KACCAAAAAAAKKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKAAAAAASSABK",
    "KAWWAAAAAAAKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKAAAAAASSAK",
    "KSAAWWAAAAAAKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKAAAAASSAABK",
    "KSSSAAWWAAAAAAKKKDBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKAAAAASSAABBBK",
    "KSSSSSAAWWAAAAAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAAASSAABBBBBK",
    "KSSSSSDDDAWWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSADDDBBBBBK",
    "KSSSSDWWCDAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAASSAADWWCDBBBBK",
    "KSSSSDCCADSCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDCCADBBBBK",
    "KSSSSDAASDSCSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBbBBDAASDBBBBK",
    "KDSSSSDDDSSCSSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBbBBBDDDBBBDDK",
    "KDDDSSSSSSSCSSBBBBSDDDDDDDDDDDDDDDDDDDDDDDSBBBBBbBBBBBBBDDDK.",
    ".KDDDDSSSSSCSSBBBBSDDDDDDDDDDDDDDDDDDDDDDDSBBBBBbBBBBBDDDKK..",
    "..KKDDDDSSSCSSBBBBSDDDDDDDDDDDDDDDDDDDDDDDSBBBBBbBBDDDDKK....",
    "....KKDDDDSCSSBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBbDDDDDK......",
    "......KDDDDDSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.........",
    ".........KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };
  const stick = { x: -9, y: -43, rows: [
    "......KKKKKKK......",
    "...KKKRRRRRRRKKK...",
    "..KRRPPPPPPPPPRRK..",
    ".KRPPPWWWWWWPPPRRK.",
    "KRPPWWPPPPPPPPPRRRK",
    "KRPPPPPPPPPPPPRRRRK",
    "KRRPPPPPPPPPRRRRRRK",
    "KPRRRRRRRRRRRRRRRMK",
    "KPPRRRRRRRRRRRRREMK",
    "KPPPWWRRRRRRRREEEMK",
    "KPPPWWRRRRRRRREEEMK",
    "KPPPWWRRRRRRRREEEMK",
    "KPPPWWRRRRRRRREEEMK",
    "KPPPWWRRRRRRRREEEMK",
    "KPPPPPRRRRRRRREEEMK",
    "KPPPPPRRRRRRRREEEMK",
    "KPPPPPRRRRRRRREEEMK",
    "KPPPPPRRRRRRRREEEMK",
    "KPPPRRRRRRRRRREEEMK",
    "KREPRRRRRRRRRRREEMK",
    "KRREERRRRRRPPEEEMMK",
    ".KRRREEEEEEEEEEMMK.",
    "..KRRPPPPPRRREEMK..",
    "..KSSAPPPPRRRSBDK..",
    "..KSSSAAAASSSBDDK..",
    "...KSSSSSSSSBBDK...",
    "....KDSSSSSSBDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSWWSSBDDK....",
    "....KDSSSSSSDDK....",
    "....KDDDDDDDDDK....",
    "....KDDDDDDDDDK....",
    "....KDDDDDDDDDK....",
    "....KDDDDDDDDDK....",
    "....KDDDDDDDDDK....",
    ".....KKKKKKKKK....."
  ] };
  const pivot = { x: -11, y: -7, rows: [
    "........KKKKKKK........",
    "......KKAAAAAASKK......",
    "....KKCCCCCCAAASSKK....",
    "...KACCCCCCCDDDASSSK...",
    "..KACCCCCCDYFYYGDSSSK..",
    ".KACCCCCDDFFFFYYGDDSBK.",
    ".KACCCCCDFFFFFFYYGDSBK.",
    "KAAACCCDYFFFFFYYYGODBDK",
    "KAACACCDYFFFFYYYGGODBDK",
    "KSAAAAADYYYYYYYGGOHDBDK",
    "KSAAAAADGYYYYYGGGOHDBDK",
    "KSSSAAADGGYYGGGGOHHDDDK",
    ".KSSSSSSDGGGGGOOHHDDDK.",
    ".KSSSSSSDDOOOOOHHDDDDK.",
    "..KSSSSSSSDHHHHHDDDDK..",
    "...KBBSSSSBBDDDDDDDK...",
    "....KKBBBBBBDDDDDKK....",
    "......KKDDDDDDDKK......",
    "........KKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 51, 1, 1);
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
    const t = frame % 60;
    const latch=pulse(t,9,16,35,42);
    const kick=pulse(t,16,17,18,21)-pulse(t,42,43,44,47);
    paint(base);
    turn(stick,0,2,(.52-1.04*latch-.06*kick)*180/Math.PI,0,0,true);
    paint(pivot);
    const x=latch>.5?-10:4;
    line(latch>.5?"R":"L",x,12,x+5,12,2);
    return canvas;
  };
})();
return switchlever_iso;
},
function(){
const jawtrap_iso = (() => {
  // トラバサミ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    O: "#d97a12", H: "#883b20", o: "#ee9627", I: "#ffe1ab"
  };
  const rail = { x: -26, y: -15, rows: [
    "........................KKKKK........................",
    "......................KKCCCCCKK......................",
    ".....................KCAAAAAAACK.....................",
    "....................KCAAAAAAAAACK....................",
    "....................KAAAAAAAAAAAK....................",
    "....................KAAAAAAAAAAAK....................",
    "...................KKSAAAAAAAAADKK...................",
    "...............KKKKSSSAAAAAAASBDSSKKKK...............",
    "............KKKSSSSSSBAAAAAASSBDSSSSSSKKK............",
    ".........KKKSSSSSBBBBBSSAAAASBDDSSSSSSSSSKKK.........",
    ".......KKSSSSBBBBBBBBBSSSSSSBBDBBBBBSSSSSSSBKK.......",
    "......KSSSBBBBBBBBBBBBBBSSSSBSSSBBBBBBBSSSSSSBK......",
    ".....KSSBBBBBBBBBSSSSSSBBBBBBBSSSSSSSSSSSSSSSSBK.....",
    "....KSSBBBBBBSSSBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBK....",
    "...KSBBBBBBSSBBBBBBBBBBDDDDDDDBBBDDDDBBBBSSSSSSSBK...",
    "..KSBBBBBSSBBBBBBBBDDDDKKKKKKKDDDDDDDDDDBBBSSSSSSBK..",
    ".KSSBBBBSBBBBBBBKKKKKKKKKKKKKKKKKKKKKDDDDDBBBSSSSSBK.",
    "KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK",
    "KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK",
    "KSBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KSSSBBSSKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDSSSSBDK",
    "KSSSBBBSSKK...............................KKBSSSSBDDK",
    "KBSSSSBBSSBKK...........................KKDBSSSSBBDDK",
    "KBBSSSSBBSSSBKKK.....................KKKDBSSSSSBBDDDK",
    ".KBBSSSSSSSSSSSBKKKKKKK.......KKKKKKKDBSSSSSSSBDDDDK.",
    "..KBBSSSSSSSSSSSSSSBBBBKKKKKKKDBBBBSSSSSSSSSBBDDDDK..",
    "...KBBSBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBDDDDDK...",
    "....KBBSSBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDDBBDDK....",
    ".....KBBBBBBBBBSSSSSSSSSSSSSSSSSSSSBBBBDDBBBDDDK.....",
    "......KBBBBBBBBBBBBBBBBSSSBBBBBBBBBDDDBBBDDDDDK......",
    ".......KKBBBBBBBBBBDDDBBBBBDDDDDDDBBBBDDDDDDKK.......",
    ".........KKKBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKKK.........",
    "............KKKBBBBBBBBBBBBBBBBBBDDDDDKKK............",
    "...............KKKKDDDDDDDDDDDDDDDKKKK...............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  const trigger = { x: -11, y: -6, rows: [
    ".......KKKKKKKKK.......",
    "....KKKIIIIIIIIIKKK....",
    "...KIIGGGGGGGGGGGIIK...",
    "..KIGGIIIIIGGGGGGGGIK..",
    ".KIGGIIIIIGGGGGGGGGGIK.",
    "KIGGIIIIIGGGGGGGGGGGGIK",
    "KGGGGGGGGGGGGGGGGGGGGGK",
    "KGGGGGGGGGGGGGGGGGGGGGK",
    "KoGIGGGGGGGGGGGGGGGGGHK",
    "KOGGIIIIIGGGGGGGGGGGOHK",
    "KOOGGGGGGGGGGGGGGGGHHHK",
    ".KOoGGGGGGGGGGGGHHHHHK.",
    "..KooooGGGGGGGGoOOHHK..",
    "...KoooooooooooOOOHK...",
    "....KKKooooooooOKKK....",
    ".......KKKKKKKKK......."
  ] };
  const leftJaw = { x: -32, y: -23, rows: [
    "..............................K....",
    "......................K......KDK...",
    ".....................KDK....KDWDK..",
    "....................KDWDK..KDWCDK..",
    "...................KDWCDK.KDBWCDK..",
    "...................KDWCDK.KDWCBDK..",
    "...............K..KDWCBDKKDWCCBDK..",
    "..............KDKKDWCCBDKDWCCCBBDK.",
    ".............KDWDKDWCCBDDBWCCCBBDK.",
    "............KDWCDDWCCCBBDWCCCBBBDAK",
    "...........KDBWCDWCCCBBBDCCCCBBBDCK",
    "........K..KDWCBDWCCCBBBDBSSBBBBDWK",
    ".......KDKKDWCCBDCCCCBBBDDDBSSSBDWK",
    "......KDWDDWCCCBBDSSBBBBDWWDDDDDCCK",
    ".....KDWCDBWCCCBBDDBSSSBDASSSSSBBBK",
    ".....KDWCDWCCCBBBDCDDDDDSSSBBBBBBBK",
    "....KDWCBDCCCCBBBDSSSBBBBBBBBBBBBBK",
    "....KDWCBDBSSBBBBDSBBBBBBBBBBBBDDDK",
    "...KDWCCBDDDBSSSBDBBBBBBBBBKKKKKKK.",
    "..KDBWCCDWDSDDDDDBBBBKKKKKK........",
    "..KDWCCDWCDSSBBBBKKKK..............",
    ".KDBWCCDWCDBBBBKK..................",
    ".KDWCCDWCBDBBKKK...................",
    "KDBBBDWCCBDKK.KDK..................",
    ".KDDDDWCCBDK.KDWDK.................",
    ".KACDWCCCBBDKDWCDK.................",
    ".KADWCCCBBBDKDWCDK...K.............",
    ".KDBWCCCBBBDDWCBDK..KDK............",
    ".KDWCCCCBBBDWCCBDK.KDWDK...........",
    "KDBBBSSBBBDBWCCBDKKDWCDK.....K.....",
    ".KDDDDBSSSDWCCCBBDKDWCDK....KDK....",
    ".KBSSADDDDWCCCCBBDDWCBDK...KDWDK...",
    "..KSSSACDWCCCCBBBDBWCBDK..KDWCDK...",
    "..KBSSSDBWCCCCBBBDWCCBDK..KDWCDK...",
    "...KSSSDWCCCCCBBDWCCCBBDKKDWCBDK...",
    "...KBSDBBBSSSBBBDWCCCBBDKDWCCBDK...",
    "....KBSDDDDDBSSDWCCCBBBDSDWCCBDKKK.",
    ".....KBBSSSSDDDBWCCCBBBDDWCCCBBDSSK",
    "......KBBBSSSSDWCCCCBBBDWCCCBBBDAAK",
    ".......KBBBBSDBBBSSBBBDBWCCCBBBDAAK",
    "........KKBBBBDDDDBSSSDWCCCCBBBDSSK",
    "..........KKBBBBBSDDDDBBBSSBBBBDBBK",
    "............KKBBBBBBBBDDDDBSSSBDBBK",
    "..............KKKBBBBBBBBBDDDDDBBBK",
    ".................KKKBBBBBBBBBBBBBBK",
    "....................KKKKKBBBBBBDDDK",
    ".........................KKKKKKKKK."
  ] };
  const rightJaw = { x: -2, y: -23, rows: [
    "....K..............................",
    "...KDK......K......................",
    "..KDCDK....KDK.....................",
    "..KDACDK..KDCDK....................",
    "..KDACBDK.KDACDK...................",
    "..KDBACDK.KDACDK...................",
    "..KDBAACDKKDBACDK..K...............",
    ".KDBBAAACDKDBAACDKKDK..............",
    ".KDBBAAACBDDBAACDKDCDK.............",
    "KSDBBBAAACDBBAAACDDACDK............",
    "KADBBBAAAADBBBAAACDACBDK...........",
    "KCDBBBBSSBDBBBAAACDBACDK..K........",
    "KCDBSSSBDDDBBBAAAADBAACDKKDK.......",
    "KAADDDDDCCDBBBBSSDBBAAACDDCDK......",
    "KBBBSSSSSSDBSSSBDDBBAAACBDACDK.....",
    "KBBBBBBBSSSDDDDDADBBBAAACDACDK.....",
    "KBBBBBBBBBBBBBSSSDBBBAAAADBACDK....",
    "KDDDBBBBBBBBBBBBSDBBBBSSBDBACDK....",
    ".KKKKKKKBBBBBBBBBDBSSSBDDDBAACDK...",
    "........KKKKKKBBBBDDDDDSDCDAACBDK..",
    "..............KKKKBBBBSSDACDAACDK..",
    "..................KKBBBBDACDAACBDK.",
    "...................KKKBBDBACDAACDK.",
    "..................KDK.KKDBAACDBBBDK",
    ".................KDCDK.KDBAACDDDDK.",
    ".................KDACDKDBBAAACDASK.",
    ".............K...KDACDKDBBBAAACDSK.",
    "............KDK..KDBACDDBBBAAACBDK.",
    "...........KDCDK.KDBAACDBBBAAAACDK.",
    ".....K.....KDACDKKDBAACBDBBBSSBBBDK",
    "....KDK....KDACDKDBBAAACDSSSBDDDDK.",
    "...KDCDK...KDBACDDBBAAAACDDDDSSSBK.",
    "...KDACDK..KDBACBDBBBAAAACDASSSSK..",
    "...KDACDK..KDBAACDBBBAAAACBDSSSBK..",
    "...KDBACDKKDBBAAACDBBAAAAACDSSSK...",
    "...KDBAACDKDBBAAACDBBBSSSBBBDSBK...",
    ".KKKDBAACDSDBBBAAACDSSBDDDDDSBK....",
    "KSSDBBAAACDDBBBAAACBDDDSSSSBBK.....",
    "KSSDBBBAAACDBBBAAAACDSSSSBBBK......",
    "KSSDBBBAAACBDBBBSSBBBDSBBBBK.......",
    "KSSDBBBAAAACDSSSBDDDDBBBBKK........",
    "KBBDBBBBSSBBBDDDDSBBBBBKK..........",
    "KBBDBSSSBDDDDBBBBBBBBKK............",
    "KBBBDDDDDBBBBBBBBBKKK..............",
    "KBBBBBBBBBBBBBBKKK.................",
    "KDDDBBBBBBKKKKK....................",
    ".KKKKKKKKK........................."
  ] };
  const pin = { x: -6, y: 12, rows: [
    "....KKKKK....",
    "...KCCCCAK...",
    "..KCCCCCCAK..",
    ".KCCCDDDCASK.",
    "KCCCDWWDDASBK",
    "KCCDWWWDADSBK",
    "KCCDCCDASDSBK",
    "KACDACDABDBDK",
    "KSAADDSBDBBDK",
    ".KSSSDDDBBDK.",
    "..KBSSBBDDK..",
    "...KDDDDDK...",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 44, 1, 1);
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
    const t = frame % 52;
    const shut=pulse(t,12,16,25,41);
    paint(rail);
    paint(trigger,0,Math.round(3*pulse(t,7,12,25,36)));
    for(const [jaw,sign] of [[leftJaw,1],[rightJaw,-1]]){
      const width=1-.55*shut;
      const scale=1+.24*shut;
      for(let u=-31;u<=31;u++){
        const x=Math.round((u-sign*Math.round(3*shut))/width);
        if(x<jaw.x||x>=jaw.x+jaw.rows[0].length)continue;
        const rise=shut*Math.abs(x)*.44;
        for(let y=-43;y<=25;y++){
          const j=Math.round((y-16+rise)/scale)+16-jaw.y;
          const color=jaw.rows[j]?.[x-jaw.x];
          if(color&&color!==".")dot(u,y,color);
        }
      }
    }
    paint(pin);
    return canvas;
  };
})();
return jawtrap_iso;
},
function(){
const lograft_iso = (() => {
  // いかだ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", O: "#cd702f", H: "#7e3823", q: "#401f24",
    y: "#97634a", T: "#ec9345", F: "#fff1c0", I: "#ffd588",
    J: "#ab4e27"
  };
  const logs = { x: -17, y: -11, rows: [
    "...........................KKKKK...............................",
    "..........................KTTTTJKK.............................",
    ".........................KOITTTTqqqqq..........................",
    ".....................KKKKqOTIIqqHOIIIqq........................",
    "....................KTTTTJqqqqHIFIOIIIHq.......................",
    "...................KOITTTTqqHOIIIFIOTHHqKK.....................",
    "...............KKKKqOTIIqqHIFIOIITTHHHHqTJKK...................",
    "..............KTTTTJqqqqHOIIIFIOTqqqqqqITTTJKK.................",
    ".............KOITTTTqqHIFIOIITTqqJqqJTTTIITTTJKK...............",
    ".........KKKKqOTIIqqHOIIIFIOTqqTTTTJqqJTTOOITTTJKK.............",
    "........KTTTTJqqqqHIFIOIITTqqTTTTITTTJqqJJTOOIIqqqqq...........",
    ".......KOITTTTqqHOIIIFIOTqqJqqJTTTIITTTJqqHHTqqHOIIIqq.........",
    "...KKKKqOTIIqqHIFIOIITTqqTTTTJqqJTTIOITTTJqqqHIFIOIIIHqK.......",
    "..KTTTTJqqOqHOIIIFIOTqqTTTTITTTJqqJJIIOIIqqHOIIIFIOTHHqJKK.....",
    ".KOITTTTTqqHFIOIITTqqJqqJTTTIITTTJqqJJIqqHIFIOIITTHHHHqTHIKK...",
    "KOOTIITTqOHIIFIOTqqTTTTJqqJTTOOITTTJqqqHOIIIFIOTqqqqqqHIIFFIK..",
    "KOOOOTIqFHOIITTqqTTTTITTTJqqJJTOOIIqqHIFIOIITTqqTJqqOHIFFOOFIK.",
    "KOOOOOJqHFIOTqqJqqJTTTIITTTJqqHHTqqHOIIIFIOTqqTTTTHIqqIOTTTOIK.",
    "KHOOOOOqIIITqTTTTJqqJTTIOITTTJqqqHIFIOIITTqqOTTTHIIFFIqOTHTTIyK",
    "KHHOOOOqIITqTTTITTTJqqJJIIOIIqqHOIIIFIOTqqTJqqOHIFFOOFIqHTHTIyK",
    ".KHHJHOqIITqqTTTIITTTJqqJJIqqHIFIOIITTqqTTTTHIqqIOTTTOIqTJTOIyK",
    "..KHHHHqIITHHqJTTOOITTTJqqqHOIIIFIOTqqOTTTHIIFFIqOTHTTIyqTTOyK.",
    "...KHHHqHITHHHqJJJTOOIIIqqHFIOIITTqqTJqqOHIFFOOFIqHTHTIyqOyyK..",
    "....KKHHqHHHHHqOTHHHTOOqOHIIFIOTqqTTTTHIqqIOTTTOIqTJTOIyqyyK...",
    "......KKHqqHHHqOOOHOHJqFHOIITTqqOTTTHIIFFIqOTHTTIyqTTOyqHKK....",
    "........KKHqqqHHOOOHHHqHFIOTqqTJqqOHIFFOOFIqHTHTIyqOyyKKK......",
    "..........KKHHHHHHOOOOqIIITqTTTTHIqqIOTTTOIqTJTOIyqyyK.........",
    "............KKHHHHHHOOqIITqTTTHIIFFIqOTHTTIyqTTOyqHKK..........",
    "..............KKHHHHHHqIITqqOHIFFOOFIqHTHTIyqOyyKKK............",
    "................KKHHHHqIITHHqHIOTTTOIqTJTOIyqyyK...............",
    "..................KKHHqHITHHHqIOTHTTIyqTTOyqHKK................",
    "....................KKHqHHHHHqITHTHTIyqOyyKKK..................",
    "......................KKqqHHHqITTJTOIyqyyK.....................",
    "........................KKqqqHyOTTTOyqHKK......................",
    "..........................KKHHyyOOyyKKK........................",
    "............................KHHyyyyK...........................",
    ".............................KKHHKK............................",
    "...............................KK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 32, 1, 1);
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
    const tide=Math.sin(t*Math.PI/32);
    turn(logs,13,7,-.037*tide*180/Math.PI,0,-Math.round(1.5*Math.sin(t*Math.PI/32-.7)),true);
    return canvas;
  };
})();
return lograft_iso;
},
function(){
const catapult_iso = (() => {
  // 投石機　58コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", B: "#575677", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", G: "#ffbf55",
    O: "#cd702f", H: "#7e3823", q: "#363047", T: "#ec9345",
    I: "#ffd588", J: "#ab4e27", j: "#541f25"
  };
  const carriage = { x: -26, y: -6, rows: [
    "..............................KK.......................",
    "............................KKJJKK.....................",
    "...................KKKK..KKKJJJTJHK....................",
    "...............KKKKOOOHKKJJJJJJJTJHK...................",
    ".............KKKKKOOOOOHKJJJJJJJJTJHK..................",
    "...........KKKKTKKOOOOOHHKJJJJJJJTJJK..................",
    "..........KKKTTKJKOOOOOHHKJJJJHJJJTJHK.................",
    ".........KKTTTKJJKOIOOOHHKKJHHHHJJJTJHK................",
    ".......KKTTTTKJJTKOIOOOHHKJKHHKHHJJJTJHK...............",
    ".....KKTTTTTKJJTJKOIOOOHHKJKKKKHHHJJJTJK...............",
    "...KKTTTTTKKJTTJJKOIOOOHHKJJKTKKHHJJJJTHK..............",
    ".KKTTTTTTKJJTJJJOKOIOOOHHKJJJKTTKHHJJJTJHK.............",
    "KITTTTTJKJJTJJJOJKOIOOOHHKTJJKTTTKHHJJJTJHK............",
    "KHIITTTKJJTJJJOJjKOIOOOHHKJTJJKTTKHHHJJJTJK............",
    "KHHHIIKJJTJJJOJjjKOIOOOHHKJJTJJKTTKHHJJJJTHK...........",
    "KHHHHKJJTJJJOJjjKKOIOOOHHKJJTJJJKjTKHHJJJJTHK..........",
    "KHHHOKJTJJJOjjjKJKOIOOOHHKJJJTJJKTjjKHHJJJTJHK.........",
    "KjHHKjJJJJOjjKKTjKOIOOOHHKjJJJTJJKTTKHHHJJJTJKKKK......",
    "KjjjHKjJJJjjKITTTKOIOOOHHKjJJJJTJJKjTKHHJJJJTHKKOKK....",
    ".KjjjKjjjjjKHIIITKOIOOOHHKKjJJJTJJKjjjKHHJJJJJKTKKJK...",
    "..KKjjKKjKKOOHHIIKOIOOOHHKKjjJJJTJJKjjjKHHJJJHHKTTKKK..",
    "....KKjjKjHHHOOHHKOIOOOHHKJKjJJJJTJJKjjKHHHJHHKTTTTTKK.",
    "......KKjjjjHHHOOKOIOOOHHKjJKjJJJJJJKjjjKHHHHHKTTTTTTIK",
    "........KKjjjjHHHKOOOOOHHKTTKjjJJJJJJKjjjKKHKKTTTTTIIJK",
    "..........KKjjjjHKOOOOOHHKTTTKjJJJJJJKjjjTTKTTTTTIIJJJK",
    "............KKjjjKHOOOHHHKIITTKjJJJJJjKTTTTTTTTIIJJJJJK",
    "..............KKjjjHHHHHKHHIIIKjjJJJjKTTTTTTTIIJJJJJJJK",
    "................KKjjjHHKHOOHHIIKjjjjjKTTTTTIIJJJJJJJJjK",
    "..................KKKjjjHHHOOHHIKKjKKTTTTIIJJJJJJJJjjjK",
    "....................KKjjjjHHHOOHHIKITTTIIJJJJJJJJjjjjKK",
    "......................KKjjjjHHHOOHHIIIIJJJJJJJJjjjjKKK.",
    "........................KKjjjjHHHOOHHTJJJJJJJjjjjKKHjK.",
    "..........................KKjjjjHHHHHTJJJJJjjjjKKJHjK..",
    "............................KKjjjjHHHTJJJjjjjKKOJHHK...",
    "..............................KKjjjjHTJjjjjKKJHHHKK....",
    "................................KKjjjjjjjKKKHHHKK......",
    "..................................KKjjjKK...KKK........",
    "....................................KKK................"
  ] };
  const arm = { x: -12, y: -29, rows: [
    ".......KKKKKKKKKKK.......",
    ".....KKOOTTOOOOOJJKK.....",
    "...KKOTTTTTIIIIITTJJKK...",
    "..KOTTIIIIIJJJJJIIITTHK..",
    ".KOTTIJJDDDDDDDDDJJIITHK.",
    ".KTIIDDDDDDDDDDDDDDDJTTK.",
    "KTIJDDDDDDDDDDDDDDDDDJTTK",
    "KTTJDDDDDDDDDDDDDDDDDJTTK",
    "KTTJDDDDDDDDDDDDDDDDDJTTK",
    ".KIIJDDDDDDDDDDDDDDDJTTK.",
    ".KJTIIIJDDDDDDDDDJIITTjK.",
    "..KHTTTIIIIIIIIIIITTTjK..",
    "...KKOHTTTTTTTTTTTjjKK...",
    ".....KOOOOOOOOOOjjKK.....",
    "......KBAAAAAASSBDK......",
    "......KBSSAAAASBDDK......",
    ".......KSSSSSSBBDK.......",
    "........KOSSSSBHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOIOOHHHK........",
    "........KOCAAACHK........",
    "........KAAAAAAAK........",
    ".......KAAAAAAAAAK.......",
    ".......KSAAAAAAADK.......",
    ".......KSAAAAAABDK.......",
    ".......KBAAAAASBDK.......",
    ".......KBAAAAASDDK.......",
    "........KSSAASBDK........",
    ".........KSSSSBK.........",
    "..........KKKKK.........."
  ] };
  const axle = { x: -13, y: -6, rows: [
    ".............KK.....",
    ".....KKKKK.KKTTKK...",
    "...KKAAAASKTTHHjjK..",
    "..KACCCCAASSHHHHHjK.",
    ".KACCCqqqAASSHHHHjK.",
    ".KCCCqIIGqASSHHHHHjK",
    "KACCqIIIGOqSSBHHHjK.",
    "KAAqGIWIGOJqSBHHHjK.",
    "KAAqGGGGGOJqSBHjjK..",
    "KSAqOGGOOJHqBDjKK...",
    "KSSSqOOOJHqBBDK.....",
    ".KSSSqHHHqBBDK......",
    ".KSSSSqqqBBDDK......",
    "..KBBBBBBDDDK.......",
    "...KKDDDDDKK........",
    ".....KKKKK.........."
  ] };
  const wheel = { x: -9, y: -9, rows: [
    ".......KKKKK......",
    ".....KKOOOOOKK....",
    "...KKITTTTTIOJK...",
    "..KOTTTIOIITIJJK..",
    "..KTTIHHHHHOTIJHK.",
    ".KITIJOOjOOHOIOJK.",
    ".KTTJODDDDDOHIIJHK",
    "KITIjDDCCADDjOIJHK",
    "KITJODCWCASDOHIJHK",
    "KITOODAAASBDOOIJjK",
    "KITOODSASSDDOOIJjK",
    "KOTOjDDBBDDDjJOHjK",
    "KJIIjjDDDDDOjOOHjK",
    ".KOTOOOOjOOOJOJjK.",
    ".KJIIOOOjjOJOJHjK.",
    "..KJOIOJJJOOJHjK..",
    "..KJJOOIOOOJHHK...",
    "...KKJHHJHHHKK....",
    ".....KKHHHKK......",
    ".......KKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 37, 1, 1);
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
    const t = frame % 58;
    const fire=pulse(t,10,16,23,48),rebound=pulse(t,16,18,19,23);
    const recoil=Math.round(2*pulse(t,12,17,19,30));
    paint(carriage,-recoil,-3);
    turn(arm,0,0,(-.78+1.23*fire-.17*rebound)*180/Math.PI,-recoil,0,true);
    paint(axle,-recoil);
    for(const [x,y] of [[-21,11],[8,23]])turn(wheel,0,0,-.2*recoil*180/Math.PI,x-recoil,y,true);
    return canvas;
  };
})();
return catapult_iso;
}
]);
