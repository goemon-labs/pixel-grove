window.pixelBatch("551-iso",[
function(){
const huladancer_iso = (() => {
  // 南の島のフラダンサー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", s: "#f39964", t: "#ffdab3", p: "#ff90b5",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    J: "#aa5128"
  };
  const legs = { x: 12, y: 37, rows: [
    "..................KKK...........",
    ".................KJJJK..........",
    "................KstsJJK.........",
    "...............KOtttOJJK........",
    "....KKK.......KHOtttOJJHK.......",
    "...KJJJK......KHOtttOJJHK.......",
    "..KstsJJK.....KHOtttOJJHK.......",
    ".KOtttOJJK....KHOtttOJJHK.......",
    "KHOtttOJJHK...KHOtttsJJHK.......",
    "KHOtttOJJHK...KHOstttOJJK.......",
    "KHOtttOJJHK...KHOOtttOJJHK......",
    "KHOtttOJJHK...KHHOtttOJJHK......",
    "KHOtttsJJHK....KHOtttOJJHKKK....",
    "KHOstttOJJK....KHOtttOJJJJJJK...",
    "KHOOtttOJJHK...KHOttttttttsJJK..",
    "KHHOtttOJJHK...KHOtttttttttOJJK.",
    ".KHOtttOJJHKKK.KHOstttttttsOJJHK",
    ".KHOtttOJJJJJJKKHOOOOOOOOOOOJJHK",
    ".KHOttttttttsJJKHHOOOOOOOOOJJHHK",
    ".KHOtttttttttOJJKHHJJJJJJJJJHHK.",
    ".KHOstttttttsOJJHKHHHHHHHHHHHK..",
    ".KHOOOOOOOOOOOJJHKKHHHHHHHHHK...",
    ".KHHOOOOOOOOOJJHHK.KKKKKKKKK....",
    "..KHHJJJJJJJJJHHK...............",
    "...KHHHHHHHHHHHK................",
    "....KHHHHHHHHHK.................",
    ".....KKKKKKKKK.................."
  ] };
  const dancer = { x: -1, y: 0, rows: [
    "...................KKKKKKKKK....................",
    ".........KKKKK..KKKDBBBDDDDDKKK.................",
    "........KPPPRRKKBBBBBBBBBBDDDDDKKK..............",
    ".......KPPPPPREBBBBBBBBBBBBBDDDDDDK.............",
    "....KKKRPPPPPRREBBBBBBBBBBBDDDDDDDDK............",
    "...KPPPRRPPPRRPPPRRBBDDDDDDDDqqDDDDDKK..........",
    "..KPPPPPREPRRPPPPPREDDBBBBBBDqqqqODDDDK.........",
    ".KRPPPPPRRERRPPYYPRREBDDDDDDqqqqqqqqDDDK........",
    ".KPPPPPRRYYYYGPYYRREEDDDDDDDqqqqqqqqqqDK........",
    ".KRPPPRRYYYYYGYYRRREMDDDDDDqqqqqqqqqqqqqK.......",
    ".KRRRRRGYYYYYYOHRREEMDDDDDqqqqsqqqqqqqqqqK......",
    ".KERRRRGYYYYGGOHREEMMDDDqqqqqtssqqqqqqqqqK......",
    "..KEEEEOGGGGGOOHREMMDDDqqqqqttssssqqqqqqqK......",
    "...KMMMMOGGOOOHPRREDDqqqqqqttsssssssqqqqqqK.....",
    "...KPPPPPOOOHHPRREEqqqqqqqtttssssssOOOOJqqK.....",
    "...KRPPPRRREMPRRREMqqqqqqtttsssssssOKKOJJHK.....",
    "...KRRRRRREEMRRREEMqqqttttssssssssOKKWKJJHK.....",
    "...KERRRREEMMRREEMMttttKKKssssssssOKKKKJJHK.....",
    "....KEEEEEMMEEEEMMsssKKKWWKssssssOOKHHKJJHK.....",
    "....KDMMMMMtMMMMMqssssKKWWKsssssOOOOKKJJJHK.....",
    "....KDDDstttssqqqsssssKKKKKssssOOOOOOJJJHHK.....",
    "....KDDDJsssssJqqsssssKHHHKssOOOOOOOPPPPHHK.....",
    ".....KDDDssssJJqsssssssKKKsOOOOOOOOJPPPPHHK.....",
    ".....KDDDJJJJJYYGOPPPPPsOOOOOMMMMJJJJYYGHqK.....",
    ".....KDDDDDHHYYYGOPPPPPOOOOOOMppMJJJYYYGOqK.....",
    "....KqqDDDDDGYYYGOJOOOOOOOOOOOMMJJJGYYYGOJK.....",
    "....KqqqDDDDGGYYGOYYGOOOOOOOJJJJJJJGGYYGOJK.....",
    "....KqqqqDDDOGGOOYYYGOJJJJJJJJJJJYYOGGOOJHqK....",
    "....KqqqqqDDDOOJGYYYGOJYYGJJJJJHYYYGOOJJHqqK....",
    "....KqqqqDBDDDHHGGYYGOYYYGOJYYGGYYYGOHHHqqqK....",
    "....KqqqqDBDqqRPOGGOOGYYYGOYYYGGGYYGOJqqqqqK....",
    "...KqqqqDDBDDRPPPOOJJGGYYGGYYYGOGGOOJHqqqqqK....",
    "...KqqqqDDBDRRPPPPHHHOGGOOGGYYGOOOJJHEMqqqqqKK..",
    "...KqqqqDDBDRRRPPPPPPPOOJJOGGOOJHHHHEMMqqqqqqqK.",
    "...KqqqDDBDDERRRRRRRRRRHHHROOJJHEEEEMMMqqqqqqqqK",
    "..KqqqqDDBDDDERRRRRRRRRRRRRRHHHEEEMMMMqqqqqqqqK.",
    "..KqqqqDBDDDDDEEEEEEEEEEEEEEEEEMMMMMMJqqqqqqqK..",
    ".KqqqqDDDDDDDDDJJMEEEEEEEEEMMMMMMMJJJJqqqqqqqK..",
    ".KqqqqDDqqDDDDDJJJJJJMMMMMMMMMssssJJJJqqqqqqK...",
    "KqqqqqqqqDDDDDDJJJJJJsssssssssssssJJJJqqqqqK....",
    "KqqqqKKqDDDDDDDJJJJJJsssssssssssssJJJJJqqqK.....",
    ".KKKK.KqDDDDqqqJJJJJJsssssssssssssJJJJJqKK......",
    ".....KqDDqqqqqqJJJJJJJJJJJJJJJJJJqqqqKKK........",
    ".....KqqqqqqqqqJJJJJJqqqqqqqqqqqqqKKK...........",
    "....KqqqqqqqqqqqqqqqqqqqqqqqqqqqKK..............",
    ".....KKKqqqqqqqqqqqqqqqqqqqqqKKK................",
    "........KKKKKqqqqqqqqqqqqqKKK...................",
    ".............KKKKKKqqqqKKK......................",
    "...................KKKK........................."
  ] };
  const skirt = { x: 1, y: 32, rows: [
    ".............K...................K.............",
    "............KNKK.K...........K.KKNK............",
    "...........KLNNNKNKK.K.K.K.KKNKNLNNK...........",
    "..........KVLLVNLNNNKNKNKNKNLNLUVLLVK..........",
    ".........KUVVVLLLLVNLNLNLNLUVLLLLVVVNK.........",
    ".........KLVVVVVVVLLLLVUVLLLLVVVVVVVNK.........",
    "........KULUUVVVVVVVVVLLLVVVVVVVVVLUNNK........",
    "........KLUULUULUVVVVVVVVVVVVVUUVUULNNK........",
    ".......KULUULUULULUULVVVVVULUUVULVULUNNK.......",
    ".......KLUULUULUULUULULULVULVUVUUVUULNNK.......",
    ".....KKULUULUULUULULUULUULULVULVULVULUNNKK.....",
    "...KKNLLUULUUULUULULUULVULULUULVUUVUULLNNNKK...",
    "..KNLLUUUULUNLUULUULUULVULUULUULVULVUUULLNNNK..",
    ".KLLUUUNLLUUULUULUULUULUULVULVULVUUVVUUUULLNNK.",
    "KUUUUULLUUULLUUULUULUULUULVULVUULVUUVVNUUUUUNNK",
    "KVUUNUUUUULUUUNLUUULUULUULUUULVUUVVUUVVVNUUNNVK",
    "KVVNNVUUNUUUUNLUUNULUULUUULVUUVVUUVVNUUVVVNNVVK",
    ".KVVVVVNNVUNNUUUNNLUUULUVULVVUUVVNUVVVNNVVVVVK.",
    "..KKKKVVVVVNVVUNNUUUNULUVUUUVVUNVVVNVVVVVKKKK..",
    "......KKKKVVVVVNVVUNNUUUNVUNNVVNVVVVVKKKK......",
    "..........KKKKVVVVVNVVUNNVVNVVVVVKKKK..........",
    "..............KKKKVVVVVNVVVVVKKKK..............",
    "..................KKKKVVVKKKK..................",
    "......................KKK......................"
  ] };
  const rightArm = { x: 30, y: 18, rows: [
    "...................KKKKKKKKK..",
    "..................KJsssssJJJK.",
    ".................KJstttttsJJHK",
    "...............KKJstsstssOOJHK",
    "..............KJsststtOOOOJJHK",
    "............KKJsttstOOOOOJJJHK",
    "........KKKKJsstssOOJJJHHHHHHK",
    "....KKKKJssssttsOOOJJJHHHHHHK.",
    "..KKJssssttttssOOOJJJHHKKKKK..",
    ".KJssttttssssOOOJJJHHHK.......",
    "KHsttssssOOOOOOJJJHHHK........",
    "KOOssOOOOOOOOJJJHHHKK.........",
    "KHOOOOOOOJJJHHHHHHK...........",
    "KHJOOJJJHHHHHHHHKK............",
    "KHHHHHHHHHHHKKKK..............",
    ".KHHHHHHKKKK..................",
    "..KKKKKK......................"
  ] };
  const front = { x: 9, y: 26, rows: [
    "....KKK...................................",
    "...KJJJK..................................",
    "..KstsJJKK................................",
    ".KOtttsJJJK...............................",
    "KHOsttttsJJK..............................",
    "KHOOsttttsJJK....................KKK......",
    "KHHOOsttttsJJKK................KKJJJKK....",
    ".KHHOOOstttsJJJK..........K..KKJsttttsKK..",
    "..KHHOOOsttttsJJKKKKKK...KOKKJsttttttssOK.",
    "...KHHJOOsttttsJJJJJJJKKKOOOsttttttttssOOK",
    "....KHHHOOstttttttttsJJJJHOOOtsttttssssOJK",
    ".....KHHHOOOsttttttttttttHOOOtsssssssOOJJK",
    "......KKHHOOOsttttttttttttHOOOOOOOOOOOJJK.",
    "........KHHJOOOOOOOsttttttHOOOOOJJJJJJKK..",
    ".........KHHHOOOOOOOOOOOOOOHOOOJJHHHKK....",
    "..........KHHHJJJJJOOOOOOOOHOOOHHHHK......",
    "...........KKHHHHHHHJJJJJJJJHOHHHKK.......",
    ".............KHHHHHHHHHHHHHHHHHKK.........",
    "..............KKKKKKHHHHHHHHHKK...........",
    "....................KKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const a=t*Math.PI/24,sway=Math.sin(a);
    paint(legs);
    turn(rightArm,34,30,.33*Math.sin(2*a+1)*180/Math.PI,0,0,true);
    each(dancer,(x,y,c)=>dot(x+Math.round(sway*(y-26)*.11),y,c));
    each(skirt,(x,y,c)=>dot(x+Math.round(sway*(3-(y-38)*.54)),y,c));
    turn(front,14,31,(.29*Math.sin(2*a)-.26)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return huladancer_iso;
},
function(){
const inkking_iso = (() => {
  // 墨吐きのイカ大王　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", m: "#981859", p: "#ff90b5",
    X: "#3bd7bf", u: "#ffcedc", F: "#fff2ce", z: "#9cffe7",
    r: "#de4180", f: "#49266a", Q: "#0b5263"
  };
  const feet = { x: 2, y: 30, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KmpmmmKpmKmpmmmKpmKmpmmmKpmKmpmmmKpmmmK....",
    "...KpppmmKppKpppmmKppKpppmmKppKpppmmKppmmmK...",
    "..KrppprmfKKrppprmfKKrppprmfKKrppprmfKppmmK...",
    "..KrppprmfKKrppprmfKKrppprmfKKrppprmfKpprmfK..",
    "..KrppprmmKKrppprmfKKrppprmfKKrppprmmKprrmfK..",
    "..KrrpppmmKKrppprmmKKrppprmmKKrrpppmmKprpmmmK.",
    "..KfrppprmfKrrpppmmKKrrpppmmKKfrppprmfKpppmmK.",
    "..KfrppprmfKfrppprmfKfrppprmfKfrppprmfKpprrmfK",
    "...KrppprmfKfrppprmfKfrppprmfKKrppprmfKpprmmfK",
    "...KrppprmfKKrppprmfKKrppprmfKKrppprmfKuurmmfK",
    "...KppprrmfKKrppprmfKKrppprmfKKppprrmfKuummfK.",
    "..KrppprpmmmKrppprmfKKrppprmfKrppprpmmmKmmmfK.",
    "..KppprpppmmKppprrmfKKppprrmfKppprpppmmKmmfK..",
    ".KrpppppprrKrppprpmmKrppprpmKrpppppprrmfKfK...",
    ".KppppppprmKppprpppmKppprpppKppppppprmmfKK....",
    "KrrpppuuurKrpppppprKrppppppKrrpppuuurmmfK.....",
    "KfrrrpuuumKppppppprKpppppppKfrrrpuuummfK......",
    "KfmrrrrrmKrrpppuuuKrrpppuuuKfmrrrrrmmmfK......",
    ".KffmrrmmKfrrrpuuuKfrrrpuuumKffmrrmmmfK.......",
    "..KffffffKfmrrrrrmKfmrrrrrmmmKfffffffK........",
    "...KKffffKKffmrrmmmKffmrrmmmfKKKffffK.........",
    ".....KKKK..KfffffffKKfffffffK...KKKK..........",
    "............KKffffK..KKffffK..................",
    "..............KKKK.....KKKK..................."
  ] };
  const king = { x: 0, y: -1, rows: [
    "...................K............................",
    "..................KfKK..........................",
    ".................KfmffK.........................",
    ".................KmmmffK........................",
    "................KfmrmmffKK......................",
    "...............KfmrrrmmfffK.....................",
    "...............KmmprrrmmfffK....................",
    "..............KfmppprrrmmfffK...................",
    "..............KmmpppprrmmmfffK..................",
    ".............KmmpppppprrmmmmffK.................",
    "............KfmmppppprrrrmmmmffK................",
    "............KmmppuppprrrrrmmmmffK...............",
    "...........KmmppuppprrrrrrrmmmmffK..............",
    "......K...KfmmppuppprrrrrrYYYGGmffK.....K.......",
    ".....KOKK.KmmppuppprrrrrrYYYQYGGmffK..KKOK......",
    "....KGOOOKmmmpuppprrrrrrYYYQXQGGGmffKKOGOOK.....",
    "...KHHGGOOmmppuppprrrrrYYYQzzXQGGOmfOGGOOHHK....",
    "....KHHOGOOOpuppprrrrrrYYYXzzXXGGOOGGOOOHHK.....",
    ".....KHHHGGOOOppprrrrrGYYXXzzXXXOOHOOOHHHK......",
    "......KHHHOGGOOOOOrrrrGGQQXXXXXQQOHOHHHHK.K.....",
    "......KmmHHHOGGGGOOOOOOGGQQXXXQQOHHHHHfffKKK....",
    ".....KmmmpHHHHOOOGGGGGGGGGQQXQQOOHHHmmmfKKKKK...",
    "....KmmmmpppHHHHHHOOOOOOGGGQQQOOHHmmmmmKKKKK....",
    "....KmmmpppppKHHHHHHHHHHOOOOQOOHHrFFFFKKKKffK...",
    "...KmmmrppppKKKKKrHHHHHHHOOOOHHHFFFFKKKKFmfffK..",
    "..KmmmmrppprrKKKKKKrrrrrHHHHHHHFFFFKKKKKFFfffK..",
    "..KmmmrpppprrrrKKKKKKKFFrrrrrrrFFKKKKKWWKFmfffK.",
    ".KmmmmrpppprrrrrrKKKKKKKFFrrrrFFKKKKKKWWKKFmffK.",
    ".KmmmrrpppmrrrrrFFFKKKKKKKFrrrFKKKKKKKKKKKFmfffK",
    "KffmmmppppmrrrrrFFFFFKKKKKKKrrFFKFFKKKKKKKFffffK",
    "KffmmmppppmrrrrFFFFFKKKWKKKKKrFFFFFKKKKKKKFfffK.",
    ".KffmmmpppmmrrrFFFFFKKKKKKKKmmFFFFFKKKKKKKFffK..",
    ".KffmmmrppmmmrrFFFFFKKKKKKKFmmmFFFFFKKKKKFffK...",
    "..KffmmmrppmmmmFFFFFKKKKKKKFmmmFFFFFFKKKFFKK....",
    "..KffmmmmrpmmmmFFFFFKKKKKKKFmmmmFFDDDDKKKfK.....",
    "...KffmmmrrmmmmmFFFFFKKKKKFmmmmmDDDDKKKKKKKK....",
    "...KffmmmmrrmmmmFFFFFFKKKFFmmmDDDDDKKKKKKKKKK...",
    "....KffmmmrrrmmmmFFFFFFFFFmmmDDDDDDKKKKKKKKKK...",
    "....KffmmmmrrrfmmmmFFFFFmmmmDDDDDDDKKKKKKKKKK...",
    ".....KffmmmmmmrffmmmmmmmmfffDDDDDDDDKKKKKKKK....",
    ".....KffmmmmmmmmffffffffffffDDDDDDDDDDKKKKK.....",
    "......KffffmmmmmmmffffffffffDDDDDDDDDDDKK.......",
    "......KffffffffmmmmmmfffffffffDDDDDDDKK.........",
    ".......KKKffffffffffmmmmfffffKKKKKKKK...........",
    "..........KKKKKffffffffffffKK...................",
    "...............KKKKKffffKKK.....................",
    "....................KKKK........................"
  ] };
  const armA = { x: 13, y: 33, rows: [
    "...KKK.....................",
    "..KmmmK....................",
    ".KrprmmKK..................",
    "KfrrprmmmK.................",
    "KfrrrpprmmKK...............",
    "KffrrrrprmmmKK....K........",
    ".KffrrrrpprmmmKKKKmKKKK....",
    "..KffmrrrrpprmmmuuuuuppKK..",
    "...KfffrrrrrpppuuuuuuppprK.",
    "....KfffmrrrrmuuuuuuupprrK.",
    ".....KKfffmrrmpuuuupppprrmK",
    ".......KffffmmppppppprrrfmK",
    "........KKfffmrrppprrrfffmK",
    "..........KKffmmrrrrfffmmmK",
    "............KKfmmmmmmmmmmK.",
    "..............KKmmmmmmmmK..",
    "................KKKKmKKK...",
    "....................K......"
  ] };
  const armB = { x: 29, y: 25, rows: [
    ".................KKKKK.....",
    "...............KKpupppKK...",
    "..............KpuuuuupprK..",
    ".............KpuuuuuupprmK.",
    ".............KuuuuuuppprmK.",
    "............KpuuuuuppprrmfK",
    "............KppppppppprrmfK",
    ".........KKKKrpppppprrrmmfK",
    "...KKKKKKppppprrpprrrrmmfK.",
    "..KpppppppppppmrrrrrmmmffK.",
    ".KpppppppppppprmmmmmmfffK..",
    "KfrpppppprrrrrrmmfffffKK...",
    "KfrrrrrrrrmmmmmmffKKKK.....",
    "KffmmmmmmmmffffffK.........",
    ".KffffffffffffffK..........",
    "..KffffffffKKKKK...........",
    "...KKKKKKKK................"
  ] };
  const ink = { x: 30, y: 29, rows: [
    ".......KK.......",
    ".....KKqDKKK....",
    "....KBBBBBDDK...",
    "...KBBBSSBDDqK..",
    "..KDBSSBBBDDqqK.",
    "..KBBBBBBDDDqqK.",
    ".KqDBBBBDDDDqKK.",
    "KqqDDDDDDDDqqKqK",
    ".KqqDDDDDqqqKKK.",
    "..KqqqqqqqqKKK..",
    "...KKKqqKKKKqK..",
    ".....KqqKqqqK...",
    "......KKqqqK....",
    "........KKK....."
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
    const t = frame % 60;
    const k=(t+27)%60;
    const thrust=Math.max(0,Math.min(1,(k-10)/7,(35-k)/12));
    const x=-Math.round(5*Math.max(0,Math.min(1,(k-19)/6,(50-k)/19)));
    const y=Math.round(2*Math.sin(t*Math.PI/30));
    each(feet,(i,j,c,u,v)=>dot(i+x+Math.round(Math.sin(t*Math.PI/10)*v*.16),j+y,c));
    turn(armB,33,37,(.78-1.12*thrust)*180/Math.PI,x,y,true);
    paint(king,x,y);
    turn(armA,17,37,(.61-.88*thrust)*180/Math.PI,x,y,true);
    if(k>=17&&k<=32){
      const age=k-17;
      paint(ink,age-1,y+Math.round(age*age*.043));
      if(age>5)disc("D",29+age,37+y+Math.round(age*.25),2);
    }
    return canvas;
  };
})();
return inkking_iso;
},
function(){
const fennec_iso = (() => {
  // 砂漠のフェネック　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", q: "#363047", T: "#ea9647",
    u: "#ffcedc", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const body = { x: -4, y: 21, rows: [
    "......K..........................................................",
    ".....KKK.........................................................",
    "....KKqKK........................................................",
    "....KKqqKK.......................................................",
    "...KKqqqKK.......................................................",
    "...KKqDqqKK......................................................",
    "..KKqqDqqqKKKKKK........KKKKKKKKK................................",
    "..KKqDDDqqKKKKKKK...KKKKTTTTTTTTTKKKK............................",
    "..KKqDDDqqqqqqqqKKKKTIIIIIIIITTTTTTTOKKK.........................",
    ".KKqqDDDqqqqDDqqKTIIIIIIIIIIIIITTTTTTTOOKK.......................",
    ".KKqDDDDDqDDDDqqKIIIIIIIIIIIIIIITTTTTTTOOOKK.....................",
    "KKqqDDDDDDDDDDqqKIIIIIIIIIIIIIIITTTTTTTOOOOOK....................",
    "KKqqDDDDDDDDDDDqKIIIIIIIIIIIIIIITTTTTTTTOOOOOK...................",
    "KKqqDDDDDDDDDDDqKIIIIIIIIIIIIIIITFFFFFTTOOOOOOK..................",
    "KKqqDDDDDDDDDDDqqKIIIIIIIIIIIFFFFFFFFFFFFIOOOOHK.................",
    ".KKqqDDDDDDqqqDqqKIIIIIIIIIFFFFFFFFFFFFFFFIIOOOK.................",
    ".KKqqDDDDDDqqqqqqKIIIIIIIIFFFFFFFFFFFFFFFFFIIOOHK................",
    "KKHqqDDqqDDqqqqqqKIIIIIIIFFFFFFFFFFFFFFFFFFIIIOHK................",
    "KKHqqDqqqDqqqqqqqKIIIIIIFFFFFFFFFFFFFFFFFFFIIITHK................",
    "KKHqqqqqqDqqqqqqqKTTTTTFFFFFFFFFFFFFFFFFFFFIIITTK................",
    "KKHqqqqqqqqqIIqqqKTTTTTFFFFFFFFFHHHFFFFFFFFIIIITK................",
    "KKHTqqqqqqqqIITJJHKTTTFFFFFFFFFHJJJHFFFFFFJJJJTTOK...............",
    "KKHOqqqIqqqIIIITJJKTTKKKKKKKKKKIIIJJHFFFFTIITJJJJJKKKK...KKKK....",
    "KKHOqIIIIqqIIIIITJJKKTTTTTTTTJJKKFIJJHFFOIIIIIIITJJJJJKKKJJJJK...",
    "KKHOTIIIIIqIIIIIITTTTIIIIIIIITTJJKFIJJHHOTIIIIIIIIIITJJJTIITJJK..",
    ".KKHTIIIIIIIIIIIIIIIIIIIIIIIIIITJJKFIJJHOOOTIIIIIIIIIIIIIIIIOJJK.",
    ".KKHOTIIIIIIIIIIIIIIIIIIIIIIIIITOJHKITJJHOOOOOOTIIIIIIIIIIITOJJHK",
    ".KKHOTIIIIIIIIIIIIIIIIIIIIIIIIIITJJKFIJJHHJOOOOOOOOTIIIIITOOOJJHK",
    ".KKHOOTIIIIIIIIIIIIIIIIIIIIIIIIITJJHKFIJJHHHHHHHHHHHHHOOOOOOJJHHK",
    "..KKHOOTTIIIIIIIIIIIIIIIIIIIIIIITJJHKFFIJJJJJJJJJJJJJJHOOOJJJHHK.",
    "..KKHHOOOTIIIIIIIIIIIIIIIIIIIIITOJJHKFFIIIIIIIIIIIIIIJJHJJJHHHK..",
    "...KKHHOOOTIIIIIIIIIIIIIIIIIIIITOJJHKFFFFFFFFFFFFFFFFIJJHHHHHK...",
    "....KKHHHOOTTIIIIIIIIIIIIIIIITTOOJHHKFFFFFFFFFFFFFFFFITJJHHKK....",
    ".....KKHHHOOOTTIIIIIIIITTTTTTOOOJJHKIFFFFFFFFFFFFFOFFOTJJHK......",
    "......KKKHHOOOOTTTTTTTTOOOOOOOOJJHHKTIIIIIIIIIIIIIOIIOTJJHK......",
    ".......KKKHHHOOOOOOOOOOOOJJJJJJHHHKHTTTTTTTTTTTTTTOTTOJJHHK......",
    ".........KKHHHHJJJJJJJJJJHHHHHHHHKHHHTTTTTTTTTTTTTOTTJJHHHK......",
    "..........KKKHHHHHHHHHHHHHHHHHHKKKKHHHJJJJJJJJJJJJJJJJHHHK.......",
    "...........KKKKHHHHHHHHHHKKKKKKKK..KHHHHHHHHHHHHHHHHHHHHK........",
    ".............KKKKKKKKKKKKKKKKKK.....KHHHHHHHHHHHHHHHHHHK.........",
    "...............KKKKKKKKKK............KKKKKKKKKKKKKKKKKK.........."
  ] };
  const farEar = { x: 32, y: 0, rows: [
    "...................KKKKKK..",
    "..................KHHHHHHK.",
    "................KKHHHTHHHK.",
    "...............KHHHHTTITHHK",
    "..............KHHHTTIIITHHK",
    "............KKHHHTTIIIITHHK",
    "...........KHHHHTIIIIPITHHK",
    "..........KHHHHTIIIIPPTTHHK",
    "........KKHHHTIIIIPPPPTHHK.",
    ".......KHHHHTIIIIPPPPITHHK.",
    "......KHHHHTIIIIPPPPPITHHK.",
    "......KHHHTTIIPPPPuPPITHHK.",
    ".....KHHHHTIIPPPPuuPPITHHK.",
    ".....KHHHTIIPPPPuuuPPITHHK.",
    "....KHHHTTIIPPPPuuPPIITHK..",
    "....KHHTTIIPPPPuuuPPITTHK..",
    "...KHHHTIIIPPPuuuuPPITHHK..",
    "...KHHTTIIPPPuuuuuPPITHHK..",
    "..KHHTTIIIPPuuuuuPPIITHHK..",
    "..KHTTIIIIPuuuuuuPPITTHHK..",
    ".KHHTTIIIPPuuuuuuPPITTHK...",
    ".KHTTIIIIPuuuuuPPPITTHHK...",
    "KHHHTTTIPuuPPPPPPPTTHHHK...",
    ".KHHHHTTPPPPPPPPPITHHHHK...",
    "..KHHHHHTTPPPPPPPTTHHHK....",
    "...KHHHHHHTTTTPPTTHHHK.....",
    "....KHHHHHHHTTTTTHHHK......",
    ".....KHHHHHHHHTTHHKK.......",
    "......KHHHHHHHHHHK.........",
    ".......KKKKHHHHHK..........",
    "...........KKKKK..........."
  ] };
  const nearEar = { x: 6, y: -1, rows: [
    "...KK.........................",
    "..KHHKKKK.....................",
    "..KHHHHHHKKK..................",
    ".KHTTTTTHHHHK.................",
    ".KHTTITTTTHHHK................",
    "KHHTTIIITTTHHHKK..............",
    "KHHTTIIIITTTHHHHK.............",
    "KHHTIIPIIIITTTHHHK............",
    ".KHTIIPPPIIIITTHHHK...........",
    ".KHTIIPPPPIIIITTTHHK..........",
    ".KHTIIPPPPPPIIIITTHHKK........",
    ".KHTTIPPuPPPPIIIITTHHHK.......",
    ".KHTTIIPuuuPPPIIIITTTHHK......",
    "..KHTIIPPuuuPPPPIIITTTHHK.....",
    "..KHTIIPPuuuuuPPPIITTTHHK.....",
    "..KHTTIPPuuuuuuuPPPITTTHHK....",
    "..KHHTIPPPuuuuuuuPPPITTHHK....",
    "..KHHTIPPPuuuuuuuPPPIITTHHK...",
    "..KHHTIIPPPuuuuuuuPPIITTHHK...",
    "...KHHTIPPPuuuuuuuPPPIITHHK...",
    "...KHHTIIPPPuuuuuuPPPIIITHHK..",
    "...KHHTIIIPPPuuuuuuPPIIIIHHK..",
    "....KHHTIIPPPPuuFuuPPIIIIHHK..",
    "....KHHTIIIPFPuuFFFPPIIIIIHHK.",
    ".....KHHTIIPFFFuPFPFFPIIITHHK.",
    ".....KHHHTIIPFPFFFPPPFIIITTHHK",
    "......KHHTTIIFPPPFPPPPIITTTHHK",
    "......KHHHTIIFPPPPPPIIITTTHHK.",
    ".......KHHHTIIIIPPIIIITTTHHK..",
    ".......KHHHHTTIIIIIIIITTHKK...",
    "........KHHHTTTTIIIIITTHK.....",
    "........KHHHHTTTTTIITTHK......",
    ".........KHHHHHHHTTTTHK.......",
    "..........KKHHHHHHHHHK........",
    "............KKHHHHHKK.........",
    "..............KKHHK...........",
    "................KK............"
  ] };
  const face = { x: 15, y: 18, rows: [
    "................KKKKKKKKKKKKK...............",
    "..............KKTTTTTTTTTTTTOKK.............",
    "............KKTIIIIIIIIITTTTTTOKK...........",
    "..........KKIIIIIIIFFFIIITTTTTTOOKK.........",
    ".........KTIIIIIFFFIIIIIIITTTTTTOOOK........",
    "........KIIIIIFFIIIIIIIIIITTTTTTTOOOK.......",
    ".......KTIIIFFIIIIIIIIIIIITITTTTTOOOJK......",
    "......KTIIIFIIIIIIIIIIIIIIIITTTTTOOOOJK.....",
    ".....KTIIIIIIIIIIIIIIIIIIIIITTTTTOOOOJJK....",
    ".....KTIIIIIIIIIIIIIIIIIIIIIITTTTOOOOJJK....",
    "....KTTIIIIIIIIIIIIIIIIIIIIIITTTTOOOOJJJK...",
    "....KTTIIIIIIIIIIIIIIIIIIIIIITTTOOOOOJJJK...",
    "...KTTTIIIIIIIIIIIIIIITIIIIIITTTOOOOOJJJHK..",
    "...KTTTTIIIIIIIIIIIIITTTIIIIIITOOOOOOJJJHK..",
    "...KTTTTTIIIIIIIIIITTTTTIIIIIIOOOOOOJJJJHK..",
    "...KTTTTTTTTTTTTTTTTTTTTIIIIIIOOOOOJJJJHHK..",
    "...KIIIIIIIIITTTTTTTTTTTIIIIIIOOOOOJJJJIIIK.",
    "..KIIIIIIIFFFFITTTTTTTTTIIIIFFFFFOJIIIIIIK..",
    ".KIIIFFFFFFFFFFFTTTTTTTTIFFFDDDDFFFFFFFIHKK.",
    "KIIIIIFFFFFPPPPPPITTTTTFFFFKWWKKKFFFFFIIIIIK",
    ".KKKIIIIFFFPPPPPPFFIIIIFFFFFKKKKFFFFFFFFFIK.",
    "..KIIIFFFFFFFFFFFFFFFIFFFFFFFKKFFFFFFFFFIK..",
    ".KIIIIIFFFFFFFFFFFFFFFFFFFFFFHFFFFFFFFIIK...",
    "..KKIIIIIFFFFFFFFFFFFFFFFFFFHFHHFFFFFFIIK...",
    "....KKIIIIIFFFFFFFFFFFFFFFFFFFFFFFFFIIIK....",
    "......KKIIIIIFFFFFFFFFFFFFFFFFFFFFIIIIK.....",
    "........KKJIIIIIFFFFFFFFFFFFFFFFIIIIIK......",
    "..........KKHJIIIIFFFFFFFFFFFIIIIIIKK.......",
    "............KKHHIIIIIFFFFIIIIIIIKKK.........",
    "..............KKHHHIIIIIIIIIHKKK............",
    "................KKKKKKIIIKKKK...............",
    "......................KKK..................."
  ] };
  const eyes = { x: 31, y: 28, rows: [
    "..................KK.",
    ".................KKWK",
    ".KKK.............KKKK",
    "KKWWK............KJJK",
    "KKWWK.............KK.",
    "KKKKK................",
    "KJJJK................",
    ".KKK................."
  ] };
  const blink = { x: 30, y: 31, rows: [
    ".......................H",
    "..................H..HH.",
    ".......H...........HH...",
    "H.....H.................",
    ".HHHHH.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const k=(t+31)%60;
    const level=delay=>Math.max(0,Math.min(1,(k-delay)/9,(57-k)/10));
    const y=Math.round(7*(1-level(14)));
    paint(body,3);
    turn(farEar,41,24,.66*(1-level(3))*180/Math.PI,-5,y,true);
    turn(nearEar,27,27,-.59*(1-level(12))*180/Math.PI,3,y,true);
    paint(face,0,y);
    paint(k<15||k>=51?blink:eyes,0,y);
    return canvas;
  };
})();
return fennec_iso;
},
function(){
const lionshield_iso = (() => {
  // 折り畳み式の大盾　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", m: "#571e33",
    t: "#de2d3e", p: "#ff635d", h: "#512531", I: "#ffdf9e"
  };
  const left = { x: -1, y: 2, rows: [
    "..........KK......................",
    "........KKMMKK....................",
    ".......KMMEEMMKK..................",
    ".....KKMEEPRREMMKKK...............",
    "...KKMEERPPPPRREMMMKK.............",
    "..KMEERPPCPPPPPRREMMMKKK..........",
    ".KMERRPWWWCAPPPPRRREMMMMKK........",
    ".KMERPCWWWCABPPPRRRRREMMMMKK......",
    "KmMERPCCCCCABPPRRRRRRRREMMMMKK....",
    "KmMERPACCAABDPPRRRRRRRRRREMMMMK...",
    "KmMMEPPBABBDPPPRRRRRRRRRRRREMMK...",
    "KmMMERPPPDPHPPRRRRRRRRRRRRREMMK...",
    "KmMMERPPPPPHHPRRRRRRRRRRRRREMMK...",
    "KmmMERPPPPPPHHHRRRRRRRRRRRREMMK...",
    "KmmMERPPPPPPHGHHRRRRRRRRRREEMMK...",
    "KmmMERPPPPPPHGGHHRRRRRRRRREEMMK...",
    ".KmMEEPPHPPPPHYGGHHRRRRRRREEMMK...",
    ".KmMEERPHHHPRHGYGGHHRRRRRREEEMMK..",
    ".KmMMERPPHHHRHHGYGGHHRRRRREEEMMK..",
    ".KmMMERPPHHGHHHGGYGGGHHRRREEEMMK..",
    ".KmMMERPPPHHGGHHGGYGGGHHREEEEMMK..",
    ".KmMMERPPPHHGGGHGGGYGGGHHEEEEMMK..",
    ".KmMMEEPPPRHHGGGGGGGYYGGGHHEEMMK..",
    ".KmMMEERPPRHHGGGGGGGGGYYGGHHEMMK..",
    ".KmMMEERPPRHHHGGGGGGGGGGYYHHEMMK..",
    ".KmMMEERPRRRHHGOGGGGGGGGGGHHEMMK..",
    ".KmmMMERPRRRHHHGOOGGGGGGGGHHEMMK..",
    ".KmmMMERRRRRRHHGGGOOGGGGGGHEEMMK..",
    ".KmmMMEERRRRRHHHGGGGOOGGGGHEEMMK..",
    "..KmMMEERPRRRRHHHHGGGGOOGGHEEMMK..",
    "..KmMMEERPRRRRRRHHHHGGGGOOHEEEMK..",
    "..KmMMMERRPRRRRRRHHHHGGGGGHEEEMMK.",
    "..KmMMMEERPYYGRRRRRHHHHGGGHEEEMMK.",
    "..KmmMMMEEYYYGORRRRRHHHHHGEEEEMMK.",
    "..KmmMMMEEGYGGORRRRRRRHHHHEEEEMMK.",
    "..KmmmMMMEGGGOHRRRRRRRRHHHEEEEMMK.",
    "...KmmmMMEEOOHPRRRRRRRREEHEEEEMMK.",
    "...KmmmMMMEEEEEPPRRRRRREEEEEEEMMK.",
    "....KmmmMMEEEEEEEPPRRREEEEEEEEMMK.",
    ".....KmmmMMEEEEEEEEPRREEEEEEEEMMK.",
    ".....KmmmMMMMEEEEEEEEREEEEEEEEMMK.",
    "......KmmmMMMMMEEEEEEEEEEEEEEEMMK.",
    ".......KmmmMMMMMMEEEEEEEEEEEEEMMK.",
    ".......KmmmmmMMMMMMEEEEEEEEEEEEMK.",
    "........KmmmmmmMMMMMEEEEEEEEEEEMK.",
    ".........KmmmmmmmMMMMMEEEEEEEEEMMK",
    "..........KKmmmmmmmMMMMMEEEEEEEMMK",
    "............KKmmmmmmmMMMMMEEEEEMMK",
    "..............KKmmmmmmmMMMMMEEEMMK",
    "................KKmmmmmmmMMMMMEMMK",
    "..................KKmmmmmmmMMMMMMK",
    "....................KKmmmmmmmMMMMK",
    "......................KKmmmmmmmMMK",
    "........................KKmmmmmmmK",
    "..........................KKmmmmK.",
    "............................KKmmK.",
    "..............................KK.."
  ] };
  const right = { x: 29, y: 0, rows: [
    ".......................KK.........",
    ".....................KKMMKK.......",
    "...................KKMMEEMMK......",
    "................KKKMMEttpEEMKK....",
    "..............KKMMMEttpppptEEMKK..",
    "...........KKKMMMEttpppppCpptEEMK.",
    ".........KKMMMMEtttppppACWWWpttEMK",
    ".......KKMMMMEtttttpppBACWWWCptEMK",
    ".....KKMMMMEttttttttppBACCCCCptEMK",
    "....KMMMMEttttttttttppDBAACCAptEMK",
    "....KMMEttttttttttttpppDBBABppEMMK",
    "...KmMMEtttttttttttttppHpDppptEMMK",
    "...KmMMEtttttttttttttpHHppppptEMMK",
    "...KmMMEttttttttttttHHHpppppptEMmK",
    "...KmMMEEttttttttttHHGHpppppptEMK.",
    "...KmMMEEtttttttttHHGGHpppppptEMK.",
    "...KmMMEEtttttttHHGGYHppppHppEEMK.",
    "...KMMEEEttttttHHGGYGHtpHHHptEEMK.",
    "...KMMEEEtttttHHGGYGHHtHHHpptEMMK.",
    "..KmMMEEEtttHHGGGYGGHHHGHHpptEMMK.",
    "..KmMMEEEEtHHGGGYGGHHGGHHppptEMMK.",
    "..KmMMEEEEHHGGGYGGGHGGGHHppptEMMK.",
    "..KmMMEEHHGGGYYGGGGGGGHHtpppEEMMK.",
    "..KmMMEHHGGYYGGGGGGGGGHHtpptEEMMK.",
    "..KmMMEHHYYGGGGGGGGGGHHHtpptEEMMK.",
    "..KmMMEHHGGGGGGGGGGOGHHtttptEEMMK.",
    "..KmMMEHHGGGGGGGGOOGHHHtttptEMMmK.",
    "..KmMMEEHGGGGGGOOGGGHHttttttEMMK..",
    "..KmMMEEHGGGGOOGGGGHHHtttttEEMMK..",
    "..KmMMEEHGGOOGGGGHHHHttttptEEMMK..",
    "..KmMEEEHOOGGGGHHHHttttttptEEMMK..",
    "..KMMEEEHGGGGGHHHHttttttpttEMMMK..",
    "..KMMEEEHGGGHHHHtttttGYYptEEMMMK..",
    ".KmMMEEEEGHHHHHtttttOGYYYEEMMMmK..",
    ".KmMMEEEEHHHHtttttttOGGYGEEMMMK...",
    ".KmMMEEEEHHHttttttttHOGGGEMMMmK...",
    ".KmMMEEEEHEEttttttttpHOOEEMMmK....",
    ".KmMMEEEEEEEttttttppEEEEEMMMmK....",
    ".KmMMEEEEEEEEtttppEEEEEEEMMmK.....",
    ".KmMMEEEEEEEEttpEEEEEEEEMMmK......",
    ".KmMMEEEEEEEEtEEEEEEEEMMMMmK......",
    ".KmMMEEEEEEEEEEEEEEEMMMMMmK.......",
    ".KmMMEEEEEEEEEEEEEMMMMMMmK........",
    ".KmMEEEEEEEEEEEEMMMMMMmmmK........",
    ".KmMEEEEEEEEEEEMMMMMmmmmK.........",
    ".KMMEEEEEEEEEMMMMMmmmmmK..........",
    ".KMMEEEEEEEMMMMMmmmmmKK...........",
    "KmMMEEEEEMMMMMmmmmmKK.............",
    "KmMMEEEMMMMMmmmmmKK...............",
    "KmMMEMMMMMmmmmmKK.................",
    "KmMMMMMMmmmmmKK...................",
    "KmMMMMmmmmmKK.....................",
    "KmMMmmmmmKK.......................",
    "KmmmmmmKK.........................",
    "KmmmmKK...........................",
    "KmmKK.............................",
    ".KK..............................."
  ] };
  const crest = { x: 11, y: -1, rows: [
    ".....................K.....................",
    "...................KKHKK...................",
    ".................KKHHYHHKK.................",
    "...............KKHHYYGYYHHKK...............",
    "..............KhHYYGGhhGYYHHKK.............",
    "............KKHGYGGDhHHhGGYYHHKK...........",
    "..........KKHHYYGDDhHHHHhqGGYYHHKK.........",
    "........KKHHYYGDDDhHHGGHHhqqGGYYHHKK.......",
    ".......KhHGYGGDDDhHHGEEGHhqqqqGGYGHHK......",
    ".....KKHGYYGDDDDDhHGEEEEGHhqqqqqGGGGHK.....",
    "...KKHGYYGDDDDDDhHGGPPEEGGHhqqqqqqGGHK.....",
    "..KhHGYGDDDDDDDhHGGEPPEEEGGHhqqqqqGGHK.....",
    ".KhhHGGDDDDDDDhHGGEEEEEEGGHhqqqhhhhhHK.....",
    "KhhhHGGDDDDDhDDhHGGEEEEGGHhhhhhHYYGGhK.....",
    "KhhhHGGDDDDDHhhhhHGGEEGGHGGHHHHYYYYGGhK....",
    "KhhhHGGhhhhhHHHHGYHGGEGHGGGGOOYYYYYGGOhK...",
    "KhhhHGhYYYGGGOYYYYYHGGHYYGGGGGYYOOOGGOHhK..",
    "KhhhHhYYYYYGGYYYYYYYHGYYYYGGGGOYOOOHGOHhK..",
    "KhhhhYYYYYYGYYYYYYYYYHYYYYGGGGGOOOOHhOHhK..",
    "KhhhGYYYOOOGYYYYYYYYYYYYYYGGGGGOOOHHhOHhK..",
    "KhhhGYYOOOOYYYYYYYYYYYYYYYGGGGGOOOHhhHHhK..",
    "KhhhGYOOOOYYYYYYYYYYYYYYYGGGGGGOYYHhHHhK...",
    "KhhhGGOOOGYYYYYYYYYYYYYYYGGGGGGOHHHHHhK....",
    "KhhhOGHHHYYYYYYYYYYYYYYYGGGGGYYYHOHHHhK....",
    ".KhhhOOHGYYYYYYYYYYYYYYGGYYYYHHHHOHHhhK....",
    ".KhhhhOOGHHYHHYYYYYYYYGYYHHHHHHHOHHHHHhK...",
    ".KhhhhHHGYHHHHHHHHYYYYGHHHHHHHHHOHHHHHHhK..",
    ".KhhhhHHGGHHHHHHHHHHGGGGHHHHHHHHHHHOOOHHhK.",
    ".KhhhHHHGGGHHHHHHHHGGGGGHHHHHHHOHHHOOOOHHhK",
    ".KhhHHHOGGGHHHHHHHHGGGGGGHHHOOOOHHHOOOHHhK.",
    ".KhHHOOOGGGGGGGHHHGGGGhhhhYIIOOHHHOOHHHhK..",
    ".KHHOOOOGGGGGGYYYhhhhhhhhYYYIIOHHHOHHHhK...",
    "KhhHHOOOOGGGYYYYYYhhhhhhYYYYIIIOHHHHhhK....",
    ".KhhHHHHHOGGYYYYYYIhhhhYYYYIIIOOHHHHHhK....",
    ".KhhhHHHHOOYYYYYYIIIhhYYYYIIIIOHOHOHHhK....",
    ".KhhhhhHHOOYYYYYIIIIOHIIIIIIIOOHOOOOHHhK...",
    ".KhhhhHHOOOIIIIIIIIOOHHIIIIOOOHHOOOOOHhK...",
    ".KhhhhHOOOOIIIIIIOOOHHOHHOOOHHHOOOHHHHhK...",
    ".KhhhhHOOOOOOOOOOOHHHHHHHHHHHOOOHHHHHHhK...",
    ".KhhhHOOOOHHOOHHHHHHHHYYOOOHHHHHHHHhhhK....",
    ".KhhhHHHHOHHOOOOOOOOYYHOOOOOHHHHhhhHKK.....",
    ".KhhhHHHHHHHOOOOOOOOHOHOOOOOHOOHhGGHK......",
    ".KhhhhhhHHHHOOOOOOOOHOHHHOOOOOOHhGGHK......",
    ".KhhhhHGhhhHOOOOOOOHHOHHHHHHHOOHhGGHK......",
    ".KhhhhHGGGhHOOOHHHHHHOOHHHHHHHHHhGGHK......",
    "..KhhhHGGGhHHHHHHHHHOOHHHhHHHHHHhGGHK......",
    "..KhhhHHGGhHHHHHHhHHHOHHHhhhhHHHqGGHK......",
    "..KhhhHHGGhHHHhhhhHHHHHHhqqqqhhhqGGHK......",
    "..KhhhHHGGhHhhDDDDhHHHHhqqqqOqqqqGGHK......",
    "..KhhhHHGGDhDDOODDDhHHhqqqOOqqqqGGGHK......",
    "..KhhhHHGGDDDDDDODDDhHqqqOqqqqqGGGHHK......",
    "..KhhhHHGGGDDDDDDOODDhqqOqqqqGGGGHHK.......",
    "..KhhhHHGGGGGDDDDDDOODOOqqqqGGGHHHK........",
    "..KhhhHHHGGGGGqDDDDDDOqqqqqGGGHHhK.........",
    "..KhhhhHHHHGGGGGqDDDDDqqqqGGGHHKK..........",
    "..KhhhhhhHHHHGGGGGqDDDqqqGGHHHK............",
    "...KhhhhhhhHHHHGGGGqqDqGGGHHHK.............",
    "....KKhhhhhhhHHHHGGGGqGGGHHhK..............",
    "......KKhhhhhhhHHHHGGGGHHHKK...............",
    "........KKhhhhhhhHHHHGHHHK.................",
    "..........KKhhhhhhhHHHHhK..................",
    "............KKhhhhhhhHKK...................",
    "..............KKhhhhhK.....................",
    "................KKhKK......................",
    "..................K........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 9, 1, 1);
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
    const k=(t+27)%60;
    const fold=1-Math.min(1,Math.max(0,(k-5)/14),Math.max(0,(52-k)/11));
    const dx=Math.round(fold*14);
    turn(left,27,29,.27*fold*180/Math.PI,dx,Math.round(4*fold),true);
    turn(right,35,29,-.27*fold*180/Math.PI,-dx,Math.round(4*fold),true);
    paint(crest);
    if(!fold)for(const [x,y] of [[26,27],[38,25]]){
      line("Y",x-1,y,x+1,y);
      if(k<30)star(x,y,2,"W");
    }
    return canvas;
  };
})();
return lionshield_iso;
},
function(){
const lasagna_iso = (() => {
  // 焼きたてラザニア　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", E: "#bf1c39", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", F: "#fff2ce",
    z: "#9cffe7", Q: "#0b5263"
  };
  const dish = { x: -1, y: 10, rows: [
    ".........................K.................................",
    "......................KKKHKK...............................",
    ".....................KHHHYHHKK.............................",
    ".................KKKKHFFFYYYHHKK...........................",
    "................KHHHHYGOOOGYYYHHKK.........................",
    "...............KHFFYYYOOOOOYYYYYHHKK.......................",
    ".............KKHHYGYYYGOOOGYYYYYYYHHKK.....................",
    "...........KKHHYYOOOYYYYYYFFFFGGYYYYHHKK...................",
    ".........KKHHYYYYYGYYYYYYYGOOOOOGYYYYYHHK..................",
    ".......KKHHYYYYYFFFFGGYYYYOOOOOOOYYYYYYYHK.................",
    ".....KKHHYYYYYYYGOOOOOGYYYGOOOOOGYYYYYYEHK.................",
    "....KHHYYYYYYYYYOOOOOOOYYYYGGGGGYYYYYEEEHzKK...............",
    "...KHYYYYYYYYYYYGOOOOOGYYYYYYYYYYYYEEEEGHzzzKK.............",
    "...KHMYYYYYYYYYYYGGGGGYYYYYYYYGYYEEEEGGTHzzzzzKK...........",
    "...KHMMMYYYYYYYFFFYYYYYYYYYYGYYEEEEGGTTEHQzzzzzzKK.........",
    ".KKzHGMMMMYYGYYGOOOGYYYYYGGYYEEEEGGTTEEEHQQQzzzzzzKK.......",
    "KWWzHTGGMMMMYYGOOOOOYYYGGYYEEEEGGTTEEEEGHHHQQQzzzzzzKK.....",
    "KZZWHMTTGGMMMMYGOOOGYGGYYEEEEGGTTEEEEGGOHMMHHQQQzzzzzzKK...",
    "KZZZHMMMTTGGMMMMYYGGGYYEEEEGGTTEEEEGGOOEHMMMMHHQQQzzzzzzKK.",
    "KZZZHGMMMMTTGGMMMMYYYEEEEGGTTEEEEGGOOEEMHMMMMMMHHQQQzzzzWWK",
    "KZZZHOGGMMMMTTGGMMMGEEEGGTTEEEEGGOOEEMMOHMMMMMMMMHHQQQWWXXK",
    "KZZZHMOOGGMMMMTTGGMGEGGTTEEEEGGOOEEMMOOHHMMMMMMMMMMHHWXXXXK",
    "KZZZHMMMOOGGMMMMTTGGGTTEEEEGGOOEEMMOOHHHMMMMMMMMMMMMXXXXXXK",
    "KZZZHOMMMMOOGGMMMMTTTEEEEGGOOEEMMOOHHHHMMMMMMMMMMMXXXXXXXXK",
    "KZZZHHOOMMMMOOGGMMMGEEEGGOOEEMMOOHHHHMMMMMMMMMMMXXXXXXXXXXK",
    "KZZZZHHHOOMMMMOOGGMGEGGOOEEMMOOHHHHMMMMMMMMMMWXXXXXXXXXXXXK",
    "KQQZZZHHHHOOMMMMOOGGGOOEEMMOOHHHHMMMMMMMMMMWXXXXXXXXXXXXXXK",
    "KQQQQZZZHHHHOOMMMMOOOEEMMOOHHHHMMMMMMMMMQWXXXXXXXXXXXXXXXXK",
    ".KKQQQQZZZHHHHOOMMMGEMMOOHHHHMMMMMMMMMQWXXXXXXXXXXXXXXXXXXK",
    "...KKQQQQZZZHHHHOOMMMOOHHHHWQMMMMMMHQWXXXXXXXXXXXXXXXXXXQQK",
    ".....KKQQQQZZZHHHHOOOHHHHZZZZWQMMHQWXXXXXXXXXXXXXXXXXXQQQQK",
    ".......KKQQQQZZZHHHHHHHZZZZZZZZWQWXXXXXXXXXXXXXXXXXXQQQQKK.",
    ".........KKQQQQZZZHHHZZZZZZZZZZZzXXXXXXXXXXXXXXXXXQQQQKK...",
    "...........KKQQQQZZZZZZZZZZZZZZZzXXXXXXXXXXXXXXXQQQQKK.....",
    ".............KKQQQQZZZZZZZZZZZZZzXXXXXXXXXXXXXQQQQKK.......",
    "...............KKQQQQZZZZZZZZZZZzXXXXXXXXXXXQQQQKK.........",
    ".................KKQQQQZZZZZZZZZzXXXXXXXXXQQQQKK...........",
    "...................KKQQQQZZZZZZZzXXXXXXXQQQQKK.............",
    ".....................KKQQQQZZZZZzXXXXXQQQQKK...............",
    ".......................KKQQQQZZZzXXXQQQQKK.................",
    ".........................KKQQQQZzXQQQQKK...................",
    "...........................KKQQQQQQQKK.....................",
    ".............................KKQQQKK.......................",
    "...............................KKK........................."
  ] };
  const portion = { x: 19, y: 17, rows: [
    "..................KKK......................",
    "................KKHHHKK....................",
    "..............KKHHGYGHHKK..................",
    "...........KKKHHFFFYYYGHHKK...........KKK..",
    "..........KHHHGYGOOOGYYYGHHKK........KSBBK.",
    "........KKHFFYYYOOOOOYYYYYGHHKK....KKSSSBDK",
    "......KKHHGYGYYYGOOOGYYYYYYYGHHKK.KSSSSBBDK",
    "....KKHHGYYOOOYYYYYYFFFFGGYYYYGHHKSSSSBBDDK",
    "..KKHHGYYYYYGYYYYYYYGOOOOOGYYYYYYHSSSBBDDK.",
    ".KHHGYYYYYFFFFGGYYYYOOOOOOOYYYYEEHSBBDDDK..",
    "KHYYYYYYYYGOOOOOGYYYGOOOOOGYYEEEEHBBDDDK...",
    "KHMMYYYYYYOOOOOOOYYYYGGGGGYEEEEGGHBDDKK....",
    "KHMMMMYYYYGOOOOOGYYYYYGYYEEEEGGTTHDDK......",
    "KHGGMMMMYYGGGGGGYYYYGYYEEEEGGTTEEHDK.......",
    "KHTTGGMMMMYYGGYYYGGYYEEEEGGTTEEEEHK........",
    "KHMMTTGGMMMMYYGGGYYEEEEGGTTEEEEGGHK........",
    "KHMMMMTTGGMMMMYYYEEEEGGTTEEEEGGOOHK........",
    "KHGGMMMMTTGGMMMGEEEGGTTEEEEGGOOEEHK........",
    "KHOOGGMMMMTTGGMGEGGTTEEEEGGOOEEMMHK........",
    "KHMMOOGGMMMMTTGGGTTEEEEGGOOEEMMOOHK........",
    "KHMMMMOOGGMMMMTTTEEEEGGOOEEMMOOHHHK........",
    "KHOOMMMMOOGGMMMGEEEGGOOEEMMOOHHHHWK........",
    "KHHHOOMMMMOOGGMGEGGOOEEMMOOHHHHWSSK........",
    ".KHHHHOOMMMMOOGGGOOEEMMOOHHHHWSSDDK........",
    "..KKHHHHOOMMMMOOOEEMMOOHHHHWSSDDDDK........",
    "....KDHHHHOOMMMGEMMOOHHHHWSSDDDDKK.........",
    ".....KKDHHHHOOMMMOOHHHHWSSDDDDKK...........",
    ".......KKDHHHHOOOHHHHWSSDDDDKK.............",
    ".........KKDHHHHHHHWSSDDDDKK...............",
    "...........KKDHHHBASDDDDKK.................",
    ".............KKDDDDDDDKK...................",
    "...............KKDDDKK.....................",
    ".................KKK......................."
  ] };
  const lip = { x: -1, y: 25, rows: [
    "..Q.......................................................",
    ".QzQQ.....................................................",
    "QXXzWQQ...................................................",
    ".QXXXWWQQ..............................................Q..",
    "..QXXXXWWQQ..........................................QQzQQ",
    "...QQXXXXWWQQ......................................QQzzXXQ",
    ".....QQXXXXWWQQ..................................QQzzXXXQQ",
    ".......QQXXXXWWQQ..............................QQzzXXXXQZQ",
    ".........QQXXXXWWQQ..........................QQzzXXXXQQXZQ",
    "...........QQXXXXzzQQ......................QQzzXXXXQQXXZZK",
    ".............QQXXXXzzQQ..................QQzzXXXXQQXXZZZZK",
    "...............QQXXXXzzQQ..............QQzzXXXXQQXXZZZZZZK",
    ".................QQXXXXzzQQ..........QQzzXXXXQQXXZZZZZZZZK",
    "...................QQXXXXzzQQ......QQzzXXXXQQXXZZZZZZZZZZK",
    ".....................QQXXXXzzQQ..QQzzXXXXQQXXZZZZZZZZZZZZK",
    ".......................QQXXXXzzQQzzXXXXQQXXZZZZZZZZZZZZZQK",
    ".........................QQXXXXzzXXXXQQXXZZZZZZZZZZZZZQQQK",
    "...........................QQXXXXXXQQXXZZZZZZZZZZZZZQQQKK.",
    ".............................QQXXQQXXZZZZZZZZZZZZZQQQKK...",
    "...............................QQXXZZZZZZZZZZZZZQQQKK.....",
    "...............................QXZZZZZZZZZZZZZQQQKK.......",
    "...............................QZZZZZZZZZZZZQQQKK.........",
    "...............................QZZZZZZZZZZQQQKK...........",
    "................................ZZZZZZZZQQQKK.............",
    "................................ZZZZZZQQQKK...............",
    "................................ZZZZQQQKK.................",
    "................................ZZQQQKK...................",
    "................................QQQKK.....................",
    "................................QKK.......................",
    "................................K........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const k=(t+29)%60;
    const lift=Math.max(0,Math.min(1,(k-8)/15,(55-k)/14));
    const y=-Math.round(17*lift),x=Math.round(2*lift);
    paint(dish);
    paint(portion,x,y);
    for(let i=0;i<3;i++){
      const n=8-y-i;
      for(let j=0;j<n;j++){
        const u=Math.round(23+5*i+x-j/n*(3+x)-Math.sin(j/n*Math.PI)*(i+1));
        const v=29+2*i+y+j;
        line("G",u,v,u+(i===0?2:1),v);
        dot(u,v,"F");
      }
    }
    paint(lip);
    return canvas;
  };
})();
return lasagna_iso;
},
function(){
const watergate_iso = (() => {
  // 水路の水門　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    Z: "#10959a", X: "#3bd7bf", d: "#64ceff", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const locks = { x: 8, y: 14, rows: [
    "......................................KK.",
    "..................................KKKKDDK",
    "...............................KKKDDDDDDK",
    "...........................KKKKDDDDDDDDDK",
    ".......................KKKKDDDDDDDQQQQDDK",
    "....................KKKDDDDDDDDQQQQQQQDDK",
    "................KKKKDDDDDDDQQQQQQQQQQQDDK",
    "............KKKKDDDDDDDQQQQQQQQQQQQQQQDDK",
    "........KKKKDDDDDDDDQQQQQQQQQQQQQQQQQQDDK",
    ".....KKKDDDDDDDDQQQQQQQQQQQQQQQQQQQQQQDDK",
    ".KKKKDDDDDDDQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDDDDDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZZDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQQQQQZZZZZZZDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQQQQQZZZZZZZZZZZDDK",
    "KDDQQQQQQQQQQQQQQQQQQQQZZZZZZZZZZZZZZZDDK",
    "KDDQQQQQQQQQQQQQQQQQZZZZZZZZZZZZZZZZZZDDK",
    "KDDQQQQQQQQQQQQQZZZZZZZZZZZZZZZZZZZZZZDDK",
    "KDDQQQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZDDK",
    "KDDQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZDDK",
    "KDDQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZXXXXDDK",
    "KDDQZZZZZZZZZZZZZZZZZZZZZZZZZZZXXXXXXXDDK",
    "KDDQZZZZZZZZZZZZZZZZZZZZZZZXXXXXXXXXXXDDK",
    "KDDQZZZZZZZZZZZZZZZZZZZXXXXXXXXXXXXXXXDDK",
    "KDDQZZZZZZZZZZZZZZZZXXXXXXXXXXXXXXXXXXDDK",
    "KDDQZZZZZZZZZZZZXXXXXXXXXXXXXXXXXXXXXXDDK",
    "KDDQZZZZZZZZXXXXXXXXXXXXXXXXXXXXXXDDDDKK.",
    "KDDQZZZZXXXXXXXXXXXXXXXXXXXXXXXDDDKKKK...",
    "KDDQZZXXXXXXXXXXXXXXXXXXXXXDDDDKKK.......",
    "KDDQZZXXXXXXXXXXXXXXXXXDDDDKKKK..........",
    "KDDQZZXXXXXXXXXXXXXXDDDKKKK..............",
    "KDDQZZXXXXXXXXXXDDDDKKK..................",
    "KDDQZZXXXXXXDDDDKKKK.....................",
    "KDDQZZXXDDDDKKKK.........................",
    "KDDQZDDDKKKK.............................",
    "KDDDDKKK.................................",
    ".KKKK...................................."
  ] };
  const door = { x: 9, y: 19, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBK",
    "KBBSBAAAASSBAAAASSBAAAASSBAAAASSBAAAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KDACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAADK",
    "KDAAAAAABBAAAAAAAAAAAAAAAAAAAABBAAAAAAADK",
    "KDAAAAAABBAAAAAAAAAAAAAAAAAAAABBAAAAAAADK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KDACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAADK",
    "KDAAAAAABBAAAAAAAAAAAAAAAAAAAABBAAAAAAADK",
    "KDAAAAAABBAAAAAAAAAAAAAAAAAAAABBAAAAAAADK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK",
    "KBBSBCCAASSBCCAASSBCCAASSBCCAASSBCCAABBBK",
    "KBBSBSSSSSSBSSSSSSBSSSSSSBSSSSSSBSSSSBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };
  const stone = { x: -2, y: 10, rows: [
    ".................................................KKKKKK.K...",
    ".............................................KKKKAAAAAAKAKK.",
    ".........................................KKKKAAAAAAAAAAACCCK",
    ".....................................KKKKAAAAAAAAAAAACCCSSSK",
    ".................................KKKKGHAAAAAAAAAACCCCSSSSSSK",
    "..............................KKKGGGGGHAAAAAACCCCSSSSSSSSSSK",
    "..........................KKKKGGGGGGGGHAACCCCSSSSSSSSSSSSSSK",
    "......................KKKKGGGGGGGGGGGGHCCSSSSSSSSSSSSSSSSSSK",
    "..................KKKKHGGGGGGGGGGGGGGOHSSSSSSSSSSSSSSSSSBBBK",
    "..............KKKKAAAAHGGGGGGGGGGOOOOOHSSSSSSSSSSSSSSBBBBBBK",
    "..........KKKKAAAAAAAAHGGGGGGGOOOOOOOOHSSSSSSSSSSBBBBBBBKKK.",
    "......KKKKAAAAAAAAAAAAHGGGOOOOOOOOOOOOHSSSSSSBBBBBBBBKKKHHK.",
    "...KKKAAAAAAAAAAAACCCCHOOOOOOOOOOOOOOOHSSBBBBBBBBKKKKOHHHHK.",
    "..KAAAAAAAAAAACCCCSSSSHOOOOOOOOOOOOOOOHBBBBBBKKKKJOOHHHHOOK.",
    ".KAAAAAAAACCCCSSSSSSSSHOOOOOOOOOOOOOOHHBBKKKKJJHHHHHHHHOOOK.",
    ".KBBBABACCSSSSSSSSSSSSHOOOOOOOOOOHHHHHHKKKJJJJJJHHHHOOHOOOK.",
    ".KBBBBBBSSSSSSSSSSSSSSHOOOOOOOHHHHHHHKK..KHJJJJJHJOOOOHOOOK.",
    ".KBBBBBBSSSSSSSSSSSSSSHOOOHHHHHHHKKKK....KHHHJJJHJOOOOHOHHK.",
    ".KBBBBBBSSSSSSSSSSBBBBHHHHHHHHKKK........KJHHHHJHJOOOOHHHHK.",
    ".KBBBBBBSSSSSSBBBBBBBBHHHHKKKK...........KJJJHHHHJOOHHHHOOK.",
    ".KBBBBBBSSBBBBBBBBKKKKKKKK...............KJJJHJHHHHHHHOOOOK.",
    ".KBBBBBBBBBBBBKKKKK......................KJJJHJJJHHHHOOOOOK.",
    ".KKKKBKBBBKKKKHHHHK......................KHJJHJJJJOOHOOOOOK.",
    ".KJJJKHKKKOOHHHHOOK......................KHHHHJJJJOOHOOOHHK.",
    ".KJJJJJHHHHHHHHOOOK......................KJHHHHJJJOOHOHHHHK.",
    ".KJJJJJJHHHHOOHOOOK......................KJJJHHHHJOOHHHHOOK.",
    ".KHJJJJJHJOOOOHOOOK......................KJJJJJHHHHHHHHOOOK.",
    ".KHHHJJJHJOOOOHOHHK......................KJJJJJJHHHHOOHOOOK.",
    ".KJHHHHJHJOOOOHHHHK......................KHJJJJJHJOOOOHOOOK.",
    ".KJJJHHHHJOOHHHHOOK......................KHHHJJJHJOOOOHOHHK.",
    ".KJJJHJHHHHHHHOOOOK......................KJHHHHJHJOOOOHHHHK.",
    ".KJJJHJJJHHHHOOOOOK......................KJJJHHHHJOOHHHHOOK.",
    ".KHJJHJJJJOOHOOOOOK......................KJJJHJHHHHHHHOOOOK.",
    ".KHHHHJJJJOOHOOOHHK......................KJJJHJJJHHHHOOOOOK.",
    ".KJHHHHJJJOOHOHHHHK.....................KCHJJHJJJJOOHOOOOOCK",
    ".KJJJHHHHJOOHHHHOOK.....................KBHHHHJJJJOOHOOOHHSK",
    ".KJJJJJHHHHHHHHOOOK.....................KBBHHHHJJJOOHOHHHHSK",
    ".KJJJJJJHHHHOOHOOOK.....................KBBBBHHHHJOOHHHHSSSK",
    ".KHJJJJJHJOOOOHOOOK.....................KDDBBBBHHHHHHHSSSSDK",
    ".KHHHJJJHJOOOOHOHHK.....................KDDDDBBBBHHHSSSSDDDK",
    ".KJHHHHJHJOOOOHHHHK......................KKDDDDBBBASSSDDDDK.",
    ".KJJJHHHHJOOHHHHOOK........................KKDDDDBASDDDDKK..",
    ".KJJJHJHHHHHHHOOOOK..........................KKDDDDDDDKK....",
    ".KJJJHJJJHHHHOOOOOK............................KKDDDKK......",
    "KCHJJHJJJJOOHOOOOOCK.............................KKK........",
    "KBHHHHJJJJOOHOOOHHSK........................................",
    "KBBHHHHJJJOOHOHHHHSK........................................",
    "KBBBBHHHHJOOHHHHSSSK........................................",
    "KDDBBBBHHHHHHHSSSSDK........................................",
    "KDDDDBBBBHHHSSSSDDDK........................................",
    ".KKDDDDBBBASSSDDDDK.........................................",
    "...KKDDDDBASDDDDKK..........................................",
    ".....KKDDDDDDDKK............................................",
    ".......KKDDDKK..............................................",
    ".........KKK................................................"
  ] };
  const handle = { x: 15, y: 1, rows: [
    "..........KKKKKKK..........",
    ".......KKKRRRRRRRKKK.......",
    ".....KKRRRRRPPPPRRRRKK.....",
    "....KRRRPPPPEEERRRRRRRK....",
    "...KRRRPRRRREEERRRRRRRRK...",
    "..KRRPPRRRKKEEEKKRRRRRRRK..",
    "..KRPRRRKK.KEEEK.KKRRRRRK..",
    ".KRPRRRK..KKWCCKK..KRRRRRK.",
    ".KRRRRK..KWWWWCCAK..KRRRRK.",
    ".KRRRRK.KCWWWWCCABKKKRRRRK.",
    "KERRRKKKKCWWWWCCABMMMMMMMEK",
    "KEMMMMMMMCCCCCCAABMMMMMMMEK",
    "KEMMMMMMMCCCCCAABDMMMMMMMEK",
    "KMMMMMMMMBAAAAABDDKKKRRRRMK",
    "KMERRRKKKKBBBBBDDK..KRRREMK",
    ".KERRRRK..KKDDDKK..KRRRREK.",
    ".KMERRRRKK.KEEEK.KKRRRREMK.",
    ".KMMERRRRRKKEEEKKRRRRREMMK.",
    "..KMMEERRRRREEERRRRREEMMK..",
    "...KMMEEEERREEERREEEEMMK...",
    "....KMMMEEEEEEEEEEEMMMK....",
    ".....KMMMMMEEEEEMMMMMK.....",
    "......KKMMMMMMMMMMMKK......",
    "........KKKKMMMKKKK........",
    "............KKK............"
  ] };
  const waves = { x: 15, y: 41, rows: [
    ".......................aa................",
    "...................aaaccaa...............",
    "................aacccccccaWWn............",
    ".............accccccccccWWWWWnd..........",
    ".........aaccccccccccWWnWWWWWWd..........",
    "......accccccccWWncWWWWnWWWnnnWWn........",
    "..accccccccccWWWWWnWWWWWnnnnWWWWWnd......",
    "accWWncccccccWWWWWnWWWnnddddWWWWWWdaaa...",
    ".WWWWWndcWWnnWWWnnnnnnnddccnWWWnnndcaaaaa",
    ".WWWWWWWWWWWnnnnndddddddcccdnnnnddccaaaaa",
    "nWWWnnnWWWWWWdddddccdcccdddddddddcccccaa.",
    ".nnnndnWWWnnndccccddddWWWdddddccccccaaaa.",
    ".dddddcnnnnddcdddddddddddddddddcccaaaaa..",
    "...cccddddddccdddddddddddddddcccaaaaaaa..",
    "....aadddcccddnnnnndcccddddcccaaaaa......",
    "....aaadddddnnddddaaccccccccaa...........",
    ".....aaacdnndddaaaaaaaacccaa.............",
    ".....aaacccddaaaa..aaaaaaaa..............",
    "....aaaccccaaaa........aa................",
    "....aaaccaaaaa...........................",
    "...aaaaaaaaa............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 7, 1, 1);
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
    const k=(t+30)%72;
    const lift=Math.max(0,Math.min(1,(k-3)/20,(67-k)/20));
    paint(locks);
    const dy=Math.round(lift*19);
    each(door,(x,y,c)=>{
      if(y-dy>=21)dot(x,y-dy-Math.round((x-27)*.27),c);
    });
    paint(stone);
    turn(handle,28,12,lift*360,0,2,true);
    if(dy>3){
      for(let i=0;i<4;i++){
        const y=49-(i*4+72-t)%16;
        const x=17+i*6,v=y-Math.round((x-27)*.27);
        if(y>51-dy)line("n",x,v,x+3,v-1);
      }
      each(waves,(x,y,c,i,j)=>dot(x+Math.round(Math.sin(j*.48+t*Math.PI/6)),y+Math.round(Math.sin(t*Math.PI/6)),c));
    }
    return canvas;
  };
})();
return watergate_iso;
},
function(){
const blueberry_iso = (() => {
  // 実るブルーベリー　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    m: "#981859", p: "#ff90b5", i: "#cbb7ff", g: "#7241b1",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", J: "#aa5128", r: "#de4180", f: "#49266a"
  };
  const sprig = { x: -1, y: 0, rows: [
    "............KKK..............................................",
    "...........KOJJK...............................KKKKKKKKKKKKK.",
    "..........KOOOJJK...........................KKKVVVVVVVVVVVVVK",
    "..KKKKKKKKKHOOOJJK.......................KKKVVVVVVVVULLLLLLK.",
    ".KVVVVVVVVVVVVVVJJKK...................KKVVVVLLLLLLLLLLVVVVK.",
    "KVVVVVVVVVVVVVVVVVJJK.................KVVVVLLLLLLLLLLVVUUVK..",
    "KVVNLLUUUUUUUUUUUVVVJK..............KKVVVLLLLLLLLLLVVUUUVVK..",
    ".KVVNULLLUUUUUUUUUUVVVKK...........KVVVLLULLLLLLLVVUUUUUVK...",
    ".KVVNNUUULLLLUUUUUUULVVVK.........KVVLLLLULLLLLVVUUUUUUVVK...",
    ".KVVVNNUUUUUULLUUUUULUUVVK......KKVULLLLLULLLNNNUUUUUUVVK....",
    "..KVVNNNUUUUUUULLUULUUUUVVK....KVVULLLLLULUVVUUUNNNUUVVK.....",
    "..KVVVNNNUUUUUUUULLLUUUUUVVK..KVVVULLLLLUVVUUUUUUUUVVVK......",
    "...KVVNNNNNNNNUUUUULUUUUUNVVK.KVVULLLLUVVUUUUUUUUUVVVK.......",
    "....KVVNNNNNNNNUNNNNLLUUUUVVJKVVULLLUUVNNNUUUUUUUVVVK........",
    "....KVVNNNNNNNUNNNNNNNLLUUUVVJVULLUUVVUUUUNNNNUUVVKK.........",
    ".....KVVNNNNNNUNNNNNNNNNLLUVVVVUUUVVUUUUUUUUUUVVVK...........",
    "......KVVVNNNNNNNNNNNNNNNNLUVVUUVVUUUUUUUUUUUVVVK............",
    ".......KVVVVVNNNNNNNNNNNNNNNVVVVVVUUUUUUUUVVVVVK.............",
    "........KKVVVVVVNNNNNNNVVVVVVVVVHVVVVVVVVVKKKKKKKK...........",
    "..........KKKVVVVVVVVVVVVVVVVVVHHHHHHHJJJJJJJJJJJHK..........",
    ".............KKKKVVVVVVVVOHHJHKKKHHHHHHHHHHHHHHHHHK..........",
    ".................KKKKOOOJJHHJHK..KKKKHHHHHHHHHHHHHK..........",
    "..................KKOOOJJHHHJHK......KKKKKKKKKKKKK...........",
    ".................KOOOOJJHHKHJHK..............................",
    "................KOOOOJJHHKKHHJK..............................",
    "...............KOOOOJJHHK..KHJHK.............................",
    "..............KOOOJJHHHK...KHJHK.............................",
    ".............KOOOJJHHHK....KHHJK.............................",
    ".............KHOJJHHKK......KHJHK............................",
    ".............KHHHHHK........KHJHK............................",
    "..............KHHHK.........KHJHK............................",
    "...............KKK..........KHHJK............................",
    ".............................KHJHK...........................",
    ".............................KHHHK...........................",
    "..............................KHK............................",
    "...............................K............................."
  ] };
  const cluster = { x: 16, y: 13, rows: [
    "...........................KKK............",
    ".......................KKKKbbgKKKK........",
    "......................KbbbbbbbbbggK.......",
    "....................KKcccccccbbbbggKK.....",
    "...................KbcccccccccbbbbgggK....",
    "..................KbccccccccccbbbbggggK...",
    ".................KbccccWWbbbccbbbbggggfK..",
    ".................KbccbWWbbbbbcbbbbgggggK..",
    "............KKK.KbbccbbbbbbbcbbbbbgggggfK.",
    "........KKKKccbKKKKcbbbbbbbbbbbbbbgggggfK.",
    ".......KcccccccccbbKcbbbbbcbbbbbbggggggfK.",
    ".....KKdddddddccccbbKKccccbbbbbgaggggggfaK",
    "....KcdddddddddccccbbbKbbbbbbgggaggggggfaK",
    "...KcddddddddddccccbbbbKbbbbgggaaaggggffaK",
    "..KcddddWWcccddccccbbbbaKbbaaaaaaaaaaaffaK",
    "..KcddcWWcccccdccccbbbbbKbbgaaaDDDaaaggaaK",
    ".KccddcccccccdcccccbbbbbaKgggaaDDDaagggaK.",
    ".KccdccccccccccccccbbbbbaKggggaDDDagggaaK.",
    ".KccddcccccdccccccbbbbbbaKggggaaaaagggaaK.",
    "KbcccddddddccbabbcbbbbbbaaKggaaagaaagaaK..",
    "KbcccccccccbbbabbbbbbbbbaKKKgagggggaaaaK..",
    "KbccccccccbbbaaabbbbbbKKKccbKKKgggaaaaK...",
    "KbcccccccaaaaaaaaaaaKKccicccccbKKaaaaK....",
    "KbbccccccbaaaDDDaaaKciiiiiiccccbbKaKK.....",
    ".KbbbcccbbbaaDDDaaKiiiiiiiiicccbbbK.......",
    ".KbbbbbbbbbbaDDDaKiiiWWccciiccccbbgK......",
    ".KbbbbbbbbbbaaaaKcicWWccccciccccbbggK.....",
    "..KbbbbbbbbaaabKccicccccccicccccbbggfK....",
    "..KabbbbbbbabbbKcicccccccciccccbbbggfK....",
    "...KabbbbbbbbbbKcciccccciicccccbbbggfK....",
    "....KaaaaaaaaaKbcciiiiiicccccgaggbggfaK...",
    ".....KKaaaaaaaKbcccccccccccgggagggggfaK...",
    ".......KaaaaaaKbccccccccccgggaaaggggfaK...",
    "........KKKKaaKbcccccccccaaaaaaaaaaafaK...",
    "............KKKbbccccccccgaaaDDDaaaggaK...",
    "...............KbbbbcccbgggaaDDDaagggK....",
    "...............KgbbbbbbbggggaDDDagggaK....",
    "...............KggbbbbbbbgggaaaaagggaK....",
    "................KggggggggggaaagaaagaK.....",
    ".................KgggggggggagggggaaK......",
    "..................KffggggfffggggaaK.......",
    "...................KffffffffaaaaaK........",
    "....................KKaaaaaaaaaKK.........",
    "......................KKKaaaKKK...........",
    ".........................KKK.............."
  ] };
  const red = { x: 2, y: 18, rows: [
    "...........KKK...........",
    "........KKKrrrKKK........",
    "......KKrrprrrrrrKK......",
    ".....KrpppppprrrrrrK.....",
    "....KppppppppprrrrrrK....",
    "...KpppWWrrrpprrrrrrmK...",
    "..KrprWWrrrrrprrrrrrmmK..",
    ".KrrprrrrrrrprrrrrrrmmmK.",
    ".KrprrrrrrrrprrrrrrrmmmK.",
    ".KrrprrrrrpprrrrrrrrmmmK.",
    "KrrrpppppprrrrmammrrmmmfK",
    "KrrrrrrrrrrrmmmammmmmmmfK",
    "KrrrrrrrrrrmmmaaammmmmmfK",
    "KrrrrrrrrraaaaaaaaaaammfK",
    "KrrrrrrrrrmaaaDDDaaammffK",
    ".KrrrrrrrmmmaaDDDaammmfK.",
    ".KmrrrrrrmmmmaDDDammmffK.",
    ".KmmrrrrrrmmmaaaaammmffK.",
    "..KmmmmmmmmmaaamaaamffK..",
    "...KmmmmmmmmammmmmaffK...",
    "....KmmmmmmmmmmmmfffK....",
    ".....KmmmmmmmmfffffK.....",
    "......KKfffffffffKK......",
    "........KKKfffKKK........",
    "...........KKK..........."
  ] };
  const blue = { x: 2, y: 18, rows: [
    "...........KKK...........",
    "........KKKccbKKK........",
    "......KKccdcccccbKK......",
    ".....KcddddddccccbbK.....",
    "....KdddddddddcccbbbK....",
    "...KdddWWcccddccccbbgK...",
    "..KcdcWWcccccdccccbbggK..",
    ".KccdcccccccdcccccbbggfK.",
    ".KcdccccccccdccccbbbggfK.",
    ".KccdcccccddcccccbbbggfK.",
    "KbccddddddccccgaggbbggfaK",
    "KbccccccccccgggaggggggfaK",
    "KbcccccccccgggaaaggggffaK",
    "KbccccccccaaaaaaaaaaaffaK",
    "KbbcccccccgaaaDDDaaaggaaK",
    ".KbbbbcccgggaaDDDaagggaK.",
    ".KgbbbbbbggggaDDDagggaaK.",
    ".KggbbbbbbgggaaaaagggaaK.",
    "..KgggggggggaaagaaagaaK..",
    "...KggggggggagggggaaaK...",
    "....KffggggffggggaaaK....",
    ".....KffffffffaaaaaK.....",
    "......KKaaaaaaaaaKK......",
    "........KKKaaaKKK........",
    "...........KKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 8, 1, 1);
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
    const k=(t+26)%72;
    const sway=Math.sin(t*Math.PI/18);
    paint(sprig);
    turn(cluster,35,17,sway*.06*180/Math.PI,0,0,true);
    const age=Math.max(0,k-43);
    if(k<59){
      const x=Math.round(2*sway+age*.3);
      const y=Math.round(age*age*.09);
      paint(red,x,y);
      const h=Math.round(Math.max(0,(k-6)*1.3)*blue.rows.length/21);
      each(blue,(u,v,c,i,j)=>{if(j<h)dot(u+x,v+y,c);});
    }
    if(k>=25&&k<31)star(10,25,2,"W");
    return canvas;
  };
})();
return blueberry_iso;
},
function(){
const vacuum_iso = (() => {
  // 卓上の掃除機　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a",
    O: "#ca7026", Z: "#10959a", X: "#3bd7bf", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", z: "#9cffe7", Q: "#0b5263"
  };
  const cleaner = { x: -1, y: -2, rows: [
    "........................KKKKK...............................",
    "....................KKKKZZMMZK..............................",
    "................KKKKZZZzMMPPMMKK............................",
    ".............KKKZZZzzzMMPPPPPPMMK...........................",
    "............KZZzzzzzzMPPPPPPPPPPMK..........................",
    "...........KzzzzzzzzzMEEPPPPPPPRMZK.........................",
    "..........KzzzzzzzWWWMMMEEPPPRRMMZZK........................",
    ".........KzzzzzWWWzzzMMMMMEPRMMMMzZZK.......................",
    "........KzzzzzWzzzzzzXMMMMMMMMMMzzXZZK......................",
    ".......KzzzzzWzzzXXXXXXXMMMMMMMzzzXZZK......................",
    "......KXzzzzWzXXXXXXXZZZZZMMMzzzzzzZZK......................",
    "......KzzzzWzXXXXZZZZZQQQQQQXzzzzzzXZZK.....................",
    ".....KzzzzzzzXZZZZQQQQQKKKKQXXzzzzzXZZK.....................",
    "....KzzzzzzzXXZZQQQKKKK....KQXzzzzzXZZK.....................",
    "...KXzzzzzzXXZZQKKK........KQXzzzzzzZZK.....................",
    "...KXzzzzzXXZZQQK........KKKKXzzzzzzXZZK....................",
    "...KXzzzzzXZZQQKKKKKK.KKKQQQQQQQQQQQXZZK....................",
    "...KzzzzzzXZXXXXXXXXXKQQQzzzzzzzzzzzQQQK....................",
    "..KXzzzzzXzzzzzzzXXXXQzzzXXXXXXXXXXXzzzQKK..................",
    "..KXzzzzzzzzzzzzzzXQQzzXXXXXXzzzzzXXXXzzQQK.................",
    "..KXzzXzzzzzzWWWzzQzzXXXXzzzzXXXXXzzzXXXzzQK................",
    "..KXzXzzzzWWWzzzzzQzXXXzzXWXXXXXXXXXXXXXXzQK................",
    "..KXXzzzzWzzzzzzzQzzXzzXWWXXXXXXXXXXXXXXXzzQK...............",
    "..KXzzzzWzzzzzzzzQXXzXWWXXXXXXXXXXXXXXXXXXXQK...............",
    ".KXXzzzWzzzzzzzzzQXXXXXXXXXXXXXXXXXXXXXXXXXQK...............",
    ".KXzzzWzzzzzzzzzzQXXXXXXXXXXXXXXXXXXXXXXXXQQK...............",
    ".KXzzWzzzzzzzzzzzQXXXXXXXXXXXXXXXXXXXXXXXXQQK...............",
    ".KXXzzzzzzzzzzzzzQZXXXXXXXXXXXXXXXXXXXXXZQQQK...............",
    "KXXXzzzzzzzzzzzXXQZXXXXXXXXXXXXXXXXXXXXZZQQQK...............",
    "KXXXXzzzzzzzzzXXXQAZXXXXXXXXXXXXXXXXXXZZQQBQK...............",
    "KXXXXXXXXXXXXXXXXQAZXXXXXXXXXXXXXXXXXXZQQQBQK...............",
    "KXXXXXXXXXXXXXXXXQAACXXXXXXXXXXXXXXXZZQQSBBQK...............",
    "KXXXXXXXXXXXXXXXXQAACWXXXXXXXXXXXXZZZZQSSBBQKK..............",
    "KQZZXXXXXXXXXXXXXQAACWCCCXXXXXXXXXZZAASSSBBQQKK.............",
    "KQZZZZZZXXXXXXXXXQAACWCCCCCCCCCCCCAAAASSSBBQQQKK............",
    "KQXZZZZZZZZXXXXXXQAACWCCCCCCCCCCCCAAAASSSBBQQQKK............",
    "KQQZZQQZZZZZZZZXXQAACCCCCCCCCCCCCCAAAASSSBBQAAAKK...........",
    "KQQZZZZQQQQZZZZZZQAACCCCCCCCCCCCCCAAAASSSBBQAAAAKK..........",
    "KDQQZZZZZZZQQZZZZQAACCCCCCCCCCCCCCAAAASSSBBQAAAAAKK.........",
    "KDDQZZZQQZZZZZZZZQAACCCCCCCCCCCCCCAAAASSSBBQAAAAAAKK........",
    "KDDDQQZZZQQQQZZZZQAACCCCCCCCCCCCCCAAAASSSBBQAAAAAAAKKK......",
    ".KDDDDQQZZZZZQQZZQSACCCCCCCCCCCCCCAAAASSSBBQAAAAAAAAKKKK....",
    "..KKDDDQQQZZZZZZZQSACCCCCCCCCCCCCCAAAASSSBBQAAAAAAAAAAKKK...",
    "....KDDDDQQQQZZZZQzSACCCCCCCCCCCCCAAAASSBBzQBBAAAAAAAAAAKK..",
    ".....KKDDDDDDQQZZQzSAAACCCCCCCCCCCAAAABBBBzQBBBAAAAAAAAAAKK.",
    ".......KKDDDDDDDDQXzzAAAAACCCCCCCCASSSBBzzQQBBBBAAAAAAABDDKK",
    ".........KKKDDDDDQZXzzzAAAAAAAAAAASSSSzzzQQQQBBBBBAABBDDDDKK",
    "............KKKDDQZZzzzzzzAAAAAAAASzzzzZZQQQQQQBBBBBDDDDKDKK",
    "...............KKKQZXXzzzzzzzzzzzzzzXXZQQQQQQQQQQBDDDDKKDDKK",
    "..................KQXXXXXzzzzzzzzzXXZZQQQQKQQQQQQQDDKKDDDDKK",
    "...................KQQXXXXXXXXXXXXZZZZQQQKKKQQQQQQDDDDDDDDKK",
    "....................KKQQQXXXXXXXXXZZQQQKK..KKKQQQQDDDDDDKKK.",
    "......................KKKQQQQQQQQQQQKKK.....KKKKQQDDDDKKKK..",
    ".........................KKKKKKKKKKK..........KKKKDDKKKK....",
    "................................................KKKKKK......",
    "..................................................KK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const t = frame % 48;
    paint(cleaner);
    for(let i=0;i<4;i++){
      const age=(t+12*i)%48;
      if(age<12){
        const x=60-Math.round(.06*age*age);
        const y=51-Math.round(3*Math.sin(age*Math.PI/18));
        disc("O",x,y,2);
        disc("I",x,y-1,1);
      } else {
        const a=(age-12)*Math.PI/13;
        const x=Math.round(29+6*Math.cos(a));
        const y=Math.round(35+5*Math.sin(a));
        disc("J",x,y,2);
        disc("T",x,y-1,1);
      }
    }
    if(t%12<6)line("Y",24,2,26,2);
    return canvas;
  };
})();
return vacuum_iso;
},
function(){
const rollcall_iso = (() => {
  // 仲間を募集　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    m: "#981859", t: "#ffdab3", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", V: "#154336", U: "#4db349", Z: "#10959a",
    I: "#ffdf9e", J: "#aa5128", f: "#49266a"
  };
  const waiting = { x: -1, y: 17, rows: [
    "..........KKKKKKKKK...........................KKKKKKKKK..........",
    "........KKAAAAAAAAAKK.......................KKAAAAAAAAAKK........",
    "......KKACCCCCCAAAAASKK...................KKACCCCCCAAAAASKK......",
    ".....KACCCCCCCCCAAAAASSK.................KACCCCCCCCCAAAAASSK.....",
    "....KACCCCCDDDDDDDAAAASSK...............KACCCCCDDDDDDDAAAASSK....",
    "...KACCCCDDDDDDDDDDDAASSBK.............KACCCCDDDDDDDDDDDAASSBK...",
    "...KCCCCDDDqqqqqqqDDDASSSK.............KCCCCDDDqqqqqqqDDDASSSK...",
    "..KACCCDDqqqqqqqqqqqDDSSSBK...........KACCCDDqqqqqqqqqqqDDSSSBK..",
    ".KACCCDDqqqqqqqqqqqqqDDSSBBK.........KACCCDDqqqqqqqqqqqqqDDSSBBK.",
    ".KACCCDqqqqqqqqqqqqqqqDSSBBK.........KACCCDqqqqqqqqqqqqqqqDSSBBK.",
    ".KACCDDqqqqqqqqqqqqqqqDDSBBK.........KACCDDqqqqqqqqqqqqqqqDDSBBK.",
    "KAACCDqqqqqqqqqqqqqqqqqDSBBDK.......KAACCDqqqqqqqqqqqqqqqqqDSBBDK",
    "KAACCDqqqqqqqqqqqqqqqqqDSBBDK.......KAACCDqqqqqqqqqqqqqqqqqDSBBDK",
    "KAAADqqqqqqqqqqqqqqqqqqqDBBDK.......KAAADqqqqqqqqqqqqqqqqqqqDBBDK",
    "KAAADqqqqqqqqqqqqqqqqqqqDBBDK.......KAAADqqqqqqqqqqqqqqqqqqqDBBDK",
    "KAAADqqqqqqqqqqqqqqqqqqqDBBDK.......KAAADqqqqqqqqqqqqqqqqqqqDBBDK",
    "KAAADqqqqqqqqqqqqqqqqqqqDBBDK.......KAAADqqqqqqqqqqqqqqqqqqqDBBDK",
    "KSAADqqqqqqqqqqqqqqqqqqqDBDDK.......KSAADqqqqqqqqqqqqqqqqqqqDBDDK",
    "KSAAAqqqqqqqqqqqqqqqqqqqBBDDK.......KSAAAqqqqqqqqqqqqqqqqqqqBBDDK",
    "KSSAAqqqqqqqqqqqqqqqqqqqBDDDK.......KSSAAqqqqqqqqqqqqqqqqqqqBDDDK",
    ".KSSSDqqqqqqqqqqqqqqqqqDBDDK.........KSSSDqqqqqqqqqqqqqqqqqDBDDK.",
    ".KSSSSqqqqqqqqqqqqqqqqqBDDDK.........KSSSSqqqqqqqqqqqqqqqqqBDDDK.",
    ".KBSSSDqqqqqqqqqqqqqqqDDDDDK.........KBSSSDqqqqqqqqqqqqqqqDDDDDK.",
    "..KBSSSqqqqqqqqqqqqqqqDDDDK...........KBSSSqqqqqqqqqqqqqqqDDDDK..",
    "...KBBSSqqqqqqqqqqqqqDDDDK.............KBBSSqqqqqqqqqqqqqDDDDK...",
    "...KBBBBBqqqqqqqqqqqDDDDDK.............KBBBBBqqqqqqqqqqqDDDDDK...",
    "....KDBBBBBqqqqqqqDDDDDDK...............KDBBBBBqqqqqqqDDDDDDK....",
    ".....KDBBBBBBBBDDDDDDDDK.................KDBBBBBBBBDDDDDDDDK.....",
    "......KKDDDDDDDDDDDDDKK...................KKDDDDDDDDDDDDDKK......",
    "........KKDDDDDDDDDKK.......................KKDDDDDDDDDKK........",
    "..........KKKKKKKKK...........................KKKKKKKKK.........."
  ] };
  const knight = { x: -1, y: 5, rows: [
    "...........KKKK..............",
    ".......KKKKMMMMKK............",
    "......KMMMMMMMMMMK...........",
    ".....KMMMMRRRMMMMMK..........",
    "....KMMMRRRPPRRRRMMKK........",
    "...KMMMRRPPRRPPPRRMMMK.......",
    "..KMMRRRPRRRRRRRRRRMMMK......",
    ".KMMRRPPRRRRRRRRRRRMMMK......",
    "KMMMRPRRRRRRRRRRRRRRMK.......",
    "KMMMRRRRRRRRRRRRRRMMMK.......",
    "KMMMRRRRRRRRRRMMMMMMK........",
    "KMMRRRRRRRRRMMMMMMMMK........",
    "KMMRRRRRRRRMMMMMMMMK.........",
    ".KMRRRRRRRRMAAAAAMMK.........",
    ".KMMMMRRRACCCCCAAAASKK.......",
    ".KMMMMMACCCCCCCCAAAASSK......",
    ".KMMMMCCCCCCCCCCCAAAASSK.....",
    ".KMMMCCCCCCCCCCCCAAAASSSK....",
    "..KKACCCCCCCCCCCCAAAAASSBK...",
    "...KCCCCCCCCCCCCCAAAAASSSKKK.",
    "..KACCCCCCCCCCCCCAAAAASOYYOOK",
    "..KACCCCCCCCCCCCAAAOYYYYOOOOK",
    ".KOOGYYYYCCCCCCOYYYYOOOOOOOOK",
    ".KGGGGOOOYYYYYYYOOOOOOOOOKKK.",
    ".KGGGGOOOOOOOOOOOOOOOKKKKKKK.",
    ".KGGGOOOOOOOOOOOOCCKKKKKKKKK.",
    ".KOOOOHKCCCKKKKKCCCKKKKKKKDK.",
    ".KHOOHHKCCCKKKKKKKKKKKKKKKDK.",
    ".KSAHAKKKKKKKKKKKKKKKKKKAADK.",
    ".KSAAAKKKKKKKKKKKKKKAAAABBDK.",
    ".KSSAAKAAAKKKKKKAAAABBBBBBDK.",
    "..KSSSSBBBAAAAAABBBDBBBBBDK..",
    "..KSSSSBBBBDBBBDBBBDBBBBBDK..",
    "..KYSSSSBBBDBBBDBBBDBBBBBYK..",
    "..KGBBSSBBBDBBBDBBBDBBBBDGK..",
    "..KGGBBBBBBDBBBDBBBBBBDDGGK..",
    "..KGGGBBBBBBBBBDBBBBBDDGGGK..",
    "..KGGGGDBBBBBBBBBBBDDDGGGHK..",
    "..KOGGGGGDDDBBBBBBDDGGGOOHK..",
    "..KOOGGGGGGGDDBBDGGGGGOHHHK..",
    "...KOGGGGGGGGGGGGGGGOOHHHK...",
    "....KKGGGGGGGGGGGGOOOOHKK....",
    "......KKKGGGGGGGGGOOKKK......",
    ".........KKKKKKKKKKK........."
  ] };
  const healer = { x: 35, y: 13, rows: [
    "................KK...........",
    ".............KKKWWKK.........",
    ".........KKKKWWWWWWWKK.......",
    ".......KKWWWWWEEEWWWWWKK.....",
    "......KWWWWWWWEEEWWWWWWWKK...",
    ".....KWWWWWEEEEEEEEEWWWWWWK..",
    ".....KWWWWWEEEEEEEEEWWWWWWK..",
    "....KWWWWWWEEEEEEEEEWWWWWWK..",
    "...KWWWWWWWWWWEEEWWWWWWWWWK..",
    "..KCWWWWWWWWWWEEEWWWWWWWWWK..",
    "..KWWWWWWWWWWWEEEWWWWWWWWWK..",
    ".KCWWWWWWWWWWWWWWWWWUUUUUUSK.",
    ".KCWWWWWWWWWUUUUUUUUUUUUUUUK.",
    "KCCWWWWWWWUUUUUUUUUUUUUUUUUBK",
    "KCCWWWWWUUUUUUUUUUUUUUUUUUUBK",
    "KCCCWWWWUUUUUUUUUUUUUUUIUUUUK",
    "KCCCCWWUUUUUUUUUtUUUUUIIOUUUK",
    "KCCCCCCUUUUUUUUtttUUUUIKKOUVK",
    "KCCCCCCUUUUUUUUtttttUIKKWKUVK",
    "KACCCCCUItUUUUKKtttIIIKKKKHVK",
    "KACCCCCUItttUKKWKtIIIIKZZKHVK",
    "KAACCCCUIItttKKKKIIIIIIKKOHVK",
    ".KAAACCUIIIIIKZZKIIIIIOOOHHVK",
    ".KAAAAAAIIIIIIKKIIIIIOOOOHHK.",
    "..KAAAAAUIPPPPIIIIIOOOOOHHVK.",
    "..KSAAAAAOPPPPIIIHHHOOOHHHYK.",
    "..KGSSAAAAOOOOOOOOOOOHHHHGGGK",
    "..KGGSSSSSSOOOOOOOOHHHHHGGGHK",
    "..KOGGSSSSSSHHHHHHHHHHHGGGGHK",
    "..KOGGGBSSSSSSHHHHHHHBGGGGHHK",
    "...KOGGGBBBBBBBBBBBBBGGGOOHK.",
    "...KOGGGGGGBBBBBBBGGGGGOHHHK.",
    "....KGGGGGGGGGGGGGGGGGOHHHK..",
    ".....KKGGGGGGGGGGGGOOOOHKK...",
    ".......KKGGGGGGGGGGOOOKK.....",
    ".........KKKKKKKKKKKKK......."
  ] };
  const mage = { x: 12, y: 5, rows: [
    ".....................KKKKKK..............",
    "...................KKKKKKKKKKKKK.........",
    "................KKKKKffffffKKKKKK........",
    "..............KKKKKffffffffgggffKK.......",
    ".............KKKfffffggggggggfffKK.......",
    "............KKfffggggghhhhgggffKK........",
    "...........KKfffgghhihhhhgggfffKK........",
    "..........KKfffgghiihhhhggggffKK.........",
    ".........KKfffggiihhhhgggggfffKK.........",
    ".........KKffgiihhhhhggggggffKK..........",
    "........KKffgihhhhhhggggggfffKK..........",
    ".......KKffghihhhhggggggggffKK...........",
    "......KKffghihhhhhgggggggfffKK...........",
    ".....KKffghihhhhhggggggggffffKK..........",
    ".....KKffghhhhhhhgggggggggfffKK..........",
    ".....KKfghhhhhhhhgggggggggffffKK.........",
    ".....KKfghhhhhhhgggggggggggfffKK.........",
    "....KKffghhhhhhhgggggYYYYGgffffKK........",
    "....KKffhhhhhhhhggggYYYYYGGffYYYKKKK.....",
    "....KKYYYhhhhhhggggYYYPPRGGOYOOOOKKKKK...",
    "...KKOOOOYYYYYYgggGYYPPPPRGOOOOOOOgfKKK..",
    "..KKOOOOOOOOOOOYYYGYPPPPRREOOOOOOgggffKK.",
    "...KKOOOOOOOOOOOOOGYRPPRREMOHOOOffgggfKK.",
    "..KKgfOOOOOOOOOOOOGGRRRREEMOHfffffggfffKK",
    ".KKggfgggOOOOOOOOOOGGEEEEMOHHgfffffgffKK.",
    ".KKggffffffffffOOOOOGGMMMOHHggfffggfffKK.",
    "KKgggfffffffffffffffOOOOOHHfffgggffffKK..",
    "KKfghhggggfffffffffffHHHHHffgggfffffKK...",
    ".KKhgggggggggggggggffffffgggffffffKKK....",
    ".KKfffggggggggggggggggggffffffffKKHHK....",
    "..KKKfffffffggggfffffffffffffKKKHHHK.....",
    "...KKKKKffffffffffffffffKKKKKHHHHHHK.....",
    ".....KggKKKKKKKKKKKKKKKKHHHHHHHHHHHK.....",
    ".....KggggggtHHHHHHHHHHHHHHHttHHHHJK.....",
    "....KmgggggttHHHHHHHHHHHHHHtttOOHHJHK....",
    "....KmgggggtttHHHHHtHHHHHHttttOOOJJHK....",
    "....KmgggggtttHHHHHKKHHHHttttOKKOJJHK....",
    "....KmmggggtttHHHHKKWWKHttttOKKWKJJHK....",
    "....KmmmgggttttHHHKKWWKttttOOKKKKJJHK....",
    ".....KmmmggOtttHHtKKKKKtttOOOKDDKJHHK....",
    ".....KmmmmmOOttHHtKDDDKtOOOOOOKKJJHHK....",
    ".....KmmmmmmOOtHtttKKKOOOOOOOJJJJHHK.....",
    "......KmmmmmOOPPPPPPOOOOOOOOJJJJHHHK.....",
    "......KmmmmmmOPPPPPPOOOOmmmJJJJHHHK......",
    ".......KmmmmmJJOOOOOOOOOJJJJJJHHHHK......",
    "........KfmmmmJJJJJJJJJJJJJJHHHHHK.......",
    ".........KfffmmHJJJJJJJJJJHHHHHHK........",
    "..........KffffffHHJJJHHHHHHHHKK.........",
    "...........KKffffffHHHHHHHHHKK...........",
    ".............KKfffffffffffKK.............",
    "...............KKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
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
    const t = frame % 66;
    const k=(t+30)%66;
    paint(waiting);
    for(const [face,delay,x] of [[knight,4,10],[healer,18,52]]){
      const age=k-delay;
      if(age>=0&&k<57+Math.round(delay/5)){
        const jump=Math.max(0,1-Math.abs(age-4)/5);
        paint(face,0,-5-Math.round(jump*6));
        if(age<7)star(x,23-age,3,"Y");
      }
    }
    paint(mage,0,Math.round(Math.sin(t*Math.PI/11)));
    return canvas;
  };
})();
return rollcall_iso;
},
function(){
const piechart_iso = (() => {
  // 内訳を表示　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    o: "#ee9627", d: "#64ceff", n: "#bcf4ff"
  };
  const pie = { x: -1, y: 3, rows: [
    ".......................KKKKKKKKKKKKKKK.......................",
    "...................KKKKnnnnnnnddddddddKKKK...................",
    "................KKKnnnnnnnnndddddddddddddcKKK................",
    ".............KKKnnnnnnWWWnddddddddddddddcccccKKK.............",
    "...........KKnnnnnWWWWnnndddddddddddddccccccccccKK...........",
    "..........KnnnnWWWnnnnndddddddddddddccccccccccccccK..........",
    "........KKnnnWWnnnnnnndddddddddddddccccccccccccccccKK........",
    ".......KnnnWWnnnnnnndddddddddddddccccccccccccccccccccK.......",
    "......KnnWWnnnnnnnndddddddddddddccccccccccccccccccccccK......",
    ".....KnWWnnnnnnnndddddddddddddcccccccccccccccccccccccccK.....",
    "....KnnnnnnnnnnddddddddddddddcccccccccccccccccccccccccccK....",
    "...KnnnnnnnnnndddddddddddddccccccccccccccccccccccccccccccK...",
    "..KnnnnnnnnndddddddddddddcccccccccccccccccccccccccccccccccK..",
    "..KnnnnnnnndddddddddddddccccccccccccccccccccccccccccccccccK..",
    ".KnnnnnnndddddddddddddcccccccccccccccccccccccccccccccccccccK.",
    ".KnnnnnndddddddddddddccccccccccccccccccccccccccccccccccccccK.",
    ".KnnnndddddddddddddccccccccccccccccccccccccccccccccccccccccK.",
    "KnnnddddddddddddddccccccccccccccccccccccccccccccccccccccccccK",
    "KnndddddddddddddccccccccccccccccccccccccccccccccccccccccccccK",
    "KdddddddddddddccccccccccccccccccccccccccccccccccccccccccccccK",
    "KddddddddddddcccccccccccccccccccccccccccccccccccccccccccccccK",
    "KddddddddddcccccccccccccccccccccccccccccccccccccccccccccccccK",
    "KaddddddddcccccccccccccccccccccccccccccccccccccccccccccccccaK",
    "KaddddddcccccccccccccccccccccccccccccccccccccccccccccccccccaK",
    "KadddddccccccccccccccccccccccccccccccccccccccccccccccccccccaK",
    "KaaddcccccccccccccccccccccccccccccccccccccccccccccccccccccaaK",
    "KaacccccccccccccccccccccccccccccccccccccccccccccccccccccccaaK",
    "KaaacccccccccccccccccccccccccccccccccccccccccccccccccccccaaaK",
    "KaaaacccccccccccccccccccccccccccccccccccccccccccccccccccaaaaK",
    "KaaaaacccccccccccccccccccccccccccccccccccccccccccccccccaaaaaK",
    "KaaaaaacccccccccccccccccccccccccccccccccccccccccccccccaaaaaaK",
    "KaaaaaaacccccccccccccccccccccccccccccccccccccccccccccaaaaaaaK",
    "KaaaaaaaabcccccccccccccccccccccccccccccccccccccccccbaaaaaaaaK",
    ".KaaaaaaabbcccccccccccccccccccccccccccccccccccccccbbaaaaaaaK.",
    ".KaaaaaaabbbbcccccccccccccccccccccccccccccccccccbbbbaaaaaaaK.",
    ".KaaaaaaabbbbbbbcccccccccccccccccccccccccccccbbbbbbbaaaaaaaK.",
    "..KaaaaaabbbbbbbbbbcccccccccccccccccccccccbbbbbbbbbbaaaaaaK..",
    "..KaaaaaabbbbbbbbbbbbbbcccccccccccccccbbbbbbbbbbbbbbaaaaaaK..",
    "...KaaaaabbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbbbaaaaaK...",
    "....KaaaabbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbbbaaaaK....",
    ".....KaaabbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbbbaaaK.....",
    "......KaabbbbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbbbaaK......",
    ".......KaabbbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbbaaK.......",
    "........KKabbbbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbbbaKK........",
    "..........KaabbbbbbbbbbcccccccbbbbbbbbbbbbbbbbbbaaK..........",
    "...........KKaaabbbbbbbcccccccbbbbbbbbbbbbbbbaaaKK...........",
    ".............KKKaaabbbbcccccccbbbbbbbbbbbbaaaKKK.............",
    "................KKKaaaacccccccbbbbbbbbaaaaKKK................",
    "...................KKKKaaaaaaaaaaaaaaaKKKK...................",
    ".......................KKKKKKKKKKKKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
  }
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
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
    const t = frame % 72;
    const k=(t+41)%72;
    const grow=Math.max(0,Math.min(1,k/31,(68-k)/14));
    const lift=Math.max(0,Math.min(1,(k-30)/8,(54-k)/8));
    paint(pie);
    const arc=grow*Math.PI*1.34, join=Math.min(arc,Math.PI*.56);
    function wedge(start,end,yellow,dx,dy){
      if(end<=start)return;
      const points=[], pixels=new Set();
      for(let i=-29;i<=29;i++){
        let bottom=-30;
        for(let j=-18;j<=18;j++){
          const x=i/29.28,y=j/18.59,r=Math.hypot(x,y);
          if(r>1)continue;
          const a=(Math.atan2(x,-y)+2*Math.PI)%(2*Math.PI);
          if(a<start||a>end)continue;
          const edge=r>.957||r*Math.min(a-start,end-a)<.041;
          const c=yellow?(y<-.55+x*.1?"Y":"G"):(x+y<.37?"P":"R");
          points.push([29+i+dx,22+j+dy,edge?"K":c]);
          pixels.add(29+i+dx+(22+j+dy)*128);
          bottom=j;
        }
        if(bottom===-30)continue;
        for(let z=1;z<=12;z++){
          const shade=yellow?(i<9?"O":"o"):(i<0?"E":"M");
          dot(29+i+dx,22+bottom+dy+z,z===12||i===29||i===-29||(yellow&&i===0)?"K":shade);
        }
      }
      for(const [x,y,c] of points){
        const p=x+y*128;
        const rim=!pixels.has(p+1)||!pixels.has(p-1)||!pixels.has(p+128)||!pixels.has(p-128);
        dot(x,y,rim?"K":c);
      }
    }
    wedge(join,arc,false,0,0);
    wedge(0,join,true,Math.round(4*lift),-Math.round(5*lift));
    if(lift===1)star(46,2,2,"W");
    return canvas;
  };
})();
return piechart_iso;
}
]);
