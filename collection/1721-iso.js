window.pixelBatch("1721-iso",[
function(){
const kitchentimer_iso = (() => {
  // キッチンタイマー　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    C: "#daeefe", W: "#fffefb", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", F: "#fffbd0"
  };
  const base = { x: -29, y: -14, rows: [
    ".....................KKKKKKKKKKKKKKKKK.....................",
    "................KKKKKRRRRRRRRRRRRRRRRRKKKKK................",
    ".............KKKRRRDDDDDDDDDDDDDDDDDDDDDEEEKKK.............",
    "..........KKKRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEKKK..........",
    "........KKRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEKK........",
    "......KKRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEKK......",
    ".....KRRDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEEK.....",
    "....KEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEK....",
    "...KEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDEK...",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".KEDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDMK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KSCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCDK",
    "KSCWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWCDK",
    "KSCWSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWCDK",
    "KSCWSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDWCDK",
    "KBSWSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDWDDK",
    "KBSWSSCCSWWDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDWWBCCDWDDK",
    ".KBWSSCCSWWSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSBWWBCCDWDK.",
    ".KBBSSCCSWWSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSBWWBCCDDDK.",
    "..KBBBCCSWWSSSSSSSSDDDDDDDDDDDDDDDDDDDDDSSSSSSSSBWWBCCDDK..",
    "..KEBBSSSWWSSCCSSSWWSSSSSSSSSSSSSSSSSSSSWWSSSCCSBWWDDDDMK..",
    "...KEESSSWWSSCCSSSWWSSSSSSSSSWWSSSSSSSSSWWSSSCCSBWWDDEMK...",
    "....KEERSSSSSCCSSSWWSSSCCSSSSWWSSSSCCSSSWWSSSCCDDDDEEEK....",
    ".....KERRPSSSCCSSSWWSSSCCSSSSWWSSSSCCSSSWWSBBCCDDEEEEK.....",
    "......KERRPPSSSSSSWWSSSCCSSSSWWSSSSCCSBBWWBBBBBEEEEEK......",
    "......KERRRRPPRRSSWWSSSCCSSSSWWSSSSCCSBBWWBEEEEEEEEMK......",
    ".......KERRRRRPPRRRRRRSSSSSSSWWSSSSSSRREEEEEEEEEEEEK.......",
    "........KERRRRRRPPPRRRRRRRRRFFFRRRRRRRREEEEEEEEEEEK........",
    ".........KRRRRRRRRRPPRRRRRRFFFFFRRRRRRREEEEEEEEEEK.........",
    "..........KMRRRRRRRRRRRRRRRFFFFFRRRRRREEEEEEEEEMK..........",
    "...........KKRRRRRRRRRRRRRFFFFFFFRRRRREEEEEEEEKK...........",
    ".............KKRRRRRRRRRRFFFFFFFFFRRRREEEEEEKK.............",
    "...............KKMRRRRRRRRRRRRRRRRRRREEEEMKK...............",
    ".................KKKMMRRRRRRRRRRRRRRRMMKKK.................",
    "....................KKKKDMMMMMMMMMDKKKK....................",
    "........................KKKKKKKKKKK........................"
  ] };
  const top = { x: -29, y: -25, rows: [
    ".......................KKKKKKKKKKKKK.......................",
    "..................KKKKKRRRRRRRRRRRRRKKKKK..................",
    "...............KKKPRRRRRRRRRRRRRRRRRRRRRRKKK...............",
    ".............KKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRKK.............",
    "...........KKPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRKK...........",
    ".........KKPPRRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRKK.........",
    "........KPPPRRPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRK........",
    ".......KPPPRPPPWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRK.......",
    "......KPPPRPPWWWWWWPPPPRRRRRRRRRRRRRRRRRRRRPRRRRRRRRK......",
    ".....KPPPPPWWWWWWWPPPPRRRRRRRRRRRRRRRRRRRRRRPPRRRRRRRK.....",
    "....KPPPPPWWWWWWPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRPPRRRRRRK....",
    "...KPPPPPPWWWWPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRRRRRK...",
    "..KPPPPPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRRRRRK..",
    "..KRPPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRRRRK..",
    ".KPRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRRREREK.",
    ".KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPRREEEK.",
    ".KRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK.",
    "KRRRPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK.",
    "KRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEMK",
    "KRRRRPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEK",
    "KRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEK",
    "KRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEMMK",
    "KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEEMMK",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEEEEMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEEEEEMK.",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEREEEEEK..",
    "...KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEERRREEEEK...",
    "....KMMRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEERRRRREEEK....",
    ".....KKMMRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEERRRRRREEMK.....",
    ".......KEMMRRRRRRRRRRRRRRRRRREEEEEEEEEEEERRRRRRREEMMK......",
    "........KKEMMRRRRRRRRRREEEEEEEEEEEEERRRRRRRRRREEMMKK.......",
    "..........KKKMMMMRRRRRRRRRRRRRRRRRRRRRRRRRREEMMMKK.........",
    ".............KKKEMMMMMMRRRRRRRRRRRRRRREEEMMMMKKK...........",
    "................KKKKEEEMMMMMMMMMMMMMMMMMMKKKK..............",
    "....................KKKKKKKKKKKKKKKKKKKKK.................."
  ] };
  const dial = { x: -8, y: -31, rows: [
    ".....MMMM.........",
    "...MMRRREMM.......",
    "..MRRRRRREEM......",
    "..MRPPRRRREEM.....",
    ".MRPPPPRRRREMM....",
    ".MRPPPPRRRREEMM...",
    ".MPPPPPPRRRREMM...",
    "MRPPWPPPRRRREEMM..",
    "MRPPWPPPRRRRREMM..",
    "MRPPWPPPRRRRREEMM.",
    "MRPPWPPPPRRRREEMM.",
    "MRPPWPPPPRRRRREMM.",
    "MRPPWPPPPRRRRREMMM",
    "MRPPPPPPPRRRRREEMM",
    "MRPPPPPPPRRRRREEMM",
    "MRPPPPPPPRRRRREEMM",
    "MRPPPPPPPRRRRREEMM",
    "MRRPPPPPPRRRRREEMM",
    "MRRPPPPPRRRRRREEMM",
    "MRRPPPPPRRRRRREEMM",
    ".MRPPPPRPRRRRREEMM",
    ".MRRPPRPRRRRRREEMM",
    ".MRRPPPPRRRRRREEMM",
    ".MERRPPRRRRRRREEMM",
    "..MRRRRRRRRRREEMMM",
    "..MEFFFFFFFFFEEMMM",
    "...MRFFFFFFFFEEMM.",
    "...MERFFFFFFEEMMM.",
    "....MERFFFFFEEMM..",
    "....MEEFFFFEEMMM..",
    ".....MEEFFFEEMM...",
    "......MMEFEMMM....",
    ".......MMMMMM.....",
    ".........MMM......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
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
    const twist=pulse(t,1,15,20,36);
    const bell=t>=36&&t<=45?[0,1,-1,2,-2,1,-1,1,0,0][t-36]:0;
    paint(base);
    paint(top,bell);
    turn(dial,0,-15,-.54*twist*180/Math.PI,Math.round(5*twist)+bell,0,true);
    const tip=1+Math.round(12*twist)+bell;
    stroke(tip,-1-Math.round(2*twist),tip,3-Math.round(2*twist),2,"F");
    return canvas;
  };
})();
return kitchentimer_iso;
},
function(){
const ricepaddle_iso = (() => {
  // しゃもじ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", B: "#505478", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb"
  };
  const paddle = { x: -29, y: -30, rows: [
    "........................................WWWWWWWWWWW..........",
    ".....................................CWWWWWWWWWWWWWWWW.......",
    "...................................CWWWWWWWWWWWWWWWWWWW......",
    ".................................CWWWWWWWWWWWWWWWWWWWWWW.....",
    "................................WWWWWWWWWWWWWWWWWWWWWWWWW....",
    "..............................CWWWWWWWWWWWWWWWWWWWWWWWWWWW...",
    ".............................CWWWWWWWWWWWCWWWWWCWWWWWWWWWWW..",
    "............................CWWWWWWWWWWWCAAWWWCAAWWWWWWWWWW..",
    "...........................CWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW..",
    "..........................CWWWWWWWWWWWCWWWWWCWWWWWCWWWWWWWWW.",
    ".........................CCWWWWWWWWWWCAAWWWCAAWWWCAAWWWWWWWW.",
    ".........................CWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW.",
    "........................CWWWWCWWWWWCWWWWWCWWWWWCWWWWWCWWWWWW.",
    ".......................CCWWWCWWWWWCAAWWWCAAWWWCAAWWWCAAWWWWW.",
    ".......................CWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWA",
    ".......................CWWWCWWWWCWWWWWCWWWWWCWWWWWCWWWWWWWWWA",
    "......................CCWWWCWWWCAAWWWCAAWWWCAAWWWCAAWWWWWWWWA",
    "......................CWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWB",
    ".....................CCWWWCWWCWWWWWCWWWWWCWWWWWCWWWWWCWWWWWC.",
    ".....................CCWWWCWCAAWWWCAAWWWCAAWWWCAAWWWCAAWWWWA.",
    ".....................CCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWA.",
    ".....................CCWWCCWWWWWCWWWWWCWWWWWCWWWWWCWWWWWWWAA.",
    ".....................CCWWCCWWWWCAAWWWCAAWWWCAAWWWCAAWWWWWWAA.",
    ".....................CCWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB.",
    "....................ACCWWCCWWCWWWWWCWWWWWCWWWWWCWWWWWWWWCAA..",
    "....................SCCWWCCWCAAWWWCAAWWWCAAWWWCAAWWWWWCWAAB..",
    "....................SCCCWCCWWWWWWWWWWWWWWWWWWWWWWWWWWCWCAA...",
    "....................BCCCWWCCWWWWCWWWWWCWWWWWCWWWWWWWCWCAAB...",
    "....................CACCWWCCWWWCAAWWWCAAWWWCAAWWWWWCWCAAA....",
    "...................CCACCCWWCCWWWWWWWWWWWWWWWWWWWWWCWCAAAB....",
    "..................CCCCACCCWCCCWWWWWCWWWWWCWWWWWWWCWCAAAB.....",
    ".................WWCCCACCCCWCCCWWWCAAWWWCAAWWWWCCCCAAAB......",
    "................WWCCCCCACCCCWCCCCWWWWWWWWWWWWCCCCAAAAB.......",
    "...............WWWCCCCCCACCCCWWCCCCCCWWWCCCCCCCCAAAAB........",
    "..............WWWCCCCCCCCACCCCCCWCCCCCCCCCWCCCAAAAAB.........",
    ".............WWWWWCCCCCCCCAACCCCCCCCCCCCCCCCAAAAAAB..........",
    "...........CWWWWWWWCCCCCCCCAAACCCCCCCCCCCAAAAAAAAB...........",
    "..........CWWWWWWWCCCCCCCCCCCAAAAAAAAAAAAAAAAAABB............",
    ".........CWWWWWWWCCCCCCCCCCCCAAAAAAAAAAAAAAAABB..............",
    "........CWWWWWWWCCCCCCCCCCAAAAAAAAAAAAAAAABBB................",
    ".......WWWWWWWWCCCCCCCCCCAASSBBBBAAAAABBBB...................",
    "......WWWWWWWWCCCCCCCCCAAASSB....BBBBB.......................",
    ".....WWWWWWWWCCCCCCCCCAAASSB.................................",
    "....WWWWWWWWCCCCCCCCCAAASSB..................................",
    "...WWWWWWWWCCCCCCCCCAAASSB...................................",
    "..WWWWWWWCCCCCCCCCAAAASSB....................................",
    ".WWWWBBBCCCCCCCCCAAAASSB.....................................",
    ".WWWBBBBBCCCCCCCAAASSSB......................................",
    "AWWBS...SBCCCCCAAASSSB.......................................",
    "ACWS.....SCCCCCAASSBB........................................",
    "ACCS.....SCCCCAASSB..........................................",
    "ACCS.....SCCCAASSB...........................................",
    "AACCS...SCCCAASSB............................................",
    "SACCCCCCCCCAASSB.............................................",
    "SAAACCCCCAAASSB..............................................",
    "BSAAAAAAAAASSB...............................................",
    ".SSSAAAAASSSB................................................",
    ".BSSSSSSSSSB.................................................",
    "..BBSSSSSBB..................................................",
    "....BBBBB...................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 40, 1, 1);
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
    const t = frame % 48;
    const flip=pulse(t,3,16,20,36);
    warp(paddle,5,(x,y)=>{
      const narrow=Math.round((x+y)*.23*flip*Math.min(1,Math.max(0,(x-y+7)/14)));
      return [x+narrow,y+narrow];
    });
    return canvas;
  };
})();
return ricepaddle_iso;
},
function(){
const steamerbasket_iso = (() => {
  // せいろ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", A: "#acbfdf", C: "#deeeff", W: "#fffefa",
    G: "#ffbf55", Y: "#fff393", O: "#cd702f", H: "#7e3823",
    T: "#ec9345", F: "#fff1c0", I: "#ffd588", J: "#ab4e27",
    j: "#541f25"
  };
  const basket = { x: -29, y: -18, rows: [
    "....................KKKKKKKKKKKKKKKKKKK....................",
    "...............KKKKKHHHHHjjjjjjjjjHHHHHKKKKK...............",
    "............KKKHHHjjjjjjjjjjjjjjjjjjjjjjjHHHKKK............",
    "..........KKHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHKK..........",
    "........KKHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHKK........",
    "......KKHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHKK......",
    ".....KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK.....",
    "....KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK....",
    "...KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK...",
    "..KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK..",
    ".KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK.",
    "KHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHK",
    "KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK",
    "KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK",
    "KHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHK",
    "KHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHK",
    "KHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHK",
    "KHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHK",
    "KHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHK",
    "KHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHK",
    "KHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHK",
    "KHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHK",
    "KHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHJHHHHK",
    "KOHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHJHHHJK",
    "KOOHHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjHHHHHHHHHHHHJHHJJK",
    "KOOTHHHHHHHHHHHHHHHHHHHHHjjjjjjjjjHHHHHHHHHHHHHHHHHHHJHJJJK",
    "KOOTTHHHHHHHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJK",
    "KOOTITHHHHHHJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJK",
    "KOOTTITTHHHHJHHHHHHHHHHHHHHHHHHHHHHHHHJHHHHHHHHHHHHOOJJJJJK",
    "KOOTTTITTTHHJHHHHHHHHHHHHHHHHHHHHHHHHHJHHHHHHHHHHOOOOJJJJJK",
    "KOOOTTTITTTTJHHHHHHHHHHHHHHHHHHHHHHHHHJHHHHHHHHOOOOOOJJJJJK",
    "KOOTOTTTIITTJTTHHHHHHHHHHHHHHHHHHHHHHHJHHHHHOOOOOOOOOTJJJJK",
    "KOOTTOTTTTIIITTTTTTTHHHHHHHHHHHHHHHHHHJOOOOOOOOOOOOTTJJJJJK",
    "KGOTTTOTTTTTJIIITTTTTTTTTTTTTTTTTTTTTOJOOOOOOOOOTTTOOJJJJOK",
    "KGGTTTTOOTTTJTTTTTTTTTTTTTTTTTTTTTTTTOJOOOOOTTTTOOOOOJJJOOK",
    ".KGGTTTTTOOTJTTTTTTTTTTTTTTTTTTTTTTTTOJOOTTTOOOOOOOOHHHOOK.",
    ".KGGGTTTTTTOOOTTTTTTTTTTTTTTTTTTTTTTTOJOOOOOOOOOOOOOHTHOOK.",
    "..KGGGTTHHHTJTOOOOOTTTTTTTTTTTTTTTTTTOJOOOOOOOOOOOOOHIHOK..",
    "..KHGGGGHTHTJTTTTTTOOOOOTTTTTTTTTTTTTOJOOOOOOOOOOOOJHIHHK..",
    "...KHHGJHIHTJTTTTTTTTTTTTTTTTTTTTTTTTOJOOOOHHHOOOJJOHTHK...",
    "....KHHGHIHJJTTTTTTTTTTTTTTTTTTTTTTTTOJOOOOHTHOJJOOOHHHK...",
    ".....KHHHTHGJJJTTTTTTHHHTTTTTTTTTTTTTOJJJJJHIHJOOOHHHKK....",
    "......KHHHHGJGGJJJJGTHTHTTTTTTTTTTTTTJJJJJJHIHOOHHHHK......",
    ".......KKHHHJHGGGGGJJHIHJJJJJJJJJJJJJGJOOOOHTHHHHHKK.......",
    ".........KKHJHHHHGGGGHIHGGGGGGGGGGGGGGJOOOHHHHHHKK.........",
    "...........KKKHHHHHHHHTHGGGGGGGGGGGGHHJHHHHHHKKK...........",
    "..............KKKHHHHHHHHHHHHHHHHHHHHHJHHHKKK..............",
    ".................KKKKKKHHHHHHHHHHHHHKKKKKK.................",
    ".......................KKKKKKKKKKKKK......................."
  ] };
  const cover = { x: -30, y: -26, rows: [
    "..........................IIIIIII............................",
    "..................IIIIIIIIIIIIIIIIIIIIIII....................",
    "..............IIIIIIIIIIIIIIIIIIIIIIIIIIIIIII................",
    "...........IIIIIIIIIIFFFFJJJJJJJJJJJIIIIIIIIIIII.............",
    ".........IIIIIIIFFFFFJJJJJJJJJJJJJJJJJJJJJIIIIIIII...........",
    ".......IIIIIIIFFJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIIIIG........",
    ".....IIIIIIFFFJJJJJJJTTGGGITOOTTGGGITOOTJJJJJJJJJIIIII.......",
    "....IIIIIFFJJJJJJOGITOGGITOGITOGGITOGITOGGITJJJJJJJIIIIG.....",
    "...IIIIFFJJJJJOOTTGGGITOOTTGGGITOOTTGGGITOOTTGGJJJJJJIIIG....",
    "..IIIFFJJJJGGGOTTOTTGGGOTTOTTGGGOTTOTTGGGOTTOTTGGGJJJJIIIG...",
    ".IIIFIJJJJOTOTIIYYIOTOTIIYYIOTOTIIYYIOTOTTTIIGJOJOTJJJJIIIG..",
    ".IIIIJJJGGGGIIYYIGGGGIIYYIGGGGIIYYIGGGGIIIIGGTGTTTIIGJJJIIGG.",
    ".IIIJJJGIYYIGGIGGIYYIGGIGGIYYIGHHHHIYYIGGGGTTIIGGTGGTTJJJIGG.",
    "IIIIJJOOTIIYYIGOOTIIYYIGOOTIHHHFFFHHHIYYIGJJOTTIIGGJJOTJJIIGG",
    "IIIIJJIIYOTIIOTIIYOTIIOTIIHHFFFJJJJHHTIIOOTTIJOTTJOTTIJJJIIGG",
    "IIIIJIYYIGGOTIIYYIGGOTIIYHFFJJJJJJJJGGOTITIIGGTJOTTIIGGTJIIGG",
    "GYIIJYIGGYIGGYYIGGYIGGYYHFJJJJJJJJJGYIGGYIGGTIGGTIIGGTIGJIGGG",
    "GIYIJGGTIIYYIGGGTIIYYIGGHJJJJJJJJGTIIYYIGTTOTTIIGGTTOTTIJIGGG",
    "OIIYJJTIOTIIYYOTIOTIIYYOTIJJJJYYOTIOTIIYYJOTJOTTIIJOTJOJJIGGH",
    "OGIIYJIYYIOTOTIIYYIOTOTIIYYIOTOTIIYYIOTOTTTIIGJOJOTTIIGJIGGGH",
    "OOGIIYYIGGGGIIYYIGGGGIIYYIGGGGIIYYIGGGGIIIIGGTGTTTIIGGJIGGGHH",
    "OOOGIIIYYYYIGGIGGIYYIGGIGGIYYIGGIGGIYYIGGGGTTIIGGTGGTJIGGGHHH",
    "OOOOGIIIJYYYYIGOOTIIYYIGOOTIIYYIGOOTIIYYIGJJOTTIIGGJJIGGGHHHH",
    "OOOOTGGIIIJYYYTIIYOTIIOTIIYOTIIOTIIYOTIIOOTTIJOTTJJIGGGGJHHHH",
    "JOOOTTTGGIIIJJYYYYGGOTIIYYIGGOTIIYYIGGOTITIIGGTJJIGGGGJJJHHHH",
    "JOHOTTTTGGGIIIIJJGYYYGYYIGGYIGGYYIGGYIGGYIGGJJIIGGGGGJJJJHHHH",
    ".JOHTTTTTTTGGGIIIIIJJIGGGTIIYYIGGGTIIYYIJJIIIGGGGGJJJJJJJHHH.",
    ".JJOHTTTGGTTTGGGGGIIIIIIIJJJJJJJJJJJIIIIIGGGGGGGOOJJJJJJHHHH.",
    "..JJTHTTTTGGTJTTTGGGGGGGGGIIIIIIIGGGGGGGGGGGOOOOOOJJJJJHJHH..",
    "...JJTHTTTTTGJTTTTTTTTGGGGGGGGGGGGGGGGGJOOOOOOOOOOJJJJHJHH...",
    "....JOOHHTTTTJGGTTTTTTTTTTTTTTTTTTTTTTTJOOOOOOOOOOJJHHHHH....",
    ".....OOOTHHTTJTTGGGTTTTTTTTTTTTTTTTTTTTJOOOOOOOOOOHHJHHH.....",
    ".......OOOOHHJTTTTTGGGGTTTTTTTTTTTTTTTTJOOOOOOOOHHHHHH.......",
    "........OOOOOTHHTTTTTTTGGGGGGGGGGTTTTTTJOOOOOOHHJHHHH........",
    "...........OOOOOHHHTTTTTTTTTTTTTTTTTTTTJOOOHHHJJJH...........",
    ".............OOOOOOHHHHTTTTTTTTTTTTTTTTJHHHJJJJJ.............",
    ".................OOOOOOHHHHHHHHHHHHHHHHJJJJJ.................",
    "......................OOOOOOOOOOOOOOOOO......................"
  ] };
  const steam = { x: -3, y: -9, rows: [
    "...A..",
    "...AA.",
    "...CCA",
    "..AWCA",
    ".AWCA.",
    "ACWA..",
    "AWA...",
    "ACA...",
    ".CAA..",
    "..AA.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const pry=pulse(t,6,17,21,33)+.4*pulse(t,31,34,36,40);
    paint(basket);
    drape(cover,(x,y)=>[x,y-(23+x)*.13*pry]);
    for(let k=0;k<2;k++){
      const step=t-k*5-12;
      if(step<0||step>22)continue;
      const fade=pulse(step,-1,5,14,23);
      const x=21-k*7+Math.round(2*Math.sin(step/3));
      stretch(steam,0,0,fade,fade,x,-2-step);
    }
    return canvas;
  };
})();
return steamerbasket_iso;
},
function(){
const servingtray_iso = (() => {
  // お盆　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", O: "#cd702f", H: "#7e3823", T: "#ec9345",
    F: "#fff1c0", I: "#ffd588", J: "#ab4e27"
  };
  const tray = { x: -30, y: -15, rows: [
    "................................KKKKKKKKK....................",
    "..............................KKTTTTTTTTTKK..................",
    "............................KKTTIIIIIIIIITTKK................",
    "..........................KKTTIIIIIHHHIIIIITTKK..............",
    "........................KKTTIIIIHHHHHHHHHIIIITTKK............",
    "......................KKTTIIIIHHHHHHHHHHHHHIIIITTKK..........",
    "....................KKTTIIIIHHHHHHHJJJHHHHHHHIIIITTKK........",
    "..................KKTTIIIIHHHHHHHJJOOOJJHHHHHHHIIIITTKK......",
    "................KKTTIIIIHHHHHHHJJOOOTOOOJJHHHHHHHIIIITTKK....",
    "..............KKTTIIIIHHHHHHHJJOOOTTOOTOOOJJHHHHHHHIIIITTKK..",
    "............KKTTIIIIHHHHHHHJJOOOTOOOTTTTTOIIJJHHHHHHHIIIITTK.",
    "..........KKTTIIIIHHHHHHHJJOOOOOOTTTTTIIIITOOOJJHHHHHHIIIITTK",
    "........KKTTIIIIHHHHHHHJJOOOOOTTTTTTIITTTTTTTOOOJJHHHHHIIITTK",
    "......KKTTIIIIHHHHHHHJJOOOOOTTTTTTTITTTTTTOOTTTOOOJJHHIIIITTK",
    "....KKTTIIIIHHHHHHHJJOOOOOTTTTTTTTITTTTOOOTTTOTTTOOOJIIIITTJK",
    "..KKTTIIIIHHHHHHHJJOOOOOTTTTTTTTIITTTOOTTTTOOTTOOTTIIIITTJJJK",
    ".KTTIIIIHHHHHHHJJOOOOOTTTTTTIIIITTTTOTTTIIOTTOOTTIIIITTJJJJJK",
    "KTTIIIIHHHHHHJJOOOOTTTTTTTIITTTTTTOOTTIIOOTOOTTIIIITTJJJJJJJK",
    "KFTIIIHHHHHJJOOOTTTTTTTTIITTTTTTOOTTIIOOTOOTTIIIFTTJJJTJJJJJK",
    "KTFFIIIHHJJOOOTTTTTTTTIITTTTTTTOTTIIOOTOOTTIIIFFIJJJTJOOJJJJK",
    "KJTTFFFIJOOOTTTTTTTTIITTTTTTTOOTTTOOTOOTTIIIFFIIJJTJOOJJJJJJK",
    "KOJJTTIFFFTTTTTOTTTITTTTTTTOOTTTOOTOOTTIIIFFIIJJTJOOJJJJJJJJK",
    "KOOOJJTTIIIITTTTOOTTTTTTTOOTTTOOTOOTTIIIFFIIJJTJOOJJJJJJJJJHK",
    "KOOTOOJJTTIIIITTTTOOTTTOOTTTTTTOOTTIIIFFIIJJTJOOJJJJJJJJJHHK.",
    "KOOOTTOOJJTTIIIITTTTOOTTTTTTTOOTTIIIFFIIJJTJOOJJJJJJJJJHHKK..",
    "KOOOOOTTOOJJTTIIIITTTTOOOOOOOTTIIIFFIIJJTJOOJJJJJJJJJHHKK....",
    "KJOOOJOOTTOOJJTTIIIITTTTTTTTTIIIFFIIJJTJOOJJJJJJJJJHHKK......",
    "KJJJOOJJOOTTOOJJTTIIIIITTTIIIIFFIIJJTJOOJJJJJJJJJHHKK........",
    "KHJJJJOOJJOOTTOOJJTTIIIIIIIIFFIIJJTJOOJJJJJJJJJHHKK..........",
    ".KHHJJJHOOJJOOTTOOJJTTFFFFFFIIJJTJOOJJJJJJJJJHHKK............",
    "..KKHHJJHHOOJJOOTTOOJJIIIIIIJJTJOOJJJJJJJJJHHKK..............",
    "....KKHHJJHHOOJJOOTTOOJJJJJJTJOOJJJJJJJJJHHKK................",
    "......KKHHJJHHOOJJOOTTOOHJJJOOJJJJJJJJJHHKK..................",
    "........KKHHJJHHOOOOOJOOHJJJJJJJJJJJJHHKK....................",
    "..........KKHHJJHHOOOJOOHJJJJJJJJJJHHKK......................",
    "............KKHHJJHJOJOOHJJJJJJJJHHKK........................",
    "..............KKHHJHHJJJHJJJJJJHHKK..........................",
    "................KKHHJJHJHJJJJHHKK............................",
    "..................KKHHHHHHHHHKK..............................",
    "....................KKKKKKKKK................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 34, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
    const tip=pulse(t,1,17,20,44);
    stretch(tray,0,9,1,1+tip*.21);
    if(tip>.5)span(-10,14,Math.round(tip*8),"F");
    return canvas;
  };
})();
return servingtray_iso;
},
function(){
const papertowels_iso = (() => {
  // キッチンペーパー　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", S: "#788eb7", A: "#abc4e5", C: "#daeefe",
    W: "#fffefb", H: "#883b20", J: "#ad531d", j: "#512131"
  };
  const roll = { x: -30, y: -32, rows: [
    "................KKKKKKKKK................",
    "...........KKKKKWWWWWWWWWKKKKK...........",
    ".........KKWWWWWWWWWWWWWWWWWWWKK.........",
    ".......KKWWWWWWWWCCCCCCCWWWWWWWWKK.......",
    ".....KKWWWWWCCCCWWWWWWWWWCCCCWWWWWKK.....",
    "....KWWWWWCCWWWWCCCCCCCCCWWWWCCWWWWWK....",
    "...KWWWWCCWWWCCWWWWWWWWWWWCCWWWCCWWWWK...",
    "..KWWWCCWWWCCWWWAAjjjjjAAWWWCCWWWCCWWWK..",
    ".KWWWWCWWWCWWWAjjjjjjjjjjjAWWWCWWWCWWWWK.",
    ".KWWWCWWWCWWWAjjjHHHHHHHjjjAWWWCWWWCWWWK.",
    "KWWWWCWWWCWWAjjHHHHHHHHHHHjjAWWCWWWCWWWWK",
    "KWWWCCWWWCWWAjHHHJJJJJHHHHHjAWWCWWWCCWWWK",
    "KWWWWCWWWCWWAHHJJJJJJJJJHHHHAWWCWWWCWWWWK",
    "KCWWWCWWWCWWWAJJJJJJJJJJJHHAWWWCWWWCWWWCK",
    "KCWWWWCWWWCWWWAJJJJJJJJJHHAWWWCWWWCWWWWCK",
    "KACWWWCCWWWCCWWWAJJJJJHHAWWWCCWWWCCWWWCSK",
    "KACCWWWWCCWWWCCWWWWWWWWWWWCCWWWCCWWWWCCSK",
    "KAAACWWWWWCCWWWWCCCCCCCCCWWWWCCWWWWWCCSSK",
    "KAACAACWWWWWCCCCWWWWWWWWWCCCCWWWWWCCCSSSK",
    "KAACCCAACWWWWWWWWCCCCCCCWWWWWWWWCCCSSSSSK",
    "KAACCCCWAAAWWWWWWWWWWWWWWWWWWWCCCSSSSSSSK",
    "KAACCCCWWWCAAAACWWWWWWWWWCCCCCCAASSSSSSSK",
    "KAACCCCWWWWWWWCAAAAAAAAACCCAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSSK",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSSSK.",
    "KAACCCCWWWWWWWWWWWCCCCCCAAAAAAAAASSSSKK..",
    "KSACCCWWWWWWWWWWWWCCCCCCAAAAAAAAASSKK....",
    "KSACCCCWWWWWWWWWWWCCCCCCAAAAAAAAAKK......",
    ".KSACCCWWWWCWWWWWWCCCCCCAAAAAAAKK........",
    ".KSSAACWWWWWWWWCCCCCCCCCAAAAAKK..........",
    "..KSSSAAWWWWWWWWWWCCCCCCAAAKK............",
    "...KSSSSAAWWWWWWWWCCCCCCAKK..............",
    "....KKSSSSAAAAWWWWCCCCCKK................",
    "......KKSSSSSSAAAAAAAKK..................",
    "........KKSSSSSSSSSSSK...................",
    "..........KKKKSSSSSSSK...................",
    "..............KKKKKKK...................."
  ] };
  const sheet = { x: -10, y: -20, rows: [
    "............................CCCC......",
    "..........................CCCCWWCCCC..",
    ".......................CCCCWWCWWWWCAC.",
    "....................CCCWWWWWWCWWWWCACS",
    "..................CCWWWWWWWWWCWWWWCACS",
    "................CCWWWWWWWWWWWCWWWWCACS",
    "..............CCWWWWWWWWWWWWWCWWWWCACS",
    "............CWWWWWWWWWWWWWWWWCWWWWCACS",
    "..........CWWWWWWWWWWWWWWWWWCCWWWWCACS",
    ".....CCCCWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWWWWWWWWWWWWCWWWWWWWWWWWCCWWWWCACS",
    "SCCWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWCWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWWWWWWWWWCWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWWWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWCWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWWCCWWWWCACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWWCCWWWWWACS",
    "SCCWWCWWWWWWWWWWCWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWWWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWAWWWWWWWWWWWCWWWWWWCCCWWWWWACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWWWWWWWWWCWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWWWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCCWWCWWAWWWWWWWWWWWCWWWWWWCCCWWWWWACS",
    "SCCWWCWWAWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCWWWCWWAWWWWWWWWWWWWWWWWWWCCCWWWWWACS",
    "SCWWCWWWWWWWWWWWCWWWWWWWWWWCCCWWWWWACS",
    "SCWWCWWWWWWWWWWWWWWWWWWWWWCCCCWWWWWACS",
    "SCWWCWWWAWWWWWWWWWWWCWWWWWCCCCWWWWWACS",
    "SCWWCWWWAWWWWWWWWWWWWWWWWWCCCCWWWWWACS",
    "SCWWCWWWAWWWWWWWWWWWWWWWWWCCCCWWWWWACS",
    "SCWWCWWWWWWWWWWWCWWWWWWWWWCCCCWWWWWACS",
    "SCWWCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCACS",
    "SCWWCWWWAWWWWWWWWWWWCWWWCCCCCCCCCCCACS",
    "SCWWCWWWAWWWWWWWWWWWWWCCCCCCCCCCCCCCCS",
    "SCWWCWWWAWWWWWWWWWWWCCCCSSSSSSSSSCCCCS",
    "SCWWCWWWWWWWWWWWCWCCCCSSSSSSSSSSSSSCCS",
    "SCWWCWWWWWWWWWWWCCCCSSSS.........SSSSS",
    "SCWWCWWWAWWWWWCCCCSSCS..............SS",
    "SCWWCWWWAWWWCCCCSSSS..................",
    "SCWWCWWWAWCCCSSSSS....................",
    "SCWWCWWWCCCSSSSS......................",
    "SCWWCCCCCSSSSS........................",
    "SCCCCCCSSSSS..........................",
    "SCCCSSSSSS............................",
    "SSSSSSSS..............................",
    "SSSS.................................."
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
    const t = frame % 52;
    paint(roll);
    const curl=pulse(t,2,14,17,31)-.18*pulse(t,30,36,39,47);
    warp(sheet,5,(x,y)=>{
      const lift=Math.max(0,y+9)/26;
      const edge=Math.max(0,x)/27;
      const wave=edge*edge*curl*lift;
      return [x-3*wave,y+12*wave];
    });
    return canvas;
  };
})();
return papertowels_iso;
},
function(){
const canopener_iso = (() => {
  // 缶切り　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    E: "#bd1734", M: "#7a1536", P: "#ff7f7d", G: "#ffc523",
    H: "#883b20"
  };
  const lever = { x: -29, y: -11, rows: [
    ".........................................KKKKK...",
    "........................................KCCCSSK..",
    "......................................KKCCCCCSSK.",
    ".....................................KCCCCCCCSSBK",
    "....................................KCCCCCCCCASBK",
    "..................................KKCCCCCCCCASSBK",
    ".................................KCCCCCCCCCAASSBK",
    "...............................KKCCCCCCCCCAASSBBK",
    ".............................KKCCCCCCCCCAAASSBBK.",
    "............................KCCCCCCCCCCAASSSBBK..",
    "..........................KKCCCCCCCCCCAASSBBBK...",
    "........................KKMMMMMCCCCCAAASSBBBK....",
    "......................KKMMMRREEMMCCAASSSBBKK.....",
    "....................KKMMRRRMMREEMMAASSBBBK.......",
    "..................KKMMRRRRRRRMMEEMSSSBBBK........",
    "................KKMMRRRRRRRRRRRMEMMBBBKK.........",
    "..............KKMMRRRRRPRRRRRRRMEMMBBK...........",
    "............KKMMRRRRRPPPPRRRRREEMMMKK............",
    "..........KKMMRRRRRPPPPPRRRRREEEMMMK.............",
    "........KKMMRRRRRPPPPPPRRRRREEEEMMMK.............",
    "......KKMMRRRRRPPPPPPRRRRREEEEEMMMMK.............",
    "....KKMMRRRRRPPPPPPRRRRREEEEEEMMMMK..............",
    "...KMMRRRRRPPPPPPRRRRREEEEEEMMMMMK...............",
    "..KMMRRRRPPPPPPRRRRREEEEEEMMMMMMK................",
    ".KMMRRRPPPPPPRRRRREEEEEEMMMMMMKK.................",
    ".KMRRRPPPPPRRRRREEEEEEMMMMMMKK...................",
    "KMERRPPPPRRRRREEEEEEMMMMMMKK.....................",
    "KMERRRPRRRRREEEEEEMMMMMMKK.......................",
    "KMEERRRRRREEEEEEMMMMMMKK.........................",
    "KMMEERRREEEEEEMMMMMMKK...........................",
    "KMMMEEEEEEEEMMMMMMKK.............................",
    ".KMMMEEEEEMMMMMMKK...............................",
    ".KMMMMMMMMMMMMKK.................................",
    "..KMMMMMMMMMKK...................................",
    "...KKMMMMMKK.....................................",
    ".....KKKKK......................................."
  ] };
  const body = { x: -32, y: -22, rows: [
    "..............................................KKKKK......",
    ".............................................KCAAACK.....",
    ".....KKKKKKKKKK.............................KAAAAAAAK....",
    "....KMMMMMMMMMMKKKKKK......................KAAAAAAAAAK...",
    "...KMERRRRRREEEMMMMMMKKKKKKKK..............KSAAAAAAADK...",
    "..KMRRRRRRRRRRRRRREEEMMMMMMHHKK............KSAAAAAABDK...",
    ".KMERRRRPPPPPRRRRRRRRRRREHGGGGHKK..........KSAAAAASBDK...",
    ".KMRRRPPPPPPPPPPPPPPRRRRRHWWWGHHHKKKKKKKK..KSAAAAASBDK...",
    "KMERRPPPPPPPPPPPPPPPPPPPRHGGWGHHHCCCCCCCCKKKSAAAAASBDK...",
    "KMERRRPPRRRRRPPPPPPPPPPPPHGWGGHHHMCCCCCCCCCCSAAAAASBDK...",
    "KMEERRRRRRRRRRRRRRRRPPPPRHGWGHHHHMCCCCCCCCCCSAAAAASBDK...",
    "KMMERRRRRRRRRRRRRRRRRRRRRHGGGHHHHMMCCCCCCCCCSAAAAASBDK...",
    "KMMEEERRRRRRRRRRRRRRRRRRRHGGGHHHHMAACCCCCCCCSAAAAASBDK...",
    ".KMMEEEEEERRRRRRRRRRRRRRHGGGGHHHHMMCAAAACCCCBAAAAASBDK...",
    ".KMMMEEEEEEEEEEERRRRRRRRHGGGGHHHEMMCCCCCAAACBSAAAASDDDK..",
    "..KMMMMMMEEEEEEEEEEEEERRHGGGGHHHEMMCCCCCCCCCCSSSSSBDSDK..",
    "...KMMMMMMMMMMMEEEEEEEEEHGGGGHHHMMSSSSSSSSSCCCSSSSBSSDDK.",
    "....KKMMMMMMMMMMMMMMMEEEHGGGHHHHMMSSSSSSSSSSSSSSSSSSSDDK.",
    "......KKKKMMMMMMMMMMMMMMHGGGHHHHMSSSSSSSSSSSSSSSSSSSSSDDK",
    "..........KKKKKKMMMMMMMMHHGGHHHHSSSSSSSSSSSSSSSSSSSSSSDDK",
    "................KKKKKKMMMHHGHHHHSSSSSSSSSSSSSSSSSSSSSSDK.",
    "......................KKDDHHHHHSSSSSSSSSSSSSSSSSSSSSSSDK.",
    "........................KKKHHDDDDDDSSSSSSSSSSSSSSSSSSDK..",
    "...........................KKKKDDDDDDDDSSSSSSSSSSSSSDDK..",
    "...............................KKKKKDDDDDDDSSSSSSSSDDK...",
    "....................................KKKKDDDDDDDSSSDDDK...",
    "........................................KKKKKDDDDDDDK....",
    ".............................................KKKKDDDK....",
    ".................................................KKK....."
  ] };
  const knob = { x: 1, y: -30, rows: [
    "...KKKKKKK....................",
    "..KSSSSSSSKKKKK...............",
    ".KSSCCCCCCSSSSSKKKKKK.........",
    "KBBSSSSSSSCCCCCSSSSSSKKKKK....",
    "KBBBSSSSSSSSSSSCCSSSSSSSSBK...",
    "KDBBSSSSSSSSSSSSSSSSSSSSSSBK..",
    "KDDBBBBBBBSSSSSSSSSSSSSSSSSK..",
    ".KDDBBBBBBBBBBBSSSSSSSSSSSBBK.",
    "..KDBBBBBBBBBBBBBBBBBSSSSBBBBK",
    "...KDDDDDDBBBBBBBBBBBBBBBBBBBK",
    "...KDDDDDDDDDDDBBBBBBBBBBBBBDK",
    "....KKKKKKDDDDDDDDDDDBBBBBDDDK",
    "..........KKKKKDDDDDDDDDDDDDK.",
    "...............KKKKKKDDDDDKK..",
    ".....................KKKKK...."
  ] };
  const blade = { x: 2, y: -14, rows: [
    "............KKKKK............",
    "...........KCCCCCK...........",
    "...........KCCCCCK...........",
    ".....KKKKKKCCCCCCAKKKKKK.....",
    "....KCCCCCWWWWWWWWCACCCCK....",
    "....KCCCWWWWWWCCWWWCCACCK....",
    "...KCCCWWWWCDDDDDACWCCSCCK...",
    "...KSCWWWCDDDDDDDDDACCASSK...",
    "...KSCWWCDDDCWCCCDDDACCASK...",
    "...KCWWCDDCWWWWCCCADDACCSK...",
    "...KCWWDDCWWAAAAACASDDCCAK...",
    "..KAWWCDDWWAAAAAAAAADDACABK..",
    ".KCAWWADCWAAAAAAAAAABDSCASCK.",
    ".KCCWWDDCWAAAAAAAAASSDDCASCK.",
    "KCCCWWDDCCAAAAAAAAASBDDAASCCK",
    "KSCAWWDDACAAAAAAAAASBDDAASCSK",
    "KSCAWWADAAAAAAAAAAABBDSAABCSK",
    "KSSACWCDDAAAAAAAAABBDDSAABSSK",
    ".KSDCWCDDSSAAAAAABBBDDAASDSK.",
    "..KSACWADDBSSSSBBBBDDSAABSK..",
    "...KDACCADDDBBBBBDDDSAASDK...",
    "....KSCCCADDDDDDDDDSAASBK....",
    "...KCDSACCASDDDDDSAAASBDCK...",
    "...KSCDSACCCAAAAAAAASBDCSK...",
    "...KSCCDDSAACCAAAASSDDCCSK...",
    "...KSSSSSDDSSSSSSBDDSSSSSK...",
    "....KSSSSSKDDDDDDDKSSSSSK....",
    ".....KSSSKKSCCCCCSKKSSSK.....",
    "......KKK.KSSSSSSSK.KKK......",
    "...........KSSSSSK...........",
    "............KSSSK............",
    ".............KKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 43, 1, 1);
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
    const t = frame % 42;
    const close=pulse(t,1,12,21,35);
    const twist=pulse(t,8,23,25,40);
    turn(lever,11,-4,.34*close*180/Math.PI,0,0,true);
    paint(body);
    stretch(knob,16,-19,.44+.56*Math.abs(Math.cos(twist*Math.PI*1.5)),1);
    paint(blade);
    const spin=twist*2.1;
    const dx=Math.round(3*Math.cos(spin)),dy=Math.round(3*Math.sin(spin));
    stroke(16-dx,-dy,16+dx,dy,1,"B");
    for(let i=0;i<8;i++){
      const a=spin+i*Math.PI/4;
      dot(16+Math.round(8*Math.cos(a)),Math.round(8*Math.sin(a)),"A");
    }
    return canvas;
  };
})();
return canopener_iso;
},
function(){
const icecreamscoop_iso = (() => {
  // アイスディッシャー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Z: "#098d9d",
    X: "#2dd1c5", z: "#9dffeb", Q: "#104967"
  };
  const trigger = { x: -19, y: -4, rows: [
    ".......................KKK...",
    "......................KABBK..",
    ".....................KAAABBK.",
    "....................KDAAABBDK",
    "....................KAAASBBDK",
    "...................KDAAASBBDK",
    "...................KAWASBBDDK",
    "..................KDAWASBBDK.",
    "..................KDAWABBDDK.",
    "..................KAWASBBDK..",
    ".................KDAWASBBDK..",
    ".................KAAASBBDDK..",
    "................KDAAASBBDK...",
    "................KAAASBBDDK...",
    "...............KDAAASBBDK....",
    "...............KAAASBBDDK....",
    "..............KAAASSBBDK.....",
    ".............KDAAWSBBDDK.....",
    ".............KAAWSBBDDK......",
    "............KAAAWSBBDK.......",
    "...........KAAAWSBBDDK.......",
    "..........KAAAWSBBDDK........",
    ".........KDAAWSBBDDK.........",
    ".........KASAWBBDDK..........",
    "........KASSWSBBDK...........",
    "......KKASSWSSBDDK...........",
    ".....KASSWWSSBDDK............",
    "....KASSWSSSBDDK.............",
    "...KASSWSSSBDDK..............",
    "..KASWWSSSBDDK...............",
    ".KASWSSSSBDDK................",
    "KDSWSSSBDDDK.................",
    "KDSSSSBDDDK..................",
    "KDDBBBDDKK...................",
    ".KDDDDDK.....................",
    "..KDDDK......................",
    "...KKK......................."
  ] };
  const grip = { x: -31, y: -12, rows: [
    ".................................KKKKK.......",
    "................................KBABBBK......",
    "...............................KACCCABBK.....",
    "..............................KACCCCCSBBKKK..",
    ".............................KACCCCCCABBSBBK.",
    "............................KACCCCCCCSBSSSBDK",
    "...........................KACCCWCCCASBSSSBDK",
    "..........................KACCCWCCCASSSSSBBDK",
    ".........................KACCCWCCCASSBSSSBDDK",
    "........................KACCCWCCCASSBBSSSBDK.",
    ".......................KACCCWCCCASSBBSSSBBDK.",
    "......................KACCCWCCCASSBBDSSSBDDK.",
    ".....................KACCCWCCCASSBBDDSSSBDK..",
    "....................KACCCWCCCASSBBDDSSSBBDK..",
    "...................KACCCWCWWCSSBBDDKSSSBDDK..",
    "..................KQQQQQCWWWCCBBDDKKSSSBDK...",
    ".................KQZZZZZWWWWCASDDSSSSSBBDK...",
    "...............KKQQQXXXZCCCCCASSSSSSSSBDDK...",
    "..............KQQXXzQQXXACCCASBSSSSSSBBDK....",
    ".............KQZXXzzzXQQXAAASBSSSBBDDDDDK....",
    "............KQXXXzzzXXXXQZSBBDDDDDDDDDDK.....",
    "...........KQXXzzzzXXXXXXQZQQDDDDDDKKKK......",
    ".........KKQXXzzzzXXXXXXXQZQQKKKKKK..........",
    "........KQQXXzzzzXXXXXXXXZQQQK...............",
    ".......KQZXXzzzXXXXXXXXXZZQQK................",
    "......KQXXXzzzXXXXXXXXXZZQQQK................",
    ".....KQXXXzzzXXXXXXXXXZZQQQK.................",
    "....KQXXzzzzXXXXXXXXXZZQQQK..................",
    "...KQXXzzzzXXXXXXXXXZZQQQK...................",
    "..KQXXzzzzXXXXXXXXZZZQQQK....................",
    ".KQXXzzzXXXXXXXXXZZZQQQK.....................",
    ".KQXzzzXXXXXXXXXZZQQQQK......................",
    "KQQXXzXXXXXXXXXZZXQQKK.......................",
    "KQQXXXXXXXXXXXZZXQQK.........................",
    "KQQXXXXXXXXXZZXXQQK..........................",
    ".KQQXXXXXXXZZXQQQK...........................",
    ".KQQQXXXXXZZXQQQK............................",
    "..KQQXXZZZXXQQKK.............................",
    "...KQQQXXXQQQK...............................",
    "....KQQQQQQQK................................",
    ".....KKQQQKK.................................",
    ".......KKK..................................."
  ] };
  const cup = { x: -10, y: -32, rows: [
    "....................KKKKKKK...............",
    "................KKKKWWWWWWWKKK............",
    "..............KKWWWCCWWWWWWWWWKK..........",
    "............KKWWWCCWWDDDDWWWWWWWKK........",
    "..........KKWWCCCDDDDDDDDDDDDWWWWWK.......",
    ".........KWWCCDDDDDDDDBBBBBDDDDWWWWK......",
    "........KWCCWDDDDDBBBBBBBBBBBBBDDWWWK.....",
    ".......KWCWDDDDDBBBBBBBBBBBBBBBBDDWWWK....",
    "......KCCWDDDDBBBBBBBBBBBBBBBBBBBBDWWK....",
    ".....KCWWDDDBBBBBBBBBBBSSSSSSSSBBBBWWWK...",
    "....KCWWDDDBBBBBBBBBSSSSSSSSSSSSSBBBWWCK..",
    "...KWCWDDDBBBBBBBBSSSSSSSSSSSSSSSSSBWWWK..",
    "...KCWDDDBBBBBBBSSSSSSSAAAAAAAAASSSSBWWK..",
    "..KCWWDDDBBBBBBSSSSSSAAAAAAAAAAAAASSBWWCK.",
    "..KCWDDDBBBBBBSSSSSAAAAAAAAAAAAAAAASSWWCK.",
    ".KCWWDDBBBBBBSSSSAAAAAAAAAAAAAAAAAAASWWCK.",
    ".KWWDDDBBBBBSSSSAAAAAAAAAAAAAAAAAAAAASWCK.",
    ".KWWDDBBBBBSSSSAAAAAAAAAAAAAAAAAAAAAASWCK.",
    ".KWWDDBBBBBSSSAAAAAAAAAAAAAACCCCCCCAASWCK.",
    "KCWWDDBBBBSSSSAAAAAAAAAAAACCCCCCCWCCASWCDK",
    "KCWWDDBBBBSSSAAAAAAAAAAACCCCCCCWWWCCASWBDK",
    "KCWWDDBBBSSSSAAAAAAAAAACCCCCCCWWWWCCASWBDK",
    "KCWWDDBBBSSSAAAAAAAAAACCCCCCCWWWWWCCAWCDDK",
    "KCWWDDBBBSSSAAAAAAAAACCCCCCCCWWWWCCCSWBDDK",
    "KCWWDDBBBSSSAAAAAAAACCCCCCCCCWWWCCCAWCBDDK",
    "KCWWWDBBBSSSAAAAAAACCCCCCCCCCWCCCCASWBDDDK",
    "KBCWWDBBBSSSAAAAAAACCCCCCCCCCCCCCAAWCBBDDK",
    ".KCWWWDBBBSSAAAAAAACCCCCCCCCCCCCAAWCBBDDDK",
    ".KCCWWDBBBSSAAAAAAACCCCCCCCCCCCAAWCBBDDDK.",
    ".KBCWWWDBBBSSAAAAAACCCCCCCCCCAAAWCBBDDDDK.",
    "..KBCWWWDBBSSSAAAAAACCCCCCCAAASWCBBBDDDDK.",
    "...KCCWWWWDBSSSAAAAAAAAAAAAASWWCBBBDDDDK..",
    "...KBCCWWWWWBBSSSAAAAAAAAASWWCCBBBDDDDDK..",
    "....KBBCCWWWWWWWSSSSSSSSWCCCCBBBBDDDDDK...",
    ".....KBBCCCCCWWWWWWWWWWCCCCBBBBDDDDDDK....",
    "......KBBBBBCCCCCCCCCCCCCBBBBDDDDDDDK.....",
    ".......KBBBBBBBBCCCCCCBBBBBBDDDDDDDK......",
    "........KBBBBBBBBBBBBBBBBDDDDDDDDDK.......",
    ".........KDBBBBBBBBBBBBDDDDDDDDDDK........",
    "..........KKDDDDDDDDDDDDDDDDDDDKK.........",
    "............KKDDDDDDDDDDDDDDDKK...........",
    "..............KKKDDDDDDDDDKKK.............",
    ".................KKKKKKKKK................"
  ] };
  const pins = { x: -1, y: -28, rows: [
    ".................BBBBB.",
    "................BCWWCSB",
    "................BWWWCAB",
    "................BCCCCSB",
    "................BACAASB",
    "................BSSSBBB",
    ".................BBBBB.",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".......................",
    ".BBBBB.................",
    "BCWWCSB................",
    "BWWWCAB................",
    "BCCCCSB................",
    "BACAASB................",
    "BSSSBBB................",
    ".BBBBB................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const squeeze=pulse(t,3,16,20,35);
    turn(trigger,0,4,.26*squeeze*180/Math.PI,5,0,true);
    paint(grip);
    paint(cup);
    const sweep=Math.cos(squeeze*Math.PI);
    for(const [width,color] of [[3,"D"],[1,"C"]]){
      let ax=2,ay=-3;
      for(let i=1;i<=22;i++){
        const a=Math.PI*i/22;
        const bx=10-Math.round(8*Math.cos(a)+11*Math.sin(a)*sweep);
        const by=-14+Math.round(11*Math.cos(a)-7*Math.sin(a)*sweep);
        stroke(ax,ay,bx,by,width,color);
        ax=bx;
        ay=by;
      }
    }
    paint(pins);
    return canvas;
  };
})();
return icecreamscoop_iso;
},
function(){
const citruspress_iso = (() => {
  // レモン絞り器　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#321528", W: "#fffefa", G: "#ffbb37", Y: "#ffe579",
    O: "#d9711a", H: "#8e3920", F: "#fff2c8", I: "#ffcf78",
    J: "#b2501e"
  };
  const saucer = { x: -32, y: -19, rows: [
    "......................KKKKKKKKKKKKKKK............................",
    ".................KKKKKYYYYYYYYYYYYYYYKKKKK.......................",
    "..............KKKYYYYYYYYYYYYYYYYYYYYYYYYYKKK....................",
    "...........KKKYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKK.................",
    ".........KKYYYYYYYYYYYJJJJJJJJJJJJJJJYYYYYYYYYYYKKKKKK...........",
    "........KYYYYYYYYJJJJJJJJOOOOOOOOOJJJJJJJJYYYYYYYYYYYYKKKKKKKK...",
    "......KKYYYYYYJJJJJOOOOOOOOOOOOOOOOOOOOOJJJJJFFFFFFFFFFFFFYYYYKK.",
    ".....KYYYYYYJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJYYYYYYYYYYYFFFFYOK",
    "....KYYYYYJJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJYYYYYYOOOOOOYYYK",
    "...KYYYYJJJOOOOOOOOOGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOOOOOOOOOYYYOK",
    "..KYYYYJJOOOOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOIIIYYYYOK",
    ".KYYYYJJOOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOOOIIOOYYYYOOK",
    ".KYYYJJOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOIIOOOYYYYOOOK",
    "KYYYYJOOOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOIOOOOYYYYOOOK.",
    "KYYYJJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOOYYYYYOOK..",
    "KYYYJOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOJYYYYOOOK..",
    "KYYYFOOGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOJYYYOOOK...",
    "KYYYJFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOGGGOJYYOOOK....",
    "KYYYJFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOJYYOOK.....",
    "KYYYYOFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOYYOOOK.....",
    "KOYYYJGFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGJYOOOK......",
    "KHYYYYGFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOHK......",
    "KHOYYYYGFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOOHK......",
    "KHHOYYYGGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOOOHHK......",
    ".KHOOYYYGGGFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYOOOHK.......",
    ".KHHOOYYYYGGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYOOHHK.......",
    "..KHHOOOYYYGGGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYOOOHHK........",
    "..KOHHOOOYYYYGGGFFFGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYYOOOHHHK........",
    "...KOHHHOOOYYYYYGGGFFFGGGGGGGGGGGGGGGGGGGGGYYYYYOOOHHHHK.........",
    "...KOOHHHHOOOOYYYYYYGGFFGGGGGGGGGGGGGGGYYYYYYOOOOHHHHHHK.........",
    "....KOGGHHHHOOOOOYYYYYYYYYYYYYYYYYYYYYYYYYOOOOOHHHHJJHK..........",
    "....KOOGGHHHHHOOOOOOOOYYYYYYYYYYYYYYYOOOOOOOOHHHHHJJJHK..........",
    ".....KOGGGYYHHHHHHOOOOOOOOOOOOOOOOOOOOOOOHHHHHHJJJJJHK...........",
    ".....KOGGGGGYYHHHHHHHHHOOOOOOOOOOOOOHHHHHHHHHOJJJJJJHK...........",
    "......KOGGGGGGYYYHHHHHHHHHHHHHHHHHHHHHHHHHOOOOJJJJJHK............",
    "......KOGGGGIIGGGYYYYYGHHHHHHHHHHHHHGOOOOOOOOOJJJJJHK............",
    ".......KOGGGGGIIIGGGGGYYYYYYYYYYYYGGGOOOOOOOOOJJJJHK.............",
    "........KGGGGGGGGIIIIGGGGGGGGGGGGGGGGOOOOOOOOJJJJJK..............",
    ".........KGGGOOGGGGGGIIIIGGGGGGGGGGGGOOOOOOOOJJJJK...............",
    "..........KGGGGOOGGGGGGGGGGGGGGGGGGGGOOOOOOOOJJJK................",
    "...........KGGGGGOOOGGGGGGGGGGGGGGGGGOOOOOOOJJJK.................",
    "............KKGGGGGGOOOOOOOOGGGGGGGGGOOOOOOOJKK..................",
    "..............KKGGGGGGGGGGGGOOOOOOOOOOOOOOOKK....................",
    "................KKKGGGGGGGGGGGGGGGGGOOOOKKK......................",
    "...................KKKKGGGGGGGGGGGGGKKKK.........................",
    ".......................KKKKKKKKKKKKK............................."
  ] };
  const cone = { x: -19, y: -27, rows: [
    "..............HHHHH..............",
    ".............HYYYGGH.............",
    "............HGYYYGGJH............",
    "...........HGYYFFFGOJH...........",
    "..........HGYYYYYGFOOJH..........",
    "..........HGYWYYYGGFOJH..........",
    ".........HGGYWYYYYGGOJJH.........",
    "........HGGYWYYYYYGOGGJJH........",
    "........HGGYWYYYYYGOGGGJH........",
    ".......HGGYWYYYYYYGOOGGJJH.......",
    ".......HGGYWYOYYYYYGOGGGJH.......",
    ".......HGGWYYOYYYYYGOGGGGH.......",
    "......HGGYWYYOYYYYYGOOGGGJH......",
    "......HGGYWYYOYYYYYGOOGGGGH......",
    ".....HGGGYWYYOYYYYYGGGGOGGJH.....",
    ".....HGGYWYYYOYYYYYGGGOGGGGH.....",
    "....HGGGYWYYOOYYYYYGGGOGGGGJH....",
    "....HGGGYWYYOOYYYYYYGOGGOGGGH....",
    "....HGGYYYYYOOYYYYYYGGGOGGGGH....",
    "...HGGGYYYYYOOYYYYYYGGGOGGGGGH...",
    "...HGGYYYYYOOYYYYYYYGGGOOOGGGH...",
    "..HGGGYYYYYOOYYYYYYYGGOGOGGGGJH..",
    "..HGGGYYYYYOOYYYYYYYGGGGOGGGGGH..",
    ".HGGGGYYYYYOOYYYYYYYOGGGOOOGGGJH.",
    ".HGGGYYYYYOOYYYYYYYYOGGGOOGGGGGH.",
    ".HGGGYYYYYOOYYYYYYYYOGGGOOGGGGGH.",
    "HOOGGYYYYYOOYYYYYYYYOGGGGOOOGGGGH",
    "HOOGYYYYYYOOYYYYYYYYOOGGGOOOGGGGH",
    "HOOOYYYYYOOYYYYYYYYOOOGGGOOGGGGJH",
    ".HOOGYYYYOOYYYYYYYYOOOGGOOOOJGGH.",
    ".HOOIYYOOOOYYYYYYYYOOOOGGOOOJGJH.",
    "..HGGIIOOOOYYYYYYYYOOOOGGOOJJJH..",
    "...HGGOIIIIGGYYYYYYGOOOOGGOJJH...",
    "....HHGGOOGIIIYYYYYGOOOOOOOHH....",
    "......HHGGGGGYYYYYYGOOOOOHH......",
    "........HHHHHYYYYYYGOOHHH........",
    ".............HHHHHHHHH..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 41, 1, 1);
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
    paint(saucer);
    paint(cone);
    const p=pulse(t,0,14,16,27);
    if(p)stroke(-3,-20,-3,-20+Math.round(p*20),2,"F");
    if(t>13&&t<37){
      const phase=Math.PI*(t-13)/24;
      const x=-3+Math.round(26*Math.cos(phase));
      const y=-3+Math.round(14*Math.sin(phase));
      shine(x,y,Math.min(3,t-13,37-t));
    }
    return canvas;
  };
})();
return citruspress_iso;
},
function(){
const handmixer_iso = (() => {
  // ハンドミキサー　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", Z: "#008c9a", d: "#4dcfff",
    n: "#a6f2ff"
  };
  const motor = { x: -30, y: -34, rows: [
    "....................KKK...................................",
    ".................KKKDDDKKK................................",
    "...............KKDDDBWWDDDKKK.............................",
    "..............KDDBBBWWWWWWDDDKKK..........................",
    ".............KDBBCWWWWWWWWWWWDDDKKKK......................",
    "............KDBBCWWWWWWWWWWWWWWWDDDDKKK...................",
    "............KDBCWWWWWWWWWWWWWWWWWWWBDDDKKK................",
    "...........KDBCCCCWWWWWWWWWWWWWWWWWWWWBDDDKKK.............",
    "...........KDCCCCCCCCCWWWWWWWWWWWWWWWWWWWBDDDKKK..........",
    "..........KDBCCCCCCACCCCCWWWWWWWWWWWWWWWWWWWBDDDK.........",
    "..........KDBCCCCCCABBBCCCCCWWWWWWWWWWWWWWWWWWEEDKK.......",
    "..........KDBCCCCCCABDBBBBBCCCCCWWWWWWWWWWWMEEPPEDDK......",
    "..........KDBCCCCCCABDDDDBBBBBCCCCCWWWWWWWWMPPEEPEMDK.....",
    "..........KDBCCCCCABBDKKKDDDBBBBBCCCCCWWWWWMEEEEEEEMDK....",
    ".........KKDBCCCCCABBDK..KKKDDDBBBBBCCCCCCWMEEEEEMMDK.....",
    "........KdnDBCCCCCABBDK.....KKKDDDBBBBBBCCCMMMMMMMABDK....",
    "......KKdnnDBBCCCCABBDK........KKKDDDBBBBBBCCMMMAAABDK....",
    ".....KdnnnnDBBBBCCABBDKK..........KKKDDDBBBBACAAAAABDK....",
    "...KKdnnnnWWDBBBBBBBBDnnKKK..........KKKDBBBACAAAAABDK....",
    "..KdnnnnWWnnWDBBBBBBDnnnnnnKKK.........KDBBBACAAAAABDK....",
    ".KdnnnWWnnnnnnDDBBDDnnnnnnnnnnKKK......KDBBBACAAAAABDK....",
    ".KddnnnnnnnnnnnnDDnWWWnnnnnnnnnnnKKK....KDBBACAAAAABDK....",
    ".KCddnnnnnnnnnnnnnnnnnWWWnnnnnnnnnnnKKK.KDBBACAAAAABDK....",
    ".KCddddnnnnnnnnnnnnnnnnnnWWnnnnnnnnnnnnKKDBBACAAAAABDK....",
    ".KCdddWWddnnnnnnnnnnnnnnnnnWWWnnnnnnnnnnnDBBBCAAAABBDBK...",
    "KBCCCdddWWWddnnnnnnnnnnnnnnnnnWWWnnnnnnnnDBBBBAABBBBDdBK..",
    "KBBCCCCCdBSWWWdddnnnnnnnnnnnnnnnnWWWnnnnnnDBBBBBBBDDnndBK.",
    "KBBCCCCCCBSddBSWWWddnnnnnnnnnnnnnnnnWWWnnnnDDBBBDDnnnnnBK.",
    "KBBSCCCCCBSCCBSddBSWWddnnnnnnnnnnnnnnnnWWnnnnDDDnnnnnnddBK",
    "KBBSSSCCCBSCCBSCCBSddWWWddnnnnnnnnnnnnnnnnnnnnnnnnnnndddBK",
    ".KBBSSSSSBSCCBSCCBSCddddWWWddnnnnnnnnnnnnnnnnnnnnnnnddddBK",
    ".KBBBSSSSBSSCBSCCBSCCCCCdddWWWdddnnnnnnnnnnnnnnnnnnddddZBK",
    "..KBBBBSSSSSSBSCCBSCCCCCCCCdddWWWWddnnnnnnnnnnnnnddddddZBK",
    "..KBBBBBBSSSSSSSSBCCCCCCCCCCCCddddWWWddnnnnnnnnddddddAAZBK",
    "...KBBBBBBBBZSSSSSSSSCCCCCCCCCCCCddddWWWdddddddddddAAAAZBK",
    "....KKBBBBBBBBBZSSSSSSSSCCCCCCCCCCCCddddWWWWWddddAAAAAZZBK",
    "......KKKBBBBBBBBZZSSSSSSSSCCCCCCCCCCCCddddddddAAAAAAAZZBK",
    ".........KKKBBBBBBBBZZZSSSSSSSCCCCCCCCCCCCCCAAAAAAAAAZZBBK",
    "............KKKKBBBBBBZZZZSSSSSSSCCCCCCCCCCCCADDDDDAZZBBK.",
    "................KKKBBBBBBZZZZSSSDDDDDCCCCCCCCDWWCWWDBBBK..",
    "...................KKKBBBBBBZZZDWWCWWDSCCCCCDCCCCCCCDBK...",
    "......................KKKBBBBBDCCCCCCCDSSSSDCCCCCCCCCDK...",
    ".........................KKKBDCCCCCCCCCDSSSDACCCCCCCBDK...",
    "............................KDACCCCCCCBDZZZDSCCCCCCSBDK...",
    "............................KDSCCCCCCSBDZZBDSACCCCABBDK...",
    "............................KDSACCCCABBDBBBBDAAAAASBDK....",
    ".............................KDAAAAASBDKKKKKKDAAAASDK.....",
    "..............................KDAAAASDK.....KDBWAABDK.....",
    "..............................KDBWAABDK.....KDBWAABDK.....",
    "..............................KDBWAABDK.....KDBAAABDK.....",
    "..............................KDBAAABDK......KDDDDDK......",
    "...............................KDDDDDK........KKKKK.......",
    "................................KKKKK....................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 42, 1, 1);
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
    const t = frame % 32;
    for(const k of [13,1]){
      const spin=Math.sin(t*Math.PI/8+k*.14);
      const x=k===1?4:18,y=k===1?15:14;
      const widths=[5,Math.round(4*spin)];
      for(const [size,color] of [[3,"D"],[1,"A"]]){
        for(const w of widths)for(const side of [-1,1]){
          const u=x+side*w;
          stroke(x,y,u,y+4,size,color);
          stroke(u,y+4,u,y+10,size,color);
          stroke(u,y+10,x+side,y+14,size,color);
          stroke(x+side,y+14,x,y+14,size,color);
        }
      }
      const gleam=x+Math.round(spin*4);
      stroke(gleam,y+5,gleam,y+9,1,"W");
    }
    paint(motor);
    return canvas;
  };
})();
return handmixer_iso;
},
function(){
const foodcontainer_iso = (() => {
  // 保存容器　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", B: "#485184", S: "#778fbf", A: "#abc7ea",
    C: "#daefff", W: "#ffffff", Z: "#158f96", X: "#2fd4b4",
    z: "#9effe4", Q: "#104a64"
  };
  const tub = { x: -29, y: -15, rows: [
    "................................KKKKK......................",
    ".............................KKKCCCCCKKK...................",
    "...........................KKCCBBBBBBBCCKK.................",
    ".........................KKCCBBBBAAABBBBCCKK...............",
    ".......................KKCCBBBBAAAAAAABBBBCCKK.............",
    ".....................KKCCBBBBAAAAAAAAAAABBBBCCKK...........",
    "...................KKCCBBBBAAAAAAAAAAAAAAABBBBCCKK.........",
    ".................KKCCBBBBAAAAAAAAAAAAAAAAAAABBBBCCKK.......",
    "...............KKCCBBBBAAAAAAAAAAAAAAAAAAAAAAABBBBCCKK.....",
    ".............KKCCBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAABBBBCCKK...",
    "...........KKCCBBBBAAAAAAAAAAAAAACCCAAAAAAAAAAAAAABBBBCCK..",
    ".........KKCCBBBBAAAAAAAAAAAAAACCCCCCCAAAAAAAAAAAAAABBBBCK.",
    ".......KKCCBBBBAAAAAAAAAAAAAACCCCCCCCCCCAAAAAAAAAAAAAABBBCK",
    ".....KKCCBBBBAAAAAAAAAAAAAACCCCCCCCCCCCCCCAAAAAAAAAAAAAABCK",
    "...KKCCBBBBAAAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCAAAAAAAAAAAACSK",
    "..KCCBBBBAAAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCAAAAAAAACASSK",
    ".KCBBBBAAAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCAAAACAABBSK",
    "KCBBBAAAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBASSK",
    "KCBAAAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACBBAAASSK",
    "KACAAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACBBAAAAASSK",
    "KBCCCAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACBBWWAAAWASSK",
    "KCBBCCCAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCACBBWWCAAAAWASSK",
    "KCCCBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBWWCCAAAAAWAASK",
    "KCCCWCBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBWWCCCCAAAAAWAASK",
    "KCCCWWWCBBCCCCCCCCCCCCCCCCCCCCCCCCCCCAABBWWCCCCCAAAAAAWAASK",
    "KCCCWWWWWCBBCCCCCCCCCCCCCCCCCCCCCCCACBBWWACCCCCCAAAAAAWAASK",
    "KCCCWWWWWCCCBBCCCCCCCCCCCCCCCCCCCACBBWWAACCCCCCAAAAAAAWAASK",
    "KCCCWWWWWCCCCCBBCCCCCCCCCCCCCCCACBBWWAAAACCCCCCAAAAAAAWAASK",
    "KACCWWWWWCCCCCCCBBCCCCCCCCCCCACBBWWCAAAACCCCCCCAAAAAAAAAASK",
    "KACCWWWWWCCCCCCCCCBBWWCCCCCACBBWWCCCAAAACCCCCCAAAAAAAAAAABK",
    "KACCWWWWWCCCCCCCCCCCBBWWWAABBWWCCCCAAAACCCCCCCAAAAAASSAABBK",
    "KACCWWWWCCCCCCCCCCCCWWBBBBBWWCCCCCCAAAACCCCCCAAAAASSAABBBBK",
    "KACCWWWWCCCCCCCCCCCCWWWWWAAACCCCCCAAAACCCCCCCAAASSAABBBBBK.",
    "KASCWWWWCCCCCCCCCCCCWWWWWAAACCCCCCAAAACCCCCCAASSAABBBBBBK..",
    "KBCSSWWWCCCCCCCCCCCCWWWWWAAACCCCCAAAACCCCCCCSSAABBBBBBKK...",
    "KBCACSSWCCCCCCCCCCCCWWWWWAAACCCCCAAAACCCCCSSAABBBBBBKK.....",
    "KBBBAACSSCCCCCCCCCCCWWWWWAAACCCCAAAACCCCSSCABBBBBBKK.......",
    ".KBBBBAACSSCCCCCCCCCWWWWWAAACCCCAAAACCSSCCBBBBBBKK.........",
    "..KBBBBBAACSSCCCCCCCWWWWWAAACCCAAAACSSCCBBBBBBKK...........",
    "...KKBBBBBAACSSCCCCCWWWWWAAACCCAAASSCCBBBBBBKK.............",
    ".....KKBBBBBAACSSCCCWWWWWAAACCAASSCCBBBBBBKK...............",
    ".......KKBBBBBAACSSCWWWWWAAACCSSCCBBBBBBKK.................",
    ".........KKBBBBBAACSSWWWWAAASSCCBBBBBBKK...................",
    "...........KKBBBBBAAWSSSSSSSCCBBBBBBKK.....................",
    ".............KKBBBBBAAWWWAAABBBBBBKK.......................",
    "...............KKBBBBBAWWABBBBBBKK.........................",
    ".................KKBBBBBBBBBBBKK...........................",
    "...................KKKBBBBBKKK.............................",
    "......................KKKKK................................"
  ] };
  const lid = { x: -31, y: -16, rows: [
    "...............................KKKKKKKK........................",
    ".............................KKWWWWWWWWKKK.....................",
    "...........................KKWWzzzzzzzzzzzKK...................",
    ".........................KKWWzzzzzXXXXXzzzzzKK.................",
    ".......................KKWWzzzzXXZZZZZZZXXzzzzKK...............",
    ".....................KKWWzzzzXXZWXXXXXXXZZXXzzzzKK.............",
    "...................KKWWzzzzXXZWWXXXXXXXXXXZZXXzzzzKK...........",
    ".................KKWWzzzzXXZWWXXXXXzzzzzXXXXZZXXzzzzKK.........",
    "...............KKWWzzzzXXZWWXXXXXzzXXXXXzzXXXXZZXXzzzzKK.......",
    ".............KKWWzzzzXXZWWXXXXXzzXXXXXXXXXzzXXXXZZXXzzzzKK.....",
    "...........KKWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXzzXXXXZZXXzzzzKK...",
    ".........KKWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXzzXXXXZZXXzzzzK..",
    ".......KKWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXXXXXzzXXXXZZXzzzzK.",
    ".....KKWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXzzXXXZZXzzzzK",
    "...KKWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXzzzzK",
    "..KWWzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXzzzzZK",
    "..KzzzzXXZWWXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZK",
    ".KzzzzXZZWXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZK",
    "KzzzzXZZXXXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZZZK",
    "KzzzzXZZXXXzzXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZZZZZK",
    "KXzzzzXZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZZZQQZQK",
    "KXXzzzzXXZZXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZZZQQZZQK.",
    "KXXXXzzzzXXZZXXXXXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZZZZZZQQZZQQK..",
    "KXXXXXXzzzzXXZZXXXXXXXXXXXXXXXXXXXXXXXZZXXzzzzZQZZZZQQZZQQKK...",
    "KXXXXXXXXzzzzXXZZXXXXXXXXXXXXXXXXXXXZZXXzzzzZQXQZZQQZZQQKK.....",
    "KQXQQXXXXXXzzzzXXZZXXXXXXXXXXXXXXXZZXXzzzzZQXzzQQQZZQQKK.......",
    ".KQXXQQXXXXXXzzzzXXZZXXXXXXXXXXXZZXXzzzzZQXzzXXQZZQQKK.........",
    "..KQQXXQQXXXXXXzzzzXXZZXXXXXXXZZXXzzzzZQXzzXXXQQQQKK...........",
    "...KKQQXXQQXXXXXXzzzzXXZZZZZZZXXzzzzZQXzzXXXXXQQKK.............",
    ".....KKQQXXQQXXXXXXzzzzzXXXXXzzzzzZQXzzXXXXXXQQQK..............",
    ".......KKQQXXQQXXXXXXzzzzzzzzzzzZZZQXXXXXXXQQQQK...............",
    ".........KKQQXXQQXXXXXXXXzzzZZZZZZZQQXXXXQQQQKK................",
    "...........KKQQXXQQXXXXXXXZZZZZZZZQQQXXQQQQKK..................",
    ".............KKQQXXQQXXXXXZZZZZZQQZZQQQQQKK....................",
    "...............KKQQXXQQXXXZZZZQQZZQQQQQKK......................",
    ".................KKQQXXQQQQQQQZZQQKKQKK........................",
    "...................KKQQQQXZZQQQQKK..K..........................",
    ".....................KKKKQQQKKKK...............................",
    ".........................KKK..................................."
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
    const t = frame % 42;
    paint(tub,0,-5);
    const lift=pulse(t,2,12,17,25)+.14*pulse(t,25,27,28,32);
    turn(lid,-24,0,-.19*lift*180/Math.PI,0,-10,true);
    return canvas;
  };
})();
return foodcontainer_iso;
}
]);
