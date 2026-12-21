window.pixelBatch("471-iso",[
function(){
const knitter_iso = (() => {
  // 編み物のおばあさん　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#f39964", m: "#981859",
    t: "#ffdab3", p: "#ff90b5", i: "#cbb7ff", h: "#512531",
    g: "#7241b1", T: "#ea9647", J: "#aa5128", r: "#de4180",
    f: "#49266a"
  };
  const granny = { x: -2, y: -3, rows: [
    ".......KKKKKKKKK...........................................",
    ".....KKCWWWCCCCAKK.........................................",
    "....KCWWWWWWWCCCCAK........................................",
    "...KWWWWWWWWWCCCCAAK.......................................",
    "..KWWWWWWWWAAACCCAAAK......................................",
    ".KCWWWWWAAAWWCCCCAAASK.....................................",
    ".KCWWWWAWWWWWCCCCAAASKKKKKKK...............................",
    "KCCWWWAWWWWWCCACCCCCCCAASSSSKK.............................",
    "KCCWWAWWWWCACCCCCCSSSSSSSSSSSSK............................",
    "KCCCCCCCCCCCCCSSSSSCCCCCCCCSSSSKK..........................",
    "KACCCCCCCCCCCSSSCCCCCCCCCCCCSSSSSK.........................",
    "KACCCCCCCCCCSSCCCCCCWWCCCCCCASSSSSK........................",
    ".KAACCCCCCCCCCCCWWWWCCCCCCCCSASSSSSK.......................",
    ".KAAACCCCCCCCCWWCCCCCCCCCCCCSSASSSSSKK.....................",
    "..KSCCCCCCCCCWCCCCCCCCCCCCCSSSSASSSSSSK....................",
    "..KACCCCCCCCWCCCCCCCCCCCCCSSSSSSASSSSSSK...................",
    "..KACCCCCCWWCCCCCCCCCCCCCSSSSSSSSASSSSSK...................",
    "..KCCCCCCWCCCCCCCCCCCCCCSSSSSttSSSAASSSK...................",
    ".KACCCCCWCCCCCCCCCCCCCCSSSSStttttSSSHHHSK..................",
    ".KACCCCCCCCCCCCCCCCCCSSHHHHHttttttHHYYYHH..................",
    ".KAACCCCCCCCCCCCCCCtttHYYYYGHttttHYYYCYYGH.................",
    ".KAACCCCCCCCCCCCSStttHYYYCYYGHttHYYCCCCCGGH................",
    ".KAAACCCCCCSSSSSSSttHYCCCCCCCGHtHYCCCKWWCGH................",
    ".KAAAAACCCCtSSSSSttHYCCCCCCCCCGHYYCCKKWWKGJH...............",
    ".KAAAAAAAAtttSHHHHHGYCCCCKWWCCGHGCCCKKKKKCJH...............",
    ".KAAAAAAAAtttHHHHHHYYCCCKKWWKCGHGYCCKKKKKJJH...............",
    ".KSAAAAAAtttttHHHHHGCCCCKKKKKCCJHGCCCKKKCJH................",
    "..KAAAAAAsttttsssHHGYCCCKKKKKCJJHGGCCCCCJJH................",
    "..KSAAAAAstttsssHHHGGCCCCKKKCCJJHHJJJCJJJH.................",
    "..KSSSAAAAsssssHHttHGCCCCCCCCCJHssHHJJJHH..................",
    "...KSSSSAAssssHHHtttHGCCCCCCCJHsssssHHHHK..................",
    "....KSSSSSSHHHHHsssssHJJJCJJJHsssssPPPPHK..................",
    ".....KSSSSSSSSsssssPPPHJJJJJHssssssPPPPK...................",
    "......KSSSSSSSSssssPPPPHHHHHHsssHHHHHHKK...................",
    "......KKBSSSSSSSsssssssssssssHHHHHHHHKrrKKKK..KKKKKKK......",
    ".....KmpKKBBBBBBBsssssssssssssHHHHHHKpprrrrrKKrrrrrrrK.....",
    ".....KppppKBBBBBBBHHssssssHHHHHHHHHKppppppprrpppppppsrKK...",
    "....KmpppppKKKBBBBBBHHHHHHHHHHHHHKKpppppppppppppptttttssK..",
    "....KmppppppppKKKKKKKKKKKHHHKKKKKpppppppppppppppttttttsssK.",
    "....KmpppppppppppprrppmppKKKppppppppppppppppppptttttttssssK",
    "....KmpppppppppppppppprrmtssmppppppppppppppppppttttttsssssK",
    "....KmmpppppppppppppppptttttssrppppppppppppppppsttttsssssHK",
    "....KgmpppppppppppppppttttttsssmrrrppppppppppppssssssssssHK",
    "...KiimmppppppppppppptttttssssssmmmmrrrppppppppsssssssssHHK",
    "..KgiiimpppppppppppppttttttsssssmmmmmmmmrrrrrrrrsssssssHHK.",
    ".KgiiiimmppppppppppppsttttssssssrmmmmmmmmmmmmmmmmHssHHHHK..",
    ".KgiiiiimppppppppppppssssssssssHmmmmmmfKmmmmmmmmmmKKHKKK...",
    "KggiiiiimmpppppppppppsssssssssHHmmmmmgffKKKKKKKKKK..K......",
    "KgggiiiiimrpppppppppppsssssssHHmmmmgggffK..................",
    "KggggiiiimmmrrrppppppppssssHHHmmmmiggfffK..................",
    "KggggggiiimmmmmmrrrrrrrrmHHHmmmiiiiggfffK..................",
    "KgggggggiiiimmmmmmmmmmmmmmmiiiiiiiiiffffK..................",
    ".KggggggggiigiiimmmmmmmmiiiiiiiiiiiffffK...................",
    ".KggggggggggiiiiigiiiiigiiiiiiiiiffffffK...................",
    "..KgggggggggiiiiigiiiiiigiiiiiiiffffffK....................",
    "...KgggggggggiiiigiiiiiigiiiiiiffffffK.....................",
    "....KfgggggggggiigiiiiiigiiiifffffffK......................",
    ".....KKfggggggggigiiiiigffffffffffKK.......................",
    "......KKKffffggggfffffffffffffffKK.........................",
    "......KJJKKKfffffffffffffffffKKK...........................",
    ".......KHJJJKKKKKfffffffKKKKK..............................",
    "........KHHHHHHhhKKKKKKK...................................",
    ".........KKhhhhhKK.........................................",
    "...........KKKKK..........................................."
  ] };
  const left = { x: 15, y: 25, rows: [
    "..................................KKK.",
    "................................KKHTHK",
    "...............................KHTTHHK",
    ".............................KKHTHHHHK",
    "............................KHTTHHHHK.",
    "..........................KKHTHHHHKK..",
    "........................KKHTTHHHHK....",
    ".......................KHTTHHHHKK.....",
    ".....................KKHTHHHHHK.......",
    "....................KHTTHHHHKK........",
    "..................KKHTHHHHKK..........",
    ".................KHTTHHHHK............",
    "...............KKHTHHHHKK.............",
    "..............KHTTHHHHK...............",
    "............KKHTHHHHKK................",
    "..........KKHTTHHHHK..................",
    ".........KHTTHHHHKK...................",
    ".......KKHTHHHHHK.....................",
    "...KKKKHTTHHHHKK......................",
    "..KYYGHTHHHHKK........................",
    ".KYYYYGHHHHK..........................",
    "KGYYYGGHHKK...........................",
    "KGYYGGOHK.............................",
    "KOGGGOOHK.............................",
    ".KOOOOHK..............................",
    "..KHHHK...............................",
    "...KKK................................"
  ] };
  const right = { x: 27, y: 26, rows: [
    ".KKK..........................",
    "KHTHK.........................",
    "KHHTHKK.......................",
    "KHHHTTHK......................",
    ".KHHHHTHK.....................",
    "..KHHHHTHKK...................",
    "...KKHHHTTHK..................",
    ".....KHHHHTHK.................",
    "......KHHHHTHK................",
    ".......KKHHHTHKK..............",
    ".........KHHHTTHK.............",
    "..........KHHHHTHK............",
    "...........KHHHHTHK...........",
    "............KKHHHTHKK.........",
    "..............KHHHTTHK........",
    "...............KHHHHTHK.......",
    "................KHHHHTHKKKK...",
    ".................KKHHHTTYYGK..",
    "...................KHHHYYYYGK.",
    "....................KHYYYYGGOK",
    ".....................KGYYGGOHK",
    ".....................KGGGGOOHK",
    "......................KOOOOHK.",
    ".......................KHHHK..",
    "........................KKK..."
  ] };
  const stitch = { x: 30, y: 36, rows: [
    "............MMMMM.",
    "......MMMMMMRRRRRM",
    ".MMMMMRRRRRRRRPPRM",
    ".RRRRRPPRRPPRRPREM",
    "MRPPRRPRRRPREEEEEM",
    "MERPRREEEEEEMMMMM.",
    "MEEEEEMMMMMM......",
    "MMMMMM............"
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
    const k=(t+38)%72,a=t*Math.PI/6;
    const rows=1+Math.min(4,Math.floor(k/12),Math.floor((71-k)/4));
    paint(granny);
    turn(left,20,44,.2*Math.sin(a)*180/Math.PI,0,0,true);
    for(let i=0;i<rows;i++)paint(stitch,i%2,3*i);
    for(let i=0;i<4;i++){
      const y=41+3*rows-Math.round(.7*i);
      for(let j=0;j<4;j++)line(j<3?"R":"M",32+i*4,y+j,33+i*4,y+j);
    }
    turn(right,50,42,-.22*Math.sin(a)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return knitter_iso;
},
function(){
const sanddragon_iso = (() => {
  // 星砂の砂時計竜　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", Z: "#10959a", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff", f: "#49266a",
    Q: "#0b5263"
  };
  const dragon = { x: -1, y: -1, rows: [
    ".......................K........................K............",
    "......................KOK......................KOK...........",
    "......................KOOK.....................KOK...........",
    ".......................KOOK...................KOOK...........",
    ".......................KOIOK..................KOOK...........",
    ".......................KOIIOKK................KOIK...........",
    ".......................KOOIIOOK..KKKKKKKKKKK.KOOIK...........",
    "........................KOIIIOOKKhhhhhhhhhhhKKOOIK...........",
    "........................KOIIIIOiiiiiiiiihhhhhhOIIK...........",
    "........................KOOIIiiiiiiiiiiiiihhhhhhIK...........",
    "...................K....KOOhiiiiiiiiiiiiihhhhhhhhgK..........",
    "..................KgKK...KhiiiiiiiiiiiiiiihhhhhhhhgK.........",
    "..................KgggK.KhiiiiiiiiiiiiiiiihhhhhhhhhgK........",
    ".................KgggggKKiiiiiiiiiiiiiiiihhhhhhhhhhgK........",
    "........KKKKK....KgigggghiiiiiiiiiiiiiiiihhhhhhhhhhggK.......",
    ".......KfhfffK..KggiigggggiiiiiiiiiiiiiihhhhhhhhhhhKKfK......",
    "......KhhhhhffK.KgggiifggggiiiiiiiiiiiihKKKhhhhhhhKKWKK......",
    ".....KghhhhhgffK.KggiifffggggiiiiiiiiihKKWWKCCCCCCKKKKK......",
    ".....KhhhhhhhffK.KggiiffffggggiiiiiihhhKKWWKCCCCCCKZZKiK.....",
    "....KghhhhhhhffDK.KggiifffffgghhhhhhhhhKKKKKCCCCCCCKKCCiKK...",
    "....KhhhhhhhgffDK.KggiifffffffhhhhhhhCCKZZZKCCCCCCCCCCCCiiK..",
    "...KDhhhhhhhgffDK..KgiiffffffffhhhhhCCCCKKKCCCCCCCCCCCCCiihK.",
    "...KghhhhhhhgffDK..KggiifffffffhhhhhCCCCCCCCCCCCCCCCCCCCiihK.",
    "...KhhhhhhhgffDK.KK.KgiiiifffffhhhhPPPPCCCCCCCCCCCCCCCCiBBhK.",
    "..KDhhhhhhhgffDKKggKKggiiiifffghhhhPPPPCCCCCCCCCCCCCCCiiBBhhK",
    "..KghhhhhhhgffDKKggggKggiiiiifghhhhhCCCCCCCCCCCCCCCCCiiiihhK.",
    "..KhhhhhhhgffDK..KgggggggiiiigghhhhhCCCCCCCCDDCCCCCiiiiihhhK.",
    ".KDhhhhhhhgffDK..KgggggggggiiigghhhhiiCCCCCCCCDDCiiiiDFHDhhK.",
    ".KDhhhhhhhgffDK..KKgggggggggiigggggggiiiiiCiiiiiDDDFFFFHhhK..",
    ".KDhhhhhhhffDK..KQKggggggggggigggggggggiiiiiiiiiiiihFFFHKK...",
    ".KDhhhhhhhffDK.KQQKgggggggggggggffffffffhhhiihhhhhhhhFHK.....",
    ".KghhhhhhhffDKKQQK.KggggggggggggKfffffffffffhhhhhhhKKFHK.....",
    ".KhhhhhhhgffDKQQQK.KggggggggggggKKKKKKKKKKKKKKKKKKK..KHK.....",
    "KDhhhhhhhgffQQQQQK..KKgggggggggggK....................K......",
    "KDhhhhhhhgfQQQQQK...KKKKKKgggggggK...........................",
    "KDhhhhhhhfQQQQQQK.KKQQK...KKKKgggK...........................",
    "KDhhhhhhhQQQQQQQKKQQQQK.......KKK............................",
    "KDghhhhhQQQQQQQKQQQQQK.......................................",
    "KDghhhhhiQQQQQQQQQQQQK.......................................",
    "KDgghhhhiiQQQQQQQQQQK..KK....................................",
    ".KDghhhhiiiQQQQQQQQQKKKQQK...................................",
    ".KDgghhhhiiQQQQQQQQKQQQQKKKKKKKKKK...........................",
    "..KDghhhhhiiQQQQQQQQQQQQhhhhhhhfffK..........................",
    "..KDgghhhhhiiQQQQQQQQQQiihhhhhhhhffK.........................",
    "...KDghhhhhhiiQQQQQQQQQiihhhhhhhhgffK........................",
    "...KDgghhhhhhhhhhiQQQQiiihhhhhhhhhffK........................",
    "....KDggghhhhhhhhhhhhhhhhhhhhhhhhgffDK....KKKKKKK............",
    "....KDDgggghhhhhhhhhhhhhhhhhhhhhhgffDK..KKhiihhhgKK..........",
    ".....KDDfgggghhhhhhhhhhhhhhhhhhgggffDKKKiiiiiiihhhgKK........",
    "......KDDDfggggghhhhhhhhgggggggggffDKKhiiiiiiiihhhggfK.......",
    ".......KKDDDffgggggghhhhhgffffffffDDKKiiiiiiiiihhhggfK.......",
    ".........KKDDDDffiiiiiiihhhgDDDDDDDKKhhiiiiiihhhhhggffK......",
    "...........KKDDDiiiiiiiihhhggDDDDKK.KhhhhhhhhhCChgCffDK......",
    ".............KKhiiiiiiiihhhggfKKK...KghhhhhhhCCCgCCffDK......",
    "..............KhiiiiiihhhhgggfK......KgghhhggggggfffDK.......",
    ".............KghhhhhhhhhCggCCfDK.....KfgggggggffffDDDK.......",
    "..............KhhhhhhhhCCgCCCDK.......KKfffffffDDDDKK........",
    "..............KggghhggggggffDDK.........KKDDDDDDDKK..........",
    "...............KgggggggffffDDK............KKKKKKK............",
    "................KfffffffDDDDK................................",
    ".................KKKDDDDDKKK.................................",
    "....................KKKKK...................................."
  ] };
  const glass = { x: 16, y: 22, rows: [
    "...........KKKKKKKKKKK...........",
    "......KKKKKYYYYYYYYYYYKKKKK......",
    "....KKYYYGGGGGGGGGGGGGGGYYYKK....",
    "...KYYGGGGGGGGGGGGGGGGGGGGGYYK...",
    "..KYYGGGGGGGGGGGGGGGGGGGGGGGYYK..",
    ".KGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK.",
    "KHOGGGGGGGGGGGGGGGGGGGGGGGGGGGHHK",
    "KHJOGGGGGGGGGGGGGGGGGGGGGGGGGHHHK",
    "KHJJFFGGGGGGGGGGGGGGGGGGGGGJJHHHK",
    "KHGJJOFFFFGGGGGGGGGGGGOOOJJHHHOHK",
    "KHGOJOOOOOFFFFFFFFFFFFFJJHHHHOOHK",
    "KHGOOHOOOOOOOOOOOOOOOJJJJHHHGOOHK",
    "KHGOOHQnnWnOOOOOOOOOOJnnnQQHGOOHK",
    "KHGOOHQQnWnnnnnnnnnnnnnnnQKHGOOHK",
    "KHGOOHKQQWnnnnnnnnnnnnnnQQKHGOOHK",
    "KHGOOHKKQQWnnnnnnnnnnnnQQKKHGOOHK",
    "KHGOOHK.KQQWWnnnnnnnnnQQK.KHGOOHK",
    "KHGOOHK..KKQnWnnnnnnnQQK..KHGOOHK",
    "KHGOOHK....KQnnnnnnnQKK...KHGOOHK",
    "KHGOOHK.....KQnnnnnQK.....KHGOOHK",
    "KHGOOHK...KKQnnnnnnnQK....KHGOOHK",
    "KHGOOHK..KQnnWnnnnnnnQK...KHGOOHK",
    "KHGOOHK.KQnnWnnnnnnnnnQK..KHGOOHK",
    "KHGOOHKKQnWWnnnnnnnnnnnQK.KHGOOHK",
    "KHGOOHKQnWnnnnnnnnnnnnnnQKKHGOOHK",
    "KHGOOHKQnWnnnnnnnnnnnnnnnQKHGOOHK",
    "KHGOOHQnWnnnnnnnnnnnnnnnnnQHGOOHK",
    "KHGOOHQnWnnnnnnnnnnnnnnnnnQHGOOHK",
    "KHGOOHnnnnnnnnnnnnnnnnnnnnQHGOOHK",
    "KHGOOHQnnnnnnnnnnnnnnnnnnnQHGOOHK",
    "KHOOOHQQQnnnnnnnnnnnnnQQQQQHOOOHK",
    "KHHHHHGGQQQnnnnnQQQQQQQQQQGHHHHHK",
    ".KHHHGGGGGGGGGGGQQQQQQGGGGGGHHHK.",
    "..KJJGGGGGGGGGGGGGGGGGGGGGJJHHK..",
    "..KJJOOGGGGGGGGGGGGGGGOOOJHHHHK..",
    "...KKOOOOOOGGGGGGGGGGOJJJHHHKK...",
    ".....KKOOOOOOOOOOOOOOJJJJHKK.....",
    ".......KKKKOOOOOOOOOOJKKKK.......",
    "...........KKKKKKKKKKK..........."
  ] };
  const starTip = { x: -2, y: 4, rows: [
    "...........K...........",
    "..........KJK..........",
    "..........KGJK.........",
    ".........KJYGK.........",
    ".........KGYGJK........",
    "........KJYYGGK........",
    ".....KKKKJYYGGJKKK.....",
    ".KKKKJJJJGYYGGGJJJKKKK.",
    "KJJGGGGGGYYYGGGGGGGGJJK",
    ".KJJYYYYYYYYGGGGGGGJJK.",
    "..KJJYYYYYYYGGGGGGJJK..",
    "...KJJYYYYYYGGGGGJJK...",
    "....KJJJYYYGGGGGJJK....",
    ".....KJJYYGGGGGJJK.....",
    ".....KJYYGGGGGGJJK.....",
    ".....KJYGGGGGGGGJK.....",
    ".....KYGGGGJGGGGJJK....",
    "....KJGGGJJKJJGGGJK....",
    "....KJGJJKK.KKJJGJK....",
    "....KJJKK.....KKJJK....",
    ".....KK.........KK....."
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
    const t = frame % 72;
    const fall=Math.min(1,t/49,(72-t)/8);
    paint(dragon);
    paint(glass);
    for(let j=0;j<7;j++){
      const w=1+Math.round(j*.83),c=j%2?"T":"G";
      if(j<Math.round(7*(1-fall)))line(c,32-w,40-j,32+w,40-j);
      if(j>=7-Math.round(7*fall))line(c,32-w,43+j,32+w,43+j);
    }
    if(t<50)for(let i=0;i<3;i++){
      const v=41+(2*i+t)%7;
      line("O",32,v,33,v);
    }
    const y=Math.round(1.5*Math.sin(t*Math.PI/12));
    paint(starTip,0,y);
    if(t>=49&&t<65)star(9,15+y,1+Math.round(4*Math.sin((t-49)*Math.PI/16)),"W");
    return canvas;
  };
})();
return sanddragon_iso;
},
function(){
const ostrich_iso = (() => {
  // 駆け足ダチョウ　12コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", O: "#ca7026",
    H: "#733828", q: "#363047", s: "#f39964", t: "#ffdab3",
    I: "#ffdf9e"
  };
  const body = { x: -1, y: 10, rows: [
    ".......K.....................................",
    "......KSKK...................................",
    ".K....KSSSKK.................................",
    "KSKK...KSWSSKK...............................",
    ".KSSKK.KSWWSSSK...KKKKKKKKKKKKKKK............",
    ".KSWSSKKSSWWSSSKKKDBBBBBBBBBDDDDDKK..........",
    "..KSWWSSKSWWWWSSBBBBBBBBBBBBBBDDDDDKK........",
    "...KWWWWSSWWWWBBBDDDDDDDDDDDBWWWWWWWWKK......",
    "..KKSWWWWWSWBBBDDDDDDDDDDDDDWWWWWWWWWWWKK....",
    ".KSSSWWWWWWBBDDDDDDDDDDDDDDDWWWWWWWWWWWWSK...",
    "..KSSSWWWWBDDDDDDDDDDDDDDDDDWWWWWWWWWWWWWWK..",
    "...KSSWWWBDDDDDDDDDDDDDDDDDDSWWWWWWWWWWWWWK..",
    "...KSSSSDBDDDDDDDDDDDDDDDDDDSWWWWWWWWWWWWWWK.",
    "....KSSSDDDDDDDDDDDDDDDDDDDDDSSWWWWWWWWWWWWK.",
    ".....KSDBDDDDCCDDDDDDDDDDDDDDSSSWWWWWWWWWWWKK",
    "......KDDDDDDDCCCDDDDDDDDDDDDDSSSSWWWWWWWWSKK",
    "......KBDDDDDDCWWWWWDDDDDDDDDDDBSSSSSSSSSSKKK",
    "......KBBDDDDDDCWWWWWWWWWCCCCCCBDDSSSSSSSqKKK",
    "......KBBCCCCCCCWWWWWWWWCCCCCCBBDDDqqqqqqKKKK",
    "......KDBBDCCCCWWWWWWWWCCCCCCBBDDDqqqqqqKKKKK",
    "......KqBBBWWWWWWWWWWCCCCCCCCBDDqqqqqqqqKKKKK",
    ".......KDBBBBCCWWWWWCCCCCCCCDDqqqqqqqqqKKKKK.",
    ".......KqqBCCCCCCCCCCCCCCCCDqqqqqqqqqKKKKKKK.",
    "........KqCCCCCCCBBBCCCCCCqqqqqqqqqqKKKKKKK..",
    ".........KqqqqqqqDDCCCCqqqqqqqqqqqKKKKKKKK...",
    "..........KqqqqqqqqqqqqqqqqqqqqqKKKKKKKKK....",
    "...........KqqqqqqqqqqqqqqqqqKKKKKKKKKKK.....",
    "............KKKqqqqqqqqqqqKKKKKKKKKKKKK......",
    "..............KKKKKKKKKKKKKKKKKKKKKKK........",
    "................KKKKKKKKKKKKKKKKKKK..........",
    "..................KKKKKKKKKKKKKKK............"
  ] };
  const neck = { x: 28, y: -9, rows: [
    "......KK..........................",
    ".....KDDKKKK......................",
    ".....KDDDDDDKKK...................",
    ".KKK..KDDDDDDDDKKKKKK.............",
    "KDDDKKKDDDDDDDDDtttttKK...........",
    ".KDDDDDDDDDDDDDDDtttttsK..........",
    "..KDDBBBBDDDDDDDDDttttssK.........",
    "...KDDDDDBBBBBBDDDtttttssK........",
    "...KDDDDDDDDDDDBBBDttttsssK.......",
    "....KDDDDDDDDDDDDDqqqtssssHK......",
    ".....KDDDDDDDDDDDqqWWqsssssK......",
    ".....KttDDDDDDDttqqWWqsssssK......",
    ".....KttttDDDttttqqqqqssssHK......",
    ".....KtttttttttttqHHHqsssHHKK.....",
    ".....KstttttttttttqqqsHIIOOHHK....",
    ".....KsssttttPPPssssssOOOIIIOHKK..",
    "......KsssssPPPPPssssHOOOOOOOOOHK.",
    "......KssssssPPPsssssHOOOOOOOOOOOK",
    "......KsssssssssssssHHHHHHHHHHHHHK",
    "......KHstssssssssHHHHHHHHHHHHHHHK",
    "......KHstttHHHHHHHHHKKKKKKKKKKKK.",
    ".......KttttsssKKKKKK.............",
    "......KsttttsssK..................",
    "......KttttsssHK..................",
    ".....KsttttsssHK..................",
    ".....KttttsssHHK..................",
    "....KsttttsssHK...................",
    "....KttttsssHHK...................",
    "...KsttttsssHK....................",
    "...KstttsssHHK....................",
    "...KsssssssHK.....................",
    "...KHsssssHHK.....................",
    "...KHHHsHHHK......................",
    "....KHHHHHK.......................",
    ".....KKKKK........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 17, 1, 1);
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
    const t = frame % 12;
    const a=t*Math.PI/6,y=-Math.round(2*Math.abs(Math.cos(a)));
    function limb(x,y,u,v,dark){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(const r of [2,1])for(let i=0;i<=n;i++){
        disc(r>1?"K":dark?"H":"s",x+Math.round((u-x)*i/n),y+Math.round((v-y)*i/n),r);
      }
    }
    for(let i=0;i<2;i++){
      const stride=Math.cos(a+i*Math.PI),bend=Math.max(0,Math.sin(a+i*Math.PI));
      const x=22+Math.round(17*stride);
      const foot=52-Math.round(7*bend+3*Math.abs(stride))-2*i;
      const knee=21+Math.round(7*stride-8*bend);
      limb(22+3*i,31+y,knee,41+y,i);
      limb(knee,41+y,x,foot,i);
      limb(x,foot,x+7,foot+1,i);
    }
    paint(body,0,y);
    turn(neck,35,21,.14*Math.sin(a)*180/Math.PI,-1,y+2,true);
    return canvas;
  };
})();
return ostrich_iso;
},
function(){
const pauldron_iso = (() => {
  // 鷲紋の肩当て　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#1b285e", X: "#3bd7bf", d: "#64ceff",
    I: "#ffdf9e", n: "#bcf4ff", Q: "#0b5263"
  };
  const tassels = { x: -3, y: 23, rows: [
    "..........K.......................................",
    "........KKMKK.....................................",
    "......KKMMMMMKK...................................",
    ".....KMMMMMMMMMKK.................................",
    "....KMMRRRRRRRMMMK................................",
    "....KGGGGGGRRRMMMK......................K.........",
    "....KGGGGGGGGGGGMK....................KKMKK.......",
    "....KGGGGGGGGGGGMK..................KKMMMMMKK.....",
    "....KMRPRGGGGGGGMK......K..........KMMMMMMMMMKK...",
    "....KMRPRRRRREEMMK....KKMKK.......KMMRRRRRRRMMMK..",
    "....KMRPRRRRREEMMMK.KKMMMMMKK.....KGGGGGGRRRMMMK..",
    "....KERPRRRRREEMMMKKMMMMMMMMMKK...KGGGGGGGGGGGMK..",
    "....KERRPRRRREEMMMKMMRRRRRRRMMMK..KGGGGGGGGGGGMK..",
    "....KERRPRRRMEEEMMKGGGGGGRRRMMMK..KMRPRGGGGGGGMK..",
    "....KERRPRRRMEEEMMKGGGGGGGGGGGMK..KMRPRRRRREEMMK..",
    "...KMERRPRRRMEEEMMKGGGGGGGGGGGMK..KMRPRRRRREEMMMK.",
    "...KMRRRPRRRMEEEMMKMRPRGGGGGGGMK..KERPRRRRREEMMMK.",
    "...KMRRRRRRREMEEMMKMRPRRRRREEMMK..KERRPRRRREEMMMK.",
    "..KMERRRRRREEMEEMMKMRPRRRRREEMMMK.KERRPRRRMEEEMMK.",
    "..KMERRRRRREEMEEEMKERPRRRRREEMMMK.KERRPRRRMEEEMMK.",
    "..KMEEEERRRMMMEEEMKERRPRRRREEMMMKKMERRPRRRMEEEMMK.",
    ".KMMEEMMMMMMMMMEEMKERRPRRRMEEEMMKKMRRRPRRRMEEEMMK.",
    ".KMMMMKKMMMMKMMMMMKERRPRRRMEEEMMKKMRRRRRRREMEEMMK.",
    ".KMMMK.KMMMMKKKMMKMERRPRRRMEEEMMKMERRRRRREEMEEMMK.",
    "KMMKK..KMMMK...KMKMRRRPRRRMEEEMMKMERRRRRREEMEEEMK.",
    "KMK.....KMMK....KKMRRRRRRREMEEMMKMEEEERRRMMMEEEMMK",
    ".K......KMK.....KMERRRRRREEMEEMKMMEEMMMMMMMMMEEMMK",
    ".........K......KMERRRRRREEMEEEKMMMMKKMMMMKMMMMMMK",
    "................KMEEEERRRMMMEEEKMMMK.KMMMMKKKMMMMK",
    "...............KMMEEMMMMMMMMMEKMMKK..KMMMK...KMMMK",
    "...............KMMMMKKMMMMKMMMKMKK....KMMK....KKMK",
    "...............KMMMK.KMMMMKKKMMKMK....KMK.......K.",
    "..............KMMKK..KMMMK...KMMMK.....K..........",
    "..............KMK.....KMMK....KKMK................",
    "...............K......KMK.......K.................",
    ".......................K.........................."
  ] };
  const plate = { x: 3, y: 10, rows: [
    "............................................KKK......",
    ".......................................KKKKKDDDK.....",
    "..................................KKKKKDDDDDDDDK.....",
    ".............................KKKKKDDDDDDDDDDDDDDK....",
    "........................KKKKKDDDDDDDDDDDDDDDDDDDK....",
    "...................KKKKKDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "..............KKKKKDDDDDDDDDDDDDDDDDDDDDDDDBBBDDK....",
    ".........KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBDDDK...",
    "....KKKKKDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBDDK...",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBDDK...",
    "KDDDDDDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBBBBBBAAAAABDDDK..",
    "KDDDDDDDDDDDDDDDDDDDBBBBBBBBBBBAAAAAAAAAAAAAAABDDDK..",
    "KDDDDDDDDDDDDDDBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAASBDDK..",
    ".KDDDDDDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASBDDDK.",
    ".KDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABDDDK.",
    ".KDBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABBDDK.",
    ".KDBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYYGASBDDK.",
    ".KDDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYYYYGSBDDDK",
    "..KDBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAYYYYGGOBDDDK",
    "..KDBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGYYGGOHBBDDK",
    "..KDDSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASGGGGOOHIBDDK",
    "..KDDBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSOOOOHBDDDK.",
    "..KDDBSSAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBIHHHDDDDDK.",
    "...KDDSSSSSAAAAAAAAAAAAAAAAAAAASSSSSSSBIIIBDDDDDDKK..",
    "...KDDBIISSSSSAAAAAAAAAAAAAASSSSSSSBIIIBBDDDDDDKK....",
    "...KDDDDBIIISSSSSAAAAAAAAASSSSSSBIIIBBDDDDDDKKK......",
    "....KKDDDDDBIIISSSSSAAASSSSSSBIIIBBBDDDDDKKK.........",
    "......KKKDDDDDBIIIISSSSSSSSBIIBBBDDDDDDKK............",
    ".........KKKDDDDDBBIIISSBIIIBBBDDDDDKKK..............",
    "............KKDDDDDDBBIIIBBBDDDDDDKK.................",
    "..............KKKDDDDDDBBBDDDDDKKK...................",
    ".................KKKDDDDDDDDKKK......................",
    "....................KKKDDDKK.........................",
    ".......................KKK..........................."
  ] };
  const cap = { x: -1, y: 0, rows: [
    "......................KKKKKKKKKKKKK.......................",
    "...................KKKccccccccccbbbKKK....................",
    ".................KKccccccccccccccccbbbKK..................",
    "...............KKcccdddccccccccccccccbbbKK................",
    ".............KKccddddccccccddcccccccccbbbbKK..............",
    "............KccddddcccccdddccccccccccccbbbbbK.............",
    "...........KccddddccddddcccccccccccccccbbbbbbK............",
    "..........KcddddccddccccccccccccccccccccbbbbbbK...........",
    ".........KcHddccddccnccccccccccccccHHHccccbbbbbK..........",
    "........KcHGHHcdccnnccccccccccccHHHGGGHHccccbbbbK.........",
    ".......KccHGGGHHnncccccccccccbbHGGGGGGGGHHcccHbbbK........",
    "......KccdHGGYYGHHcccccccccbbbHGGYYYKKGGGGHHHGHbbaK.......",
    "......KccdcHGGYYYGHHcccccbbbbHGGGYGGKKGGGGGGGGHbbbK.......",
    ".....KccccdHGGGYYYYYHHHHbbbbbHGGYGGGGGGGGGGGGHbbbbaK......",
    "....KcccbcdHGGGGYYYYYYYGHHHHHGGGYGGGGGGGGGGGGHbbbbbaK.....",
    "....KccccdnHGGGGYYYYYYYYYGGGGGGYGGGGGHGGHGGGGHbbbbbaK.....",
    "....KccbcdccHGGGGYYYYYYYYYYYGGGYGGGGGGGGGHGGGHbbbbbaK.....",
    "...KccbcdccccHHGHGYYYYYYYYYYYYYGGGGGGGGHHGGGHbbbbbbbaK....",
    "...KcbbdccccccbHHHHGYYYYYYYYYYYGGGGGGHHGGGGGHbbbbbbbaK....",
    "...KbbcdcccccbbbbHHHHGYYYYYYYXXZGGGHHGGGGGHHbbbbbbbbbK....",
    "..KbbbdcccccbbbHHGGGGHHGYYYYXXXXZHHGGGGGHHbbbbbbbbbbbaK...",
    "..KbbccccccbbbHGGGGGGGGHHHHXXnnXZZGGGGGGGGHbbbbbbbbbbaK...",
    ".KbbbbccccbbbbbHHHHGGGGGGGGXXnnXZZGGGGGGGHbbbbbbbbbbbbaK..",
    ".KbbbbcccbbbbbbbbbbHHHGGGGGXXXXXZZGGGGGHHbbbbbbbbbGbbbaK..",
    ".KabbbbYYGbbbbbbbbbHGGGGGGZXXXXZZZQGGHHbbbbbbbbbYYYYGbaK..",
    ".KabbbYYYYGbbbbbbbHGGGGGGGGXXXZZZQGGHbbbbbbbbbbYYYYYGObaK.",
    ".KHGYYYYYYGObbbbbbbHHHGGGGGZZZZZZQGHbbbbbbbbbbbYYYYGGOGHK.",
    "KHGGGYYYYGGObbbbbbbbbbHHHHGZZZZQQQGHbbbbbbbbbbbYYYGGGOGGHK",
    "KHHGGYYYGGGOHbbbbbbbbbbbbbHGQQQQQGGHbbbbbbbbbbbGGGGGOHGHHK",
    "KHHHHGGGGGOHYYHbbbbbbbbbbbbHHQQQGGHbbbbbbbbbYYYOGGOOHHHHHK",
    "KaHHHOGGOOOHGGYYYbbbbbbbbbbbbHGGGGHbbbbbbHYYGGGGOOOHHHHHK.",
    "KaaaHHOOOHHGGGGGGYYYbbbbbbbbbbHHHHbbbbHYYYGGGGGGHHHHHHaaK.",
    ".KKaaaaHHHHHHHGGGGGGYYYbbbbbbbbbbbbHYYYGGGGGGHHHHHHaaaKK..",
    "...KKbbaaaHHHHHHGGGGGGGYYHbbbbbbbHYYGGGGGGHHHHHHHaaaKK....",
    ".....KKbbbbaaHHHHHHGGGGGGYYYHbHYYYGGGGGHHHHHHHaaaaaaK.....",
    ".......KKKbbbbaHHHHHHHGGGGGGYYYGGGGGHHHHHHHaaaaaaKKK......",
    "..........KKKbbbbbHHHHHHHGGGGGGGGGHHHHHHaaaaaaKKK.........",
    ".............KKKKbbbbHHHHHHHGGGHHHHHHaaaaaKKKK............",
    ".................KKKbbbbHHHHHHHHHHHaaaaKKK................",
    "....................KKKbbbbHHHHHaaaaKKK...................",
    ".......................KKKbbbaaaaKKK......................",
    "..........................KKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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
    const a=t*Math.PI/24;
    const rise=p=>-Math.round(2.5*(1-Math.cos(p)));
    turn(tassels,21,30,.17*Math.sin(a-.9)*180/Math.PI,0,rise(a-.9),true);
    paint(plate,-2,9+rise(a-.7));
    paint(plate,0,5+rise(a-.35));
    paint(cap,0,rise(a));
    if(t>18&&t<28)star(29,23+rise(a),2,"Y");
    return canvas;
  };
})();
return pauldron_iso;
},
function(){
const sandwich_iso = (() => {
  // たまごサンド　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e"
  };
  const stack = { x: -3, y: 2, rows: [
    "....KK.........................................",
    "...KTTKK.......................................",
    "..KTTTTTKK.....................................",
    ".KTTIITTTTKKK..................................",
    "KHTFFFIITTTTTKK................................",
    "KHTFFFFFIITTTTTKK..............................",
    "KHTFFWWFFFIIFTTTTKKK...........................",
    "KHTFFFFWWFFFIIITTTTTKK.........................",
    "KHTFFFFFFWWWFFFIIFTTTTKK.......................",
    "KHTFFFFFFFFFWWWFFIIFTTTTKKK....................",
    "KHTFFFFFFFFFFFFWWFFIIFTTTTTKK..................",
    "KHTFFFFFFFFFFFFFFWWWFIIIFTTTTKKK...............",
    "KHTFFFFFFFFFFFFFFFFFWWWFIIFTTTTTKK.............",
    "KOTFFFFFFFFFFFFFFFFFFFFWWFIIFFTTTTKK...........",
    "KOTFFFFFFFFFFFFFFFFFFFFFFWWFIIIFTTTTKKK........",
    "KHTFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFTTTTTKK......",
    ".KTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFTTTTKK....",
    ".KTFIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFTTTTKK..",
    ".KTTFIIFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIFFTTTTK.",
    ".KHTTFFIIIIIIIIIIIIIIIFTTTTTTTTTTTTTTTTTTTTTTK.",
    ".KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIK.",
    ".KHHTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHHHHHHIK.",
    "KKIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIHK.",
    "KKIIIHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIK..",
    "VKHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHHHHHHHHK..",
    "KVKHHIIIIIIIIIIIHHHHHHHHHHHHHHHHHHKKKKKKKKKK...",
    "KVUKKHHHHHHHHHHHKKKKKKKKKKKKKKKKKKYYYYYYYGGO...",
    "VNNMMKKKKKKKKKKKYYYYYYYYYYYYYYYYYYYYYYYGGOO....",
    "VNNNMOGGGGGYYYYYYYYYYGYYYYYYYYYYYYGGGGGGO......",
    "VNNNUMOOOOOOOGYGGGGGOOOOGYGGGGGOOOOOOOOOMV.....",
    "VNNNULLMMMMMMOOOOOOORRRROOOOOOORRRRRMMMMUUVV...",
    "KVNUUUULMMMMMMMMMMRRRRRRRRRRRRRRRMMMMMMLLUUUV..",
    "KVNNUUUUUUMMMMMMMMMMMMMMMMMMMMMMMMMMMMLLLLLUNV.",
    "KHVNNUUUUUUUUMMMMMMMMMMMMMMMMMMMMMMMMLLLLUUUNV.",
    ".KVNNNNNNNNNUUUUMMMMMMMMMMMMMMMMMMLLLUUUUUUUNVV",
    ".KTVNNNNVVVVUUUUUUUNNUUUMMMMNNVNNNNNUUUUUUUNNV.",
    ".KTVNNNNNNNNNNNNNNNVVVNNNNNNVVVNNVVVUUUUUUNNVV.",
    ".KHTVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNVVVK.",
    ".KHTTTTTTTTTTTTTVVVTTTTTTVVVTTTTTTTTTVVVVVVVIK.",
    ".KHHTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHVVVHHIK.",
    ".KIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIHK.",
    ".KIIIHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIK..",
    ".KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHHHHHHHHK..",
    "..KHHIIIIIIIIIIIHHHHHHHHHHHHHHHHHHKKKKKKKKKK...",
    "...KKHHHHHHHHHHHKKKKKKKKKKKKKKKKKK.............",
    ".....KKKKKKKKKKK..............................."
  ] };
  const bread = { x: -4, y: -1, rows: [
    "....KK........................................",
    "...KTTKK......................................",
    "..KTTTTTKK....................................",
    ".KTTIITTTTKKK.................................",
    "KHTIIIIITTTTTKK...............................",
    "KHTIIIIIIITTTTTKK.............................",
    "KHTIIWWIIIIIITTTTKKK..........................",
    "KHTIIIIWWIIIIIITTTTTKK........................",
    "KHTIIIIIIWWWIIIIIITTTTKK......................",
    "KHTIIIIIIIIIWWWIIIIITTTTKKK...................",
    "KHTIIIIIIIIIIIIWWIIIIITTTTTKK.................",
    "KHTIIIIIIIIIIIIIIWWWIIIIITTTTKKK..............",
    "KHTIIIIIIIIIIIIIIIIIWWWIIIITTTTTKK............",
    "KOTIIIIIIIIIIIIIIIIIIIIWWIIIIITTTTKK..........",
    "KOTIIIIIIIIIIIIIIIIIIIIIIWWIIIIITTTTKKK.......",
    "KHTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTTKK.....",
    ".KTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTKK...",
    ".KTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTKK.",
    ".KTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTTK",
    ".KHTTIIIIIIIIIIIIIIIIIITTTTTTTTTTTTTTTTTTTTTTK",
    ".KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIK",
    ".KHHTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHHHHHHIK",
    ".KIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIHK",
    ".KIIIHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIK.",
    ".KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHHHHHHHHK.",
    "..KHHIIIIIIIIIIIHHHHHHHHHHHHHHHHHHKKKKKKKKKK..",
    "...KKHHHHHHHHHHHKKKKKKKKKKKKKKKKKK............",
    ".....KKKKKKKKKKK.............................."
  ] };
  const lettuce = { x: -4, y: -1, rows: [
    "....VV.........................................",
    "...VNNVV.......................................",
    "...VNNNNVVV....................................",
    "...VNNNNNNNVV..................................",
    "..VNNNNNNNNNNVV................................",
    "..VNNNNNNNNNNNNVVV.............................",
    "..VNNUUUNNNNNNNNNNVV...........................",
    "..VLLLLUUUNNNNNNNNNNVVV........................",
    ".VLLLLLUUUNNNNNNNNNNNNNVV......................",
    ".VLLLLLUUUNNNNNNNNNNNNNNNVVV...................",
    "VUUUUUUUUUNVNNNNNNNNNNNNNNNNVV.................",
    ".VUUUUUUUNNNNNNNNNNNNNNNNNNNNNVVV..............",
    ".VUUUUUUNNVNNNNNNNNNNNNNNNNNNNNNNVV............",
    "VNNNNNNNUUUUUNNNNNNNNNNNNNNNNNNNNNNVVV.........",
    "VNNNNVLLLLLLUUUNNNNNNNNNNNNNNNNNNUUUUUVV.......",
    "VNNNULLLLLLLUUUUUUUNNNNNNUUUNNNLLLLLLUUUVV.....",
    "VNNNULLLLLLULLLLLLLUUULLLLLLUULLLLLLLUUUUUVV...",
    ".VNUUUULLLLLULLLLLLUUULLLLLLUULLLLLLULLLLUUUV..",
    ".VNNUUUUUUUULLLLLLLLULLLLLLLLUUUUUUULLLLLLLUNV.",
    "..VNNUUUUUUUUUUUUUUULLLLUUUUULLLLUUULLLLLUUUNV.",
    "..VNNNNNNNNNUUUUUUUUUUUUUUUUUNUUULLLLUUUUUUUNVV",
    "...VNNNNVVVVUUUUUUUNNUUUUUUUNNVNNNNNUUUUUUUNNV.",
    "...VNNNNNNNNNNNNNNNVVVNNNNNNVVVNNVVVUUUUUUNNVV.",
    "....VVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVNNNNNVVV..",
    "................VVV......VVV.........VVVVVVV...",
    ".......................................VVV....."
  ] };
  const tomato = { x: -2, y: 5, rows: [
    "........MMMMMMMMMMMMMMM................",
    ".....MMMRRRPPPPPPPPPRRRMMMM............",
    "...MMRRPPPPEEEEEEEEEEEPPPPRMMM.........",
    "..MRRPPPPPEEEEEEEEEEEEPEEEPPPRMM.......",
    ".MRRPPPEEEPPEEEEEEEEEPEEEEEEEPPRMM.....",
    "MRRRPPEEEEEEPPEEEEEEPEEEEEEEEEEPPRM....",
    "MRRRPPEEEEEEEEPPEEEPEEEEEEEEEEEEPPRMM..",
    "MRRRPPEEEEEEEEEEPPPEEEEEEEEEEEEEEPPRRM.",
    "MMRRRPPEEEEEEEEEPEEPPEEEEEEEEEEEEPPRRM.",
    "MMRRRRPPEEEEEEEPEEEEEPPEEEEEEEEEEPPRRRM",
    ".MMMRRRRPPEEEEPEEEEEEEEPPEEEEEEEPPPRRRM",
    ".MMMMRRRRRPPPEEEEEEEEEEEEPPEEEEPPPRRRRM",
    "..MMMMMRRRRRRPPPPEEEEEEEEEEEPPPPRRRRRMM",
    "...MMMMMMRRRRRRRRRRPPPPPPPPPRRRRRRRRMMM",
    ".....MMMMMMMRRRRRRRRRRRRRRRRRRRRRRMMMM.",
    "......MMMMMMMMMMRRRRRRRRRRRRRRRMMMMMM..",
    "........MMMMMMMMMMMMMMMMMMMMMMMMMMMM...",
    "...........MMMMMMMMMMMMMMMMMMMMMMMM....",
    "..............MMMMMMMMMMMMMMMMMM.......",
    "......................MMMM............."
  ] };
  const egg = { x: -3, y: 1, rows: [
    "...OO......................................",
    "..OGGOOO...................................",
    "..OGGGGGOOO................................",
    "..OGFFFFYYYOO..............................",
    ".OYFFFFFFFYYYOOO...........................",
    "OYFFFFFFFYYYYYGGOO.........................",
    "OYFFFFFFYYYYYYGGGGOOO......................",
    "OYYYYYYYYYYYYYGGGGGGGOOO...................",
    "OYYYYYYYYYYYYGGGGGGGGGGGOOO................",
    "OYYYYYFFFFYYYYGGGGYFFFFYYYYOO..............",
    ".OYYFFFFFFFFYYYGGFFFFFFFFYYYGOOOOOOOOOO....",
    ".OYFFFFFFFFYYYYYFFFFFFFFYYYYYGYFFFFYYYYO...",
    ".OYFFFFFFFYYFFFYFFFFFFFFFFFYYFFFFFFFFYYYOO.",
    ".OYYYYYYYYYFFFFYYYYYYYFFFFFYFFFFFFFFYYYYYGO",
    ".OYYYYYYYYFFFFFYYYYYYFFFFFFYFFFFFFFYYYYYYYO",
    ".OYYYYYYYYFFFFFYYYYYYFFFFFFYYYYYYYYYYYYYYYO",
    "..OOYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGO",
    "....OGGYGYYYYYYYYYGGYYYYYYYYYYYYYYYYYYYYGGO",
    "....OYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYGGOO.",
    "....OGGGGGYYYYYYYYYYGYYYYYYYYYYYYGGGGGGO...",
    ".....OOOOOOOGYGGGGGOOOOGYGGGGGOOOOOOOOO....",
    "............OOOOOOO....OOOOOOO............."
  ] };
  const top = { x: -4, y: -1, rows: [
    "....KK........................................",
    "...KTTKK......................................",
    "..KTTTTTKK....................................",
    ".KTTIITTTTKKK.................................",
    "KHTFFFIITTTTTKK...............................",
    "KHTFFFFFIITTTTTKK.............................",
    "KHTFFWWFFFIIFTTTTKKK..........................",
    "KHTFFFFWWFFFIIITTTTTKK........................",
    "KHTFFFFFFWWWFFFIIFTTTTKK......................",
    "KHTFFFFFFFFFWWWFFIIFTTTTKKK...................",
    "KHTFFFFFFFFFFFFWWFFIIFTTTTTKK.................",
    "KHTFFFFFFFFFFFFFFWWWFIIIFTTTTKKK..............",
    "KHTFFFFFFFFFFFFFFFFFWWWFIIFTTTTTKK............",
    "KOTFFFFFFFFFFFFFFFFFFFFWWFIIFFTTTTKK..........",
    "KOTFFFFFFFFFFFFFFFFFFFFFFWWFIIIFTTTTKKK.......",
    "KHTFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFTTTTTKK.....",
    ".KTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFTTTTKK...",
    ".KTFIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIFFTTTTKK.",
    ".KTTFIIFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIFFTTTTK",
    ".KHTTFFIIIIIIIIIIIIIIIFTTTTTTTTTTTTTTTTTTTTTTK",
    ".KHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTIK",
    ".KHHTTTTTTTTTTTTTTTTTTTTHHHHHHHHHHHHHHHHHHHHIK",
    ".KIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIIIIIIHK",
    ".KIIIHHHHHHHHHHHIIIIIIIIIIIIIIIIIIIIIIIIIIIIK.",
    ".KHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHHHHHHHHHHK.",
    "..KHHIIIIIIIIIIIHHHHHHHHHHHHHHHHHHKKKKKKKKKK..",
    "...KKHHHHHHHHHHHKKKKKKKKKKKKKKKKKK............",
    ".....KKKKKKKKKKK.............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const t = frame % 60;
    const k=(t+23)%60;
    const hop=(start,width,h)=>-Math.round(h*Math.sin(Math.PI*Math.min(1,Math.max(0,(k-start)/width))));
    paint(stack);
    paint(bread,18,32);
    paint(lettuce,18,29+hop(10,15,4));
    paint(tomato,18,25+hop(14,17,7));
    paint(egg,18,22+hop(17,21,10));
    paint(top,18,15+hop(3,45,20));
    return canvas;
  };
})();
return sandwich_iso;
},
function(){
const bathhouse_iso = (() => {
  // 湯けむりの銭湯　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#ffd29e", Q: "#0b5263"
  };
  const bath = { x: -3, y: -2, rows: [
    "...............................................KKKKK.............",
    "............................................KKKWWWWWKKK..........",
    "..........................................KKWCCCDDDCCCWKK........",
    ".................KK......................KWCCDDDDDDDDDCCWK.......",
    "................KccKK....................KCCDDDDDDDDDDDCCK.......",
    "...............KaaaccKK..................KCCCDDDDDDDDDCCCK.......",
    "..............KaaaaaaccKK................KACCCCCDDDCCCCSDK.......",
    "...............KaaaaaaaccKK..............KACCCCCCCCCAASSDK.......",
    "..............KbcaaaaaaaaccKK............KSACCCCCCCCAASDDK.......",
    "..............KbcbbaaaaaaaaccKK..........KSAAAACCCCCSSDDDK.......",
    ".............KacbbbbcaaaaaaaaccKK.........KSAAAAAAAASSDDK........",
    "............KabcbbbbcbbaaaaaaaaccKK.......KSAAAAAAAASSBDK........",
    "............KbcbbbbcbbbbcaaaaaaaaccKKK....KSAAAAAAASSSBDK........",
    "...........KabcbbbbcbbbbcbbaaaaaaaaccKKK..KSAAAAAAASSSBDK........",
    "..........KabcbbbbcbbbbcbbbbcaaaaaaaaccKKKKSAAAAAAASSSBDK........",
    "..........KbbcbbbbcbbbbcbbbbcbbaaaaaaaaccKKKAAAAAAASSSBDK........",
    ".........KbbcbbbacbbbbcbbbbcbbbbcaaaaaaaacccKKKAAAASSSBDK........",
    "........KabcbbbabcbbbbcbbbbcbbbbcbbaaaaaaaaacccKKKASSSBDK........",
    ".......KabcbbbabcbbbacbbbbcbbbbcbbbbcaaaaaaaaaacccKKSSBDK........",
    ".......KbcbbbabcbbbabcbbbbcbbbbcbbbbcbbaaaabbaaaaaccKKKDK........",
    "......KbcbbbabcbbbabcbbbacbbbbcbbbbcbbbbcabaabbbaaaacccKKK...KK..",
    ".....KabcbbabcbbbabcbbbabcbbbbcbbbbcbbbbcbbaaaaabbbbaaacccKKKccK.",
    ".....KbcbbbacbbbabcbbbabcbbbacbbbbcbbbbcbbaKKaaaaaaabbbaaacccaaK.",
    "....KbcbbbabcbbabcbbbabcbbbabcbbbbcbbbbcbbaKIKKKaaaaaaabbaaaaaaaK",
    "...KbcbbbabcbbbacbbbabcbbbabcbbbacbbbbcbbbKIIIIIKKKaaaaaaaaaaaaK.",
    "..KbcbbbabcbbbabcbbabcbbbabcbbbabcbbbbcbbKJIIIIIIIIKKaaaaaaaaaK..",
    ".KccbbbabcbbbabcbbbacbbbabcbbbabcbbbbcbbbKJIIIIIIIIIIKKKaaaaaK...",
    "KccccbabcbbbabcbbbabcbbabcbbbabcbbbbbcbbKIJIIIIIIIIIIIHHHHKaaK...",
    "KcccbQccbbbabcbbbabcbbbacbbbabcbbbbbcbbbKIJIIIIIIIIIHHHHHHHKK....",
    "KbbbbccccbabcbbbabcbbbabcbbabcbbbbbcbbbKIIJIIIIIIIHHHHHHHHJJK....",
    ".KQQQcccbQccbbbabcbbbabcbbbacbbbabcbbbKIIIJIIIIIHHHHHHHHIIJJK....",
    ".KaaabbbbccccbabcbbbabcbbbabcbbabcbbbKIIIIJIIIHHHHHHHHjjIIJJK....",
    "..KKaaQQQcccbQccbbbabcbbbabcbbbacbbbaKIIIIJIHHHHHHHHOOjjIIJJK....",
    "....KKaaabbbbccccbabcbbbabcbbbabcbbaKIIIIHHHHHHHHHYOOOjjIIJJK....",
    "....KHKKaaQQQcccbQccbbbabcbbbabcbbbKIIIHHHHHHHHHYYYOOOjjIIJJK....",
    "....KHHTKKaaabbbbccccbabcbbbabcbbbKIIHHHHHHHHHYYYYYOOOjjIIJJK....",
    "....KHHTTHKKaaQQQcccbQccbbbabcbbbaKHHHHHHHHHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQFKKaaabbbbccccbabcbbbaKHHHHHHHHYHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQFFFKKKaQQQcccbQccbbbaKHHHHHHHYYYHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQFFFHFFKKaabbbbccccbaaHHHHHHYYYYYHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQFFFHFFFFKKaQQQcccbQHHHHHHOYYYYYYHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQQQFHFFFFHFKKaabbbbQKHHHOOOYYYYYYHYYYYYYYOOOjjIIJJK....",
    "....KHHTTHQQQQHFFFFHFFFKKaQQQaKHjjOOOYYYYYYHYYYYYYYOOOjjIIDJK....",
    "....KHHTTHHQQQHQQFFHFFFHHKKaaKIIjjOOOYYYYYYHYYYYYYYOOOjjDDDDK....",
    "....KHHTTHHHHQHQQQQHFFFHHTTKKJIIjjOOOYYYYYYHYYYYYYYOOODDDDSDK....",
    "....KHHTTTTHHHHQQQQHQFFHHTTTOJIIjjOOOYYYYYYHYYYYYYYODDDDSSDDDK...",
    "....KHHTTTTTTHHHHQQHQQQHHTTTOJIIjjOOOYYYYYYHYYYYYYDDDDSSDDDDK....",
    "....KHHHTTTTTTTHHHHHQQQHHTTTOJIIjjOOOYYYYYYHYYYYDDDDSSDDDDKK.....",
    "....KBHHHHTTTTTTTHHHHQQHHTTTOJIIjjOOOYYYYYYHYYDDDDSSDDDDKK.......",
    "....KDBBHHHHTTTTTTTHHHHHHTTTOJIIjjOOOYYYYYYHDDDDSSDDDDKK.........",
    "....KDDDBBHHHHTTTTTTTHHHHTTTOJIIjjOOOYYYYYDDDDSSDDDDKK...........",
    ".....KKDDDBBHHHHTTTTTTTHHTTTOJIIjjOOOYYYDDDDSSDDDDKK.............",
    ".......KKDDDBBHHHHTTTTTTTTTTOJIIjjOOOYDDDDSSDDDDKK...............",
    ".........KKDDDBBHHHHTTTTTTTTOJIIjjOODDDDSSDDDDKK.................",
    "...........KKDDDBBHHHHTTTTTTOJIIjjDDDDSSDDDDDK...................",
    ".............KKDDDBBHHHHTTTTOJIIDDDDSSDDDDDKK....................",
    "...............KKDDDBBHHHHTTOJDDDDSSDDDDDKK......................",
    ".................KKDDDBBHHHHODDDSSDDDDDKK........................",
    "...................KKDDDBBHHODSSDDDDDKK..........................",
    ".....................KKDDDBBOJDDDDDKK............................",
    ".......................KKDDDBDDDDKK..............................",
    ".........................KKDDDDKK................................",
    "...........................KKKK.................................."
  ] };
  const red = { x: -1, y: -6, rows: [
    "..........KK.",
    "........KKMMK",
    "......KKMMEMK",
    "....KKMMREEMK",
    "..KKMMRREEEMK",
    ".KMMRRREEEEMK",
    "KMERRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEEMK",
    "KMEPRRREEEMMK",
    "KMEPRREEMMKK.",
    "KMEREEMMKK...",
    "KMEEMMKK.....",
    "KMMMKK.......",
    "KMKK.........",
    ".K..........."
  ] };
  const blue = { x: -1, y: -6, rows: [
    "..........KK.",
    "........KKaaK",
    "......KKaabaK",
    "....KKaacbbaK",
    "..KKaaccbbbaK",
    ".KaacccbbbbaK",
    "KabccccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbbaK",
    "KabdcccbbbaaK",
    "KabdccbbaaKK.",
    "KabcbbaaKK...",
    "KabbaaKK.....",
    "KaaaKK.......",
    "KaKK.........",
    ".K..........."
  ] };
  const steam = { x: 34, y: 29, rows: [
    "....SSS........",
    "..SSWWCSS......",
    ".SWWWWWWCS.....",
    "SWWWWWWWCAS....",
    "SWWWWWWCCASS...",
    "SWWWWWCCCACAS..",
    "SCWWWCCCAACCAS.",
    "SCCCCCCAAACCAS.",
    "SCACCAAAACCCASS",
    "SCWWAAAWCCCCASS",
    "SCWWWWWCCCCAASS",
    "SCCCCCCCCCAAASS",
    "SACCCCCCCAAASSS",
    ".SACCCCAAAASSS.",
    ".SAAAAAAAASSSS.",
    "..SSAAASSSSSS..",
    "...SSSSSSSSS...",
    ".....SSSSS....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const t = frame % 60;
    const a=t*Math.PI/30,opening=.55*(1-Math.cos(a));
    paint(bath);
    if(opening>.45)for(let i=0;i<2;i++){
      const age=(t+i*10)%20;
      each(steam,(x,y,c,u,j)=>dot(x+Math.round(2*Math.sin(j/3+t/4)),y+3-age,c));
    }
    turn(red,1,1,opening*.47*180/Math.PI,30,37,true);
    turn(blue,9,-3,-opening*.47*180/Math.PI,41,31,true);
    return canvas;
  };
})();
return bathhouse_iso;
},
function(){
const glacier_iso = (() => {
  // 流氷のアーチ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", b: "#2a56ae", c: "#258ee8", Z: "#10959a",
    d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const arch = { x: -1, y: -2, rows: [
    ".............................KKKKKKKK..........................",
    "...........................KKKKKKKKKKKKKKKKKK..................",
    ".........................KKKKWWWWWWWWKKKKKKKKKK................",
    ".......................KKKKWWWWWWWWWWWWWWWWWWKKKK..............",
    ".....................KKKKWWWCCWWWWWWWWWWWWWWWWWKKKK............",
    "...................KKKKWWWCCCWWWWWWWWWWWWWWWWWWWWKKKK..........",
    ".................KKKKWWWCCCCWWWWWWWWWWWCCWWWWWWWWWWKKK.........",
    "...............KKKKWWCCCCCCWWWWWWWWWWWCCCCCCCWWWWWWWWKK........",
    ".............KKKKWWCCCCCCCWWWWWWWWWWWCCCCCCCCCCCCWWWWWKK.......",
    "............KKKWWCCCCCCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCWWKK.......",
    "...........KKQWCCCCCCCCWWWWWWWWWWWWCCCCCCCCCCCCCCCCWWWWKK......",
    "..........KKQWCCCCCCCWWWWWWWWWWWWWCCCCCCCCCCCCCCCCWWWWWKK......",
    "..........KKWCCCCCCWWWWWWWWWWWWWWCCCCCCCCCCCCCCCWWWWWWWWKK.....",
    ".........KKWWCCCCWWWWWWWWWWWWWWWCCCCCCWWWWWCCCCWWWWWWWWWKK.....",
    "........KKWWCCCCCWWWWWWWWWnnnWWCCCWWWdddddWWWWWWWWWWWWWWKK.....",
    ".......KKWWCCCCCCWWWWWWWWnnnnnnnnnnnndddddddWWWWWWddWWWWWKK....",
    "......KKWWCCCCCCCWWWWWWWnnnnnnWWCCCndddddddddWWWWddddddWWKK....",
    ".....KKWWCCCCCCCCWWWWWnnnnnnWWWWCCCddddddddddddWdddddddcKK.....",
    ".....KKWCCCCCWWCCWWWWnnnnnnnWWWWCCCddddddddddddddddddddcQKK....",
    ".....KKWCCCWWWddnnnnnnnnnnnQCWWWCCQQdnndddddddddddddddddQKK....",
    "....KKWCCWWWWWddnnnnnnnddddQQWWWCCQQdnnnndddddddddddddndcKK....",
    "....KKCWWWWWWddnnnndddddddddQWWWCCQQQQnnndddddddddddddndcKK....",
    "...KKQWWWWWWWddddddddddddddQQCWWCCQKKQnnnQbdddddddddddndcQKK...",
    "...KKQWWWWWWdccbbbdddddddQQQQCWWCCQKKKQnnQbbbddddddddddncQKK...",
    "...KKWWWWWdddccbbbbbbddbbQQKKQWWCQKK.KKnnbbbbbbdddcddddncQKK...",
    "...KKWWcdddddccbbbbbbbbbQQKKKQWWCQKK.KKQnbbbbbbQcdcddddndcKK...",
    "..KKQbbcddddcccbbbbbbbbbQQKKKQCWCQKK..KKnbbbbbbbQccddddndcKK...",
    "..KKQbbcddddcccbbbbbbbbQQKKKKQCWCQKK..KKbbbbbbbbbccddddndcQKK..",
    "..KKQbbdddddccbbbbbbbbbQKK..KKQCQKK....KKbbbbbbbbccdddddncQKK..",
    "..KKQbcWddddccbbbbbbbbQKK...KKQCQKK....KKbbbbbbbbccdddddncQKK..",
    "..KKQbcWddddccbbbbbbbbQKK...KKQCQKK....KKbbbbbbbbccdddddncQKK..",
    "..KKQbWdddddccbbbbbbbQQKK.KKKKKQKK.....KKbbbbbbbbccdddddndcKK..",
    "..KKbbWdddddccbbbbbbbQQKKKQQQQKQKQKKKKKKKbbbbbbbbccdddddndcQKK.",
    "..KKbcWdddddcbbbbbbbbQQKQQQQQQQKQQQQQQQQQKbbbbbbbccdddddndcQKK.",
    ".KKQbcWddddccbbbbbbbbQQKQQQQQQQQQQQQQQQQZKbbbbbbbccddddddncQKK.",
    ".KKQbWdddddccbbbbbbbbQQKQQQQQQQQQZZZZZZZZKbbbbbbbccddddddncQKK.",
    ".KKQbWdddddccbbbbbbbbQQKQQZZZZZZZZZZZZZZZKbbbbbbbccdddddcnccKK.",
    ".KKQccdddddcccbbbbbbbQKccccccccccccccccccKbbbbbbbbcddddcccccQKK",
    ".KKQccdddddcccbbbbbbbQKccccccccccccccccccKQbbbbbbbcddcccccccQKK",
    ".KKQcdddddccccbbbbbbbQKcccccccccccccccccccKbbbbbbbcdccccccQQQKK",
    ".KKbcdddcccccccbbbbbbQKccccccccdddddccccccKbbbbbbbccccccQQQQKK.",
    "KKQccdcccccccccbbbbbbQKccccddddcccccdddcccKQQQbbbbccccQQQQKKQK.",
    "KKQccccccccccccbbbbbbQKccccccccccccccccdddKQQQQQQQccQQQQKKZQQQK",
    "KKQbbccccccccccbbbbbbQKccccccccccccccccccccKKQQQQQQQQQKKZZZQQK.",
    "KKQQQbbbbcccccccbbbbbQKccccccccccccccccccccccKKKKQQQKKcZZZQQK..",
    ".KKKQQQbbbbbbcccbbbQKKcccccccccccccccccccccccccccKKKcccZZZQK...",
    ".KQQKKQQQQbbbbbbbQKKcccccccccccccccccccccccccccccdddddddZQQK...",
    ".KQQQZKKQQQQbbbKKKccccccccccccccccccccccccccccdddccccZZZZQK....",
    ".KQQQQQZKKQQQKKccccccccccccccccccccccccccccdddcccccZZZZQQK.....",
    ".KQQQQQQZZKKKZZccccccccccccccccccccccccccddcccccZZZQQQQQK......",
    ".KQQQQQQQZZZZZZnncccccccccccccccccccccccccccZZZZQQQQQQKK.......",
    ".KQQQQQQQQZZZZZZZnnncccccccccccccccnnncccZZZZQQQQQQKKK.........",
    "..KKQQQQQQQQZZZZZZZZnnnncccccnnnnnncccZZZQQQQQQQKKK............",
    "....KKQQQQQQQZZZZZZZZZZZnnnnncccccZZZZQQQQQQQKKK...............",
    "......KKQQQQQQQQQZZZZZZZZZZZZZZZZZZQQQQQQQQKK..................",
    "........KKKQQQQQQQQQQQQQQZZZZZZQQQQQQQQQKKK....................",
    "...........KKQQQQQQQQQQQQQQQQQQQQQQQQKKK.......................",
    ".............KKKKKKKKKKQQQQQQQQQQQKKK..........................",
    ".......................KKKKKKKKKKK............................."
  ] };
  const floe = { x: 2, y: 41, rows: [
    "........KKKKKKKKKKKK....",
    "......KKWWWWWWWWWWWBKK..",
    "....KKWWWWWWWWWWWWWWBBK.",
    "..KKBWWWWWWWWWWWWWWWWBBK",
    ".KBWWWWWWWWWWWWWWWCCWWBK",
    "KBWWWWWWWWWWWWWWCCWWAABK",
    "KBAWCCCCWWWWWWCCWWAAAABK",
    "KBAAWWWWCCCCCCWWAAAAAABK",
    ".KBAAAAAWWWWWWAAAAAABBBK",
    ".KBAAAAAAAAAAAAAAABBBKK.",
    ".KBBBBAAAAAAAAAABBKKK...",
    "..KKKBBBBBAAAABBKK......",
    ".....KKKKBBBBKKK........",
    ".........KKKK..........."
  ] };
  const drop = { x: 26, y: 26, rows: [
    "....Q....",
    "...QQQ...",
    "...QQQ...",
    "..QQQQQ..",
    "..nnndc..",
    ".dWWnndc.",
    ".nWWnddc.",
    "QdnnddccQ",
    ".dddddcQ.",
    ".cccccQQ.",
    "..QcQQQ.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const a=t*Math.PI/24,k=t%24;
    paint(arch);
    if(k<14)paint(drop,0,Math.round(13*(k/13)**2)-2);
    else{
      const radius=k-11;
      for(let i=0;i<48;i++){
        const angle=i*Math.PI/24;
        const x=Math.round(30+radius*Math.cos(angle)),y=Math.round(45+radius*.26*Math.sin(angle));
        line("W",x,y,x+1,y);
      }
    }
    paint(floe,Math.round(2*Math.sin(a)),Math.round(Math.cos(2*a)));
    return canvas;
  };
})();
return glacier_iso;
},
function(){
const badminton_iso = (() => {
  // バドミントン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#9eb2d2", c: "#258ee8"
  };
  const racquet = { x: -2, y: 7, rows: [
    "........................................KKKKKKKKKK..........",
    ".....................................KKKBBBBBBBBBBKK........",
    "...................................KKBBBWWWWWWWWWBBBKK......",
    ".................................KKBBWWWWWWWWWWWWWWWBBK.....",
    "................................KBBWWWWWWBBBBBBWWWWWWBBK....",
    "..............................KKBWWWWBBBDDDDDDDBBBWWWWBBK...",
    ".............................KBBWWWBBDDDDDDDDDDDDBBWWCCBDK..",
    "............................KBWWWWBDDDDDDKKKKKKKDDDBCCCCBK..",
    "...........................KBWWWBBDDDDKKKS.....SKKDBBCCCBDK.",
    "..........................KBWWWBDDDDKK..SA....S.A.KKBCCCBBK.",
    ".........................KBWWWBDDDDK...S..A..S...A.KDBCCCBDK",
    "........................KBBWWBDDDKK.A.S....AS.....S.KBCCCBDK",
    "........................KBWWBDDDK....S.....SA....S.AKBCCCBDK",
    ".......................KBWWWBDDK....S.A...S..A..S...KBCCCBDK",
    ".......................KBWWBDDK.A..S...A.S....AS....KBCCCBDK",
    "......................KBWWBDDDK..AS.....S.....SA....KBCCCBDK",
    "......................KBWWBDDK...SA....S.A...S..A..SKBCCCBDK",
    ".....................KBWWWBDK...S..A..S...A.S....AS.KBCCBDDK",
    ".....................KBWWBDDKA.S....AS.....S.....SA.KBCCBDDK",
    ".....................KBWWBDDK.S.....SA....S.A...S..KBCCCBDK.",
    "....................KBWWWBDK.S.A...S..A..S...A.S...KBCCBDDK.",
    "....................KBWWWBDKS...A.S....AS.....S....KBCCBDDK.",
    "....................KBWWWBDK.....S.....SA....S.A..KBCCBDDK..",
    "....................KBWWWBDK....S.A...S..A..S...AKBCCCBDDK..",
    "....................KBWWWBDKA..S...A.S....AS.....KBCCBDDK...",
    "....................KBWWWBDK.AS.....S.....SA....KBCCBBDDK...",
    "....................KBWWWBDK.SA....S.A...S..A..KBCCCBDDK....",
    "....................KBBWWWBKS..A..S...A.S....KKBCCCBDDDK....",
    "................K....KBWWWBBK...AS.....S....KBBCCCBDDDK.....",
    "...............KGK...KBWWWWBDK..SA....S.A.KKBCCCCBDDDK......",
    "..............KGGGKKKKKBWWCCBBKK..A..S.KKKBBCCCBBDDDK.......",
    "..............KHGGGbbSKBBCCCCBBBKKKKKKKBBBCCCCBDDDDK........",
    "..............KHHGGGbbSKBBCCCCCCBBBBBBCCCCCCBBDDDDK.........",
    ".............KccHHGGGbaKDBBCCCCCCCCCCCCCCCBBDDDDKK..........",
    "............KbcccHHGGGaDKDDBBBCCCCCCCCCBBBDDDDDK............",
    "...........KccbcccHHGGGDDKDDDBBBBBBBBBBDDDDDDKK.............",
    "..........KccccbcccHHGGGK.KKDDDDDDDDDDDDDDDKK...............",
    ".........KccccccbccbHHGHK...KKDDDDDDDDDDKKK.................",
    "........KbcccccccbbbaHHHK.....KKKKKKKKKK....................",
    ".......KccbccccccbbaaKKK....................................",
    "......KccccbccccbbabK.......................................",
    "..KKKKccccccbccbbaaK........................................",
    ".KABBbcccccccbbbaaK.........................................",
    "KAAABBbccccccbbaaK..........................................",
    "KDAAABBbccccbbabK...........................................",
    "KDDAAABBbccbbaaK............................................",
    ".KDDAAABBbbbaaK.............................................",
    "..KDDAAABBbaaK..............................................",
    "..KaDDAAABBbK...............................................",
    "...KaDDAAABDK...............................................",
    "....KaDDABBDK...............................................",
    ".....KKDDDDDK...............................................",
    ".......KDDDK................................................",
    "........KKK................................................."
  ] };
  const birdie = { x: 2, y: -2, rows: [
    ".............K.............",
    "..........KKKWKK...........",
    "........KKWWWWAAK..........",
    ".......KWWWWWWAAK..........",
    ".....KKWWWWWWAAABK.........",
    "....KWWWWWWWAAAACK.........",
    "...KWWWWWWWAAAACCBK........",
    "..KWWWWWWWAAAAWWCBK........",
    ".KWWWWWWAAAAAWWWCCK........",
    "KWWWWWWAAAAWWWWWWCBK.......",
    "KWWWWAAAAAAWWWWWWCCK.......",
    "KWAAAAAACWAWWWWWWWCBK......",
    "KAAAAAACCCWAWWWWWWCBK......",
    ".KBBBCCACCCWAWWWWWWCK......",
    "..KBBBBCACCCWAWWWWWCBKK....",
    "..KBBBBBCAACCWAWWWWWRRRK...",
    "...KBBBBBCCACCAWWWRRRRRK...",
    "...KBBBBBBCCACWAWRRPRRROK..",
    "....KBBBBBBCCACRRPPRRRGGOK.",
    ".....KKBBBBBBRRPPRRRYYGGGOK",
    ".......KKBBBRRPRRRRYYYGGGOK",
    ".........KKBRRRRRYYYYGGGOOK",
    "...........KRRRGYYYYGGGGOOK",
    "............KKKGGGGGGGGOOHK",
    "..............KGGGGGGGOOHHK",
    "..............KOOGGOOOOHHHK",
    "...............KOOOOOOHHHK.",
    "................KHHHHHHHK..",
    ".................KKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const a=t*Math.PI/24,hit=Math.max(0,1-Math.abs(t-24)/5);
    turn(racquet,11,46,(.12*hit-.045*Math.cos(a))*180/Math.PI);
    const height=Math.round(16*(1-Math.abs(t-24)/24)**2);
    turn(birdie,22,20,.32*Math.sin(a)*180/Math.PI,Math.round(.45*height),height-3,true);
    if(hit>.7)star(35,29,2,"Y");
    return canvas;
  };
})();
return badminton_iso;
},
function(){
const talenttree_iso = (() => {
  // 技能を解放　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", F: "#fff2ce", J: "#aa5128", n: "#bcf4ff"
  };
  const skills = { x: -3, y: -3, rows: [
    "................................................KKK............",
    "............................................KKKKAAAKKKK........",
    "..........................................KKAWWWWWAAAASKK......",
    ".........................................KAWWWWWWWWAAAASSK.....",
    "........................................KAWWWWSSSSSSBAAASSK....",
    "......................................KKAWWWSAAAABSSSSBASSBK...",
    "..............KKK....................KAAWWWAAAAABBBSSSBBASSBK..",
    "..........KKKKAAAKKKK................KWWWWAAAAAABABSSSSBBSSBK..",
    "........KKAWWWWWAAAASKK.............KWAWWSAAAAABAAABSSSBBBSBBK.",
    ".......KAWWWWWWaWAAAASSK...........KAWAWWAAAAABBAAABSSSBBBSBBK.",
    "......KAWWWWccaWacbAAASSK..........KAWAWSAAAAABAAAAABSSBBBDBBK.",
    "....KKAWWWccccaWWcccbASSBK........KAAAAASSAAABAAAAAABSBBBBBBBDK",
    "...KAAWWWccccaWWWaccbbASSBK.......KAAAAASSAABBAAAAAAABBBBBDBBDK",
    "...KWWWWcccccaWWWWcccbbSSBK.......KAAAAASSSSBAAAAAAAABBBBBDBBDK",
    "..KWAWWcccccaWWWWWaccbbaSBBK......KAASAASSSBBBAAAAAABBBBBBDBDDK",
    ".KAWAWWcccccaWWWWWWacbbaSBBK......KAASAABSSSBBBAAAAABBBBBDDBDDK",
    ".KAWAWcccccaWWWnWWWacbbaaBBK......KAAASABBSSSBBAAAABBBBBBDDDDK.",
    "KAAAAAccccaWWWnnnWWWabbaaBBDK.....KSAASSABBBBBBBAAABBBBBDDBDDK.",
    "KAAAAAccccaWWWnnnWWWWbbaaBBDK.....KSAASSSBBBBBBBBABBBBBDDDDDDK.",
    "KAAAAAcccaWWWnnnnnWWWaaaaBBDK.....KSSSASSSBBBBBBBBBBBBDDDDDDK..",
    "KAASAAcccWWWnnnnnnWWWWaaaBDDK......KSSSBBSSBBBBBBBBBDDDDDDDDK..",
    "KAASAAbcaaWWWnnnnnnWWaaaaBDDK......KBSSSBBBBDDBBBBDDDDDDDDDK...",
    "KAAASAbbcaaWWnnnnnWWaaaaaDDK........KBSSSBBBBBDDDDDDDDDDDDK....",
    "KSAASSAbbbaaWWnnnnWaaaaaBDDK.........KBBSSDDBBBBBDDDDDDDDK.....",
    "KSAASSSabbbaaWnnnWaaaaaaDDDK.........KDBBBBBDDDDDDDDDDDDDK.....",
    "KSSSASSSaabbaaWnWaaaaaaDDDK...........KKBBBBBBBBDDDDDDDKK......",
    ".KSSSBBSSaaaaaaWaaaaaaDDDDK.............KDDDDDDDDDDDDDK........",
    ".KBSSSBBBBaaaaaaaaaaaDDDDK...............KKDDDDDDDDDKK.........",
    "..KBSSSBBBBBaaaaaaaDDDDDK............KKKKKOKKKKKKKKKK..........",
    "...KBBSSDDBBBBBDDDDDDDDK.........KKKKOOOOYYYYYGGGGOOK..........",
    "...KDBBBBBDDDDDDDDDDDDDK....KKKKKOOOYYYYYGGGGGGGGOOHK..........",
    "....KKBBBBBBBBDDDDDDDKKKKKKKOOOOOYYYGGGGGGGGGGOOOOHHK..........",
    "......KDDDDDDDDDDDDDKKKOOOOYYYHYOOHGGGGGGOOOOOOHHHHK...........",
    ".......KKDDDDDDDDDKKOOYYYYYGGGGYGOOGOOOOOOHHHHHHKKK............",
    ".........KKKKKKKKKYYYYGGGGGGGGGYGOOOOHHHHHHKKKKK...............",
    "............KGYYYGGGGGGGGGGOOOGKKKOHHHKKKKK....................",
    "............KGGGGGGGGGOOOOOKKKKYYYKKKK.........................",
    "............KHGGGOOOOOOHHKKYFFFFFYYYYGKK.......................",
    "............KHHOOOHHHHHHKYFFFWWFFFYYYYGGK......................",
    ".............KHHHHHKKKKKYFWWWRRRRFRRYYYGGK.....................",
    "..............KKKKK..KKYFWFRPPPPFWRRRRYGGOK....................",
    "....................KYYFWFPPPPPFWFRRRRRYGGOK...................",
    "....................KFFWFPPPPPPFWFRRRRRRGGOK...................",
    "...................KFYWFRPPPPPFWFFRRRRRREGOOK..................",
    "..................KYFYFFPPPPPFFWFFRRRRRREGOOK..................",
    "..................KYFYFRPPPPFFWFFFRRRFFFEMOOK..................",
    ".................KYYYYYRRPPFFWFFFFFFFFFREEOOHK.................",
    ".................KYYYYYRRPPFFWFFFFFFFFFREMOOHK.................",
    ".................KYYYYYRRRFFWFFFFFFFFFREEMOOHK.................",
    ".................KYYGYYRRFFFFFFFFFFFFRREEMOHHK.................",
    ".................KYYGYYRRRRRRRRFFFFFRREEMMOHHK.................",
    ".................KYYYGYRRRRRRRRFFFFFREEEMMHHK..................",
    ".................KGYYGGYRRRRRRRFFFFREEEMMOHHK..................",
    ".................KGYYGGGERRRRRRFFFEEEEMMMHHHK..................",
    ".................KGGGYGGGEERRRFFFEEEEMMMHHHK...................",
    "..................KGGGOOGGEEEEFFFEEMMMMHHHHK...................",
    "..................KOGGGOOOOMMEFFMMMMMMHHHHK....................",
    "...................KOGGGOOOOOMFMMMMMHHHHHK.....................",
    "....................KOOGGHHOOOOOHHHHHHHHK......................",
    "....................KHOOOOOHHHHHHHHHHHHHK......................",
    ".....................KKOOOOOOOOHHHHHHHKK.......................",
    ".......................KHHHHHHHHHHHHHK.........................",
    "........................KKHHHHHHHHHKK..........................",
    "..........................KKKKKKKKK............................"
  ] };
  const fire = { x: 31, y: -3, rows: [
    "..............KKK............",
    "..........KKKKGGGKKKK........",
    "........KKGYYYYYGGGGOKK......",
    ".......KGYYYWWYMYGGGGOOK.....",
    "......KGYWWWOOMMOOOGGGOOK....",
    "....KKGYWYOGGGMMMOOOOGOOJK...",
    "...KGGYWYGGGGMMMMOOOOOGOOJK..",
    "...KYYWYGGGGGMMGMMOOOOOOOJK..",
    "..KYGWYOGGGGMMMGMMOOOOMJOJJK.",
    ".KGYGYYGGGGGMMGGGMOOOMMJOJJK.",
    ".KGYGYOGGGGGMMGGGMMMMMMJHJJK.",
    "KGGGGGOOGGGGMMGGGGMMMGMJJJJHK",
    "KGGGGGOMGGGMMGGGGGMMGGMMHJJHK",
    "KGGGGGOMMGOMMGGYGGGGGGMMHJJHK",
    "KGGOGGOMMGGMMGYYGGYGGGMMHJHHK",
    "KGGOGGOOMMGGGGYYYYYGGMMMHJHHK",
    "KGGGOGOOMMGGGYYYYYYGGMMHHHHK.",
    "KOGGOOGOMMGGGYYYYYYGGMMHJHHK.",
    "KOGGOOOJMMMGYYYYYYYGMMHHHHHK.",
    "KOOOGOOOJMMMGYYYYYYMMMHHHHK..",
    ".KOOOJJOOJJMMGYYYYMMMHHHHHK..",
    ".KJOOOJJJJHHMMYYYMMHHHHHHK...",
    "..KJOOOJJJJJHHMYHHHHHHHHK....",
    "...KJJOOHHJJJJJHHHHHHHHK.....",
    "...KHJJJJJHHHHHHHHHHHHHK.....",
    "....KKJJJJJJJJHHHHHHHKK......",
    "......KHHHHHHHHHHHHHK........",
    ".......KKHHHHHHHHHKK.........",
    ".........KKKKKKKKK..........."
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
    const t = frame % 60;
    const k=(t+36)%60;
    paint(skills);
    const n=Math.round(Math.min(45,Math.max(0,(k-5)*1.8),(60-k)*6));
    for(let j=0;j<n;j++){
      const run=Math.min(17,Math.max(0,j-14));
      const x=29+run,y=45-Math.min(14,j)-Math.round(run*4/17)-Math.max(0,j-31);
      disc("Y",x,y,1);
      if(n-j<3)dot(x,y,"W");
    }
    if(k>25&&k<55)paint(fire);
    if(k>26&&k<36)star(42,4,3,"W");
    return canvas;
  };
})();
return talenttree_iso;
},
function(){
const contrast_iso = (() => {
  // 画面の明るさ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff"
  };
  const base = { x: -6, y: -9, rows: [
    "...............................................KKK..........",
    "..........................................KKKKKaaaKK........",
    ".....................................KKKKKaaaaaaddddKK......",
    "................................KKKKKaaaaaadddddddddddKK....",
    "............................KKKKaaaaaaddddddddddddddaaadK...",
    ".......................KKKKKaaaaaddddddddddddddaaaaaddddcK..",
    "..................KKKKKaaaaaadddddddddddddaaaaadddddddddcaK.",
    ".............KKKKKaaaaaadddddddddddddaaaaaddddddddddnnnncbaK",
    "........KKKKKaaaaaaddddddddddddddaaaaddddddddddnnnnncccccbaK",
    ".....KKKaaaaaaddddddddddddddaaaaadddddddddnnnnncccccaaaccbaK",
    "....KaaaaddddddddddddddaaaaadddddddddnnnnncccccaaaaaaaaccbaK",
    "...KaaddddddddddddaaaaaddddddddddnnnncccccaaaaaaaaaaaaaccbaK",
    "...KaddddddddaaaaaddddddddddnnnnnccccaaaaaaaaaaaaaaaaaaccbaK",
    "..KaadddddaaaddddddddddnnnnncccccaaaaaaaaaaaaaaaaaaaaaaccbaK",
    ".KaaddddddddddddddnnnnncccccaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KaaddddddddddnnnnncccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KaddddddcnnnncccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KadddddacccccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KaddddabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbddabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaabbbbaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaccbaK",
    "KabbbbabccaaaaaaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaccccbaaK",
    "KabbbbabccaaabbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbbbaaaK",
    "KabbbbabccabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbbbbaaaaaaK.",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaaaaacccccbbbbbaaaaaaaaaaK..",
    "KabbbbabccaaaaaaaaaaaaaaaaaaaaaaaccccbbbbbaaaaaaaaaaaaaaK...",
    "KabbbbabccaaaaaaaaaaaaaaaaaacccccbbbbaaaaaaaaaaaaaaaaaaaK...",
    "KabbbbabccaaaaaaaaaaaaacccccbbbbbaaaaaaaaaaaaaaaaaaaKKKK....",
    "KabbbbabccaaaaaaaacccccbbbbbaaaaaaaaaaaaaaaaaaaKKKKK........",
    "KabbbbabccaaacccccbbbbbaaaaaaaaaaaaaaaaaaaKKKKK.............",
    "KabbbbabcccccbbbbbaaaaaaaaaaaaaaaaaaaKKKKK..................",
    ".KbbbbabcbbbbaaaaaaaaaaaaaaaaaaaaKKKKK......................",
    "..KbbbaabaaaaaaaaaaaaaaaaaaaKKKKKSBBDKK.....................",
    "...KbbaaaaaaaaaaaaaaaaaKKKKKSSSSSSBBDAAKK...................",
    "....KKbaaaaaaaaaaaKKKKKABSCSSSSSSSBBDAAAAKK.................",
    "......KKaaaaaKKKKKDDCCAABBCSSSSSSSBDDAAAACCK................",
    "........KKKKK....KDDDDCCABBSSSSBBBDDAAACCDDK................",
    "..................KKDDDDCCBSSSSBBBDAACCDDDDK................",
    "....................KKDDDDCCAAAAAAACCDDDDKK.................",
    "......................KKDDDDCCAAACCDDDDKK...................",
    "........................KKDDDDCCCDDDDKK.....................",
    "..........................KKDDDDDDDKK.......................",
    "............................KKDDDKK.........................",
    "..............................KKK..........................."
  ] };
  const sun = { x: 18, y: 10, rows: [
    ".....KKKKKKK.....",
    "....KYYYYYYGK....",
    "...KFFFFFYYYGK...",
    "..KFFFFFFYYYGOK..",
    ".KYFFFFFFYYYGGOK.",
    ".KYFFFFFFYYYGGOK.",
    "KYYFFFFFYYYGGOOJK",
    "KYYYFFYYYYYGGOOJK",
    "KGYYYYYYYYGGGOJHK",
    "KGYYYYYYYGGGOOJHK",
    "KOGGYYYGGGGOOJJHK",
    ".KGGGGGGGOOOJJHK.",
    ".KOOGGGOOOOJJHHK.",
    "..KOOOOOOJJJHHK..",
    "...KJJJJJJHHHK...",
    "....KHHHHHHHK....",
    ".....KKKKKKK....."
  ] };
  const knob = { x: -6, y: -6, rows: [
    ".....KKKKK...",
    "....KWWWCCK..",
    "...KWWWWCCAK.",
    "..KWWWWWCCASK",
    ".KCWWWWWCCASK",
    ".KCCCCCCCAASK",
    "KACCCCCCAASSK",
    "KAAAAAAAASSBK",
    "KSAASAASSBBDK",
    ".KSSABBBBBDK.",
    ".KBSSSSBBDDK.",
    "..KBBBBDDDK..",
    "...KKDDDKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 17, 1, 1);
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
    const t = frame % 60;
    const light=(1+Math.cos(t*Math.PI/30))/2;
    paint(base);
    const levels=["a","b","c","d","n"];
    const slope=x=>Math.floor((x-26)*-.21);
    for(let y=6;y<=30;y++){
      const i=Math.min(4,Math.floor(3.3*light+(y-6)/18));
      for(let x=5;x<48;x++)dot(x,y+slope(x),levels[i]);
    }
    const x=Math.round(31*light);
    for(let i=0;i<=31;i++){
      const y=34+slope(10+i);
      dot(10+i,y,i<x?"Y":"B");
      dot(10+i,y+1,i<x?"G":"D");
    }
    paint(knob,x+10,34+slope(x+10));
    if(light>.23){
      const reach=Math.round((light-.23)*4);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        for(let r=7;r<=7+reach;r++){
          const u=26+Math.round(r*Math.cos(a)),v=18+Math.round(r*Math.sin(a));
          disc("O",u,v,1);
          dot(u,v,r===7+reach?"Y":"G");
        }
      }
      paint(sun);
    }else{
      disc("H",26,18,6);
      disc("O",26,17,5);
      disc("G",25,16,3);
    }
    if(light>.92)star(23,15,2,"W");
    return canvas;
  };
})();
return contrast_iso;
}
]);
