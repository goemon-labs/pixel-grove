window.pixelBatch("541-iso",[
function(){
const stationmaster_iso = (() => {
  // 出発合図の駅長　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", h: "#512531",
    y: "#9b7d71", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };
  const uniform = { x: -2, y: -4, rows: [
    "................KKKKKKKKK......................",
    "...........KKKKKKKKKKKKKKKKKKK.................",
    "........KKKKKKKKbbbbbbbbbKKKKKKKK..............",
    "......KKKKKcccccccccccccbbbbbbKKKKK............",
    ".....KKKccccccccccccccccccbbbbbbbKKK...........",
    "....KKcccccccccSSSSSSSSSScbbbbbbbbbKK..........",
    "...KKccccccSSSScccccccccccbbbbbbbbbbKK.........",
    "..KKcccccSSccccccccccccccbbbbbbbbbbbbKK........",
    ".KKbcccSScccccccccccccccbbbbbbbbbbbbbaKK.......",
    "KKbbccScccccccccccccccbbbbbbbbbbbbbbbaaKK......",
    "KKbbbbcccccccccccccbbbbbbbbbbbbbbbbbaaaKK......",
    "KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaKK......",
    ".KKbbbbbbbbbbbbbbbbbbbbbbbYYYYGbbbaaaaKK.......",
    ".KKbbbbbbbbbbbbbbbbbbbbbbYYDDDGGaaaaabKKK......",
    ".KKabbbbbbbbbbbbbbbbbbbbbYGDDDGOaaaaqqqKKK.....",
    ".KKaabbbbbbbbbbbbbbbbbbbGYDGDGDOHaaGGqqqqKK....",
    ".KKaaGGbabbbbbbbbbbbbbbaaGGDGDOOaGGqqqqqqqKK...",
    ".KKaabbGGbbaaaaaaaaaaaaaaOGDDDHHqqqqqqqqqqKK...",
    ".KKaabbbbGGGbbbbaaaaaaaaaGOOHHHqqqqqqqqqqqKK...",
    ".KKDabbbbbbbGGGGGGGGqqqqqqqqqqqqqqBBBqqqqKK....",
    ".KKDDbbbbbbbbbbbbqBBBBqqqqqqBBBBBBqqqqqKKK.....",
    "..KKDDabbbbbbbbbbbqqqqBBBBBBqqqqqqqqqKKKK......",
    "...KKDaaabbbbbbbbbbbqqqqqqqqqqqqqqqqKKK........",
    "...KyKKaaaaabbbbbbbbbbbbbbaaaDDqqqKKsK.........",
    "...KyyyKKaaaaaaaaabbbbbaaaDDDDDqKKtHsK.........",
    "...KyyyyyKKKaaaaaaaaaaaaaaDDDKKKtKKssHK........",
    "...KHyyyytttKKKKKKaaaaaKKKKKKtttKKWKsHK........",
    "...KHyyyttttHHHHHHKKKKKKttttttttKKKKsHK........",
    "...KHHyyttttHHHHHHHtKKWWKtttttttKDDKsHK........",
    "...KHHHttttttssHHHttKKWWKttttttttKKssHK........",
    "...KHHHtttttsssHttttKKKKKttttttttsssHHK........",
    "....KHHstttsssHHttttKDDDKttttttssPPPPHK........",
    "....KHHHsssssHHttttttKKKttttttsssPPPPK.........",
    ".....KHHHsssHHHtPPPPPtttttttHHHssHHHHK.........",
    "......KHHHHHHHttPPPPPttttttsHHHsHHHHKaKK.......",
    ".......KhHHHHHsstttttttsssssHHHHHHHKbbaaKK.....",
    "........KhhhhHHsssssssssssssHHHHHHKbbbbbaaKK...",
    "........KKhhhhhhHsssssssssHHHHHHHKbbbbbbbbaaK..",
    "........KaKKhhhhhhHHHHHHHHHHHHHKKbbbbbbbbbbaaK.",
    "........KabaKKKhhhhhhhHHHHHKKKKBBBbbbbbbbbbbaaK",
    "........KabaaaaKKKKKKKKKKKKMWWBBBBbbbbbbbbbbaaK",
    ".......KaabaaaaaaaaaBBBBWMMMWWBBBabbbbbbbbbbaaK",
    ".......KaabaaaaaaaaaaBBBBMMMWBBBaaaabbbbbbbaaaK",
    ".......KaaaaaaaaaaaaaBBBBWWWWBBbaaaaaabbbbaaaaK",
    ".......KabaaaaaaaaaaaaBBBBWWBBBbaaaKaaaaaaaaaK.",
    ".......KabaaaaaaaaaaaabBBBBWBBbbaaaKKKaaaaaaK..",
    ".......KabaaaaaaaaaaaabbBGGBBbbbaaaK..KKKKKK...",
    ".......KabaaaaaaaaaaaaabbGGBbbbbbaaK...........",
    ".......KabaaaaaaaaaaaaabbbBbbbbbbaaK...........",
    "......KaaaaaaaaaaaaaaaabbbbbbbbbbaaKK..........",
    "......KaaaaaaaaaaaaaaaabbbbbbbbbaaaaKK.........",
    "......KaaaaaaaaaaaaaaaabbGGbbbaaaaaaKDK........",
    "......KaaaaaaaaaaaaaaaaabGGbbaaaaaaaKDqK.......",
    ".......KKaaaaaaaaaaaaaaabbbaaaaaaaKKDDqK.......",
    "........KKKKKaaaaaaaaaaabaaaaaaaKKDDDqqK.......",
    "........KaSSSKKKaaaaaaaaaaaaaaKKDDDDqqK........",
    "........KBSSSSSSKKKaaaaaaaaaKKDDDqqqqK.........",
    "........KBBSSSSSBBBKKKKaaaKKqqqqqqqKK..........",
    "........KBBBBBBBBBBDDDqKKK..KKKKKKK............",
    ".........KDBBBBBBDDDDqqK.......................",
    "..........KDDDDDDDqqqqK........................",
    "...........KKqqqqqqqKK.........................",
    ".............KKKKKKK..........................."
  ] };
  const whistle = { x: 4, y: 27, rows: [
    "....................KKKKKKKKK...",
    "...................KKKKKKKKKKK..",
    ".....KKK..........KKSSSSSSSSSKK.",
    "...KKaaaKK......KKCCCAAAABBBSBKK",
    "..KbbbbbaaK...KKWWWWCCASBBBBBBKK",
    ".KbbbbbbbaaKKKbWWWAAWCAABBBBBBKK",
    ".KbbbbbbbbaaGbbWWWWWAAAABBBBBKK.",
    "KabbbbbbbbbGGGCWWWWCCCAABKKKKK..",
    "KabbbbbbbbbbGGCCCCCCCAASBKKKK...",
    "KabbbbbbbbbbbGACCCCCAAASBK......",
    ".KabbbbbbbbbbbGACCAAAASBK.......",
    ".KaabbbbbbbbbbbSAAAASSBBK.......",
    "..KaabbbbbbbbbbbSSSSSBBK........",
    "...KaabbbbbbbbbbbGBBBKK.........",
    "....KaaabbbbbbbaaaGaK...........",
    ".....KaaabbbbbaaaaaK............",
    "......KKaaaaaaaaaKK.............",
    "........KaaaaaaaK...............",
    ".........KKaaaKK................",
    "...........KKK.................."
  ] };
  const pennant = { x: 33, y: 10, rows: [
    ".......KKK..............",
    "......KYYGK.............",
    ".....KYYYYGK............",
    ".....KYYYGHK..KKKK......",
    ".....KGGGGHKKKVVVVKK....",
    "......KHHHVVVVNNUUNVKK..",
    "......KHONNNUULLLLUUNVK.",
    "......KHOULLLLUUUULLUUNK",
    "......KHOUUUUUUUUUUULLUK",
    "......KHOUUUUUUUUNNNNUUK",
    "......KHOUUUUUUUNNNNNNNK",
    ".....KHOHNUUUUUNNNNNNNNK",
    ".....KHOHNUUUUNNNNNNNNNK",
    ".....KHOHNUUUNNNNNNNNNNK",
    ".....KHOHNUUNNNNNNNNNNNK",
    ".....KHOHNUNNNNNNNNNNNNK",
    ".....KHOHNNNNNNNNNNNNNNK",
    ".....KHOHNNNNNNNNNNNNNNK",
    ".....KHOHNNNNNVVVVVNNNNK",
    ".....KHOHVVVVVVVVVVVVNNK",
    ".....KHOHVVVVVVKKKKKVVVK",
    "...KKCCCHKKKKKK.....KKVK",
    "..KWWWWCCAK...........K.",
    ".KWWWWWWCCAK............",
    "KCWWWWWCAAASK...........",
    "KCWWWAAACAASK...........",
    "KCCCCCCCCASSK...........",
    "KCCCCCCAAASBK...........",
    "KAACCAAAASBBK...........",
    ".KAAAAASSBBK............",
    "..KSSSSBBBK.............",
    "...KKBBBKK..............",
    "....KHHHK...............",
    "....KHHHK...............",
    ".....KKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const k=(t+29)%60;
    const up=Math.max(0,Math.min(1,(k-12)/10,(53-k)/9));
    const blow=Math.max(0,Math.min(1,k/9,(53-k)/8));
    paint(uniform);
    turn(whistle,10,35,.65*(1-blow)*180/Math.PI,0,0,true);
    turn(pennant,39,36,(.54*(1-up)+up*.14*Math.sin(.55*k))*180/Math.PI,-1,0,true);
    if(k>=8&&k<17)star(30,30,2,"W");
    return canvas;
  };
})();
return stationmaster_iso;
},
function(){
const mimicchair_iso = (() => {
  // いたずら椅子　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", m: "#571e33",
    h: "#512531", T: "#ea9647", F: "#fff2ce", J: "#aa5128"
  };
  const feet = { x: 0, y: 23, rows: [
    "............................KKK.........................",
    "...........................KOHHK........................",
    "..........................KOOOHHK.......................",
    ".........................KhOOOHHhK......................",
    ".........................KOOOOOJhK......................",
    "........................KhOOOOOJHK...........KKK........",
    "........................KOOTOOJJHK..........KOHHK.......",
    "........KKK............KhJOOTJJJHhK........KOOOHHK......",
    ".......KOHHK...........KhJJJJJJHHK........KhOOOHHhK.....",
    "......KOOOHHK..........KhJHJHHHhhK........KhOOOOJHK.....",
    ".....KhOOOHHhK.........KhhOhHhhhhK........KOOOOOJHhK....",
    ".....KOOOOOJhK........KOOOOOJJHHhK........KOTOOJJHHK....",
    "....KhOOOOOJHK.......KOOOOOJJHHhhK.......KJOOTJJJHhhK...",
    "....KOOTOOJJHK......KhJOOOJJHHhhK.........KJJJJJHHHhK...",
    "...KhJOOTJJJHhK.....KhJJJJJHKKKK..........KHJHHHhhHhK...",
    "...KhJJJJJJHHK......KhhHHHHKOHHK..........KhhHhhhHhhK...",
    "...KhJHJHHHhhK.......KhhhhKOOOHHK.........KhJJOOOOOHHK..",
    "...KhhOhHhhhhK........KhhKhOOOHHhK........KhhJJOOOOOHHK.",
    "..KOOOOOJJHHhK.........KKKhOOOOJHK.........KhhJJOOOJHHhK",
    ".KOOOOOJJHHhhK...........KOOOOOJHhK.........KhhJJJJJHHhK",
    "KhJOOOJJHHhhK............KOTOOJJHHK..........KhhHHHHHhhK",
    "KhJJJJJHHhhK............KJOOTJJJHhhK..........KhhhhhhhK.",
    "KhhHHHHHhhK..............KJJJJJHHHhK...........KhhhhhK..",
    ".KhhhhhhhK...............KHJHHHhhHhK............KKKKK...",
    "..KhhhhhK................KhhHhhhHhhK....................",
    "...KKKKK.................KhJJOOOOOHHK...................",
    ".........................KhhJJOOOOOHHK..................",
    "..........................KhhJJOOOJHHhK.................",
    "...........................KhhJJJJJHHhK.................",
    "............................KhhHHHHHhhK.................",
    ".............................KhhhhhhhK..................",
    "..............................KhhhhhK...................",
    "...............................KKKKK...................."
  ] };
  const jaw = { x: 3, y: 19, rows: [
    ".....................KK...........................",
    "...................KKGGKK.........................",
    ".................KKGGGGGGKK.......................",
    "...............KKGGGGGGGKKKKK.....................",
    ".............KKGGGGGGGKKKKKKKKK...................",
    "...........KKGGGGGGKKKKKKKKKKKKKK.................",
    ".........KKGGGGGKKKKKKKKKKKKKKKKKKK...............",
    ".......KKGGGGGKKKKKKKKKKKKKKKKKKKKKKKK............",
    ".....KKGGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...KKGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.......",
    ".KKGGGKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    "KYGGKKKKKKKKKKKKKKKKKKKKKKKKMMMMMMMMMMKKKKFKKK....",
    "KJYYGKKKKKKKKKFKKKKKKKKMMMMMMMMMMMMMMMMMMKWKKKKK..",
    "KJJJYYGKKKKKKKWKKKKKKMMMMMMMMMMMMMMMMMMMKFWFKKKKK.",
    "KJJJJJYYKKKKKFWFKKKMMMMMMMMMMMMMMMMMMMMMKWFFKKKKYK",
    "KJJJJJJJYYKKKWFFKKMMMMMMMMMMMRRRRRMMMMMKFWFFFKKHHK",
    "KhJJJJJJJJYKFWFFFKMMMMMMMRRRKRPPPRRRRRMKWFFFFKKHHK",
    "KhhhJJJJJJJKWFFFFKMMMMMRRRRKFKRRRPPPRRKFFFKKKHHHHK",
    ".KhhhhJJJJKFFFKKKKMMMMMRRRRKWKRRRRRRRRRKKKKHHHHHHK",
    "..KKhhhhJJJKKKJJYKMMMMMRRRKFWFKRRRRRRRRRHHHHHHHhhK",
    "....KKhhhhJJJJJJJJYYMMMMMRKWFFKRRRRRRRHHHHHHHhhhhK",
    "......KKhhhhJJJJJJJJYYKMMKFWFFFKRRKHHHHHHHHhhhhKK.",
    "........KKhhhhJJJJJJJJYYGKWFFFFKYHHHHHHHHhhhhKK...",
    "..........KKhhhhJJJJJJJJKFFFKKKHHHHHHHHhhhhKK.....",
    "............KKhhhhJJJJJJJKKKYHHHHHHHHhhhhKK.......",
    "..............KKhhhhJJJJJJJGHHHHHHHhhhhKK.........",
    "................KKhhhhJJJJJGHHHHHhhhhKK...........",
    "..................KKhhhhJJJGHHHhhhhKK.............",
    "....................KKhhhhJGHhhhhKK...............",
    "......................KKhhhhhhhKK.................",
    "........................KKhhhKK...................",
    "..........................KKK....................."
  ] };
  const back = { x: -1, y: 7, rows: [
    "..................KKKKKKK...............................",
    "................KKHHHHOOOKKKK...........................",
    "..............KKHHHHOOGGGOOOHK..........................",
    "...........KKKHHHOOOGGYYYGGOOOK.........................",
    ".........KKHHHHOOOGGYYGGGYYYGOOK........................",
    ".......KKHHHOOOOGYYYGGGMMMGGGGOK........................",
    ".....KKHHHOOOOGYYGGGGMMMMMMMMGGOK.......................",
    "....KHHHOOOOGYYGGGGMMMMqqqMMMGGOK.......................",
    "...KHHHOOOGGYGGGGMMMEMqqWWWmMMGGOK......................",
    "...KHHHOOGYYGGGMMERRRqqqWWWqMMGGOK......................",
    "..KHHHOOOYGGGMMMMRRRMqqqqqqqmMMGOK......................",
    "..KHHOOOGYGMMMqqqMPPMqqqqqqqmMMGOK......................",
    ".KHHHOOGYGMMMqqWWWmRMqGGGGqqmEMGOK......................",
    ".KHHOOOGYGMMqqqWWWqRRqGGGGqqEEMGOK......................",
    "KHHHOOGYGMMMqqqqqqqmRmqqhhhhhhhhhhKK....................",
    "KHHHOOGYMMMMqqqqqqqmRRhhERRRRREEEEhhKK..................",
    "KHHHOOGGMMMMqGGGGqqmhhERRRRRRRRRRREEhhK.................",
    ".KHHOOGGMMMRqGGGGqhhERRPPPPPPPPPRRRREEhKK...............",
    ".KHHOOGGMMERmqqqhhERRPPRRRRRRRRRPPRRRREhhKK.............",
    ".KHHOOOGMMERRmhhERRPPRRRRRRRRRRRRRPPRRRREhhK............",
    ".KHHOOOGGMERhhERRPPRRRRRRRRRRRRRRRRRPPRRRREhKK..........",
    ".KHHOOOGGMhhERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRhhKK........",
    ".KHHOOOGhhERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRhhKK......",
    "..KHOOhhERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRhhK.....",
    "..KHHhERRPPRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRhKK...",
    "..KHhEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEhhK..",
    "..KhPGEEEEERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEhK.",
    "..KhMPPGEEEEERRPRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEhK",
    "..KhMMMPPEEEEEEEPPRRRRRRRRRRRRRRRRRRRRRRREEEEEEEEEEEPPhK",
    "..KhMMMMMPPEEhhhEEPPRRRRRRRRRRRRRRRRRRREEEEEEEEEEEhhhEhK",
    "..KhhMOMMhhhhFFFhEEEPPRRRRRRRRRRRRRRREEEEEEEEEhhhhFFFhhK",
    "..KhhhhOhWWWWFFFhEEEEEERRRRRRRRRRREEEEEEEEEEEhWWWWFFFhhK",
    "...KhhhhhhWWWFFhPEEEEEEEERRRRRRREEEEEEEEEEEGPPhWWWFFhhhK",
    "...KHhhhhhFWWFFhMPPGEEEEEEERRREEEEEEEEEEEGPPEEhFWWFFhhhK",
    "....KOOhhhhWWFhMMMMPPGEEEEEEEEEEEEEEEEEhhhEEEEOhWWFhhhK.",
    "....KHHHHhhFWFhOOMMMMPPGGhhhEEEEEEEhhhhFFFhEOOhhFWFhKK..",
    "....KHHKKKKhFhhhhOOMMhhhhFFFhEEEEEhWWWWFFFhOhhhhhFhK....",
    ".....KK...KhFhhhhhhOhWWWWFFFhEEEGGPhWWWFFhhhhhhhhFhK....",
    "...........KhKKhhhhhhhWWWFFhPGGGPPEhFWWFFhhhhhKKKhK.....",
    "............K..KKhhhhhFWWFFhMPPPEEEEhWWFhhhhKK...K......",
    ".................KKhhhhWWFhMMMGEEEOOhFWFhhKK............",
    "...................KKhhFWFhOOMGEOOhhhhFhKK..............",
    ".....................KKhFhhhhOOOhhhhhhFhK...............",
    "......................KhFhhhhhhhhhhhKKhK................",
    ".......................KhKKhhhhhhhKK..K.................",
    "........................K..KKhhhKK......................",
    ".............................KKK........................"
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
    const jump=Math.max(0,Math.sin((t-12)*Math.PI/22));
    const y=-Math.round(6*jump);
    const snap=Math.max(0,Math.min(1,(t-4)/11,(35-t)/6));
    turn(feet,25,36,-.12*jump*180/Math.PI,0,y-Math.round(2*jump),true);
    paint(jaw,0,y+1);
    turn(back,6,35,-.31*snap*180/Math.PI,-Math.round(2*snap),y-4-Math.round(2*snap),true);
    return canvas;
  };
})();
return mimicchair_iso;
},
function(){
const pufferfish_iso = (() => {
  // まんまるハリセンボン　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    p: "#ff635d", i: "#ffb198", o: "#ee9627", g: "#ffdb56",
    Z: "#10959a", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    z: "#e2aa74", n: "#bcf4ff"
  };
  const tail = { x: -2, y: 13, rows: [
    "....KK..............",
    "...KHHKK............",
    "..KHHHHHKK..........",
    "..KHHOOHHHK.........",
    ".KHOOOOOHHHK........",
    "KHHOOOOOOHHHK.......",
    "KHHOGOOOOOHHK.......",
    "KHHOOGGOOOOHHK......",
    "KHHOOOOGGOOOOHK.....",
    "KHHOOOOOOGOOOOHK....",
    "KHHOOOOOOOGGOOOHK...",
    "KHHOOGGGGGOOGGOOHK..",
    "KHHOOOOOOOGGGGGOOK..",
    "KHHOOOOOOOOOGGOOOOK.",
    ".KHHOOOOGGGGOOOOHHHK",
    ".KHHHGGGOOOOOHHHHHK.",
    "..KHHOOOOOOHHHHHKK..",
    "..KHHHOOHHHHHHKK....",
    "...KHHHHHHHHKK......",
    "...KHHHHHHKK........",
    "....KKKKKK.........."
  ] };
  const fish = { x: 9, y: 6, rows: [
    "................GgggggGGGGG....................",
    ".............ggggggggggggGGGGG.................",
    "...........gggggggggggggJggGGGGG...............",
    ".........gggYYFFJYYYYggJJJggGGGGGG.............",
    "........ggYFFFJJJJJYYYYHHHgggGGGGGG............",
    ".......ggYFYJJHHHJJYYYYYggggggGGGGGG...........",
    "......ggFWWWJHHHHHJYYYYYggggggGJJJGGG..........",
    ".....ggFYWWWYYHHHYYYYYYYYgggggJJHJJGGO.........",
    "....JJJYYYYYYYYYYYYYYYYYYggggggHHHGGGGO........",
    "...JJJJJYYYYYYYYYYYYYYYYYggggggGHGGGGGOO.......",
    "...JHHHJYYYYYYYYYYYYJJJYYgggggggGGGGGGOO.......",
    "..gJHHHJYJJJYYYYYYYJJJJJYgggYYYYGGGGGGGOJ......",
    "..ggHHHYJJJJJYYYYYYJHHHJYgIYYYYYYGIGGGGOO......",
    ".FggYYYYJJJJJYYYYYYJHHHJYIYYYYYYYGGIGGGOOJ.....",
    ".FFFFYYJJHHHJJYYYYYYHHHYIYYYKKKKKGGGIGGOOJ.....",
    ".FFFFFFFHHHHHYYYYYYYYYYIIYYKKKWWWKGGIGGOOJ.....",
    "WFFJFFFFJHHHJYYYYYYYYYYIIYYKKKWWWKGGIIGOOJH....",
    "WFJJJFFFFJJJFFYYYYYYYYIIGYKKKKWWWKKGoIGOOJJ....",
    "WFFHFFFFFFFFFFFFFYYYYYIIGYKKKKKKKKKooIIOOJJ....",
    "WFFFHHHHHHHHHHHFFFFFggIIGYKKWKKKKKKooIIOOJJ....",
    "WFFHOOOOOOOOOOOHFFFFFFIIIGKKKKKKKKKoIIIOOJH....",
    "WFFHOGGGGGGGGGOOHFFFFFIIIGKKZZZZZKKoIIIOJJH....",
    "WFHOOGGGGGGGGGGOOHFFFFIIIGGZZZZZZZooIIIOJJH....",
    "WWHOOYYYYYYYYYYGOOHFFFFIIIGKZZZZZKoIIIIOHHH....",
    "WHOOGGGGGGGYYGGGGOOHFFFIIIIoKKKKKoIIIHHPiiiiPP.",
    ".HOOGGGGYYYGGGGGOOOHFFFPPPPPoooooIIIIHPPPPPPPPP",
    ".WHOGGYYGGGGGGGGOOHFFFPPPPPPPIIIIIIIIHHPPPPPPPH",
    ".WHOOGGGGGGGGGGOOOHFFFWPPPPPIIIIIIIIFHHHHHHHHHH",
    "..WHOOGGGGGGGOOOOHFFWWWWWWIIIIIIIIIFFHHHpppppH.",
    "..WHOOOOGGOOOOOHHWWWWWWWWWWWIIIIIFFFFIHHHHHHHH.",
    "...WHHOOOOOOOHHWWWWWWWWWWWWWWWWWFFFFIIIzHHH....",
    "...WWWHHOOOHHWWWWWWWWWWWWWWWWWWFFFFIIIzJ.......",
    "....WWWWHHHWWWWWWWWWWWWWWWWWWFFFFFIIIzz........",
    ".....WWWWWWWWWWWWWWWWWWWWWWWFFFFFIIIzz.........",
    "......FWWWWWWWWWWWWWWWWWWWFFFFFFIIIzz..........",
    ".......FFWWWWWWWWWWWWWWWFFFFFFIIIIzz...........",
    "........FFFFWWWWWWWWFFFFFFFFIIIIzzz............",
    ".........IFFFFFFFFFFFFFFFFIIIIIzzJ.............",
    "...........IFFFFFFFFFFFIIIIIIzzz...............",
    ".............IIIIIIIIIIIIIzzzJ.................",
    "................zIIIIIzzzzz...................."
  ] };
  const spine = { x: -5, y: -10, rows: [
    "....K......",
    "...KHKK....",
    "...KIHHK...",
    "..KHIHHK...",
    "..KHFIHHK..",
    "..KIFIHHK..",
    "..KIFIIHK..",
    ".KHFIIIHHK.",
    ".KHFIIIHHK.",
    ".KIFIIIIHK.",
    "KHIIIIIIHHK",
    "KHHHHHHHHHK",
    ".KKKKKKKKK."
  ] };
  const bubble = { x: -4, y: -4, rows: [
    "...ZZZ...",
    "..ZWWnZ..",
    ".ZWWZZnZ.",
    "ZnZ...ZnZ",
    "ZnZ...ZnZ",
    "ZnZ...ZbZ",
    ".ZnZZZbZ.",
    "..ZnnbZ..",
    "...ZZZ..."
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
    const t = frame % 72;
    const k=(t+28)%72;
    const puff=Math.max(0,Math.min(1,(k-6)/19,(59-k)/17));
    const scale=.62+.38*puff;
    turn(tail,14,26,.24*Math.sin(k*Math.PI/9)*180/Math.PI,2+Math.round(6*(1-puff)),0,true);
    if(puff>.22){
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7;
        if(Math.abs(Math.sin(a))>.94)continue;
        const r=20*scale-(i%7===0?0:Math.round(7*(1-puff)));
        turn(spine,0,0,a*180/Math.PI,30+Math.round(Math.sin(a)*r),26-Math.round(Math.cos(a)*r),true);
      }
    }
    const sx=.89+.11*puff;
    const skin=[];
    for(let j=-21;j<=21;j++){
      const row=fish.rows[26+Math.round(j/scale)-fish.y];
      if(!row)continue;
      for(let i=-23;i<=27;i++){
        const c=row[30+Math.round(i/sx)-fish.x];
        if(c&&c!==".")skin.push([30+i,26+j,c]);
      }
    }
    for(const [x,y] of skin){
      dot(x-1,y,"K");dot(x+1,y,"K");dot(x,y-1,"K");dot(x,y+1,"K");
    }
    for(const [x,y,c] of skin)dot(x,y,c);
    for(let i=0;i<2;i++){
      const age=k-41-i*8;
      if(age>=0&&age<16)paint(bubble,56+Math.round(2*Math.sin(.4*age)),31-age);
    }
    return canvas;
  };
})();
return pufferfish_iso;
},
function(){
const healingcharm_iso = (() => {
  // 白羽の護符　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", m: "#571e33", y: "#fff8bb", V: "#154336",
    N: "#237942", U: "#4db349", l: "#cef58a"
  };
  const knot = { x: 10, y: 0, rows: [
    ".....KKKKKKKK.................KKKKKKKK.....",
    "....KRRRRRREEK...............KRRRRRREEK....",
    "...KRRRRRRRREEK.............KRRRRRRRREEK...",
    "..KRRRRRRRRRREEK...........KRRRRRRRRRREEK..",
    "..KRRREMMMMRRREEK.........KRRREEMMMMRRREMK.",
    ".KRRREEMMMMMRRREEK.......KRRREEMMMMMRRREEK.",
    "KRRREEMMKKKMMRRREEK.....KRRREEMMKKKKMRRREMK",
    "KRRREEMK...KMMRRREMK...KRRREEMMK...KMRRREMK",
    "KMRRREMK....KMRRREEKKKKKRRREMMK....KRRREEMK",
    "KMRRREEK.....KMRRREPPRRRRREEMK.....KRRREMMK",
    ".KMRRREEKK...KMMRPPPPPPPREEMMK...KKRRREEMK.",
    ".KMRRRRREEKKKKKRRPPPPPPRREMEKKKKKRRRRREMMK.",
    "..KMRRRRRRRRRRRRPPPPPPRRREMRRRRRRRRRREEMK..",
    "..KMMMRRRRRRRRRRPPPPPRRREEMmRRRRRRREEMMMK..",
    "...KMMMMRRRRRRRRRRRPRRRREEMmRRRRREEMMMMK...",
    "....KKMMMMMMMMRERRPRRRREEMMmEMMMMMMMMKK....",
    "......KKMMMMRRRRERRREEEEMMmRREEMMMMKK......",
    "........KKRRRRREMEEGGGGGMmmRRRREEKK........",
    ".......KKRRRRREEMMMGGGGGmmMRRRRREEKK.......",
    "......KRRRRREEMMMKKGGGGGKKMMMRRRRREEK......",
    ".....KRRRREEMMMMK.KGGGGGK.KMMMMRRRREEK.....",
    "....KRRRREEMMMKK...KKKKK...KKMMMRRRREMK....",
    "....KMREEMMMKK...............KKMMMREEMK....",
    "....KMMMMMMK...................KMMMMMMK....",
    ".....KMMMKK.....................KKMMMK.....",
    "......KKK.........................KKK......"
  ] };
  const bag = { x: 8, y: 16, rows: [
    "......................KKKK.................",
    "....................KKVVVVKKKK.............",
    ".................KKKVVVVVNNVVVKKKK.........",
    "...............KKVVVVVVNUUUNNNNVVVKKK......",
    "............KKKVVVVVVNYYGGGGUUUNNNNVVK.....",
    "..........KKVVVVVVVNUYYYYGUUGGGGUUNNNK.....",
    "........KKVVVVVVVNUUYYYYGGOUUUUUNNNNNK.....",
    ".......KVVVVVVVNUllGGYYGGOOUUUNNNNNNNVK....",
    "......KVVVVVVNUllGGYGGGGOOHNNNNNNNGGNVK....",
    ".....KVVVVVVUllGGUYUUOOOOHNNNNNGGGOGNVK....",
    "....KVVVVVVUlUGUYYUUUUHHHNNNGGGOOOUGNNK....",
    "....KVVVVVUlUUUYUUUUNNNNNGGGOOUUUUUGNNK....",
    "...KVVVVVUlUUUUUUUNNNNNGGOOUUUUUUUUGNNK....",
    "..KVVVVVUlUUUUUNNNNNGGGOUUUUUUUUUUUGNNVK...",
    ".KVVVVVUlUUUUNNNNGGGUUUUUUUUUUUUYUUGNNVK...",
    "KVVVVVUlUUUUNNGGGUUUUUUUUUUUUUUYGYUOGNVK...",
    "KVVVVVUUUUOGGGUUUUUUUUUUUUUUUUUUGUUNGNVK...",
    "KVVVVVUUOGGUUUUUUUUUUUUUUUUUUUUUUUUUGNVK...",
    "KVVVVVUUOGYUUUUUUUUUUUUUUUUUUUUUUUUUGNVVK..",
    "KVVVVVVUOGYUUYUUUUUUUUUUUUUUUUUUUUUUGNVVK..",
    "KVVVVVVUOGYUYGYUUUUUUUUUUUUUUUUUUUUUGNNVK..",
    "KVVVVVVUOGYUUGUUUUUUUUUUUUUUUUUUNUUUGNNVK..",
    "KVVVVVVUUGYUUUUUUUUUUUUUUUUUUUUNNNUUGNNVK..",
    "KVVVVVVUUOYUUUUUUUUUUUUUUUUUUUNNNNUUGNNVVK.",
    "KVVVVVVUUOGYUUUUUUUUUUUUUUUUNNNNNNNUGNNVVK.",
    "KVVVVVVNUOGYUUUUUUUUUUUUUUUNNNNNNNNNGNNVVK.",
    "KVVVVVVVUOGYUUUUUUUUUUUUUUNNNNNNNNNNGNNVVK.",
    "KVVVVVVVUOGYUUUUUUUUUUUUUNNNNNNNNNNNGNNVVK.",
    "KVVVVVVVUOGYUUUUUUUUUUUUNNNNNNNNNNNNOGNVVK.",
    ".KVVVVVVUOGYUUUUUUUUUUUNNNNNNNNNNNNNNGNVVVK",
    ".KVVVVVVUUGYUUUUUUUUUNNNNNNNNNNNNYNNNGNNVVK",
    ".KVVVVVVUUGYUUUUUUUUNNNNNNNNNNNNYGYNNGNNVVK",
    ".KVVVVVVNUGYUUUUUUUNNNNNNNNNNNNNNGNNNGNNVVK",
    ".KVVVVVVNUGYUUUUUUNNNNNNNNNNNNNNNNNNNGNNVK.",
    ".KVVVVVVVUGUYUUUUNNNNNNNNNNNNNNNNNNNGGNNVK.",
    ".KVVVVVVVUOGYUUYNNNNNNNNNNNNNNNNGGGGOONVVK.",
    ".KVVVVVVVNOGYUYGYNNNNNNNNNNNGGGGOOOONNVVVK.",
    ".KVVVVVVVNOGYNNGNNNNNNNNNGGGOOOONNNNNVVVK..",
    ".KVVVVVVVNNGYNNNNNNNNGGGGOOONNNNNNNVVVVVK..",
    ".KVVVVVVVNNGYYYNNGGGGOOOONNNNNNVVVVVVVKK...",
    ".KVVVVVVVNNGNGGGGOOOONNNNNNVVVVVVVKKKK.....",
    ".KVVVVVVVVNGGOOOONNNNNNNVVVVVVKKKK.........",
    ".KVVVVVVVVNOONNNNNNNVVVVVVKKKK.............",
    "..KVVVVVVVNNNNNNVVVVVVKKKK.................",
    "...KKVVVVVNNVVVVVVKKKK.....................",
    ".....KVVVVVVVVKKKK.........................",
    "......KKVVKKKK.............................",
    "........KK................................."
  ] };
  const wing = { x: -2, y: 17, rows: [
    "..................KKK......",
    "................KKPPRKK....",
    "...............KPPPPPRMK...",
    "...............KPPPPPRRK...",
    ".............KKPPPPPRRMMK..",
    "............KBBRPPPRRRMmK..",
    "...........KBBBGRRRRRMMmK..",
    "..........KBBBAAGGRMMMmK...",
    "..........KBBAAWMMGGmmmBK..",
    ".........KBBAWWWWWmmGGABBK.",
    "........KBBAWWWWWWSWWWABBK.",
    ".......KBBAWWWWWWSWWWWWABK.",
    ".......KBAWWWWWWWSWWWAAWBBK",
    "......KBBAWWWWWWSWWAAWWWBBK",
    ".....KBBAWWWWWWWSAAAWWWAABK",
    ".....KBBAWWWWWWSAAWWWWWAABK",
    "....KKBBAWWWWWWSAWWWWWAABK.",
    "...KBKBBWWWWWWSAWWWWWWABBK.",
    "...KBBBAWAWWWWSAWWWWWAABK..",
    "...KBBBAAWWWWSAWWWWWAABK...",
    "...KBBBBAWWWASAWWWWWABBK...",
    "....KBBBWWWASAWWWWWAABBBK..",
    "...KKBBBWAAASWWWWWAAAAAK...",
    "..KBKBBAAAASWWWWWAAAAKK....",
    "..KBBBBAAAASWWWWAAABK......",
    "..KBBBAAAASWWWAAABKK.......",
    "..KBBBAAASAAAAAAAAAK.......",
    ".KBBBBAASAAAAAAAAABBK......",
    ".KBBBAASAAAAAAAABBKK.......",
    ".KBBBASAAAAAAABKKK.........",
    ".KBBAASAAAABBBK............",
    ".KBBASAABBBBBK.............",
    ".KBASBBBBBBKK..............",
    "KBBSBBBBKKK................",
    "KBSBBBKK...................",
    "KBBKKK.....................",
    ".KK........................"
  ] };
  const petal = { x: -4, y: -14, rows: [
    "...HHH...",
    "..HYYGH..",
    ".HYYYYGH.",
    ".YYYyYGO.",
    "HYYYyyGOH",
    "HYYyYGGOH",
    "HYYYYGGOH",
    "HYYYGGGOH",
    "HGGGGGOOH",
    "HGGGGOOHH",
    "HOGGOOOHH",
    ".OOOOOHH.",
    ".HOOOHHH.",
    "..HHHHH..",
    "...HHH..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 8, 1, 1);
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
    const t = frame % 60;
    const a=t*Math.PI/30, sway=.135*Math.sin(a);
    paint(knot);
    turn(bag,31,19,sway*180/Math.PI,0,0,true);
    turn(wing,17,22,.19*Math.sin(a-.84)*180/Math.PI,0,0,true);
    const x=32-Math.round(22*Math.sin(sway));
    for(let i=0;i<5;i++){
      const angle=i*Math.PI*.4+sway;
      turn(petal,0,0,angle*180/Math.PI,x,41);
      if(t>=i*10&&t<8+i*10)star(x+Math.round(9*Math.sin(angle)),41-Math.round(9*Math.cos(angle)),2,"W");
    }
    disc("H",x,41,4);
    disc("O",x,41,3);
    disc("Y",x,40,2);
    dot(x-1,39,"W");
    return canvas;
  };
})();
return healingcharm_iso;
},
function(){
const crabcroquette_iso = (() => {
  // かにクリームコロッケ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", P: "#ff8980",
    G: "#ffbf2f", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const plate = { x: -1, y: 0, rows: [
    ".........................................KK......................",
    "......................KKKK..............KVVKKKK..................",
    ".....................KVVVVK...........KKVUUVHHHKK.K..............",
    "....................KVUUUUVK.........KVVUUHHOJOHHKHKK............",
    "....................KVUUUUUVK.......KVHUHHOOOOOOOHJHHK...........",
    "...................KVUUUUUUVK....KKKHHOHOOOOOOOOOOOJJHK..........",
    "......KKKKKK......KVNUUULUUUVK..KHHHOOOOOTTTTOTOOOOHJHHK.........",
    ".....KVVVVVVKK....KVUUUULUUUNVKKHOOOTTTTTTTTTTTOOTOOOHHHK........",
    "....KVUUUUUUVVK..KVNUUUULUUUUHHHOOTTOGTTTTTTTTTTOOOOOJJHHK.......",
    "....KVUUUUUUUUVKKKVNUUUULUUHHOTTTTTGOTTTTTTTTGOTOOOOOJJHHK.......",
    "....KVUUUUUUUUUVVKVNUUUUHHHTGTTTOIIITTTTTTTGTTTTOOOTOOJHHK.......",
    "...KVNULUUUUUUUUUVNNUUHHOTTTTIIIITTTTTGTTTTTTGTTOOJOOOJJHK.......",
    "...KVNUULUUUUUUUUVNUHHTTTTTIIOTTTTGTTTTGTTTTTTOOOOOOOOJJHHK......",
    "...KVNNUULUUUUUUUVHHTTTTTGIGGGGTTGTTTGTTTGTTTTTOOTOOOOJJHHK......",
    "...KVNNUUULUUUUUUHOTTTGGIIOGGGGGTTTTTTOGTTTTTTOOOOJOOJJHHHK......",
    "...KVNNNUUULUUUUUHTTGGGIGGGGGGGGTGOTTTTTTTTTTTOOOOOOOJJHHHK......",
    "....KVNNUUUULUUUUHTOGGGTGGGTGGGOTTTGTTTGTTTTOOOTOOOOJJJJHHK......",
    "....KVNNNUUUULUUHTTTGGGIGGGGGGGTTOTTTTTTTTOOOTOOOOJOJJHHHHK......",
    "....KKVVVVVVVVVHOTGGGGGGGIGGGGTTGTTTTTTOOOOOTOJOOOOOJJHHHHVK.....",
    "...KVVUUUUUUUUUHOTOGGGIGGGGGGTTTTTTTTTTOOOOOOOOOOOJJJJHHHNVK.....",
    "..KVUUUUUUUUUUUHOTTGGGGGGGGGTOGTTTTTTTOOTOOOOOOOJJHOHHHHNNVWK....",
    ".KVUUUUUUUUUUUUHOTTTGGGGGGGTTGGOTTTTOOOOOOOOOOJJJJJHHHHHNVWWWK...",
    ".KVUUUUUUUUUUUUHOTTTTGGGGTTTTTOTTTTOOOOOOOOJOJJOJJHJHHHVVVWWWK...",
    "KVNUUUUUUUUUUUUHOTTTTTTTTTTTTTOTTOOJOOOOJOOJJHJJHHJHHHUUUVVWWWK..",
    "KVNNLLLLUUUUUUUHOOTGTOTTTTTTGTTOOOOTOJOOOJJJOJHHHHHHHUUUUUUVWWWK.",
    ".KVNNUUULLLLLUUHOOOTTTTOTTTGTTOOOOJOOOOJJJJJHHHHHHHHUUUUUUUUVWWK.",
    ".KVNNNUUUUUUULLHJOOOTTOGTTTTOOOOTOOOOJJJJJHHHHHHHHHUUUUUUUUUVWWK.",
    "KWWVNNNNUUUUUUUUHHOOOOOOOTTOOOOOOOOJJJJJHHHHHHUUUUUUUUUUUUUUNVWWK",
    "KWWWVNNNNNNUUUUUUHOOOOOOTOOOOJOOOOJJJHHHHHHHHUUUUUUUUUULLLLUNVWWK",
    "KWWWWVNNNNNNNNUUUHJJOOOOTOOOOOOJJJJHHHHHHHHLLLLLLLLLLLLUUUNNNVWWK",
    "KWWWWWVNNNNNNNNNNNHHJOOOJOOOOJJJJJHHHHHHUUUUUUUUUUUUUUUUUNNNVWWWK",
    "KWWWWWWVVNNNNNNNNNNNHJJJJJJJOJJHHHHHNNUUUUUUUUUUUUUUUUNNNNNNVWWWK",
    "KAWWWWWCWVVVNNNNNNNNNHHHHHJHHHHHHWVNNNNNNNNUUUUUUNNNNNNNNNNVWWWBK",
    "KAWWWWWAWWWWVVVVVVNNNVVVHHHHHHHWWWWVNNNNNNNNNNNNNNNNNNNNNVVWWWWBK",
    "KAWWWWWWCWWWWWWWWWVVVWWWWWWWWWWWWWWWVVNNNNNNNNNNNNNNNNNVVWWWWWWBK",
    "KSAWWWWWAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVNNNNNNNNNNNNVVVWAWWWWWBBK",
    "KSAAWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVVVVVVVVVVVVWWWCWWWWWBBBK",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBK.",
    ".KSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBK.",
    ".KSSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBBBK.",
    "..KSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSBBBK..",
    "...KSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSBBK...",
    "...KSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSBBK...",
    "....KSAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSSBBK....",
    ".....KAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWASSSSBBBK.....",
    "......KAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAASSSBBBK......",
    ".......KKAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAASBBBKK.......",
    ".........KAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAASBBBK.........",
    "..........KKAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAASSSSBKK..........",
    "............KKAAAAAAWWWWWWWWWWWWWWWWWWWWWWAAASSSSSSKK............",
    "..............KKKAAAAAAAAAWWWWWWWWWWWWWAASSSSSSSKKK..............",
    ".................KKKAAAAAAAAAAAAAAAAAAAAASSSSKKK.................",
    "....................KKKKKKAAAAAAAAAAAAAKKKKKK....................",
    "..........................KKKKKKKKKKKKK.........................."
  ] };
  const left = { x: 10, y: 19, rows: [
    "...................K......",
    "..............KKKKKOK.....",
    "............KKTTOOTTK.....",
    ".......K.KKKOOTGOTTTK.....",
    "......KTKTTGTTTGTOIIIK....",
    "......KTTTGTTTTOOIIFFFK...",
    "....KKTTGGGGIIGOIIFFFFFK..",
    "...KOTTGGIIIGGGOIFFFFFFFK.",
    "...KTGGGIGGGGGOIIFFFFFFFK.",
    "..KTTTGIGGGGITOIIFFFFRFFK.",
    "..KTTGIGGGTGGGOIFFFFRRRFFK",
    ".KTTTIGIGGGGTGOIFFRRRRRFFK",
    ".KOTITGGGGGTGOOIFRRRPRRRFK",
    ".KOTTGGGGGGGGOOIRRPPRPPRFK",
    "KOOTTTTTGGGTTOOIFPRRRRRFFK",
    ".KOTTTTGGOTTTTOIIRRRRRRFK.",
    ".KOOGTTTTTTTTOOIIFRRRFFFK.",
    "KOOOTTGTTTTGTTOOIFFFFFFFK.",
    ".KOOOTTTTTTTTTOOIIFFFFFK..",
    "..KOOOOOTTTTOOOOOIIFFFK...",
    "..KOOOOOOOOOTOOOOOIIIOK...",
    "...KJOOOOOOOOOOOOOOOOK....",
    "....KJOOOOOOOOOOOOOOK.....",
    "....KJJJJOOOOHJJJJJHK.....",
    ".....KHKOJJJJJJJHJHK......",
    "......KKHKHHHHHHKKK.......",
    "........K.KKKKKK.........."
  ] };
  const right = { x: 28, y: 17, rows: [
    "..........KKKKKK.........",
    ".....KKKKKOOOOOJKK.......",
    "...KKOOOOOOOOOOOOJKK.....",
    "..KOOOTTTTTTOOTOOOOJK....",
    "..KTITTTTTOGTTOOOOOJK....",
    "..KIIITGOTTTTTOOOOOOJK...",
    ".KIFFFITTTTTGTTOTOOOOHK..",
    ".KIFFFITTTTGTTTOOOOOJJHK.",
    "KIFFFFFITTTTGTTOOOOJJJHK.",
    "KIFRFFFITTGTTTTOOOOOJJJHK",
    "KIFFRFFITTTOTTOOOOOOJJHK.",
    "KIFFFRFITTTTTOOOOOOHJJHK.",
    "KFFFFRFFGTTOTOOOTOOOOJHHK",
    "KFFFFRFFTTOOOOOOOOOJJJHHK",
    "KFFFRFFFOOOOTOOOOOJOJHHK.",
    "KFFFRFFFOOTOOOOOOOOJJHHK.",
    "KFFFFFFFOOOOOOOOOJJJHHK..",
    "KIFFFFFIOOOOOOOJJJJJHHK..",
    "KIFFPPFIJOOOOJJJOJHHHK...",
    "KIFFPPFIOOOJJJJJJHHHHK...",
    "KIFFPPFIJJJJOJHHHHHHK....",
    ".KIFFFIJJJHJHHJHHHHK.....",
    ".KIFFFIJJHHHHHHHKKK......",
    "..KIIIHHHHHHKKKK.........",
    "..KHIHHHHKKK.............",
    "..KHHHKKK................",
    "...KKK..................."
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
    const t = frame % 60;
    const k=(t+33)%60;
    const open=Math.max(0,Math.min(1,(k-8)/14,(54-k)/10));
    const gap=Math.round(5*open);
    paint(plate);
    turn(left,29,38,-.19*open*180/Math.PI,-gap,0,true);
    turn(right,32,38,.16*open*180/Math.PI,gap,0,true);
    if(open>.2){
      const ooze=Math.round(12*Math.max(0,Math.min(1,(k-16)/19,(50-k)/7)));
      for(const c of ["T","F"]){
        for(let j=0;j<=ooze;j++){
          const x=31+Math.round(1.4*Math.sin(j*.5));
          disc(c,x,31+j,(j===ooze?4:3)-(c==="F"?1:0));
        }
      }
      line("F",27,31,34,31,2);
      line("R",27,32,31,32,2);
      line("P",29,33,32,33);
      line("W",30,31+ooze,32,30+ooze);
    }
    return canvas;
  };
})();
return crabcroquette_iso;
},
function(){
const roadroller_iso = (() => {
  // 黄色いロードローラー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", o: "#ee9627", T: "#ea9647", F: "#fff2ce",
    J: "#aa5128"
  };
  const cab = { x: -3, y: -2, rows: [
    "..................KK...........................",
    "................KKKKKK.........................",
    "..............KKKKGGKKKK.......................",
    "............KKKKGGGYGGKKKK.....................",
    "..........KKKKGGGYYGYYGGKKKK...................",
    "........KKKKGGGYYGGGGGYYGGKKKK.................",
    "......KKKKGGGYYGGGGGGGGGYYGGKKKK...............",
    "....KKKKGGGYYGGGGGGGGGGGGGYYGGKKKK.............",
    "..KKKKGGGYYGGGGGGGGGGGGGGGGGYYGGKKKK...........",
    ".KKKGGGYYGGGGGGGGGGGGGGGGGGGGGYYGGKKKK.........",
    "KKYGGYYGGGGGGGGGGGGGGGGGGGGGGGGGYYGGKKKK.......",
    "KKOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKKK.....",
    "KKOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGKKK....",
    "KKHOOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGYYKK...",
    "KKHHHOOOOYYGGGGGGGGGGGGGGGGGGGGGGGGGGGYYooKK...",
    ".KKHHHHOOOOYYGGGGGGGGGGGGGGGGGGGGGGGYYooooKK...",
    "..KKKHHHHOOOOYYGGGGGGGGGGGGGGGGGGGYYooooHHKK...",
    "...KKKKHHHHOOOOYYGGGGGGGGGGGGGGGYYooooHHHHKK...",
    "....KqBKKHHHHOOOOYYGGGGGGGGGGGYYooooHHHHKKK....",
    "....KqBqqKKHHHHOOOOYYGGGGGGGYYooooHHHHKKKK.....",
    "....KqBqqqKKKHHHHOOOOYYGGGYYooooHHHHKKqqK......",
    "....KqBqqqKKKKKHHHHOOOOYYYooooHHHHKKBqqqK......",
    "....KqBqqqK..KKKKHHHHOOOGoooHHHHKKYqBqqqK......",
    "....KqBqqqK..KKBAKKHHHHOGoHHHHKKqYYqBqqqK......",
    "....KqBqqqKKKYYBBAAKKHHHHHHHKKDDqqqqBqqqK......",
    "....KqBqqqKYYYYYBBBqBKKHHHKKDDDDqqqqBqqqK......",
    "....KqBqqqYYYYYYBBBqBqqKKKDDDDDqqqqqBqqqK......",
    "....KqBqqqYYYYYYYBBqqqqqBBDDDDDqqqqqBqqqK......",
    "...KKqBqqqYYYYYYYYBBqqqBBDDDDDqqqqYqBqqqK......",
    "..KFFqBqqqYYYYYYYYYDDqBBDDDDDYqqqqYqBqqqK......",
    "..KOOqBqqqYYYYYYYKKKKKDDDYYYYYqqqYYqBqqqKK.....",
    "..KMOqBqqqYYYYYKKDDDDDKKYYYYYYqqqYYqBqqqYYKK...",
    "..KMMqBqqqFYYKKBBBBBBDDDKKYYYYYYYYYqBqqqYYYYKK.",
    "..KMMqqqqqOKKBBBBBBqBBDDDDKYYYYYYYYqBqqqYYYYFFK",
    "..KMMMqqqMKBBBBBBBBBqqBDDDqKYYYYYYYqqqqqYYFFGGK",
    "..KOMMMqMKBBBBBBBBBBBqqDDDDqKYYYYYYYqqqYFFGGGGK",
    "..KOOOMMKBBBBBKKKKKBBqqqDDDqqKYYYYYYYqFFGGGGGGK",
    "..KOOOOKBBBBKKYYYGGKKqqqKDDqqKYYYYYYFFGGGGGGGGK",
    "..KHHOOKBBBKKYYYYYGGKKqqqDDqqKKYYYFFGGGGGGGGGGK",
    "..KHHHKBBBBKYYYYYYGGOKqqqKDqqKKYFFGGGGGGGGGGGGK",
    "...KDHKBBBKYYYYYYYGGGOKqqKDqqKKFGGGGGGGGGGGGGGK",
    "...KDDKBBBKYYYYCCAGGOOKqqKqqqKKGGGGGGGGGGGGGGGK",
    "...KDDKBBBKYYYCCCASGOOKqqKqqqKKGGGGGGGGGGGGGHHK",
    "...KqqKBBBKGYYACAASGOOKqKKqqqKKGGGGGGGGGGGHHHHK",
    "...KqqKqBBKGGGAAASqOOHKqKKqqKKKGGGGGGGGGHHHHBK.",
    "....KKKqqBKGGGGSSqOOOHKKKKqKKKKGGGGGGGHHHHBBBK.",
    ".....KKqqqKOGGGGOOOOHHKKKKqKKKKGGGGGHHHHBBBqqK.",
    ".....KKqqqqKOOOOOOOHHKKKKKKKKKGGGGHHHHBBBqqqqK.",
    "......KKqqqKKOOOOHHHKKKKKKKKKKGGHHHHBBBqqqqKK..",
    "......KKKqqqKKHHHHHKKKKKKKKKKGHHHHBBBqqqqKK....",
    ".......KKKqqqqKKKKKKKKKKKKKKHHHHBBBqqqqKK......",
    "........KKKKKKKKKKKKKKKKKKKHHHBBBqqqqKK........",
    ".........KKKKKKKKKKKKKKKKKDSBBBqqqqKK..........",
    "..........KKKKKKKKKKKKKKqqDSBqqqqKK............",
    "...........KKKKKKKKKKKKKqqqqqqqKK..............",
    ".............KKKKKKKKK..KKqqqKK................",
    "..........................KKK.................."
  ] };
  const wheel = { x: 22, y: 26, rows: [
    "....................KKKKKK..........",
    "..................KKAAAAAAKK........",
    "................KKAAAAAAAAAAKK......",
    "..............KKAAAAAAAAAACCCCK.....",
    "............KKAAAAAAAAAACCCCCCCK....",
    "..........KKAAAAAAAAAACCCCCCCCCWK...",
    "........KKWWWCCAAAAACCCCCCCCCWWWWK..",
    "......KKWWWBBBCCCACCCCCCCCCWWWWWWK..",
    ".....KWWBBBAAABBBCCCCCCCCWWWWWWWWWK.",
    "....KWBBAAAAAAAAABBACCCWWWWWWWWWCCK.",
    "...KWBBAAADDDDDAAABBAWWWWWWWWWCCCCK.",
    "..KWBBAADDDAAADDDAABBAWWWWWWCCCCCCCK",
    "..KWBAADDAAAAAASDDAABAWWWWCCCCCCCAAK",
    ".KWBBAADAAAAAAASSDAABBSWCCCCCCCAAAAK",
    ".KWBAADAAAAAAAASSSDAABSCCCCCCAAAAAAK",
    ".KWBAADAAAAAAAASSSDAABSCCCCAAAAAAAAK",
    "KWBBADAAAAAAAAASSSBDABBSCAAAAAAAAAK.",
    "KWBAADAAAAAAAAASSSBDAABSAAAAAAAAAAK.",
    "KCBAADSAAAAAAASSSBBDAABSAAAAAAAAASK.",
    "KCBAADSAAAAAASSSSBBDAABBAAAAAAASSK..",
    "KCBBADSSSASSSSSSBBBDABBBAAAAASSSSK..",
    ".KCBAADSSSSSSSSSBBDAABBAAAASSSSBK...",
    ".KCBAADSSSSSSSBBBBDAABBASSSSSBBK....",
    ".KCBBAADBSSSBBBBBDAABBBSSSSBBBK.....",
    "..KABAADDBBBBBBBDDAABBSSSBBBKK......",
    "..KABBAADDDBBBDDDAABBBSBBBKK........",
    "...KABBAAADDDDDAAABBBBBBKK..........",
    "....KABBAAAAAAAAABBBBBKK............",
    ".....KSSBBBAAABBBBBBKK..............",
    "......KKSSSBBBBBBDKK................",
    "........KKSSBBBDKK..................",
    "..........KKKKKK...................."
  ] };
  const arm = { x: 17, y: 31, rows: [
    "...KKK.................",
    "..KOOOKK...............",
    ".KGYGOOOK..............",
    ".KGGYYGOOKK............",
    "KHGGGGYGOOOK...........",
    ".KHGGGGYYGOOK..........",
    ".KHHOGGGGYGOOKK........",
    "..KHHHGGGGYGOOOK.......",
    "...KKHHOGGGYYGOOKKKK...",
    ".....KHHHGGGGYGYYYYGK..",
    "......KKHHGGGGYYYYYGGK.",
    "........KHHOGGYYCCAGGOK",
    ".........KHHHYYCCCABOOK",
    "..........KKHGYCCAABOHK",
    "............KGGAAABDOHK",
    "............KOGGBBDOHHK",
    ".............KOOOOOHHK.",
    "..............KHHHHHK..",
    "...............KKKKK..."
  ] };
  const earth = { x: 39, y: 42, rows: [
    "..........HH.........",
    "........HHJHH........",
    ".......HHJTJHH.......",
    "......HHTTTTTJHH.....",
    ".....HHTTTTTTTJHH....",
    "....HHTTTTTTJJJJHH...",
    "....HJTTTJJJJJJJHHH..",
    "...HJTTJJJJOOOJJJHH..",
    "..HJTJJJJJJOOOJJJHHH.",
    ".HJJJJJJJJJJJJJJJHHH.",
    "HJJJJJJJJJJJJJJHHHHHH",
    "..HHHJJJJJJHHHHHHHH..",
    ".....HHHHHHHHHHH.....",
    ".........HHH........."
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
    const t = frame % 48;
    const k=t<30?t/30:(48-t)/18;
    const x=Math.round(k*7)-5;
    const level=Math.max(0,Math.min(1,(k-.17)/.74));
    each(earth,(i,j,c)=>dot(i-1,54-Math.round((54-j)*(1-level)),c));
    paint(cab,x+3);
    paint(wheel,x);
    for(let i=0;i<4;i++){
      const a=1.25*k+Math.PI*i/2;
      disc("W",34+x+Math.round(8*Math.cos(a)),44+Math.round(9*Math.sin(a)),1);
    }
    paint(arm,x);
    return canvas;
  };
})();
return roadroller_iso;
},
function(){
const lavarock_iso = (() => {
  // ころがる軽石　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", q: "#363047",
    o: "#ff6b22", F: "#fff2ce"
  };
  const rock = { x: -1, y: 15, rows: [
    "................................KKKK.......................",
    "............................KKKKqqqqKK.....................",
    "........................KKKKqqqSSSBqqqKK...................",
    "....................KKKKqqqSSSSSSSSSBqqqKK.................",
    ".................KKKqDDDDDDDDDDDDDSSSSSqqqKK...............",
    "...............KKqDDDDDDDDDDDDDDDDDDDKKKSBqqKK.............",
    "..............KDDDDDDDMoooooooRMMDDDDDDDKBBBqqKK...........",
    ".............KDDDDMoooooooooooooooRRMDDDDBBBBBqqK..........",
    "...........KKDDDMoooGGGGGGGGGoooooooRRMDDDBBBBBBqK.........",
    "..........KqDDMRooGGGGGGGGGGGGGooooooRRRMDDBBBBBBK.........",
    "........KKqqDMRooGGGGGGGGGGGGGGGooooooRRRMDBBBBBBBK........",
    ".......KqqqDDMRRooGGGGGGGGGGGGGooooooRRRRMDDBBBBBBqK.......",
    "......KqqDBSDMRRRoooGGGGGGGGGoooooooRRRRRMDBBBBKKKBqK......",
    "......KDDBSSDMMRRRRoooooooooooooooRoRRRRMMDBBBKKKKKBK......",
    ".....KqBBSSSSMMMMRRRRGRoooooooRRRRRRooMMMMBBBKKqqqKKBK.....",
    ".....KBBBSSSSSMMMMMRRGoMRRRRRRRRRRRRMRoMMBBBBBqqqqqBBqK....",
    "....KqBBBSSSSSSDMMMMMMGMMRRRRRRMMMMMMMRoBBBBBBBqqqBBBBK....",
    "....KBBBBBSSSSSSSSMMMMGMMMMMMMMMMMMMMBBRooBBBBBBBBBBBBBK...",
    "...KqBBKKKSSSSSSSSSSSDMGMMMMMMMMMDBBBBBBBRoBBBBBBBBKBBDK...",
    "...KBBKKKKKSSSSSSSSSSSSGMMBBBBBBKBBBBBBBBBoBBBBBBBKKKDDqK..",
    "..KqBBKqqqKBSSSSSSSSSBBoMMBBBBBKKKBBBBBBBoBBBBBBBKKqKKDqK..",
    "..KBBKqqqqqKSSSBBBBBBBBoMMBBBBBBqBBBBBBBBRBBBBBBBKqqqKDqK..",
    ".KqBBKqqqqqKBBBBBBBBBBoMMBBBBBBBBBBBBBBBRRBBBBBBBKqqqKDqK..",
    ".KBBBKqqqqqKBBBBBBBBBoMMBBBBBBBBKKKBBBBBBBRRRBDDDKqqqKDqqK.",
    "KqBBBBqqqqqBBBBBBBBBoMMBqqBBBBKKKKKKKBBBBBBDDRRDDKqqqKDqqK.",
    "KBBBBBqqqqqBBBBBBBBBoMMqqqBBBKKKqqqKKKBBBBDDDDRDDBqqqBDqqK.",
    "KqBBBBBqqqBBBDKKKBqqoMMqqqqBBKqqqqqqqKBBBBDDDDRDDDBqBDDqqK.",
    ".KBBBBBBBBBBBKKKKKqqoMMqqqqBBKqqqqqqqKBBBBDKKKDRDDBBBDDqqqK",
    ".KqBBBBBBBBBDKqqqKqqoMMKKqqqDBqqqqqqqBBBBDKKKKKRDDDDDDDqqqK",
    ".KqBBBBBBBBBDKqqqKqoMMKKKKqqDDBBqqqBBBBBBDKqqqKRDDDDDDDqqqK",
    "..KqBBBBBBBDDBqqqBoMMMqqqKqqqDBBBBBBBBBBDDKqqqKDRDDDDDqqqK.",
    "..KqqDBBBBBDDDBBBqMMMqqqqqKqqDDBBBBBBBDDDDBqqqBDDRDDqqqqK..",
    "..KqqDDDBBDDDDDDDqMMMqqqqqKqqDDBBBBBDDDDDDDBBBDDDDRqqqqqK..",
    "..KqqqDDDDDDDDDDDqqMMMqqqqKqqqDDBBDDDDDDDDDDDDDDDqqRqqqK...",
    "...KqqqqDDDDDDDDDqqMMMqqqqBqqqDDDDDDDDDDDDDDDDDqqqqqqqK....",
    "...KqqqqqqqDDDDDDDqqMMMqqqBqqqqDDDDKKKDDDDDDDqqqqqqqqK.....",
    "....KKqqqqqqqqDKKKqqMMMqqBqqqqqDDDKKKKKDDDDqqqqqqqqKK......",
    "......KKqqqqqqKKKKKqqMBBBqqqqDDDDDBqqqBDqqqqqqqqqKK........",
    "........KKqqqqBqqqBqqqqqqqqDDDDDDDqBBBqqqqqqqqKKK..........",
    "..........KKqqqBBBqqqqqqqDDDqqqqqqqqqqqqqqqKKK.............",
    "............KKqqqqqqqqqqqqqqqqqqqqqqqqqqqKK................",
    "..............KKqqqqqqqqqqqqqqqqqqqqqqKKK..................",
    "................KKKKKqqqqqqqqqqqqqqKKK.....................",
    ".....................KKKKKKKqqqqqKK........................",
    "............................KKKKK.........................."
  ] };
  const stone = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "...KDBDDDK...",
    "..KDBSSBDDK..",
    ".KBSSSSSSBDK.",
    "KBSSSSSSBBDK.",
    "KBBSSSSSBBBDK",
    "KDBBBSSBBBBDK",
    "KDBBBBBBBBDDK",
    "KDBBBBBBBDDK.",
    "KDDDBBBDDDDK.",
    ".KKDDDDDDDDK.",
    "...KKDDDDKK..",
    ".....KKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 7, 1, 1);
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
    const t = frame % 54;
    const k=(t+19)%54;
    paint(rock);
    for(let i=0;i<3;i++){
      const u=k-i*9;
      if(u<0||u>=27)continue;
      const x=[18,31,24][i];
      if(u<17){
        const r=2+Math.round(u*.32), y=26-Math.round(u*.6);
        disc("M",x,y,r+1);
        disc("R",x,y,r);
        disc("o",x,y-1,r-1);
        disc("G",x-1,y-2,Math.max(1,r-3));
        line("F",x-2,y-r+1,x,y-r+1);
      }else{
        const j=u-17;
        for(const side of [-1,1]){
          const y=13-Math.round(j*(8-j)/3);
          disc("R",x+side*j,y,2);
          disc("G",x+side*j,y-1,1);
        }
      }
    }
    if(k>=27){
      const u=k-27;
      const x=Math.min(56,31+Math.round(1.2*u));
      const y=u<16?25+Math.round(.19*u*u-1.2*u):51-Math.round(4*Math.abs(Math.sin((u-16)*.3)));
      turn(stone,0,0,u*.36*180/Math.PI,x,y,true);
    }
    return canvas;
  };
})();
return lavarock_iso;
},
function(){
const sextant_iso = (() => {
  // 航海士の六分儀　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", F: "#fff4cf", n: "#bcf4ff"
  };
  const frameGold = { x: -4, y: 2, rows: [
    "...............................K.................................",
    "..............................KOK................................",
    ".............................KYOOK...............................",
    "............................KGGYOOK..............................",
    "...........................KGHGGYOOK.............................",
    "...........................KYHHGGYOOK............................",
    ".....................KK...KYGGHHGYGOOK...........................",
    "..................KKKKKK.KYGGOOHGGYOOKKK.........................",
    "...............KKKKKKBBKKGYGOOHHHGGKKKKKKK.......................",
    "............KKKKKKBBBBAAKKGGOOHKHHKOYOOOKKKKK....................",
    "..........KKKKKBBBBAAAAAAAKOOHK.KKYYYYYOOOKKKKKK.................",
    ".........KKKBBBBBAAAAAAnnABKHHKKKGYYYYYYYOObbKKKKKKKKKKK.........",
    "........KKBBBBAAAAAAnnnnbABKHK.KKYYYYYYYYGOOnbbbKKKKKKKKKK.......",
    "........KKBBAAAAnnnWnnnbbABKK.KKHGYYYYYYYYOOnnnnbbbOOOOOKKK......",
    "........KKBBAAnnnnWnnnbbbABKK.KKHGYYYYYYYGOOHnnnnnYYYYYOOOKKK....",
    "........KKBBAAnnWWnnnbbbbABKK.KKHGGYYYYYYGOOHnnnnYYYYYYHHHHKKK...",
    "........KKBBAAnWnnnnbbbbbABKK..KKHGGGYYGGGOOHnnnGYYYYYHHaaaaHKK..",
    "........KKBBAAWnnnbbbbbCnABKK..KKHHGGGGGGOOHcnnnGYYYYHHaaacaaHKK.",
    "........KKBBAAnnnbbbbbCnnABKK...KKHHOOOOOOHHcccHGYYYYHHaccaccaKK.",
    "........KKBBAAnnbbbbbCnnnABKK....KKHHHHHHHHabbcHGYYYHHHaaaaaaaKK.",
    "........KKBBBAnbbbbCCnnnnABKK.....KKKHHHHKaaaaaHGGYYHHHaaaaaaaHKK",
    "........KKBBBAbbbbCnnnnnnABKKKKKKKKOOKKKKOKKKaaaHGGYYHHaaaaaaaHKK",
    "........KKBBBAbbbCnnnnnAAABKOOOOOOYYYYYYYYGGGKKKHHGGGHHaaaaaaaKK.",
    "........KKBBBAbbCnnnAAAABBBKYYYYYYGGGGGGGGGGGGOOKHHGGHHHaaaaaaKK.",
    "........KKBBBAbnAAAAABBBBKKGGGGGGGGGGGGGGGOOOOOHHKHHOOHHHaaaaKK..",
    ".........KKBBAAAAABBBBKKKGGGGGGGGGOOOOOOOOOHHHHHGGKHHHHHHHHHKK...",
    "..........KKBAABBBKKKKGGGGOOOOOOOOOHHHHHHHHHKKKHHGGKKHHHHKKKKK...",
    "...........KKBBKKKOOOOOOOOOHHHHHHHHHKKKKKKKK...KHHGGYKKKKKKKKHK..",
    "..........KYGKKOOOOHHHHHHHHHKKKKKKKK............KHHGGYOOK.KKHYHK.",
    ".........KGYGOHHHHHHKKKKKKKK.....................KHHGYGOOKHHYGHK.",
    ".........KYGGOOHKKKK..............................KHGGYOOKYHGYHK.",
    "........KYGGOOHK...................................KHGGYOHGHYYHK.",
    ".......KYGGOOHHK...................................KHHGHHYYYHGHK.",
    "......KGYGOOHHK.....................................KHHYHGYYHGHK.",
    ".K....KYGGOOHK.....................................KHHYGGHGGGHHK.",
    "KHK..KYGGOOHK.....................................KHHYGYYHGGTHHK.",
    "KYHKKYGGOOHHK...................................KKHYHGYYYGHTTOHK.",
    "KGYHHHGOOHHK.................................KKKHHYGYHYGGGTTOHHK.",
    "KYGHYYHHOHK................................KKHHHYHGYYHGGGTOOHHHK.",
    "KYYHGGYHHKK.K.............................KHHHYYGHYYGGHTTTHHHHHK.",
    "KGYHYYGHYHHKHKK.......................KKKKHYYHGGYYHGGGHTTOHHHHK..",
    "KGHYYYHYGYHHYHHKKK..K..............KKKHHHHHGGHYYYYHGTTTOOHHHHK...",
    "KTHGGGHYYGHYGYHHHHKKHKKKK...KKKKKKKHHHHYYYHYYYHYGGGTTTOHHHHKK....",
    "KTHGGGGGYYHGYGHYYHHHYHHHHKKKHHHHHHHHYYHGGGYHYGHGGGTTOOHHHHHK.....",
    "KOTTTTGGGHYYYHYGGHYYGHYYHHHHHYYHYYYHGGHYYYYHGGHGTTTOHHHHHHK......",
    "KHOTTTTTGHGYGHYYYHGGYHGGHYYYHGGHGGGYHYYHYYGGGTTTTTOHHHHHKK.......",
    ".KHOOOTTTHGGGGGYHYYYYHYYHGGGHYYHYYYYHYGHGGGTTTTTOOHHHHHK.........",
    ".KHHHHOOTTTGTGGGHGYYGHYYHYYYHYYHYYYGGGGHGGTTTOOOHHHHHKK..........",
    "..KHHHHHOTTTTTTGHGGGGGGGHYYYGGGHGGGGGGTTTTTOOHHHHHHHK............",
    "...KHHHHHOOTOTTTTTGGTGGGHGGGGGGHGGGTTTTTTTOHHHHHHHHK.............",
    "....KKKHHHHOHOOTTTTTTTTTTGGGTTTTTTTTTTOOOOHHHHHHHKK..............",
    ".......KKHHHHHHOOOTTOTTTTTTTTTTTTTTOOOHHHHHHHHKKK................",
    ".........KHHHHHHHHOOHOOOOTTTOOOOOOOHHHHHHHHHKK...................",
    "..........KKHKHHHHHHHHHHHOOOHHHHHHHHHHHHHHHK.....................",
    "............K.KKHHHHHHHHHHHHHHHHHHHHHHHKKKK......................",
    "................KKKHHKHHHHHHHHHHHHHHKKK..........................",
    "...................KK.KKKKHHHKKKKKKK.............................",
    "..........................KKK...................................."
  ] };
  const arm = { x: 20, y: 3, rows: [
    "......KKK......",
    ".....KOOOK.....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGOOHK....",
    "....KHGYOHK....",
    "...KKYYYYYKK...",
    ".KKYYHYYYHYYKK.",
    "KFYYHHYYYHHYYFK",
    "KOFFYHYYYHYFFGK",
    "KOOOFFYYYFFGGGK",
    "KOOOOOFFFGGGGGK",
    "KHOOOOOYGGGGGHK",
    "KHHHOOOYGGGHHHK",
    ".KHHHHOYGHHHHK.",
    "..KKHHHHHHHKK..",
    "....KKHHHKK....",
    "......KKK......"
  ] };
  const hub = { x: 19, y: -1, rows: [
    ".....KKKKKKK.....",
    "...KKYYYYYYYKK...",
    "..KYYYYYYYGOYYK..",
    ".KYYYYYYYYGGOYYK.",
    ".KYYYYWWWCAGGOYK.",
    "KYGYYWWWWCCBOOGYK",
    "KGGGYCCCCCABOOGGK",
    "KGGGGACCAABDOHGGK",
    "KGGOGGBBBDDOHHGHK",
    "KGGGOOOOOOHHHGGHK",
    "KOGGGHHHHHHHGGOHK",
    "KOGGGGGGGGGGGOOHK",
    ".KGGGGGGGGGGGOHK.",
    ".KGGGGGGGGGGOHHK.",
    "..KGGGGGGGGOOHK..",
    "...KKGGGGGGOKK...",
    ".....KKKKKKK....."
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
    const a=Math.max(-1,Math.min(1,1.38*Math.cos(t*Math.PI/30)));
    paint(frameGold);
    turn(arm,27,6,.52*a*180/Math.PI,0,-Math.round(3*Math.sin(.52*a)),true);
    paint(hub);
    if(t>22&&t<35)star(15,19,1+Math.round(2*Math.sin((t-22)*Math.PI/13)),"W");
    return canvas;
  };
})();
return sextant_iso;
},
function(){
const shopprice_iso = (() => {
  // お店の値下げ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", m: "#571e33", p: "#ff635d",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    n: "#bcf4ff"
  };
  const label = { x: 0, y: 0, rows: [
    "..................................KKKKKK.........",
    "..............................KKKKOOOOOOKK.......",
    ".............................KOOOOTTTTOOOOKK.....",
    "............................KOTTTTOOOOTTOOOOKK...",
    "...........................KOTOOOOOOHHOOTTOOOOK..",
    "..........................KHTOOOHHHHHHHHOOTTOOHK.",
    "..........................KOTOOHHHHHKKHHHHOTOOHK.",
    ".........................KOTOOOHKKKK..KKHHHTOOOK.",
    "........................KOTOOOHHK.......KKHOTOOHK",
    ".......................KHTOOOHHK.........KHHTOOHK",
    ".......................KHTOOHHK...........KHTOOHK",
    ".......................KHTOOHKKKKKKKKKK...KOTOOHK",
    "......................KEEEEEEEEEEEEEEEEK.KHHOHOHK",
    ".....................KEEppppppppppppppEEKKHOHHHHK",
    "....................KEEpPPPPPPPPPPPPPRREEOHOHHHK.",
    "...................KEEpPpppppppRRRRRRRRREHOHHHHK.",
    "..................KEppPpppRRRRRRRIIIRRRHOOHHHHK..",
    ".................KEppPpRRRRRRRRIIIIIIHOOHHHHEK...",
    "................KEpPPpRRRRRRRRIIIDDHOOHHHHHEEEK..",
    "...............KEpPppGRRRRRRRRIIDHOOHHHHHRRREEK..",
    "..............KEpGGGYYYYYGRRRHIIDHHHHHHHRRRREEK..",
    ".............KEGGGYYGGGGGGGGRHIIDHHHHIIHRRRREEK..",
    "...........KKEGGYGGGYYGGGGGGGHIIIDDDIIIHRRRREEK..",
    "..........KEpGYYGYYYOOGGGGGGGGHIIIIIIIHRRRRREEK..",
    ".........KEpGYGGYOOOOOOOGGGGGGHHHIIIHHHRRRRREEK..",
    "........KEpGYGGGYOOOOOOOOGGGGGGHHHHHHHRRRRRREEK..",
    ".......KEpOGYHGYOOGGYGGOOOGHGGGHRRRRRRRRRRRREEK..",
    "......KEpPGYGGYOOGGYFYGGOOGGGGGORRRRRRRRRRRREEK..",
    ".....KEpPHGYGGGOGGGFYYYGGOGGHGGORRRRRRRRRRRREEK..",
    "....KppPpOYGHGGOGGFYYYYYGOGGHGGOHRRRRRRRRRRREEK..",
    "...KppPppOGGHGGOGYYYYYYGGOGGHGGOHRRRRRRRRRRREEK..",
    "..KppPppROGGHGGOGGYYYYYGGOGGHGGORRRRRRRRRRREEEK..",
    ".KpppppRHOGGHHGOGGGYYYGGGOGHHGOHRRRRRRRRRREEEEK..",
    "KEERppRRHOGGHHGGOGGGYGGGOGGHHGOHRRRRRRRREEEEEEK..",
    "KMEERRRRRHOGHHHGGOGGGGGOGGHHGOOHRRRRRRREEEEEEmK..",
    "KMMEERRRRHOGGHHHGGGOOOGGGHHHOOHRRRRRRREEEEEEmmK..",
    "KMMMEEERRHHOGHHHHHGGGGGGHHHHOHHRRRRRREEEEEmmmmK..",
    "KMMMMEEEMRHOOGHHHHHHHHHHHHHOHHRRRRRREEEEEmmmmmK..",
    ".KMMMMEEEMHHOOOHHHHHHHHHHHOHHRRRRREEEEEEmmmmmK...",
    "..KMMMMMEEMHHOOOHHHHHHHHOOHHRRRRREEEEEmmmmmmK....",
    "...KMMMMMEERHHHOOOOOOOOOHHRRMRRREEEEEmmmmmKK.....",
    "....KMMMMMEEEMHHHHHHHHHHRRRMRRREEEEEmmmmmK.......",
    ".....KMMMMMEEEMMRHHHHRRRRMMRREEEEEmmmmmmK........",
    "......KKMMMMEEERMRRRRRRRMRRREEEEEmmmmmKK.........",
    "........KMMMMEEERMRRRRRMRRREEEEEmmmmmK...........",
    ".........KMMMMEEERMMRMMRRREEEEmmmmmmK............",
    "..........KMMMMEEEERMRRRREEEEmmmmmKK.............",
    "...........KMMMMEEEERRREEEEEmmmmmK...............",
    "............KMMMMMEEEREEEEmmmmmmK................",
    ".............KMMMMMEEEEEEmmmmmKK.................",
    "..............KMMMMMEEEEmmmmmK...................",
    "...............KMMMMmEmmmmmmK....................",
    "................KKMMmmmmmmKK.....................",
    "..................KMmmmmmK.......................",
    "...................KmmmmK........................",
    "....................KmKK.........................",
    ".....................K..........................."
  ] };
  const arrow = { x: 26, y: 27, rows: [
    "....................KKK...........",
    "................KKKKbbbK..........",
    "............KKKKbbbbccbaK.........",
    ".........KKKbbbbcnnnccbaK.........",
    "........KbbbcnnnnnndccbaaK........",
    "........KbnnnnnnnnndccbaaK........",
    "........KbnnnnnnnnddccbaaK........",
    "........KbnnnnnnndddccbaaK........",
    "........KbnnnnnnndddccbaaK........",
    "........KbnnnnnnddddccbaaK........",
    "........KbnnnnddddddccbaaK........",
    "........KbnnddddddddccbaaK...KK...",
    "........KbddddddddddccbaaKKKKbbK..",
    "........KbddddddddddccbaabbnnbaaK.",
    "........KbdWddddddddccbnnnnccbaaK.",
    "........KbdWddddddddcnncccccbaaaaK",
    "....KKKKbbWWddddddddcccccccbaaaaK.",
    ".KKKbbWWWWddddddddccccccccbbaaaaK.",
    "KbbWWWcccccdddccccccccccccbaaaaK..",
    ".KbccccccccccccccccccccccbaaaaK...",
    ".KaaccccccccccccccccccccbbaaaaK...",
    "..KaabcccccccccccccccccbbaaaaK....",
    "...KaabbccccccccccccccbbaaaaK.....",
    "....KKaabbcccccccccccbbbaaaaK.....",
    "......KaabbccccccccccbbaaaaK......",
    ".......KaaabbcccccccbbaaaaK.......",
    "........KKaabbbccccbbbaaaaK.......",
    "..........KaaabbbcbbbaaaaK........",
    "...........KKaabbbbbaaaaK.........",
    ".............KaabbbbaaaaK.........",
    "..............KKaabaaaaK..........",
    "................KaaaaaK...........",
    ".................KaaaaK...........",
    "..................KKaK............",
    "....................K............."
  ] };
  const coin = { x: 11, y: 23, rows: [
    "......KKKKKK.......",
    ".....KGGGYYGKK.....",
    "....KGYYYOOGGGK....",
    "...KGYOOOOOOOGGK...",
    "..KGGYOOOOOOOOGGK..",
    ".KHGYOOGGYGGOOOGHK.",
    ".KGYOOGGYFYGGOOGGK.",
    ".KGGOGGGFYYYGGOGGHK",
    "KHGGOGGFYYYYYGOGGHK",
    "KHGGOGYYYYYYGGOGGHK",
    "KHGGOGGYYYYYGGOGGHK",
    "KHHGOGGGYYYGGGOGHHK",
    "KHHGGOGGGYGGGOGGHHK",
    "KHHHGGOGGGGGOGGHHK.",
    ".KHHHGGGOOOGGGHHHK.",
    ".KHHHHHGGGGGGHHHHK.",
    "..KHHHHHHHHHHHHHK..",
    "...KHHHHHHHHHHHK...",
    "....KHHHHHHHHKK....",
    ".....KKKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const k=(t+34)%60;
    const a=.13*Math.sin(k*Math.PI/30);
    turn(label,34,4,a*180/Math.PI,0,0,true);
    if(k>14&&k<37){
      const age=k-14;
      const y=Math.round(Math.min(24,age*age*.12)-(age>14?4*Math.sin((age-14)*Math.PI/8):0));
      turn(coin,20,32,.25*age*180/Math.PI,Math.round(age*.18),y,true);
    }
    const jump=Math.max(0,1-((k-35)/7)**2);
    paint(arrow,0,-Math.round(6*jump));
    if(k>=10&&k<16)star(15,24,2,"W");
    return canvas;
  };
})();
return shopprice_iso;
},
function(){
const reorder_iso = (() => {
  // 項目を並べ替える　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#237942", U: "#4db349",
    l: "#cef58a", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff"
  };
  const blue = { x: -2, y: -8, rows: [
    "........................................KKKKK.K...",
    "..................................KKKKKKdddccKbK..",
    "............................KKKKKKdddddddddddccbK.",
    ".....................KKKKKKKdddddddddddddddddcccK.",
    "...............KKKKKKdddddddddddddddddddddddddccbK",
    ".........KKKKKKddddddnnnnnndddddddddddddccccccccbK",
    "......KKKddddddnnnnnndddddddddddddccccccncccccccbK",
    "....KKccdnnnnnndddddddddddddcccccccnnnnnncccccccbK",
    "...KbcnnnddddddddddddccccccccccccccnnnnnbccccccbbK",
    "..KbccdddddddddccccccccccccccccccccbbbbbccccccbbaK",
    "..KccddddcccccccccccccccccccccccccccccccccccccbbK.",
    ".KaccccccccccccccccccdddddddcccccccccccccccccbbaK.",
    ".KbccccccccccccddddddcccccccccccccccccccbbbbbbaK..",
    ".KbccccccddddddcccccccccccccccccccbbbbbbbbbbbaaK..",
    "KabcccccdcccccccccccccccccccbbbbbbbbbbbbaaaaaaK...",
    "KabbcccccccccccccccccbbbbbbbbbbbbbaaaaaaaaaaaK....",
    "KabbbccccccccccbbbbbbbbbbbbbaaaaaaaaaaaaaaaaK.....",
    "KaabbbcccbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaKKKKK......",
    "KaaabbbbbbbbbbbaaaaaaaaaaaaaaaaaaKKKKKK...........",
    "KaaaaabbbaaaaaaaaaaaaaaaaaaKKKKKK.................",
    ".KaaaaaaaaaaaaaaaaaaKKKKKKK.......................",
    "..KaaaaaaaaaaaKKKKKK..............................",
    "...KKaaaKKKKKK....................................",
    ".....KKK.........................................."
  ] };
  const yellow = { x: -2, y: 11, rows: [
    "........................................KKKKK.K...",
    "..................................KKKKKKYYYGGKOK..",
    "............................KKKKKKYYYYYYYYYYYGGOK.",
    ".....................KKKKKKKYYYYYYYYYYYYYYYYYGGGK.",
    "...............KKKKKKYYYYYYYYYYYYYYYYYYYYYYYYYGGOK",
    ".........KKKKKKYYYYYYFFFFFFYYYYYYYYYYYYYGGGGGGGGOK",
    "......KKKYYYYYYFFFFFFYYYYYYYYYYYYYGGGGGGFGGGGGGGOK",
    "....KKGGYFFFFFFYYYYYYYYYYYYYGGGGGGGFFFFFFGGGGGGGOK",
    "...KOGFFFYYYYYYYYYYYYGGGGGGGGGGGGGGFFFFFOGGGGGGOOK",
    "..KOGGYYYYYYYYYGGGGGGGGGGGGGGGGGGGGOOOOOGGGGGGOOHK",
    "..KGGYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGOOK.",
    ".KHGGGGGGGGGGGGGGGGGGYYYYYYYGGGGGGGGGGGGGGGGGOOHK.",
    ".KOGGGGGGGGGGGGYYYYYYGGGGGGGGGGGGGGGGGGGOOOOOOHK..",
    ".KOGGGGGGYYYYYYGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOHHK..",
    "KHOGGGGGYGGGGGGGGGGGGGGGGGGGOOOOOOOOOOOOHHHHHHK...",
    "KHOOGGGGGGGGGGGGGGGGGOOOOOOOOOOOOOHHHHHHHHHHHK....",
    "KHOOOGGGGGGGGGGOOOOOOOOOOOOOHHHHHHHHHHHHHHHHK.....",
    "KHHOOOGGGOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHKKKKK......",
    "KHHHOOOOOOOOOOOHHHHHHHHHHHHHHHHHHKKKKKK...........",
    "KHHHHHOOOHHHHHHHHHHHHHHHHHHKKKKKK.................",
    ".KHHHHHHHHHHHHHHHHHHKKKKKKK.......................",
    "..KHHHHHHHHHHHKKKKKK..............................",
    "...KKHHHKKKKKK....................................",
    ".....KKK.........................................."
  ] };
  const green = { x: -2, y: 30, rows: [
    "........................................KKKKK.K...",
    "..................................KKKKKKlllUUKNK..",
    "............................KKKKKKlllllllllllUUNK.",
    ".....................KKKKKKKlllllllllllllllllUUUK.",
    "...............KKKKKKlllllllllllllllllllllllllUUNK",
    ".........KKKKKKllllllWWWWWWlllllllllllllUUUUUUUUNK",
    "......KKKllllllWWWWWWlllllllllllllUUUUUUWUUUUUUUNK",
    "....KKUUlWWWWWWlllllllllllllUUUUUUUWWWWWWUUUUUUUNK",
    "...KNUWWWllllllllllllUUUUUUUUUUUUUUWWWWWNUUUUUUNNK",
    "..KNUUlllllllllUUUUUUUUUUUUUUUUUUUUNNNNNUUUUUUNNVK",
    "..KUUllllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUNNK.",
    ".KVUUUUUUUUUUUUUUUUUUlllllllUUUUUUUUUUUUUUUUUNNVK.",
    ".KNUUUUUUUUUUUUllllllUUUUUUUUUUUUUUUUUUUNNNNNNVK..",
    ".KNUUUUUUllllllUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNVVK..",
    "KVNUUUUUlUUUUUUUUUUUUUUUUUUUNNNNNNNNNNNNVVVVVVK...",
    "KVNNUUUUUUUUUUUUUUUUUNNNNNNNNNNNNNVVVVVVVVVVVK....",
    "KVNNNUUUUUUUUUUNNNNNNNNNNNNNVVVVVVVVVVVVVVVVK.....",
    "KVVNNNUUUNNNNNNNNNNNNVVVVVVVVVVVVVVVVVVKKKKK......",
    "KVVVNNNNNNNNNNNVVVVVVVVVVVVVVVVVVKKKKKK...........",
    "KVVVVVNNNVVVVVVVVVVVVVVVVVVKKKKKK.................",
    ".KVVVVVVVVVVVVVVVVVVKKKKKKK.......................",
    "..KVVVVVVVVVVVKKKKKK..............................",
    "...KKVVVKKKKKK....................................",
    ".....KKK.........................................."
  ] };
  const hand = { x: 25, y: 13, rows: [
    ".............K.....................",
    "...........KKAKK...................",
    "..........KWWWAAK..................",
    ".........KCWWWCABK.................",
    ".........KCWWWCAAK.................",
    ".........KCWWWCAAK.................",
    ".........KCWWWCAAK.................",
    ".........KCWWWCAAK.................",
    ".........KCWWWCAAK.................",
    ".........KCWWWCAAKKKKK.............",
    ".........KCWWWCAAWWWAAK............",
    ".........KCWWWCABWWWAABK...........",
    ".........KCWWWCACWWWCABKKKK........",
    ".........KCWWWCABWWWCABKWAAK.......",
    "....KKK..KCWWWCABWWWCABWWWAAK......",
    "...KAAAK.KCWWWCABWWWCABWWWAABKKK...",
    "..KWWWAAKKCWWWCABWWWCABWWWAABWAAK..",
    ".KCWWWWAAKCWWWCABWWWCABWWWABWWWAAK.",
    "KBCWWWWWAACWWWCABWWWCABWWWABWWWAABK",
    "KBCCWWWWWACCCCCCCWWWCABWWWABWWWAABK",
    "KBBCCWWWWWWWWWWCCCCCCCCCCCABWWWAABK",
    ".KBBCCWWWAAWWWWWWWWWWWWWWCCCCCCCABK",
    "..KBBCCWWAAWWWWWWWWWWWWWWWWWWWWCABK",
    "...KBBCCWWAAWWWWWWWWWWWWWWWWWWWCABK",
    "....KBBCCWAAWWWWWWWWWWWWWWWWWWCAABK",
    ".....KBBCCAACWWWWWWWWWWWWWWWWWCAABK",
    "......KBBCCAAWWWWWWWWWWWWWWWWCCABBK",
    ".......KBBCAACWWWWWWWWWWWWWWWCCABK.",
    "........KBBAACWWWWWWWWWWWWWWCCAAK..",
    ".........KBBAACWWWWWWWCCCCCCCCAK...",
    "..........KBAqqqqqqqqqqqqqqqqAAK...",
    "...........KqaaaaaaaaaaaaaaaaqAK...",
    "...........KqabcccccccccccbbaqK....",
    "...........KqabbbbbbbbbbbbbbaaqK...",
    "...........KqabbbbbbbbbbbbbbbaqK...",
    "............KqabbbbbbbbbbbbbbaqK...",
    "............KqabbbbbbbbbbbbbbaaqK..",
    "............KqabbbbbbbaaaaaaaaaqK..",
    "............KqaaaaaaaaaqqqqqqqqK...",
    ".............KqqqqqqqqqKKKKKKKK....",
    "..............KKKKKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 16, 1, 1);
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
    const k=(t+16)%60;
    const p=Math.max(0,Math.min(1,(k-12)/12,(53-k)/12));
    const dx=-Math.round(4*Math.sin(p*Math.PI));
    const dy=Math.round(19*p);
    paint(green);
    paint(blue,-dx,dy);
    paint(yellow,dx,-dy);
    const press=Math.max(0,Math.min(1,(k-3)/6,(38-k)/6));
    const release=Math.max(0,1-Math.abs(k-33)/6);
    paint(hand,dx-1,3-dy+Math.round(release*5-press));
    return canvas;
  };
})();
return reorder_iso;
}
]);
