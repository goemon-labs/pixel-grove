window.pixelBatch("221-iso",[
function(){
const ballerina_iso = (() => {
  // 白鳥の踊り子　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 94;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", a: "#202e63", c: "#258ee8",
    m: "#981859", t: "#ffdab3", p: "#ff90b5", h: "#512531",
    T: "#ea9647", u: "#ffcedc", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff", r: "#de4180"
  };
  const toe = { x: 22, y: 28, rows: [
    "...KKK......",
    "..KtttK.....",
    ".KFFFttK....",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsFFFttsK...",
    "KsppFttsK...",
    "KsFFpprsK...",
    "KsrrrFppK...",
    "KrrrrFttsK..",
    "KssFFrrtsK..",
    ".KsFFrrrsK..",
    ".KpppprrtK..",
    ".KpuppprrsK.",
    ".KrpupprrsK.",
    "..KpuppprrK.",
    "..KrpuuprrK.",
    "..KrppppprrK",
    "...KrpppprrK",
    "...KrpppprrK",
    "....KrrpprrK",
    ".....KrrrrrK",
    "......KrrKK.",
    ".......KK..."
  ] };
  const leg = { x: -1, y: 29, rows: [
    ".........................KKKKK..",
    ".......................KKtFtttK.",
    "......................KtFFFFttK.",
    ".....................KtFFFFFFtsK",
    "...................KKtFFFFFFttsK",
    ".................KKtFFFFFFFtttsK",
    "...............KKtFFFFFFFFtttsK.",
    ".............KKtFFFFFFFFtttssK..",
    "...........KKtFFFFFFFFFtttssK...",
    ".........KKtFFFFFFFFFFtttsKK....",
    ".......KKtFrFrFFFFFFtttssK......",
    ".....KKtFFFrrFFFFFtttsssK.......",
    "....KtFFprFFrFFFtttsssKK........",
    "...KKrppprFrrFtttsssKK..........",
    "..KrpuuurrFrtrtsssKK............",
    ".KrpuppprrrttrssKK..............",
    ".KrpupprrrrsssKK................",
    "KrpuppprrrssKK..................",
    "KrrpppprrsKK....................",
    ".KrppprrKK......................",
    ".KrrpprK........................",
    ".KrrprrK........................",
    "..KrrrrK........................",
    "..KrrrrK........................",
    "...KKrrK........................",
    ".....KK........................."
  ] };
  const dress = { x: 5, y: 17, rows: [
    ".....................KKK..................",
    "................KKKKKdddKKKK..............",
    "...............KWWWWWWWWWWWdKKK...........",
    "..............KKWWWWWWWWWWWddddK..........",
    "............KKddWWWWWWWWWWWWdddK..........",
    "...........KddddWWWWWWWWWWWWddK...........",
    "............KdddWWWWWWWWWWWWddK...........",
    "...........KKcdddWnnnnnnnWWWWK............",
    "..........KmmmcdnmmnnnnnnnnWWKK...........",
    "......KKKKmpppmmmprmnnnnnnnnWncKKK........",
    "....KKWWWmpuuppprpprmnnnnnnpWWWWWnKK......",
    "..KKWWWWWmrppprurpprmnnnnpppdWWWWWWnKK....",
    ".KWWWWWWWmrrrprrrrrrmpppppppdddWWWWWWnK...",
    "KWWWnnnnnnmmprmmrrmmpppprrrrWWdddddWWWnK..",
    "KnnnnnnnnWmprmdmprrmrrrrrrddWWWWWWdddddnK.",
    "KWWnnnWWWWnmmnncmmmdddddddddddWWWWWWWWdddK",
    "KnWWWWWWnnnnnnWnndddddddddWWWdddWWWWWnnnK.",
    "KdnnWWWnnnnnWWnnnnWdddWWdddWWWWdddWnnnnaK.",
    "KadnnnWWWnnWWnnnnWWnnnnWWdddWWWWWddnnnaaK.",
    ".KaccnnnnnWWWWWnnWWnnnnWWWWddnnnnnnnaaaK..",
    "..KaaadnnnnnnnnnnnnnnnnnnnnnnnnnnnaaaaK...",
    "...KKcaddddnnnnnnnnnnnnnnnnnnndccaacKK....",
    ".....KKacccadddddnnnnaddddcacccaaaKK......",
    ".......KaaaaacccaddddcacccaaaaaaaK........",
    "........KKKKKaaaaacccaaaaaaaKKKKK.........",
    ".............KKKKKaaaaaKKKKK..............",
    "..................KKKKK..................."
  ] };
  const hair = { x: 2, y: -9, rows: [
    "........KKKKKKK..........................",
    "......KKOTOaOOOKK........................",
    ".....KOTTTaCaOOOJK.......................",
    "....KOTTTTaCCaOOOJKKKKKKKKKKK............",
    "...KOTTTTTaCCCaOOJHOOOOOOOOJJKK..........",
    "...KOTTTTTaCCWCaOJJTTJJJJOOOOJJKK........",
    "..KaaTTTTOOaCWCaOJJhJJJJJJJJJJJJJK.......",
    ".KaCCaaaOOOaCWCCaJHJJOOOOOJJJJHJJJK......",
    "..KaCCCCaaaaCCWCCaJJOOOOOJJJJHHHHHJK.....",
    "..KOaCCCCCCaCCWCCCaOOOTTTJJJJHHHHHHJK....",
    "..KJOaCWCCCCCCWCCCaOOTOJJJJJHHHJHHHHHK...",
    "...KOaCCWCCCCCWCCCaTTOOJJJJJHHhHJHHHHK...",
    "..KKJJaCCWCCCCWCCCaOOOJJJJJHHhHHJHHHHHK..",
    ".KaaaaaaCCWWCCCWCCaOOJJJJJJHhHHHHJHHHHK..",
    "KaCCCCCCCCCCdWWdcaOOJJJJJJHHhHHHHJHHHHK..",
    ".KaCCWWCCCCWWWWWdcaJJJJJJHHhHHtHHHJHHHHK.",
    "..KaaCCWWWCWWWWWdcaJJJJJHHhHHHttHHHJJHHK.",
    "...KKaaCCCdWWWWddcaaJJJHhhHHHttttHHHHJHK.",
    ".....KKaaCdWWWdddcaaJJHhHHHHHtttttHHHHHHK",
    ".......KJacdddddccaaJhhHHHHHtttttttttHHHK",
    "........KJaddddccaaHhHHHHHHttttttttttttK.",
    "........KJacccccaaaHHHHHHttttttttttttttK.",
    "........KJJaaaaaaatHHHHttttttttttttttttK.",
    ".........KJJaaaaaFtstqqtttqqtttqttqqtttK.",
    ".........KJJJtFFFttsttqqqqqttttqqqqttttK.",
    "..........KJJtttttsstttqqqttttttqqtttttK.",
    "...........KHJtFFYsttPPPPtttttttttPPttK..",
    "............KHFFWYYtttPPtttttRRttttttK...",
    ".............KYFYYYtttttttttttttttttK....",
    ".............KYYYYOHtttttttttttttttK.....",
    "..............KOOOhhhssstttttttttsK......",
    "...............KKKKKKKKsssssssssKK.......",
    ".......................KKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 26, y + 25, 1, 1);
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
    const t = frame % 48;
    const stretch=(1-Math.cos(t*Math.PI/24))/2;
    const y=-Math.round(2*stretch);
    paint(toe);
    turn(leg,25,33,0.82*stretch*180/Math.PI,-Math.round(5*stretch),y,true);
    for(const side of [-1,1]){
      const shoulder=25+side*6, elbow=25+side*(24+14*stretch);
      const hand=25+side*(23-18*stretch);
      for (const r of [3,2,1]){
        for(let j=0;j<=42;j++){
          const u=j/42, v=1-u;
          const x=Math.round(v*v*shoulder+2*u*v*elbow+u*u*hand);
          const h=Math.round(v*v*22+2*u*v*(23-17*stretch)+u*u*(14-24*stretch)-side*(2-u));
          disc(r===3?"K":r===2?"s":"t",x,h+y-(r===1?1:0),r);
        }
      }
    }
    paint(dress,0,y);
    turn(hair,25,20,-0.12*stretch*180/Math.PI,0,y,true);
    return canvas;
  };
})();
return ballerina_iso;
},
function(){
const lavaimp_iso = (() => {
  // 溶岩の小鬼　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", p: "#ff635d", o: "#ffbc45",
    T: "#ea9647", F: "#fff2ce", J: "#a84d2f"
  };
  const imp = { x: -1, y: -4, rows: [
    "...............................................K..",
    "..............................................KHK.",
    "..K..........................................KHHK.",
    ".KHK.........................................KOHK.",
    ".KHHK.......................................KOOHK.",
    ".KHOK.......................KKKK...........KHOTHK.",
    ".KHOOK.................KKKKKqqqqKKK.......KHOTGHK.",
    ".KHTOHK..........KKKKKKqqqqBBBBqqqqKK.....KHOTGHHK",
    ".KHGTOHK......KKKqqqqqBBBSSSBBBBBqqqqKKKKKHOTGOHHK",
    "KHHGTOHK.....KDDDBBRSSSSSSSBBBBBBBBBqqqqKKHOTGHHHK",
    "KHHOGTOHKK..KDBBBSRRGRSSSSBBBBBBBBBBBBDqqqKTGTHHHK",
    "KHHHGTOHHHKKDBBSSSSRRGRSBBBBBBBBBBBBBDDDDqqKGTHHHK",
    "KHHHTGTOOHHHKKSSSSSSRRGGRBBBBBBBBBBBDDDDDDqKTOHHHK",
    "KHHHTGTTTOOHHHKKSSSBBBRRGRBBBBBBBBODDDDDDDqqKOHHK.",
    "KHHHOTGGTTTOOHHHKBBBBBBRRGRBBBBBBODDDDDDDDDqKOHHK.",
    ".KHHOOOTGTTTTOOHKBBBBBBBRGRBBBBOODDDDDDDDDDqqKHK..",
    ".KHHOOOOOOOOOOHHKBBBBBBBGRRBOOOBDDDDDDDDDDDDqKHK..",
    "..KHHOOOOOOOOOHHHKBBBBBRGOOOBBBDDDDDDDDDDDDDqqK...",
    "..KHJJHOOOOOJHHHHKBBBBBRRRBBDDDDDDDDDDDDDDDKDqK...",
    "...KHHJJHOJJOHHHHKBBBBDDRRRRDDDDDDDDDDDDDDKKqqqK..",
    "...KHHHHJJHOHHHHKKqDDDDDDRRRRDDDDDDDDDDDDKKKqqqK..",
    "....KHHHHHHHHHHKKKKKqDDDDDRRRRDDDDDDDDDDKKGKqqqK..",
    "....KKKHHHHHHHKqKKKKKKqDDDDRRRDDDDDDDDDKKGGKqqK...",
    "....KDBKKHHHHKBqKKOGKKKKqDDRRRDDDDDDDqKKGYGKqqK...",
    "....KqDBBKKHKBqqqKOOGGKKKKqRRRqqqqqqqKGGYGKKqqK...",
    "...KqqDBBBBKBqqqqKKOGGYGKKKKRqqqqqqqKGYYGGKKqqK...",
    "...KqqDDDDDBBqqqqKKOOGGYYGKKKKqqqqqKGYGGGGKKqqK...",
    "...KqqDDDDDDDDqqqKKOOGGGGYYGKKqqqqqKKGGGGKKqqqK...",
    "...KqqDDDDDDDDqqqKKKOOGGGGGGKKqqqqqqKGGGKKKqqK....",
    "...KqqDDDDDDDDDqqqKKKKOOGGGKKKDDDDDDKKKKKKqqqK....",
    "...KqqqDDDDDDDDqqqqKKKKKOOOKKDDDDDDDKKKDqqqqqK....",
    "....KqqBDDDDDDDqqqqDDKKKKKKKKDDDDDDDDDDDDDqqK.....",
    ".....KqqBBDDDDDDqqqDDDDDDKKKKDDDDDDDDFFKDqqK......",
    "......KqqqBBBDDDqqqDDDDDKFFKDDDDDDKFFFFKqqK.......",
    "......KKqqqqDBBBDDqDDDDDKKFFFKKKKKKFFFDDqqK.......",
    "......KDKqqqqqDDDDDDDDDDDDFFFKKKKKDDFFDqqKK.......",
    "......KDBKqqqqqqDDDDDDDDDDDFDDDDDDDDFDqqKqK.......",
    ".....KDDBBKKqqqqqqqqDDDDDDDFDDDDDDDqqqqKDqqK......",
    ".....KDDBBBBKKKKqqqqqqqqDDDDDDDqqqqqKKKDDqqK......",
    ".....KDDDBBBqqqqKKKKqqqqqqqqDDqqKKKKBqqDDqqK......",
    ".....KDDDDBBBqqqqqqBKKKKqqqqKKKKBBBBqqDDDqqK......",
    ".....KDDDDDBBqqqqqOOBBBBKKKKRBBBBBBBqqDDqqqK......",
    ".....KDDDDDDDDqqqOqqOOOOBRRRBBBBBBBqqqDDqqqK......",
    ".....KDDDDDDDDqqOqqqBBBBOORBBBBBBBBqqqDqqqqK......",
    "......KDDDDDDDqOqqqqqBBRRRBBBBBBBBqqqqqqqqK.......",
    "......KDDDDDDDOqqqqqqBBBRRRBBBBBBBqqqqqqqqK.......",
    "......KDDDDDDODqqqqqqqBBRRRBBBBBBqqqqqqqqqKK......",
    ".......KDDDDDDDDqqqqqqBBBRRRqqqqqqqqqqqqqKBBKK....",
    "........KDDDDDDDqqqqqqqqqRRRqqqqqqqqqqqqKBBBBBKK..",
    "........KDDDDDDDDqqqqqqqRRRqqqqqqqqqqqqqKBBBBBBSK.",
    ".........KqDDDDDDDqqqqqRRRqqqqqqqqqqqqqKBBBBBSSBK.",
    "..........KKDDDDDDDqqqRRRqqqqqqqqqqqqKKBBBBSSBBBK.",
    "..........KKKqqDDDDDqRRRqqqqqqqqqqqqKRRRBSSBBBBBK.",
    "........KKBBRKKqqqqqRRRqqqqqqqqqqqKKRRRSSBBBBBBBK.",
    ".......KSBBBBGRKKqqqqRqqqqqqqqqqKKDDRRDBBBBBBBBBK.",
    ".......KBBBBBRGRRKKKKqqqqqqqKKKKDDDRRRDBBBBBBBBqK.",
    ".......KDBBBBBRGRRBBBKKKKKKK.KqqqDDRRRDBBBBBBqqqK.",
    ".......KDDDBBBRRGRBBBBSSBBBK..KKqqqRRRDBBBBqqqqK..",
    ".......KDDDDBBBRRRRBSSBBBBBK....KKqqqDDBBqqqqKK...",
    ".......KDDDDDDBRRRSSBBBBBBBK......KKqqqqqqqKK.....",
    ".......KqDDDDDDRRDBBBBBBBBBK........KKqqqKK.......",
    ".......KqqDDDDRRRDBBBBBBBBqK..........KKK.........",
    "........KqqqDDRRRDBBBBBBqqqK......................",
    ".........KKqqqRRRDBBBBqqqqK.......................",
    "...........KKqqqDDBBqqqqKK........................",
    ".............KKqqqqqqqKK..........................",
    "...............KKqqqKK............................",
    ".................KKK.............................."
  ] };
  const far = { x: -11, y: -9, rows: [
    "........KKKKKKKKK......",
    ".......KEEEEEEEEEK.....",
    ".....KKEPPRRPPRRPPK....",
    "....KEEpRRPpRRPpRRPK...",
    "...KERRERRRERRRERRREK..",
    "..KHRRRMRRRMRRRMRRRREK.",
    ".KHTooRMRRRMRRRMRRRREK.",
    "KHOToooMERRMERRMERREEK.",
    "KHOToooMRRRMRRRMRRREEK.",
    "KHOTTooMRRRMRRRMRRREEK.",
    "KHOOTTTHRRRRRRRRRRREEMK",
    "KHEOOOOHRRRRRRRRRRGEEMK",
    "KHHEEEHHRRRRRRRRRGEEEMK",
    ".KHHHHHRRRRRRRREGEEEEMK",
    "..KMHGEERRREYYYGEEEEMK.",
    "..KMMMGEYYYYGGEEEEEMK..",
    "...KMMMGGGEEEEEEEMMMK..",
    "...KMMMMMMMMMMMMMMMK...",
    "....KKMMMMMMMMMMKKK....",
    "......KKMMMMKKKK.......",
    "........KKKK..........."
  ] };
  const fist = { x: -11, y: -9, rows: [
    "......KKKKKKKKK........",
    ".....KEEEEEEEEEK.......",
    "....KPPRRPPRRPPEKK.....",
    "...KPRRpPRRpPRRpEEK....",
    "..KERRRERRRERRRERREK...",
    ".KERRRRMRRRMRRRMRRRHK..",
    ".KERRRRMRRRMRRRMRooTHK.",
    ".KEERREMRREMRREMoooTOHK",
    ".KEERRRMRRRMRRRMoooTOHK",
    ".KEERRRMRRRMRRRMooTTOHK",
    "KMEERRRRRRRRRRRHTTTOOHK",
    "KMEEGRRRRRRRRRRHOOOOEHK",
    "KMEEEGRRRRRRRRRHHEEEHHK",
    "KMEEEEGERRRRRRRRHHHHHK.",
    ".KMEEEEGYYYERRREEGHMK..",
    "..KMEEEEEGGYYYYEGMMMK..",
    "..KMMMEEEEEEEGGGMMMK...",
    "...KMMMMMMMMMMMMMMMK...",
    "....KKKMMMMMMMMMMKK....",
    ".......KKKKMMMMKK......",
    "...........KKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 12, 1, 1);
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
    const t = frame % 40;
    const hit=[0,1,4,9,10,10,9,8,6,4,2][t-8]||0;
    each(imp,(x,y,c)=>dot(x,y,c==="R"&&hit>=8?"Y":c));
    paint(far,49-hit,33+Math.round(hit/3));
    paint(fist,9+hit,44-Math.round(hit/3));
    if(t>=11 && t<17){
      const k=t-11;
      for(const dx of [-2,0,2]) star(29+dx*k,37-k*3+Math.abs(dx),2,"Y");
      star(29,37,5-k,"W");
    }
    return canvas;
  };
})();
return lavaimp_iso;
},
function(){
const toucan_iso = (() => {
  // 南国のオオハシ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", F: "#fff2ce", J: "#aa5128"
  };
  const bird = { x: -2, y: 4, rows: [
    "..................KKKKKKKKK......................",
    "...............KKKBBBBBBBBBKKK...................",
    "..............KBBBBBBBBBBBBBBDK..................",
    ".............KBBBBBBBSSSBBBBBBBK.................",
    "............KBBBBBSSSBBBBBBBBBBBK................",
    "...........KBBBBBSBBBBBBBWWWWWWWDK...............",
    "..........KBBBBSSBBBBXXXXXZWWWWWWDK..............",
    ".........KBBBBSBBBBXXXXXXXXXZWWWWWDK.............",
    "........KBBBBBBBBBBXXXXKKKKKZZWWWWWqK............",
    "........KBBBBBBBBBXXXXKWWWKKKZWWWWWDK............",
    "........KBBBBBBBBBXXXKKWWWKKKKZWWWWDK............",
    ".......KBBBBBBBBBBXXXKKKWKKKKKZWWWWWqK...........",
    ".......KBBBBBBBBBBXXXKKKKKKWKKZWWWWWqK...........",
    ".......KBBBBBBBBBBXXXKKKKKZZKKZWWWWWqK...........",
    ".......KBBBBBBBBBBZXXKKKKZZKKKZWWWWWFK...........",
    ".......KBBBBBBBBBKKXXXKKKKKKKZWWWWWWFK...........",
    ".......KBBBBBBKKKqqKKXXKKKKKZZWWWWWWFK...........",
    ".......KBBBBKKBBBBqqqKZZZZZZZWWWWWWWFK...........",
    "........KBKKBBBBBBBqqKZZZZZWWWWWWWWFFK...........",
    "........KKBBBSSSSBBBqqKWWWWWWWWWWWWFFK...........",
    ".......KKBBBSBBBBBBBqqKWWWWWWWWWWWWFFK...........",
    ".......KKBBSBBBBBBBBqqKWWWWWWWWWWWFFCK...........",
    "......KKBBSBBBBBBBBBqqKFWWWWWWWWWFFFCAK..........",
    "......KKBSBBBBBBBBBBqqKFFWWWWWWWFFFFCAK..........",
    "......KBBBBBBBBBqBBBqqKFFFFFFFFFFFFFCAK..........",
    ".....KDBBBBBBBBBqBBDqqKFFFFFFFFFFFFCCAK..........",
    ".....KDBBBBBDBBqBBBDqqKFFFFFFFFFFFFCCAK..........",
    ".....KDBBBBDBBBqBBDqqqKFFFFFFFFFFFFCCAK..........",
    "....KDDBBBDBBBqBBBDqqKFFFFFFFFFFFFCCCAK..........",
    "....KDDBBDBBBqBBBDDqqKFFFFFFFFFFFFCCAAK..........",
    "....KDDDDBBBqBBBDDqqqKFFFFFFFFFFFCCCAAK..........",
    "....KDDDDBBqBDBDDqqqKFFFFFFFFFFFCCCAAK...KKKKKK..",
    "....KDDDDDqDBBDDDqqqKFFFFFFKFFFCCCCAAK.KKJTTTTJK.",
    "....KDDDDqDBDDDDqqqKCFFFFFKGKFCCCCAAAKKJTTJTTTJHK",
    "....KDDDDDBDDDDqqqKDDCFFFKYGGKCCCAAAKTTTTTJTTTJHK",
    "....KDDDDDDDDDqqqqKDDCCCKOOYGGKCAAAAKTTTTTJTTTJHK",
    "....KqDDDDDDDqqqqKDDDDCCCKOYGGOKAAAKTTTTTOJTTTJHK",
    "....KqqDDDDqqqqqKGKDDDDCCKOOYGGKAAKTTTTOOOJJJJJHK",
    "....KKqqqqqqqqqKYGGKDDDDAAKOYGGOKKTTOOOOJJJJJJHK.",
    "....KKqqqqqqqKKOOYGGKqqqqAKOYGGOKTOOOJJJHHHHHKK..",
    "...KqqKKqqKKKDqKOYGGOKqqqqKOYGGOKOJJJHHHHHHKK....",
    "...KqqBqKKqDDqqKOOYGGKqqqqKOYGHOKJJHHHHHKKK......",
    "...KqBqqqqDqqqqqKOYGGOKqqKKOOGHOKHHHHKKK.........",
    "..KqqBqqqDqqqqqKKOYGGOKKKOJKOOHKHHHKK............",
    "..KqBqqqDqqqqqKTKOYGGOKOJJJHKOKHKKK..............",
    "..KqqqqDqqqqKKTTKOYGHOKJHHHHHKKK.................",
    ".KqqqqqqqqqKTOHHKOOGHOKHHHHKK....................",
    ".KqqqqqqqKKOHHOOJKOOHKHHKKK......................",
    "KHKKqqqKKOHHOJJJHHKOKKKK.........................",
    "KOOTKKKOHHJJJHHHHHHKK............................",
    "KHOOOOOOJJJHHHHHKKK..............................",
    "KHJOOJJJHHHHHKKK.................................",
    "KHHHHHHHHHHKK....................................",
    ".KHHHHHHKKK......................................",
    "..KKKKKK........................................."
  ] };
  const lower = { x: 30, y: 19, rows: [
    ".KK.......................",
    "KHHKK.....................",
    "KOOHHKKK..................",
    "KHTTOHHHKK................",
    "KHOOTTOOHHKKK.............",
    ".KHOOOTTOOHHHKKK..........",
    ".KHOOOOOTTOOHHHHKK........",
    ".KHHOOOOOOTTTOOHHHKKK.....",
    ".KHHHHOOOOOOOTTOOHHHHKK...",
    "..KHHHHHOOOOOOOTTOOOHHHKK.",
    "...KKHHHHHOOOOOOOTTOOOHHHK",
    ".....KKHHHHHHOOOOOOOOOOOHK",
    ".......KKHHHHHHOOOOOHHHHHK",
    ".........KKHHHHHHHHHHHHHHK",
    "...........KKKKHHHHHHKKKK.",
    "...............KKKKKK....."
  ] };
  const upper = { x: 27, y: 8, rows: [
    "....KKKKKKKK........................",
    "...KJJJJJJJJKKKK....................",
    "...KJRRRRYYGJJJJKKKK................",
    "..KJRRPRRYYYYYYGJJJJKKK.............",
    "..KRRPRRFFFFFFFYYYGGJJJK............",
    ".KRRPRRRYYYYYYYFFFFYGGJJK...........",
    "KRRPRRRRYYYYYYYYYYYFFYGJJKK.........",
    "KRPRRRRRYYYYYYYYYYYYYYYYJJJK........",
    "KGRRRRRYYYYYYYYYYYYYYYYYYqJJK.......",
    "KGRRRRRYGGGGGYYYYYYYYYYYYDqJJK......",
    ".KMRRRRGGGGGGGGGGGGGYYYYqDDqJJK.....",
    ".KRMRRRRGGGGGGGGGGGGGGGGqBDDqJK.....",
    ".KGMRRRRGGGGGGGGGGGGGGGqqDBDDqJK....",
    "..KRMRRRGGGGGGGGGGGGGGGqqqDBBDqK....",
    "..KRRMMRRGGGGGGGGGGGGGGqqqDDDBDJK...",
    "...KKJRMRGGGGGGGGGGGGGGqqqDDDBDqJK..",
    ".....KKJJJJJGGGGGGGGGGGqqqDDDDBDqK..",
    ".......KKKJJJJJGGGGGGGqqqqDDDDBDqqK.",
    "..........KKKJJJJJJGGGqqqqqDDDDDDqK.",
    ".............KKJJJJJJJqqqqqqDDDDDqqK",
    "...............KKKJJJJqqqqqqqDDDDqqK",
    "..................KKJJJqqqqqqqDDqqqK",
    "....................KKJJqqqqqqqDqqqK",
    "......................KKJJqqqqqqqqqK",
    "........................KKJqqqqqqqqK",
    "..........................KJqqqqqqqK",
    "...........................KJqqqqqK.",
    "............................KqqqqqK.",
    ".............................KqqqK..",
    "..............................KqK...",
    "...............................K...."
  ] };
  const fruit = { x: 42, y: 18, rows: [
    "....KKK....",
    "..KKPPRKK..",
    ".KPPPPPRRK.",
    ".KPFFPPRRK.",
    "KPPFFPRRRRK",
    "KRPPPRRRRMK",
    "KRRRRRRRRMK",
    ".KRRRRRRMK.",
    ".KRRRRRMMK.",
    "..KKMMMKK..",
    "....KKK...."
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
    const age=(t+10)%48;
    const open=Math.min(1,Math.max(0,Math.min(age-2,26-age)/5));
    const height=Math.max(0,Math.round((age-7)*(23-age)/3.5));
    paint(bird);
    turn(lower,32,22,0.17*open*180/Math.PI,0,0,true);
    turn(upper,30,19,-0.46*open*180/Math.PI,0,0,true);
    if(age>4 && age<25) paint(fruit,0,-Math.round(height*1.56));
    return canvas;
  };
})();
return toucan_iso;
},
function(){
const kitearmor_iso = (() => {
  // 飛行士の翼装　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    T: "#ea9647", d: "#64ceff", J: "#aa5128", n: "#bcf4ff"
  };
  const harness = { x: 10, y: 7, rows: [
    "......................KKKKKKK.......",
    ".....................KOOOOOJJK......",
    "....................KOOOHHOOJHK.....",
    "...................KOOHHOOHHJJK.....",
    ".................K.KOOOJHHOOHJHK....",
    ".......KKKKKKK.KKTKKOOJJHHOOOJJK....",
    "......KOOOOOJKKTTTTTKKJHHKHOOOJHK...",
    ".....KOOOHHKKTTTTTTTTTKKKKHOOOJJK...",
    "....KOOHHOKTTTTTTTTTTTTTK.KHOOOJHK..",
    "....KOOOJHKJTTTTYTTTTTTOK.KHOOOJHK..",
    "...KOOOJJHKJJJTTYTTHTOOOK..KOOOJHK..",
    "..KOTOJJHHKJJJJJYTTHOOOOK..KOOOJHK..",
    "..KOTOJHHKKJJJJJYTOHOOOOK..KOOOJHK..",
    "..KTOHJHK.KJJJJJYTOHOOOOK..KOOOJJK..",
    ".KOTOHJHK.KJJJJJYTOHOOOOK..KHOOOJHK.",
    ".KTOOHHHK.KJJJJJYTOHOOOOK..KHOOOJHK.",
    ".KTOHJHK..KJJJJJYTOHOOOOK...KOOOJHK.",
    ".KTOHJHK..KJJJJJYTOHOOOOK...KOOOJHK.",
    "KOTOHJHK..KJJJJJYTOHOOOOK...KOOOJHK.",
    "KTOOHHHK..KJJJJJYTOHOOOOK...KOOOJHK.",
    "KTOHJHK...KJJJJJYTOHOOOOK...KOOOJHK.",
    "KTOHJHK...KJJJJJYTOHOOOOK...KOOOJHK.",
    "KOOHJHK...KJJJJJYTOHOOOOK...KOOOJHK.",
    "KOOHJHK...KJJJJJYTOHOOOOK...KOOOJJK.",
    "KOOOHHK...KJJJJJYTOHOOOOK...KHOOOJHK",
    "KOOOHHK...KJJJJJYTOHOOOOK...KHOOOJHK",
    "KOOOHHK...KJJJJJYTOHOOOOK....KOOOJHK",
    "KOOOHHK...KJJJJJYTOHOOOOK....KOOOJHK",
    "KOOOHJK...KJJJJJYTOHOOOOK....KOOOJHK",
    "KHOOHJHK..KJJJJJYTOHOOOOK....KOOOJHK",
    "KHOOOHHK..KJJJJJYTOHOOOOK....KOOOJHK",
    ".KOOOHHK..KJJJJJYTOHOOOOK....KOOOJHK",
    ".KOOOHHK..KJJJJJYTOHOOOOK....KOOOYHK",
    ".KOOOJHK..KJJJJJYTOHOOOOKK..KOOYYJHK",
    ".KOOOJHK..KJJJJJYTOHOOOOKK..KYYOJHHK",
    ".KOOOJHK..KHJJJJJTOOOOOHKKKKOOOOJHK.",
    ".KOYYYHK..KHHHJJJTOOOHHHKJOOOOOJJHK.",
    "KWWYYYYYKK.KHHHHJTOHHHHKOOOOOOJJHHK.",
    "KOOWWYYYWWK.KKHHHHHHHKKOOOOOJJHHHK..",
    "KHHOOWWWGGK..KKKHHHKKKHHOOJJHHHHK...",
    "KHHHHOYGHHKKKOOOKKKK..KHHHHHHHKK....",
    ".KKHHHHHHHJOOOOOJJHK...KHHHHKK......",
    "...KKHHHOOOOOOOJJHHK....KKKK........",
    ".....KHHOOOOOJJHHHK.................",
    "......KHHOOJJHHHHK..................",
    ".......KHHHHHHHKK...................",
    "........KHHHHKK.....................",
    ".........KKKK......................."
  ] };
  const leftBlade = { x: -27, y: -15, rows: [
    ".K.............................",
    "KBKK...........................",
    "KBWBK..........................",
    "KBAWWKK........................",
    ".KAWWWWKK......................",
    ".KBAWWWWWKK....................",
    ".KBAWWWWWWWKKKKK...............",
    ".KBBAWWWWWWWWWWWKKKKKKKK.......",
    "..KBACCWWWWWWWWWWWWWWWCBKK.....",
    "..KBAACCCWWWWWWWWWWWYGWWBBKK...",
    "..KBBACCCCCWWWWWWWWWGYGGOWBBKK.",
    "..KBBAACWCCCCCCCWWWWGGYGOWWWBBK",
    "...KBBACCWWWWWWCCCCCCGGGOOBBBBK",
    "...KBBBAACCCCCCWWWWWAGGGOOBBBK.",
    "...KBBBSAAAACCCAAAAAAGGGOOBBBK.",
    "....KBBBSSAAAAAAAAAWWGGOOOOBK..",
    "....KBBBBASSAAAAAAAWWGGOOOOK...",
    ".....KBBBBBASSSSSSSSGGOOOOK....",
    "......KKBBBBBBBAAAAOGOOOOK.....",
    "........KBBBBBBBBBBBOOOOK......",
    ".........KKBBBBBBBBBBBOK.......",
    "...........KKKKBBBBBKKK........",
    "...............KKKKK..........."
  ] };
  const rightBlade = { x: -3, y: -21, rows: [
    ".............................K.",
    "...........................KKBK",
    "..........................KBWBK",
    ".........................KWWABK",
    "........................KKWWAK.",
    "......................KKWWWABK.",
    ".....................KWWWWWABK.",
    "....................KKWWWWABBK.",
    ".................KKKWWWWWWABK..",
    "...............KKWWWWWWWCCABK..",
    ".............KKWWWWWWWCCCABBK..",
    "........KKKKKWWWWWWWWWCCCABBK..",
    ".......KCWWWWWWWWWWWCCWCAABK...",
    ".....KKBWGYWWWWWWCCCCCCCABBK...",
    "....KBBWGYGWWWWCCWWWWWAABBBK...",
    "...KBWOGYGGWWCCCWCCCCCASBBK....",
    ".KKBWWOGGGCCCWWWCCCAAASBBBK....",
    "KBBWBOOGGGAWWAAACAAAASBBBBK....",
    "KBBBBOOGGGAAAAAAAAASSABBBK.....",
    ".KBBBOOGGGWWAAAAASSABBBKK......",
    ".KBBOOOOGGWWASSSSBBBBBK........",
    "..KBOOOOOGGSSAAABBBBBBK........",
    "...KKOOOOOGOABBBBBBBKK.........",
    ".....KOOOOOBBBBBBKKK...........",
    "......KOOBBBBBBBK..............",
    ".......KKKKBBKKK...............",
    "...........KK.................."
  ] };
  const plate = { x: 15, y: 12, rows: [
    ".........KKKKKKK.........",
    ".......KKGGGGGGGKKK......",
    ".....KKGGGGGYYYGGGGK.....",
    "....KOGGYYYYGGGGGGGGK....",
    "...KOGYYGGGadddddaGGGK...",
    "..KOGYGGGGannnndddaGGGK..",
    "..KOGYGGGdnnnnnnnddbGGK..",
    ".KOOYGGGannWWWnnnnndaGGK.",
    ".KOGYGGadnnWWWnnndddbaGK.",
    ".KOYGGGadnnnnnnnddddbaGGK",
    "KHOGGGGaddnnnnnndddbaaGGK",
    "KHOGGGGaddnnnnndWdbbaaGGK",
    "KHOOGGGaddnnnnnddbbaaaGGK",
    "KHOOGGGaadddddddbbaaaaGHK",
    ".KOOOGGaabbdddbbbaaaaaGHK",
    ".KHOOGGGaaabbbbaaaaaaGGK.",
    ".KHOOOGGGaaaaaaaaaaaGGHK.",
    "..KHOOOGGGaaaaaaaaaGGOHK.",
    "...KHOOOGGGaaaaaaaGGOHK..",
    "....KHOOOOOGGGGGGGOOHK...",
    ".....KHOOOOOOOOOOOHHK....",
    "......KHHHOOOOOOHHHK.....",
    ".......KHHHHHHHHHHK......",
    ".......KHHGGYGGGGHK......",
    "........KHHGYGGGGHK......",
    "........KHHGGYGGHK.......",
    "........KHHHGYGGHK.......",
    ".........KHHGGYGHK.......",
    "..........KHHGYGK........",
    "...........KHGGHK........",
    "...........KHHGHK........",
    "............KHHK.........",
    ".............KHK.........",
    "..............K.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 19, 1, 1);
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
    const fold=(1-Math.cos(t*Math.PI/24))/2;
    paint(harness);
    for (let i=2;i>=0;i--){
      const close=Math.min(1,Math.max(0,fold*1.6-0.28*i));
      const angle=(i*0.49+close*(1.53-i*0.36))*180/Math.PI;
      turn(leftBlade,0,0,-angle,23,24,true);
      turn(rightBlade,0,0,angle,33,19,true);
    }
    paint(plate);
    if(t<5) star(26,19,3-Math.abs(2-t),"W");
    return canvas;
  };
})();
return kitearmor_iso;
},
function(){
const softserve_iso = (() => {
  // ミルクソフト　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", w: "#dec0a1", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const cone = { x: -19, y: 20, rows: [
    "...........KKKKKKKKKKKKKKKKK...........",
    ".......KKKKGGGGGGGGGGGGGGGGGKKKK.......",
    ".....KKGGGGGJJJJJJJJJJJJJJJGGGGGKK.....",
    "...KKGGGJJJJJJJJJJJJJJJJJJJJJJJGGGKK...",
    "..KGGGJJJJJJJJJJJJJJJJJJJJJJJJJJJGGGK..",
    ".KGGJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJGGK.",
    "KGGJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJGGK",
    "KGJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJGK",
    "KTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTK",
    "KTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTK",
    "KTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTTK",
    "KOTTJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJTTHK",
    "KOOTTTJJJJJJJJJJJJJJJJJJJJJJJJJJJTTTHHK",
    "KOOTTTTTJJJJJJJJJJJJJJJJJJJJJJJTTTJJHHK",
    "KOOTTTTTTTTTJJJJJJJJJJJJJJJTTTTTJJJJHHK",
    "KOOTTTTTTTTTTTTTTTTTTTTTTTTTOOOJJJJJHHK",
    "KJOITTTTTTTTTTTTTTTTTTTTTOOOOOOJJJJJHHK",
    "KJJTGITTTTTTTTTTTTTTTTTTTOOOOOOJJJJJHHK",
    ".KJJOGGITTTTTTTTTTTTTTTTTOOOOOOJJJHHHK.",
    "..KJOOOGGIIITTTTTTTTTTTTTOOOOOOJHHHHK..",
    "...KKOOOOGGGGIIIIIIIIIIITOOOJJJHHHKK...",
    ".....KKOOOOOOGGGGOOOOOOOOJJJJJJHKK.....",
    ".......KOTIOOOOOOOOOOOOOOJJJJJJK.......",
    "........KOJTJITIJTTTJIIJOOHTJJK........",
    ".........KJTJJIJTTTTJIJOOOHTJK.........",
    ".........KOTTJIITTTTTIIOOOJHJK.........",
    "..........KTTTIIITTTIJJOOOJHK..........",
    "..........KOTIJJITTIJTJTOOJJK..........",
    "...........KTIJTJITIJTOJOJJK...........",
    "...........KOJTTJJIJTTOHTJJK...........",
    "............KJTTTJITTOOOTJK............",
    "............KJTTTIJITOOOHJK............",
    ".............KTTTITJIOOOHK.............",
    ".............KOTIJTTIOOJJK.............",
    "..............KTIJTTJTOJK..............",
    "...............KITTTTTJK...............",
    "...............KITTTOHJK...............",
    "................KTTTOTK................",
    "................KTTTTTK................",
    ".................KTITK.................",
    ".................KTJTK.................",
    "..................KKK.................."
  ] };
  const cream = { x: -22, y: -3, rows: [
    "................K............................",
    "...............KWKK..........................",
    "...............KWWwKK........................",
    "...............KWWWwwKKKK....................",
    "...............KWWWWFwwwwKK..................",
    "..............KwFWWWWFFFFwwK.................",
    "..............KwFWWWWWWFFFFwKKK..............",
    ".............KWwFWWWWWWWWFFFwFIK.............",
    "............KWWFFWWWWWWWWWFFFwFIK............",
    "...........KWWwFWWWWWWWWWWFFFwwIwK...........",
    ".........KKKWWwFWWWWWWWWWWWFFFwIIK...........",
    ".......KKWWWWWFWWWWWWWWWWWFFFwwwIK...........",
    "......KWWWWWWWFWWWWWWWWWWFFFFwwwIK...........",
    ".....KWWWWWWFFWWWWWWWWWWFFFFwwwwwK...........",
    ".....KWWWWWWFFFFWWWWWFFFFFwwwwwwwK...........",
    ".....KWWWWWWwFFFFFFFFFFFFFFIIIIwK............",
    ".....KWWWWWWwIIFFFFFFFFFFIIIIwFFIKKK.........",
    ".....KIWWWWWwwIIIIFFFIIIIIIIFFFFIIFFKKK......",
    ".....KwFWWWWWFFFFIIIIIIIFFFFwFFFFIWFFFIK.....",
    ".....KwIFFWWWWWwwFFFFFFFwwwWWFFFFIIWFFFIK....",
    "......KwIIFFWWWWWWWwwwWWWWWWFFFFFIIWFFFFIK...",
    "......KWwwIFFFFWWWWWWWWWWWFFFFFFIIIWFFFFIIK..",
    ".....KWWWwwIIFFFFFFFFFFFFFFFFFFIIIwWFFFFIIK..",
    "....KKWWWWwwwIIIIFFFFFFFFFFFFIIIIwwFFFFFIIwK.",
    "...KWWWWWWWWwwwwIIIIIIIIIIIIIIIIwwWFFFFIIIwK.",
    "..KWWWWWWWWWWWwwwwwwIIIIIIIIIwwwwWFFFFFIIwK..",
    ".KWWWWWWFFWWWWWWWwwwwwwwwwwwwwwWFFFFFFIIwwK..",
    "KWWWWWWWWWFFFFWWWWWWWWWWWWWWWWFFFFFFIIIwwK...",
    "KWWWwFWWWWWWWWFFFFFFWWWWWWWWFFFFFFFIIIwwIK...",
    "KWWWwIFFWWWWWWWWWWWWFFFFFFFFFFFFFIIIIwwFFIK..",
    "KwWWWwIFFFFFWWWWWWWWFFFFFFFFFFIIIIIwwwFFFIIK.",
    "KwFWWwwIIFFFFFFFFFFFFFFFFFFIIIIIIwwwWWFFFFIwK",
    "KwIFWWwwIIIIIFFFFFFFFFIIIIIIIIwwwwWWWFFFFFIwK",
    "KwwIFFWwwwwIIIIIIIIIIIIIIIwwwwwwWWWWFFFFFIIwK",
    ".KwwIFFFWwwwwwwwwwwwwwwwwwwwWWWWWWWFFFFFIIIwK",
    "..KwwIIFFFFWWwwwwwwwwwwWWWWWWWWWWFFFFFFIIIwwK",
    "...KwwwIIFFFFFFWWWWWWWWWWWWWWFFFFFFFFFIIIwwK.",
    "....KKwwwIIIFFFFFFFFFFFFFFFFFFFFFFFIIIIIwwK..",
    "......KwwwwIIIIIIFFFFFFFFFFFFFFIIIIIIIwwwK...",
    ".......KKKwwwwwIIIIIIIIIIIIIIIIIIIIwwwwKK....",
    "..........KKKwwwwwwwwwwIIIIIwwwwwwwwwKK......",
    ".............KKKKwwwwwwwwwwwwwwwwKKKK........",
    ".................KKKKKKKKKKKKKKKK............"
  ] };
  const drop = { x: 11, y: 26, rows: [
    "..HHHH...",
    ".HwFwwH..",
    ".HwFWwH..",
    ".HwFWwH..",
    ".HwFWFwH.",
    "HwWFWWFH.",
    "HWWFWWFIH",
    "HWWWWFFIH",
    "HFWWFFFIH",
    "HFFFFFIwH",
    "HIFFIIwwH",
    ".HIIIwwH.",
    "..HwwwH..",
    "...HHH..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 11, 1, 1);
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
    const sway=Math.sin(t*Math.PI/12);
    paint(cone);
    each(cream,(x,y,c)=>dot(x+Math.round(sway*(32-y)**2/360),y,c));
    if (t<33) {
      const distance=Math.round(Math.max(0,t-20)**2/8);
      paint(drop,0,distance-Math.max(0,6-Math.floor(t/2)));
    }
    return canvas;
  };
})();
return softserve_iso;
},
function(){
const fireplace_iso = (() => {
  // 冬の暖炉　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", q: "#363047", e: "#9d2037", o: "#ff6b22",
    T: "#ea9647", F: "#fff2ce", J: "#aa5128", j: "#482333"
  };
  const mantel = { x: -3, y: -1, rows: [
    ".............................................KK.................",
    "...........................................KKJJKK...............",
    ".........................................KKJJJJJJKK.............",
    ".......................................KKJJJJJJJJJJKK...........",
    ".....................................KKJJJJJJJJJJJJJJKK.........",
    "...................................KKJJJJJJJJJJJJJJJJJJKKK......",
    ".................................KKJJJJJJJJJJJJJJJJJJJJJJPK.....",
    "...............................KKJJJJJJJJJJJJJJJJJJJJTJJJJJKK...",
    ".............................KKJJJJJJJJJJJJJJJJJJJJTTJJJJJJJJKK.",
    "...........................KKJJJJJJJJJJJJJJJJJJJJTTJJJJJJJJGJJTK",
    ".........................KKJJJJJJJJJJJJJHJJJJJJTTJJJJJJJJGGJTTJK",
    ".......................KKJJJJJJJJJJJJJHHJJJJJTTJJJJJJJJGGJTTJJJK",
    ".....................KKJJJJJJJJJJJJJHHJJJJJTTJJJJJJJJGGJTTJJJJJK",
    "...................KKJJJJJJJJJJJJJHHJJJJJTTJJJJJJJJGGJTTJJJJJJjK",
    ".................KKJJJJJJJJJJJJJHHJJJJJHTJJJJJJJJGGJTTJJJJJJjjjK",
    "...............KKJJJJJJJJJJJJJHHJJJJTHHJJJJJJJJGGJTTJJJJJJjjjjK.",
    ".............KKJJJJJJJJJJJJJHHJJJJTHHJJJJJJJJGGJTTJJJJJJjjjjKK..",
    "...........KKJJJJJJJJJJJJJHHJJJJTHHJJJJJJJJGGJTTJJJJJJjjjjKK....",
    ".........KKJJJJJJJJJJJHHHHJJJJTHHJJJJJJJJGGJTTJJJJJJjjjjHRK.....",
    ".....KKKKJJJJJJJJJJJHHJJJJJJTHHJJJJJJJJGGJTTJJJJJJjjjjRRHEK.....",
    "....KeeJJJJJJJJJJJHHJJJJJHHHHJJJJJJJJGGJTTJJJJJJjjjjRREEHHK.....",
    "...KKJJJJJJJJJJJHHJJJJJHHTJJJJJJJJJGGJTTJJJJJJjjjjRREEHHPPK.....",
    ".KKJJJJJJJJJJJHHJJJJJHHTJJJJJJJJJGGJTTJJJJJJjjjjRPRRHHPPRRK.....",
    "KTTGJJJJJJJJHHJJJJJHHTJJJJJJJJJGGJTTJJJJJJjjjjKRRPPRjPRRRRK.....",
    "KHHTGGJJJJJJJJJJJHHJJJJJJJJJJGGJTTJJJJJJTTjjKKKRRRPEjRRREEK.....",
    "KHHHHTGGJJJJJJJHHJJJJJJJJJJGGJTTJJJJJJTTjjjjjKKKKRPEEREEHHK.....",
    "KHHHHHHTGGJJJHHJJJJJJJJJJGGJTTJJJJJJTTjjjjjjjjjKKEEPEEHHHPK.....",
    "KjjHHHHHHTGGJJJJJJJJJJJGGJTTJJJJJTTTjjjjjjjjjjjKKEEPEHRRHRK.....",
    "KjjjjHHHHHHTGGJJJJJJJGGJTTJJJJJTTjjjjjjjMMMMMMjjKEEPjRRRHRK.....",
    ".KKjjjjHHHHHHTGGJJJGGJTTJJJJJTTjjjjjjjjjMMMMMjjjKEjjjRRRHEK.....",
    "...KKjjjjHHHHHHTGGGJTTJJJJJTTjjjjjjjjjMMMMMMMjjjKjjjRREEHHK.....",
    "....KeejjjjHHHHHHTTTJJJJJTTjjjKjjjjjjjMMMMMMjjjjKjjjEEHHPPK.....",
    "....KeeeejjjjHHHHHJJJJJJjjjjKKjjjjjjjMMMMMMMjjjjKjjjHHPPRRK.....",
    "....KMMeeeejjjjHHHJJJJjjjjRRKKjjjjjjMMMMMMMMjjjjKjjHPPRRRRK.....",
    "....KjjMMeeeejjjjHJJjjjjRPRRKjjjjjjjMMMMMMMjjjjjKjjHRRRREEK.....",
    "....KeejjMMeeejjjjjjjjRRPRRKjjjjjjMMMMMMMMMjjjjjKjRHRREEHHK.....",
    "....KeeeejjMMejeejjjRRERERKKjjjjjjMMMMMMMMjjjjjjKjRHEEHHHPK.....",
    "....KeeeejejjMjeeRRREEHEPEKKjjjjjMMMMMMMMMjjjjjjKREHHHRRKRK.....",
    "....KMMeejeeejjMMREEHHjEPEKjjjjjMMMMMMMMMMjjjjjKKEHHPRRRKRK.....",
    "....KjjMMjeeeeejjEHHRHjEEEKjjjjjMMMMMMMMMMMjjKKDKHPPRRRRKEK.....",
    "....KeejjjMeeeeeeHRRRHEPEEKjjjMMMMMMMMMMMMMKKDqDDKRRRREEJJKK....",
    "....KeeeejjMMeeeePRRRHEPjEKjjjMMMMMMMMKKKKKDqqqqDDKREEJJJJJJKK..",
    "....KeeeeeejjMMeeRRREHjjjjKjjKKKKKKKKKDDDDqqqqqDDKKEJJJJJJJJJTK.",
    "....KMMeeeeeejjMMREEHHjjjjKjKDDDDDDDDqqDqqqqqqDDKKKJJJJJJJJTTJK.",
    "....KjjMMeeeeejjjEHHPPjjjjKKqqqqqqqqqDqqqRqqDDDKKKJJJJJJJTTJJJK.",
    "....KeejjMMeeejeeHPPRRRjjjKqqqqqqqqDqqqRRqDDDKKKKJJJJJJTTJJJJjK.",
    "....KeeeejjMMejeePRRRREjjjKKqqqqqDqqqRRqDDDKKKKKKJJJJTTJJJJjjjK.",
    "....KeeeejejjMjeeRRREEHHjjKKKDDDqqqRRqDDDKKKKKKKJJJTTJJJJjjjjK..",
    "....KMMeejeeejjMMREEHHPPRjKKKKKqHHHqDDDKKKKKKKKJJTTJJJJjjjjKK...",
    "....KjjMMjeeeeejjEHHRHRRRRKjKKqHHHHHDKKKKKJJJJJTTJJJJjjjjKK.....",
    "....KeejjjMeeeeeeHRRRHRREEKjKKKHHTHHKKKKJJJJJTTJJJJjjjjKK.......",
    "....KeeeejjMMeeeePRRRHEEHHKjKKKHHHHHKKJJJJJTTJJJJjjjjKK.........",
    "....KeeeeeejjMMeeRRREHHHRRKKRRKKHHHKJJJJJTTJJJJjjjjKK...........",
    "....KMMeeeeeejjMMREEHHPRRRJREEJKKKKJJJJTTJJJJjjjjKK.............",
    "..KKJJJMMeeeeejjjEHHPPRRRRJEJJJJJJJJJTTJJJJjjjjKK...............",
    ".KTTJJJJJMMeeejeeHPPRRRREEJJJJJJJJJTTJJJJjjjjKK.................",
    ".KHHTTJJJJJMMejeePRRRREEJJJJJJJJJTTJJJJjjjjKK...................",
    ".KHHHHTTJJJJJMjeeRRREEJJJJJJJJJTTJJJJjjjjKK.....................",
    ".KjjHHHHTTJJJJJMMREEJJJJJJJJJTTJJJJjjjjKK.......................",
    ".KjjjjHHHHTTJJJJJEJJJJJJJJJTTJJJJjjjjKK.........................",
    "..KKjjjjHHHHTTJJJJJJJJJJJTTJJJJjjjjKK...........................",
    "....KKjjjjHHHHTTJJJJJJJTTJJJJjjjjKK.............................",
    "......KKjjjjHHHHTTJJJTTJJJJjjjjKK...............................",
    "........KKjjjjHHHHTTTJJJJjjjjKK.................................",
    "..........KKjjjjHHHJJJJjjjjKK...................................",
    "............KKjjjjHJJjjjjKK.....................................",
    "..............KKjjjjjjjKK.......................................",
    "................KKjjjKK.........................................",
    "..................KKK..........................................."
  ] };
  const fire = { x: 26, y: 25, rows: [
    "......R..........",
    "......RR.........",
    "......RoRR.......",
    "......RooRR......",
    "......RooRR......",
    "......RoooRR.....",
    "......RRooRR.....",
    "......RRoooRR..R.",
    ".R....RRoGoRR..R.",
    ".RR..RRRoGooR.RR.",
    ".RRR.RRRoGGoRRRRR",
    ".RRRRRRooGGoRRoRR",
    ".RRRRRRoGGGGoooRR",
    "RRoRRRooGGGGoooRR",
    "RRoooRooGYGGoooRR",
    "RRRoooGGYYGGGooR.",
    "RRRooGGGYYYGGooR.",
    "RRRooGGYYYYGGooR.",
    ".RRRGGGYFYYGooR..",
    "..RRoGYYYYYGRRR..",
    "..RRRRRGYYRRR....",
    "...RRRRRRRR......"
  ] };
  const sock = { x: 7, y: 20, rows: [
    "..............KK.....",
    "............KKWWKK...",
    "..........KKWWWWWWKK.",
    "........KKWWWWWWWWWWK",
    "......KKWWWWWWWWWWWCK",
    "....KKWWWWWWWWWWWCCCK",
    "...KWWWWWWWWWWWCCCCCK",
    "...KAAWWWWWWWCCCCCCCK",
    "...KAAAAWWWCCCCCCCCSK",
    "...KAAAAAWCCCCCCCSSSK",
    "...KAAAAAWCCCCCSSSSK.",
    "...KSSAAAWCCCSSSSMK..",
    "...KSSSSAWCSSSSREMK..",
    "....KKSSSSSSSRRREMK..",
    "......KMSSSRRRRRCMK..",
    "....KKKERRRRRRRCCMK..",
    "...KFERRRRRRRRRCCCK..",
    "..KFFFFRRRRRRRCCCCK..",
    ".KFFFFFFRRRRRRCCCCK..",
    "KFFFFFFFRRRRRECCMMK..",
    "KFFFFFFFFRREEEMMMK...",
    ".KFFFFFFFEEEMMMKK....",
    ".KFFFFFFFEMMMMK......",
    "..KMFFFMMMMMKK.......",
    "...KMMMMMMKK.........",
    "....KKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const t = frame % 36;
    paint(mantel);
    each(fire,(x,y,c)=>{
      const shift=Math.round((45-y)*Math.sin(t*Math.PI/3-(y-5)/6)/8);
      dot(x+shift,y-Math.round(Math.sin(t*Math.PI/6)),c);
    });
    turn(sock,19,26,0.14*Math.sin(t*Math.PI/18)*180/Math.PI,0,0,true);
    if(t%12<7) disc("Y",40-Math.floor(t%12/3),35-t%12,1);
    return canvas;
  };
})();
return fireplace_iso;
},
function(){
const cattail_iso = (() => {
  // がまの穂と赤とんぼ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", O: "#ca7026", H: "#733828",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const reed = { x: -3, y: 9, rows: [
    ".........................KKK......K..........................",
    "........................KKKKK....KKKK........................",
    ".......................KKHHHKK..KKNKKK.......................",
    ".......................KKHHHKK.KKNNVVKK......................",
    ".......................KKHHHKK.KKNNVKK.......................",
    "......................KKJTJJJKKKNUVVKK.......................",
    ".....................KKTIIITJJKNUUNVKK.....KKK...............",
    "....................KKOIIIIIOJJKUNVVKK....KKKKK..............",
    "....................KKTIIIIITJJKUNVVKK...KKHHHKK.............",
    "...................KKHTIIIIITJJHKVVVKK...KKHHHKK.............",
    "..........KKKKKK...KKHTIIIIITJJHKVVVKK...KKHHHKK.............",
    ".........KKKKKKKKK.KKHTIIIIITJJHKVVKK....KKHHHKK.............",
    "..K.....KKNNVVVVKKKKKHTIIIIITJJHKVVKK...KKKTJJKKK....KKKK....",
    ".KKKK...KKNUNNVVVVKKKHTIIIIIJJJHKVVKK..KKOTITOJHKK.KKKKKKKK..",
    "KKUKKK..KKNNUUNNVVVKKHTIIIIITJJHKVVKK..KKTIIITJJKKKKKVUUUKKK.",
    "KKUNVKK..KKVNUUNNVVVKHTIIIIITJJHKVVKK.KKHTIIITJJHKKVUULLUNVKK",
    "KKUUVKKK..KKVNNUNNVVKHTIIIOITHJHKVVKK.KKHTIIITJJHKNULLLUUVKK.",
    "KKUUUNVKK.KKVNNUUNNVKHTIIIIITHJHKVKK..KKHTIIITJJHKULLUUNVKK..",
    ".KKULUNKKK.KKVNNUUNNKHTIIIIITHJHKVKK..KKHTIIITJJHKLLUVNVKK...",
    ".KKULUVNKKKKKVVNNUUNKHTIIIIITHJHKVKK..KKHTIIITJJHKLUUVVKK....",
    "..KKULUNVVKKKKVVNNUNKHTIIIIITHJHKVKK..KKHTIIITJJHKUVVVVKK....",
    "...KKULUNNKK.KKVNNUUKHTIIIIITHJHKVKK.KKUKKIIITJJHKVVVVKK.....",
    "...KKULUNVVKKKKVVNNUKHOIIIIIOHJHKVKK.KKUNVKIOTJHHKVVKKKK.....",
    "...KKVULUVNVKKKKVVNNKHOTIIITOJJHKVKK.KKUNNKIITJHHKVVKKKKKK...",
    "...KKVULUNVVVKKKKVNNKHOOOTOOOJJHKVKK.KKLVNKITOJHHKVKKKKNKKK..",
    "....KKUULUUNVVKKKKVNNKHOOOOOJJHKVVKKKKULUNKTOOJJHKKKKKNNVVKK.",
    "....KKVUULUUVVVVKKVNNKHHJJJJJHHKVVKKKKULUVVKOOJHHKKKKKNNVVKK.",
    ".....KKUULLUUVNVKKKVNNKHHHHHHHKVVVKKKKULUVVKJJHHKKKKKNUNVKK..",
    ".....KKVUULLUUVNVKKKNNUKKHHHKKNVVVKKKVULUNNKHHHHKKKVNUUNVKK..",
    "......KKVUULUUKKKVKKVVNNKLHHKNNVVKKKKULUNNVKHHKKKKKNUUNVVKK..",
    ".......KKVUULKUUVKKKKKNNKLHHKNNVVKKKKULUVVKLHHKKKVVNUNVVVKK..",
    ".......KKVVUUKULUUVNKKKNKLHHKNNVVKKKVULUNVVKHHKKVVNUNVVVKK...",
    "........KKVVUKULLLUVVVVKKLHHKNNVVKKKVULUVNVKKKKVNNUUNNVVKK...",
    ".........KKVUUKUULLUUNVNKLHHKNNVVKKVULLUVKKKUUKKNUUNNVVVKK...",
    ".........KKVVUUKVUULLUNNVKHHKNNVKKKVULKKKUUULUNVKUNNVVVKK....",
    "..........KKVNUUKKVULLUNVVKHKNNVKKKVUKVUULLLUUKKUNNVVVKK.....",
    "...........KKVVUUUKVULLUNVVKKKNVVKVKKVULLLUUVKUUNNVVVKK......",
    "............KKVVVUUKVUULUUNVVKNVVVKVUULLUUNVKUUNNVVVVKK......",
    ".............KKKVVUUKVVULLUNNKVVVKVULLLUNNVKVUNNVVVVKK.......",
    "..............KKKKVVUKKVULUUVVKVVKULLUUVNVKVVNNVVVVKK........",
    "................KKKVVVVKVUUUUVKVVKULUVVVKKNVNNVVVVKK.........",
    "..................KKKKVVKKUUUVKVKULLUVVKNNVVVVVVKKK..........",
    "...................KKKKVVVKUUUNKKUUUNNKNVVVVVVKKKK...........",
    "......................KVVVVKUUNVKUUNVKVVVVVKKKKK.............",
    ".......................KVVVVKUKKKUVVKVKKKKKKKK...............",
    ".......................KVVVVVKVVKUKKKKKKKKK..................",
    "........................KKKKKKKKKKKKKK.......................",
    ".................................K..........................."
  ] };
  const fly = { x: -1, y: -3, rows: [
    "..KK...................................",
    ".KRRKKKK...............................",
    "KRRRHRRRKKK............................",
    "KMRRHRRRHRRKKK.........................",
    "KMMHRRRRHRRRHRKKKK............KKK......",
    ".KKMMMMHRRRRHRRRHRKKKKKKKKKKKKPPRKK....",
    "...KKKKMMMMHRRRRHRRRPPPPPPRRPPPPPPRK...",
    ".......KKKMMMMRHRRRPPPPPPPRPPPPPPPRKK..",
    "..........KKKMMMMMRPPPPPPPPPPKKKPPKKKK.",
    ".............KKKKMRPPPPPRRPPKWWKKKWWKKK",
    ".................KRRRRRRRRPKKWWKKKWKKKK",
    "..................KEERREEERKWKKKKKKKKKK",
    "...................KMEEEEMRKKKKMKKKKKK.",
    "..................KKKKKKKKKRKKKKKMMKK..",
    "...................KKKKK..KKMKKKMMMK...",
    ".....................KK..KKKKKMMMKK....",
    "..........................KK..KKK......"
  ] };
  const wings = { x: 0, y: -13, rows: [
    "............QQQ....................QQ..",
    "...........QXXXQ.................QQXXQ.",
    "...........QXnnXQ...............QXnnnZQ",
    "..........QZXnnnXQ.............QXnnnnZQ",
    "..........QZXnnnnXQ...........QXnnnnXZQ",
    "...........QXnWnnnXQ.........QXWnnnnXZQ",
    "...........QZnWWnnXQ........QXWWnnnXZQ.",
    "...........QZXnWWnnXQ......QXWWWnnnXZQ.",
    "............QXnWWWnnXQ....QXWWWnnnXZQ..",
    "............QZXnWWnnXQ....QWWWnnnnZZQ..",
    "............QZXnnWWnnXQ..QXWWnnnnXZQ...",
    ".............QZXnnWnnXQ.QXnWnnnnXZQ....",
    ".............QZZXnnnnnQ.QXnnnnnXZZQ....",
    "..............QZXnnnnnXQXnnnnnXZZQ.....",
    "...............QZXnnnnXQXnnnnXZZQ......",
    "...............QZZXQQnQZnnnnXZZQ.......",
    "................QQQXXQQZnnnXZZQ........",
    "...............QQXnnQQQZXXZZZQ.........",
    ".............QQXnnnQnnQZZZZQQ..........",
    "............QXnnnnQXnnXQZQQ............",
    "..........QQXnnnnQXnnnXQQ..............",
    ".........QXWWWnnnQXnnnXQ...............",
    "........QXWWWnnnQXWWnnXQ...............",
    "......QQXWWWnnnnQXWWnnXQ...............",
    ".....QXXWWWnnnnXQXWWnnXQ...............",
    "....QXnWWWnnnnXQZWWWnnXQ...............",
    "...QXnnnnnnnnXZQXWWnnnXQ...............",
    "..QXnnnnnnnnXZZQXWWnnnZQ...............",
    "..QnnnnnnnXZZZQQXWWnnXZQ...............",
    ".QXnnnnnnXZZQQ.QXnnnnXZQ...............",
    "QXnnnnnXZZZQ...QXnnnnXQ................",
    "QXnnnXZZZQQ....QXnnnXZQ................",
    "QZXXZZZQQ......QXnnnXZQ................",
    "QZZZZQQ........QXnnXZQ.................",
    ".QQQQ..........QZnnZZQ.................",
    "...............QZZZZQ..................",
    "................QZZQ...................",
    ".................QQ...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 23, y + 29, 1, 1);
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
    const flight=Math.max(0,Math.sin((t-5)*Math.PI/32));
    const x=-Math.round(7*flight), y=-Math.round(6*flight);
    const flap=flight>0?0.7+0.3*Math.cos(t*Math.PI/2):0.8;
    paint(reed);
    const h=Math.round(flap*wings.rows.length);
    for(let j=0;j<h;j++){
      const row=wings.rows[Math.round(j*(wings.rows.length-1)/(h-1))];
      for(let i=0;i<row.length;i++) if(row[i]!==".") dot(wings.x+i+x,5+y+j-Math.floor(h/2),row[i]);
    }
    paint(fly,x,y);
    return canvas;
  };
})();
return cattail_iso;
},
function(){
const windupbot_iso = (() => {
  // ぜんまいロボ　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047"
  };
  const key = { x: -7, y: -14, rows: [
    "......KKKKK.....................",
    "....KKGGGHHKK...................",
    "...KGYYYYGGHHK..................",
    "..KYYGGGGGGGHHK.................",
    ".KGGGGHHKGGGGHK.................",
    ".KGGGHKK.KKGGHHK................",
    "KOGGHK.....KGOHK................",
    "KOGGHK.....KGOHK................",
    "KOGGHK.....KGOHK................",
    ".KOGGHKK.KKGOHHK................",
    ".KOOGGHHKGGOOHK.................",
    "..KOOOGGGOOOHHK.................",
    "...KOOGGGOOHHKKK................",
    "....KGGGGGGGGGOOKKKKKK..........",
    "....KHGGGGGGGGGGGGGGOOKKKKK.....",
    "....KHHHHGGGGGGGGGGGGGGGGOOKKK..",
    "...KGYHHHHHHHHGGGGGGGGGGGGGGOOK.",
    "..KYYGGGGHHHHHHHHHHHGGGGGGGGGOHK",
    ".KGGGGHHKGGGGHHHHHHHHHHHHGGGOOHK",
    ".KGGGHKK.KKGGHHKKKKKHHHHHHHHHHHK",
    "KOGGHK.....KGOHK....KKKKKHHHHHK.",
    "KOGGHK.....KGOHK.........KKKKK..",
    "KOGGHK.....KGOHK................",
    ".KOGGHKK.KKGOHHK................",
    ".KOOGGHHKGGOOHK.................",
    "..KOOOGGGOOOHHK.................",
    "...KOOOOOOOHHK..................",
    "....KKOOOHHKK...................",
    "......KKKKK....................."
  ] };
  const boot = { x: -6, y: -3, rows: [
    "....KKKKK........",
    "..KKCAAACKK......",
    ".KCAAAAAAACK.....",
    ".KAAAAAAAAAK.....",
    ".KAAAAAAAAAK.....",
    ".KSAAAAAABDK.....",
    ".KSAAAAASBDK.....",
    ".KSAAAAASBDK.....",
    ".KDDAAAASDDK.....",
    ".KSADDDDDBDK.....",
    ".KSAAAAASBDK.....",
    ".KSAAAAAAADK.....",
    "KCCAAAAAAAAAKK...",
    "KBBCCAAAAAAAAAKK.",
    "KBBBCCCAAAAAAACCK",
    "KBBBBCCCCAAACCSSK",
    "KDDBBBBCCCCCSSSSK",
    "KDDDDBBBBCCSSSSSK",
    ".KKDDDDBBBASSSDDK",
    "...KKDDDDBASDDDDK",
    ".....KKDDDDDDDKK.",
    ".......KKDDDKK...",
    ".........KKK....."
  ] };
  const arm = { x: -6, y: -3, rows: [
    "...KKKKKKK......",
    "..KCAAAAACK.....",
    "..KAAAAAAAK.....",
    ".KAAAAAAAAAK....",
    ".KSAAAAAAADK....",
    ".KSAAAAAAADK....",
    ".KSAAAAASBDK....",
    ".KSAAAAASBDK....",
    ".KSAAAAASBDK....",
    ".KSAAAAASBDK....",
    ".KSAAAAASBDK....",
    ".KSADDDDDBDK....",
    ".KDDDDDAADDK....",
    ".KDDDAAAAAAKK...",
    ".KDAAAAAAAAAAKK.",
    "KCCAAAAAAAAAAACK",
    "KBBCCAAAAAAACCSK",
    "KBBBBCCAAACCSSSK",
    "KBBBBBBCCCSSSSSK",
    "KBBDBBBBASSSSSSK",
    "KBBDBBBBASSSSSSK",
    "KDDDBBBBASSSSSDK",
    "KDDDDBBBASSSDDDK",
    ".KKDDBDBASDDDDK.",
    "...KKDDDDDDDKK..",
    ".....KKDDDKK....",
    ".......KKK......"
  ] };
  const bot = { x: 2, y: -2, rows: [
    ".......................KKK....................",
    ".....................KKKKKKK..................",
    "....................KKKPPRKKK.................",
    "...................KKPCCPPREKKK...............",
    "..................KKRPCCPPRRMKAKK.............",
    ".................KKPPPPPPRRREPKAAKK...........",
    ".................KKRRPPPRRREMRKAAAAKK.........",
    ".................KKRRRRRRREEMRKAAAAAAKK.......",
    "...............KKAKEERRREEEMMMKAAAAAAAAKK.....",
    ".............KKAAAKEREEEEMMMEMKCAAAAAAAAAKK...",
    "...........KKAAACCKERRRMMMEEEMKACCAAAAAAAAAKK.",
    ".........KKAAACCAAKERRRRRREEEMKAAAAAAAAAAAAACK",
    ".......KKAAACCAAAAKEEERRRREEMMKAAAAAAAAAAACCSK",
    ".....KKAAACCAAAAAAAKEEEEEEEEMKAAAAAAAAAACCSSSK",
    "....KCCAAAAAAAAAAAAAKKEEEEEKKAAAAAAAAACCSSBSSK",
    "....KBBCCAAAAAAAAAAAAAKKKKKAAAAAAAAACCSSBqBSSK",
    "....KBABBCCAAAAAAAAAAAAAAAAAAAAAAACCSSBqqqBSSK",
    "...KKBABBBBCCAAAAAAAAAAAAAAAAAAACCSSBYYGqqBSSK",
    "..KBBBABBBBBBCCAAAAAAAAAAAAAAACCSSBqqYYYqqBSSK",
    ".KAAABBDBDBBBBBCCAAAAAAAAAAACCSSBqqqYYYYOqBSSK",
    ".KAAABBDBDBBBBBBBCCAAAAAAACCSSBqqqqqYYYGOqBSSK",
    "KBAAABBBDDBBDBBBBBBCCAAACCSSBqqqqqqqGYGGOqBSSK",
    "KBAAABBBDDBBDBBBBBBBBCCCSSBYYYqqqqqqEGGOEqBSSK",
    "KBAAABBBDDBBDBBBBBBBBBASBqYYYYGqqqqqEOOOEqBSSK",
    ".KBBBBBDDDBBDBBBBBBBBBABqEYYYYGEqqqqqEEEqBBSSK",
    ".KBBBBBDDDBBDBBBBBBBBBABqYYYYYGOqqqqqqEBBBSSSK",
    "..KBBBDDBDBBDBBBBBBBBBABqEYYYGOEqqqqqBBBSSSSSK",
    "..KDDDDDBDBBDBBBBBBBBBABqEGGGOOEqqqBBBSSSSSSDK",
    "...KKDABBDBBDBBBBBBBBBABqEEOOOEEqBBBSSDSSSDDDK",
    "....KBBBBBBBDBBBBBBBBBABqqEEEEEBBBSSDDSSDDDDK.",
    "....KDDBBBBBBBBBBBBBBBABqqqEEEBBSSDDDSDDDDKK..",
    "....KDDDDBBBBBBBBBBBBBABqqqBBBSSDDSSDDDDKK....",
    ".....KKDDDDBBBBBBBBBBBABqBBBSSDDSDDDDDKKS.....",
    ".......KKDDDDBBBBBBBBBABBBSSDDDSDDDDKKSSS.....",
    ".........KKDDDDBBBBBBBABSSDDSSDDDDKKASSSS.....",
    ".........BBKKDDDDBBBBBASSSSSDDDDKKAAASSSS.....",
    ".........BBBBKKDDDDBBBASSSDDDDKKAAADASSSS.....",
    ".........BBBBBBKKDDDDBASDDDDKKAAADDDASSSS.....",
    ".........BBBBBBBBKKDDDDDDDKKAAADDDDDASSSS.....",
    ".........BBBBBBBBBBKKDDDKKAAADDDGGODASSSS.....",
    ".........BBBBBBBBBBBBKKKAAADDDDDGGODASSSS.....",
    ".........BBBBBBBBBBBBBAAADDDGGODGGODASSSS.....",
    ".........BBBBBBBBBBBBBADDDDDGGODOOODASSSS.....",
    ".........BBBBBBBBBBBBBADGGODGGODDDDAASSSS.....",
    ".........BBBBBBBBBBBBBADGGODOOODDAAASSSSD.....",
    ".........BBBBBBBBBBBBBADGGODDDDAAASSSSDDD.....",
    ".........BBBBBBBBBBBBBADOOODDAAASSSSDDDD......",
    ".........DDBBBBBBBBBBBADDDDAAASSSSDDDD........",
    ".........DDDDBBBBBBBBBADDAAASSSSDDDD..........",
    "...........DDDDBBBBBBBAAAASSSSDDDD............",
    ".............DDDDBBBBBAASSSSDDDD..............",
    "...............DDDDBBBASSSDDDD................",
    ".................DDDDBASDDDD..................",
    "...................DDDDDDD....................",
    ".....................DDD......................"
  ] };
  const near = { x: -7, y: -6, rows: [
    ".....KKKKK........",
    "...KKAAAASKK......",
    "..KCCCCCCAASK.....",
    ".KCCCCCCCAASSK....",
    "KACCCCCCCAASSBK...",
    "KACCAAACAAASSBK...",
    "KACAAASAAAASSBK...",
    "KABAASAABASSBBK...",
    "KABASAAABSSSBDK...",
    "KSBBAAABBSSBBDK...",
    "KBSBBBBBSBBBDDK...",
    "KKBSBBBBBBDDDKK...",
    ".KKKBBBBDDDKKK....",
    ".KKSKKKKKKKDKK....",
    ".KKSADDDDDBDKK....",
    ".KKDDDDDAADDKK....",
    ".KKDDDAAAAAAKKKK..",
    ".KKDAAAAAAAAAAKKK.",
    "KKCCAAAAAAAAAAACKK",
    "KKBBCCAAAAAAACCSKK",
    "KKBBBBCCAAACCSSSKK",
    "KKBBBBBBCCCSSSSSKK",
    "KKBBDBBBBASSSSSSKK",
    "KKBBDBBBBASSSSSSKK",
    "KKDDDBBBBASSSSSDKK",
    "KKDDDDBBBASSSDDDKK",
    ".KKKDDBDBASDDDDKK.",
    "..KKKKDDDDDDDKKK..",
    "....KKKKDDDKKKK...",
    "......KKKKKKK.....",
    "........KKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 15, 1, 1);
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
    const t = frame % 32;
    const beat=Math.sin(t*Math.PI/8);
    const y=-Math.round(Math.abs(beat));
    const height=3+Math.round(10*Math.abs(Math.cos(t*Math.PI/16)));
    for(let j=-height;j<=height;j++){
      const row=key.rows[Math.round((j+height)*(key.rows.length-1)/(2*height))];
      for(let i=0;i<row.length;i++) if(row[i]!==".") dot(key.x+i-3,29+j+y,row[i]);
    }
    turn(boot,0,0,-0.44*beat*180/Math.PI,34,39+(beat>0?-2:0),true);
    turn(boot,0,0,0.44*beat*180/Math.PI,20,44+(beat<0?-2:0),true);
    turn(arm,0,0,(0.74*beat-0.57)*180/Math.PI,39,29+y,true);
    paint(bot,0,y);
    turn(near,0,0,-0.88*beat*180/Math.PI,15,33+y,true);
    return canvas;
  };
})();
return windupbot_iso;
},
function(){
const combo_iso = (() => {
  // 連撃の拳　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", F: "#fff2ce"
  };
  const punch = { x: -1, y: -1, rows: [
    "..........KKKKKKKKK.................................",
    ".........KRRRRRREEMKKK......KKKKKKKKK...............",
    ".......KKRRRRRRCCCCCSSKK.KKKRRRRRREEEKKK............",
    "......KRRRRRRPCCCWWWWWSKKRRRPPPPPPPRRREEKK..........",
    "......KRRRRRPCCCWCCCCKKRRPPPFFFPPPPPPPRREEK.........",
    ".....KRRRRRPCCWWCCCEKRRPPFFFFFFFPPPPPPPPREEKK.......",
    "....KRRRRRPCCWCCCCEKRPPPFFWWWFFFPPPPPPPPPPEEEK......",
    "...KRRRRRPSCWCCCCEKRPPPFFFWWWFFFPPPPPPPPPPPREEK.....",
    "...KRRRRRPCCCCCCEKRPPPPFFFFFFFFPPPPPPPPPPPPPEEK.....",
    "..KRRRRRRSCCCCCEKRRPPPPFFFFFFFPPPPPPPPPPPPPPREEK....",
    "..KRRRRRSACCCCEEKRPPPPPPFFFPPPPPPPPPPPPPPPPPPREEK...",
    "..KRRRRRSACCCCEKRRPPPPPPPPPPPPPPPPPPPPPPPPPPPREEK...",
    ".KRRRRRSAACCCEEKRRPPPPPPPPPPPPPPPPPPPPPPPPPPPRREEK..",
    ".KRRRRRSAACCMEEKRRPPPPPPPPPPPPPPPPPPPPPPPPPPPRREEK..",
    ".KRRRRSSAAACEEKRRRPPPPPPPPPPPPPPPPPPPPPPPPPPPRREEEK.",
    ".KRRRRSSAAAMEEKRRRRPPPPPRRRRRRRRPPPPPPPPPPPPRRRREEK.",
    ".KRRRRSSAAAMEEKRRRRRRRRRRRRRRRRRRRRPPPPPPPPPRRRREEK.",
    "KERRRSSSAAAEEEKRRRRRKKKKRRRRRRRRRRRRRRRPPPPRRRRREEK.",
    "KEERRSSSAAMEEEKRRKKKMMMMKKKRPPPPPPPPPRRRRPRRRRRREEMK",
    "KEERRSSSAAMEEEKRKMMMEEEEMMMKKRRRRRRRRPPPRRRRRRRREEMK",
    "KEEERSSSAAMEEEKKMERRRRRRRREMMKKRRRRRRRRRPPRRRRRREEMK",
    "KEEEESSSSAMEEKKMERRPPPPPRRRREMMKRRRRRRRRRRRRRRRREEMK",
    "KEEEESSSSAMEEKMERRPPPPPPPPPRRREMKRRRRRRRRRRRRRRREEMK",
    ".KEEESSSSSMEKMERRRPPPPFFFPPPPRREMKRRRRRRRRRRRRREEEMK",
    ".KEEESSSSSMEKMERRRPFFFPPPFFPPPRREMKRRRRRRRRRRRREEEK.",
    "..KEESSSSSMKMMERRRPPPPPPPPPPPPPRREMKRRRRRRRRRRREMMK.",
    "..KEEESSSSMKMMERRRRPPPPPPPPPPPPRRREMKRRRRRRRRREEMMK.",
    "...KMESSSSMKMMERRRRRPPPPPPPPPPPRRRREMKRRRRRRRREMEMK.",
    "....KMMSSSMKMMEERRRRRRPPPPPPPPPRRRREMKRRPPPPPEEMMK..",
    ".....KMMBBBKMMEERRRRRRRRRPPPPPRRRRRREMKRRRRREEMEMK..",
    "......KMMMMMKMMEERRRRRRRRRRRRRRRRRRREMKMMMMREEMMK...",
    ".......KKKMMKMMEEERRRRRRRRRRRRRRRRRREMMKRRRMMMMMK...",
    "..........KKKKMMEEERRRRRRRRRRRRRRRRREMMKRRREMEMK....",
    ".............KMMMEEERRRRRRRRRRRRRRRREMMKEEMMEMMK....",
    "..............KMMMEEERRRRRRRRRRRRRREEMMKMMMMMMK.....",
    "...............KMMMEEEERRRRRRRRRRREEEMMKMMMMMK......",
    "................KMMMEEEEERRRRRRRREEEMMKEEMMMK.......",
    ".................KMMMMEEEEEEEEEEEEEMMMKMMMMK........",
    "..................KMMMMMEEEEEEEEEEMMMKMMMKK.........",
    "...................KMMMMMMMEEEEMMMMMKMMMK...........",
    "....................KKMMMMMMMMMMMMMKMMKK............",
    "......................KKMMMMMMMMMKKKKK..............",
    "........................KKKKKKKKKK.................."
  ] };
  const speed = { x: -12, y: -3, rows: [
    "........HH........................",
    ".......HYYHH......................",
    "........HFFYHHH...................",
    ".........HHFFYYHHH................",
    "...........HOFFFYOHH..............",
    "............HHOYFFYYHHH...........",
    "..............HHOYFFFYYHHH........",
    "................HOOYYFFYYOHH......",
    ".HH..............HHOYYYFFFYYHHH...",
    "HYYHHH.............HOOYYYYFFYYOHH.",
    ".HFFYYHHH...........HHOOYYYYFFYYOH",
    "..HHFFFYOHHH..........HOOOYYYYYYOH",
    "....HHYFFYYOHH.........HHOOOYYYOH.",
    "......HOYFFFYYHHH........HHOOOYOH.",
    ".......HHOYYFFFYYHHH.......HOOOH..",
    ".........HHOYYYFFFYYHHH.....HHOH..",
    "...........HHOYYYYFFYYOHHH....H...",
    ".............HOOYYYYFFFYYOHH......",
    "..............HHOOYYYYYFFYYOH.....",
    "................HHOOYYYYYYYOH.....",
    "..................HOOOYYYYOH......",
    "...................HHOOOYYOH......",
    "......HH.............HHOOOH.......",
    ".....HYYHH.............HHOH.......",
    "......HFFYHH.............H........",
    ".......HHFFYHHH...................",
    ".........HYFFYOHH.................",
    "..........HOYFFYOHH...............",
    "...........HHOYFFYYHHH............",
    ".............HOYYFFYYOHH..........",
    "..............HOOYYFFYYOHH........",
    "...............HHOYYYFFYYOHH......",
    ".................HOOYYYFFYYOH.....",
    "..................HOOOYYYYYOH.....",
    "...................HHOOYYYOH......",
    ".....................HOOOYOH......",
    "......................HOOOH.......",
    ".......................HHOH.......",
    ".........................H........"
  ] };
  const burst = { x: 36, y: 7, rows: [
    ".......K................",
    "......KGK...............",
    "......KGGK..............",
    "......KGGK..............",
    "......KGGGK.............",
    "......KGGGK.............",
    "......KGWGGK......K.....",
    "......KGWWGK....KKGK....",
    ".K....KGWWGGK..KGGGK....",
    "KGKK..KGWWWGKKKGGGK.....",
    "KGGGKKKGWWWGGGGGGGK.....",
    ".KGGGGKGWWWWGGGGWGK.....",
    ".KGGWGGGWWWWGGWWWK......",
    "..KGGWWGWWWWWWWWGK......",
    "..KGGWWWWWWWWWWWK.......",
    "...KGGWWWWWWWWWGKK......",
    "...KGGWWWWWWWWWGGGKK....",
    "....KGGWWWWWWWWWGGGGKK..",
    "....KGGWWWWWWWWWWWGGGGK.",
    "...KGGWWWWWWWWWWWWWGGGGK",
    "...KGGWWWWWWWWWWWGGGGKK.",
    "..KGGWWWWWWWWWWGGKKKK...",
    "..KGGWWWWWWWWWWWK.......",
    ".KGGWWGGWWWWGWWWGK......",
    ".KGGGGKGWWWWGGWWWK......",
    "KGGKKKKGWWWGKGGGWGK.....",
    ".KK...KGWWWGKKKGGGK.....",
    "......KGWWGK...KGGGK....",
    "......KGWWGK....KKGK....",
    ".....KGGWGK.......K.....",
    ".....KGGGK..............",
    ".....KGGGK..............",
    ".....KGGK...............",
    ".....KGGK...............",
    ".....KGK................",
    "......K................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 26, 1, 1);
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
    const t = frame % 36;
    const k=(t+13)%36;
    const thrust=[0,1,4,8,8,6,4,2,0,0,2,5,9,10,10,8,5,2][k]||0;
    if(thrust>=4) paint(speed,0,1);
    paint(punch,thrust-7,Math.round((thrust-7)/2));
    if(k>=13 && k<16) paint(burst,2,1);
    return canvas;
  };
})();
return combo_iso;
},
function(){
const password_iso = (() => {
  // パスワード表示　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff"
  };
  const field = { x: -1, y: -30, rows: [
    "..........................................................KKKK..",
    "........................................................KKbbbbK.",
    "......................................................KKbbcbcbbK",
    "....................................................KKbbcccccbbK",
    "..................................................KKbbddccccccbK",
    "................................................KKbbddccAcAcccbK",
    "..............................................KKbbddccAAAAAcccbK",
    "............................................KKbbddccAAAACACAccbK",
    "..........................................KKbbddccAAAACCCCCAccbK",
    "........................................KKbbddccAAAACCWWWWCCccbK",
    "......................................KKbbddccAAAACCWWWWWWWCccbK",
    "....................................KKbbddccAAAACCWWWWWWWWWCccbK",
    "..................................KKbbddccAAAACCWWWWWWWWWWWCccbK",
    "................................KKbbddccAAAACCWWWWWWWWWWWWWCccbK",
    "..............................KKbbddccAAAACCWWWWWWWWWWWWWWWCccbK",
    "............................KKbbddccAAAACCWWWWWWWWWWWWWWWWWCccbK",
    "..........................KKbbddccAAAACCWWWWWWWWWWWWWWWWWWWCccbK",
    "........................KKbbddccAAAACCWWWWWWWWWWWWWWWWWWWWWCccbK",
    "......................KKbbddccAAAACCCWWWWWWWWWWWWWWWWWWWWWWCccbK",
    "....................KKbbddccAAAACCWACWWWWWWWWWWWWWWWWWWWWWWCccbK",
    "..................KKbbddccAAAACCWWWACWWWWWWWWWWWWWWWWWWWWWWCccbK",
    "................KKbbddccAAAACCWWWWWACWWWWWWWWWWWWWWWWWWWWWCCccbK",
    "..............KKbbddccAAAACCWWWWWWWACWWWWWWWWWWWWWWWWWWWWWCcccbK",
    "............KKbbddccAAAACCWWWWWWWWWACWWWWWWWWWWWWWWWWWWWWWCccbbK",
    "..........KKbbddccAAAACCWWWWWWWWWWWACWWWWWWWWWWWWWWWWWWWCCcccbbK",
    "........KKbbddccAAAACCWWWWWWWWWWWWWACWWWWWWWWWWWWWWWWWWWCcccbbbK",
    "......KKbbddccAAAACCWWWWWWWWWWWWWWWACWWWWWWWWWWWWWWWWWCCcccbbbaK",
    "....KKbbddccAAAACCWWWWWWWWWWWWWWWWWACWWWWWWWWWWWWWWWCCccccbbbbaK",
    "...KbbddccAAAACCWWWWWWWWWWWWWWWWWWWACWWWWWWWWWWWWWCCdcccbbbbbbK.",
    "..KKddccAAAACCWWWWWWWWWWWWWWWWWWWWWACWWWWWWWWWWWCCddccbbbbbbaaK.",
    ".KbbcccAAACCWWWWWWWWWWWWWWWWWWWWWWWACWWWWWWWWWCCddccbbbbbbbbaaK.",
    ".KbcccAACCWWWWWWWWWWWWWWWWWWWWWWWWWACWWWWWWWCCddccbbbbbbbbaaKK..",
    ".KbccAAACWWWWWWWWWWWWWWWWWWWWWWWWWWACWWWWWCCddccbbbbbbbbaaaaK...",
    "KbcccACCWWWWWWWWWWWWWWWWWWWWWWWWWWWACWWWCCddccbbbbbbbbaaaaKK....",
    "KbccAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWACWCCddccbbbbbbbbaaaaKK......",
    "KbccAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCddccbbbbbbbbaaaaKK........",
    "KbccACWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK..........",
    "KbccACWWWWWWWWWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK............",
    "KbccACWWWWWWWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK..............",
    "KbccACWWWWWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK................",
    "KbccACWWWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK..................",
    "KbccACWWWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK....................",
    "KbccACWWWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK......................",
    "KbccACWWWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK........................",
    "KbccACWWWWWWWWWWWWCCddccbbbbbbbbaaaaKK..........................",
    "KbccACWWWWWWWWWWCCddccbbbbbbbbaaaaKK............................",
    "KbccACWWWWWWWWCCddccbbbbbbbbaaaaKK..............................",
    "KbccACCWWWWWCCddccbbbbbbbbaaaaKK................................",
    "KbccACCWCWCCddccbbbbbbbbaaaaKK..................................",
    "KbcccACCCCddccbbbbbbbbaaaaKK....................................",
    "KbcccAcAcdccbbbbbbbbaaaaKK......................................",
    "KbccccccccbbbbbbbbaaaaKK........................................",
    "KbbcccccbbbbbbbbaaaaKK..........................................",
    "KbbcbcbbbbbbbbaaaaKK............................................",
    "KabbbbbbbbbbaaaaKK..............................................",
    "KaabbbbbbbaaaaKK................................................",
    "KaabbbbbaaaaKK..................................................",
    "KaabbbaaaaKK....................................................",
    "KaaaaaaaKK......................................................",
    ".KaaaaKK........................................................",
    "..KKKK.........................................................."
  ] };
  const eye = { x: -11, y: -7, rows: [
    ".........DDDDDD........",
    ".......DDDDDDDDDD......",
    ".....DDDDacccaDDDDD....",
    "....DDDadddddccaDDDD...",
    "...DDDDddWWWKKKaDDDDD..",
    "..DDDWaddWWWKKKcaWDDDD.",
    ".DDDWWaddWWWKKKKaWWDDD.",
    "DDDWWWaddKKKKKKKaWWWDDD",
    ".DDDWWaddKKKKKKKaWWDDD.",
    "..DDDWacddKKKWKcaWDDDD.",
    "..DDDDDaccKKKKKaWDDDD..",
    "...DDDDacccccccaDDDD...",
    "....DDDDDacccaDDDDD....",
    ".....DDDDDDDDDDDDD.....",
    ".......DDDDDDDDD......."
  ] };
  const lashes = { x: -10, y: -3, rows: [
    ".D.................D.",
    "DDD...............DDD",
    ".DDD.............DDD.",
    "..DDD............DDD.",
    "...DDDD........DDDD..",
    "....DDDDDDDDDDDDDD...",
    "...DDDDDDDDDDDDDDD...",
    "...DD..DDDDDDDD.DD...",
    "..DD.............DD.."
  ] };
  const star = { x: -4, y: -4, rows: [
    "....b....",
    "...bdb...",
    "...bdb...",
    "bbdddddbb",
    ".bddcbbb.",
    "..ddbbb..",
    "..cbbcb..",
    ".bb...bb.",
    ".b.....b."
  ] };
  const bead = { x: -3, y: -3, rows: [
    "..BBB..",
    ".BBBBD.",
    "BBBBBDq",
    "BBBBDDq",
    "DDDDDDq",
    ".DDDqq.",
    "..qqq.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 39, 1, 1);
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
    const t = frame % 54;
    const age=(t+24)%54;
    paint(field);
    const open=Math.max(0,Math.min(7,Math.min(age-4,41-age)*2));
    if(open){
      for(let j=-open;j<=open;j++){
        const row=eye.rows[Math.round((j+open)*(eye.rows.length-1)/(2*open))];
        for(let i=0;i<row.length;i++){
          const x=eye.x+i;
          if(row[i]!==".") dot(47+x,-10+j-Math.round(x/3),row[i]);
        }
      }
    } else each(lashes,(x,y,c)=>dot(47+x,-10+y-Math.round(x/3),c));
    for(let i=0;i<3;i++){
      const x=10+i*9;
      paint(age>7+i*5 && age<41-i*3 ? star : bead,x,14-Math.round(x/2));
    }
    return canvas;
  };
})();
return password_iso;
}
]);
