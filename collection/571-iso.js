window.pixelBatch("571-iso",[
function(){
const archivist_iso = (() => {
  // 図書館の司書　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", p: "#ff635d", h: "#512531",
    Z: "#10959a", X: "#3bd7bf", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", Q: "#0b5263"
  };
  const reader = { x: -3, y: -1, rows: [
    "....................KKKKKKKKK...................",
    ".................KKKJJJJJJJJJKKK................",
    "...............KKOOOOOOOOOOJJJJJKK..............",
    ".............KKOOOOOOOOOOJJJJJJJJJKK............",
    "............KOOOOOOOOOOJJJJJJJJJJJJHK...........",
    "...........KOOOOOOOOJJJJJJJJJJJJJJJJHK..........",
    "..........KOOOOOOJJJJJJOOOOOOOOOJJJJHHK.........",
    ".........KOOOOOJJJJOOOOJJJJJJJJJJJJJJJHK........",
    "........KJOOOJJJOOOJTTTTTTJJJJJJJJJJJJJHK.......",
    "........KOOOJJJOJJTTJJJJJJJJJJJJJJJJJJJHK.......",
    ".......KJOOOJJOJTTJJJJJJJJJJJJJJHJJJJJJJHK......",
    ".......KOOOJJOJJJJJJJJJJJJJJJJJHHHHJJJJJHK......",
    "......KJOOJJOJJJJJJJJJJJJJJJJJHHHHHHHJJDDDKK....",
    "......KJOOJOJJJJJJJJJJJJJJJJJHHHHttHHDDDDDDDK...",
    "......KJhhhhhhJJJJJJJJJJJDDDHHHHHtttDDIIIIIDDK..",
    "......KhHHHOHHhJJJJJJJJDDDDDDDHHtttDDWWWIIIIDDK.",
    ".....KhHHOOOOJHhJJJJHDDDIIIIIDDDtttDDWWWIIIIDDK.",
    "....KhHHOOOOOOJHhJJJHDDWWWIIIIDDtttDIIIIKKIIIDK.",
    "....KhHOOOOTOOJHHhJHDDIWWWIIIIIDDtDDIIIKKWKIIDDK",
    "....KhHOhhhhhhJHHhJHDIIIIIKKIIIIDtDDIIIKKKKIIDDK",
    "....KhHhHHOHHHhHHhHDDIIIIKKWKIIKKKKDIIIKBBKIIDDK",
    "....KhhHOOOOJHHhHhHDDIIIIKKKKIIIDDtDIIIIKKIIIDK.",
    "....KhHOOOOOOJHHhhHDDIIIIKBBKIIIDDtDDIIIIIIIDDK.",
    "...KhHOOOOTOOJHHhhHtDIIIIIKKIIIIDttDDIIIIIIIDDK.",
    "...KhHhhhhhhJJHHhHHtDDIIIIIIIIIDDttsDDIIIIIDDK..",
    "...KhhHHHOHHhJHHhHtttDDIIIIIIIDDttsssDDDDDDDK...",
    "...KhHHOOOOJHhHHhttPPDDDIIIIIDDDsssssHHDDDKK....",
    "..KhHHOOOOOOJHhHhstPPPPDDDDDDDssssssHHHHKK......",
    "..KhHOOOOTOOJHHhHssstttttDDDsssssssHHHHHK.......",
    "..KhHOOhhhhhhHHhhhHssssssssssssssHHHHHHK........",
    "..KhHOhHHOHHHhHhZhhhssssssssssHHHHHHHKK.........",
    "..KhHhHOOOOJHHhhZZXXhHHHHHHHHHHHHHHHQQK.........",
    "..KhhHOOOOOOJHHhZZXXXWWWHHHHHHHHHWWZQQK.........",
    "..KhHOOOOTOOJHHhZZXXXXWWWWWWZWWWWWZZQQK.........",
    ".KMMMMMMMhhJJHHhZZXXXXWWWWXXZZZWWZZZQQQK........",
    "KMMRRRRMMMMMMMHhZXXXXXXWXXXXZZZZZZZZZQQK........",
    "KMMMMMMRRRRRMMMhZXXXXXXXXXXZZZZZZZZZZQQQK.......",
    "KMMMMMMMMMMMMMMhZXXXXXXXXXXZZZZZZZZZZQQQK.......",
    ".KMMMMMMMMMMMMMZZXXXXXXXXXXZZZZZZZZZZZQQQK......",
    ".KhHOOOMMMMMMMhZZQXXXXXXXXXZZZZZZZZZZZQQQK......",
    ".KhHOOTOOJJJHHhZZQQXXXXXXXXZZZZZZZZZZZQQQK......",
    ".KhHJOOOJJJJHHhZXQQQXXXXXXXZZZZZZZZZZZZQQQK.....",
    ".KhHJJJJJJJHHHhZXQQQQXXXXXZZZZZZZZZZZZZQQQK.....",
    "..KhHJJJJJHHHHhZXQQQQQXXXXZZZZZZZZZZZZZQQQQK....",
    "...KhHHHHHHHHhZZXQQQQXXXXXZZZZZZZZZZZZZZQQQK....",
    "....KhHHHHHHhZZZQQQQQXXXXXZZZZZZZZZZZZZZQQQK....",
    ".....KhhhhhhZZZZQQQQXXXXXXZZZZZZZZZZZZZZQQQQK...",
    "......KQQZZZZZZXQQQXXXXXXXZZZZZZZZZZZZZZZQQQK...",
    ".....KQQZZZZZZZXQQXXXXXXXZZZZZZZZZZZZZZZZQQQQK..",
    ".....KQQZZZZZZZXQQXXXXXXXZZZZZZZZZZZZZZQQQQQQK..",
    "......KQQQQQZZZXQXXXXXXXXZZZZZZZZZZZQQQQQQQKK...",
    ".......KQQQQQQQQQQZZZZZZZZZZZZZZZQQQQQQQQKK.....",
    "........KKQQQQQQQQQQQQQQQZZZZZQQQQQQQQQHKK......",
    "..........KQQQQQQQQQQQQQQQQQQQQQQQQQTTJJHKK.....",
    "...........KKtttOOOOOJQQQQQQQQQQQQOOJJJHHDKK....",
    "...........KKtOOOOTTOOJJHKKJJOOOOOJJJJJHHDKK....",
    "...........KKOOOOOOOTTTJJHKJJJJJJJJJJHHHDDKK....",
    "..........KKJOOOOOOOOJJJHHDKHJJJJJJHHHHDDKK.....",
    "..........KKJJOOOOOJJJJJHHDKKHHHHHHHDDDDKK......",
    "..........KKJJJJJJJJJJHHHDDKKKKDDDDDDDKKK.......",
    "...........KKHJJJJJJHHHHDDKK.KKKKKKKKKKK........",
    "............KKHHHHHHHDDDDKK....KKKKKKK..........",
    ".............KKKDDDDDDDKKK......................",
    "..............KKKKKKKKKKK.......................",
    "................KKKKKKK........................."
  ] };
  const books = { x: 7, y: 24, rows: [
    "...................................K...........",
    ".................................KKYKK.........",
    "...............................KKYYYYYKK.......",
    "....KKKKK....................KKYYYYYYYYYKK.....",
    "...KXXXZZK.................KKYYYYYYYYYYYYYKK...",
    "..KXXXXXZZK..............KKYYYYYYYYYYYYYYYYYKK.",
    ".KXXXXXXXZZK...........KKYYYYYYYYYYYYYYYYYYYYFK",
    "KQXXXXXXXXZZK........KKYYYYYYYYYYYYYYYYYYYYFFGK",
    "KXXXXXXXXXZZQK.....KKYYYYYYYYYYYYYYYYYYYYFFGFGK",
    "KQXXXXXXXXXZZK...KKYYYYYYYYYYYYYYYYYYYYFFGFFIGK",
    "KQXXXXXXXXXZZQKKKYYYYYYYYYYYYYYYYYYYYFFGFFIWIGK",
    "KQQXXXXXXXXXZZKFYYYYYYYYYYYYYYYYYYYFFGFFIWWIIHK",
    ".KQXXXXXXXXXZZQKFFYYYYYYYYYYYYYYYFFGFFIWWIIIHHK",
    ".KQQXXXXXXXXXZZKKGFFKKKYYYYYYYYFFGFFIWWIIIHHHK.",
    "..KQXXXXXXXXXXXZZKKKFFtKKYYYYFFGFFIWWIIIHHHKKK.",
    "..KQQXXXXXXXXXXXXXFFFFFttKYFFGFFIWWIIIHHHKKFJK.",
    "...KQXXXXXXXXXXXXFFFFFFttsKGFFIWWIIIHHHKKFFIJK.",
    "...KQQXXXXXXXXXXtFFFFFFttssKIWWIIIHHHKKFFIWIJK.",
    "....KQXXXXXXXXXXFFFFFFsssssKWIIIHHHKKFFIWWIIhK.",
    "....KQQXXXXXXXXXtFFFFttttsHKIIHHHKKFFIWWIIIhhK.",
    ".....KQXXXXXXXXXttttttttssHKHHHKKFFIWWIIIhhhK..",
    ".....KQQXXXXXXXXstttttsssHHKHKKFFIWWIIIhhhKK...",
    "......KQQZXXXXXXXsssssssHHKKKFFIWWIIIhhhKK.....",
    ".......KQQQQQZXXXXssssHHHKKFFIWWIIIhhhKK.......",
    "........KQQQQQQQQQQQHHHKKFFIWWIIIhhhKK.........",
    ".........KKKKQQQQQQQQKKHOIWWIIIhhhKK...........",
    ".............KKKKKKKKHHHOIIIIhhhKK.............",
    ".................KKhhhhHOIIhhhKK...............",
    "...................KKhhhhhhhKK.................",
    ".....................KKhhhKK...................",
    ".......................KKK....................."
  ] };
  const top = { x: 19, y: 18, rows: [
    ".....................K...........",
    "...................KKpKK.........",
    ".................KKpppppKK.......",
    "...............KKpppppppppKK.....",
    ".............KKpppppppppppppKK...",
    "...........KKpppppppppppppppppKK.",
    ".........KKppppppppppppppppppppPK",
    ".......KKppppppppppppppppppppPPRK",
    ".....KKppppppppppppppppppppPPRFRK",
    "...KKppppppppppppppppppppPPRFFIRK",
    ".KKppppppppppppppppppppPPRFFIWIRK",
    "KPpppppppppppppppppppPPRFQIWWIIMK",
    "KEPPpppppppppppppppPPRFQQQWIIIMMK",
    "KEEGPPpppppppppppPPRFFQQQQIIMMMK.",
    "KEEGEEPPpppppppPPRFFIWQQQQMMMKK..",
    "KEEGEEEEPPpppPPRFFIWWIQQQQMKK....",
    "KMEGEEEEEEPPPRFFIWWIIIQQQQK......",
    "KMMGEEEEEEEpFFIWWIIIMMQQQQ.......",
    ".KMMMMEEEEEpIWWIIIMMMKQQQQ.......",
    "..KKMMMMEEEpIIIIMMMKK.Q..Q.......",
    "....KKMMMMEpIIMMMKK..............",
    "......KKMMMMMMMKK................",
    "........KKMMMKK..................",
    "..........KKK...................."
  ] };
  const fingers = { x: 46, y: 24, rows: [
    "....K......",
    "..KKsKK....",
    ".KFFFssK...",
    "KtFFFFssK..",
    "KtFFFFtsHK.",
    "KttFFFFssK.",
    "KHtFFFFtsHK",
    "KHtFFFFtssK",
    ".KtFFsstssK",
    ".KFssFttsHK",
    "KtFFFFtssHK",
    "KtFFFttsHHK",
    "KtttttssHK.",
    "KHtttssHHK.",
    "KHHHsHHHK..",
    ".KHHHHHK...",
    "..KKKKK...."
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
    const k=(t+14)%60;
    const slide=Math.max(0,Math.min(1,(k-6)/19,(39-k)/7));
    const x=Math.round(7*slide);
    paint(reader);
    paint(books,-2,1);
    turn(top,40,29,.2*slide*180/Math.PI,x-2,1,true);
    paint(fingers,x-2,2-Math.round(3*slide));
    if(k>=34&&k<41)star(19,16,2,"W");
    return canvas;
  };
})();
return archivist_iso;
},
function(){
const rockettail_iso = (() => {
  // 彗星のタヌキ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", a: "#202e63", c: "#258ee8",
    h: "#512531", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff", x: "#170f20"
  };
  const plume = { x: -12, y: 21, rows: [
    "....KK.................",
    "...KaaKKK..............",
    "....KaaaaKK............",
    "....KaaaaaaKKK.........",
    ".....KacaaaaaaKK.......",
    "......KaccaKKKaaK......",
    "......KaacccKKKK.......",
    ".......KaaccccKK.......",
    ".......KaacnnnccKK.....",
    "......KKaaacnnnnnnKKK..",
    "...KKKaaaaaccnnnnnnnnK.",
    ".KKaaaaccccccnnnnnnnKK.",
    "KaaaccccccnnnnnnnnnncaK",
    ".KaaaaaaccccnnnnnnncaK.",
    "..KKaaaaaaacccccnnaaK..",
    "....KKaaaaaccccaaaaK...",
    ".....KaaaaccaaaaaKK....",
    ".....KaaaaaaaaaaK......",
    "....KaaaaaaaaKKK.......",
    "....KaaaKKKKK..........",
    ".....KKK..............."
  ] };
  const raccoon = { x: -1, y: -3, rows: [
    ".........................KKKKK....................",
    "........................KxxxxxK...................",
    ".......................KxPPPPRxK..................",
    "......................KxPPPPPRRxK.................",
    "......................KxPPPPPRRxK.................",
    "...................KKKxxPPPPRRMxxKKK.KKK..........",
    ".................KKxxxCWRPRRRRMCSxxxKTTJKK........",
    ".............KKKKxxWWWWWRRRRRMMCCCSSxxTTTJK.......",
    "...........KKTTTxWWWWWWWWMMMMMWWWCCSSSxTTJJK......",
    "..........KTTTTxWWWWWWWWWWWWWWCCCCCCSSSxTJJK......",
    ".........KTTTTxWWWWWWWWWWWWWWWCCCCCCSSSBxJJHK.....",
    "........KTTTTxCWWWWWWWWWWWWWWCCCCCCSSSSBBxJHK.....",
    "........KTTTxCCWWWWWWWWWWWWWCCCCCCCSSSSBBDxHK.....",
    "........KTTTxCCCWWWWWWWWWWCCCCCCCCSSSSBBBDxK......",
    "........KJTTxCCCCCCCCCCCCCCCCCCDDDDDDDBBBDxxK.....",
    "........KJJJxSCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDxK....",
    ".........KJJxSSCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDxK...",
    "..........KHHxSSDDDDDDDDDDDDDDDDDDDDDDBBBBDDDDxK..",
    "...........KJxDBBBBBBDDDDDDDDDDBBBBBBBDDDDDDDxK...",
    "...........KxDDDDDDDDBBBBBBBBBBDDDDDDDDDDDDxxK....",
    "..........KJOxDDDDDDDDDDDDDDDDDDDDDDDDDDxxxaahK...",
    "..........KJOOxDDDDDDDDDDDDDDDDDDDDDxxxxxaaaaaK...",
    "..........KJJOOxxxxxxDDDDDDDDDDDDxxxaaxWWxaaaaaK..",
    "..........KJJOIIaaaaaxxxxxxxxxxxxIaaaaxWWxaaaaaK..",
    "..........KJJIIaaaaaaaxxWWxaaaaaaIaaaaxccxaaaaaK..",
    "..........KJIIaaaaaaaaxxWWxaaaaaIFFFaaaxxaaaaaaK..",
    ".......KKKKJIaaaaaaaaaxxxxxaaFFFFHBBBDFFaaaaaaK...",
    ".....KKxxxxIIaaaaaaaaaxcccxFFFFFHGHBBDqFFFaaaIK...",
    "....KxxDDBBIaaaaaaaaaaaxxxFFFFFHGGGHDDqFFFFIIIK...",
    "...KxDDDDDBIaaaaaaaaaaaaaaFFFFFHGYGHDqqFFFFIIIK...",
    "..KxDDDDDDDIIaaaaPPPPPaaaaFFFFHGGYGGHqFFFFFIIK....",
    ".KxDDDDDDDOOIIaaaPPPPPaaaIFFFFHGYYGGHFFFFFFIIK....",
    "KxJDDDDDDOOOOIIIaaaaaaIIIIFFFHGGYYGGGHFFFFFIK.....",
    "KxDDDDDDOOOOOOIIIIIIhhhhhIHHHHGGYYGGGHHHhhhhhK....",
    "KxDDDDDDOOOOOOOIIIIhJOOJJhGGGGGYYYGGGGGhJOOJJhK...",
    "KxDDDDDJJOOOJOOOOIhOOOOOJJhGYYYYYGGGGGhOOOOOJJhK..",
    "KxqDDDDJJJJOJOOOOhOOOOTOJJHhGGYYYGGGGhOOOOTOJJHhK.",
    "KxqqDDJJJJJJJJOOOhOOTTOOJJHhGGYYYGGGGhOOTTOOJJHhK.",
    "KxqqqDJJJJJJJJJOhJOOOOOJJJHhhYYYYGGGhJOOOOOJJJHhhK",
    ".KxqqqJJJJJDJJJJhJOOOOJJJHHhhYYGGGGGhJOOOOJJJHHhhK",
    ".KxqqqHHJJJDJJJJhJJJJJJJJHHhhGGGGGGGhJJJJJJJJHHhhK",
    "..KxqqHHHJJDHJJJJhJJJJJHHHhhGGGGGGGGGhJJJJJHHHhhK.",
    "...KxqHHHHHDDJJJJhHHHHHHHhhhGGGGGGGGGhHHHHHHHhhhK.",
    "....KxHHHHHqDHJOOOhHHHHhhhhGGGGGGGGGGGhHHHHhhhhK..",
    ".....KxHHHHqqqOOOOOhhhhhhhOGGGGGGGGGGGGhhhhhhhK...",
    "......KxHHHqqJOOOOOOhhhhhHOGGGGGGGGGGGGGhhhhhK....",
    ".......KxxHqqJOOOOOOOOJJJHGGGGGGGOGGGGGGGHHhK.....",
    "........KKxxqJOOOOOOJJJJJHGGGGGOOOOOGGGGGHhhK.....",
    "..........KKxJJJJJJJJJJJHOGGGOOOHOOOOOGGGHhK......",
    "............KHJJJJJJJJHHHOGOOOHHHHHOOOOOGHK.......",
    ".............KHHHHHHHHHHHOOOHHhKhHHHHOOOOHK.......",
    "..............KhHHHHHhhhHOHHKKK.KKKhhHHOHK........",
    "...............KKKhhhhhKKHKK.......KKKKHK.........",
    "..................KKKKK..K.............K.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 17, 1, 1);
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
    const k=(t+9)%72;
    const flip=Math.max(0,Math.min(1,(k-17)/32));
    const arc=Math.sin(flip*Math.PI);
    const angle=-180*(1-Math.cos(flip*Math.PI));
    const y=-Math.round(6*arc+1.4*Math.sin(t*Math.PI/18));
    if(k<27||k>=67)turn(plume,23,25,angle,0,y,true);
    turn(raccoon,23,25,angle,0,y,true);
    if(k>=49&&k<61)star(34,35+y,3,"W");
    return canvas;
  };
})();
return rockettail_iso;
},
function(){
const clownfish_iso = (() => {
  // さんご礁のクマノミ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", o: "#ff6b22",
    T: "#ea9647", J: "#a84d2f"
  };
  const tail = { x: -2, y: 12, rows: [
    ".......KKK..............",
    ".....KKDDDKKK...........",
    "....KDDDDDDDDK..........",
    "...KDDDOOOODDDK.........",
    "..KDDOoOOOOOODDK........",
    ".KDDOOGooOOOOODDK.......",
    ".KDDOOoGGooOOOODDK......",
    "KDDOOooooGGooOODDKK.....",
    "KDDOOooooooGoooODDDK....",
    "KDDOOoooooooGGoooDDDK...",
    "KDDOOGGGGGGoooGGoooDK...",
    "KDDOoooooooGGGGGGoooDK..",
    "KDDOooooooooooooooooDK..",
    "KDDOoooooooooTTToooooDK.",
    "KDDOOooooTTTTooooooooDK.",
    ".KDDOOTTTooooooooooDDDDK",
    ".KDDOOooooooooooDDDDDKK.",
    "..KDDOOooooooOODDDDKK...",
    "...KDDOOooOOOODDKKK.....",
    "....KDDDOOOODDDK........",
    ".....KDDDDDDDDK.........",
    "......KKKDDDKK..........",
    ".........KKK............"
  ] };
  const fish = { x: 10, y: 1, rows: [
    ".........................KK......................",
    "........................KDDKKKK..................",
    ".......................KDDDDDDDKK................",
    "................KKK...KDDOODDDDDDK...............",
    "............KKKKDDDKKKDDOOOOOODDDDK..............",
    "..........KKDDDDDDDDDDDOOGGOOOOODDDK.............",
    ".........KDDDDDDOOODDDDGGOOGGGGOODDDK............",
    ".........KDDOOOOOOOOOGGOOOOOOOOGGDDDK............",
    "........KDDDOGGGGGGGGOOOOOOOOOOOOODDDK...........",
    "........KDDOOOODWWWWWWDooooDDOOOOODDDDK..........",
    "........KDDOooTDWWWWWWDTTToDDWWWOOODDDK..........",
    ".......KDooTTTTDWWWWWWDTTTTDDWWWWWWDDDK..........",
    "......KKDoTTTTTDWWWWWWDTYYTDDWWWWWWDKDDK.........",
    ".....KWWDTTTTTTDWWWWWWYYTTTDWWWWWWWDoooK.........",
    "....KWWWDDTTTTTDWWWWWWDTTTDDWWWWWWDDooooK........",
    "...KWWWWDDTTTTTDWWWWWDDTTTDDWWWWWWDDoooooK.......",
    "..KWWWWWDDTTTTTDWWWWWDDTTTDDWWWWWWDDooooooK......",
    "..KDWWWWDDTTTTDDWWWWWDDTTTDDWWWWWWDDoooooooK.....",
    ".KDDWWWWDDTTTTDDWWWWWDDTTTDWWWWWWWDoooooooooK....",
    ".KDDWWWWWDTTTTDDWWWWWDDTTDDWWWWWWDDoooooooooOK...",
    ".KDDWWWWWDTTTTDDWWWWWDTTTDDWWWWWWDDooKKKoooooOK..",
    "KoDDWWWWWDTTTTDWWWWWWDTTTDDWWWWWWDDoKKWWWooooOK..",
    "KooDWWWWWDoooTDWWWWWDDTooDDWWWWWWDDKKKWWWKoooOOK.",
    "KooDWWWWWDDooDDWWWWWDDoooDDWWWWWWDKKKKWWWKKooOOK.",
    "KooDWWWWWDDooDDWWWWWDDoooDDWWWWWWDKKKKKKKKKoOOOK.",
    "KooDDWWWWDDooDDWWWWWDDoooDDWWWWWWDKKKKKKKKKoOOOJK",
    ".KoKDWWWWDDooDWWWWWWDooooDDWWWWWWDKKKKKKKKKOOOJJK",
    ".KoKKWWWWDDooDWWWWWWDooooDDWWWWWWDKKHHHHKKKOOOJJK",
    ".KOKKWWWWWDoDDWWWWWDDooooDDWWWWWWKoKHHHHKKOOOJJHK",
    "..KKKCCWWWDoDDWWWWWDDooooDDWWWWWWKKoKKKKKOOOOJJHK",
    "..KOKCCCCWKoDDWWWWWDDooooDDWWWWCCKKooKKKOOOOJJKK.",
    "...KKACCCCKoKKWWWWWKKooooKKWCCCCCKKoooOOOOOJKKHK.",
    "....KAACCCKKKKCCCCCKooooooKCCCCCCKKoPPPPPOJJJHHK.",
    ".....KAAACKKKKCCCCCKooooooKCCCCCCKKOPPPPPJJJHHK..",
    "......KAAAKKKCCCCCCKooooooKCCCAAAKKOOOOJJJJHHHK..",
    ".......KSAKKKAAAAACKooooOOKKAAAAAAKOOJJJJJHHHK...",
    "........KSSKKAAAAAAKOOOOOOKKAAAAAAKJJJJJHHHHK....",
    "........KDDKKSSAAAAKOOOOOOKKAASSSSKKJJHHHHHK.....",
    "........KDDDKSSSSSSKJJJJJJJKSSSSSSKKHHHHHKK......",
    "........KDDDDODDDSSKJJJJJJJKSSSDDDKKHHHHK........",
    ".........KDDDOOOODDKHHHHHHHKKDDDDDDKHKKK.........",
    "..........KDDDDOOOOOHHHHHHHKKDDDDDKKK............",
    "...........KDDDDOOOOOOOOOOOOOOOODDK..............",
    "............KKDDDDDOOOOOOOOOOOODDK...............",
    "..............KKDDDDDDDDDDDDDDDKK................",
    "................KKKDDDDDDDDDDKK..................",
    "...................KKKKKKKKKK...................."
  ] };
  const fin = { x: 17, y: 26, rows: [
    "...........KKKKK.......",
    "........KKKDDDDDKKK....",
    "......KKDOOOOOOOOODK...",
    ".....KDOOTTTTTOOOOODK..",
    "....KDOTTTYYYYYYYTTTDK.",
    "...KDTTYYYTTTTTTTTOODK.",
    "..KDTTTTTTTTTTTGGOOODDK",
    ".KDOOTTTTTTGGGGOOOOODDK",
    ".KDOOOTTTGGTOOOOOOODDK.",
    "KDDOOOOOTTOOOOOOOODDDK.",
    "KDDDOOOOOOOOOOOOODDDK..",
    ".KDDOOOOOOOOOOOODDDK...",
    ".KDDDOOOOOOOOODDDDK....",
    "..KDDDDDDDDDDDDDDK.....",
    "...KDDDDDDDDDDDKK......",
    "....KKKDDDDDKKK........",
    ".......KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const brake=Math.max(0,Math.min(1,(t-17)/7,(39-t)/9));
    const x=Math.round(2*Math.sin(a-1.25)),y=Math.round(2*Math.sin(a));
    const sweep=Math.sin(4*a)*(1-.86*brake);
    turn(tail,14,25,.41*sweep*180/Math.PI,x+2,y,true);
    paint(fish,x,y);
    turn(fin,36,30,(-.88*brake+.12*sweep)*180/Math.PI,x,y,true);
    return canvas;
  };
})();
return clownfish_iso;
},
function(){
const beadstaff_iso = (() => {
  // 雷神の数珠　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    n: "#bcf4ff", f: "#49266a"
  };
  const rosary = { x: 0, y: 0, rows: [
    "..........................KKKKK..........................",
    "................KKKKK...KKhhhhhKK........................",
    "..............KKhhhhhKKKhhhiihhhgK.......................",
    ".............KhhhiihhhgKhWWhhhhhhgK.KKKKK................",
    ".........KKKKKhWWhhhhhhgKWWhhhhhhgKKhhhhhKK..............",
    ".......KKhhhhhKKWhhhhhhgKhhhhhhhhKhhhiihhhgK.............",
    "......KhhhiihhhgKhhhhhhggKhhhhhhKhhWWhhhhhhgK............",
    ".....KhhWWhhhhhhgKhhhhgggKhhhhhhKhiWWhhhhhhgK............",
    ".....KhiWWhhhhhhgKhhhhgggKhhhhhKhihhhhhhhhhKKKKK.........",
    "....KhihhhhhhhhhggKhhgggfKhhhggKhhhhhhhhhKKhhhhhKK.......",
    "....KKKKKKhhhhhgggKgggggfKgggggKhhhhhhhhKhhhiihhhgK......",
    "...KKhhhhhKKhhhgggKggggfKggggggKghhhhhhKhhWWhhhhhhgK.....",
    "..KhhhiihhhgKhgggfKgggffKgggggfKgghhhhhKhiWWhhhhhhgK.....",
    ".KhhWWhhhhhhgKgggfKgfffKKKfffffKKgggggKhihhhhhhhhhggK....",
    ".KhiWWhhhhhhgKggfKfffKK...KKKKK.KgggggKhhhhhhhhhhgggK....",
    "KhihhhhhhhhhggKffKKKK............KggggKhhhhhhhhhhgggK....",
    "KhhhhhhhhhhgggKfK.................KKffKghhhhhhhKKKKKK....",
    "KhhhhhhhhhhgggKK....................KKKgghhhhKKhhhhhKK...",
    "KghhhKKKKKgggfK........................KggggKhhhiihhhgK..",
    "KggKKhhhhhKKgfK........................KgggKhhWWhhhhhhgK.",
    ".KKhhhiihhhgKK..........................KggKhiWWhhhhhhgK.",
    ".KhhWWhhhhhhgK...........................KKhihhhhhhhhhggK",
    ".KhiWWhhhhhhgK............................KhhhhhhhhhhgggK",
    "KhihhhhhhhhhggK...........................KhhhhhhhhhhgggK",
    "KhhhhhhhhhhgggK...........................KghhhKKKKKgggfK",
    "KhhhhhhhhhhgggK...........................KggKKhhhhhKKgfK",
    "KghhhhhhhKKKKKK............................KKhhhiihhhgKK.",
    "KgghhhhKKhhhhhKK...........................KhhWWhhhhhhgK.",
    ".KggggKhhhiihhhgK..........................KhiWWhhhhhhgK.",
    ".KgggKhhWWhhhhhhgK........................KhihhhhhhhhhggK",
    "..KggKhiWWhhhhhhgK........................KKKKKKhhhhhgggK",
    "...KKhihhhhhhhhhKKKKK....................KKhhhhhKKhhhgggK",
    "....KhhhhhhhhhKKhhhhhKK.................KhhhiihhhgKhgggfK",
    "....KhhhhhhhhKhhhiihhhgK..KKKKK.....KKKKKhWWhhhhhhgKgggfK",
    "....KghhhhhhKhhWWhhhhhhgKKYYYGGKK.KKhhhhhKKWhhhhhhgKggfK.",
    "....KgghhhhhKhiWWhhhhhhKYYGYYYGGGKhhhiihhhgKhhhhhhggKffK.",
    ".....KgggggKhihhhhhhhhKYGYYYYYYGGGKWWhhhhhhgKhhhhgggKfK..",
    ".....KgggggKhhhhhhhhhKYGWWWYYYYGGGOKWhhhhhhgKhhhhgggKK...",
    "......KggggKhhhhhhhhKYYYWWWYYYYGGGOOKhhhhhhggKhhgggfK....",
    ".......KKffKghhhhhhhKYYYYYYYYYYGGGOOKhhhhhgggKgggggfK....",
    ".........KKKgghhhhhKGYYYYYYYYYGGGGGOHKhhhhgggKggggfK.....",
    "............KggggggKGYYYYYYYYGGGGGGOHKhhhgggfKgggffK.....",
    "............KggggggKGGYYYYYYGGGGGGOOHKhgggggfKgfffK......",
    ".............KgggggKGGGYYYGGGGGGGGOHHKgggggfKfffKK.......",
    "..............KKfffKGGGGGGGGGGGGGOOHHKggggffKKKK.........",
    "................KKKKKGGGGGGGGGGGOGHHKgggfffK.............",
    "....................KOGGGGGGGGOOGHHHKffffKK..............",
    ".....................KOOOOGGGOGOHHHKKKKKK................",
    "......................KOOOOOOOHHHHK......................",
    ".......................KHHHHHHHHHK.......................",
    "........................KKHHHHHKK........................",
    "..........................KKKKK.........................."
  ] };
  const fringe = { x: 22, y: 46, rows: [
    ".....KKKK....",
    "....KMMMMK...",
    "....KRRRMK...",
    "...KMRPRMMK..",
    "...KMRPRMMK..",
    "...KMRPRRMK..",
    "...KRRPRRMK..",
    "..KMRRPRRMMK.",
    "..KMRRPRRMMK.",
    "..KMRPRRRMMK.",
    ".KMMRPRRRMMK.",
    ".KMMRPRRRRMMK",
    ".KMRRPRRRRMMK",
    ".KMRRPRRRRMMK",
    "KMMRRRRMMMMK.",
    "KMMMMMMMMMMK.",
    ".KKMMMMMMMK..",
    "...KKKKMMK...",
    ".......KK...."
  ] };
  const knot = { x: 21, y: 45, rows: [
    "...KKKKKKKKK...",
    ".KKYYYYYYYYYKK.",
    "KYYYYYYYYYYYYYK",
    "KYYYYYYYYYYYYYK",
    "KYYYYYYYYYYYYYK",
    "KGYYYYYYYYYYOHK",
    "KGYYYYYYYYGGOHK",
    "KOGYYYYYYYGGHHK",
    "KOGGGGGGGOOOHHK",
    ".KKGGGGGGOOOKK.",
    "...KKKKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 8, 1, 1);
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
    const t = frame % 60;
    const k=(t+26)%60;
    const shock=Math.max(0,Math.min(1,(k-26)/4,(49-k)/12));
    for(let i=-2;i<=2;i++)turn(fringe,28,49,i*(.29+.38*shock)*180/Math.PI,0,0,true);
    paint(rosary);
    paint(knot);
    for(const side of [-1,1]){
      for(let j=0;j<8;j++){
        const age=k-4*j;
        if(age<0||age>10)continue;
        const angle=j*Math.PI/7;
        const x=28+Math.round(side*22*Math.sin(angle));
        const y=24-Math.round(17*Math.cos(angle))+Math.round((x-28)*.14);
        if(age<6){
          disc("i",x,y,3);
          const flash=j<4?1:-1;
          for(let z=-3;z<=3;z++){
            const u=x-z*flash+(z>0?2:0)-1;
            line("W",u,y+z,u+1,y+z);
          }
        } else if(age<9)star(x,y,3,"n");
      }
    }
    if(shock>.35)star(28,41,4,"W");
    return canvas;
  };
})();
return beadstaff_iso;
},
function(){
const cheesecake_iso = (() => {
  // ベイクドチーズケーキ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const cake = { x: 0, y: 14, rows: [
    "........................KKKKK................",
    ".................KKKKKKKIIIIIKK..............",
    "...............KKTIIIIIIGGGGIIIK.............",
    "............KKKIIIGGGYYYYYYYGGIIKK...........",
    "..........KKTIIIGGYYYGGGGGGGGGGGIIK..........",
    "........KKIIIIGGYYGGGGGGGGGGGGGGGGIKK........",
    ".......KIIIIGYYYGGGGGGGGGGGGGGGGGGGIIK.......",
    "......KIIIGYYGGGGGGGGGGGGGGGGGGGGGGGGIKK.....",
    "....KKIIIGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGIK....",
    "...KIIIIGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKK..",
    "..KIIIGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK.",
    ".KIIIGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KIIIGYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KTIIGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KTIIGGTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGK",
    "KTIIIGGGGTTTTTTGGGGGGGGTTTTTTGGGGGGGGGGITTTTK",
    "KTTTTIIIGGGGGGGTTTTTTTTGGGGGGGGIITTTTTTTTTTTK",
    "KITTTTTTTIIIIIGGGGGGGGIIIITTTTTTTTTTTTTTFFIHK",
    "KIIITTTTTTTTTIIIIIITTTTTTTTTTTTTTFFFFFFFFFIHK",
    "KIIIFFFFTTTTTTTTTTTTTTTTTTTFFFFFFFFFFFFFFFFHK",
    "KIIIFFFFFFFFFFTTTTTTFFFFFFFFFFFFFFFFFFFFFFFHK",
    "KIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFHK",
    "KIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIFFFFFFFHK",
    "KIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHK",
    "KIIIFFFFFFFTTTFFFFFFFFFFFFFFFFFFFFFFFFFFFFFHK",
    "KHIIIFFFFFFTTTFFFFFFFFFFFIIFFFFFFFFFFFFFFFFHK",
    "KHJIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIHK",
    "KHJIIIIFFFFFFFFFFFFFFFFFFFFFFFFFFFIIIIIIIIIHK",
    "KHJJIIIIIIFFFFFFFFFFFFFFFFFFIIIIIIIIIIIIOOOHK",
    "KHHJOOOTTIIIIIIIFFFFFFIIIIIIIIIIIIOOOOOOOOOHK",
    ".KHHOOOOOTTTIIIIIIIIIIIIIIIIOOOOOOOOOOOOOOOHK",
    ".KHHOOOOOOOOTTTTIIIIIITTTTTOOOOOOOOOOOOOJJJHK",
    "..KHHJJOOOOOOOOOTTTTTTOOOOOOOOOOOOJJJJJJJJJHK",
    "..KHHHHJJJJOOOOOOOOOOOOOOOOOJJJJJJJJJJJJHHHHK",
    "...KHHHHHHHJJJJJOOOOOOJJJJJJJJJJJJHHHHHHKKKK.",
    "....KKKHHHHHHHJJJJJJJJJJJJJJHHHHHHKKKKKK.....",
    ".......KKKKHHHHHHHJJJJHHHHHKKKKKKK...........",
    "...........KKKKHHHHHHKKKKKK..................",
    "...............KKKKKK........................"
  ] };
  const slice = { x: 42, y: 24, rows: [
    ".K..............",
    "KGKK............",
    "KYGGKK..........",
    "KGYYGGKK........",
    "KGGGYYGTKK......",
    "KGGGGGYYGTKK....",
    "KTTGGGGGYYGTKK..",
    "KTTTTTTGGGGGGTK.",
    "KIFTTTTTTTTGGGTK",
    "KIFFFFFTTTTTTTIK",
    "KIFFFFFFFFFTTFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIFFFFFFFFFFFFIK",
    "KIIIIIIIFFFFFFIK",
    "KIIIIIIIIIIIIIIK",
    "KHOOOOOOIIIIIIIK",
    "KHOOOOOOOOOOOOHK",
    "KHOOOOOOOOOOOOHK",
    "KHOOOOOOHHHHHHHK",
    "KHHHHHHHHHHHHHHK",
    ".KKKKKKKKKKKKKK."
  ] };
  const lemon = { x: 4, y: 1, rows: [
    ".........OOGGGGGOO.........",
    ".......OGGGGGGGGGGGO.......",
    ".....OGGGFFWFFFFFFGGGO.....",
    "....OGGFFFYWYYYYYFFFGGO....",
    "...OGGFFWWYWYYYYYYYWFGGO...",
    "..OGGFWWYYYYWYYYYYWYFFGGO..",
    "..GGGWYYYYYYWYYYYYWYYFGGG..",
    ".OGGFWWYYYYYWYYYYWYYYYFGGO.",
    ".OGGWYYWWYYYWYYYWYYYYYFGGO.",
    ".GGFYYYYYWYYWYYWYYYYYYYFGG.",
    "OGGFYYYYYYWYYFYWYYYYYWWWGGO",
    "OGGFYYYYYYYWFFFYWWWWWYYFGGO",
    "OGGFYYYYYYYFFFFFYYYYYYYFGGO",
    "OGGFYYWWWWWYFFFYYYYYYYYFGGO",
    "OGGWWWYYYYYYWFYWWYYYYYYFGGO",
    "HGGFYYYYYYYWYYWYYWYYYYYFGGH",
    "HOGGFYYYYYWYYYWYYYWYYYFGGOH",
    ".OGGFYYYYWYYYYWYYYYWWYFGGO.",
    ".HGGGFYYYWYYYYWYYYYYYWGGGH.",
    ".HOGGFFYWYYYYYWYYYYYFFGGOH.",
    "..HOGGFWYYYYYYYWYYYFFGGOH..",
    "...HOGGFFFYYYYYWYFFFGGOH...",
    "....HOGGGFFFFFFWFFGGGOH....",
    ".....HHOGGGGGGGGGGGOHH.....",
    "......HHHOOGGGGGOOHHH......",
    "........HHHHHHHHHHH........",
    "...........HHHHH..........."
  ] };
  const fork = { x: 35, y: -1, rows: [
    ".................BBB..",
    "................BASSB.",
    "...............BAAASBB",
    "...............BAAASBB",
    "..............BAAASSBB",
    "..............BAAASBBB",
    ".............BAAASSBB.",
    ".............BAAASBBB.",
    "............BAAASSBB..",
    "............BAAASBBB..",
    "...........BAAASSBB...",
    "...........BAAASBBB...",
    "..........BAAASSBB....",
    "..........BAAASBBB....",
    ".........BAAASSBB.....",
    ".........BAAASBBB.....",
    "........BAAASSBB......",
    "........BAAASBBB......",
    ".......BAAASSBB.......",
    ".......BAAASBBB.......",
    "....BBBAAASSBB........",
    "...BBBBAAASBBB........",
    "...BBCCBBSSBB.........",
    "...BSBBCCBBBBBB.......",
    "..BSCSBBSCCCBBBB......",
    "..BSCSBSCSBBSCBB......",
    "..BCSSBSCSBSCSB.......",
    ".BSCSBBCSSBSCSB.......",
    ".BSCSBSCSBBCSSB.......",
    ".BSCSBSCSBSCSB........",
    ".BCSSBSCSBSCSB........",
    "BSCSBBCSSBSCSB........",
    "BSSSBSCSBBCSSB........",
    ".BSBBSSSBSCSB.........",
    "..B..BSBBSSSB.........",
    "......B..BSB..........",
    "..........B..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 18, 1, 1);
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
    const t = frame % 54;
    const k=(t+8)%54;
    const fall=Math.max(0,Math.min(1,(k-8)/11,(48-k)/9));
    const separate=Math.max(0,Math.min(1,(k-22)/10,(47-k)/9));
    paint(cake);
    each(lemon,(x,y,c)=>dot(x+Math.round(fall*3),25-Math.round((25-y)*(1-.6*fall)),c));
    const dx=Math.round(7*separate),dy=-Math.round(4*separate);
    paint(slice,dx,dy);
    const cut=Math.max(0,Math.min(1,(k-10)/13,(53-k)/9));
    turn(fork,44,25,-.32*separate*180/Math.PI,dx,dy-7+Math.round(10*cut),true);
    return canvas;
  };
})();
return cheesecake_iso;
},
function(){
const drawers_iso = (() => {
  // からくりたんす　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    p: "#ff90b5", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const dresser = { x: -1, y: -1, rows: [
    "...................................KKK.................",
    "................................KKKJJJKK...............",
    ".............................KKKJJJOOJJJKKK............",
    ".........................KKKKJJJOOOJJOOJJJJKK..........",
    "......................KKKJJJJOOOJJJJJJJOOJJJJKK........",
    "...................KKKJJJOOOOJJJOOJJJJJJJOOJJJJKKK.....",
    "................KKKJJJOOOJJJJOOOJJJJJJJJJJJOOJJJJJKK...",
    ".............KKKJJJOOOJJJOOOOJJJJJJJJJJJJJJJJOOJJJJJKK.",
    ".........KKKKJJJOOOJJJOOOJJJJJJJJJJJJJJJJJJJJJJOOJJJTTK",
    "......KKKJJJJOOOJJJOOOJJJJJJJJJJJJJJJJJJJJJJOOOJJTTTHHK",
    "...KKKJJJOOOOJJJOOOJJJJJJJJJJJJJJJJJJJJJJOOOJJTTTHHHHHK",
    ".KKJJJOOOJJJOOOOJJJJJJJJJJJJJJJJJJJJJOOOOJJTTTHHHHHHHHK",
    "KTJJOOJJJOOOJJJJJJJJJJJJJJJJJJJJJJOOOJJJTTTHHHHHHHHHHHK",
    "KHTTJJJOOJJJJJJJJJJJJJJJJJJJJJJOOOJJJTTTHHHHHHHHHHHHHHK",
    "KHHHTTJJOOJJJJJJJJJJJJJJJJJJOOOJJTTTTHHHHHHHHHHHHHHHjK.",
    "KHHHHHTTJJOOJJJJJJJJJJJJJOOOJJTTTHHHHHHHHHHHHHHHDDDDjK.",
    "KHHHHHHHTTJJOOJJJJJJJOOOOJJTTTHHHHHHHHHHHHHHHDDDDDDDjK.",
    "KjHHHHHHHHTTJJOOJJOOOJJJTTTHHHHHHHHHHHHHHHDDDDDDDDDDjK.",
    "KjjHHHHHHHHHTTJJOOJJJTTTHHHHHHHHHHHHHHDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHHHHTTJJTTTHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHJHHHHHHHHTTHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHJHHHHHHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHJHHHHHHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHHHJHHHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHHHJHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHjHHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHjHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHjHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHjHjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHjjHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjK.",
    "KjjHHJHHHHHHHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjOOK.",
    "KjjHHHJJHHHHHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDjjOOOjjK.",
    "KjjHHHHHJJHHHJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDjOOOOjjjjjK.",
    "KjjjHHHHHHJJHJHHDDDDDDDDDDDDDDDDDDDDDDDjjOOOjjjjjjjKK..",
    "KjjjjjHHHHHHJJHHDDDDDDDDDDDDDDDDDDDDjjOOOjjjjjjKKKK....",
    ".KjjjjjjHHHHHHHHDDDDDDDDDDDDDDDDjjjOOOjjjjjjKKK........",
    "..KKjjjjjjHHHHHHDDDDDDDDDDDDDjjOOOOjjjjjKKKK...........",
    "....KKjjjjjjHHHHDDDDDDDDDjjjOOOjjjjjKKKK...............",
    "......KKjjjjjjHHDDDDDDjjjOOOjjjjjKKK...................",
    "........KKjjjjjjDDjjjOOOOjjjjKKKK......................",
    "..........KKjjjjjjOOOjjjjjKKK..........................",
    "............KKjjOOjjjjKKKK.............................",
    "..............KKjjKKKK.................................",
    "................KK....................................."
  ] };
  const drawer = { x: 10, y: 8, rows: [
    ".................................K......",
    "..............................KKKjK.....",
    "...........................KKKjjjHjK....",
    "........................KKKjjjHHHHHjKKK.",
    "....................KKKKjjjHHHHHHHHHHHHK",
    ".................KKKjjjjHHHHHHHHHHHHHJHK",
    "..............KKKjjjHHHHHHHHHHHHHOOOOJHK",
    "...........KKKjjjHHHHHHHHHHHHHOOOTTOOJHK",
    "........KKKjjjHHHHHHHHHHHHHOOOTTTJJJJJHK",
    "....KKKKjjjHHHHHHHHHHHHHGOOTTTJJJJJJJJHK",
    ".KKKjjjjHHHHHHHHHHHHOOYGGGOHJJJJJHHHHJHK",
    "KjjjHHHHHHHHHHHHHOOOYYYYGGOHJJHHHJJJJJHK",
    "KjOHOHHHHHHHHHOOOTTTYIIYGGOHJHJJJJJJJJHK",
    "KjOOOOOHHHHOOOTTTJJGYIIYGOOjJJJJJJJJJHHK",
    "KjOOOOHHOOOTTTJJJJJGGGGGOOHjJJJJJHHHHHHK",
    "KjOOOOHOTTTJJJJJJJJGGGGGOHjHHHHHHHHHHjjK",
    "KjOOOOHOJJJJJJJJJJJOOOOOHjjHHHHHHjjjjKK.",
    "KjOOOOHJJJJJJJJJJHHHHHHHjHHHHHjjjKKKK...",
    "KjOOOOHJJJJJJJHHHJJHHHjjHHHjjjKKK.......",
    "KjOOOOHJJJJHHHJJJHHHHHHHjjjKKK..........",
    "KjOOOOHJJHHJJJHHHHHHjjjjKKK.............",
    "KjjOjOHJJJJHHHHHHjjjKKKK................",
    ".KjjjjHJHHHHHHjjjKKK....................",
    "..KjjjHHHHHjjjKKK.......................",
    "...KKjHHjjjKKK..........................",
    ".....KjjKKK.............................",
    "......KK................................"
  ] };
  const mouse = { x: 32, y: 25, rows: [
    "..................KKK............",
    "......KKKKKKK...KKCCAKK..........",
    ".....KWWWWWCCK.KCCCCCASK.........",
    "....KWWWWWWCCCKKCCpppAAK.........",
    "...KWWWpppppCCACCpppppASK........",
    "...KWWpppppppCACppppppSSK........",
    "..KCWpppppppppASpppppSSSK........",
    "..KCWpppppppppASppWWSSSBK........",
    "..KCWppppppppSASWWWWWABBK........",
    "..KCCppppppppSASWWWWWWWKK........",
    ".KCACpppppppSSSSWWWWKKWWAK.......",
    ".KCWCCppppSSSSSWWWWKKWKWWAK......",
    ".KCWAAASSSSSSSSWWWWKKKKWWWWKKKK..",
    "KCCCWAAAAASSSSWWWWWKHHKWWWWWppPK.",
    "KCCCCCSSSSSSSWWWWWWWKKWWWWWppppPK",
    "KACCCCCCCCAAWWWWWWWWWWWWWWWpppPHK",
    ".KACCCCCCAAAWWWWWWWWWWWBWWAPPPPHK",
    ".KAAACCCCAAAAWWWWWWAAASABBAAHHHK.",
    ".KSAAAAAAAAAAAAAAAAAAAASAABBKKK..",
    "..KSSAAAAAWWWCAAAAAAAAASAAKKBBK..",
    "...KSSSAAWWWWCCAAAAAAKKKSK..KK...",
    "....KKBAACCCCCASBKKKK..KSK.......",
    "......KKKACCAASBK.......K........",
    ".........KSSSBBK.................",
    "..........KKKKK.................."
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
    const k=(t+45)%72;
    paint(dresser);
    for(let i=0;i<3;i++){
      const age=k-16*i;
      const hold=i===2?31:12;
      const slide=Math.max(0,Math.min(1,age/5,(hold-age)/5));
      paint(drawer,Math.round(3*slide),i*12+Math.round(6*slide)-1);
    }
    if(k>=36&&k<61){
      const peek=Math.min(1,(k-36)/6,(61-k)/5);
      const dx=Math.round(-15*(1-peek)),dy=Math.round(6*(1-peek));
      each(mouse,(x,y,c)=>{
        if(y+dy<44||peek===1)dot(x+dx-1,y+dy,c);
      });
    }
    return canvas;
  };
})();
return drawers_iso;
},
function(){
const osmanthus_iso = (() => {
  // 金木犀の香り　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", h: "#512531", o: "#f7881c",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    F: "#fff2ce", J: "#aa5128"
  };
  const branch = { x: -1, y: -2, rows: [
    ".....................K...........................................",
    "....................KVK..........................................",
    "...................KVUVK.........................................",
    "...................KVLVVKK.................................KK....",
    "...................KVULVVVK.........................KKKKKKKVVK...",
    "...................KVULNNNVK.....................KKKVVVVVVVULVK..",
    "...................KVULUNNNVK...................KVVVNNNNUUULVVK..",
    "..................KVNUULNNNNVK..............KKKKVNNNNNUUULLVVK...",
    "..................KVNUULNNNNVK............KKVVVVNNNNUUUULUNNVK...",
    "..................KVNUULUNNNNVK..........KVVVVNNUUUNUUULUNNNVK...",
    "..................KVNUUULNNNNNVK........KVVVVNUUUUUNULLUNNNVK....",
    "..................KVNNNNLNNNNNVK.......KVVVUUUNUUUUNLUUNNNNVK....",
    "..................KVNUUUNUNNNNNVK......KVVNUUUNUUUUNUNNNNNNVK....",
    "..................KVNUUUULNNNNNVVK....KVVNUUUUUNULLUNNNNNNVK.....",
    ".................KVVNUUUULUNNNNVVVK...KVNNUUUUUNLUUNNNNNNNVK.....",
    ".................KVVNUNUULUNNNNNVVK..KVNNNUUUUUNUUNNNNNNNVK......",
    "..K..............KVVUUUNNNLNNNNNVVK..KVNUUNUUULNUNNNNNNNVK.......",
    ".KVK.............KVVUUUUUUNUNNNNVVK.KVNNUUNUULUUNNNNNNNNVK.......",
    "KVLVKKK..........KVVUUUUUULUNNNNNVKKVNNUUUNULUUNNNNNNNNVK........",
    "KVULVVVKK........KVVVUUUUUULNNNNNVKKVNNUUUNLUNNNNNNNNNVVK........",
    "KVULNNNVVK........KVVVUUUUULNNNNNVKVNNUUUUNUNNNNNNNNNVVK.........",
    "KVUULNNNNVK........KVVNNNNULNNNNNVKVNUUULLUNNNNNNNNVVVVK.........",
    "KVNULNNNNNVK........KVNUUUNNUNNNNVKVNUULUUNNNNNNNNVVVVK..........",
    "KVNUULNNNNNVK........KVNUUUULNNNNVVNUULUNNNNNVVNNVVVVKK..........",
    "KVNUULUNNNNNVK.......KVNNUUULNNNNVVNULUNNNNNVVVVVVVVVVVKKK.......",
    "KVNUUULNNNNNNVK.......KVNNUULNNNNVVULUNNNNNVVVVVVVNNNNNVVVKK.....",
    "KVNUUUULNNNNNVVK.......KVNUUULNNNVVLNNNNNNVVVUUUUNNNNNNNNNVVKKK..",
    ".KVNNNNNNNNNNNVVK......KVNNUULNNNVLVVVVVVVNNUUUUNUUUUNUUUUNNVVVK.",
    ".KVNUUUULNNNNNNVVK......KVNNULNNVJVVHhhVNNNUUUUUNUUUUNUUUUUULLLVK",
    ".KVNUUUULUNNNNNVVVK......KVNNLNNVJHHhVVNNUUNUUUUNUUUUNULLLLLUVVK.",
    ".KVVUUUUULNNNNNNVVK.......KVVULVJHHhVNNNUUNUUUUUNULLNLLUUNNNNVK..",
    ".KVVUUUUUULNNNNNVVK.......KhOVLVHHhVNNNUUUNUUULNLLUUNUNNNNNNVK...",
    ".KVVUUNNNNNUNNNNNVK.......KOOOVHHhVNNUUUUUNLLLUNUUNNNNNNNNNNVK...",
    ".KVVUUUUUUULNNNNNVK......KOOOJJHHhVNUUUULLNUUUUNNNNNNNNNNNNVK....",
    ".KVVVUUUUUULNNNNNVK.....KOOOJJHHhVNUULLLUNUNNNNNNNNNNNNNNNVK.....",
    ".KVVVUUUUUUULNNNNNVK...KOOOJJHHhVULLLUUNNNNNNNNNNNNNNNNNVVK......",
    "..KVVVUUUUUULNNNNNVK..KOOOJJHHhVLLUNNNNNNNNNNNNNNNNNNNNVKK.......",
    "...KVVVUNNNNNLNNNNVK.KOOOJJHHhhKVVVNNNNNNNNNNNNNNNNNNVVK.........",
    "....KVVVUUUUULNNNNNVKOOOJJHHhhK.KKKVVNNNNNNNNNNNNNVVVKK..........",
    ".....KKVNNUUUULNNNNVhOOOJHHhhK.....KKVVVNNNNNVVVVVVVK............",
    ".......KVNNUUULNNNNVOOOJHHhhK........KKKVVVVVVVVVVVK.............",
    "........KVNNUUULNNNVOOJJHHhK............KKKKKKKKVVK..............",
    ".........KVNNUULNNNVOJJHHhhK....................KK...............",
    "..........KVNNUULNVOJJHHhhKK........KK...........................",
    "...........KVVNULNVJJHHhhVVVKKKKKKKKVVK..........................",
    "............KKVVULVJHVVVVNNNVVVVVVVVVVVK.........................",
    "............KOOOVVVVVNNNNNNNNNNNNNVVVVVVK........................",
    "...........KOOOVLLUUUUUUUUUUUUUUUUUUUNVVVKK......................",
    "..........KOOOJJVVLLLLUUUUUUUUUNUUUUUUNNVVVKK....................",
    ".........KOOOJJHHVVNNNLLLLUUUNNUUUUUUUUUNNNVVK...................",
    "........KOOOJJHHhhVNNNNNNULLNUUUUUUUUUUNUNNNNVKK.................",
    "......KKOOOJJHHhhhKVNNNNNNNNULLLLUUUUUNUUUUNNNVVK................",
    ".....KOOOOJJHHhhKK.KVNNNNNNNNNNNULLLNNUUUUUUNNNNVK...............",
    "....KOOOOJJHHhhK....KVNNNNNNNNNNNNNNULLUUUUUNNNNNVK..............",
    "...KOOOOJJHHhhK......KVNNNNNNNNNNNNNNUULLLNNUUUNNNVK.............",
    "..KOOOJJJHHhhK........KVVNNNNNNNNNNNNNNNUNLLLUUUNNNVK............",
    ".KOOOJJHHHhhK..........KKVNNNNNNNNNNNNNNNNNUULLUUUNNVK...........",
    "KhJOJJHHhhhK.............KVVNNNNNNNNNNNNNNNNNNULLLUNVK...........",
    "KhJJJHHhhhK...............KKVVVNNNNNNNNNNNNNNNNNNULLLVK..........",
    "KhhHHHhhKK..................KVVVVNNNNNNNNNNNNNNNNNNVULVK.........",
    ".KhhhhhK.....................KVVVVVVVNNNNNNNNNNNNNVVVVK..........",
    "..KhhhK.......................KVVVVVVVVVVVVNNNVVVVKKKK...........",
    "...KKK.........................KVVKKKKKKKKKVVVKKKK...............",
    "................................KK.........KKK..................."
  ] };
  const buds = { x: 13, y: 13, rows: [
    ".......................KKK.........",
    ".....................KKoooKK.......",
    "....................KoGGGooOK......",
    ".............KKK....KGGGYooOK......",
    "...........KKoooKK.KoGYYGooOJK.....",
    "..........KoGGGooOKKooooooOOHK.....",
    "..........KGGGYooOKKOooooOOJHK.....",
    ".........KoGYYGooOJKKOOOOOJHK......",
    ".........KooooooOOHKKJJJJJHHK......",
    ".........KOooooOOJHK.KKHHHKK.......",
    "..........KOOOOOJHK....KKK..KKK....",
    "....KKK...KJJJJJHHK.......KKoooKK..",
    "..KKoooKK..KKHHHKK.......KoGGGooOK.",
    ".KoGGGooOK...KKK.........KGGGYooOK.",
    ".KGGGYooOK..............KoGYYGooOJK",
    "KoGYYGooOJK....KKK......KooooooOOHK",
    "KooooooOOHK..KKoooKK....KOooooOOJHK",
    "KOooooOOJHK.KoGGGooOK....KOOOOOJHK.",
    ".KOOOOOJHK..KGGGYooOK....KJJJJJHHK.",
    ".KJJJJJHHK.KoGYYGooOJK....KKHHHKK..",
    "..KKHHHKK..KooooooOOHK......KKK....",
    "....KKK....KOooooOOJHK.............",
    "............KOOOOOJHKKKK...........",
    "............KJJJJJHHKoooKK.........",
    ".............KKHHHKoGGGooOK........",
    "....KKK........KKKKGGGYooOK........",
    "..KKoooKK........KoGYYGooOJK.......",
    ".KoGGGooOK.......KooooooOOHK.......",
    ".KGGGYooOK.......KOooooOOJHK.......",
    "KoGYYGooOJK.......KOOOOOJHK........",
    "KooooooOOHK.......KJJJJJHHK........",
    "KOooooOOJHK........KKHHHKK.........",
    ".KOOOOOJHK...........KKK...........",
    ".KJJJJJHHK.........................",
    "..KKHHHKK..........................",
    "....KKK............................"
  ] };
  const gold = { x: -9, y: -9, rows: [
    "........HHH........",
    ".......HGooH.......",
    "......HGGGoOH......",
    ".....HoGGGoOJH.....",
    ".....HoooooOJH.....",
    "...HHHOooOOJHHHH...",
    "..HGooHOOJJHHGooH..",
    ".HGGGoOHFFYHGGGoOH.",
    "HoGGGoOFFFYYGGGoOJH",
    "HoooooOFFFYYooooOJH",
    "HOooOOJYYYYOooOOJHH",
    ".HOOJJHHYOOHOOJJHH.",
    "..HHHHHGGGoOHHHHH..",
    "...HHHoGGGoOJHHH...",
    ".....HoooooOJH.....",
    ".....HOooOOJHH.....",
    "......HOOJJHH......",
    ".......HHHHH.......",
    "........HHH........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const k=(t+36)%72;
    paint(branch);
    paint(buds);
    const places=[[37,18],[27,21],[42,28],[18,29],[29,33],[35,40],[18,43]];
    places.forEach(([x,y],i)=>{
      const age=k-4*i;
      if(age>1&&k<69-i*2)turn(gold,0,0,i*.39*180/Math.PI,x,y);
    });
    for(let i=0;i<2;i++){
      const u=k-25-i*8;
      if(u<0||u>28)continue;
      const x=Math.round(19+16*i+4*Math.sin(.26*u));
      star(x,29-u,2,"Y");
      if(u>=6)disc("G",x-3,34-u,1);
    }
    return canvas;
  };
})();
return osmanthus_iso;
},
function(){
const stapler_iso = (() => {
  // ホチキスで綴じる　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", p: "#ff635d"
  };
  const base = { x: -1, y: 12, rows: [
    ".........KK...........................................",
    ".......KKDDKKKK.......................................",
    "......KDDDDDDDDKKKK...................................",
    "....KKDDDDDDDDDDDDDKK.................................",
    "..KKDDDDDDDDDDDDDDDDDK................................",
    ".KDDDDDDDDDDDDDDDDDDDK................................",
    "KDDDDDDDDDDDDDDDDDDDDK................................",
    "KDBBDDCCCCADDDDDDDDDDK................................",
    "KDBBBCCCCCAADDDDDDDDDK................................",
    "KDBBCCCCCCAASDDDDDDDDK................................",
    "KDBBCCCCCCAASDDDDDDDDK................................",
    "KDBBCCCCCAAASDDDDDDDDKK...............................",
    "KDBBACCCAAASSDDDDDDDcccKKK............................",
    "KDBBAAAAAAASBDDDDDDDcccccaKK..........................",
    "KDBBAAAAAASSBDDDDDDDccccccccKKK.......................",
    "KDBBSAAASSSBBDDDDDDDccccccccccaKK.....................",
    "KDBBBSSSSSBBBDDDDDDDcccccccccccccKKK..................",
    "KDBBBBBBBBBBBDDDDDDDccccccccccccccccKKK...............",
    "KaDDBBBBBBBBBDDDDDDDccccccccccccAAAAccaKK.............",
    "KabbDDBBBBBBBDDDDDDccccccccAAAAAAAAAAAcccKKK..........",
    "KabbbbDDDBBBBDDDDcccccccAAAAAAAAAAAAAAAAcccaKK........",
    "KaaabbbbDDDBBDDDcccccccccAAAAAAWWAAAAAAAAAAcccKKK.....",
    ".KKaaaabbbDDDDDbbbcccccccccAAAAAAWWWAAAAAAAAAccccKK...",
    "...KKaaaabbbDbbbbbbbbccccccccAAAAAAAWWAAAAAAAAAccccKK.",
    ".....KKKaaaabbbbbbbbbbbbcccccccAAAAAAAWWWAAAWAAAAccccK",
    "........KKKaaaabbbbbbbbbbbcccccccAAAAAAAAWWWAAAAccccaK",
    "...........KKaaaabbbbbbbbbbbbccccccAAAAAAAAAAAccccaaaK",
    ".............KKKaaaabbbbbbbbbbbccccccAAAAAAAccccaaaaaK",
    "................KKaaaaabbbbbbbbbbbcccccAAAccccaaaaaaaK",
    "..................KKKaaaaabbbbbbbbbbbcccccccaaaaaaaaaK",
    ".....................KKKaaaabbbbbbbbbbbcccaaaaaaaaaaaK",
    "........................KKaaaaabbbbbbbbbbaaaaaaaaaaaK.",
    "..........................KKKaaaaabbbbbbbaaaaaaaaaKK..",
    ".............................KKaaaaabbbbbaaaaaaaKK....",
    "...............................KKKaaaaabbaaaaaKK......",
    "..................................KKKaaaaaaaKK........",
    ".....................................KKaaaKK..........",
    ".......................................KKK............"
  ] };
  const paper = { x: 21, y: 24, rows: [
    ".......................BBB................",
    ".....................BBSSSBB..............",
    "..................BBBSSWWWSSBBB...........",
    "................BBSSWWWWWWWWWSSBBB........",
    ".............BBBSSWWWWWWWWWWWWWWSSBB......",
    "..........BBBSSWWWWWWWWWWWWWWWWWWWWSBBB...",
    "........BBSSWWWWWWWWWWWWWWWWWWWWWWWWWWSBB.",
    ".....BBBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "...BBSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BBSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    "BSSSWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BCSSSWWCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BCCCSSSWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BCCCCCCSSSWWCCCWWWWWWWWWWWWWWWWWWWWWWWWSB",
    ".BBBCCCCCCSSSWWWCCWWWWWWWWWWWWWWWWWWWWWWSB",
    "..BBBBBCCCCCSSSWWWCCCWWWWWWWWWWWWWWWWWCWSB",
    "....BBBBBCCCCCCSSSWWWCCCWWWWWWWWWWWWCCWWSB",
    "......BBBBBBCCCCCSSSWWWWCCWWWWWWWWCCWWWSSB",
    ".........BBBBBBCCCCCSSWWWWCCCWWWCCWWWSSSBB",
    "............BBBBBBCCCCSSSWWWWCCCWWWSSSCCBB",
    "..............BBBBBBBCCCSSSWWWWWWSSSCCCCBB",
    ".................BBBBBBCCCCSSWWSSSCCCCBBBB",
    "....................BBBBBBCCCSSSCCCBBBBBB.",
    "......................BBBBBBBCCCBBBBBBB...",
    ".........................BBBBBBBBBBBB.....",
    "............................BBBBBBB.......",
    "..............................BBB........."
  ] };
  const arm = { x: -2, y: 6, rows: [
    ".................KKKK....................................",
    "...........KKKKKKMMMMKKK.................................",
    "........KKKMMMMMMMMMMMMMKKK..............................",
    ".......KMMMMMMMMRRRRRMMMMMMKKK...........................",
    "......KMMMMRRRRRPPPPPPRRMMMMMMKKK........................",
    ".....KMMMMRPPPPPPPPPPPPPPRRMMMMMMKKKK....................",
    "....KMMMMRPPPPPPPWWWWWPPPPPPRRMMMMMMMKKK.................",
    "...KMMMRRPPPPWWWWPPPPPWWWPPPPPPRRMMMMMMMKKK..............",
    "...KMMRRPPPWWPPPPPPPPPPPPWWPPPPPPPRRMMMMMMMKKK...........",
    "..KMMRRPPWWPPPPPPPPPPPPPPPPPPPPPPPPPPRRMMMMMMMKKK........",
    ".KMMRRPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPRRMMMMMMMKK......",
    "KMMEERRRRRRRRRRRRRRRRPPPPPPPPPPPPPPPPPPPPPPRRMMMMMMK.....",
    ".KMMEERCCCASRRRRRRRRRRRRRRRRRRRRRPPPPPPPPPPPPPRRMMMMK....",
    "..KMEECCCCAASRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRPPPPPRRMMMK...",
    "..KMMECCCCAASRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK..",
    "...KMACCCCAASDpRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK.",
    "....KAAAAAASBDEppppRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRMMMK",
    "....KSAAAASSBDEEEEEpppRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMK",
    "....KBSSSSSBDMMMMEEEEEpppERRRRRRRRRRRRRRRRRRRRRRRRREEMMMK",
    "....KBBSSBBDDMMMMMMMEEEEEppppERRRRRRRRRRRRRRRRRRREEEEMMMK",
    ".....KKDBDDDAAAAMMMMMMMEEEEEEpppEERRRRRRRRRRRRRREEEEEMMMK",
    ".......KKBBAAAAAAAAMMMMMMMMEEEEEpppEEERRRRRRRRREEEEEEMMMK",
    ".........KKKBBAAAAAAAAMMMMMMMMEEEEEppppEEERRREEEEEEEEMMMK",
    "............KKKBBAAAAAAAAMMMMMMMMEEEEEEpppEEEEEEEEEEMMMMK",
    "...............KKBBBAAAAAAAAMMMMMMMMEEEEEEppEEEEEEMMMMMK.",
    ".................KKKBBBAAAAAAAAMMMMMMMMMEEEEEEEEMMMMMMK..",
    "....................KKKBBBAAAAAAAAMMMMMMMMMEEEMMMMMMKK...",
    ".......................KKBBBBAAAAAAAAMMMMMMMMMMMMMSBK....",
    ".........................KKKBBBBAAAAAAAAMMMMMMMMSSSBK....",
    "............................KKKBBBBAAAAAAASMMMSSSSSBK....",
    "...............................KKBBBBBAAAASSSSSSSBKK.....",
    ".................................KKKBBBBBASSSSSBKK.......",
    "....................................KKKBBBSSBBKK.........",
    ".......................................KKBBBKK...........",
    ".........................................KKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 15, 1, 1);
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
    const t = frame % 54;
    const k=(t+24)%54;
    const press=Math.max(0,Math.min(1,(k-15)/6,(31-k)/7));
    const dx=Math.round(Math.max(0,13-k,k-38)*2.6);
    paint(base);
    if(k>3&&k<50){
      each(paper,(x,y,c)=>{if(x+dx<=61)dot(x+dx,y,x+dx===61?"B":c);});
      if(k>21&&dx<17){
        line("D",37+dx,37,43+dx,39,2);
        line("S",38+dx,38,44+dx,40);
        line("W",37+dx,36,42+dx,38);
      }
    }
    turn(arm,8,23,(-.45+.5*press)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return stapler_iso;
},
function(){
const fishingnet_iso = (() => {
  // 捕獲成功　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", I: "#ffdf9e", n: "#bcf4ff"
  };
  const net = { x: 1, y: 25, rows: [
    ".........................KKK...",
    "........................KIOOK..",
    ".......................KIIIOOK.",
    "......................KIIIGOOHK",
    ".....................KOOOGGOOHK",
    "....................KYYYOOOOHHK",
    "...................KYYYYGOOHHK.",
    "..................KYYYYYGOOHK..",
    ".................KGYYYYGGOOHK..",
    ".................KYYYYGGOOHK...",
    "................KYYYYYGOOHHK...",
    "...............KGYYYYGGOOHK....",
    "..............KHGYYYGGOOHK.....",
    "..............KHGGGGGOOHHK.....",
    ".............KIIHGGGOOHHK......",
    "............KIIIHHOOOHHK.......",
    "...........KIIIGGHHHHHK........",
    "..........KIIIGGOOHHKK.........",
    ".........KIIIGGOOHHK...........",
    "........KHIIIGOOHHK............",
    "........KIIIGOOHHK.............",
    ".......KIIIGGOOHK..............",
    "......KIIIGGOOHHK..............",
    "....KKOIIGGOOHHK...............",
    "...KGGGOOGOOHHK................",
    "..KGGGGGOHOHHK.................",
    ".KGGGGGGOOHHK..................",
    "KGGGGGGGOHHK...................",
    "KGGGGGGOOHHK...................",
    "KGGGGGOOHHK....................",
    "KHGGGOOHHK.....................",
    "KHHHOHHHK......................",
    ".KHHHHHK.......................",
    "..KHHHK........................",
    "...KKK........................."
  ] };
  const mesh = { x: 14, y: 11, rows: [
    ".....................S.C.................",
    "................C.....C.....C............",
    "...............C.S...C.S...C.S...........",
    "............S.C...S.C...S.C...S.C........",
    ".............C.....C.....C.....C.........",
    "........S...C.S...C.S...C.S...C.S...C....",
    ".........S.C...S.C...S.C...S.C...S.C.....",
    "..........C.....C.....C.....C.....C......",
    ".....S...C.S...C.S...C.S...C.S...C.S.....",
    "......S.C...S.C...S.C...S.C...S.C...S.C..",
    ".......C.....C.....C.....C.....C.....C...",
    "..S...C.S...C.S...C.S...C.S...C.S...C.S..",
    "...S.C...S.C...S.C...S.C...S.C...S.C...S.",
    "....C.....C.....C.....C.....C.....C.....S",
    "...C.S...C.S...C.S...C.S...C.S...C.S...CS",
    "..C...S.C...S.C...S.C...S.C...S.C...S.C.S",
    ".C.....C.....C.....C.....C.....C.....C.S.",
    "C.S...C.S...C.S...C.S...C.S...C.S...C.SS.",
    "S..S.C...S.C...S.C...S.C...S.C...S.C...S.",
    "S...C.....C.....C.....C.....C.....C....S.",
    ".S.C.S...C.S...C.S...C.S...C.S...C.S..S..",
    ".SC...S.C...S.C...S.C...S.C...S.C...S.S..",
    ".CS....C.....C.....C.....C.....C.....CS..",
    "..S...C.S...C.S...C.S...C.S...C.S...CS...",
    "...S.C...S.C...S.C...S.C...S.C...S.CS....",
    "...SC.....C.....C.....C.....C.....CS.....",
    "...CSS...C.S...C.S...C.S...C.S...CS......",
    ".....SS.C...S.C...S.C...S.C...S.CS.......",
    "......SC.....C.....C.....C.....CS........",
    ".......SS...C.S...C.S...C.S...CS.........",
    "........SS.C...S.C...S.C...S.SS..........",
    ".........SSS....C.....C..SSSS............",
    "............SSSS.S...SSSS................",
    "................SSSSS...................."
  ] };
  const rim = { x: 13, y: 4, rows: [
    "....................KKKKKKKKKK...............",
    "................KKKKddddddddddKKKK...........",
    "..............KKddddddddddddddddddKK.........",
    "............KKdddddnndddddddddddddddK........",
    "..........KKdddddnndbbbbbbbbbbdddddddKK......",
    ".........KdddddnnbbbbbbbbbbbbbbbbddddddK.....",
    "........KddddnnbbbbbKKKKKKKKKKbbbbbdddddK....",
    ".......KdddnnbbbbKKK..........KKKbbbddddK....",
    "......KdddnbbbKKK................KKbbbdddK...",
    ".....KddnnbbbK.....................KbbddddK..",
    "....KddndbbKK.......................KbbdddK..",
    "...KddndbbK..........................KbbddcK.",
    "...KddnbbK...........................KbbdddK.",
    "..KddnbbK.............................KbdddK.",
    "..KdndbK..............................KbbddK.",
    ".KcdnbbK..............................KbbddbK",
    ".KdndbK...............................KbbddbK",
    ".KdddbK...............................KbddcbK",
    ".KddbbK...............................KbddcK.",
    "KbddbbK...............................KbddcK.",
    "KbddbbK...............................KddcbK.",
    "KbcddbK..............................KbddcbK.",
    ".KcddbK..............................KddcbK..",
    ".KcddbK.............................KddccbK..",
    ".KbcddbK...........................KddccbK...",
    ".KbccddK..........................KddccbbK...",
    "..KbcddbK.......................KKddccbbK....",
    "...KbcdddK.....................KbddccbbK.....",
    "...KbbccddKK...............KKKKddcccbbK......",
    "....KbbccdddKKKK.......KKKKnnndcccbbbK.......",
    ".....KbbcccdnnnnKKKKKKKnnnnddccccbbKK........",
    "......KbbbcccccdnnnnnnnddcccccbbbbK..........",
    ".......KKbbbccccccccccccccccbbbbKK...........",
    ".........KKbbbbbbbccccbbbbbbbbKK.............",
    "...........KKKbbbbbbbbbbbbbKKK...............",
    "..............KKKKKKKKKKKKK.................."
  ] };
  const small = { x: 32, y: 5, rows: [
    "........K......",
    ".....KKKHKK....",
    "....KHHGGGHK...",
    "...KHGGGGGGHK..",
    "..KHGGGGGGGGHK.",
    "..KGGYYYYGGGGK.",
    ".KHGGYYYYGGGGHK",
    ".KGGYYYYYGGGGHK",
    ".KGGYYYYYGGGGHK",
    "KHGGYYYYYGGGGHK",
    "KHGGYYYYYGGGGHK",
    "KHGGYYYYYGGGGHK",
    "KHGGYYYYGGGGGK.",
    "KHGGYYYYGGGGGK.",
    "KHGGGGGGGGGGHK.",
    ".KGGGGGGGGGGK..",
    ".KHGGGGGGGGHK..",
    "..KHGGGGGGHK...",
    "...KHGGGHHK....",
    "....KKHKKK.....",
    "......K........"
  ] };
  const wing = { x: 17, y: 6, rows: [
    "...KKKKKKKK..........",
    "..KHHGGGHHHK.........",
    ".KHHGGGGGGHHKK.......",
    "KHHGGGGGGGGGHHK......",
    "KHOGGGGGGGGGGHHK.....",
    "KHGGYYGGGGGGGGHHK....",
    "KHGGGGYYGGGGGGGHHK...",
    "KHOGGGGGYYGGGGGGHK...",
    "KHOGGGGGGGYGGGGGOHK..",
    "KHOGGGGGGGGYGGGGGHHK.",
    "KHOOGGGGGGGGYGGGGOHK.",
    "KHHOGGGGGGGGGYGGGGHHK",
    ".KHOOGGGGGGGGGGGGGOHK",
    ".KHHOGGGGGGGGGGGGGOHK",
    "..KHOOGGGGGGGGGGGGGHK",
    "...KHOOGGGGGGGGGGGGHK",
    "...KHHOHGGGGGGGGGGOHK",
    "....KHGGGGGGGGGGGGGHK",
    "....KGGGYYYYYYYGGGGHK",
    "...KHGGYGGGGGGGGGGGHK",
    "...KGGYGGGGGGGGGGGGHK",
    "..KHGGGGGGGGGGGGGGHHK",
    "..KHGGGGGGGGGGGGGGHK.",
    "..KHGGGGGGGGGGGGGHHK.",
    "...KHGGGGGGGGGGHHHK..",
    "...KHHHGGGGGGHHHHK...",
    "....KHHHHHHHHHHHK....",
    ".....KKHHHHHHKKK.....",
    ".......KKKKKK........"
  ] };
  const insect = { x: 29, y: 11, rows: [
    "...........K..........",
    "..........KKK.........",
    "...........KKK.....KK.",
    "............KKK...KKKK",
    "............KKKKKKKKK.",
    "...........KSKSSBKK...",
    "..........KSSKSSKBK...",
    "..........KSSSSWWBK...",
    ".........KKSSSSWWDK...",
    "........KDDBSBBBBDK...",
    ".......KDDDBBBBBDDK...",
    "......KDDDDDDDDDDK....",
    "....KKDDDDDDDDKKK.....",
    "...KDDDDDDDDDK........",
    "..KDDDDDDDDKK.........",
    ".KDDDDDDDDK...........",
    "KDDDDDDDDK............",
    "KDDDDDDDK.............",
    "KDDDDDKK..............",
    ".KDDDK................",
    "..KKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 13, 1, 1);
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
    const t = frame % 54;
    const k=(t+29)%54;
    const caught=Math.max(0,Math.min(1,(k-7)/12,(50-k)/10));
    const flap=Math.sin(k*Math.PI/3);
    const dy=-Math.round(4*(1-caught)+flap);
    const x=Math.round(3*Math.sin(k*Math.PI/9));
    for(const part of [net,mesh,rim]){
      turn(part,7,49,.28*(1-caught)*180/Math.PI,-Math.round(4*(1-caught)),0,part!==mesh);
    }
    turn(small,36,22,-.37*flap*180/Math.PI,x,dy,true);
    turn(wing,36,22,.36*(flap+1)*180/Math.PI,x,dy,true);
    paint(insect,x,dy);
    if(k>=19&&k<37){
      star(48,7,3,"G");
      star(20,27,2,"Y");
    }
    return canvas;
  };
})();
return fishingnet_iso;
},
function(){
const lockscreen_iso = (() => {
  // 画面の向きを固定　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const phone = { x: 7, y: -3, rows: [
    "............................KKKKKKK..",
    "........................KKKKqqqqqqqK.",
    "....................KKKKAAAAqqqqqqqK.",
    "...............KKKKKAAAAqqqqqqqqqqqqK",
    "...........KKKKAAAAAqqqqqqqqBBBBqqqqK",
    ".......KKKKAAAAqqqqqqqqqBBBBBBBBqDqqK",
    ".....KKqqAAqqqqqqqqqSSSBBBBBDDDDDDqqK",
    "....KDqAAqqqqqqBSSSSBBBBDDDDDDDDDDqqK",
    "...KDqAqqqqBBBBBBBBBDDDDDDDDaaaaDDqqK",
    "..KDDqqBBBBBBBBDDDDDDDDDaaaadddaDDqqK",
    ".KDDqqqBBBBDDDDDDDDDaaaanddddddaDDqqK",
    ".KDDqqDDDDDDDDDaaaaannnndddddddaDDqqK",
    "KDDDqDDDDDDaaaannnnnnnnnWddddddaDDqqK",
    "KDDDqDDaaaannnnnnnnnnnndWWdddddaDDqqK",
    "KDDDqDDannnnnnnnnnnnnndWWddddddaDDqqK",
    "KDDDqDDannnnnnnnnnnnndWWdddddddaDDqqK",
    "KDDDqDDannnnnnnnnnnndWWWddddddcaDDqqK",
    "KDDDqDDannnnnnnnnnndWWWddndddccaDDqqK",
    "KDDDqDDannnnnnnnnnddWWddndddcccaDDqqK",
    "KDDDqDDannnnnnnnnddWWddddddccccaDDqqK",
    "KDDDqDDannnnnnnnddWWdddnddcccccaDDqqK",
    "KDDDqDDannnnnnnddWWWddnddccccccaDDqqK",
    "KDDDqDDannnnnnndWWWddnddcccccccaDDqqK",
    "KDDDqDDannnnnndWWWddndddcccccccaDDqqK",
    "KDDDqDDannnnnddWWddddddccccccccaDDqqK",
    "KDDDqDDannndddWWdddndccccccccccaDDqqK",
    "KDDDqDDannnddWWdddndccccccccccbaDDqqK",
    "KDDDqDDannddWWWddnddccccccccbbbaDDqqK",
    "KDDDqDDanddWWWddnddcccccccccbbbaDDqqK",
    "KDDDqDDadddWWddnddcccccccccbbbbaDDqqK",
    "KDDDqDDaddWWddddccccccccccbbbbbaDDqqK",
    "KDDDqDDadWWdddncccccccccbbbbbbbaDDqqK",
    "KDDDqDDaWWWddndcccccccccbbbbbbbaDDqqK",
    "KDDDqDDadWddddcccccccccbbbbbbbbaDDqqK",
    "KDDDqDDadddddcccccccccbbbbbbbbbaDDqqK",
    "KDDDqDDaddddccccccccbbbbbbbbbbbaDDqqK",
    "KDDDqDDadddcccccccccbbbbbbbbbbbaDDqqK",
    "KDDDqDDaddcccccccccbbbbbbbbbbbbaDDqqK",
    "KDDDqDDadccccccccbbbbbbbbbbbbbbaDDqqK",
    "KDDDqDDaccccccccbbbbbbbbbbbbbbbaDDqqK",
    "KDDDqDDacccccccbbbbbbbbbbbbbaaaaDDqqK",
    "KDDDqDDacccccccbbbbbbbbbaaaaDDDDDDqqK",
    "KDDDqDDacccccbbbbbbbaaaaDDDDDDDDDDqqK",
    "KDDDqDDaccccbbbaaaaaDDDDDDDDDDDDDqqqK",
    "KDDDqDDacccaaaaDDDDDDDDDDDDDBBBBqqqqK",
    "KDDDqDDaaaaDDDDDDDDDAADDBBBBBBBBqqqK.",
    "KDDDqDDDDDDDDDDDDDAAAABBBBBBqqqqqqqK.",
    "KDDDqDDDDDDDDDDBBBAABBBBqqqqqqqqqDK..",
    "KDDDqDDDDDDBBBBBBBBBqqqqqqqqqqqqqK...",
    "KDDDqDqBBBBBBBBqqqqqqqqqqqqqDDDDK....",
    "KDDDqqqBBBBqqqqqqqqqqqqqDDDDDDKK.....",
    "KDDDqqqqqqqqqqqqqqqqDDDDDKKKKK.......",
    "KDDDDqqqqqqqqqqDDDDDDKKKK............",
    "KDDDDqDqqqqDDDDDDKKKK................",
    ".KDDDDDDDDDDKKKKK....................",
    ".KDKDDDDKKKK.........................",
    "..K.KKKK............................."
  ] };
  const arrow = { x: 17, y: 18, rows: [
    "....................YYYYYYYYYYG...............",
    ".................YYYYYYYYYYYYYYYYG............",
    "...............YYYYGGGGGGGGGYYYYYYYYG.........",
    ".............YYYGGGGGGGGGGGGGGGYYYYYYG........",
    "............YYGGGGGGOOOOOOOOGGGGGYYYYYG.......",
    "...........YGGGGGOOOHH.......OOGGGGYYYYG......",
    "..........YGGGGOOHH.............OGGGYYYYG.....",
    ".........YGGGOOHH.................OGGYYYYG....",
    "........YGGGOHH.....................GGYYYYG...",
    ".......YGGGOHH.......................GGYYYGO..",
    ".......GGGOYYYY.......................GYYYYG..",
    "....YYYYYYYYYYO........................GYYYGO.",
    "YYYYYYYYYYYYYY.........................GYYYGO.",
    ".YYYYYYYYYYYYO..........................YYYYG.",
    "..YYYYYYYYYYO...........................GYYYGO",
    "...YYYYYYYYYO...........................GYYYGO",
    "....YYYYYYYOO............................YYYGO",
    ".....OYYYYOO.............................YYYGO",
    ".....OOYYYOO.............................YYYGO",
    "......OOYOO..............................YYYGO",
    ".......OOOO..............................YYGGO",
    "........OO..............................YYYGOO",
    ".........O..............................YYYGOH",
    "........................................YYGGO.",
    ".......................................YYYGOO.",
    ".......................................YYGGOH.",
    "......................................YYGGOO..",
    ".....................................YYGGOOH..",
    "....................................YYGGOOH...",
    "..................................YYGGGOOH....",
    "................................YYGGGOOOH.....",
    ".............................YYGGGGOOOOH......",
    ".....................YYGGGGGGGGGOOOOOOH.......",
    "....................YYYGOOOOOOOOOOOHHH........",
    "....................GYGGOOOOOOOOHHHHH.........",
    "....................GGGOHHHHHHHHHH............",
    ".....................OHHHHHHHHH..............."
  ] };
  const lock = { x: 29, y: 23, rows: [
    "...........KKKKK..........",
    "........KKKSSSSSK.........",
    ".......KSSSAAASSSKK.......",
    "......KSAAASSSASSSSK......",
    "......KASSSSSBSAASSSK.....",
    ".....KSASSBBBBBSSASSK.....",
    "....KSASSSBBKKKBBASSBK....",
    "....KASSSBKK...KBASSBK....",
    "...KBASSBK.....KBASSBK....",
    "...KBASSBK.....KBASYYK....",
    "...KBASSBK.KKKKYYYYYYYKK..",
    "...KBASSBKKYYYYYYYYYYYYYK.",
    "...KBASYYYYYYYYYYYYYYYYYYK",
    ".KKYYYYYYYYYYYYWWYYYYYGGGK",
    "KYYYYYYYYYYYWWWYYGGGGGGGGK",
    "KOYYYYYYWWWWYGGGGGGGGGGGGK",
    "KOOOYYWWGGGGGGGGGGGGGGGGGK",
    "KOOOOGGGGGGGGHHHGGGGGGGGGK",
    "KOOOOGGGGGGGHHHHHGGGGGGGGK",
    "KOOOOGGGGGGHHHHHHHGGGGGGGK",
    "KOOOOGGGGGGHHDDDHHGGGGGGGK",
    "KOOOOGGGGGGHHDDDHHGGGGGGGK",
    "KOOOOGGGGGGGHDDDHGGGGGGGGK",
    "KOOOOGGGGGGGGDDDGGGGGGGGGK",
    "KOOOOGGGGGGGGDDDGGGGGGGGGK",
    "KOOOOGGGGGGGGDDDGGGGGGGGGK",
    "KOOOOGGGGGGGGGGGGGGGGGOOOK",
    "KOOOOGGGGGGGGGGGGOOOOOOKK.",
    "KOOOOGGGGGGGGOOOOOOKKKK...",
    ".KOOOGGGOOOOOOOKKKK.......",
    "..KOOOOOOOOKKKK...........",
    "...KKOOKKKK...............",
    ".....KK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const k=(t+42)%72;
    const progress=Math.max(0,Math.min(1,(k-8)/15,(66-k)/12));
    turn(phone,26,25,45*(1+Math.cos(progress*Math.PI)),0,0,true);
    if(k>=20&&k<54){
      const angle=-.13*Math.max(0,30-k);
      turn(arrow,42,36,angle*180/Math.PI,-6,0,true);
    }
    if(k>=28&&k<52){
      const y=-Math.round(Math.max(0,35-k)*.84);
      paint(lock,-6,y);
      if(k>=36&&k<=42)star(31,40,2,"W");
    }
    return canvas;
  };
})();
return lockscreen_iso;
}
]);
