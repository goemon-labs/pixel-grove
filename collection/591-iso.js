window.pixelBatch("591-iso",[
function(){
const milkmaid_iso = (() => {
  // 牧場のミルク売り　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", b: "#2a56ae", s: "#f39964",
    a: "#202e63", c: "#258ee8", t: "#ffdab3", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", F: "#fff2ce", J: "#aa5128",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const merchant = { x: -3, y: -2, rows: [
    "......................KKK...............................",
    "...................KKKaaaKKK............................",
    ".................KKaaaaaaaaaKKK.........................",
    "..............KKKaaaaabbbaaaaaaKK.......................",
    "............KKaaaaaabbbcccbaaaaaaK......................",
    "...........KaaaaabbbccccccccbbaaaaK.....................",
    "..........KaaaabbbcccccddddcccbbaaaK....................",
    ".........KaaabbbcnnndddcccccccccbbaaK...................",
    "........KaaabbcccnnnccccccccccccccbaaK..................",
    ".......KaaabbccddccccbbbbbbbbbbbbbbbaaK.................",
    "......KaabbcccdccccbbbbbbbbaaabbbbbbbaaK................",
    ".....KaabccccdcccbbbbbbbbaaaaaaaaaabbbaaK...............",
    "....KaabcccddccbbbbbbbbaaaaaaaaaaaaaaaaaaK..............",
    "...KaaabccdcccbbbbbbbaaaaaJJJJJJJaaaaaaaK...............",
    "...KaaabcdccbbbbbbbaaaaaJJJJJJJJJJJttJJJK...............",
    "...KaabccccbbbbbbaaaaaJJJJJJJttJJJJJttsJJK..............",
    "..KaaabcccbbbbbaaaaaJJJFJJJJttttttJJttssHK..............",
    "..KaaabcbbbbbbaaaaJJJFFFJJJttttttttKKtssHK..............",
    "..KaaabbbbbbbbaaaJJJFFFFFJttttttttKKWKssHK..............",
    "..KaaabbbbbbbaaaJJJFFFFKKKttttttttKKKKssHK..............",
    "..KaabbbbbbbaaaaJtttttKKWWKtttttttKZZKssHK..............",
    "..KaaddddcbbaaaJttttttKKWWKttttttttKKsssHK..............",
    ".KaddddddccbaaatttttttKKKKKttttttttssssHHK..............",
    ".KaddddddccbaattttttttKZZZKtttttttPPPPPHHK..............",
    "KacdddddcccbaatttttttttKKKtttttttsPPPPPHHK..............",
    "KacddddcccbbaattttPPPPPPttttttttsHsssHHHK...............",
    "KacccccccbbbaattttPPPPPPttttHtsHHsssHHHHK...............",
    ".KacccccbbCWWCCCCtttttttttttsHHsssHHHHHKKKKKKKKKKKK.....",
    ".KabbbbcWWWWWWWCCCAttttttssssssssHHHHHSSSSSSSSSSSSSKK...",
    "..KaaacWWWWWWWWCCCCAsssssssssssHHHHHHWWWWWWWWWWWWCCSSK..",
    "...KKaWWWWWWWWWCCCCAAsssssssHHHHHHHHWWWWWWWWWWWWWWCASBK.",
    "....KCWWWWWWWWWCCCCAASHHHHHHHHHHHHWWWWWWWWWWWWWWWWWASSK.",
    "...KaWWWWWWWWWWCCCCAASHHHHHHHHHHCWWWWWWWWWWWWWWWWWCASSBK",
    "...KCWWWWWWWWWCCCCCAASSHHHHHHABACCWWWWWWWWWWWWWWWCCASSBK",
    "..KaCWWWWWWWWCCCCCAAASSHHHWWWWBAAAAAAAAAAAAAAAAAAAAASBBK",
    "..KaCCWWWWWWCCCCCCAAASSWWWWWWWWBAAAAAAAAAAAAAAAAAAASSBK.",
    "...KCCCCCCCCCCCCCAAASSBWWWWWWWWBBBSSSSSSSSSSSSSSSSSBBBK.",
    "...KCCCCCCCCCCCCAAAASSBWWWWWWWWWBBBBBBBBBBBBBBBBBBBBBK..",
    "...KACCCCCCCCCCAAAASSBBWWWWWWWWWWWBBBBBBBBBBBBBBBBBKK...",
    "...KAACCCCCCCAAAAASSSBBWWWWWWWWWWWCAQQQQKKKKKKKKKKK.....",
    "....KAAAAAAAAAAAASSSBBWWWWWWWWWWWWWAAQQQK...............",
    "....KSAAAAAAAAASSSSBBBWWWWWWWWWWWWWAAQQQQK..............",
    ".....KSAAAAAASSSSSBBBWWWWWWWWWWWWWWCAAQQQK..............",
    "......KSSSSSSSSSBBBBWWWWWWWWWWWWWWWWAAQQQQK.............",
    ".......KBSSSSBBBBBBCWWWWWWWWWWWWWWWWAAAQQQQK............",
    ".......KQZBBBBBBBCCWWWWWWWWWWWWWWWWWWAAQQQQK............",
    ".......KQZZZAACCCCCWWWWWWWWWWWWWWWWWWAAAQQQQK...........",
    "......KQQZZAAACCCCCWWWWWWWWWWWWWWWWWWWAAQQQQK...........",
    "......KQZZZAACCCCCWWWWWWWWWWWWWWWWWWWWAAAQQQQK..........",
    ".....KQQZZZAACCCCCWWWWWWWWWWWWWWWWWWCCAAAQQQQK..........",
    ".....KQQZZAACCCCCCCWWWWWCWWWWWWWWCCCAAAAQQQQQQK.........",
    ".....KQZZZAAAACCCCCCCWCCCCCWWWCCCAAAAAQQQQQQQK..........",
    "....KQQZZZZZAAAACCCCCACCCCCCCCAAAAAAAQQQQQQKK...........",
    "....KQQQQZZZZZAAAACCAAAACCCAAAAAAAAQQQQQQKK.............",
    ".....KKQQQQQZZQQAAAAAAAAAAAAAAAAAQQQQQQHKK..............",
    ".......KKKQQQQQQQQAAAAAAAAQQQQQQQQQQQJHHDKK.............",
    "........KKOOOQQQQQQQQQQQQQQQQQQOOJJJJHHHDKK.............",
    ".......KKJOOOOOOQQQQQQHDKKHJJJJJJJJJHHHDDKK.............",
    ".......KKJJOOOOOJJJJHHHDKKKHJJJJJJHHHHDDKK..............",
    ".......KKHJJJJJJJJJHHHDDKKKKHHHHHHHHDDDKK...............",
    "........KKHJJJJJJHHHHDDKK..KKKDDDDDDDKKK................",
    ".........KKHHHHHHHHDDDKK....KKKKKKKKKKK.................",
    "..........KKKDDDDDDDKKK.......KKKKKKK...................",
    "...........KKKKKKKKKKK..................................",
    ".............KKKKKKK...................................."
  ] };
  const churn = { x: 21, y: 18, rows: [
    "................KKKKKKK................",
    "............KKKKCCCCCCCKKKK............",
    "..........KKCCCWWWWWWWWWCCCKK..........",
    ".........KCCWWSSSSSSSSSSSWWCCK.........",
    "........KCCWSSSSSSSSSSSSSSSWCCK........",
    ".......KCCSSSSCCCCCCCCCCCSSSSCCK.......",
    "......KCCWSSCCCCCCCCCCCCCCCSSWCCKKK....",
    "......KWWSSCCCCCCCCCCCCCCCCCSSWWSSSKK..",
    "......KWWWCCCCCCCCCCCCCCCCCCCWWWSSSSSK.",
    ".....KKAWWSCCCCCCCCCCCCCCCCCSWWBSSSSSSK",
    "..KKKSSSAWWWCCCCCCCCCCCCCCCWWWBBBBSSSBK",
    ".KSSSSSSSWWWWWCCCCCCCCCCCWWWWSBBKSSSBBK",
    "KSSSSSSSSAWWWWWWWWWWWWWWWWWSSBBKSSSBBK.",
    "KSSSSBBCWAAAWWWWWWWWWWWAAAABBBASSSBBK..",
    "KBSSSBCWWSAAAAAAWWWWWWWSSSSBBDASSBBK...",
    "KBSSSKCWWSAAAAAAAAAAAAASSSSBBDASSBK....",
    ".KBSSCCCWSAAAAAAAAAAAAASSSBBBDSSSBK....",
    ".KBSSCCCCBSAAAAAAAAAAAASSSBBDDSSSBK....",
    "..KSSACCCBSSSAAAAAAAAAASSSDDDDSSBBK....",
    "..KBSCAACCCSSSSSSAAAAASBBBDDSSSBBCK....",
    "..KBSCSAAAAAASSSSSSSSSSBBBSSSBBBBCK....",
    "...KBACSAAAAAAAAASSSSSSSSSSBBBBBCBK....",
    "...KBAACCCSSSSSSSSSSSSSSBBBBBBCCBBK....",
    "....KAACCCCWWSSSSSSSBBBBBBBBCCCSBBK....",
    "....KAACCCCWWCCBBBBBBBBBCCCCCSSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCCCAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KAACCCCWWCCCCCCCCCCCAAAAASSSBBK....",
    "....KSACCCCCCCCCCCCCCCCCAAAAASSSBBK....",
    "....KSSCCCCCCCCCCCCCCCCCAAAAASSSBBK....",
    "....KSSACCCCCCCCCCCCCCCCAASSSSSBBDK....",
    "....KBSAAACSSSSCCCCCCCSSSSAAABBBDDK....",
    "....KBBAAAAAACCSSSSSSSCCAASSBBBBDDK....",
    ".....KBBAAAAAAAAAAAAAAAASSSSBBBDDK.....",
    "......KBSSAAAAAAAAAAAAAASSSSSDDDK......",
    ".......KSSSSSAAAAAAAAAAASSBBDDDK.......",
    "........KKSSSSSSSSSSSSSSBBBBDKK........",
    "..........KKKSSSSSSSSSSSBBKKK..........",
    ".............KKKKKKKKKKKKK............."
  ] };
  const hands = { x: 7, y: 25, rows: [
    "...............................................KKK....",
    ".............................................KKFFtKK..",
    "............................................KFFFFFtsK.",
    "...........................................KtFFFFFttsK",
    "...........................................KFFFFFFttsK",
    "...........................................KFFFsssttsK",
    ".................KKK.......................KsssFtttssK",
    "...KKKKKK......KKtttKK.....................KttttttssHK",
    "..KZXXZZZKK...KFFFFFttK....................KtttttsssHK",
    ".KXXXXXXZZZKKKFFFFFFttsK...................KsssssssHHK",
    "KQXXXXXXXXZZZFFFFssstttsK...................KHsssHHHK.",
    "KXXXXXXXXXXXZFFFFFFFssssK....................KKHHHKK..",
    "KQXXXXXXXXXXXFFFFFFtttssK......................KKK....",
    "KQXXXXXXXXXXXtFFFFttttssK.............................",
    "KQQZXXXXXXXXXttttttttssHK.............................",
    ".KQQQZXXXXXXXtttttttsssHK.............................",
    "..KQQQQZXXXXXsstttssssHHK.............................",
    "...KKQQQQZXXXXssssssHHHK..............................",
    ".....KKQQQQZXXZHHHHHHHK...............................",
    ".......KKQQQQQQQQHHHKK................................",
    ".........KKQQQQQQKKK..................................",
    "...........KKKKKK....................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const a=t*Math.PI/30;
    const angle=.18*Math.sin(a);
    paint(merchant);
    turn(churn,40,39,angle*180/Math.PI,-1,-1,true);
    const y=24+Math.round(1.6*Math.cos(a*2));
    const x=39+Math.round(14*angle);
    line("W",x-6,y,x+6,y);
    disc("W",x-Math.round(4*Math.sin(2*a)),y-1,2);
    turn(hands,40,39,angle*180/Math.PI,-1,-1,true);
    return canvas;
  };
})();
return milkmaid_iso;
},
function(){
const copperowl_iso = (() => {
  // からくりフクロウ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", a: "#202e63",
    Z: "#10959a", X: "#3bd7bf", J: "#aa5128", z: "#9cffe7",
    Q: "#0b5263"
  };
  const caseOwl = { x: -2, y: 18, rows: [
    ".............................KKKKK.............................",
    "........................KKKKKGGGGGKKKKK........................",
    "......................KKGYYYYYYYYGGGGGGKK...KK.................",
    "....................KKYYYYYYYYYYYYYGGGGGGKKKKKKKK..............",
    "..................KKYYYYYYYYYYYYYYYYGGGGGGGKQQKKKKKK...........",
    ".................KYYYYYYYYYYYYYYYYYYYGGGGGKQQZQQQKKKKK.........",
    "..............KKKKKYYYYYYYYYYYYYYYYYYYGGGGKQGGGZQQQQKKK........",
    "...........KKKKKKQQKYYYYYYYYYYYYYYYYYYGGGKQGYYYYZQQQQQKK.......",
    ".........KKKKKQQQZQQKYYYYYYYYYYYYYYYYYGGKQGGYYYYYZZQQQKK.......",
    "........KKKQQQQZGGGQKYYYYYYYYYYYYYYYYYGKQHOGGYYYYGZZZQQKK......",
    ".......KKQQQQQZYYYYGQKYYYYYYYYYHHHHHYYGKQHOGGGYYYGXZZZQKK......",
    ".......KKQQQZZYYYYYGGQKYYYYYHHHHHHHHHHKQQHOOGGGGGGXXXZQKK......",
    "......KKQQZZZGYYYYGGOHQKYYHHHHqqqqqqqHKQQZHOOOGGGzXXXZZQKK.....",
    "......KKQZZZXGYYYGGGOHQKHHHqqqqqqqqqqqqKQZZHHOOOXXzXXXZQKK.....",
    "......KKQZXXXGGGGGGOOHQQKHqqqqqqqqqqqqqKQZZZHHHXXXzXXXZQQKK....",
    ".....KKQZZXXXzGGGOOOHZQQKqqqqqqqqqqqqqqKQQZZZZZZXXXzXXZQQKK....",
    ".....KKQZXXXzXXOOOHHZZQKqqqqqqqqqqqqqqqqKQZZZZZZZXXXzXZZQKK....",
    "....KKQQZXXXzXXXHHHZZZQKqqqqqqqqqqqqqqqqKQZZZQZZZXXXXzXZQQKK...",
    "....KKQQZXXzXXXZZZZZZQQKqqqqqqqqqqqqqqqqKQQZZZQZZZXXXXzZQQKK...",
    "....KKQZZXzXXXZZZZZZZQKqqqqqqqqqqqqqqqqqqKQZZZZQZZZXXXXZQQKK...",
    "...KKQQZXzXXXXZZZQZZZQKqqqqqqqqqqqqqqqqqqKQZZZZQZZZZXXXXZQQKK..",
    "...KKQQZzXXXXZZZQZZZQQKqqqqqqqqqqqqqqqqqqKQQZZZZQZZZZXXXZQQKK..",
    "...KKQQZXXXXZZZQZZZZQKqqqqqqqqqqqqqqqqqqqqKQZZZZZQZZZZXXZQQQKK.",
    "..KKQQZXXXXZZZZQZZZZQKqqqqqqqqqqqqqqqqqqqqKQQZZZZZQZZZXXZQQQKK.",
    "..KKQQZXXXZZZZQZZZZQQKqqqqqqqqqqqqqqqqqqqqKQQQZZZZZZZZZXXZQQKK.",
    ".KKQQQZXXZZZZQZZZZZQKqqqqqqqqqqqqqqqqqqqqqqKQQQQZZZZZZZZXZQQKK.",
    ".KKQQQZXXZZZQZZZZZQQKqqqqqqqqqqqqqqqqqqqqqqKQQQQQZZZQQZZZZQQKK.",
    ".KKQQZXXZZZZZZZZZQQQKqqqqqqqqqqqqqqqqqqqqqqqKQQQQQZZZQQZZZQQKK.",
    ".KKQQZXZZZZZZZZQQQQKHqqqqqqqqqqqqqqqqqqqqqqqqKKQQQQQZQQQZZZQQKK",
    ".KKQQZZZZQQZZZQQQQQKHqqqqqqqqqqqqqqqqqqqqqqqqqHKQQQQQQQQQQZQQKK",
    ".KKQQZZZQQZZZQQQQQKHHqqqqqqqqqqqqqqqqqqqqqqqqqHHKQQQQQQQQQQQQKK",
    "KKQQZZZQQQZQQQQQKKGGHHqqqqqqqqqqqqqqqqqqqqqqqHHHHKKQQQQKKKQQQKK",
    "KKQQZQQQQQQQQQQKOOOOHHqqqqqqqqqqqqqqqqqqqqqqqHHHHHKKQQQKKKKKQKK",
    "KKQQQQQQQQQQQQKOOOOOOHHGqqqqqqqqqqqqqqqqqqqqHHHHHK.KKKQKK.KKKK.",
    "KKQQQKKKQQQQKKKOOOOOOHHHGGqqqqqqqqqqqqqqqqqGHHHHJKK.KKKK....K..",
    "KKQKKKKKQQQKKKKGHOOOOOHHHqGqqqqqqqqqqqqqqGGHHHHOOJKK..K........",
    ".KKKK.KKQKKKKKGGGHOOOOOHHHqGGqqqqqqqqqqqGHHHHHGOOOJKK..........",
    "..K....KKKKKKOGGGGHHHHOOHHHqqGGGGqqqqqGGHHHHHGHOOJJHKK.........",
    "........K..KKOOGGGHGHHHHHHHHHHqqqGGGGGHHHHHGOOHOOJJHKK.........",
    "...........KKOOOOOHOOOHHHHHHHHHHHHHHHHHHHOHOOOHJJJHHKK.........",
    "............KKJOOOHOOJHJHHHHHHHHHHHHHHHOOOHOOJHJJHHKK..........",
    ".............KKJJJHJJJHHHHKKKHHHHHKKKKKJJJHJJJHHHHKK...........",
    "..............KKHHHHHHHHHKK..KKKKK....KKHHHHHHHHHKK............",
    "...............KKKKKKKKKKK.............KKKKKKKKKKK.............",
    "................KKKKKKKKK...............KKKKKKKKK.............."
  ] };
  const bob = { x: 23, y: 28, rows: [
    ".......KKK.......",
    "......KOOOK......",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    ".....KHGOOHK.....",
    "....KYYYYYGGK....",
    "...KYYYYYYYGGK...",
    "..KYYYYYYYGGGOK..",
    ".KYYYYYYYYGGGGOK.",
    ".KYYYYYYYYGGGOOK.",
    "KGYYHYYYYGGOHOOHK",
    "KGGYHGYGGGGOHOOHK",
    "KGGGHGGGGGOOHOHHK",
    ".KGGGHOOOOOHOOHK.",
    ".KOGGHHHHHHHOHHK.",
    "..KOOOOHHHOHHHK..",
    "...KOOOOOHHHHK...",
    "....KHHHHHHHK....",
    ".....KKKKKKK....."
  ] };
  const face = { x: 3, y: -1, rows: [
    "...................................................K..",
    "......................KKKKKKKKK...................KHK.",
    "..................KKKKGGGGGGGGGKKKK.............KKHHK.",
    ".KK............KKKYYYYYYYYYYYGGGGGGKKK.........KHHOHK.",
    "KHHKK.......KKKYYYYYYYYYYYYYYYYGGGGGGGKKK.....KHHOOHK.",
    "KHOOHKKK...KGYYYYYYYYYYYYYYYYYYYGGGGGGGGOKKKKKHOOOOHK.",
    "KHOOOOHHKKKYYYYYYYYYYYYYYYYYYYYYYGGGGHHHHHHHHHOOQOHHK.",
    "KHOOOOOOHHYYYYYYYYYYYYYYYYYYYYYGYYGHHGYYYGGGHHQQQOHK..",
    ".KHOQOOOOOHHHYYYYYYYYYYYYYYYzzXGGOHYYYYYYYYGGGHQQOHK..",
    ".KHOQQQOOOOOHHHHHHHHHYYYYYYzzzzXGOYYYYOOOOOOOGGHQOHK..",
    ".KHOQQQQQOOHHHYYYYGGGHHHGYzzzzXXZOHYYOOaaaaaOOGGHOHK..",
    ".KHOOQQQQQHGYYYYYYYYGGGOGYXzzXXZZOHOOaaaaaaaaaOOOHHK..",
    ".KHOOQQQQHYYYYYOOOOOOOGGGGXXXXZZQOHOaaWaaaaaaaaOOOHK..",
    ".KHHOQQQHYYYYOOaaaaaaaOOGGGZZZZQOHOaWWaaaaaaaaaaOOHK..",
    "..KHOQQHYYYYOaaaaaaaaaaaOOOOQQQHHHOaaaaaaaaaaaaaOOOHK.",
    "..KHOOHYYYYOaaaWaaaaaaaaaOOHHHHHYOaaaaaaaaaaaaaaaOOHK.",
    ".KGHOHGYYYOaaWWaaaaaaaaaaaOOHHYYYOaaaaaaaaaaaaaaaOOHK.",
    ".KGHOHYYYOaaaaaaaaaaaaaaaaaOHGYYOaaaaaaaaaaaaaaaaaOHHK",
    ".KGHOHYYYOaaaaaaaaaaaaaaaaaOHGGYOaaaaaaaaaaaaaaaaaOHHK",
    ".KGHHGYYOaaaaaaaaaaaaaaaaaaaHGGYOaaaaaaaaaaaaaaaaaOHHK",
    ".KGHHGYYOaaaaaaaaaaaaaaaaaaaHGGGOaaaaaaaaaaaaaaaaaOHHK",
    ".KGGHGGYOaaaaaaaaaaaaaaaaaaaHGGGOaaaaaaaaaaaaaaaaaOHHK",
    ".KGGHGGYOaaaaaaaaaaaaaaaaaaaOHGGGOaaaaaaaaaaaaaaaOHHK.",
    ".KGGHGGGOaaaaaaaaaaaaaaaaaaaOHGGGOaaaaaaaaaaaaaaaOHHK.",
    ".KOGHGGGOaaaaaaaaaaaaaaaaaaaOHOGGOOaaaaaaaaaaaaaOOHHK.",
    "..KGHGGGOaaaaaaaaaaaaaaaaaaaOHHOOGOaaaaaaaaaaaaaOHHK..",
    "..KOGHGGGOaaaaaaaaaaaaaaaaaOHHYGHOOOaaaaaaaaaaaOHHHK..",
    "...KOHOGGOaaaaaaaaaaaaaaaaaHYYYGGGHOOaaaaaaaaaOOHHK...",
    "...KOHOOOGOaaaaaaaaaaaaaaHYYYYYGGGGGHOOaaaaaOOHHHK....",
    "....KOHOOOOOaaaaaaaaaaaaHYYYYYYGGGGHOOOOOOOOOHHHK.....",
    ".....KOHOOOOOaaaaaaaaaaaOHYYYYYGGGGHHHHHHHHHHHHK......",
    "......KOHOOOOOOaaaaaaaOOHHHYYYYGGGHHHHHHHHHHHHK.......",
    ".......KOHHHOOOOOOOOOOHHHHHHGYYGGHOOHHHHHHHHHK........",
    "........KHHHHHHHHHHHHHHHHQQHGGYGHHOHHHHHHHHHK.........",
    ".........KKHHHHHHHHHHHHHOQQQHGGGHOHHHHHHHHKK..........",
    "...........KHHHHHHHHHHHHHOOQQHGHOHHHHHHHHK............",
    "............KKKHHHHHHHHHHHOOQHHHHHHHHHKKK.............",
    "...............KKKHHHHHHHHHOOQHHHHHKKK................",
    "..................KKKKHHHHHHHOHHKKK...................",
    "......................KKKKKHHHHK......................",
    "...........................KKHK.......................",
    ".............................K........................"
  ] };
  const back = { x: 6, y: 2, rows: [
    "...................KKKKKKKKK...................",
    "...............KKKKZZZZZZZZZKKKK...............",
    "............KKKXXXXXXXXXXXZZZZZZKKK............",
    "..........KKXXXXXXXXzzzXXXXXZZZZZZZKK..........",
    "........KKXXXXXXzzzzHHHHHXXXXZZZZZZZQKK........",
    ".......KZXXXXzzzHHHGGGGGHHHHXXZZZZZZZQQK.......",
    "......KXXXXXzXHHGGGGGGGGGGGHHXZZZZZZZZQQK......",
    ".....KXXXXXzHHGGGGGXXXXXGGGGGHHZZZZZZZZQQK.....",
    "....KXXXXzzHHGGGXXXXXXXXXXXGGGHHZZZZZZZQQQK....",
    "...KXXXXzXHHGGGXXXXXXXXXXXXXGGGHHZZZZZZQQQQK...",
    "..KZXXXzXXHGGGXXXXXXXXXXXXXXZGGGHZZZZZZQQQQHK..",
    "..KXXXXXXHGGGXXXXXXXXXXXXXXXXZGGGHZZZZZQQQQQK..",
    ".KZXXXXXXHGGXXXXXXXYYYYGXXXXXZZGGHZZZZZQQQQQHK.",
    ".KZXXXXXHGGGXXXXXXYYYYYGGXXXXZZGGGHZZZZQQQQQHK.",
    "KZZXXXXXHGGXXXXXXYYYYYYGGOXXXZZQGGHZZZZQQQQQHHK",
    "KZZXXXXXHGGXXXXXGYYYYYYGGOHXZZZQGGHZZZQQQQQQHHK",
    "KZZXXXXXHGGXXXXXGYYYYYGGGOHXZZZQGGHZZZQQQQQQHHK",
    "KZZZXXXXHGGXXXXXGYYYYGGGOOHZZZZQGGHZZQQQQQQQHHK",
    "KZZZZXXXHGGXXXXXGGGGGGGGOOHZZZQQGGHZQQQQQQQHHHK",
    "KZZZZZZXHGGXXXXXOGGGGGGOOHHZZZQQGGHQQQQQQQQHHHK",
    "KZZZZZZZHGGZXXXXXOGGGOOOHHZZZQQQGGHQQQQQQQHHHHK",
    "KZZZZZZZHGGGXXXXXXOOOOOHHZZZQQQGGGHQQQQQQHHHHHK",
    "KQZZZZZZZHGGZZXXXXXHHHHHZZZQQQQGGHQQQQQQQHHHHHK",
    ".KZZZZZZZHGGGZZZZZZZZZZZZZQQQQGGGHQQQQQQHHHHHK.",
    ".KQZZZZZZZHGGGZZZZZZZZZZQQQQQGGGHQQQQQQHHHHHHK.",
    "..KQQZZZZZHHGGGQZZZZZZQQQQQQGGGHHQQQQHHHHHHHK..",
    "..KQQQQZZZZHHGGGQQQQQQQQQQQGGGHHQQQQHHHHHHHHK..",
    "...KQQQQQQZZHHGGGGGQQQQQGGGGGHHQQQQHHHHHHHHK...",
    "....KQQQQQQQQQHHGGGGGGGGGGGHHQQQQHHHHHHHHHK....",
    ".....KQQQQQQQQQHHHHGGGGGHHHHQQQHHHHHHHHHHK.....",
    "......KHQQQQQQQQQQHHHHHHHQQQHHHHHHHHHHHHK......",
    ".......KHHQQQQQQQQQQQQQQQHHHHHHHHHHHHHHK.......",
    "........KKHHHHHHQQQHHHHHHHHHHHHHHHHHHKK........",
    "..........KKHHHHHHHHHHHHHHHHHHHHHHHKK..........",
    "............KKKHHHHHHHHHHHHHHHHHKKK............",
    "...............KKKKHHHHHHHHHKKKK...............",
    "...................KKKKKKKKK..................."
  ] };
  const profile = { x: 8, y: 3, rows: [
    "..................KKKKKKK..................",
    "..............KKKKZZZZZZZKKKK..............",
    "...........KKKXXXXXXXXXXZZZZZKKK...........",
    ".........KKXXXXXXXXXXXXXXXZZZZZZKK.........",
    "........KXXXXXXXXXXXXXXXXXXZZZZZZQK........",
    ".......KXXXXXXXXXXGGGGGGGGGGZZZZZZQK.......",
    ".....KKXXXXGGGGGGGXXXXXXXXXXGGGGGGZQKK.....",
    "....KZXXXGGXXXXXXXXXXXXXXXXXZZZZZZGGQQK....",
    "....KXXGGXXXXXXXXXXXXXXXXXXXZZZZZZZQGQK....",
    "...KXGGXXXXXXXXXXXXXXXXXXXXXZZZZZZZZQGGK...",
    "..KGGXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZQQQGK..",
    "..KXXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZQQQQK..",
    ".KZXXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZQQQQQHK.",
    ".KZXXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZQQQQQHK.",
    ".KZXXXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZQQQQQHK.",
    "KZZZXXXXXXXXXXXXXXXXXXXZZZZZZZZZZZQQQQQQHHK",
    "KZZZXXXXXXXXXXXXXXXXXXZZZZZZZZZZZQQQQQQHHHK",
    "KZZZZXXXXXXXXXXXXXXXZZZZZZZZZZZZZQQQQQQHHHK",
    "KZZZZZZXXXXXXXXXXZZZZZZZZZZZZZZZQQQQQQQHHHK",
    "KZZOZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQQQHHOHK",
    ".KZZOOZZZZZZZZZZZZZZZZZZZZZZZZQQQQQQQHHOHK.",
    ".KZZZZOZZZZZZZZZZZZZZZZZZZZZQQQQQQQQQOOHHK.",
    ".KQZZZZOOZZZZZZZZZZZZZZZZZZQQQQQQQQQOHHHHK.",
    "..KQZZZZZOOZZZZZZZZZZZZZZQQQQQQQQQQOHHHHK..",
    "..KQQZZZZZZOOZZZZZZZZZZQQQQQQQQQQOOHHHHHK..",
    "...KQQQQZZZZZOOOOZZQQQQQQQQQQQOOOHHHHHHK...",
    "....KQQQQQQQQQQQQOOOOQQQQOOOOOQHHHHHHHK....",
    "....KHQQQQQQQQQQQQQQQOOOOQQQQHHHHHHHHHK....",
    ".....KKQQQQQQQQQQQQQQQQQQQQHHHHHHHHHKK.....",
    ".......KHQQQQQQQQQQQQQQQHHHHHHHHHHHK.......",
    "........KHHHHQQQQQQHHHHHHHHHHHHHHHK........",
    ".........KKHHHHHHHHHHHHHHHHHHHHHKK.........",
    "...........KKKHHHHHHHHHHHHHHHKKK...........",
    "..............KKKKHHHHHHHKKKK..............",
    "..................KKKKKKK.................."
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
    const a=t*Math.PI/18;
    const spin=Math.PI*2*Math.max(0,Math.min(1,(t-18)/30));
    const ratio=Math.cos(spin);
    const side=ratio<0?back:face;
    const shift=Math.round(4*Math.sin(spin));
    paint(caseOwl);
    turn(bob,31,31,.41*Math.sin(a)*180/Math.PI,0,0,true);
    const width=.46+.54*Math.abs(ratio);
    const project=x=>29+shift+Math.round((x-29)*width);
    if(width<.88)paint(profile);
    each(side,(x,y,c)=>dot(project(x),y,c));
    if(ratio>.26){
      const iris=Math.round(2+3.5*Math.abs(Math.sin(a+.7)));
      for(const [x,y] of [[21,21],[44,18]]){
        const u=project(x);
        const size=Math.round(iris*width);
        disc("X",u,y,size);
        disc("K",u+1,y,Math.max(1,size-2));
        disc("W",u+2,y-2,1);
      }
    }
    return canvas;
  };
})();
return copperowl_iso;
},
function(){
const anteater_iso = (() => {
  // オオアリクイの歩み　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    q: "#363047", y: "#9b7d71", x: "#211829"
  };
  const tail = { x: -1, y: 12, rows: [
    ".........KKK................",
    ".......KKDDDKKKK............",
    ".....KKDDDDDDDDDKKK.........",
    "....KDDBBBBBDDDDDDDK........",
    "...KDDDDBBBBBBBBBDDDK.......",
    "....KKDDDBBBBBBBBBDDDK......",
    ".....KDDDDSSSSSSSBBDDK......",
    ".....KDDDBBBSSSSSSBBDDK.....",
    "....KDDDBBBBBBSSSSSBBDDK....",
    "...KDDDBBBBBBSSSSSSSBDDDK...",
    "..KDDDBBBBBSSSSSAAAABBDDK...",
    "..KDDBBBBSSSSSAASSSSSBBDDK..",
    ".KDDBBDSSSSSSASSSSSSSSBBDK..",
    "..KKKDBBBSSAASSSSSBSSSBBDDK.",
    "...KDDBBBSASSSSSBBSSSBBBBDK.",
    "...KDDBBSSSSSSSBSSSSSBBBBDK.",
    "...KDDBSSSSSSBBSSSSSSBBBBBK.",
    "..KDDBBSSSSSBSSSSSSSBBBBBBDK",
    "..KDDBSSBBSSSSSSSSSSBBBBBDDK",
    "..KDDBBBBSSSSSSSSSSBBBBBDDK.",
    "..KDBBBBBSSSSBSSSBBBBBBDDK..",
    ".KDDBDBBSSSSBBSSBBBBBDDDK...",
    ".KDDDBBBSSBBBSBBBBBBBBBK....",
    ".KDDDBBSBBBBBBBBBBBBBBK.....",
    "KDDDDBBBBBBBBBBBBBBBKK......",
    "KDKDDBBBBBBBBDBBBBDDDDK.....",
    ".KKDBBBBBBBDDBBBBDDDDK......",
    "..KDBBBBDDDDDBBDDDDKK.......",
    "..KDBBDDDDDDBDDDDKK.........",
    "..KDDDDDDDDDDDDKK...........",
    "..KDDDDDKKKDDKK.............",
    "..KDDKKK.KDKK...............",
    "...KK.....K................."
  ] };
  const body = { x: 13, y: 10, rows: [
    "............KKKKKKKKKKK............",
    ".........KKKAWWAAAASSSSKKK.........",
    ".......KKAAWWWWWWAAAASSSSBKK.......",
    "......KSAAWWWWWWWWWAAASSSSSBK......",
    ".....KAAWWWKKWWWWWWWWASSSSSSBK.....",
    "....KAWWWKKKKKKKKWWWWWWSSSSSBBK....",
    "...KAWWKKKKKKKKKKKKWWWWWSSSSSBBK...",
    "..KSAAKKKKKKKKKKKKKKWWWWWWSSSBBBK..",
    "..KAAAAKKKKKKKKKKKKKKKWWWWWSSBBBK..",
    ".KSAAAAAKKKKKKKKKKKKKKKWWWWWSBBBDK.",
    ".KSAAAAAAKKKKKKKKKKKKKKKWWWWWWBBDK.",
    ".KSAAAAACCKKKKKKKKKKKKKKKKWWWWWBDK.",
    "KSSSAACCBBCCKKKKKKKKKKKKKKKWWWWBDDK",
    "KSSSSCSSSSSBBKKKKKKKKKKKKKKKWWWBDDK",
    "KSSSSSSSSSSSBDKKKKKKKKKKKKKKWWWDDDK",
    ".KSSSSSSSSSSBBWKKKKKKKKKKKKKKWWDDK.",
    ".KSSSSSSSSSSBBDKKKKKKKKKKKKKKWWDDK.",
    ".KBSSSSSSSSSBBDWKKKKKKKKKKKKKKWDDK.",
    "..KSSSSSSSSSBBDSWKKKKKKKKKKKKKDDK..",
    "..KSSSSSSSSSBDDSWKKKKKKKKKKKKKKDK..",
    ".KSSSSSSSSSBBDBBWWKKKKKKKKKKKKKK...",
    ".KSSSSSSSSSBDDBBBWWKKKKKKKKKKKK....",
    "KDSSSSSSSSBBDBBBBWWKKKKKKKKKKWK....",
    "KDSSSSSSSSBDDBBBBDWWKKKKKKKKWWK....",
    "KDSSSSSSSBBDDDDDDDDWWKKKKKWWWK.....",
    "KDSSSSSSSBBDDDDDDDDDWWWKKWWKK......",
    "KDSSSSSSSBBDSSSSSSSBBKWWWWK........",
    "KDSSSSSSSBBDSSSSSSSSBBKWKK.........",
    "KDSSSSSSSBBDSSSSSSSSSBDK...........",
    "KDSSSSSSSBBDSSSSSSSSSBBK...........",
    "KDSSSBBBBBBBDDSSSSSSSBDK...........",
    "KDSSBBBBBBBBDDDSSSSSBBDK...........",
    "KDSBBBBBBBBBDDDqSSSBBDDK...........",
    ".KDDBBBBBBBDDDDqBBBDDDK............",
    ".KDDDBBBDDDDDqqqDDDDDK.............",
    "..KDDDDDDDDDqqqKKKKKK..............",
    "...KKqqqqqqqqqK....................",
    ".....KKKKKKKKK....................."
  ] };
  const arm = { x: 31, y: 25, rows: [
    "...KKKKK...........",
    "..KSWSSSK..........",
    ".KAWWWASSK.........",
    ".KWWWWWSSK.........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWSSBK........",
    "KBWWWWWWSSSKK......",
    "KBWWWWWWWWSSSKK....",
    "KBAWWWWWWWWWSSSK...",
    "KBAAWWWWDDDWWASSK..",
    "KBAAAWWWDDDDDDSSK..",
    ".KBSAAWWDDDDDDDSBK.",
    ".KBBBSAWDDDDDDDDBK.",
    "..KKBBBSDDDDDDDDDK.",
    "....KKBBDDDDDDDDDDK",
    "......KKBBDDDDDDKK.",
    "........KKBBBBDDDK.",
    "..........KKKKKKK.."
  ] };
  const face = { x: 32, y: 12, rows: [
    "....KKK..KKK.....................",
    "..KKyyyKKSSSKKK..................",
    ".KyyyyyBBAAASSSKK................",
    ".KyyyyyyBAAAASSSBK...............",
    "KyyyyyyyBDAACSSSSBK..............",
    "KyyyyyyyBDAAACAABBBK.............",
    "KyyyyyyyBDAAAACAABBK.............",
    "KByyyyyyBDAAAAACABBDK............",
    "KBBByyyBDDAAxxAACABDK............",
    "KSBBBBBDDAAxxWxAACABK............",
    "KSDDDDDDDASxxxxAACAABK...........",
    "KSSSDDDSSSSxHHDSAACABBK..........",
    "KSSSSSSSSSBBxxSDSAACABK..........",
    "KBSSSSSSSBBSSSSSDAACAABK.........",
    ".KBSSSSSSBSSSSSSSDAACABBK........",
    ".KBBBBBBBSSSSSSSSSDAAAABBK.......",
    "..KBBBBBBSSSSSSSSSSSAAASBK.......",
    "...KDBBBSSSSSSSSSSSSAAAABBK......",
    "....KKDBBBSSSSSSSSSSSAAASBBK.....",
    "......KKKBBBBSSSSSSSSSAAABBK.....",
    ".........KKBBBBSSSSSSSSAASBBK....",
    "...........KKBBBBSSSSSSSAABBK....",
    ".............KBBBBSSSSSSAASBBK...",
    "..............KKBBBSSSSSSAABBK...",
    "................KBBBBSSSSSABBDK..",
    ".................KKBBBSSSSBBBBDK.",
    "...................KBBBSSDBBBBDqK",
    "....................KBBBBDBBBDDqK",
    ".....................KKBBDDDDDqqK",
    ".......................KBBDDDqqK.",
    "........................KKBqqqK..",
    "..........................KKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 6, y + 10, 1, 1);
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
    const a=t*Math.PI/18;
    const pace=.36*Math.sin(a*2)*180/Math.PI;
    turn(tail,20,24,.21*Math.cos(a)*180/Math.PI,5,0,true);
    turn(arm,36,30,-pace,4,-1-Math.round(Math.max(0,3*Math.cos(a*2))),true);
    paint(body,2);
    turn(arm,36,30,pace,0,Math.min(0,Math.round(3*Math.cos(a*2))),true);
    turn(face,39,21,(.08+.27*Math.sin(a))*180/Math.PI,-1,0,true);
    return canvas;
  };
})();
return anteater_iso;
},
function(){
const crystalveil_iso = (() => {
  // 星読みのヴェール　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    d: "#64ceff", n: "#bcf4ff", f: "#49266a"
  };
  const veil = { x: 0, y: 3, rows: [
    "............................KKKKK........................",
    "....................KKKKKKKKfffffKKKK....................",
    "...............KKKKKfffffffffffffffffKKKK................",
    ".............KKffffffgggggfffffffffffffffKKKK............",
    "...........KKffffffgggggggggggggggfffffffffffKKK.........",
    ".........KKffffffgggggggggggggggggggggggggffffffK........",
    ".......KKfffffgggggggggggggggggggggggggggggggggfK........",
    "......KfffffgggggggggggggggbbbbbbbbbbbbggggggggfK........",
    ".....KffffggggbbbbbbbbbbbbbbbbbbbbbbbbbggggggggfK........",
    ".....KffggggggbbbbbbbbbbbbbbbbbbbbbbbbbggggggggffK.......",
    ".....KffggggggbbbbbbbbbbbbbbbbbbbbbbbbbbgggggggffK.......",
    ".....KffggggggbbhhbbbbbbbbbbbbbbbbbbbbbbgggggggffK.......",
    ".....KffgggghhhhhhbbbbbbbbbbbbbbbbbbbbbbgiiiigggfK.......",
    ".....KffgghhhhhhhhbbbbbbbbbbbbbbbbbbbbbbgiiiigggfK.......",
    ".....KffgghhhhhhhbbbbbbbbbbbbbbbbbbbbbbbbiiiigggfK.......",
    ".....KffgghhhhhhhcbbbbbbbbbbbbbbbbbbbhbbbiiiigggfK.......",
    ".....KffghhhhhhhhcccbbbbbbbbbbbbbbbhhhbbbiiiigggffK......",
    "......KfghhhhihhhcccccbbbbbbbbbbbbhhhgbbbiiiiiggffK......",
    "......KfghhiiihhbcccccccbbbbbbbbbhhhggbbbiiiiiggffK......",
    "......KfghhiiihhccccccccccbbbbbhhhhhggbbbbiiiiggffK......",
    "......KfghhiiihhcddcccccccbbbbhhhhhgggbbbbiiiiggffK......",
    "......KfhhiiihhhcdddddcccbbbbbhhhhggggbbbbiiiiggffK......",
    "......KfhhiiihhhcdddddcccbbbbbhhhhggggbbbbiiiihgffK......",
    "......KfhhiiihhbcddddcccbbbbbbhhhgggggbbbbiiiihggffK.....",
    "......KfhhiiihhbdddddcccbbbbbbhhhgggggbbbbiiiihhgffK.....",
    "......KhhhiiihhbdddddcccbbbbbbhhhgggghbbbbiiiihhgffK.....",
    "......KhhiiiihhcddddcccbbbbbbbhhhgggghbbbbbiiihhgffK.....",
    ".....KfhhiiihhbcddddcccbbbbbbbhhhgggghhbbbbiiihhgffK.....",
    ".....KfhhiiihhbcdddcccbbbbbbbbhhhgggghhbbbbbiihhhfffK....",
    ".....KfhhiiihhbccddcccbbbbbbbbhhhgggghhbbbbbgihhhgffK....",
    "....KfhhhiiihhbccddcccbbbbbbbbhhhgggghhbbbbbgihhhgfffK...",
    "....KfhhiiihhhbccdcccbbbbbbbbbhhhgggghhbbbbbbghhhggffK...",
    "....KfhhiiihhhbccdcccbbbbbbbbbhhggggghhbbbbbbgghhhgffK...",
    "...KfghhiihhhhccccccbbbbbbbbbhhhgggghhhbbbbbbgghhhggffK..",
    "...KfghhiihhhhccccccbbbbbbbbbhhhgggghhhbbbbbbgghhhhggfK..",
    "..KffhhhihhhhhccccccbbbbbbbbbhhhggghhhhbbbbbbbghhhhhgfK..",
    "..KfghhiihhhhhcccccbbbbbbbbbbhhhggghhhhbbbbbbbghhhhhggfK.",
    "..KfghhihhhhhbcccccbbbbbbbbbbhhhgghhhhhbbbbbbbghhhhhhgfK.",
    ".KffghhihhhhhbccccbbbbbbbbbbbhhhggbhhhhYbbbbbbghhhhhhGgfK",
    ".KffhhhYhhhhhbccccbbbbbbbbbbbhhhghbbbhYGYbbbbbbhYhhGGfffK",
    ".KfghhYGYhhhhccccbbbbbbYbbbbbhhhhbbbGGgGbbbbbbbYGYGffffK.",
    "KffGGhhGhhhhhccccbbbGbYGYbbbbhhhhbbGfgGGggggbbbGGffffKK..",
    "KffffGGhhhhhhcccbgGGbGGGbbbbbhhhbbGffffgGGgggGGffffKK....",
    ".KKffffGGhhhhcYgGGffffbGbbbbbhhbbGfKKfffffGGGffffKK......",
    "...KKffffGGhhYGYffffKfffGGbbbYhbGfK..KKffffffffKK........",
    ".....KKffffGGGGfffKK.KKfffGbYGYGfK.....KKKfffKK..........",
    ".......KKfffffffKK.....KfffGGGGffK........KKK............",
    ".........KKfffKK........KKfffGffK........................",
    "...........KKK............KffffK.........................",
    "...........................KKfK..........................",
    ".............................K..........................."
  ] };
  const circlet = { x: 5, y: -1, rows: [
    ".........................K.....................",
    "........................KHK....................",
    ".......................KHGHK.................K.",
    ".......................KGGGHK...............KHK",
    ".K....................KHGaGGK..............KHHK",
    "KHKK.................KHGanaGHK...........KKHOHK",
    "KHOHK................KGGnndGGHK.........KHOOOHK",
    "KHOOOKK.............KHGanndaGGHK.......KHOOGOHK",
    "KHOYOOHKK..........KHGGnWnddaGGHK....KKOYYYGGHK",
    "KHOGYYOHHK.........KGGdWWndddaGHK..KKHOYYYYYGOK",
    "KHOOGGYOOHKK......KHGanWWnddddGGHKKHOGGYYYYGGOK",
    "KHOOGGGYYOHHKKK..KHGGdWnnWddddaGGHOGGGYYYYGGGOK",
    "KHHYYYGGGYYOHHHKKHGGanWnnWdddddaGGHYYYGGGGGGOHK",
    "KHYYYYYGOGGYYYOHHHGadWnnnWddddddaGHYYYYOOOOOHHK",
    "KHYYYYGGOGGGGGYYHGGdnWnnnnddddddaGGHYYGGHOHHHK.",
    "KHYYYGGGOGYYYGGHGGadWnnnnndddddccaGGHGGGOOOOHK.",
    "KHGGGGGOHYYYYYGHGGdnnnnnnndcccccaGGHGGGOHOOHHK.",
    ".KOOOOOHHYYYYGHGGaabddnnncccccccaGGHOOOHHHHHK..",
    "..KHOHHHOYYYGGGHGGaabbbbdccccccaGGHHOHHHHHKK...",
    "...KHHHHOGGGGGOHHGGaabbbbcccccaGGHOOOOHHKK.....",
    "....KKHHHOOOOOHHOHGGaabbbbcccbaGHOOOHHHK.......",
    "......KHHHHOHHHOOOHGGaabbbcccaGGHOOHHKK........",
    ".......KKHHHHHHHHOOHGGGabbccaGGHOHHKK..........",
    ".........KKKKHHHHHHHHHGGabcbGGHOHKK............",
    ".............KKKHHHHHHHGGabaGHHKK..............",
    "................KKKKHHHHGGaGGHK................",
    "....................KKKHHGGGHK.................",
    ".......................KHHGHK..................",
    "........................KHHHK..................",
    ".........................KHK...................",
    "..........................K...................."
  ] };
  const pendant = { x: -6, y: -2, rows: [
    ".....KKK.....",
    "....KYYGK....",
    "...KYYYGOK...",
    "...KGYHGOK...",
    "...KOHHHHK...",
    "....KHcHK....",
    "...KHcdcHK...",
    "..KHcdWccHK..",
    ".KHHcWdccHHK.",
    ".KHcWddcccHK.",
    "KHcddddccccHK",
    ".KHccddcccHK.",
    "..KHcccccHK..",
    "...KHHcHHK...",
    "....KHHHK....",
    ".....KHK.....",
    "......K......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
    const t = frame % 66;
    const a=t*Math.PI/33;
    const wave=y=>4*Math.sin(a-y*.105)*(y/49)**2;
    each(veil,(x,y,c)=>dot(x+Math.round(wave(y)),y,c));
    paint(circlet);
    for(const [x,y,delay] of [[12,47,0],[29,50,17],[43,45,34]]){
      const angle=.23*Math.sin(a-delay*.08);
      const u=x+Math.round(wave(y));
      turn(pendant,0,0,angle*180/Math.PI,u,y,true);
      if(t>=delay&&t<delay+11)star(u-Math.round(angle*5),y+7,2,"W");
    }
    if(t>=51)star(28,10,3,"W");
    return canvas;
  };
})();
return crystalveil_iso;
},
function(){
const mangoshave_iso = (() => {
  // マンゴーかき氷　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", d: "#64ceff",
    J: "#aa5128"
  };
  const glass = { x: 0, y: 8, rows: [
    "......................KKKKKKKKKKKKKKK......................",
    "..................KKKKCCCCCCCCCCCCCCAKKKK..................",
    "................KKCCCWWWWWWWWCCCCCCCCCCAAKK................",
    "..............KKCWWWWWWWWWWWWWWCCCCCCCCCCAAKK..............",
    "............KKCWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAKK............",
    "...........KCWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAK...........",
    "..........KCWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAK..........",
    "........KKWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAAKK........",
    ".......KCWWWWWWWWWWWWWWWWWWWdddWWWWCCCCCCCCCCAAAAASK.......",
    "......KCCWWWWWWWWWWWWdddddddddddddddddCCCCCCCAAAAASSK......",
    "......KCWWWWWWWWWWddWWWWWWWWWWWWWWWWWWWddCCCCAAAAAASK......",
    ".....KCWWWWWWWWWWWWWWWWWWCCCCCCCCCWWWWWWWWWWCAAAAAASSK.....",
    "....KCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCWWWWWWWAAASSSK....",
    "....KCWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWWSSSK....",
    "...KCCWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWSSK...",
    "...KCWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWSK...",
    "..KWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWK..",
    ".KWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWK.",
    ".KWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWK.",
    "KWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWK",
    "KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    "KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBK",
    ".KSAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBK.",
    ".KSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSBBBK.",
    "..KSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSBBBK..",
    "..KAASAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSBBBBBK..",
    "...KAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAASBBBBBBBK...",
    "...KAAAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCAAAAASSSBBBBBBBBK...",
    "....KAAAdddAAAAAAAAACCCCCCCCCCCCCCCCCCASSSSSSSSBCddBBBK....",
    "....KSAAAdddWddAAAAAAAAAAAAAAAAAAAAAAASSSSSSdddCddBBBBK....",
    ".....KSAAAdddWddddddAAAAAAAAAAAAAAAAAASdddddddCddBBBBK.....",
    "......KSSAAddWdddddddddddddddddddddddddddddddCddBBBBK......",
    "......KSSSSAddWdddddddddddddddddddddddddddddCddBBBBBK......",
    ".......KSSSSSSdWWddddddddddddddddddddddddddCdBBBBBBK.......",
    "........KKSSSSSSdWWWdddddddddddddddddddddddBBBBBBKK........",
    "..........KSSSSSSSddWWdddddddddddddddddddBBBBBBBK..........",
    "...........KBSSSSSSSSdddddddddddddddddBBBBBBBBBK...........",
    "............KKBBBSSSSSSSSSSSdddBBBBBBBBBBBBBBKK............",
    "..............KKBBBBBBBBBBBBBBBBBBBBBBBBBBBKK..............",
    "................KKBBBBBBBBBBBBBBBBBBBBBBBKK................",
    "................KWWWCCBBBBBBBBBBBBBBBCCWWWK................",
    "...............KWWCCCCCCACCCCCCAASSCCCCCCWWK...............",
    "..............KWWCCCCCCCACCCCCCAASSCCCCCCCWWK..............",
    ".............KWWCCCCCCCCACCCCCCAASSCCCCCCCCWWK.............",
    ".............KCCCCCCCCCCSCCCCCCAASBCCCCCCCCCCK.............",
    ".............KCCCCCCCCCCSAACCCCASBBCCCCCCCCCCK.............",
    ".............KSCCCCCCCCCCAAAAAASSBCCCCCCCCCCBK.............",
    "..............KSCCCCCCCCCCCAAAASCCCCCCCCCCCBK..............",
    "...............KSCCCCCCCCCCCCCCCCCCCCCCCCCBK...............",
    "................KAAACCCCCCCCCCCCCCCCCCCBBBK................",
    ".................KKKAAAACCCCCCCCCCCSSSSKKK.................",
    "....................KKKKAAAAAAAAAASKKKK....................",
    "........................KKKKKKKKKKK........................"
  ] };
  const ice = { x: 3, y: 1, rows: [
    "........................BBB..........................",
    "......................BBWWWBB........................",
    "....................BBWWWWWWWBB......................",
    "..................BBWWWWWWWWWCCBB....................",
    ".................BWWWWWWWWWWWCCCCB...................",
    "................BWWWWWWWWWWWWCCACCBB.................",
    "...............BWWWWWWWWWWWWCCCAWWWWBB...............",
    "..............BWWWWCWWWWWWCCCCCAWWWWWCB..............",
    ".............BWWWWWWCCWCCCCCCCAWWWWWWCCB.............",
    ".............BWWWWWWCCCCWWWWWAAWWWWWWCCCB............",
    "............BWWWWWWWWWWWWWWWWWWCWWWWWCCCB............",
    "...........BBWWWWWWWWWWWWWWWWWWWCCWWCCCCABB..........",
    "........BBBWWCWWWWWWWWWWWWWWWWWWCCCCCCCCAWCBB........",
    "......BBWWWWWCCWWWWWWWWWWWWWWWWWCCCCCCCCAWWCCB.......",
    ".....BWWWWWWWCCCCWWWWWWWWWWWWWWWCCCCCCCAWWWCCCB......",
    "....BWWWWWWWWWCCWWWWWWWWWWWWWWWWCCCCACAAWWWCCCCB.....",
    "...BWWWWWWWWWWCCWWWWWWWWWWWWWWWCCCCCAAAWWWWCCCCB.....",
    "...BWWWWWWWWWWWCWWWWWWWWWWWWWWCCCCCCAAWWWWWCCCCAB....",
    "..BWWWWWWWWWWWWWCWWWWWWWWWWWWCCCCCCAAWWWWWWWWWWASB...",
    "..BWWWWWWWWWWWWWCCWWWWWWWWWCCCCCCCCAAWWWWWWWWWWWCB...",
    "..BWWWWWWWWWWWWWWCCCWWWWCCCCCCCCCCAAWWWWWWWWWWWWCCB..",
    "..BWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCAAAWWWWWWWWWWWWCCCB.",
    ".BWWWWWWWWWWWWWWWWCCCCCCCCCCCCCAAAAWCWWWWWWWWWWWCCCB.",
    ".BWWWWWWWWWWWWWWWWWACCCCCCCCCAAAAAWWWCWWWWWWWWWCCCCAB",
    "BWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAWWWWWCCWWWWWWWCCCCCAB",
    "BWWWWWWWWWWWWWWWWWWWWWWWAAAAAWWWWWWWWCCCWWWWWCCCCCCAB",
    "BCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWWWCCCCCCCAB.",
    ".BCWWWWWWCCWWWWWWWWWWWWWWWWWWWWWWWWWCCCCACCCCCCCCAAB.",
    ".BCCCCCCCCCCWWWWWWWWWCWWWWWWWWWWWWWCCCCCACCCCCCAAAB..",
    "..BCCCCCCCCCCCWWWWCCCCCWWWWWWWWWWWCCCCCAACCCCAAAAB...",
    "...BCCCCCCCCCCCCCCCCCCCCWWWWWWWWCCCCCCCAAAAAAAABB....",
    "....BBAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCAABBBBBBB......",
    "......BBBSSAAACCCCCCCCCACCCCCCCCCCCCCAABBBBBBB.......",
    ".........BSSSSSAAAAAAAAAACCCCCCCCCCAAABBBBBB.........",
    "..........BBBSSSSSAAAAASSSACCCCCAAAAABBBBBB..........",
    "............BBBBBBBBBBBBBBBBAAAAAAABBBBBB............",
    "...............BBBBBBBBBBBBBBBBBBBBBBB...............",
    "...................BBBBBBBBBBBBBBB..................."
  ] };
  const fruit = { x: 7, y: 5, rows: [
    "...................................HHH........",
    ".................................HHGGGHH......",
    "...............................HHGGYYYGGHH....",
    ".............................HHGYYYGGGYYGGHH..",
    "............................HYYYGGGGGGGGGGYYH.",
    "............................HOOYYGGGGGGGYYTTH.",
    ".......HHH..................HOOOOYYGGGYYTTTTH.",
    ".....HHGGGHH................HOOOOOOYYYTTTTTTH.",
    "...HHGGYYYGGHH..............HOOOOOOOGTTTTTTTH.",
    ".HHGYYYGGGYYGGHH........H...HOOOOOOOGTTTTTTTH.",
    "HYYYGGGGGGGGGGYYH.....HHGHH.HJJOOOOOGTTTTTJJH.",
    "HOOYYGGGGGGGYYTTH...HHGYYYGHHJJJJOOOGTTTJJJJH.",
    "HOOOOYYGGGYYTTTTH.HHGYYGGGYYGHHJJJJOGTJJJJHH..",
    "HOOOOOOYYYTTTTTTHHGYYGGGGGGGGGGHHJJJJJJJHH....",
    "HOOOOOOOGTTTTTTHYYYGGGGGGGGGGGGGYHHJJJHH......",
    "HOOOOOOOGTTTTTTHOYYGGGGGGGGGGGYYTH.HHH........",
    "HJJOOOOOGTTTTTJHOOOYYGGGGGGGYYTTTH..HHH.......",
    "HJJJJOOOGTTTHHHHOOOOOYYGGGYYTTTTTHHHGGGHH.....",
    ".HHJJJJOGTHHGGGHHOOOOOOYYYTTTTTTHHGGYYYGGHH...",
    "...HHJJJHHGGYYYGGHHOOOOOGTTTTTHHGYYYGGGYYGGHH.",
    ".....HHHGYYYGGGYYGGHHOOOGTTTTHYYYGGGGGGGGGGYYH",
    ".....HYYYGGGGGGGGGGYYHOOGTTTTHOOYYGGGGGGGYYTTH",
    ".....HOOYYGGGGGGGYYTTHOOGTTTJHOOOOYYGGGYYTTTTH",
    ".....HOOOOYYGGGYYTTTTHJOGTJJJHOOOOOOYYYTTTTTTH",
    ".....HOOOOOOYYYTTTTTTHJJJJJJHHOOOOOOOGTTTTTTTH",
    ".....HOOOOOOOGTTTTTTTHHJJJHH.HOOOOOOOGTTTTTTTH",
    ".....HOOOOOOOGTTTTTTTH.HHH...HJJOOOOOGTTTTTJJH",
    ".....HJJOOOOOGTTTTTJJH.......HJJJJOOOGTTTJJJJH",
    ".....HJJJJOOOGTTTJJJJH........HHJJJJOGTJJJJHH.",
    "......HHJJJJOGTJJJJHH...........HHJJJJJJJHH...",
    "........HHJJJJJJJHH...............HHJJJHH.....",
    "..........HHJJJHH...................HHH.......",
    "............HHH..............................."
  ] };
  const drop = { x: -5, y: -7, rows: [
    ".....H.....",
    "....HJH....",
    "...HYYGH...",
    "..HYYYYGH..",
    ".HYYYYYGGH.",
    "HGYYYYYGGJH",
    "HGYYYYGGOOH",
    "HGYYYGGGOJH",
    "HGGGGGGOOJH",
    "HOGGGGOOJJH",
    ".HOOOOOJJH.",
    ".HJOOOJJH..",
    "..HHJJJH...",
    "....HHH...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 7, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+32)%60;
    paint(glass);
    each(ice,(x,y,c)=>{
      const flow=y*.76+Math.abs(x-29)*.52+2*Math.sin(x*.8);
      const wet=flow<Math.min(32,k,(60-k)*2);
      const tint=c==="W"?"Y":c==="C"?"G":c==="B"?"H":"T";
      dot(x,y,wet?tint:c);
    });
    paint(fruit);
    if(k>29&&k<49){
      const age=k-30;
      const y=30+Math.round(.068*age*age);
      if(age<13)for(let j=30;j<y;j++)line("G",43,j,45,j);
      paint(drop,44,y);
    }
    return canvas;
  };
})();
return mangoshave_iso;
},
function(){
const marketstall_iso = (() => {
  // 朝市の果物屋台　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", m: "#571e33", V: "#154336",
    T: "#ea9647", d: "#64ceff", I: "#ffdf9e", J: "#aa5128"
  };
  const stand = { x: 2, y: 8, rows: [
    "....KKK.............................................KKK....",
    "...KKKKK...........................................KKKKK...",
    "..KKOJJKK.........................................KKOJJKK..",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK.......................................KKOOOJHKK.",
    ".KKOOOJHKK......KKK..............................KKOOOJHKK.",
    ".KKOOOJHKK.....KKKKK.............................KKOOOJHKK.",
    ".KKOOOJHKK....KKOJJKK............................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJHKK...........................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJHKK...........................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJHKK...........................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJHKKK..........................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJHMMMK.........................KKOOOJHKK.",
    ".KKOOOJHKK...KKOOOJMVVVMK.............KKK........KKOOOJHKK.",
    ".KKOOOJHKK...KKOOMMMVMMK...KKK......KKHHHKK......KKOOOJHKK.",
    ".KKOOOJHKK...KKOMPPVRRMK..KMMMK....KHHYYGHHK.....KKOOOJHKK.",
    ".KKOOOJHKK...KKMPPPPRRRMKKMVVVMK..KHYYYYGGTHKKK..KKOOOJHKK.",
    ".KKOOOJHKK.KKKMPPPPPRRRmMMMVMMK...KHYYYYGGTHHHHKKKKOOOJHKK.",
    ".KKOOOJHKKKMMMMPPPPPRRRmMPVRRMK..KHGYYYYGGTOHYGHHKKOOOJHKK.",
    ".KKOOOJHKKMVVVMRRRRRRRRmMPPRRRMKKHHGGGGGGTTOHYGGTHKOOOJHKK.",
    ".KKOOOJHMMMVMMMRRRRRRRmMMPMMMRmMHYHTGGGGTTOJHYGGTHHOOOJHKK.",
    ".KKOOOJMPPVRRMMRRRRRRmmMMMVVVMmMHYYHTTTTTOJHHYGGTOHHHOJHKK.",
    ".KKOOOMPPPPRRMPMmRRmmMMMMMVMMRmHGYYHOOOOOJJHGHHTTOHHHHHHKK.",
    ".KKOOMPPPPPRRMRRMMMMMMMPPVRRMmMHGGHHHHJJJHHYGGTHOJHHHHHHHK.",
    ".KKOOMPPPPPRRMMMMMMMMMPPPPRRRMMHTHYYYYHHHYYYGGTHJHHHHHIIHHK",
    ".KKOOMRRRRRRRMPPVRRMMPPPPPRRMPPVHHYYYYHGYYYYGGTOHHIIIIHHHHK",
    ".KKOHMRRRRRRMPPPPRRRMPPPPPRMPPPPHGYYYYHGGGGGGHIIIIHHHHHHHHK",
    "KHIHHMRRRRRMPPPPPRRRMRRRRRMPPPPPHGGGGGHTGHIIIIHHHHHHHHHOHHK",
    "KHHIIHMmRRmMPPPPPRRRMRRRRRMPPPPPHTGGGHIIIIHHHHHHHHHOOOOOHHK",
    "KHHHHIIHMMMMRRRRRRRRMRRRRRMRRRRRRHIIIIHHHHHHHHHHOOOOOOOOHHK",
    "KHHHHHHIIHMMRRRRRRRmMMmRRmMRRHIIIIHHHHHHHHHJJHHOOOOOOOOOHHK",
    "KHJJHHHHHIIHRRRRRRmmMMMMMHIIIIHHHHHHHHHHHOHHHOOOOOOOOOHHHHK",
    "KHJJJJHHHHHIIHRRmmMMMHIIIIHHHHHHHHHMHHHOOOOOOOOOOOHHHTTOHK.",
    "KHJJJJJJHHHHHIIHMHIIIIHHHHHHHHHMMMMJHOOOOOOOOOHHHTTTTOOOHK.",
    "KHHJJJJJJJHHHHHIIIHHHHHHHHHOOMMMMMOJHOOOOOHHHTTTTOOOOOOOHK.",
    "KHJHHJJJJJJJHHHHHHHHHHHOOOOOOOOOOOOJHOHHHTTTTOOOOOOOOOOOHK.",
    "KHJJJHHJJJJJJJHHHHHOOOOOOOOOOOOOOOHJHTTTTOOOOOOOOOOOOOOOHK.",
    "KHJJJJJHHJJJJJJOOOOOOOOOOOOOOOHHHHTJHOOOOOOOOOOOOOOOOOHHHK.",
    "KHJJJJJJJHHJJJJOOOOOOOOOOOHHHHTTTTOJHOOOOOOOOOOOOOHHHHHHHK.",
    "KHJJJJJJJJJHHJJOOOOOOOHHHHTTTTOOOOOJHOOOOOOOOOHHHHHHHHHHHK.",
    "KHJJJJJJJJJJJHHOOOHHHHTTTTOOOOOOOOOJHOOOOOHHHHHHHHHHHHKKK..",
    "KHHHJJJJJJJJJJJHHHTTTTOOOOOOOOOOOOOJHOHHHHHHHHHHHHKKKKK....",
    "KHHHHHJJJJJJJJJOTTOOOOOOOOOOOOOOOOHHHHHHHHHHHHKKKK.........",
    ".KHHHHHHJJJJJJJOOOOOOOOOOOOOOOHHHHHHHHHHHHKKKK.............",
    "..KKHHHHHHJJJJJOOOOOOOOOOOHHHHHHHHHHHHKKKK.................",
    "....KKHHHHHHJJJOOOOOOOHHHHHHHHHHHHKKKK.....................",
    "......KKHHHHHHJOOOHHHHHHHHHHHHKKKK.........................",
    "........KKHHHHHHHHHHHHHHHHKKKK.............................",
    "..........KKHHHHHHHHHHKKKK.................................",
    "............KKHHHHKKKK.....................................",
    "..............KKKKK........................................"
  ] };
  const roof = { x: -1, y: -2, rows: [
    "..........................................KKKK..................",
    "......................................KKKKHYYHK.................",
    "..................................KKKKHYYYYHHHKK................",
    "..............................KKKKHYYYYHHHHHHHCaKKK.............",
    "..........................KKKKHYYYYHHHHHHHHHWWCCaaaKK...........",
    ".......................KKKHYYYYHHHHHHHHHWWWWWWWWCaaaaKK.........",
    "...................KKKKHYYYHHHHHHHHHdddcCWWWWWWWWCCaaaaK........",
    "...............KKKKHYYYYHHHHHHHHcdddddddcCCWWWWWWWCCaaaaK.......",
    "...........KKKKHYYYYHHHHHHHHWWWWCcddddddddCCWWWWWWWCCdaaK.......",
    ".......KKKKHYYYYHHHHHHHHHCWWWWWWWCcddddddddCCWWWWWWWWCaaaK......",
    "...KKKKHYYYYHHHHHHHHHdddddCWWWWWWWCccdddddddCCWWWWWWWWCaaaK.....",
    ".KKHYYYYHHHHHHHHHWCcdddddddCWWWWWWWCccdddddddCCCWWWWWWWCaaaK....",
    "KHYYHHHHHHHHHWWWWWWccdddddddCWWWWWWWCccdddddddCCCWWWWWWWCaaK....",
    "KHHHHHHHHddcCWWWWWWWccdddddddCWWWWWWWWccdddddddcCCWWWWWWWWCaK...",
    "KHHHHdddddddCCWWWWWWCccdddddddCWWWWWWWWccddddddddCCWWWWWWWWCaK..",
    ".KabccddddddcCWWWWWWWCccddddddcCCWWWWWWWccddddddddCCCWWWWWWWCaK.",
    ".KabbcdddddddcCWWWWWWWCcdddddddCCCWWWWWWWcccdddddddCCCWWWCCCCCK.",
    ".KabbbcdddddddcCWWWWWWWCcdddddddCCCWWWWWWWcccdddddddCCCCCCCCCCCK",
    ".KabbbccdddddddCCWWWWWWWccdddddddCCCWWWWWWWcccdddccccCCCCCCCCKK.",
    ".KabbbbccddddddcCCWWWWWWWccdddddddCCCWWWWWWWccccccccccCCCKKKK...",
    ".KabbbbbcdddddddcCCWWWWWWCccdddddddCCCWWWCCCCccccccccKKKK.......",
    ".KabbbbbbcdddddddcCWWWWWWWCccdddddddCCCCCCCCCCcccKKKK...........",
    ".KabbbbbbccdddddddCCWWWWWWWCccdddccccCCCCCCCCKKKK...............",
    ".KaabbbbbbccddddddcCCWWWWWWWccccccccccCCCKKKK...................",
    "..KaaabbbbbcdddddddcCCWWWCCCCccccccccKKKK.......................",
    "...KKaaabbbccdddddddcCCCCCCCCCcccKKKK...........................",
    ".....KKaaabbccdddccccCCCCCCCCKKKK...............................",
    ".......KKaaabcccccccccCCCKKKK...................................",
    ".........KKaaccccccccKKKK.......................................",
    "...........KKacccKKKK...........................................",
    ".............KKKK..............................................."
  ] };
  const hem = { x: 12, y: -1, rows: [
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KaccccccaSCCCCCCSaccccccaSCCCCCCSaccccccaSCCCCCCSK",
    "KadddddcaSWWWWWCSadddddcaSWWWWWCSadddddcaSWWWWWCSK",
    "KadddddcaSWWWWWCSadddddcaSWWWWWCSadddddcaSWWWWWCSK",
    "KaccccccaSCCCCCCSaccccccaSCCCCCCSaccccccaSCCCCCCSK",
    "KaccccccaSCCCCCCSaccccccaSCCCCCCSaccccccaSCCCCCCSK",
    ".KaaaaaaKKSSSSSSKKaaaaaaKKSSSSSSKKaaaaaaKKSSSSSSK.",
    ".KaaaaaaKKSSSSSSKKaaaaaaKKSSSSSSKKaaaaaaKKSSSSSSK.",
    "..KKKKKK..KKKKKK..KKKKKK..KKKKKK..KKKKKK..KKKKKK.."
  ] };
  const orange = { x: 35, y: 17, rows: [
    ".......K.....",
    ".....KKVKK...",
    "...KKGGVVVK..",
    "..KYYYVGGTK..",
    ".KYYYYYYGGTK.",
    "KGYYYYYGGGTJK",
    "KGYYYYGGGTTOK",
    "KGGGGGGGTTOJK",
    "KTGGGGGTTTOJK",
    "KOTGGTTTTOJJK",
    ".KOTTTTOOJJK.",
    "..KOOOOJJJK..",
    "...KKJJJKK...",
    ".....KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 60;
    const k=(t+26)%60;
    const roll=Math.min(1,Math.max(0,(k-6)/16),(60-k)/14);
    paint(stand);
    const dx=Math.round(11*roll);
    const dy=Math.round(12*roll-2.3*Math.abs(Math.sin(roll*Math.PI*2)));
    turn(orange,41,24,roll*3.2*180/Math.PI,dx,dy,true);
    paint(roof);
    for(let i=0;i<hem.rows[0].length;i++){
      const offset=Math.round(1.5*Math.sin(t*Math.PI/15+i*.16));
      const h=hem.rows.length+offset;
      for(let j=0;j<h;j++){
        const row=hem.rows[Math.floor(j*hem.rows.length/h)];
        if(row[i]!==".")dot(hem.x+i,25-Math.round(i/4)+j,row[i]);
      }
    }
    line("T",49,39,55,37);
    return canvas;
  };
})();
return marketstall_iso;
},
function(){
const spiralgalaxy_iso = (() => {
  // 星雲の渦　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", u: "#ffcedc", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff", f: "#49266a"
  };
  const core = { x: 18, y: 16, rows: [
    "..............hhhhh......",
    "..........ghhYYYYYhhhh...",
    "........hhYYYYYYYYYiihh..",
    "......hhGYYFFFFFFYYYihhg.",
    ".....hhYYFFFFFWWWYYGiihh.",
    "....hiYYFFFWWWFFFYYGOihhf",
    "...hiGYYFWWFFFFFYYGGiihgf",
    "..hhiYYYWFFFFFYYGGGOihhgf",
    ".ghiiGYYYYYYYYYGGGOiihgg.",
    ".hhiOGGYYYYYGGGGGOiihggf.",
    ".hhiiOGGGGGGGGGOOihhggff.",
    "fghhiOOOGGGOOOOiihhggff..",
    "fghhiiiOOOOOiiihhgggff...",
    "fgghhhhiiiiihhgggggff....",
    ".fgggghhhhhggggggff......",
    ".ffggggggggggggfff.......",
    "...fffgggggfffff.........",
    ".....ffffffff............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 84;
    const a=(t+12)*Math.PI/42;
    const paths=[];
    for(let i=0;i<2;i++){
      for(let j=0;j<=85;j++){
        const theta=a+i*Math.PI+j*.066;
        const r=4+j*.304;
        const x=r*Math.cos(theta),y=r*Math.sin(theta)*.59;
        const u=30+Math.round(.92*x+.39*y),v=23+Math.round(.92*y-.39*x);
        const weight=1+Math.round(3.65*Math.sin(j*Math.PI/91));
        paths.push([u,v,weight,j]);
      }
    }
    for(const [x,y,r] of paths)disc("a",x,y+1,r+1,r);
    for(const [x,y,r,j] of paths)disc(j<49?"g":"b",x,y,r,Math.max(1,r-1));
    for(const [x,y,r,j] of paths){
      const w=Math.max(0,r-2);
      disc(j<48?"h":"c",x,y-1,w);
    }
    for(const [x,y,r,j] of paths){
      if(j%12===5&&j<79)disc(j<45?"u":"n",x,y-1,1);
      if(j%9===1&&j>24&&r>2)dot(x+2,y-2,j<48?"i":"d");
    }
    paint(core);
    for(const [x,y,s] of [[7,10,0],[38,2,23],[55,27,41],[12,42,63],[42,40,12]]){
      const bright=(t+s)%84<27;
      star(x,y,bright?2:1,bright?"W":"d");
    }
    if(t%42<16)star(30,22,5,"W");
    return canvas;
  };
})();
return spiralgalaxy_iso;
},
function(){
const checkin_iso = (() => {
  // 入場を確認　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#206248", U: "#4db349",
    L: "#adec55", l: "#cef58a", d: "#64ceff", n: "#bcf4ff"
  };
  const reader = { x: 10, y: 21, rows: [
    "...................................KKK..............",
    "...............................KKKKDDDK.............",
    "...........................KKKKDDDDbbbDK............",
    "......................KKKKKDDDDbbbbcccbDKK..........",
    "..................KKKKDDDDbbbbbccccddccbDDK.........",
    "..............KKKKDDDDbbbbbccccdddddddccbbDK........",
    "...........KKKDDDbbbbbcccccddddddddddddccbbDK.......",
    "..........KDDbbbbbcccccdddddddddddddddddccbbDK......",
    ".........KbbbbcccccddddddddddddddddddddddcccbDKK....",
    "........KbbccccdddddddddddddddddddddddddddcccbDDK...",
    "........KbccddddddddddddddddddddddDDddddccccccbbDK..",
    ".......KbccdddddddddddddddddddDDDDaaDDcccccccccbbDK.",
    "......KbbccddddddddddddddddDDDaaaaaaaDDcccccccccbbK.",
    ".....KbbccddddddddddddddDDDabbbbaaaaaaaDccccccccbbK.",
    "....KDbccdddddddddddDDDaaabbabbaaaaaaaaaDDccccccbbK.",
    "...KDbccdddddddddDDDaaaaabaabaaaaaaaaaaaaDDcccccbbK.",
    "...KbcccdddddDDDaaaaaaabbaabaaaaaaaaaaaDDccccccccbK.",
    "..KbbccddddDDDaaaaaaabbaabbaaaaaaaaDDccccccccccccbK.",
    ".KDbccddddddDDDaaaaabaaabaaaaaaaDDcccccccccccccccbK.",
    "KDbccccdddddddDDaaaaaaaaaaaaDDDccccccccccccccccccbK.",
    "KDbbcccccddddccDDDaaaaaaaDDcccccccccccccccccccbbbbK.",
    "KDbbbbcccccdccccDDDaaDDDccccccccccccccccccbbbbbbbbDK",
    "KDbbbbbcccccccccccDDccccccccccccccccccbbbPPPPRbbaaDK",
    "KDbbbbbbbcccccccccccccccccccccccccbbbbbbPPPPPPRaaaDK",
    "KDbbbbbbbbccccccccccccccccccccbbbbbbbbbPPWWPPPRRaaDK",
    "KDaabbbbbbbbccccccccccccccbbbbbbbbbbaaPPPWWPPPRRMaDK",
    "KDaaaabbbbbbbcccccccccbbbbbbbbbbbaaaaaPPPPPPPRRRMaDK",
    "KDaaaaaabbbbbbbcccbbbbbbbbbbbaaaCCaaaaRRPPRRRRRMMaDK",
    "KDaaaaaaaabbbbbbbbbbbbbbbaaaCCCCBBaaaaaRRRRRRRMMaaDK",
    "KDaaaaaaaaaabbbbbbbbbaaaaCCCBBBBaaaaaaaaRRRMMMMaaaDK",
    "KDaaaaaaaaaaaabbbaaaaCCCCBBBaaaaaaaaaaaaaMMMMMaDDDDK",
    "KDaaaaaaaaaaaaaaaaaCCBBBBaaaaaaaaaaaaaaaaaaDDDDDDKK.",
    "KDDDaaaaaaaaaaaaaaaBBaaaaaaaaaaaaaaaaaaDDDDDDKKKK...",
    ".KDDDDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDDDDKKKK.......",
    "..KKDDDDaaaaaaaaaaaaaaaaaaaaaaDDDDDDDKKKK...........",
    "....KKDDDDaaaaaaaaaaaaaaaaDDDDDDDKKKK...............",
    "......KKDDDDaaaaaaaaaaDDDDDDDKKKK...................",
    "........KKDDDDaaaaDDDDDDDKKKK.......................",
    "..........KKDDDDDDDDDKKKK...........................",
    "............KKDDDKKKK...............................",
    "..............KKK..................................."
  ] };
  const badge = { x: 1, y: -2, rows: [
    "...........................KKK.....",
    "..........................KlNNK....",
    "....KKK..................KlllNNK...",
    "...KlNNK................KllVUNNVK..",
    "..KlllNNK..............KVlVVVNNVK..",
    ".KVUlllNNK.............KlVVVNNVVK..",
    ".KVUUlllNNK...........KVlVVVNNVK...",
    ".KVVUUlllNNK..........KlVVVNNVVK...",
    "..KVVUUlllNNK........KlVVVUNNVK....",
    "...KVVUUlllNNK......KVVVVUNNVVK....",
    "....KVVUUlllNNK.....KlVVVNNVVK.....",
    ".....KVVUUlllNNK...KlVVVUNNVK......",
    "......KVVUlllNNVK.KVVVVUNNVVK......",
    ".......KVVUlllNNK.KlVVVNNVVK.KKK...",
    "........KVUUlllNNKVGYVUNNVKKKSSSK..",
    "........KVVUUlllYGGGGGNNSSSSSSSSSK.",
    ".........KVVUUBGGGGGGGGSSSSSSCCCASK",
    ".........KKVVBGGGGGGGGHSCCCCCWWCASK",
    ".....KKKKSSSSSGGGGGGGOHCWWWWWWWCASK",
    "...KKSSSSSSSSSGGGGGGGOHBWWWWWWWCASK",
    "..KBSSSSSCCCCCGGGGGGGOHBWWWWWWWCASK",
    ".KBBACCCCWWWBBOGGGGGGHHBWWWWWWWCASK",
    ".KBSACWWWWWWBBOOGGGOOHWWWWWWWWWCASK",
    "KBBSACWWWWWWBBWOGGGOOWWWWWWWWWWCASK",
    "KBBSACWWWWWWWWWWGGGccWWWWWWWWWWCASK",
    "KBBSACWWWWWWWWWWddddccbWWWWWWWWCASK",
    "KBBSACWWWWWWWWddddddcccbWWWWWWWCASK",
    "KBBSACWWWWWWWWddddddcccbaWWWWWWCASK",
    "KBBSACWWWWWWWdddddddcccbaWWWWWWCASK",
    "KBBSACWWWWWWWddddddccccbaWWWWWWCASK",
    "KBBSACWWWWWWcddddddcccbbaWWWWWWCASK",
    "KBBSACWWWWWWcdddddcccbbbaWWWWWWCASK",
    "KBBSACWWWWWWcdccccccbbbaWWWWWWWCASK",
    "KBBSACWWWWWWcccccccbbbaaWWWWWWWCASK",
    "KBBSACWWWWWWbccccccbbaaaWWWWWWWCASK",
    "KBBSACWWWWWWWbbbbbbcccbbcbWWWWWCASK",
    "KBBSACWWWWWWWbccccccccccccbbWWWCASK",
    "KBBSACWWWWWWWccccccccccccccbbWWCASK",
    "KBBSACWWWWccccccccccccccccbbbWWCASK",
    "KBBSACWWWccccccccccccccccbbbbWWCASK",
    "KBBSACWWWcccccccccccccccWWWWWWWCASK",
    "KBBSACWWcccccccccccWWWWWWWWWWWWCASK",
    "KBBSACWWbbccccWWWWWWWWWWWWWWWWWCASK",
    "KBBSACWWbWWWWWWWWWWWWWWWWWWWWWWCASK",
    "KBBSACWWWWWWWWWWWWWWWWWWSWWWWWWCASK",
    "KBBSACWWWWWWWWWWWWWSSSSSWWWWWWWCASK",
    "KBBSACWWWWWWWWSSSSSWWWWWWWWWWCCCASK",
    "KBBSACWWWWWSSSWWWWWWWWWWCCCCCAAAASK",
    "KBBSACWWWWWWWWWWWWWCCCCCAAAAASSSSK.",
    "KBBSACWWWWWWWWCCCCCAAAAASSSSSSSSK..",
    "KBBSACWWWCCCCCAAAAASSSSSSSSSSBBK...",
    "KBBSACCCCAAAAASSSSSSSSSSBBBBKKK....",
    "KBBSAAAAASSSSSSSSSSBBBBKKKKK.......",
    "KBBSSSSSSSSSSSBBBBKKKKK............",
    "KBBBBSSSSBBBBKKKKK.................",
    ".KKBBBBBKKKKK......................",
    "...KKKKK..........................."
  ] };
  const approved = { x: 48, y: 43, rows: [
    "...LLLLU...",
    ".LLLLLLLUU.",
    "LLLWWLLLUUV",
    "LLLWWLLLUUV",
    "LLLLLLLUUUV",
    "ULLLLUUUUVV",
    "UUUUUUUUVVV",
    ".VUUUUVVVV.",
    "...VVVVV..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const k=(t+10)%60;
    const approach=Math.max(0,Math.min(1,(k-4)/14,(51-k)/12));
    const x=Math.round(12*approach);
    paint(reader);
    turn(badge,19,26,.22*(1-approach)*180/Math.PI,x+2,3-Math.round(3*approach),true);
    if(k>=18&&k<=33){
      const v=21+Math.round((k-18)*1.34);
      line("c",18,v+2,48,v-4);
      line("n",18,v+3,48,v-3);
      line("c",18,v+4,48,v-2);
      star(47,v-3,2,"W");
    }
    if(k>=32&&k<56){
      paint(approved);
      if(k<40)star(52,46,2,"W");
    }
    return canvas;
  };
})();
return checkin_iso;
},
function(){
const craftqueue_iso = (() => {
  // 製作の進み具合　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", N: "#237942",
    U: "#4db349", L: "#adec55", X: "#3bd7bf", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", z: "#9cffe7", Q: "#0b5263"
  };
  const bench = { x: 0, y: 17, rows: [
    "................................................KKK...........",
    ".........................................KKK..KKHHHKK.........",
    "..................................KKK..KKHHHKKHHYYYHHK........",
    "................................KKHHHKKHHYYYHHIIYYYIIHK.......",
    "...........................KKK.KHHYYYHHIIYYYIHOOIYIGGHK.......",
    "....................KKK..KKHHHKHIIYYYIHOOIYIGHOOOYGGGHK.......",
    ".............KKK..KKHHHKKHHYYYHHOOIYIGHOOOYGGHOOOYGGGHK.......",
    "......KKK..KKHHHKKHHYYYHHIIYYYIHOOOYGGHOOOYGGHOOOYGGGHKK......",
    "....KKHHHKKHHYYYHHIIYYYIHOOIYIGHOOOYGGHOOOYGGHHHOYGHHHOHKK....",
    "...KHHYYYHHIIYYYIHOOIYIGHOOOYGGHOOOYGGHHHOYGHHHHHHHHHHOOOHKK..",
    "..KHIIYYYIHOOIYIGHOOOYGGHOOOYGGHHHOYGHHHHHHHHHHHHHHHHOOOTTTHK.",
    ".KKHOOIYIGHOOOYGGHOOOYGGHOOOYGGHHHHHHHHHHHHHHHOOHHHTTTTTOOOOHK",
    "KHHHOOOYGGHOOOYGGHOOOYGGHHHOYGHHHHHHHHHOOHHHTTTTTTOOOOOOOJJJHK",
    "KHOHOOOYGGHOOOYGGHHHOYGHHHHHHHHHHOHHHOTTTTTTOOOOOOOOJJJJJJJJHK",
    "KHJHOOOYGGHHHOYGHHHHHHHHHHHHHHHHOTTTTTOOOOOOOOJJJJJJJJCJJJJJHK",
    "KHJHHHOYGHHHHHHHHHHHHHHHHOOHHHTTTOOOOOOOOJJJJJJJJJJJCCCASJJJHK",
    "KHJHHHHHHHHHHHHHHHOOHHHTTTTOOOOOOOOOJJJJJJJJJJJJJJJJACAASTJJHK",
    "KHJJHHHHHHHTOHHHTTTTTOOOOOOOOOOJJJJJJJJJJJJJJJJJJTTTSASSBJJJHK",
    "KHJJJJHHHOOOTTTOOOOOOOOOOOJJJJJJJJJJJJJJJJJTTTTTTJJJJJBJJJJJHK",
    "KHJJJJJJJJOOOOOOOOOOJJJJJJJJJJJJJJJJJTTTTTTJJJJJJJJJJJJJJJJJHK",
    "KHJJJJJJJJJJOOOJJJJJJJJJJJJJJJJTTTTTTJJJJJJJJJJJJJJJJJJJJJJJHK",
    "KHJJJJJJJJJJJJJJCJJJJJJJJTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJDJHHHHK",
    "KHJJJJJJJJJJJJCCCASTTTTTTJJJJJJJJJJJJJJJJJJJJJJJJDDDDDDDHHHHHK",
    "KHHJJJJJJJJJJJACAASJJJJJJJJJJJJJJJJJJJJJJJJJDDDDDBBBBBBDHHKKK.",
    "KHHHHJJJJJJJJJSASSBJJJJJJJJJJJJJJJJJJJDDDDDDBBBBBKKKKBBDHK....",
    ".KHHHHHJJJJJJJJJBJJJJJJJJJJJJJJJJDDDDDBBBBBBKKKKKKKKKBBDHK....",
    "..KKHHHHJJJJJJJJJJJJJJJJJJJDDDDDDBBBBBKKKKKKKKKKKKKKKBBDHK....",
    "...KHHHHHHJJJJJJJJJJJHDDDDDBBBBBBKKKKKKKKKKKKKKKKKKKKBBDHK....",
    "...KHHJHHHHHJJJHDDDDDDBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKBBDHK....",
    "...KHHJJJHHDDDDDBBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDHK....",
    "...KHHJJDDDBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDHK....",
    "...KHHJJDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBDHK....",
    "...KHHJJDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBDDDDDDHHK....",
    "...KHHJJDBBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBBBBBDDDDDJJJJHHHHK....",
    "...KHHJJDBBKKKKKKKKKKKKKKKKKKKKKKBBBBBDDDDDDHHHJJHHHHHHHHK....",
    "...KHHJJDBBKKKKKKKKKKKKKKKKBBBBBBDDDDDKKKKKKKHHHHHHHHHHKK.....",
    "...KHHJJDBBKKKKKKKKKKKBBBBBDDDDDDKKKKK......KHHHHHHHHKK.......",
    "...KHHJJDBBKKKKKBBBBBBDDDDDKKKKKK............KHHHHHKK.........",
    "...KHHHJDBBBBBBBDDDDDDKKKKK...................KHHKK...........",
    "...KHHHHDBBDDDDDHHHHKK.........................KK.............",
    "....KHHHDDDJJHHHHHKK..........................................",
    ".....KKHHHHHHHHKKK............................................",
    ".......KKHHHKKK...............................................",
    ".........KKK.................................................."
  ] };
  const grip = { x: -1, y: -3, rows: [
    "....................KKK..........",
    "...................KYOOK.........",
    "..................KYYYOOK........",
    ".................KGGYYYOOK.......",
    ".................KHGGYYYOOK......",
    ".....KKK.........KHHGGYYYOOK.....",
    "...KKYYGKK........KHHGGYYYOOK....",
    "..KYYYIYGGK........KHHGGYYYOOK...",
    ".KYYIIYIIGOKKKK.....KHHGGYYYOOK..",
    "KGYIYYYYGGOHTJJKKKK..KHYYYGGGOHK.",
    "KGYYYYYGGGOHTTTTTJJKKYYYYYYGGOHK.",
    "KGYYYYGGGOOHTTTTHTTTGYYYzzzGGGOK.",
    "KGGGGGGGGOOHTTTHTTTTYYzzzWzzXGOK.",
    "KOGGGGGOOOHHOOOHTTTGYzzWWzzzXQOHK",
    ".KOOOOOOOHHJOOHOOOOGYzWzzzzXXQOHK",
    "..KOOOOHHHHHHHHJOOOGYzzzzzXXXQOHK",
    "...KKHHHKKKHHHHHHHHGGXzzzXXXQQOHK",
    ".....KKK...KKKKHHHHOGXXXXXXQQQHHK",
    "...............KKKKHOGQXXQQQQHHK.",
    "...................KOOOOQQQOHHHK.",
    "..................KYYHOOOOHHHHK..",
    ".................KYYYYGHHHHHHK...",
    "................KYYYYGGGOOHHK....",
    "...............KGGYGGGOOHHHK.....",
    "...............KHGGGGOOHHHK......",
    "...............KHHGOOHHHKK.......",
    "................KHHHHHHK.........",
    ".................KHHHKK..........",
    "..................KKK............"
  ] };
  const blade = { x: 23, y: 4, rows: [
    ".KKKKKKKK...............................",
    "KBBBBBBBBKKKKKKKKKK.....................",
    "KBCCCCCCCCBBBBBBBBBKK...................",
    "KBCCCWWWWWWCCCCCCCCBBKK.................",
    "KBCCCCCCCCCWWWWWWWWCCCBKKK..............",
    "KCCCCCCCCCCCCCCCCCCWWCCCBBKK............",
    "KCCCCCCCCCCCCCCCCCCCCWWCCCCBKK..........",
    "KCCCCCCCCCCCCCCCCCCCCCCWWCCCCBK.........",
    ".KSSCWWWCCCCCCCCCCCCCCCCCWCCCCBK........",
    ".KSSSSSSWWWWCCCCCCCCCCCCCCWWCCCBK.......",
    ".KSSSSSSSSSSWWWWCCCCCCCCCCCCWCCCBK......",
    ".KBSSSSSSSSSSSSSWWWWCCCCCCCCCWCCCBK.....",
    ".KBSSSSSSSSSSSSSSSSSWWWWCCCCCCCCCCBK....",
    "..KAAAASSSSSSSSSSSSSSSSSWWWWWCCCCCCBK...",
    "..KAAAAAAAAAAASSSSSSSSSSSSSSSWWWWCCCBK..",
    "..KAAAAAAAAAAAAAAAAAASSSSSSSSSSSSWWWCBK.",
    "..KBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSBK",
    "...KKKKBBBBBBAAAAAAAAAAAAAAAAAAASSBBKKK.",
    ".......KKKKKKBBBBBBBAAAAAASBBBBKKKKK....",
    ".............KKKKKKKBBBBBBKKKKK.........",
    "....................KKKKKK.............."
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
    const t = frame % 72;
    const k=(t+44)%72;
    const p=Math.max(0,Math.min(1,(k-3)/35,(69-k)/12));
    paint(bench);
    for(let x=0;x<Math.round(40*p);x++){
      const y=50-Math.ceil((x+2)*.18);
      dot(12+x,y,"L");
      for(let i=1;i<5;i++)dot(12+x,y+i,x%6===5?"N":"U");
    }
    const reach=Math.floor(p*blade.rows[0].length);
    each(blade,(x,y,c,i)=>{
      if(i<reach)dot(x,y,i===reach-1&&p<1?"Y":c);
    });
    paint(grip);
    if(k>=38&&k<53)star(58,19,2+Math.round(2*Math.sin((k-38)*Math.PI/15)),"W");
    return canvas;
  };
})();
return craftqueue_iso;
},
function(){
const archivebox_iso = (() => {
  // 保管する　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", U: "#4db349",
    L: "#adec55", l: "#cef58a", T: "#ea9647", d: "#64ceff",
    F: "#fff2ce", J: "#aa5128", j: "#482333"
  };
  const back = { x: 0, y: 15, rows: [
    "...........................................KKK...............",
    ".......................................KKKKTTTKK.............",
    "...................................KKKKTTTTJJJTTK............",
    "..............................KKKKKTTTTJJJJJJJJJTKK..........",
    "..........................KKKKTTTTTJJJJJJJJHHHJJJTTK.........",
    ".....................KKKKKTTTTJJJJJJJJJHHHDDDHHHJJJTKK.......",
    ".................KKKKjTTTTJJJJJJJJHHHDDDDDDDDDDHHJJJTTKK.....",
    ".............KKKKjTTTTJJJJJJJJHHHDDDDDDDDDDDDDDDHHHJJJTTK....",
    "........KKKKKTTTTTJJJJJJJJHHDDDDDDDDDDDDDDDDDDDDDDHHHJJJTKK..",
    "....KKKKjTTTTJJJJJJJJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHJJJTTK.",
    ".KKKjTTTTJJJJJJJJHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHJJJTK",
    "KjTTTJJJJJJJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHJJjK",
    "KjJJJJJJHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHJJjK",
    "KjJJJHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDJJjK",
    "KjJJJHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHJJjK",
    "KjJJJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHJJjK",
    "KjJJJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHJJjK",
    "KjJJJHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHJJjK",
    "KjJJJHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHJJjK",
    "KjJJJHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHJJjK",
    "KjJJJHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHJJjK",
    "KjJJJHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHJJjK",
    "KjJJJHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHJJJjK",
    "KjJJJHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHJJJjK",
    "KjJJJHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHJJJjK",
    "KjJJJHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHHJJJjK",
    "KjJJJHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHHJJJjK",
    "KjJJJHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHHHJJJjK",
    "KjJJJHHHHHHDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHHHHHHHHJJJjK",
    "KjJJJHHHHHHDDDDDDDDDDDDDDDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHJJJjK",
    "KjJJJHHHHHHHDDDDDDDDDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJjK",
    "KjJJJHHHHHHHDDDDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJjK",
    "KjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJjK",
    "KjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJjjjK",
    "KjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJjjjjjjjK",
    "KjjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJjjjjjjjjjKK.",
    "KjjjjJJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJjjjjjjjjjKKKK...",
    ".KjjjjJJJJHHHHHHHHHHHHHHHHHHHHHHJJJJJJJJJjjjjjjjjjKKKK.......",
    "..KKjjjjJJJJHHHHHHHHHHHHHHHJJJJJJJJJJJjjjjjjjjKKKK...........",
    "....KKjjjJJJJJHHHHHHHHHJJJJJJJJJJJjjjjjjjjKKKK...............",
    "......KjjjjJJJJJHHHJJJJJJJJJJJjjjjjjjjKKKK...................",
    ".......KKjjjjJJJJJJJJJJJJJjjjjjjjjKKKK.......................",
    ".........KKjjjJJJJJJJJjjjjjjjjKKKK...........................",
    "...........KjjjjJJjjjjjjjjKKKK...............................",
    "............KKjjjjjjjjKKKK...................................",
    "..............KKjjKKKK.......................................",
    "................KK..........................................."
  ] };
  const green = { x: 4, y: -3, rows: [
    "........................................K..",
    "..............K.....................KKKKVK.",
    ".........KKKKKVK...............KKKKKVVVVUVK",
    ".....KKKKVVVVVLVK..........KKKKVVVVVLLLLUVK",
    "....KVVVVLLLLLLVK......KKKKVVVVLLLLLLLLLUVK",
    "...KVLLLLlllllLLVKKKKKKVVVVLLLLLLLLLUUUUUVK",
    "..KVLllllLLLLLLLVKVVVVVLLLLLLLLUUUUUUUUUUVK",
    "..KVLLLLLLLLLLLLLVLLLLLLLLLUUUUUUUUUUUUUUVK",
    "..KVLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUVK",
    ".KVLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUVK",
    ".KVLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVULLLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVULLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVK.",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVK..",
    "KVUllUUUUUUUUUUUUUUUUUUUUUUUUUUVVVVVKKKK...",
    "KVUUUUUUUUUUUUUUUUUUUUUUUUUVVVVKKKKK.......",
    "KVUUUUUUUUUUUUUUUUUUUUUVVVVKKKK............",
    "KVUUUUUUUUUUUUUUUUVVVVVKKKK................",
    "KVUUUUUUUUUUUUVVVVKKKKK....................",
    "KVUUUUUUUVVVVVKKKK.........................",
    "KVUUUVVVVKKKKK.............................",
    ".KVVVKKKK..................................",
    "..KKK......................................"
  ] };
  const amber = { x: 8, y: 2, rows: [
    ".......................KKKK................",
    "...................KKKKHHHHK............K..",
    "................KKKHHHHYYYYHK.......KKKKHK.",
    "...............KHHHYYYYFFFYYHK..KKKKHHHHGHK",
    "..............KHYYYFFFFYYYYYHKKKHHHHYYYYGHK",
    "..............KHYFFYYYYYYYYYYHHHYYYYYYYYGHK",
    "..............KHYYYYYYYYYYYYYYYYYYYYGGGGGHK",
    ".............KHYYYYYYYYYYYYYYYYYGGGGGGGGGHK",
    "..........KKKKHYYYYYYYYYYYYGGGGGGGGGGGGGGHK",
    ".....KKKKKHHHHYYYYYYYYYGGGGGGGGGGGGGGGGGGHK",
    "..KKKHHHHHYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGHK",
    ".KHHHYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGYYGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHK.",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHHK..",
    "KHGFFGGGGGGGGGGGGGGGGGGGGGGGGGGGHHHHKKKK...",
    "KHGGGGGGGGGGGGGGGGGGGGGGGGGHHHHHKKKK.......",
    "KHGGGGGGGGGGGGGGGGGGGGGHHHHKKKKK...........",
    "KHGGGGGGGGGGGGGGGGGHHHHKKKK................",
    "KHGGGGGGGGGGGGHHHHHKKKK....................",
    "KHGGGGGGGGHHHHKKKKK........................",
    "KHGGGHHHHHKKKK.............................",
    ".KHHHKKKKK.................................",
    "..KKK......................................"
  ] };
  const white = { x: 13, y: 5, rows: [
    "...................................KKKK....",
    "...............................KKKKBBBBK...",
    "............................KKKBBBBWWWWBK..",
    "...........................KBBBWWWWWWWWBK..",
    "..........................KBWWWWWWWWWWWWBK.",
    "..........................KBWWWWWWWWWWWWWBK",
    "..........................KBWWWWWWWWWWWWWBK",
    ".........................KBWWWWWWWWWWWWWCBK",
    "......................KKKKBWWWWWWWWWWWWWCBK",
    "..................KKKKBBBBBWWWWWWWWCCCCCCBK",
    "..............KKKKBBBBWWWWWWWWWCCCCCCCCCCBK",
    ".........KKKKKBBBBWWWWWWWWWCCCCCCCCCCCCCCBK",
    ".....KKKKBBBBBWWWWWWWWCCCCCCCCCCCCCCCCCCCBK",
    "..KKKBBBBWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCBK",
    ".KBBBWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCAAAACCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCAAAAAAAACCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCAAAAAAAAACCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCAAAAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBK.",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBK..",
    "KBCWWCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBKKKKK...",
    "KBCCCCCCCCCCCCCCCCCCCCCCCCCBBBBKKKK........",
    "KBCCCCCCCCCCCCCCCCCCCCBBBBBKKKK............",
    "KBCCCCCCCCCCCCCCCCBBBBKKKKK................",
    "KBCCCCCCCCCCCCBBBBKKKK.....................",
    "KBCCCCCCCBBBBBKKKK.........................",
    "KBCCCBBBBKKKKK.............................",
    ".KBBBKKKK..................................",
    "..KKK......................................"
  ] };
  const front = { x: 0, y: 24, rows: [
    ".........................................................KKK.",
    ".K...................................................KKKKjjjK",
    "KjKK.............................................KKKKjjTTTJjK",
    "KjTjKK......................................KKKKKjjTTTTJJJJjK",
    "KjHTTjK.................................KKKKjjjTTTTJJJOOOJJjK",
    "KjHHHTjKK...........................KKKKjjjTTTTJJJOOOOOOOJJjK",
    "KjHJHHTTjKK.....................KKKKjjjTTTTJJJOOOOOOOOOOOJJjK",
    "KjHJJJHHTjjK...............KKKKKjjjTTTTJJOOOOOOOOOOOOOOOOJJjK",
    "KjHJJJJHHTTjKK.........KKKKjjjjTTTTJJOOOOOOOOOOOOOOOOOOOOJJjK",
    "KjHJJJJJHHHTTjKK...KKKKjjjjTTTTJJOOOOOOOOOOOOOOOOOOOOOOOOJJjK",
    "KjHJJJJJJJHHHTjjKKKjjjjTTTTJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjK",
    "KjHJJJJJJJJHHHTTjjjTTTTJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJHHHTTTJOOOOOOOOOOOOOOOOOOOOOOOOOOOHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOOOOOOOOOOOOOOHHHHHHHGGHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOOOOOOOOOOHHHHHHHHHFHGGHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOOOOOOHHHHHHHHFFFFFFHGGHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOHHHHHHHHHFFFFFFFFFFHGGHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOHGGHHFFFFFFFFFFFFFFHGOHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOHGGHFFFFFFFFFFFFFFFHGGHOOOOOOOOOJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOHGGHFFFFFFFFFFFFFFFHGGHOOOOOOAASJJjK",
    "KjHJJJJJJJJJJJHHJOTOOOOOOHGGHFFFFFFFFFFFFFFHHGGHOOOOOAAASBJjK",
    "KjHJJAASJJJJJJHHJOTOOOOOOHGOHFFFFFFFFFHHHHHHHHHOOOOOOAASSBJjK",
    "KjHJAAASBJJJJJHHJOTOOOOOOHGGHFFFFFHHHHHHHHHOOOOOOOOOOSSSBDJjK",
    "KjHJAASSBJJJJJHHJOTOOOOOOHGGHFHHHHHHHHOOOOOOOOOOOOOOOOBBDJJjK",
    "KjHHSSSBDJJJJJHHJOTOOOOOOHGGHHHHHHOOOOOOOOOOOOOOOOOOOOJJJjjjK",
    "KjjHHBBDJJJJJJHHJOTOOOOOOHHHHHOOOOOOOOOOOOOOOOOOOOJJJjjjjjKK.",
    "KjjjjHHHJJJJJJHHJOTOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJjjjjjKKKK...",
    ".KjjjjHHHHJJJJHHJOTOOOOOOOOOOOOOOOOOOOOOOJJJJjjjjjKKKK.......",
    "..KKjjjjHHHHJJHHJOTOOOOOOOOOOOOOOOOOOJJJJjjjjjKKKK...........",
    "....KKjjjHHHHHHHJOAASOTTTOOOOOOOOJJJJJjjjjKKKK...............",
    "......KjjjjHHHHHJAAASBOOOOOOJJJJJJjjjjKKKK...................",
    ".......KKjjjjHHHJAASSBOOJJJJJJjjjjKKKK.......................",
    ".........KKjjjHHJSSSBDJJJJjjjjKKKK...........................",
    "...........KjjjjJJBBDJjjjjKKKK...............................",
    "............KKjjJJjjjjKKKK...................................",
    "..............KKjjKKKK.......................................",
    "................KK..........................................."
  ] };
  const lid = { x: -1, y: 14, rows: [
    "............................................KK.................",
    "........................................KKKKDDKK...............",
    "....................................KKKKDDDbbbDDKK.............",
    "................................KKKKDDDbbbbcccbbDDKK...........",
    "............................KKKKDDDbbbbcccddddccbbDDK..........",
    "........................KKKKDDbbbbcccdddddccccddccbbDKK........",
    "....................KKKKDDbbbccccddddcccccccccccddccbbDKK......",
    "................KKKKDbbbbcccdddddcccccccccccccccccccccbbDKK....",
    "............KKKKDbbbcccdddddccccccccccccccccccccccccccccbbDKK..",
    "........KKKKDbbcccdddddcccccccccccccccccccccccccccccccccccbbDK.",
    "....KKKKbbbcccddddcccccccccccccccccccccccccccccccccccccccccbbbK",
    ".KKKbbcccdddddccccccccccccccccccccccccccccccccccccccccccbbbAADK",
    "KbbcccdddcccccccccccccccccccccccccccccccccccccccccccbbbAAAAaaDK",
    "KDbbccccccccccccccccccccccccccccccccccccccccccccbbbAAAAaaaaaaDK",
    "KDaabbccccccccccccccccccccccccccccccccccccccbbbAAAAaaaaaaaaaaDK",
    "KDaaabbbccccccccccccccccccccccccccccccccbbbAAAAaaaaaaaaaaaaaaDK",
    "KDaaaaabbccccccccccccccccccccccccccbbbbAAAAaaaaaaaaaaaaaaaaaaDK",
    "KDaaaaaabbbccccccccccccccccccccbbbbAAAAaaaaaaaaaaaaaaaaaaaaaaDK",
    "KDaaaaaaaabbcccccccccccccccbbbWWAAAaaaaaaaaaaaaaaaaaaaaaaaDDDDK",
    "KDaaaaaaaaabbbcccccccccbbbWWWWAaaaaaaaaaaaaaaaaaaaaaaaDDDDDKKK.",
    "KDDaaaaaaaaaabbbcccbbbbWWWAaaaaaaaaaaaaaaaaaaaaaaaDDDDDKKKK....",
    ".KDDDaaaaaaaaabbbbbWWWWaaaaaaaaaaaaaaaaaaaaaaDDDDDDKKKK........",
    "..KKDDDaaaaaaaaaAWWaaaaaaaaaaaaaaaaaaaaaaDDDDDDKKKK............",
    "....KKDDDaaaaaaaaaaaaaaaaaaaaaaaaaaaDDDDDDDKKKK................",
    "......KDDDaaaaaaaaaaaaaaaaaaaaaaDDDDDDDKKKK....................",
    ".......KKDDDaaaaaaaaaaaaaaaaDDDDDDDKKKK........................",
    ".........KKDDDaaaaaaaaaDDDDDDDDKKKK............................",
    "...........KDDDDaaaDDDDDDDDKKKK................................",
    "............KKDDDDDDDDDKKKK....................................",
    "..............KKDDDKKKK........................................",
    "................KKK............................................"
  ] };
  const catchPlate = { x: 29, y: 31, rows: [
    "............KK.",
    "........KKKKYHK",
    "...KKKKKYYYYYHK",
    ".KKYYYYYFYYYGHK",
    "KHYFFFFFGGGGGHK",
    "KHYGGGGGGGGGGHK",
    "KHGGGGGGHHHGGHK",
    "KHGGHHHHOOHGGHK",
    "KHGGHOOOHHHGOHK",
    "KHGGHHHHOOOOHHK",
    "KHGOOOOOHHHHKK.",
    "KHOHHHHHKKKK...",
    "KHHKKKKK.......",
    ".KK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 11, 1, 1);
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
    const t = frame % 84;
    const k=(t+12)%84;
    paint(back);
    for(const [sheet,start,shift] of [[green,14,27],[amber,22,22],[white,30,17]]){
      const down=Math.max(0,Math.min(1,(k-start)/10,(84-k)/10));
      const offset=Math.round(shift*down);
      each(sheet,(x,y,c)=>{
        if(y+offset<38-Math.round((x-16)*.23))dot(x,y+offset,c);
      });
    }
    paint(front);
    if(k>=39&&k<73){
      const drop=Math.min(1,(k-39)/10,(73-k)/8);
      const dy=-Math.round(16*(1-drop));
      paint(lid,0,dy);
      const latch=Math.max(0,Math.min(1,(k-49)/5,(67-k)/5));
      turn(catchPlate,36,35,(1-latch)*180,0,dy,true);
      if(k>=54&&k<61)star(33,35,2,"W");
    }
    return canvas;
  };
})();
return archivebox_iso;
}
]);
