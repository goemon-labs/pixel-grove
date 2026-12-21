window.pixelBatch("1521-iso",[
function(){
const yarnball_iso = (() => {
  // 毛糸玉　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#2a1429", m: "#941648", p: "#ff789b", u: "#ffbed1",
    r: "#de3169"
  };
  const wool = { x: -25, y: -24, rows: [
    "...................KKKKKKKKKKKKK...................",
    "................KKKrupmrrrrrrrmmKKK................",
    "..............KKrmmpurrrrppppppprmmKK..............",
    "............KKppprrrmpurpppppppppprmmKK............",
    "...........KmmmpuuprrmpuppppppppppprrmpK...........",
    "..........KpprrrmpupprrmpupppppppppprrrrK..........",
    "........KKuuupprrmpuuprrmpuppppprrmmrmmmmKK........",
    ".......KmrmmpuupprrmpupprrupprrrrmmpppppppmK.......",
    "......KrprrrrmpuuprrmpupupprrrmmpppppprrrrrpK......",
    "......KuuupprrmpuupprrupprrrmpppppprrmmmmmmmK......",
    ".....KmmpuuupprrmpupupprrrmppppprrmrmmmppppprK.....",
    "....KrrrrmpuupprrmpuprrrmppppprrrmmpppppppppppK....",
    "...KprpumrrmpuuprupprrmppupprrrmmppppprrrmmmmmrK...",
    "...KprpuprrrmpuuuprrmmpupprrrmpppppprmmmmmmmmmmK...",
    "..KrprpupmrrrrupprrmpupprrrmppppprrmmrmmpppppprmK..",
    "..KrumrpupmrruprrmpuuprrrmppppprrmrmmppprrmmmmpmK..",
    "..KrumrppupmuprrmpupprrmmpppprrmrmppprrrmmmmmrpmK..",
    ".KprppmrppupprrmpuprrrmpppprrmrmppmmmpmmmmmmrppmmK.",
    ".KprpuprruprrmpupprrmppppprrrmpppprmmppmmmrppprmrK.",
    ".KpmrppmuprrmpupprrmpppprrrmpprmmpprmmppppppprmmrK.",
    "KppprrpuprrmpuprrmmppprrrmmppppmmmpprmmpppprrmmmpmK",
    "KprpmrpprrmppprrmpppprrrmprrmpprmmppprmmprrmmmmrrmK",
    "KprpppprrmppprrmpppprrmppprmrmpprmmpppmmmpmmmmrpmmK",
    "KpmrpprrmppprrmppprrrmpmppprmrppprmmpprmmrpmrpprmrK",
    "KrprprrmpprrrmppprmmmppmmppprmmppprmmpprmmppprrmmrK",
    "KmpprmmpprrrpppprrmpprppmmppprmmpppmmmppmmmprmmmrmK",
    "KprpmmpprrrppprrrmprmmmrrmmppprmmpprmmrprmmrpmmrrmK",
    "KpprrppprrppprrrmpppmmrmmmmmpprmmmpprmmrprmmrmrrmmK",
    "KmpmmpprrppprmrmppppppppmmmmmpprmmrppmmmppmmmprmmrK",
    ".KrmpprmmpprmrmpmmrrpppppppmmrpprmmrprmmrprmmrmmrK.",
    ".KmpprmmpprmrmppmmmmmrrrppppmmpppmmmpprmmrpmmmrrrK.",
    ".KmppmmpprmmmppppppmmmmmmmrrrmmpprmmmprmmmrrmmrrmK.",
    "..KprmpppmmmpmmrrpppppmmmmmmmmmmpprmmrprmmrrmmmrK..",
    "..KpmmpprmmpppmmmmrrpppppprmmmmmrprmmmrrmmmrrmmrK..",
    "..KpmrprmmprrpppmmmmmrrrpppppppmmrprmmmprmmrrmmrK..",
    "...KmppmmmrmmmrppppmmmmmmmrrrrrrmmppmmmrrmmmrmmK...",
    "...KmprmmpppmmmmrrpppprmmmmmmmmmmmrprmmmrrmmrrmK...",
    "....KprmrmmrpprmmmmrrppppprrmmmmmmmrrmmmrrmmmrK....",
    ".....KmmppmmmrpppmmmmmmrrrppppppppmmrrmmmrmmmK.....",
    "......KmprppmmmrrppprmmmmmmmmmmmmmmmrrmmmrmmK......",
    "......KmpmmrppmmmmrrppprrmmmmmmmmmmmmrrmmmrmK......",
    ".......KrrrmmrpprmmmmmrrrpppprrrrrrmmrrmmmmK.......",
    "........KKmprmmmrpprmmmmmmmmmmmmmmmmmmrmmKK........",
    "..........KmmrrmmmmrrprrrmmmmmmmmmmmmmrmK..........",
    "...........KrmmrprmmmmmmrrrrrrrrrrrmmmmK...........",
    "............KKrmmmrrrrmmmmmmmmmmmmmmmKK............",
    "..............KKmrmmmmmrrrrrrrrrrmmKK..............",
    "................KKKmrrmmmmmmmmmmKKK................",
    "...................KKKKKKKKKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 40, 1, 1);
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
    const t = frame % 64;
    const pull=pulse(t,1,23,31,56),dx=1-Math.round(3*pull);
    for(const [width,color] of [[6,"K"],[4,"r"],[2,"p"]]){
      let u=9,v=10;
      for(let i=1;i<=21;i++){
        const x=10+i+Math.round(2*pull*i/21);
        const y=Math.round(19+3.5*Math.sin(i/3.35+pull)-Math.max(0,9-i));
        stroke(u,v,x,y,width,color);
        u=x;
        v=y;
      }
      disc(color,u+1,v,width/2-1);
    }
    turn(wool,0,0,-.34*pull*180/Math.PI,dx,0,true);
    return canvas;
  };
})();
return yarnball_iso;
},
function(){
const threadspool_iso = (() => {
  // 糸巻き　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", O: "#cd702f", H: "#7e3823", q: "#363047",
    Z: "#008690", X: "#2acebd", T: "#ec9345", F: "#fff1c0",
    I: "#ffd588", J: "#ab4e27", z: "#91ffdb", Q: "#0c4159"
  };
  const spool = { x: -23, y: -33, rows: [
    "................KKKKKKKKKKKKKKK................",
    "............KKKKqqqqqqqqqqqqqqqKKKK............",
    ".........KKKqqqqIIITTTTTTTTTIIIqqqqKKK.........",
    ".......KKqqqITTTTIIIIIIIIIIITTTTTTIqqqKK.......",
    ".....KKqqITTIIIIIIIIIIIIIIIIIIIIITTTTIqqKK.....",
    "....KqqTTIIIFFIIIIIIIIIIIIIIIIIIIIIITTJTqqK....",
    "...KqITIIFFFIIIIIITTTOOOOOTTTTTIIIIIJJTTTIqK...",
    "..KqTTIFFIIIIIITTTOOHHHHHHHOOTTTTTJJIIITTTTqK..",
    ".KqTTFFIIIIIITTTOOHHHHHHHHHHHOOTJJTTIIIITTTTqK.",
    "KqITFIIIIIIITTTOOHHHHqqqqqHHHHOOTTTTTIIIITTTIqK",
    "KqTTIIIIIIITTTTOOHqqqqqqqqqqqHOOTTTTTTIIITTTTqK",
    "KqTTIIIIIIITTTTOOHqqqqqqqqqqqHOOTTTTTTIIITTTTqK",
    "KqTTTIIIIIITTTTTOOqqqqqqqqqqqOFTTTTTTTIITTTTTqK",
    "KqTTTTIFIIIITTTTTFFOHqqqqqHOFFTTTTTTTIITTTTTTqK",
    "KqOTTTTIFFIIITTTTTTFFFFFFFFFTTTTTTTTIITTTTTTHqK",
    "KqOOTTTTTIFFIIITTTTTTTTTTTTTTTTTTTIITTTTTTTHHqK",
    "KqOOOTTTTTTTFFFFIITTTTTTTTTTTTTIITTTTTTTTTHHHqK",
    "KqJOOTTTTTTTTTTTFFFFIIIIIIIITTTTTTTTTTTTJJHHHqK",
    "KqJJOTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJHHHqK",
    ".KqJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJJJHHqK.",
    "..KqJJOHHTTTTTTTTTTTTTTTTTTTTTTOOOOOOHHJHHHqK..",
    "...KqJOOOHHTTTTTTTTTTTTTTTTTTTOOOOOHHJHHHHqK...",
    "....KqqOOOOHHHTTTTTTTTTTTTTTTTOOHHHJJHHHqqK....",
    ".....KZqqOOOOOHHHHHHHHHHHHHHHHHHJJJJJHqqQK.....",
    ".....KZZZqqqOOOOOOOOOOOOOOOOOOJJJJJqqqZQQK.....",
    ".....KXZZXZZqqqqOOOOOOOOOOOOOOJqqqqZZZQQZK.....",
    ".....KZZZZZZZXXzqqqqqqqqqqqqqqqZZZZZZQQZQK.....",
    ".....KXZZZZZZZZzzzZZZZZZZZZZZZZZZZQZZQZQQK.....",
    "......KZZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQK......",
    "......KZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZK......",
    "......KZZZZZZZZzzzZZZZZZZZZZZZZZZZQZZQZQK......",
    ".....KZXZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQZQK.....",
    ".....KXZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZQK.....",
    ".....KXZZZZZZZZzzzZZZZZZZZZZZZZZZZZZZZZQQK.....",
    ".....KZZZZZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQQK.....",
    ".....KZZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZQK.....",
    ".....KZZZZZZZZZzzzzZZZZZZZZZZZZZZZZZZQZQQK.....",
    ".....KXZZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQZK.....",
    ".....KZZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZQK.....",
    ".....KZZZZZZZZZzzzzZZZZZZZZZZZZZZZQZZQZQQK.....",
    ".....KXZZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQZK.....",
    ".....KZZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZQK.....",
    ".....KXZZZZZZZZzzzZZZZZZZZZZZZZZZZQZZQZQQK.....",
    "......KZZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQK......",
    ".....KKZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZKK.....",
    "....KIZZZZZZZZZzzzZZZZZZZZZZZZZZZZQZZQZQQIK....",
    "...KIIZXZXZZZzzZZZZXXXXXXXZZZZXXXQZZZZQZQIIK...",
    "..KIIIZZZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQZQIIIK..",
    "..KIIJJZZZZZZZZzzzZZZZZZZZZZZZZZZZZZZZZQJJIIK..",
    ".KIIIJJZZZZZZzzZZZZXXXXXXXZZZZXXXQZZZZQQJJIIIK.",
    ".KTTIJJJZZZZZXXzzzzZZZZZZZZXXXZZZZZZZQQJJJITTK.",
    ".KTTIIJJJZZZZZZzzzzZZZZZZZZZZZZZZZZZZQJJJIITTK.",
    ".KOTIIIJJJJZZzzZZZZXXXXXXXZZZZXXXQZZJJJJIIITHK.",
    ".KOTTIIIJJJJJXXzzzzZZZZZZZZXXXZZZZJJJJJIIITTHK.",
    ".KJOTTIIIIJJJJJJJzzZZZZZZZZZZZJJJJJJJIIIITTHHK.",
    ".KJOOTTTIIIIJJJJJJJJJJJJJJJJJJJJJJJIIIITTTHHHK.",
    "..KJOITTTTIIIIIIJJJJJJJJJJJJJJJIIIIIITTTJJHHK..",
    "..KJJTIITTTTTIIIIIIIIIIIIIIIIIIIIITTTTJJJJHHK..",
    "...KJJOTIIITTTTTTTIIIIIIIIIIITTTTTTOOJJJHHHK...",
    "....KJOOOTTIIITTTTTTTTTTTTTTTTTOOOOOOJHHHHK....",
    ".....KKOOOOOTTTTTTTTTTTTTTTTTTOOOOOJJHHHKK.....",
    ".......KKOOOOOOOTTTTTTTTTTTTTTOJJJJJJHKK.......",
    ".........KKKOOOOOOOOOOOOOOOOOOJJJJJKKK.........",
    "............KKKKOOOOOOOOOOOOOOJKKKK............",
    "................KKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 41, 1, 1);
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
    paint(spool);
    const unwind=pulse(t,3,22,31,51);
    for(let i=0;i<3;i++){
      const x=((i*13+Math.round(11*unwind))%36)-18;
      const y=-11-Math.round(x*x/65);
      line(i===1?"I":"J",x,y,x+1,y);
    }
    const y=4-Math.round(10*unwind);
    for(const [w,color] of [[4,"Q"],[2,"X"],[1,"z"]]){
      stroke(-14,y+6,15,y,w,color);
      stroke(15,y,21,y+1,w,color);
      stroke(21,y+1,26,y+5,w,color);
      stroke(26,y+5,26,15+Math.round(unwind*9),w,color);
    }
    return canvas;
  };
})();
return threadspool_iso;
},
function(){
const thimble_iso = (() => {
  // 指ぬき　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const silver = { x: -26, y: -31, rows: [
    "....................KKKKKKKKKKKKK....................",
    ".................KKKCCCCCCCCCCCCCKKK.................",
    "...............KKCCCCCCCCCCCCCCCCCCCKK...............",
    ".............KKCCCCCWWWWWWCCCCCCCCCCCCKK.............",
    "............KCCCWWWWWWWWWWCCCCCCCCCCCCCCK............",
    "...........KCCWWWWWWWWWWWCCCCCCCCCCCCCACCK...........",
    "..........KCCWWWWWWWWWWCCCCCCCCCCCCCCCCACCK..........",
    ".........KCCCWWWWWWCCCCCCCCCCCCCCCCCCCCCACCK.........",
    ".........KCCCCCCSSSCCCSSSCCCSSSCCCSSSCCCAACK.........",
    ".........KCCCCCSSSSSCSSSSSCSSSSSCSSSSSCCAACK.........",
    ".........KCCCCCCWWWCCCWWWCCCWWWCCCWWWCCAAACK.........",
    ".........KCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAACCK.........",
    "........KSCCCCCCCCCCCCCCCCCCCCCCCCCCCAAACCCDK........",
    "........KSSCCWWCACCCCCCCCCCCCCCCCCAAAAACCCBDK........",
    "........KSAACCCWWCAAAACCCCCCCAAAAAAAACCCABBDK........",
    "........KSABDBCCCWWWWWAAAAAAAAAAACCCCCABDBBDK........",
    "........KSABBBCCCCCCCCWWWWWCCCCCCCCCAAABBBBDK........",
    "........KSABSBACCCCCCCCCCCCCCCCCCAAASSABSBBDK........",
    ".......KSSAWWWABDBCWCCCCCCCCAAAAASSBDBACCCBDDK.......",
    ".......KSSAAAAABBBWABDBAAAAAAABDBASBBBAASBBBDK.......",
    ".......KSSAAAAABSBWABBBAABDBAABBBASBSBAASBDBDK.......",
    ".......KSAAAAAAWWWWABSBAABBBAABSBASCCCAASBBBDK.......",
    ".......KSAAABDBCCCWAWWWAABSBAACCCASSSSAASBSBDK.......",
    ".......KSAAABBBCCCWAAAAAAWWWAAAAAASSSSBDBCCCDK.......",
    ".......KSAAABSBCBDBAAAAAAAAAAAAAAASSSSBBBBBBDK.......",
    "......KSSAAAWWWCBBBAAABDBAAAAAAAABDBSSBSBBBBBDK......",
    "......KSSAAAAACCBSBAAABBBAABDBAAABBBSSCCCBBBBDK......",
    "......KSAABDBACCWWWAAABSBAABBBAAABSBSSSABDBBBDK......",
    "......KSAABBBACCCCWAAAWWWAABSBAAACCCSSSABBBBBDK......",
    "......KSAABSBACCCCWAAAAAAAACCCAAAASSSSSABSBBBDK......",
    "......KSAAWWWABDBCWAAAAAAAAAAAAAAASSBDBACCCBBDK......",
    ".....KSSAAAAAABBBCWBDBAAAAAAAAABDBSSBBBAASBBBDDK.....",
    ".....KSSAAAAAABSBWWBBBAAABDBAAABBBSSBSBAASBBDBDK.....",
    ".....KSSAAAAAAWWWWWBSBAAABBBAAABSBSSCCCAASBBBBDK.....",
    ".....KSAAAABDBCCCWWWWWAAABSBAAACCCSSSSSAAABBSBDK.....",
    ".....KSAAAABBBCCCWAAAAAAAWWWAAAAAAASSSSBDBSCCCDK.....",
    ".....KSAAAABSBCBDBAAAAAAAAAAAAAAAAASSSSBBBSBBBDK.....",
    "....KSSAAAAWWWCBBBAAABDBAAAABDBAAABDBSSBSBSBBBDDK....",
    "....KSSAAAAAACCBSBAAABBBAAAABBBAAABBBSSCCCSBBBBDK....",
    "....KSSABDBAACCWWWAAABSBAAAABSBAAABSBSSSAABDBBBDK....",
    "....KSAABBBAACCCCWAAAWWWAAAACCCAAACCCSSSAABBBBBDK....",
    "...KCSAABSBAACCCCWAAAAAAAAAAAAAAAAASSSSSAABSBBBDAK...",
    "..KCWSAAWWWAABDBCWAAAAAAAAAAAAAAAAASSBDBAACCCBBDAAK..",
    ".KCWSSAAAAAAABBBCWBDBAAAAAAAAAAABDBSSBBBAAASBBBDDAAK.",
    "KACWSSAAAAAACBSBCWBBBAAAABDBAAAABBBSSBSBAAASBDBBDAASK",
    "KAWWSSAAAAAACWWWCWBSBAAAABBBAAAABSBSSCCCAAASBBBDDAASK",
    "KAWWASBBABDBCCCCWWWWWAAAABSBAAAACCCSSSSSAAASBDDDBAABK",
    "KAWWABBSABBBCCCCWWAAAAAAAWWWAAAAAAASSSSSBDBSCCDDSAABK",
    "KSCWCSSSSBSBCCCBDBAAAAAAAAAAAAAAAAABDBSSBBBSDDDDSASDK",
    "KSAWWCSSSWWWCCCBBBAAABDBAAAABDBAAAABBBSSBSBSDDDSASBBK",
    "KSSAWWCASSSSAAABSBAAABBBAAAABBBAAAABSBSSCCCSDBSASBBDK",
    "KSSSAWWCCSSSAAAWWWAAABSBAAAABSBAASSCCCSSBSSBCCASBBDDK",
    "KBSSSSAWWCCASAAAAAAAAWWWAASSCCCSSSSSSSSSBSCCASSBBDDDK",
    ".KBSSSSSAWWCCCASSBAAAAAAAASSSSSSSSSDBBSCCCASSBDBDDDK.",
    "..KBSSSSBSAWWWCCCAAAASSSSSSSSSSSCCCCCCCASSBBDBBDDDK..",
    "...KBBSSSSSBSSWWWWWWWAAAAACCCCCCAAAASSSBBDBBBDDDDK...",
    "....KBBBSSSSSSBBSSSSSSAAAAASSSSSSSBBBDDBBBBBBDDDK....",
    ".....KBBBBBSSSSSSSSDBBBBBBBBBBDDDDBBBBBBBBDDDDDK.....",
    "......KKBBBBBBSBBBBSSSSSSBBBBBBBBBBBBBBDDDDDDKK......",
    "........KKKBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDKKK........",
    "...........KKKBBBBBBBBBBBBBBBBBBBBDDDDDKKK...........",
    "..............KKKKKBBBBBBDDDDDDDDDKKKKK..............",
    "...................KKKKKKKKKKKKKKK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const t = frame % 60;
    const a=pulse(t,7,20,24,37)-.4*pulse(t,37,41,43,49);
    turn(silver,0,23,-.083*a*180/Math.PI,0,-Math.round(Math.abs(a)),true);
    if(t>12&&t<43){
      const i=Math.floor((t-13)/5);
      const x=((t-13)%5)*6-12;
      shine(x,i*6-14,1);
    }
    return canvas;
  };
})();
return thimble_iso;
},
function(){
const zipper_iso = (() => {
  // ファスナー　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", q: "#363047",
    b: "#1552af", a: "#15295e", c: "#148cef"
  };
  const slider = { x: -12, y: -7, rows: [
    "....KKKKKKKKKKKKKKKKK....",
    "...KDSSSSKSDDDSKSSSSDK...",
    "..KDSSWWKCDSSSDSKBBSSDK..",
    ".KDSWWBKSDWWWSSDSKBBSSDK.",
    "KDSWBBBKSDWWWSSDSKBBBSSDK",
    "KDSWBBDKSDWWWSSDSKDBBBADK",
    "KDWBBBKKKDSCSSSDSKDBBBADK",
    "KDWBBKAAADSCSSSDKKDBBBADK",
    "KDSBKAACADSCSSSDAKKBBBADK",
    "KDSKAACCCDSCSSSDAASKBBADK",
    "KDSKACWCCDSCSSSDASSSKSADK",
    "KDDKACWCCCDSSSDAASSSAKADK",
    "KDDKACWCCCDDDDDAASSSABKDK",
    ".KKACWCDDqqqqqqDASSSABKK.",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACWCDqqqqqqqDSSSABKK..",
    ".KKACCCCDBBBBBBDSSSABKK..",
    "KKACCCCCDDDDDDDASSSABKK..",
    "KKAACCCCDDDDDAASSSABKK...",
    "KKAAAWWWCAAAAAACSSABKK...",
    ".KKAAAAWWWWWACCASSABKK...",
    ".KKBAAAAAAAAAAAASAABKK...",
    "..KKBBBAAAAAAAAAAABBKK...",
    "...KKBBBBBBBBBBBABBBKK...",
    "....KKKBBBBBBBBBBBBKK....",
    ".....KKKKKKKKKKBBBKK.....",
    ".......KKKKKKKKKKKK......",
    "...............KK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 38, 1, 1);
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
    const t = frame % 60;
    const closed=pulse(t,2,22,29,52);
    const latch=6-Math.round(23*closed);
    const tape="DDBDaabbbccbaaK";
    for(let y=-30;y<=32;y++){
      const gap=Math.round(Math.max(0,latch-y)*.44);
      for(const side of [-1,1]){
        for(let i=0;i<tape.length;i++){
          const trim=y===-30||y===32||(!i&&gap);
          const c=trim?"K":i===9&&(y+30)%5<2?"b":tape[i];
          dot(side*(gap+i),y,c);
        }
      }
      if(y<=-29||y>=31)continue;
      const k=(y+30)%6;
      if(k===2||k===5)continue;
      for(const side of [-1,1]){
        const tooth=side===(k<3?-1:1);
        const x=side*gap;
        const outer=x+side*5;
        const end=tooth?x-side:x+side*2;
        line(k%3?tooth?"S":"B":tooth?"C":"A",outer,y,end,y);
        dot(outer,y,k%3?"B":"S");
        if(tooth)dot(end,y,k%3?"A":"W");
      }
    }
    paint(slider,0,latch);
    return canvas;
  };
})();
return zipper_iso;
},
function(){
const sewbutton_iso = (() => {
  // ボタン　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#241628", W: "#fffefa", R: "#fd3048", E: "#c91138",
    M: "#7d1635", P: "#ff8383", q: "#37142d", m: "#571e33",
    p: "#ffb5aa"
  };
  const button = { x: -29, y: -23, rows: [
    "......................KKKKKKKKKKKKKKK......................",
    "..................KKKKRRRPPPPPPRRRRRRKKKK..................",
    "...............KKKRPPPPPPPPPPPPPPPPPPRRRRKKK...............",
    ".............KKPPPPPPRRPPPPPPPPPPPRPPPPPRRRPKK.............",
    "............KRPPPRRPPPPRRRRRRRRRRRPPPPPPPPRRREK............",
    "..........KKPPPWWWPRRRRRRRRRRRRRRRRRRRPPPPPPRRRKK..........",
    ".........KPPPWWWWWRRRRRRRRPPPPPPPPPPRRRRRRRPPPRREK.........",
    ".......KKPPWWWWWWRRRRPPPRRRRMMMRRRRRPPPPRRRRPPPRREKK.......",
    "......KPPPWWWWWRRRPPRMMMMEEEEEEEEEMMMMRRPPPPRRPPPREPK......",
    ".....KPPWWWWWWRRPPMMEEEEEEEEEEEEEEEEEEEMMRRPPPPPPPREPK.....",
    "....KPPWWWWWRRPPMMEEEEEEEEEEEEEEEEEEEEEEEMMRRPPPPPPREPK....",
    "....KPPWWWRRRPREEEEEEERRRRRRRRRRRRRRREEEEEEEERPPPPPRREK....",
    "...KPPRPRRRPPMEEEEERRRRRRRRRRRRRRRRRRRRREEEEEMRRPPPPRREK...",
    "..KRPRWRRRPREEEEERRMMMMMRRRRRRRRRRRMMMMMRREEEEEERPPPPREEK..",
    "..KPWWWRRPREEEERRMMmmmmmMMRRRRRRRMMmmmmmMMRREEEEERPPPRREK..",
    ".KRPWWWRRPEEEERRRMmmmmmmmMRRRRRRRMmmmmmmmMRRREEEEERPPPREEK.",
    ".KPPWWWRPEEERRRRMmmKKKKKmmMRRRRRMmmKKKKKmmMRRRREEERPPPRREK.",
    ".KPRWRRPREERRRRRMqK.....KqMRRRRRMqK.....KqMRRRRREEERPPPREK.",
    "KRPRRRRPEEERRRRRMqK.....KqMRRRRRMqK.....KqMRRRRREEERRPPREMK",
    "KRPRRRRPEERRRRRRPMK.....KMPRRRRRPMK.....KMPRRRRRREEERPPREEK",
    "KRPRRRPRERRRRRRRPMMKKKKKMMPRRRRRPMMKKKKKMMPRRRRRRREERPPRREK",
    "KRPRRRPRERRRRRRRRPPMMMMMPPRRRRRRRPPMMMMMPPRRRRRRRREERPPRREK",
    "KRPRRRPRERRRRRRRRRRPPPPPRRRRRRRRRRRPPPPPRRRRRRRRRREMRRPRREK",
    "KRPRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMRRPREEK",
    "KRPRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERRRREMK",
    "KRPRRRPRRRRRRRRRRRRMMMMMRRRRRRRRRRRMMMMMRRRRRRRRRRRERRRREMK",
    "KRPPRRRPRRRRRRRRRMMmmmmmMMRRRRRRRMMmmmmmMMRRRRRRRRRERRRREMK",
    "KRRPRRRPRRRRRRRRRMmmmmmmmMRRRRRRRMmmmmmmmMRRRRRRRRERRRREEEK",
    "KRRPPRRPRRRRRRRRMmmKKKKKmmMRRRRRMmmKKKKKmmMRRRRRRRERRRREMEK",
    "KERRPRRRPRRRRRRRMqK.....KqMRRRRRMqK.....KqMRRRRRRERRRREEMEK",
    "KMRRPPRRPPRRRRRRMqK.....KqMRRRRRMqK.....KqMRRRRREERRRREMEMK",
    "KMRRRPPRRPPRRRRRPMK.....KMPRRRRRPMK.....KMPRRRRPERRRREEEEMK",
    ".KERRRPPRRPPRRRRPMMKKKKKMMPRRRRRPMMKKKKKMMPRRPPERRRREEMEEK.",
    ".KMRRRRPPPPPPRPPRPPMMMMMPPRRRRRRRPPMMMMMPPRRPpRRRRREEMEEMK.",
    ".KMERRRRPPPPPPREPPRPPPPPRRRRRRRRRRRPPPPPRRPppRRRRREEMEEEMK.",
    "..KMERRRRPPPPPPPREPPRRRRRRRRRRRRRRRRRRRppppRRRRRRERMEEEMK..",
    "..KMMRRRRRRPPPPPPRRRPPPPPRRRRRRRRPPPpppEERRRRRRRERMEEEMMK..",
    "...KMERRRERRRPPPPPPPRRREEPPPPPPPPEEEEERRRRRRRRERRMEEEEMK...",
    "....KMERRREERRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRERMEEEEEMK....",
    "....KMMEEREEEERRRPPPPPPPPPPPRRRRRRRRRRRRRRRERRMEEEEEMMK....",
    ".....KMMMEEEEEEERRRRRPPPPPPPPPPRRRRRRRRRRRRRMEEEEEMMMK.....",
    "......KMMMEEEEEEEEERRRRRRRRRRRRRRRRRRRRREMEEEEEEEMMMK......",
    ".......KKMMEEEEEEEEEEEEEEEERRRRRRRRREEMEEEEEEEEEMMKK.......",
    ".........KMMMEEEEEEEEEEEEEEEEEEEMMEEEEEEEEEEEEMMMK.........",
    "..........KKMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMKK..........",
    "............KMMMMMEEEEEEEEEEEEEEEEEEEEEEEMMMMMK............",
    ".............KKMMMMMMMEEEEEEEEEEEEEEEMMMMMMMKK.............",
    "...............KKKMMMMMMMMMMMMMMMMMMMMMMMKKK...............",
    "..................KKKKMMMMMMMMMMMMMMMKKKK..................",
    "......................KKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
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
    const rock=pulse(t,4,15,18,32)-.46*pulse(t,31,36,38,46);
    turn(button,0,20,rock*.16*180/Math.PI,-Math.round(2*rock),-Math.round(1.3*Math.abs(rock)),true);
    if(t>=8&&t<26){
      const a=3.35+(t-8)/12;
      const x=Math.round(26*Math.cos(a)+rock),y=Math.round(19*Math.sin(a)-2);
      shine(x,y,t<12||t>22?1:2);
    }
    return canvas;
  };
})();
return sewbutton_iso;
},
function(){
const safetypin_iso = (() => {
  // 安全ピン　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const wire = { x: -27, y: -25, rows: [
    "..................................KKK..",
    ".................................KAAAK.",
    "................................KAWAABK",
    "...............................KAWAAABK",
    "..............................KAWAAABBK",
    ".............................KAWAAABBK.",
    "............................KAWAAABBK..",
    "...........................KAWAAABBK...",
    "..........................KAWAAABBK....",
    ".........................KAWAAABBK.....",
    "........................KAWAAABBK......",
    ".......................KAWAAABBK.......",
    "......................KAWAAABBK........",
    ".....................KAWAAABBK.........",
    "....................KBWAAABBK..........",
    "....................KWAAABBK...........",
    "...................KWAAAABK............",
    "..................KWAAAABBK............",
    ".................KWAAAABBK.............",
    "................KWAAAABBK..............",
    "...............KWAAAABBK...............",
    "..............KWAAAABBK................",
    ".............KWAAAABBK.................",
    "............KWAAAABBK..................",
    "...........KWAAAABBK...................",
    "..........KWAAAABBK....................",
    ".........KWAAAABBK.....................",
    "........KWAAAABBK......................",
    ".......KWAAAABBK.......................",
    "......KBWAAABBK........................",
    "......KWAAABBK.........................",
    ".....KWAAAABK..........................",
    "....KWAAAABBKKK........................",
    "...KBWAAACCCAAAKK......................",
    "...KWACCCCCCCCCAAKK....................",
    "..KWACCWWWWWWWCCAASK...................",
    ".KBACWWWWWWWWWWWCAAK...................",
    ".KBCWWWWCAABSACCCCASK..................",
    ".KACWWWCSBBKBBBACCCASK.................",
    ".KCWWWCSKKK.KKKBACCASK.................",
    ".KCWWWSK.......KBCCASK.................",
    "KAWWWCK.........KACASBK................",
    "KACWWCK.........KACASBK................",
    "KACWWCK.........KACASBK................",
    "KSACWCK.........KACASBK................",
    ".KACWWAK.......KSAASBK.................",
    ".KAACCCAKKK.KKKSAAASBK.................",
    ".KSACCCCASSKBSAAAASBBK.................",
    "..KSACCCCCCAAACAASBBK..................",
    "...KSSACCCCCAAAASBBK...................",
    "...KSSSSAACCCSSSBBBK...................",
    "....KKSSSSSSSBBBBKK....................",
    "......KKSBBBBBBKK......................",
    "........KKKKKKK........................"
  ] };
  const hood = { x: 0, y: -29, rows: [
    ".............KKKKKK..........",
    "...........KKDDDDDDK.........",
    ".........KKDCCCCCCDDK........",
    "........KDBCCCCCCCCDDKK......",
    ".......KDBCCCWWWWWCCDDDK.....",
    "......KDBCCCWCCCCCWCCDDDK....",
    ".....KDBCCCWCCCCCCCWCCBDDK...",
    "....KDCCCWWCCCCCCCCCWCCBDDK..",
    "....KCCCWCCCCCCCCCCCCCCCBDK..",
    "...KCCCWCCCCAAAACCCCCCCCBBDK.",
    "..KCCCWCCCCABDBBACCCCCCCCBDK.",
    ".KCCCCCCCCABDDDBBACCCCCCCBDDK",
    "KDDCCCCCCABDDKDDBBACCCCCCCBDK",
    ".KDDCCCCADDDK.KDDBBCCCCACCBDK",
    "..KDDBCADDDK...KKDBBCAACCBBDK",
    "...KDDBDDDK......KDAACCCSBBK.",
    "....KKDDDK......KDABBCCSSBDK.",
    "......KDK.......KDASSSSSSDDK.",
    ".......K.......KDASSSSSSDDK..",
    "..............KDASSSSSSSDK...",
    ".............KDDAWSSSSSDK....",
    ".............KDAWSSSSSDK.....",
    "............KDASWSSSSDK......",
    "...........KDASWSSSSDK.......",
    "..........KDDAWSSSSDDK.......",
    "..........KDASSSSSBDK........",
    ".........KDDSSSSSBDK.........",
    "..........KDDBSSBDK..........",
    "...........KDDDBDK...........",
    "............KDDDK............",
    ".............KDK.............",
    "..............K.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 39, 1, 1);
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
    const t = frame % 54;
    const open=pulse(t,5,19,25,35);
    const pressure=pulse(t,3,6,8,12)+pulse(t,34,36,37,40);
    paint(wire);
    const angle=.34*open-.05*pressure;
    const dx=39*Math.cos(angle)+35*Math.sin(angle);
    const dy=39*Math.sin(angle)-35*Math.cos(angle);
    for(const rim of [true,false]){
      for(let x=-18;x<=34;x++)for(let y=-18;y<=26;y++){
        const k=((x+15)*dx+(y-22)*dy)/(dx*dx+dy*dy);
        const d=((y-22)*dx-(x+15)*dy)/Math.hypot(dx,dy);
        if(k<0||k>1||Math.abs(d)>Math.min(2.46,.58+(1-k)*5.6))continue;
        if(rim)disc("K",x,y,1);
        else dot(x,y,d<-.4?"W":d<.5?"C":d<1.5?"S":"B");
      }
    }
    paint(hood);
    return canvas;
  };
})();
return safetypin_iso;
},
function(){
const binderclip_iso = (() => {
  // ダブルクリップ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#302d45", B: "#454761", S: "#7587aa",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", q: "#211a33"
  };
  const back = { x: -17, y: -36, rows: [
    "................KKKKKKKKKKKKK................",
    "..............KKDDDDDDDDDDDDDKK..............",
    "............KKDDBBBBBBBBBBBBBDDKK............",
    "...........KDDBBAAAAAAASSSSSSBBDDK...........",
    "..........KDBBAABBBBBBBBBBBBBSSBBDK..........",
    ".........KDBAABBDDDDDDDDDDDDDBBSSBDK.........",
    ".........KDBABDDKKKKKKKKKKKKKDDBBSBDK........",
    "........KDBABDKK.............KKDBABDK........",
    "........KDBABDK................KDBABDK.......",
    ".......KDBABDK.................KDBABDK.......",
    ".......KDBABDK.................KDBABDK.......",
    ".......KDBABDK.................KDBABDK.......",
    ".......KDBABDK.................KDBABDK.......",
    ".......KDBSBDK.................KDBABDK.......",
    ".......KDBSBDK.................KDBSBDK.......",
    "........KDBSBDK...............KDBSBDK........",
    "........KDBSBDK...............KDBSBDK........",
    ".........KDBSBDK.............KDBSBDK.........",
    ".........KDBSBDK.............KDBSBDK.........",
    "..........KDBSBDK...........KDBSBDK..........",
    "..........KDBSBDK...........KDBSBDK..........",
    "...........KDBSBDK.........KDBSBDK...........",
    "...........KDBSBDK.........KDBSBDK...........",
    "...........KDBABDK.........KDBSBDK...........",
    "...........KDBABDK.........KDBSBDK...........",
    "...........KDBABDK.........KDBSBDK...........",
    "...........KDBABDK.........KDBSBDK...........",
    "...........KDBABDK.........KDBSBDK...........",
    "...........KDBSBDK.........KDBSBDK...........",
    "..........KDBSBDK...........KDBSBDK..........",
    "...KKKKKKKKDBSBDK...........KDBSBDKKKKKKKK...",
    "..KDDDDDDDDBSBDK.............KDBSBDDDDDDDDK..",
    ".KDBBBBBBBBSSBDK.............KDBSSBBBBBBBBDK.",
    "KDBSSSSSSSSBBDK...............KDBBSSSSSSSSBDK",
    ".KDBBBBBBBBDDK.................KDDBBBBBBBBDK.",
    "..KDDDDDDDDKK...................KKDDDDDDDDK..",
    "...KKKKKKKK.......................KKKKKKKK..."
  ] };
  const front = { x: -21, y: -32, rows: [
    "...............BBBBBBBBBBBBB...............",
    ".............BBAAAAAAAAAAAAABB.............",
    "...........BBAAWWWWWWWCCCCCCAABB...........",
    "..........BAAWWAAAAAAAAAAAAACCAAB..........",
    ".........BAWWAABBBBBBBBBBBBBAACCAB.........",
    ".........BAWABB.............BBAACAB........",
    "........BAWAB.................BAWAB........",
    "........BAWAB..................BAWAB.......",
    ".......BAWAB...................BAWAB.......",
    ".......BAWAB...................BAWAB.......",
    ".......BAWAB...................BAWAB.......",
    ".......BAWAB...................BAWAB.......",
    ".......BACAB...................BAWAB.......",
    ".......BACAB...................BACAB.......",
    "........BACAB.................BACAB........",
    "........BACAB.................BACAB........",
    ".........BACAB...............BACAB.........",
    ".........BACAB...............BACAB.........",
    "..........BACAB.............BACAB..........",
    "..........BACAB.............BACAB..........",
    "...........BACAB...........BACAB...........",
    "...........BACAB...........BACAB...........",
    "...........BAWAB...........BACAB...........",
    "...........BAWAB...........BACAB...........",
    "...........BAWAB...........BACAB...........",
    "...........BAWAB...........BACAB...........",
    "...........BAWAB...........BACAB...........",
    "...........BACAB...........BACAB...........",
    "..........BACAB.............BACAB..........",
    "..........BACAB.............BACAB..........",
    "..BBBBBBBBACAB...............BACABBBBBBBB..",
    ".BAAAAAAAACCAB...............BACCAAAAAAAAB.",
    "BACCCCCCCCAAB.................BAACCCCCCCCAB",
    ".BAAAAAAAABB...................BBAAAAAAAAB.",
    "..BBBBBBBB.......................BBBBBBBB.."
  ] };
  const clip = { x: -28, y: -8, rows: [
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK...",
    "...KqqqqqqqqqBBBBBBBBBBBBBBBBBBBBBBBBBBqqqqqqqqqBBBBBBDKK.",
    "..KqDDDDDDDDDqBBBBBBBBBBBBBBBBBBBBBBBBqDDDDDDDDDqBBBBDDqqK",
    ".KqDBBBBBBBBDDqBBBBBBBBBBBBBBBBBBBBBBqDBBBBBBBBDDqBBDqqqqK",
    "KqDSSSSSSSSSSqDqBBBBBBBBBBBBBBBBBBBBqDqSSSSSSSSSDDqqqqqqqK",
    "KqBBSSSSSSSBqqqqBBBBBBBBBBBBBBBBBBBBqqqqSSSSSSBBBDqqqqqqqK",
    "KqBBBBBBBBBBqqqqBBBBBBBBBBBBBBBBBBBBqqqqBBBBBBBBBDqqqqqqqK",
    "KqBBBBBBBBBBqqqqBBBBBBBBBBBBBBBBBBBBqqqqBBBBBBBBBDqqqqqqqK",
    "KqDBBBBBBBBBqqqqBBBBBBDDDDDDDDDDDDDDqqqqBBBBBBBBDDqqqqqqDK",
    "KqDDDDDDDDDDqqqqBBBBBBDDDDDDDDDDDDDDqqqqDDDDDDDDDDqqqqqqDK",
    ".KqDDDDDDDDDDqqBBBBBBBBDDDDDDDDDDDDDDqqDDDDDDDDDDqqqqqqqDK",
    "..KqDDDDDDDDDqSSSSSSSSSSSSSSSSSSSSSSSSqDDDDDDDDDqSqqqqqqDK",
    "..KBqqqqqqqqqBBBBBBBBBBBBBBBBBBBBBBBBBBqqqqqqqqqBqqqqqqqDK",
    "...KBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    "...KBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    "...KBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    "...KBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    "....KBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    "....KBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDDqqqqqqqqK.",
    "....KBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDqqqqqqqDK.",
    "....KBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDqqqqqqqDK.",
    "....KDBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDDqqqqqqqDK.",
    ".....KBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDqqqqqqqDK.",
    ".....KBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDDDqqqqqqqK..",
    ".....KBBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDqqqqqqqqK..",
    ".....KDBBBBBBBBBBBBBBBBBBBBBBDDDDDDDDDDDDDDDDDDqqqqqqqK...",
    ".....KDBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSqqqqqqK....",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqK.....",
    "......KDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDqqDK......",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDqDK.......",
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK........"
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
    const t = frame % 60;
    const fold=Math.PI*pulse(t,5,21,33,51);
    paint(back);
    paint(clip);
    const h=Math.cos(fold);
    for(const rim of [true,false])each(front,(x,y,c)=>{
      const u=x-Math.round(Math.max(0,-y/9)*Math.sin(fold));
      const v=Math.round(y*h*(h<0?.82:1));
      if(rim)disc("K",u,v,Math.abs(h)<.18?2:1);
      else dot(u,v,c);
      if(Math.abs(h)<.18&&c==="C")line("C",u,v,u,v+1);
    });
    if(Math.abs(h)<.18){
      const v=-Math.round(h*30);
      line("A",-15,v,9,v);
      line("W",-11,v,-4,v);
    }
    return canvas;
  };
})();
return binderclip_iso;
},
function(){
const painttube_iso = (() => {
  // 絵の具チューブ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#1552af",
    a: "#15295e", c: "#148cef", d: "#4dcfff", n: "#a6f2ff"
  };
  const tube = { x: -32, y: -24, rows: [
    ".................................................KKKK....",
    "...............................................KKBAAAK...",
    "....................................KKKKKKK...KBBACAAAK..",
    "..................................KKSSWWWCCKKKBBACAAAAAK.",
    ".................................KDSSSWWWWWCCBBACAAAAAAAK",
    "................................KDSSSSWWWWWWBBACAAAAAAAAK",
    "................................KDSSSSCWWWWBBACAAAAAAAAAK",
    "...............................KDDSSSSCWWWBBACAAAAAAAAABK",
    "..............................KKADSSSSSCWWBACAAAAAAAAABK.",
    ".............................KaAADDSSSSCCBAAAAAAAAAAABBK.",
    "............................KcaACDDSSSSSCBAAAAAAAAAABBK..",
    "...........................KccaCCDDDSSSSCBAAAAAAAAABBK...",
    "..........................KccccaCCDDSSSSSCBAAAAAAABBK....",
    "........................KKcccccaCWWDDSSSSSBBAAAAABBCCK...",
    ".......................KccccccccaWWDDSSSSSSBBAAABBCCCK...",
    "......................KccccccccnaWWWDDSSSSSSCBBBCCCCCK...",
    ".....................KccccccccdnnaWCCDDSSSSSSSCCCCCCCK...",
    "...................KKccccccccdnnnaCCCCDDSSSSSSSSCCCCCK...",
    "..................KcccccccccdnnnncaCCCADDSSSSSSSSSSSSK...",
    ".................KcccccccccnnnnncccaCAAADDDSSSSSSSSSSK...",
    "................KccccccccnnnnnccccccaAAAADDDDSSSSSSSK....",
    "...............KccccccccnnnnnccccccccaAAAAADDDDSSSSDK....",
    ".............KKccccccccnnnnnccccccccccaAAAAADDDDDDDK.....",
    "............KaccccccccnnnnnccccccccccccaaAAASSSBDBK......",
    "...........KAacccccccnnnnnccccccccccccbbbaaSSSBBBK.......",
    "..........KAAaccccccnnnnnccccccccccccbbbbbbaaBBBK........",
    "........KKAAACaccccnnnnnccccccccccccbbbbbbaaaaaaK........",
    ".......KAAAACCacccnnnnnccccccccccccbbbbbbaaaaaaK.........",
    "......KAAAACCCCannnnnnccccccccccccbbbbbbbaaaaaK..........",
    ".....KAAAACCCCCanWWnnccccccccccccbbbbbbbaaaaaK...........",
    "....KAAACCCCCCWWWnnnccccccccccccbbbbbbbaaaaaK............",
    "...KAAACCCCCWWWWaancccccccccccccbbbbbbaaaaaK.............",
    "..KDDACCCCWWWWWWWacccccccccccccbbbbbbaaaaaaK.............",
    ".KADWDCCCWCWWWWWWCacccccccccccbbbbbbaaaaaaK..............",
    "KAAADWDBCCWWWWWWCCCacccccccccbbbbbbaaaaaaK...............",
    ".KAAADWDBWWWWWCCCCCCacccccccbbbbbbaaaaaaK................",
    "..KAAADWDBWWWBCCCCCCaacccccbbbbbbbaaaaaK.................",
    "...KACADWDBWCBCCCCCAAAacccbbbbbbbaaaaaaK.................",
    "....KACADWDBBCCCCCAAAAAacbbbbbbbaaaaaaK..................",
    ".....KACADWDBCCCCAAAAAAAaabbbbbaaaaaaK...................",
    "......KACADWDCCCAAAAAAAAAaabbbaaaaaaK....................",
    ".......KACADWDCAAAAAAAAAAAAaaaaaaaaK.....................",
    "........KAAADWDAAAAAAAAAAAASSaaaaaK......................",
    ".........KAAADWDAAAAAAAAAASSSBBaaaK......................",
    "..........KAAADWDAAAAAAAASSSSBBBBK.......................",
    "...........KAAADWDAAAAAASSSSBBBBK........................",
    "............KAAADDDAAAASSSSBBBBK.........................",
    ".............KAAADSDAASSSSBBBBK..........................",
    "..............KAAADSDSSSSBBBBBK..........................",
    "...............KAAADSDSSBBBBBK...........................",
    "................KAAADSDBBBBBK............................",
    ".................KAAADSDBBBK.............................",
    "..................KAAADDDBK..............................",
    "...................KAAADDK...............................",
    "....................KAAAK................................",
    ".....................KAK.................................",
    "......................K.................................."
  ] };
  const lid = { x: 4, y: -30, rows: [
    "............KKKKK..........",
    "...........KWWWWWKK........",
    "..........KWWWWWWCCK.......",
    ".........KWWWCWCCWCCK......",
    "........KWWWWWWWWWCCCK.....",
    ".......KWWWWWCWWWWWCCCK....",
    "......KWWWCWWCWWWWWWCCCK...",
    ".....KWWWCCWWWWWWWWWWCCCK..",
    "....KWWWBCWWWWCWWWWWWWCCAK.",
    "...KWWWBCWWWCWWCWWWWWWWCCK.",
    "..KWWWBCWWWCCWWWCWWWWWWCCAK",
    ".KWWWBCWWWCCWCAWWCWWWWWCCCK",
    "KWWWBCWWWCCWCACCWWCWWWWWCCK",
    "KWWBCWWWCCWCACCCAWWWCCWCCCK",
    "KWCCWWWCCWCACCCAACWWWWWCCCK",
    "KCCWWWCCWCACCCAACCSSWWWWCK.",
    "KCWWCCCWCACCCAACCSSAASBSK..",
    ".KWCCCWCACCCAACCSSAASBSK...",
    ".KCCCWCACCCAACCSSAASBSK....",
    "..KCWCACCCAACCSSAASBSK.....",
    "...KCACCCAACCSSAASBSK......",
    "....KCCCAACCSSAASBSK.......",
    ".....KCAACCSSAASBSK........",
    "......KACCSSAASBSK.........",
    ".......KCSSACSBSK..........",
    "........KKACSBSK...........",
    "..........KKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    const push=pulse(t,5,15,24,35);
    const lift=Math.round(3*pulse(t,10,19,23,36));
    bend(tube,(_,y)=>Math.max(0,1-Math.abs(y)/14)*push*2);
    paint(lid,lift-1,1-lift);
    return canvas;
  };
})();
return painttube_iso;
},
function(){
const postagestamp_iso = (() => {
  // 切手　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", C: "#daefff",
    W: "#ffffff", Y: "#fff18b", c: "#148cef", d: "#4dcfff",
    F: "#ffedca", n: "#a6f2ff"
  };
  const stampPaper = { x: -27, y: -31, rows: [
    "..........KK...........................................",
    ".........KWWK..KKK.....................................",
    "........KWWWK.KWWWK..KKK...............................",
    ".......KWWWWK.KWWWK.KWWWK..KKK.........................",
    ".......KWWWWWKWWWWWKKWWWK.KWWWK..KKK...K...............",
    "......KWWWWWWWWWWWWKWWWWWKKWWWK.KWWWK.KWKK...KK........",
    "......KSSWWWWWWWWWWWWWWWWWWWWWWKWWWWKKKWWWK.KWWK...KK..",
    ".......KKSWWWWWWWWWWWWWWWWWWWWWWWWWWKWWWWSKKKWWWK.KWWK.",
    ".......KKWWWWBBBBBWWWWWWWWWWWWWWWWWWWWWWWWKWWWWSKKWWWK.",
    "......KWWWWWWBWWWWBBBBBBBWWWWWWWWWWWWWWWWWWWWWWWKWWWWWK",
    "......KWWWWWWBWnnnWWWWWWWBBBBBBBBWWWWWWWWWWWWWWWWWWWWWK",
    "......KWWWWWWBWnnnnnnnnnnWWWWWWWBBBBBBBBWWWWWWWWWWWWWWK",
    "......KSWWWWBBWnnnnnnnnnnnnnnnnnWWWWWWWWBBBBBBBWWWWWSSK",
    ".......KSWWWBWnnnnnnnnnnnnnnnnnnnnnnnnnnWWWWWWWBWWWSKK.",
    "......KKWWWWBWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnWBWWWWK..",
    ".....KWWWWWWBWnnnnnnnnnnnnBnnnnnnnnnnnnnnnnnnWBWWWWWWK.",
    ".....KWWWWWWBWnnnnnnnnnnnBWBnnnnnnnnnnnnnnnnnWBWWWWWWK.",
    ".....KWWWWWWBWnnnnnnnnnnnBWWBnnnnnnnnnnnnnnnnWBWWWWWWK.",
    ".....KSSWWWWBWnnnBBBnnnnBBWWWBnnnnnnnnnnnnnnnWBWWWWSSK.",
    "......KKWWWWBWddddCCBBBBBSWWWWBnnnnnnnnnnnnnnWBWWWSKK..",
    ".....KKWWWWBWddddBCCCCCBBSWWWWWBnnnnnnnnnnnnnWBWWWWKK..",
    "....KWWWWWWBWddddBCCCCCCCWWWWWWBnnnnnnnnnnnnnWBWWWWWWK.",
    "....KWWWWWWBWdddBBBCCCCCCSWWWWWWdddddddnnnnnWBWWWWWWSK.",
    "....KWWWWWWBWddddWBBCCCCCSWWWWWWBdddddddddddWBWWWWWWK..",
    "....KSSWWWWBWddddBWWCCCCCSWWWWWWBdddddddddddWBWWWWSSK..",
    ".....KKSWWWBWddddBWWWWCCCWSWWWWWWBddddddddddWBWWWSKK...",
    "....KKWWWWWBWdddddBWWWWWCWSWWWWWWBddddddddddWBWWWWKK...",
    "...KWWWWWWBWdddddBWWWWWWCWWSWWWWWBdddBBdddddWBWWWWWWK..",
    "...KWWWWWWBWddddddBWWWWWWWSWWWWWBdBBBWBdddddWBWWWWWWK..",
    "...KWWWWWWBWddddddBWWWWWWWWSSWWWWBWWWWBBdddWBWWWWWWWK..",
    "...KSSWWWWBWdddddddBWWWWWWWWWWWWWWWWWBWWBddWBWWWWSSSK..",
    "....KKSWWWBWdddddddBWWWWWWWWWWWWWWWWWWWYBddWBWWWSKKK...",
    "...KKKWWWWBWddBBBdddBWWWWWWWWWWWWWWWWWWYYBdWBWWWWKK....",
    "..KWWWWWWWBWdBWWWBddBWWWWWWWWWWWWWWWWWWYYYBWBWWWWWWK...",
    "..KWWWWWWBWddBWWWBBBBBWWWWWWWWWWWWWWWWWWBBdWBWWWWWWK...",
    "..KWWWWWWBWddBWWWWWWWWWWWWWWCCCWWWWWWBWBdddWBWWWWWWK...",
    "..KSSWWWWBWdddBWWWWWWCCCCCCCCCWWWWWBddddddWBWWWWWSSK...",
    "...KKSWWWBWdddBWWWWWCCCCCCCCWWWWWBBdddddddWBWWWSSKK....",
    "...KKWWWWBWccBWWWWWCCCCCCCWWWBBBBdddddddddWBWWWWKK.....",
    "..KWWWWWWBWccBWWWCCCCWBCWBBBBdddddddddddddWBWWWWWWK....",
    "..KWWWWWWBWccBWCCCCWBBcBBcccccddddddddddddWBWWWWWWK....",
    ".KWWWWWWBWcBWWWBCWBBccccccccccccccccccddddWBWWWWWWK....",
    ".KSSWWWWBWcBWBBcBcccccccccccccccccccccccccWBWWWWSSK....",
    "..KKSWWWBWccBccccccccccccccccccccccccccccWBWWWWSKK.....",
    "..KKWWWWBWcccccccccccccccccccccccccccccccWBWWWWKK......",
    ".KWWWWWWBWcccccccccccccccccccccccccccccccWBWWWWWWK.....",
    ".KWWWWWWBWcccccccccccccccccccccccccccccccWBWWWWWWK.....",
    ".KWWWWWWBWcccccccccccccccccccccccccccccccWBWWWWWWK.....",
    ".KSWWWWBWccccccccccccccccccccccccccccccccWBWWWWSSK.....",
    "..KSWWWBWWWWWWWccccccccccccccccccccccccccWBWWWSKK......",
    ".KKWWWWWBBBBBBBWWWWWWWWcccccccccccccccccWBBWWWWK.......",
    "KWWWWWWWWWWWWWWBBBBBBBBWWWWWWWccccccccccWBWWWWWWK......",
    "KWWWWWWWWWWWWWWWWWWWWWBBBBBBBBWWWWWWWcccWBWWWWWWK......",
    "KWWWWWSWWWWWWWWWWWWWWWWWWWWWWWBBBBBBBWWWWBWWWWWWK......",
    "KSWWWSKSWWWWSWWWWWWWWWWWWWWWWWWWWWWWWBBBBBWWWWSSK......",
    ".KWWSKKWWWSSKSWWWWSWWWWWWWWWWWWWWWWWWWWWWWWWWSKK.......",
    ".KSSK.KSWWKKKWWWSSKWWWWSWWWWWWWWWWWWWWWWWWWWWWKK.......",
    "..KK...KSSK.KSSWKKKWWWSKSWWWSSWWWWWSWWWWWWWWWWWWK......",
    "........KK...KKSK.KSSSK.KWWWKKSWWWSKWWWWWSWWWWWSK......",
    "...............K...KKK..KSSSK.KWWWKKSWWWSKSWWWWK.......",
    ".........................KKK..KSSSK.KWWWK.KWWWSK.......",
    "...............................KKK..KSSSK.KWWSK........",
    ".....................................KKK..KSSK.........",
    "...........................................KK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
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
    const t = frame % 54;
    const peel=Math.round(17*pulse(t,5,18,24,40));
    const fold=47-peel;
    each(stampPaper,(x,y,c)=>{
      if(!peel||x+y<fold)dot(x,y,c);
      else if(x+y===fold)dot(x,y,"K");
    });
    if(peel>0)for(let i=0;i<=peel;i++){
      const x=17-peel+i;
      for(let j=0;j<=peel-i;j++){
        const y=30-peel+j;
        const edge=!i||!j||i+j===peel;
        if(!i||!j)dot(x-1,y-1,"B");
        dot(x,y,edge?"K":i<3||j<3?"C":i+j>peel-3?"F":"W");
      }
    }
    return canvas;
  };
})();
return postagestamp_iso;
},
function(){
const holepunch_iso = (() => {
  // 穴あけパンチ　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", b: "#1a54b2",
    a: "#1b2b61"
  };
  const stand = { x: -31, y: -16, rows: [
    ".................KKKKK.......................KKKKK.............",
    "..............KKKAAAAAKKK.................KKKAAAAAKKK..........",
    "............KKASSSSSSSSSAKKKKKKKKKKKKKKKKKASSSSSSSSSAKK........",
    "...........KASSSSSSSSSSSSSADDDDDDDDDDDDDASSSSSSSSSSSSSAKKKKK...",
    "...........KSSSSSSSSSSSSSSSDDDDDDDDDDDDDSSSSSSSSSSSSSSSDDDDDK..",
    "...........KSSSSSSSSSSSSSSSDDDDDDDDDDDDDSSSSSSSSSSSSSSSDDDDDK..",
    "...........KSSSSSSSSSSSSSBDDDDDDDDDDDDDDSSSSSSSSSSSSSBDDDDDDK..",
    "...........KBBSSSSSSSSSSBBBDDDDDDDDDDDDDBBSSSSSSSSSSBBBDDDDK...",
    "..........KKSAABSSSSSSSSBBDDDDDDDDDDDDDDSAABSSSSSSSSBBDDDDDK...",
    ".........KDDSSSAABBBBBBBBBDDDDDDDDDDDDDDSSSAABBBBBBBBBDDDDDK...",
    ".........KDDSSSSSAAAAASSBBDDDDDDDDDDDDDDSSSSSAAAAASSBBDDDDDK...",
    ".........KDDBBSSSSSSSSSSBBBDDDDDDDDDDDDDBBSSSSSSSSSSBBBDDDDK...",
    ".........KDDSAABSSSSSSSSBBDDDDDDDDDDDDDDSAABSSSSSSSSBBDDDDK....",
    ".........KDDSSSAABBBBBBBBBDDDDDDDDDDDDDDSSSAABBBBBBBBBDDDDK....",
    ".........KDDSSSSSAAAAASSBBDDDDDDDDDDDDDDSSSSSAAAAASSBBDDDDK....",
    "..........KDBBSSSSSSSSSSBBBDDDDDDDDDDDDDBBSSSSSSSSSSBBBDDDK....",
    "........KKDDSAABSSSSSSSSBBDDDDDDDDDDDDDDSAABSSSSSSSSBBDDDK.....",
    ".......KDDSDSSSAABBBBBBBBBDDDDDDDDDDDDDDSSSAABBBBBBBBBDDDCKK...",
    "......KDDSSDSSSSSAAAAASSBBDDDDDDDDDDDDDDSSSSSAAAAASSBBDDDCCSK..",
    ".....KDSSSCDBSSSSSSSSSSSBDDDDDDDDDDDDDDDBSSSSSSSSSSSBDDCCCCSSK.",
    "...KKDSSSCCDBSSSSSSSSSBBDDDDDDDDDDDDDDDDBSSSSSSSSSBBDDDCCCCCSSK",
    "..KDSSSCCCCDDDSSSSSSSSBBDDDDDDDDDDDDDDDDDDSSSSSSSSBBDCCCCCCCCSK",
    ".KSSSCCCCCWCDDDDDSSSSSDDDDDDDDDDDDDDDDDDDDDDDSSSSSCCCCCCCCCCASK",
    "KSSCCCCCWWDDDDDDDDDDDCCCCCCCCCCCCCCCCDDDDDDDDDDDDCCCCCCCCCAASSK",
    "KSCCCCWWCBDDDDDDDDDDDBCCCCCCCCCCCCCCCBDDDDDDDDDDDBCCCCCCAASSSSK",
    "KSSCWWCCCBDDDDDDDDDDDBCCCCCCCCCCCCCCCBDDDDDDDDDDDBCCCCAASSSSSDK",
    "KSSWCCCCCBBBDDDDDDDBBBCCCCCCCCCCCCCCCBBBDDDDDDDBBBCCAASSSSSaaDK",
    "KSSSCCCCCCBBBBBBBBBBBCCCCCCCCCCCCCCCCCBBBBBBBBBBBCAASSSSSaaaaDK",
    "KSSSSCCCCCCCBBBBBBBCCCCCCCCCCCCCCCCCCCCCBBBBBBBCAASSSSSaaaaaaDK",
    "KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSaaaaaaaaDK",
    "KDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSaaaaaaaaBaDK",
    "KDbbSSSSSSSSSSSSSSSSSDAAAAAAAAAADSSSSSSSSSSSSSSSSaaaaaaaaBBaaDK",
    "KDbbbbbbbbbbbbbbbbbbbDAAAAAAAAAADbbbbbbbbbbbbbbbaaaaaaaBBaaaaDK",
    "KDbbbbbbbbbbbbbbbbbbbDDDDDDDDDDDDbbbbbbbbbbbbbbbaaaaaBBaaaaaDDK",
    "KDbbbbbbbbbbbbbbbbbbbDDDDDDDDDDDDbbbbbbbbbbbbbbbaaaBBaaaaaDDDK.",
    "KDabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaBBaaaaaDDDKK..",
    "KDaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbBaaaaaDDDKK....",
    "KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDKK......",
    ".KDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDKK........",
    "..KKDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDKK..........",
    "....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK............",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............."
  ] };
  const punch = { x: -30, y: -26, rows: [
    "..............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    "............KKEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKK.....",
    "...........KREEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMK....",
    ".........KKRREPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPEEEEEMKK..",
    "........KRRRPPWWWWWWWWWWWWPPPPPPPPPPPPPPPPPPEEEEEEEPPEEEEMMK.",
    ".......KRRRPWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPEEEMMK",
    ".....KKRRPPWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "....KRRRPWWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRERMMK",
    "..KKRRPPWRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMK",
    ".KRRRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMMK",
    "KRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMK",
    "KRPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEMK",
    "KRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRREEEEEEMMMK",
    "KRRRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRRREEEEEMMMMK.",
    "KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMMKK..",
    "KEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMK....",
    "KEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMKK.....",
    "KMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMK.......",
    ".KMMMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMKK........",
    "..KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMK..........",
    "....KKMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKK...........",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.............",
    ".........KSAWAAASBDK.................KSAWAAASBDK.............",
    ".........KSAWAAASBDK.................KSAWAAASBDK.............",
    ".........KSAWAAASBDK.................KSAWAAASBDK.............",
    ".........KBAWAAASBDK.................KBAWAAASBDK.............",
    ".........KBSWAAASDDK.................KBSWAAASDDK.............",
    "..........KSSSSSBDK...................KSSSSSBDK..............",
    "...........KSSSSBK.....................KSSSSBK...............",
    "............KKKKK.......................KKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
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
    const push=pulse(t,6,15,19,25);
    const spring=pulse(t,24,27,28,34);
    paint(stand);
    paint(punch,0,Math.round(6*push-2*spring));
    return canvas;
  };
})();
return holepunch_iso;
}
]);
