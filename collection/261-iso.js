window.pixelBatch("261-iso",[
function(){
const painter_iso = (() => {
  // アトリエの画家　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", t: "#ffdab3", V: "#154336", N: "#206248",
    U: "#4db349", L: "#adec55", T: "#ea9647", d: "#64ceff",
    I: "#ffdaac", J: "#aa5128", n: "#bcf4ff"
  };
  const artiste = { x: -7, y: -12, rows: [
    ".................KKKKK............................",
    "................KMMMMMKKKKKKK.....................",
    "...............KMPRRRPMMMMMMMKKKK.................",
    ".............KKKMRRRRRRRRRRRRMMMMKKK..............",
    "...........KKMMMMRRRRRRRRRRRRRRRRMMMK.............",
    ".........KKMMRRRRRRREMRRRRRRRRRRRRRRMK............",
    ".......KKMMRRRRPPRRREMRRRRRRRRRRRRRRRMK...........",
    "......KMMRRRPPPPPEEEMEEEEEEEERRRRRRRREMK..........",
    ".....KMRRRRPPPPPPEEEMMRRRRRRREEEERRRRREMK.........",
    "....KMRRRPPPPPPPPPPPRRRRRRRRRRRRREERRREEMK........",
    "...KMRRRPPPPPPPRRRRRRRRRRRRRRRRRRRRRRREEMK........",
    "..KMRRRPPPPPPRRPPRRRRRRRRRRRRRRRRRRRREEEMK........",
    ".KMRRRRPPPRRRPRRRRRRRRRRRRRRRRRRRRRREEEEMMK.......",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEMMMK.......",
    ".KMRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEMMK........",
    ".KMERRRRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEMMMK........",
    ".KMERRRRRRRRRRRRRRRRRRRRRRRRRREEEEEEEMMMK.........",
    "KMMEERRRRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK.........",
    "KMMMEEEERRRRRRRRRRRRRRRREEEEEEEEEEEMMMMK..........",
    ".KMMMEEEEEEERRRRRRREEEEEEEEEEEEEEMMMMMK...........",
    ".KMMMMEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMHHtK..........",
    "..KMMMMEEEEEEEEEEEEEEEEEEEEEMMMMMMMHHHtK..........",
    "...KMMMMMMEEEEEEEEEEEEEEEMMMMMMMMHHHHHtsK.........",
    "....KMMMMMMMMMMMMMMMMMMMMMMMMMMHttttttttK.........",
    "....KOOMMMMMMMMMMMMMMMMMMMMMMtttttttKKttK.........",
    "....KOOOOMMMMMMMMMMMMMMMMttttttttttKKWKtsK........",
    "....KJOOOOOHHttsJJJJHHHHtKKKtttttttKKKKssK........",
    "....KJOOOOOHttttsJJJHHHtKKWWKttttttKBBKssK........",
    "....KJJOOOHtttttssJHHHttKKWWKtttttttKKtssK........",
    ".....KJJJOHtttttssHHHtttKKKKKtttttttttsssK........",
    ".....KJJJJJttttssHPPPPPtKBBBKttttttttsssK.........",
    "......KJJJJsttsssPPPPPPPtKKKtttttttttsssK.........",
    "......KJJJJsssssHHPPPPPtttttttttttttssssKKK.......",
    ".......KJJJJssHHHtttttttttttttRRRRtssssKdbbK......",
    "........KJJJJHHHHttttttttttttttttssssssKddbbK.....",
    ".........KJJJJJHHtttttttttttttttssssssKddddbbK....",
    ".........KKJJJJJJJsttttttttttssssssssKddddddbbK...",
    "........KddKHHHJJJJJsstttssssssssssKKdddddddbbaK..",
    ".......KcdddKKHHHHHHHsssssssssssssKddddddddddbbK..",
    ".......KddddddKKKHHHHHHHsssssssKKKWdddddddddddbbK.",
    "......KcdddddddddKKKKKKKKKKKKKKWWWWccdddddddddbbaK",
    "......KdddddddddcbbaddWWWWWWWWWWWWWWcdddddddddcbbK",
    ".....KadddddddddcbbaddWWWWWWWWabbWWWbcddddddddcbbK",
    ".....KadddddddddcbbaddcWWWWWWaaaaaaaaccdddddddcbbK",
    ".....KcdddddddddbbacccccWWWccccccccbaaccdddddcbbaK",
    ".....KddddddddddbbaccccccWcccYcccccbbaacccccccbbaK",
    "....KadddddddddddbbcccccccccYYYcccbbbbaabcccbbbaaK",
    "....KacdddddddddddbbcccccccccYcccbbbbaaaaabbbaaaK.",
    "....KacddddddddddddbbcccccccccccbbbbaaaKaaaaaaaK..",
    "....KaccdddddddddddcbbcccccccccbbbbaaaaKKKKKKKK...",
    ".....KaccdddddddddddbbcccccccbbbbPaaaadK..........",
    ".....KaaccdddddddddcbbaccccbbbbbPPPaaaaK..........",
    "......KaacccdddddddcbbaccbbbbbbbPPaaaaaK..........",
    ".......KaacccdddddccbbabbbbbbbaaaaPabaaK..........",
    ".......KcaabcccdcccbbabbbbbbaaaaaaabbaaK..........",
    ".......KccaaacccccbbaabbbaaaaaaaabbbbaaK..........",
    ".......KccddaabbbbbaaaaaaaaaaaaccbbbbaaKK.........",
    ".......KccdddaaaaaaadaaaaaaacccccbbbbaaKHK........",
    ".......KccdddddaaaddddddddddcccccbbbbaaKHHK.......",
    ".......KbcddddddddddddddddddcccccbbbbaaKHHK.......",
    ".......KbbcdddddddddddddddddcccccbbbaaaKHHDK......",
    "........KbcccdddddddddddddddcccccbaaaaKHHHDK......",
    ".........KKcccccddddddddddddcccbbaaaKKHHHDK.......",
    ".........KDKKcccccccccccccccbbbbbaKKHHDDDDK.......",
    "..........KDHKKKccccccccccccbbbKKKDDDDDDKK........",
    "..........KDDHHHKKKKKKKKKKKKKKK.KKKKKKKK..........",
    "...........KDDHHHHHHHHHHHHDK......................",
    "............KDDDHHHHHHHHHDK.......................",
    ".............KDDDDDHHHDDDDK.......................",
    "..............KKDDDDDDDDKK........................",
    "................KKKKKKKK.........................."
  ] };
  const paletteWood = { x: -6, y: 27, rows: [
    ".............KKKK....................",
    "........KKKKKJJJJKKKKKK..............",
    "......KKTTTTTTTTTTTTTJJKKK...........",
    "....KKTTTTTTIIIIITTTTTTTJJKK.........",
    "...KTTTTIIIITLLLLUIIITTTTTTJK........",
    "..KTTTTTTTTTLWWLUUNTYYYYGTTTTKK......",
    ".KTTTTTTTTTTLLLUUUNYWWYGGOTTTTJK.....",
    ".KTTTTTPPPPRUUUUNNVYYYGGGOTTTTTTK....",
    ".KTTTTPWWPRRENNNVVTGGGGOOHTTTTTTTK...",
    "KJTTTTPPPRRRETTTTTTTOOOHHTnnnddTTTK..",
    "KJTTTTRRRREEMTTTTTTTTTTTTnWWnddcTTK..",
    "KJTTTTTEEHHHTTTTTTTTTTTTTdddddcbTTTK.",
    "KHJTTTTHHtttHHTTTTTTTTTTTcddccbaTTTK.",
    "KHJTTTHtttttttHTTTTTTTTTTTbbbbaTTTTJK",
    ".KHJTHtttsssstsHTTTTTHHHHTTTTTTTTTTJK",
    ".KHJJHttttttttsHTTTTHsssHHTTTTTTTTTJK",
    "..KHHttttttttssHHTTTHsssssHTTTTTTTTHK",
    "..KHHHttttttssHHOTTTTsssssHTTTTTTTJHK",
    "...KHHstttsssHHHTOOTTsssssTTTTTTTJHK.",
    "....KHHssssHHHHTTTTOOOTsssTTTTTJJJHK.",
    ".....KKHHHHHHHJJTTTTTTOOOOTTTJJJJHK..",
    ".......KHHHHJJJJJJJJJJJJJJJJJJJHHHK..",
    "........KKHHHHJJJJJJJJJJJJJJJHHHKK...",
    "..........KKHHHHHHHHJJJJHHHHHHHK.....",
    "............KKKHHHHHHHHHHHHHKKK......",
    "...............KKKKKKKKKKKKK........."
  ] };
  const brush = { x: -13, y: -4, rows: [
    ".............................KK.......",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKccKK.....",
    ".KJJJJJJJJJJJJJJJJJJJAAAAAAHHddccKK...",
    "KJJJJJJJJJJJJJJJJJJJJWWWWWWHHccdddcKK.",
    "KHJJJJJJJJJJJJJJJJJJJAAAAADHHHcccccccK",
    "KHHHHHHHHHHHHHHHHHHHHBBBBBDHHHcccccKK.",
    ".KKKKKKKKKKKKKKKKKKKKBBBBBDHHHccHKK...",
    ".....................KKKKKKKKHHKK.....",
    ".............................KK......."
  ] };
  const hand = { x: -6, y: -6, rows: [
    "....KKKKK....",
    "..KKtttttKK..",
    ".KttttttttsK.",
    ".KttttttttsK.",
    "KtttttssttssK",
    "KttsssttstssK",
    "KttttttttssHK",
    "KtttttsstssHK",
    "KtttssttssHHK",
    ".KsttssssHHK.",
    ".KssssssHHHK.",
    "..KKHHHHHKK..",
    "....KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 21, 1, 1);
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
    const t = frame % 56;
    const dip=Math.min(1,Math.max(0,Math.min((t-4)/11,(26-t)/6)));
    const stroke=Math.min(1,Math.max(0,Math.min((t-26)/8,(52-t)/10)));
    paint(artiste);
    paint(paletteWood,-1,-1);
    const pose=u=>({angle:-1.08+0.62*u,x:Math.round(32+7*u),y:Math.round(33-4*u)});
    if(t>=26 && t<47){
      for(let j=0;j<=Math.min(16,2*(t-26));j++){
        const {angle,x,y}=pose(j/16);
        const a=x+Math.round(20*Math.cos(angle)),b=y+Math.round(20*Math.sin(angle));
        disc("c",a,b,2);
        dot(a,b-1,"d");
      }
    }
    const arm=pose(stroke);
    const x=arm.x+Math.round(8*dip);
    turn(brush,0,0,(arm.angle+3.95*dip)*180/Math.PI,x,arm.y,true);
    paint(hand,x,arm.y);
    return canvas;
  };
})();
return painter_iso;
},
function(){
const moonwolf_iso = (() => {
  // 月夜の狼男　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    Y: "#fff28a", q: "#363047", g: "#7241b1", F: "#fff2ce",
    n: "#bcf4ff", f: "#49266a"
  };
  const fur = { x: -5, y: 12, rows: [
    "............................KKK...........................",
    "..........................KKBBBKKKK.......................",
    "........................KKBBBBBBBBBKKKK...................",
    "......................KKBBBBBBBBBAAAABBKKKK...............",
    "...................KKKBBBBBBBAAAAAAAAAAABBBKKK............",
    ".................KKBBBBBBAAAAAAAAAAWWWAAAAAABBKKK.........",
    "...............KKBBBAAAAAAAAAAWWWWWWWWWWAAAAAABKBK........",
    ".............KKKKKKKAAAAAWWWWWWWWWWWWWWWWWAAAAABKBK.......",
    "....K.......KKKBBBBBKKWWWWWWWWWWWWWWWWWWWWWWAAAABKBK......",
    "...KDK......KBAASSSBBBKWWWWWWWWWWWWWWWWWWWWWWWAAABKBK.....",
    "...KDDK....KBAAAAAAABBDKWWWWWWWWWWWWWWWWWWWWWWWWAABKBK....",
    "...KDDDK..KDAAAAAAAAAABKWWWWWWWWWWWWWWWWWWWWWWWWWAAKBK....",
    "...KADDDK.KAAAAAAAAASBBDKCWWWWWWWWWWWWWWWWWAAAAAAAAAKDK...",
    "...KDADDDKAAAAAAASSSSBBDKWCWWWWWWWWWWWWWWWWWAAAAAAAAAKK...",
    "....KDADKAAAAAAAAASSSBBDKWCWWWWWWWWWWWWWWWWWBBBBBBBBBBK...",
    ".K..KDAAKAAAAAAAAAAASBBDKWWCWWWWWWWWWWWWWWWWWBBBBBBBBBBK..",
    "KDK.KDDAKSAAAAAAAASSBBDDKWWCWWWCWWWWWAAAWWWWWABBKKKKKKK...",
    ".KDKKDDKDSAAAAASSSSSBBDKWWWWCWCWCWWWWWAAAAAAAAABKBBBBDK...",
    ".KDDDDDKSSAASSSSSSSBBDDKWWWWCWCWCWWWWWABAAAAAAAABKBBDDK...",
    "..KDDDKDSSSSSSSSSSSBBDKAWWWWWCWWWCWWWWAABBBBAAAAABKBDDK...",
    "..KDDBKSSSSSSSSSSSBBDDKAWWWWWWWWWCWWWWAABBBBBBBBAABKDDK...",
    "..KKDKDSSSSSSSSSSSBBDKAAAWWWWWWWWWWWWWWABBKKBBBBBBBKBDK...",
    ".KDDDKDSSSAAAAAASSSSDKBAAWWWWWWWWWWAAWWABBKgKKKKKBBBKBBK..",
    ".KDDDKDSAAAAAAAASSSSSKBBAAWWWWAWWWWAAAAAABBKggggfKKKSSBBK.",
    "..KDDKDSAAAAAAAASSSSSBKBAAWWWAAAWWAAABAAABBKggggfKSSSSBBK.",
    "..KDDKDAAAAAAAAASSSSSBKBBAAWAAAAWWAABBBBBBBKggggfKSSSBBBDK",
    "...KDKSAAABAAAASSSSSSBDKBAAAAAABAWAABKKKBBBKgggffKSSSBBBDK",
    "...KDKSSAABAAASSSSSSSBDKBBAAABBBAAABBKggKKKggggffKSSBBBBDK",
    "....KKSSSSBSSSSSSSSSBBDKBBABBBBBBAABKggggggggggfffKBBBBDDK",
    "....KKSSSBSSSSSBSSSSBBDKBBBBBBKBBABBKgfggggfgggfffKBBBDDDK",
    ".....KSSSBSSSSSBSSSBBDDKKBBBKKKKBBBKffffggffffgfffKBBDDDK.",
    "......KSSSBSSSSBSSBBDDKgKBKKffKKBBBKffffgfffffffffKBDDDDK.",
    "......KBSSBSSSSBBBBDDDKggKggffKDKBKfffSSffffffffffKDDDDK..",
    ".......KBBBBBBBBBBDDDKggggggfffKKKfKSSSSffffSfffffKDDKK...",
    "........KDBBBBBDDDDDKgggfgggfffKDKKSSSSSSffSSSSfffKKK.....",
    ".........KKKDDDDDKKKfggffffgfffKKKSSSSSSSfSSSSSSSfKK......",
    "............KKKKKffffgfffffffffK.KDSSSSSSSSSSSSSSSSDK.....",
    ".............KfffffSSffffffffffK.KDSSSSSSSSSSSSSSSSSK.....",
    ".............KffKSSSSffffSfffffK.KDDSSSSSSSSSSCCSBSCCK....",
    "..............KKSSSSSSffSSSSfffK..KDDSSSSSSSSSACASBACK....",
    "..............KSSSSSSSfSSSSSSSfKK.KDDDSSSSSSSSSBBSBBDK....",
    "..............KDSSSSSSSSSSSSSSSSDK.KKDDDDSSSSSSSSSSDDK....",
    "..............KDSSSSSSSSSSSSSSSSSK...KDDDDDDDSSDDDDDK.....",
    "..............KDDSSSSSSSSSSCCSBSCCK...KKKDDDDDDDDDKK......",
    "...............KDDSSSSSSSSSACASBACK......KKKKKKKKK........",
    "...............KDDDSSSSSSSSSBBSBBDK.......................",
    "................KKDDDDSSSSSSSSSSDDK.......................",
    "..................KDDDDDDDSSDDDDDK........................",
    "...................KKKDDDDDDDDDKK.........................",
    "......................KKKKKKKKK..........................."
  ] };
  const head = { x: 5, y: -7, rows: [
    "..................................K................",
    ".................................KDK...............",
    ".K..............................KDDK...............",
    "KDKK...........................KDBDK...............",
    "KDDDKK........................KDBBDK...............",
    "KDBDDDKK.....................KDBBBDK...............",
    ".KBBBDDDK...................KDDBBBDK...............",
    ".KBBBBBDDKK................KDDBBPBDK...............",
    ".KDBBBBBBDDK..............KDDBBPPBDK...............",
    ".KDBPBBBBBDDK............KDDBBBPPBDK...............",
    "..KBPPBBBBBDDKK........KKDDBBBPPPBDK...............",
    "..KBPPPBBBBBDDDK...KKKKDDDDBBPPPPDDK...............",
    "..KBBPPPBBBBBDDDKKKDDDDDDDBBPPPPPDDK...............",
    "..KDBPPPPBBBBBDDDDSSAADBBBBBPPPPBDDK...............",
    "...KBPPPPPBBBBBDSSAAAAAAAABPPPPPBDDK...............",
    "...KBPPPPPPBBBSSAAAAAAAAAAAASPPPBDDK...............",
    "...KBPPPPPPPSSAAAAASSSSSSSSSSSPPBDDK...............",
    "...KBBPPPPSSAAAAASSSSSSSSSSSSSSPBDDK...............",
    "...KBBPPPSAAAAASSSSSSSSSSSSSSSSPBDDDK..............",
    "....KBPPBAAASSqqSSSSSSSSSSSSSSSSBBDDDK....KKKKK....",
    "....KBBBSSSSSSqqqqSSSSSSSSSSSSSSSBBDDK..KKBBBBDKK..",
    "....KBBSSSSSSBBqqqqqqSSSSSSSSSSSSSBBDDKKBBSSSSBDDK.",
    "....KBBSSSSBBSSBqYYqqqqqSSSSSSSSSSBBWWWBBBBBBBBDDqK",
    "....KBSSSBBSSSSqBqYYYqqqqqSSCWWWWWWWWWWBBBBBBBBDDqK",
    "....KSSSSSSSSSSSqBqYYYYYqqqCWWWWWWWWWWWBBBBBBBDDDqK",
    "....KSSSSSSSSSSSqqqYYYYYYYqCWWWWWWWWWWWDBBBBDDDDqqK",
    "...KSSSBSSSSSSBBSqqqYYYYYYCWWWWWWWWWWWWDDDDDDDDqqqK",
    "...KBBBBSSSSBBBBBBqqqqYYYCWWWWWWWWWWWCCCqDDDDqqqqK.",
    "...KBBBSSSDBBBBBBBBqqqqqCCCCCCCCCCCCCCCCCCqqqqqCK..",
    "...KBBSSBBBDDBBBBBBBBBqqCCCCCCCCCCCCCCCCCCCCCCCK...",
    "..KDBBBBBBBDDDDBBBBBBBBCCCCCCCCCCCCCCCCCCCCCCCCK...",
    ".KDDBBBDDKKKDDDDDBBBBBCCCCCCCCCCCCFFFFFCCCCCCCK....",
    ".KDDDDKKK...KKDDDDDDBBBBBCCCCCCCCCFFFFFCCCCCCCK....",
    "KDDKKK........KKDDDDDDDBBBDDDDDCCCCFFFFCCCCKKK.....",
    ".KK.............KKDDDDDDDDDDDKKKKKCFFFFKKKK........",
    "..................KKDDDDDDDKK.....KCFFCK...........",
    "....................KKDDDKK.......KCFFK............",
    "......................KKK..........KCFK............",
    "...................................KCFK............",
    "....................................KK............."
  ] };
  const jaw = { x: 24, y: 20, rows: [
    ".KKKK..............K.....",
    "KDDDDKKKKKK.......KWK....",
    "KDDDDDDDDDDKKKK...KWK..K.",
    ".KDDDDDDDDDDDDDKKKWWKKKDK",
    ".KDCCDDDDDDDDDDDDDWWWDDDK",
    "..KDCCCCCDDDDDDDDWWWWDDK.",
    "..KDDCCCCCCCCCCCCWWWWCDK.",
    "..KDDDCCCCCCCCCCWWWWWDK..",
    "...KDDDCCCCCCCCCWWWCDDK..",
    "...KDDDDDCCCCCCCCCDDKK...",
    "....KKKDDDDDDCCCDDKK.....",
    ".......KKKKKDDDDKK.......",
    "............KKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 19, y + 18, 1, 1);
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
    const t = frame % 52;
    const howl=Math.min(1,Math.max(0,Math.min(t-6,40-t)/9));
    paint(fur);
    turn(jaw,27,22,-0.08*howl*180/Math.PI,0,-Math.round(2*howl),true);
    turn(head,27,22,-0.58*howl*180/Math.PI,0,-Math.round(howl),true);
    if(howl===1){
      for(let i=0;i<3;i++){
        const x=47+i+t%3;
        line("n",x,4*i-6,x+3,4*i-6);
      }
    }
    return canvas;
  };
})();
return moonwolf_iso;
},
function(){
const duckling_iso = (() => {
  // 水浴びのひよこ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const pool = { x: -1, y: 33, rows: [
    "........................ddddddd........................",
    "................ddddddddddddddddddddddd................",
    "............ddddddddddddddddddddddddddddddd............",
    ".........dddddddddnnnnnnnnnnnnnnnnnnnddddddddd.........",
    ".......ddddddnnnnnn.................nnnnnndddddd.......",
    ".....dddddnnnn...........................nnnnddddd.....",
    "...cddddnnn.................................nnnddddc...",
    "..cdddnnn.....................................nnndddc..",
    ".cdddnnn.......................................nnndddc.",
    ".cddnnn.........................................nnnddc.",
    "ccddnn...........................................nnddcc",
    "ccddnn...........................................nnddcc",
    "ccddnn...........................................nnddcc",
    "Qccdnnn.........................................nnndccQ",
    ".cccWWnn.......................................nWWdccc.",
    ".QcccdWWn.....................................WWndcccQ.",
    "..QccccdWWWW................................WWndccccQ..",
    "...QQccccdnnWWWW.........................nnnndccccQQ...",
    ".....QQcccccdnnnnnn.................nnnnnndcccccQQ.....",
    ".......QQcbbbcccddnnnnnnnnnnnnnnnnnnnddcccccccQQ.......",
    "..........QQQbbbbbccccccdddddddcccccccccccQQQ..........",
    ".............QQQQQbbbbbbbbbbbbbbcccccQQQQQ.............",
    "..................QQQQQQQQQQQQQQQQQQQ.................."
  ] };
  const chick = { x: -1, y: -4, rows: [
    "..........................K...............................",
    ".........................KGK..............................",
    ".........................KGGK.............................",
    "............K............KGGK.............................",
    "...........KGKK.........KGGGGK............................",
    "...........KGGGK........KGGYGGK...........................",
    "...........KGGGGK.......KGGYYGKKKKKKK.....................",
    "............KGGGGKK....KKGGYYGGYYYYYGKKK..................",
    "............KGYGGGGKKKKYGGGYYYGYYYYYYYGGKK................",
    "............KGYYYGGGGGGGGGYYYYYGGGYYYYYYGGK...............",
    "............KGGYYYGGGGGGGGYYYYYGGGGGGGYYYGGKK.............",
    ".............KGYYYYGGGGGGFFFFFFFYYYYYYYYYGGGOK............",
    ".............KGYYYYYYGGFFFFFFFFFYYYYYYYYYYGGGOK...........",
    ".............KGYYYYYYFFFFFFFFFFFYYYYYYYYYYGGGGOK..........",
    ".............KGGYYYYFFFFFFFFFFFYYYYYYYYYYYYGGGOK..........",
    "..............KGYYYFFFFFFFFFFFYYYYYYYYYYYYYYGGOOK.........",
    ".............KYGYYYFFFFFFFFFYYYYYYYYYYYYYYYYYGGOJK........",
    ".............KYGGYYFFFFFFFYYYYYYYYYYYYYYYYYKKKGOOK........",
    ".............KYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKWWKOOK........",
    "............KYYYYYYYYYYYYYYYYYYYYYYYYYYYYYKKWWKOOJK.......",
    "............KYYYYYYYYYYYYYYYKKKYYYYYYYYYYYKKKKKOOJK.......",
    "............KYYYYYYYYYYYYYYKKWWKYYYYYYYYYYKKKKKYOJK.......",
    "............KYYYYYYYYYYYYYKKKWWKKYYYYYYYYYKHHHKYOJK.......",
    "............KYYYYYYYYYYYYYKKKKKKKYYYYYYYYYKHHHKYOJK.......",
    "............KYYYYYYYYYYYYYKKKKKKKYYYYYYYYHHHHHHHHHHKK.....",
    "............KGYYYYYYYYYYYYKKHHHKKYYYYYYHHJJJJJJJJJJHHKK...",
    "............KGYYYYYYYYYYYYKKHHHKKYYYYHHJJOOOTTTTTOOOJHHK..",
    "..........KKKGGYYYYYPPPPPYYKKKKKYYYYHJOOTTHTOOOOHTTTTOJHK.",
    ".........KGYYKGGYYPPPPPPPPPYKKKYYYYHOOOOOOOOOOOOOOOOOOOOHK",
    ".KK.....KGYYYKGGGYPPPPPPPPPYYYYYYYYHJOOOOOOOOOOOOOOOOOHJHK",
    "KOOKKKKKGYYYYKOGGGPPPPPPPPPYYYYYYYHJHHOOOOOOOOOOOOOOOHJHK.",
    "KOOYYOOKGYYYYYKOGGGYPPPPPYYYYYYYYYHJJJHHOOOOOOOOOOOHHJJHK.",
    ".KOYYYYGYYYYYYYKOGGGYYYYYYYYYYYYYYYHJJJJHHHHHHHHHHHJJJHK..",
    ".KOOYYYGYYYYYYYKOOOGGYYYYYYYYYYYYYYYHJJJOOOJJJJJOOJJJJHK..",
    ".KOOYYGGYYYYYYYYKOOOOOOYYYYYYYYYYYYYYHHJJJJOOOOOJJJJHHK...",
    "..KOOYGYYYYYYYYYYKJOOOOOOOYYYYYYYYYYYJJHHJJJJJJJJJHHKK....",
    "..KOOYGYYYYYYYYYYYKKJOOOOOOOOOOOOOJJJJJJJHHHHJJJHHKK......",
    "...KOOGGYYYYYYYYYYFFKJJJOOOOOJJJJJJJJJJJJJKKKHHHKK........",
    "...KOOGGYYYYYYYYYYFFFKKJJJJJJJJJJJJJJJJJKKFYGKKK..........",
    "....KOGGYYYYYYYYYYFFFFFKKKJJJJJJJJJJJKKKFFFFGGGK..........",
    ".....KJGGYYYYYYYYFFFFFFFFFKKKKKKKKKKKFFFFFFFGGGK..........",
    ".....KJGGYYYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFGGK..........",
    "......KJGGYYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFGGK..........",
    "......KJGGGYYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFGGK..........",
    ".......KJGGGYYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFGK..........",
    ".......KJJGGGYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFFJK..........",
    "........KJJGGGYYYYYFFFFFFFFFFFFFFFFFFFFFFFFFFFJK..........",
    ".........KJJGGGGYYYFFFFFFFFFFFFFFFFFFFFFFFFFFJJK..........",
    "..........KJJGGGGGYYFFFFFFFFFFFFFFFFFFFFFFFFFJK...........",
    "...........KJJJGGGGGGFFFFFFFFFFFFFFFFFFFFFFFFJK...........",
    "............KKJJGGGGGGGFFFFFFFFFFFFFFFFFFFFFJK............",
    "..............KJJJJGGGGGFFFFFFFFFFFFFFFFFFFJK.............",
    "...............KKJJJJGGGGGFFFFFFFFFFFFFFFJJK..............",
    ".................KKKJJJJJGGGGFFFFFFFFFFJJKK...............",
    "....................KKKJJJJJJJJJJJJJJJKKK.................",
    ".......................KKKKKKJJJJKKKKK....................",
    ".............................KKKK........................."
  ] };
  const wing = { x: -1, y: 27, rows: [
    "..KKKKKKKKK...................",
    ".KHHHHHHHHHKKKKKKKKK..........",
    "KHOOOOOOOOOHHHHHHHHHKK........",
    ".KHGGGGGGGGYYYYYYYYYHHKK......",
    ".KHOGGGGGGYYYFFFFFFYYYHHK.....",
    "..KHOGGGGGYYYYYYYYYFFYYYHK....",
    "..KHOOGGGYYYYYYYYYYYYFFYYHK...",
    "...KHOOOGGYYYYYYYYYYYYYYYYHK..",
    "...KHOOOOGGYYYYYYYYYYYYYYYYHK.",
    "..KHHHOOOGGGGYYYYYYYYYYYYYYHK.",
    ".KHOOOGGGGGGYGGGGGGGYYYYYYYYHK",
    "..KHOOOGGGGGGYYYYYYYYYYYYYYHK.",
    "...KHOOOOGGGGGGYYYYYYYYYYYYHK.",
    "....KHHOOOGGGGGGGYYYYYYYYYOHK.",
    ".....KKHOOOGGGGGGGGGGGGGGGOOHK",
    ".......KHOOOOGGGGGGGGGGGGOOOHK",
    "........KHHOOOOOOGGGGGGOOOOHK.",
    ".........KKHHHOOOOOOOOOOOHHK..",
    "...........KKKHHHHHOOOOHHKK...",
    "..............KKKKKHHHHKK.....",
    "...................KKKK......."
  ] };
  const drop = { x: -4, y: -4, rows: [
    "...QQQ...",
    "..QnndQ..",
    ".QnWWddQ.",
    "QdnnnddbQ",
    "QdnnddcbQ",
    "QcdddccbQ",
    ".QcdccbQ.",
    "..QcbbQ..",
    "...QQQ..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 36;
    paint(pool);
    const beat=Math.sin(t*Math.PI/6);
    paint(chick,0,Math.round(beat));
    turn(wing,23,35,0.65*beat*180/Math.PI,0,Math.round(beat),true);
    for(let i=0;i<3;i++){
      const age=(t+i*4)%12;
      const arc=Math.round(age*(12-age)/(i+3));
      paint(drop,i===2?43+age:10+i*5-age,45-arc);
    }
    line("n",11,48,27,48);
    return canvas;
  };
})();
return duckling_iso;
},
function(){
const iceskate_iso = (() => {
  // 氷のスケート靴　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", H: "#733828",
    d: "#64ceff", n: "#bcf4ff"
  };
  const skate = { x: 0, y: -8, rows: [
    "...........KKKKKKK.....................................",
    ".......KKKKCCCCCCCKKKK.................................",
    ".....KKCCCWWWWWWWWWCCCKK...............................",
    "...KKCCWWSSSSSSSSSSSWWCCKK.......KKK...................",
    "..KCCWWSSSSSSSSSSSSSSSWWCCK.....KHHHK..................",
    ".KCCWSSSSSDDDDDDDDDSSSSSWCCK...KHMMMHK.................",
    ".KCCSSSSDDDDDDDDDDDDDSSSSCCK..KHMMMMMHK................",
    ".KWWSSSDDDDDDDDDDDDDDDSSSWWKKKHMMMRMMHK................",
    ".KWWSSDDDDDDDDDDDDDDDDDSSWWKHHMMRRMMMHK................",
    ".KWWWSSDDDDDDDDDDDDDDDSSWWWHMMMRMMMMMHK................",
    ".KAWWWWSDDDDDDDDDDDDDSWWWWHMMMRMMMMMHK.................",
    ".KAWWWWWWSDDDDDDDDDSWWWWSHMMRRMMMMMHK..................",
    ".KAWWWWWWWWWWWWWWWWWWWASHMMRMMMMMHHKKKKK...............",
    ".KAWWWWWWWWWWWWWWWAAAAHHRRRMMMMMMMHHHHHHK..............",
    ".KAWWWWWWWWWWWWWWWWWWHMRRRREMMMMMMMMMMMMHK.............",
    ".KSWWWWWWWWWWWWWWWAAHMMRRREERRRRRMMMMMMMMHK............",
    ".KSSAWWWWWWWWWWWWWAEHMMEEEEMMMMMMPPPPRRMMHK............",
    "..KSAAAWWWWWWWWWBERRHMMMMMMMEMMMMMMMMMMMMMHK...........",
    "...KSAAAAAAWWWWWEEEEEHHHHHHMEMMMMMMMMMMMMMHK...........",
    "...KSCCAAAAAAAAABEESSSERREEHMEMMHHMMMMMMMMHK...........",
    "...KSCCCAWWAAAAAAAWAERREEEAHMMEMMHHHHHHHHHK............",
    "..KBSCCCAWWWWWWWWBERREEEAAAAHMMEMMHKKKKKKK.............",
    "..KBSCCCAWWWWWWWWEEEEEAAAAERRHMEMMMHK..................",
    "..KBSCCCAWWWWWWWWBEEAAAAERREEEHMEMMHK..................",
    "..KSSCCAWWWWWWWWWWWWAAERREEEAAKHMEMMHK.................",
    "..KSSCCAWWWWWWWWWWWBERREEEAAAASHMMMMHK.................",
    "..KSCCCACWWWWWWWWWWEEEEEAAAAAERRHMMMMHK................",
    "..KSCCCAWCWWWWWWWWWBEEAAAAAERREEHMMMMHK................",
    ".KBSCCCWAWCCWWWWWWWWWWWAAERREEECSHMMMHK................",
    ".KSSCCCWWAWWCCWWWWWWWWBERREEEAAAAHMMMHEK...............",
    ".KSSCCCWWWAAWWCCCWWWWWEEEEEAAAAAAEHHHEK................",
    ".KSSCCCCCWWWAWWWWCCWWWBEEAAAAAAERREEESSK...............",
    "KKSSCCCCCCCWWAAWWWWWWWWWWWWAAERREEEAAASSKK.............",
    "KKBSSCCCCCCCCWWAAWWWWWWWWWBERREEEAAAAAASSSKK...........",
    "KKBSSCWWCCCCCCCWWAAWWWWWWWEEEEEAAAAAAACCCSSSKK.........",
    "KKBSSSSCWWCCCCCCCWWWWWWWWWBEEWWAAAAAWWWCCCCSSSK........",
    "KKBBBSSSSCWWWCCCCCCCWWWWWWWWWWWWWAWWWWWWWCCCCSSK.......",
    "KKBBBBBSSSSCCWWCCCCCCCWWWWWWWWWWWWWWWWWWWWWCCCSSK......",
    "KDKKBBBBBBSSSSCCCCCCCCCCWWWWWWWWWWWWWWWWWWWWCCCSBK.....",
    "KDDHKKKBBBBBSSSSCCCCCCCCCCWWWWWWWWWWWWWWWWWWWCCCSK.....",
    ".KDHHHHKKKBBBBBSSSSCCCCCCCCCWWWWWWWWWWWWWWWWWCCCSBK....",
    "..KHHHHHHHKKKBBBBSSSSSCCCCCCCCWWWWWWWWWWWWWWWWCCCSBK...",
    "...KKHHHHHHHHKKKBBBBSSSSSSCCCCCCCWWWWWWWWWWWCCCCSBBK...",
    "..KKKBBKHHHHHHHHKKKBBBSSSSSSSCCCCCCCCWWWWCCCCCCSSBK....",
    ".KBBBBBBKKKHHHHHDDDKKBBBBSSSSSSSCCCCCCCCCCCCCSSSBBK....",
    ".KBBBBBBBKKBSSHHBDDDDKKBBBBBSSSSSSSSCCCCCSSSSSSBBK.....",
    ".KBBBBBBBKKBSSSBBKKKDDDKBBBBBBBBSSSSSSSSSSSSBBBBBK.....",
    ".KBBAABBBBKBSSSBBK..KKDDKKBBBBBBBBBBSSSSBBBBBBBKKK.....",
    "..KBAWWABBBBSSSBBK....KKDDKKKBBBBBBBBBBBBBBBKKKDK......",
    "..KBAAAWWABBSSSBBK......KKKDDKKKKKKBBBBBKKKKDDKK.......",
    "..KBAAAAAWWWBBBBBBKK.......KKDDDDDDKKKKKDDDDKK.........",
    "..KBBBAAAAAAWWBAABBBKKK......KKKKBCCDDDDDDKK.........K.",
    "...KKBBBBAAAAAWWWAABBBBKK.......KBCCBBBKKK..........KBK",
    ".....KKBBBBBAAAAAWWAAABBBKK.....KBCCBBBK...........KBBK",
    ".......KKBBBBBAAAAAWWWAABBBKKK..KBCCBBBK...........KBBK",
    ".........KKKBBBBBAAAAAWWAAABBBKKKBCCBBBK..........KBABK",
    "............KKBBBBBBAAAAWWWAAABBKBCCBBBK........KKBAAK.",
    "..............KKKBBBBBAAAAAWWAAABBCCBBBKKK....KKBBAABK.",
    ".................KKBBBBBBAAAAWWWAABBBBBBBBKKKKBBBAWABK.",
    "...................KKKBBBBBBAAAAWWAAABBBBBBBBBBAAWABBK.",
    "......................KKBBBBBBAAAAWWWAAAABBBAAAAWAABK..",
    "........................KKKBBBBBBAAAAWWAAAAAAAAWAABK...",
    "...........................KKKBBBBBBAAAWWWWWWWWAABK....",
    "..............................KKBBBBBBAAAAAAAAABBK.....",
    "................................KKKBBBBBBBBBBBBBK......",
    "...................................KKBBBBBBKKKKK.......",
    ".....................................KKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 20, 1, 1);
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
    const glide=Math.sin(t*Math.PI/24),x=Math.round(3*glide);
    turn(skate,39,46,0.12*Math.max(glide,0)*180/Math.PI,x,0,true);
    if(t<23){
      for(let i=0;i<4;i++){
        const k=(t+i*3)%12;
        const y=42-Math.round(k*(12-k)*(i+2)/11);
        disc("d",8+x-k,y,1);
        dot(8+x-k,y-1,"n");
      }
    }
    return canvas;
  };
})();
return iceskate_iso;
},
function(){
const sundae_iso = (() => {
  // さくらんぼパフェ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", C: "#daeaff", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    O: "#ca7026", H: "#733828", N: "#237942", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#bcf4ff", Q: "#0b5263"
  };
  const glass = { x: 1, y: 11, rows: [
    "...............KKKKKKKKKKKKKKKKK...............",
    "...........KKKKQCCCCCCCCCCCCCCCQKKKK...........",
    "........KKKCCCCCCCCCCCCCCCCCCCCCCCCCKKK........",
    "......KKCCCCCCCZZZZZZZZZZZZZZZZZCCCCCCCKK......",
    "....KKCCCCCZZZZZZZZZZZZZZZZZZZZZZZZZCCCCCKK....",
    "...KCCCCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCCCCK...",
    "..KCCCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCCCK..",
    ".KCCCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCCCK.",
    "KQCCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCCQK",
    "KQCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCQK",
    "KQCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCQK",
    "KQCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCQK",
    "KQQCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCQQK",
    ".KQQCZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZCQQK.",
    "..KQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQK..",
    "..KQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQK..",
    "...KQQQQQQQZZZZZZZZZZZZZZZZZZZZZZZZZQQQQQQQK...",
    "....KQZZQQQQQQQZZZZZZZZZZZZZZZZZQQQQQQQZZQK....",
    "....KCCZZZZQQQQQQQQQQQQQQQQQQQQQQQQQZZZZQCK....",
    ".....KCCCZZXXXXQQQQQQQQQQQQQQQQQZZZZZZZICK.....",
    ".....KCCCIIZXXXWWWWCCCCXXXXXXXXXZZZZZIICCK.....",
    "......KCCWIIIIIXWWWCCCCXXXIIIIIIIIIIIIICK......",
    ".......KCCWWIIIIIIIIIIIIIIIIIIIIIIIIIICCK......",
    ".......KCCWWWWIIIIIIIIIIIIIIIIIIIIHHHHCK.......",
    "........KCCWWWWHHHHIIIIIIIHHHHHHHHHHHCCK.......",
    "........KCCCWWWWHHHHHHHHHHHHHHHHHHHHCCK........",
    ".........KCCWWWWWHHHHHHHHHHHHHHHHHHICCK........",
    "..........KCCWWWWHHHHHHHHHHHHHHHHHICCK.........",
    "...........KCCCCWWHHHHHHHHHHHHHHHCCCK..........",
    "............KCCCCCWHHHHHHHHHHHHCCCKK...........",
    ".............KCCCCCCCCCHHHCCCCCCKK.............",
    "..............KQCCCCCCCCCCCCCZZQK..............",
    "...............KQZXXCCCCCXXZZZQK...............",
    "................KQZXWWCXXXXZZQK................",
    ".................KZXXWCXXXZZZK.................",
    ".................KKCCWCCCXXZKK.................",
    ".............KKKKWWCCWCCCXXZWWKKKK.............",
    "...........KKWWWCCCCCWCCCXXZCCCWWWKK...........",
    "..........KWWCCCCCCCCWCCCXXZCCCCXWWWK..........",
    ".........KWWCCCCCCCCCWCCCXXZCCCCCXXWWK.........",
    "........KWWXCCCCCCCCCWCCCXXZCCCCCXXXWWK........",
    "........KCCXCCCCCCCZCCCCCXXQCCCCCXXXCCK........",
    "........KCCXXCCCCCCZXXXXXZQQCCCCXXXXCCK........",
    "........KXCCXXXXCCCCXXXXXZQCCXXXXXXCCBK........",
    "........KZXCCCXXXXXXXXXXXXXXXXXXXCCCBBK........",
    "........KZZCCCCCCCXXXXXXXXXXXCCCCCZZBBK........",
    ".........KZXXCCCCCCCCCCCCCCCCCXXXZBBBK.........",
    "..........KXXXXXXCCCCCCCCCCCXXZZBBBBK..........",
    "...........KKXXXXXXXXXXXXXXXZZZZBBKK...........",
    ".............KKKKXXXXXXXXXXXZZKKKK.............",
    ".................KKKKKKKKKKKKK................."
  ] };
  const ice = { x: 1, y: -8, rows: [
    "..................................KK............",
    ".................................KHHKKKK........",
    ".................................KHJIITHKKKK....",
    ".................................KHJJTIIIIHHKKK.",
    "................................KHJJJTTTTTIIHHHK",
    "................................KHJJTTTTTTTTTTHK",
    "................................KHJIIJTTTTTTTTHK",
    "................................KHJJTIIJJTTTTHK.",
    ".............KKKKK.............KHJJJTTTIIJJTTHK.",
    ".........KKKKFFFFFKKKK.......KKKKKKKTTTTTIITTHK.",
    "........KFFFFWWWWWWFFFK...KKKOOOOOOJKKKTTTTTJHK.",
    "......KKFWWWWWWWWWWWFFFKKKOOTTTTOOOOOJJKTTTTHK..",
    ".....KFWWWWWWWWWWWWWFFFFIKTTTTTTTOOOOJJJKJTTHK..",
    "....KFWWWWWWWWWWWWWWFFFFFIKTTTTTTTOOOOJJJKTJHK..",
    "...KFWWWWWWWWWWWWWWWFFFFFIIKTTTTTTOOOOJJJJKJHK..",
    "..KFFHHHWWWFFFFFFFFFFFFFFFITKTTTTTTTOOJJJJJKK...",
    "..KFHHHHJJHFFFFFFFFFFFFFFFIIKJTTTTTTTOJJJJJKK...",
    ".KFFWHHHHHJJJFFFFFFFFFFFFFIITKJJJTTTTTJJJJJHK...",
    ".KFFWWFFHHHHHJJFFFFFFFFFFFIITKTTTJJTTTTJJJJHK...",
    "KFFFWFFFFFFHHHHHHFFFFFFFFIIITOKTTTTJTTTJJJJHHK..",
    "KFHHHFFFFFFFFHHHHHFFFFFFFIIITTKTTTTTJTTJJJJHHK..",
    "KHHHHHHHFFFFFFFHHHHFFFFFFIIITOKOOOTTTJJJJJJHHK..",
    "KFHHHHHHHHFFFFFFFHHHFFFFIIITTOKOOOOOJJJJJJJHHK..",
    "KFFFFHHHHHHHFFFFFHHHFFFFIIITTOKOOOOJHJJJJJJHjK..",
    "KFFFFFFFHHHHHHFFFFHHHFFIIITTTOKOOOJJJHJJJJHHjK..",
    "KFFFFFFFFFHHHHHFFFFHFFIIIITTOOKOOJJJJHJJJJHHjK..",
    "KFFFFFFFFFFFHHHHFFFFFIIIITTTOOKJJJJJJJHJJHHjjK..",
    "KIFFFFFFFFFFFFHHHFFFIIIITTTOOOKJJJJOJJHJHHHjjK..",
    ".KIFFFFFFFFFFFHHHFIIIIITTTTOOKJJJOOJJJJHHHjjK...",
    ".KIIFFFFFFFFFFFHHHIIIITTTTOOOKJJJJJJJJHHHjjjK...",
    "..KIIIFFFFFFFFIIHIIIITTTTOOOKJJJJJJJJHHHjjjK....",
    "..KTIIIIIIIIIIIIIIITTTTTOOOOKJJJJJJHHHHjjjjK....",
    "...KTIIIIIIIIIIIITTTTTOOOOOKJJJJJHHHHHjjjjK.....",
    "....KTTIIIIIIIITTTTTTOOOOOKHJHHHHHHHjjjjjK......",
    ".....KTTTTTTTTTTTTTOOOOOOKHHHHHHHHjjjjjjK.......",
    "......KKTTTTTTTTOOOOOOOKKKjjjjjjjjjjjjjK........",
    "........KOOOOOOOOOOOOOK...KKKjjjjjjjKKK.........",
    ".........KKKKOOOOOKKKK.......KKKKKKK............",
    ".............KKKKK.............................."
  ] };
  const rim = { x: 2, y: 19, rows: [
    "C...........................................C",
    "X...........................................X",
    "X...........................................X",
    "QC.........................................CQ",
    "QXC.......................................CXQ",
    ".XXCC...................................CCXX.",
    ".QXXXCWW..............................CCXXXQ.",
    ".QQXXXXCWWW........................CCCXXXXQQ.",
    "..QQQXXXXXCWWWWW..............nnnnCXXXXXQQQ..",
    "...QQQQXXXXXXXXCWWWWWCCCCCnnnnXXXXXXXXQQQQ...",
    ".....QQQQQXXXXXXXXXXXXXXXXXXXXXXXXXQQQQQ.....",
    ".......QQQQQQQQXXXXXXXXXXXXXXXQQQQQQQQ.......",
    ".........WQQQQQQQQQQQQQQQQQQQQQQQQQ..........",
    "..........W...WWWQQQQQQQQQQQQQ...............",
    "..........W.........................C........",
    "...........W.......................C.........",
    "............W......................C.X.......",
    ".............W....................C.X........",
    ".............W..................CC.X.........",
    "..............WW..............CC..X..........",
    "................WW..........CC...X..........."
  ] };
  const cherry = { x: 16, y: -11, rows: [
    "...............K..",
    ".............KKNK.",
    "...........KKNNNNK",
    "..........KNNNNNK.",
    ".........KNNNNNK..",
    ".........KNNNKK...",
    "........KNNNK.....",
    "........KNNNK.....",
    "....KKKKNNNK......",
    "...KPPPPPRRK......",
    "..KPPPPPPRMRK.....",
    ".KPPPPPPMMRREK....",
    "KRPPWWWPPRRREMK...",
    "KPPPWWWPPRRREEK...",
    "KPPPPPPPRRRREEK...",
    "KRPPPPPRRRREEMK...",
    "KRRRRRRRRREEEMK...",
    "KRRRRRRRREEEMMK...",
    "KERRRRRREEEMMMK...",
    ".KEEEEEEEEMMMK....",
    "..KEEEEEMMMMK.....",
    "...KMMMMMMMK......",
    "....KKKKKKK......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 20, 1, 1);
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
    const sink=Math.round(1.5-Math.cos(t*Math.PI/24)*1.5);
    paint(glass);
    each(ice,(x,y,c)=>{ if(y+sink<=29) dot(x,y+sink,c); });
    turn(cherry,23,8,0.22*Math.sin(t*Math.PI/12)*180/Math.PI,0,sink,true);
    paint(rim);
    return canvas;
  };
})();
return sundae_iso;
},
function(){
const tractor_iso = (() => {
  // 畑のトラクター　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    l: "#cef58a", J: "#a84d2f", n: "#bcf4ff"
  };
  const chassis = { x: -1, y: -4, rows: [
    "................KK.................................................",
    "..............KKUUKK...............................................",
    "............KKUUULLUKK.............................................",
    "..........KKUUULLUULLUKK...........................................",
    "........KKUUULLUUUUUULLUKK.........................................",
    "......KKUUULLUUUUUUUUUULLUKK.......................................",
    "....KKUUULLUUUUUUUUUUUUUULLUKK.....................................",
    "..KKUUULLUUUUUUUUUUUUUUUUUULLUKK...................................",
    ".KLUUUUUUUUUUUUUUUUUUUUUUUUUULLUKK.................................",
    ".KNLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK...............................",
    ".KNNLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK.............................",
    ".KVNVVLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK...........................",
    ".KVVVNVVLLLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUKK.........................",
    "..KVVVVNVVLLLUUUUUUUUUUUUUUUUUUUUUUUUUULLLK........................",
    "...KKVVVVNVVLLLUUUUUUUUUUUUUUUUUUUUUULLVVUK........................",
    "....KUVVVVVNVVLLLUUUUUUUUUUUUUUUUUULLVVUUUK........................",
    "....KUVnWVVVVNVVLLLUUUUUUUUUUUUUULLVVUUUVVK........................",
    "....KUVnWWWVVVVNVVLLLUUUUUUUUUULLVVUUUVVVVK........................",
    "....KUVnWWWWWVVVVNVVLLLUUUUUULLVVUUUVVVVKK.........................",
    "....KUVnWWWWWnnVVVVNVVLLLUULLVVUUUVVVVVK...........................",
    "....KUVnWWWnnLnnnVVVVNVVLLLVVUUUVVVVnVVK...........................",
    "....KUVnWnnLLLLLnnnVVVVNVVVUUUVVVVnnnVVK...........................",
    "....KUVnnLLLLLLLLLnnnVVVVNUUVVVVnnnnnVVKK..........................",
    "....KUVLLLLLLLLLLLLLnVVVVVVVVVWnnnnnnVVUUKK........................",
    "...KKLLLLLLLLLLLLLLLLLVUUVVVWWnnnnnnnUUUUUUKK......................",
    ".KKLLLLLLLLLLLLLLLLLLLLLUnVWWnnnnnnUUUUUUUUUUKK....................",
    "KlLLLLLLLLLLLLLLLLLLLLLLLLVWWnnnnUUUUUUUUUUUUUUKK..................",
    "KNllLLLLLLLLLLLLLLLLLLLLLLLLnnnUUUUUUUUUUUUUUUUUUKK................",
    "KNNNllLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUKK..............",
    "KVNNNNllLLLLLLLLLLLLLLLLLLLLLLLLUUUUUUUUUUUUUUUUUUUUUKK............",
    "KVVVNNNNllLLLLLLLLLLLLLLLLLLLLLLLlUUUUUUUUUUUUUUUUUUUUUKK..........",
    ".KVVVVNNNNllLLLLLLLLLLLLLLLLLLLllUUUUUUUUUUUUUUUUUUUUUUUUKK........",
    "..KKVVVVNNNNllLLLLLLLLLLLLLLLllUUUUUUUUUUUUUUUUUUUUUUUUUUKKKKK.....",
    "...KNUVVVVNNNNllLLLLLLLLLLLllUUUUVUUUUUUUUUUUUUUUUUUUUUUKYYYGGK....",
    "...KNVUUVVVVNNNNllLLLLLLLllUUUUVVVUUUUUUUUUUUUUUUUUUUUUKGWWYYGOK...",
    "..KKNVVVUUVVVVNNNNllLLLllUUUUVVVVUUUUUUUUUUUUUUUUUUUUUUKYWWYGGOK...",
    ".KSBNNVVVVUUVVVVNNNNlllUUUUVVVVNNLLUUUUUUUUUUUUUUUUUUUUKGYYGGOOK...",
    ".KDSNNNNVVVVUUVVVVNNNLUUUVVVVNLLNNNLLUUUUUUUUUKKKKKUUUUKGGGGGOHK...",
    ".KDDNNNNNNVVVVUUVVVVNLUVVVVNNNNNLLNNNLLUUUUUUKYYYGGKUULKOOOOOHHK...",
    ".KDDVVNNNNNNVVVVUUVVVVVVVNNNNNNNNNLLNNNLLUUUKGWWYYGOKNNDKHOHHHKK...",
    ".KDDVVVVNNNNNNVVVVUUVVVNNNNNNNNNNNNNLLNNNLLUKYWWYGGOKDDDSKKKKKUK...",
    ".KqDDDVVVVNNNNNNVVVVUUUNNNNNNNNNNNNNNNLLNNNLKGYYGGOOKSDDSDDSDDUK...",
    ".KqqqDDDVVVVNNNNNNVVVVUNNNNNNNNNNNNNNNNNLLNNKGGGGGOHKSDDSDDSDDUK...",
    "..KqqqqDDDVVVVNNNNNNVVVNNNNNNNNNNNNNNNNNNNLLKOOOOOHHKSDDSDDSDDUK...",
    "...KKqqqqDDDVVVVNNNNNNVNNNNNNNNNNNNNNNNNNNNNNKHOHHHKDSDDSDDSDDUK...",
    ".....KKqqqqDDDVVVVNNNNNVVNNNNNNNNNNNNNNNNNNNNNKKKKKDDSDDSDDKKKUK...",
    ".......KKqqqqDDDVVVVNNNVVVVNNNNNNNNNNNNNNNNNNNDSDDSDDSDDSKKAAAKK...",
    ".........KKqqqqDDDVVVVNNNVVVVNNNNNNNNNNNNNNNNNDSDDSDDSDKKAAAAAAAKK.",
    "...........KKqqqqDDDVVVVNNNVVVVNNNNNNNNNNNNNNNDSDDSDDKKAAAAAAAAACCK",
    ".............KKqqqqDDDVVVVNNNVVVVNNNNNNNNNNNNNDSDDSKKAAAAAAAAACCSSK",
    "...............KKqqqqDDDVVVVNNNVVVVNNNNNNNNNNNDSDKKAAAAAAAAACCSSDDK",
    ".................KKqqqqDDDVVVVNNNVVVVNNNNNNNNNDKKAAAAAAAAACCSSDDDDK",
    "...................KKqqqqDDDVVVVNUUVVVVNNNNNNKKAAAAAAAAACCSSDDDDKKK",
    ".....................KKqqqqDDDVVVVVVVVVVVNNNKCCAAAAAAACCSSDDDDKKBBK",
    ".......................KKqqqqDDDVVVDDSSVVVVNKBBCCAAACCSSDDDDKKBBBBK",
    ".........................KKqqqqDDDDDDDDSSVVVKDDBBCCCSSDDDDKKBBBBBBK",
    "...........................KKqqqqDDDDDDDDSSVKDDDDBASDDDDKKBBBBBBqqK",
    ".............................KKqqqqDDDDDDDDSSKKDDDDDDDKKBBBBBBqqqqK",
    "...............................KKqqqqDDDDDDDDSSKKDDDKKBBBBBBqqqqKK.",
    ".................................KKqqqqDDDDDDDDSSKKKBBBBBBqqqqKK...",
    "...................................KKqqqqDDDDDDDBBBBBBBBqqqqKK.....",
    ".....................................KKqqqqDDDDDBBBBBBqqqqKK.......",
    ".......................................KKqqqqDDDBBBBqqqqKK.........",
    ".........................................KKqqqqDBBqqqqKK...........",
    "...........................................KKqqqqqqqKK.............",
    ".............................................KKqqqKK...............",
    "...............................................KKK................."
  ] };
  const pipe = { x: 40, y: 7, rows: [
    "...KKKKK...",
    ".KKWSSSWKK.",
    "KWSDDDDDSWK",
    "KSDDDDDDDSK",
    "KSSDDDDDSSK",
    "KBSSSSSSBDK",
    "KBSSSSSBBDK",
    "KBBSSSSBDDK",
    "KBBBBBBBDDK",
    ".KKBBBBBKK.",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KAAASBK..",
    "..KSSSBDK..",
    "..KSSSBDK..",
    "...KKKKK..."
  ] };
  const steering = { x: 22, y: 16, rows: [
    "......KKKKKKK..",
    "....KKDDBBDDDK.",
    "...KDDBBDnnDDDK",
    "..KDBBnnnnnDDK.",
    ".KBBDnnnnnDDDK.",
    ".KDDnnnnnDDDK..",
    "KDDDnnDDDDDK...",
    ".KDDDDDDDJHK...",
    "..KKKKKHHJHK...",
    ".......KHJHK...",
    ".......KHHJHK..",
    ".......KHHJHK..",
    "........KHHHK..",
    "........KHHHK..",
    ".........KKK..."
  ] };
  const rear = { x: -15, y: -15, rows: [
    "..............KKK..............",
    "...........KKKDDDKKK...........",
    ".......KKKKqqqDDDDDqKKKK.......",
    "......KDDDDDDqDDDDDqqDDDK......",
    "......KDDDDDDqqDDDDqqDDDDK.....",
    ".....KqDDDDDDqBBBqqqqDDDDK.....",
    "....KDDDqqqBBBBBBBBBqqDDDqKK...",
    "...KDDDDqBBBDDDDDDDBBBDDDDDDK..",
    "..KDDDDDBBDDOOOOOOODDBBqqDDDK..",
    "..KDDDDBBDDOOGGGGGOODDBBqDDDK..",
    "..KDDDqBDDOGGGGHGGGGODDBqDDDK..",
    ".KqqqqBBDOGGGGHHHGGGGODBBDDDqK.",
    ".KDDDqBDOOGGGGGHGGGGGOODBDDDqK.",
    ".KDDDqBDOGGGGGYYGGGGGGODBqqqqK.",
    "KDDDDBBDOGGHGYYYGOGHGGODBDqDDDK",
    "KDDDDBBDOGHHHYYGGOHHHGODDDqDDDK",
    "KDDDqBBDOGGHGGGGOHGHGGODDDDDDDK",
    ".KqqqqBDOGGGGGOOHGGGGGODDqDDDDK",
    ".KqDDDBDOOGGGGGHGGGGGOODDqDDDK.",
    ".KqDDDBBDOGGGGHHHGGGGODDDqqqqK.",
    "..KDDDqBDDOGGGGHGGGGODDDqDDDK..",
    "..KDDDqBBDDOOGGGGGOODDDDDDDDK..",
    "..KDDDqqBBDDOOOOOOODDDDDDDDDK..",
    "...KqqDDDDDBDDDDDDDDDDqDDDDK...",
    "....KqDDDDqDDDDDDDDDqqqDDDK....",
    ".....KDDDDDqqqDDDqDDDDDDqK.....",
    "......KDDDDqDDDqqqDDDDDDK......",
    ".......KDDDqDDDDDqDDDDDDK......",
    "........KKKqDDDDDqqqKKKK.......",
    "...........KKDDDDKKK...........",
    ".............KKKK.............."
  ] };
  const front = { x: -10, y: -10, rows: [
    "..........K..........",
    "......KKKKDKKKK......",
    ".....KDDDDDDqqDK.....",
    "....KDDDDDDDDDDDK....",
    "...KqqDDDBBBqDDDqK...",
    "..KDDDqBDDDDDBDDqDK..",
    ".KDDDDBDOOGOODBqDDDK.",
    ".KqDDBDOGGHGGODBDDDK.",
    ".KqDqDOGGGGGGGODDDDK.",
    ".KDDBDOGGYYGGGODDDDK.",
    "KDDDBDGHGYGOGHGDDDDDK",
    ".KDDBDOGGOOHGGODDDDK.",
    ".KDDDDOGGGGGGGODqDqK.",
    ".KDDDBDOGGHGGODDDDqK.",
    ".KDDDqBDOOGOODDDDDDK.",
    "..KDqDDDDDDDDDqDDDK..",
    "...KqDDDqDDDDDDqqK...",
    "....KDDDDDDDDDDDK....",
    ".....KDqqDDDDDDK.....",
    "......KKKKDKKKK......",
    "..........K.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const y=Math.round(Math.sin(a*3));
    paint(chassis,0,y);
    turn(steering,32,27,0.18*Math.sin(a*2)*180/Math.PI,0,y,true);
    turn(pipe,45,26,0.12*Math.sin(a*6)*180/Math.PI,0,y,true);
    turn(rear,0,0,t*20,13,38,true);
    turn(front,0,0,t*30,44,52,true);
    return canvas;
  };
})();
return tractor_iso;
},
function(){
const hatching_iso = (() => {
  // 割れる化石卵　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", q: "#363047", N: "#237942",
    U: "#4db349", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const whole = { x: 1, y: -2, rows: [
    "...................KKKKKKK...................",
    "................KKKGGGGTTTKKK................",
    "...............KGGGGGGGGGGTTOK...............",
    ".............KKGGGGGGGGGGGGTTOKK.............",
    "............KGGGGGIGGGGGGGGGTTOOK............",
    "...........KGGGIIJJJJJGGGGGGGTTOOK...........",
    "..........KGGIIIOOOOOOOGGGGGGGTTOOK..........",
    ".........KGGIIIIIOOOOOIIGGGGGGTTOOOK.........",
    "........KGGIIIIIFIIIIIIIIGGGJJJTTOOOK........",
    ".......KGGJIIIFFFIIIIIIIIGGOJJJJTOOOOK.......",
    ".......KGJJJIFFFFIIIIIIIIIGOOOOOTTOOOK.......",
    "......KGGJJJFFFFIIIIIIIIIIGOOOOOTTOOOOK......",
    ".....KGGIJJFFFFFIIIIIIIIIIGGOOOGTTTOOOJK.....",
    ".....KGIIOOFFFFIIIIIIIIIIIGGGGGGGTTOOOOK.....",
    "....KGGIIOFFFFIIIIIIIIIIIIGGGGGGGTTOOOOJK....",
    "....KGGIIIFFFOIIIIIIIIIIIIGGGGGGGTTOOOOJK....",
    "...KGGIIIIFOOOIIJJJIIIIIIIGGGGGGGTTOOOOOJK...",
    "...KGGIIIIFFOIIJJJJJIIIIIIGGGGGGGTTTOOOOJK...",
    "..KGGGIIIIFFIIIOOOOOIIIIIIGGGGGGGTTTOOOOJJK..",
    "..KGGIIIIIIIIIIOOOOOIIIIIIGGGGGGGTOJJOOOOJK..",
    "..KGGIIIIIIIIIIIOOOIIIIIIIJJJJGGGTOOOOOOOJK..",
    ".KTGGIJJOIIIIIIIIIIIIIIIIJJJJJGGGTOOOOOOOJHK.",
    ".KGGGIOOOIIIIIIIIIIIIIIIOOOJJJJGGTTTOOOOOJJK.",
    ".KGGGIOOOIIIIIIIIIIIIIIIOOOOOOOGGTTOOOOOOJJK.",
    ".KGGGIIIIIIIIIIIIIIIIIIIOOOOOOOGTTTOOOOOOJJK.",
    "KTGGGGIIIIIIIIIIIIIIIIIGGOOOOOGGTTTOOOOOOJJHK",
    "KTGGGGIIIIIIIIIIIIIIIIIGGOOOOGGGTTTOOOOOOJJHK",
    "KTGGGGIIIIIIIIIIIIIIIIGGGGGGGGGTTTTOOOOOOJJHK",
    "KTGGGGGIIIIIIIIIIIIIIGGGGGGGGGGTTTOOOOOOOJJHK",
    "KTGGGGGGIIIIIIIIIIJJJJJGGGGGGGTTTTOOOOOOOJJHK",
    "KTGGGGGGGIIIIIIIIJJJJJJJGGGGGGTTTOOOOOOOJJJHK",
    "KTGGGGGGGGGGGGGGJJJJJJJJJGGGGTTTTOOOOOOOJJJHK",
    "KTTGGGGGGGGGGGGGJOOOOOOOOGGGGTTTOOOOOOOJJJJHK",
    "KOTGGGGGGGGGGGGGOOOOOOOOOGGGTTTTOOOOOOJJJJJHK",
    "KOTGGGGGGGGGGGGGOOOOOOOOOGGTTTTOOOOOOOOJJJHHK",
    "KOTTGGGGGJJJJJGGOOOOOOOOOGTTTTOOOOOOOOOOJJHHK",
    "KOOTTGGGGJJJOOGGGOOOOOOOGTTTTTOOOOOOOOOOJJHHK",
    ".KOTTTGGGOOOOOGGGGOOOOOTTTTTTOOOOOOOOOOJJHHK.",
    ".KOOTTTGGOOOOOGGGGGGGTTTTTTOOOOOOOOOOOJJJHHK.",
    ".KOOTTTTTOOOOOGGGGGTTTTTTTOOOOOOOOOOOJJJJHHK.",
    ".KOOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJJHHHK.",
    "..KOOOOTTTTTTTTTTTTTTTTOOOOOOOOOOOOJJJJJHHK..",
    "..KOOOOOOTTTTTTTTTTTTOOOOOOOOOOOOOJJJJJHHHK..",
    "...KOOOOOOOOTTTTTOOOOOOOOOOJJJOOOOJJJJHHHK...",
    "...KJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHK...",
    "....KOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHK....",
    ".....KOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHK.....",
    "......KOOOOOOOOJJJJOOOOOOOOOJJJJJJHHHHK......",
    ".......KJOOOOOOOOOOOOOOOOOJJJJJJJHHHHK.......",
    "........KJJOOOOOOOOOOOOOJJJJJJJJHHHHK........",
    ".........KJJJJJJJJJJJJJJJJJJJJHHHHHK.........",
    "..........KKJJJJJJJJJJJJJJJJHHHHHKK..........",
    "............KKHJJJJJJJJJJHHHHHHKK............",
    "..............KKKHHHHHHHHHHHKKK..............",
    ".................KKKKKKKKKKK................."
  ] };
  const lid = { x: 2, y: -2, rows: [
    "..................KKKKKKK..................",
    "...............KKKGGGGTTTKKK...............",
    "..............KGGGGGGGGGGTTOK..............",
    "............KKGGGGGGGGGGGGTTOKK............",
    "...........KGGGGGIGGGGGGGGGTTOOK...........",
    "..........KGGGIIJJJJJGGGGGGGTTOOK..........",
    ".........KGGIIIOOOOOOOGGGGGGGTTOOK.........",
    "........KGGIIIIIOOOOOIIGGGGGGTTOOOK........",
    ".......KGGIIIIIFIIIIIIIIGGGJJJTTOOOK.......",
    "......KGGJIIIFFFIIIIIIIIGGOJJJJTOOOOK......",
    "......KGJJJIFFFFIIIIIIIIIGOOOOOTTOOOK......",
    ".....KGGJJJFFFFIIIIIIIIIIGOOOOOTTOOOOK.....",
    "....KGGIJJFFFFFIIIIIIIIIIGGOOOGTTTOOOJK....",
    "....KGIIOOFFFFIIIIIIIIIIIGGGGGGGTTOOOOK....",
    "...KGGIIOFFFFIIIIIIIIIIIIGGGGGGGTTOOOOJK...",
    "...KGGIIIFFFOIIIIIIIIIIIIGGGGGGGTTOOOOJK...",
    "..KGGIIIIFOOOIIJJJIIIIIIIGGGGGGGTTOOOOOJK..",
    "..KGGIIIIFFOIIJJJJJIIIIIIGGGGGGGTTTOOOOJK..",
    ".KGGGIIIIFFIIIOOOOOIIIIIIGGGGGGGTTTOOOOJJK.",
    ".KGGIIIIIIIIIIOOOOOIIIIIIGGGGGGGTOJJOOOOJK.",
    ".KGGIIIIIIIIIIIOOOIIIIIIIJJJJGGGTOOOOOOOJK.",
    "KHGGIJJOIIIIIIIIIIIIIIIIJJJJJGGGTOOOOOOOHHK",
    ".KHGIOOOIIIIIIIIIIIIIIIOOOJJJJGGTTTOOOOHKHK",
    "..KHIOOOIIIIIIHIIIIIIIIOOOOHOOGGTTOOOOHK.K.",
    "...KHIIIIIIIIHKHIIIIIIIOOOHKHOGTTTOOOHK....",
    "....KHIIIIIIHK.KHIIIIIGGOHK.KHGTTTOOHK.....",
    ".....KHIIIIHK...KHIIIIGGHK...KHTTTOHK......",
    "......KHHIHK.....KHIIGGHK.....KHTTOK.......",
    ".......KKHK.......KHGGHK.......KHOOK.......",
    ".........K.........KHHK.........KHHK.......",
    "....................KK...........KK........"
  ] };
  const base = { x: 1, y: 19, rows: [
    "..K......................................K...",
    ".KIK....................................KIK..",
    ".KGIK..........K............K..........KIJIK.",
    ".KGGIK........KIK..........KIK........KIOJJK.",
    "KTGGGIK......KIIIK........KIOIK......KIOOJJHK",
    "KTGGGGIK....KIIIIIK......KIOOGIK....KIOOOJJHK",
    "KTGGGGIIKK.KIIIIIIIK....KIGGGGGIK..KIOOOOJJHK",
    "KTGGGGGIIIKIIIIIIIIIK..KIGGGGGGTIK.KOOOOOJJHK",
    "KTGGGGGGIIIIIIIIIIJJIKKIGGGGGGTTTIKKOOOOOJJHK",
    "KTGGGGGGGIIIIIIIIJJJJIIJGGGGGGTTTOIIOOOOJJJHK",
    "KTGGGGGGGGGGGGGGJJJJJJJJJGGGGTTTTOOOOOOOJJJHK",
    "KTTGGGGGGGGGGGGGJOOOOOOOOGGGGTTTOOOOOOOJJJJHK",
    "KOTGGGGGGGGGGGGGOOOOOOOOOGGGTTTTOOOOOOJJJJJHK",
    "KOTGGGGGGGGGGGGGOOOOOOOOOGGTTTTOOOOOOOOJJJHHK",
    "KOTTGGGGGJJJJJGGOOOOOOOOOGTTTTOOOOOOOOOOJJHHK",
    "KOOTTGGGGJJJOOGGGOOOOOOOGTTTTTOOOOOOOOOOJJHHK",
    ".KOTTTGGGOOOOOGGGGOOOOOTTTTTTOOOOOOOOOOJJHHK.",
    ".KOOTTTGGOOOOOGGGGGGGTTTTTTOOOOOOOOOOOJJJHHK.",
    ".KOOTTTTTOOOOOGGGGGTTTTTTTOOOOOOOOOOOJJJJHHK.",
    ".KOOOOTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOJJJJHHHK.",
    "..KOOOOTTTTTTTTTTTTTTTTOOOOOOOOOOOOJJJJJHHK..",
    "..KOOOOOOTTTTTTTTTTTTOOOOOOOOOOOOOJJJJJHHHK..",
    "...KOOOOOOOOTTTTTOOOOOOOOOOJJJOOOOJJJJHHHK...",
    "...KJOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJHHHHK...",
    "....KOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHK....",
    ".....KOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJHHHK.....",
    "......KOOOOOOOOJJJJOOOOOOOOOJJJJJJHHHHK......",
    ".......KJOOOOOOOOOOOOOOOOOJJJJJJJHHHHK.......",
    "........KJJOOOOOOOOOOOOOJJJJJJJJHHHHK........",
    ".........KJJJJJJJJJJJJJJJJJJJJHHHHHK.........",
    "..........KKJJJJJJJJJJJJJJJJHHHHHKK..........",
    "............KKHJJJJJJJJJJHHHHHHKK............",
    "..............KKKHHHHHHHHHHHKKK..............",
    ".................KKKKKKKKKKK................."
  ] };
  const eyes = { x: 4, y: 10, rows: [
    ".............KKKKKKKKKKKKK.............",
    "..........KKKDDDDDDDDDDDDDKKK..........",
    "........KKDDDDDDDDDDDDDDDDDDDKK........",
    "......KKDDDDDDDDDDDDDDDDDDDDDDDKK......",
    ".....KDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "....KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KDDDDDDDDDDFFFUFDDDDDDDDFFFUFDDDK...",
    "..KDDDDDDDDDDFFUUKKKDDDDDDFFUUKKKDDqK..",
    ".KDDDDDDDDDDFFUUUKKKNDDDDDFUUUKKKNDqqK.",
    ".KDDDDDDDDDFFUUUKWWKKNDDDFFUUKWWKKDqqK.",
    "KDDDDDDDDDDFFUUUKWWKKNDDDFFUUKWWKKDqqqK",
    "KDDDDDDDDDDFFUUUKKKKKNDDDFFUUKKKKKDqqqK",
    "KDDDDDDDDDDFFNUUKKKWKNDDDFFNUKKKWKDqqqK",
    "KDDDDDDDDDDFFNNNKKKKKNDDDFFNNKKKKKqqqqK",
    "KDDDDDDDDDDDFFNNNKKKNDDDDDFNNNKKKNqqqqK",
    "KDDDDDDDDDDDDFFNNKKKDDDDDDFFNNKKKqqqqqK",
    "KDDDDDDDDDDDDDFFFNFDDDDDDDDFFFNFqqqqqqK",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqK.",
    ".KDDDDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqqK.",
    "..KDDDDDDDDDDDDDDDDDDDDDDDDqqqqqqqqqK..",
    "...KDDDDDDDDDDDDDDDDDDDDDqqqqqqqqqqK...",
    "....KqDDDDDDDDDDDDDDDDqqqqqqqqqqqqK....",
    ".....KqqqDDDDDDDDDqqqqqqqqqqqqqqqK.....",
    "......KKqqqqqqqqqqqqqqqqqqqqqqqKK......",
    "........KKqqqqqqqqqqqqqqqqqqqKK........",
    "..........KKKqqqqqqqqqqqqqKKK..........",
    ".............KKKKKKKKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 21, 1, 1);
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
    const t = frame % 64;
    const stage=(t+32)%64;
    const gap=Math.round(11*Math.max(0,Math.min(1,(stage-19)/6,(51-stage)/7)));
    if(stage<20 || stage>51){
      const sway=stage>=4 && stage<17 ? 0.085*Math.sin(stage*Math.PI/3):0;
      turn(whole,23,44,sway*180/Math.PI,0,0,true);
      if(stage>12){
        for(let x=7;x<Math.min(40,7+(stage-12)*5);x++){
          const y=24+Math.round(0.85*(Math.abs((x+3)%13-6)-3))+(x<11||x>36?-1:1);
          dot(x,y,"K");
          if(x===11 || x===37) dot(x,y+(x===11?-1:1),"K");
        }
      }
    } else {
      paint(eyes,0,6-Math.round(gap*0.75));
      paint(base);
      turn(lid,23,23,gap*0.009*180/Math.PI,0,-gap,true);
    }
    return canvas;
  };
})();
return hatching_iso;
},
function(){
const oilcan_iso = (() => {
  // 機械油差し　44コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const pump = { x: -1, y: -3, rows: [
    ".................KKK.........",
    "...............KKYYYKK.......",
    ".............KKYYYYYYYKK.....",
    "...........KKYYYYYIYYYYYKK...",
    ".........KKYYYYYIIYIIYYYYYKK.",
    ".......KKYYYYYIIYYYYYIIYYYYYK",
    ".....KKYYYYYIIYYYYYYYYYIIYGGK",
    "...KKYYYYYIIYYYYYYYYYYYYGGGGK",
    ".KKYYYYYIIYYYYYYYYYYYYGGGGGGK",
    "KYYYYYIIYYYYYYYYYYYYGGGGGGHHK",
    "KOOYIIYYYYYYYYYYYYGGGGGGHHHHK",
    "KOOOOYYYYYYYYYYYGGGGGGHHHOKK.",
    "KOOOOOOYYYYYYYGGGGGGHHHOOK...",
    "KHHOOOOOOYYYGGGGGGHHHOOKK....",
    "KHHHHOOOOOYGGGGGHHHOOKK......",
    ".KKHHHHOOOYGGGHHHOOKK........",
    "...KKHHHHOYGHHHHYGOK.........",
    ".....KKHHHHHHHYYYGOK.........",
    ".......KKHHHYFYYYGOK.........",
    ".........KKKYFYYYGOK.........",
    "...........KYFYYYGOK.........",
    "...........KYFYYYGOK.........",
    "...........KYFYYYGOK.........",
    "...........KYFYYYGOK.........",
    "...........KYFYYYGOK.........",
    "...........KGYYYYGHK.........",
    "...........KGGGGGOHK.........",
    "............KGGGGOK..........",
    ".............KKKKK..........."
  ] };
  const body = { x: -3, y: 7, rows: [
    "....................................................KKKKKKKK........",
    "..................................................KKBBBBBBBBKK......",
    "................................................KKWWWWWWWAAABBK.....",
    "..............................................KKWWWWWWWWWWWAABDK....",
    "............................................KKWWWWWWWWWWWWWWAAAK....",
    "...........................................KWWWWWWWWAAADWWWWWWAAK...",
    "..........................................KWWWWWWWAAAAADDWWWWWWDAK..",
    ".........................................KWWWWWWAAAABBCBDDWWWDDDDDK.",
    ".......................................KKWWWWWAAAABBCCDDDDDAWDDDDDDK",
    "......................................KDWWWWWAAABBCCDDKKKKDDDDDDDDDK",
    ".....................................KDWWWWWAABBCCDDKK....KDDDDDDDDK",
    "....................................KDWWWWWAABCCDDKK.......KKDDDDDK.",
    "...................................KDAWWWWAABCDDKK...........KDDDK..",
    "...........KKKKKKKKKKKKKKKKK......KDAAWWWAABCDDK..............KKK...",
    "........KKKPPPPPPPPPPPRRRRRRKKK..KDAWAAWAACCDDK.....................",
    "......KKPPPPPPPPPPPPPPPPPRRRRRRKKKAWWDWAACBDDDK.....................",
    "....KKPPPPPPPPPPPPPPPPPPPPPRRRRRKDAWWWDDCDDDDK......................",
    "...KPPPPPPPPPPPPPPPPPPPPPPPPPRRKDAWWWADCDDDDK.......................",
    "..KPPPPPPPPPPPPPPPPPPPPPPPPPPPKDAWWWASSBBDDK........................",
    ".KPPPPPPPPPPPPPPPPPPPPPPPPPPPKDAWWWASSBBDDK.........................",
    ".KPPPPPPPPPPFFFFPPPPPPPPPPPKKPPRRRPPSBBDDK..........................",
    ".KPPPPPPPFFFFFFFFPPPPPPPPPKPRRRRRRRRRPDDDK..........................",
    "KPPPPPPFFFFFFFFFPPPPPPPPPKPRRRRRRRRRRRPDKPK.........................",
    "KEPPPPFFFFFFFFFPPPPPPPPPPKRRRRRRRRRRRRRKEEK.........................",
    "KERPPFFFFFFFFFPPPPPPPPPPPKRRRRRRRRRRRRRKEEK.........................",
    "KERRFFFFFFFFPPPPPPPPPPPPPKRRRRRRRRRRRRMKEEK.........................",
    "KRERRFFFFPPPPPPPPPPPPPPPPKRPPRRRRRRRREMKERK.........................",
    "KRERRRRRPPPPPPPPPPPPPPPPPKERRPPRRRRRREMKEMK.........................",
    "KRRERRRRRRRPPPPPPPPPPPRRRKERRRRRRRRREMMKRMK.........................",
    "KRRREERRRRRRRRRRRRRRRRRRRRKRRRRRRREEEMKMMMK.........................",
    "KERRRRERRRRRRRRRRRRRRRRRRRRKKRRRRREEKKEMMMK.........................",
    "KERPRRRREERRRRRRRRRRRRRRRRRRRKKKKKKKEEEMMMK.........................",
    "KGEEPPRRRRREERRRRRRRRRRRRRRREEEERRREEEEMMHK.........................",
    "KGEERRPPRRRRRRREEEEEEEEEEEEERRRRRRREEEMMMHK.........................",
    "KOGGRRRRPPPPPRRRRRRRRRRRRRRRRRRRRRREMMMOHHK.........................",
    "KOOGYYRRRRRRRRRRRRRRRRRRRRRRRRRRREMMMMOOHHK.........................",
    "KROOYGYYRRRRRRRRRRRRRRRRRRRRREEEEEMMOOOHHMK.........................",
    "KRROGYGGYYYYRRRRRRRRRRRRRRREEEEEEGGOOOHHMMK.........................",
    "KERRGGGYGGYYYYYYYRRRRRRRRRREEGGGGGGOHHHMMMK.........................",
    "KEERRGGGGGGGYYYYYYYYYYYYYYYYGGGGGOHHHHEMMMK.........................",
    ".KEERRRGGGGGGGGGGGGYYYYYYYYYOOOOOOHHEEEMMK..........................",
    "..KERRRRRRGGGGGGGGGGGGGGGGGOOOOOOREEEEMMK...........................",
    "...KRRRRRMMRRRRGGGGGGGGGGGGORRRRRREEMMMK............................",
    "....KRRRRRRMMMMRRRRRRRRRMMMMMMRRREMMMMK.............................",
    ".....KKRRRRRRRRMMMMMMMMMRRRRREEEEEMMKK..............................",
    ".......KKKRRRRRRRRRRRRRRRRREEEEEEKKK................................",
    "..........KKKKRRRRRRRRRRRRREEKKKK...................................",
    "..............KKKKKKKKKKKKKKK......................................."
  ] };
  const collar = { x: 4, y: 17, rows: [
    "......KKKKKKKKK......",
    "...KKKYYYYYYYYYKKK...",
    "..KYYGGGGGGGGGGGYYK..",
    ".KYYGGJJJJJJJJJGGYYK.",
    "KYYGGJJJJJJJJJJJGGYYK",
    "KGGGGJJJJJJJJJJJGGGGK",
    "KGGGGJJJJJJJJJJJGGGGK",
    "KOGYGGJJJJJJJJJGGGGHK",
    "KOGYGGGGGGGGGGGGGGOHK",
    "KOGYGGGGGGGGGGGOHOOHK",
    "KOGYGGGGGGGGGOOOHOOHK",
    "KOGYGGGGGGGGGOOOHOOHK",
    "KOOGGGGGGGGGGOOOHOHHK",
    ".KOOOOGGGGGGGOOOHHHK.",
    "..KOOOOOOOOOOOOOHHK..",
    "...KKKOOOOOOOOOKKK...",
    "......KKKKKKKKK......"
  ] };
  const drop = { x: -6, y: -1, rows: [
    "......H......",
    ".....HJH.....",
    "....HJGJH....",
    "....HGGGH....",
    "...HJGGGJH...",
    "...HGGFGGJH..",
    "..HJYFYYGJH..",
    ".HJYYFYYGGJH.",
    ".HJYFYYYGGJH.",
    "HJYYFYYYGGOJH",
    "HJGYFYYGGGOJH",
    ".HGYYYGGGOOJH",
    ".HJGGGGYOOJH.",
    ".HJOGGGOOOJH.",
    "..HJOOOOOJH..",
    "...HHJJJHH...",
    ".....HHH....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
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
    const t = frame % 44;
    const push=Math.min(1,Math.max(0,Math.min(t-3,25-t)/7));
    const down=Math.round(8*push);
    paint(body);
    paint(collar);
    each(pump,(x,y,c)=>{ if(y+down<=23) dot(x,y+down,c); });
    if(t>=6 && t<31){
      const h=Math.min(13,1+t-6);
      const dy=Math.round(Math.max(0,t-19)**2/5);
      for(let j=0;j<h;j++){
        const row=drop.rows[Math.floor(j*drop.rows.length/h)];
        for(let i=0;i<row.length;i++) if(row[i]!==".") dot(60+drop.x+i,18+j+dy,row[i]);
      }
    }
    return canvas;
  };
})();
return oilcan_iso;
},
function(){
const teleportpad_iso = (() => {
  // 帰還の魔法陣　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", d: "#64ceff", n: "#bcf4ff", f: "#49266a"
  };
  const sigil = { x: 0, y: 26, rows: [
    "...................fffffffffffffffff...................",
    "...............fffhhhhhhhhhhhhhhhhhhhfff...............",
    "............ffhhhhiiiifffffffffffiiiihhhhff............",
    ".........ffhhhiiffffff...........ffffffiihhhff.........",
    ".......ffhhiifff.......................fffiihhff.......",
    "......fhhiiff....gggggggiiiiiiiggggggg....ffiihhf......",
    "....ffhiiff....ggiigggghh.....hhgggghhgg....ffiihff....",
    "...fhhiff....ggigigiiiigggg.gggghhhhghgigg....ffihhf...",
    "..fhhiff...ggihhgigggggiiggghhhhggggghghhigg...ffihhf..",
    ".ffhiff..ggiih..gig..gggghhhgggggg..ghg..hiigg..ffihff.",
    ".fhiff..ggih....giggghhhhgggggiiiiggghg....higg..ffihf.",
    "fhhff...gih...gggghhhgggfffffffgggiighggg...hig...ffhhf",
    "fhiff..giigggghhhhggg.ffhhhhhhhff.ggghgiiggggiig..ffihf",
    "fhif...ggghhhhggggg..fhhhiiiiihhhf..ghgggiiiiggg...fihf",
    "fhif...ghhgggg...gig.fhhiiiiiiihhf..ghg..ggggiig...fihf",
    "fhif...ggghhhhggggig.fhhhiiiiihhhf..ghgggiiiiggg...fihf",
    "fhiff..giigggghhhhggg.ffhhhhhhhff.ggghgiiggggiig..ffihf",
    "fhhff...gih...gggghhhgggfffffffgggiighggg...hig...ffhhf",
    "ffhiff..ggih.....gggghhhhggggggiiiggghg....higg..ffihff",
    "fffhiff..ggiih...gig.gggghhhgggggg..ghg..hiigg..ffihfff",
    ".ffhhiff...ggihh.gigggggiggghhhhggggghghhigg...ffihhff.",
    ".fffhhiff....ggiigigiiiiggg.gggghhhhghgigg....ffihhfff.",
    "..fgffhiiff....gggiiggggh.....hhgggghhgg....ffiihffgf..",
    "...fggfhhiiff.....ggggggiiiiiiiggggggg....ffiihhfggf...",
    "....ffgffhhiifff.......................fffiihhffgff....",
    "......fggffhhhiiffffff...........ffffffiihhhffggf......",
    ".......ffgggffhhhhiiiifffffffffffiiiihhhhffgggff.......",
    ".........ffggggfffhhhhhhhhhhhhhhhhhhhfffggggff.........",
    "............ffgggggfffffffffffffffffgggggff............",
    "...............ffffgggggggggggggggggffff...............",
    "....................fffffffffffffff...................."
  ] };
  const rune = { x: -6, y: -8, rows: [
    "......f......",
    ".....fHf.....",
    "....fHYHf....",
    "....fYYGf....",
    "...fHYYGHf...",
    "..fHYWYGGHf..",
    ".fHYYWYYGGHf.",
    ".fHYWYYYGGHf.",
    "fHYYYYYYGOOHf",
    ".fHGGYYOOOHf.",
    "..fHGGGOOHf..",
    "...fHGGOOHf..",
    "...fHHOOHf...",
    "....fHOHf....",
    ".....fHf.....",
    "......f......"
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
    const t = frame % 48;
    const phase=t*Math.PI/24;
    paint(sigil);
    for(let i=0;i<6;i++){
      const a=phase+i*Math.PI/3;
      paint(rune,27+Math.round(26*Math.cos(a)),39+Math.round(13*Math.sin(a)));
    }
    for(let i=0;i<3;i++){
      const x=17+10*i, k=(t+16-4*i)%48;
      const h=Math.floor(Math.max(0,Math.sin(k*Math.PI/32))*(i===1?38:28));
      const base=40+(i===0?2:i===2?-2:0);
      for(let y=0;y<h;y++){
        const w=Math.min(3,Math.ceil((h-y)/3));
        for(let j=-w;j<=w;j++) dot(x+j,base-y,Math.abs(j)===w?"c":j===0&&y<h-8?"W":j<=0?"n":"d");
      }
      if(h){
        star(x,base-h,3,"n");
        line("n",x-2,base,x+2,base);
      }
    }
    return canvas;
  };
})();
return teleportpad_iso;
},
function(){
const attachment_iso = (() => {
  // 添付する　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 95;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };
  const sheet = { x: -4, y: -6, rows: [
    "...............................KKK...............",
    ".............................KKbbbKK.............",
    "...........................KKbbbbbbbKK...........",
    ".........................KKbbbbbbbbbbbKK.........",
    ".......................KKbbbbbbbdbWWbbbbKK.......",
    ".....................KKbbbbbbbdddbWWWWbbbbKK.....",
    "...................KKbbbbbbbdddddbWWWWWWbbbbKK...",
    ".................KKbbbbbbbdddddWWbWWWWWWWWbbbbKK.",
    "...............KKbbbbbbbdddddWWnnbWWWWWWWWCCbbbbK",
    ".............KKbbbbbbbdddddWWnnnnbWWWWWWCCCCCCbbK",
    "...........KKbbbbbbbdddddWWnnnnnnbWWWWWCCCCCbbdbK",
    ".........KKbbbbbbbdddddWWnnnnnnnnbWWWCCCCWddnddbK",
    ".......KKbbbbbbbdddddWWnnnnnnnnnnbWCCCCWddnnnddbK",
    ".....KKbbbbbbbdddddWWnnnnnnnnnnnnbCCWWddnnnnnddbK",
    "...KKbbbbbbbdddddWWnnnnnnnnnnnnnnbWWddnnnnnnnddbK",
    ".KKbbbbbbbdddddWWnnnnnnnnnnnnnnnnbddnnnnnnnnnddbK",
    "KbbbbbbbdddddWWnnnnnnnnccnnnnnnnnbnnnnnnnnnnnddbK",
    "KbbbbbdddddWWnnnnnnnncccccnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddddWWnnnnnnnnccccccnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWWnnnnnnnnccccccnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnccccccnnnnnnccnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnccccccnnnnnncccccnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnccccccnnnnnnccccccnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnncccccnnnnnnccccccnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnccnnnnnnccccccnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnnnccccccnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnccccccnnnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnccccccnnnnnnddnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnccccccnnnnnndddddnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnncccccnnnnnnddddddnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnccnnnnnnddddddnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnnnddddddnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnddddddnnnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnddddddnnnnnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnddddddnnnnnndnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnndddddnnnnnnddddnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnddnnnnnndddddnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnnnddddddnnnnnnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnddddddnnnnnndnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnnnddddddnnnnnnddddnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnnnddddddnnnnnndddddnnnnnnnnnnnnnnnnnddbK",
    "KbbbbddWnndddddnnnnnnddddddnnnnnnddnnnnnnnnnnddbK",
    "KbbbbddWnnnddnnnnnnddddddnnnnnndddddnnnnnnnnnddbK",
    "KbbbbddWnnnnnnnnnddddddnnnnnnddddddnnnnnnnndcddbK",
    "KbbbbddWnnnnnnnddddddnnnnnnddddddnnnnnnnndccdbbbK",
    "KbbbbddWnnnnnddddddnnnnnnddddddnnnnnnnndccdbbbKK.",
    "KbbbbddWnnnddddddnnnnnnddddddnnnnnnnndccdbbbKK...",
    "KbbbbddWnndddddnnnnnnddddddnnnnnnnndccdbbbKK.....",
    "KbbbbddWnnnddnnnnnnddddddnnnnnnnndccdbbbKK.......",
    "KbbbbddWnnnnnnnnnddddddnnnnnnnndccdbbbKK.........",
    "KbbbbddWnnnnnnnddddddnnnnnnnndccdbbbKK...........",
    "KbbbbddWnnnnnddddddnnnnnnnndccdbbbKK.............",
    "KbbbbddWnnnddddddnnnnnnnndccdbbbKK...............",
    "KbbbbddWnndddddnnnnnnnndccdbbbKK.................",
    "KbbbbddWnnnddnnnnnnnndccdbbbKK...................",
    "KbbbbddWnnnnnnnnnnndccdbbbKK.....................",
    "KbbbbddnnnnnnnnnndccdbbbKK.......................",
    "KbbbbddnnnnnnnndccdbbbKK.........................",
    "KbbbbddnnnnnndccdbbbKK...........................",
    "KbbbbddnnnndccdbbbKK.............................",
    "KbbbbddnndccdbbbKK...............................",
    "KbbbbdddccdbbbKK.................................",
    "KbbbbddddbbbKK...................................",
    "KbbbbddbbbKK.....................................",
    "KbbbbbbbKK.......................................",
    ".KKbbbKK.........................................",
    "...KKK..........................................."
  ] };
  const loop = { x: 18, y: -7, rows: [
    ".......................KKKKK..........",
    "....................KKKAAASSKKK.......",
    "..................KKAAAAAAAAASSKK.....",
    ".................KAAAAAAAAAAAAASSK....",
    "................KAAAAAASSBAAAAAASSK...",
    "...............KAAAASSBBBBBBBAAAASBK..",
    "..............KAAASSBBBBBKBBBBAAASSK..",
    ".............KAAASSBBBKKK.KKKBBAAASBK.",
    "............KAAASSBBKK.......KBAAASSK.",
    "...........KAAASSBBK..........KBAAASBK",
    "..........KAAASSBBK...........KBBASSBK",
    "..........KAAASBBK.............KBBBBBK",
    ".........KAAASSBK...............KBBBK.",
    "........KAAASSBBK................KKK..",
    "........KAAASBBK......................",
    ".......KAAASSBK.......................",
    "......KAAASSBBK.......................",
    "......KAAASBBK........................",
    ".....KAAASSBK.........................",
    ".....KAAASBBK.........................",
    "....KAAASSBK..........................",
    "...KAAASSBBK..........................",
    "...KAAASBBK...........................",
    "..KAAASSBK............................",
    ".KAAASSBBK............................",
    ".KAAASBBK.............................",
    "KAAASSBK..............................",
    "KBASSBBK..............................",
    "KBBBBBK...............................",
    ".KBBBK................................",
    "..KKK................................."
  ] };
  const clip = { x: 13, y: -5, rows: [
    "...................................KKK.....",
    "..................................KASSK....",
    ".................................KAAASSK...",
    ".................................KBAAASSK..",
    ".................................KBBAAASBK.",
    "..................................KAAAASSK.",
    "...................................KAAAASBK",
    "...................................KAAAASBK",
    "......................KKKKKK........KAAASBK",
    ".....................KAAAASSK.......KAAASBK",
    "...................KKAAAAAASSK......KAAASBK",
    "..................KAAAAAAAAASSK.....KAAASBK",
    ".................KAAAASSBBAAASSK....KAAASBK",
    "................KAAAASWWWBBAAASBK...KAAASBK",
    "...............KAAASSWBBKKBAAASBK..KAAASSBK",
    "...............KAAASWBBK..KAAASBK..KAAASBBK",
    "..............KAAASWBKK...KAAASBK.KAAASSBK.",
    ".............KAAASWBBK....KAAASBK.KAAASBBK.",
    "............KAAASSWBK.....KAAASBKKAAASSBK..",
    "............KAAASWBK.....KAAASSBKAAASSBBK..",
    "...........KAAASWBK......KAAASBBKAAASBBK...",
    "..........KAAASWBBK.....KAAASSBKAAASSBK....",
    ".........KAAASSWBK.....KAAWSSBBAWASSBBK....",
    ".........KAAASWBK.....KAAWSSBBAWASSBBK.....",
    "........KAAASWBK......KAAWSBBKAWASBBK......",
    ".......KAAASSWBK.....KAAWSSBKAWASSBK.......",
    "......KAAASSWBK.....KAAWSSBBAWASSBBK.......",
    "......KAAASWBK.....KAAWSSBBAWASSBBK........",
    ".....KAAASWBK......KAAWSBBKAWASBBK.........",
    "....KAAASSWBK.....KAAWSSBKAWASSBK..........",
    "...KAAASSWBK.....KAAWSSBBAWASSBBK..........",
    "...KAAASWBK.....KAAWSSBBAWASSBBK...........",
    "..KAAASWBK......KAAWSBBKAWASBBK............",
    "..KAAASWBK.....KAAWSSBKAWASSBK.............",
    ".KAAASWBK.....KAAWSSBBAWASSBBK.............",
    ".KAAASWBK....KAAWSSBBAWASSBBK..............",
    "KAAASWBK.....KAAWSBBKAWASBBK...............",
    "KAAASWBK....KAAWSSBKAWASSBK................",
    "KAAASBK....KAAASSBBAWASSBBK................",
    "KAAASSK....KBASSBBAWASSBBK.................",
    "KBAAASBK...KBBBBBKAWASBBK..................",
    "KBAAASBK....KBBBKAWASSBK...................",
    ".KAAASSKK....KKAAWASSBBK...................",
    ".KBAAAASSKKKKAAWWASSBBK....................",
    ".KBBAAAAAAAAAWWAASSBBK.....................",
    "..KBBAAAAAAAAAASSBBBK......................",
    "...KBBBAAAAAASSBBBBK.......................",
    "....KBBBBBBBBBBBBKK........................",
    ".....KKBBBBBBBBKK..........................",
    ".......KKKKKKKK............................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 24, 1, 1);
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
    const t = frame % 48;
    const k=(t+16)%48;
    const dx=8-Math.round(8*Math.max(0,Math.min(1,(k-2)/11,(44-k)/10)));
    paint(loop,dx,-dx);
    paint(sheet);
    paint(clip,dx,-dx);
    if(k>14 && k<=24) star(49,2,5-Math.abs(k-19),"W");
    return canvas;
  };
})();
return attachment_iso;
}
]);
