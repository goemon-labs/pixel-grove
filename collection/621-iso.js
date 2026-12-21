window.pixelBatch("621-iso",[
function(){
const teapicker_iso = (() => {
  // 新茶の摘み手　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const picker = { x: -2, y: -2, rows: [
    ".....................KKKKKKKKKKK................",
    "...................KKBBBBBBBBBBBKK..............",
    ".................KKBBWWWWWWWWWWCBBKK............",
    "...............KKBBWWWWWWWWWWWWWWCBBKK..........",
    "..............KBBWWWWWWWWWWWWWWWWWCCBBK.........",
    ".............KBWWWWWWWWWWWWWWWWWWWWCCCBK........",
    "............KBWWWWWWWWWWWWWWWWWWWWWWCCCBK.......",
    "...........KBWWWWWWWWWWWWWWWWWWWWWWWCCCABK......",
    "..........KBWWWWWWWWWWWWWWWWWWWWWWWWCCCCABK.....",
    ".........KBWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAABK....",
    ".........KBWWWWWWWWWWWWWWWWWWCCCCCWWCCCCAABK....",
    "........KBWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCAASBK...",
    "........KBWWWWWWWWCCCCCCCCCCCCCCAAAACCCCAAABK...",
    "........KBWWWWWWWCCCCCCCAAAAAAAACCCCAACCCCABK...",
    ".....K.KBWWWWWWWCCCCAAAACCCCCCCWWCCCCCAACCCBK...",
    "....KBKKBWWWWWWCCCCACCCCCCCCCWWCCCCCCCCCAACCBK..",
    "...KBCBKBCWWWWWCCCACCCCCCCWWWCCCCCCCCCCCCCCCBK..",
    "...KBCCBBCWWWWWWCCCCCCCCWWCCCCCWCBBBBBBBCCCCCBK.",
    "...KBCCCBCWWWWWWCCACCCCWCCCCWWCBBKKKtttKBBBBCCBK",
    "...KBCCCCCWWWWWWCCASCCWCCCWWBBBKKKKtttttKsssBBK.",
    "....KBCCCCCWWWWCCCASCWCCCWBBtKKKKKttttttsssssHK.",
    "....KBCCCCCCWWCCCCASWCCCCBKKtttKKttttttsKKsssHK.",
    "....KBCCCCCCCCCCCAASCCCCBKKttKKKttttttsKKWKssHK.",
    "...KKBCCCCCCCSCAAASSCCCBKKKtKKWWKttttssKKKKssHK.",
    "..KLLKBBCCCSSCAAASSCCCBKKKttKKWWKtttsssKHHKsHHK.",
    "..KLLLKKBSSCCCCSSSCCCBKKKKttKKKKKttsssssKKssHHK.",
    ".KOULKBBSCCCCCCSSCCCBttKKtttKHHHKssssssssssHHHK.",
    "KOOYKBCCCCCCCCCCAACABttsHttttKKKssssssssssPPHK..",
    ".KOOYKBBBBBCCCCCBSAABssHHssssssssssssssssHHHHK..",
    ".KGOOYKKKKKBBBBBqBBSBHHHsssPPPPsssssHssHHHHHK...",
    ".KOGOOOYYYYKKKKKDDDBqqsssssPPPPssssssHHHHHHK....",
    ".KOOGGOOOOOYYYYYKDDDDDDssssssssssssssHHHHHK.....",
    ".KOOJJGOOOOOOOOOOKKDDDDDHsssssssssHHHHHHHK......",
    ".KHOIJGGIJGOOOOOOKbKKDDDDDHHHHHHHHHHHHHKK.......",
    ".KTHHJGGIJGGGIJGKbbbbKKKDDDDHHHHHHHHHKK.........",
    ".KOTTHHGIJGGGIJGKbbbbbbbKKKKKKKKKKKKKaK.........",
    ".KOOITTHHHHHHHHHKaabbbbbbbCbbbCbbCbaaaaK........",
    ".KOOIJGTTTTTTTTTKaMMabbbbbbbbbbCbCbaaMMK........",
    ".KHOIJGGIJGGGIJGKMRRMMMbbbbbbbbbCMMMMRRMK.......",
    ".KTHHJGGIJGGGIJKMMMMRRRMMMaaaMMMMRRRRMMMMK......",
    ".KOTTHHGIJGGGIJKaMMMMMMRRRMMMRRRRMMMMMMMK.......",
    ".KOOITTHHHHHHHHKaaMMMMMMMMRRRMMMMMMMMMMaK.......",
    ".KOOIJGTTTTTTTTKaaaaMMMMMMMMMMMMMMMMMaaaK.......",
    ".KHOIJGGIJGGGIJKaaaaaaaMMMMMMMMMMbbaaaaaK.......",
    ".KTHHJGGIJGGGIJKaaaaaaaabbMMMcbbbbbaaaaaK.......",
    ".KOTTHHGIJGGGIJKaaaaaacabbbbbbCbbcbbaaaaaK......",
    ".KJOITTHHHHHHHKaaaaaaaaCabbbbbbbbbCbaaaaaK......",
    ".KJJIJGTTTTTTTKaaccaaaaaabbbbbbbbbbbccaaaK......",
    "..KJOOGGGGGGGGKaaaaccaaaabbbbbbbccccbaaaK.......",
    "...KOOOOOOGGGGGKKaaaacccaabbccccbbaaaaKKK.......",
    "....KKOOOOOOOOOJKKKKKaaaccccbaaaaaaaKKDDKK......",
    "......KKKKOOOOOKKDDDDKKKKaaaaaaaaaKKDDDDKK......",
    "..........KKKKK.KDDDDDDDDKKKKaaaKKDDDDKKKK......",
    "................KDDDDDDDDDK.KKKKKKKKKKKKK.......",
    "................KDDDDDDDDDKK.KKKKKKKKKKK........",
    "................KDDDBBBBBDDDK...KKKKK...........",
    "...............KKDDDDDDDDDDDKK..................",
    "...............KKDDDDDDDDDDDKK..................",
    "...............KKKKDDDDDDDKKKK..................",
    "................KKKKKKKKKKKKK...................",
    ".................KKKKKKKKKKK....................",
    "....................KKKKK......................."
  ] };
  const bush = { x: 25, y: 37, rows: [
    ".....KKKKKKKKKK......................",
    "...KKVVVVVVVVVVKK...KKKKKKKKKK.......",
    "..KVVLLLVVLLLUUVVKKKVVVVVVVVVVKK.....",
    ".KVLLLLVLLLLLLUVVVVVLLLVVLLLUUVVK....",
    "KVULLLVULLLLLVVLLVLLLLVLLLLLLUUNVK...",
    "KVLLLLVLLLLLVLLLVULLLVVVVVVVVVVVNVK..",
    "KVULLLVULLLVULLLVLLLVVLLLVVLLLUUVVK..",
    "KVUUUUVUUUUVVVVVVVVVLLLLVLLLLLLUUNVK.",
    "KVNUUUVVVVVVLLLVVLVUVVVVVLLLLLLUUNNVK",
    ".KVNNVVLLVLLLLVLLLVVUUUNNVVVVVUUUNNVK",
    "..KVVLLLVULLLVUVVVUUUUUVVUUUNNVVUNVVK",
    "..KVULLLVLVVVVVUVNUUUUVUUUUUUNNNVNVVK",
    "..KVLLLLVVUUVUUUVUUUUVNUUUUUUNNNNVVVK",
    "..KVUVVVUUUVNUUUVNUUUVUUUUUUNNNNNVVK.",
    "..KVVUVNUUUVUUUUVNNNNVNUUUUNNNNNVVK..",
    ".KVUUUVUUUUVNUUUVNNNNVNNNNNNNNNNVVK..",
    "KVNUUUVNUUUVNNNNNVNNNVNNNNNNNNNVVVK..",
    "KVUUUUVNNNNVNNNNNNVVVVVNNNNNNVVVVK...",
    "KVNUUUVNNNNNVNNNNNNVVVVVVVVVVVVVK....",
    "KVNNNNNVNNNNNVVVVVVVVVKKKVVVVVKK.....",
    "KVNNNNNNVVVVVVVVVVVVKK...KKKKK.......",
    ".KVNNNNNNVVVVVVKKKKK.................",
    "..KVVVVVVVVVKKK......................",
    "...KKVVVVVKK.........................",
    ".....KKKKK..........................."
  ] };
  const shoot = { x: 32, y: 25, rows: [
    "...................KKK..",
    "..................KVVVK.",
    "..KK............KKVUUUVK",
    ".KVVKKKK.......KVVUYUUVK",
    "KVUUVVVVKK....KVUUYLUUVK",
    "KVULUUUUVVK..KVUUYLUUVK.",
    ".KVULUUUUUVKKVUUUYLUUVK.",
    ".KVUULUUUUUVKVUUYLUUUVK.",
    ".KVUUULUUUUUVVUYLUUUUVK.",
    "..KVUUULUUUUVUUULUUUVK..",
    "..KVUUUULUUUUUULUUUUVK..",
    "...KVUUUULUUUULUUUUVK...",
    "....KVVUUULUULUUUVVK....",
    ".....KKVVUULULUVVKK.....",
    ".......KKVVULVVKK.......",
    ".........KVVVVVK........",
    ".........KVVVVVK........",
    ".........KVVVVVK........",
    ".........KVVVVVK........",
    ".........KVVVVVK........",
    ".........KVVVVVK........",
    "..........KVVVK.........",
    "...........KVK..........",
    "............K..........."
  ] };
  const fist = { x: 36, y: 35, rows: [
    "......KKK.....",
    "..KKKKtttKK...",
    ".KFFFtsFttsK..",
    "KtFFFttHFttsK.",
    "KtFFttsHtttssK",
    "KstttssHttsssK",
    ".KHssHHtttsssK",
    ".KttttttssssHK",
    ".KssttssssssHK",
    "..KsssssssHHK.",
    "...KsssssHHK..",
    "....KKHHHKK...",
    "......KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 56;
    const reach=pulse(t,3,13,33,48),pick=pulse(t,14,24,32,46);
    const dx=-Math.round(13*(1-reach)+6*pick),dy=-Math.round((1-reach)*5+pick*10);
    paint(picker);
    paint(bush);
    paint(shoot,3-Math.round(6*pick),3-Math.round(10*pick));
    stroke(20,35,43+dx,41+dy,10,"K");
    stroke(20,35,43+dx,41+dy,8,"a");
    stroke(20,33,43+dx,39+dy,4,"b");
    stroke(19,32,22,32,2,"c");
    paint(fist,dx,dy);
    return canvas;
  };
})();
return teapicker_iso;
},
function(){
const magnetbeetle_iso = (() => {
  // 磁石のコガネムシ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", d: "#64ceff", n: "#bcf4ff",
    f: "#49266a"
  };
  const legs = { x: -3, y: 22, rows: [
    "..............................................K..........",
    "............K...............................KKGKK........",
    "..........KKGKK...........................KKYYYGGK.......",
    ".........KYYYGGK........................KKOOYYYGGK.......",
    ".........KYYYGGOKK...................KKKOOGGYYGGOHK......",
    "........KGYYGGOHOOKK...............KKOOOGGOOGGGOOOOK.....",
    "........KOGGGOOGOOOOKK...........KKOOGGGOOOOOOOHHOOOK....",
    ".......KOGOOOHHOGGOOOOKK.......KKOOGGOOKKKHHHKHHOGOOOK...",
    "......KOGOOOHHHHOOGGOOOOK.....KOOGGOOOKOOOKKK.KKHOGOOOK..",
    "......KGOOOHKKKHHHOOGGOOK.....KGGOOOOHKGOOOOKK..KHOGOOOK.",
    ".....KOGOOHK...KKHHHOOOOHK...KHOOOOHHKHOGGOOOOKKKKHOGOOK.",
    "....KOGOOOHK..KKKKKHHHHHK.....KHHHHHKKKHOOGGOOOOGKKHOHOHK",
    "...KOGOOOHK.KKOOOOKKKHHK.......KHHKK...KHHOOGGYYYGGKHHHHK",
    "...KGOOOHKKKOOGGOOK..KK.........KK......KHHHOOYYYGGKKHKK.",
    "..KOGOOKKKOOGGOOOOHK.............KKK.....KKHHGYYGGOHKK...",
    ".KOGOKKGOOGGOOOOHHK....KKK......KOOOK......KKHGGGOOK.....",
    ".KGOKYYYGGOOOOHHHK....KOOOK.....KGOOK........KOOOHHOK....",
    "KHOHKYYYGGOOHHHKK....KOGOOK....KHGOOHK........KHHGOOK....",
    ".KHKGYYGGOHHHKK....KKOGOOOHK...KHGOOHK.........KHGOOHK...",
    "..KHKGGGOOHKK.....KOOGOOOHK....KHGOOOK.........KHGOOOK...",
    "...KHOOOHHK.....KKGGGOOOHK.....KHOGOOK.........KHOGOOK...",
    "...KOGOHHK.....KYYYGGOOHK.......KHGOOHK.........KHGOOHK..",
    "...KGOOOHK.....KYYYGGHHK........KHGGOHK.........KHOHOHK..",
    "..KHGOOHK.....KGYYGGOHK.........KYYYGGK..........KHHHHK..",
    "..KOGOOHK......KGGGOOK..........KYYYGGOK..........KHKK...",
    "..KGOOOHK......KOOOHHK.........KGYYGGOHOK..........K.....",
    ".KHGOOHK.......KHGHOOK..........KGGGOOOOOKK..............",
    ".KHOHOHK.......KHOGOOK..........KOOOHHGOOOOK.............",
    "..KHHHHK........KHGOOHK..........KKHHHOGGOOOK............",
    "...KHKK.........KHGOOHK............KKKHOOGOOK............",
    "....K...........KHGOOHK...............KHHOHOHK...........",
    "................KHGOOHK................KHHHHHK...........",
    "................KHOHOHK.................KKHKK............",
    ".................KHHHHK...................K..............",
    "..................KHKK...................................",
    "...................K....................................."
  ] };
  const body = { x: 0, y: 10, rows: [
    "...............KKKKKKKKK...........................",
    "............KKKhhhhhhhhhKKK........................",
    "..........KKhhhhgggghhhhhhgKK......................",
    "........KKhhhhgggggggggghhhhgKK....................",
    ".......KhhhggggggggggggggghhgggK...................",
    "......KhhgggggggggggggggggghhgggK..................",
    ".....KhhhhhffggggggggggggggghggggK.................",
    "....KhhhhfiiiffffggggggggggggggggfK................",
    "...KhhhfiihhhiiiifffggggggggggggggfK...............",
    "...KhfiihhhhhhhhhiigffggggggggggggfK...............",
    "..KhhihhhhhhhhhhhhhhggfgggggggggggffKKKK...........",
    "..KhhihhhWWWWWihhhhhhhgffggggggggaaaaaaaKKK........",
    ".KhhihhhWWWWWWWiihhhhhhggffgggaaaccccccbaaaK.......",
    ".KhhihhiWWWWWWWiiihhhhhhgggfgacdddnnncccccbaKK.....",
    ".KhihhhiWWWWWWWiiihhhhhhhggaaddnnnddddcccccbaaK....",
    "KghhhhhiiWWWWWiiiihhhhhhhhacddnddddddddccccbbbaK...",
    "KghhhhhhiiiiiiiiihhhhhhhhacdnndddddddddcccccbbbaK..",
    "KghhhhhhhhiiiiihhhiihhhhhadndddddddddddcccccbbbaK..",
    "KghhhhhhhhhhhhhhhhiihhhhacnddddddddddddcccccbbbbaK.",
    "KghhhhhhhhhhhhhhhhhhhhhaccddddddddddddccccccbbbbaaK",
    ".KghhhhhhhhhhhhhhhhhhhhaccdddddddddddccccccbbbbbbaK",
    ".KgghhhhhhhhhhhhhhhhhggaccddddddddddcccccccbKKbbbaK",
    ".KggghhhhhhhhhhhhhhggggacccdddddddccccccccbKKWKbbaK",
    ".KbgggghhhhhhhhhgggggggacccccccccKKKcccccbbKKKKbaaK",
    ".KbggghggggggggggggggggaccccccccKKWWKcccbbbKDDKbaaK",
    ".KbbggghhggggggggggggggabcccccccKKWWKccbbbbbKKbaaaK",
    ".KbbfgggghhgggggggggggfabbccccccKKKKKbbbbbbbbbbaaaK",
    "..KbbffgggghhggggggffffabbbbccccKDDDKbbbbbbbbbaaaaK",
    "..KbbbffffffghhhhhffffffabbbbbbbbKKKbbbbbbbbbaaaaK.",
    "...KbbbfffffffffffhhhhhfaabbbbPPPbbbbbbaaabbaaaaK..",
    "....KabbafffffffffffffaaaabbbbbbbbbbbbbbbbaaaaaaK..",
    ".....KaabbaaaffffaaaaaaaaaabbbbbbbbbbbbbaaaaaaaK...",
    "......KaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbaaaaaaaaK....",
    ".......KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKK.....",
    "........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaK.......",
    "..........KKaaaaaaaaaaaaaaaaaaaKKaaaaaaaKKK........",
    "............KKKaaaaaaaaaaaaaKKK..KKKKKKK...........",
    "...............KKKKKKKKKKKKK......................."
  ] };
  const horn = { x: 24, y: 2, rows: [
    "..........K.......................",
    "........KKaKK.....................",
    ".......KbaAaaKK...................",
    "......KbaAAWBaaKK.................",
    ".....KbcaAWAWWBaaK................",
    ".....KcaAWAAAAWWBaK...............",
    "....KbaAAWAAAAAABBaK.....K........",
    "....KcaAWAAAAAABBaK.....KMK.......",
    "...KbaAWAAAAAABBBaK....KMCMK......",
    "...KcdaAAAAAAABBaK....KMCWCMK.....",
    "..KbcddaaAAAABBBaK...KMCWCWCMK....",
    "..KcdddcbaBABBBaK...KMCWCCCWWMK...",
    ".KbcdddcbbaBBBBaK..KMCWCCCCCCWMK..",
    ".KcdddcbbbbaaBaK..KMCWCCCCCCCBBMK.",
    "KacdddcbbbaKKaK..KEPMCCCCCCCBBBBMK",
    "KacdddcbbbaK.K..KRPPPMCCCCBBBBBMK.",
    "KabcdddcbbK....KRPPPPPMBCBBBBBMK..",
    "KabcdddcbbbKKKKRPPPPPPRMBBBBBMK...",
    "KabcddddccbbEPPPPPPPPRRRMBBBMK....",
    ".KabcdddEPPPPPPPPPPRRRREEMBMK.....",
    ".KabbcdRPPPPPPPPPPRRREEEMMMK......",
    ".KabbbcPPPPPPPPPPRRREEMMMKK.......",
    "..KabbMRPPPPPPPPRRREEMMKK.........",
    "..KaabMRRPPPPRRRRREEMMK...........",
    "...KaaMRRRRRRRREEEEMMK............",
    "....KKaMEEEEEEEEMMMMK.............",
    "......KMMMMMMMMMMMKK..............",
    ".......KKMMMMMMKKK................",
    ".........KKKKKK..................."
  ] };
  const bolt = { x: 41, y: 0, rows: [
    ".....KKKKK.....",
    "...KKDDDDDKK...",
    "..KDDWWWWWDDK..",
    ".KDWSSCCCCCWDK.",
    "KDWqqCSSSSCCWDK",
    "KDCCCqqqqCSSCDK",
    "KDCCCCCCCqqqCDK",
    "KDSCCCCCCCCCBDK",
    "KDBCCCCCCCSBqDK",
    "KDBSSCCCCSBqqDK",
    ".KDSSSSSSBBqDK.",
    "..KDDSSSSBDDK..",
    "..KBWDDDDDKK...",
    "..KqqBBBBBK....",
    "..KBWqqBBK.....",
    "..KBBBBqqK.....",
    "..KBBBBBK......",
    "...KKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const pull=pulse(t,3,16,30,45),fall=pulse(t,30,41,43,49);
    paint(legs);
    paint(body);
    paint(horn);
    const dx=Math.round(5*(1-pull)-3*pull),dy=Math.round(23*(1-pull)+9*fall);
    if(t<45||t>49) turn(bolt,48,8,(.7*pull+fall*2)*180/Math.PI,dx,dy,true);
    if(t>=7&&t<30&&t%6<4){
      star(43,4,3,"Y");
      star(53,13,2,"n");
    }
    return canvas;
  };
})();
return magnetbeetle_iso;
},
function(){
const hummingbird_iso = (() => {
  // 花蜜のハチドリ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", o: "#ff6b22", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", l: "#cef58a", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", F: "#fff2ce", n: "#bcf4ff",
    Q: "#0b5263"
  };
  const bloom = { x: 33, y: -1, rows: [
    "...............K.....",
    ".....KKKKK....KNK....",
    ".KKKKNNNNNKK.KUNNK...",
    "KNNLLNNNNNNNKVUNNVK..",
    ".KNNNLLLLNNNNNNNVVK..",
    "..KNNNNNNLLLNNNNVK...",
    "..KNNNNNNNNNLNNNUK...",
    "...KNNNNNNNNLNNUUUK..",
    "....KNNNNNNNNLUULUUK.",
    ".....KKKKKNNNNUULUUK.",
    "..........KVUNUULUUUK",
    "..........KVUNUUULUUK",
    "..........KVUNUUULUUK",
    "..........KVUNUUULUK.",
    "..........KVUNUMUMUK.",
    "..........KVUMMoMMMK.",
    "..........KMMoGoMMMK.",
    "........KKMooGGooMMK.",
    "......KKMMoGGGoooMMK.",
    "....KKMMoGGYYGoooMMMK",
    "...KMMGGGYYGGoooooMMK",
    "..KMGGGYYGGGGoooooMMK",
    "..KMGYYEGGGGoooooMMMK",
    ".KMMEEMEEEEooooooMMK.",
    ".KMEMMMMMEEEooooMMMK.",
    ".KMEMMMMMMEEoooMMMK..",
    ".KMEMMMMGMEEooMMMK...",
    "KMEEMMGGMMMEEoMMMK...",
    ".KMEGGMMMMMEoMMMMK...",
    ".KMEEMMMMMMEMMMMMK...",
    ".KMEEEMMMMMEMMMMK....",
    "..KMEEEEMEEMMMMMK....",
    "...KMMMEMMMMMMMMK....",
    "....KKKMKKMMMMMK.....",
    ".......K..KKMMK......",
    "............KK......."
  ] };
  const tail = { x: -1, y: 33, rows: [
    "................KKK....",
    "...............KabaKKK.",
    "..............KabbaaaaK",
    "..............KbbaaaaaK",
    ".............KabbaaaaK.",
    "............KabbaaaaaK.",
    "...........KabbdaaacaK.",
    "...........KbbdaaaacaK.",
    "..........KbbdbaaacaK..",
    ".........KabbdaaaacaK..",
    "........KabbdbaaacaaK..",
    ".......KabbdbaaaacaaK..",
    "......KabbdbaaaacaaK...",
    ".....KabbdbaaaaacaaK...",
    "....KaabbdaaaaacaaaK...",
    "...KaabbdaaaaaacaaaK...",
    "..KaabbdaaaaaacaaaK....",
    ".KaaabbaaaaaKacaaaK....",
    ".KaabbaaaaaKKcaaaK.....",
    ".KaabaaaaaKKacaaK......",
    "KaabaaaaKK.KaaaK.......",
    "KaaaaaKK..KaaKK........",
    "KaaKKK....KaK..........",
    ".KK........K..........."
  ] };
  const body = { x: 5, y: 11, rows: [
    "..............KKKKKKKKK..............",
    "............KKULLLUUUUZKK............",
    "...........KULLLLLLLUUUZZK...........",
    "..........KULLLlllllUUUUZZK..........",
    ".........KULLLlLLLLLLUUUZZNK.........",
    ".........KLLllLLLLLLUUUUZZZK.........",
    "........KULlLLLLLLLLUUUUZZZNK........",
    "........KULLLLLLLLLUKKKUZZZNK........",
    ".......KUULLLLLLLLUKKWWKZZZNVK.......",
    ".......KUUULLLLLLUUKKWWKZZNNVK.......",
    ".......KUUUUUUUUUUUKKKKKKKNNVK.......",
    ".......KZUUUUUUUUWUKDDDKKKBBVKK......",
    ".......KZUUUUUUUUUWUKKKUUKKKBBKKK....",
    "........KZUUUUUUUUUWWWUUUKKKKKBBKKK..",
    ".......KaZZZZZUUUUUUUUUUUUUUKKKKKKKK.",
    "......KaZZZZZZXUUUUUUUUUUUUUKKKKKKKKK",
    ".....KaZZZNNZZZXXUUUUUUUUUUEMK...KKK.",
    "....KaZZZZZNNNNNNXXUUUUXXXREMK.......",
    "....KZZZZZZZVNNNNNNXXXXVVRREMK.......",
    "...KaZZZZZZZZZVVVVVVVVVRRRMEMK.......",
    "..KaZZZZZZZZZZRPPMMPPPRRRMEMMK.......",
    "..KaZZZZZZZZZZZRRPPMMMERMEEMK........",
    ".KaaZZZZZZZZZZZERRREEEMMEEMMK........",
    ".KaaZZZZZZZZZZZZEREEEEEEEMMK.........",
    ".KaaZZZZZZZZZZZZdEEEEEEEMMK..........",
    "KaaabZZZZZZZZZccddMMEEEMMK...........",
    "KaaabZZZZZZZcccddddFKKKKK............",
    "KaabbbbbbbbccccdddFFK................",
    "KaabbbbbbbccccddddFK.................",
    "KabbbbbbbbccccdddFK..................",
    "KabbbbbbbccccddddK...................",
    ".KbbbbbbbccccddKK....................",
    ".KbbbbbbccccddK......................",
    "..KbbbbbcccdKK.......................",
    "...KKKbccKKK.........................",
    "......KKK............................"
  ] };
  const wing = { x: 1, y: 8, rows: [
    ".K....................",
    "KaKK..................",
    "KZnaK.................",
    "KaXnaKK...............",
    "KaZXnZaK..............",
    "KaaXXnnZK.............",
    "KaaZXXXnZKK...........",
    "KaaaZXXXnZaK..........",
    ".KaaZZXXXnZaK.........",
    ".KaQaZXXXnXZaK........",
    ".KaaQZZXXXnXZaK.......",
    ".KaaaQZZXXXnZZK.......",
    "..KaaQZZXXXXnZZK......",
    "..KaaaQZZXXXnXZZK.....",
    "..KaaaaQZZXXXnXZaK....",
    "..KaaaaaQZZXXXnXZK....",
    "...KaaaaQZZZXXXnZaK...",
    "...KaadaaQZZZXXnXaaK..",
    "....KaadaaQQZZXXnZaaK.",
    ".....KaaddaaQZZXXZaaK.",
    "......KaaaddaQZZXXaaaK",
    ".......KKaaaddQQZXaaaK",
    ".........KaaaaaaQZZaK.",
    "..........KaaaaaaaZaK.",
    "...........KKaaaaaaK..",
    ".............KKKKaaK..",
    ".................KK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const phase=t*Math.PI/24,sip=pulse(t,6,17,30,42);
    const x=Math.round(7*sip),y=Math.round(2*Math.sin(phase*2)-sip);
    turn(tail,16,36,Math.sin(phase)*.27*180/Math.PI,x,y,true);
    paint(body,x,y);
    turn(wing,18,31,(.47*Math.sin(phase*8)+.22)*180/Math.PI,x,y,true);
    paint(bloom,7,Math.round(sip));
    if(t>18&&t<28) star(53,17,2,"Y");
    return canvas;
  };
})();
return hummingbird_iso;
},
function(){
const foldingladder_iso = (() => {
  // からくりはしご　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const rear = { x: 8, y: -1, rows: [
    ".............................KK......",
    "...........................KKHHKK....",
    "..........................KHHOOHHKK..",
    ".........................KHTOOOOOHHK.",
    ".........................KHHTTOOOTTHK",
    ".........................KHHTHTTTJJHK",
    ".........................KHHTHHOJJJHK",
    ".........................KHHTHHOJJJHK",
    "........................KKHHTHHOJJJHK",
    "......................KKOOHHTHHOJJJHK",
    "....................KKOOOOHHTHHOJJJHK",
    "..................KKOOOOTTHHTHHOJJJHK",
    "....KK..........KKOOOOTTHHHHTHHOJJJHK",
    "..KKHHKK......KKOOOOTTHHHHHHTHHOJJJHK",
    ".KHHOOHHKK..KKOOOOTTHHHHKKHHTHHOJJJHK",
    "KHTOOOOOHHKKOOOOTTHHHHKK.KHHTHHOJJJHK",
    "KHHTTOOOTTHOOOTTHHHHKK...KHHTHHOJJJHK",
    "KHHTHTTTJJHOTTHHHHKK....KKHHTHHOJJJHK",
    "KHHTHHOJJJHTHHHHKK....KKOOHHTHHOJJJHK",
    "KHHTHHOJJJHHHHKK....KKOOOOHHTHHOJJJHK",
    "KHHTHHOJJJHHKK....KKOOOOTTHHTHHOJJJHK",
    "KHHTHHOJJJHK....KKOOOOTTHHHHTHHOJJJHK",
    "KHHTHHOJJJHK..KKOOOOTTHHHHHHTHHOJJJHK",
    "KHHTHHOJJJHKKKOOOOTTHHHHKKHHTHHOJJJHK",
    "KHHTHHOJJJHKOOOOTTHHHHKK.KHHTHHOJJJHK",
    "KHHTHHOJJJHOOOTTHHHHKK...KHHTHHOJJJHK",
    "KHHTHHOJJJHOTTHHHHKK....KKHHTHHOJJJHK",
    "KHHTHHOJJJHTHHHHKK....KKOOHHHHHOJJJHK",
    "KHHTHHOJJJHHHHKK....KKOOOOHHHHHOJHHHK",
    "KHHTHHOJJJHHKK....KKOOOOTTHHHHHHHHHHK",
    "KHHTHHOJJJHK....KKOOOOTTHHHHHHHHHHHK.",
    "KHHTHHOJJJHK..KKOOOOTTHHHHKKKKHHHKK..",
    "KHHTHHOJJJHKKKOOOOTTHHHHKK....KKK....",
    "KHHTHHOJJJHKOOOOTTHHHHKK.............",
    "KHHTHHOJJJHOOOTTHHHHKK...............",
    "KHHTHHOJJJHOTTHHHHKK.................",
    "KHHTHHOJJJHTHHHHKK...................",
    "KHHTHHOJJJHHHHKK.....................",
    "KHHTHHOJJJHHKK.......................",
    "KHHHHHOJJJHK.........................",
    "KHHHHHOJHHHK.........................",
    ".KHHHHHHHHHK.........................",
    "..KHHHHHHHK..........................",
    "...KKHHHKK...........................",
    ".....KKK............................."
  ] };
  const ladder = { x: 3, y: 19, rows: [
    "..............................KK.......",
    "............................KKHHKK.....",
    "...........................KHHTTHHKK...",
    "..........................KHITTTTTHHK..",
    "..........................KHJIITTTIIHK.",
    "..........................KHJIJIIIOOHK.",
    "..........................KHJIJJTOJOHK.",
    "..........................KHJIJJTOJOHK.",
    ".........................KKHJIJJTOJOHK.",
    ".......................KKTTHJIJJTOJOHK.",
    ".....................KKTTTTHJIJJTOJOHK.",
    "...................KKTTTTIIHJIJJTOJOHK.",
    ".....KK..........KKTTTTIIHHHJIJJTOJOHK.",
    "...KKHHKK......KKTTTTIIHHHHHJIJJTOJOHK.",
    "..KHHTTHHKK..KKTTTTIIHHHHKKHJIJJTOJOHK.",
    ".KHITTTTTHHKKTTTTIIHHHHKK.KHJIJJTOJOHK.",
    ".KHJIITTTIIHTTTIIHHHHKK...KHJIJJTOJOHK.",
    ".KHJIJIIIOOHTIIHHHHKK....KKHJIJJTOJOHK.",
    ".KHJIJJTOJOHIHHHHKK....KKTTHJIJJTOJOHK.",
    ".KHJIJJTOJOHHHHKK....KKTTTTHJIJJTOJOHK.",
    ".KHJIJJTOJOHHKK....KKTTTTIIHJIBBTOJOHK.",
    ".KHJIJJTOJOHK....KKTTTTIIHHHBBAABBJOHK.",
    ".KHJIJJTOJOHK..KKTTTTIIHHHHBCAAAAABBHK.",
    ".KHJIJJTOJOHKKKTTTTIIHHHHKHBBCCAAACCBHK",
    ".KHJIJJTOJOHKTTTTIIHHHHKKKHBBBBCCCSSBHK",
    ".KHJIJJTOJOHTTTIIHHHHKK..KHBBBBWASSSBHK",
    ".KHJIJJTOJOHTIIHHHHKK....KHBDBBBASSSBHK",
    ".KHJIJJTOJOHIHHHHKK....KKTHBDDDBASDDBHK",
    ".KHJIJJTOJOHHHHKK....KKTTTTHBDDDDDDDBHK",
    ".KHJIJJTOJOHHKK....KKTTTTIIHHBBDDDBBHK.",
    ".KHJIJJTOJOHK....KKTTTTIIHHHHHHBBBHHK..",
    ".KHJIJJTOJOHK..KKTTTTIIHHHHKKKKHHHKK...",
    ".KHJIBBTOJOHKKKTTTTIIHHHHKK....KKK.....",
    ".KHBBAABBJOHKTTTTIIHHHHKK..............",
    "KHBCAAAAABBHTTTIIHHHHKK................",
    "KHBBCCAAACCBHIIHHHHKK..................",
    "KHBBBBCCCSSBHHHHHKK....................",
    "KHBBBBWASSSBHHHKK......................",
    "KHBDBBBASSSBHKK........................",
    "KHBDDDBASDDBHK.........................",
    ".KHBDDDDDDDBHK.........................",
    "..KHBBDDDBBHK..........................",
    "...KHHBBBHHK...........................",
    "....KKHHHKK............................",
    "......KKK.............................."
  ] };
  const leftClip = { x: 5, y: 21, rows: [
    "...KKK...",
    "..KPEEK..",
    ".KPPPEEK.",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPYYGEMK",
    "KRYWYGOMK",
    "KMYYGGOMK",
    "KMGGGOHMK",
    ".KMOOHMK.",
    "..KMMMK..",
    "...KKK..."
  ] };
  const rightClip = { x: 30, y: 9, rows: [
    "...KKK...",
    "..KPEEK..",
    ".KPPPEEK.",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPPPREMK",
    "KRPYYGEMK",
    "KRYWYGOMK",
    "KMYYGGOMK",
    "KMGGGOHMK",
    ".KMOOHMK.",
    "..KMMMK..",
    "...KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 9, 1, 1);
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
    const t = frame % 64;
    const k=(t+31)%64;
    const up=pulse(k,6,25,46,61),lock=pulse(k,25,30,40,46);
    paint(rear,0,Math.round((1-up)*18));
    paint(ladder);
    turn(leftClip,9,36,lock*90,0,0,true);
    turn(rightClip,34,24,-lock*90,0,0,true);
    if(k===30||k===31){
      star(19,36,2,"Y");
      star(24,24,2,"Y");
    }
    return canvas;
  };
})();
return foldingladder_iso;
},
function(){
const lobster_iso = (() => {
  // グリルロブスター　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e"
  };
  const dish = { x: -2, y: 0, rows: [
    ".................KK............................................",
    "...............KKMMK..K........................................",
    "..............KMMMMMKKMK...............KK......................",
    ".............KMMMRMMKMMMK............KKMMK.....KK..............",
    "............KMMMRRMMKMMMMK..........KMMMMMK..KKMMK.............",
    "............KMMRRRMMMMRMMMK........KMMMMMMK.KMMMMMK............",
    "...........KMMMRRRMKMMRRMMK........KMMMKMMMKMMMMMMK............",
    "...........KMMRRRMMKMMRRMMMK......KMMMKKMMMKMMMKMMMK...........",
    "..........KMMRRPRMMMMRRRRMMK......KMMMK.KMKMMMKKMMMK...........",
    "..........KMMRRPRRRMMRRRRMMK......KMMMK..KKMMMK.KMK............",
    "..........KMMRWPRRRRRRRRRMMK.....KMMMK....KMMMK..K.............",
    "..........KMMRRWRRRRRRRRRMMK.....KMMMKKKKKMMMK.................",
    "..........KMMRRWPPRRRRRRMMMK...KKPPPPPPRRRMMMK......KK.........",
    "..........KMMRRRPPPPRRRRMMMK..KPPPPPPPPPRRREK.....KKMMK..K.....",
    "..........KMMMRRPPRRRRRRMMK..KPPPPPPKPPPPRRREK...KMMMMMKKMK....",
    "..........KMMMRRRRRRRRRMMMK.KPPPPPKWKKKPPRRREEK.KMMMRMMKMMMK...",
    "...........KMMMRRRRRRRMMMK.KKPPPPPKKKKKPRRRREEKKMMMRRMMKMMMMK..",
    "...........KMMMRRRRRRMMMMKKWPPPPPPKKKKKPRRRREEEKMMRRRMMMMRMMMK.",
    "............KMMMMRRRMMMMEEWWPPPPPPPPKPPRRRKKKEEMMMRRRMKMMRRMMK.",
    "............KMMMMMMMMMMPPPPEMMMPPPPPPPRRRRWKKEMMMRRRMMKMMRRMMMK",
    "............KKMMMMMMMMPPPPMMFFFMMMPPPRRRRKKKKKMMRRPRMMMMRRRRMMK",
    "..........KKWWWWMMMMMRRRPMRFFFFFFFMMRRRRRRKKKEMMRRPRRRMMRRRRMMK",
    "........KKWWWWWWWWWRMMRRMRFFFFWWFFFIMRRRREKKKMMMRWPRRRRRRRRRMMK",
    ".......KWWWWWWWWAARMAMMMMRFFFFFFWWFFIMRREEEEMMMMRRWRRRRRRRRRMMK",
    "......KWWWWWWWAAARMACCMMMRIFFFFFFFFFIIMEEEEMMMMMRRWPPRRRRRRMMMK",
    ".....KWWWWWWAAAARRCCCMRRMRRFFFFFFFFFFIRMEEMMMMMMRRRPPPPRRRRMMMK",
    "....KWWWWWWAAACRMMRRMRRFMRRIFFFFFFFFFIIRMMMMMPMMMRRPPRRRRRRMMK.",
    "...KWWWWWWAAACRMCCMMMRRFFMRRIFFFFFFFIIIRMMMMPPMMMRRRRRRRRRMMMK.",
    "..KWWWWWWAACCRMCCCCMMRRFFFMRRIIIFFFIIIRRMMRRRPPMMMRRRRRRRMMMK..",
    "..KWWWWWAACCRRCCCCMRMRRFFFFMRRRIIIIIIIRRMMMRRRRMMMRRRRRRMMMMK..",
    ".KWWWWWAACCRMMRRRMRRMRRIFFFFMRRRRRRRRRRRMRMMMRRRMMMMRRRMMMMWWK.",
    ".KWWWWWACCRMCCMMMMRFFMRRIFFFFMMRRRRRRRRMCMRMMMMRMMMMMMMMMMWWWK.",
    "KWWWWWACCRMCCMMCMRRFFFMRRIIIIIIMMMRRRMMCCCMRRMMMMMMMMMMMMWWWWWK",
    "KWWWWWACCMCMMEEMMRRIFFFMRRRIIIIIIRMMMCCCCCCCMRCMMMCMMMMCAWWWWWK",
    "KCWWWWACCCMEEEMRFMRRFFFFMRRRRRRRRRRRMRCCCCCCMRCCCCCCCCCCAWWWWCK",
    "KCWWWWACCMEERMRRFMRRIFFFFMMRRRRRRRRMCMRCCCCCMRCCCCCCCCCCAWWWWCK",
    "KCWWWWACMEEREMRRFFMRRIIIIIIMMMRRMMMCCCMRRCCOMOOOOOOOOOCCAWWWWCK",
    "KAWWWWWMEEEREMRRFFFMRRRIIIIIRRMMCCCCCCCCMROFFFFFFFFFFFOCWWWWWBK",
    "KACWWWWMEEREEMRRFFFFMRRRRRRRRRRMRRCCCCCCMRFFFGGGFGGGFFFOOWWWCBK",
    "KSAWWWMEEEREMMRRRFFFFMMRRRRRRRMCCMRCCCCOMRFFFGGGFGGGFFFFFOWWBBK",
    "KSACWWMEEREMEEMRRIIIIIIMMMMMMMCCCCMRRCCOMFGGGFFGFGFFGGGFFOWCBBK",
    ".KSACWMEEEMEEERMRRRIIIIRRRRMCCCCCCCCMRCOFFGGGGGFFFGGGGGFFOCBBK.",
    ".KSAACMEEEMEEERMMRRRRRRRRRMCCCCCCCCCMRCOYFGGGFFGFGFFGGGFYOBBBK.",
    "..KSAAMEEMEEERMEEMMRRRRRRMMCCCCCCCCCMRCOYFFFFGGGFGGGFFFFYOBBK..",
    "..KSSAMEEMEEEMEEEERMMMMMMEMCCCCCCCCCMCCOGYFFFGGGFGGGFFFOHOBBK..",
    "...KSSCMEMEEEMEEEEREEEEEEMCCCCCCCCCCCCCOOGYYYFFFFFFFYYOHHOBK...",
    "....KSACMMEEMEEEEREEEEEEEMCCCCCCCCCCCCCOOGGYYYYYYYYGGGHHHOK....",
    ".....KAACCMEMEEEEEEEEEEEMCCCCCCCCCCCCCAAOOGGGGGGGGGOOOHOOK.....",
    "......KAAACMMEEEEEEEEEMMWWWWWWWWWWWWWWWWWWOGGGGGGGGOOOOBK......",
    ".......KAAAACMEEEEEEMMWWWWWWWWWWWWWWWWWWWWWOOOOOOOOOOOBK.......",
    "........KKAAAAMMMMMMCCCWWWWWWWWWWWWWWWWWCCCAAAAAASBBBKK........",
    "..........KKAAAAACCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSSBKK..........",
    "............KKAAAAAACCCCCCCCCCCCCCCCCCCCCAASSSSSSKK............",
    "..............KKKAAAAAAAAAACCCCCCCCCAAAASSSSSSKKK..............",
    ".................KKKAAAAAAAAAAAAAAAAAAAASSSKKK.................",
    "....................KKKKKKKAAAAAAAAAKKKKKKK....................",
    "...........................KKKKKKKKK..........................."
  ] };
  const cube = { x: 18, y: 16, rows: [
    ".........O.........",
    ".......OOYOO.......",
    ".....OOYYWYYOO.....",
    "...OOYYWWYWWYYOO...",
    ".OOYYWWYYYYYWWYYOO.",
    "OFYWWYYYYYYYYYYYYFO",
    "OGFFYYYYYYYYYYYFFTO",
    "OGGGFFYYYYYYYFFTTTO",
    "OGGGGGFFYYYFFTTTTTO",
    "OGGGGGGGFFFTTTTTTTO",
    "OOGGGGGGGYTTTTTTTOO",
    "OOOOGGGGGYTTTTTOOOO",
    ".OOOOOGGGYTTTOOOOO.",
    "..OOOOOOGYTOOOOOO..",
    "....OOOOOOOOOOO....",
    "......OOOOOOO......",
    "........OOO........"
  ] };
  const drizzle = { x: 14, y: 23, rows: [
    "...........YYYGG.....",
    "..........YYYYYYYYGG.",
    ".........YYYFYYYYYYGT",
    ".........YYFGTYYYYGGT",
    "..YYYYYYYFFGGTTTTTTTT",
    ".YYYFFFFFYGGTTTTTTTT.",
    ".YYYYYYYYGGTT........",
    ".YYYGTTTTTTT.........",
    ".YYYGTTTTTT..........",
    "YYYGGT...............",
    "YYYGTT...............",
    "YYYGT................",
    "TYGGT................",
    "TTTTT................",
    ".TTT................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 66;
    const settle=pulse(t,2,14,60,66),melt=pulse(t,15,41,54,63);
    paint(dish);
    if(melt>0){
      stretch(drizzle,26,25,.6+.52*melt,melt);
      const x=21-Math.round(5*melt),y=26+Math.round(9*melt);
      disc("G",x,y,2);
      disc("Y",x,y-1,1);
    }
    stretch(cube,27,25,1-melt*.36,1-.82*melt,0,-Math.round((1-settle)*16));
    return canvas;
  };
})();
return lobster_iso;
},
function(){
const rickshaw_iso = (() => {
  // 観光の人力車　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    T: "#ea9647", J: "#aa5128"
  };
  const chassis = { x: 1, y: 9, rows: [
    "................K.............................................",
    "..............KKMK............................................",
    "............KKMMRRK...........................................",
    "..........KKMMRPPRK...........................................",
    "........KKMMRPPRRRK...........................................",
    "......KKMMRPPRRRRRRK..........................................",
    "....KKMMRPPRRRRRRRRK........KKKKK.............................",
    "..KKMMRPPRRRRRRRRRRK.....KKKBBBBBKKK..........................",
    ".KMMRPPRRRRRRRRRRRRK...KKBBBAAAAABBBKK........................",
    "KMRPPRRRRRRRRRRRRRRRKKKBBAAASSSSSAAABBK.......................",
    "KMRRRRRRRRRRRRRRRRRRPPKKAASBBBBBBBSAABBKK.....................",
    "KMMRRRRRRRRRRRRRRRRRPPPPKKBKKKKKKKBBSABBqK....................",
    ".KMRRRRRRRRRRRRRRRRRRRPPPPKK......KKBSABBqK...................",
    ".KMRRRRRRRRRRRRRRMMMRRRRPPPPKK......KBSABBK...................",
    ".KMMRRRRRRRRRRRMMMMMRRRRRRPPPPKK.....KBSABqK..................",
    ".KMMRRRRRRRRRMMMMMMMRRRRRRRRPPPPKK....KSABBqK.................",
    ".KMMRRRRRRRMMMMMMMMRRRRRRRRRRRPPPPKK..KBSABqK.................",
    ".KMMMRRRRMMMMMMMMRRRRRRRRRRRRRRRPPPPKK.KSABqqK................",
    "..KMMRRMMMMMMMMRRRRRRRRRRRRRRRRRRRPPPPKKBAABqK................",
    "..KMMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRRRPPPPKSABqK................",
    "..KMMMMMMMMMRRRRRRRRRRRRRRRRRRRRRKKRRPRRKSABqK................",
    ".KGEMMMMMMPPRRRRRRRRRRRRRRRRRRRRKHHKKRRRKSABqqK...............",
    ".KJMMMMMEEEPPPRRRRRRRRRRRRRRRRRKHHHHHKKRKSABqqK...............",
    ".KJMMMMEEEEEEPPPRRRRRRRRRRRRRRRKqHHHHHHKKKABqqK...............",
    ".KJJMMMMMEEEEEEPPPRRRRRRRRRRRPRKqqqHHHHHHKKBqqK...............",
    ".KJJJMMMMMMEEEEEEPPPRRRRRRRPRRRRKKqqqHHHHHHKKqK...............",
    ".KJJJJJMMMMMMEEEEEEPPPRRRPRRRRRRMMKKqqqHHHHHHKK...............",
    ".KJJJJJJJMMMMMMEEEEEEPPPRRRRRRMMMMMOKKqqqHHHHHHKK.............",
    ".KJJJJJJJJJMMMMMMEEEEEPRRRRRMMMMMOOOOOKKqqqHHHHHHKK...........",
    ".KHHJJJJJJJJJMMMMMKKEEPRRRMMMMMOOOOOOOOOKKqqqHHHHHHKK.........",
    ".KHHHHJJJJJJJJJMMKHHKKPRMMMMMOOOOOOOOOOOOKKKqqqHHHHGqKK.......",
    "..KKHHHHJJJJJJJJKHHHHHKKMMMOOOOOOOOOOOOHHKBqKKqqqHqGBqqKK.....",
    "....KKHHHHJJJJJJKqHHHHHHKKOOOOOOOOOOOHHHHKqqK.KKqqGqqBBqqKK...",
    "......KKHHHHJJJJKqqqHHHHHHKKOOOOOOOHHHHKKBqqK...KKqqqqqBBqqK..",
    "........KKHHHHJJJKKqqqHHHHHHKKOOOHHHHKKBBqqK......KqqqqqqBBqK.",
    "..........KKHHHHJJJKKqqqHHHHHHKKHHHKKABBqqK........KKqqqqqqqqK",
    "............KKHHHHJJJKKqqqHHHHHHKKKAABBqqqK..........KKqqqqqK.",
    "..............KKHHHHJJJKKqqqHHHHHHKKBBqqqK.............KKqqK..",
    "................KKHHHHJYOKKqqqHHHHHHKKqKK................KK...",
    "..................KKHHHHHHHKKqqqHHHHGqKK......................",
    "....................KKHHHKKqqKKqqqHqGBqqKK....................",
    "......................KKK..KKKKKKqqGqqBBqqKK..................",
    ".................................KKqqqqqBBqqK.................",
    "...................................KqqqqqqBBqK................",
    "....................................KKqqqqqqqqK...............",
    "......................................KKqqqqqK................",
    "........................................KKqqK.................",
    "..........................................KK.................."
  ] };
  const canopy = { x: -1, y: -1, rows: [
    ".................KKKK....................",
    "...............KKqqqqKKKKK...............",
    ".............KKqqBBBBqqqqqKK.............",
    "...........KKqqBBBBBBBBBBBqqKK...........",
    ".........KKqqBBBBBBBBBBKBBBBqqKK.........",
    ".......KKqqBBBBBBBBBBBKBBBBBBqqqK........",
    ".....KKqqBBBBBBBBBBBKKBBBBBBBBBqqK.......",
    "....KqqBBBBBBBBBBBBKBBBBBBBBBSBBqqK......",
    "...KqBBBBBBBBBBBBBKBBBBBBBBSSBBqDqK......",
    "..KqBBBBBBBBBBBBKKBBBBBBBSSBBqDDDDqK.....",
    ".KqBBBBBBBBBBBBKBBBBBBBSSBBqDDDDDDDqK....",
    "KqqSSSSSSSSBBBKBBBBBBSSBBqDDDDDDDDDqqK...",
    "KqBBBBBBBBBSKKBBBBBSSBBqDDDDDDDDDDDDqK...",
    "KqqqqqDDDBBKBSSBBSSBBqDDDDDDDDDDDDDDDqK..",
    "KqDDDDDDDDDKBBBSSBBqDDDDDDDDDDDDDDDDqqK..",
    "KqDDDDDDDDDKDqqBBqDDDDDDDDDDDDDDDDqqTTK..",
    "KqDDDDDDDDDKDDqqDDDDDDDDDDDDDDDDqqTTqK...",
    "KqDDDDDDDDDKDDqqBDDDDDDDDDDDDDqqTTqKK....",
    "KqDDDDDDDDDKDDqqBBDDDDDDDDDDqqTTqqBqK....",
    "KqDDDDDDDDDKDDqBqqBDDDDDDDqqTTqHqqBqK....",
    "KqDDDDDDDDDKDqqBqqqBDDDDqqTTqHHKKqqBqK...",
    "KqDDDDDDDDDKDqBqqqqqBDqqTTqHHHK.KqqBqK...",
    "KqqDDDDDDDDKDKBqqqqqqBTTqHHHKK...KqqBqK..",
    ".KqqDDDDDDDKDKBKKKKqTTqHHHKK.....KqqBqK..",
    "..KqqDDDDDDKDBK....KOOHHHK........KqqBqK.",
    "...KqqDDDDDKDBK..KKOHHHKK.........KqqBqK.",
    "....KqqDDDDKDBKKKOOHHHK............KqqBqK",
    ".....KqqDDDKBKKOOHHHKK.............KqqqqK",
    ".....KqqqDYYGKOHHHHK................KqqqK",
    "......KqqYYYYGHHHKK..................KKK.",
    ".......KYYYYGGOKK........................",
    ".......KGYYGGOOK.........................",
    ".......KGGGGGOHK.........................",
    "........KOOOOHK..........................",
    ".........KHHHK...........................",
    "..........KKK............................"
  ] };
  const rim = { x: 2, y: 24, rows: [
    "............KKKKK..............",
    ".........KKKBBBBBKKK...........",
    ".......KKBBBAAAAABBBKK.........",
    "......KBBAAACCCCCAAABBK........",
    ".....KBBAACBBBBBBBCAABBKK......",
    "....KBBACBBKKKKKKKBBCABBqK.....",
    "...KBBACBKK.......KKBCABBqK....",
    "..KBBACBK...........KBCABBK....",
    "..KBACBK.............KBCABqK...",
    ".KBBACK...............KCABBqK..",
    ".KBACBK...............KBCABqK..",
    ".KBACK........K........KCABqqK.",
    "KBAABK.....KKKGKKK.....KBAABqK.",
    "KBACBK....KGYYYYGOK....KBCABqK.",
    "KBACBK....KYYYYYGGK....KBCABqK.",
    "KBACK....KYYYWWCGGOK....KCABqqK",
    "KBACK....KYYWWWCSGOK....KCABqqK",
    "KBACK....KGYCWCCSOOK....KCABqqK",
    "KBACK....KGGCCCSBOHK....KCABqqK",
    "KBACK....KGGGSSBOOHK....KCABqqK",
    "KBACBK....KOOOOOHHK....KBCABqqK",
    "KBACBK....KHOOHHHHK....KBCABqqK",
    "KBAABK.....KKKHKKK.....KBAABqK.",
    ".KBACK........K........KCABqqK.",
    ".KBACBK...............KBCABqqK.",
    ".KBBACK...............KCABBqqK.",
    "..KBACBK.............KBCABqqK..",
    "..KBBACBK...........KBCABBqqK..",
    "...KBBACBKK.......KKBCABBqqK...",
    "....KBBACBBKKKKKKKBBCABBqqK....",
    "....KqBBAACBBBBBBBCAABBqqqK....",
    ".....KqBBAAACCCCCAAABBqqqK.....",
    "......KKqBBBAAAAABBBqqqKK......",
    "........KqqqBBBBBqqqqqK........",
    ".........KKqqqqqqqqqKK.........",
    "...........KKKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const fold=pulse(t,11,27,43,56);
    paint(chassis);
    each(canopy,(x,y,c)=>{
      const u=x+Math.round(fold*((10-x)*.73-(30-y)*.27));
      const v=y+Math.round(fold*(30-y)*.42);
      dot(u,v,c);
    });
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6+t*Math.PI/15;
      const x=16+Math.round(Math.cos(a)*11),y=41+Math.round(Math.sin(a)*14);
      stroke(16,41,x,y,2,"B");
      stroke(16,41,x,y,1,"C");
    }
    paint(rim);
    return canvas;
  };
})();
return rickshaw_iso;
},
function(){
const starfruit_iso = (() => {
  // 星形のスターフルーツ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce"
  };
  const fruit = { x: 0, y: 0, rows: [
    "..................KKKKKKKKKKKKK................",
    "..KKK...........KKUUUUUUUUUUUUNK...............",
    ".KTOOK........KKUUUUUUUUUUULLNNK...............",
    "KTTTOOK.....KKUUUUUUUUUULLLNNNK................",
    "KHTTTOOK...KUUUUUUUULLLLNNNNNNK................",
    "KHHTTTOOK..KUUUUUULLUUUNNNNNNK.................",
    ".KHHTTTOHKKUUUUUULUUUNNNNNNNNK.................",
    "..KHTTTOOKKUUUULLUUNNNNNNNNNK..................",
    "...KHTTTOOUUUULUUNNNNNNNNNNNK..................",
    "...KHHTTTOOUULUNNNNNNNNNNNNK...................",
    "....KHHTTTOGGGGGONNNNNNNNNNK...................",
    ".....KHHTGGGGGGGGGGGGGNNNKK....................",
    ".....KKGGGGGGGGGGGGGGGGGGGKKK..................",
    "....KGGGGGGGGGGGGGGGGGGGGGHGOKK................",
    "...KOYYGGGGGGGGGGGGGGGGGGGHHGOOK...............",
    "...KOYYYYYGGGGGGGGGGGGGGGHGHHGOOKK.............",
    "..KOYFYYYYYYYGGGGGGGGGGGGHYGHGGGOOK............",
    "..KYYYFYYYYYYYYYGGGGGGGGHGYYGHGGGOOKK..........",
    ".KYYYYYFYYYYYYYYYYGGGGGGHYYYYHHGGGGOOKK........",
    ".KYYTYYYFFYYYYYYYYYGGGGGGYWGYGHHGGGGOOOK.......",
    "KYYYYTTYYYFYYYYYYYYYGGGHGYWGFYGHGGGGGGOOKK.....",
    "KOYYYYYTYYYFYYYYYYYYYYGGYYWGFYYGHGGGGGGOOOK....",
    "KOOYYYYYTYYYFYYYYYYYYYHGYYFWFFYYHHHHHHHGOOOKK..",
    ".KGOOYYYYTTYYFYYYYYYYHGGYFFWFFFYGGGGGGHHHHHHHK.",
    ".KGGGOYYYYYTYYFYYYHHHGGYYFFWFFFYYYYYYYYYYYGGOOK",
    ".KOGGGGYYYYYTTYFHHGGWWWYFFFFTFFFFFFFFFGGYGGOOOK",
    ".KONGGGGGYYYYHGGGYYWWYYFFFFTTTFFFFFFGGFYYGGOOK.",
    ".KNNNGGGGGYHGGYYYYYFFFFFFFFFTFFFTTGGFFYYGGOOOK.",
    "..KNNNGGGGGGHGGYGGGFFFFTTFFFFYFTTTFFFFYGGOOOOK.",
    "..KONNNGGGGGGHGGYFFGGGGTTTFFFFYTTFFFFYGGOOOOK..",
    "..KONNNGGGGGGGHHGYYFFFFFTTFFFYOFFFFFYYGGOOOOK..",
    "..KOONNNGGGGGGGHHGGYFFFFFFYYYYOFFFFYYGGOOOOOK..",
    "...KOONNNNGGGGGGGHGGYYFFFFTOOOTTFFFYYGOOOOOOK..",
    "...KOOGNNNNGGGGGGGHHGYFFFTTTFFTTTFFFYGOOOOOK...",
    "...KOOOONNNNNGGGGGOHGYFFFTTFFFFTTFFFYYHOOOOK...",
    "....KOOOOONNNNNGGGGHGYFFFGFFFFFFFGFFYYGOOOOK...",
    ".....KKOOOONNNNNGGGHGYFFGFFFFFFFFFGFYYGOOOK....",
    ".......KOOOOONNNNNGHGYFFGFFFFYYFFFFGFYGHOOK....",
    "........KKOOOOONNNNHGYFGFFFYYGGYYYYFGYYHOOK....",
    "..........KOOOOONNNHGYFGFYYGGHHGGGYYYYYGOK.....",
    "...........KKOOOOONHGYGYYYGHHOOHHHGGGYYGOK.....",
    ".............KKOOOOHGYYYGHHOOOOOOOOHHHGGHK.....",
    "...............KOOOHGYGHHOOOOOOOOOOOOOOHHK.....",
    "................KKOHGHHOOOOOOOOOOOOOOOOKK......",
    "..................KHHOOOOOOOOOOOOOOOOOK........",
    "...................KKKKKKKKOOOOOOOOOOOK........",
    "...........................KKKKKKOOOOK.........",
    ".................................KKKK.........."
  ] };
  const slice = { x: 8, y: 10, rows: [
    "................K.....................",
    "...............KTK....................",
    "...............KTTK...................",
    "..............KTTTHK..................",
    "..............KTTTHHK.................",
    ".............KTTTHGHHK................",
    ".............KTTTHYGHK................",
    ".............KTTHGYYGHK...............",
    "............KTTTHYYYYHHK..............",
    "............KTTTGYWGYGHHKKKKK.........",
    "...........KTTTHGYWGFYGHTTTTTKKKKKK...",
    "........KKKTTTTGYYWGFYYGHTTTTTTTTTTK..",
    "......KKTTTTTTHGYYFWFFYYHHHHHHHTTTTTK.",
    "...KKKTTTTTTTHGGYFFWFFFYGGGGGGHHHHHHHK",
    ".KKTTTTTTTHHHGGYYFFWFFFYYYYYYYYYYYGGK.",
    "KTTTTTTTHHGGWWWYFFFFTFFFFFFFFFGGYGGK..",
    ".KTTTHGGGYYWWYYFFFFTTTFFFFFFGGFYYGGK..",
    "..KHGGYYYYYFFFFFFFFFTFFFTTGGFFYYGGK...",
    "...KHGGYGGGFFFFTTFFFFYFTTTFFFFYGGK....",
    "....KHGGYFFGGGGTTTFFFFYTTFFFFYGGK.....",
    ".....KHHGYYFFFFFTTFFFYOFFFFFYYGGK.....",
    "......KHHGGYFFFFFFYYYYOFFFFYYGGK......",
    ".......KKHGGYYFFFFTOOOTTFFFYYGK.......",
    "........KTHHGYFFFTTTFFTTTFFFYGK.......",
    "........KTTHGYFFFTTFFFFTTFFFYYHK......",
    "........KTTHGYFFFGFFFFFFFGFFYYGK......",
    "........KTTHGYFFGFFFFFFFFFGFYYGK......",
    "........KTTHGYFFGFFFFYYFFFFGFYGHK.....",
    "........KTTHGYFGFFFYYGGYYYYFGYYHK.....",
    "........KTTHGYFGFYYGGHHGGGYYYYYGK.....",
    "........KTTHGYGYYYGHHKKHHHGGGYYGK.....",
    "........KTTHGYYYGHHKK..KKKKHHHGGHK....",
    "........KTTHGYGHHKK........KKKKHHK....",
    ".........KTHGHHKK..............KK.....",
    "..........KHHKK.......................",
    "...........KK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const t = frame % 56;
    const k=(t+28)%56;
    const roll=pulse(k,5,25,39,53),bounce=pulse(k,20,22,23,26);
    paint(fruit);
    turn(slice,28,30,roll*1.43*180/Math.PI,Math.round(14*roll),Math.round(11*roll-3*bounce),true);
    if(k>19&&k<39){
      star(23,26,k<28?3:1,"Y");
      disc("W",22,33+Math.round((k-20)/4),1);
    }
    return canvas;
  };
})();
return starfruit_iso;
},
function(){
const spinningwheel_iso = (() => {
  // 足踏みの糸車　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const stand = { x: 5, y: -4, rows: [
    "........................................KKKKK............",
    "....................................KKKKHHHHHKKKK........",
    "..................................KKHHHHFFFFFHHHHKK......",
    ".................................KHHFFYYYYYYYYYFFHHK.....",
    "................................KHFFYYYOOOOOOOYYYFFHK....",
    "................................KHFYYYYOOOOOOOYYYYFHK....",
    "...............................KHYYYYYYOOOOOOOYYYYYYHK...",
    "...............................KHGYYYYYYYYYYYYYYYYYHHK...",
    "...............................KHOYYYYYYYYYYYYYYYYYHHK...",
    "...............................KHOGYYYYYYYYYYYYYYOHHHK...",
    "................................KHOGYYYYYYYYYGGGOHHHK....",
    "................................KHOGGGGGYYYYYOOOHHHHK....",
    "..............................KKKKHHGGGGGGGGGOOOHHHKKKK..",
    ".............................KHHHHHHHHHAGGGGGBHHHHHHHHHK.",
    "............................KHHJJJJJJJJJJJJJJJJJJJJJJJHHK",
    "............................KHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "............................KHHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    ".............................KHHHHHHHHHFFFFFFFHHHHHHHHHK.",
    "..............................KKKKHHFFYYYYYYYYYFFHHKKKK..",
    "................................KHFFYYYYYYYYYYYYYFFHK....",
    "................................KHFYYYYYYYYYYYYYYYFHK....",
    "...............................KHYYYYYYYYYYYYYYYYYYYHK...",
    "...............................KHGYYYYYYYYYYYYYYYYYHHK...",
    "...............................KHOYYYYYYYYYYYYYYYYYHHK...",
    "............KKK................KHOGYYYYYYYYYYYYYYOHHHK...",
    "...........KOJJK................KHOGYYYYYYYYYYGGOHHHK....",
    "..........KOOOJHK...............KHOGGGGYYYYYYGOOHHHHK....",
    "..........KOOOJJK................KHHGGGGGGGGGOOOHHHK.....",
    ".........KOOOOOJHK................KKHHHGGGGGGOHHHKK......",
    ".........KOOOOOJHK..................KKKHHHHHHHKKK........",
    ".........KOOOOOJJK.....................KOOOJHK...........",
    "........KOOOJOOOJHK....................KOOOJHK...........",
    "........KOOOJOOOJHK....................KJJJJHK...........",
    "........KOOOJOOOJJK....................KTJJJHK...........",
    "........KOOOJHOOOJHK..................KHTJJJHK...........",
    ".......KOOOJJHOOOJJK..................KHJTJJHK...........",
    ".......KOOOJHHHOOOJHK..................KHTJJHK...........",
    ".......KOOOJHKHOOOJHK..................KHTJJHK...........",
    "......KOOOJJHKKOOOJJK..................KHTJJJK...........",
    "......KOOOJHHKKHOOOJHK................KKHJTJJK...........",
    "......KOOOJHK.KHOOOJHK..............KKOOOHTJJHK..........",
    ".....KOOOJJHK..KOOOJJK............KKOOOOOHTJJHK..........",
    ".....KOOOJHHK..KHOOOJHK.........KKOOOOOOJHTJJJK..........",
    ".....KOOOJHK...KHOOOJHK.......KKOOOOOOJJHHJTJJK..........",
    "....KOOOJJHK....KOOOJJK....KKKOOOOOOJJHHHHHTJJHK.........",
    "....KOOOJHHK....KHOOOJHK.KKOOOOOOOJJHHHHKKHTJJHK.........",
    "....KOOOJHK.....KHOOOJHKKOOOOOOOJJJJJJJKKKHTJJJK.........",
    "...KOOOJJHK......KOOOJJOOOOOOOJJHHTTTJJJJJJJTJJK.........",
    "...KOOOJHHK......KHOOOOOOOOJJHHHHHJJJTTTTTJJTJJHK........",
    "...KOOOJHK.......KHOOOOOOJJHHHHHKKHHHJJJJJTTTJJHK........",
    "...KOOOJHK......KOOOOOOJJHHHHKKK..KHHHHHHHJJJJJHK........",
    "..KOOOJJHK.....KOOOOOJJHHHHKK......KKKHHHHHHHHHK.........",
    "..KOOOJHHK.....KHOOJJHHHHKK...........KKKKKHHHK..........",
    "..KOOOJHK......KHHHHHHHOJHK................KKK...........",
    ".KOOOJJHK.......KHHHHOOOJHK..............................",
    ".KOOOJHHK........KKKKOOOJJK..............................",
    ".KOOOJHK............KHOOOJHK.............................",
    "KOOOJJHK............KHOOOJHK.............................",
    "KOOOJHHK.............KOOOJJK.............................",
    "KHOJJHK..............KHOOOJHK............................",
    "KHHHHHK..............KHOOOJHK............................",
    ".KHHHK................KHOJJHK............................",
    "..KKK.................KHHHHHK............................",
    ".......................KHHHK.............................",
    "........................KKK.............................."
  ] };
  const wheel = { x: -1, y: 1, rows: [
    ".................KKKKK...................",
    ".............KKKKJJJJJKKKK...............",
    "...........KKJJJJJJJJJJJJJKKK............",
    "..........KJJJJTTTTTTTTTJJJJHKK..........",
    "........KKJJJTIIIIIIIIJTTTJJJHHK.........",
    ".......KJJJTIIJJHHHHHHHJJTTTJJJHK........",
    "......KJJJIIJJHHKKKKKKKHHJJTTJJJHK.......",
    ".....KJJJITJHHKK.......KKHHJTTJJJHK......",
    ".....KJJIJJHKK...........KKHJJTJJHHK.....",
    "....KJJTIHHK...............KHHTTJJHHK....",
    "...KJJTIJHK.................KHJTTJJHHK...",
    "...KJJIJHK...................KHJTJJHHK...",
    "..KJJTTHK.....................KHTTJJHHK..",
    "..KJJTJHK.....................KHJTJJHHK..",
    "..KJTTHK..........KKK..........KHTTJHHHK.",
    ".KJJTJHK........KKOOOKK........KHJTJJHHK.",
    ".KJJTHHK.......KTTTTTOOK.......KHHTJJHHK.",
    ".KJTTHK.......KTTTTTTOOJK.......KHTTJHHK.",
    ".KJTTHK......KOTTTYYGOOJHK......KHTTJHHHK",
    ".KJTJHK......KTTTYYYYGOJJK......KHJTJHHHK",
    "KJJTJHK......KTTYYYYGGOJJK......KHJTJJHHK",
    "KJJTJHK......KOTGYYGGOOJHK......KHJTJJHHK",
    "KJJTJHK......KOOGGGGGOHJHK......KHJTJJHHK",
    ".KJTJHK......KOOOOOOOHJHHK......KHJTJHHHK",
    ".KJTTHK......KJJOOHHHJHHHK......KHTTJHHHK",
    ".KJTTHK.......KJJJJJJHHHK.......KHTTJHHHK",
    ".KJJTHHK.......KHHHHHHHK.......KHHTJJHHHK",
    ".KJJTJHK........KKHHHKK........KHJTJJHHK.",
    "..KJTTHK..........KKK..........KHTTJHHHK.",
    "..KJJTJHK.....................KHJTJJHHHK.",
    "..KJJTTHK.....................KHTTJJHHHK.",
    "...KJJTJHK...................KHJTJJHHHK..",
    "...KJJTTJHK.................KHJTTJJHHHK..",
    "....KJJTTHHK...............KHHTTJJHHHK...",
    ".....KJJTJJHKK...........KKHJJTJJHHHHK...",
    ".....KJJJTTJHHKK.......KKHHJTTJJJHHHK....",
    "......KJJJTTJJHHKKKKKKKHHJJTTJJJHHHK.....",
    ".......KJJJTTTJJHHHHHHHJJTTTJJJHHHK......",
    "........KKJJJTTTJJJJJJJTTTJJJHHHHK.......",
    "..........KJJJJTTTTTTTTTJJJJHHHHK........",
    "...........KHJJJJJJJJJJJJJHHHHHK.........",
    "............KKHHHJJJJJHHHHHHHKK..........",
    "..............KKKHHHHHHHHHKKK............",
    ".................KKKKKKKKK..............."
  ] };
  const treadle = { x: 8, y: 41, rows: [
    "............................KKKK......",
    "........................KKKKTIITKKK...",
    "....................KKKKTIIIITTTTTTKK.",
    "................KKKKTIIIITTTTTTTTTTTTK",
    "............KKKKTIIIITTTTTTTTTTTTTTHHK",
    "........KKKKTIIIITTTTTTTTTTTTTTHHHJJHK",
    "....KKKKTIIIITTTTTTTTTTTTTTHHHJJJJHHHK",
    ".KKKTIIIITTTTTTTTTTTTTTTHHJJJJHHHHHKK.",
    "KTIIITTTTTTTTTTTTTTTHHJJJJHHHHHKKKK...",
    "KHTTTTTTTTTTTTTTTHJJJJHHHHHKKKK.......",
    "KHHHTTTTTTTTTHJJJJHHHHHHKKK...........",
    "KHHHHHTTTHJJJJHHHHHHKKKK..............",
    ".KHHHHHHJJHHHHHHHKKK..................",
    "..KKHHHHHHHHHKKKK.....................",
    "....KKHHHKKKK.........................",
    "......KKK............................."
  ] };
  const skein = { x: 39, y: 3, rows: [
    "......BBBBB......",
    "..BBBBWWWWWBBBB..",
    ".BWWCCCCCCCCCWWB.",
    "BWCCCCCCCCCCCCCWB",
    "BCCCCCCCCCCCCCCCB",
    "BCCCCCCCCCCSSSCCB",
    "BACCCSSSSSWWWCCBB",
    "BASSSCWWWWCAAASBB",
    "BACWWWCCCCCSSSSBB",
    "BACCCSSSSSWWWASBB",
    "BASSSCWWWWCAAASBB",
    "BACWWWCCCCCSSSSBB",
    "BACCCSSSSSWWWASBB",
    "BSSSSCWWWWCAAASBB",
    "BSAWWWCCCCCSSBBBB",
    ".BAAAAAAAAASSBBB.",
    "..BBBBAAAAABBBB..",
    "......BBBBB......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
    const phase=t*Math.PI/12;
    paint(stand);
    const crankX=18+Math.round(Math.cos(phase)*11),crankY=22+Math.round(Math.sin(phase)*12);
    for(let i=0;i<10;i++){
      const angle=phase+i*Math.PI/5;
      const x=18+Math.round(Math.cos(angle)*15),y=22+Math.round(Math.sin(angle)*17);
      stroke(18,22,x,y,3,"H");
      stroke(18,22,x,y,1,"T");
    }
    paint(wheel);
    const pedal=-Math.sin(phase)*.15;
    stroke(crankX,crankY,15,50-Math.round(25*pedal),3,"H");
    line("T",crankX,crankY,15,50-Math.round(25*pedal));
    disc("J",crankX,crankY,3);
    disc("G",crankX,crankY,1);
    turn(treadle,41,45,pedal*180/Math.PI,0,0,true);
    const thread=.43+.57*pulse(t,0,32,39,48);
    stretch(skein,47,12,thread,1);
    stroke(22,4,47,8+t%8,1,"F");
    return canvas;
  };
})();
return spinningwheel_iso;
},
function(){
const breathmeter_iso = (() => {
  // 水中の息継ぎ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const silver = { x: -3, y: -2, rows: [
    "................................KK............................",
    ".............................KKKBBKKK.........................",
    "...........................KKBBBddBBBK........................",
    "..........................KBBnnnnddcbBK.......................",
    ".........................KDnnnnnnddccBK......KK...KK..........",
    "........................KDBnWWWndddcbQBK.KKKKWCKKKCCKKK.......",
    "........................KBnnWWWndddcbQBKKWWWWCCCCCCCCBCK......",
    ".......................KDBnnWWWdddccbQBWWCCCCSSCCCSCCCCCK.....",
    "......................KDBdnddddddccbQBCCCSSSSQQSSSQSSCCCCK....",
    "......................KDBdddddddccbbQBSSSQQQQaaQQQaQQSSCCBK...",
    "..................KKKKWWBcddddccbbbQBQQQQaaaaaaaaaaaQQQSCCBK..",
    "...............KKKWWWWCCCBccccccbQQQaaaaaaaaaaaaaaaaaQQSCCCBK.",
    ".............KKWWWCCCCSSSBbbbbbbQQBBaaaaaaaaaaaaaaaaaaaQSCCBK.",
    "............KWWCCCSSSSQQQQBBBQQQBBaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    "..........KKCCCCCSQQQQaaaaaaaBBBaaaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    ".........KBWWSSSSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCCK.",
    "........KCWCCQQQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCBBK",
    ".......KDWCSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    "......KDCCSQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    "......KCWSQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    ".....KBWCQQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBK.",
    "....KBWCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCCBK.",
    "...KDCCCSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBK..",
    "..KDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSCCBBK..",
    "..KDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQCCCBBK..",
    ".KDDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQSCCBBK...",
    ".KDDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQSSCCBBK....",
    ".KDDCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQSCCCBBK.....",
    ".KDDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQSSSCCCBBK......",
    ".KDBBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQQSSCCCCCBBK.......",
    ".KDDBCCSQaaaaaaaaaaaaaaaaaaaaaaaaaaaQQQQQSSSSWWWWCBBBBK.......",
    "KDDDBCCSQQaaaaaaaaaaaaaaaaaaaaaaQQQQSSSSSWWWWCCBBBBBDK........",
    ".KDDBCCCSQQaaaaaaaaaaaaaaaaQQQQQSSSSWWWWWCCCCBBBBBDDK.........",
    ".KDDBBCCSSQQaaaaaaaaaaQQQQQSSSSSWWWWCCCCCBBBBBBDDDKK..........",
    ".KDDDBBCCCSQQQQQQaQQQQSSSSSWWWWWCCCCBBBBBBBBBDDDKK............",
    ".KDDDBBCCCCSSSSSSQSSSSWWWWWCCCCCBBBBBBBBBDDDDKKK..............",
    "..KDDDBBCCCCCCCCCSWWWWCCCCCBBBBBBBBBDDDDDDDKK.................",
    "..KDDDDBBBBCCWWWWWCCCCBBBBBBBBBBDDDDDDDKKKK...................",
    "...KDDDDBBBBCBBBBCBBBBBBBBBDDDDDDDKKKKK.......................",
    "....KDDDDDBBBBBBBBBBBBDDDDDDDDKKKK............................",
    ".....KDDDDDDBDDDDBDDDDDDDKKKKK................................",
    "......KKDDDDDDDDDDDDKKKKK.....................................",
    "........KKDKKKKDKKKK..........................................",
    "..........K....K.............................................."
  ] };
  const air = { x: 4, y: 15, rows: [
    ".....KKKKKKK.....",
    "....KdnnnddcK....",
    "...KndddddddcK...",
    "..KndddddddddcK..",
    ".KddWWWddddddcbK.",
    ".KnWWWWWdddddccK.",
    "KddWWWWWdddddccbK",
    "KddWWWWWdddddccbK",
    "KdddWWWddddddcbbK",
    "KdddWddddddddcbQK",
    "KdddWddddddddbbQK",
    "KcddddddddddcnbQK",
    "KccdddddddddbnQQK",
    ".KccdddddddbnQQK.",
    ".KbccdddddnnQQQK.",
    "..KbbbbbbnbQQQK..",
    "...KbbbbbQQQQK...",
    "....KQQQQQQQK....",
    ".....KKKKKKK....."
  ] };
  const wave = { x: -1, y: 23, rows: [
    "........................................................K.",
    ".........................................KKK...........KnK",
    "........................................KnnnKK........KnnK",
    ".......................................KnnnnnQK......KQndK",
    "......................................KnndddndQK....KKdddK",
    ".......................KKK...........KnndddddddQKKKKQQddcK",
    "......................KnnnKK........KnnddcccddddQQQQdddccK",
    ".....................KnnnnnQK......KQnddccccccddddddddcccK",
    "....................KnndddndQK....KQdddccccccccdddddddcccK",
    ".....KKK...........KnndddddddQKKKKQdddccccccccccddddccccQK",
    "....KnnnKK........KnnddcccddddQQQQdddccccQQQcccccccccccQQK",
    "...KnnnnnQK......KQnddccccccddddddddccccQQQQQQccccccccQQK.",
    "..KnndddndQK....KQdddccccccccddddddccccQQKKKQQQcccccccQK..",
    ".KnndddddddQKKKKQdddccccccccccddddccccQQK...KKQQccccQQK...",
    "KnnddcccddddQQQQdddccccQQQcccccccccccQQK......KQQQQQQQK...",
    "KnddccccccddddddddccccQQQQQQccccccccQQK........KQQQQKK....",
    "KddccccccccddddddccccQQKKKQQQccccccQQK..........KKKK......",
    "KdccccccccccddddccccQQK...KKQQccccQQK.....................",
    "KccccQQQcccccccccccQQK......KQQQQQQK......................",
    "KcccQQQQQQccccccccQQK........KQQQQK.......................",
    "KccQQKKKQQQccccccQQK..........KKKK........................",
    "KcQQK...KKQQccccQQK.......................................",
    "KQQK......KQQQQQQK........................................",
    "KQK........KQQQQK.........................................",
    ".K..........KKKK.........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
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
    paint(silver);
    const tide=pulse(t,38,45,47,55);
    for(let i=0;i<3;i++){
      const size=1-.82*pulse(t,3+13*(2-i),13+13*(2-i),44,49);
      stretch(air,12,24,size,size,i*16,-i*4);
    }
    bend(wave,(j,y)=>Math.sin(y*.21+t*Math.PI/15),-Math.round(tide*13));
    if(t>46&&t<55){
      for(const x of [12,28,44]) star(x,65-t-Math.round((x-28)*.22),2,"W");
    }
    return canvas;
  };
})();
return breathmeter_iso;
},
function(){
const webcam_iso = (() => {
  // カメラをオン　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", N: "#237942",
    L: "#adec55", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const camera = { x: -7, y: -1, rows: [
    ".............................................KKKKKKK.............",
    "..........................................KKKBBBBBBBKKK..........",
    "......................................KKKKBBBBBBBBBBBBBK.........",
    "..................................KKKKBBBBBBBBBBBBBBBBBBKK.......",
    "...............................KKKBBBBBBBBBBBBBBBBBBBBBBBBK......",
    "...........................KKKKBBBBBBBBBBBBBBBBBBBDDDDDDqBBK.....",
    ".......................KKKKBBBBBKKKKKBBBBBBBBBBDDDBBBDDDDDDqK....",
    "...................KKKKBBBBBBKKKKKKKKKKKBBBDDDDBBBDDDDDDDDDDqK...",
    "................KKKBBBBBBBBKKKKKAAAAAAAKKKDBBBBDDDqqqqqqDDDDDqK..",
    "............KKKKBBBBBBBBBBKKKKACCCCCAAAASKKDDDDqqqqqqqqqqDDDDDqK.",
    "...........KBBBBBBBBBBBBBKKKACCCCCCCCAAAAASKqqqqqqqqqqqqqqqDDDqK.",
    "........KKKBBBBBBBBBBBBBKKKCCCCCCKKKKKKKAASSKqqqqqqqqqqqqqqqDDDK.",
    ".......KBBBBBBBBBBBBBBBKKKCCCCCKKcccccccKKASSKqqqqqqqqqqqqKqDDDqK",
    ".......KBBBBBBBBBBBBBDKKKACCCKKddddddccccbKKSBKqqqqqqqKKqKKqqDDqK",
    ".....KKBBBBBBBBBBDDDDKKKACCCKKddddddddccccbKKSBKqqqKKKKKKKqqqDDqK",
    "....KqqqBBBBBBBBDBBBBKKKCCCKcddddddaaaaacccbaKBKqqqKKBBBBDKqqDDqK",
    "....KqqqqBBBBqDDDDDDKKKACCKKdddddWddaaaaaacbbKKBKqqKBBBBBDDKqDDqK",
    "...KqqqqqqqBBDBBBqqqKKKACCKddddWWWWWddKKaaabbaKBKqqKBBBBBDDKqDDqK",
    "...KqqqqqqqqDDDDqqqKKKKACKcddddWWWWWdddKKaaabbaKKKqKBBBBDDKKqDqqK",
    "..KqqqqqqqqDDDqqqqqKKKAACKcdddWWWWWWWddKKKaaabaKDKqKDBDDDDKKqDqK.",
    ".KqqqqqqqqDDDqqqqqqKKKAACKcddddWWWWWdddKKKKaabaKDKqKDDDDDKKKDqqK.",
    ".KqqqqqqqqDDDqqqqqqKKKAAKccddddWWWWWdddKKKKaabaQKKqKKKKKKKKqDqqK.",
    ".KqqqqqqqDDDqqqqqqqKKKAAKccddadddWdddddbKKKKaaaQKKqqqKKKKKKDDqK..",
    "KqqqqqqqqDDqqqqqqqKKKKAAKcccdaadddddddbbbbKKaaaQKKqKKqKKqKDDqK...",
    "KqqqqqqqDDqqqKqKKqKKKKAAKccccaaKKdddbbbbbbbKaaaQKKqKKqqqqqDqqK...",
    "KqqqqqqqDDqqKKqKKqqKKKSAKccccaaKKKbbbbbbbbbKaaaQKKqqqqqqqDqqqK...",
    "KqqqqqqDDDqqKqqqqqKKKKSAKbcccaaKKKbbbbbbbbbKaaQQKKqqqqqqDDqqK....",
    "KqqqqqqDDqqqqKqKKqKKKKSSKbbcccaaKKbbbbbbbbbaanQQKKqqqqDDqqKK.....",
    "KqqqqqqDDqqqKKqKKqqKKKKSSKbbccaaKKbbbbbbbbbaanQKKKqqqqqqqqK......",
    "KqqqqqqDDqqqKqqqqqKKKKKSSKbbbbaaaKKbbbbbbWWanQQKKqDDDDqqqK.......",
    ".KqqqqqDDqqqqKqKKqKKKKKBSKabbbbaaaKKKbbbKWWanQQKKDqqqqKKK........",
    ".KqqqqqDDqqqKKqKKqqqqKKKBSKabbbbaaaKKKKKaaanQQKKqqqqqqK..........",
    ".KqqqqqDDqqqKqqqqqKKqKKKBBKKaabbbaaaaaaaannQQKKKqqKKKK...........",
    "..KqqqqqDqqqqKqKKqKKqqKKKBBKQaaaaaaaaaaanQQQQKKKKK...............",
    "...KqqqqDDqqKKqKKqqqqqqKKKBBKKaaaaaaaQQQQQQKKKK..................",
    "...KqqqqqDDqKqqqqqqqqqqqKKKBBKKQQQQQQQQQQQKKKK...................",
    "....KqqqqDDDqqqqqqqqqqqqDKKKDDBKKQQQQQQQKKDKSSKK.................",
    ".....KqqqqqDDDqqqqqqqDDDqqKKKKDDDKKKKKKKDKKSSSSSKK...............",
    "......KKqqqqDqDDqDDDDqqqqqqKKKKKDDDDDDDKKKSSSSSSSAK..............",
    "........KqqqqqqqDqqqqqqqKKKKSKKKKKKKKKKKSSSSSSSAABK..............",
    ".........KKKqqqqqqqqqKKKAASSSSSSKKKKKSSSSSSSSAABBBK..............",
    "............KKKKqKKKKABDDDAASSSSSSSSSSSSSSSAABBBABK..............",
    "................K.KDBBAABDDDAASSSSSSSSSSSAABBBAABBK..............",
    "..................KDBBBBAABDDDAASSSSSSSAABBBAABBBBK..............",
    "..................KDBBBBBBAABDDDAASSSAABBBAABBBBBBK..............",
    "..................KKDBBBBBBBAABDDDAAABBBAABBBBBBBBK..............",
    "..................KKKKDBBBBBBBAABDDSBBAABBBBBBBBBKK..............",
    "...................KKKKKDBBBBBBBAABBAABBBBBBBBBKKKK..............",
    "....................KKKKKKDBBBBBBBAABBBBBBBBBKKKKK...............",
    "......................KKKKKKDBBBBBBBBBBBBBBKKKKKK................",
    "........................KKKKKKDBBBBBBBBBBKKKKKK..................",
    "..........................KKKKKKDBBBBBBKKKKKK....................",
    "............................KKKKKKDSBKKKKKK......................",
    "..............................KKKKKKKKKKK........................",
    "................................KKKKKKK..........................",
    "..................................KKK............................"
  ] };
  const lid = { x: 13, y: 4, rows: [
    ".......................KKK.K....",
    "...................KKKKSBBKBK...",
    "................KKKSSSSCBBBBBK..",
    "............KKKKSSSCCCCSCBBBBDK.",
    "........KKKKSSSSCCCSSSSSBCBBBBK.",
    ".....KKKSSSSCCCCSSSSSSSSBBCASBDK",
    "....KBSSCCCCSSSSSSSSSSSAAAAASBDK",
    "...KBBCCSSSSSSSSSSSAAAAAAAAASBDK",
    "..KBBCSSSSSSSSSSAAAAAAASBAAASBDK",
    ".KBBCBSSSSSSAAAAAAASSSSSBAAASBDK",
    ".KBBBBSSAAAAAAAASSSSSSSCBAAASBDK",
    "KBBCAAAAAAAASSSSSSSCBSSCBAAASBDK",
    "KSAAAAAASSSSSSSSBSSCBSSCBAAASBDK",
    "KSAAASSSSSSSBSSCBSSCBSSCBAAASBDK",
    "KSAAASSSBSSCBSSCBSSCBSSCBAAASBDK",
    "KSAAASSCBSSCBSSCBSSCBSSCBAAASBDK",
    "KSAAASSCBSSCBSSCBSSCBSSCBAAASBDK",
    "KSAAASSCBSSCBSSCBSSCBSSCBAAASBDK",
    "KSAAASSCBSSCBSSCBSSCBSSCBAAASBDK",
    "KSAAASSCBSSCBSSCBSSCBSSBBAAASBDK",
    "KSAAASSCBSSCBSSCBSSBBSSBBAAASBDK",
    "KSAAASSCBSSCBSSCBSSBBBBBBAAASBDK",
    "KSAAASSCBSSCBSSBBBBBBBBAAAASSBDK",
    "KSAAASSCBSSBBBBBBBBAAAASSSSBBBDK",
    "KSAAASSBBBBBBBBBAAASSSSSBBBBBBDK",
    "KSAAABBBBBBBAAAASSSSSSSSBBBBBDDK",
    "KSAAABBBAAAASSSSSSSSSSSSBBBBBDDK",
    "KSAAAAAASSSSSSSSSSSSSSSSBBBBDDK.",
    "KSAASSSSSSSSSSSSSSSSSSSSBBBDDDK.",
    "KSSSBBSSSSSSSSSSSSSSSSSBBBDDDK..",
    "KBBBBBSSSSSSSSSSSSSBBBBDDDDDK...",
    "KBBBBBSSSSSSSSSSBBBDDDDDDDDK....",
    ".KBBBBSSSSSSBBBBDDDDDDDDKKK.....",
    ".KBBBBSSBBBBDDDDDDDDKKKK........",
    "..KBDBBBDDDDDDDDDKKK............",
    "..KDDDDDDDDDDKKKK...............",
    "...KDKDDDKKKK...................",
    "....K.KKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 14, 1, 1);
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
    const t = frame % 56;
    const k=(t+23)%56,on=pulse(k,6,17,39,50);
    paint(camera);
    const dx=Math.round(29*on);
    each(lid,(x,y,c)=>{
      if(x-dx>=1) dot(x-dx,y+Math.round(.27*dx),x-dx===1?"K":c);
    });
    if(on===1){
      disc("N",48,17,3);
      disc("L",48,16,2);
      dot(47,15,"W");
      if(k<26) star(24,17,3,"W");
    }
    return canvas;
  };
})();
return webcam_iso;
}
]);
