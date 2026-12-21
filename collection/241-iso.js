window.pixelBatch("241-iso",[
function(){
const scientist_iso = (() => {
  // 発明博士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#2a56ae", s: "#f39964",
    a: "#202e63", t: "#ffdab3", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff", r: "#de4180"
  };
  const doc = { x: -4, y: -10, rows: [
    "........................K....................",
    ".......................KSK...................",
    "......................KSSK...................",
    "......................KSSSK..........K.......",
    ".......K.............KSSCSK........KKSK......",
    "......KSKK..........KSSCCSK......KKSSSK......",
    "......KSSSKK........KSSCCCSK....KSSCSSK......",
    "......KSSCSSK......KSSCWCCSK..KKSCCCSSK......",
    ".......KSCCCSKK...KSSCWWCCSKKKSSCCCCSSK......",
    ".......KSSCCCSSKKKSSSCWWWCSSSSCCCWCSSSK......",
    ".......KSSCWCCCSSKSSCWWWWCCSSCCCWWCSSK.......",
    ".......KSSCWWWCCSSSCCWWWWWCCCCCWWWCSSK.......",
    ".......KSSCCWWWCCCSCWWtttttttCCWWbbbSK..KKKK.",
    ".......KSSSCWWWWCCCWFFFFFFtttttbbbbbbbKKSSSSK",
    "........KSSCCWWWWWFFFFFFFFFtttbnnnnndbbSCCSK.",
    "..KKKK..KSSCCWWWWFbbbFFFFFFFtbnnnnnnWdbbCSSK.",
    ".KSSSSKKKSSCCWWbbbbbbbbbFFFFtbnnnnnWWWdbCSK..",
    "..KSCCSSSSSSCCbnnnnnnndbbFFFbnnnnnWWWndbbSK..",
    "..KSSCCCCCSSCbnnnnnnnWndbbFFbnnnnWWWnnddbK...",
    "...KSSCCWWWWbnnnnnnnWWWndbbFbnnnWWWnnnddbK...",
    "....KSSCCWWWbnnnnnnWWWnnddbFbdnWWWnnWdddbK...",
    ".....KSSSCCWbnnnnnWWWnnnddbtbdWWWnnWndddbK...",
    ".....KSSSSCbbnnnnWWWnnnnddbbbddWnnWnddddbK...",
    "......KSCCWbdnnnWWWnnWnndddbbbdddWdddddbbK...",
    ".....KSCCBBbbdnWWWnnWnndddbbabdddddddddbaK...",
    "...KKSCCtttabddnWnnWnnddddbPPPbdddddddbbaK...",
    "..KSCCCttttabdddddWdddddddPFPPPCdddddbbaSK...",
    ".KSCCCWtttttbbdddddddddWWPFPPPPPCCCbbbaSSK...",
    "KSSSSSSttttsabbdddddWWWWWPPPPPPrCCCCCaaCSSK..",
    ".KKSSSSsttsssabbddWWWWWWWPPPPPPrCCCCCCsSSSK..",
    "...KKKSsssssHaabbWWWWWWWWWPPPrrCCCCCCCCSSK...",
    "......KSsssHHtaaWWWWWWWWWWWrrrCCCCCCCCCCK....",
    ".....KSSCHHHCtttWWWWWWWWWWWWHHCCCCCCCCCCK....",
    ".....KSCCCCCCsttWWWWWWWWWWWrrrrHCCCCCCCK.....",
    "....KSSSCCCCCCstWWWWWWWWWHrrrPrHsssCCCK......",
    "....KSSSSSCCCCCssWWWWWttssHrrrHsssssKK.......",
    ".....KKSSSSSCCSSsssssssssssHHHsssssK.........",
    ".......KKSSSSSSSSsssssssssssssssssK..........",
    ".......KWKKKSSSSKKsssssssssssssssK...........",
    "......KSWWWWKKKKASKKsssssssssssKKBK..........",
    "......KCWWWWWWWCASKRKKsssssssKKRRBK..........",
    "......KWWWWWWWWCASKRRRKKKKKKKRRRRCBK.........",
    ".....KSWWWWWWWWCASKRRRRRPPPRRRRRRCBK.........",
    ".....KCWWWWWWWCAASKRRRRRaPRRRRRRCCBBK........",
    ".....KCWWWWWWWCAASKRWWaaaaaaRRCRCCCBK........",
    ".....KWWWWWWWWCASSKAAWaaaaaaaaCRCCCBK........",
    "....KSWWWWWWWWCASKWAWWWaaaaaaCCRCSSABK.......",
    "....KCWWWWWWWCAASKAWWWWWaaaaaCCRSCSCBK.......",
    "....KCWWWWWWWCAASKWAWWWWWaaaCSSCCCSCBBK......",
    "....KCWWWtttttASSKWWAWWWWaaaCSCCCCSCABK......",
    "....KSCWtttttttSKWWWWAAWWWaCCSCCCCSCCBK......",
    "....KSCttttttttsKWWWWWWAWCBCCCSCCCSCCBBK.....",
    "....KSSttssstttsKWWWWWWWACBCCCSCSSCCCABK.....",
    ".....KStttttttssKWWWWWWWWCBCCCSSCCCCCCBK.....",
    ".....KKttttttssHKWWWWWWWWACCCCCCCCCCCCABK....",
    ".....KKtttttssHHKWWWWWWWAACCCCCCCCCCAAABK....",
    "....KAAKsssssHHKWWWWWWWWAABCCCCCCCAAABBBBK...",
    "....KAAAKHHHHHKWWWWWWWWAABACCCCCAAABBBBBBK...",
    "....KBBAAKKKKKWWWWWWWAAABBBACCAABBBBBBBKK....",
    ".....KBBBAAAAAAAAWWAAAAABKBBAABBBBBBKKK......",
    "......KKBBBAAAAAAAAAAAABBKKBBBBBBKKKBK.......",
    ".......KKBBBBBBBBAAAAABBKDDKBBKKKBBBBK.......",
    ".......KDKKBBBBBBBBBBBBBKDDDKKSBBBBBqK.......",
    ".......KDDDKKKKKKBBBBBBKqqqDDDSBBBqqqK.......",
    ".......KDDDDDAASSKKKKKKKKqqqqDSBqqqqK........",
    ".......KqDDDDDDAAABBBBBK.KKqqqqqqqKK.........",
    ".......KqqqDDDDDSBBBBBqK...KKqqqKK...........",
    "........KqqqqDDDSBBBqqqK.....KKK.............",
    ".........KKqqqqDSBqqqqK......................",
    "...........KKqqqqqqqKK.......................",
    ".............KKqqqKK.........................",
    "...............KKK..........................."
  ] };
  const lamp = { x: 36, y: 2, rows: [
    ".......KKKKKKK.......",
    ".....KKYYYYYYYKK.....",
    "....KYFYYYYYYYYGK....",
    "...KYYFFFFFYYYYYGK...",
    "..KYYFWFFFFFYYYYYGK..",
    "..KYFWWWFFFFFYYYYYK..",
    ".KYFWWWWWFFFFFYYYYGK.",
    ".KYFWWWWWFFFFFYYYYYK.",
    "KYYFWWWWWFFFFFYYYYYOK",
    "KYYFFWWWFFFFFFYYYYYOK",
    "KYYFFFWFFFFFFFYYYYYOK",
    "KYYYFFFFFFFFFOYYYYYHK",
    "KYYYYFFOOFFOOOYYYYOHK",
    "KYYYYYFOFOOYYOYYYYOHK",
    "KGYYYYYYOYYYOYYYYOHHK",
    ".KYYYYYYOYYYOYYYOOHK.",
    ".KGGYYYYOYYYOYOOOHHK.",
    "..KGGGGGOGGGOOOOHHK..",
    "..KOGGGGGOGOOOOHHHK..",
    "...KOOOOOOOOOHHHHK...",
    "....KHOOOOOHHHHHK....",
    "....KGYHHHHHHHOHK....",
    "....KOYYYYYYGGOHK....",
    "....KKKKKKKYOOHHK....",
    "...KttttttsKOOHDK....",
    "..KttttsssssKBBBK....",
    ".KtttttttttssKBDK....",
    ".KttttttttsssKBDK....",
    ".KttttttsssssKBDK....",
    ".KttttttssssHKDDK....",
    ".KsssssssssHHKDDK....",
    "..KsssssssHHKBKK.....",
    "...KHsssHHHKKK.......",
    "....KKKKKKK.........."
  ] };
  const rays = { x: 38, y: -5, rows: [
    "............H..............",
    "..H........HGH.............",
    ".HGH......HOGOH............",
    "HOGOH.....HGOOH............",
    "HOOGH....HOGOH.............",
    ".HOGOH...HOOOH.............",
    ".HOOOH....HOH.......H......",
    "..HOH......H.......HGH.....",
    "...H..............HGOOH....",
    ".................HGOOH.....",
    "................HOOOH......",
    ".................HOH.......",
    "..................H........",
    "...........................",
    "...........................",
    "...........................",
    ".....................HHHH..",
    "....................HGGGGH.",
    "...................HOOOOOOH",
    "....................HOOOOH.",
    ".....................HHHH..",
    "...........................",
    "...........................",
    "...........................",
    "...........................",
    ".................H.........",
    "................HGH........",
    "...............HOOGH.......",
    "................HOOGH......",
    ".................HOOOH.....",
    "..................HOH......",
    "...................H......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 19, 1, 1);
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
    const t = frame % 48;
    const age=(t+19)%48;
    const h=Math.min(11,Math.round(11*Math.max(0,1-Math.min(1,Math.min(age-3,34-age)/9))));
    paint(doc);
    for(const r of [5,4,3]){
      for(let j=0;j<=12;j++) disc(r===5?"D":r===4?"S":"C",28+j,33+Math.round(j*(h-2)/12),r);
    }
    paint(lamp,2,h);
    if(age>12 && age<33){
      paint(rays,2);
      star(45,10,age%6<3?3:1,"W");
    }
    return canvas;
  };
})();
return scientist_iso;
},
function(){
const thornsnail_iso = (() => {
  // とげ殻カタツムリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", H: "#733828",
    m: "#981859", p: "#ff90b5", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", u: "#ffcedc", F: "#fff2ce",
    J: "#aa5128", r: "#de4180", f: "#49266a"
  };
  const foot = { x: -1, y: 24, rows: [
    "...........................................KKKKKKK..........",
    "........................................KKKLLLLUUUKKK.......",
    ".......................................KLLLLLLLLLLUUNK......",
    "......................................KLLLLLLLLLLLLLLUK.....",
    ".....................................KLLLLLLLLLLLLLLLLNK....",
    ".....................KKKKKKKKKKKK...KLLLLLLLLLLLLLLLLLLLK...",
    "..................KKKNNNNNNNNNNNNKKKLLLLLLLLLLLLLLLLLLLLNK..",
    "...........KKKKKKKNNNNNNNNNNNNNNNNNULLLLLLLLLLLLLLLLLLLLLVK.",
    ".....KKKKKKVVVVNNNNNNNNNNNNNNNNNNNNLLLLLLLLLLLLLLLLLLLLLLNK.",
    ".KKKKVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNLLLLLLLLLLLLLLLLLLLLLLNK.",
    "KVVVVVVVVNNNNNNNNNNNNNNNNNNNNNNNNNULLLLLLLLLLLLLLLLLLLLLLNVK",
    ".KVUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNUULLLLLLLLLLLLLLLLLLLLLNVK",
    ".KVVUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNUUULLPPPPLLLLLLLLLPPPLNVVK",
    "..KVVUUUUUNNNNNNNNNNNNNNNNNNNNNNNNUUULLPPPPLLLLLLLLLPPPLNVVK",
    "..KVVUUUUUUUNNNNNNNNNNNNNNNNNNNNNNUUUUULLLLLLLHLLLHLLLNNVVVK",
    "...KVVLUUUUUUUNNNNNNNNNNNNNNNNNNNNNUUUUULLLLLLLHHHLLLNNNVVK.",
    "...KVVVLLUUUUUUUNNNNNNNNNNNNNNNNNNNNUUUUUUULLLLLLLNNNNNVVVK.",
    "....KVVVULLUUUUUUUNNNNNNNNNNNNNNNNNNNUUUUUUUUUUNNNNNNNVVVVK.",
    "....KVVVVVULLUUUUUUUUNNNNNNNNNNNNNNNNNNUUUUUNNNNNNNNVVVVVK..",
    ".....KVVVVVUULLUUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNNNNNVVVVVVK..",
    "......KKVVVVVUULLLUUUUUUUUNNNNNNNNNNNNNNNNNNNNNNNVVVVVVVK...",
    "........KVVVVVUUUULLLUUUUUUUUNNNNNNNNNNVNNNNNNVVVVVVVVVVK...",
    ".........KVVVVVVUUUUULLLLUUUUUUUNNNNNNNNVVVVVVVVVVVVVVVK....",
    "..........KKVVVVVVUUUUUUULLLLUUUUUUUUUUNNNNVVVVVVVUVVVK.....",
    "............KKVVVVVVVVUUUUUUULLLLLUUUUUUUUUUUUUUUUVVVK......",
    "..............KKKVVVVVVVVUUUUUUUUULLLLLLLLLLUUUUUVVVVK......",
    ".................KKKVVVVVVVVVUUUUUUUUUUUUUUUUUUVVVVVK.......",
    "....................KKVVVVVVVVVVVUUUUUUUUVVVVVVVVVVK........",
    "......................KKKVVVVVVVVVVVVVVVVVVVVVVVVKK.........",
    ".........................KKKVVVVVVVVVVVVVVVVVVKKK...........",
    "............................KKKKKKKVVVVVVVVKKK..............",
    "...................................KKKKKKKK................."
  ] };
  const house = { x: -5, y: -2, rows: [
    ".....................f............................",
    "....................fWf..............f............",
    "....................fWJf............fWf...........",
    "...................fFWJf...........fFWf...........",
    "...................fFWJJf.........fFWJf...........",
    ".....f.............fFWJJf.......ffFFWJf...........",
    "....fWf............fFFWJJfKKKKKfFFFWJJf...........",
    "....fFWf.........KfFFFWJJfppprfFFFFWJJf...........",
    ".....fWJf......KKpfFFFWJJJfppfFFFFWJJJf...........",
    ".....fFWJff...KpppfFFFWJJJfpfFFFFFWJJJf...........",
    ".....fFWJJJf.KpppfFFFFWJJJJffmFFFWJJJJf...........",
    ".....fFFWJJJfprppfFFFFWJJJJffmmmFWJJJJf...........",
    "......fFFWJJJfpppfmmmmmmmmmffmmmmmJJJJfK..........",
    "......fFFWJJJJfpppfmmmmmmmfppfmmmmmmJJfmK......ff.",
    "......fFFFWJJJJfuupfmmmmmfppfffmmmmmffrmmK..fffFWf",
    "......fFFFWJJJmmfpppfffffppppfffffffpprmmmffFFFWJf",
    "......fmFFFWmmmmfpppppppppppprfffrmfrrpfffFFFFWJf.",
    "......fmFFFmmmmmfppuuuuuupppprfffrrmfffFFFFFFWJJf.",
    "......KfFmmmmmmfppuffffffppprrrfffrmfFFFFFFWWJJf..",
    "......KrfmmmmmfpuufffffffffprrrrfffrfmFFFFWJJJJf..",
    "......KrpfffffpuffffffffffffrrrrffffmmmFFWJJJJf...",
    ".....KrrpppppppffffppppppffffrrrffffmmmmWJJJJJf...",
    ".....KfffffpppffffppppppppfffrrrrfffmmmmmJJJJf....",
    ".fffffJJJJJfppfffpppppppprfffrrrrffffmmmmmJJJf....",
    "fWWJJJJJJJJmffffppppppprrrrfffrrrfffrfmmmmmJfK....",
    ".fFWWJJJJJJmmfffppppfprrrrrfffrrrfffrmfffffffK....",
    "..fFFWWWJJmmmmfppppfffrrrrrfffprrfffrmmmmmmmfK....",
    "...fFFFFWWmmmmfrrrrfffrrrrfffrprfffrrmmmmmmmfK....",
    "....fFFFFFmmmmfrrrrrffffffffrprrfffrmmmmmmmffK....",
    ".....fFFFFmmmfffrrrrfffffffrrprfffrrmmfmmmmffK....",
    ".....KfFFmmmffffrrrrrfffffrrprrfffrrmmfmmmfffK....",
    ".....KffFfffrrfffrrrrrrrrrpprffffrrmmmfmmmfffK....",
    ".....KfmfrrrrrffffrrpppppprrffffrrrmmmmmmfffK.....",
    ".....KffmmrrrrrfffffrrrrrrfffffrrrmmmfmmffffK.....",
    "......KfmmmffffffffffffffffffrrrrmmmmfmmffffK.....",
    "......KffmfJmmmmmfffffffffffrrrrmmmmfmmffffK......",
    ".......KfffJJmmmmmfrffffffrfffffmmmffmfffffK......",
    ".......KffJJJJmmmmmfrrrrrrfmmmmmfmffmfffffK.......",
    "........KfJJJJWmmmmfrrrrrfmmmmmmmffffffffK........",
    "........fJJJJWFFmmmfmmmmfmmmmmmmFFffffffK.........",
    "........fJJJWFFFFmfmmmmmfmmmJWFFFFfffffK..........",
    ".......fJJWWFFFFFFfmmmmmfJJJJWFFFFffffK...........",
    ".......fJWFFFFFFffffmmmmmfJJJJWFFffffK............",
    "......fJWFFFFffffffffffffffJJJWFFfffK.............",
    "......fWFffff..KKfffffffffffJJWFFfKK..............",
    ".......ff........KKKffffffffJJWFFf................",
    "....................KKKKKKKKfJJWf.................",
    ".............................fJWf.................",
    "..............................fWf.................",
    "...............................f.................."
  ] };
  const pupil = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKLLLLUKK...",
    "..KLLLLFFFUNK..",
    ".KLLLFFFFKKKNK.",
    ".KLLFFFFKWWKKK.",
    "KULLFFFKKWWKKKK",
    "KULFFFFKKKKKKKK",
    "KULFFFFKKKKWKKK",
    "KUUFFFFKKKKKKKK",
    "KNUUFFFKKKNNKKK",
    ".KNUFFFFKKKKKK.",
    ".KNNNFFFFKKKVK.",
    "..KVNNNFFFVVK..",
    "...KKVVVVVKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 17, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const phase=t*Math.PI/24;
    const x=Math.round(1.5*Math.sin(phase));
    each(foot,(u,y,c)=>dot(u+Math.round(x+1.4*Math.sin(phase*2-(y-4)/4)),y,c));
    turn(house,21,33,0.08*Math.sin(phase*2)*180/Math.PI,-x,0,true);
    for(const [i,u] of [42,54].entries()){
      const y=20-2*i+Math.round(4*Math.cos(phase+i*0.8));
      for(let j=y;j<=33;j++){
        for(let k=-1;k<3;k++) dot(u+x+k,j,k===0||k===1?"U":"V");
      }
      paint(pupil,u+x,y);
    }
    return canvas;
  };
})();
return thornsnail_iso;
},
function(){
const alpaca_iso = (() => {
  // もこもこアルパカ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 96;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", w: "#dec0a1",
    t: "#ffdab3", p: "#ff90b5", h: "#512531", Z: "#10959a",
    T: "#ea9647", d: "#64ceff", I: "#ffdf9e", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const far = { x: -3, y: -17, rows: [
    "............KK..",
    "...........KBBK.",
    ".........KKBCCK.",
    ".......KKBBCWCK.",
    "......KBBBCWWCBK",
    ".....KBBCCWWCCBK",
    "....KBBCWWpWCBBK",
    "....KBCWWpWCCBK.",
    "....BCWpppWCBBK.",
    "...KCWpppWCCBK..",
    "..KBCppppWCBBK..",
    "..KCCpppWCCBK...",
    ".KBCppppCCCBK...",
    ".KBCpppCCCBK....",
    ".KBCCCCCCCBK....",
    "KBBCCCCCBBB.....",
    "KBBCCBBBBKK.....",
    ".KBCBKKKK.......",
    "..KBK...........",
    "...K............"
  ] };
  const fluff = { x: -5, y: -6, rows: [
    "..........................................KKKKK.............",
    "................................KKKKKKKKKKWWWWWKK...........",
    "..............................KKWWWWWWWWWWWWWWWWWKK.........",
    ".............................KWWWWWWWWWWWWWWWWWWWWWK........",
    "............................KWWWWWWWWWWWWWWWWWWWWWWWK.......",
    "...........................KWWWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "..........................KWWWWWWWWWWWWWWWWWWWWWWWWWWCWKK...",
    "..........................KWWWWWWWWWWWWWWWWWWWWWWWWWWCWWCK..",
    ".........................KWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWCK.",
    ".........................KWWWWWWCWWWWWWWCWWWWWWWWWWWWCWWWCK.",
    ".........................KWWWWWWWCCWWCCCCWWWWWWWWWWWCCWWWCAK",
    ".........................KWWWWWWWWCCCCCCAWWWWWWWWWWCCCWWWCAK",
    ".........................KCWWWWWWWWAAAAAACWWWWWWWWCCCCWWCCAK",
    ".........................KCCWWWWWWCCCWWWWWCWWWWWCCCCCWWCCCAK",
    ".........................KCCCCCCCCCCCCWWCWWCCCCCCCCCWWCCCAAK",
    ".........................KCCCCCCCCCCCCCCCCWCCCCCCCWWCCCCAAK.",
    ".........................KCCCCCCCCCCCCCACCCCCCCCCCCCCCCAAAK.",
    ".........................KWWCCCCCCCCCAAAAACCCCCCACCCCAAAAK..",
    ".........................KWWWAAACAAAAAAAAAIIIIIIttAAAKKttwK.",
    ".........................KWWWWAAAAAAAAAAAIIIIIItttttKKWKtwK.",
    ".........................KWWWWWWAAAAAAAIKKKIIItttIIIKKKKtwK.",
    ".........................KCWWWWWWtttIIIKKWWKttIIIIIIKHHKwwK.",
    ".........................KCCWWWWCttttIIKKWWKtIIIIIIIIKKIwwK.",
    ".....................KKKKKCCCCCCCttttttKKKKKtIIHHHHHIIIIIwK.",
    "...................KKWWWWWKCCCCCCttttttKHHHKIIHHHHHHHIIIIwK.",
    "....KKKKKKK.......KWWWWWWWKCCCCCCPPPPPPPKKKtIIIIHHHIIIIIIwK.",
    "...KWWWWWWCK.....KWWWWWWWWWKCCCCCPPPPPPPtIItIIIIIHIIIIIIIwK.",
    "..KWWWWWWWCCK....KWWWWWWWWWWKAAAAPPPPPPPtIIIIIIIIIIIIIIIwwK.",
    ".KWWWWWWWWWCCKKKKWWWWWWWWWWWCKAAAAAAttttttIIIIIIIIIIIIIIwK..",
    "KWWWWWWWWWCCCAWWWWWWWWWWWWWWCAKKAAAAwtttttIIIIIIIIIIIIIwwK..",
    "KWWWWWWWWWCCCAWWWWWWWWWWWWWWCAWKKSSSSSwttttIIIIIIIIIwwwwK...",
    "KWWWWWWWWCCCCAWWWWWWWWWWWWWCCAWKnKKSSSSwwwwwwIIIIwwwwwwK....",
    "KCWWWWWCCCCCAWWWWWWWWWWWWWCCCAWKdddKKSSSSwwwwwwwwwwwKKK.....",
    "KCCCCCCCCCCAWWWWWWWWWWWWWWCCAAWKdddddKKKKKKKKKKKKKKKdK......",
    ".KCCCCCCCCAAWWWWWCWWWWWWCCCWWWWKdddddddddddddddddddddK......",
    ".KCACCCAAAAACWWWWWCWWWCCCCWWWWWKZdddddddddddddddddddQK......",
    "..KAAAAAAAAWCWWWWWACCCCCCWWWWWWKdZdddddddddddYYYGGZZQK......",
    "..KAAWWWWWWWCCCCCCCACCCCWWWWWWWKddZZddddddddYYYYYGOZQK......",
    "...KSWWWWWWWWCCCCCCCCAAAWWWWWWWKZdddZZZddddGYWWYYGGHQK......",
    "....KWWWWWWWWWCCCCCCCCAAWWWWWWWKZddddddZZZZGYWWYGGOOQK......",
    "....KWWWWWWWWWWAAAAAAAAAWWWWWWWWKddddddddddGYYYGGGOHK.......",
    "....KCWWWCWWWWWWWAAAAAAAWWWWWWWWWKKddddddddGGGGGGOOHK.......",
    ".....KCWWWCWWWWWWCCCWWWWWWWWWWWWWWWKKKdddddOGGGGOOHHK.......",
    ".....KCCCCWCWWCCCCCCWWWWWWWWWWWWWWCCCWKKKKKKOOOOOHHK........",
    ".....KCACCCCCCCCCCCCWWWWWWWWWWWWCCCCWWWCCCCAKHHHHHK.........",
    ".....KCCWCCCCCCCCCCAWWWWWWCWWWCCCCCWWWWCCCAAAKKKKK..........",
    ".....KCCCWAAAAAAAAAAAWWWWWWCCCCCCCWWWWCCCCAAAAAASK..........",
    ".....KCCCCWWWAAAAAAACCWWWWWWWWWWWWWWWCCCCAACAAASK...........",
    ".....KCCCCCCCCCCCCCCCCCWWWWWCWWWWWWWCCCCCAAAAAASK...........",
    "......KCCCCCCCCCCCCCCCACCCWWCCCWWCCCCCCCAAAAAASSK...........",
    "......KACCCCCCCCCCCCCAAAACCCCCCCCCCCCCCAAAAAASSSK...........",
    "......KAACCCCCCCCCAAAAAAACAAACCCCCCCCCAAAAAASASSK...........",
    ".......KAAAAAAAAAAAAAAAASCCCCCACCCCCAAAAAASAASSSK...........",
    "........KAAAAAAAAAAAAASSSSCCCCCAAAAAAAAAAAAASSSKK...........",
    "........KKSAAAAAAAAASSSSSSACCCCCCAAAAAAAAAASSSSKK...........",
    "........KTKSSSSSSSSSSSSSSSAAAACCCCAAAAAAAASSSSSKK...........",
    "........KTTKKKSSSSSSSSSSSSSAAAAAAAAAAAAAASSSSSKJK...........",
    "........KJJJJJKKKKKKKKSSSSSSAAAAAAAAAAASSSSSSKTJK...........",
    ".......KJJJJJJJJJK.KHHKKKKKKKSSAAAAASSSSSSSSKJJJK...........",
    ".......KHJJJJJJJhK..KHHHHHK..KKSSSSSSSSSSSKKJJJJJK..........",
    ".......KHJJJJJJHhK...KKKKK...KTKKSSSSSSSKKJJJJJJhK..........",
    ".......KHHJJJJHhhK...........KTTJKKKKKKKHJJJJJJHhK..........",
    "........KHHHHHHhK............KJJJJJJJK.KHHJJJJHhhK..........",
    ".........KHHHHHK............KJJJJJJJJJK.KHHHHHHhK...........",
    "..........KKKKK.............KHJJJJJJJhK..KHHHHHK............",
    "............................KHJJJJJJHhK...KKKKK.............",
    "............................KHHJJJJHhhK.....................",
    ".............................KHHHHHHhK......................",
    "..............................KHHHHHK.......................",
    "...............................KKKKK........................"
  ] };
  const ear = { x: -12, y: -15, rows: [
    "..KK............",
    ".KBBKKK.........",
    ".KCCBBBKK.......",
    ".KCWCCBBBK......",
    "KBCWWWCCBBK.....",
    "KBCCWpWWCBBK....",
    "KBBCWWpWWCBK....",
    ".KBCCWpppWCBK...",
    ".KBBCCWpppWCBK..",
    "..KBCCWppppCCK..",
    "..KBBCCWpppCCBK.",
    "...KBCCCppppCBK.",
    "...KBBCCCpppCBK.",
    "....KBCCCCCCCBBK",
    "....KBBBCCCCCBBK",
    ".....KKBBBBCCBK.",
    ".......KKKKBBK..",
    "...........KK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 22, y + 22, 1, 1);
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
    const t = frame % 48;
    const flick=[0.15,0.4,0.22,-0.1][t-10]||0;
    turn(far,0,0,-flick*180/Math.PI,42,6,true);
    paint(fluff);
    turn(ear,0,0,flick*180/Math.PI,28,7,true);
    const chewing=t%8<4;
    line("H",42,21,chewing?45:47,21);
    if(chewing) line("P",43,22,45,22);
    return canvas;
  };
})();
return alpaca_iso;
},
function(){
const snowstaff_iso = (() => {
  // 雪女の錫杖　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    d: "#64ceff", I: "#ffdaac", n: "#bcf4ff"
  };
  const rod = { x: -3, y: -3, rows: [
    "................................K..............................",
    "..............................KKbK.............................",
    ".............................KacaK.............................",
    "............................KancK..............................",
    "..........................KKannaK..............................",
    ".........................KaanncK...............................",
    "........................KaadnnaK...............................",
    ".......................KaaanncK................................",
    ".......................KaannnaK................................",
    "......................KaannWnK.................................",
    ".....................KaadnnWaK.................................",
    ".....................KaadnnWK..................................",
    "....................KaacdnWaK..................................",
    "....................KaacnnWaK..................................",
    "....................KaccnnWaK..................................",
    "...................KaacdnnWdK..................................",
    "...................KaccdnnnWaK.................................",
    "...................KaccdnnnWaK.................................",
    "...................KaccddnnWaK.................................",
    "..................KaabcddnnWdK.................................",
    "..................KaabccddnnWaK................................",
    "..................KaabcOddnnnWaK...............................",
    "..................KaabcOGddnnWdK...............................",
    "..................KaaabOGddnnnWdKKK..........................K.",
    "...................KaabOGcddnnaaaaaKKK.....................KKbK",
    "...................KaaaOGcdaaaYYYGGaaaK...................KbbaK",
    "...................KaaaOGcaYYYYnnnddGOaK................KKbbbaK",
    "...................KaaOGbaYYYdnnnnnddcOaK..............KabbbaK.",
    "...................KaaOGaYYYYnWWWnnddcOOaKKKKKK...KKKKKbccbbaK.",
    "....................KaOGaYYYdnWWWndddcbOacbaaaaKKKbbbbcccbbaaK.",
    "....................KaOaGYYYdnWWWdddccbOHaccccccbbbbccccbbbaaK.",
    ".....................KOaGYYYddddddddccbOHadddddddddccccbObaaK..",
    "......................KaGGYYddddddcccbaOHadddccccccccbbYObaaK..",
    "......................KaGGGGccddccccbbaHHaccccccccccbbbYOaaK...",
    "......................KaGGGGGcccccbbbaOHHacccccccbbbbbbYOaK....",
    ".....................KBKaGGGGbbbbbbaaaHHacccbbbbbbbbbaaYOK.....",
    "...................KKWWKaOOOOGOaaaaaHHHHabbbbbbbbbbaaaYOK......",
    "..................KBWWWWKaOOOOOOOOOHHHHabbbbbbbbbaaaaaYOK......",
    "................KKWWWWWWWKaHHOOHHHHHHHaaaaaaaaaaaaaaaKYOK......",
    "...............KBWbWWWWWAAKaaaHHHHHaaaaaaaaaaaaaaaKKKKYOK......",
    "..............KBnnnbbWWAASSKKKaaaaaKKKKKaaaaaaaKKK....KK.......",
    "............KKnYdddnbbAASSBBBKKKKKK.....KKKKKKK................",
    "...........KBnGdYYdncbaSSBBBK..................................",
    ".........KKWnddGGdYYcbbBBBBK...................................",
    "........KBnndddddGGcYbaBBKK....................................",
    ".......KBnddddddnncGYbaBK......................................",
    ".....KKnnddddddncccGbYaK.......................................",
    "....KBnGddddddncccbbGYK........................................",
    "...KBnddGdddnnccbbaaGK.........................................",
    "...KnndddGGncccbbaaaK..........................................",
    "..KnnnnndcnGccbbaaKK...........................................",
    ".KnnWWnnddccGbaaaK.............................................",
    "KdnWWnndddcbbGaaK..............................................",
    "KdnnnndddccbaGKK...............................................",
    "KddddddddcbbaKGK...............................................",
    "KddddddcccbaK.K................................................",
    "KccddccccbbaK..................................................",
    ".KcccccbbbaK...................................................",
    "..KbbbbbaaK....................................................",
    "...KaaaaaK.....................................................",
    "....KKKKK......................................................"
  ] };
  const bell = { x: -7, y: -7, rows: [
    "......KKK......",
    ".....KOOOK.....",
    "....KKOOOKK....",
    "...KGYOOOGOK...",
    "..KYYYYYYGGOK..",
    ".KGYYYYYYGGGOK.",
    ".KYYYYYYYGGGOK.",
    ".KYYYYYYGGGOOK.",
    ".KGYYYYGGGGOOK.",
    ".KGGYGGGGGOOHK.",
    ".KGGYGGGGOOHHK.",
    ".KOIYYYYYYYIHK.",
    "KIYYYYYYYYYYYIK",
    "KYYYYYYYYYYYYYK",
    "KYYYHHHYYGHYYYK",
    "KOGHHHHYYGHHHHK",
    "KOGGHHGYYGOOHHK",
    ".KKGGGGGGOOOKK.",
    "...KKKKOOOKK...",
    ".......KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 48;
    const phase=t*Math.PI/24;
    paint(rod);
    for(const border of [true,false]){
      for(let i=0;i<6;i++){
        const a=phase+i*Math.PI/3+Math.PI/6;
        const tip=(r,k)=>[42+Math.round(Math.cos(a)*r+Math.sin(a)*k),11+Math.round(Math.sin(a)*r-Math.cos(a)*k)];
        const arm=(p,q)=>{
          if(border){
            for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]) line("b",p[0]+u,p[1]+v,q[0]+u,q[1]+v);
          } else line("W",p[0],p[1],q[0],q[1]);
        };
        arm(tip(0,0),tip(11,0));
        for(const d of [-1,1]){
          arm(tip(6,0),tip(9,3*d));
          if(!border) dot(...tip(10,0),"n");
        }
      }
    }
    disc("b",42,11,4);
    disc("n",42,11,3);
    disc("W",42,11,2);
    turn(bell,0,-6,0.36*Math.sin(phase*2)*180/Math.PI,18,34,true);
    turn(bell,0,-6,0.36*Math.sin(phase*2-1)*180/Math.PI,52,41,true);
    if(t%24<5) star(42,11,3-Math.abs(t%24-2),"W");
    return canvas;
  };
})();
return snowstaff_iso;
},
function(){
const takoyaki_iso = (() => {
  // 舟盛りのたこ焼き　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", O: "#ca7026", H: "#733828", s: "#f39964",
    V: "#154336", N: "#237942", U: "#4db349", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", j: "#482333"
  };
  const boat = { x: -3, y: 1, rows: [
    "........................KKKK.........................................",
    "....................KKKKHHHHKKKKK....................................",
    "................KKKKHHHHHHHHHHHHHKKKKK...............................",
    "............KKKKHHHHHHHHTIIIITTHHHHHHHKKK............................",
    ".........KKKHHHHHTTTTIIIFFFFFFFIIITTTHHHHKK..........................",
    "........KHHHHTTTTIFFFFFFIIIIIIIFFFFFITTTTHHK.........................",
    "......KKHHHTTTFFFFIIIIIIIIIIIIIIIIIIIIITTTTHKK.......................",
    ".....KHHHTTIFFIIIIIIIOOOOOOOOOOOIIIIIIIIITTTHHKK.....................",
    "....KHHTIIFFIIIIIIIOOIIIIIIIIIIIOOIIIIIIIIITTTHHK....................",
    "..KKHIIIFFIIIIIIOOOIIIIIIIIIIIIIIIOOIIIIIIIIITTTHKK..................",
    ".KHIIIFFIIIIIIOOIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTTHHK.................",
    "KHTTFFIIIIIOOOIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTTHKK...............",
    "KHHTIIIIIOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTHHKK.............",
    "KHHHTIIOOIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOIIIIIIIIITTHHK............",
    ".KHHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTHHKK..........",
    ".KHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTHHK.........",
    ".KHHHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITTHKK.......",
    ".KHHHHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITHHKK.....",
    ".KHHHHHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIIIIIITHHK....",
    "..KHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOIIIIIIIITHHK...",
    "..KHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK...",
    "..KHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK...",
    "...KHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK..",
    "....KHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK..",
    ".....KHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK..",
    "......KHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK..",
    ".......KHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK..",
    "........KHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK.",
    ".........KHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHHK.",
    ".........KHHHHHHHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK.",
    "..........KHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK.",
    "...........KHHHHHHHTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITHK.",
    "............KHHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTHHK",
    ".............KHHHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTHK",
    "..............KHHHHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTHK",
    "...............KHHHHHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTHK.",
    "................KKHHHHHHHHHHHTTIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTTHHK..",
    "..................KKHHHHHHHHHHHTIIIIIIIIIIIIIIIIIIIIIIIITTTTTTTHKK...",
    "....................KKKHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIITTTTTTHHK.....",
    ".......................KKHHHHHHHHHHHIIIIIIIIIIIIIIIIITTTTTHHHHK......",
    ".........................KKKHHHHHHHHHHIIIIIIIITTTTTTTTHHHHHHKK.......",
    "............................KKHHHHHHHHHHTTTTTTTTTTHHHHHHHHHK.........",
    "..............................KKKHHHHHHHHHTTTTHHHHHHHHHHHKK..........",
    ".................................KKHHHHHHHHHHHHHHHHHHHHKK............",
    "...................................KKKHHHHHHHHHHHHHHHKK..............",
    "......................................KKHHHHHHHHHHHKK................",
    "........................................KKKHHHHHHKK..................",
    "...........................................KKHHKK....................",
    ".............................................KK......................"
  ] };
  const balls = { x: 0, y: 1, rows: [
    "..................KKKKKKKKK....................................",
    "................KKjJJJJJHHjKK..................................",
    "...............KJJJJFFFFFFFHHK.................................",
    "..............KJJJFFIIIIFFIJHHK................................",
    ".............KJJJFIIJJJVIINJFHHK...............................",
    ".............KJFFIJJJFFUUNVFIFHK...............................",
    "............KjFIIJJJFIIJNFUIJIFjK..............................",
    "............KjIJJJFFIJFFIIJJFFIjKKKKKKKKKK.....................",
    "............KjHHJFIJFFIIJJHFIIHKKjJJJJJHHjKK...................",
    "......KKKKKKKKKHHFFUIIJJHFFIHHKJJFFFFFFFJJHHK..................",
    "....KKjJJJJJHHjKKFNVNHHFFIIHHKJJJIFFIIIIFFJHHK.................",
    "...KJJFFFFFFFJJHHKjHHHFIIHHHKJJFJJIIFVJJNIFJHHK................",
    "..KJJJIFFIIIIFFJHHKjjjIjjHHHKJFIFFJJIUUNVJIFFHK................",
    ".KJJFJJIIFJVJINFJHHKjjjjjjHKjFIJIIFFJINFUJJIIFjK...............",
    ".KJFIFFJJIFUUNVIFFHKOOOOOOHKjIFFJJIIFFJIFFJHHIjKKKKKKKKKK......",
    "KjFIJIIFFJIINJUJIIFjKOOOOOJKjHIIFJJJIIFFJIFHHHKKjJJJJJHHjKK....",
    "KjIFFJJIIFFJIFFJHHIjKKKKKKKKKKHHIFFUJJIIFFFHHKJJJJFFFFFFFHHK...",
    "KjHIIFJJJIIFFJIFHHHKKjJJJJJHHjKKHINVNHHHIIFFKJJJFFIIIIFFIJHHK..",
    "KTjHHIFFUJJIIFFFHHKJJJJFFFFFFFHHKjHIIFHHHHIKJJJFIIJVJFNIJJFHHK.",
    "KTjjHHINVNHHHIIFFKJJJFFIIIIFFIJHHKjjjIjjHHHKJFFIJJJUUNVJFFIFHK.",
    "KOTOOjjHIIFHHHHIKJJJFIIJJVFINJJFHHKjjjjjjHKjFIIJJJFINJUFIIJIFjK",
    "KOOOOjjjjjIjjHHHKJFFIJJJFUUNVFFIFHKOOOOOOHKjIJJJFFIJFFIIJJFFIjK",
    "KOOOOOjjjjjjjjHKjFIIJJJFIINFUIIJIFjKOOOOOJKjHHJFIJFFIIJJHFIIHjK",
    "KOOTOOOOOOOOOOHKjIJJJFFIJFFIIJJFFIjKKKKKKKKKKHHFFUIIJJHFFIHHjJK",
    ".KOOTOOOOOOOOOJKjHHJFIJFFIIJJHFIIHKKjJJJJJHHjKKFNVNHHFFIIHHHjJK",
    "..KOOTTOOOOOJJJKTjHHFFUIIJJHFFIHHKJJFFFFFFFJJHHKjHHHFIIHHHHHJHK",
    "...KJJOTTJJJJJHKTjjFFNVNHHFFIIHHKJJJIFFIIIIFFJHHKjjjIjjHHHHHJHK",
    "....KHJJJJJHHHHKOTOIIjHHHFIIHHHKJJFJJIIVJJNIIFJHHKjjjjjjHHHJHHK",
    ".....KKHHHHHHHKKOOOOjjjjjIjjHHHKJFIFFJJUUNVJJIFFHKOOOOOOHHHJHHK",
    ".......KKKKKKK.KOOOOOjjjjjjjjHKjFIJIIFFJNIUJJJIIFjKOOOOOJJJHHK.",
    "...............KOOTOOOOOOOOOOHKjIFFJJIIFFJIFFJHHIjKOOOJJJHHHK..",
    "................KOOTOOOOOOOOOJKjHIIFJJJIIFFJIFHHHjKJJJJJHHHK...",
    ".................KOOTTOOOOOJJJKTjHHIFFUJJIIFFFHHjJKJJHHHHHK....",
    "..................KJJOTTJJJJJHKTjjHHINVNHHHIIFFHjJKHHHHHKK.....",
    "...................KHJJJJJHHHHKOTOOjjHIIFHHHHIIHJHKKKKKK.......",
    "....................KKHHHHHHHKKOOOOjjjjjIjjHHHHHJHK............",
    "......................KKKKKKK.KOOOOOjjjjjjjjHHHJHHK............",
    "..............................KOOTOOOOOOOOOOHHHJHHK............",
    "...............................KOOTOOOOOOOOOJJJHHK.............",
    "................................KOOTTOOOOOJJJHHHK..............",
    ".................................KJJOTTJJJJJHHHK...............",
    "..................................KHJJJJJHHHHHK................",
    "...................................KKHHHHHHHKK.................",
    ".....................................KKKKKKK..................."
  ] };
  const rim = { x: -3, y: 11, rows: [
    ".K...................................................................",
    "KHKK.................................................................",
    "KIHHK................................................................",
    ".KIHHK...............................................................",
    ".KOIIHKK.............................................................",
    ".KOOHIHHK............................................................",
    "..KOOHIHHK...........................................................",
    "..KOOTHIHHKK.........................................................",
    "..KHOTTOIIHHK........................................................",
    "...KOOTTTHIHHK.......................................................",
    "...KHOTTTTHIHHKK.....................................................",
    "...KHOOTTTTOIIHHK....................................................",
    "....KOOTTTTTTOIHHKK..................................................",
    "....KHOOTTTTTTTIHHHKK................................................",
    "....KHOOTTJTTTTFIIHHHKK..............................................",
    ".....KHOOTTJTTTTFFIIHHHKK............................................",
    ".....KHOOTTTJTTTTTFFIIHHHKK..........................................",
    "......KHOOTTTJTTTTTTFFIIHHHKK........................................",
    ".......KHOTTTJTTTTTTTTFFIIHHHKK......................................",
    ".......KHHOOTTJTTTTTTTTTFFIIHHHKK....................................",
    "........KHOOOOTJTTTTTTTTTTFFIIHHHKK..................................",
    ".........KHOOOOOJTTTTTTTTTTTFFIIHHHKK................................",
    "..........KHOOOOOJJTTTTTTTTTTTFFIITHHKK...........................KK.",
    "..........KHHOOOOOOJJHTTTTTTTTTTFFIITHHKK.......................KKHIK",
    "...........KHHHOOOOOOJHHTTTTTTTTTTFFIITHHKKKKKKKKKK..........KKKHIIHK",
    "............KKHHHOOOOOOJHHTTTTTTTTTTFFIITHHHHHHHHHHKKKKKKKKKKHHIIOHK.",
    "..............KKHHHOOOOOOJHHTTTTTTTTTTFFIIIIIIIIIITHHOOOOOOOOIIOOOHK.",
    "................KKHHHOOOOOOJHTTTTTTTTTTTFFFFFFFFTTIIIIIIIIIIITTOOHK..",
    "..................KKHHHOOOOOOJJTTTTTTTTTTTTTTTTTFFFFFFFFTTTTTTOOHHK..",
    "....................KKHHHOOOOOOJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHHK...",
    "......................KKHHHOOOOOOJJTTTTTTTTTTTTTTTTTTTTTTTTOOOOHHK...",
    "........................KKHHHOOOOOOJJTTTTTTTTTTTTTTTTTTTOOOOOOHHK....",
    "..........................KKHHHOOOOOOJOTTTTTTTTTTTTTTTOOJJOOHHHK.....",
    "............................KKHHHOOOOOOOOOOOOTTTTTTOJJJJOOHHHKK......",
    "..............................KKHHHOOOOOOOOOOOOOJJJJOOOOHHHKK........",
    "................................KKHHHOOOOOOOOOJJOOOOOHHHHKK..........",
    "..................................KKHHHOOOOOOOOOOOOHHHHKK............",
    "....................................KKHHHHHHHHHHHHHHHKK..............",
    "......................................KKKKKKKKKKKKKKK................"
  ] };
  const flake = { x: -3, y: -3, rows: [
    "....sJ..",
    "..sssssJ",
    ".sIIIsJ.",
    "JssJJs..",
    "..JJ...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 36;
    paint(boat);
    paint(balls);
    paint(rim);
    for(const [i,x,y] of [[0,22,9],[1,37,16],[2,52,23],[3,10,18],[4,25,25],[5,40,32]]){
      const flutter=Math.sin(t*Math.PI/6+i*1.8);
      turn(flake,0,0,0.49*flutter*180/Math.PI,x,y-Math.round(2*flutter));
    }
    return canvas;
  };
})();
return takoyaki_iso;
},
function(){
const helicopter_iso = (() => {
  // 救助ヘリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 98;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", Z: "#10959a", X: "#3bd7bf", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const chopper = { x: -1, y: 3, rows: [
    ".KKKK............................................................",
    "KJYYYKKKKK.......................................................",
    "KJGGGYYYYJK......................................................",
    ".KGGGGGGYJK......................KKKKK...........................",
    ".KJGGGGGYJK....................KKCAAACKK.........................",
    ".KJGGGGGGYJK..................KCAAAAAAACK........................",
    ".KJGGGGGGYJK..................KAAAAAAAAAK........................",
    "..KJGRRGGYJK.................KKAAAAAAAAAKK.......................",
    "..KJGRRRRYJK..............KKKYYSAAAAAABBGGKKK....................",
    "..KJGGRRRRYJK...........KKYYYYYSAAAAASBBGGGGGKK..................",
    "...KJGRRRRYJK..........KYYYYYYYSAAAAASBBYGGGGGGKK................",
    "...KJGRRRRYJK.........KYYYYYYYYSAAAAASBBYYYGGGGGGKK..............",
    "...KJGGGRRYJK........KYYYYYYYYYSAAAAASBBYQQYGGGGGGGK.............",
    "...KJJGGGGGYK.......KYYYYYYYYYYSAAAAASBBYQQQQQQGGGGGK............",
    "....KJGGGGGYJK......KYYYYYYYYYYBSAAAASDDYQQZZQQQQQGGGK...........",
    "....KJGGGGGYYKKKK...KYYYYYYYYQQBSSSSSBDDYQQZZZZZZQQGGGK..........",
    "....KJJGGGGGJYYYYKKKKYYYYYYQQQQQQSSSSBYYYQQZZXXZZZZQGGGK.........",
    "....KJJGGGGGGJJJJYYYYYYYYQQQXnnQQQQYYYYYQQQZZXXXWWZZQGGGK........",
    ".....KJJJGGGGGGGGJJJJYYYYQXnnWnnnQQQQYOYQQQZZXXWXXnXZQQGGK.......",
    ".....KJJJJJGGGGGGGGGOYYOYQnnWnnnXXXQQYOYQQZZZXXWXXnnXZQQGGK......",
    "......KJJJJJJGGGGGGGOYYOYQnWnnnXXXXQQYOYQQZZZXWXXnnnnXZQQGK......",
    ".......KKJJJJJJGGGGGOGYOYQXnnXXXXXXQQYOYQQZZZXXXXnnnnnXZQQGK.....",
    ".........KKJJJJJJGGGOGGOYQXnXXXXXXXQQOYYQQZZZXXXXnnnnnXZZQQK.....",
    "...........KKJJJJJJJOGGOYQXXXXXXXXQQQOYYQQZZXXXXnnnnnnXXZZQOK....",
    ".............KKJJJJJOGGOYQQQXXXXXXQQYOYYQQZZXXXXnnnnnXXXXZQQK....",
    "...............KKJJRROGOGYYQQQXXXXQQYOYYQQZZXXXXnnnnnXXXXQZQK....",
    ".................KKEPPRRGGGYYQQQXXQQYOYYQQZZXXXnnnnnnXXXXQZQQK...",
    "..................KEERPPRRRGYYYYQQQQYOYQQZZZXXXnnnnnnXXXQXXZQK...",
    "...................KEERRPPPRRGYYYYQQYOYQQZZZXXXXnnnnXXXXQXXZQQK..",
    "...................KEEERRRRPPPRRYYYYYOYQQZZZZXXXXnnnXXXQXXXXZQK..",
    "....................KEEEERRRRRPPRRRGOYYQQZZZZZZXXXXnXXQXXXXXZQQK.",
    "....................KEEEEEERRRRRPPPRRRGQQQQZZZZZZXXXXQXXXXXZZZQK.",
    ".....................KEEEEEEEERRRRRPPPRRRQQQQZZZZZZXXQXXXZZZZQQK.",
    ".....................KJJEEEEEEEERRRRRRPPPRRQQQQZZZZZQXXZZZZZQQK..",
    "......................KJJOEEEEEEEEERRRRRRPPRRQQQQQZQZZZZZZZQQQK..",
    "......................KJJJOOEEEEEEEEERRRRRRPPPRRQQQQZZZZQQQQQK...",
    ".......................KJJJOOOEEEEEEEEERRRRRRRPPPRQQQQQQQQQRRK...",
    "......................KBKJJJOOOOEEEEEEEEEERRRRRRRPPRGQQRRRRRK....",
    ".................KK...KBBKJJJJOOOOGEEEEEEEEERRRRRRRRRRRRRRREK....",
    "................KBBKKKBBBDKJJJJOOOOOGEEEEEEEEEERRRRRRRRRREEK.....",
    "...............KSSBBBKBBBDKKKJJJJOOOOOOGEEEEEEEEERRRRREEEEEK.....",
    "..............KDDBSSBBBBBBKK.KJJJJJJOOOOOOOEEEEEEEEEEEEEEEK.KK...",
    "...............KDDDBSSBBBBBBKKKKJJJJJJJOOOOOOEEEEEEEEEEEKKKKBBK..",
    "................KDDDDBSSSBBBBBBKKKJJJJJJJJJJJJJJEEEEJJKKDKBSSBBK.",
    ".................KKDDDDBBSSBBBBBBKKKKJJJJJJJJJJJJJJKKKBBBSSBBBDDK",
    "...................KKDDDDDBSSBBBBBBKKKKKKKJJJJJKKKKDDBSSSBBBDDDK.",
    ".....................KKDDDDDBSSSBBBBBBKK..KKKKKDDBDDDDDBBBDDDDK..",
    ".......................KKKDDDDBBSSBBBBBBKK.KBBBDDDDBBDDDDDDDKK...",
    "..........................KKDDDDDBSSSBBBBBKBBBDKKKDDDDKDDDKK.....",
    "............................KKDDDDDBBSSBBBBBBBDBBBKKKK.KKK.......",
    "..............................KKKDDDDDBSSBBBBBSSSBBK.............",
    ".................................KKDDDDDBSSSSSBBBBDDK............",
    "...................................KKKDDDDBBBBBDDDDK.............",
    "......................................KKDDDDDDDDDDK..............",
    "........................................KKDDDDDKKK...............",
    "..........................................KKKKK.................."
  ] };
  const tailrotor = { x: -8, y: -9, rows: [
    "..KKK............",
    ".KDDDK...........",
    ".KDCDDK......KKK.",
    ".KDDCDK.....KDDDK",
    "..KDCDDK...KDDADK",
    "..KDDCDDKKKDDADDK",
    "...KDDCGYGDDADDK.",
    "....KDYYYYGADDK..",
    "....KGYYYGGJDK...",
    "....KGYYGGOJK....",
    "...KKOGGGOOJK....",
    "..KDDDOOOOJDK....",
    ".KDDAADJJJCDDK...",
    "KDDADDDKKDDCDDK..",
    "KDADDKK..KDDCDK..",
    "KDDDK.....KDCDDK.",
    ".KKK......KDDCDK.",
    "...........KDDDK.",
    "............KKK.."
  ] };
  const hook = { x: 30, y: 49, rows: [
    ".....K.......",
    "...KKBK......",
    "..KBBBBK.....",
    ".KBBGGGK.....",
    "KBBOGYGOK....",
    "KBBBOOOK..K..",
    "KBBBKKK..KBK.",
    "KBBBK...KBBBK",
    "KBBBKK..KBBBK",
    "KDBBBBKKBBBBK",
    "KDDBBBBBBBBDK",
    ".KDDBBBBBBDDK",
    "..KDDDBBDDDK.",
    "...KKDDDDKK..",
    ".....KKKK...."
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
    const t = frame % 48;
    const bob=Math.round(Math.sin(t*Math.PI/12));
    const drop=Math.round(4-4*Math.cos(t*Math.PI/24));
    line("D",35,38+bob,35,53+drop+bob,2);
    paint(hook,0,drop+bob);
    paint(chopper,0,bob);
    turn(tailrotor,0,0,t*30,6,18+bob,true);
    const half=[25,17,5,17][t%4], depth=[0,6,10,-6][t%4];
    const n=Math.max(half,Math.abs(depth));
    for(let i=-n;i<=n;i++){
      const x=34+Math.round(i*half/n),y=7+bob+Math.round(i*depth/n);
      line("K",x-1,y-1,x+1,y+1,2);
    }
    for(let i=-n;i<=n;i++){
      const x=34+Math.round(i*half/n),y=7+bob+Math.round(i*depth/n);
      dot(x,y,Math.abs(i)>=n-3?"G":"S");
      dot(x+1,y+1,"D");
    }
    disc("D",34,7+bob,3);
    disc("A",34,7+bob,2);
    return canvas;
  };
})();
return helicopter_iso;
},
function(){
const coral_iso = (() => {
  // サンゴと小魚　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", i: "#ffb198", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    n: "#bcf4ff"
  };
  const kelp = { x: -3, y: 11, rows: [
    "......KKK......................................................",
    ".....KEEEK.....................................................",
    "....KMREEEK....................................................",
    "....KMEREEMK.....KKK...........................................",
    "....KMMREEEK....KREEK..........................................",
    ".....KMEREEMK..KRRREMK.........................................",
    ".....KMMREEEK..KRRREMK.........................................",
    "......KMEREEMKKKRRREEK.........................................",
    "......KMMREEEKUKMRRREMK........................................",
    ".......KMEREEMKKMRRREMK........................................",
    ".......KMMREEEKUKRRREMK........................................",
    "........KMEREEEKKRRREMK........................................",
    "........KMMEREEMRRREEMK........................................",
    ".........KMMREEERRREMMK........................................",
    "..........KMERERRREEMK........................KK...............",
    ".....KK...KMMRRRREEMMKK.....................KKUVK..............",
    "....KUVK...KMERRREMMKVK....................KUUUUVK.............",
    "...KUUUVK..KMRRREEMKNVK...................KUUUUVK..............",
    "..KUUUUVK...KMREEMMKNVVK.................KUUUUUVK..............",
    "..KUUUUVK...KMMMMMEEKKVK................KNULUUVK...............",
    ".KNULUNVK...KKMMMREEEEKK...............KNUULUNVVK..............",
    ".KUULUUVVK..KKMMEERREEEEKK.........KK..KUULUUNVK...............",
    "KNUULUUNVK.KNUKMMMEERREEEEKK......KUVKKUUULUUNVK...............",
    "KNUULUUNVVKKNUUKMMMMEERREEEEKK...KUUUUVKKLUUNVVK...............",
    "KNUULUUUNVKNUUULKKMMMMEERREEEEK...KUUUUVVKKUNVVK........KK.....",
    ".KUUULUUUNKNUULUUUKKMMMMEERREEEK..KUUUUUUNVKNVVK.......KUVK....",
    ".KNUUULUUUKNUULUUNVVKKMMMMEEREEMK..KUUULUNVVKVVK......KUUUVKK..",
    "..KNUUULUKNUUULUUNVVK.KKMMMMEEEMK...KUULUUUVVKVVK.....KUUUUVVK.",
    "...KNUUULKNUULUUUNVVK...KKMMMMMMK...KNUULUUNVVKVK.....KUUUUNVK.",
    "....KNUULKNUULUUNVVK......KKMMMK....KNUULUUNVVKVK...KKNUULUUVVK",
    "....KNUUUKNUULUUNVVK........KKK.....KNUULUUNVVKVK..KNUUULUUNVVK",
    ".....KKUKNUULUUUVVK.................KNUULUUNVVKVVKKNUUULUUNVVK.",
    "......KNUKUULUUVVK.................KNUUULUUNVVKVKNUUUULUUUNVK..",
    ".......KNKUULUUVVK.................KNUULUUUNVVKKNUUULUUUUNVVK..",
    "........KKNULUUVVK.................KNUULUUNVVKNUUUULUUUNVVKK...",
    "........KKNUUUUNVK.................KNUULUUNVVKNUULUUUUNVVK.....",
    "........KUKKUUUVVK..................KUUUUUNVKNUUUUUUNVKKK......",
    "........KUUKUUUNVK..................KNUUUUUVVKUUUUNVVK.........",
    ".........KUKUUUUVK...................KNUUUUUVKUUUNVKK..........",
    "..........KKKUUUVK...................KKKUUUUVKUUUVVK...........",
    ".............KUVK.....................KUKUUUUVKUUVK............",
    "..............KK.......................KKKKUVKKUVK.............",
    "...........................................KK..KK.............."
  ] };
  const reef = { x: -1, y: 2, rows: [
    "....................KKK............................",
    "..........KKK......KEEEK...........................",
    ".........KPEEK....KPPPEEK..........................",
    "........KPPPEEK..KRPPPREEK.........................",
    "....K..KPPiPPEMKKMPPiPPEEMK........................",
    "..KKEKKKMPPPEEMKKMRPPPPREEK........................",
    ".KPPPEMKMPPPEEMKKMRRPPPREEMK..KKK..................",
    "KPPiPPEKMPPPEEMKKMMRPPPREEMK.KPEEK.................",
    ".KPPPEEMPPPREEMK.KMRPPPPEEMKKPPPEEK................",
    ".KMRPREEPPPREEMK.KMRPPPPREEKPPiPPEMK...............",
    ".KMRPPEEEEPEEMMK.KMRRPPPREEMMPPPEEMK..KKKK.........",
    ".KMRRRPPPEEEEMK..KMMRPPPREEMMRPPPEEK.KPPPEK........",
    "..KMRRRRRPPEEMK...KMPPPPREEMMRPPPEEMKPPiPPMK.......",
    "..KMMERRRRRREEK...KRPPPPREEMMMPPPEEMKRPPPEMK.......",
    "..KMMMMEERREEMMK.KMRPPPRREEMKMPPPEEMKRRREMMK.......",
    "...KKMMMMMEEMMEKKKMRPPPREEMMKMPPPEEMRRREEMK........",
    ".....KKKMMMMMMPEEKMPPPPREEMKKPPPREERRRREMMK........",
    ".......KMMRPPPPPPPPEEPPREEMKMPPPRRRRRREEMK.........",
    "........KMRRPPPPPPPPPPEEEEMKMPRRRRRRREEMMK.........",
    "........KMMRRRRPPPPPPPPEEMMKMRRRRRREEMMMK..........",
    ".........KMMEERRRRRPPPREEMKKPMRREEMMMMMK...........",
    "..........KMMMMEEERRRRREEMKPPMMMMMMMMKK............",
    "...........KMMMMMMMEEEEEMMPPPPMMMMMKK..............",
    "............KKKMMMMMMMMMMPPPPRREEMK................",
    "...............KKKMMMMMMPPPRRREEMMK................",
    ".......KKKK......KMRRPPPPPRREEEMMK.................",
    "......KPPPEK.....KMMRPPPPRREEMMMK...KKK............",
    ".....KPPiPPMK.....KMMPPRRREEMMMK...KPEEK...........",
    "......KPPPEEK.....KMMRPREEEMMKK...KPPPEEK..........",
    "......KMRRREMK....KMMMPEEMMMMK...KPPiPPEMK.........",
    "......KMRRREMK.....KMMPMMMMEEK...KMPPPEEMK.........",
    ".......KRRREEKK....KMRMPMPREEMK..KMPPPEEMK.........",
    ".......KMRRRREEKKK.KMMEPPPREEMK..KPPPREEMK.........",
    ".......KMMRRRRRREEKKKMRPPPREEMK.KMPPPREEMK.........",
    "........KMMRRRRRRRRREEPPEPREEMKKPPPPPEEMMK.........",
    ".........KMMMRRRRRRRRRPEEEREEPPPPPPPREEMK..........",
    "..........KMMMMMRRRRRRPREERPPPPPPPRRREEMK..........",
    "...........KKKKKKKKKRRPEEEPPPPPPRRREEEMMK..........",
    "........KKKCCCCCCAAAKKKMPEPPPRRRREEEMMMK...........",
    "......KKCCCCCCCCCCCAAAAKKEPRRREEEKKKKKKKKK.........",
    ".....KCCCCCCCCCCCCCAAAAASKRREEKKKCCCCCCAAAKKK......",
    "....KCCCCCCCCCCCCCCAAAAASSKEKKCCCCCCCCCCCAAAAKK....",
    "...KCCCCCCCCCCCCCCCAAAKKKKKKKKKCCCCCCCCCCAAAAASKK..",
    "..KACCCCCCCCCCCCCCCKKKCCCCCCAAAKKKCCCCCCCAAAAASSBK.",
    "..KACCCCCCCCCCCCCKKCCCCCCCCCCCAAAAKKCCCCCAAAAASSSK.",
    "..KAACCCCCCCCCCKKCCCCCCCCCCCCCAAAAASKKKKKKKAASSSSBK",
    "..KAAAKKKKKKKCKACCCCCCCCCCCCCCAAAKKKCCCCCAAKKKSSBBK",
    "..KSKKCCCCCAAKKCCCCCCCCCCCCCCCAAKCCCCCCCCCAAASKBBBK",
    "...KCCCCCCCCAASKCCCCCCCCCCCCCAAKCCCCCCCCCCAAASSKBK.",
    "..KACCCCCCCAAASBKCCCCCCCCCCCAAKACCCCCCCCCAAAASSBKK.",
    "..KACCCCCAAAASSBKAAAAAAAAAASAAKAACCCCCCAAAAASSSBK..",
    "..KAAAAAAASSSSBBKAAAAAAAAAAAAAKAAAAAAAAASAASSSBBK..",
    "...KSSSSSSSSBBBKSAAAAAAAAASSSSSKSAAAAAAASSSSBBBK...",
    "....KKBBBBBBBKKKKSSSSSSSSSSSSSSBKSSSSSSSSSBBBBK....",
    "......KKKKKKK....KKBSSSSSSBBBBBBBKKKBBBBBBBKKK.....",
    "...................KKKBBBBBBBBBKKK..KKKKKKK........",
    "......................KKKKKKKKK...................."
  ] };
  const fish = { x: -1, y: -3, rows: [
    ".K..........................",
    "KaK.........................",
    "KaaKK............K..........",
    ".KGaaK.....KKKKKKbK.........",
    ".KGGaaK..KKaaaaaabbK........",
    ".KaGGaaKKaacccccccaaK.......",
    "..KGGGaaaccddddGGdccaKK.....",
    "..KaGGGaacddddGGdddcccaK....",
    "..KaGGGacccdddGGdddddccaK...",
    "..KaGGaacccddGGdddddKKKcnK..",
    "...KaGaancccGGdddddKKWWKcaK.",
    "...KaGaancccGGdddddKKWWKccK.",
    "...KaGGaanccGGcddddKKKKKccK.",
    "..KaGGGaanncGGccccccKKKccccK",
    "..KaGGGaaannGGcccccccccccccK",
    "..KaGGGaaannnGGcccccccccccaK",
    "..KGGGaaaaaanGGcccccccccaaK.",
    ".KaGaaaKKKaaanGGncccccccnnK.",
    ".KaaKKK...KKaaGGnnnnnnnnnK..",
    "..KK........KaaaannnnnnaK...",
    ".............KKKaaaaaaKK....",
    "................KKKKKK......"
  ] };
  const bubble = { x: -2, y: -2, rows: [
    ".nnn.",
    "nW..d",
    "d...d",
    "d..nd",
    ".ddd."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const phase=t*Math.PI/28;
    paint(kelp);
    const x=Math.round(20+14*Math.cos(phase));
    paint(fish,x,9+Math.round(3*Math.sin(phase*2)));
    paint(reef);
    for(const n of [0,14]){
      const age=(t+n)%28;
      paint(bubble,52+Math.round(2*Math.sin(age/4)),17-Math.floor(age*0.72));
    }
    return canvas;
  };
})();
return coral_iso;
},
function(){
const handbellows_iso = (() => {
  // 炉のふいご　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 95;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", m: "#571e33", T: "#ea9647",
    d: "#64ceff", I: "#ffdf9e", J: "#a84d2f", n: "#bcf4ff"
  };
  const folds = { x: -1, y: -5, rows: [
    "..........KKKKKKKKKKK.................",
    ".......KKKRRRRRRRRRRRKKK..............",
    ".....KKRRRRRRRRRRRRRRRRRKK............",
    "....KRRRRRRRRRRRRRRRRRRRRRK...........",
    "...KRRRRRRRRRRRRRRRRRRRRRRRKK.........",
    "..KRRRRRRRRRRRRRRRRRRRRRRRRREK........",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRREK.......",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRREEK......",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRREEEK.....",
    ".KRPRRRRRRRRRRRRRRRRRRRRRRRRREEEEK....",
    ".KRRPRRRRRRRRRRRRRRRRRRRRRRRREEEEmK...",
    ".KRRPRRRRRRRRRRRRRRRRRRRRRRRREEEEmK...",
    "KMRRRPRRRRRRRRRRRRRRRRRRRRRRREEEEMmK..",
    "KMERRPRRRRRRRRRRRRRRRRRRRRRREEEEEMmK..",
    "KMMERRPPRRRRRRRRRRRRRRRRRRREEEEEMMmK..",
    ".KMMERRRPRRRRRRRRRRRRRRRRREEEEEMMmmK..",
    ".KMMMEERRPPRRRRRRRRRRRRREEEEEEMMMmmK..",
    ".KRMMMEEEERPPPPRRRRRREEEEEEEEMMMmmK...",
    ".KRmMMMMMEEEEEEPPPPPEEEEEEMMMMMmmmK...",
    "KMRRmMMMMMMMEEEEEEEEEEEMMMMMMMmmmMmK..",
    "KMERRmMMMMMMMMMMMMMMMMMMMMMMMmmmEMmK..",
    "KMMERRmmmMMMMMMMMMMMMMMMMMEEEmmEMMmK..",
    ".KMMERRRmmmmMMMMMMMMMMMEEEEEEEmmMmmK..",
    ".KMMMEERRPmmmmmmmmmmEEEEEEEEEEEmMmmK..",
    ".KRMMMEEEERPPmmmmmmmmmEEEEEEEEEEmmK...",
    ".KRmMMMMMEEEEEEPPPPPEEmmEEEEEEEEEEK...",
    "KMRRmMMMMMMMEEEEEEEEEEEmmmEEEEEEEEEK..",
    "KMERRmMMMMMMMMMMMMMMMMMMMmmmEEEEEEEEK.",
    "KMMERRmmmMMMMMMMMMMMMMMMMMmmmmEEEEEEK.",
    ".KMMERRRmmmmMMMMMMMMMMMEEEEmmmmmEEEEEK",
    ".KMMMEERRPmmmmmmmmmmmmmmmmmEEmmmmmEEEK",
    "..KMMMEEEERPPmmmmmmmmmmmmmmmmmmmmmmEEK",
    "..KmMMMMMEEEEEEPPPPPEEEEmmmmmmmmmmmKK.",
    "...KmMMMMMMMEEEEEEEEEEEMMMMMmmmmmmmK..",
    "....KmMMMMMMMMMMMMMMMMMMMMMMMmmmmmmK..",
    ".....KmmmMMMMMMMMMMMMMMMMMmmmmmmmKK...",
    "......KKmmmmMMMMMMMMMMMmmmmmmmKKK.....",
    "........KKmmmmmmmmmmmmmmmmmKKK........",
    "..........KKKmmmmmmmmmmmKKK...........",
    ".............KKKKKKKKKKK.............."
  ] };
  const base = { x: -9, y: 17, rows: [
    "............................K.K.K..............",
    ".......................K.KKKOKOKOKK............",
    ".....................KKOKOOOTOTOOOOKK..........",
    "...................KKOOTTTTTTTTTTOOOOKK........",
    ".................KKTTTTTTTTTTTTTTTTOOOOK.......",
    "...............KKTTTTTTTTTTTTTTTTTTTTOOKK......",
    ".............KKTTTTTTTTTTTTTTTTTTTTTTTTOOKK.KK.",
    "......K.K.KKKOOTTTTTTTTTTTTTTTTTTTTTTTTTTOOKOOK",
    "....KKJKJKJTJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOHK",
    "...KTJTJTJTTTTTTTTTTTTTGGGTTTTTTTTTTTTTTTTTTOHK",
    "..KTTTTTITIIIIITTTTTTYYYGGOTOOOOOOOOOTTTTTOOHHK",
    ".KTTTTTITITTTTTTTTTTYYYYGOOOTTTTTTTTTTTTIIOOHHK",
    ".KOTOTOTOOTTTTTTTOTYYYYGGOHTTTTTTTTTTTIIOOOHHHK",
    "KHOOOOOOOTTTTTTTOTOYYYGGOHTTTTTTTTTTOIOOOOHHHHK",
    "KHHJHJHJTTTTTTTTTTYYYGGOHTTTTTIITTTTIOOOHHHHHK.",
    "KHHHHHHHTTTTTTTTTTGGGOOHHTTTIITTTTIIOOHHHHHHK..",
    ".KKHKHKOTTTTTTTTTTGOOHHTTTTITTTTIIOOHHHHHHKK...",
    "...K.KKOTTTITTTTTITIHITITIITTTIIOOOOHHHHKK.....",
    "......KOTTTTIITTITITITITITTTIIOOOOJJHHKK.......",
    "......KOTTTTTITTTTTTTTTTTIIITTOOJJHHKK.........",
    "......KOOTTTTTIIIITITITIITTTOOJJHHHHK..........",
    "......KOOTTTTTTTTTITITITTTTOJJHHHHKK...........",
    "......KHOOOOTTTTTTTTTTTOTOOJHHHHHHK............",
    "......KHHOOJOOTOTOTOTOOOOJJHHHHHKK.............",
    "......KHHJJHJJJJOJOJOJJJJHHHHHKK...............",
    ".......KHHHHHHOOJOJHJHHHHHHHKK.................",
    "........KHHHHHHHHHHHHHHHHHHK...................",
    ".........KKKHHHHHHHHHHHHHKK....................",
    "............KKHKHHHKHKKKK......................",
    "..............K.KKK.K.........................."
  ] };
  const top = { x: -9, y: -10, rows: [
    "...KK..........................................",
    "..KTTKK........................................",
    ".KTTTJJKK......................................",
    "KHOTTTTJJKK....................................",
    "KHOOOTTTTJJKK..................................",
    "KHHJOTTIITTTJKKKKKKK...........................",
    ".KHHHOOTTIITTOOTTTTTKKKK.......................",
    "..KHHJOOOOTIITTTTTTTTOOOKKK....................",
    "...KKHHJOTTTTTTTTTTTTTTTTOOK...................",
    "....KHHHTTTTTIITTTTTTTTTTTTOK..................",
    ".....KKOTTTTTTTTTTTTTTTTTTTTOKK................",
    "......KOTTTTTTTTTTTTTTTTTTTTTOOKK..............",
    "......KOTTTTTTTTTTTTTTTTTTTTTTTOOK.............",
    "......KOTTTTTTTTOOTTTTTTTTTTTTTTOOK............",
    "......KOTTTITTTTTTOYYYYGGTTTTTTTTOOK...........",
    "......KOOTTTITTTTTYYYYYYGGTTTTTTTTOOK..........",
    "......KHOTTTTTTTTTGYYYYYGGOTTTTTTTTOK..........",
    "......KHOOTTTITTTTGGYYGGGOOTTTTTTTTTOK.........",
    "......KHHOOTTITTIITOGGGGOOHOTTTTTTTTOOK........",
    ".......KHJOOTTITTTIIOOOOHHTTOOTTTTTTTOOK.......",
    ".......KHHJJOTTIITTTHHHHHTTTTTOOTTTTTTOK.......",
    "........KHHHJTTTTITTIITTTTTTTTTTOOTTTTTOK......",
    ".........KHHHOTTTTIITTIITTTTTTTTTTOOTTTTOK.....",
    "..........KHHJJOTTTTTTTTIIIITTTTTTTTTTTTTOK....",
    "...........KHHOJOOTTIITTTTTTIIIITTTTOTTTTTOK...",
    "............KHHOJJOOTTIIIIITTTTTTTTTTTTTTTTKK..",
    "............KHHHHOJJTTTTTTTITTTTTTTTTTTTTTTOOK.",
    ".............KHHHHHHOOOOTTTTIIIIIIIIOIIIIIOTOOK",
    "..............KKHHHHJJJOOOOOTTOOOOOOIOOOOOOOOHK",
    "................KHHHHHHJJJJJOOOOOOOOOOOOOOOOHHK",
    ".................KKKHHHHHHHHJJJJJJJJHHHHHHHHHHK",
    "...................KHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "....................KKKHHHHHHHHHHHHHHHHHHHHHHHK",
    ".......................KKKKKHHHHHHKKKKKKKKKHHHK",
    "............................KKKKKK.........KKK."
  ] };
  const nozzle = { x: 26, y: 17, rows: [
    "....KKKK.......................",
    "...KOOOOKK.....................",
    "..KYYYYOOOKK...................",
    ".KYYYYYYYOOOKK.................",
    "KGYYYYYYYYYOOOKK...............",
    "KGYYYYYYYYYYYOOOKK.............",
    "KGGYYYYYYYYYYYYOOOKK...........",
    "KHGGGYYYYYYYYYYYYOOOKK.........",
    "KHHGGGGYYYYYYYYYYYOOOOKKKKK....",
    ".KHHOGGGGYYYYYYYYOYYYOOOHHHK...",
    "..KHHHOGGGGYYYYYYOYYYYYHHGGGK..",
    "...KKHHHOGGGGYYYOYYYYYHGGGGDDK.",
    ".....KKHHHOGGGGYOYYYYHGGGDDDDGK",
    ".......KKHHHOGGOGYYYHHGGGDDDDDK",
    ".........KKHHHOOGGGYHGGGDDDDDDK",
    "...........KKHHOOGGGHGGGDDDDDGK",
    ".............KKOHHOHHGGDDDDDDGK",
    "...............KKHHHHGGDDDDDGK.",
    ".................KKHHGGGDDDDGK.",
    "...................KHHGGDDGGK..",
    "....................KHHGGGKK...",
    ".....................KHHHK.....",
    "......................KKK......"
  ] };
  const hinge = { x: 25, y: 17, rows: [
    "......KKK......",
    "....KKYYGKK....",
    "...KYYYYYGGK...",
    "..KYYYYYYYGGK..",
    ".KYYYYYAASGGOK.",
    "KGYYYAAAAAABOOK",
    "KYYYSAAAAADSBOK",
    "KGYYAAAAADSSBOK",
    "KGYYSAAADSSBDHK",
    "KGGGSSADSSBBDHK",
    "KGGGBSDSBBBDDHK",
    "KOGGGBBBBDDDHHK",
    ".KOOOOODDDOHHK.",
    "..KOOOOOOHHHK..",
    "...KHHHHHHHK...",
    "....KKHHHKK....",
    "......KKK......"
  ] };
  const wind = { x: 53, y: 30, rows: [
    "....bbbbb...",
    "...bnnnnnb..",
    "..bbbbbbbnb.",
    ".bdnb....b..",
    "bdddnbb.bdb.",
    ".bdddnnbdddb",
    ".bbddddnnndb",
    "bnbbbdddddb.",
    ".bnb.bbddb..",
    "..bnb..bb...",
    "..bnbbbb....",
    "...bnnnnb...",
    "....bbbb...."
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
    const t = frame % 36;
    const age=(t+6)%36;
    const press=(1-Math.cos(age*Math.PI/9))/2;
    const h=Math.round(folds.rows.length-15*press);
    turn(base,33,28,0.27*press*180/Math.PI,0,0,true);
    for(let j=0;j<h;j++){
      const row=folds.rows[Math.floor(j*folds.rows.length/h)];
      for(let i=0;i<row.length;i++) if(row[i]!==".") dot(folds.x+i,18+j-Math.floor(h/2),row[i]);
    }
    paint(nozzle,-5,-2);
    turn(top,33,20,-0.27*press*180/Math.PI,0,0,true);
    paint(hinge);
    if(age%18>3 && age%18<=12) paint(wind,Math.floor((age%18-4)/4)-5,-2);
    return canvas;
  };
})();
return handbellows_iso;
},
function(){
const questscroll_iso = (() => {
  // 依頼の巻き紙　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 98;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const roller = { x: -4, y: -29, rows: [
    "...................................................K.....",
    ".................................................KKHKK...",
    "............................................KKKKKOOOHHK..",
    "..........................................KKGGGJJTTTOHHK.",
    "........................................KKGGYYYGJJTTOJHjK",
    "......................................KKGGYYYYYYGJJTOJHHK",
    "....................................KKGGYYYYYYYYGJJHJJHjK",
    "..................................KKGGYYYIYYYYYYGOJHJHHjK",
    "................................KKGGYYYIIYYYYYYGOJJHHHjjK",
    "..............................KKGGYYYIIYYYYYYYGOOJJHHjjK.",
    "............................KKGGYYYIIYYYYYYYGGOOJJHHjjK..",
    "..........................KKGGYYYIIYYYYYYYGGOOOJJHHjjK...",
    "........................KKGGYYYIIYYYYYYYGGOOOJJJHHjKK....",
    "......................KKGGYYYIIYYYYYYYGGOOOJJJHHHKK......",
    "....................KKGGYYYIIYYYYYYYGGOOOJJJHHHHK........",
    "..................KKGGYYYIIYYYYYYYGGOOOJJJHHHHKK.........",
    "................KKGGYYYIIYYYYYYYGGOOOJJJHHHHKK...........",
    "..............KKGGYYYIIYYYYYYYGGOOOJJJHHHHKK.............",
    "............KKGGYYYIIYYYYYYYGGOOOJJJHHHHKK...............",
    "..........KKGGYYYIIYYYYYYYGGOOOJJJHHHHKK.................",
    "......KKKKGGYYYIIYYYYYYYGGOOOJJJHHHHKK...................",
    ".....KHTTTTYYIIYYYYYYYGGOOOJJJHHHHKK.....................",
    ".....KTTTTTTYYYYYYYYGGOOOJJJHHHHKK.......................",
    "....KHTTTTTTTYYYYYGGOOOJJJHHHHKK.........................",
    "...KJJjjjTTTTHYYGGOOOJJJHHHHKK...........................",
    "..KTTTJJjjTTTHGGOOOJJJHHHHKK.............................",
    ".KTTTTTJJjjTTHOOOJJJHHHHKK...............................",
    "KJTTTTTJJjjTTHOJJJHHHHKK.................................",
    "KJTTTTTJJjjTTHJJHHHHKK...................................",
    "KJJTTTJJJjjTHHHHHHKK.....................................",
    "KjJJJJJJJjjHHHHHKK.......................................",
    "KjjJJJJJjjHHHHKK.........................................",
    ".KjjjJJjjjjKKK...........................................",
    "..KjjjjjjKK..............................................",
    "...KKKKKK................................................"
  ] };
  const paper = { x: 5, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KJTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTIIFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFTTTTTTTTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFTTTTTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIIIFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITTTTTTFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    "KJTITFIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTJK",
    "KJTIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIITTJK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const paw = { x: 8, y: -10, rows: [
    "...................HHH.........",
    "..................HHHHHH...H...",
    ".................HHYYGHH.HHHHH.",
    ".................HYYYGHH.HHGHHH",
    "...........HHH..HYIYYGHHHYYYGHH",
    "..........HHHHHHHYYYGOHHHIYYGHH",
    ".........HHYYGHHHYYGGOHHYYYGGHH",
    ".........HYYYGHHHGYGOHHHYYYGOHH",
    "........HYIYYGHHHGGOOHHHYGGOOH.",
    ".......HHYYYGOHHHHOHH.HHGGGOH..",
    ".......HHYYGGOH.HHHHH.HHOOOHH..",
    ".......HHGYGOHHHHHHH..HHHHHH...",
    ".......HHGGOOHHGGGHGHH..HHH....",
    "....HH.HHHOHHGGGGGGGOOHH.......",
    "...HHHHHHHHHHGGYYGGGGOHH.......",
    "...HYYHHH.HYGYYGGGGGGGHH.......",
    "..HIYYGHHHHGGGGGGGGGGGHH.......",
    ".HHYYGGHHYYGYGGGGGGGGGGH.......",
    ".HYYYGOHHYGYGGGGGGGGGHH........",
    "HHYGGOHHYYYGGGGGGGGGGHH........",
    "HHGGGHHYYYGGGGGGGGGHHH.........",
    "HHHHOHHYYGGGGGGGGOOHH..........",
    "..HHHHGYYGGGGGGOOHHHH..........",
    "....HHGGGGGGGGOOOHHH...........",
    ".....HGGGGGGGOOHHHH............",
    ".....HGGGGGOOOHHHH.............",
    ".....HOOGOOOOHHHH..............",
    "......HHOHOHHHH................",
    "........HHHHH.................."
  ] };
  const seal = { x: 26, y: 11, rows: [
    ".......KKKKKKK........",
    ".....KKPPPPPRRKK......",
    "....KPPPPPPPPRRRK.....",
    "...KPPPPPPPPPRRREK....",
    "..KPPPPPMMMMMRRRREK...",
    ".KPPPPMMPPPPRMMRREEK..",
    ".KPPPMPPPPYPPRRMREEK..",
    "KRPPMMPPPYYGPRRMMEEMK.",
    "KRPPMPPPYYYYGRRRMEEMK.",
    "KRPPMPPYYYYYGGRRMEEMK.",
    "KRRPMPYYYYYYGGGEMEEMK.",
    "KRRRMRPGGGGGGGREMEMMK.",
    "KRRRMRRRGGGGGREEMEMMK.",
    "KERRMMRRRGGGEEEMMMMMK.",
    ".KERRMEEREGEEEEMMMMK..",
    ".KEEERMMEEEEEMMMMMMK..",
    "..KEEEEEMMMMMEMMMMMK..",
    "...KEEEEEEEEMMMMMEMK..",
    "....KMMMMMMMMMMMEEMK..",
    ".....KMMMMMMMMEEEEMK..",
    "......KMEERREEMEEEEMK.",
    "......KMEEREEMMMEEEMK.",
    "......KMMEEEMMKMMMEMK.",
    "......KMMEEMMK.KKMMMK.",
    "......KMMEMMK....KMMMK",
    ".......KMMMK......KKMK",
    ".......KMMK.........K.",
    ".......KMK............",
    "........K............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 24, y + 39, 1, 1);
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
    const age=(t+29)%56;
    const drop=Math.round(34*Math.min(1,Math.max(0,Math.min(age-3,52-age)/10)));
    paint(roller);
    each(paper,(x,y,c,i,j)=>{
      if(j<drop+3) dot(x,5+j-Math.floor(x/2),c);
    });
    if(drop>=33){
      const y=[0,-2,-3,-3,-2,0,1][age-13]||0;
      paint(paw,1,6+y);
    }
    paint(roller,0,9+drop);
    if(age>=20 && age<=40) paint(seal,0,-Math.max(0,24-age)*2);
    return canvas;
  };
})();
return questscroll_iso;
},
function(){
const share_iso = (() => {
  // 共有する　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff"
  };
  const paths = { x: -5, y: -24, rows: [
    ".......................................K.....",
    ".....................................KKbKK...",
    "...................................KKbbcbbK..",
    ".................................KKbbccccbK..",
    "...............................KKbbcccccbbbK.",
    ".............................KKbbccccccbbbaaK",
    "...........................KKbbccdcccbbbbbaaK",
    ".........................KKbbccddccbbbbbbaaaK",
    ".......................KKbbccddccbbbbbbaaaaK.",
    ".....................KKbbccddccbbbbbbaaaaaK..",
    "....................KbbccddccbbbbbbaaaaaaK...",
    "..................KKbbcddccbbbbbbaaaaaaaK....",
    "................KKbbccdccbbbbbbaaaaaaaKK.....",
    "..............KKbbccddcbbbbbbaaaaaaaKK.......",
    "............KKbbccddccbbbbbaaaaaaaKK.........",
    "..........KKbbccddccbbbbbaaaaaaaKK...........",
    "........KKbbccddccbbbbbbaaaaaaKK.............",
    "......KKbbccddccbbbbbbaaaaaaKK...............",
    "....KKbbccddccbbbbbbaaaaaaKK.................",
    "...KbbcccdccbbbbbbaaaaaaKK...................",
    "..KbbcccccbbbbbbaaaaaaaK.....................",
    "..KbccccbbbbbbaaaaaaaKK......................",
    ".KbbbcccccbbaaaaaaaKK........................",
    "KaabbbccccccbbaaaKK..........................",
    "KaabbbbbccdcccbbKK...........................",
    "KaaabbbbbbcddcccbbKK.........................",
    ".KaaaabbbbbbcddcccbbKK.......................",
    "..KaaaaabbbbbbcddcccbbKK.....................",
    "...KaaaaaabbbbbbcddcccbbK....................",
    "....KaaaaaaabbbbbbcddccbbKK..................",
    ".....KKaaaaaaabbbbbbcddccbbKK................",
    ".......KKaaaaaaabbbbbbcddccbbKK..............",
    ".........KKaaaaaaabbbbbccddccbbKK............",
    "...........KKaaaaaaabbbbbccddccbbKK..........",
    ".............KKaaaaaabbbbbbccddccbbKK........",
    "...............KKaaaaaabbbbbbccddccbbKK......",
    ".................KKaaaaaabbbbbbccddccbbKK....",
    "...................KKaaaaaabbbbbbccdcccbbK...",
    ".....................KaaaaaaabbbbbbcccccbbK..",
    "......................KKaaaaaaabbbbbbccccbK..",
    "........................KKaaaaaaabbbbbbcbbbK.",
    "..........................KKaaaaaaabbbbbbbaaK",
    "............................KKaaaaaaabbbbbaaK",
    "..............................KKaaaaaaabaaaaK",
    "................................KKaaaaaaaaaK.",
    "..................................KKaaaaaaK..",
    "....................................KKaaaK...",
    "......................................KKK...."
  ] };
  const node = { x: -12, y: -12, rows: [
    "........KKKKKKKKK........",
    "......KKnnnnnnnddKK......",
    "....KKnndWWnnnnnnddKK....",
    "...KnnnWWWWWnWWnnddcbK...",
    "..KnnnWWWWWnnWWnndddcbK..",
    ".KWnnWWWWWnnnnnnndddccWK.",
    "KWndnnWWnnnnnnnnddddccbWK",
    "KWndnnnnnnnnnnndddddcbbWK",
    "KddddnnnnnnnddddddddcbcdK",
    "KddndddddddddddddddcbbcdK",
    "KdddddddddddddddddcbbccdK",
    "KddcdddddddddddddcbbccddK",
    "KddbcccddddddddcbbbcccddK",
    "KcXdbccccccccbbbbccccddaK",
    "KcdXddbbbbbbbbcccccdddbaK",
    "KcddXXddcccccccccddddbbaK",
    "KcddddXXXddddddddddcbbbaK",
    "KcdddddddXXXXXXXXcccbbbaK",
    "KbddddddddddddddccccbbbaK",
    "KbbdddddddddddddccccbbaaK",
    ".KbcddddddddddddccccbaaK.",
    "..KcccddddddddddcccbaaK..",
    "...KccccddddddddcbbbaK...",
    "....KKccccccccccbbbKK....",
    "......KKccccccccbKK......",
    "........KKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 21, y + 38, 1, 1);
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
    const t = frame % 36;
    paint(paths);
    paint(node,34,-18);
    paint(node);
    paint(node,34,18);
    if(t<15){
      for(const dir of [-1,1]){
        const x=Math.round(34*t/14);
        const y=-2+dir*Math.round(18*t/14);
        disc("d",x,y,3);
        disc("W",x,y,2);
      }
    } else if(t<23){
      const r=5-Math.abs(t-19);
      star(34,-20,r,"W");
      star(34,16,r,"W");
    }
    return canvas;
  };
})();
return share_iso;
}
]);
