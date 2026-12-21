window.pixelBatch("1341-iso",[
function(){
const anchor_iso = (() => {
  // いかり　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#344061", S: "#5c7299",
    A: "#abc2df", C: "#daefff", W: "#fffef9", q: "#363047"
  };
  const anchor = { x: -28, y: 2, rows: [
    "........................KKKKKKKKK........................",
    ".......................KAAAAAAAAAK.......................",
    ".......................KBAAAAAAADK.......................",
    ".......................KBSSAAABDDK.......................",
    "...........KKK.........KBSSSBBBDDK.........KKK...........",
    "..........KqqqKKKKKKKKKKBSSSBBBDDKKKKKKKKKKqqqK..........",
    ".........KqDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDqK.........",
    "........KqDAASDSSSSSSSSSSSSSSSSSSSSSSSSSSSDAASDqK........",
    ".......KqDAAAASDACCCCCCCCCCCCCAAAAAAAAAAADAAAASDqK.......",
    "......KqDAAAAASBDSSSSSSSSSSSSSSSSSSSSSSSDAAAAASBDqK......",
    "......KqDAAAASSBDSSSSSSSSSSSSSSSSSSSSSSSDAAAASSBDqK......",
    "......KqDSAASSSBDSSSSSSSSSSSSSSSSSSSSSSSDSAASSSBDqK......",
    "......KqDSSSSSBDDBBBBBBBBBBBBBBBBBBBBBBBDSSSSSBDDqK......",
    "......KqDBSSBBBDDBBBBBBBBBBBBBBBBBBBBBBBDBSSBBBDDqK......",
    "......KqqDBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBBDDDqqK......",
    ".......KqqDDDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDqqK.......",
    "........KqqDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqDDDqqK........",
    ".........KqqqqqqqqqqqqqqBASSBBBDDqqqqqqqqqqqqqqK.........",
    "..........KqqqKKKKKKKKKKBASSBBBDDKKKKKKKKKKqqqK..........",
    "...........KKK.........KBASSBBBDDK.........KKK...........",
    ".......................KBASSBBBDDK.......................",
    "......K................KBASSBBBDDK................K......",
    ".....KSK...............KBASSBBBDDK...............KBK.....",
    ".....KBSK..............KBASSBBBDDDK.............KBDK.....",
    "....KSBBSK............KDBASSBBBDDDK............KBDDBK....",
    "....KACBBSK...........KDBASSBBBDDDK...........KBDDASK....",
    "...KSACBBBSK..........KDBASSBBBDDDK..........KBDDDASBK...",
    "...KSCAABBBK..........KDBASSBBBDDDK..........KDDDSSABK...",
    "...KACAABBBSK.........KDBASSBBBDDDK.........KBDDDSSASK...",
    "..KSACAAABBBSK........KDBASSBBBDDDK........KBDDDSSSASBK..",
    "..KACAAAABBBBSK.......KDBASSBBBDDDK.......KBDDDDSSSSASK..",
    "..KACAASSSSBBBSK......KDBASSBBBDDDK......KBDDDBBBBSSASK..",
    ".KSAAASBSSSSSqqK......KDBSSSBBBDDDK......KqqBBBBBDBSSSBK.",
    ".KAAABBBSSSSqKK.......KDBSSSBBBDDDK.......KKqBBBBDDDSSSK.",
    "KSASBBBBBSSSK.........KDBSSSBBBDDDK.........KBBBDDDDDBSBK",
    "KSBBBqBBBSSSSK........KDBSSSBBBDDDK........KBBBBDDDqDDDBK",
    "KBBqqKBBBBSSSSK.......KDBSSSBBBDDDK.......KBBBBDDDDKqqDDK",
    "KqqKKKqBBBSSASK.......KDBSSSBBBDDDK.......KBSBBDDDqKKKqqK",
    ".KK...KBBBBSSASKK.....KDBSSSBBBDDDK.....KKBSBBDDDDK...KK.",
    "......KqDBBSSSASSKK...KDBSSSBBBDDDK...KKBBSBBBDDqqK......",
    ".......KBDBBSSSASSSKKKKDBSSSBBBDDDKKKKBBBSBBBDDqDK.......",
    ".......KqBDBBBSSAASSSSSDBSSSBBBDDDBBBBBSSBBDDDqDqK.......",
    "........KqBDBBBBSSAASSSDBSSSBBBDDDBBBSSBBDDDDqDqK........",
    ".........KqBDBBBBBSSAAADBSSSBBBDDDSSSBBDDDDDqDqK.........",
    "..........KqBDBBBBBBBSSDBBSSBBBDDDBBDDDDDDDqDqK..........",
    "...........KqBDDBBBBBBBDBBSSBBBDDDDDDDDDDqqDqK...........",
    "............KqBBDDBBBBBBDBBSBBBDDDDDDDDqqDDqK............",
    ".............KqqBBDDBBBBBDBBBBDDDDDDDqqDDqqK.............",
    "..............KKqqBBDDDDBBDBBBDDDqqqqDDqqKK..............",
    "................KKqqqBBBDDDDBDDqqDDDqqqKK................",
    "..................KKKqqBBBBDDDDDDDqqKKK..................",
    ".....................KKqqBBBDDDDqqKK.....................",
    ".......................KKqqBBDqqKK.......................",
    ".........................KKqqqKK.........................",
    "...........................KKK..........................."
  ] };
  const ring = { x: -9, y: -8, rows: [
    "......KKKKKKK......",
    "....KKACCCAAAKK....",
    "...KCCCWWCCAAASK...",
    "..KCCWWDDDDDAASSK..",
    ".KACWCDDDDDDDASSBK.",
    ".KCCWDDDKKKDDDSSBK.",
    "KACWCDAK...KADSSBDK",
    "KAACCDK.....KDSSBDK",
    "KAAAAAK.....KASBBDK",
    "KSAAADK.....KDSBBDK",
    "KSAAAAAK...KASBBDDK",
    ".KSSSAADKKKDSBBDDK.",
    ".KBSSSSSSSSBBBDDDK.",
    "..KBBSSSBBBBBDDDK..",
    "...KDBBBBBBDDDDK...",
    "....KKDDDDDDDKK....",
    "......KKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 16, 1, 1);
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
    const step=Math.round(3*Math.sin(t*Math.PI/28));
    turn(anchor,0,0,step*1.72,0,0,true);
    paint(ring);
    for(const side of [-1,1]){
      const glow=side>0?pulse(t,8,13,15,21):pulse(t,35,41,44,49);
      if(glow)shine(side*22-step,28+Math.round(side*step*.66),Math.round(2*glow));
    }
    return canvas;
  };
})();
return anchor_iso;
},
function(){
const lifebuoy_iso = (() => {
  // 救命浮き輪　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", S: "#6b769b", A: "#98b0d6", C: "#dcf1ff",
    W: "#fffef9", R: "#ff492c", E: "#c21734", M: "#86122b",
    P: "#ff8760", I: "#ffdf9e"
  };
  const ring = { x: -27, y: -24, rows: [
    "....................KKKKKKKKKKKKKKK.....................",
    ".................KKKIIIIIIPPPPPRRRRKKK..................",
    "...............KKIIIIIIIIIPPPPPPPRRRRRKK................",
    "............KKKIIIIIIIIIIPPPPPPPPPPRRRRRKKK.............",
    "..........KKWWWWIIIIPPPWWWWWWWPPPPPRRRRRRWCKK...........",
    ".........KWWWWWWIPPPWWWPPPPPPPPRRRRRRRRRWWWCCK..........",
    "........KWWWWWWWPPPPPPPRRRRRRRRRRRRRRRRWWWWWCCK.........",
    ".......KWWWWWWWWPPPRRRRRRRRRRRRRRRRRRRRWWWWWWCCK........",
    "......KWWWWWWWWWWRRRRRRRRRRRRRRRRRRRRRWWWWWWWWCCK.......",
    ".....KWWWWWWWWWWWWRRRRRRRRRRRRRRRRRRRWWWWWWWWWWCAK......",
    "....KWWWWWWWWWWWWWRRRRRRRRRRRRRRRRRRRWWWWWWWWWWCCAK.....",
    "...KWWWWWWWWWWWWWWWRRRRRRRRRRRRRRRRRWWWWWWWWWWWWCCAK....",
    "...KIWWWWWWWWWWWWCCCRRRRRRRRRRRRRRRCWWWWWWWWWWWWCCRK....",
    "...KIWWWWWWWWWWWCCCCRREEEEEEEERRRRRCCWWWWWWWWWWWRRRSK...",
    "..KRWWWIPWWWWWWCCCCAAEEEMMMMMEEERRCCCWWWWWWWWWRRRRRRK...",
    "..KIWWWPPRWWWWCCCCAAAAMMEEEEEEEMEACCCCWWWWWWWRRRRRRRK...",
    ".KRIWWWPRRRRWCCCCAAASSEEMMMMMMMEEAACCCWWWWWRRRRRRRRRRK..",
    ".KRIWWWPRRRRRRCCAAASSASMMMMMMMMMMAAACCCWWRRRRRRRRRRRRK..",
    "KRRIWWWRRRRRRRRRAASSASSMMKKKKKKKMMAACCCRRRRRRRRRRRRRREK.",
    "KRRIWWRRRRRRRRRREMSASSSKK.......KKSAARRRRRRRRRRRRRRRREK.",
    "KRRIWWRRRRRRRRREEMASSSK...........KSARRRRRRIRRRRRRRRREMK",
    "KRRIWWRRRRRRRRREEEMSSK.............KSERRRRRIRRRRRRRRREMK",
    "KRRIWWRRRRRRRRREEMMSK...............KSRRRPRIRRRRRRRRREMK",
    "KRRIWWIRRRRRRRREEMMK.................KRRRPIRRRRRRRRRREMK",
    "KRRRIWIRRRRRRRRREMK..................KRRRPIRRRRRRRRRREMK",
    "KRRRIIIRRRRRRRRREMK..................KRRRPIRRRRRRRRRREMK",
    "KRRRRRRRRRRRRRRREMK..................KRRRPRIRRRRRRRRREMK",
    "KRRRRRRRRRRRRRRRRMK..................KRPPPRIRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRRRRK.................KRPPPPPIRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRRRRAK...............KWPPPPPRRRRRRRRRREMMK",
    "KRRRRRRRRRRRRRRRCCCAK.............KWWWWPPPRRRRRRRRREEMMK",
    "KERRRRRRRRRRRRWWWWCCCK...........KWWWWWWWPRRRRRRRRREEEMK",
    ".KRRRRRRRRRRWWWWWWWWWCKK.......KKWWWWWWWWWWRRRRRRREEMMMK",
    ".KERRRRRRRWWWWWWWWWWWWRRKKKKKKKPPWWWWWWWWWWWWRRRRREEEMMK",
    "..KRRRRRRWWWWWWWWWWWWRRRRRRPPPPPPPWWWWWWWWWWWCRRREEMMMK.",
    "..KERRRWWWWWWWWWWWWWRRRRPPPPPPPPPPPWWWWWWWWWCCCCEEMEMMK.",
    "...KRCCCWWWWWWWWWWWWRRRPPPPPPPPPPPPWWWWWWWWCCCCAAAMMMK..",
    "...KACCCCWWWWWWWWWWRRRRPPPPPPPPPPPPPWWWWWWCCCCAAASSMMK..",
    "...KAACCCCCWWWWWWWRRRRRRRPPPPPPPPRRRRWWWWCCCCAAAASAMK...",
    "....KAACCCCCWWWWWWRRRRRRRRRRRRRRRRRRRWWCCCCCAAAASASSK...",
    "....KSAAACCCCCCWWRRRRRRRRRRRRRRRRRRRRRCCCCAAAASSASSSK...",
    ".....KSAAACCCCCCRRRRRRRRRRRRRRRRRRRRRRRCCAAAASSASSSK....",
    "......KSAAAACCCCRRRRRRRRRRRRRRRRRRRRRRRAAAAASSASSSK.....",
    ".......KSAAAAACRRRRRRRRRRRRRRRRRRRRRRREEAASSSASSSK......",
    "........KSAAAAERRRRRRRRRRRRRRRRRRRRREEEEMSSAASSSK.......",
    ".........KSSAAEEEEERRRRRRRRRRRRREEEEEEMMEAASSSSK........",
    "..........KSSSSEEMEEEEEEEEEEEEEEEEEMMMEEMMSSSSK.........",
    "...........KKSSMMEEEMMEEEEEEEEMMMMMEEEMMMMSSKK..........",
    ".............KKKMMMMEEEEEEEEEEEEEEEMMMMMMKKK............",
    "................KKMMMMMMMMMMMMMMMMMMMMMKK...............",
    "..................KKKMMMMMMMMMMMMMMMKKK.................",
    ".....................KKKKKKKKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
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
    const t = frame % 56;
    const phase=t*Math.PI/28, bob=Math.round(1.6*Math.sin(phase));
    for(const [width,color] of [[5,"K"],[3,"S"],[2,"C"]]){
      const cord=a=>{
        const radius=26.7+2.9*Math.cos(4*a);
        const fall=1.8*Math.sin(phase-.8)+1.5*Math.cos(a)**2;
        return [Math.round(Math.cos(a)*radius),2+Math.round(Math.sin(a)*radius*.95+fall)];
      };
      for(let i=0;i<64;i++){
        const a=cord(i*Math.PI/32), b=cord((i+1)*Math.PI/32);
        stroke(a[0],a[1],b[0],b[1],width,color);
      }
    }
    paint(ring,0,bob);
    return canvas;
  };
})();
return lifebuoy_iso;
},
function(){
const shipswheel_iso = (() => {
  // 舵輪　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#c36b32", H: "#703422", T: "#e99147", F: "#ffe6a9",
    I: "#ffc779", J: "#9c4926"
  };
  const wheel = { x: -23, y: -20, rows: [
    ".................KKKKKKKKKKKKK.................",
    "..............KKKHHHFFFFFFFFHHKKK..............",
    "............KKHHIITTTTTTTTTTTTOHHKK............",
    "..........KKHHIITTTTTTTTTTTTTTTTTHHKK..........",
    ".........KHHIITTTTTJJJJJJJJJTTTTTTTHHK.........",
    ".......KKHIITTTTJJJJJJJJJJJJJJJTTTTTTHKK.......",
    "......KHIITTTTJJJJIIIHHHHHIIIJJJJTTTTTHHK......",
    ".....KHHTTTTJJJIIHHHHHHHHHHHHHIIJJJTTTTHHK.....",
    "....KHHTTTTJJIIHHHHHHKKKKKHHHHHHIIJJTTTTHHK....",
    "....KHTTTTJJIHHHHKKKK.....KKKKHHHHIJJTTTTHK....",
    "...KHFTTTJJIHHHKK.............KKHHHIJJTTTTHK...",
    "..KHFTTTJJIHHKK.................KKHHIJJTTTTHK..",
    "..KHFTTJJIHHK.....................KHHIJJTTTHK..",
    ".KHFTTTJIHHK.......................KHHIJTTTTHK.",
    ".KHFTTJJIHK.........................KHIJJTTTHK.",
    ".KOFTTJIHK...........................KHIJTTTOK.",
    "KHFTTTJIHK...........................KHIJTTTTHK",
    "KHFTTJJHK.............................KHJJTTTHK",
    "KHTTTJIHK.............................KHIJTTTHK",
    "KHTTTJIK...............................KIJTTTHK",
    "KHTTTJIK...............................KIJTTTHK",
    "KHTTTJIK...............................KIJTTTHK",
    "KHTTTJIK...............................KIJTTTHK",
    "KHOTTJJK...............................KJJTTOHK",
    "KHOTTTJIK.............................KIJTTTOHK",
    "KHOTTTJIK.............................KIJTTTOHK",
    "KHHOTTJJIK...........................KIJJTTOHHK",
    ".KHOTTTJIK...........................KIJTTTOHK.",
    ".KHHOTTJJIK.........................KIJJTTOHHK.",
    ".KHHOOTTJJIK.......................KIJJTTOIHHK.",
    "..KHHOOTTJJIK.....................KIJJTTOIHHK..",
    "..KHHHOOTTJJIKK.................KKIJJTTOIHHHK..",
    "...KHHHOOTTJJIIKK.............KKIIJJTTOIHHHK...",
    "....KHHHOOTTJJJIIKKKK.....KKKKIIJJJTTOIHHHK....",
    "....KHHHHOOOTTJJJJIIIKKKKKIIIJJJJTTOIIHHHHK....",
    ".....KHHHHOOOOTTJJJJJJJJJJJJJJJTTOOIOHHHHK.....",
    "......KHHHHHOOOOOTTJJJJJJJJJTTOOOOOHHHHHK......",
    ".......KKHHHHHOOOOOOOOOOOOOOOOOOOHHHHHKK.......",
    ".........KHHHHHHOOOOOOOOOOOOOOOHHHHHHK.........",
    "..........KKHHHHHHHHHHOOOHHHHHHHHHHKK..........",
    "............KKHHHHHHHHHHHHHHHHHHHKK............",
    "..............KKKHHHHHHHHHHHHHKKK..............",
    ".................KKKKKKKKKKKKK................."
  ] };
  const grip = { x: -4, y: -4, rows: [
    "...KKK...",
    "..KITTK..",
    ".KIFITOK.",
    "KTIITTOJK",
    "KTTTTOJJK",
    "KOOOOJJHK",
    ".KJJJJHK.",
    "..KJHHK..",
    "...KKK..."
  ] };
  const hub = { x: -9, y: -9, rows: [
    ".......KKKKK.......",
    ".....KKGGGGGKK.....",
    "...KKGGWGGGGGGKK...",
    "..KGGWWYYYYGGGGGK..",
    ".KGGWYHHTTTHHGGGGK.",
    ".KGWYHTIIITTOHGOGK.",
    "KGGYHHIIIYTTOHHOHGK",
    "KGGGHTIIWWYTOJHOHGK",
    "KIGGHTTYWYYOOJHOHIK",
    "KIGGHOTTYGGOJHHOHIK",
    "KIGGHHOOOOOJHHHHHIK",
    "KJIGGHJJJJJHHHHYIHK",
    "KJIIOGHHHHHHHHYIIHK",
    ".KOIIOOOOOHHHYIIHK.",
    ".KOOOIIHHHHHIIJHHK.",
    "..KOOOOIIIIIJJJHK..",
    "...KKOOOOOOOJJKK...",
    ".....KKOOOOOKK.....",
    ".......KKKKK......."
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
    const spin=pulse(t,5,26,29,58)+.14*pulse(t,24,31,32,41)-.08*pulse(t,55,60,61,68);
    const bolts=[];
    for(let i=0;i<8;i++){
      const a=Math.PI/4*i+spin,u=Math.cos(a),v=Math.sin(a)*.88;
      const x=Math.round(28*u), y=Math.round(28*v);
      stroke(0,0,x,y,5,"K");
      stroke(0,0,x,y,3,"H");
      stroke(-1,-1,x-1,y-1,2,"T");
      stroke(-1,-1,x-1,y-1,1,"I");
      paint(grip,x,y);
      bolts.push([Math.round(19*u),Math.round(19*v)]);
    }
    paint(wheel);
    for(const [x,y] of bolts){
      disc("H",x,y,2);
      disc("G",x,y,1);
      dot(x,y-1,"F");
    }
    paint(hub);
    return canvas;
  };
})();
return shipswheel_iso;
},
function(){
const fishhook_iso = (() => {
  // 釣り針　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9"
  };
  const loop = { x: -9, y: -8, rows: [
    "......KKKKKKK.......",
    "....KKCCCCCCAKK.....",
    "...KCWWWWWCCCASK....",
    "..KCWWWWWWCCCAASK...",
    ".KCWWWWDDDDDCAASBK..",
    ".KCWWWDDDBDDDAASSBK.",
    "KCCWWWDBBBKBDAASSBK.",
    "KCCCWDBBKK.KKDASSBBK",
    "KACCCABK....KASSBDBK",
    "KACCCABK....KASSBDBK",
    "KSAACAAKK.KKAASBDDBK",
    ".KAAAAAAAKAAASBBDBBK",
    ".KSSSAAAAAAABBBDDBK.",
    "..KBSSSSSSBBBDDDBBK.",
    "...KDBBBBBBDDDDBBK..",
    "....KBDDDDDDDBBBK...",
    ".....KKBBBBBBBKK....",
    ".......KKKKKKK......"
  ] };
  const hook = { x: -7, y: 2, rows: [
    ".....KKKKK.................................",
    "....KAAABBK................................",
    "...KACCCABBK...............................",
    "..KDDDDDDDDDK..............................",
    ".KDDCCWWWCCDDK.............................",
    "KDCWWWWWWWWWCDK............................",
    "KDWWWWWWWWWWWDK............................",
    "KDWWWWWWWWWWWDK............................",
    "KDAWWWWWWWWSBDK............................",
    "KDAWWWWWWAASBDK............................",
    "KDSAWWWWWAABBDK............................",
    "KDSAAAAAASSBBDK............................",
    ".KDDAAAAASSDDK.............................",
    "..KSDDDDDDDDK..............................",
    "..KSAWCCASBDK........................K.....",
    "..KSAWCCASBDK.......................KAK....",
    "..KSAWCCASBDK.......................KAK....",
    "..KSAWCCASBDK......................KAABK...",
    "..KSAWCCASBDK......................KACAK...",
    "..KSAWCCASBDK.....................KBACAK...",
    "..KSAWCCASBDK.....................KBAWABK..",
    "..KSAWCCASBDK.....................KACWABK..",
    "..KSAWCCASBDK....................KBACWABBK.",
    "..KSAWCCASBDK....................KBACWABBK.",
    "..KSAWCCASBDK...................KBCACWAABK.",
    "..KSAWCCASBDK...................KCAACWCABBK",
    "..KSAWCCASBDK..................KBCAACWCABBK",
    "..KSAWCCASBDK..................KCAACCWCABBK",
    "..KSACCCASBDK.................KCAAACCWCASBK",
    "..KSACCCASBDK................KCAAABCCWCASBK",
    "..KSACCCASBDK...............KBCAABACCWCASBK",
    "..KSACCCASBDK...............KCABBKACCCCASBK",
    "..KSACCCASBDK..............KBABBKBACCCCSBBK",
    "..KSACCCCABBK...............KKKKKBCCCCCSBBK",
    "..KSACCCCABBDK.................KDBCCCCASBBK",
    "..KDSACCCABBDK.................KAACCCCASBBK",
    "..KDSACCCCABBK................KDAACCCASBBDK",
    "..KDSACCCCABBDK...............KABAACCASBBDK",
    "...KDSACCCCABBK..............KDABBACASBBBK.",
    "...KDSACCCCABBDK.............KAABBAAASBBBK.",
    "...KDDSACCCCABBKK...........KDAACCBASBBBK..",
    "....KDSACCCCCAABBKK.......KKAAACCCASBBBBK..",
    "....KDDSACCWCCCAABBKKK.KKKAACACCCCASBBDK...",
    ".....KDSSACCWWCCCAAABBKAAACAACCCCASBBBDK...",
    ".....KDDSSACCCWCCAAAAAACCAACCCCCASSBBDK....",
    "......KDDSSAACCCCCCCAAAAACCCCCAASSBBDDK....",
    ".......KDDSSSACCCCCCCCCCCCCCAASSSBBDDK.....",
    "........KDDBSSSACCCCCCCCCCCASSSBBBDDK......",
    ".........KDDDBSSSSCCCCCCASSSSBBBDDDK.......",
    "..........KDDDDBSSSSSSSSSSSBBBDDDDK........",
    "...........KKDDDDDBSSSSSBBBDDDDDKK.........",
    ".............KKDDDDDDDDDDDDDDDKK...........",
    "...............KKKDDDDDDDDDKKK.............",
    "..................KKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 25, y + 16, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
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
    const angle=Math.sin(t*Math.PI/32)*.145;
    const offset=y=>Math.round(y*angle);
    bend(hook,(j,y)=>offset(y));
    paint(loop);
    const u=t-11;
    if(u>=0&&u<25){
      const a=Math.min(Math.PI*.5,u*.13);
      const x=15+Math.round(15*Math.sin(a));
      const y=u<12?36+Math.round(14*Math.cos(a)):36-Math.round((u-12)*1.1);
      shine(x+offset(y)-(u>19?1:0),y,u>20?1:2);
    }
    return canvas;
  };
})();
return fishhook_iso;
},
function(){
const fishingfloat_iso = (() => {
  // 釣り浮き　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffbf2f",
    Y: "#ffec76", O: "#ca7026", H: "#733828", J: "#aa5128"
  };
  const bobber = { x: -19, y: -29, rows: [
    ".................KKKKK.................",
    "................KWWWPPK................",
    "...............KPWWWPPPK...............",
    "..............KPPPPPPPPPK..............",
    "..............KRPPPPPPPMK..............",
    "..............KRRPPPPPEMK..............",
    "..............KRRPRRRREMK..............",
    "..............KRYPYYYYYMK..............",
    "..............KYYYYYYYYYK..............",
    "..............KJJYYYYYJJK..............",
    "..............KGYJJJJJJJK..............",
    "..............KEYYYYYGJMK..............",
    "............KKMGRRRRREMGMKK............",
    "..........KKRMMOGGRRRGGHMMRKK..........",
    "........KKRRRMMJGGGGGGJHMMRRRKK........",
    ".......KRRRRPMMJOGGGGOHHMMRRRREK.......",
    "......KRRPPPPPMMOOOOOJHMMRRRRRREK......",
    ".....KRRPPPPPPPPPOOOOJRRRRRRRRRREK.....",
    "....KRRPPPWWWWWPPPPPPRRRRRRRRRRRREK....",
    "...KRRPPPWWWWWWPPPPPPRRRRRRRRRRRREEK...",
    "...KRRPPWWWWWWWPPPPPPRRRRRRRRRRRRREK...",
    "..KRRPPWWWWWWWPPPPPPPRRRRRRRRRRRRREEK..",
    ".KRRRPWWWWWWWPPPPPPPPRRRRRRRRRRRRREEMK.",
    ".KRRRPWWWWWWPPPPPPPPPRRRRRRRRRRRRREEEK.",
    ".KRRPPWWWWWPPPPPPPPPRRRRRRRRRRRRRREEEK.",
    "KRRRPPPPPPPPPPPPPPPPRRRRRRRRRRRRRREEEMK",
    "KRRRPPWWWPPPPPPPPPPRRRRRRRRRRRRRRREEEMK",
    "KRRRRPWWWPPPPPPPPPRRRRRRRRRRRRRRRREEEMK",
    "KERRRRWWWPPPPPPPRRRRRRRRRRRRRRRRREEEEEK",
    "KEERRRRRPPPPPPRRRRRRRRRRRRRRRRRRREEEEEK",
    "KMEPRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMK",
    "KWMEPERRRRRRRRRRRRRRRRRRRRRRRRRREEEEMSK",
    "KWWMPEEEERRRRRRRRRRRRRRRRRRRRREEEEMMASK",
    "KWWWMPPEEEEEEERRRRRRRRRRREEEEEEEMMCASBK",
    ".KWWWWMPPMMEEEEEEEEEEEEEEEEEMMMMMCAASK.",
    ".KCWWWWWWMMMMMMMMMMMMMMMMMMMMMCAACASBK.",
    ".KCCWWWWWWWWWWMMMMMMMMMMMWWCCCAACAASBK.",
    "..KCCCWWWWWWWWWWWWWWWWWWWWWCCAACAASBK..",
    "...KCCCCCWWWWWWWWWWWWWWWWWWAACCAASSK...",
    "...KCCCCCCCCCCWWWWWWWWWWWCAACAAASSBK...",
    "....KACCCCCCCCCCCCCCCCCCCAAAAAASSBK....",
    ".....KACCCCCCCCCCCCCCCCAAAAAAASSBK.....",
    "......KAACCCCCCCCCCCAAAAAAAAASSBK......",
    ".......KAAAAAAAAAAAAAAAAAAASSBBK.......",
    "........KKAAAAAAAAAAAAAAASSSBKK........",
    "..........KKAAAAAAAAAASSSBBKK..........",
    "............KKKSSSSSSSBBKKK............",
    "...............KBAAAASDK...............",
    "...............KBSSSBBDK...............",
    "..............KACSSSBBSBK..............",
    "..............KADKKKKKDBK..............",
    "..............KADK...KDBK..............",
    "..............KADKK.KKDDK..............",
    "..............KBSDDKDDDDK..............",
    "...............KBBDDDDDK...............",
    "................KKDDDKK................",
    "..................KKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 38, 1, 1);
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
    const t = frame % 60;
    const sink=pulse(t,20,25,27,34);
    const crest=pulse(t,32,36,37,44)-.54*pulse(t,43,46,47,54);
    const phase=t*Math.PI/30;
    const dy=Math.round(.48*Math.sin(phase)+4*sink-.72*crest);
    const lean=.12*Math.sin(phase*2)+.14*sink;
    bend(bobber,(j,y)=>(y<-15?y+15:y>16?y-16:0)*1.8*lean,dy);
    return canvas;
  };
})();
return fishingfloat_iso;
},
function(){
const minecart_iso = (() => {
  // トロッコ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#31233a", B: "#50455a", S: "#766c7d",
    A: "#a19aac", C: "#eee2dd", W: "#fffef9", q: "#363047"
  };
  const axle = { x: 6, y: 25, rows: [
    "...................K.............................",
    ".................KKSKK...........................",
    "...............KKSSSSSKK.........................",
    ".............KKSSSSSSSSSKK.......................",
    "...........KKSSSSSSSSSSSSSKK.....................",
    ".........KKSSSSSSSSSSSSSSSSSKK...................",
    ".......KKSSSSSSSSSSSSSSSSSSSSSKK.................",
    ".....KKSSSSSSSSSSSSSSSSSSSSSSSSSKK...............",
    "...KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.............",
    ".KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK...........",
    "KASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.........",
    "KBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.......",
    "KBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.....",
    "KBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK...",
    "KBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKK.",
    "KDBBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAK",
    "KDDDBBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAASK",
    ".KDDDDBBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSSSSSAASSSK",
    "..KKDDDDBBBBBBBBAASSSSSSSSSSSSSSSSSSSSSSSAASSSSSK",
    "....KKDDDDBBBBBBBBAASSSSSSSSSSSSSSSSSSSAASSSSSSSK",
    "......KKDDDDBBBBBBBBAASSSSSSSSSSSSSSSAASSSSSSSSDK",
    "........KKDDDDBBBBBBBBAASSSSSSSSSSSAASSSSSSSSDDDK",
    "..........KKDDDDBBBBBBBBAASSSSSSSAASSSSSSSSDDDDK.",
    "............KKDDDDBBBBBBBBAASSSAASSSSSSSSDDDDKK..",
    "..............KKDDDDBBBBBBBBAAASSSSSSSSDDDDKK....",
    "................KKDDDDBBBBBBBSSSSSSSSDDDDKK......",
    "..................KKDDDDBBBBBSSSSSSDDDDKK........",
    "....................KKDDDDBBBSSSSDDDDKK..........",
    "......................KKDDDDBSSDDDDKK............",
    "........................KKDDDDDDDKK..............",
    "..........................KKDDDKK................",
    "............................KKK.................."
  ] };
  const bin = { x: -2, y: -2, rows: [
    "..........................KKK....................................",
    "........................KKDDDKK..................................",
    "......................KKDDAAADDKK................................",
    "....................KKDDAAAAAAADDKK..............................",
    "..................KKDDAAAAAAAAAAADDKK............................",
    "................KKDDAAAAAAADAAAAAAADDKK..........................",
    "..............KKDDAAAAAAADDqDDAAAAAAADDKK........................",
    "............KKDDAAAAAAADDqqqDDDDAAAAAAADDKK......................",
    "..........KKDDAAAAAAADDqqqqqBBDDDDAAAAAAADDKK....................",
    "........KKDDAAAAAAADDqqqqqqqBBBBDDDDAAAAAAADDKK..................",
    "......KKDDAAAAAAADDqqqqqqqqqBBBBBBDDDDAAAAAAADDKK................",
    "....KKDDAAAAAAADDqqqqqqqqqqqBBBBBBBBDDDDAAAAAAADDKK..............",
    "..KKDDAAAAAAADDqqqqqqqqqqqqqBBBBBBBBBBDDDDAAAAAAADDKK............",
    ".KDDAAAAAAADDqqqqqqqqqqqqqqqBBBBBBBBBBBBDDDDAAAAAAADDKK..........",
    "KDCCAAAAADDqqqqqqqqqqqqqqqqqBBBBBBBBBBBBBBDDDDAAAAAAADDKK........",
    "KDWCCCAADqqqqqqqqqqqqqqqqqqqBBBBBBBBBBBBBBBBDDDDAAAAAAADDKK......",
    "KDCWWCCCADqqqqqqqqqqqqqqqqqqBBBBBBBBBBBBBBBBBBDDDDAAAAAAADDKK....",
    "KDBCAWWCCCADqqqqqqqqqqqqqqqqBBBBBBBBBBBBBBBBBBBBDDDDAAAAAAADDKK..",
    "KDDDBAAWWCCCADqqqqqqqqqqqqqqBBBBBBBBBBBBBBBBBBBBBBDDDDAAAAAAADDK.",
    "KDDDDDBAAWWCCCADqqqqqqqqqqqDBBBBBBBBBBBBBBBBBBBBBBBBDDDDAAAAACCDK",
    ".KDDDDDDBAAWWCCCADqqqqqqqDDDDDBBBBBBBBBBBBBBBBBBBBBBBBDDDDACCCCDK",
    "..KKDDDDDDBAAWWCCCADqqqDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBDDCCCCCWDK",
    "....KDDDDDDDBAAWWCCCADDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBBBDCCCCCWWSDK",
    "....KSDCDDDDDDBAAWWCCCADDDDDDDDDDDDDBBBBBBBBBBBBBBBBDCCCCCWWSDDDK",
    ".....KDCDDDDDDDDBAAWWCCCADDDDDDDDDDDDDBBBBBBBBBBBBDCCCCCWWSDDDDDK",
    ".....KDDWWCDDDDDDDBAAWWCCCADDDDDDDDDDDDDBBBBBBBBDCCCCCWWSDDDDDDK.",
    ".....KDDWCADDSDDDDDDBAAWWCCCADDDDDDDDDDDDDBBBBDCCCCCWWSDDDDDDKK..",
    ".....KDDAASDBDASDDDDDDBAAWWCCCADDDDDDDDDDDDBDCCCCCWWSDDDDDDDBK...",
    "......KDDDDBBDAAASDDDDDDBAAWWCCCADDDDDDDDDDCCCCCWWCDDDDDDBDBBK...",
    "......KDBCSBBDAAAAASDDDDDDBAAWWCCCADDDDDDCCCCCWWCDDDDDDDDBDBDK...",
    "......KDDCSBBDSAAAAAASDDDDDDBAAWWCCCADDCCCCCWWCDDDDDDDWWCDDBK....",
    ".......KDCDDDBDSSAAAAAASDDDDDDBAAWWCCCCCCCWWCDDDDDDDCDWCADDDK....",
    ".......KDDWWCDDSSSSAAAAAASDDDDDDBAAWWCCCWWCDDDDDDBBDCDAASDDDK....",
    ".......KDDWCADDSSSSSSAAAAAADDDDDDDBAAWWWCDDDDDDBBBBDCADDDDBK.....",
    ".......KDDAASDDSSSSSSSSAAAADCADDDDDDBAADDDDDDDBBBBDCBASBBDDK.....",
    "........KDDDDBBDSSSSSSSSSAADCDDDDDDDDDDDDDDBBDBBBBDCABSBBDDK.....",
    "........KDDDBBBDSSSSSSSSSSSDDWWCDDDDDDDDDDDBBDBBBBDCDDDBDBDK.....",
    "........KDDDDDDBBSSSSSSSSSSDDWCADDASDDDDWWCDDBBBBDCDWWCDDDK......",
    ".........KDDDDSSSBBSSSSSSSSDDAASDDAAADDDWCADDBBBBDCDWCADDDK......",
    ".........KDDSDDDSSSBBSSSSSSDCDDDBDAAADDDAASDDBBBBDBDAASDDDK......",
    "..........KDDSSDDDSSSBBSSSSDCASBBDSAADDCDDDBDBBBBDBBDDDDDDK......",
    "...........KKDDSSDDDSSSBBSSDCASBBDSSSDDCASBBDBBBDDDDBBBDDK.......",
    ".............KKDDSSDDDSSSBBDCDDDBDSSSDDCASBBDBDDBBDDDDDDDK.......",
    "...............KKDDSSDDDDSSDDWWCDDSSSDCDDDBBDDBBDDDSSDDDK........",
    ".................KKDDSSDDDDDDWCADDSSSDDWWCDBDBDDDSSDDDKK.........",
    "...................KKDDSSDDDDAASDDSSDDDWCADDDDDSSDDDKK...........",
    ".....................KKDDSSDBDDDBDBSDDDAASDDDSSDDDKK.............",
    ".......................KKDDSDDBBBDSBDDBDDDBDSDDDKK...............",
    ".........................KKDDSDDDDDSDBDDBBBDDDKK.................",
    "...........................KKDDSSDDDDDDSDDDDKK...................",
    ".............................KKDDSSDDSSDDDKK.....................",
    "...............................KKDDSSDDDKK.......................",
    ".................................KKDDDKK.........................",
    "...................................KKK..........................."
  ] };
  const tire = { x: -8, y: -11, rows: [
    ".......KKKKK........",
    ".....KKSSSDDKK......",
    "....KSSSSSSSSDK.....",
    "...KBACAAAASSSDK....",
    "..KBCCSSSAAABSSDK...",
    ".KBCDDDDDDAAABSSDK..",
    ".KCDDDDDDDDSAASSDDK.",
    "KBCDDDDDDDDDAAASSDK.",
    "KCDDDDDDDDDDDAASSDK.",
    "KDDDDDDDDDDDDAABSDDK",
    "KDDDDDDDDDDDDSABSDDK",
    "KDDDDDDDDDDDDDABSDDK",
    "KSDDDDDDDDDDDDABSDDK",
    "KBDDDDDDDDDDDDABSDDK",
    ".KDDDDDDDDDDDSABSDK.",
    ".KBDDDDDDDDDDABBSDK.",
    "..KSDDDDDDDDSBBSDK..",
    "..KBBDDDDDDSBBBDDK..",
    "...KBBSSSSBBBBDDK...",
    "....KKBBBBBBBDKK....",
    "......KKKKKKKK......"
  ] };
  const hub = { x: -4, y: -3, rows: [
    "..KKK..",
    ".KWWCK.",
    "KWWWCSK",
    "KCCCASK",
    "KAAASBK",
    ".KSBBK.",
    "..KKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const bounce=pulse(t,7,9,10,14)+pulse(t,31,33,34,39);
    const spin=t*Math.PI/24;
    paint(axle);
    paint(bin,0,-Math.round(2*bounce));
    for(const dx of [0,21]){
      const x=10+dx,y=38+Math.round(dx/2);
      paint(tire,x,y);
      for(let i=0;i<4;i++){
        const a=spin+i*Math.PI/2;
        stroke(x-1,y,x-1+Math.round(Math.cos(a)*5),y+Math.round(Math.sin(a)*6+Math.cos(a)),2,"S");
      }
      paint(hub,x,y);
    }
    return canvas;
  };
})();
return minecart_iso;
},
function(){
const railtrack_iso = (() => {
  // 線路　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#35314b", B: "#515778", S: "#778bb2",
    A: "#abc2df", C: "#daefff", W: "#fffef9", O: "#c36b32",
    H: "#703422", T: "#e99147", I: "#ffc779", J: "#9c4926"
  };
  const sleepers = { x: -1, y: -2, rows: [
    ".....................K..........................................",
    "....................KDK.KK.KK...................................",
    "...................KDWDKDDKDTKK.................................",
    "..................KKKDDDAADSDTIK................................",
    ".................KDDDDAAAAACDKHK................................",
    "................KDBBAAAAACCDKDKKKK.KK...........................",
    "................KDCCAAACCDDKDWDKDDKDTKK.........................",
    ".......K.......KKDDDCCCDDDKKKDDDAADSDTIK........................",
    "......KDK.KK.KKTOODDDDDDDKDDDDAAAAACDKHK........................",
    ".....KDWDKDDKDOOTIIIDDDHKDBBAAAAACCDKDKKKK.KK...................",
    "....KKKDDDAADSDIIIHHHHKKKDCCAAACCDDKDWDKDDKDTKK.................",
    "...KDDDDAAAAACDKHHHHKK.KKDDDCCCDDDKKKDDDAADSDTIK................",
    "..KDBBAAAAACCDKDKHKK.KKTOODDDDDDDKDDDDAAAAACDKHK................",
    "..KDCCAAACCDDKDWDKDDKDOOTTIIDDDHKDBBAAAAACCDKDKKKK.KK...........",
    ".KKDDDCCCDDDKKKDDDAADSDTIIHHHHKKKDCCAAACCDDKDWDKDDKDTKK.........",
    "KIJODDDDDDDKDDDDAAAAACDKHHHHKK.KKDDDCCCDDDKKKDDDAADSDTIK........",
    "KHTIIIDDDHKDBBAAAAACCDKDKHKK.KKTOODDDDDDDKDDDDAAAAACDKHK........",
    "KHHTHHHHKKKDCCAAACCDDKDWDKDDKDOOTIIIDDDHKDBBAAAAACCDKDKKKK.KK...",
    ".KKHHHKK.KKDDDCCCDDDKKKDDDAADSDIIIHHHHKKKDCCAAACCDDKDWDKDDKDTKK.",
    "...KKK..KIJODDDDDDDKDDDDAAAAACDKHHHHKK.KKDDDCCCDDDKKKDDDAADSDTIK",
    "........KHTIIIDDDHKDBBAAAAACCDKDKHKK.KKTOODDDDDDDKDDDDAAAAACDIHK",
    "........KHHTHHHHKKKDCCAAACCDDKDWDKDDKDOOTTIIDDDHKDBBAAAAACCDDHHK",
    ".........KKHHHKK.KKDDDCCCDDDKKKDDDAADSDTIIHHHHKKKDCCAAACCDDDHHK.",
    "...........KKK..KIJODDDDDDDKDDDDAAAAACDKHHHHKK.KKDDDCCCDDDDHKK..",
    "................KHTIIIDDDHKDBBAAAAACCDKDKHKK.KKTOODDDDDDDHKK....",
    "................KHHTHHHHKKKDCCAAACCDDKDWDKDDKDOOTIIIDDDHKK......",
    ".................KKHHHKK.KKDDDCCCDDDKKKDDDAADSDIIIHHHHKK........",
    "...................KKK..KIJODDDDDDDKDDDDAAAAACDIHHHHKK..........",
    "........................KHTIIIDDDHKDBBAAAAACCDDHHHKK............",
    "........................KHHTHHHHKKKDCCAAACCDDDHHKK..............",
    ".........................KKHHHKK.KKDDDCCCDDDDHKK................",
    "...........................KKK..KIJODDDDDDDHKK..................",
    "................................KHTIIIDDDHKK....................",
    "................................KHHTHHHHKK......................",
    ".................................KKHHHKK........................",
    "...................................KKK.........................."
  ] };
  const rails = { x: 2, y: -1, rows: [
    ".................KK.........................................",
    "...............KKAAKK.......................................",
    "..............KCAAAAAKK.....................................",
    "..............KBCCAAAAAKK...................................",
    "..............KDBCCCAAAAAKK.................................",
    "..............KDDBBCCCAAAAAKK...............................",
    "...............KDDBBBCCCAAAAAKK.............................",
    "...KK...........KKDDBBBCCCAAAAAKK...........................",
    ".KKAAKK...........KKDDBBBCCCAAAAAKK.........................",
    "KCAAAAAKK...........KKDDBBBCCCAAAAAKK.......................",
    "KBCCAAAAAKK...........KKDDBBBCCCAAAAAKK.....................",
    "KDBCCCAAAAAKK...........KKDDBBBCCCAAAAAKK.KK................",
    "KDDBBCCCAAAAAKK...........KKDDBBBCCCAAAAAKDSK...............",
    ".KDDBBBCCCAAAAAKK...........KKDDBBBCCCAADSSKK...............",
    "..KKDDBBBCCCAAAAAKK...........KKDDBBBCDSSAAAAKK.............",
    "....KKDDBBBCCCAAAAAKK...........KKDDBBBDCCAAAAAKK...........",
    "......KKDDBBBCCCAAAAAKK...........KKDDBDBCCCAAAAAKK.........",
    "........KKDDBBBCCCAAAAAKK...........KKDDBBBCCCAAAAAKK.......",
    "..........KKDDBBBCCCAAAAAKK.KK........KKDDBBBCCCAAAAAKK.....",
    "............KKDDBBBCCCAAAAAKDSK.........KKDDBBBCCCAAAAAKK.K.",
    "..............KKDDBBBCCCAADSSKK...........KKDDBBBCCCAAAAAKBK",
    "................KKDDBBBCDSSAAAAKK...........KKDDBBBCCCAABBCK",
    "..................KKDDBBBDCCAAAAAKK...........KKDDBBBCCBCSSK",
    "....................KKDDBDBCCCAAAAAKK...........KKDDBBBCCSSK",
    "......................KKDDBBBCCCAAAAAKK...........KKDDBSSDDK",
    "........................KKDDBBBCCCAAAAAKK...........KKDDDKK.",
    "..........................KKDDBBBCCCAAAAAKK.K.........KKK...",
    "............................KKDDBBBCCCAAAAAKBK..............",
    "..............................KKDDBBBCCCAABBCK..............",
    "................................KKDDBBBCCBCSSK..............",
    "..................................KKDDBBBCCSSK..............",
    "....................................KKDDBSSDDK..............",
    "......................................KKDDDKK...............",
    "........................................KKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 24, 1, 1);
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
    paint(sleepers);
    paint(rails);
    const level=t*1.7-14;
    each(rails,(x,y,c)=>{
      const d=y+(x-30)*.18;
      const side=d<12+(x-24)*.68?1:-1;
      const along=x-12-side*7;
      const gap=along*1.26+side*2.5-level;
      if(gap>=0&&gap<=6&&"SAC".includes(c))dot(x,y,gap<4?"W":"C");
    });
    for(const side of [-1,1]){
      if(Math.abs(29+side*2.5-level)<3)shine(35+side*7,16-side*4,2);
    }
    return canvas;
  };
})();
return railtrack_iso;
},
function(){
const haybale_iso = (() => {
  // 干し草の俵　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", G: "#fdb729", Y: "#ffe778", O: "#bf6416",
    H: "#703422", T: "#df921d", F: "#ffe6a9", I: "#ffe69d",
    J: "#99461a"
  };
  const bale = { x: -1, y: 0, rows: [
    "................KKKKKKKKKK....................................",
    ".............KKKIIIIIGGIIIKK..................................",
    "............KYYYIIIIIIIGGIIIKK................................",
    "..........KKYYYYYYIIIIIIIGGIIIKK..............................",
    ".........KYYGGYYFFYYIIIIIIIGGIIIKK............................",
    "........KYYYYYGGYYFFYYYIIIIIIGGIIIKK..........................",
    ".......KGGYYFFYYGYYYFFYYYIIIIIIGGIIIKK........................",
    "......KGGGGGYYFFYGGYYYFFIYYIGGIIIGGIIIKK......................",
    ".....KGGGIGGGGYYFFYGYYYYFIIYYIGGIIIGGIIIKK....................",
    ".....KGGGGIIGGGGYYFFYYYYYFFIIYIIIIIIIGGIIIKK..................",
    "....KGGGGGYGIIGGGGYYFFYYYYYFYIIYIIIIIIIGGIIIKK................",
    "...KTGGGGGGYYGIIGGGGYYFFYYYYYYYIIYIIIIIIIGGYYIKKKK............",
    "...KTTTGGFFGGYYGIIGGGGYYFYYYYYYYYIIYIIYYYYYYYYYYYYKK..........",
    "..KTTTTTTGGFFGGYYGIGGFGGYFFYYYYYYYYYYYYYTTTYYYTTTYYYK.........",
    "..KTTTTTTTTGGFFGGYYGGGFFGGYFFYYYYYYYYYGGGGGGGGGGGYGYYK........",
    "..KTYYTTTTTTTGGFGGGYYGGGFFGGYFYYYYYYGGYGGGGGGGGGGTYYYYK.......",
    ".KTTTTYYTTTTTTTGGGGGGYYGGGFFGGYYYYYGYYGGGGGGGGGGGGGTTGYK......",
    ".KTTTTTTYYTTTTTTTGGGGGGYYGGGFFGYYYGTGGGGGGGGGGGGGGGGTTTYK.....",
    ".KTTTTTTTTYYTTTTTTTGGGGGGGGGGGYYYTTGGGGGGGGGGGGGGGGGGGGYYK....",
    ".KOGTTTTTTTTYYTTTTTTTGGGGGGGGYYYGGGGGGGGGGGGGGGGGGGGGGTGYYK...",
    "KOOOGTTTTTTTTTYYTTTTTTTGGGGGGYYGYGGGGGGGGGGGGGGGGGGGGGGGYYK...",
    "KOOOOOGTTTTTTTTTYYTTTTTTTGGGYYGGYGGGGGGGGGGGGGGGGGGGGGGGTYOK..",
    "KOOOOOOOGTTTTTTTTTYYTTTTTTTGYYGYGGGGGGGGGGGGGGGGGGGGGGGGGTYK..",
    "KOOOOOOOOOGTTTTTTTTTYYTTTTTYYGTGGGGGGGGGGGGGGGGGGGGGGGGGGTYK..",
    "KOTTOOOOOOOOGTTTTTTTTTYYTTTYYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGYOK.",
    "KOOOTTOOOOOOOOGGTTTTTTTTYYYYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYK.",
    "KOOOOOTTOOOOOOOOGGTTTTTTTTYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYK.",
    ".KOOGOOOTTOOOOOOOOOTTTTTTTYGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGYK.",
    ".KJOOGGOOOTTOOOOOOOYYTTTTOYGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYK.",
    ".KJJJJOGGOOOTTOOOOOOOYYTTYYGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGTGYHK",
    "..KJJJJJOGGOOOTTOOOOOOOYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTGYHK",
    "..KJJJJJJJJGGOOOOTOOOOOOOYYTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTYYHK",
    "..KJJTTJJJJJJGOOOOOTOOOOOYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGTYOK.",
    "...KJJJTTJJJJJJOOOOOOTOOHYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGYOK.",
    "....KJJJJTJJJJJJJOOOOOOTHYGTGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGYOK.",
    ".....KJHHJTTJJJJJJJOOOOOHYGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGYGYHK.",
    ".....KHJJHHJTJJJJJJJJOOOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGTYOHK.",
    "......KHHJJHHJJJTTJJJJOOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGTGYOK..",
    ".......KKHHJJHHJJJTTJJJJJOYGTGGGGGGGGGGGGGGGGGGGGGGGGGGTYOHK..",
    ".........KJHHJJHHJJJTTJJJHOTTGGGGGGGGGGGGGGGGGGGGGGGGGTGYOHK..",
    "..........KKJHHJJHHJJJTTJHOYTTGGGGGGGGGGGGGGGGGGGGGGGYTYOHK...",
    "............KKJHHJJHHJJJTJOYTTTGGGGGGGGGGGGGGGGGGGGGGYGYOHK...",
    "..............KKJHHJJHJJJJHOYGTGGGGGGGGGGGGGGGGGGGGGYGYOHK....",
    "................KKJHHJHHJJHHOYTTTGGGGGGGGGGGGGGGGGGTGYOHHK....",
    "..................KKJHHJHHJHOYGTTTGGGGGGGGGGGGGGGTTTYOOHK.....",
    "....................KKJHHJHHHOTGTTTTGGGGGGGGGGGTTTTYOOHK......",
    "......................KKJHHJHHOTTTTTTTGGGGGGTTTTYGYOOHK.......",
    "........................KKJHHHHOOYGTTTTTTTTTTTYYGOOHHK........",
    "..........................KKJHHHOOYYGGTTTTTGGGGOOOHHK.........",
    "............................KKJHHHOOTTTYYYTTTOOOHHKK..........",
    "..............................KKJHHHHOOOOOOOOHHHHK............",
    "................................KKJHHHHHHHHHHHKKK.............",
    "..................................KKKKKKHHKKKK................",
    "........................................KK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 64;
    const roll=Math.sin(t*Math.PI/32),dx=Math.round(roll);
    paint(bale,dx);
    let prevX=41+dx,prevY=31;
    for(let i=1;i<=81;i++){
      const angle=i*.184+roll*.32, radius=i*.17;
      const x=41+dx+Math.round((Math.cos(angle)-.2*Math.sin(angle))*radius);
      const y=31+Math.round(Math.sin(angle)*radius*1.13);
      stroke(prevX,prevY,x,y,2,"O");
      dot(x,y-1,"J");
      dot(x,y+1,"Y");
      prevX=x;prevY=y;
    }
    for(const [x,y,u,v] of [[6,12,3,8],[12,6,9,2],[29,8,27,3],[42,14,46,10],[53,41,58,43],[20,39,14,40],[5,26,0,24]]){
      const flick=Math.round(Math.sin(t*Math.PI/8+x));
      stroke(x+dx,y,u+dx+flick,v-flick,3,"H");
      stroke(x+dx,y,u+dx+flick,v-flick,1,"Y");
    }
    return canvas;
  };
})();
return haybale_iso;
},
function(){
const woodclub_iso = (() => {
  // こん棒　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281725", O: "#c36b32", H: "#703422", T: "#e99147",
    F: "#ffe6a9", I: "#ffc779", J: "#9c4926", j: "#49212b"
  };
  const club = { x: -1, y: 0, rows: [
    "........................................KKKKKKKKK..........",
    "......................................KKjjjjjjjjjKK........",
    "....................................KKjjjHHHjjjjjjjKK......",
    "..................................KKjjHHHJJJJJjjjjjjjKK....",
    "................................KKjHHHHJJJJOOOOJJJJjjjjK...",
    "..............................KKjHHHHJJOOOOOOOOOJJJJjjjK...",
    ".............................KjjHHHJJOOTTTTTTTOOOOJJJjjjK..",
    "............................KjjHHJJOOTTTTTTTTOOOOOOJJHjjK..",
    "...........................KjjHHJOOTTTITTTTOOOOOOOOOJJjjjK.",
    "..........................KjjHHOOTTTIITTTTOOOOOOOOJJJJJjjK.",
    "..........................KHHHOTTTIFTTTTOOOOOOJJJHHHJJJHjjK",
    ".........................KHHHOTTIIFTTTOOOOOJJJJHHJJJJJJHjjK",
    "..................KKK...KHHJOTTIFFTTTOOOOOJJJHHJJJJJJJJHHjK",
    "................KKJJHK.KHHJJTTIFTTTTOOOOOOJJJHJJJJJJJJJHHjK",
    "...............KJJIIIJKHHJJTTITTTTTTOOOOOJJJJHJJJJJJJJJHHjK",
    "..............KJITTIIJHHJJOTITTTTTTOOOHHJJJJHJJJJJJJJJHHHjK",
    ".............KJITTTTIJOHJOTTITTTTTOOHTTTTTJJHJJJJJJJJJHHjjK",
    "............KJITTJTTIJOOHTTITTTTTOHHOOOOOTHJHJJJJJJJJJHHjjK",
    "............KJITTTTIJOOOHTITTTTTTOHOJJJJTOHJJJJJJJJJJJHjjjK",
    "............KJIITTIJOOOOOHTTTTTTOHOJJjjJTOHJJJJJJJJJJJHjjjK",
    "............KJIIIJJOOOOOOOHTTTTOHHOJjjjJOHHJJJJJJJHJJHjHjjK",
    ".............KKJJJOOOOOOOHHHTTOOHOJJjjJJOHJJJJJJJHJJHHjHjK.",
    "..............KHHOJOOOOHHHHTTTOJHOOJJJJOHJJJJJJJHJJHHjHHjK.",
    "...............KHHOJOOHHHHTTTOJJHOOOOOOHHJJOJJJHJJJHHjHjjK.",
    "...............KHHHOJHHHHTTTOJJJJHHHHHHJJOOJJJHJJJHHjHjjjK.",
    "................KHHHHHHTTTTJJJJJJJJHHJJJOJJJJHJJJHHjHjjjK..",
    "...............KjHHHHHTTTTJJJJJJJJJJJJOOJJJHHJJJHHjHHjjjK..",
    "...............KjHTOTTTTTTJJJJJJJJJJOOJJHHHJJJJHHjHHjjjK...",
    "...............KjTOTTTTTTJJJJJJJOOOOJHHHJJJJJHHHjHHjjjK....",
    "..............KjHTOTTTTTJJJJJJOOJJJHHJJJJJJHHHHjHHjjjK.....",
    "..............KjHTOTTTTJJJJJJOHHHHHJJJJJJHHHHHHHjjjKK......",
    ".............KjHTOTTTTOJJJJOOOOOHHJJJJJHHHHHHHjjjjK........",
    ".............KjHTOTTTTJJJJOJJOOOOHHJJHHHHHHHjjjjjK.........",
    ".............KjHTTTTTOJJJOJjJOOOOJHHHHHHHHjjjjjjK..........",
    "............KjHHTTTTOJJOOJHjJJOOOOHHjHHHjjjjjjKK...........",
    "............KjHTITTOJJOJHHJjjJOOOOJHHHjjjjjjKK.............",
    "............KjHTITOOJOJHJJJHjJJOOOjjHjjjjjKK...............",
    "...........KjHTITTOJJJHHHHHHjjJOOTTTTjjjKK.................",
    "...........KjHTITOJJJHHHHHHHHjJJjTIITTjjK..................",
    "...........KjTITOOJJHHHHHHHjjjjJjTTTIITjK..................",
    "..........KjTOIOOJJHHHHHHjjjjjjJjTTTJTITjK.................",
    ".........KKTOIOOJJJHHHHHjjjjjKjjJjTTTTITjK.................",
    ".......KKjHTIOJJJJHHHHHjjjjKK.KjjjjTTTTTjK.................",
    ".....KKjjHTOIJJJJHHHHHjjjKK....KjjHjTTTTK..................",
    "...KKjjHHOOIJJJJHHHHHjjjK.......KjjjjjjK...................",
    ".KKjjjHHOOIJJJJHHHHjjjKK.........KjjjKK....................",
    "KJJJJJHHOIJJJJJHHHjjKK............KKK......................",
    "KJJJJJJJHHJJJJHHHjjK.......................................",
    "KJJTTJJJJHHJJJHHjjjK.......................................",
    "KJJJJTTJJJHHJHHjjjK........................................",
    "KHJJJJJTJJJHHHHjjK.........................................",
    "KHHJJJJJTJJJHHjjK..........................................",
    ".KHHJJJJJTJJHHjjK..........................................",
    "..KHHJJJJJJJHHjK...........................................",
    "...KHHHJJJJJHHK............................................",
    "....KHHHHHHHHK.............................................",
    ".....KKHHHHHHK.............................................",
    ".......KKKKKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const swing=pulse(t,10,18,20,44)-.28*pulse(t,0,6,7,12)-.27*pulse(t,20,23,24,29);
    turn(club,7,49,Math.round(6*swing)*1.81,0,0,true);
    return canvas;
  };
})();
return woodclub_iso;
},
function(){
const archerytarget_iso = (() => {
  // 弓の的　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#21172c", D: "#2b263a", B: "#424560", S: "#6b769b",
    A: "#98b0d6", C: "#dcf1ff", W: "#fffef9", R: "#fc3342",
    E: "#c21734", M: "#86122b", P: "#ff8478", G: "#ffb91d",
    Y: "#ffec76", b: "#125195", a: "#122545", c: "#178ada",
    d: "#54c4f7", J: "#aa5128"
  };
  const target = { x: -31, y: -28, rows: [
    "............................KKKKKKK............................",
    ".......................KKKKKSSSSSSSKKKKK.......................",
    "....................KKKSSWWWWWWWWWWWWWSSKKK....................",
    ".................KKKSWWWWWWWWWWWWWWWWWWWWWSKKK.................",
    "...............KKSSWWWWWWWWWWWWWWWWWWWWWWWWWSSKK...............",
    "..............KSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSK..............",
    "............KKSWWWWWWWWWWAAAAAAAAAAAAAWWWWWWWWWWSKK............",
    "...........KSWWWWWWWWWAAAKKKKBBBBBKKKKAAAWWWWCCCWWSK...........",
    "..........KSWWWWWWWAAAKKBBBBBBBBBBBBBBBKKAAACCCCCCWSK..........",
    ".........KSWWWWWWWAKKBBBBBBBBBBBBBBBBBBBBBKKACCCCCCWSK.........",
    "........KSWWWWWWAAKBBBBBBBBBBBBBBBBBBBBBBBBBKAACCCCCCSK........",
    ".......KSWWWWWWAKKBBBBBBBBBBDDDDDDDBBBBBBBBBBKKACCCCCCSK.......",
    "......KSWWWWWAAKBBBBBBBBDDDaaaaaaaaaDDDBBBBBBBBKAACCCCCSK......",
    ".....KSWWWWWAAKBBBBBBBDDaaadddddddddaaaDDBBBBBBBKAACCCCCSK.....",
    ".....KWWWWWWAKBBBBBBDDaadddddddddddddddaaDDBBBBBBKACCCCCCK.....",
    "....KSWWWWWAKBBBBBBDaadddddddddddddddcccdaaDBBBBBBKACCCCCSK....",
    "...KSWWWWWAKBBBBBBDadddddddddddddddccccccddaDBBBBBBKACCCCCSK...",
    "...KSWWWWAKBBBBBBDaddddddddbbbbbbbbbcccccccdaDBBBBBBKACCCCSK...",
    "..KSWWWWWAKBBBBBDaddddddbbbMMPPPPPMMbbbccccccaDBBBBBKACCCCCSK..",
    "..KSWWWWAKBBBBBDaddddddbbMPPPPPPRRRPPMbbccccccaDBBBBBKACCCCSK..",
    "..KWWWWWAKBBBBDDadddddbMMPPPPPPRRRRRRPMMbcccccaDDBBBBKACCCCCK..",
    ".KSWWWWAKBBBBBDadddddbMPPPPPPPRRRRRRRRRRMbcccccaDBBBBBKACCCCSK.",
    ".KSWWWWAKBBBBDDdddddbMPPPPPPPEEEEERRRRRRRMbcccccDDBBBBKACCCCSK.",
    ".KWWWWWAKBBBBDadddddbMPPPPPEJJJJJJJERRRRRMbcccccaDBBBBKACCCCCK.",
    ".KWWWWWABBBBBDaddddbMPPPPPEJJGGGGGJJERRRRRMbccccaDBBBBBACCCCCK.",
    "KSWWWWAKBBBBBDdddddbMPPPPEJGGYYYGGGGJERRRRMbcccccDBBBBBKACCCCSK",
    "KSWWWWAKBBBBDadddddbPPPPRJJGYYYYYGGGJJRRRRRbcccccaDBBBBKACCCCSK",
    "KSWWWWAKBBBBDaddddbMPPPRRJGGYYYYYGGGGJRRRRRMbccccaDBBBBKACCCCSK",
    "KSWWWWAKBBBBDaddddbMPPRREJGGYYYYYGGGGJERRRRMbccccaDBBBBKACCCCSK",
    "KSWWWWAKBBBBDaddddbMPRRRRJGGGYYYGGGGGJRRRRRMbccccaDBBBBKACCCCSK",
    "KSWWWWAKBBBBDadddddbPRRRRJJGGGGGGGGGJJRRRRRbcccccaDBBBBKACCCCSK",
    "KSWWWWAKBBBBBDdddddbMPRRREJGGGGGGGGGJERRRRMbcccccDBBBBBKACCCCSK",
    "KAWWWWWABBBBBDadddcbMPRRRREJJGGGGGJJERRRRRMbccccaDBBBBBACCCCCDK",
    "KAWWWWWAKBBBBDaddcccbMPRRRREJJJJJJJERRRRRMbcccccaDBBBBKACCCCCDK",
    "KASWWWWAKBBBBDDdccccbMPRRRRRREEEEERRRRRRRMbcccccDDBBBBKACCCCSDK",
    "KSSWWWWAKBBBBBDadccccbMPRRRRRRRRRRRRRRRRMbcccccaDBBBBBKACCCCSDK",
    "KSAWWWWWAKBBBBDDacccccbMMRRRRRRRRRRRRRMMbcccccaDDBBBBKACCCCCDDK",
    "KSASWWWWAKBBBBBDadcccccbbMRRRRRRRRRRRMbbccccccaDBBBBBKACCCCSDDK",
    ".KASWWWWWAKBBBBBDadcccccbbbMMRRRRRMMbbbccccccaDBBBBBKACCCCCSDK.",
    ".KSASWWWWAKBBBBBBDaccccccccbbbbbbbbbccccccccaDBBBBBBKACCCCSDDK.",
    ".KSASWWWWCAKBBBBBBDacccccccccccccccccccccccaDBBBBBBKACCCCCSDDK.",
    ".KSSASWWCCCAKBBBBBBDaacccccccccccccccccccaaDBBBBBBKACCCCCSDDDK.",
    "..KSAAWCCCCCAKBBBBBBDDaacccccccccccccccaaDDBBBBBBKACCCCCCDDDK..",
    "..KSSASWCCCCAAKBBBBBBBDDaaacccccccccaaaDDBBBBBBBKAACCCCCSDDDK..",
    "..KSSSASWCCCCAAKBBBBBBBBDDDaaaaaaaaaDDDBBBBBBBBKAACCCCCSDDDDK..",
    "...KSSAASWCCCCCAKKBBBBBBBBBBDDDDDDDBBBBBBBBBBKKACCCCCCSDDDDK...",
    "...KSSSSASWCCCCCAAKBBBBBBBBBBBBBBBBBBBBBBBBBKAACCCCCCSDDDDDK...",
    "....KSSSSASCCCCCCCAKKBBBBBBBBBBBBBBBBBBBBBKKACCCCCCCSDDDDDK....",
    ".....KSSSSSSCCCCCCCAAAKKBBBBBBBBBBBBBBBKKAAACCCCCCCSDDDDDK.....",
    ".....KSSSSSSSCCCCCCCCCAAAKKKKBBBBBKKKKAAACCCCCCCCCSDDDDDDK.....",
    "......KSSSSSSSSCCCCCCCCCCAAAAAAAAAAAAACCCCCCCCCCSDDDDDDDK......",
    ".......KSSSSSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSDDDDDDDK.......",
    "........KSSSSSSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCSSDDDDDDDDK........",
    ".........KBSSSSSSSSSSCCCCCCCCCCCCCCCCCCCCCSDDDDDDDDDDK.........",
    "..........KBSBBBSSSSSSSSSCCCCCCCCCCCCCSSBBBDDDDDDDSDK..........",
    "...........KBBBSBBSSSSSSSSSBSSSSSSSBBBBBDDDDDDDDSSDK...........",
    "............KKBBBBBBBBBBBBBBBBBBBBBBBBBBDDDDDDSSDKK............",
    "..............KBBBBBBBBBBBBBBBBBBBBBBDDDDDSSSSDDK..............",
    "...............KKBBBBBBBBBBBBBBBBBBBDDDSSSDDDDKK...............",
    ".................KKKBBBBBBBBBBBBBDDDDDDDDDDKKK.................",
    "....................KKKBBBBDBBDDDDDDDDDDKKK....................",
    ".......................KKKKKDDDDDDDKKKKK.......................",
    "............................KKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 36, 1, 1);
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
    paint(target);
    const bands=["W","S","d","P","Y"];
    for(let i=0;i<5;i++){
      const level=pulse(t,2+7*i,6+7*i,9+7*i,16+7*i);
      if(!level)continue;
      const radius=29-i*6,width=3.2*level;
      for(let y=-radius;y<=radius;y++)for(let x=-radius;x<=radius;x++){
        const d=Math.hypot(x,y/.9);
        if(d<=radius&&d>radius-width)dot(x,y,bands[i]);
      }
    }
    const hit=pulse(t,34,39,41,50);
    if(hit){
      const r=Math.round(2*hit);
      disc("J",0,0,6+r,5+r);
      disc("G",0,0,5+r,4+r);
      disc("Y",0,0,2+r,1+r);
      shine(-1,-1,r);
    }
    return canvas;
  };
})();
return archerytarget_iso;
}
]);
