window.pixelBatch("781-iso",[
function(){
const bellringer_iso = (() => {
  // 鐘楼の鐘つき　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", s: "#f39964", t: "#ffdab3", y: "#9b7d71",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", z: "#9cffe7",
    k: "#63515a", Q: "#0b5263"
  };
  const brother = { x: -1, y: 9, rows: [
    "...................KKK............",
    "...........KKKKKKKKHHHKK..........",
    ".........KKJOOOOOOJJJJHHKK........",
    ".......KKOOOOOJJJJJJJJJJJJKK......",
    "......KOOOOJJJJJTTJJJJJJJHHHKK....",
    "....KKOOOOJJJJTTJjjjjjjjJJHHHHK...",
    "...KJOOOOJJJTTjjjjjjjjjjjjjHHHK...",
    "...KOOOJJJTTJjjjjjjttHHHttjjHHHK..",
    "..KOOOJJJTJjjjjjjHHHHHHHHHttjjHK..",
    ".KJOOJJJTJjjjjjHHHHHHHHHHHHHHjjHK.",
    ".KOOOJJTJJjjjjHHHHHHHHHHHHHHHHHHK.",
    "KJOOJJTJJjjjjHHHHHHHHHHHHHHHHHHjK.",
    "KJOOJTJJjjjjjHHHHHHHHHHHHHHHHHHHjK",
    "KJOOJJJJjjjjHHHHHttHHHHHHttKKHHHjK",
    "KJJJJJJJjjjHHHHHttKKttttttKKWKttjK",
    "KJJJJJJJjjjjHHHHtKKWKtttttKKKKtttK",
    "KJJJJJJJjjjjHHHttKKKKtttttKHHKtttK",
    "KJJJJJJJjjjjtHtttKHHKttttttKKttttK",
    "KJJJJJJJjjjjstttttKKttttttttPPPtsK",
    "KHJJJJJJjjjjstPPPPPtttttttttPPPtsK",
    "KHHJJJJJjjjjjtPPPPPtttMMMMttttttjK",
    ".KHHJJJJJjjjjstttttttttMMttttttsHK",
    ".KHHHOOJJJjjjjstttttttttttttttsHK.",
    "..KHHHHOOJjjjjsstttttttttttttssK..",
    "..KHjHHHHOOjjjjsstttttttttttssK...",
    "...KHHHHHHHOOOjjssstttttttsssOOK..",
    "...KHHHjjjHHHHOOOjsssssssssOOKK...",
    "....KKHHHjjjjjjjjOOOOjjjOOOKKjK...",
    ".....KKKKHHjjjjjjjjjjOOOHHKHjjjK..",
    ".....KjHHKKKKHHHHHHHKKKKKKHHjjjK..",
    ".....KjIIHJJJKKKKKKKJJJJJHHHjjjK..",
    ".....KIIIIIIIJOJJJJJJJJJJHHHHjjK..",
    ".....KjIIIIIIIIIIJJJJJJJIIIIIjjK..",
    ".....KjHHIIIIIIIIIIIIIIIIIIIIIjjK.",
    ".....KjHHHJJJIIIIIIIIGIIIIIIIjjjK.",
    ".....KHHHHJJJOJJJIIIIGIIjJHHHjjjK.",
    ".....KHHHHJJOJJJJJJHJGJJjJHHHjjjK.",
    "....KjHHHHJJOJJJJJJHJJGJJjHHHHjjK.",
    "....KjHHHJJJOJJJJJJHJJGJJjHHHHjjjK",
    "....KjHHHJJJOJJJJJJHJJGJJJjHHHjjjK",
    "...KjHHHHJJOJJJJJJHJJJJJJJjHjjjjjK",
    "...KjHHHHJJOJJJJJJHJJJHHHHjjjjjjK.",
    "...KjHHHHJJJJJHHHHHHHHHjjjjjjjKK..",
    "..KjjjjjjjjjHHHHHHHHHjjjjjjjKK....",
    "..KjjjjjjjjjjjjjjjjjjjjjjjKK......",
    "...KKKjjjjjjjjjjjjjjjjjKKK........",
    "......KKKKKKjjjjjjKKKKK...........",
    "............KKKKKK................"
  ] };
  const shoes = { x: 2, y: 47, rows: [
    "...................KKKKKKK.....",
    ".................KKyyyyyykKK...",
    ".....KKKKKKK...KKyyyyyyyyykkKK.",
    "...KKyyyyyykKKKyyyyyyyyyyykkkDK",
    "..KyyyyyyyyykkKyyyyyyyyyykkkkDK",
    ".KyyyyyyyyyykkkyyyyyyyyykkkkkDK",
    "KyyyyyyyyyykkkkkkyyyykkkkkkkDDK",
    "KkyyyyyyyykkkkDkkkkkkkkkkkDDDDK",
    "KkkyyyykkkkkkDDDKkkkkkkDDDDDKK.",
    ".KkkkkkkkkkkDDDK.KKDDDDDDDKK...",
    "..KDkkkkkDDDDDK....KKKKKKK.....",
    "...KKDDDDDDDKK.................",
    ".....KKKKKKK..................."
  ] };
  const chime = { x: 26, y: -4, rows: [
    "...........KKKKK...........",
    "..........KKGGGKK..........",
    ".........KGGGGGGGK.........",
    "........KGGGGGGGGGK........",
    "........KGGGKKKGGGK........",
    ".......KGGGK...KGGGK.......",
    ".......KGGGK...KGGGK.......",
    ".......KGGGK...KGGGK.......",
    ".......KGGGK...KGGGK.......",
    ".......KGGGK...KGGGK.......",
    "........KGGGKKKGGGK........",
    "........KGGzzzXXGGK........",
    ".......KKzzzzzzXXXKK.......",
    "......KzzzzzzzzzXXXZK......",
    "......KzzzzzzzzzXXXXK......",
    ".....KzzzzzzzzXXXXXXZK.....",
    ".....KzzzXXXXXXXXXXXZK.....",
    "....KXXzXXXXXXXXXXXXZQK....",
    "....KQXzXXXXXXXXZZZZQQK....",
    "...KKYzXXXXXXXXXZZZZYYKK...",
    "...KQZYYYYXXXXXYYYYYHHQK...",
    "..KKQZXXXXXHHHHXZZZZZZQKK..",
    "..KQQZXXXXXXXXXXZZZZZZQQK..",
    "..KQZXXXXXGGGGGGGZZZZZZQK..",
    "..KGGXXXXXXXXXXXXXXXXXGGK..",
    "..KXXXXXQQQQQQQQQQQXXXXXK..",
    ".KGQYYQQQQQQQQQQQQQQQYYQGK.",
    ".KQQQQYYHHHDDDDDHHHYYQQQQK.",
    "KQQHDDDDDDDYYYYGDDDDDDDHQQK",
    "KQHHDDDDDDDYYYYGDDDDDDDHQQK",
    ".KKQHHDDDDGYYGGOHDDDDHHQKK.",
    "...KKQHHHHGGGGGOHHHHQQKK...",
    ".....KKKKKKOOOHHKKKKKK.....",
    "...........KHHHK...........",
    "............KKK............"
  ] };
  const palms = { x: 20, y: 31, rows: [
    "..........KKKKK....",
    "........KKFFFFtKK..",
    ".......KtFFFFFttsK.",
    ".......KFFFFFFttsK.",
    "......KtFFFFFtttsHK",
    "......KtFFFFtssssHK",
    ".....KKsttttttssHHK",
    "...KKKKKKKtttsssHK.",
    "..KKKFFFFtKKssHHHK.",
    ".KKFFFFFFttsKHHKK..",
    ".KKFFFFFFttsKKK....",
    "KKtFFFFFtttsHKK....",
    "KKtFFFFtssssHKK....",
    "KKttttttttssHKK....",
    ".KKtttttsssHKK.....",
    ".KKssssssHHHKK.....",
    "..KKKHHHHHKKK......",
    "...KKKKKKKKK.......",
    ".....KKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t1=t%32,pull=pulse(t1,1,10,13,25),angle=.33*Math.sin((t1-3)*Math.PI/16);
    const x=41-Math.round(21*Math.sin(angle)),y=3+Math.round(21*Math.cos(angle)),dy=Math.round(6*pull);
    paint(shoes);
    stretch(brother,16,51,1+pull*.03,1-.095*pull);
    stroke(9,38+Math.round(dy/2),26,43+dy,8,"j");
    stroke(9,38+Math.round(dy/2),26,43+dy,6,"J");
    stroke(22,38,32,36+dy,6,"H");
    for(const [c,w] of [["K",6],["O",4],["I",2]]){
      stroke(x,y,32,36+dy,w,c);
      stroke(32,36+dy,24,52+Math.round(dy/2),w,c);
    }
    paint(palms,0,dy);
    turn(chime,39,3,angle*180/Math.PI,2,0,true);
    return canvas;
  };
})();
return bellringer_iso;
},
function(){
const snowsnake_iso = (() => {
  // 雪だるまヘビ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", p: "#ff635d", o: "#ff6b22"
  };
  const end = { x: -8, y: -8, rows: [
    ".......KKK.......",
    "....KKKCCCKKK....",
    "...KCWWWWWWCAK...",
    "..KWWWWWWWWWCAK..",
    ".KCWWWWWWWWWWASK.",
    ".KWWAAWWWWWWWWSK.",
    "KCWWAAWWWWWWWWSBK",
    "KCCWWWWWWCCCWWSBK",
    "KCCWWWWWCCSSCWSBK",
    "KACWWWWWCCSSCWSBK",
    "KACCWWWWCCCCCSBBK",
    ".KAAAWWWWCCCSBBK.",
    ".KSAAAWWWWWSBBBK.",
    "..KSSSSSSSSBBBK..",
    "...KBSSSBBBBBK...",
    "....KKKBBBKKK....",
    ".......KKK......."
  ] };
  const ball = { x: -10, y: -10, rows: [
    ".......KKKKKKK.......",
    ".....KKCCCCCCAKK.....",
    "....KCWWWWWWWWCAK....",
    "...KWWWWWWWWWWWWAK...",
    "..KWWWWWWWWWWWWWWAK..",
    ".KCWWWWWWWWWWWWWWASK.",
    ".KCWWWWWWWWWWWWWWWSK.",
    ".KWWWWWWWWWWWWWWWWSK.",
    "KCCWWWWWWWCCCCCWWWSBK",
    "KCCWWWWWWCCCCACCWWSBK",
    "KCCWWWWWCCCAAAAACWSBK",
    "KACCWWWWCCCAAWAACSSBK",
    "KACCWWWWCCCAAAAACSBBK",
    ".KACCWWWWCCCCACCSSBK.",
    ".KAAAAAWWWCCCCCSSBBK.",
    ".KSAAAAAAAAASSSSBBBK.",
    "..KSSAAAAASSSSSBBBK..",
    "...KSSSSSSSSSBBBBK...",
    "....KBSSSSBBBBBBK....",
    ".....KKBBBBBBBKK.....",
    ".......KKKKKKK......."
  ] };
  const collar = { x: 12, y: 8, rows: [
    "......KKK....................",
    "...KKKMMMKKK.................",
    ".KKMMMMMYMMMKK...............",
    "KMMRRRRYRRRMMMK..............",
    ".KMMRRRYRRRRYMMK.............",
    ".KMMMRYRRRRRYMMK.............",
    "..KMMYRRRRRYRRMMK............",
    "...KMMMRRRMYMRMMMK...........",
    "...KMMMMMMYMMRRMMMK..........",
    "....KMMMMMMMMMRRMMKK.........",
    ".....KKKMMMMMMRRRMMMKK.......",
    "........KKKMMMMRRRRMMMKK.....",
    "...........KMMMRRRRRRMMMK....",
    "...........KMMMMRRRRRRRMMK...",
    "............KMMMRRRRRRRRMMK..",
    "............KMMMMMpRRRRRMMK..",
    "............KMMMMMMppRRRRMMK.",
    ".............KMMMMMMMppRRMMMK",
    ".............KMMMMMMMMMMMMMK.",
    "..............KKMMMMMMMMMMK..",
    "................KKMMMMMMKK...",
    "..................KKKMMK.....",
    ".....................KK......"
  ] };
  const snowman = { x: 23, y: 8, rows: [
    ".............KKKKKKKKK.................",
    "...........KKCCWCCWCCCKK...............",
    ".........KKWWWWWWWWWWWWWKK.............",
    "........KCWWWWWWWWWWWWWWWWK............",
    ".......KWCCCCCWWWWWWWWWWWWWK...........",
    "......KCCCCCCCCWWWWWWWWWWWWWK..........",
    ".....KCCCCCCCCCCWWWWWWWWWWWWWK.........",
    ".....KWWCCCCCCCWWWWWWWWWWKKKWWK........",
    "....KCWWWCCCCCWWKKKWWWWWWKKKWWK........",
    "....KCWWWWWWWWWWKKKWWWWWWKKKWWWK.......",
    "...KCCWWWWWWWWWWKKKWWWWWWKKKWWWK.......",
    "...KCCWWWWWWWWWWKKKWWWWWWKKKWWWK.......",
    "...KCCWWWWWWWWWWKKKWWWWWKKWWWWWK.......",
    "...KCCWWWWWWWWWWWWWWWWKKHHKKKKWKKK.....",
    "...KCCWWWWWWWWWWWWWWWKHHGGGoHHKKKKKKK..",
    "...KCCWWWWWWWWWWWWWWKHGGGGGGGGGooHKKKK.",
    "...KACCWWWWPPPPPPWWWKHHGGGGGYGGGGGooHKK",
    "...KACCWWWWPPPPPPWWWKHHoooooooooooHKKK.",
    "...KAACCWWWWWWWWWWWWKHHHooooooHHKKKKK..",
    "....KKAACWWWWWWWWWWWKHHHooHHHKKKKKK....",
    "...KKMKKAAWWWWWWWWWBBKKHHHKKKBKK.......",
    "...KKMRMKKAWWWWWWWWWWBBKKKKMKK.........",
    "..KKKPPPPRKKAWWWWWWWWWWWKKMMKK.........",
    ".KKPPPPPPRREKKKKKKKKKKKKMMRRMKK........",
    "KKPPPPPPPRRREMMMMMMMRRRRRRRRMKK........",
    "KKPPPPPPRRREERRRRRRYPPPPRRRRMMKK.......",
    "KKRPPPPRRRREEPPPPPPYRRRRRRRMMMKK.......",
    "KKRRRRRRRREEMRRRRRRRYRRRRRRMMKK........",
    "KKERRRRREEEMMRRRRRRRYRRRRMMMKK.........",
    ".KKEEEEEEMMMMMMMMRRRYMMMMMKKK..........",
    "..KKKMMMMMMMMMMMMMMMMMMMMKKK...........",
    "...KKKKKKKKMMMMMMMKKKKKKKK.............",
    ".....KKKKKKKKKKKKKKKKKKKK..............",
    "...........KKKKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 21, 1, 1);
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
    const bounce=j=>{
      const f=Math.max(0,Math.min(1,(t-8*j)/19));
      return -Math.round((13-2*j)*Math.sin(Math.PI*f));
    };
    const head=bounce(0);
    turn(end,0,0,360*Math.max(0,Math.min(1,(t-24)/24)),6,33+bounce(3),true);
    paint(ball,16,32+bounce(2));
    paint(ball,27,33+bounce(1));
    bend(collar,(j,y)=>Math.sin(t*Math.PI/6+y/3)*1.5,head);
    paint(snowman,0,head);
    return canvas;
  };
})();
return snowsnake_iso;
},
function(){
const shoebill_iso = (() => {
  // じっと待つハシビロコウ　80コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const body = { x: -1, y: -1, rows: [
    ".................K...............................",
    "................KBK........KKKKKKKKK.............",
    "...............KBBBK....KKKBBBBBBBBBKKK..........",
    "............K..KBBBBK.KKBBBAAAAAAAAABBBKK........",
    "...........KBKK.KBBBBKBBACCCCCCCCCCCAAABBK.......",
    "..........KBBBBKKBBBBBCCCCCCCCWWWCCCCCCAABK......",
    "...........KBBBBBBBSBCCCCCWWWWWWWWCCCCCCAABK.....",
    "...........KBSBBBBBSCCCCWWWWWWWWWWCCCCCCCAABK....",
    "............KBSSBBBCCCWWWWWWWWWWWCCCCCCCCCASBK...",
    "............KBBBSSCCCWWWWWWWWWWCCCCCCCCCCCCASBK..",
    "..........KKKKBBBSCCCWWWWWWWWCCCCCCCCCCCCCCAABK..",
    ".........KBBBBBBBACCCCWWWCCCCCCCCCCCCCCCCCCAASBK.",
    "........KBBBBBBBBACCCCCCCCCCCCCCCCCCCCCCCCCAAABK.",
    ".........KBBBBBBAACCCCCCCCCCCCCCCCCCCCCCCCCAAABBK",
    "..........KBBBBBSAACCCCCCCCCCCCCCCCCCCCCCCAAAABBK",
    "...........KBBBBSSAACCCCCCCCCCCCCCCCCCCCCAAAAABBK",
    "............KKBBASSAACCCCCCCCCCCCCCCCCCCAAAAAABBK",
    "..............KBASSSSACCCCCCCCCCCCCCCCCAAAAAAABBK",
    "..............KBASSSSSAAACCCCCCCCCCCAAAAAAAAAABBK",
    "..............KBASSSSSSAAAAAAAAAAAAAAAAAAAAAAABBK",
    "..............KBAASSSSSSSAAAAAAAAAAAAAAAAAAAAABBK",
    "..............KBAASSSSSSSSSSSAAAAAAAAAAAAAAAABBBK",
    "...............KBASSSSSSSSSSSSSAAAAAAAAAAAAAABBK.",
    "...............KBAASSSSSSSSSSSAAAAAAAAAAAAAABBBK.",
    "..............KACBAASSSSSSSSSAAAAAAAAAAAAAABBBK..",
    ".............KCCCBSAASSSSSSAAAAAAAAAAAAAAABBBBK..",
    "............KCCCCCBSSASSASAAAAAAAAAAAAAAABBBBK...",
    "...........KACCCKKKBSSSSAAAAAAAAAAAAAAABBBBBK....",
    "...........KCKKKBBBBBSSSSSSAAAAAAAAABBBBBBBK.....",
    "..........KKKBBBBBBSSBBBSSSSSSSSBBBBBBBBBBK......",
    ".........KKBBBBSSSSSSSBBBBBBBBBBBBBBBBBBBK.......",
    "........KKBBBBSSSSSSSSSSBBBBBBBBBBBBBBBABK.......",
    ".......KKBBBSSSSSAASBBBBSBKBBBBBBBBBCCCABK.......",
    ".......KKBBSSSAABBBBSSSSBBKCCCCCCCCCCCAAAK.......",
    "......KKBBSSAASBSSAAAASSBBKCCCCCCCCCCCAAAK.......",
    ".....KKBSSSASSBSAASSSSSBBKACCCCCCCCCCAAAAK.......",
    "....KKBSSSASSBAASSSSSSBBBKACCCCCCCCCCAAAAK.......",
    "....KKBSSASBBSSSSSSSSBBBBKACCCCCCCCCAAAAAK.......",
    "...KKBSSASBSSSSSBBSSSBBBKAAACCCCCCCCAAAAAK.......",
    "...KKBSASBSSSSSBBBSSBBBBKAAACCACCCCAAAAAAK.......",
    "...KKSASBSSSSSBBBBSBBBBKAAAACAAACCCAAAAAK........",
    "..KKBSSSSSBBSBBBBBBBBBKAAAAAAAAACCAAAAAAK........",
    "..KKBSSSSBBSBBBBBBBBBKAAAAAAAAAACCAAAAAAK........",
    "..KKSSSSBBBBKBBBBBBBKSSSAAAAAAAACAAAAAAK.........",
    ".KKBSSSBBBKKBBBBBBBKSSSSSAAAAAAAAAAAAAK..........",
    ".KKSSBBBBKBKBBBBBKKSSSSSSSAAAAAAAAAAAK...........",
    ".KKSBBBKKBKBBKKKKSSSSSSSSBBAAAAAAAAAK............",
    "KKBBBKKKKKKKKBBBBBBBBBBBBBBBBAAAAAKK.............",
    "KKBKKKK....KKKKKBBBBBBBBBBBBBBBBBK...............",
    ".KKBBK..........KKKKKKKBBBBBKKKKK................",
    "..KBK..................KKKKK.....................",
    "..KBK............................................",
    "...K............................................."
  ] };
  const eye = { x: 20, y: 9, rows: [
    "BBSS............",
    "BBBBSSSB........",
    "BBBBBBBSSS......",
    "..BBBBBBBBSS....",
    "....YYBBBBBBSS..",
    "...YYYYKBBBBBBBB",
    "...YYYKKKKBBBBBB",
    "...YYYKKKKKKBBBB",
    "...YYYKKKKKKKH..",
    "...GYYYKKKKKHH..",
    "....GGGGKKKHH...",
    ".....HGGHHHH....",
    "........H......."
  ] };
  const lid = { x: 22, y: 13, rows: [
    "DDD...........",
    "DDDDD.........",
    "DDDDDDD.......",
    ".DDDDDDDDDDDDD",
    "...DDDDDDDDDDD",
    ".....DDDDDDDDD"
  ] };
  const bill = { x: 31, y: 11, rows: [
    ".........KKKKKKK.............",
    ".......KKHHHHHHHKK...........",
    ".....KKHHTTTTTTTTHKK.........",
    "...KKHHTTTTIITTTTTHHK........",
    "..KHHTTTTIIIIIIITTTHHK.......",
    ".KHTTTTTIIIIIIIIIITTHHK......",
    ".KTTTTIIIIIIIIIIIIITTHK......",
    ".KTTIIIIIIHHIIIIIIIITTHK.....",
    ".KTIIIIIHHIIHHIIIIIIITTHK....",
    ".KHIIIHHIIIIIIIIIIIIITTHHK...",
    "KHHIIIIIIIIIITTIIIIIIIITHK...",
    "KHHIIIIIIITTTTTTTIIIIIIITHK..",
    "KHHTIIIIITTTTTTTTTTIIIIITHK..",
    "KHHTIIIITTTTTTTTTTTTTIIIITHK.",
    ".KHJJITTTTTTTTTTTTTTTTTIITHK.",
    ".KHHIJJJTTTTTTTTTTTTTTTTTIHK.",
    "..KHOOTTJJJJTTTTTTTTTTTTTTHHK",
    "..KHHHOOOOTTJJJJJJTTTTTTTTHHK",
    "...KHHHHHTOOOOOOOTJJJJJTTTHHK",
    "...KHHHHHHHHTTTTTOOOOOOJTTTHK",
    "....KKHHHHHHHHHHHHHHHHHOJTTHK",
    "......KKHHHHHHHHHHHHHHHHOJTHK",
    "........KKHHHHHHHHHHHHHHOTTHK",
    "..........KKHHHHHHHHHHHHHOTHK",
    "............KKKKKKKKKKHHHHTHK",
    "......................KHHHHHK",
    "......................KHHHHHK",
    ".......................KHHKK.",
    "........................KK..."
  ] };
  const chin = { x: 31, y: 23, rows: [
    ".KKK.....................",
    "KHHHKKKKKK...............",
    "KHHHHHHHHHKKKKK..........",
    "KHHTTTHHHHHHHHHKKKKKK....",
    ".KHTTTTTTTTHHHHHHHHHHKKK.",
    ".KHHTTTTTTTTTTTHHHHHHHHHK",
    ".KHHTTTTTTTTTTTTTTTTHHHHK",
    ".KHHTTIITTTTTTTTTTTTTTTK.",
    "..KHHTTTIITTTTTTTTTTTTHK.",
    "...KHHTTTTIITTTTTIIITHHK.",
    "...KHHHTTTTTIIIIITTTHHK..",
    "....KHHHTTTTTTTTTTHHHHK..",
    ".....KKHHHHHTTTTTHHHKK...",
    ".......KKHHHHHHHHHKK.....",
    ".........KKKHHHKKK.......",
    "............KKK.........."
  ] };
  const foot = { x: -4, y: -2, rows: [
    "...KKK.............",
    "..KDDDK............",
    "..KDDDK............",
    "..KDSDK............",
    "..KDSDK............",
    "..KDSDK............",
    "..KDSDK............",
    "..KDSDK............",
    "..KDSDDK...........",
    "..KDSDDK...........",
    "...KSDDK...........",
    "...KSDDK...........",
    "...KSDDK...........",
    "...KSDDKKK.........",
    "..KKSDDDDDKK.......",
    ".KDDDDDDDDDDKK.....",
    ".KDDSSSSSSDDDDKK...",
    ".KDDDDDDDDSSSDDDKK.",
    "KDDDDDDDDDDDDSSDDDK",
    "KDDDKKKDDDDDKKKKKK.",
    ".KKK...KKDDDK......",
    ".........KKDDK.....",
    "...........KK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const t = frame % 80;
    const step=pulse(t,8,32,53,74),snap=pulse(t,44,50,51,53);
    paint(foot,17,42);
    turn(foot,0,0,-.51*step*180/Math.PI,27,41-Math.round(6*step),true);
    paint(body);
    paint(t>34&&t<39?lid:eye,-1);
    turn(chin,33,25,.36*snap*180/Math.PI,0,0,true);
    paint(bill);
    if(t===53||t===54){
      stroke(56,35,59,37,2,"G");
      stroke(57,31,61,31,2,"Y");
    }
    return canvas;
  };
})();
return shoebill_iso;
},
function(){
const pocketknife_iso = (() => {
  // 折り畳みの万能ナイフ　80コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", p: "#ff635d"
  };
  const grip = { x: -2, y: 28, rows: [
    "...........................KKKKKK.......",
    ".......................KKKKEEEEEEKK.....",
    "....................KKKEEEppPPppEEEK....",
    "................KKKKEEppPPPPPPPPPpEEK...",
    ".............KKKEEEppPPPPPRPPPPPPPREEK..",
    ".........KKKKEEppPPPPPRWWPPRRRRPPPpEEK..",
    ".......KKEEEppPPPPRPWWWRRRRRYYYYGRRREEK.",
    ".....KKEppPPPPRPWWWWRRRRRRRYWWYYGORREEK.",
    "....KEpPPPRPPWWWRRRRRRRRRRRYWWYGGORREEK.",
    "...KpPPRRPPWWRRRRRRRRRRRRRRYYYGGGORRREMK",
    "..KRPPRRPRRRRRRRRRRRRRRRRRRGGGGGOHRREECK",
    "..KpPPPPRRRRRRRRRRRRRRRRRRROGGOOHHRREMDK",
    ".KRpPPRYYYYGRRRRRRRRRRRRRRRROOHHHRREEMDK",
    ".KRPRRYWWYYGORRRRRRRRRRRRRRRRRRRREEEMCDK",
    ".KRpRRYWWYGGORRRRRRRRRRRRRRRRRREEREMMDK.",
    "KMRpRRYYYGGGORRRRRRRRRRRRRRRREEREMMMCDK.",
    "KCRRRRGGGGGOHRRRRRRRRRRRRREEEEEMMMCCDDK.",
    "KDMRRROGGOOHHRRRRRRRRREEEEEMMMMMCCDDDK..",
    "KDMRREROOOHHRRRRRRREEEEEMMMMMCCCDDDDDK..",
    "KDCMRREERRRRRRRREEEEMMMMMCCCCDDDDDDDK...",
    ".KDMMERREERREEEEEMMMMMCCCDDDDDDDDDKK....",
    ".KDCMMMEEREEEMMMMMCCCCDDDDDDDDDDKK......",
    ".KDDCCMMMMMMMMMCCCDDDDDDDDDDDKKK........",
    "..KDDDCCCMMCCCCDDDDDDDDDDKKKK...........",
    "..KDDDDDDCCDDDDDDDDDDDKKK...............",
    "...KDDDDDDDDDDDDDDKKKK..................",
    "....KKDDDDDDDDDKKK......................",
    "......KKKDDKKKK.........................",
    ".........KK............................."
  ] };
  const knife = { x: 25, y: 22, rows: [
    "................................KK.",
    "............................KKKKDWK",
    ".........................KKKDDDAAWK",
    ".....................KKKKDDDAAAAWK.",
    "..................KKKDDDAAAACCAAWK.",
    "..............KKKKDDDAAACCCCCAAWDK.",
    "..........KKKKDDDDAACSSCCCCCAAAWDK.",
    ".......KKKDDDDAACCSSBBSSCCCAAAWDK..",
    "...KKKKDDDDACCSSSBBBSSSCCCAAADWDK..",
    ".KKDDDDDCCCCSSBBBSSWWCCCCAAAAWDK...",
    "KDDDAACCCCCSBBSSWWWCCCCCAAAAWDK....",
    "KDAAAAACCCCCSSWWCCCCCCCAAAAWDK.....",
    "KDAAAAACCCCCCCCCCCCCCCAAADWDDK.....",
    "KDAAAAAACCCCCCCCCCCCAAADDWDDK......",
    "KDAAAAAACCCCCCCCCAAAADDWWDDK.......",
    ".KDAAAAAACCCCCAAAADDWWWDDDK........",
    ".KDAAAAAACCAAADDDDWWDDDDKK.........",
    ".KDAAAAAAADDDDDWWWDDDKKK...........",
    ".KDAAADDDWWWWWWDDDKKK..............",
    ".KDWWWWWWDDDDDDKKK.................",
    ".KDDDDDDKKKKKKK....................",
    "..KKKKKK..........................."
  ] };
  const saw = { x: 4, y: 30, rows: [
    "...........................KK......",
    ".......................KKKKBBK.....",
    "....................KKKBBBSSBK.....",
    ".................KKKBBSSSSSCCBK....",
    ".............KKKKBBSSSSCCCCWWBK....",
    "..........KKKBBSSSSSCCCWWWWSBBK....",
    ".......KKKBSSSSSCCCWWWWSSSSSSBBK...",
    "...KKKKBSSSSCCCCWWWSSSSSSSSSSBBKKK.",
    ".KKBSSSSSCCCWWWWSSSSSSSSSSSSSBBKCBK",
    "KBSSSCCCWWWWSSSSSSSSSSSSSSSSCBCCBK.",
    ".KBCCSWWSSSSSSSSSSSSSSSSCBCCBBCCBK.",
    ".KBSSSSSSSSSSSSSSSSSCBCCBBCCBBKBK..",
    "..KBSSSSSSSSSSSSCBCCBBCCBBKBKKKCK..",
    "..KBSSSSSSSSCBCCBSCCBBKBKKKCK..K...",
    "...KBSSSCBCCBSCCBBBBKKKCK..K.......",
    "...KBSCCBSCCBBBBKKKCK..K...........",
    "....KBCCBBBBKKKCK..K...............",
    "....KBBBKKKCK..K...................",
    ".....KKCK..K.......................",
    ".......K..........................."
  ] };
  const opener = { x: 1, y: 31, rows: [
    ".......KKK................KK.",
    ".....KKBBBKKK..........KKKBBK",
    "...KKBBBSBBBBK......KKKBBSSBK",
    "..KBBBSWWSSBBK...KKKBBSSWWSBK",
    ".KBBSWWSSWWSBBKKKBBSSWWWSSSBK",
    ".KBWWSSSSSSBBBKBBSWWWSSSSSSBK",
    ".KBWSSSSSBBBBKKBWWSSSSSSSSSBK",
    "KBBWSSSBBBBKKKBBSSSSSSSSSSSBK",
    "KBBWSSSBBKK..KBSSSSSSSCCSBBBK",
    "KBBSSSSBBK.KKBBSSSSCCCBBBBBBK",
    ".KBSSSSSBKKBBSSSCCCBBBBBBBKK.",
    ".KBBSSSSBBSSSCCCBBBBBBBKKK...",
    "..KBBSSSSSSCCBBBBBBBKKK......",
    "..KBBBBSSBBBBBBBKKKK.........",
    "...KBBBBBBBBBKKK.............",
    "....KKBBBBKKK................",
    "......KKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 80;
    const k=(t+44)%80,blade=pulse(k,4,23,55,76),bottle=pulse(k,19,34,55,68),teeth=pulse(k,26,42,50,62);
    if(blade)turn(knife,28,37,-180*(1-blade),0,0,true);
    if(bottle)turn(opener,28,37,1.77*bottle*180/Math.PI,0,0,true);
    if(teeth)turn(saw,7,43,-1.36*teeth*180/Math.PI,0,0,true);
    paint(grip);
    if(k>38&&k<51)star(42+k-38,31-Math.round((k-38)/3),3,"Y");
    return canvas;
  };
})();
return pocketknife_iso;
},
function(){
const warabimochi_iso = (() => {
  // 黒糖のわらび餅　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    y: "#9b7d71", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const leaf = { x: -1, y: 18, rows: [
    ".KKKKKKKKK....................................................",
    "KVVVVVVVVVKKKKKKKKKK..........................................",
    "KVLUUUUNNNNVVVVVVVVVKKK.......................................",
    ".KVLLUUUUUUUUNNNNNNNNVVKKK....................................",
    ".KVNNLLUUUUUUUUUUUNNNNNNVVKK..................................",
    ".KVVNNNLLUUUUUUUUUUUUUNNNNVVKKK...............................",
    "..KVNNNNNLLUUUUUUUUUUUUUUUNNNVVKKK............................",
    "..KVVUNNNNULUUUUUUUUUUULLUUUUUNNVVKKK.........................",
    "...KVNUNNNNNLLUUUUUUUUUUULLUUUUUUNVVVKK.......................",
    "...KVVUNNNVNNULLUUUUUUUUUUULLLUUUUUNNVVKK.....................",
    "...KVVVUNNNVNNNULLUUUUUUUUUUUULLLUUUUNNVVK....................",
    "....KVVNUNNVNNNNNULLUUUUUUUUUUUUULLUUUNNNVK...................",
    "....KVVVUNNNVNNNNNUULUUUUUUUUUUUUUULLLUUNNVKK.................",
    ".....KVVNUNNNVNNNNNNULLUUUUUUUUUUUUUUULLUUNVVK................",
    ".....KVVVNUNNNVNNNNNNUULLUUUUUUUUUUUUUUULLUNNVK...............",
    "......KVVNNUNNVNNNNNNNNUULLUUUUUUUUUUUUUUULUUNVKK.............",
    ".......KVVNUNNNVNNNNNNNNUUULLUUUUUUUUUUUUUULLUUVVK............",
    ".......KVVVNUNNNVNNNNNNNNNUUULLUUUUUUUUUUUUUULLUNVK...........",
    "........KVVNNUNNNVNNNNNNNNNNUUULLUUUUUUUUUUUUUULUNVK..........",
    ".........KVVNUNNNVNNNNNNNNNNNNUUULLUUUUUUUUUUUUUUNNK..........",
    ".........KVVNNUNNNVNNNNNNNNNNNNNUUULLUUUUUUUUUUUUUNVK.........",
    "..........KVVNNUUNNVVNNNNNNNNNNNNNUUULLUUUUUUUUUUUUNVK........",
    "...........KVNNNNUNNNVVNNNNNNNNNNNNNUUULLUUUUUUUUUUNVK........",
    "...........KVVNNNNUNNNNVNNNNNNNNNNNNNNUUULUUUUUUUUUUNVK.......",
    "............KVVNNNNUUNNNVVNNNNNNNNNNNNNNUULLUUUUUUUUUVVK......",
    ".............KVVVNNNNUNNNNVVNNNNNNNNNNNNNNUULLUUUUUUUUVK......",
    ".............KVVVVNNNNUUNNNNVNNNNNNNNNNNNNNNNULUUUUUUUNVK.....",
    "..............KVVVVNNNNNUNNNNVVNNNNNNNNNNNNNNNNLLUUUUUUVK.....",
    "...............KVVVVVNNNNNNNNNNVVNNNNNNNNNNNNNNNNLLUUUUUVK....",
    "................KKVVVVNNNNNNNNNNNVNNNNNNNNNNNNNNNNNLLUUUVVK...",
    "..................KKVVVVNNNNNNNNNNVVNNNNNNNNNNNNNNNNNLNUUVK...",
    "....................KKVVVVNNNNNNNNNNVVNNNNNNNNNNNNNNNNLLNVVK..",
    "......................KKVVVVVVNNNNNNNNVNNNNNNNNNNNNNNNNNLLVVK.",
    "........................KKVVVVVVVNNNNNNNNNNNNNNNNNNNNNNVVVLVK.",
    "..........................KKKKVVVVVVVNNNNNNNNNNNNNVVVKKKKKVVVK",
    "..............................KKKKVVVVVVVNNNNVVVVKKKK.....KKK.",
    "..................................KKKKKVVVVVKKKKK.............",
    ".......................................KKKKK.................."
  ] };
  const sweet = { x: -13, y: -11, rows: [
    ".........KKKKKKKKK.........",
    ".......KKJJJJJJJJJKK.......",
    "....KKKTTTTTTTTTJJJJKK.....",
    "...KTTTTTTIITTTTTyTJJJK....",
    "..KTTTTIIITTTTTTTTTyyJJK...",
    ".KTTTFFFTTyyyyyyyyyyyyJHK..",
    ".KTTTFFFTyyyyyyyyyyyyyyHHK.",
    ".KTTTITTyyyyyyyyyyyyyyyJHK.",
    "KJTTITTyyyyyyyyyyyyyyyyJJjK",
    "KJTTTTyyyyyyyyyyyyyyyyyJJjK",
    "KJJTTTyyyyyyyyyyyyyyyyyJJjK",
    "KJJJTTTyyyyyyyyyyyyyyyJJJjK",
    "KJJJJJJTyyyyyyyyyyyyyOJJJjK",
    "KJJJHJJJJJJyyyyyyyJJOJJJjjK",
    "KJJJJHHJJJJJJJJJJJJJOJJjjjK",
    ".KJJJJJHHJJJJHHHJJJOJJJjjK.",
    ".KHJJJJJJHHHHJGGGOOJJjjjjK.",
    "..KHJJJJJJJJJOGGGJJHjjjjK..",
    "...KHHHHJJHJJJJJHHjjjjjK...",
    "....KHHHHHHHHHHHjjjjjjK....",
    ".....KKjjHHHjjjjjjjjKK.....",
    ".......KKjjjjjjjjjKK.......",
    ".........KKKKKKKKK........."
  ] };
  const dust = { x: -13, y: -11, rows: [
    "........KKKKKKKKKKK........",
    "......KKTITTTTTTTTOKK......",
    "....KKTTIIIIITTTTTTOOK.....",
    "...KTIIIFFGGFIIITTTTTOK....",
    "..KIIIFFIIIIIIOIIITTTTOK...",
    ".KIIFFTTIIIIIIIIIITTTTTJK..",
    "KTIFIFFIIIIIIIFFIIITTTTTJK.",
    "KTIIIIIIIIIIIGGIIIITTTGGOK.",
    "KTTIIOIIIIIIIIIIIOTTTTTTOOK",
    "KTTTIIIIITTIIIIITTTTTTTTOOK",
    "KTTTTTTTFFIIITTTTFFTTTTTOOK",
    "KOTTGGTTTTTTITTTGGTTTITOOOK",
    "KOOTTTTTOTTTTTTTTTTTOTOOOOK",
    "KOOTTTTITTTTTTTTTTTITOOOOHK",
    "KOOOOOTTTTTFFTTTTTTOFFOFFHK",
    ".KOOOOOOOOTTTTTOOOOOOOOHHK.",
    ".KJOOOOOOOOOOOOOOOOOOOHHHK.",
    "..KJOOOOOOOOOOOOOOOOHHHHK..",
    "...KJJOOOOOOOOOOOJJHHHHK...",
    "....KJJJJJJJJJJJJHHHHHK....",
    ".....KHHJJJJJHHHHHHHHK.....",
    "......KKHHHHHHHHHHHKK......",
    "........KKKKKKKKKKK........"
  ] };
  const pick = { x: 26, y: 2, rows: [
    "..................KKKKK..",
    ".................KjjjjjK.",
    "................KjjTTTTK.",
    "...............KjjTHHHHjK",
    "...............KjTHHHHjjK",
    "..............KjHTHHHJjjK",
    ".............KjjTHHHJjjK.",
    "............KjjTHHHJjjK..",
    "...........KjjTHHHJjjK...",
    "...........KjTHHHJjjK....",
    "..........KjHTHHJjjK.....",
    ".........KjHTHHJjjK......",
    "........KjjTHHHJjK.......",
    ".......KjjTHHHJjK........",
    "......KjjHTHHJjK.........",
    "......KjHTHHJjK..........",
    ".....KjHTHHJjK...........",
    "....KjHTHHJjK............",
    "...KjHTHHJjK.............",
    "..KjjHTHJjK..............",
    "..KjHTHHjK...............",
    ".KjHTHHjK................",
    "KjHHHHjK.................",
    ".KjHHjK..................",
    "..KKjK...................",
    "....K...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 72;
    const lift=pulse(t,14,30,47,66),press=pulse(t,3,12,60,70);
    const x=28+Math.round(2*Math.sin(t*Math.PI/9)*lift),y=25-Math.round(11*lift);
    paint(leaf);
    paint(sweet,16,31);
    paint(sweet,39,38);
    if(lift)for(let i=y;i<=38;i++){
      const f=(i-y)/(38-y);
      const w=Math.round(2+6*(1-f)**3+2*f**8);
      const u=Math.round(x*(1-f)+28*f+2*lift*Math.sin(f*Math.PI));
      line("H",u-w,i,u+w,i);
      line("T",u-w+1,i,u,i);
      dot(u-w+1,i,"I");
    }
    paint(dust,x,y);
    paint(pick,x-28+Math.round(6*(1-press)),y-25-Math.round(7*(1-press)));
    return canvas;
  };
})();
return warabimochi_iso;
},
function(){
const skytrain_iso = (() => {
  // 空港のモノレール　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };
  const track = { x: 0, y: 19, rows: [
    ".........KKK.................................................",
    ".......KKAAAKK...............................................",
    ".....KKAAAAAAAKK.............................................",
    "...KKAAAAAAAAAAAKK...........................................",
    ".KKAAAAAAAAAAAAAAAKK.........................................",
    "KCCAAAAAAAAAAAAAAAAAKK.......................................",
    "KBCCCAAAAAAAAAAAAAAAAAKK.....................................",
    "KBBCCCCAAAAAAAAAAAAAAAAAKK...................................",
    "KBBABCCCCAAAAAAAAAAAAAAAAAKK.................................",
    "KBBBAABCCCCAAAAAAAAAAAAAAAAAKK...............................",
    "KBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.............................",
    "KBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK...........................",
    "KDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.........................",
    "KDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.......................",
    ".KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.....................",
    "...KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK...................",
    ".....KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.................",
    ".......KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK...............",
    ".........KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.............",
    "...........KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK...........",
    ".............KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.........",
    "...............KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.......",
    ".................KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.....",
    "...................KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK...",
    ".....................KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAAAAKK.",
    ".......................KKDDDDBBBBBBBAABCCCCAAAAAAAAAAAAAAACCK",
    ".........................KKDDDDBBBBBBBAABCCCCAAAAAAAAAAACCCSK",
    "...........................KKDDDDBBBBBBBAABCCCCAAAAAAACCCCSSK",
    ".............................KKDDDDBBBBBBBAABCCCCAAACCCCSSSSK",
    "...............................KKDDDDBBBBBBBAABCCCCCCCSSSSSSK",
    ".................................KKDDDDBBBBBBBAABCCCSSSSSSSSK",
    "...................................KKDDDDBBBBBBBAAASSSSSSSSSK",
    ".....................................KKDDDDBBBBBBBASSSSSSSDDK",
    ".......................................KKDDDDBBBBBASSSSSDDDDK",
    ".........................................KKDDDDBBBASSSDDDDKK.",
    "...........................................KKDDDDBASDDDDKK...",
    ".............................................KKDDDDDDDKK.....",
    "...............................................KKDDDKK.......",
    ".................................................KKK........."
  ] };
  const car = { x: -1, y: 1, rows: [
    ".............KKKKKKKKKKKK......................................",
    "...........KKDDDDDDDDDDDDKK....................................",
    ".........KKDDCCWWWWWWWWWDDDKK..................................",
    "........KDDCCWWWWWWWWWWWWWDDDKK................................",
    "......KKDCCWWWWWAAAWWWWWWWWWDDDKK..............................",
    "....KKDDCWWWWWAAWWWAAWWWWWWWWWDDDKK............................",
    "..KKDDCWWWWWAAWWWWWWWAAWWWWWWWWWDDDKK..........................",
    ".KDDCWWWWWAAWWWWWWWWWWWAAWWWWWWWWWDDDKK........................",
    "KDDWWWWWAAWWWWWWWWWWWWWWWAAWWWWWWWWWDDDKK......................",
    "KDSCCWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDKK....................",
    "KDACCCCWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDKK..................",
    "KDACaCCCCWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDKK................",
    "KDACadaCCCCWWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDKK..............",
    "KDACacddaCCCCCWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDKK............",
    "KDACaancddaCCCCCWWWWWWWWWWWWWWWWWWWWWAAWWWWWWWWWSDDK...........",
    "KDACaaaaccaCaCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSDK..........",
    "KDACabaaaaaCadaCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSSDK.........",
    "KDACaabbaaaCacddaCCCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSK.........",
    "KDACaaaabbaCaancddaCCCCCCWWWWWWWWWWWWWWWWWWWWWWWaaCSSDK........",
    "KDccCaaaaaaCaaaaccaCaCCCCCCWWWWWWWWWWWWWWWWWWWaabbaaaSDK.......",
    "KDcdccCaaaaCabaaaaaCadaCCCCCCCWWWWWWWWWWWWWWWabccccbaaSDK......",
    "KDccddccCaaCaabbaaaCacddaCCCCCCCWWWWWWWWWWWaaccnccbbbaSSK......",
    "KDccccddccCCaaaabbaCaancddaCCCCCCCWWWWWWWWaccnncccbbbaaSDK.....",
    "KDcbccccddccCaaaaaaCaaaaccaCaCCCCCCCWWWWabccnccccbbbbbaSSDK....",
    "KDSSbbccccddccCaaaaCabaaaaaCadaCCCCCCCWaccnncccccbbbbbaaSDK....",
    "KDSSSSbbccccddccCaaCaabbaaaCacddaCCCCaccnnccccccbbbbbbbaSSDK...",
    "KDDDSSSSbbccccddccCCaaaabbaCaancddaCaccnccccccccbbbbbbbaaSDK...",
    ".KDDDDSSSSbbccccddccCaaaaaaCaaaaccaCCacccccccccbbbbbbdbbaSDK...",
    "..KKDDDDSSSSbbccccddccCaaaaCabaaaaaCCCabcccccccbbbbbdbbbaaSDK..",
    "....KKDDDDSSSSbbccccddccCaaCaabbaaaCCCCabcccccbbbbddbbbaaSSDK..",
    "......KKDDDDSSSSbbccccddccCCaaaabSaCCCCCabccccbbbdbbbaaaaWSDK..",
    "........KKDDDDSSSSbbccccddccCaaaaaSCCCCCCabbcbbbbbbaaaaWWWSDDK.",
    "..........KKDDDDSSSSbbccccddccCaaaaSCCCCCaabbbbbbbaaaWWWWWWSDK.",
    "............KKDDDDSSSSbbccccddccCaaSCCCCWCaabbbbaaaWWWWDDDWSDK.",
    "..............KKDDDDSSSSbbccccddccCCSCCCWWWaabaaaWWWWDDDSDccDDK",
    "................KKDDDDSSSSbbccccddccCSCCWWWWWaaWWWWDDDSSDDccSDK",
    "..................KKDDDDDSSSbbccccddccCCCWWWWWWWWDDDSSDDDcccSDK",
    "....................KKDDDDDSSSbbccccddccCWWWWWWDDDSSDDDcccccSDK",
    "......................KKDDDDDSSSbbccccddcccccWWDDSDDDccccbbSDK.",
    "........................KKDDDDDSSSbbccccddddcccDDDDccccbbSSSDK.",
    "..........................KKDDDDDSSSbbccccccdddccccccbbSSSSDDK.",
    "............................KKDDDDDSSSbbcccccccccccbbSSSSDDDK..",
    "..............................KKDDDDDSSSbbbbcccccbbSSSSDDDKK...",
    "................................KKDDDDDSSSSSbbbbbSSSSDDDKK.....",
    "..................................KKDDDDDSSSSSSSSSSDDDKK.......",
    "....................................KKDDDDDDDDDDDDDDKK.........",
    "......................................KKDDDDDDDDDDKK...........",
    "........................................KKKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    paint(track);
    for(let i=0;i<3;i++){
      const x=2+Math.round(((i*17+51-Math.floor(t*51/24)%51)%51)*.9);
      const v=25+Math.floor((x-2)/2);
      stroke(x,v,x+2,v+8,2,"D");
      stroke(x+1,v,x+3,v+7,1,"S");
    }
    const h=Math.round(.62*Math.sin(t*Math.PI/6));
    paint(car,0,h);
    const lamp=(t+20)%48;
    if(lamp>=8&&lamp<42){
      stroke(47,39+h,55,35+h,3,"Y");
      line("G",47,40+h,55,36+h);
      line("W",48,38+h,53,35+h);
      if(lamp<17)star(55,35+h,5-Math.abs(lamp-12),"Y");
    }
    return canvas;
  };
})();
return skytrain_iso;
},
function(){
const cocoon_iso = (() => {
  // まゆから羽化　80コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", J: "#aa5128"
  };
  const twig = { x: -1, y: -1, rows: [
    ".....................................................KKKKK...",
    "...................................................KKTTTJJK..",
    ".................................................KKTTTTTJJHK.",
    "............KKKKKKKK...........................KKTTTTTTTOJHK.",
    "..........KKTTTTTTJJKKKKK..................KKKKTTTTTTTTOJJHK.",
    "........KKTTTTTTTTTTTTTJJKKKK..........KKKKTTTTTTTOOTOOJJJHK.",
    "......KKTTTTTTTTTTTTTTTTTTTJJKKKKK.KKKKTTTTTTJJJJOTOOOJJJHHK.",
    "....KKTTTTTTTTOOTTTTTTTTTTTTTTTTJJKTTTTTTTOOHJJJJJJOJJJHHHK..",
    "..KKTTTTTTTTOOOOOOOOOTTTTTTTTTTTTTTTTTTTOOTTHJJJJJJJJHHHHK...",
    ".KTTTTTTTTOOOJJJJHHOOOOOOTTTTTTTTTTTTTTTTOOOHHHJJJJJJJJKK....",
    "KHTTTTTTOOOJJJHHHHHHHHOOOOOOOOTTTTTTTOOOOOOOJHHVVVVJJJJHK....",
    "KOTTTTOOOJJJHHHHHHHHHHHHHJOOOOOOOOOOOOOOJJJHHHLLUUVVVVVVK....",
    "KHOOOOOJJJHHHHKKKKKKKHHHHHHHHHJOOOOOJJJHHHHHHHVVLLLUUUVVVK...",
    "KHJOOJJJHHHHKK.......KKKKHHHHHHHHHHHHHHHHHHKKVVVVUULLUUVVK...",
    "KHHHHHHHHHKK.............KKKKKHHHHHHHHHKKKK..KVVVUUUULUUVVK..",
    ".KHHHHHHKK....................KKKKKKKKK.......KVVVUUUULUVVK..",
    "..KKKKKK.......................................KVVVVUUULUVVK.",
    "................................................KVVVVVVVLUVK.",
    ".................................................KKKVVVVVVVVK",
    "....................................................KKKKKVVVK",
    ".........................................................KKK."
  ] };
  const caseHalf = { x: 14, y: 9, rows: [
    "...........K......",
    "..........KVKK....",
    ".........KVVVVKK..",
    ".......KKVVVVVVVK.",
    "......KVVVUUUUVVK.",
    ".....KVVVUUUUUVVK.",
    "....KVVVULLUUVVK..",
    "...KVVVYYYYUUVVK..",
    "...KVLYLLLUUUVVK..",
    "..KVVYLLLLUUUVVK..",
    ".KVVYLLLLLUUVVK...",
    ".KVYLLLLLUUUVVK...",
    "KVUULLLLLUUUUVVK..",
    "KVULLLLLLLUUUUVVK.",
    "KVULLLLLLLUUUUVVK.",
    "KVVLYLLLLLLUUUUVVK",
    ".KVULYLLLLLUUUVVK.",
    ".KVULLYLLLUUUVVK..",
    ".KNUULLYYYYYYVVK..",
    ".KVNNLLLLUUUVVK...",
    ".KVVUNNLUUUVVK....",
    "..KVUULNNUUVVVK...",
    "..KVUUUUUNNNNVK...",
    "...KVUUUUUUUVVVK..",
    "...KVVUUUUUUUVVK..",
    "....KVVUUUUUUVVVK.",
    "....KVVVUUUUUUVVK.",
    ".....KVVVUUUUUVK..",
    "......KVVVUUUVVK..",
    ".......KKVVUVVK...",
    ".........KVVVVK...",
    "..........KKVK....",
    "............K....."
  ] };
  const otherHalf = { x: 25, y: 11, rows: [
    "....K............",
    "...KVKK..........",
    "...KVVVKK........",
    "...KVUVVVKK......",
    "..KVVUUNVVVKK....",
    "..KVVNLUUVVVVK...",
    "..KVVNULUUNVVK...",
    "..KVNNULUUUNVVK..",
    ".KVVNNNULUUNNVK..",
    ".KVVNNNUULUNNVVK.",
    "..KVVNNUULUUNNVK.",
    "...KVVNUUULUNNYK.",
    "...KVVNNUULUNYNVK",
    "....KVVNUULUYNNVK",
    "...KVVNUUUYYUNNVK",
    "..KVVNUYYYLUUNVK.",
    "..KVVYYUUULUUNVK.",
    ".KVVNUUUUUUUNNVK.",
    "KVVNUUUUUUUNNVK..",
    ".KVVNUUUUUNVVVK..",
    ".KVVNNUUVVVNVVK..",
    "..KVVNVVNNNNVK...",
    "..KVVNNNNNNVVK...",
    "...KVVNNNNVVK....",
    "...KVVNNNVVK.....",
    "...KVNNVVKK......",
    "...KVNVVK........",
    "..KVVVVK.........",
    "..KVVKK..........",
    "..KVK............",
    "...K............."
  ] };
  const west = { x: 0, y: 26, rows: [
    "KKKKKKK......................",
    "KKKKKKKKKK...................",
    "KKWWKKKKKKKK.................",
    "KKWWKKKKKKKKKKK..............",
    "KKKKooKKKKKKKKKKK............",
    ".KKKoooGGKKKKKKKKK...........",
    ".KKKooooGGGGKKKKKKK..........",
    ".KKKKooooGGGGGGKKKKK.........",
    ".KKKKoooooGGGGGGKKKKKK.......",
    ".KKKKooooooGGGGGKGKKKKK......",
    ".KKKKooooooooGGGKGGKKKKK.....",
    "..KKKKooooooooGGKGGGKKKKK....",
    "..KKKFFooooooooGKGGGGKKKKK...",
    "...KKFFoooKKKoooKGGGKGKKKK...",
    "...KKKKKKKoooKKoKooGKGGKKKK..",
    "....KKKKoooooooKKoooKGGGKKK..",
    "....KKKKKooooooooKKooKoGGKK..",
    ".....KKKKKKooooooooKKKoooKKK.",
    "......KKKKKWWKoooooooKKoooKK.",
    "........KKKKKKKKKooooKoKKoKK.",
    "..........KKKKKKKKKKKKKKKKKK.",
    "............KKKKKKKKKKKKKKKKK",
    "............KKKRRRRRRTTTKTTKK",
    "...........KKKKTTTTTTTTKTTTKK",
    "...........KKKRTTTTTTTKTTTKKK",
    "..........KKKKRRTTTTTTKTTTKKK",
    ".........KKKKRRRTTTTTKTTTRKKK",
    ".........KKKKRRRRTTTKTTTTRKKK",
    "..........KKKKRRRTTKTTTTRRKKK",
    "..........KKKKRRRRRKTTTTRKKK.",
    "..........KKKKYYRRRKRTTRKKK..",
    "...........KKKYYRRRKRRRKKKK..",
    "...........KKKKKKKKKKKKWKK...",
    "............KKKKKKKKKKKKK....",
    "..............KKKKKKKKK......",
    "................KKK.........."
  ] };
  const east = { x: 29, y: 24, rows: [
    "......................KKKKKKK",
    "...................KKKKKKKKKK",
    ".................KKKKKKKKWWKK",
    "..............KKKKKKKKKKKWWKK",
    "............KKKKKKKKKKKooKKKK",
    "...........KKKKKKKKKGGoooKKK.",
    "..........KKKKKKKGGGGooooKKK.",
    ".........KKKKKGGGGGGooooKKKK.",
    ".......KKKKKKGGGGGGoooooKKKK.",
    "......KKKKKGKGGGGGooooooKKKK.",
    ".....KKKKKGGKGGGooooooooKKKK.",
    "....KKKKKGGGKGGooooooooKKKK..",
    "...KKKKKGGGGKGooooooooFFKKK..",
    "...KKKKGKGGGKoooKKKoooFFKK...",
    "..KKKKGGKGooKoKKoooKKKKKKK...",
    "..KKKGGGKoooKKoooooooKKKK....",
    "..KKGGoKooKKooooooooKKKKK....",
    ".KKKoooKKKooooooooKKKKKK.....",
    ".KKoooKKoooooooKWWKKKKK......",
    ".KKoKKoKooooKKKKKKKKK........",
    ".KKKKKKKKKKKKKKKKKK..........",
    "KKKKKKKKKKKKKKKKK............",
    "KKTTKTTTRRRRRRKKK............",
    "KKTTTKTTTTTTTTKKKK...........",
    "KKKTTTKTTTTTTTRKKK...........",
    "KKKTTTKTTTTTTRRKKKK..........",
    "KKKRTTTKTTTTTRRRKKKK.........",
    "KKKRTTTTKTTTRRRRKKKK.........",
    "KKKRRTTTTKTTRRRKKKK..........",
    ".KKKRTTTTKRRRRRKKKK..........",
    "..KKKRTTRKRRRYYKKKK..........",
    "..KKKKRRRKRRRYYKKK...........",
    "...KKWKKKKKKKKKKKK...........",
    "....KKKKKKKKKKKKK............",
    "......KKKKKKKKK..............",
    "..........KKK................"
  ] };
  const insect = { x: 20, y: 31, rows: [
    ".KK..................",
    "KKKKKK...............",
    ".KKKKKK.........KKKK.",
    "...KKKKK.......KKKKKK",
    ".....KKK......KKKKKK.",
    "......KKK....KKK.....",
    "......KKKKKKKKKK.....",
    ".......KSSSSBKK......",
    "......KSSSSSSBK......",
    ".....KSSSSSKKBDK.....",
    ".....KSSSSKWWKDK.....",
    ".....KSSSSKKKKDK.....",
    ".....KBSSSBKKDDK.....",
    ".....KBBBBBBBDDK.....",
    "......KBBBBDDDK......",
    "......KDDDDDDK.......",
    "......KDDDHKK........",
    ".......KDDHK.........",
    "......KGGGGGK........",
    "......KGGGGGK........",
    ".......KDDHK.........",
    "......KDDHDK.........",
    "......KTTTTK.........",
    "......KDDHK..........",
    "......KDHDK..........",
    ".....KDDHDK..........",
    ".....KDDDDK..........",
    ".....KDDDK...........",
    ".....KDDDK...........",
    "......KKK............"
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
    const t = frame % 80;
    const k=(t+39)%80,crack=pulse(k,5,20,56,73);
    const leave=pulse(k,13,31,54,67),spread=pulse(k,25,39,51,63);
    paint(twig);
    turn(caseHalf,27,13,.39*crack*180/Math.PI,0,0,true);
    turn(otherHalf,27,13,-.39*crack*180/Math.PI,0,0,true);
    if(leave>0){
      const dy=Math.round((leave-1)*20),scale=.21*leave+.79*spread;
      const width=scale*(.9+.1*Math.cos(k*Math.PI/5));
      stretch(west,28,46,width,.5+.5*scale,0,dy);
      stretch(east,28,46,width,.5+.5*scale,0,dy);
      stretch(insect,28,45,Math.min(1,leave*2),leave,0,dy);
    }
    return canvas;
  };
})();
return cocoon_iso;
},
function(){
const reflector_iso = (() => {
  // 野外の反射望遠鏡　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const tripod = { x: -1, y: 25, rows: [
    "......................KKKKKKK.......................",
    "..................KKKKCCCCCCCKKKK...................",
    ".................KCCAAAAAAAAAAACCK..................",
    "................KCAAAAAAAAAAAAAAACK.................",
    "...............KCAAAAAAAAAAAAAAAAACK................",
    "...............KAAAAAAAAAAAAAAAAAAAK................",
    "...............KAAAAAAAAAAAAAAAAAAAK................",
    "...............KSAAAAAAAAAAAAAAAAADK................",
    "...............KSAAAAAAAAAAAAAAAABDK................",
    "...............KSAAAAAAAAAAAASSSBBDK................",
    "...............KBAAAAAAAAAAAASSSBBDK................",
    "...............KBSAAAAAAAAAAASSSBDDDK...............",
    "...............KSSSSSSAAAAAAABBBDDBBBKK.............",
    "...............KASSSSSSSSSSSBBBBDSAABBDK............",
    "..............KASCBBDKSSSSSSBKDDWSSSABBDK...........",
    ".............KASCBBDDKKKSASBBKKDDWSSSABBDK..........",
    "............KASCBBDDK..KSASBBK.KDDWBSSABBDK.........",
    "...........KASSCBDDK...KSASBBK..KDDWWSSABBDK........",
    "..........KSASCBDDK....KSSASBDK..KKDDWSSABBDK.......",
    "..........KASCBBDK.....KSSASBBK....KDDWSSABBDK......",
    ".........KASCBBDK......KDSASBBK.....KDDWSSABBDK.....",
    "........KASCBBDDK......KDSASBBK......KDDWSSABBDK....",
    ".......KASCBBDDK........KSASBBK.......KDDWSSASSBKK..",
    "......KASSCBDDK.........KSASBBK........KDDWSSSSSBBK.",
    ".....KSASCBDDK..........KSASBBK.........KDDSSSSSBBK.",
    "....KKASCBBDK...........KSASBBK..........KBSSSSBBBDK",
    "..KKSSBCBBDK............KSSASBDK..........KBBBBBBDK.",
    ".KSSSSSBBDDK............KSSASBBK..........KDBBBDDDK.",
    ".KSSSSSBBDK.............KDSASBBK...........KKDDDKK..",
    "KBSSSSBBBDK.............KDSSSBBK.............KKK....",
    ".KBBBBBBDK..............KSSSSSBBK...................",
    ".KDBBBDDDK..............KSSSSSBBK...................",
    "..KKDDDKK..............KBSSSSBBBDK..................",
    "....KKK.................KBBBBBBDK...................",
    "........................KDBBBDDDK...................",
    ".........................KKDDDKK....................",
    "...........................KKK......................"
  ] };
  const tube = { x: 1, y: 5, rows: [
    "..................................KKKK.............",
    "................................KKKKKKKKK..........",
    "............KKK.............KKKKKKSaaaKKKK.........",
    "........KKKKKKKK...........KHHKKSaaaaaaaaKKK.......",
    ".......KKKKKCBBKK.........KGKKSSaaadddddcaKKK......",
    "......KKSSCCCCBBKK.......KGKDDSaaaddnnnnddaaKK.....",
    ".....KKAACCWCSBBDKK......KGKDSSaacddWWWWnddcaKK....",
    "....KKKCCWWCSSBBDKK.....KKKDDSSaacddnnnnWndccKK....",
    "...KKCCCWCSSSBBDDKK....KadKDDSaaacdddnnnnWddcaKK...",
    "..KKCCCWCSSBBBDDKK...KKddcKDDSaaacdddnnnnnWddcaKK..",
    ".KKCCWWSSSBBDDDKK..KKadcddKDDSSaacddddnnnnnWdccKK..",
    "KKDSWSSSBBBDDDSKK.KaddddddKDDSSaacdddddnnnnddccaKK.",
    "KKDSSSBBBDDDASSKKKddcdddddKDDSSaaccddddddddddcccKK.",
    "KKDDBBBDDDDAAASSKdcdddddddKDDSSaaaccdddddddddbccKK.",
    ".KKDDDDDDBAAAASSKcddddddccKDDSSSaaccdddddddddbccKK.",
    "..KKDDDKKKBAAAASSKdndddcccKDDDSSaaaccddddddddbccaKK",
    "...KKKKKKKBAAAASSKnddccccccKDDSSSaaacccdddddcbccaKK",
    "....KKDDDDKBAAASSBKdcccccccKDDDSSSaaccccccccbcccKK.",
    ".....KAWADKBBSSSBKccccccccccKDDSSSaaaccccccbccccKK.",
    ".....KAAWADKBBBBBKccccccccccKDDDSSSaaaaccccccccaKK.",
    "....KdAAWADDKKBKKcccccccccccbKDDDSSSSaaaccccccaSKK.",
    "...KdcDAAWADDDKcccccccccccbbbbKDDDSSSSaaaaaaaaSKK..",
    "..KccddAAWAADDcccccccccccbbbbbbKDDDSSSSSSaaaSSSKK..",
    ".KcccddDAAWADDDccccccccbbbbbbbbbKDDDDSSSSSSSSDKK...",
    ".KcccdddDAAWADDccccccbbbbbbbbbbbbKKDDDDDSSSDKKK....",
    "KacccccccAAWADDDccccbbbbbbbbbbbbAaaKKKDDDDKKKK.....",
    "KacccccccDAAWADDDcbbbbbbbbbbbbAAaaaaaaKKKKKK.......",
    "KcccccccccAAWAADDbbbbbbbbbbbAAaaaaaaKKKKKK.........",
    "KaccccccccDAAWADDDbbbbbbbbbAaaaaaaKK...............",
    "KacccccccccDAAAADDDbbbbbbAAaaaaaaK.................",
    "KacccccccccbAAAAADDbbbbAAaaaaaaKK..................",
    "KaccccbccbbbDAAAADDDbAAaaaaaaKK....................",
    ".KacccbbbbbbbDAAAADDAaaaaaaKK......................",
    ".KaaccbbbbbbbbAAAADDDaaaaaK........................",
    "..KaaccabbbbbbDAAAADDaaaKK.........................",
    "...KaacaaabbbbbAAAADDaKK...........................",
    "....KaaabaaabbaDAAADDK.............................",
    ".....KaaaaaaaaaaDDDDDK.............................",
    "......KKaaaaaaaaaKKKK..............................",
    "........KKKKKKKKK.................................."
  ] };
  const pivot = { x: 16, y: 22, rows: [
    "......KKKKK......",
    "....KKAAASSKK....",
    "...KAAAAAASSSK...",
    "..KAAAAAAAASSBK..",
    ".KAAAAYYYGGSSSBK.",
    ".KAAAYYYYYGOSSBK.",
    "KSAAGYYYYYHGHSBDK",
    "KSAAYYYYYHGOOBBDK",
    "KSSAGYYYHGGOHBBDK",
    "KSSSGGGHGGOOHBBDK",
    "KBSSOGHGGOOHHBDDK",
    ".KSSSOOOOOHHBDDK.",
    ".KBBBBHHHHHBDDDK.",
    "..KBBBBBBBDDDDK..",
    "...KDDDDDDDDDK...",
    "....KKDDDDDKK....",
    "......KKKKK......"
  ] };
  const target = { x: 42, y: -2, rows: [
    "..........K..........",
    ".........KHK.........",
    "........KHGHK........",
    "........KHGHK........",
    ".......KHGYGHK.......",
    "..KKKKKKHGYGHKK......",
    ".KHHHHHHGGYYGHHKKKK..",
    "KHGGGGGGGYYYGGGHHHHK.",
    ".KHGYYYYYYYYYYYYYGGHK",
    "..KHGYYYYYYYYYYGGGHK.",
    "...KHGGYYYYYYGGGHHK..",
    "....KHGGGYYYGGHHKK...",
    "....KHGGGYYGGGHK.....",
    "...KHGGGGGYGGGHK.....",
    "...KHGGGGGGGGGGHK....",
    "...KHGGGGHGGGGGHK....",
    "..KHGGGHHKHHGGGHK....",
    "..KHGHHKK.KKHHGHK....",
    "...KHKK.....KKHK.....",
    "....K.........K......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 72;
    const rise=pulse(t,8,26,45,64),angle=.39-.55*rise;
    paint(tripod);
    turn(tube,24,30,angle*180/Math.PI,0,0,true);
    paint(pivot);
    paint(target);
    if(rise>.9){
      const size=Math.round(2+Math.sin(t*Math.PI/5));
      star(52,7,2+size,"Y");
      star(39,14,size+1,"Y");
      star(39,14,1,"W");
    }
    return canvas;
  };
})();
return reflector_iso;
},
function(){
const dodge_iso = (() => {
  // 攻撃をかわす　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const hood = { x: -1, y: 7, rows: [
    "................................KK.................",
    "...........................KKKKKKKKK...............",
    "........................KKKKKKKKUUKKKKK............",
    "......................KKKKKUUULLLLUUKKKKK..........",
    "....................KKKKUUUULLUUUULLLLUKKKK........",
    "...................KKKUUULLLUUUUUUUUUUUUUKKK.......",
    "..................KKUUULLUUUUUUUUKNNNKUUUUNKK......",
    ".................KKUUULUUUUUUUKNNNKKKNNNNUNNKK.....",
    "................KKUUULUUUUUUNNNKDDDDDDDDDNNNNKK....",
    "..............KKKUUULUUUUUNNKKDDDDDDDDDDDDDKKNKK...",
    "............KKKKUUULUUUUUNKKDDDDDDDDDDDDDDDDDKVKK..",
    "..........KKKKVUUULUUUUUNKKDDDDDDDDDDDDDDDDDDDVKK..",
    "........KKKKVVUUULUUUUUNKKKDDDDDDDDDDDDDKKKKDDKKK..",
    "......KKKKVVUUUULUUUUUNKKKDDDKKKKKDDDDDDKWWKDDDKKK.",
    ".....KKKVVVUUUUUUUUUUNUKKKDDDKYWWKDDDDDDKWWKDDDKKK.",
    "....KKVVVVUUUUUUUUUUUUUKKKDDDKYWWKDDDDDDKYYKDDDKKK.",
    "....KKVVVUUUUUUUUUUUUUUKKKDDDKYYYKDDDDDDKYYKDDDKKK.",
    "....KKVVVVUUUUUUUUUUUUUKKKDDDKYYYKDDDDDDKYYKDDDKKK.",
    ".....KKVVVVVUUUUUUUUUUUKKKDDDKYYYKDDDDDDKKKKDDDKKK.",
    ".....KKVVVVVVVUUUUUUUUUKKKDDDKKKKKDDDDDDDDDDDDDKKK.",
    ".....KKVVVVVVVVVNNUUUUUUKKKDDDDDDDDDDDDDDDDDDDKKK..",
    "......KKKVVVVVVVVNNNUUUUUKKDDDDDDDDDDDDDDDDDDDKK...",
    ".......KMKKKKVVVVVNNNNNNNKKKDDDDDDDDDDDDDDDDDKKK...",
    "......KMRRRRPKKKKVVNNNNMMMMKKKDDDDDDDDDMMMMKKKBBK..",
    "....KKMRRPPPRRRRRKKVVNMRRMMMMKKKDDDDMMMMMMMMKSBBBK.",
    "...KMRRPPRRRRRRRRRRKKVMMMRRRMMMMKMMMMMMRRRMMSSBBBK.",
    "..KMRRRRRMMMRRRRRRRRRKMMMMMMRRRMMMMRRRRMMMMMSSBBBDK",
    ".KMMMMMMKMMMRRRRRRRRMMKMMMMMMMMYYGRMMMMMMMMSSBBBBDK",
    "KMMMKKKMMMMRRRMMMMMMMMUUKMMMMMYYYGOMMMMMMSSBBBBBDDK",
    ".KKK.KMMMMMMMMMAAAAASUUUNKKMMMYYGGOMMMBBBBBBBBBDDK.",
    "....KMMMMKKKKAAAAAAASSUNNNNKKNGGGOHNNNBBBBBBBBDDDK.",
    ".....KKKK..KAAAAAAAASSBNNNNVVNNHHHNNNNNDBBBDDDDDK..",
    "...........KAAAAAAASSSBNNNVVVNNNNNNNNNNNDDDDDDDK...",
    "...........KAAAAAAASSSBNNVVVHGGGGGHHHHNNVVVVKKK....",
    "...........KSAAAASSSSBBVVVVVHGHHHGHHHHNNVVVK.......",
    "...........KSSSSSSSSBBBVVVVHHGHHHGHHHHNVVVK........",
    "............KSSSSSSBBBVVVHHHHGGGGGHHHHNVVK.........",
    ".............KBBBBBBBVHHHHHHHHHHHHHHHHVVVK.........",
    "..............KKBBBVVVVVVVVVVVVVVVVVVVVVK..........",
    "................KKKKVVVVVVVVVVKKKKKKKKKK...........",
    "....................KKKKKKKKKK....................."
  ] };
  const feet = { x: 15, y: 39, rows: [
    ".......KKK...........KKK......",
    "....KKKKKKKKK.....KKKSSBKKK...",
    "...KKKKSSBKKKK...KSSSSSSBBDK..",
    "..KKSSSSSSBBDKK.KSSSSSSSSBBDK.",
    ".KKSSSSSSSSBBDKKKSSSSSSSBSBDK.",
    ".KKSSSSSSSBSBDKKBSSSSSSBBBSDqK",
    "KKBSSSSSSBBBSDqKBSSSSSBBBBDDqK",
    "KKBSSSSSBBBBDDqKBBBBBBBBBDDqqK",
    "KKBBBBBBBBBDDqqKKBBBBBBDDDDqK.",
    ".KKBBBBBBDDDDqKKKDDDDDDDDqqqK.",
    ".KKDDDDDDDDqqqKK.KqDDDDqqqqK..",
    "..KKqDDDDqqqqKK...KKKqqqKKK...",
    "...KKKKqqqKKKK.......KKK......",
    "....KKKKKKKKK.................",
    ".......KKK...................."
  ] };
  const arrow = { x: -1, y: 35, rows: [
    ".KK.....................................",
    "KMMKKK................K.................",
    ".KMMMMKKK............KMKK...............",
    ".KMRPMMMMKK..........KMMMK..............",
    "..KMRPRRMMMK.........KMMMMKK............",
    "..KMMRPRRRMMK........KMPRMMMK...........",
    "...KMRRPPRRMKK.......KMMPPRMMK..........",
    "...KMMRRRPRRMHKKKKK..KMMRRPRMMKK........",
    "...KHMMRRRPRMGHHHHHKKKKMRRRPRRMMK.......",
    "...KMMRRRRRRRMGGGGGHHHHMMRRRPPRMMKK.....",
    "...KMMRRRRRRMMHHHHHGGGGMMRRRRRPRRMMK....",
    "..KMMRRRRRRRMHHHHHHHHHHMMRRRRRRPPRMMKK..",
    "..KMRRRRRRRMMKHHHHHHHHHMMRRRRRRRRPRRMMK.",
    ".KMMRRRRRRMMK.KKKKKHHHHMMRRRRRRRRRRRRMMK",
    ".KMRRRRMMMMK.......KKKMMRRRRRRRRRRMMMKK.",
    "KMMMMMKKKKK.........KMRRRRRRRMMMMKKKK...",
    ".KKKKK..............KRRRMMMMMKKKK.......",
    "...................KMMMMMKKKK...........",
    "..................KMMKKKK...............",
    "...................KK..................."
  ] };
  const dust = { x: -5, y: -4, rows: [
    ".WWWWW.....",
    "WWWWWWWWC..",
    "WWWWWWWWCCS",
    "WWWWWWWWCCC",
    "WWWWWWWCCCS",
    "CCWWCCCCCSS",
    "SCCCCCCSSSS",
    "..SSSSSSS.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 19, 1, 1);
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
    const k=(t+23)%56,air=Math.max(0,Math.min(1,(k-9)/27));
    const lift=Math.sin(air*Math.PI),dy=-Math.round(18*lift);
    const duck=pulse(k,4,7,9,12)+pulse(k,34,36,37,43),x=Math.round(3*lift);
    if(k>=10&&k<36){
      const progress=(k-10)/26,px=Math.round(-23+progress*63);
      each(arrow,(u,v,c)=>{if(u+px>=0&&u+px<58)dot(u+px,v-2,c);});
    }
    stretch(feet,29,44,1+lift*.3,1-lift*.5,x,dy);
    stretch(hood,27,44,1,1-.15*duck,x,dy);
    if(k>=36&&k<46)for(const s of [-1,1]){
      const f=(k-36)/10;
      stretch(dust,0,0,1-f,1-f,29+Math.round((12+10*f)*s),48-Math.round(7*f));
    }
    return canvas;
  };
})();
return dodge_iso;
},
function(){
const deskshare_iso = (() => {
  // 画面共有を始める　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff"
  };
  const monitor = { x: -4, y: -1, rows: [
    ".......................................K.......",
    ".....................................KKKKK.....",
    "...................................KKKKaKKK....",
    ".................................KKKKaaaaaKK...",
    "..............................KKKKKaaaaaaabKK..",
    "............................KKKKKaaaaaaabbbbKK.",
    "..........................KKKKaaaaaaaabbccabbKK",
    "........................KKKKaaaaaaaabbccaaabbKK",
    "......................KKKKaaaaaaabbbccaacaabbKK",
    "...................KKKKKaaaaaaabbcccaaccdaabbKK",
    ".................KKKKKaaaaaaabbccaaaccdddaabbKK",
    "...............KKKKaaaaaaaabbccaacccdddddaabbKK",
    ".............KKKKaaaaaaaabbccaaccddddddddaabbKK",
    "..........KKKKKaaaaaaabbbccaaccddddddddddaabbKK",
    "........KKKKKaaaaaaabbcccaaccddWdWWdnndddaabbKK",
    "......KKKKaaaaaaaabbccaaaccddWWWWnnnnndddaabbKK",
    "....KKKKaaaaaaaabbccaacccdddWWWnnnnndddddaabbKK",
    "...KKKaaaaaaabbbccaaccdddddWWWWnndddddddLaabbKK",
    "..KKaaaaaaabbcccaaccdddddWWWWdddddddddLLLaabbKK",
    "..KKaaaaabbccaaaccdddddddWWYdddddddddLLLUaabbKK",
    ".KKaaaabbccaacccddddddYdddddddddddddLLUUUaabbKK",
    "KKaaaaaccaaccdddddYYYYYYdYYddddddLLLLLUUUaabbKK",
    "KKaaaabaaccYdddddYYYYYYYGddddddddLLLUUUUUaabbKK",
    "KKaaabaacdddYdddYYYYYYYYYddddddLLLLUUUUUNaabbKK",
    "KKaaabaaddddYdYYYYYYYYYYYGdddddLLUUUUUUNNaabbKK",
    "KKaaabaadddddYYYYYYYYYYYYGdddLLLLUUUUUNNNaabbKK",
    "KKaaabaadddddYYYYYYYYYYYGGdddLLUUUUUUNNNNaabbKK",
    "KKaaabaaddddYYYYYYYYYYYYGddLLLLUUUUUNNNNNaabbKK",
    "KKaaabaaddddYYYYVYVVVVVGGddLLUUUUUNNNNNNNaabbKK",
    "KKaaabaaddddYYVVVVUVUVVVGLLLLUUUUNNNNNNNNaabbKK",
    "KKaaabaadddYYUUUUUUUUUUUVLLUUUUUNNNNNNNNNaabbKK",
    "KKaaabaadddYVUUUUUUUUUULLLLUUUUNNNNNNNNNaaabbKK",
    "KKaaabaadddUUUUUUUUUUULLLLUUUUNNNNNNNNaaaaabbKK",
    "KKaaabaaddUUUUUUUUUUULLLLUUUUNNNNNNNaaaaaaabbKK",
    "KKaaabaadUUUUUUUUUUULLLLUUUNNNNNNaaaaaaaaabbbKK",
    "KKaaabaaUUUUUUUUUUULLLUUUUUNNNNaaaaaaaaabbbbKK.",
    "KKaaabaaUUUUUUUUUULLLLUUUNNNNaaaaaaaaabbbbbKK..",
    "KKaaabaaUUUUUUUUVLLLUUUUUNNaaaaaaaaabbbbbbKK...",
    "KKaaabaaUUUUUUUVLLLLUUUNNaaaaaaaabbbbbbbKKK....",
    "KKaaabaaUUUUUVVLLLUUUUaaaaaaaaabbbbbbbKKKK.....",
    "KKaaabaaUUUVVLLLLLUUaaaaannaabbbbbbbKKKK.......",
    "KKaaabaaUUUVVLLLLUaaaaannaabbbbbbKKKKK.........",
    "KKaaabaaUVVLLLLLaaaaaaaaabbbbbbKKKKK...........",
    "KKaaabaaVVVLLaaaaaaaaabbbbbbbKKKK..............",
    "KKaaabaaVVVaaaaaaaaabbbbbbbKKKK................",
    "KKaaabaaVaaaaaaaaabbbbbbbKKKK..................",
    "KKaaabaaaaaaaaaabbbbbbKKKBDK...................",
    "KKaaabaaaaaaabbbbbbbKKBBBBDK...................",
    "KKaaabaaaaabbbbbbbKKSBBBBBDKK..................",
    "KKaaabaaabbbbbbbKKSSSBBBBBDAAKK................",
    ".KKaababbbbbbKKKDSSSSBBBBBDAAAAKK..............",
    ".KKaabbbbbbKKAAADSSSSBBBBDDAAAAAAKK............",
    "..KKaabbbKKAAAAADDDSSBBDDDAAAAAAAWWK...........",
    "...KKKbKKBWWAAAAAADDDDDDAAAAAAAWWSSK...........",
    "....KKKKKDBBWWAAAAAADDAAAAAAAWWSSDDK...........",
    "......K.KDDDBBWWAAAAAAAAAAAWWSSDDDDK...........",
    ".........KDDDDBBWWAAAAAAAWWSSDDDDKK............",
    "..........KKDDDDBBWWAAAWWSSDDDDKK..............",
    "............KKDDDDBBWWWSSDDDDKK................",
    "..............KKDDDDBASDDDDKK..................",
    "................KKDDDDDDDKK....................",
    "..................KKDDDKK......................",
    "....................KKK........................"
  ] };
  const phone = { x: 37, y: 16, rows: [
    ".................KKK....",
    "...............KKDDDKK..",
    "............KKKDDDDDDDK.",
    "..........KKDDDDDDDDDDDK",
    "........KKDDDDDDDDDBBDDK",
    "......KKDDDDDDCCDBBBBDDK",
    "....KKDDDDDDCCBBBBBaBDDK",
    "...KDDDDDDCCBBBBBaaaBDDK",
    "..KDDDDDDDBBBBaaaaaaBDDK",
    ".KDDDDSDBBBBaaaaaaaaBDDK",
    ".KDDDDBBBBaaaaaaaaaaBDDK",
    "KDDDSSBBaaaaaaaaaaaaBDDK",
    "KDDDSBaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaaBDDK",
    "KDDDSaaaaaaaaaaaaaaBBDDK",
    "KDDDSaaaaaaaaaaaaBBBBDDK",
    "KDDDSaaaaaaaaaBBBBBBBDDK",
    "KDDDSaaaaaaaBBBBBBBBBDDK",
    "KDDDSaaaaaBBBBCBBBBDDDK.",
    "KDDDSaaaBBBBCCCBBDDDDK..",
    "KDDDSaBBBBBCCCDDDDDDDK..",
    "KDDDSBBBBBBCDDDDDDDKK...",
    "KDDDSBBBBBDDDDDDDKK.....",
    "KDDDSBBBDDDDDDKKK.......",
    "KDDDSBDDDDDDKK..........",
    "KDDDDDDDDDKK............",
    ".KDDDDDDKK..............",
    "..KKDDKK................",
    "....KK.................."
  ] };
  const scene = { x: 42, y: 22, rows: [
    "..............d",
    "............ddd",
    ".........dddddd",
    ".......dddddddd",
    ".....dddddddWdd",
    "...ddddddWWWWdd",
    ".ddddddWWWWWnnd",
    "dddddddWWnnnddd",
    "dddddddYndddddd",
    "dddddYYYYYddddd",
    "dddYYYYYYYddddd",
    "dddYYYYYYYddddL",
    "ddYYYYYYYYdddLL",
    "dYYYYYYYYYddLLL",
    "dYYYYYYYYYdLLLL",
    "dYYYYYYYYYLLLLV",
    "dYYYYYYYYLLLLLV",
    "dUYUUUYULLLLVVV",
    "UUUUUUULLLLLVVV",
    "UUUUUUULLLLVVVV",
    "UUUUUULLLLVVVVV",
    "UUUUULLLLVVVVVV",
    "UUUUULLLVVVVVVV",
    "UUUULLLVVVVVVVV",
    "UUULLLLVVVVVVV.",
    "UULLLLVVVVVV...",
    "ULLLLVVVV......",
    "ULLLVVV........",
    "LLLVV..........",
    "LLL............",
    "L.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const k=(t+36)%72,link=pulse(k,3,24,52,69),show=pulse(k,23,32,47,56);
    paint(monitor);
    paint(phone);
    const route=[[30,2],[36,-1],[42,-1],[47,2],[50,7],[50,13]];
    for(let i=0;i<route.length*link;i++){
      const [x,y]=route[i];
      disc("a",x,y,2);
      disc(k%18<3*i?"c":"X",x,y,1);
    }
    if(show)each(scene,(x,y,c)=>{
      const v=42+Math.floor((x-40)*-.46);
      dot(x,v+Math.round((y-v)*show),c);
    });
    if(show===1)star(54,28,3+Math.round(Math.cos(k*Math.PI/4)),"n");
    return canvas;
  };
})();
return deskshare_iso;
}
]);
