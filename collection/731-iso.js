window.pixelBatch("731-iso",[
function(){
const doughspinner_iso = (() => {
  // ピザ回しの職人　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const cook = { x: -5, y: 1, rows: [
    "...................K........................",
    "..................KKKK.....KKKK.............",
    "...............KKKKHKKKKKKKKKKKK............",
    "............KKKKKKKHHHKKKKKHHHHKK...........",
    "..........KKKKKHJJHHHHHHHHHHHHHHKKK.........",
    ".........KKKJJJJJJHHHHHHHHHHHHHHHKKK........",
    "........KKJJJJJHHHHHHHHHHHHHHHHHHHHKK.......",
    ".......KKJJHHHHHHHHHHHHHJJHHHHHHHHHHKKK.....",
    "......KKHHHHHHHHOOOOOOJJHHJJJJHHHHHHHKKKK...",
    ".....KKJHHHHHHOOHHHHJJHHHHHHHHJJJHHHHHHKKK..",
    "....KKJHHHHHOOHHHHJJHHHHHHHHHHHHHHHHHHHHHKK.",
    "...KKJJHHHOOHHHHHJHHHHHHHHHHHHHHHHHHHHHHHHKK",
    "..KKHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjKKK.",
    "..KKHJHHHHHHHHHHHHHHHHHHHHjjjHHHHHHHjjjjKK..",
    ".KKHJHHHHHHHHHHHHHHHHHHHHjjjjjjjjjHHHjjjjKK.",
    ".KKHHHHHHHHHHHHHHjjjHHHjjjjjjjjjjjjjjjjjjKK.",
    ".KKHHJHHHHHHHHHHjjjjjjjjjjjjjjtjjjHHHHjjjjKK",
    ".KKHHJJJHHHHHHHHjjjjjjjtHHjjjjtttjjjjtttjjKK",
    ".KKHHHJJJJHHHHHjjjjjjjHHtttjjttttttjjtttKKK.",
    ".KKHHHHHJJJJHHjjjjjjjjtttttttttttttKKttttKK.",
    ".KKHHHHHHHHHHjjjjjjjjtttKKttttttttKKWKtttKK.",
    ".KKHHHHHHHHttjjttjjjtttKKWKtttttttKKKKtttKK.",
    ".KKHHHHHHHHtttttttjttttKKKKtttttttKHHKtttKK.",
    "..KKHHHHHHttttsssttttttKHHKttttttttKKttttKK.",
    "..KKHHHHHHtttsssssttttttKKttttttttttPPPtKK..",
    "...KKHHHHHtttsssssttPPPPPtttttttttttttttKK..",
    "....KKHHHHHttsssssttPPPPPtttMMMMMMtttttsKK..",
    ".....KKHHHHtttsssttttttttttttMRRMttttttKK...",
    "...KKKKKHHHHHtttssstttttttttttPPttttttsKK...",
    "..KKKRRRKjHHHHHHHsssstttttttttttttttssKK....",
    ".KKRRRRREKjjjjjjjjsssstttttttttttttssKK.....",
    "KKEEEEEEEEKKjjjjjjjjssssstttttttsssKKK......",
    ".KKKKWEEEEEEKKKjjjjjjjsssssssssssKKHHKK.....",
    "..KKWWEEEEWWWWWKKKKKKKKKKKKKKKKKKREEHKK.....",
    "..KKWWEEWWWWWWCCCCSWWWWERRRRRRRREEEAHHKK....",
    "..KKCWWWWWWWWCCCCSSWWWWWERRRRREEEWWWAHKK....",
    "..KKCWWWWWWWCCCCCSSWWWWWWEEREEEEWWWWAHKK....",
    "..KKCCCCFFFFFttCSSSWWWWCWWEEEEWWWWWWWHKK....",
    "...KKCCFFFFFFtttSSAWWWWCWWWEWWWWWWWWWHKK....",
    "....KKFFFFFFFFttsAAWWWWWCWWWWWWWWWWCWHKK....",
    "...KKtFFFFFFFtttsHAWWWWWCWWWWWWWWWCWWHKK....",
    "...KKtFFFFFFttttsHAWWWWWCWWWWWWWWWCWWHKK....",
    "...KKtFFFFFttttssHAWWWWWWCWWWWCCCCWWWKK.....",
    "...KKtttttttttsssHAWWWWWWCCCCCWWWWWWWKK.....",
    "...KKsttsstttsssHHAWWWWWWWWWWWWWWWWWWKK.....",
    "....KKssttsssssHHAAAAWWWWWWWWWWWWWAAAKK.....",
    ".....KKssssssHHHAAAAAAAAWWWWAAAAAAAHHKK.....",
    "......KKHHHHHHHSSSSAAAAAAAAAAAAAAHHHHKHK....",
    ".......KKKHHHHHHHHHSSSSSAAAAAAHHHHHHKHHjK...",
    ".......KJKHHHHHHHHHHHHHHHHHHHHHHHHKKHHjjK...",
    ".......KJJKKKKKHHHHHHHHHHHHHHHHHKKHHHjjjK...",
    ".......KHJJJJJJKKKKKKKKKHHHHHHKKHHHjjjjK....",
    "........KHHHJHHHHHHjjjKKKKKKKKjjjjjjjKK.....",
    ".........KKjHHHjjjjjKK..KKKKKKKKKKKKK.......",
    "...........KKKKKKKKK........................"
  ] };
  const arm = { x: 24, y: 17, rows: [
    "....................KKK....",
    "...................KsssK...",
    "..................KHtssHK..",
    ".................KKHtssHK..",
    "................KtsHtssHK..",
    "...............KtttstssHsK.",
    "...............KtttHsssHsK.",
    "..............KtHttHtssHsHK",
    "..............KstHHHtssHsHK",
    "..............KstttHHssHHHK",
    "..............KFsssHHHHHHK.",
    ".............KtFssssHHHHHK.",
    ".....KKKKK...KFFFHHHHHHHHK.",
    "...KKWWWCCKKKtFFFFFHHHsHK..",
    "..KWWWWWWCCAFFFFFFFttsHHK..",
    ".KWWWWWWWWCCAFFFFFFtssHK...",
    ".KWWWWWWWWWCAFFFFFttsHHK...",
    "KWWWWWWWWCCCAAFFFttssHK....",
    "KWWWWWWWWCCCAAFFttssHHK....",
    "KWWWWWWWCCCCAAtttssHHK.....",
    "KCWWWWWCCCCAABttssHHK......",
    "KCCCCCCCCCCAABssHHHK.......",
    "KCCCCCCCCCAABBsHHHK........",
    "KACCCCCCAAAABBHHKK.........",
    ".KAACCAAAAABBHHK...........",
    ".KBAAAAAABBBBKK............",
    "..KBBAABBBBBK..............",
    "...KKBBBBBKK...............",
    ".....KKKKK................."
  ] };
  const dough = { x: 30, y: 3, rows: [
    "...........KKKKKKKKK...........",
    ".......KKKKFFFFFFFFFKKKK.......",
    "....KKKFFFFFWWWWFFFFFFFFKKK....",
    "...KFFFWWWWWIIIIIIIIIFFFFFFK...",
    "..KFFWWIIIIIIIIIIIIIIIIIFFFFK..",
    ".KFWWIIIIIIIIIIIIIIIIIIIIIFFFK.",
    ".KWFIIIIIIIIIIIIIIIIIIIIIIIFFK.",
    "KIFFIIIIIIIIIIIIIIIIIIIIIIIFFIK",
    "KIIFIIIIFFFIIIIIIIFFFIIIIIIFIJK",
    "KIIIFIIIIIIFFFFFFFIIIIIIIIFIIJK",
    "KTIIIIIIIIIIIIIIIIIIIIIIIIIIJJK",
    ".KIIIIIIIIIIIIIIIIIIIIIIIIJJJK.",
    "..KTTITTTIIIIIIIIIIIIITTTJJJK..",
    "...KTTTTTTTTTIIIIITTTTJJJJJK...",
    "....KKJTTTTTTTTTTTJJJJJJJKK....",
    "......KKKJJJJJJJJJJJJJKKK......",
    ".........KKKKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const a=t*Math.PI/26,k=pulse(t,6,12,14,17)+pulse(t,33,36,37,44);
    const toss=Math.max(0,Math.min(1,(t-15)/19));
    const rise=Math.round(12*toss*(1-toss)*4),hand=Math.round(3*k);
    paint(cook,2);
    paint(arm,0,hand);
    const y=hand-rise+2;
    turn(dough,45,11,.15*Math.sin(4*a)*180/Math.PI,1,y,true);
    const spot=46+Math.round(9*Math.cos(4*a)),v=10+y+Math.round(2*Math.sin(4*a));
    line("T",spot,v,spot+2,v);
    if(rise>6){
      stroke(30,y+13,29,y+16,1,"I");
      stroke(57,y+7,60,y+9,1,"I");
    }
    return canvas;
  };
})();
return doughspinner_iso;
},
function(){
const accordionworm_iso = (() => {
  // 蛇腹のイモムシ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    Z: "#10959a", X: "#3bd7bf", z: "#9cffe7", f: "#49266a",
    Q: "#0b5263"
  };
  const pleat = { x: -8, y: -12, rows: [
    "......KKKKK.......",
    ".....KXXXXXK......",
    "....KzXXzXXXK.....",
    "...KXXzzXzzXZK....",
    "..KXzzXXXZZzXZK...",
    ".KXXzXXXZZZZZZZK..",
    ".KXzXXXZZZZZZZZK..",
    ".KXzXXXZZZZQQQZK..",
    "KXzXXXZZZZQQQQQZK.",
    "KXXXXXZZZQQQQQQQK.",
    "KXXXXXZZZQQQQQQQK.",
    "KXXXXXZZQQQQQQQQQK",
    "KXXXXXZZQQQQQQQQQK",
    "KXXXXXZZQQQQQQQQQK",
    "KXXXXXZZQQQQQQQQQK",
    "KZXXXXZZQQQQQQQQQK",
    "KZZXXXZXQQQQQQQQQK",
    ".KZZXXZXQQQQQQQQQK",
    ".KZZZZZZXQQQQQQQK.",
    ".KZZZZZZXQQQQQQQK.",
    "..KZZZZZXZQQQQQK..",
    "...KZZZZZXXQQQK...",
    "....KQQQQZZXKK....",
    ".....KQQQQQK......",
    "......KKKKK......."
  ] };
  const boot = { x: -6, y: -5, rows: [
    "....KKKKK....",
    "..KKYYYGGKK..",
    ".KYYYYYYGGOK.",
    "KGYYYYYYYYOHK",
    "KYYYYYYGGGOOK",
    "KGYYYYGGGGOHK",
    "KGGGGGGGGOOHK",
    "KOGGGGGOOOHHK",
    ".KOOOOOOHHHK.",
    "..KKHHHHHKK..",
    "....KKKKK...."
  ] };
  const head = { x: 26, y: 15, rows: [
    "...........KKKKKKKKK...........",
    ".........KKhhhhhhhhhKK.........",
    ".......KKhhiiihhhhhhhhKK.......",
    "......KhiiiiiiiiihhhhhhgK......",
    ".....KhiiiiiiiiiiihhhhhhgK.....",
    "....KhiiiiWWWWiiiihhhhhhhgK....",
    "...KhiiiWWiiiiiiihhhhhhhhhhK...",
    "...KhiiiiiiiiiiihhhhhhhhhhhK...",
    "..KhiiiiiiiiiihhhhhhhhhhhhhhK..",
    "..KhiiiiiiiihhhhhhhhhhhhhhhhhK.",
    ".KhhiihhhhhhhhhhhhhhhhhhhhhhhK.",
    ".KhhihhhhhhhhhhhhhhhhhhhhhhhhhK",
    ".KhhhhhhhhhhhhhhhhhhhhhhhKKhhhK",
    "KhhhhhhhhhhhhhKKKhhhhhhhKKWKhhK",
    "KhhhhhhhhhhhhKKWWKhhhhhhKKKKhhK",
    "KhhhhhhhhhhhhKKWWKhhhhhhKbbKhhK",
    "KhhhhhhhhhhhhKKKKKhhhhhhhKKhhhK",
    "KhhhhhhhhhhhhKbbbKhhhhhhhhppphK",
    ".KhhhhhhhhhhhhKKKhhhhhhhhhpppK.",
    ".KhhhhhhhhppppphhhKKKKKKhhhhhK.",
    ".KghhhhhhhppppphhhKKKKKKhhhhfK.",
    "..KghhhhhhhhhhhhhhKPPPPKhhhfK..",
    "..KgghhhhhhhhhhhhhhKPPKhhhhfK..",
    "...KgggggghhhhhhhhhgggghhffK...",
    "...KggggggghhhhhhhhhhhhhfffK...",
    "....KgggggggghhhhhhhhhffffK....",
    ".....KggggggggggggggfffffK.....",
    "......KfgggggggggfffffffK......",
    ".......KKfffffffffffffKK.......",
    ".........KKfffffffffKK.........",
    "...........KKKKKKKKK..........."
  ] };
  const sparks = { x: -8, y: -8, rows: [
    "........K........",
    ".......KHK.......",
    ".......KGK.......",
    "......KHYGK......",
    "......KHYGK......",
    "....KKHGYYGKK....",
    ".KKKHHGYWYGGHKKK.",
    "KHHHGGYWWWYGGGGHK",
    ".KGYYYYYWYYYYYHK.",
    "..KHGGYYYYYYGHK..",
    "...KHYYYYGGGHK...",
    "...KHYYGGGGGHK...",
    "...KGGGGHGGGGK...",
    "..KHGGHHKHHGGK...",
    "..KHHHKK.KHHHK...",
    "..KHKK....KKHK...",
    "...K........K...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 48;
    const bunch=pulse(t,3,18,22,29),spring=pulse(t,22,29,32,46);
    const front=Math.round(4*spring-4*bunch),back=Math.round(13*bunch+3*spring);
    const up=Math.round(-3*spring+2*bunch);
    paint(boot,7+back,36);
    paint(boot,32+front,41);
    for(let j=0;j<5;j++){
      const s=j/4,x=Math.round(6+(1-s)*back+s*(26+front));
      const y=26+Math.round(4*s)-Math.round(Math.sin(Math.PI*s)*(3+bunch*15))+Math.round(up*s);
      turn(pleat,0,0,-.52*bunch*Math.cos(s*Math.PI)*180/Math.PI,x,y,true);
    }
    for(const dir of [-1,1]){
      const x=41+front+dir*(8+Math.round(2*Math.sin(t*Math.PI/8)));
      const y=9+up+dir*2;
      stroke(41+dir*3+front,21+up,x,y,3,"K");
      stroke(41+dir*3+front,21+up,x,y,1,"h");
      paint(sparks,x,y);
    }
    paint(head,front,up);
    return canvas;
  };
})();
return accordionworm_iso;
},
function(){
const okapi_iso = (() => {
  // 縞脚のオカピ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", q: "#363047", i: "#cbb7ff",
    h: "#9c6cfa", y: "#9b7d71", V: "#154336", U: "#4db349",
    L: "#adec55", F: "#fff2ce", J: "#aa5128", j: "#482333",
    k: "#63515a", f: "#49266a"
  };
  const twig = { x: 44, y: 7, rows: [
    "..............K..",
    ".............KJK.",
    "............KJJJK",
    "............KJJJK",
    ".KKKKKKKK...KJJJK",
    "KVVVVVVVVK..KJJJK",
    ".KVUUUUUUVKKKJJJK",
    ".KVVUUUUUUVVJJJHK",
    "..KVVUUUUUUVVJJHK",
    "...KVUUUUUUVVJJK.",
    "...KVVUUUUUUVJJK.",
    "....KVVVVUUUUVJK.",
    ".....KKVVVVVVVJK.",
    ".......KKKKVVVJK.",
    "...........KJJJK.",
    "..........KJJJHK.",
    "..........KJJJHK.",
    "..........KJJJK..",
    "..........KJJJK..",
    ".........KKJJJK..",
    "........KJJJJHK..",
    ".........KJJJHK..",
    ".........KJJJK...",
    "........KJJJHK...",
    "........KJJJHK...",
    "........KJJJK....",
    ".......KJJJHK....",
    ".......KJJJHK....",
    ".......KJJJK.....",
    "......KJJJHK.....",
    "......KJJJHK.....",
    "......KHJHK......",
    "......KHHHK......",
    ".......KKK......."
  ] };
  const okapi = { x: -4, y: -2, rows: [
    "................................................K.......",
    "...............................................KKK......",
    ".....................KK......................KKKDKK.....",
    "....................KKKKK...................KKKDDDKK....",
    "...................KKDDKKKK................KKDDDDDKK....",
    "...................KKDDDDKKK..............KKDDDDPDDKK...",
    "...................KKDDDDDDKK............KKDDDDPPDDKK...",
    "..................KKDDPPDDDDKKK..........KKDDDPPPDDKK...",
    "..................KKDDPPFPDDDKKK........KKDDDPPPPDKK....",
    "..................KKDDDPPFFPDDDKK.......KKDDPPPPDDKK....",
    "...................KKDDPPPPFFDDDKKKKKKKKKDDDPPPPDDKK....",
    "...................KKDDPPPPPFPDDDKKKKKKKKDDPPPPPDDKK....",
    "....................KKDPPPPPPFDDDKHJJJJJHHHPPPDDDKK.....",
    "....................KKDDPPPPPFPDDJJJJJJJJHHHHDDDDKK.....",
    "....................KKDDPPPPPPFDDDJOOOOJJJHHHHDDKK......",
    ".....................KKDDPPPPPFDOOOJJJJOOOHHHHHKK.......",
    ".....................KKDDDDPPPFDDDJJJJJJJJJJJJHHKK......",
    "......................KKDDDDPPPFDJJJJJjjjJJJJJHHjKK.....",
    ".......................KKKDDDDPFDJJjjjJJJjjJJJJHHKK.....",
    "........................KKKKDDDDJJJJJKKKJJJJJJJHHKK.....",
    ".........................KKHJJDJJJJJKKWWKJJJJJJHHjKK....",
    ".........................KKHHJJJJJJJKKWWKJJJJJJJHjKK....",
    "....................KKKKKKKHHJJJJJJJKKKKKJJJJJJJjjKK....",
    "...............KKKKKOOOOOJKHHFFJJJJHKJJJKJJJJJJJJjKK....",
    ".............KKJJJJHHJJJJJKHHFFFFHHHHKKKJJJyyyykJjKK....",
    "............KJJJJJJJJHHHjjJKHFFFFFFHFFFJyyyyyyyyykkKK...",
    "...........KJJJJJJJJJHHjjjjKHFFFFFFFFFFyyyyyyyyyykkkKK..",
    "..........KJJJJJJJJJJHjjjjHKHFFFFFFFFFyyyyyyyyyyykkkkKK.",
    ".........KKJJJJJJJJJJJjjjHHHKFFFFFFFFkyyyyyyyyyDDDkkDDKK",
    ".......KKjJJJJJJJJJJJJHjjHHHHKFFFFFFFkyyyyyyyyyDDDkkDDKK",
    "......KjDDJJJJJJJJJJJHHjHHHHHHKjFFFFFkkyyyyyykkDDDkDDDKK",
    "......KjDHWWJJJJJJJJJHHHHHHHHHHKjFFFFFkkkkkkkkkkkkDDDKK.",
    ".....KjDjFFFWWWWJJJJHHHHHHHHHHHHKKjFFFFkkkkKKkkkDDKKKKK.",
    ".....KjDjHFFFFFFWWWWHHHHHHHHHHHHHHKKKFFFDDDDDKKKKKDKKK..",
    "....KjDjjHKKFFFFFFFFWWFHHHHHHHHHHHHHHKKKKKKDDDDDKKKKK...",
    "....KjDjjHHJKKKKFFFFFFFFFHHHHHHHHHHHHHHjjDKKKKKKKKK.....",
    "....KjDjKWWHJJJJKKKFFFFFFFHHHHHHHHHHHHjjjDKKKKKK........",
    "...KjDjjFFFWWWWHHHHKKKKFFHHHHHHHHHHHHHjjjDK.............",
    "...KKDjjKFFFFFFWWWWHHHHKKHHHHHHHHHHHHHjjjDK.............",
    "..KjKKjKKKKFFFFFFFFWWFHHHjHHHHHHHHHHHHjjjDK.............",
    "..KKKKKK.KHKKKKFFFFFFFFFjjjHHHHHHHHHHjjjjDK.............",
    "..KKKKKK.KHHWFHKKKFFFFFFFjjHHHHHHHHHHjHjjDK.............",
    "..KKKKKKKKKFFWWFHHKKKKFFjjHHKjjjjjjjKHHjjDK.............",
    ".KKKKKKK.KKHFFFWWFHHHjKKjjjjKJjjjjHjKHHjjDK.............",
    ".KKKKKKK.KKjKKFFFFFFjjjjjjjjKJjjJJHjKHHjjDK.............",
    ".KKKKKK..KKjJjKKFFFFFjjjjjjjKJJJJJHjKHjjDDK.............",
    ".KKKKKK..KKjJJJjKKFFjjHjjDKKjJJJJJHjKHjjDK..............",
    "KKKKKK...KKWWWWWJHKKKHHjjDKKJJJJJHHjKHjjDK..............",
    "KKKKK....KFFFFFFFFFjKHHjjDKKJJJJJHHjKHjjDK..............",
    ".KK.....KKjFFFFFFFFFKHHjjDKKJJJJJHjjKHjjDK..............",
    "........KKjKKKKFFFFjKHHHjjKKJJJJJHjKHHjjDK..............",
    "........KKjJJJJKKKKKHHHHjjKFFFFFJHjKHHjjDK..............",
    "........KKWWWWWJHHjKDHHHjjKFFFFFFFFFKHjjDK..............",
    "........KFFFFFFFFFjKDHHHjjKFFFFFFFFFKHjjDK..............",
    "........KKFFFFFFFFFKDHHHjjDKJJFFFFFFKDDDDDKK............",
    ".......KKjKWWWFFFFjKDHHHjjDKJJJJJHjKDDDDDDDqK...........",
    ".......KKjFFFFFFFKjKDHHDDDDKJJJJJHjKKDDDDDqqK...........",
    ".......KKjjFFFFFFFjKDDDDDDDKjJDDDDDDDKDDqqqqK...........",
    ".......KKjjKKKFFFjjKDDDDDDDKjDDDDDDDDqKqqqKK............",
    ".......KKjjjjjKKKDjjKqDDDDqKDDDDDDDDqqqKKK..............",
    "........KKjjjjjjjjjjKKDqqqqqKDDDDDqqqqKK................",
    "........KKjjjjjjjjjjjKKKKKKKKKqqqqqqqKK.................",
    "........KKjjjjjjjjjjjKK......KKKKKKKKK..................",
    ".........KKKKKKKKKKKKK........KKKKKKK...................",
    "..........KKKKKKKKKKK..................................."
  ] };
  const bite = { x: -11, y: -1, rows: [
    ".........KKK.",
    ".....KKKKVVVK",
    "...KKVVVVUUVK",
    ".KKVVVVULLVK.",
    "KVVVUULLUUVK.",
    "KVUULLUUUVVK.",
    "KVULUUUUUVK..",
    "KVULUUUUVVK..",
    "KVLUUVVKKK...",
    ".KKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 64;
    const reach=pulse(t,6,20,31,49),curl=pulse(t,19,25,37,46);
    paint(twig);
    paint(okapi);
    const x=44+Math.round(10*reach),y=30+Math.round(5*reach-10*curl);
    if(reach){
      stroke(43,30,x,30+Math.round(5*reach),5,"f");
      stroke(43,30,x,30+Math.round(5*reach),3,"h");
      stroke(x,30+Math.round(5*reach),x,y,4,"f");
      stroke(x,30+Math.round(5*reach),x,y,2,"i");
    }
    if(t<32)paint(bite,56,24);
    else if(t<48)stretch(bite,0,0,reach,reach,x,y);
    else if(t>53)stretch(bite,0,0,(t-53)/11,(t-53)/11,56,24);
    return canvas;
  };
})();
return okapi_iso;
},
function(){
const lionbangle_iso = (() => {
  // 獅子の腕輪　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    N: "#237942", F: "#fff2ce"
  };
  const leftBand = { x: 3, y: 0, rows: [
    "..........................KK.",
    "........................KKGGK",
    ".......................KYYYYK",
    "...................KKKKYWWWYK",
    "................KKKPPPGYWWWYK",
    ".............KKKPPPPPPGYYYYYK",
    "...........KKPPPPPPPPGGYYYYGK",
    ".........KKPPPPPPPRRRGGGGGGGK",
    "........KPPPPPPPWWRRRGOGGGGGK",
    ".......KPPPPPPWWRRRRRGGOOOOOK",
    "......KPPPPPWWRRRRRRROGGHOOHK",
    ".....KPPPPWWRRRRRRRKKMOGGGGGK",
    "....KPPPRWRRRRRRRKKMMMOOOOOOK",
    "...KPPPWWRRRRRRKKMMMMMMHOOOHK",
    "..KPPPWRRRRRRRKMMMMMMMKKKKKK.",
    "..KPPPRRRRRRRKKMMMKKKK.......",
    ".KPPPRGGGRRRKKMMKK...........",
    ".KPPYYYYYGGRK.KK.............",
    ".KPYWWWYYGGOK................",
    ".KGYWWWYYGGOHK...............",
    ".KGYYYYYGGGOOK...............",
    "KGGYYYYGGGGOHK...............",
    "KGGGGGGGGGOOHK...............",
    "KGOGGGGGOOOHHHK..............",
    "KGGOOOOOOOHHOHK..............",
    "KOGGHOOHHHHOHHK..............",
    ".KOGGGGGGGOHHEK..............",
    ".KOOOOOOOOHHGGGKK............",
    ".KEHOOOHHHYYYYYGGKK..........",
    ".KEEEHHHHYWWWYYGGOEKKK.......",
    ".KEEEEEPGYWWWYYGGOHEEEKKKKKK.",
    ".KMEEEEEGYYYYYGGGOOEEEEEEEEEK",
    ".KMEEEEGGYYYYGGGGOHHEEEEEEEEK",
    ".KMMEEEGGGGGGGGGOOHHEEEEEEEEK",
    "..KMMEEGOGGGGGOOOHHHEEEEEEEEK",
    "..KMMMEGGOOOOOOOHHOHPPPPPPEEK",
    "...KMMMOGGHOOHHHHOHHPPPPPPPPK",
    "....KMMMOGGGGGGGOHHEEEEEEEEEK",
    ".....KMMOOOOOOOOHHHEEEEEEEEEK",
    "......KMMHOOOHHHHHEEEEEEEEEEK",
    ".......KMMMHHHHHEEEEEEEEEEEEK",
    "........KMMMMMMMEEEEEEEEEEEEK",
    ".........KKMMMMMMMMEEEEEEEEEK",
    "...........KKMMMMMMMMMMMMMMMK",
    ".............KKKMMMMMMMMMMMMK",
    "................KKKMMMMMMMMMK",
    "...................KKKKKKKKK."
  ] };
  const rightBand = { x: 30, y: 0, rows: [
    ".K..........................",
    "KGKK........................",
    "KYGGK.......................",
    "KYGGOKKKK...................",
    "KYGGOHPPPKKK................",
    "KGGGOOPPPPPPKKK.............",
    "KGGGOHHPPPPPPPPKK...........",
    "KGGOOHHRRRPPPPPPPKK.........",
    "KOOOHHHRRRRRRRPPPPPK........",
    "KOOHHOHRRRRRRRRRPPPPK.......",
    "KHHHOHHRRRRRRRRRRRPPPK......",
    "KGGOHHMMMRRRRRRRRRRPPPK.....",
    "KOOHHHMMMMMRRRRRRRRRPPPK....",
    "KHHHHMMMMMMMMRRRRRRRRPPPK...",
    ".KKKKKMMMMMMMMMRRRRRRRPPPK..",
    "......KKKKMMMMMRRRRGGGPPPK..",
    "..........KKMMMMRYYYYYGGPPK.",
    "............KKMMYWWWYYGGOPK.",
    "..............KGYWWWYYGGOHK.",
    "..............KGYYYYYGGGOOK.",
    "..............KGYYYYGGGGOHHK",
    "..............KGGGGGGGGOOHHK",
    "..............KOGGGGGOOOHHHK",
    ".............KGGOOOOOOOHHOHK",
    ".............KOGGHOOHHHHOHHK",
    ".............KKOGGGGGGGOHHK.",
    "...........KKGGGOOOOOOOHHHK.",
    "..........KYYYYYGGOOHHHHHEK.",
    ".........KYWWWYYGGOHHHHEEEK.",
    "......KKKGYWWWYYGGOHPPEEEEK.",
    ".KKKKKEEEGYYYYYGGGOOPEEEEEK.",
    "KEEEEEEEGGYYYYGGGGOHHEEEEMK.",
    "KEEEEEEEGGGGGGGGGOOHHEEEEMK.",
    "KEEEEEEEGOGGGGGOOOHHHEEEMMK.",
    "KEEEEEEEGGOOOOOOOHHOHEEMMK..",
    "KEPPPPPPOGGHOOHHHHOHHEMMMK..",
    "KPPPPPPPPOGGGGGGGOHHEMMMK...",
    "KEEEEEEEEOOOOOOOOHHHMMMK....",
    "KEEEEEEEEEHOOOHHHHHMMMK.....",
    "KEEEEEEEEEEEHHHHHMMMMK......",
    "KEEEEEEEEEEEEEEMMMMMK.......",
    "KEEEEEEEEEEEMMMMMMMK........",
    "KEEEEEEEEMMMMMMMMKK.........",
    "KMMMMMMMMMMMMMMKK...........",
    "KMMMMMMMMMMMKKK.............",
    "KMMMMMMMMKKK................",
    ".KKKKKKKK..................."
  ] };
  const jaw = { x: 20, y: 35, rows: [
    ".........KKKKKKK.........",
    "......KKKMMMMMMMKKK......",
    ".....KMMMMMMMMMMMMMK.....",
    "....KMMMMMMMMMMMMMMMK....",
    "...KMMMMMMMMMMMMMMMMMK...",
    "..KMMMMMMMMMMMMMMMMMMMK..",
    ".KFMMMMMMMMMMMMMMMMMMMFK.",
    ".KFFMMMMMMMMMMMMMMMMMFFK.",
    ".KFFFMMMMMRRRRRMMMMMMFFK.",
    ".KFFFMMMRRRRRRRRRMMMFFFK.",
    "KGMFFFMRRPPPPPRRRRMMFFMHK",
    "KGYFFFFRRRRRRRRRRRRFFFOHK",
    "KGGFFFFFRRRRRRRRRRFFFFOHK",
    "KGGFFFFFRRRRRRRRRMFFFOHHK",
    "KGGGGGFFFMRRRRRMMFFOOHHHK",
    ".KOGGGYYGMMMMMMMYYOOHHHK.",
    "..KOOOOOYYYOOOYYOOHHHHK..",
    "...KOOOOOOOYYYOHHHHHHK...",
    "....KKHHHHHHHHHHHHHKK....",
    "......KKKKHHHHHKKKK......",
    "..........KKKKK.........."
  ] };
  const lion = { x: 12, y: 16, rows: [
    "....................K...................",
    "...................KOK..................",
    "...........K......KOGOK........KKK......",
    "..........KOKK...KOOGGOK...KKKKOOOK.....",
    "........KKKOOOKK.KOGGGOOKKKOOOOGGOK.....",
    "......KKGGGOGOOOKOOGGGGOOOOOYYYYYGGK....",
    ".....KYYYYYGGGGOOGYYGGGGOGGYYYYYYGGOK...",
    "....KYYYYYYGGOYYYYYWWYYGGGGYYYYYYGGOK...",
    "..KKKYYYYYYGGOYYGWWGGWWGGGGYYYOOOGGOHK..",
    ".KOOGYYYOOOOOOHWWGGGGGGGGGYYYOOOOOOOHK..",
    "..KOGYYOOOYYYOHGGGGGGGGGYYYYYOOOOOOOHKK.",
    "...KGGGOOOYYYYYGGGGGGGGYYYYYYHOOOOOHGOOK",
    "...KOGGOOOYHHYYYYGGGGYYYYYYHHHHOOOHHOOK.",
    "....KOOOOOHHHHHHYYYYYYYYYHHHHHOHHHHOOK..",
    "....KKHOOHHHHHHHHHYYYYYYHHKKHGGHOOOOK...",
    "..KKOOOGHHHGGHKKHHHYYYYHHKKWKGGGOHOOOK..",
    ".KOOOOGGGGGGGKKWKHYYYGGGHKKKKGGGHHOOOK..",
    "KOOOOGGGGGGGGKKKKGGGGGGGGKNNKGGGHHOOOOK.",
    ".KOOGGGGGGGGGKNNKGGGGGGGYYYKGGGGHHOOOOK.",
    "..KOOGGOGGGGGGKYYYDDDDDDYYYYYGGGHHOOOOOK",
    "..KOOOGGGGGGGYYYYDBBBBBDDYYYYGGHHGGOOOOK",
    "...KOOOGOGGGYYYYYYDDDDDDYYYYYGGHHGOOKKK.",
    "....KOOOGOGGYYYYYYYDDDDYYYYYYGOHGOKK....",
    "....KOOOOOOOYYYYYYYYKKYYYYYGGGOHOOK.....",
    "....KOOOOOOOYYYYYYYYHHYYYGGGGWHOOOK.....",
    "...KOOOOOOOHGWWYYGHHGOHHGGOWWWOOOOK.....",
    "...KOOOOOOOOHGWWWWGOOOHHHWWWWOOOOOK.....",
    "...KOOOOOOOOOOWWWWOOHHHHHWWWWOOOOOK.....",
    "....KKKKKKKOOOOWWWHHHHHHOWWWOOOKKK......",
    "...........KOOOWWOOOKOOOOOWWKKK.........",
    "............KOOOWOKK.KKOOOWK............",
    ".............KOOWK.....KKOWK............",
    "..............KKK........KK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const t = frame % 60;
    const roar=pulse(t,5,14,39,49),open=pulse(t,14,25,32,39);
    turn(leftBand,30,5,.15*open*180/Math.PI,0,0,true);
    turn(rightBand,30,5,-.15*open*180/Math.PI,0,0,true);
    paint(jaw,0,Math.round(5*roar));
    paint(lion,0,-Math.round(3*roar));
    if(t>=45&&t<54){
      const r=5-Math.abs(49-t);
      star(18,35,r,"Y");
      star(46,34,r,"Y");
    }
    return canvas;
  };
})();
return lionbangle_iso;
},
function(){
const chawanmushi_iso = (() => {
  // 銀杏の茶わん蒸し　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    L: "#adec55", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff"
  };
  const cup = { x: 2, y: 14, rows: [
    "..................KKKKKKKKKKKKKKK..................",
    ".............KKKKKWWWWWWWWWWWWWWWKKKKK.............",
    "..........KKKWWWWWWWAAAAAAAAAAAWWWWWWWKKK..........",
    "........KKWWWWAAAAAAJJJJJJJJJJJAAAAAAWWWWKK........",
    "......KKWWWAAAAJJJJJJJJJJJJJJJJJJJJJAAAAWWWKK......",
    "....KKWWWAAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAWWWKK....",
    "...KWWWAAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAWWWK...",
    "..KWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWWK..",
    ".KWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWWK.",
    ".KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK.",
    "KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK",
    "KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK",
    "KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK",
    "KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK",
    "KWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWK",
    "KBWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWBK",
    "KBWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWWSK",
    "KBSWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAWWWBSK",
    "KSSSWWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAWWWBBBK",
    "KSBSWBWWWWAJJJJJJJJJJJJJJJJJJJJJJJJJJJJJAAWWWBbBSBK",
    ".KBBWccBWWWWWAAJJJJJJJJJJJJJJJJJJJJJAAAAWWWBAAbSSK.",
    ".KSBcccccBWWWWWWWAAAJJJJJJJJJJJAAAAAAWWWWBAAAAASBK.",
    ".KSBcWWccWWWBWWWWWWWWWWWWWWWWAAWWWWWWWBbbbAAbbASBK.",
    "..KBcWWWWWWWWWcccBWWWWWWWWWWWWWWWBAAAbbbbbbbbbASK..",
    "..KScWWWWcccWWcccccCCCCCCbbbbbbbCCAAAbbAAAbbbbABK..",
    "..KBScWWWcccccWCCccCCCCCCbbbbbbbCCbbbAAAAAbbbABSK..",
    "...KSWWWWcccccWCCCCbbbbbbCCCCCCCbbbbbAAAAAbbbbBK...",
    "...KBWccWcccccWCCCCbbbbbbCCCCCCCbbbbbAAAAAbAAbSK...",
    "....KSWcccccccWCCCCCbbbbbCCCCCCbbbbbbAAAAAAAbBK....",
    "....KSWcccWWWcWWCCCCbbbbbCCCCCCbbbbbbAbbbAAAbBK....",
    ".....KBcccWWWWccccCCbbbbbCCCCCCbbCAAAbbbbAAASK.....",
    ".....KCcccWWWWWcccccCCCCCbbbbbbCCCAAbbbbbAAASK.....",
    "......KCWccWWWWcccccCCCCCbbbbbbCCCAAbbbbAAbSK......",
    ".......KCCWWWWWcccccCCCCCbbbbbbCCAAAbbbbbSSK.......",
    "........KCCCccWcccccCCCCCbbbbbbCCAAAbAASSSK........",
    ".........KKCCCcWWCccCCCCCbbbbbbCCbbbASSSKK.........",
    "..........KSCCCCCCCCbbbbbCCCCCCbSSSSSSSBK..........",
    "...........KSAACCCCCCCCCCCCCCCCCSSSSBBBK...........",
    "............KKAAAAACCCCCCCCCCCCCSSBBBKK............",
    "..............KKAAAAAAAAAAAAAASSSSBKK..............",
    "................KKKKAAAAAAAAAASKKKK................",
    "....................KKKKKKKKKKK...................."
  ] };
  const custard = { x: 7, y: 16, rows: [
    ".........................RPPRRR..........",
    "........................EPPPPPFRRR.......",
    ".................YYYYYYVVPPPPPFPPRRR.....",
    "..........YYFFFLLFFFFFVVVVVPPFPPPPRRR....",
    ".......YYFFFFFLLLLLFFVVLLLVPPFPPPPPFRE...",
    "....YYFFFFFFFFLLLLLLVVLLLLLRFPPPPPFPRR...",
    "...YYFFFFFFFFFVLLLLLVLLLLLLEEERPPFPPRRE..",
    ".YYYFFWWWWWWFFVLLLLLVLLLLLVEEEEEFPPPPREY.",
    ".YYFWWWWWWWWFFFVLLLLLVLLLLFFFFEEPPPPPREY.",
    "YYYWWWWWWWWWFFFVVVLLVLLLLVFFFFFEPFFPPREYY",
    "YYYWWWWWWYYYYGFFFVLVLLLLLVFFFFRPPPPFFFEYY",
    "YYYWWWWGWWWYYGGTFVVLLLLLVVERPPPPPPPPRREYY",
    "TYYYYFFYWWWYGGGTFVVLLLLVVEEEEPPPPPPRREEYT",
    "TYYYYYFGYYYGGGTTFVVVVVVFFPEEEEPPPPRRREYYT",
    ".TTYYYYGGGGGGTTHVFFVVFFFFEPPEEPPPRRREETT.",
    "..TTYYYTTGTTTTHVFFFFFFFFFEEEPEERRREEETT..",
    "...TTTTYYTTHHHYYYYYYYYYYEEEEEEEEEEEETT...",
    ".....TTTTTYYYYYYYYYYYYYEEEEEEEEEEETT.....",
    "........TTTTTTTTTYYYYYEEETTTTTTTT........",
    "............TTTTTTTTTTTTTTTTT............"
  ] };
  const lid = { x: 0, y: 10, rows: [
    "........................KKKKKKK........................",
    "......................KKKKKKKKKKK......................",
    ".....................KKKnnnnnnnKKK.....................",
    "...................KKKnWWWWWnnnnnKKK...................",
    "................KKKWKdnWWWWWnnnnndKWKKK................",
    ".............KKKWWWWKnnnnnnnnnnnnnKWWWWKKK.............",
    "..........KKKCCWWWWCKnnnnnnnnnnnnnKCWWWWbbKKK..........",
    "........KKcccWWWWCCCKcnnnnnnnnnnnaKCCCWWWWCCCKK........",
    ".......KcccccWWWWWCCKcnnnnnnnnccbaKCCCCWWWCCCCCK.......",
    "......KCccccWWWCCCCCKcnnnnnnnnccbaKCCCCCWWWCCCCbK......",
    "....KKCCCCCWWWWCCCCCKcnnnnnnnnccbaKCCCCCWWWbbbbbbKK....",
    "...KbWCCCWWcWWWCCCCCKbnnnnnnnnccbaKCCCCCWWWCbbbbbWbK...",
    "..KbWWCCWCCccWWWCCCCKbcccnnnnnbbaaKCCCCWWWbbCCCCCWWbK..",
    ".KWbWWcWcccCCWWWWCCCCKcccccccbbbaKCCCCWWWWbbCCCCCWWbWK.",
    ".KbbWWccccccCCCWWWWCCCKKKccccbKKKCCCWWWWbbbCCCCCCWWbbK.",
    "KWbbWWWcCCCCCcccWWWWWCCCCKKKKKCCCCWWWWWCCCbbbbbCWWWbbWK",
    "KCbbWWWWCCCCCCCccCCWWWWWWWWWWWWWWWWWbbCCbbbbbbbWWWWbbCK",
    "KCCbbWWWWWCCCCccccCCCCcWWWWWWWWWCbbbbCCCCbbbbWWWWWbbCCK",
    "KSCbbbWWWWWWWccccccccCCCccccCCCccbCCCCCCCCWWWWWWWbbbCBK",
    "KSCCbbbbWWWWWWWWccccCCCCCCCCcccccbbCCCCWWWWWWWWbbbbCCBK",
    ".KSCCCbbbbWWWWWWWWWWWWWCCCCCccccWWWWWWWWWWWWWbbbbCCCBK.",
    ".KSSSCCbbbbbbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbbbbbCCBBBK.",
    "..KSSSCCCCbbbbbbbbWWWWWWWWWWWWWWWWWWWbbbbbbbbCCCCBBBK..",
    "...KKSAACCCCCbbbbbbbbbbbbbbbbbbbbbbbbbbbbbCCCCCBBBKK...",
    ".....KAAAAACCCCCCCbbbbbbbbbbbbbbbbbbbCCCCCCCBBBBBK.....",
    "......KKAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCSSSSBBBKK......",
    "........KKKAAAAAAAAAAAACCCCCCCCCAAASSSSSSSSSKKK........",
    "...........KKKKAAAAAAAAAAAAAAAAAAAASSSSSKKKK...........",
    "...............KKKKKKKKAAAAAAAAAKKKKKKKK...............",
    ".......................KKKKKKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const phase=(t+26)%72,rise=pulse(phase,5,21,45,63);
    const wobble=Math.sin(phase*Math.PI/4)*pulse(phase,11,20,27,49);
    paint(cup);
    stretch(custard,27,30,1-wobble*.025,1+.12*wobble);
    turn(lid,27,23,-.26*rise*180/Math.PI,Math.round(8*rise),-Math.round(19*rise),true);
    return canvas;
  };
})();
return chawanmushi_iso;
},
function(){
const seadome_iso = (() => {
  // 海底のドーム基地　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    Z: "#10959a", X: "#3bd7bf", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff"
  };
  const tube = { x: -2, y: 24, rows: [
    ".....................KK...................KK.....................",
    "...................KKWAK.................KAWKK...................",
    ".................KKWWAAAK...............KAAAWWKK.................",
    "..............KKKWWWWACAK...............KACAWWWWKKK..............",
    "............KKWWWWWWWACAKKKKKKKKKKKKKKKKKACAWWWWWWWKK............",
    "..........KKWWWWWWWCSACAbbbbbbbbbbbbbbbbbACASCWWWWWWWKK..........",
    "........KKWWWWWWWCCCSbbbbbbbbWWWWWWWbbbbbbbbSCCCWWWWWWWKK........",
    "......KKWWWWWWWCCCCbbbbbWWWWWWWWWWWWWWWWWbbbbbCCCCWWWWWWWKK......",
    "....KKWWWWWWCCCCCbbbbWWWWWWWWWWWWWWWWWWWWWWWbbbbCCCCCWWWWWWKK....",
    "...KAWWWWWCCCCCCbbbWWWWWWWWWWWWWWWWWWWWWWWWWWWbbbCCCCCCWWWWWAK...",
    "..KAAWWWCCCCCCCbbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbCCCCCCCWWWAAK..",
    ".KAAAWCCCCCCCCbbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbCCCCCCCCWAAAK.",
    ".KAACCCCCCCCCCbbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbCCCCCCCCCCAAK.",
    ".KSSCCCCCCCCACbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbCACCCCCCCCSSK.",
    "KSSSCCCCCCAAAAbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbAAAACCCCCCSSSK",
    "KSSSCCCCAAAAAAbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbAAAAAACCCCSSSK",
    "KSSSCCAAAAAASAAbWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbAASAAAAAACCSSSK",
    "KSSSAAAAAASSASAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAaASSAAAAAASSSK",
    "KSSSAAAASSAAASSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAaaAAASSAAAASSSK",
    "KSBBAASSAAASSSSSAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWAAABaaSSAAASSAABBSK",
    "KBBBSSAAASSSSBSSAAAAAWWWWWWWWWWWWWWWWWWWWWWWAAAABBaaSSSSAAASSBBBK",
    "KBDDBAASSSSSBBBSAAAAAAAAWWWWWWWWWWWWWWWWWAAAAABBBBaaBSSSSSAABDDBK",
    "KDBBBSSSSSBBKKBBAAAAAAAAAAAAAWWWWWWWAAAAAAAASBBBBaaKKBBSSSSSBBBDK",
    ".KBBBSSSBBKK..KBSAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBaaK..KKBBSSSBBBK.",
    ".KBDDDBBKK.....KSSSAAAAAAAAAAAAAAAAAAAASSSSSSBaaaK.....KKBBDDDBK.",
    ".KDDDDKK........KSSSSAAAAAAAAAAAAAAAAAASSSSSBaaaK........KKDDDDK.",
    "..KDKK...........KKSSSSSSAAAAAAAAAAAAAASBBBBBaKK...........KKDK..",
    "...K...............KKSSSSSSSSSSSSSSSSSBBBBBBKK...............K...",
    ".....................KKKKSSSSSSSSSSSSSBBKKKK.....................",
    ".........................KKKKKKKKKKKKKKK........................."
  ] };
  const glass = { x: 10, y: 6, rows: [
    "................aaaaaaaaa................",
    ".............aaannnnnnnddaaa.............",
    "...........aannnnnnnnnnnnnddaa...........",
    ".........aannnnnnnnnnnnnnnnnddaa.........",
    "........annnnWKnnnnnnnnnnnnnnndca........",
    ".......annnWWWHKKnnnnnnnnnnnnnnnca.......",
    "......annnWWWWPHHKKnnnnnnnnnnnnnnca......",
    ".....annnWWWWWPPPHHKKKnnnnnnnnnnnnca.....",
    "....annnWWWWWPPPPPPHHHKKnnnnnnnnnnnca....",
    "...annnWWWWWPPPPPPPPPRHHKKnnnnnnnnnnba...",
    "...annWWWWWPPPPPPPPPPPPRHHKnnnnnnnnnca...",
    "..annWWWWWPPPPPPPPPPPRRPPRHKnnnnnnnnnba..",
    "..annWWWWRPPPPPPPPPPPRRRRPOHKnnnnnnnnba..",
    ".annnWWWHPPPPPPPPPPPRRRRRORPHKnnnnnnnbba.",
    ".annnWKHPPPPPPPPPPPPRRRRROHRPHKnnnnnncba.",
    "adnWWWKRPPPPPPPPPPPRRRRRORHHRPHKnnnnndbaa",
    "annWWWHPPPPPPPPPPPRRRRRORHGHHRPHKnnnndbaa",
    "annWWWRRRRPPPPPPPPRRRRROHHGGHHHPHKnnndbba",
    "anddKHHOORRRRRPPPRRRRRORHGGGGHHHPHKndndba",
    "anddKHHHHOORRRRRRRRRRROHHGGGGGHHHPHKWndaa",
    "adddKHHHHHHOORRRRRRRRORHGGGGGHGGHHHKWddaa",
    "addddKKHHHHHHOOORRRRORHHGGGHHHGGGHHKWddaa",
    "addddddKYHHHHHHROORROHHGGHHOOHGGGKHKWddaa",
    "adddddXKYYYJHHHHHROORHHGHOOOOHGGGKKdWddaa",
    "addddXXKYYYJccHHHHHRHHGGHOOOOHGGGKXWdddaa",
    "adddXnXKYYYJbbcccHHHHHGGHOOOOHGGGKXWXdaaa",
    "acdXXnXKYYYJbbbbcJYHHGGGHOOOOHGGGKWXXXaaa",
    "acdXXXnKYYYYJJbbbJYYGGGGHYOOOHGGGKXXXXaaa",
    ".acXXXnKYYYYYYJJbJYYGGGGHOOOOHGGGKXXXXaa.",
    ".acXXXnKYYYYYYYYJJYYGGGGHOOOOHGGGKXXXXaa.",
    "..aXXXXnKYYYYYYYYYYYGGGGHOOOOGGGKXXXXXa..",
    "..aZXXXXnKKYYYYYYYYYGGGGHOOGGGKKXXXXXZa..",
    "..aZZXXXXnXKKYYYYYYYGGGGHGGGKKXXXXXXZZa..",
    "...aZZXXXXnXXKKYYYYYGGGGGGKKXXXXXXXZZa...",
    "...aZZZZXXXXXXXKKYYYGGGGKKXXXXXXXZZZZa...",
    "....aZZZZZXXXXXXXKKYGGKKXXXXXXXZZZZZa....",
    ".....aaZZZZZZXXXXXXKKKXXXXXXZZZZZZaa.....",
    ".......aZZZZZZZZZZZZZZZZZZZZZZZZZa.......",
    "........aabZZZZZZZZZZZZZZZZZZZaaa........",
    ".........aaaaaaZZZZZZZZZZZaaaaaa.........",
    "...........aaaaaaaaaaaaaaaaaaa...........",
    ".............aaaaaaaaaaaaaaa.............",
    "................aaaaaaaaa................"
  ] };
  const bubble = { x: -4, y: -4, rows: [
    "..bbbbb..",
    ".bnnnddb.",
    "bnWWnndcb",
    "bnWWnddcb",
    "bnnndddcb",
    "bdddddcbb",
    "bcccccbbb",
    ".bbcbbbb.",
    "..bbbbb.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const t = frame % 60;
    paint(tube);
    paint(glass);
    for(let j=0;j<4;j++){
      const x=[13,47,6,54][j],y=j>1?42:39;
      const on=pulse(t,j*6,5+j*6,32+j*6,39+j*6);
      disc("a",x,y,3);
      disc(on>.5?"G":"c",x,y,2);
      dot(x-1,y-1,on>.5?"F":"n");
    }
    for(let i=0;i<3;i++){
      const f=((t+i*20)%60)/60;
      const x=Math.round((i===1?10:48)+Math.sin(12*f)*3),y=17-Math.round(f*22);
      const size=(i===0?1:.7)*Math.min(1,f*7,(1-f)*9);
      if(size>=.85)paint(bubble,x,y);
      else if(size>.16){
        const r=size>.46?2:1;
        disc("b",x,y,r);
        disc("n",x,y,r-1);
        dot(x,y-r,"W");
      }
    }
    return canvas;
  };
})();
return seadome_iso;
},
function(){
const cattleyas_iso = (() => {
  // 温室のカトレア　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", m: "#981859", p: "#ff90b5",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", u: "#ffcedc",
    F: "#fff2ce", r: "#de4180"
  };
  const green = { x: -2, y: 14, rows: [
    ".................................................KKK........",
    "................................................KNNNK.......",
    "................................................KUNNK.......",
    "...............................................KVUNNVK......",
    "...............................................KNUNNVK......",
    "...............................................KUNNNVK......",
    "..............................................KVUNNVK.......",
    "..............................................KVUNNVK.......",
    ".........................K....................KVUNNVK.......",
    "........................KNK...................KNUNNVK.......",
    ".......................KUNNK..................KUNNNVK.......",
    "......................KUUUNNK................KVUNNVK........",
    ".KK...................KUUUNNK................KNUNNVK........",
    "KVVKKKK...............KUUUNNK...............KNUNNNVK......K.",
    "KVNNVVVKKKK...........KUUUNNK..............KNUNNNVK.....KKVK",
    "KVNNNNVVVVVKK.........KUUUNNK..............KUNNNVK....KKVVVK",
    ".KVLNNNNVVVVVK........KUUUNNK.............KNUNNVK...KKVVVVK.",
    ".KVNLLUNNNVVVVKK......KUUUNNK............KNUNNNVK.KKVVVUUVK.",
    ".KVVNNLUUNNNVVVVK.....KUUUNNK...........KNUNNNVKKKVVVUUUVVK.",
    ".KVVNNULUUUNNNVVVK....KVUUUNNK.........KNUNNNVKKVVVUUUUVVVK.",
    ".KVVNNNULLUUUNNNVVK...KVUUUNNK........KNUNNNVKVVVUUUULVVVK..",
    "..KVVNNUUULUUUUNNVVKK..KUUUNNK........KUNNNVVVVUUUULLUVVVK..",
    "..KVVNNNUUULUUUUUNVVVK.KUUUNNK.......KNUNNVVVUUUULLUUVVVVK..",
    "...KVNNNUUUULUUUUUUVVVKKUUUNNK......KNUNVVVUUUULLUUUNVVVVK..",
    "...KVVNNNUUUULUUUUUVVVVKUUUNNK.....KNUVVVUUUUULUUUUNVVVVK...",
    "....KVNNNUUUUULUUUUUVVVKUUUNNK....KNUVVUUUUULLUUUUNNVVVVK...",
    "....KVVNNNUUUULUUUUUNVVVUUUNNK...KNUVVUUUUULUUUUUNNVVVVK....",
    "....KVVNNNUUUUULUUUUUNVVUUUNNK..KNUVNUUUUULUUUUNNNNVVVK.....",
    ".....KVVNNNUUUUULUUUUNVVVUUNNK.KNUVNNUUULLUUUNNNNNVVVK......",
    ".....KVVVNNNUUUUULUUUUNVVUUNNKKNUVVNUUULUUUNNNNNNNVVK.......",
    "......KVVVNNNNUUUULUUUNNVUUNNKNUVVNUUULUUUNNNNNNNVVK........",
    "......KVVVVNNNNNUUUUUUNNVVUNNNUVVVUULLUUNNNNNNNNVVK.........",
    ".......KVVVNUNNNNUUUUUUNVVNNNUVVVUULUUNNNNNNNNNVVK..........",
    "........KVVVNUUNNNNUUUUNVVNNUVVVUULUUNNNNNNNNNVVK...........",
    ".........KVVVNNUNNNNNUUUVVVUNVVVUUUNNNNNNNNNVVVK............",
    "..........KVVVNNUNNNNNNUNVVNVVVUUNNNNNNNNNNVVVK.............",
    "...........KVVVNNUUNNNNNNVVVVVUNNNNNNNNNNVVVKK..............",
    "............KKVVVNNUNNNNNVVVVVNNNNNNNNVVVVVK................",
    "..............KVVVVNUNNNNVVVVNNNNNNNVVVVVKK.................",
    "...............KVVVVVUUNNVVVVNNNNVVVVVVVK...................",
    "................KVVVVVVUNVVVNNVVVVVVVVKK....................",
    ".................KKVVVVVUVVVVVVVVVVKKK......................",
    "...................KKVVVVVVVVKKKKKK.........................",
    ".....................KUUVVNKK...............................",
    ".....................KVUNNVK................................",
    ".....................KVVNVVK................................",
    "......................KVVVK.................................",
    ".......................KKK.................................."
  ] };
  const petals = { x: -2, y: -1, rows: [
    "............................KK....................",
    "..........................KKhhKK..................",
    ".........................KiiiiihK.................",
    "........................KiiiiiiihK......KKK.......",
    ".......................KiiiWWWiiiK....KKgggKK.....",
    "......................KiiiiiiiWiihK..KggiiiggK....",
    ".......KKKKKKK........KiiiiuiiWiihKKKgiiiiiiigK...",
    ".....KKgggggggKKK....KiiiiiuiiiiiigggiiiiWWiiigK..",
    "....KggiiiiiihgggKK..KiiiiiuiiiigghiiiiWWiiWiihgK.",
    "...KgiiiiiiiiihhiggKKiiiiiiuiiighiihiiiiiiiiWiigK.",
    "..KgiiiiiiiiiiihhiiggiiiiiiuiigiiiiiiiiiiiiiiiihgK",
    ".KgiiiiiiiiiiiiihiiihgiiiiiuigiiiiiiiiiuuuuiiiihgK",
    "KgiiiiiWWWWiiiiihgiiihgiiiiugiiiiiiiiiuiiiiiiiihgK",
    "KgiiiiWiiiiiiiiihhiiiihgiiugiiiiiiiiiuiiiiiiiihggK",
    "KgiiiiWiuuuuuuuihhiiiiihgigiiiiiiiiiuiiiiiiiihhggK",
    "KgiiiWiiiiiiiiiuhgiiiiiihggiiiiiiiiuiiiiiiiihhhggK",
    "KgiiiiiiiiiiiiiiugiiiiiihgiiiiiiiiuiiihhiihhhhhggK",
    "KghiiiiiiiiiiiihguuiiiiiigiiiiiiiuiiiiiighgiihhgK.",
    ".KgihiiiiiiiiihhiiiuiiiigiiiiiiiuiiiiiiiihiihhggK.",
    ".KghihhhiiiihhgiiiiiuiiigiiiiiiuiiiiiiihhiiihhgK..",
    "..KgiiihhhhhhiiiiiiiiuiigiiiiiuiiiiiiihiiiihhggK..",
    "..KghiiiiiiihhhiiiiiiiiigiiiiuiiiiiihhiiiiihhgK...",
    "...KghiiiiiiiiihhhhiiiiigiiiiiiiiihhiiiiiihhgK....",
    "....KghhiiiiiiiiiiihhiiigiiiiiiiihiiiiiiihhgK.....",
    ".....KghhiiiiiiiigggiiihhgiiiiiiiiiiiiiihhgK......",
    "......KgghhhiiiiiiiigggghgiiiiiiiiiiiihhggK.......",
    ".......KgghhhhhiiiihhhhhgggiiiiiiiiiihhggiiK......",
    "........KiggghhhhhhhhhhgghhgghiiihhhgggiiiiiK.....",
    ".......KiiiigggggggggggghhhhggggggggiiiiiiiihK....",
    "......KiiiiiiiigggggggKKKggKKKKhiiiiiiiiiiiiihK...",
    "......KiiiiiiiiiiiiihK...KK....KhiiiiiiiiiiiiiK...",
    ".....KiiiiiiiiiiiiihK...........KghiiiiiiiiiiihK..",
    "....KiiiiiiiiiiiiihgK............KKhhiiiiiiiiihgK.",
    "....KiiiiiiiiiiiihgK...............KghhiiiiiiihhK.",
    "....KiiiiiiiiiiihKK.................KKghhhiiihhhK.",
    "...KiiiiiiiiiiihK.....................KKghhhhhhgK.",
    "...KiiiiiiiiiihK........................KKKggggK..",
    "...KiiiiiiiiihK............................KKKK...",
    "...KiiiiiiihKK....................................",
    "...KhiiiihKK......................................",
    "....KKKKKK........................................"
  ] };
  const lip = { x: 9, y: 15, rows: [
    "...............mm..............",
    ".............mmmmmm............",
    "...........mmYGYYYmmm..........",
    "..........mGGYYYYYYOmmm........",
    ".........mGGYYYYYYYYOrmm.......",
    "........mGGYYYYYYYYYOMmm.......",
    "........mGGYYYYYYYYYGOrmm......",
    ".......mYGGYYYYYYYYYGOMmm......",
    ".......mYGGYYYYYYYYYGOMmm......",
    "......mrYMGYYYYYYYYYGMMMm......",
    "......mrMYGGYYYYYYYGGMMMmm.....",
    ".....mrrMYGGGYYYYYGGGMmrMm.....",
    ".....mrMOYGGGGGGGGGGGMmrMm.....",
    "...mmrrMOOYGGGGGGGGGMmprrMmm...",
    "..mmmrMrrpOOGGGGGGGMmmrprMmmm..",
    ".mmmrrrrppOOOGGGGGMmmmrppprmmm.",
    "mmmmrrppprMMMMMMMMmmmrrrprprmmm",
    "mmmrrprrprrmpMMMmmmprrrrprrprmm",
    "mmmrprrrprrprpmmmmrpprrrrprrrmm",
    "mmrrrrrprrrprprrrrprrprrrprrmmm",
    "mmmrrrrprrprrrprrrprrrprrrrrmm.",
    "mmmmrrrrrrprrrprrrprrmmrrrrmmm.",
    ".mmmmmrrrprrrrrrrprrmmmmmrrmmm.",
    "..mmmmmrrrmmmrrrrprrmmmmmmmmm..",
    "...mmmmmmmmmmmmrrrrmmmmmmmmm...",
    "....mmmmmmmmmmmmmrmmm.mmmm.....",
    ".....mmm....mmmmmmmm...........",
    "..............mmmmm............",
    "................mm............."
  ] };
  const bud = { x: 40, y: 11, rows: [
    "........KKKK....",
    ".......KiiiiKK..",
    "......KiiiiiihK.",
    ".....KiiiiiiiiK.",
    "....KiiWiiiiiihK",
    "...KiiiWiiiiiihK",
    "...KiiWiiiiiiihK",
    "..KiiiWiiiiiiihK",
    "..KiiiiiiiiiiihK",
    "..KiiiiiiiiiiihK",
    ".KiiiiiiiiiiiihK",
    ".KiiiiiiiiiiiihK",
    ".KiiiiiiiiiiiVgK",
    "KViiiiiiiiiiVVK.",
    "KVVViiiiiiiiVVK.",
    ".KUVVViiiiiVVVK.",
    ".KVUVVViiiiVVK..",
    ".KVVUVViiiVVVK..",
    ".KVVUVVViiVVVK..",
    "..KVVUVVhVVVVK..",
    "..KVVVUVVVVVK...",
    "..KVVVVVVVVK....",
    "...KVVVVVKK.....",
    "....KKVVK.......",
    "......KK........"
  ] };
  const side = { x: -12, y: -13, rows: [
    "............KKK..........",
    "..........KKiihK.........",
    ".........KiiiiihK........",
    ".........KiiiiiiK........",
    "........KiiiiiiihK.......",
    "...KKK..KiiiiiiihKKKKK...",
    "..KiiiKKiiiiiiiihKhhhhK..",
    ".KiiiiiiiiiiiiiiiiiiiihK.",
    "KiuiiiiiiiiiiiiiiiiiiiuhK",
    "KiiuuiiiiihiiiiiiiiiiuihK",
    "KiiiiuiiiiiiiYiiiiiiuiihK",
    "KhiiiiuiiiiYYYYYiiuuiiihK",
    ".KiiiiiuuiYYYYYYYuiiiiihK",
    ".KhiiiiipuYYYYYYuiiiiihK.",
    "..KhiiipppYYYYYYYpiiihK..",
    "...KKhppppYYYYYYOprihK...",
    "....KpppppYYYYYOOprmK....",
    "....KppppppOOOOOprrmK....",
    "....KppppppppOppprrmK....",
    "....KppppppppppprrrmK....",
    "....KrpppppppprrrrmmK....",
    ".....KrppppprrrrrmmK.....",
    "......KrrrrrrrrmmmK......",
    ".......KmmmmmmmmmK.......",
    "........KKKmmmKKK........",
    "...........KKK..........."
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
    const t = frame % 72;
    const f=pulse(t,5,24,48,67),budOpen=pulse(t,23,41,53,65);
    paint(green);
    paint(petals);
    stretch(lip,24,19,.5+f*.5,.53+f*.47);
    paint(bud);
    if(budOpen)stretch(side,0,0,budOpen,.4+.6*budOpen,48,20);
    if(f>.6){
      disc("Y",24,22,2);
      line("F",22,21,25,21);
    }
    return canvas;
  };
})();
return cattleyas_iso;
},
function(){
const butterchurn_iso = (() => {
  // バター作りの樽　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const barrel = { x: -2, y: 8, rows: [
    ".................KKKKKKKKKKKKKKK.................",
    ".............KKKKIIIIFFFFFFIIIIIKKKK.............",
    "..........KKKIIFFFFFFTTTTTJTTTIIIIIIKKK..........",
    "........KKIIIFFTTTTTTTTTJTTTTTTTTTTIIIIKK........",
    "......KKIIIFFTTTTTTTTTJTTTTTTTTTTJTTTTIIIKK......",
    ".....KIIIFFTTTTTTTTTJTTTTTTTTTTJTTTTTTTTIIIK.....",
    "....KIIFFTTTTTTTTTJTTHHHHHHHTJTTTTTTTTTTJTIIK....",
    "...KIFFTTTTTTTTTJHHHHHHHHHHHHHHHTTTTTTJTTTTIIK...",
    "..KIITTTTTTTTTJTHHHHHDDDDDDDHHHHHTTTJTTTTTTTIIK..",
    "..KIITTTTTTTJTHHHHDDDDDDDDDDDDDHHHHTTTTTTTTTIIK..",
    ".KHIITTTTTJTTTHHDDDDDDDDDDDDDDDDDHHTTTTTTTTJIIHK.",
    ".KHIITTTJTTTTTHHDDDDDDDDDDDDDDDDDHHTTTTTTJTTIIHK.",
    ".KHIITJTTTTTTTHDDDDDDDDDDDDDDDDDDDHTTTTJTTTTIIHK.",
    "..KHIITTTTTTTTHHDDDDDDDDDDDDDDDDDHHTTJTTTTTIIHK..",
    "..KHHIITTTTTTJTTDDDDDDDDDDDDDDDDDTTJTTTTTTIIHHK..",
    ".KDOHHIIITTJTTTTTHDDDDDDDDDDDDDHTJTTTTTTIIIHHHDK.",
    ".KAOTHHHIIITTTTTTTTTJDDDDDDDTTTJTTTTTTIIIHHHHHBK.",
    ".KADTTOHHHIIIITTTTJTTTTTTTTTTJTTTTTIIIIHHHHHHDBK.",
    ".KSCDTOTTHHHHIIIIIITTTTTTTTJTTIIIIIIHHHHHHHHDBDK.",
    ".KSCCDOTTTTTHHHHHIIIIIIIIIIIIIIIHHHHHJJJHHHDBBDK.",
    ".KSAACDDHTTTTTTHHHHHHHHHHHHHHHHHHHOJOJJJHDDSDDDK.",
    ".KDAAACCDDDTTTTTTTTTTTTTHTTTTOOOOHOJOJDDDSSBDDDK.",
    "KTODAAAACCDDDDTTTTTTTTTTHTTOTOOOOHODDDDASBBBDDHHK",
    "KOOTDDAAADCWWWDDDDDDDDTTHTTDDDDDDDDAAAASBBBDDHHHK",
    "KOOTTODDAACCCCWWWWWWWWDDDDDWCCCCCCCDSSSSBDDHHHHHK",
    "KOOTTOTDDDCCCCCCCDCCCCWWWWWCAAAAAAASSSSDDDHHHHHHK",
    "KOOTOOTTTTDDDDCCCCCCCCCCCCDCAAAAAAADDDDJJHHHHHHHK",
    "KOOTOOTTTTTTTTDDDDDDDDCCCCCDDDDDDDDJOJJJJHHHHHHHK",
    "KOOTOTOTTTTTTTTHTTTTTTDDDDDTOOOOOOOJOJJJJHHHHHHHK",
    "KTOTOTOTTTTTTTTHTTTTTTTTHTTTOOOOOOOOOJJJJHHHHHHHK",
    ".KOTOTOHTTTTTTTHTTTTTTTTHTTTOOTOOOOOOJJJJJHHHHHK.",
    ".KOTOTOHTTTTTTTHTTTTTTTTHTTTOOTOOOOOOJJJJJHHHHHK.",
    ".KOTOTOHTTTTTTTHTTTTTTTTHTTTOOTOOOHOOJJJJJHHHHHK.",
    ".KDTOTTHTTTTTTTHTTTTTTTTHTTTOOTOOOHOOJJJJJHHHHDK.",
    ".KADOTOTTTTTTTTHTTTTTTTTHTTTOOTOOOHOOJJJJHJHHDBK.",
    ".KSCDTOTTTTTTTTHTTTTTTTTHTTTOTTOOOHOOJJJJHJHDBDK.",
    ".KDACDDTTTTTTTTHTTTTTTTTHTTTOTTOOOOOOJJJJHDDBDDK.",
    "..KAAACDDDTTTTTHTTTTTTTTHTTTOTTOOOOOOJJDDDSBDDK..",
    "..KDAAACCCDDDDTHTTTTTTTTHTTTOTOOOOODDDDASSDBDDK..",
    "..KOODAAADWWWWDDDDDDDDTTHTTDDDDDDDDAAAASBBBDHHK..",
    "..KOTODDAACCCCWWWWWWWWDDDDDWCCCCCCCDSSSSBDDHHHK..",
    "..KOTOOTDDCCCCCCCDCCCCWWWWWCAAAAAAASSSSDDJHHHHK..",
    "...KOOOTHTDDDDCCCCCCCCCCCCDCAAAAAAADDDDJHJHHHK...",
    "...KHOTTHTTTTTDDDDDDDDCCCCCDDDDDDDDJJJJJHHHHHK...",
    "....KHHTTTTTTTTTTTTTTTDDDDDTTTOOOHOJJJJJHHHHK....",
    ".....KKHTTTTTTTTTTTTTTTTHTTTTTOOOHOJJJJJHHKK.....",
    ".......KKHHTTTTTTTTTTTTTHTTOTTOOOHOJOJHHKK.......",
    ".........KKHHHTTHTTTTTTTHTTTTTOOOHOHHHKK.........",
    "...........KKKHHHHHHHHTTHTTHHHHHHHHKKK...........",
    "..............KKKKKKKKHHHHHKKKKKKKK..............",
    "......................KKKKK......................"
  ] };
  const stick = { x: 7, y: -6, rows: [
    ".....................KKKKK.....",
    ".................KKKKKKKKKKK...",
    "............KKKKKKKKKTTTJJKKK..",
    "........KKKKKKKKKTTTTIIITOJHKK.",
    ".....KKKKKKKTTTTTIIIFFFIITJJKK.",
    "...KKKKKTTTTIIIIFFFFIIIITOJJHKK",
    "..KKKTTTIIIFFFFFIIIIITTTOOJJHKK",
    ".KKOTIIFFFFIIIIIITTTTOOOOOJHHKK",
    ".KKTFFFIIIIITTTTTOOIIIOJJJHHKK.",
    "KKHOTIIITTTTOOIIIIIJJJJHHHHHKK.",
    "KKHOOTTTOIIIIIJJJJJHHHHHHHKKK..",
    "KKHOOOIIIOJJJJHHHHHHHHHKKKKK...",
    ".KKHHJJJJJHHHHHHHHHKKKKKKK.....",
    ".KKHHHHHHHHHHHKKKKKHKKK........",
    "..KKKHHHHHKKKKTTTOJHK..........",
    "...KKKKKKKKOIITTTOJHK..........",
    ".....KKKKKKOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KOIITTTOJHK..........",
    "..........KJIITTTOJHK..........",
    "..........KJOOOOOJHHK..........",
    "...........KOOOOOJHK...........",
    "............KKKKKKK............"
  ] };
  const butter = { x: 11, y: 16, rows: [
    "...........H...........",
    ".......HHHHYHHHHHH.....",
    ".....HHFFFFFFFFYYGHH...",
    "....HFFFFFYYYYFFYYYGH..",
    "...HFYYWWWWWWYYYYYYGGH.",
    ".HHYYWWYYYYYYYYYYYYGGTH",
    "HYYWWYYYYYYYYYYYYYYYGTH",
    "HGYFFFFYYYYYYYYYYYYYYYH",
    "HGYYYYYYYYYYYYYYYYYYYTH",
    "HGGYYYYYYYYYYYYYYYYTTTH",
    "HGGYYYYYYTTTYYYYYTTTTTH",
    "HOGGYYYGGGFFFTTTTTTTTOH",
    "HOOOYGGGGGGYTTTTTTTOOOH",
    ".HOOOOGGGGGYTTTTTOOOOH.",
    "..HHOOOOGGGYTTTOOOOHH..",
    "....HHOOOOGYTOOOOHH....",
    "......HHOOOOOOOHH......",
    "........HHOOOHH........",
    "..........HHH.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 14, 1, 1);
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
    const k=t%16,deep=Math.round(10*(1-Math.cos(k*Math.PI/8))/2);
    const lift=pulse(t,40,48,51,57);
    paint(barrel);
    stretch(stick,22,21,1,1-deep/22);
    if(lift)stretch(butter,22,21,.35+.65*lift,lift,0,-Math.round(9*lift));
    if(k>=6)for(const dir of [-1,1]){
      const f=(k-6)/10;
      const x=22+dir*Math.round(5+f*16),y=21-Math.round(Math.sin(f*3.14)*(dir<0?9:6));
      disc("C",x,y,2);
      disc("W",x,y-1,1);
      disc("F",x-4*dir,y+3,1);
    }
    return canvas;
  };
})();
return butterchurn_iso;
},
function(){
const turnskip_iso = (() => {
  // 手番を休む　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    b: "#2a56ae", a: "#202e63", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", l: "#cef58a",
    d: "#64ceff", J: "#aa5128", n: "#bcf4ff"
  };
  const rest = { x: -1, y: 17, rows: [
    "............KKKKK............",
    ".........KKKKKKKKKKK.........",
    "........KKKKUUUUUKKKK........",
    "......KKKLLLLLLLUUUUKKK......",
    ".....KKKLLLLUUUUUUUUUKKK.....",
    "....KKLLLLLLLLLLLUUUUUNKK....",
    "...KKLLLLLLLLLLLLUUUUUUNKK...",
    "...KKLLLlllLLLLLLUUUUUUNKK...",
    "..KKLLLLlllLLLLLLUUUUUUUNKK..",
    ".KKULLLLLLLLLLLLUUUUUUUUUVKK.",
    ".KKULLLLLLLLLLUUUUUUUUUUUNKK.",
    ".KKLLULLLLLLLUUUUUUUUUUUUUKK.",
    "KKUULUUUUUUUUUUUUUUUUUUUUUVKK",
    "KKUULUUUUUUUUUUUUUUUUUUUUUVKK",
    "KKUUUUUUUUUUUUUUUUUUUUUUUUVKK",
    "KKUUUUUUUUUUUUUUUUUUUUUUUUVKK",
    "KKNUUUUUUUUUUUUUUUUUUUPPPUVKK",
    ".KKUUUUPPPPUUUUUUUUUUUPPPUKK.",
    ".KKNUUUPPPPUUUUUUUUUUUUUUVKK.",
    ".KKNNUUUUUUUUUUUUUUUUUUUUVKK.",
    "..KKNNUUUUUUUUUUUUUUUUUUVKK..",
    "...KKNNNUUUUUUUUUUUUUUUVKK...",
    "...KKNNNNUUUUUUUUUUUUUVVKK...",
    "....KKVNNNUUUUUUUUUUUVVKK....",
    ".....KKKVVVVUUUUUUUVVKKK.....",
    "...KKUNNKVVVVVVVVVVVKVVVKK...",
    "..KllUUNUKKKVVVVVKKKVVNVllK..",
    ".KllLUUUUUUUKKKKKNNNNNVVLllK.",
    ".KllLLUUUUUUUUUUUNNNNVVLLllK.",
    ".KLLLLNNUUUUUUNNNNNNVVVLLLLK.",
    ".KLLLLLNNNNNNNNNNNVVVVLLLLLK.",
    ".KLLLLLLLVNNNNVVVVVVLLLLLLLK.",
    ".KULLLLLLLLVVVVVVVLLLLLLLLVK.",
    ".KNLLLLLLLLLLLLLLLLLLLLLNNVK.",
    ".KNNULLLLLLLLLLLLLLLLUUNVVVK.",
    "..KNUUUULLLLLLLLLLUUUNVVVVK..",
    "...KKUUUUUUUUUUUUUNNNNVVKK...",
    ".....KKKUUUUUUUUUUNNNKKK.....",
    "........KKKKKKKKKKKKK........"
  ] };
  const awake = { x: 32, y: 13, rows: [
    ".............KKK.............",
    ".........KKKKKKKKKKK.........",
    "........KKKKKGGGKKKKK........",
    "......KKKGYYYYYGGGGoKKK......",
    ".....KKKYYGGGGGoooGGoKKK.....",
    "....KKGGGGYYYYGGGGoooooKK....",
    "...KKGGGYYYYYYYGGGGooooJKK...",
    "..KKGGGYYYYYYYYGGGGGGoooJKK..",
    "..KKGGYYYYYYYYYGGGGGGoooJKK..",
    ".KKGGGYYYYYYYYGGGGGGGGoooJKK.",
    ".KKGGGYYYYYYYGGGGGGGGGoooJKK.",
    ".KKGGGGYYYYGGGGGGGGGGKKoooKK.",
    "KKGGGGGGGGGGKKGGGGGGKKWKooHKK",
    "KKGGGGGGGGGKKWKGGGGGKKKKooHKK",
    "KKGGGGGGGGGKKKKGGGGGKHHKooHKK",
    "KKoGGGGGGGGKHHKGGGGGGKKoooHKK",
    "KKoGGoGGGGGGKKGGGGGoooooooHKK",
    ".KKoGooGGGGGGGGGGGoooPPPooKK.",
    ".KKooGoooPPPPGGMoooMoPPPoHKK.",
    ".KKooooooPPPPoooMMMooooooHKK.",
    "..KKooooooooooooooooooooHKK..",
    "..KKJJoooooooooooooooooHHKK..",
    "...KKJJJJoooooooooooooHHKK...",
    "....KKJJJJoooooooooooHHKK....",
    ".....KKKHJJJJoooooHHHKKK.....",
    "...KKoJJKHHHHHHHHHHHKHHHKK...",
    "..KYYooJoKKKKHHHKKKKHHJHYYK..",
    ".KYYoooooooooKKKoJJJJJHHoYYK.",
    ".KYYoooooooooooooJJJJHHooYYK.",
    ".KooooJJooooooJJJJJJHHHooooK.",
    ".KoooooJJJJJJJJJJJHHHHoooooK.",
    ".KoooooooHJJJJHHHHHHoooooooK.",
    ".KoooooooooHHHHHHHooooooooHK.",
    ".KJoooooooooooooooooooooJJHK.",
    ".KJJoooooooooooooooooooJHHHK.",
    "..KJoooooooooooooooooJHHHHK..",
    "...KKoooooooooooooJJJJHHKK...",
    ".....KKKooooooooooJJJKKK.....",
    "........KKKKKKKKKKKKK........"
  ] };
  const eyes = { x: 10, y: 28, rows: [
    "..........KK.",
    ".KK......KKWK",
    "KKWK.....KKKK",
    "KKKK.....KNNK",
    "KNNK......KK.",
    ".KK.........."
  ] };
  const moon = { x: 16, y: 5, rows: [
    ".........K................",
    ".......KKnK...............",
    "......KnnK................",
    ".....KnnK.................",
    "....KnnnK.................",
    "...KnnnWK.................",
    "..KnnnWWK.................",
    ".KbnnWWWK.................",
    ".KdnWWWWK.................",
    "KbdnWWWWK.................",
    "KbdnWWWnK.................",
    "KbdnWWnnK.................",
    "KbdnnnnnnK................",
    "KbdnnnnnnnK...............",
    "KbdnnnnnnnK...............",
    "KbddnnnnnnnKK...........K.",
    "KbbdnnnnnnnnnKK.......KKaK",
    "KbbbdnnnnnnnnnnKKKKKKKaaK.",
    ".KbbbbnnnnnnnnnnnnnnnaaaK.",
    ".KbbbbbnnnnnnnnnnnnnaaaK..",
    "..KbbbbbnnnnnnnnnnnaaaK...",
    "...KbbbbbbbnnnnnaaaaaK....",
    "....KbbaaaaaaaaaaaaaK.....",
    ".....KbbbaaaaaaaaabK......",
    "......KKbbbbaaabbKK.......",
    "........KKKbbbKKK.........",
    "...........KKK............"
  ] };
  const halo = { x: -14, y: -8, rows: [
    "..........KKKKKKKKK..........",
    "......KKKKWWWWWWWWWKKKK......",
    "....KKWWWWWWWWWWWWWWWWWKK....",
    "...KWWWWWWWWWWWWWWWWWWWWWK...",
    "..KWWWWWYYYYYYYYYYYYYWWWWWK..",
    ".KWWWYYYYKKKKKKKKKKKYYYYWWWK.",
    "KWWWYYKKK...........KKKYYWWWK",
    "KWWYKK.................KKYWWK",
    "KWWYK...................KYWWK",
    "KBWYKK.................KKYWBK",
    ".KBWYYKKK...........KKKYYWBK.",
    ".KBBWYYYYKKKKKKKKKKKYYYYWBBK.",
    "..KKBBWWYYYYYYYYYYYYYWWBBKK..",
    "....KBBBBBWWWWWWWWWBBBBBK....",
    ".....KKKBBBBBBBBBBBBBKKK.....",
    "........KKKKKKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const sleep=pulse(t,12,21,54,64),change=pulse(t,16,34,50,68);
    const y=Math.round(5*sleep),x=Math.round(13+change*33);
    paint(rest,0,y);
    paint(awake);
    if(sleep<.5)paint(eyes,0,y);
    else{
      stroke(10,32+y,14,32+y,2,"K");
      stroke(19,31+y,22,31+y,2,"K");
      disc("V",16,35+y,1);
    }
    paint(moon,0,-4-Math.round(sleep*4));
    const arc=Math.round(9*Math.sin(change*Math.PI));
    paint(halo,x,17-Math.round(change*4)-arc);
    if(change===1)star(54,11,3+Math.round(Math.sin(t*Math.PI/4)),"Y");
    return canvas;
  };
})();
return turnskip_iso;
},
function(){
const webhook_iso = (() => {
  // 外部サービスを連携　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", W: "#fffefd",
    Y: "#fff28a", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    X: "#3bd7bf", d: "#64ceff", z: "#9cffe7", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const socket = { x: -13, y: -11, rows: [
    "..........KKKKKKK..........",
    ".......KKKdddddddKKK.......",
    ".....KKddWWcccccddddKK.....",
    "....KdWWWcccaaaccccnddK....",
    "...KdWcccaaaaaaaaaccnddK...",
    "..KdWccaaaWWWWWWWaaacnndK..",
    ".KdWccaaWWWWWWWWWWWaaccndK.",
    ".KWccaaWWWWWSSSWWWWWaaccdK.",
    "KddccaWWWSSBBBBBSSWWWaccddK",
    "KdccaaWWSBBBBBBBBBSWWaaccdK",
    "KdccaWWSBBBBBaaaBBBSWWaccdK",
    "KnccaWWSBBBaaaaaaaBSWWaccnK",
    "KnccaWSBBBaaaaaaaaaBSWaccnK",
    "KnccaWSBBaaaaaaaaaaaSWaccnK",
    "KnnccWSBBaaaaaaaaaaaSWccnnK",
    "KcnccaWSBaaaaaaaaaaaWaccnaK",
    "KcnnccWSBBaaaaaaaaaSWccnnaK",
    "KccnnccWSBBaaaaaaaSWccnnaaK",
    "KbcnnnccWSSBBaaaSSWccnnbaaK",
    "KbcnnnnnccWWSSSWWccnndbbaaK",
    ".KbnnnddnnncccccnnnddbbbaK.",
    ".KbcncnndddddddddddccbbaaK.",
    "..KccnccnnnnnnnnnccccbaaK..",
    "...KcccnccccnnnnncccbaaK...",
    "....KcccccnnnnnnnbbbbaK....",
    ".....KKccccccccccbbbKK.....",
    ".......KKKcccccccKKK.......",
    "..........KKKKKKK.........."
  ] };
  const light = { x: -9, y: -7, rows: [
    "......QQQQQQQ......",
    "....QQULLUUUNQQ....",
    "...QULLLLLLLLUNQ...",
    "..QLLLLLLLLLLLNNQ..",
    ".QULWWWzzzzXLLLNVQ.",
    ".QLLWWWzWWWzzXLLVQ.",
    "QULLzzzWWWWWzXLLVQQ",
    "QUULzzWWWWWWWXXLVQQ",
    "QUULzzWWWWWWWXXLVQQ",
    "QNULzzWWWWWWWXXLVQQ",
    "QNUULXzWWWWWXXLVQQQ",
    ".QNNNXXXWWWXXXVQQQ.",
    ".QVNNNLXXXXXLVQQQQ.",
    "..QVVVNVVVVVVQQQQ..",
    "...QQVVVVVQQQQQQ...",
    "....QQQQQQQQQQQ....",
    "......QQQQQQQ......"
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
    const t = frame % 54;
    const points=[[29,10],[12,42],[47,37],[29,10]];
    for(let j=0;j<3;j++){
      const [x,y]=points[j],[u,v]=points[j+1];
      const bendX=[-8,1,8][j],bendY=[-4,8,-3][j];
      const point=f=>[Math.round(x+(u-x)*f+4*f*(1-f)*bendX),Math.round(y+(v-y)*f+4*f*(1-f)*bendY)];
      for(const [c,w] of [["K",9],[j===1?"V":"a",7],[j===1?"U":"c",5],[j===1?"L":"d",2]]){
        for(let i=0;i<16;i++)stroke(...point(i/16),...point((i+1)/16),w,c);
      }
      if(Math.floor(t/18)===j){
        const [px,py]=point((t%18)/18);
        disc("X",px,py,4);
        disc("W",px,py,3);
      }
    }
    for(let j=0;j<3;j++){
      paint(socket,...points[j]);
      if(Math.abs(t-j*18)<=4||(j===2&&t>36))paint(light,...points[j]);
    }
    if(t>33&&t<44)star(53,31,5-Math.abs(t-38),"Y");
    return canvas;
  };
})();
return webhook_iso;
}
]);
