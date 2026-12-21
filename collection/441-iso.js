window.pixelBatch("441-iso",[
function(){
const teamaster_iso = (() => {
  // お茶の先生　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", s: "#f39964", t: "#ffdab3",
    p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    V: "#154336", U: "#4db349", L: "#adec55", u: "#ffcedc",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", r: "#de4180",
    f: "#49266a"
  };
  const master = { x: -4, y: -2, rows: [
    "...........KKK..................................",
    "........KKKDDDKKK...............................",
    "......KKBBBBBBDDDKK.............................",
    ".....KBBBBBBBBBDDDDK............................",
    "....KBBBBBBBBBBBDDDDK...........................",
    "....KBBBBBBBBBBDDDDDKKKK........................",
    "...KBBBBBBBBBBBDDDDDDDDDKKKK....................",
    "...KBBBBBBBBBBDDDDDDDBBDDDDDKKK.................",
    "..KDBBBBBBBBBDDDDDDDDqOOBDDDDDDKK...............",
    "..KDDBBBBBBBDDDDDDDOOOOOOBDDDDDDDK..............",
    "..KDDDDDDDDDDDDDOOOOOOOODDBDDDDDDDKK............",
    "...KRRRDDDDDDOOOOOOOOOBBBBBBDDDDDDDDK...........",
    "..KPPPPRDDOOuuuOOOOqqDDDDDDDBBDDDDDDDK..........",
    ".KPPPPPRROOuuuupDqqqDDDDDDDDDDBBDDDDDK..........",
    "KRPPPPRREMuuYYuprqqqDDDDDDDDDDDDBBDDDDK.........",
    "KRPPPRRREMuuYYpprqqDDDDDDDDDDDDDDDDDDDqK........",
    "KRRRRRREEMpppppprDDDDDDDDDDDDDDDDDDDDDqK........",
    ".KRRREEEMBDppprrDDDDDDDDDDDDDDDDDDDDDDDqK.......",
    "..KEEEMMDDDDrrrDDDDDDDDDDDDDDDDDDDDDDDDqK.......",
    "..KDMMMDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.......",
    "..KDDDDDDDDDDDDDDDDDDDDDDttDDDDDDDDsssDDDK......",
    "..KDDDDDDDDDDDDDDDDDDDDDDttttttDDtssssssHK......",
    "..KDDDDDDDDDDDDDtttDDDDDtttttttttsssssssHK......",
    "..KDDDDDDDDDDDDDtttttDDttttttttttssssssKHK......",
    "..KDDDDDDDDDDDDDstttttKtttttKtttssKssKKsHK......",
    "..KDDDDDDDDDDDDDsstttKKKKtKKKKtssssKKssHHK......",
    "...KDDDDDDDDDDDtssttttKKKKKKKssssssssssHHK......",
    "...KDDDDDDDDDDDssHtttttKKKKKssssssssssHHHK......",
    "....KDDDDDDDDDsssHtttttttKsssssssssssHHHK.......",
    ".....KDDDDDDssssHHsssPPPPsssssssssssHHHHK.......",
    ".....KqDDDDDssHHHssssPPPPssssssssHsHHHHK........",
    "......KqDDDDDHHHsssssssssssssHssHsHHHHHK........",
    ".......KKqDDDDDsssssssssssssssHHHHHHHHK.........",
    ".........KqqqDDDHsssssssssssssHHHHHHHDDK........",
    ".........KDDqqqqqqHssssssssHHHHHHHHifDDK........",
    ".........KDDiiCqqqqqHHHHHHHHHHHHHigfffDDK.......",
    ".........KhiiiiCCCCqqqqHHHHHHHiiighhgffDK.......",
    "........KhiiiiigCCCCCiiiiiCiiiigghhhhgffDK......",
    ".......KhiiiiiiigCCCCCiiiiiiiigiihhhhggfDDK.....",
    ".......KhiiiiiiiigCCCCCiiiiiigiihhhhhhgffDK.....",
    "......KhiiiiiiiiiigCCCCCiiiigiihhhhhhhggffDK....",
    ".....KhhiiiiiiiiiiiggCCCCiigiihhhhhhhhggfffDK...",
    ".....KhhhiiiiiiiiiiiigCCCggiiOOOOOhhhhggfffDK...",
    ".....KhhhiiiiiiiiiiOOOOGGGGGGGGGOOOhhgggffffDK..",
    ".....KhhhhiiiiGGGGGGGGGGGGGGGGGGGOOhhgggfffffK..",
    ".....KhhhhhhhhOGGGGGGGGGGGGGGGGEEEEEEgggfffffDK.",
    ".....KhhhhhhhhhGGGGGGGGGGEEEEEPPPPEEEggffffffDK.",
    ".....KhhhhhhhhhOGGGEEEPPPPPPPPEEEEEEEggfffffDDK.",
    ".....KhhhhhhhhhEEPPPPPEEEEEEEEEEEGGGOgffffffDDK.",
    ".....KhhhhhhhhhEEEEEEEEEEEEGGGGGGGGGGOffffffDDK.",
    ".....KDhhhhhhhhEEEEEEGGGGGGGGGGGGGOOOOffffffDDDK",
    ".....KDfhhhhhhphpOGGGGGGGGGGOOOOOOOfffffffffDDDK",
    ".....KDfghhhhppYppGGGGOOOOOOOOgggfffffffffffDDDK",
    "....KDfffgghhhprphOOOOOOOOggggggfffffffffffDDDDK",
    "....KDffffggggpgpgOOOgggggggggfffffffffffffDDDDK",
    "....KDDDffffgggggggggggggggffffffffffffffffDDDDK",
    ".....KDDDDfffffggggggggfffffffffffffffffDDDDDKK.",
    "......KKDDDDDfffffffffffffffffffffDDDDDDDDDKK...",
    "........KKDDDDDDDDDDffffffffDDDDDDDDDDDDDKK.....",
    "..........KKDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.......",
    "............KKDDDDDDDDDDDDDDDDDDDDDDKK..........",
    "..............KKKKKKKKKKKKKKKKKKKKKK............"
  ] };
  const cup = { x: 25, y: 32, rows: [
    "........KKKKKKKKKKKKKKK........",
    "......KKSSSSSSSSSSSSSSSKK......",
    "....KKSSSVVVVVVVVVVVVVSSSKK....",
    "..KKSSBVVVVVVVVVVVVVVVVVBSSKK..",
    ".KSSSVVVVVUUUUUUUUUUUVVVVVSSSK.",
    ".KSSVVVUUUUUUUUUUUUUUUUUVVVSSK.",
    "KSSVVUUUUUUUUUUUUUUUUUUUUUVVSSK",
    "KBBVUUUUUUUUUUUUUUUUUUUUUUUVBBK",
    "KBBVUUUUUUUUUUUUUUUUUUUUUUUVBBK",
    "KDBBUUUUUUUUUUUUUUUUUUUUUUUBBKK",
    "KDBBBUUUUUUUUUUUUUUUUUUUUUBBBKK",
    "KqDBBBBUUUUUUUUUUUUUUUUUBBBqKKK",
    "KqDBBBBBBVUUUUUUUUUUUVBBBqqqKKK",
    ".KqDBBBBBBBBBBBBBBBBBBBDDqqKKK.",
    ".KqDDDBBBBBBBBBBBBBBDDDDDKKKKK.",
    "..KKDDDDBBBBBBBBBBBBDDDqKKKKK..",
    "....KKDDDDDDDDDDDDDDqqqqKKK....",
    "......KKDDDDDDDDDDDDqqqKK......",
    "........KKKKKKKKKKKKKKK........"
  ] };
  const whisk = { x: 33, y: 19, rows: [
    ".............KKK........",
    "............KJJJK.......",
    "...........KHOJJHK......",
    "...........KJOJJHK......",
    "..........KHOJJJHK......",
    "..........KJOJJHHKKK....",
    ".........KHOJsttttssK...",
    ".........KHOtttttttssK..",
    ".........KJtttttttssssK.",
    "........KHttttttttsssssK",
    "........KJssssssssssssHK",
    ".......KHOssssssssssssHK",
    ".......KHHJsssssssssHHK.",
    "......KHIIHHssssssHHHK..",
    ".....KHIJJOIIHHHHHHHK...",
    "....KHHIJJOIIHKKKKKK....",
    "....KHIJJIOIIHK.........",
    "...KHIIJJIOIIHK.........",
    "..KHIIJIJIOIIHK.........",
    ".KHHIIJJIIOIIHK.........",
    "KHHIIJIJIIOIIHK.........",
    ".KKKHHHHIIIIIHK.........",
    "....KKKKKKHHHHK.........",
    "..........KKKK.........."
  ] };
  const rim = { x: 4, y: 35, rows: [
    ".....KKKKK.............................................",
    "....KgggggK............................................",
    "...KiiiiiggK...........................................",
    "..KiiiiiiiggK..........................................",
    ".KhiiiiiiiiggK.........................................",
    ".KhiiiiiiiiiggK.......K...........................K....",
    "KfhiiiiiiiiiiggKKK...KDK.......................KKKKK...",
    "KfhiiiiiiiiiiiggggKKKKKDKK....................KtttssK..",
    "KfhhiiiiiiiiiiiiiiiiggKDDDKK.................KtttttssK.",
    ".KfhhiiiiiiiiiiiiiiiiigDDDDDKK.............KKstttttssHK",
    ".KffhhiiiiiiipipiiiiiiitttssDDKKKKKK.KKKKKKqqtttttssssK",
    "..KffhhiiiiippYppiiiittttttsssDDDDDDKDDDDqqqqstttssssHK",
    "...KffhhiiiiiprpiiiiittttttsssDDDDDDDDDqqqqqqssssssssHK",
    "....KffhhiiiiiiiiiiistttttsssssSSSSSSSSqqqqKKsssssssHHK",
    ".....KffhhiiiiiiiiiisttttsssssHqqqqqqqqqqKKKKKsssssHHK.",
    "......KffhhhhiiiiiiissssssssssHqqqqqqqqKKKKKKKKHHHHHK..",
    ".......KffhhhhiiiiiiissssssssHKKKKKKKKKKKKKKK..KKKKK...",
    "........KffgghiiiiiiissssssHHHKKKKKKKKKKKKKK...........",
    ".........KffffgiiiiiigBHHHHHKK..KKKKKKKKK..............",
    "..........KKffggiiiigBBKKKKK...........................",
    "............KKKgiiiggBK................................",
    "...............KKiigKK.................................",
    ".................KKK..................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 36;
    const a=t*Math.PI/6;
    paint(master);
    paint(cup);
    turn(whisk,48,29,.49*Math.sin(a)*180/Math.PI,0,Math.round(Math.cos(a)),true);
    for(let i=0;i<4;i++){
      const k=(t+3*i)%12;
      const x=33+i*4+Math.round(Math.sin(a)),y=41-Math.round(3*Math.sin(k*Math.PI/12));
      disc("L",x,y,k<6?2:1);
      dot(x,y-1,"F");
    }
    paint(rim);
    return canvas;
  };
})();
return teamaster_iso;
},
function(){
const rockshark_iso = (() => {
  // 岩礁のサメ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", q: "#363047"
  };
  const tail = { x: 0, y: 9, rows: [
    "...K.................",
    "..KDKK...............",
    "..KDADKK.............",
    "..KDBAADKK...........",
    "...KBSBAADK..........",
    "...KDBSBBADK.........",
    "...KDBSSSBADK........",
    "...KDDBSSSADDK.......",
    "....KDBBSSSADDK......",
    "....KDBBSSSSSDDK.....",
    "....KDDBBSSSSSDDK....",
    ".....KDBBSSSSSSDDK...",
    ".....KDDBBSSSSSSDK...",
    "......KDBBBSSSSSBDK..",
    "......KDDBBBBSSSSBDK.",
    ".......KDDBBBBBSSBBDK",
    "......KDDDDBBBBBBBBDK",
    "......KDDDBBSSSSSBBDK",
    ".....KDDDBSSSSSSBBDK.",
    "....KDDDBSSSSSBBBBDK.",
    "....KDDSSSSSBBBBBDDK.",
    "...KDDSSSBBBBBBDDDK..",
    "..KDDBBBBBBBBDDDKK...",
    ".KDDBBBBDDDDDDKK.....",
    ".KDDDDDDDDDDKK.......",
    "KDDDDDDKKKKK.........",
    ".KKKKKK.............."
  ] };
  const shark = { x: 11, y: 1, rows: [
    "................K..................................",
    "..............KKDK.................................",
    "............KKDBADK................................",
    "..........KKDBAAAADK...............................",
    ".........KDBAAAAAAADKK.............................",
    ".........KDBSAAAAAAADDK............................",
    ".........KDDSSSAAASSSDDK...........................",
    "..........KDSSSSSSSSSSDDK..........................",
    "..........KDBSSSSSSSSSDDDK.........................",
    "..........KDBSSSSSSSSBBDDK.........................",
    "..........KDDSSSSSSSSBBDDK.........................",
    "...........KDSSDSSSSBBDDDK.........................",
    "...........KDBBDSSSSBBDDDK.........................",
    "...........KDBBBDSSBBBDDDDK........................",
    "...........KDBBBDBBBBDDDDDK........................",
    ".........KKDDBBDBBBBBDDDDDDK.......................",
    ".......KKDDDBBBDBBBBBBDDDDDDKKK....................",
    ".....KKDDDDDBBDBBBBBBBDDDDDDDDDKK..................",
    "...KKDDDDBSDBDBBBBBBBBBDDDDDSSDDDKK................",
    "..KDDDDDBSSDDDDBBBBBBBBDDDDDDAAADDDKK..............",
    "..KDDDDSSSSDDDDDDDDDDBBBDDDDAAAAAADDDKK............",
    "..KDDDSSSSSSSSDDDDDDDDDDDDAAAAAAASSSDDDKK..........",
    ".KDDSSSSSSSSSSSSSSSSDDDDSAAAAAASSSSSSSDDDKK........",
    ".KDSSSSSSSSSSSSSSSSSSSSSSSSAASSSSSSSSSSSDDDK.......",
    ".KDBBBBBBSSSSSSSSSSSSSSSSSSSKSSSSSSSKKSDSDDDK......",
    ".KBBBBBBBBBBBBBBBSSSSSSqSSSSKKKGSSGGKKDSSSSDDK.....",
    "KDDBBBBBBBBBBBBBBBBSSSqSSSDSSKGGGGGKKSDSSSSSSDK....",
    "KDDDDBBBBBBBBBBBBBBBBBqSSSDSSSKGGGKKBDBBBBSSSSDK...",
    ".KDDDDBBBBBBBBBBBBBBBqBBSDSBBBBKKKBBDBBBBBBBBBBDK..",
    "..KDDDDDBBBBBBDDSBBBBqBBBDBBBBBBBBBBBDDBBBBBBBBBDK.",
    "...KKDDDDBBBBDDSSBBBBqBBDBBBBBBBBBBBBBBDBBBBBBBBBDK",
    ".....KDDDDDDDDSSBBBBBqBBBDCBBBBBBBBBBBDBBBBBBBBBDK.",
    "......KDDDDDDSSSBBBBBBDCCKKKKKKKKKKKKKKKKKKKKKMDK..",
    ".......KKDDSSSSSBBBBBDDDDMMWWWWMWWWWMWWWWMWWWWDK...",
    ".......KDDSSSSSBBBBBDDDDCCMMWWWMMWWWMMWWWMMWWWK....",
    ".....KKDDSSSSSSBBBBDDDDCCCMMWWMMMWWMMMWWMMMWWK.....",
    "....KDDDSSSSSBBBBBDDDDCCCCMMMWMMMMWMMMMWMMMMWK.....",
    "...KDDDSSBBBBBBBBDDDDCCCCCCMMMMMMMMMMMMMKKKKK......",
    "..KDDDBBBBBBBBBBDDDDCCCCCCCMMMMMKKKKKKKK...........",
    "...KDDDDDDBBBBBDDDDKCCCCCCCCCKKK...................",
    "....KKDDDDDDDDDDKKK.KKKKKKKKK......................",
    "......KKDDDKKKKK...................................",
    "........KKK........................................"
  ] };
  const jaw = { x: 34, y: 35, rows: [
    ".KK.....K....K....K......",
    "KCCKK..KWK..KWK..KWK...K.",
    "KDCCCKKKWWK.KWWK.KWWKKKDK",
    "KDDCCCCWWWKKWWWKKWWWKDCDK",
    "KDDDCCCWWWWCWWWWDWWWWCCDK",
    "KDDDCCWWWWWWWWWWWWWWWCDK.",
    "KDDDDCCCCCCCCCCCCCCCCCDK.",
    ".KKDDDCCCCCCCCCCCCCCDDDK.",
    "...KKDDDDDDCCCCCCDDDDKK..",
    ".....KKDDDDDDDDDDDDKK....",
    ".......KKKKKDDDDDKK......",
    "............KKKKK........"
  ] };
  const chip = { x: -5, y: -4, rows: [
    "...KKKKK...",
    "..KDAADDK..",
    ".KDAAAAADK.",
    "KDAAAAAABK.",
    "KDBAAAABBDK",
    "KDBBBBBBDK.",
    "KDDDBBDDDK.",
    ".KDDDDDDK..",
    "..KDDDKK...",
    "...KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const a=t*Math.PI/24;
    const open=Math.max(0,Math.sin((t-4)*Math.PI/30));
    turn(tail,16,25,.3*Math.sin(a*2)*180/Math.PI,0,0,true);
    paint(shark);
    turn(jaw,35,37,(-.24+.53*open)*180/Math.PI,0,0,true);
    for(const start of [14,21]){
      const k=t-start;
      if(k>=0&&k<13)turn(chip,0,0,k*.32*180/Math.PI,46+Math.round(.86*k),38+Math.round(k*k*.12),true);
    }
    return canvas;
  };
})();
return rockshark_iso;
},
function(){
const crane_iso = (() => {
  // 丹頂の舞　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", H: "#733828", q: "#363047", I: "#ffdf9e"
  };
  const far = { x: 25, y: 0, rows: [
    "............................KKK.....",
    ".......................KKKKKqqqK....",
    "....................KKKqqqqqqqK.....",
    "...................KqqqqqqBBqK......",
    "..................KqqqBBBBBqK.......",
    "...............KK.KBBBBBBBqqK.......",
    "..............KAAKqBBBBBBqqK.KKK....",
    "..............KAWAABBBBBqqKKKqqqK...",
    ".............KAWWWAAABBBqqqqqqqK....",
    ".............KAWWWAAAAAqqqqBBqK.....",
    "............KAWWWWWAAAqBBBBBqK......",
    "............KAWWWWAAAAqBBBBqqK......",
    "...........KAWWWWWAAAqBBBBqqK.KKK...",
    "...........KAWWWWAAAqBBBBqqKKKqqqK..",
    "..........KAWWWWWAAqAABBqqqqqqqqK...",
    "..........KAWWWWAAAqAAAAqqqqBBqK....",
    ".........KAWWWWWAAqCAAAqBBBBBqK.....",
    "......KKKKAWWWWAAqCAAAqBBBBBqqK.....",
    "....KKWWWAWWWWAAACAAAqBBBBBqqK.KKK..",
    "...KWWWWWWCWWWAAqAAAqBBBBBqqKKKqqqK.",
    "..KWWWWWWWWCWAAqAAAqAAABqqqqqqqqqK..",
    ".KWWWWWWWWWCAAqAAAqCAAAAAqqqqBBqK...",
    ".KWWWWWWWWWCCAqAAqCCCAAAqBBBBBqK....",
    "KWWWWWWWWWWCCSAAqCCCAAqBBBBBBqqK....",
    "KWWWWWWWWWWCCAqCCCAAqBBBBBBBqqK.KKK.",
    "KWWWWWWWWWCCAACCAAqCAABBBBqqqKKKqqqK",
    "KWWWWWWWWWCCASAAqCCCCAAAqqqqqqqqqqK.",
    "KWWWWWWWWCCCASqqCCCCCAAAAAqqqqBBqK..",
    "KCWWWWWWCCCAASCCCCCCCCAqqqBBBBBqK...",
    "KACWWWCCCCAASSCAAqqBBBBBBBBBBBqqK...",
    ".KCCCCCCCAASSqqCCCCCABBBBBBBBqqK....",
    ".KACCCCAAASSSCCCCCCCCAAqqqqqqqK.....",
    "..KAAAAAASSSqqqCCCCCCCAAAqqqqK......",
    "...KSSSSSSSKKKKKKKCCCCqAAAAqK.......",
    "....KKSSSKK.......KKKCCKKKKK........",
    "......KKK............KK............."
  ] };
  const body = { x: 1, y: 19, rows: [
    "...................KKKKKK...................",
    "...............KKKKAAAAAWKKKKKK.............",
    ".............KKAAAWWWWWWWWWWWWWKKK..........",
    "...........KKAAAWWWWWWWWWWWWWWWWWWKK........",
    "..........KAAAAWWWWWWWWWWWWWWWWWWWWWK.......",
    ".........KAAAAWWWWWWWWWWWWWWWWWWWWWWWKK.....",
    "........KBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWK....",
    ".......KBAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWK...",
    ".......KBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    "......KBBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK..",
    "......KBBAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "......KBBAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.",
    "......KBBAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK",
    ".....KqqBAAAAAWWWWWWWWWWCCCCCCCCWWWWWWWWWWWK",
    "...KKqqBBBAAAAWWWWWWWWWCCCCCCCCCCCWWWWWWWWWK",
    "..KqqqBBqBAAAAAWWWWWWWWCCCCCCCCCCCCWWWWWWWK.",
    ".KqqqqqqqBBAAAAAWWWWWWWCCCCCCCCCCCCCWWWWWWK.",
    "KqqqqqKKqBBBAAAAAAWWWWWWCCCCCCCCCCCCWWWWWAK.",
    ".KKKKK.KqqqBBAAAAAAWWWWWWCCCCCCCCCCCWWWWAK..",
    "......KqqqqqBBBAAAAAAWWWWWWCCCCCCCCWWWWAAK..",
    ".....KqqqqqqqqBBAAAAAAAAWWWWWWWWWWWWWAAAK...",
    "....KqqqqqqKKKKBBBAAAAAAAAAAAAWAAAAAAABK....",
    "....KqqqKKK....KKBBBBAAAAAAAAAAAAAAABBDK....",
    "...KqqKK.........KKKBBBBBBAAAAAABBBBKBDDK...",
    "....KK..............KKKDDBBBBBBBKKKK.KBDDK..",
    "......................KDDDKKKKKK......KBDDK.",
    "......................KDDDK...........KDBDDK",
    "......................KDDDK.K.......KKBBDDK.",
    "......................KDDDKKDK....KKBBDDDK..",
    "......................KDDDKDDDKK.KBBDDDKK...",
    "......................KDDDKKDDDDKBDDDDK.....",
    "......................KDDDK.KDDDDDDDKK......",
    "......................KDDDK..KDDDDDK........",
    "......................KDDDK...KKDKK.........",
    "......................KDDDK.....K...........",
    "......................KDDDK.KKKK............",
    "......................KDDDKKDDDDK...........",
    ".....................KKDDDDDDDDDDK..........",
    "....................KDDDDDDDDDDDK...........",
    "...................KDDDDDDDDDDDDK...........",
    "..................KDDDDKKKKKDDDDDK..........",
    "...................KDKK.....KKDDK...........",
    "....................K.........KK............"
  ] };
  const wing = { x: -2, y: 2, rows: [
    ".....KKK.........................",
    "....KqqqKKKKK....................",
    ".....KqqqqqqqKKK.................",
    "......KqBBqqqqqqK................",
    ".......KqBBBBBqqqK...............",
    "........KqBBBBBBBK.KK............",
    "....KKK.KqqBBBBBBqKAAK...........",
    "...KqqqKKKqqBBBBBAAWAK...........",
    "....KqqqqqqqBBBAAAWWAAK..........",
    ".....KqBBqqqqAAAAAWWWAK..........",
    "......KqBBBBBBAAAWWWWAK..........",
    ".......KqBBBBqAAAWWWWAK..........",
    "...KKK.KqqBBBBqAAAWWWWAK.........",
    "..KqqqKKKqqBBBqAAAWWWWAK.........",
    "...KqqqqqqqqBBAqAAAWWWAK.........",
    "....KqBBqqqqAAAAAAAWWWWAK........",
    ".....KqBBBBBqAAAqAAAWWWAK........",
    "......KqBBBBBqAAAqAAWWWWKKK......",
    "..KKK.KqqBBBBBqAAqAAWWWWWWWKK....",
    ".KqqqKKKqqBBBBBAAAqAAWWWWWWWCK...",
    "..KqqqqqqqqqBAAqAAAAAWWWWWWWWCK..",
    "...KqBBqqqqAAAAAqAAqWWWWWWWWWCAK.",
    "....KqBBBBBqAAACCqAAWWWWWWWWWCCK.",
    ".....KqBBBBBBqAACCqWWWWWWWWWWCCSK",
    ".KKK.KqqBBBBBBqAAACWWWWWWWWWWCCAK",
    "KqqqKKKqqqBBBBAAqAAWWWWWWWWWCCAAK",
    ".KqqqqqqqqqqAAACCqAWWWWWWWWWCCASK",
    "..KqBBqqqqAAAAACCCCWWWWWWWWCCCASK",
    "...KqBBBBBqqqACCCCCCWWWWWWCCCAASK",
    "....KqBBBBBBBBBqqqAACWWWCCCCAASSK",
    "....KqqBBBBBBBBACCCqCCCCCCCAASSK.",
    ".....KqqqqqqqAACCCCCACCCCAAASSSK.",
    "......KqqqqAAACCCCCCqAAAAAASSSK..",
    ".......KqAAAqKCCCKKKKKSSSSSSSK...",
    "........KKKKKCCKK.....KKSSSKK....",
    ".............KK.........KKK......"
  ] };
  const neck = { x: 28, y: 1, rows: [
    ".......KKKKKKKK...................",
    ".....KKERRRRRRRKKK................",
    "....KERRRRRRRRRRRCK...............",
    "....KERRRRRRRRRRRECK..............",
    "....KERRRRRRRRRRRECCK.............",
    "...KBEEERRRRRRREEECCCK............",
    "...KBWWEEEEEEEEEEqqCCAK...........",
    "..KBBWWWWEEEEEEEqqWqCAK...........",
    "..KBBWWWWWWWWWWCqqqqAAK...........",
    "..KBBCWWWWWWWWCCqHHqIIKKK.........",
    "..KDBCCCCCCCCCCCCqqHIIIIIKKK......",
    "..KDDDCCCCCCCCCCCAAHIIIIIIIHKKK...",
    "...KDDDCCCCCCCCAAAHHHHHIIIIIIIHKK.",
    "...KDDDDAAAAAAAAAAAHHHHHHHHHHIIIHK",
    "....KqDDDAAAAAAAAAqqKKKKKKKKKKKKK.",
    ".....KqqqqqqqqqqqqKK..............",
    "......KqCqqqqqqqKK................",
    "......KqCCCCDDDDqK................",
    "......KqqCCCDDDDqK................",
    ".......KqCCCDDDDqK................",
    ".......KqCCCDDDDqK................",
    ".......KCCCCDDDDqK................",
    "......KqCCCCDDDDqK................",
    "......KqCCCDDDDqqK................",
    ".....KqDCCCDDDDqK.................",
    "....KqDCCCCDDDDqK.................",
    "....KDCCCCCDDDqqK.................",
    "...KqCCCCCDDDqqK..................",
    "..KqCCCCCDDDqqqK..................",
    ".KqCCCCCDDDDqqK...................",
    ".KCCCCCDDDDqqK....................",
    "KqCCCCDDDDqqK.....................",
    "KqCCCDDDDqqqK.....................",
    "KqqDDDDDqqqK......................",
    ".KqqDDDqqqK.......................",
    ".KqqqqqqqK........................",
    "..KKqqqKK.........................",
    "....KKK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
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
    const spread=(1+Math.cos(t*Math.PI/30))/2;
    function fold(part,cx,cy,angle){
      const scale=.56+.44*spread;
      const x=Math.round(cx+(part.x-cx)*scale),y=Math.round(cy+(part.y-cy)*scale);
      const rows=[];
      for(let j=0;j<Math.floor(part.rows.length*scale);j++){
        const row=part.rows[Math.floor(j/scale)];
        let s="";
        for(let i=0;i<Math.floor(row.length*scale);i++)s+=row[Math.floor(i/scale)];
        rows.push(s);
      }
      turn({x,y,rows},cx,cy,angle*(1-spread)*180/Math.PI,0,0,true);
    }
    fold(far,32,29,.77);
    paint(body);
    fold(wing,23,33,-.95);
    turn(neck,33,33,(-.28*spread+.06)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return crane_iso;
},
function(){
const sandals_iso = (() => {
  // 天狗の一本歯下駄　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#512531", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const back = { x: 13, y: 1, rows: [
    ".....................KKKKKK.....................",
    "...................KKhhhhhhKKKKK................",
    "..............KKKKKhhRRRREEhhhhhK...............",
    "............KKKKKhhRRRRRRRRRREEEhK..............",
    "..........KKKKThhRRRRRRRRRRERPREEhK.............",
    "........KKKKTThRRRRRREEMMERPPRPREEhK............",
    "......KKKKTTThRRRRREEMMMRPPRRRRPYYGhK...........",
    "....KKKKTTTTThMRREEMMMMRPRRRRRRYYYYGhK..........",
    "..KKKKTTTTTIIhMMMMMMMhMRPRRREEYYYYGGOhK.........",
    ".KKKTTTTTIIIIIhMMMMhhhRPRREEEMGYYGGOOhK.........",
    "KKTTTTYYIIIIIIIhhhhThMRPRREEMMGGGGGOHhK.........",
    "KKTTTIIIYYIIIIIIIIIIhRPRREEMMhhOOOOHEhK.........",
    "KKJTTTITTIYYIIIIIIIhMRPRREEMhTThHHHREMhK........",
    "KKJJJTTTITTIYYIIIIIhRPRREEMMhIIhMRRREMhKKK......",
    "KKJOJJJTTTITTIYYIIhMRPRREEMhTIIIhRRREEhTKKKK....",
    "KKJJOOJJJTTTITTIYYhRPRREEMMhITTIhMRRREMhTTKKKK..",
    "KKHJJJOOJJJTTTITThMRPRREEMhIIIIThMRRREMhTTTTKKK.",
    "KKHHHJJJOOJJJTTTIhRPRREEMMhIIIIIIhMREEMhTTTTTTKK",
    ".KKHHHHJJJOOJJJThMRRRREEMhIIIIIIIhMMMMMhIITTTTKK",
    "..KKKHHHHJJJOOJJhMRRREEMMhIIIIIIIIhMMMhTIIIITTKK",
    "...KKKKHHHHJJJOOhMMEEEMMhTYYIIIIIIIhhhIITTITJJKK",
    ".....KKKKHHHHJJJOhMMMMMhIIITYYIIIIIIIIIIITJJOJKK",
    ".......KKKKHHHHJJJhMMMhTTIIIIITTIIIIIIITJJOOJJKK",
    ".........KKKKHHHHJJhhhJJJTTIIIIIIIIIITJJOOJJJJKK",
    "...........KKKKHHHHJJJOOJJJTTIIIIIITJJOOJJJJHHKK",
    "............KJJKKHHHHJJJOOJJJTTIITJJOOJJJJHHHHKK",
    "............KJJJJKKHHHHJJJOOJJJJJJOOJJJJHHHHKKK.",
    "............KJJJJJJKKHHHHJJJOOOOOOJJJJHHHHKKKK..",
    "............KJJJJJJJHKKHHHHJJJJJJJJJHHHHKKKK....",
    "............KJJJJJJJHOOKKHHHHJJJJJHHHHKKKK......",
    "............KJJJJJJJHOOOTKKHHHHHHHHHKKKK........",
    "............KJJJJJJJHOOOTOOKKHHHHHKKKK..........",
    "............KJJJJJJJHOOOTOOOOKKKKKOOK...........",
    "............KJJJJJJJHOOOTOOOOOOOOOhhK...........",
    "............KJJJJJJJHOOOTOOOOOOOhhhhK...........",
    "............KJJJJJJJHOOOTOOOOOhhhhKK............",
    "............KJJJJJJJHOOOOOOOhhhhKK..............",
    "............KhhJJJJJHOOOOOhhhhKK................",
    "............KhhhhJJJHOOOhhhhKK..................",
    ".............KKhhhhJIOhhhhKK....................",
    "...............KKhhhhhhhKK......................",
    ".................KKhhhKK........................",
    "...................KKK.........................."
  ] };
  const front = { x: -1, y: 19, rows: [
    ".....................KKKKKK.....................",
    "...................KKhhhhhhKKKKK................",
    "..............KKKKKhhRRRREEhhhhhK...............",
    "............KKKKKhhRRRRRRRRRREEEhK..............",
    "..........KKKKThhRRRRRRRRRRERPREEhK.............",
    "........KKKKTThRRRRRREEMMERPPRPREEhK............",
    "......KKKKTTThRRRRREEMMMRPPRRRRPYYGhK...........",
    "....KKKKTTTTThMRREEMMMMRPRRRRRRYYYYGhK..........",
    "..KKKKTTTTTIIhMMMMMMMhMRPRRREEYYYYGGOhK.........",
    ".KKKTTTTTIIIIIhMMMMhhhRPRREEEMGYYGGOOhK.........",
    "KKTTTTYYIIIIIIIhhhhThMRPRREEMMGGGGGOHhK.........",
    "KKTTTIIIYYIIIIIIIIIIhRPRREEMMhhOOOOHEhK.........",
    "KKJTTTITTIYYIIIIIIIhMRPRREEMhTThHHHREMhK........",
    "KKJJJTTTITTIYYIIIIIhRPRREEMMhIIhMRRREMhKKK......",
    "KKJOJJJTTTITTIYYIIhMRPRREEMhTIIIhRRREEhTKKKK....",
    "KKJJOOJJJTTTITTIYYhRPRREEMMhITTIhMRRREMhTTKKKK..",
    "KKHJJJOOJJJTTTITThMRPRREEMhIIIIThMRRREMhTTTTKKK.",
    "KKHHHJJJOOJJJTTTIhRPRREEMMhIIIIIIhMREEMhTTTTTTKK",
    ".KKHHHHJJJOOJJJThMRRRREEMhIIIIIIIhMMMMMhIITTTTKK",
    "..KKKHHHHJJJOOJJhMRRREEMMhIIIIIIIIhMMMhTIIIITTKK",
    "...KKKKHHHHJJJOOhMMEEEMMhTYYIIIIIIIhhhIITTITJJKK",
    ".....KKKKHHHHJJJOhMMMMMhIIITYYIIIIIIIIIIITJJOJKK",
    ".......KKKKHHHHJJJhMMMhTTIIIIITTIIIIIIITJJOOJJKK",
    ".........KKKKHHHHJJhhhJJJTTIIIIIIIIIITJJOOJJJJKK",
    "...........KKKKHHHHJJJOOJJJTTIIIIIITJJOOJJJJHHKK",
    "............KJJKKHHHHJJJOOJJJTTIITJJOOJJJJHHHHKK",
    "............KJJJJKKHHHHJJJOOJJJJJJOOJJJJHHHHKKK.",
    "............KJJJJJJKKHHHHJJJOOOOOOJJJJHHHHKKKK..",
    "............KJJJJJJJHKKHHHHJJJJJJJJJHHHHKKKK....",
    "............KJJJJJJJHOOKKHHHHJJJJJHHHHKKKK......",
    "............KJJJJJJJHOOOTKKHHHHHHHHHKKKK........",
    "............KJJJJJJJHOOOTOOKKHHHHHKKKK..........",
    "............KJJJJJJJHOOOTOOOOKKKKKOOK...........",
    "............KJJJJJJJHOOOTOOOOOOOOOhhK...........",
    "............KJJJJJJJHOOOTOOOOOOOhhhhK...........",
    "............KJJJJJJJHOOOTOOOOOhhhhKK............",
    "............KJJJJJJJHOOOOOOOhhhhKK..............",
    "............KhhJJJJJHOOOOOhhhhKK................",
    "............KhhhhJJJHOOOhhhhKK..................",
    ".............KKhhhhJIOhhhhKK....................",
    "...............KKhhhhhhhKK......................",
    ".................KKhhhKK........................",
    "...................KKK.........................."
  ] };
  const maple = { x: -10, y: -10, rows: [
    "..........K..........",
    ".........KEK.........",
    ".........KEK.........",
    "....K...KEEEK...K....",
    "...KEKK.KEPEK.KKEK...",
    "...KEEEKEEPEEKEEEK...",
    "....KEEEEEPEEEEEEK...",
    ".KKKKEPEEEPEEEPEK.KK.",
    "KEEEKKEPEEPEEPEEKKEEK",
    ".KEEEEEPEEPEEPEEEEEK.",
    "..KEREEEPEPEPEEEREEK.",
    "..KEERREEPPPEERREEK..",
    "...KEERRRPPPRRRREEK..",
    "...KEERRRRPRRRREEK...",
    "..KEEEERRRORRREEEEK..",
    "..KEEEEERROEEEEEEEK..",
    "...KKKKKEEOEKKKKKK...",
    "........KKOK.........",
    ".........KOK.........",
    "........KOK..........",
    ".......KOK...........",
    "........K............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const a=t*Math.PI/24,hop=Math.max(0,Math.sin(a));
    paint(back);
    turn(front,17,52,-.16*hop*180/Math.PI,0,-Math.round(7*hop),true);
    const x=12+Math.round(6*Math.sin(a));
    turn(maple,0,0,t*7.5,x,11+Math.round(6*Math.cos(a)),true);
    return canvas;
  };
})();
return sandals_iso;
},
function(){
const roastcorn_iso = (() => {
  // 屋台の焼きとうもろこし　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const corn = { x: -1, y: -2, rows: [
    ".......................................KKKK....KKKK...........",
    "......................................KGGTOK..KYYGOK..........",
    ".....................................KIIFGTOKKFFFYGOK.........",
    ".....................................KIFIFFTJKFFFFFGJKK.......",
    "...................................KKKGIIIGTOJYFFFYGOJJK......",
    "..................................KGGTGGIGGTOGYYFYYGOGOJK.....",
    ".................................KIIFGTGGGTTOYGYYYGGOYGOJK....",
    ".................................KIFIFFTTTTOFFFGGGGOIFFGJK....",
    "...............................KKKGIIIGTOJYFFFYGOJYIIIYGOJK...",
    "..............................KGGTGGIGGTOGYYFYYGOGYYIYYGOTOK..",
    ".............................KIIFGTGGGTTOYGYYYGGOYGYYYGGOGTOK.",
    ".............................KIFIFFTTTTOFFFGGGGOIFFGGGGOYTTTJK",
    "...........................KKKGIIIGTOJYFFFYGOJYIIIYGOJGYYYGTOK",
    "..........................KGGTGGIGGTOGYYFYYGOGYYIYYGOTGGYGGTOK",
    ".........................KIIFGTGGGTTOYGYYYGGOYGYYYGGOGTGGGTTOK",
    ".........................KIFIFFTTTTOFFFGGGGOIFFGGGGOYTTTTTTOK.",
    ".......................KKJGIIIGTOJYFFFYGOJYIIIYGOJGYYYGTOKKK..",
    "......................KGGTGGIGGTOGYYFYYGOGYYIYYGOTGGYGGTOOJK..",
    ".....................KIIFGTGGGTTOYGYYYGGOYGYYYGGOGTGGGTTOOOJK.",
    ".....................KIFIFFTTTTOFFFGGGGOIFFGGGGOYTTTTTTOGTTOHK",
    "...................KKJGIIIGTOJYFFFYGOJYIIIYGOJGYYYGTOJOGGGOOJK",
    "..................KGGTGGIGGTOGYYFYYGOGYYIYYGOTGGYGGTOOOOGOOOJK",
    ".................KIIFGTGGGTTOYGYYYGGOYGYYYGGOGTGGGTTOOOOOOOOJK",
    ".................KIFIFFTTTTOFFFGGGGOIFFGGGGOYTTTTTTOGTTOOOOJK.",
    "...............KKKGIIIGTOJYFFFYGOJYIIIYGOJGYYYGTOJOGGGOOJKKK..",
    "..............KGGTGGIGGTOGYYFYYGOGYYIYYGOTGGYGGTOOOOGOOOJK....",
    "....KK.......KIIFGTGGGTTOYGYVYGGOYGYYYGGOGTGGGTTOOOOOOOOJK....",
    "...KVVKK.....KIFIFFTTTTOFFFGVGGOIFFGGGGOYTTTTTTOGTTOOOOJK.....",
    "...KVVVVKK.KKKGIIIGTOJYFFFYVVJYIIIYGOJGYYYGTOJOGGGOOJKKK......",
    "....KVUVVVKGGTGGIGGTOGYYFYYVVGYYIYYGOTGGYGGTOOOOGOOOJK........",
    "....KVUUVVVVFGTGGGTTOYGYYYVUVYGYYYGGOGTGGGTTOOOOOOOOJK........",
    "....KVVUUVVVVVFTTTTOFFFGGGVUVFFGGGGOYTTTTTTOGTTOOOOJK.........",
    ".....KVUUUUVVVGTOJYFFFYGOVUUVVYGOJGYYYGTOJOGGGOOJKKK..........",
    ".....KVVULUUVVVTOGYYFYYGOVUUVVYGOTGGYGGTOOOOGOOOJK............",
    ".....KIVUULUUVVTOYGYYYGGVUUUVVGGOGTGGGTTOOOOOOOOJK............",
    ".....KIVUULUUUVVFFFGGGVVVUUVVVGOYTTTTTTOGTTOOOOJK.............",
    ".....KGVVUULUUUVFFYGVVVVUUUVVVGYYYGTOJOGGGOOJKKK..............",
    ".....KGGVUULUUUVVYVVVVUUUUUVVVGGYGGTOOOOGOOOJK................",
    "......KGVUNULUUUVVVVUUUULUUVVGTGGGTTOOOOOOOOJK................",
    ".......KVVNNULUVVVUUUUULUUVVYTTTTTTOGTTOOOOJK.................",
    ".......KVVNNULUVUUUUULLUUVVYYYGTOJOGGGOOJKKK..................",
    "......KYVVNNNUVVUUUULUUUVVVGYGGTOOOOGOOOJK....................",
    ".....KFFVVNNNNVUUUULUUUVVVTGGGTTOOOOOOOOJK....................",
    ".....KFFFNNNNVVUULLUUUVVVTTTTTTOGTTOOOOJK.....................",
    ".....KYFFNNNNVUULUUUVVVVVVGTOJOGGGOOJKKK......................",
    ".....KYYFNNNVVUUUUVVVVVVVVVVVVVVVVVOJKKKKKK...................",
    "......KYYNNNVUUUVVVVVUUUUUUVVVVVVVVVVVVVVVVK..................",
    ".......KGNNVVUVVVVVVLUUUUUUUUUUUUUUUUUUVVVK...................",
    ".......KIVNNVVVVVVNNNLLUUUUUULLLLLUUUUVVKK....................",
    "......KIIIVVNNVVNNNNNNNLLLLLLUUUUUUUVVVK......................",
    ".....KIIIIIYVVNNNNNNNNNNNNNNNNNNNUVVVVK.......................",
    "....KIIIIIOOGGVVNNNNNNNNNNNNNNNUVVVVKK........................",
    "...KIIIIIOOJJHGVVVNNNNNNNNNUUUVVVVVK..........................",
    "..KIIIIIOOJJHHGGYVVVNNNVVVVVVVVVVVK...........................",
    ".KIIIIIOOJJHHKKGGGTVVVVVVVVVVVVVKK............................",
    "KOIIIIOOJJHHK..KTTTOKKKKOOOJKKKK..............................",
    "KOIIIOOJJHHK....KKKK....KKKK..................................",
    "KOOOOOJJHHK...................................................",
    "KHOOOJJHHK....................................................",
    "KHHHJHHHK.....................................................",
    ".KHHHHHK......................................................",
    "..KKKKK......................................................."
  ] };
  const char = { x: 21, y: 3, rows: [
    "......................OOO......",
    ".....................OJJJJ.....",
    "....................OHJJJJO....",
    "....................OJHJJJO....",
    "....................OJJHHHOOO..",
    ".....................JJJJOJJJJ.",
    "......................OOOHJJJJO",
    "........................OJHJJJO",
    "......OOO...............OJJHHHO",
    ".....OJJJJ...............JJJJO.",
    "....OHJJJJO...............OOO..",
    "....OJHJJJO....................",
    "....OJJHHHO...............OOO..",
    ".....JJJJO...............OJJJJ.",
    "......OOO...............OHJJJJO",
    "........................OJHJJJO",
    "..............OOO.......OJJHHHO",
    ".............OJJJJ.......JJJJO.",
    "............OHJJJJO.......OOO..",
    "............OJHJJJO............",
    "..OOO.......OJJHHHO............",
    ".OJJJJ.......JJJJO.............",
    "OHJJJJO.......OOO..............",
    "OJHJJJO........................",
    "OJJHHHO........................",
    ".JJJJO.........................",
    "..OOO..........................",
    "...............................",
    "..OOO.....OOO..................",
    ".OJJJJ...OJJJJ.................",
    "OHJJJJO.OHJJJJO................",
    "OJHJJJO.OJHJJJO................",
    "OJJHHHO.OJJHHHO................",
    ".JJJJO...JJJJO.................",
    "..OOO.....OOO.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+17)%60;
    const roast=Math.min(1,Math.max(0,(k-4)/13),Math.max(0,(55-k)/10));
    const roll=Math.round((roast-1)*4);
    const kernel=c=>c&&"JOGYFT".includes(c);
    each(corn,(x,y,c,i,j)=>{
      const depth=Math.max(0,1-((x+y-58)/19)**2);
      const shift=Math.round(roll*depth);
      const sample=corn.rows[j-shift]?.[i-shift];
      dot(x,y,kernel(c)&&kernel(sample)&&x-y>-16?sample:c);
    });
    each(char,(x,y,c)=>{
      if(x+y<36+38*roast&&kernel(corn.rows[y+roll-corn.y]?.[x+roll-corn.x]))dot(x+roll,y+roll,c);
    });
    if(k>=15&&k<48){
      const length=Math.min(18,k-14);
      for(let j=Math.max(0,k-32);j<=length;j++){
        const x=30+Math.round(j*.61+Math.sin(j*.51));
        const y=j+11;
        disc("H",x,y,1);
        dot(x,y,"O");
      }
    }
    return canvas;
  };
})();
return roastcorn_iso;
},
function(){
const jetski_iso = (() => {
  // 水上バイク　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", q: "#363047", Z: "#10959a", d: "#64ceff",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const hull = { x: 10, y: 8, rows: [
    "......................KKKKKK........................",
    ".....................KKKKKKKKKKKKK..................",
    "....................KKQQQQQQKKKKKKK.................",
    "....................KKQQddddQQQQQQKK................",
    ".....................KKQdnnndddddQQKK...............",
    "......KKKKKKKK.......KKQdnnnnnndddQQKK..............",
    "....KKDDDDDDDDKKK....KKQddnnnnWnddQQKK..............",
    "...KDDBBBBBDDDDDDKK...KKQdnnnnnWdddQQKK.............",
    "...KBBBBBBBBBBBDDDDKKKKKQDDDnnnWndddQQKK............",
    "..KDBBBAAAAAAAABBDDDDKKDDDDDnnnnWndddQQKK...........",
    "..KDBBBBBBBBBBKKKKDKKDDDDDDDnnnnnndddQQKK...........",
    "...KDBBBBBBBBKDDDDKDDDDDDDDnnnnnnnndddQQKK..........",
    "...KDDDBBBBBBKDDDDDDDDDDDKQQdnnnnndddQQKK...........",
    "....KDDDBBBBBKDDDDDDDDDKKRKQQQdnnddQQQQKK...........",
    "....KqDDDDBBBBKKDDDDDKKDRRRKQQQQdQQQQQKKK...........",
    "..KKRCqqDDDDDDBBKKKKKDDRRRRPKQQQQQQQQKRRRK..........",
    ".KRCCCCCqqDDDDDDDDDDDDDRRRPPPKQQQQKKKPRRRRK.........",
    "KRRRCCCCCCqqDDDDDDDDDDRRRRPPPPKKKKPPPPPRRRRK........",
    "KMRRRRCCCCCqqqqDDDDDDRRRRPPPPPPPPPPPPPPPRRRRK.......",
    ".KWWRRRRCCCCCqqqqqqqRRRRPPPPPPPPPPPPPPPRRRRRRK......",
    ".KMWWWRRRRCCCCqqqqqqRRRPPPPPPPPPPPPPPRRRRWWRRRK.....",
    ".KMWMMWWRRRRCCCCqqqRRRRRRRRRPPPPPPPRRRRWWWWWRRRK....",
    "..KMWMMMMWRRRRCCCCRRRRRRRRRRRRRRRRRRWWWWWWWWWRRRK...",
    "..KMWWWMMMMWRRRRCCRRRRRRRRRWWWWWWWWWRWWWWWWWWRRRK...",
    "..KMMAWWMMMMMMRRRRRRRRRRRRRRWWWWWWWWWRRWWWWWWWRRRK..",
    "...KMMAAAWMMMMMMMRRRRCCRRRRRRRWWWWWWWWWRWWWWWWWRRRK.",
    "...KMMMMAAAAMMMMMMMMRRRRRRCCCRRRWWWWWWWWRWWWWWRRRRK.",
    "....KKMMMMAAAMMMMMMMMMRRRRRRRRRRRRWWWWWWWRRWRRRRRRRK",
    "......KKMMMMAAAMMMMMMMMMMRRRRRRRRRRRRRWWWWRRRRRRRRRK",
    "........KKMMMMMAAMMMMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRK.",
    "..........KKMMMMMAAAMMMMMMMMMMMMMMMRRRRRRRRRRRRRMMK.",
    "............KKMMMMMAAAMMMMMMMMMMMMMMMMMRRRRRRRMMMK..",
    "..............KKMMMMMMAAAMMMMMMMMWWWWWWWAAAAAMMMK...",
    "................KKMMMMMMAAAAAAAAAAAAAAAAAAAAMMKK....",
    "..................KKMMMMMMAAAAAAAAAAMMMMMMMMMK......",
    "....................KKMMMMMMMMMMMMMMMMMMMMMMK.......",
    "......................KKMMMMMMMMMMMMMMMMMMKK........",
    "........................KKKKKKKKKKKKKKKKKK.........."
  ] };
  const jet = { x: 0, y: 14, rows: [
    "...ddQQ..............",
    "...QWWWQQQQ..........",
    "....dWWWWWQQ.........",
    "....QdWWWWWQQ........",
    ".....dnWWWWWdQQ......",
    ".....QdnnWWWWdQQ.....",
    ".....QddnnWWWWdQQ....",
    "QQQ...QddnnnWWWdQQ...",
    ".WWQQQQdddnnnnWWdQ...",
    "..QWWWQQddnnnnnnddQ..",
    "...ddQWWdddnnnnnddd..",
    "...QddddWdddnnnndddQ.",
    "....QddddWdddnnnddQQ.",
    ".....QdddWddddnnndQQQ",
    "..QQQQddddWdddddndQQ.",
    "...QQQQddddWddddddQQ.",
    "....QQQQdddddddddQQ..",
    "......QQQQQQdddddQ...",
    ".......QQQQQQQQQQQ...",
    "............QQQQQ...."
  ] };
  const wake = { x: 2, y: 29, rows: [
    "....WWWWn...........................................",
    "..WWWWWWnnn.........................................",
    ".WWWWWWWnnnd........................................",
    "nnWWWWnnnnddWWWWWWnnn...............................",
    ".nnnnnnndWWWWWWWWWWnnnndZ...........................",
    "..ddddddWWWWWWWWWWWnnnnddZZZZZ......................",
    "...QZZZnnWWWWWWWnnnnnnddZZZZZZZZZZ..................",
    "....QZZZnnnnnnnnnnWWWWWnnZZZZZZZZZZZZZ..............",
    "....QQnnZdddddddWWWWWWWWnnWWWWWWnnnZZZZZZ...........",
    ".....QQQnnZZZZZWWWWWWWWWWWWWWWWWWWnnnddZZZZ.........",
    "......QQQZnnnZWWWWWWWWWWWWWWWWWWWnnnndddZZZZZZ......",
    "........QQQQZnnnWWWnnnWWWWWWWWnnnnWWWWWnnZZZZZZ.....",
    "..........QQQQZZnndWWWWWnnnnnnnWWWWWWWWWnnndWWWnn...",
    "............QQQQQZnnnnddddddddWWWWWWWWWnnnWWWWWWnnd.",
    "...............QQQQQQZnnnnnZZnnWWWWWWnnnnnWWWWWWnnd.",
    "..................QQQQQQQZZnnnnnnnnnnnnndnWWWWnnnddZ",
    ".....................QQQQQQQQQZdnnnnnnnnnnnnnnnnddZQ",
    ".........................QQQQQQQQQZZZZZZZZdddddddZZ.",
    "..............................QQQQQQQQQQQQQQZZZZZ...",
    ".......................................QQQQQ........"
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
    const a=t*Math.PI/18,jump=Math.max(0,Math.sin(a)),y=-Math.round(5*jump);
    each(jet,(x,v,c,i,j)=>{
      dot(x+Math.round(Math.sin(j/3+a*6)+jump*(32-v)*.25),v+y,c);
    });
    turn(hull,19,30,-.19*jump*180/Math.PI,0,y,true);
    paint(wake,Math.round(Math.sin(a*3)));
    for(let i=0;i<5;i++){
      const k=(t+3*i)%12;
      disc("n",14-k,29+y-Math.round((10+i*2)*Math.sin(k*Math.PI/12)),1);
    }
    return canvas;
  };
})();
return jetski_iso;
},
function(){
const pomegranate_iso = (() => {
  // はじけるザクロ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", H: "#733828", m: "#571e33", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const fruit = { x: -2, y: -3, rows: [
    "................................KKK.........................",
    "...............................KKKKK.......KKKKKKK..........",
    "..............................KKHHHKK.KKKKKKKKKKKKKKKKK.....",
    ".............................KKHHHHHKKKKKKKVVVVVVVKKKKKKKK..",
    ".........KKKKKKK............KKHHHHHHKKVVVVVVVVUUUUUUUVVKKKK.",
    ".......KKKKKKKKKKKKKKK.....KKHHHHHHHKVVVUUUUUUUUUUUUUUUUVVKK",
    "....KKKKKVVVVVVVKKKKKKK....KKHHHHHHKVVVUUUUUUUUUUUUULLLLVKK.",
    "..KKKKKVVVVVVVNNNNNVVVKK..KKHHHHHHKVVVUUUUUUUUULLLLLNNNVVKK.",
    ".KKKVVVVNNNNNNNNNNNNNVVKKKKHHHHHHVVVUUUUUUUULLLNNNNNNNVVKK..",
    "KKVVNLLLNNNNNNNNNNNNNNNVKKHHHHHHVVVUUUUUULLLNNNNNNNNNNVVKK..",
    ".KKVVUUNLLLLLLNNNNNNNNNNNKHHHHHVVNUUUULLLNNNNNNNNNNNNVVKK...",
    "..KKVVUUUUUNNNLLLLNNNNNNNNHHHHVVNUULLLNNNNNNNNNNNNNNNVKK....",
    "...KKVVUUUUUUUUUNNLLLNNNNNNHHHHVVLLNNNNNNNNNNNNNNNNNVVKK....",
    "....KKVVUUUUUUUUUUUUULLLLNNVHHHHVVNNNNNNNNNNNNNNNNVVVKK.....",
    ".....KKVVUUUUUUUUUUUUUUUULLNVHHHKVVNNNNNNNNNNNNNVVVKKK......",
    "......KKVVUUUUUUUUUUUUUUUVVVHHHHHKVVNNNNNNNNNNVVVKKKK.......",
    ".......KKVVUUUUUUUUUUUUVVVKHHHHHHKKVVVVVVVVVVVVKKKK.........",
    "........KKVVVVVUUUUUUVVVVKRKHHHHHKRKKKKVVVVVVKKEEK..........",
    ".........KKKKVVVVVVVVVVKKRRKHHHHHKRRRRRKKKKKKREEEEK.........",
    ".........KRRRKKKKKVVVKKRRRRKHHHHHKRRRRRRRRRRRREEEEEK........",
    "........KRRRPIIIPPKKKRRRRRRRKHHHKRRRRRRRRRRRRREEEEEEK.......",
    "........KRRPIIIIPPPPRRRRRRRRRKKKRRRRRRRRRRRRRREEEEEEK.......",
    ".......KRRRIIIIIPPPPRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEK......",
    "......KRRRPIIIIPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMK.....",
    "......KRRPPIIIPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMK.....",
    ".....KRRRPPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMK....",
    ".....KRRRPPPPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMK....",
    ".....KRRRRPPPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMK....",
    "....KRRRRRRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMmK...",
    "....KRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMEEEEEEEEMMmK...",
    "....KRRRRPPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMEEEEEEEEMMmK...",
    "....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMEEEEEEEMMmK...",
    "....KRRRRRRRRRRRRPRRRRRRRRRRRRRRRRRRRRRRRREEEMEEEEEEMMMmK...",
    "....KRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMEEEEEMMMmK...",
    "....KRRRRRRRRRRPRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMEEEEMMMmmK...",
    "....KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMEEEEMMMmmK...",
    "....KERRRRRRRRRRRRPRRRRRRRRRRRRRRRRRRRRRREEEEEMEEEMMMMmmK...",
    "....KERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMEEEMMMmmmK...",
    "....KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMEEMMMMmmmK...",
    ".....KEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMEMMMMmmmK....",
    ".....KEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMMmmmmK....",
    ".....KEEEERRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMMMMmmmmK....",
    "......KEEEEEERRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEMMMMMmmmmK.....",
    "......KEEEEEEEERRRRRRRRRRRRRRRRRRREEEEEEEEEEMMMMMmmmmmK.....",
    ".......KEEEEEEEEERRRRRRRRRRRRRRREEEEEEEEEEEMMMMMmmmmmK......",
    "........KEEEEEEEEEEEERRRRRRREEEEEEEEEEEEEMMMMMMmmmmmK.......",
    "........KEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMmmmmmmK.......",
    ".........KEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMmmmmmmmK........",
    "..........KMEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMmmmmmmmK.........",
    "...........KMEEEEEEEEEEEEEEEEEEEEEMMMMMMMmmmmmmmmK..........",
    "............KMMMEEEEEEEEEEEEEEEMMMMMMMMMmmmmmmmmK...........",
    ".............KMMMMMMMEEEEMMMMMMMMMMMMmmmmmmmmmmK............",
    "..............KKMMMMMMMMMMMMMMMMMMMmmmmmmmmmmKK.............",
    "................KKmMMMMMMMMMMMMmmmmmmmmmmmmKK...............",
    "..................KKmmmmmmmmmmmmmmmmmmmmmMK.................",
    "....................KKmmmmmmmmmmmmmmmmmEEMMK................",
    "......................KKKKMmmmmmmmEEEEEEEMMK................",
    "........................KMMEEEEMMEEEEMMMMMMMK...............",
    "........................KMMEEMMMMMEEEMMMMMMMMK..............",
    ".......................KMMMMMMMMMMEEMMKKKKKKK...............",
    "......................KMMMMMMKKMMMMEMK......................",
    "......................KMMMMKK..KMMMMMK......................",
    ".....................KMMKKK.....KKMMK.......................",
    "......................KK..........KMK.......................",
    "...................................K........................"
  ] };
  const flesh = { x: 16, y: 14, rows: [
    ".............MMMMMM............",
    "..........MMMTTTTTTMMM.........",
    "........MMTTTIIIIIITTTM........",
    ".......MMTTIIRRRFFFFFFTMM......",
    "......MTTIIIFFPRRFFRRRFFTM.....",
    ".....MTTIIIPFFPPREFFPRRFFTM....",
    "....MTTIIIRPPPRRRPFFPPREFFMM...",
    "...MTTIIIIRRRRRRRPPPRRREmFTM...",
    "...MTIIIIFERRRRRRRRRRRREmFFTM..",
    "..MTIIIIFRRRRREEERRRRREMmFFTM..",
    "..MTIIIIFFPRREMMRRRREEMmFFFFTM.",
    ".MTIIIIPFFPPREmFFPRRMMmFFFFFTM.",
    ".MTIIIRPPPRRREPFFPPREmFRRRFFTM.",
    ".MTIIIRRRRRRRRPPPRRREmFFPRRFITM",
    ".TIIIIERRRRRERRRRRRREPFFPPREFTM",
    "MTIIIIIRRREEMERRRRRERPPPRRREmTM",
    "MTIIIRRREEMMmFRRREEMRRRRRRREmTM",
    "MTIIFFPRRmmFFRREEMFFERRRRREMmTM",
    "MTIPFFPPREFFFFFFFFmFRRRREEMmITM",
    "MTRPPPRRREPFFPPREFFFFPRRMMmFITM",
    "MTRRRRRRRRPPPRRREmPFFPPREmFFITM",
    "MTERRRRRERRRRRRRERPPPRRREmFFITM",
    "MTIRRREEMERRRRREMRRRRRRREmFIIT.",
    "MTIIEEMMmFRRREEMmERRRRREMmFITM.",
    ".MTIImmTTTTREMMmFTTTREEMmFIITM.",
    ".MTIIIIIFFPTTTTTTFPRRMMmFIIITM.",
    ".MTIIIIPFFPPREFPFFPPREmFFIITM..",
    "..MTIIRPPPRRRERPPPRRREmFIIITM..",
    "..MTIIRRRRRRRERRRRRRREmIIITM...",
    "...MTIERRRRREMERRRRREMmIITTM...",
    "...MMTIRRREEMmIRRREEMmIITTM....",
    "....MTTIEEMMmIIIEEMMmIITTM.....",
    ".....MTTImmmIIIIImmmIITTM......",
    "......MMTTIIIIIIIIIITTMM.......",
    "........MTTTIIIIIITTTMM........",
    ".........MMMTTTTTTMMM..........",
    "............MMMMMM............."
  ] };
  const seed = { x: -4, y: -4, rows: [
    "...RRR...",
    "..FFPRR..",
    ".PFFPPRE.",
    "RPPPRRREm",
    "RRRRRRREm",
    "ERRRRREMm",
    ".RRREEMm.",
    "..EEMMm..",
    "...mmm..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 11, 1, 1);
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
    const t = frame % 72;
    const k=(t+32)%72;
    const split=Math.min(1,Math.max(0,(k-8)/20),Math.max(0,(65-k)/14));
    paint(fruit);
    if(split>0)each(flesh,(x,y,c,i,j)=>{
      const w=Math.max(0,(17-.04*(y-32)**2)*split);
      const ridge=31+Math.round(2*Math.sin(j/3));
      if(Math.abs(x-ridge)<=w)dot(x,y,c);
    });
    if(k>29&&k<48){
      const age=k-30;
      const y=Math.round(Math.min(15,age*age*.18)-(age>9?3*Math.abs(Math.sin((age-9)*Math.PI/7)):0));
      paint(seed,34+age,40+y);
    }
    return canvas;
  };
})();
return pomegranate_iso;
},
function(){
const compassdividers_iso = (() => {
  // 製図用コンパス　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", I: "#ffdf9e"
  };
  const dial = { x: 17, y: -1, rows: [
    ".......KKKKKKK.......",
    ".....KKPPPPPPPKK.....",
    "....KPPPPPPPPPPPK....",
    "....KPPPPPPPPPPPK....",
    "....KPPPPPPPPPPPK....",
    "....KRPPPPPPPPEMK....",
    "....KRPPPPPPRREMK....",
    "....KRACCRRRRRSMK....",
    "....KCCPPPPPPRRRK....",
    "...KCCPPPPPPPRRRRK...",
    "..KCCPPPPPPYYGRRRRK..",
    ".KACRPPPPYYYYYGORREK.",
    ".KCCRPPPPYYYYYGGRREK.",
    "KAACRPPPYYYYYGHOOEEDK",
    "KAACRRRRGYYYHHGOHEEDK",
    "KAAARRRRGGHHGGOOHEMDK",
    "KSAARRRRRGGGOOOHEEMDK",
    "KSAARRRRROOOOHHHEMMDK",
    ".KSSARRRRRRHHHEEMMDK.",
    ".KSSSSEEEEEEEEMMMDDK.",
    "..KSSSSEEEEEMMMMDDK..",
    "...KBBBBBMMMMMDDDK...",
    "....KBBBBBBBDDDDK....",
    ".....KDDDDDDDDDK.....",
    "......KKKKKKKKK......"
  ] };
  const needle = { x: 22, y: 13, rows: [
    ".KKKKKKKK.",
    "KDBBBBBBDK",
    "KDBBBBBBDK",
    "KDBAAABBDK",
    "KDBAAABBDK",
    "KDBAAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBWAABBDK",
    "KDBAAABBDK",
    "KDBAAABBDK",
    "KDBAAABBDK",
    "KDBBBBBBDK",
    "KDBBBBBBDK",
    "KDSSSSSDDK",
    "KDSSSSSDDK",
    ".KSSSSSDDK",
    ".KSSSSSDK.",
    ".KDCDDDDK.",
    "..KCDDDDK.",
    "..KDCDDDK.",
    "..KDCDDDK.",
    "..KDCDDK..",
    "...KCDDK..",
    "...KDCDK..",
    "...KDCDK..",
    "....KDK...",
    "....KDK...",
    ".....K...."
  ] };
  const pencil = { x: 21, y: 13, rows: [
    "...KKKKKKK..",
    "..KDDDDDDDK.",
    "..KDSSSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    "..KDCCSSDDK.",
    ".KbbbbbbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    "KHHHHHHHHHHK",
    "KGYYYGGGGGGK",
    "KGYYYGGGGGGK",
    "KGYYYGGGGGGK",
    "KGYYYGGGGGGK",
    "KHHHHHHHHHHK",
    "KHHHHHHHHHHK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KbdcccbbbbK",
    ".KHIIIIIIIHK",
    "..KHIIIIIIHK",
    "..KHIIIIIHK.",
    "...KHIIIIHK.",
    "...KHIIIHK..",
    "....KDDDHK..",
    "....KDDDK...",
    "....KDDDK...",
    ".....KHK....",
    "......K....."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k=(t+46)%72;
    const spread=Math.min(1,Math.max(0,(k-3)/10),Math.max(0,(67-k)/9));
    const arc=Math.max(0,Math.min(1,(k-13)/37));
    const angle=2*Math.PI*arc;
    const x=Math.round(24*Math.cos(angle)*spread), y=Math.round(9*Math.sin(angle));
    const lean=Math.round(x/2);
    for(let i=0;i<=Math.floor(128*arc)&&k<63;i++){
      const a=i*Math.PI/64;
      disc("c",27+Math.round(24*Math.cos(a)),49+Math.round(9*Math.sin(a)),1);
    }
    function leg(part,dx,dy){
      each(part,(u,v,c)=>{
        const f=(v-14)/35;
        const a=u+lean+Math.round(dx*f),b=v+Math.round(dy*f);
        if(dy>0)dot(a,b-1,c);
        dot(a,b,c);
      });
    }
    leg(needle,-lean,0);
    leg(pencil,x-lean,y);
    paint(dial,lean);
    return canvas;
  };
})();
return compassdividers_iso;
},
function(){
const itemfusion_iso = (() => {
  // 素材の合成　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    T: "#ea9647", d: "#64ceff", J: "#aa5128", n: "#bcf4ff",
    f: "#49266a"
  };
  const anvil = { x: -4, y: 16, rows: [
    "........................KKK.....................................",
    "......................KKKKKKK...................................",
    "....................KKKKAAAKKKK.................................",
    "..................KKKKAAAAAAAKKKK...............................",
    "............KKK.KKKKAAAAAAAAAAAKKKK.................KKKKKK......",
    "......KKKKKKKKKKKKAAAAAAAAAAAAAAAKKKK.............KKKKKKKKKKKK..",
    "..KKKKKKKKKKAAAKAAAAAAAAAAAAAAAAAAAKKKK.........KKKKSSSSSDKKKKK.",
    ".KKKKKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKKK.....KKKKSSCCCCCCCCCSKK",
    "KKAAWAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKKKK.KKKKSSCCCCCCCCCSSKK.",
    ".KKAAWWAAAAAAAAAWWAAAAAAAAAAAAAAAAAAAAAAAKKKKKSSCCCCCCCCSSSDKK..",
    "..KKKAAWWAAAAAAAAAWWAAAAAAAAAAAAAAAAAAAAAAAKSCCCCCCCCCSSSDDKK...",
    "...KKKKAAWWAAAAAAAAAWWAAAAAAAAAAAAAAAAAAAASCCCCCCCCSSSSDDDKK....",
    ".....KKKKAAWWAAAAAAAWWWWAAAAAAAAAAAAAAAAAAAACCSSSSSSSDDDDKK.....",
    ".......KKBBAAWWWWWWWAABBWWAAAAAAAAAAAAAAAAAAAASSSSSDDWDDKK......",
    "........KKBBBAAABBBBBBBBBAWWAAAAAAAAAAAAAAAAAAAASDDWWDDKK.......",
    "........KKBBBBBBBBBBBBBBAAAAWWAAAAAAAAAAAAAAAAADDWWDDDKKK.......",
    "........KKDBBBBBBBBBBBBBCCAAAAWWAAAAAAAAAAAAADDWWDDDDAAKKK......",
    "........KKDDBBBBBBBBBBBBBBCCAAAAWWAAAAAAAAADDWWDDDDDAAACCKK.....",
    ".........KKKDBBBBBBBBBBBBBBBCCAAAAWWAAAAADDWWDDDDDDAACCSSKK.....",
    "..........KKKKDBBBBBBBBBBBBBBBCCAAAAWWADDWWDDDDDDDACCSSSSKK.....",
    "............KKKKDBBDBBBBBBBBBBBBCCAAAAWWWDDDDDDDACCSSSSSSKK.....",
    "..............KKKKDDDDBBBBBBBBBBBBCCAAAADDDDDAACCSSSSSSSSKK.....",
    "................KKKKDDDDBBBBBBBBBBBBCCAADDAAACCSSSSSSSSSSKK.....",
    "..................KKKKDDDDBBBBBBBBBBBBCCAAACCSSSSSSSSSSSSKK.....",
    "....................KKKKDDDDBBBBBBBBBBBBCCCSSSSSSSSSSSSDDKK.....",
    "....................KKAAKKDDDDBBBBBBBBBBBASSSSSSSSSSSDDDDKK.....",
    "..................KKAAAAAAKKDDDDBBBBBBBBBASSSSSSSSSDDDDKKK......",
    "................KKAAAAAADBBSKKDDDDBBBBBBBASSSSSSSDDDDKKKK.......",
    "..............KKAAAAAAADBBSSSSKKDDDDBBBBBASSSSSDDDDKKKK.........",
    ".............KCCAAAAADDBSSSSSSSSKKDDDDBBBASSSDDDDKKCK...........",
    ".............KBBCCADDBAASSSSSSSSSSKKDDDDBASDDDDKKCCSK...........",
    ".............KBBBBDDBSSSAASSSSSSSSBBKKDDDDDDDKKDDSSSK...........",
    ".............KDDBBBBDDBSSSAAASSSSSBBBAKKDDDKKDDSSSSDK...........",
    ".............KDDDDBBBBCDDDBSSAASSSAAABBBKKKDCSSSSDDDK...........",
    "..............KKDDDDBBBBCCDDDBBAAABBBBDDDDCSSSSDDDDK............",
    "................KKDDDDBBBBCCAADDDBBBDDDCCSSSSDDDDKK.............",
    "..................KKDDDDBBBBCCAAADDDACCSSSSDDDDKK...............",
    "....................KKDDDDBBBBCCAAACCSSSSDDDDKK.................",
    "......................KKDDDDBBBBCCCSSSSDDDDKK...................",
    "........................KKDDDDBBBASSSDDDDKK.....................",
    "..........................KKDDDDBASDDDDKK.......................",
    "............................KKDDDDDDDKK.........................",
    "..............................KKDDDKK...........................",
    "................................KKK............................."
  ] };
  const amber = { x: -1, y: 2, rows: [
    ".............KK..........",
    ".........KKKKJJK.........",
    "......KKKJJJJYYJKK.......",
    ".....KJJJYYYYYYYGJK......",
    "....KJYYYYYYYYYYYYJK.....",
    "....KJYYWWWYYYYYYYYJKK...",
    "...KJJYWWYYYYYYYYYYYJJK..",
    "...KJGYWYYYYYYYYYYTOJJJK.",
    "..KJJGYYYYYYYYYYTTTTOJJJK",
    "..KJGGYYYYYYYGGTTTTTTTJJK",
    ".KJJGGGGGGGGGGGTTTTTTTTJK",
    ".KJGGGGGGGGGGGTTTTTTTTOJK",
    "KJJOGGGGGGGGGGTTTTTTOOJJK",
    ".KJJGGGGGGGGGGTTTTOOOOJK.",
    ".KJJJGGGGGGGGTTTTOOOOJJK.",
    "..KJJJGGGGGGGTTOOOOOOJJK.",
    "...KJJGGGGGTTOOOOOOOJJJK.",
    "...KJJJGGOOOOOOOOOOOJJJK.",
    "....KJJJOOOOOOOOOJJJJJK..",
    "....KJJJJOOOJJJJJJJJJK...",
    ".....KJJJJJJJJJJJJJJK....",
    "......KKKJJJJJJJJJJK.....",
    ".........KKKKKKJJJK......",
    "...............KKK......."
  ] };
  const aqua = { x: 33, y: 0, rows: [
    "..............KK........",
    "............KKaaK.......",
    "..........KKaaanaK......",
    "........KKaaannndaK.....",
    "......KKaaannnndddaK....",
    "....KKaaannnWnnddddaK...",
    "..KKaaannnWWnnnddddaK...",
    ".KaaannnWWnnnnndddddaK..",
    ".KannnWWnnnnnndddddddaK.",
    ".KaacnnnnnnnnnddddddddaK",
    ".KaacccnnnnnnnddddddbbaK",
    ".KabcccccnnnnddddbbbbbaK",
    ".KabcccccccnndcbbbbbbaaK",
    "KaaccccccccccdbbbbbbbaaK",
    "KaaccccccccccdbbbbbbbaaK",
    "KaaccccccccccdbbbbbbbaaK",
    "KabccccccccccdbbbbbbbaK.",
    "KabccccccccccdbbbbbbbaK.",
    "KabbcccccccccdbbbbbbaaK.",
    ".KaabbcccccccdbbbbbbaaK.",
    "..KKaabbcccccbbbbbbbaaK.",
    "....KKaaabcccbbbbbaaaaK.",
    "......KaaaabcbaaaaaaKK..",
    ".......KKaaaaaaaaKKK....",
    ".........KKaaKKKK.......",
    "...........KK..........."
  ] };
  const gem = { x: 12, y: -4, rows: [
    "...............K................",
    "..............KfK...............",
    ".............KfhfK..............",
    "............KfihhfK.............",
    "...........KfiiiihfK............",
    "..........KfiiiiihhfK...........",
    ".........KfiiiihhihhfK..........",
    "........KfiiiiWhhihhhfKK........",
    ".......KfiiiiWWhhhihhhffK.......",
    "......KffiiiWiWhhhihhhhffK......",
    ".....KffiiiWiWihhhihhhhhffK.....",
    "....KffiiiWiiWihhhhihhhhhffK....",
    "...KffiiiWiiiWhhhhhihhhhhhffK...",
    "..KffiiiWiiiiiWhhhhhihhhhhhffK..",
    ".KffiiiWiiiiiiWhhhhhiiiihhhhffK.",
    "KffiiiiiiiiiiihWhhhhhhhhiiiihffK",
    ".KffiiiiiiiiiiiWhhhhggggggggffK.",
    "..KffiiiiiiiiiiWhhhhggggggggffK.",
    "...KffhiiiiiiiWihhhhgggggggffK..",
    "....KffhiiiiiiWihhhhggggggffK...",
    ".....KffhiiiiiiihhhhgggggffK....",
    "......KffhiiiiiiihhhgggggffK....",
    ".......KffhhiiiiihhhggggffK.....",
    "........KfffhiiiihhggggffK......",
    ".........KKffhiiiihggggfK.......",
    "...........KffhiiihgggffK.......",
    "............KffhhiiggffK........",
    ".............KffhhigffK.........",
    "..............KffhhgfK..........",
    "...............KffhffK..........",
    "................KfffK...........",
    ".................KfK............",
    "..................K............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const k=(t+6)%60;
    paint(anvil);
    if(k<20||k>50){
      const n=k<20?Math.max(0,k-8)/12:(60-k)/10;
      const x=Math.round(14*n),y=Math.round(4*n);
      turn(amber,11,14,n*.46*180/Math.PI,x,y,true);
      turn(aqua,44,12,-n*.6*180/Math.PI,-x,y,true);
    }else paint(gem,0,2+Math.round(2*Math.cos((k-20)*Math.PI/14)));
    if(k>=18&&k<=29){
      const u=k-18;
      for(let i=0;i<7;i++){
        const angle=i*Math.PI/6;
        star(27+Math.round(2*u*Math.cos(angle)),19-Math.round(1.6*u*Math.sin(angle)),2,"Y");
      }
      if(u<6)star(27,14,6-u,"W");
    }
    return canvas;
  };
})();
return itemfusion_iso;
},
function(){
const resize_iso = (() => {
  // ウィンドウを広げる　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", b: "#2a56ae", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", J: "#aa5128", Q: "#0b5263"
  };
  const landscape = { x: 0, y: -4, rows: [
    "............QQQQ",
    "........QQQQdddQ",
    "....QQQQddddYddQ",
    ".QQQddddddYYYGdQ",
    "QddddddddYYYYGdQ",
    "QddddddddYYYGGdQ",
    "QdddddUddYYYGddQ",
    "QddddULUUdGNNddQ",
    "QdddULULLUNNNNdQ",
    "QdddLUUUUUNNNNNQ",
    "QdddUUUUUUUNNNNQ",
    "QddLUUUUUUUUQQQQ",
    "QdLUUUUUQQQQ....",
    "QUUUQQQQ........",
    "QQQQ............",
    "Q..............."
  ] };
  const lake = { x: 0, y: -4, rows: [
    "............VVVV",
    "........VVVVXXXV",
    "....VVVVXXXXXXXV",
    ".VVVXXXXWXXXXXXV",
    "VXXXWWWWWWXXCXXV",
    "VXXXWWWWCCCCCXXV",
    "VXXWCCCCCCCCXXZV",
    "VXCCCCCCZXXXZZZV",
    "VXCCWZZZZZZZZZZV",
    "VXXXZZZZXXZZXZZV",
    "VXXZZZXXZZXXZZZV",
    "VZZZXXZZZZZZVVVV",
    "VZXXZZZZVVVV....",
    "VZZZVVVV........",
    "VVVV............",
    "V..............."
  ] };
  const arrow = { x: -3, y: -2, rows: [
    ".........K.................",
    "........KJK................",
    ".......KJGJK...............",
    "......KJGYGJK..............",
    ".....KJGYGYGJK.............",
    "....KJGYGGGYGJK.........K..",
    "...KJGYGGGGGYGJK.......KJK.",
    "..KJOOGGGGGGGYGK......KJJK.",
    ".KJJJOOGYGGGGGYJK....KJOJK.",
    "KJJJJJOOGYGGGGYGJK..KJOGJK.",
    ".KJJJJJOOGYGGGGYGJKKJOGYJK.",
    "..KJJJJJOOGYGGGGYGJKJGYGJK.",
    "...KJJJJJOGGYGGGGYGJGYGGJK.",
    "....KJJJJJOGGYGGGGYGYGGGJK.",
    ".....KJJJJJOGGYGGGGYGGGGJK.",
    ".....KJJJJJJOGGYGGGGGGGGOJK",
    "......KJJJJJJOGGGGGGGGGGOJK",
    ".......KJJJJJJOGGGGGGGGGOJK",
    "........KJJJJJGGGGGGGGGGOJK",
    ".........KJJJGGGGGGGGGGGOJK",
    "..........KJGGGGGGGGGGGGOJK",
    ".........KJOOOOOOOOOOOOOOJK",
    "........KJOOOOOOOOOOOOOOOJK",
    ".......KJJJJJJJJJJJJJJJJJJK",
    "......KJJJJJJJJJJJJJJJJJJK.",
    ".....KJJJJJJJJJJJJJJJJJJK..",
    "......KKKKKKKKKKKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 26, 1, 1);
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
    const t = frame % 60;
    const k=(t+28)%60;
    const progress=Math.min(1,Math.max(0,(k-6)/20),Math.max(0,(55-k)/16));
    const w=37+Math.round(16*progress),h=39+Math.round(7*progress);
    const slope=x=>Math.floor(x*-.26);
    for(let d=4;d>=0;d--){
      for(let x=0;x<w;x++){
        const trim=Math.max(0,3-Math.min(x,w-1-x)),y=slope(x)-d;
        line(d===0||d===4||x===0||x===w-1?"K":d===1?"S":"A",x-d,y+trim,x-d,y+h-1-trim);
        if(x<1||x>w-2)continue;
        if(d){
          line(d===4?"B":"S",x-d,y+trim+1,x-d,y+h-trim-2);
        }else{
          line("b",x,y+trim+1,x,y+10);
          line("C",x,y+11,x,y+h-trim-2);
          if(x>2&&x<w-3){
            dot(x,y+2,"d");
            line("W",x,y+12,x,y+h-4);
          }
          dot(x,y+h-trim-2,"S");
        }
      }
    }
    for(const [x,c] of [[6,"R"],[13,"G"],[20,"L"]]){
      disc(c,x,6+slope(x),2);
      dot(x-1,5+slope(x),"W");
    }
    paint(landscape,5,13+slope(5));
    const x=5+Math.round(18*progress);
    paint(lake,x,26-Math.round(13*progress)+slope(x));
    paint(arrow,w-18,h-18+slope(w-13));
    return canvas;
  };
})();
return resize_iso;
}
]);
