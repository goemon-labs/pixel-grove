window.pixelBatch("691-iso",[
function(){
const candymaker_iso = (() => {
  // あめ細工師　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", p: "#ff90b5",
    u: "#ffcedc", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const artisan = { x: -4, y: 0, rows: [
    "...............KKKKKKKKKKK................................",
    ".............KKJJJJJJJJJJHKK..............................",
    "...........KKJJJJJJJJJJJJJJHKK............................",
    "..........KJJJJJJJJJJJJJJJJJHHK...........................",
    "........KKJJJJJJJOOOOOOOJJJJJHHKK.........................",
    ".......KJJJJJJJOOJJJJJJJJJJJJJHHHK........................",
    "......KJJJJJJOOJJJJJJJJJJJJJJJHHHHK.......................",
    "......KJJJJOOJJJJJJJJJJJJJJJJHHHHHKK......................",
    ".K...KJJJJJJJJJJJMMMMMMMMMMMMMMMMMMMK.....................",
    "KMKKKJJJJJJJJMMMMRRRWRRRRRRWRRRRRRWRMKK...................",
    "KMMMKJJJJJMMMRRRRRRWRRRRRRWRRRRRRWRRRMMK..................",
    "KRRMMMMMMMRRRWRRRRWRRRRRRWRRRRRRWRRRRRRMK.................",
    ".KMRMMRRRRRRWRRRRRRMMMMMMMMMMMMMMMRRRRRRMK................",
    "..KMRRRWRRRWRRRMMMMHHHHHHHHHHHHHHHMRRRRRMK................",
    "..KMRRWRRRRRMMMHHHHHHHHHHHHHHHHHHHHMMRRRMK................",
    "..KMRWRRMMMMHHHHHHHHHHHHHHHHHHHHHHHHHMMMK.................",
    ".KRRMMMMJHHHHHHHHHHHHHHHHHHHttttttttssKK..................",
    ".KMMMJJJJtttHHHHHHHHHHHHHHHtttttttKKssHK..................",
    "KMMKHJJttttttsHHHHHtHHKKKttttttttKKWKsHK..................",
    ".KKKHJJtttstttHHHHtttKKWWKtttttttKKKKsHK..................",
    "...KHHtttststsHHHHtttKKWWKtttttttKHHKsHK..................",
    "...KHHttsttttsHHHttttKKKKKttttttttKKsHHK..................",
    "....KHttttttssHHtttttKHHHKtttttttssssHHK..........KKK.....",
    "....KHHtttsssHttttttttKKKtttttttssssHHHK.........KHHHK....",
    ".....KHHsssHHHttttPPPPtttttttttssssHHHK..........KHHHK....",
    "......KHHHHHHsttttPPPPttttttHHHsssHHHHK..........KHIHK....",
    "......KHHHHHHHstttttttttttttsssssHHHHbK..........KHIHK....",
    ".....KddHHHHHHHssttttttttsssssssHHHHcbbK.........KHIHK....",
    "....KcddddHHHHHHssssssssssssssHHHHHcccbbK........KHIHK....",
    "....KddddddjHHHHHHsssssssssHHHHHHHccccbbK........KHIHK....",
    "....KddddddddjjjjjjHHHHHHHHHHHHHcccccccbbK.......KHIHK....",
    "...KcdddddddcccjjjjjjjHHHHHHHaccccccccccbbKKK....KHIHK....",
    "...KccdddddccccbbbaWbbbbbbbbbbaccccccccccbbbbKKK.KHIHK....",
    "...KcccccccccccbbaaCWbbbbbbbbWacccccccccccccbbbbKKHIHK....",
    "....KcccccccccbbbabbCWbbbbbbbWCacccccccccccccccbbbHIHK....",
    "....KbccccccbbbbaabbCbWbbbbbWCbaaccccccccccccccccctttKK...",
    "....KbbbbbbbbbbaaabbbCbWbbbWCbbbacccccccccccccccFFFFtttK..",
    ".....KbbbbbbbaaaabbbbbCbWbWCbbbbbacccccccccccccFFFFFFtttK.",
    "......KaaaaaaaaabbbbbbbCbWbCbbbbbaaccccccccccctFFFFssssssK",
    "......KaMMaaaRMbbbbbbbbbCbCbbbMRRRaabccccccccctFFFFtttttsK",
    "......KaMMMMMMRRRRMbbbbIIIIMRRRMMMMaaabbcccccctttttttttssK",
    ".....KaaabMMMMMMMMRRRMbIIIIRMMMMMMMMaaaaabbccctttttttttsHK",
    ".....KaaabbbbMMMMMMMMRRIIIIMMMMMaaaaaaaaaaaabbttttttttsHHK",
    ".....KaaaaabbbbbbMMMMMMIIIIMMbaaaaaaaaaaaKaaaaasttttssHHK.",
    "......KKaaaaaabbbbbbMMMMMbbaaaaaaaaaaaaaaKKKKaaassssHHHK..",
    "........KKaaaaaaabbbbbbbbaaaaaaaaaaaaaaKK....KKKaaHHHKK...",
    "........KKBBBaaaaaaabbbaaaaaaaaaaaaKKKK.........KKHIHK....",
    "........KKBBBBBaaaaaaaaaaaaaaaaJJJJJIKK..........KHIHK....",
    "........KKBBBBBBBBaaaaaaaaaJJJJJJJJJJIKK.........KHIHK....",
    "........KKBBBIIIIIIIaaaKJJJJJJJJJJJJJJJKK........KHHHK....",
    "........KKBIJJJJJJJJJIKKHJJJJJJJJJJJJJDKK........KHHHK....",
    "........KKIJJJJJJJJJJJIKJJJJJJJJJJJJJJDKK.........KKK.....",
    ".......KKJJJJJJJJJJJJJJJKHJJJJJJJJJHJDDKK.................",
    ".......KKHJJJJJJJJJJJJJDKHHHJJJJJJHJDDKK..................",
    ".......KKJJJJJJJJJJJJJJDKKHHHHHHHHJJDKK...................",
    ".......KKJHJJJJJJJJJHJDDKKKKHHHHHHJKKK....................",
    "........KKHHHJJJJJJHJDDKK.KKKKKKKKKKK.....................",
    ".........KKHHHHHHHHJJDKK....KKKKKKK.......................",
    "..........KKKHHHHHHJKKK...................................",
    "...........KKKKKKKKKKK....................................",
    ".............KKKKKKK......................................"
  ] };
  const sugar = { x: 37, y: 13, rows: [
    "........KKKKK........",
    ".....KKKWWWWWKKK.....",
    "....KWWWWWWWWWWCK....",
    "...KWWWWWWWWWWWWCK...",
    "..KWWWWWWWWWWWWWCCK..",
    ".KWWWWWWWWWWWWWWCCAK.",
    ".KWWWWWWWWWWWWWWWCAK.",
    "KWWWWWWWWWWWWWWWWCAAK",
    "KWWWWWWWWWWWWWWWWCAAK",
    "KWWWWWWWWWWWWWWWWCAAK",
    "KWWWWWWWWWWWWWWWWAASK",
    "KWWWWWWWWWWWWWWWCAASK",
    "KCWWWWWWWWWWWWWWAAASK",
    "KCCWWWWWWWWWWWWAAASSK",
    ".KCCCWWWWWWWWWAAASSK.",
    ".KACCCCCWWWCAAAASSSK.",
    "..KAACCCCAAAAAASSSK..",
    "...KAAAAAAAAASSSSK...",
    "....KSSAASSSSSSSK....",
    ".....KKKSSSSSKKK.....",
    "........KKKKK........"
  ] };
  const ears = { x: 36, y: -3, rows: [
    "................KK...",
    "...............KBBK..",
    "...K..........KBBWBK.",
    "..KBKK.......KBWWWWBK",
    ".KBBBBK......KBWWWWBK",
    ".KBWWWBK....KBWWuuWBK",
    "KBWWuWWBK...KBWuuuWBK",
    "KBWWuuWBBK.KBWWuuuWBK",
    "KBWWuuWWBK.KBWWuuuWBK",
    "KBWWuuuWWBKBBWuuuuWBK",
    "KBWWuuuWWBKBWWuuuWWBK",
    ".KBWuuuuWBKBWWuuuWWBK",
    ".KBWuuuuWWBBWWuuuWWBK",
    ".KBWWuuuWWBBWuuuuWBBK",
    ".KBWWuuuuWBBWuuuWWBK.",
    "..KBWuuuuWBBWuuuWWBK.",
    "..KBWWuuuWWBWuuuWBK..",
    "..KBWWuuuWWBWuuWWBK..",
    "...KBWWuuWWBWWWWBK...",
    "...KBBWuuWWBWWWWBK..."
  ] };
  const snout = { x: 43, y: 22, rows: [
    ".........SSSSS...",
    "........SWWWCCSS.",
    ".......SWWWWWpppS",
    ".SSS..SWWWWWCpppS",
    "SPPPS.SCWWWCCCASS",
    ".SSS..SCCCCCCAASS",
    ".......SAAAAASSS.",
    "........SSSSSSS..",
    ".........SSSSS..."
  ] };
  const scissors = { x: 9, y: 26, rows: [
    "........KKK.............",
    "......KKMMMKK...........",
    ".....KMMRRRMMK..........",
    ".....KMRKKKRMK..........",
    "....KMRRK.KRRMK.........",
    "....KMRK...KRMKK........",
    "....KMRKK..KRMBBKK......",
    "..KKFFFttKKKRMBBBBKKK...",
    ".KtFFFFFtttRRMBBBBBBBKK.",
    "KtFFFFFFtttsMKBBBBBBBBBK",
    "KFFFFFFttttsMKKKBBBBBBBK",
    "KtFFFFtttttsKKKKKKBBBBBK",
    "KttttttttttsKMMMKBBBBBK.",
    "KtttttttttsHMRRRMMBBBK..",
    "KtttttsssssHRKKKRMBBK...",
    "KstttttsssHHRK.KRRMK....",
    ".KssssssHHHRK...KRMK....",
    "..KKHHHHHKMRK...KRMK....",
    "....KKKKKKMRK...KRMK....",
    ".........KMRRK.KRRMK....",
    "..........KMRKKKRMK.....",
    "..........KMMRRRMMK.....",
    "...........KKMMMKK......",
    ".............KKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const k=(t+43)%72,long=pulse(k,12,29,55,64),snip=pulse(k,3,11,19,32);
    const x=Math.round(6*snip),y=-Math.round(10*snip);
    paint(artisan);
    paint(sugar);
    if(long>0) stretch(ears,47,17,1,long);
    if(long>.6) paint(snout);
    if(k>=33&&k<60){
      disc("E",51,22,2);
      dot(51,21,"W");
    }
    stroke(7,34,15+x,38+y,8,"K");
    stroke(7,34,15+x,38+y,6,"b");
    stroke(7,33,15+x,37+y,3,"c");
    paint(scissors,x,y);
    for(const side of [-1,1]){
      const u=37+x,v=27+y+side*Math.round((1-snip)*5);
      stroke(30+x,36+y,u,v,3,"D");
      stroke(30+x,36+y,u,v,1,"W");
    }
    disc("G",30+x,36+y,2);
    return canvas;
  };
})();
return candymaker_iso;
},
function(){
const onionsoldier_iso = (() => {
  // 鍋かぶりのタマネギ兵　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", U: "#4db349", L: "#adec55",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", r: "#de4180"
  };
  const onion = { x: 4, y: 15, rows: [
    "................KKKKKKKKKKK...............",
    ".............KKKGGGGGGGGGGGKKK............",
    "...........KKGGGGTTTTGGGYYGGGTKK..........",
    ".........KKGGGGTTTTGGGYYYYYYGGTTKK........",
    "........KGGGGGTTTGGGGYYYYYYYYYGTTTK.......",
    ".......KGGGGGTTTGGGGYYYYYYYYYYYGTTTK......",
    "......KGGGGGTTTGGGGYYYYYYYYYYYYGGTTTK.....",
    ".....KGGGGGTTTGGGGGYYYYYYYYYYYYYGTTTOK....",
    "....KGGGGGGTTTGGGGYYYYYYYYYYYYYYYTTTTOK...",
    "...KGGGGGGOTTGGGGGIYYYYYYYYYYYYYYGTTTOOK..",
    "...KGGGGGGOTTGGGGGIYYYYYYYYYYYYYYYTTTOOK..",
    "..KGGGGGGOTTTGGGGGIYYYYYYYYYYYYYYYGTTOOOK.",
    "..KGGGGGGOTTGGGGGIYYYYYYYYYYYYYYYYGTTOOOK.",
    ".KGGGGGGGOTTGGGGGIYYYYYYYYYYYYYYYYYTTOOOHK",
    ".KGGGGGGGOTTGGGGGIYYYYYYYYYYYYKKYYYGTOOOHK",
    ".KGGGGGGOTTTGGGGGKKKYYYYYYYYYKKWKYYGTOOOHK",
    ".KGGGGGGOTTTGGGGKKWWKYYYYYYYYKKKKYYGGTOOHK",
    ".KGGGGGGOTTTGGGGKKWWKYYYYYYYYKHHKYYGGTOOHK",
    ".KGGGGGGOTTTGGGGKKKKKYYYYYYYYYKKYYYYGTOOHK",
    ".KGGYYYYGOTTGGGGKHHHKYYYYYYYYYYYYYPPPPOHHK",
    ".KGYYYYYGGOTGGGGIKKKYYYYYYYYYYYYYYPPPPOHHK",
    ".KYYYYYYGGOTGGPPPPPYYYYMMMMMYYYYYYYYTOHHHK",
    "KYYYYYYYGGOOGGPPPPPYYYYMMMMMYYYYYYYYTOHHHK",
    "KYYYYYYGGGOOTGGGGIYYYYYYrrrYYYYYYYYYTHHHHK",
    "KGYYYYGGGGOHTGGGGIGYYYYYYYYYYYYYYYYGTHHHK.",
    "KGGGGGGGGOOHTGGGGIGYYYYYYYYYYYYYYYYTHHHHK.",
    "KOGGGGGGOOHHTTGGGGIYYYYYYYYYYYYYYYYTHHHK..",
    ".KOGGOOOOHHTOTGGGGIGYYYYYYYYYYYYYYYTHHHK..",
    ".KHOOOOOHHHTTOTGGGIGYYYYYYYYYYYYYYYHHHTKK.",
    "..KKHHHHHTTTTTOTGGGGGYYYYYYYYYYYYYGHHJJKK.",
    "....KKKOOOOOOTTOGGGGGGYYYYYYYYYYYYHHJJJKK.",
    "....KKTJOOOOOOTTOGGGGGYYYYYYYYYYYHHJJJDKK.",
    "....KKJJJHOOOOOTTOTGGGGYYYYYYYYYHHJJHHDKK.",
    "....KKJJJJJHHHHOOTTTGGGGGYYYYYYHJJJHHDDKK.",
    "....KKHJJJJJJHHHHHHTTTTGGGGYYHHHHHHHHDKK..",
    "....KKHJJJJJJJJJHHHHHHHHHHHKKHHHHHHHKKK...",
    "....KKHHHJJJJJJHHDDKKKKKKKKKKKKKKKKKKK....",
    ".....KKHHHHHHHHHHDKK.........KKKKKKK......",
    "......KKKHHHHHHHKKK.......................",
    ".......KKKKKKKKKKK........................",
    ".........KKKKKKK.........................."
  ] };
  const pan = { x: 1, y: 2, rows: [
    ".........KK...................KKKKKKKK........",
    "........KVVKKK...............KUUULUUUVK.......",
    ".........KVVVVK.............KUUULUUUVK........",
    ".........KVVUVVK...........KVUULUUUVK.........",
    "..........KVVUVVKKKKKKKKKKKKUULUUVVK..........",
    "...........KVVUVWWWWWWWWWWWWWWWWWVVK..........",
    "..........KKVWWWWCCCCCCCCCCCCCCCWWWWKKK.......",
    ".........KWWWCCCCACCCCCCCCCCCAAACCCCWWWK......",
    "..KKK...KWWCCAAACCAAAAAAAAAAAAAAAAAACCWWK.....",
    ".KSBBKKKWWCCAACCAAAAAAAAAAAAAAAAAAAAACCWWK....",
    "KSSSSBBWWCCACCAAAAAAAAAAAAAAAAAAAAAAAACCWWK...",
    "KDSSSSSCCCSSAAAAAAAAAAAAAAAAAAAAAAAAASSCCCK...",
    "KDDSSSSCCCCSSAAAAAAAAAAAAAAAAAAAAAAASSCCCCK...",
    ".KDDDSSACCCCSSSSSAAAAAAAAAAAAAAASSSSSCCCCDK...",
    "..KKKDDAACCCCCSSSSSSSSSSSSSSSSSSSSSCCCCCDDK...",
    ".....KKAACCCSSCCCCCCCCCCCCCCCCCCCCCCBBBBDDK...",
    "......KACCWWSSBWWWCCCCCCCCCCCCCCAAAABBBBDDK...",
    ".....KBASCCSSSBWWWCCCCCCCCCCCCCCAAAABBBBDDK...",
    "...KKBBSSSBBBDDWWWCCCCCCCCCCCCCCAAAABBBBBDBKK.",
    "....KBBBBBSBBDWWWWCCCCCCCCCCCCCCAAAABBBBBSBBBK",
    ".....KKBBBBBBSSBBBCCCCCCCCCCCCCCAABBBSSBBBBKK.",
    ".......KKKABBBBBBBSSSSSSBBBBBSSSSSBBBBBBKKK...",
    "..........KKKBBBBBBBBBBBSSSSSBBBBBBBBBBK......",
    ".............KKKKKBBBBBBBBBBBBBBBBKKKKK.......",
    "..................KKKKKKBBBBBKKKKK............",
    "........................KKKKK................."
  ] };
  const spoon = { x: 37, y: 4, rows: [
    "............KKK......",
    "..........KKTTTKK....",
    ".........KTTTTTTTK...",
    "........KTTTTIITTHK..",
    ".......KTTIIIJJJJTK..",
    "......KTTIJJJOOJJJHK.",
    "......KTTIJOOOOOJJTK.",
    ".....KHTIJJOOOOOOJTK.",
    ".....KTTIJOOOOOOOJTHK",
    ".....KTITJOOOOOOOJTHK",
    "....KHTTTJOOOOOOOJTHK",
    "....KHTTTJOOOOOOOJHK.",
    "....KHTTTJOOOOOOOTHK.",
    ".....KHTTJOOOOOOJTHK.",
    ".....KHTTTJOOOOOTHK..",
    ".....KHHTTTTOOTTHHK..",
    "......KHTTTTTTTHHK...",
    "......KHHHTTTHHHK....",
    ".......KHHHHHHHK.....",
    "......KTTTJHHKK......",
    "......KTTTJHHK.......",
    "......KTTTJHK........",
    "......KTTTJHK........",
    "......KTTTJHK........",
    ".....KTTTJJHK........",
    ".....KTTTJHHK........",
    ".....KTTTJHK.........",
    "...KKHHHHHHK.........",
    "..KHHYYYYGHHK........",
    ".KHGYYYYYGGOHK.......",
    ".KHYYYYYYGGOHK.......",
    "KHYYYYYYYGGOOHK......",
    "KHYYYYYYGGGOOHK......",
    "KHGYYYYGGGGOHHK......",
    "KHGGGGGGGGOOHHK......",
    "KHOGGGGGGOOHHHK......",
    ".KHOGGOOOOHHHK.......",
    ".KHHOOOOOHHHHK.......",
    "..KHHHHHHHHHK........",
    "...KKHHHHHKK.........",
    ".....KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 16, 1, 1);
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
    const t = frame % 54;
    const jump=pulse(t,7,16,18,28),y=-Math.round(8*Math.sin(jump*Math.PI/2));
    const raise=pulse(t,2,11,21,36),slip=pulse(t,25,30,40,51);
    paint(onion,0,y);
    turn(pan,25,23,.32*slip*180/Math.PI,0,y+Math.round(3*slip-jump),true);
    turn(spoon,43,35,(.39-.57*raise)*180/Math.PI,0,y+2-Math.round(4*raise),true);
    return canvas;
  };
})();
return onionsoldier_iso;
},
function(){
const glidinglizard_iso = (() => {
  // 帆を広げるトビトカゲ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", J: "#aa5128"
  };
  const lizard = { x: -2, y: 11, rows: [
    ".KKK.........................................................",
    "KVVVK........................................................",
    "KVVLVK.......................................................",
    "KVVVLK.......................................................",
    ".KVVLVK......................................................",
    ".KVVVLK......................................................",
    "..KVVLVKK.....KKK............................................",
    "..KVVVLLVKK..KNNNKKKKK...KKKK.............KKKKKKK............",
    "...KVVVVLLVKKLLLNNNNNNKKKLLLLKKKKK......KKVVVVVVVKK..........",
    "....KVVVVVLLUUUULLLLLNLLLLLLLLLLLLKKK..KVVULLLUUUVVK.........",
    ".....KKVVVVVVUUUUUUUULLLLLLLLLLLLLLLLKKVULLLLLLUUUUVK........",
    ".......KKVVVVVNNUUUULLLNLLLLLLLLLLLLLLVULLLLLLLUUUUNVK.......",
    ".........KKKKVVVVNNNULLLNNLLLLLLLLLLLLVLLLLLLLLNNNLLVVKK.....",
    ".............KKKVVVVVUUUUUNNLLLLLLLLLVULLLLLLNNKKKNNLUVVK....",
    "................KKKKKUUUUUUUNNULLLLLLVULLLLLLNKKWWKNLLUUVK...",
    ".....................KUUUYUUUUNNNNNNNVUUUUUUNNKKWWKNNLLUUVK..",
    "......................KUUUYYUUUUUUUUUVUUUUUUNNKKKKKNNLLLUUVK.",
    ".......................KKNUUYYUUUUUUUVUUUUUUNNKHHHKNNLLLLUVK.",
    ".........................KNNNNYYYYYUUUVUUUUUUNNKKKNNUUUVLLUVK",
    "..........................KKNNNNNNNYYYVNUUUUYNNNNNNNUUUUUUUVK",
    "............................KKNNNNNNNNNVVNNNNYYNNNVUUUUDDDUVK",
    "..............................KKKVVNNNNNVUVVVVYYYUDDDDDYYYUVK",
    ".................................KKKKKVVNVUUUUUYYYYYYYYYYYVK.",
    "......................................KKKKVVUUUUUYYYYYYYYYVK.",
    "..........................................KKVVUUUUYYYYUVVVK..",
    "............................................KKVVUUUVVVVKKK...",
    "..............................................KKVVVKKKK......",
    "................................................KKK.........."
  ] };
  const far = { x: 17, y: 1, rows: [
    "..............KKKKKK..........",
    "............KKHHHHHHKKKKKKK...",
    "..........KKHHoJooooHHHHHHHK..",
    ".......KKKHHooJJoGGGGooJoooHK.",
    "......KHHHooGGJJoGGGGGJJoGoHK.",
    ".....KHJoooGGGGJJoGGGGJJoGoHK.",
    "....KHJJooGGGGGJJoGGGGJJoGoHK.",
    "....KHoJJoGGGGGJJoGGGGJJoGoHK.",
    "...KHooJJoGGGGGJJoGGGGJJoGoHK.",
    "...KHoGGJJoGGGGGJJoGGGJJoGooHK",
    "..KHoGGGGJJoGGGGJJoGGJJoGoooHK",
    ".KHJoGGGGGJJoGGGJJoGGJJoGoooHK",
    "KHJJoJGGGGJJoGGGJJoGGJJoGoooHK",
    ".KHJJooGGGGJJoGGGJJoGJJoGoooHK",
    "KHooJJJoGGGGJJoGGJJoGJJoGoooHK",
    "KHoooGJJoJGGGJJoGJJoGJJoGoooHK",
    ".KHooGGJJooGGJJoGGJJoJJoGooHK.",
    ".KHooGGGJJJoGGJJoGJJoJJooooHK.",
    ".KHooGGGGGJJoJGJJoJJoJJooooHK.",
    ".KHooGGGGGGJJooGJJJJoJJoooHK..",
    "..KHoGGGGGGGJJJoJJoJJJoGooHK..",
    "..KHooooGGGGGGJJoJJJJJooooHK..",
    "..KHooooooooooGJJJJJJJooooHK..",
    "...KHHoooooooooooJJJJJoooHK...",
    "....KKHHHHooooooooJJJJoooHK...",
    "......KKKKHHHHoooooJJJoooHK...",
    "..........KKKKHHHHoooJooHK....",
    "..............KKKKHHHHooHK....",
    "..................KKKKHHK.....",
    "......................KK......"
  ] };
  const near = { x: 14, y: 22, rows: [
    "........KK......................",
    ".......KHHKKKK..................",
    "......KHooHHHHKKKK..............",
    ".....KHoooooooHHHHKKKKKKK.......",
    ".....KHoooooooooooHHHHHHHK......",
    "....KHoooGGGooooooooooJJJHK.....",
    "...KHoooGGGGGGGGooJJJoooJJHK....",
    "..KHoooGGGGGGGJJJooooJooJJHK....",
    "..KHooGGGGJJJooYYYYYoooYJJHK....",
    ".KHooYYYYYYYYYYJJJGoJoYYJJHK....",
    ".KHJJooooJJJJJGGGGoJoJYYJJHK....",
    "KHoooJJJJJGGGGGGJoYYoYoYJooHK...",
    ".KHJJJGGGGGGGGGooYJoJYoYJooHK...",
    ".KHoGGGGGGGGGGoJYJGoYJoYJooHK...",
    ".KHoGGGGGGGGJoYYGGoYJGoYJoooHK..",
    "KHooGGGGGGGooYJGGoJYGGoYJGooHK..",
    "KHooGGGGGGoYYJGGGoYJGGoJYGooHK..",
    "KHooGGGGGoYJGGGGoJYGGGoJYGoooHK.",
    "KHoooGGJYYJGGGGoJYGGGGoJYGoooHK.",
    "KHoooooYJJGGGGGoYJGGGGoJYGGooHK.",
    ".KHoooJJJGGGGGoJYGGGGGoJYGGoooHK",
    "..KHoJJGGGGGGGoYJGGGGoJJYGGoooHK",
    "...KHJooGGGGGoJYGGGGGoJJYooooHK.",
    "....KHoooGGGoJYGGGGGGoJJYooHHK..",
    ".....KHooooooJJGGGGoooJJooHKK...",
    "......KHooooJJooooooooJJHHK.....",
    ".......KHoooJoooooooooJHKK......",
    "........KHHHHHHHHHHHHHHK........",
    ".........KKKKKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const glide=pulse((t+28)%60,5,21,41,56),x=Math.round(4*glide);
    const y=-Math.round(3*Math.sin(t*Math.PI/30)),s=.19+.81*glide;
    stretch(far,28,23,1,s,x,y);
    stretch(near,28,27,1,s,x,y);
    for(const dir of [-1,1]){
      if(dir===1) paint(lizard,x,y);
      for(const [joint,side] of [[24,-1],[39,1]]){
        const ux=joint+x+side*Math.round(5+4*glide);
        const vy=26+side*3+y+dir*Math.round(6+10*glide);
        stroke(joint+x,26+side*3+y,ux,vy,5,"V");
        stroke(joint+x,26+side*3+y,ux,vy,3,"U");
        disc("N",ux,vy,2);
        for(const d of [-2,0,2]) stroke(ux,vy,ux+d,vy+3*dir,1,"L");
      }
    }
    return canvas;
  };
})();
return glidinglizard_iso;
},
function(){
const dowsingrod_iso = (() => {
  // 探水のＹ字枝　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const fork = { x: -1, y: -2, rows: [
    "...............................................KKK.........",
    "............................................KKKHHHKKKK.....",
    "...........................................KHHHQQQHHHHK....",
    ".........................................KKHOOQQdcQQQQHK...",
    "........................................KHHYQQcdnndccQHK...",
    "......KKK..............................KHOYQcdWWWnnnncQHK..",
    "....KKaaaKK...........................KHYYYcdnWWWnnnccQHK..",
    "...KaabbbaaKK........................KHYYYYdnnnnnnddcccQHK.",
    "..KadddddbbaaK......................KHYYYYQdddnndddccccQHK.",
    ".KacddddddabbaKK...................KHGYYYYQQddddddccccccQHK",
    ".KacdddddaddbbaaK..................KHGYYYYQQddddddcccccQQHK",
    "KaacddddaddddabbaKKKK..............KHGGYYYGQQcdddcccccQQHK.",
    "KaacdddaddddaddbbaaaaK.............KHHGGGGGGQQQQccccQQQHK..",
    "KaaccdaddddaddddabHOHaK............KHHHGGGOOOQQQQQQQQHHK...",
    ".KaacacdddaddddadHOHHaK...........KGGHHHOOOHHHHHQQQQHKK....",
    ".KaaacdcdaddddaddHOHHaK..........KGGIGHHHHHHHHKKHHHHK......",
    "..KaadacacdddaddHOHHbaK.........KGGIGGTHHHHHKK..KKKK.......",
    "...KaaaacdcdaddHOHHHbaaK......KKGGIGGTTJHHHK...............",
    "....KaaadacacdHOHHHbbaaHK....KGGGIGGTTJJHHK................",
    ".....KKaaaacdcHOHHcbaaaJHK.KKGGIIGGTTJJHHK.................",
    ".......KaaadaHOHHcbbaaIJJHKGGGIGGGTTJHHHK..................",
    "........KKaaHOHHHbaaaaTIJJGGIIGGTTTHHHHK...................",
    "..........KaHHHHaaaaaTTTIGIIGGGTTTHJHHK....................",
    "..........KaHHHaaaaaOOTGGIYGGTTTJJHHHK.....................",
    "...........KaaaaaaHHOOTGYGGGTTTJJHHHK......................",
    "............KKKKKKHHHOTGOGTTTJJHHHKK.......................",
    "..................KHHHTTTOTTJJHHHK.........................",
    "...................KHHHTTTOJHHHKK..........................",
    "....................KHHHHJOHHHJHK..........................",
    ".....................KHHHHHOTTJJK..........................",
    "......................KHOOTOTTJJHK.........................",
    "......................KHHOOOTTTJJK.........................",
    ".......................KHOOOTTTJJHK........................",
    ".......................KHHOTOaaaJHK........................",
    "........................KHOaabbbaaK........................",
    "........................KHadddddbbaK.......................",
    "........................KacdddddcbaaK......................",
    ".......................KaHOOOOOOOOOHaK.....................",
    ".......................KaHHHHHHHHHHHaK.....................",
    ".......................KaHHHHHHHHHHHaK.....................",
    ".......................KaacddaddcbbaaK.....................",
    ".......................KaacddddaabbaaK.....................",
    ".......................KaaaaddddcaaaaK.....................",
    ".......................KaacddaddcbbaaK.....................",
    ".......................KaacddddaabbaaK.....................",
    ".......................KaacdddddcaaaaK.....................",
    ".......................KaaaaddddcbbaaK.....................",
    ".......................KaacddaddcbbaaK.....................",
    ".......................KaacddddaabbaaK.....................",
    ".......................KaacdddddcaaaaK.....................",
    ".......................KaacccccccbaaaK.....................",
    "........................KaacccccbbaaK......................",
    "........................KaaaabbbaaaaK......................",
    ".........................KaaaaaaaaaK.......................",
    "..........................KaaaaaaaK........................",
    "...........................KKaaaKK.........................",
    ".............................KKK..........................."
  ] };
  const water = { x: -12, y: -5, rows: [
    ".......QQQQQQQQQQQ.......",
    "....QQQnnnnnnnnnnnQQQ....",
    "..QQnnn...........nnnQQ..",
    ".Qnn...WWWWWWWWWWW...nnQ.",
    "Qnn...W...........W...nnQ",
    "Qn...W.............W...nQ",
    "Qnn...W...........W...nnQ",
    ".Qnn...WWWWWWWWWWW...nnQ.",
    "..QQnnn...........nnnQQ..",
    "....QQQnnnnnnnnnnnQQQ....",
    ".......QQQQQQQQQQQ......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const drop=pulse(t,16,28,39,53),shaking=pulse(t,3,7,15,21);
    const angle=.89*drop+.08*Math.sin(t*2.1)*shaking,dx=-Math.round(drop*6);
    turn(fork,25,22,angle*180/Math.PI,dx,0,true);
    if(t>27&&t<46){
      const radius=Math.min(1,(t-27)/13);
      stretch(water,0,0,radius,radius,46,40);
      disc("d",46,33+(t-28)%8,2);
      dot(45,33+(t-28)%8,"W");
    }
    return canvas;
  };
})();
return dowsingrod_iso;
},
function(){
const churros_iso = (() => {
  // チュロスとチョコのカップ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const extra = { x: -1, y: 5, rows: [
    "......KKKKK................",
    "....KKOOOJJKK..............",
    "...KJOOTTTOOJK.............",
    "..KHOTTOOOTTTHK............",
    "..KTTOOOOOOOOJK............",
    ".KHJOOOOOOOOOJHK...........",
    ".KTJJOOOOOOOJJJK...........",
    "KTITJJJJFJJJJJJHK..........",
    "KTITTJJJJJJJOJJHK..........",
    ".KTITTITOGOOGOJHK..........",
    ".KTITIITOGOOGOJJK..........",
    ".KTITTITOGOOGOJJHK.........",
    ".KTITTITOGOOGOJJHK.........",
    "..KTITTITOGOOGOJJK.........",
    "..KTITTIFOGOOGOJJHK........",
    "..KTITTITOGOOGOJJHK........",
    "...KTITTITOGOOGOJHK........",
    "...KTITTITOGOOIOJJK........",
    "...KTITTITOGOOGOJJHK.......",
    "...KTTITTIOOGOOGJJHK.......",
    "....KTITTITOGOOGOJJK.......",
    "....KTITTITOGOOGFJJHK......",
    "....KTITTITOGOOGOJJHK......",
    ".....KTITTITOGOOGOJJK......",
    ".....KTITTITIGOOGOJJHK.....",
    ".....KTITTITOGOOGOJJHK.....",
    "......KTITTITOGOOGOJHK.....",
    "......KTITTITOGOOGOJJK.....",
    "......KTITFITOGOOGOJJHK....",
    "......KTTITTIOOGOOGJJHK....",
    ".......KTITTITOGOOGOJJK....",
    ".......KTITTIIOGOOGOJJHK...",
    ".......KTITTITOGOOGOJJHK...",
    "........KTITTITOGOOGOJHK...",
    "........KTITTITOGOOGOJJK...",
    "........KTITTITOGOOFOJJHK..",
    "........KTTITTIOOGOOGJJHK..",
    ".........KTITTITOGOOGOJJK..",
    ".........KTITTITOGOOIOJJHK.",
    ".........KTTITTIOOGOOGJJHK.",
    "..........KTITTITOGOOGOJHK.",
    "..........KTITTITOGOOGOJJK.",
    "..........KTITTITFGOOGOJJHK",
    "..........KTTITTIOOGOOGJJHK",
    "...........KTITTITOGOOGOJHK",
    "...........KTTTTTTOOOOOOJHK",
    "............KTJJTJJOJJOJJHK",
    "............KHHOOOOOOOJJHHK",
    ".............KHJOOOOOJJJHK.",
    ".............KHHHJJJJJHHHK.",
    "..............KHHHHHHHHHK..",
    "...............KKHHHHHKK...",
    ".................KKKKK....."
  ] };
  const cup = { x: 15, y: 28, rows: [
    "...........KKKKKKKKKKKKKKK...................",
    "........KKKWWWWWWWWWWWWWWWKKK................",
    "......KKWWWWWWWWHHHHHWWWWWWWWKK..............",
    "....KKWWWWHHHHHHHHHHHHHHHHHWWWWKK............",
    "...KWWWWHHHHHHHHjjjjjHHHHHHHHWWWWK...........",
    "..KWWWHHHHjjjjjjjjjjjjjjjjjHHHHWWWK..........",
    ".KWWWHHjjjjjTTTTTTTTTTjjjjjjjjHHWWWK.........",
    ".KWWHHjjjjWWjjjjjjjjjjjjjjjjjjjHHWWKK........",
    ".KWHjjjjWWjjjjjjjjjjjjjjjjjjjjjjjHWWWKK......",
    "KWWHjjTTjjjjjjjjjjjjjjjjjjjjjjjjjHWWWWWKK....",
    ".KWHjjjjjjjjjjjjjjjjjjjjjjjjjjJjjHWWWWWWBK...",
    ".KWWjjjjjjjjjjjjjjjjjjjjjjjjjJjjjWWSSWWWWBK..",
    ".KWWjjjjjjjjjjjjjjjjjjjjjjjJJjjjjWWSSSWWWWBK.",
    ".KAWWWjjjjjjjjjjjjjjjjjjJJJjjjjWWWBKKSSWWWBK.",
    ".KAAWWWjjjjjjjjjjjjjjjJJjjjjjjWWWCBK.KSSWWWBK",
    ".KAACWWWWWjjjjjjjjjjjjjjjjjWWWWCCBBK..KSWWWBK",
    ".KAACWWWWWWWWWWWjjjjjWWWWWWWWCCCCBBK..KSWWWBK",
    ".KAACWWWWWWWWWWWWWWWWWWWWWCCCCCCCBBK..KSWWBBK",
    ".KAACCWWWWWWWWWWWWWCCCCCCCCCCCCCCBBK.KSSWWBBK",
    ".KAACCWWWWWWWWWWWWWCCCCCCCCCCCCCCBBKKSSWWBBK.",
    ".KAACCWWWWWWWWWWWWWCCCCCCCCCCCCCCBBSSSWWBBBK.",
    ".KAACCWWWWWWWWWWWWCCCCCCCCCCCCCCSBBSSWWBBBK..",
    ".KAACCCWWWWWWWWWWWCCCCCCCCCCCCCCSBBWWBBBBK...",
    ".KSACCCWWWWWWWWWWWCCCCCCCCCCCCCCSBBBBBBKK....",
    ".KSSCCCWWWWWWWWWWWCCCCCCCCCCCCCSSBBBBKK......",
    "..KSSCCCCWWWWWWWWCCCCCCCCCCCCSSSBBKKK........",
    "...KSACCCCCCWWWWWCCCCCCCCCCCASSBBK...........",
    "....KAAACCCCCCCWWCCCCCCCCCAAABBBK............",
    ".....KAAAAACCCCCCCCCCCCCAASSSBBK.............",
    "......KKAAAAAAAAAAAAAAASSSSSSKK..............",
    "........KKKAAAAAAAAAAAASSSKKK................",
    "...........KKKKKKKKKKKKKKK..................."
  ] };
  const stick = { x: 22, y: 7, rows: [
    "...................KKKKK.....",
    ".................KKOOOJJKK...",
    "................KJOOTTTOOJK..",
    "...............KJOTTOOOTTTHK.",
    "..............KHTTOOOOOOOOJK.",
    "..............KOJOOOOOOOOOJHK",
    ".............KJTJJOOOOOOOJJHK",
    "............KJTITJJJJFJJJJJHK",
    "...........KHTITTIJJJJJJJJJHK",
    "...........KOITTITTGOOGOOJHHK",
    "..........KJTITTFTOGOOGOJJHK.",
    ".........KHTITTITOGOOGOJJHHK.",
    ".........KTITTITOGOOIOJJJHK..",
    "........KJITTITTGOOGOOJJHHK..",
    ".......KJTITTITOGOOGFJJHHK...",
    "......KHTITTITOIOOGOJJHHK....",
    "......KOITTITTGOOGOOJJHK.....",
    ".....KJITTFTTGOOGOOJJHHK.....",
    "....KJTITTIIOGOOGOJJHHK......",
    "...KHTITTITOGOOGOJJJHK.......",
    "...KOITTITTGOOGFOJJHHK.......",
    "..KHITTITTGOOGOOJJHHK........",
    "..KTITTITOGOOGIJJHHK.........",
    ".KTITTITFGOOGOJJJHK..........",
    ".KITTITTGOOGOOJJHHK..........",
    "KTTTTTTOOOOOOJJHHK...........",
    ".KTJJTJJOJJOJJHHK............",
    ".KHHOOOOOOOJJJHK.............",
    "..KHJOOOOOJJJHHK.............",
    "..KHHHJJJJJHHHK..............",
    "...KHHHHHHHHHK...............",
    "....KKHHHHHKK................",
    "......KKKKK.................."
  ] };
  const dip = { x: 23, y: 26, rows: [
    "...j............",
    "...jj...........",
    "...HHH..........",
    "..jHHHjj........",
    "..jHHHjjj.......",
    "..HHHHHHHHHjjjjj",
    "..HHTHHHHHHHjjjj",
    ".jHHTHHHHHHHHjj.",
    ".jHTHHHHHHHHHjj.",
    ".jHTHHHHHHHHHjj.",
    ".jHHTHHHHHHHHj..",
    "jjHHTHHHHHHHHj..",
    "jjjHHHHHjHHHj..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 72;
    const down=pulse(t,4,18,26,42),lifted=pulse(t,27,43,50,68);
    const y=Math.round(7*down-10*lifted);
    paint(extra);
    paint(cup);
    if(t>=29&&t<54){
      const start=37+y;
      if(start<39){
        stroke(30,start,31,39,3,"j");
        stroke(30,start,31,38,1,"J");
      }
    }
    for(const layer of t>22&&t<66?[stick,dip]:[stick]){
      each(layer,(x,h,c)=>{
        const v=h+y;
        if(v<=39) dot(x,v,c);
      });
    }
    return canvas;
  };
})();
return churros_iso;
},
function(){
const phonebooth_iso = (() => {
  // 赤い電話ボックス　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", a: "#202e63", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const booth = { x: -3, y: 0, rows: [
    "...................KKKKKKKKKKKKK....................",
    "..............KKKKKKKKKKKKKKKKKKKKKKK...............",
    "............KKKKKKKRRRRRRRRRRRRRKKKKKKK.............",
    ".........KKKKKRPPPPPPPPPPPPRRRRRRRRRRKKKKK..........",
    "........KKKKPPPPPWWWPPPPPPPPPRRRRRRRRRRKKKK....KKK..",
    "......KKKRPPPPWWWPPPPPPPPPPPPPRRRRRRRRRRREKKKKKKKKK.",
    ".....KKKPPPPWWPPPPPPPPPPPPPPPPRRRRRRRRRRRREKKKKPPMKK",
    "....KKRPPPWWPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRREEPPMMRKK",
    "...KKRRPPWPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRRPPMMRRRKK",
    "..KKRRPPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRRPPMMMRRRRKK",
    "..KKRRPPPPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRPPMMMMMRRRRKK",
    ".KKRRRRPPPPPPPPPPPPPPPPPPRRRRRRRRRRRRPPMMMMSSMRRRRKK",
    "KKMRPRRRRPPPPPPPPPPPPPRRRRRRRRRRRRRPPMMMMSSASMRRRRKK",
    "KKMEMPPRRRRRRRRRRRRRRRRRRRRRRRRRRPPMMMMSSAAASMRRRRKK",
    "KKMEEEMPPRRRRRRRRRRRRRRRRRRRRRRPPMMMMSSAAAAASMRRRRKK",
    "KKMEEEEEMPPRRRRRRRRRRRRRRRRRRPPMMMMSSAAAAAASSMRRRRKK",
    "KKMEEEEEEEMPPRRRRRRRRRRRRRRPPMMMMSSAAAAAASSMMRRRRMKK",
    "KKMEEEEEEEEEMPPRRRRRRRRRRPPMMMMSSAAAAAASSMMRRRRMMKK.",
    "KKMEEEEEEEEEEEMPPRRRRRRPPMMMMSSAAAAAASSMMRRRRMMKKK..",
    "KKMEEEEEEEEEEEEEMPPRRPPMMMMSSAAAAAASSMMRRRRMMKKRMK..",
    "KKMEEEEEEEEEEEEEEEMPPMMMMSSAAAAAASSMMRRRRMMKKKRRMK..",
    "KKMEEEEEEEEEEEEEEEEEMRMSSAAAAAASSMMRRRRMMMKSSKRRMK..",
    "KKMMEEEEEEEEEEEEEEERRRMSAAAAASSMMRRRRMMKKKVSSKRRMK..",
    ".KKMMMEEEEEEEEEEEEERRRMSAAASSMMRRRRMMKKUUNVSSKRRMK..",
    "..KKKMMMEEEEEEEEEEERRRMSASSMMRRRRMMKKLLUUNVSSKRRMK..",
    "..KEEKKMMMEEEEEEEEERRRMSSMMRRRRMMKKLLUUUUNVSSKRRMK..",
    "..KEEEaKKMMMEEEEEEERRRMMMRRRRMMKKLLUUKKUUNVSSKRRMK..",
    "..KEEEaSSKKMMMEEEEERRRMRRRRMMKKLLUUKKKKUUNVSSKRRMK..",
    "..KEEEaSSSMKKMMMEEERRRRRRMMKKKLUUKKKKUUUUNVSSKRRMK..",
    "..KEEEaSSSMRSKKMMMERRRRMMKKKKVUUKKKUUVVUUNVSSKRRMK..",
    "..KEEEaSSCMRSSaKKMMRRMMKKKBKKVUUKUUVVCVUUNVSSKRRMK..",
    "..KEEEaSCSMRSSaaEKKMMKKSKKBKKVUUUVVCWBVUUNVSSKRRMK..",
    "..KEEEaCSSMRSSaaEEEKKRKSKKBKKVUUUVWBBCVUUNVSSKRRMK..",
    "..KEEERRSSMRSSaaEEEMRRKSKKBKKDUUUVBCWBVUUNVSSKRRMK..",
    "..KEEEMMRRMRSSaaEEEMRRKSKKBDDDKKUVWBBCVNNVVSSKRRMK..",
    "..KEEEaSMMRRSSaaEEEMRRKSKKDDDKKUUVBCWNNVVVVHHKRRMK..",
    "..KEEEaSSSMMRRaaEEEMRRKSKKDKKKKUUVWNNVVVVHHHHKRRMK..",
    "..KEEEaSSSMRMMRREEEMRRKSKKKKKKUUKKNVVVVHHHHHHKRRMK..",
    "..KEEEaSSSMRSSMMEEEMRRKSKKKKKVUKKVVVVHHHHHHSSKRRMK..",
    "..KEEEaSSSMRSSaaEEEMRRKSCCKKAVKKKVVHHHHHHAASSKRRMK..",
    "..KEEEaSSCMRSSaaEEEMRRKSCKKKAKKKVHHHHHHAAAASSKRRMK..",
    "..KEEEaSCSMRSSaaEEEMRRKSCKKKKKKHHHHHHAAAAAASSKRRMK..",
    "..KEEEaCSSMRSSaaEEEMRRKSCKKKKKHHHHHAAAAAAAASSKRRMK..",
    "..KEEERRSSMRSSaaEMMMRRKSAAKHKHHHHAAAAAAAAAASSKRMMMK.",
    "..KEEEMMRRMRSSaMMRRMRRKSAHHHHHHAAAAAAAAAASSKKMMMMPMK",
    "..KEEEaSMMRRSMMRRRRMRRKHHHHHHAAAAAAAAAASSKKMMMMPPEMK",
    "..KEEEaSSSMMMRRRRRRMRRKHHHHAAAAAAAAAASSKKMMMMPPEEMMK",
    "..KEEEaSSMMRRRRRRRRMRRKHHAAAAAAAAAASSKKMMMMPPEEMMMMK",
    "..KEEMaMMRRRRRRRRRRMRRKSAAAAAAAAASSKKMMMMPPEEMMMMMK.",
    "..KEEEMMRRRRRRRRRRRMRRKSAAAAAAASSKKMMMMPPEEMMMMMMK..",
    "..KMEEEEMMRRRRRRRRRMRRKSAAAAASSKKMMMMPPEEMMMMMMKK...",
    ".KMPEEEEEEMMRRRRRRRMRRKSAAASSKKMMMMPPEEMMMMMMKK.....",
    ".KMEEEEEEEEEMMRRRRRMRRKSASSKKMMMMPPEEMMMMMMKK.......",
    ".KMMEEEEEEEEEEMMRRRMRRKSSKKMMMMPPEEMMMMMMKK.........",
    ".KMMMMEEEEEEEEEEMRRMRRKKKMMMMPPEEMMMMMMKK...........",
    "..KMMMMMEEEEEEEEEEEMRRKMMMMPPEEMMMMMMKK.............",
    "...KMMMMMMEEEEEEEEEMRMMMMPPEEMMMMMMKK...............",
    "....KKMMMMMMEEEEEEEMMMMPPEEMMMMMMKK.................",
    "......KKMMMMMMEEEEEMMPPEEMMMMMMKK...................",
    "........KKMMMMMMEEEPPEEMMMMMMKK.....................",
    "..........KKMMMMMMEREMMMMMMKK.......................",
    "............KKMMMMMMMMMMMKK.........................",
    "..............KKMMMMMMMKK...........................",
    "................KKMMMKK.............................",
    "..................KKK..............................."
  ] };
  const glass = { x: 18, y: 15, rows: [
    "........................K.",
    "......................KKRK",
    "....................KKPPRK",
    "..................KKPPMRRK",
    "................KKPPMMKRRK",
    "..............KKPPMMKKKRRK",
    "............KKMPMMKKKWKRRK",
    "..........KKMMMMKK..WKKRRK",
    "........KKPPRRMK...KK.KRRK",
    "......KKPPMMRRMK..KW..KRRK",
    "....KKPPMMKKRRMK..WK..KRRK",
    "..KKPPMMKK.KRRMK.KK.KKRRMK",
    ".KPPMMKKK..KRRMKKWKKRRMMRK",
    "KRRMKK..WK.KRRMKWKRRMMKRRK",
    "KRRK...KK..KRRMKRRMMKKKRRK",
    "KRRK..KW...KRRRRMMKK..KRRK",
    "KRRK..WK..KKRRMMKK....KRRK",
    "KRRK.KK.KKRRMMMK......KRRK",
    "KRRKKWKKRRMMRRMK......KRRK",
    "KRRKWKRRMMKKRRMK......KRRK",
    "KRRKRRMMKK.KRRMK....KKRRMK",
    "KRRRMMKK...KRRMK..KKRRMMRK",
    "KRMMGK.....KRRMKKKRRMMKRRK",
    "KMRGGK.....KRRMKRRMMKKKRRK",
    "KRRGGK.....KRRRRMMKK..KRRK",
    "KRRGGK....KKRRMMKK....KRRK",
    "KRRGGK..KKRRMMMK......KRRK",
    "KRRGK.KKRRMMRRMK......KRRK",
    "KRRKKKRRMMKKRRMK....KKMRMK",
    "KRRKRRMMKK.KRRMK..KKMMMMK.",
    "KRRRMMKK...KRRMKKKMMMMKK..",
    "KRMMKK.....KRRMKMMMMKK....",
    "KMRK.......KRRMMMMKK......",
    "KRRK......KKMMMMKK........",
    "KRRK....KKMMMMKK..........",
    "KRRK..KKMMMMKK............",
    "KRRKKKMMMMKK..............",
    "KRRKMMMMKK................",
    "KRRMMMKK..................",
    "KRMMKK....................",
    "KMKK......................",
    ".K........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 8, 1, 1);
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
    const t = frame % 64;
    const open=pulse(t,13,29,43,57);
    paint(booth);
    if(t>6&&t<55){
      for(let x=20;x<=41;x++){
        const y=16+Math.floor((31-x)/2);
        dot(x,y,"Y");
        line("W",x,y+1,x,y+4);
      }
      if(t<15) star(23,21,3,"Y");
    }
    each(glass,(x,y,c)=>{
      const u=42+Math.round((x-42)*(1-.8*open));
      dot(u,y+Math.floor((x-u)/2),c);
    });
    if(open>0){
      const x=31+Math.round(9*open),y=Math.floor((31-x)/2);
      stroke(x,23+y,x,48+y,2,"M");
      line("P",x+1,23+y,x+1,47+y);
    }
    return canvas;
  };
})();
return phonebooth_iso;
},
function(){
const morningglory_iso = (() => {
  // 朝顔のつる　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    H: "#733828", b: "#2a56ae", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", f: "#49266a"
  };
  const vine = { x: -5, y: 1, rows: [
    "....................KKKKK......................................",
    "...................KIIIIIK.....................................",
    "..................KIIIIIIIK....................................",
    "..................KTIIIIIHK....................................",
    "..................KTIIIITHK....................................",
    "..................KTJIIITHK....................................",
    ".......KKKK.......KTJIIITHK....................................",
    "......KVVVVKKK....KTJIIITHK....................................",
    "......KVVVVVVVKK..KTJIIITHK....................................",
    "......KVVVVVVVVVK.KTJIIITHK....................................",
    "......KVVVVVVVVVK.KTJIIITHK.K..................................",
    "......KVVVVKVVVVVKKTJIIITHKKVK.................................",
    ".......KVVLKKVVVVKKTJIIITHKVVVK................................",
    ".......KVVVLKKVVVKKTJIIITHKVVVK................................",
    ".......KVVVLKKVVVKKTJIIITHKVVVK................................",
    ".......KVVVVLKVVVVKTJIIITHKVVVK................................",
    "........KVVVLKVVVVKTJIIITHKVUVK................................",
    "........KVVVVLKVVVKTJIIITHKVUVK................................",
    ".........KVVVLVVVVKTJIIITVUUVVK................................",
    "..........KVVVLVVVKTJIIUUUVVVK.................................",
    "...........KVVLVKKKTVUUVVVVKK..................................",
    "...........KVVVLVKUUUVVVVHK....................................",
    "............KVVLVUVVVVVITHK.......KKK..........................",
    ".............KVVLVVVJIIITHK......KUVVK.........................",
    ".............KVVVVKTJIIITHK.....KUVVVK.........................",
    "..............KVVVKTJIIITHK...KKUVVVVK.........................",
    ".............KVUUKKTJIIITHK..KUUVVVVK..........................",
    ".............KVVVUUVJIIITHK.KUVVVVVK...........................",
    "..............KVVVVUUVVITHKKUVVVVVK............................",
    ".KKKKKKKKKKKKKKKKVVVVUUVVHKUVVVVVK.............................",
    "KVVVVVVVVVVVVVKKUKKTVVVVVVUVVVVVK..............................",
    ".KVUUUUUVVVVVVVVKUUTJIIVUUVVVVVK...............................",
    "..KVUUUUVUUUUUVVVKKUUIIUVVVVVKK..................KKKKKKKKKKKKK.",
    "...KVUUUUVVUUUUUVVVKVUUVVVVVVVK................KKVVVVVVVVVVVVVK",
    "....KVUUUUUVUUUUUUVVKKVVVVVVVVK...............KVVVVVVVVUUUUUVK.",
    "....KVVUUUUUVUUULLUVVVKVVVKVVVK.............KKVVVUUUUUVUUUUVK..",
    ".....KVVUUUUUVVLUULLUVVKKHKVVVK.....KKK....KVVVUUUUUVVUUUUVK...",
    "......KVVUUUULLVUUUULLUVVKKVUVK...KKLLLKKKKVVUUUUUUVUUUUUVK....",
    ".......KVUUULNNLNNNNNNLLVVKVUVK.KKLLVVVLKVVVULLUUUVUUUUUVVK....",
    "......KVUUULNNNLNNNNNUUVVVKUVVKKLLVVVVKKVVULLUULVVUUUUUVVK.....",
    "......KVULLNNNLNNNNNNUUVVVKVVKLLVVVVKKVVULLUUUUVLLUUUUVVK......",
    ".....KVULNNNNNLNNNNNUUVVVKVKLLVVVVKKKVVLLNNNNNNLNNLUUUVK.......",
    ".....KVNNNNNNNLNNNNNUUVVVKLLVVVVKK..KVVVUUNNNNNLNNNLUUUVK......",
    "....KVUNNNNNNLNNNNNUUVVVVKVVVVKK....KVVVUUNNNNNNLNNNLLUVK......",
    "....KVNNNNNNLNNNNNNUUVVVVKVVKK.......KVVVUUNNNNNLNNNNNLUVK.....",
    "...KVNNNNNVNLNNNNNUUVVVVVKKK.........KVVVUUNNNNNLNNNNNNNVK.....",
    "...KVNNNVVVLNNNNNUVVVVVVKHK..........KVVVVUUNNNNNLNNNNNNUVK....",
    "..KVNNVVVVLNNNNUVVVVVVVVKHK..........KVVVVUUNNNNNNLNNNNNNVK....",
    "..KVVVVKVVNNNNVVVVVVVVVVKHK..........KVVVVVUUNNNNNLNVNNNNNVK...",
    ".KVVKKKKVVNNNVVVVKKVVVVKTHK...........KVVVVVVUNNNNNLVVVNNNVK...",
    "..KK....KVNVVVVKKVKVVVKVVHK...........KVVVVVVVVUNNNNLVVVVNNVK..",
    "........KVVVVVK..KKVVKVVVVKK..........KVVVVVVVVVVNNNNVVKVVVVK..",
    "........KVVVKK....KVKIIVVVVVK..........KVVVVKKVVVVNNNVVKKKKVVK.",
    "........KVKK......KKJIIITVVVVK..........KVVVK.KKVVVVNVK....KK..",
    ".........K........KTJIIITHVVVVK..........KVVK...KVVVVVK........",
    "..................KJIIIITHKKVK............KVK....KKVVVK........",
    "..................KJTTTJJHK.K..............K.......KKVK........",
    "...................KTTTJJK...........................K.........",
    "....................KKKKK......................................"
  ] };
  const flower = { x: 14, y: 1, rows: [
    "....................KKKKK....................",
    ".................KKKfffffKKK.................",
    "................KfffhhhhhfffK................",
    "...............KfhiiiiihhhhhfK...............",
    "..............KfiiiiiiiihhhhhfK..............",
    ".............KfiiiiiiiiiihhhhhfK.............",
    "..........KKKfiiigggggiggggghhhfKKK..........",
    ".......KKKfffhigggggggWggggggghgfffKKK.......",
    "......KfffhhhgggggggggWCgggggggghhhfffK......",
    ".....KfhiiigggggggggggWCgggggggggghhhhfK.....",
    "....KfiiiigggCCCCgggggWCggggggggggghhhhfK....",
    "...KfiiiigggCggggggbbWWCbbgggggggggghhhhfK...",
    "..KfiiiiggCCggggbbbbbWWWbbbbbgggggggghhhhfK..",
    ".KfhiiiggCggggbbbbbbbWWWbbbbbbbggggggghhhgfK.",
    ".KfhiiigCggggbbbbbcccWWWCccbbbbbgggggghhhgfK.",
    "KfhiiiCggggbbbbbcccccWWWCccccbbbbbggggCiigffK",
    "KfhhiiiWWCCCCbbccccWWWWWWWccccbbCCCWWWiChggfK",
    "KfhhiiggiWWWCCCCCCWWWWWWWWWCCCCWWWWWWCghggffK",
    "KfhhhhgggbCWWWWWCWWWWWWWWWWWWWWWWWWCggghggffK",
    "KfhhhggggbbbbWWWWWWWWYYYWWWWWWWWWCCbggggggffK",
    "KfhhhggggbbbcccWWWWYYYYYYYWWWWWWCbbbgggggfffK",
    "KfhhhgggbbbbccccWWWYYYYYYYWWWWCccbbbbggggfffK",
    ".KfhhhggbbbbccccWWWYYTTTYYWWWCcccbbbbgggfffK.",
    ".KfghhggbbbbccccWWWYTTTTTYWWWccccbbbbggffffK.",
    "..KfghgggbbbcccccWWYYTTTYYWWcccccbbbgggfffK..",
    "...KfggggbbbbccccWWWWYYYWWWCccccbbbbgggffK...",
    "....KfgggbbbbcccWWWWWWWWWWWCCcccbbbbggffK....",
    "....KfhgggbbbbcCWWWWWCcccccWCCcbbbbgggffK....",
    "....KfhhgggbbbbWWWWCccccccccWCbbbbgggfffK....",
    "....KfhhhggbbbWWWCCccccccccccWCbbbgggfffK....",
    ".....KfhhhgggCWWCbcccccccccbbbWCggggfffK.....",
    ".....KfghhhgCWCbbbbbbbbbbbbbbbbWCggffffK.....",
    "......KfghhhiCggbbbbbbbbbbbbbgggigffffK......",
    ".......KfggigggggggbbbbbbbggggggfifffK.......",
    "........KfggggggggggggggggggggffffffK........",
    ".........KfffffffffffffffffffffffffK.........",
    "..........KfffffffffffKfffffffffffK..........",
    "...........KKKfffffKKK.KKKfffffKKK...........",
    "..............KKKKK.......KKKKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const k=(t+34)%72,open=pulse(k,8,30,49,66);
    paint(vine);
    stretch(flower,25,27,.42+open*.58,.27+open*.73);
    const curl=pulse(k,19,37,47,66);
    for(let i=0;i<=Math.floor(52*curl);i++){
      const a=i*.143;
      const x=17+Math.round(Math.cos(a)*6);
      const y=15-Math.round(2*Math.sin(a)+i/5);
      disc("V",x,y,2);
      disc("U",x,y-1,1);
    }
    if(k>32&&k<44) star(32,19,2,"W");
    return canvas;
  };
})();
return morningglory_iso;
},
function(){
const broadcast_iso = (() => {
  // 生放送を開始　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    Y: "#fff28a", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", N: "#237942", d: "#64ceff", Q: "#0b5263"
  };
  const cam = { x: 9, y: 2, rows: [
    ".......KK..........................................",
    "......KKKKK........................................",
    ".....KKccKKKKKK....................................",
    "....KKKcKccKKaaKK..................................",
    "....KKKcKKKccKKaaKK................................",
    "....KKKcKKKKKccKKaaKK..............................",
    "....KKKcKKKKKKKccKKaaKK............................",
    "...KKKKcKKaKKKKKKccKaaaKK..........................",
    ".KKaaKKcKKaaaKKKKKKKKaaaaKK........................",
    "KbbaaKKKKKaaaaaKKKKKKaaaaaaKK......................",
    "KqbbbaKKKaaaaaaaKKKKKaaaaaaaaKK....................",
    "KqabbbKBKKaaaaaaKKKKKddaaaaaaaaKK..................",
    "KqaaabKBddKKaaaaKKKKKaaddaaaaaaaaKK................",
    "KqaaaaKBBBddKKKaKKKKKaaaaddaaaaaaaaKK..............",
    "KqaaaaaKBBBBdddKKKKKKaaaaaaddaaaaaaaaKK............",
    "KqaaaKaaKKBBBBBddKKKaaaaaaaaaaaaaaaaaaaKK..........",
    "KqaaKDKKaaKKBBBBBddKKaaaaaaaaaaaaaaaaaaaKKKKK......",
    "KqaaKDDDKKaaKKKBBBBdBKaaaaaaaKKKKKKaaaKKKKKKKK.....",
    "KqaaKDAADDKKaaaKKBBBBKaaaaaKKDDDDDDKKKKKKSSSSKK....",
    "KqaaKDABAADDKKKaaKKBBKbaaaKDBBBBBBDDDKKSSSaaaaaK...",
    "KqaaKDABBBAADDDKKaaKKbbbbKKBBBBBBBBBKKSSaaaQQbaaK..",
    "KqaaKDABBBBBAAADDKKaaaabbKBBBBBBBBBKKSSSaQQcbbbbaK.",
    "KKaaKDABBBBBBBBAADDKKKaaKKBBBBBBBBBKKSSaQQcccbbbaK.",
    "KKaaKDABBBBBBBBBBAADDDKKKKBBBBBBBBKKSSaaQddccbbbbaK",
    ".KKaKDAABBBBBBBBBBBAAADDKKBBBBBBBBKKSSaQcddccbbbbaK",
    "...KKKDDAABBBBBBBBBBBBAAKKBBBBBBBBKSSaaQcddccbbbbaK",
    ".....KKKDDAABBBBBBBBBBBAKKKBBBBBBKKSSaaQcccccbbbbaK",
    ".......KKKDDAAABBBBBBBBADKKDBBBBBKKSSaQQccccbbbbbaK",
    ".........KKKDDDAABBBBBBADKKKKDBBBKKSSaQQcccbbbbbbaK",
    "..........KKKKKDDAABBBBADKKKKKKDBKKSSaQQbcbbbbbbQaK",
    "..........KBSKKKKDDAAABADKaKKKKKKKKSSaQQbbbbbbbbaaK",
    "..........KBBBSKKKKDDDAADKaaaKKKKKKSSaQQbbbbbbbbaaK",
    "..........KBBBBBSKKKKKDDDKaaaBBKKKKSSaQQQbbbbbbQaK.",
    "..........KqBBBBBBSKKaKKDKaaaBBBKKKSSaaQQbbbbbQaaK.",
    "..........KqqqBBBBBBSKKaKaaaaBKKKKKKSSaQQQQbQQQaK..",
    "...........KqqqqBBBBBBSKKaaaaKKKKKKKSSaaQQQQQQaSK..",
    "...........KBBqqqqBBBBBBSKKaaKKKaqKKKSSaaQQQaaaK...",
    "............KBSSqqqqBBBBBbaKKKaqqqqKKKSSaaaaaSK....",
    ".............KSSSSqqqqBBBbaaaqqqqKK.KKKKSSSSKK.....",
    "..............KKKSSSqqqqBbaqqqqKK....KKKKKKKK......",
    ".............KDAWKKKKKqqqqqqqKKBK.....KKKKK........",
    ".............KBWBBDDKDKKqqqKKABBBK.................",
    "............KDAWBBDKKDWBKKKDDWABBBK................",
    "............KBWBBDDKKDWBBDKKDDWABBDK...............",
    "...........KBWBBBDK.KDWBBBK.KDDWBBBK...............",
    "..........KDAWBBDDK.KDBWBBDK.KDBWBBBK..............",
    "..........KBWBBDDK..KDDWBBDK.KDDBWBBBK.............",
    ".........KDWBBBDK....KDWBBDK..KDDBWBBDK............",
    ".........KBWBBDDK....KDWqBDK...KDDAWBBK............",
    "........KBWBBBDK.....KqqqqqK....KDBWBBBK...........",
    ".......KDWBBBDDK....KqqqqqqqK...KDDBWBBBK..........",
    ".......KWABBDDK......KqqqqqK.....KDDBWBBBK.........",
    "......KBWBBBDK........KDqDK.......KDDBWBBDK........",
    ".....KDWBBBDDK.........KKK.........KDDAWBBK........",
    ".....KWABBDDK.......................KDBAWqBK.......",
    "....KDWBBBDK........................KDDqqqqqK......",
    "....KWqBBDDK.........................KqqqqqqqK.....",
    "...KqqqqqDK...........................KqqqqqK......",
    "..KqqqqqqqK............................KDqDK.......",
    "...KqqqqqK..............................KKK........",
    "....KDqDK..........................................",
    ".....KKK..........................................."
  ] };
  const screen = { x: -2, y: 19, rows: [
    ".........................K..",
    ".....................KKKKBK.",
    "..................KKKBBBBBDK",
    "...............KKKBBBBSSSSDK",
    "............KKKBBBBSSSSSSSDK",
    "........KKKKBBBBSSSSSSQQSSDK",
    ".....KKKBBBBBSSSSSSQQQdQSSDK",
    "..KKKBBBBSSSSSSSQQQddddQSSDK",
    ".KBBBBSSSSSSSQQQdddddddQSSDK",
    "KBBSSSSSSQQQQdddddYYYddQSSDK",
    "KBDSSSQQQdddddddYYYYYddQSSDK",
    "KBDSSQddddddddddYYYYYddQSSDK",
    "KBDSSQdddddddNddYYYddddQSSDK",
    "KBDSSQdddddddNNdddYdNddQSSDK",
    "KBDSSQddddddNNNNdddNNNdQSSDK",
    "KBDSSQdddddNNNNNNdNNNNNQSSDK",
    "KBDSSQddddNNNNNNNNNNNNNQSSDK",
    "KBDSSQddddNNNNNNNNNNNNNQSSDK",
    "KBDSSQdddNNNNNNNNNNNNNSSSSDK",
    "KBDSSQdddNNNNNNNNNNSSSSSSSDK",
    "KBDSSQddNNNNNNNNSSSSSSDDDDK.",
    "KBDSSQdNNNNNNSSSSSSDDDKKKK..",
    "KBDSSQNNNSSSSSSSDDDKKK......",
    "KBDSSQSSSSSSSDDDKKK.........",
    "KBDSSSSSSDDDDKKK............",
    "KBDSSSDDDKKKK...............",
    "KBDDDDKKK...................",
    ".KDKKK......................",
    "..K........................."
  ] };
  const signals = { x: 37, y: 6, rows: [
    ".QQQQ.......",
    "QccdcQQQ....",
    "QcccddccQ...",
    "QcccccddcQ..",
    ".QQcccccdcQ.",
    "...QQQcccdQ.",
    "......QccdcQ",
    "......QcccdQ",
    ".......QcccQ",
    ".......QcccQ",
    ".......QcccQ",
    "........QQQ."
  ] };
  const wave = { x: 37, y: -1, rows: [
    ".QQQQQ.............",
    "QcccddQQQ..........",
    "QcccccdddQQ........",
    "QccccccccddQ.......",
    ".QQccccccccdQ......",
    "...QQQQcccccdQ.....",
    ".......QQccccdQ....",
    ".........QccccdQ...",
    "..........QccccdQ..",
    "...........QcccdQ..",
    "............QcccdQ.",
    "............QcccdQ.",
    ".............QccdQ.",
    ".............QcccdQ",
    ".............QcccdQ",
    "..............QcccQ",
    "..............QcccQ",
    "...............QQQ."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 60;
    const k=(t+29)%60,extend=pulse(k,7,18,47,56);
    paint(cam);
    if(extend>0) stretch(screen,24,26,extend,1);
    if(k>17&&k<48){
      disc("E",34,18,3);
      disc("R",34,17,2);
      dot(33,16,"W");
      const stage=(k-18)%14;
      if(stage<12) paint(signals);
      if(stage>=5) paint(wave);
    }
    return canvas;
  };
})();
return broadcast_iso;
},
function(){
const warppath_iso = (() => {
  // 次の島へ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const isles = { x: -1, y: -3, rows: [
    "..............................................KKK..............",
    ".............................................KYYGK.............",
    "............................................KYYYGOK............",
    "............................................KGYGGOK............",
    "............................................KOGGOHK............",
    ".............................................KHHHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".............................................KHIHK.............",
    ".........................................KKKKKHIHKKKKKK...K....",
    "......................................KKKLLLLKHIHKLLUUNKKKNK...",
    "....................................KKLLLLLLLKHIHKLLLLLNLNK....",
    "...................................KLLLLLLLLLKHIHKLLLLLUUUUK...",
    "..................................KULLLLLLLLLKHIHKLLLLLLLUUUK..",
    ".................................KULLLLLLLLLLKHIHKLLLLLLLLUUUK.",
    "................................KLUULLLLLLLLLKHIHKLLLLLLLUUUULK",
    "................................KLUULLLUUULLLKHHHKLLLLLLLUUUULK",
    "................................KLLUUULLLLLLLKHHHKLLUUUUUUUULLK",
    "................................KULLUUUUULLLLLKKKLLLUUUUUUULLVK",
    "................................KUULLLUUUUUUUUUUUUUUUUUUULLLVVK",
    "................................KNULVLLLLUUUUUUUUUUUUULLNLLNVVK",
    "................................KNNLLVLLVLLLLLLLLLLNLLLLNNNNVVK",
    ".................................KNULVLVLLLLLLLLLLLLNUUNUNNVVK.",
    "..................................KUUUVLLLLLLLLLLLLLUNUNVVVVK..",
    "...................................KUUUUUUUULLLLLLLUNNNNVVVK...",
    "....................................KHJUUUUUUUUUUUUUNNNNHHK....",
    "....................................KHHTTTTTUUUUUUUOHHHHHK.....",
    ".....................................KHJTTTTTJJOOOOJHHHHHK.....",
    "......................................KHHTTTJJJOOOJHHHHHK......",
    "......................................KHHHHTJJJJOHHHHHKK.......",
    ".......................................KHHHHHHJJOJHHKK.........",
    "........................................KHHHHHHJHHHK...........",
    "......K..KKKKKKKKKKKKK...................KKHHHHHHHK............",
    ".....KNKKLNLLLLLLLLLUUKKK..................KKKHHKK.............",
    "....KKLNLNLLLLLLLLLLLLLUUKK...................KK...............",
    "...KLLLUUULLLLLLLLLLLLLLLUUK...................................",
    "..KULLLLLLLLLLLLLLLLLLLLLUUUK..................................",
    ".KULLLLLLLLLLLLLLLLLLLLLLLUUUK.................................",
    "KLUULLLLLLLLLLLLLLLLLLLLLUUUULK................................",
    "KLUULLLUUULLLLLLLLLLLLLLLUUUULK................................",
    "KLLUUULLLLLLLLLLLLLLUUUUUUUULLK................................",
    "KULLUUUUULLLLLLLLLLLUUUUUUULLVK................................",
    "KUULLLUUUUUUUUUUUUUUUUUUULLLVVK................................",
    "KNULVLLLLUUUUUUUUUUUUULLNLLNVVK................................",
    "KNNLLVLLVLLLLLLLLLLNLLLLNNNNVVK................................",
    ".KNULVLVLLLLLLLLLLLLNUUNUNNVVK.................................",
    "..KUUUVLLLLLLLLLLLLLUNUNVVVVK..................................",
    "...KUUUUUUUULLLLLLLUNNNNVVVK...................................",
    "....KHJUUUUUUUUUUUUUNNNNHHK....................................",
    "....KHHTTTTTUUUUUUUOHHHHHK.....................................",
    ".....KHJTTTTTJJOOOOJHHHHHK.....................................",
    "......KHHTTTJJJOOOJHHHHHK......................................",
    "......KHHHHTJJJJOHHHHHKK.......................................",
    ".......KHHHHHHJJOJHHKK.........................................",
    "........KHHHHHHJHHHK...........................................",
    ".........KKHHHHHHHK............................................",
    "...........KKKHHKK.............................................",
    "..............KK..............................................."
  ] };
  const flag = { x: 46, y: 0, rows: [
    "....KKKK........",
    ".KKKMMMMKK......",
    "KMMMRRRRMMKKK...",
    "KRRRRPPPRRMMMKK.",
    "KRPPPRRRPPPRMMMK",
    "KRRRRRRRRRRPPRK.",
    "KRRRRRRRRRRRRMK.",
    "KRRRRRRRRRRRMK..",
    "KRRRRRRRRRRMK...",
    "KRRRRRRRRRRRMK..",
    "KRRRRRRRRRRRMK..",
    "KMMMMMMMMRRRRMK.",
    "KMMMKKKKMMMMMMK.",
    ".KKK....KKKKMMMK",
    "............KKK."
  ] };
  const tile = { x: -8, y: -6, rows: [
    ".......KKK.......",
    ".....KKYYYKK.....",
    "...KKYYYGYYYKK...",
    ".KKYYYGGGGGYYYKK.",
    "KIIYGGGGGGGGGYIIK",
    "KOOIIGGGGGGGIIGGK",
    "KHHOOIIGGGIIGGHHK",
    "KHHHHOOIIIGGHHHHK",
    ".KKHHHHOYGHHHHKK.",
    "...KKHHHHHHHKK...",
    ".....KKHHHKK.....",
    ".......KKK......."
  ] };
  const step = { x: -3, y: -5, rows: [
    "..BBB..",
    ".BWWWB.",
    "BWWWWWB",
    "BWWWWWB",
    "BWWWCCB",
    ".BCCCB.",
    "..BBB..",
    "..WWC..",
    ".BWWCB.",
    ".BCCCB.",
    "..BBB.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 11, 1, 1);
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
    const k=(t+32)%72;
    paint(isles);
    bend(flag,(j,v)=>.81*Math.sin(t*Math.PI/9+v*.4));
    const route=[[12,41],[20,35],[28,30],[36,24],[44,18]];
    for(let i=1;i<4;i++){
      const size=pulse(k,i*5,i*5+6,54+i*2,62+i*2);
      if(size>0) stretch(tile,0,0,size,size,route[i][0],route[i][1]+Math.round(5*(1-size)));
    }
    for(let i=0;i<5;i++){
      const age=k-13-7*i;
      if(age>=0&&age<14){
        const [u,v]=route[i];
        turn(step,0,0,.65*180/Math.PI,u+(i%2?1:-1),v-3);
      }
    }
    if(k>=46&&k<57) star(49,8,3,"Y");
    return canvas;
  };
})();
return warppath_iso;
},
function(){
const finishline_iso = (() => {
  // 目標に到達　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", h: "#9c6cfa", X: "#3bd7bf", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128"
  };
  const poles = { x: 1, y: -1, rows: [
    "...............................................KKKKK....",
    "..............................................KFFFYYK...",
    ".............................................KFFFFFYGK..",
    "............................................KFWWWFFYYGK.",
    "...........................................KYFWWWFYYYGOK",
    "...........................................KYFFFFYYYGGOK",
    "...........................................KYYYYYYYYGOOK",
    "...........................................KYYYYYYGGGOHK",
    "...........................................KGGYYGGGGOOHK",
    "............................................KGGGGGOOOHK.",
    ".............................................KOOOOOHHK..",
    "....KKKKK.....................................KHHHHHK...",
    "...KFFFYYK....................................KYYYGOK...",
    "..KFFFFFYGK...................................KYYYGOK...",
    ".KFWWWFFYYGK..................................KYYYGOK...",
    "KYFWWWFYYYGOK.................................KYYYGOK...",
    "KYFFFFYYYGGOK.................................KYYYGOK...",
    "KYYYYYYYYGOOK.................................KYYYGOK...",
    "KYYYYYYGGGOHK.................................KYYYGOK...",
    "KGGYYGGGGOOHK.................................KYYYGOK...",
    ".KGGGGGOOOHK..................................KYYYGOK...",
    "..KOOOOOHHK...................................KYYYGOK...",
    "...KHHHHHK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK....................................KYYYGOK...",
    "...KYYYGOK...................................KKYGGGYKK..",
    "...KYYYGOK..................................KYGGGGGGGYK.",
    "...KYYYGOK..................................KGGGGGGGGGK.",
    "...KYYYGOK..................................KGGGGGGGGGK.",
    "...KYYYGOK..................................KOGGGGGGJJK.",
    "...KYYYGOK..................................KJOGGGGOHHK.",
    "...KYYYGOK..................................KJOOOOOJHHK.",
    "...KYYYGOK...................................KKOOOOJKK..",
    "...KYYYGOK.....................................KKKKK....",
    "...KYYYGOK..............................................",
    "...KYYYGOK..............................................",
    "..KKYGGGYKK.............................................",
    ".KYGGGGGGGYK............................................",
    ".KGGGGGGGGGK............................................",
    ".KGGGGGGGGGK............................................",
    ".KOGGGGGGJJK............................................",
    ".KJOGGGGOHHK............................................",
    ".KJOOOOOJHHK............................................",
    "..KKOOOOJKK.............................................",
    "....KKKKK..............................................."
  ] };
  const left = { x: 5, y: 24, rows: [
    "....................KKKK.",
    "................KKKKWWWPK",
    "............KKKKPWWWWWWRK",
    "........KKKKPPPPRWWWWWRRK",
    "....KKKKWWWWRRRRWWWWWWRRK",
    ".KKKPPWWWWWWRRRRWWWWWWRRK",
    "KPPPRRWWWWWRRRRRWWWWWRRRK",
    "KRRRRWWWWWWRRRRRWWWWWRRRK",
    "KRRRRWWWWWWRRRRWWWWWMMMMK",
    "KRRRRWWWWWRRRRRWCCCCMMMMK",
    "KRRRWWWWWWRRMMCCCCCCMMMMK",
    "KRRRWWWWCMMMMMCCMMMMMMMMK",
    "KRRRCCCCCMMMMMMMMMMMKKKK.",
    "KMMCCCCCMMMMMMMMKKKK.....",
    "KMMCMMMMMMMMKKKK.........",
    "KMMMMMMMKKKK.............",
    "KMMMKKKK.................",
    ".KKK....................."
  ] };
  const right = { x: 27, y: 18, rows: [
    "......................KK.",
    "..................KKKKWPK",
    "..............KKKKWWWWWRK",
    "..........KKKKPPPWWWWWRRK",
    "......KKKKWWPPRRRWWWWWRRK",
    "..KKKKWWWWWWRRRRWWWWWWRRK",
    ".KPPPPWWWWWRRRRRWWWWWWRRK",
    "KPRRRRWWWWWRRRRRWWWWWRRRK",
    "KRRRRWWWWWWRRRRWWWWWWRMMK",
    "KRRRRWWWWWRRRRRWWWCCMMMMK",
    "KRRRRWWWWWRRRRCCCCCCMMMMK",
    "KRRRWWWWWWMMMMCCCCMMMMMMK",
    "KRRRWWCCCMMMMMMMMMMMMMKK.",
    "KRMCCCCCCMMMMMMMMMKKKK...",
    "KMMCCCMMMMMMMMKKKK.......",
    "KMMMMMMMMMKKKK...........",
    "KMMMMMKKKK...............",
    "KMKKKK...................",
    ".K......................."
  ] };
  const medal = { x: 8, y: 9, rows: [
    ".................KKKKKKK...............",
    "..............KKKGGGGGGGKKK............",
    "............KKGGGGGGGGGGGGGKK..........",
    "..........KKGGWWHHHHHHHHHGGGGKK........",
    ".........KGGWWHHYYYYaYYYYHHGGGGK.......",
    "........KGWWHHYYYYYYaYYYYYYHHGGGK......",
    ".......KGWGHYYYYYYYacaYYYYYYYHGGGK.....",
    "......KGWGHYYYYYYYYacaYYYYYYYYHGGGK....",
    ".....KGGWHYYYYYYYYacccaYYYYYYYYHGGGK...",
    "....KOGWHYYYYYYYYYaWdcaYYYYYYYYYHGGK...",
    "...KOGWHHYYYYYYYYaaWdccaYYYYYYYYHHGGK..",
    "...KOGGHYYYYYYYYYaWddccaYYYYYYYYYHGGK..",
    "..KOGGGHYYYYYYYYaaWddccaaYYYYYYYYHGGGK.",
    "..KOGGaaaaaaaaaaaWdddcccaaaaaaaaaaaGGK.",
    ".KOOGGHaabccdddddWdddccccccccccbaaHGGK.",
    ".KOOGGHYaabcccdddddddccccccccbbaaYHGGK.",
    ".KOOGGHYYaabbcccdddddccccccbbbaaYYHGGK.",
    ".KOGGGHYYYaabbcccccddcccbbbbbaaYYYHGGHK",
    ".KOGGGHYYYYYaabbccccccbbbbbaaYYYYYHGGHK",
    "KOOGGGHYYYYYYaabccccbbbbbbaaYYYYYYHGGHK",
    "KOOOGGHYYYYYYYabcccbbbbbbbaYYYYYYYHGGK.",
    "KOOOGGHYYYYYYYbcccbbbbbbbbbYYYYYYYHGGK.",
    ".KOOGGGHYYYYYabccbbbbbbbbbbaYYYYYHGGGK.",
    ".KOOOGGHYYYYYabcbbbbabbbbbbaYYYYYHGGHK.",
    ".KOOOGGHHYYYYabbbbaaaaabbbbaaYYYHHGGHK.",
    ".KOOOOGGHYYYabbbaaaYYYaaabbbaYYYHGGHK..",
    ".KOOOOGGGHYYabaaaYYYYYYYaaabaYYHGGGHK..",
    "..KOOOOGGGHaaaaYYYYYYYYYYYaaaaHGGGHK...",
    "..KOOOOOGGGaaYYYYYYYYYYYYYYYaaGGGHK....",
    "...KOOOOOGGGHHYYYYYYYYYYYYYHHGGGHHK....",
    "....KOOOHOGGGGHHYYYYYYYYYHHGGGGHHK.....",
    "....KOOOOHOOGGGGHHHHHHHHHGGGGHHHKK.....",
    ".....KOOOOHHHHGGGGGGGGGGGGGHHHHKMK.....",
    "......KOOOOOHHHHHGGGGGGGHHHHHOKMMMK....",
    ".......KOOOOOOHHHHHHHHHHHHHOOKRRMMK....",
    ".......KKKOOOOOOOHHHHHHHOOOKKRRRMMK....",
    ".......KMRKKOOOOOOOOOOOOOKKRRRRRMMMK...",
    "......KMMRRRKKKOOOOOOOKKKRRRRRRRRMMK...",
    "......KMRRRRRRRKKKKKKKMRRRRRRRRRRMMK...",
    "......KMRRRRRRRRRRMMKMMMRRRRRRRRRRMMK..",
    ".....KMRRRRRRRRRRRMK.KMMRRRRMRRRRRMMK..",
    ".....KMRRRRMRRRRRMMK.KMMRRRMMMMRRRRMK..",
    "....KMRRRMMMMRRRRMMK.KMMRRRMKKMMMRRMK..",
    "....KMRMMMKKMMRRMMK...KMMRMMK.KKMMMMMK.",
    "...KMMMMKK..KMMRMMK...KMMRMK....KKKMMK.",
    "...KMMKK.....KMMMMK...KMMMK........KK..",
    "....KK........KMMK.....KMMK............",
    "...............KMK.....KMK.............",
    "................K.......K.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 9, 1, 1);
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
    const k=(t+27)%64,finish=pulse(k,11,21,39,54);
    const swing=.82*pulse(k,16,24,43,57);
    paint(poles);
    turn(left,7,35,swing*180/Math.PI,0,0,true);
    turn(right,50,24,-swing*180/Math.PI,0,0,true);
    if(finish>0){
      const s=finish+.11*pulse(k,18,22,23,28);
      stretch(medal,28,29,s,s);
    }
    if(k>22&&k<33) star(18,16,3,"W");
    const colors=["R","G","c","X","h"];
    for(let i=0;i<10;i++){
      const age=k-18-i%5*2;
      if(age<0||age>20) continue;
      const x=28+(i%2?1:-1)*Math.round(12+age*.72+Math.sin(i*3+age*.49)*2);
      const y=24-Math.round(.22*age*(16-age))+(i%5-2)*3;
      stroke(x,y,x+(age%2?2:-2),y+2,2,colors[i%5]);
    }
    return canvas;
  };
})();
return finishline_iso;
}
]);
