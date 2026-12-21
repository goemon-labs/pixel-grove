window.pixelBatch("181-iso",[
function(){
const mechanic_iso = (() => {
  // 整備士　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    s: "#f39964", a: "#202e63", c: "#258ee8", t: "#ffdab3",
    d: "#64ceff", J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const worker = { x: -1, y: -5, rows: [
    "...................KKK...........................",
    "..................KPPEK..........................",
    ".............KKKKKPPPPEKKKKK.....................",
    "...........KKRRRRPPPPEEMRRRRKK...................",
    ".........KKRPPPPPPEEEEMRRRRRRRKK.................",
    ".......KKRPPPPPPPPPMMMRRRRRRRRREKKK..............",
    "......KRRPPPPPPPPPPPPPEERRRRRKKKSSSKKK...........",
    ".....KRPPPPPPPPPPPPPPPRREERRKSSSSSSSSSK..........",
    "....KRRPPPPPPPPPPKKKPPRRRREKSSSdddddSSSK.........",
    "...KRRPPPPPPPPKKKSSSKKKRRRKSSadWWddddaSSK........",
    "...KRRPPPPPPPKSSSSSSSSSKRRKSSddWWdddddSSK........",
    "..KRRRPPPPPPKSSSdddddSSSKKSSaddnddddddaSSK.......",
    "..KRRRPPPPPKSSadWWddddaSSKSSadndddddddaSSK.......",
    ".KRRRRRPPPPKSSddWWdddddSSKSSandddddddcaSSK.......",
    ".KDDDDDDPPKSSaddnddddddaSKBSaccdddddccaSBKK......",
    "KDDDDDDDDDKSSadndddddddaSSKSaacccccccaaSKMMKKK...",
    "KDDDDDDDDDKSSandddddddcaSSKBSaacccccaaSBKRRMMMK..",
    "KDDDDDDDDDKBSaccdddddccaSBKKBaaaaaaaaaBKPPPRRRMK.",
    ".KDDDDDDDDDKSaacccccccaaSKDDKBBaaaaaBBKRRRRRRMMK.",
    ".KERRRDDDDDKBSaacccccaaSBKRRRKBBBBBBBKRRRRRMMMMMK",
    "..KRRRRRRRRRKBaaaaaaaaaBKRRPPPKKKKKKKRRRMMMMMMKK.",
    "...KKKKKKRRRRKBBaaaaaBBKRPPRRRRRRRRRMMMMMMMMKK...",
    "....KOOOOKKKKKKBBBBBBBKRRRRRRRRRRMMMMMMMMMKK.....",
    "....KOOOOOJJJJKKKKKKKKRRRRRRRMMMMMMMMMKKKK.......",
    "....KOOOOOJJJJJKMMMMMMMMMMMMMMMMMMMMKKtsK........",
    "....KOOOOOJJJJJJKKKKKMMMMMMMKKKKKKKKttttK........",
    "....KOOOOJJJJJJJJJJJJKKKKKKKtttttKKtttttsK.......",
    "....KOOOOJJJJJJJJJJJJJJJJtttttttKKWKtttttK.......",
    "....KJOOOJJJJJJJJJJJJJJKKKttttttKKKKtttttK.......",
    "....KJOOOJJsssssJJJJJJKKWWKtttttKbbKtttttK.......",
    "....KJJOOJsssssssJJtJtKKWWKttttttKKttttttK.......",
    "....KHJJJOsssssssJttttKKKKKttttttttttttttK.......",
    ".....KJJJJssssssstttttKbbbKtttttttttttttsK.......",
    ".....KHJJJsssssssttttttKKKttttttttttttttK........",
    "......KHJJsssssssttPPPPPtttttttttHtttttsK........",
    ".......KHJJssssstttPPPPPttttttttHttttttK.........",
    "........KHHHJJssstttttttttttHHHHttttttsK.........",
    ".......KdKHHHHHssstttttttttttttttttttsKK.........",
    "......KdddKHHHHHssstttttttttttttttttsKbbKK.......",
    ".....KdddddKjjHHHHssstttttttttttttsKKccbbbK......",
    "....KaddddddKKjjjjjjssstttttttttsKKccccccbbK.....",
    "....KddddddddcKKKjjjjjjsssssssKKKcccccccccbbK....",
    "...KaddddddddcbaKKKKKKKKKKKKKKccccccccccccbbK....",
    "...KddddddddcbbaKccccccccaccacccccccccccccbbaK...",
    "..KaddddddddcbbaKccccccccaccaabcccccccccccbbaK...",
    "..KddddddddcbbaaKccccccccacccaaabcccccccccbbaK...",
    ".KadddWWWddcbbaKccddcccccacccccaaabccccccbbaK....",
    ".KcWAAAAAAAWbaaKHcccdddcccaccccccaaabbbbbbaaK....",
    "KWAAAAAAAAAAAWKJHcccccdcccacccjjjjjaaaaaaaaK.....",
    "KAAAAAAAAAAAAAKJHjjjcddcccajjjjjjjjjjaaaaKK......",
    "KAAAACCCAAAAAAKJHjjjjjjcYYYYYYYjjjjjjjKKK........",
    "KSAACCCCCAASBDKJHjjjjjjjGGHHHHGjjjjjjaK..........",
    "KBSCCCCCCAASDDKJHjjjjjjjGGHHHHGjjjjbaaK..........",
    "KBACCCCCAAASBDKJHjjjjjjjGGHHHHGjbbbbaaK..........",
    ".KACCCCAAASSBKJJHbjjjjjjGGGGGGGbbbbbaaaK.........",
    ".KAAAAAAAASSBKHHHbbbbjjjjjbbbbbbbbbbaaaK.........",
    ".KAAAAAAASSBDKHHHbbbbbaaabbbbbbbbbbbaaaaK........",
    ".KSAABASSSBBDKbbbbbbbaaaaabbbbbbbbbbbaaaK........",
    "..KSSBSSBBBDKbbbbbbbbaaaaabbbbbbbbbbbaaaaK.......",
    "..KBBBBBBDDDKbbbbbbbaaaKKaabbbbbbbbbbbaaaK.......",
    "...KKDDDDDKKbbbbbbbaaaaKKaaaaaaaaaaaaaKKK........",
    ".....KKKKKbbbbbbbbbaaaaKSKaaaaaaaaKKKKSK.........",
    "......KaaaaaabbbbbaaaaaKBKaaaKKKKKSSSBDK.........",
    "......KaaaaaaaaaaaaaaaKKBBKKKSSSSSSBBDDK.........",
    "......KaaaaaaaaaaaaaaaKKBBBBSSSSSSBBDDDK.........",
    ".......KKKKKKKKKKKKKKKSKKKBBBBBBBBBBDKK..........",
    ".......KBSSSSSSSSSSSSBDK..KKBBBBBBBKK............",
    ".......KBBSSSSSSSSSBBDDK....KKKKKKK..............",
    ".......KBBBBSSSSSSBBDDDK.........................",
    "........KKBBBBBBBBBBDKK..........................",
    "..........KKBBBBBBBKK............................",
    "............KKKKKKK.............................."
  ] };
  const wrench = { x: 37, y: 9, rows: [
    "..........KKK.............",
    ".........KBCBK............",
    ".......KKBCCBK............",
    "......KBCCWCK........K....",
    ".....KBCWWCBK.......KBK...",
    "....KBBWCCCBK......KBCBK..",
    "....KBCWCCCBK......KCCBK..",
    "....KBWCCCCK......KBCCCBK.",
    "....KCCCCCBK.K....KCCCABK.",
    "...KBCCCCCBBKBKK.KBCCAACBK",
    "...KBBCCCCCBBABBKBCCCAACBK",
    "...KBBCCCCCCCBSBBCCCAAACBK",
    "...KBBBCCCCCCCBCCCCAAACBBK",
    "....KBBCAACCCCCCCAAAAACBK.",
    ".....KBBCAAACCCAAAAAAABBK.",
    ".....KBBBCAAAAAAAAAAABBBK.",
    "......KBBBBAAAAAAAAABBBK..",
    ".......KBBBBBBAAAABBBBK...",
    ".......KSBBWBBBBBBBBKK....",
    ".......KSACWBBBBBBBK......",
    ".......KSACWSBBBKKK.......",
    ".......KAAWASBBDK.........",
    "......KSACWASBBK..........",
    "......KSACWSSBDK..........",
    "......KSACWSBBDK..........",
    "......KAACWSBBDK..........",
    ".....KSACWASBBK...........",
    ".....KSACWSSBDK...........",
    ".....KSACWSBBDK...........",
    ".....KAACWSBBDK...........",
    "....KSACAWSBBK............",
    "....KSACWSSBDK............",
    "....KSACWSBBDK............",
    "....KAACWSBBDK............",
    "...KSACAASBBK.............",
    "...KSACASSBDK.............",
    "...KSACASBBDK.............",
    "...KCCCAABBDK.............",
    "..KCCCCCASBK..............",
    ".KCCCCCCAASK..............",
    "KACCCDDDAASBK.............",
    "KACCDDDDDSSBK.............",
    "KAAADDDDDSBBK.............",
    "KAAADDDDDSBDK.............",
    "KSSAADDDSBDDK.............",
    ".KSSSSSBBDDK..............",
    "..KBBBBBDDK...............",
    "...KDDDDDK................",
    "....KKKKK................."
  ] };
  const grip = { x: 30, y: 33, rows: [
    "...KKKKKK.....KKKKK.....",
    "..KddddbbKKKKKCCCAAKK...",
    ".KddddddddbbCCCCCCAASK..",
    "KadddddddddCCCCCCCAASBK.",
    "KcdddddddddCCCCCCAAASSK.",
    "KacdddddddACCCCCAAAASBDK",
    "KacccdddddAAAAAAAAASSSDK",
    "KaabccccddSAAAASSSSSBBDK",
    ".KaaabcccccSAAASSSSBBDK.",
    "..KaaaaabccBSSSSSBBBDDK.",
    "...KKaaaaaaaBBBBBBDDDK..",
    ".....KKKaaaaaaDDDDDKK...",
    "........KKKKKKKKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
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
    const t = frame % 40;
    const twist = Math.sin(Math.PI*t/20);
    const y = -Math.round(Math.abs(twist));
    paint(worker,0,y);
    turn(wrench,46,39,0.34*twist*180/Math.PI,3,y,true);
    paint(grip,3,y);
    if (t>=8 && t<=12) star(17,10+y,3-Math.abs(t-10),"W");
    return canvas;
  };
})();
return mechanic_iso;
},
function(){
const gargoyle_iso = (() => {
  // 石のガーゴイル　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 90;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    Y: "#fff28a", f: "#49266a"
  };
  const leftWing = { x: -7, y: 10, rows: [
    "..K...........................",
    ".KDKK.........................",
    ".KDDDKK.......................",
    ".KDASDDK......................",
    "..KDASSDK.....................",
    "..KDBAASBKK...................",
    "..KDfBBAASBKK.................",
    "..KDDBBBBAABBK................",
    "...KDBBBBBBAABK...............",
    "...KDfBBBBBBBSBK..............",
    "...KDfffBBBBBBSBKK............",
    "...KDffffBBBBBBSBBK...........",
    "...KDDffffBBBBBBSSBK..........",
    "..KDDDfffffBBBBBBBSBK.........",
    "..KDDDfffffBBBBBBBBSBK........",
    "..KDDDfffffBBBBBBBBBSBK.......",
    "..KDDDfffffBBBBBBBBBBSBK......",
    ".KDDDffffffBBBBBBBBBBSBK......",
    ".KDDDffffffBBBBBBBBBBBSBK.....",
    ".KDDDffffffBBBBBBBBBBBBSBK....",
    ".KDDDffffffBBBBffBBBBBBSBK....",
    "KDDDfffffffBBBBfffBBBBBBSBK...",
    "KDDDffffffBBBBffffBBBBBBBBK...",
    "KDDDffffffBBBBffffBBBBBBBBBK..",
    "KDDDfffffBBBBfffffBfBBBBBBBBK.",
    "KDDfffffDBBBffffffBffBBBBBBBK.",
    ".KDffDDDBBDDDDDffffBfBBBBBBBBK",
    ".KDDDDDDDDDDDDDDDDfBffBBBBfDDK",
    ".KDDDDDDDDDDDDDDDDDBffffffDDDK",
    ".KDDDDDDDKKKKDDDDDDDBfffffDDK.",
    ".KDDDDDDK....KKKKDDDBffffDDDK.",
    "..KDDDDK.........KDDDBfffDDDK.",
    "..KDDKK...........KDDDffDDDDK.",
    "..KDK..............KDDDfDDDK..",
    "...K................KKDDDDDK..",
    "......................KDDDDK..",
    ".......................KDDK...",
    "........................KDK...",
    ".........................K...."
  ] };
  const rightWing = { x: 40, y: 8, rows: [
    ".........................KK...",
    "......................KKKDDK..",
    "....................KKDDDDDK..",
    "...................KDDDDSBDK..",
    "..................KDDDSSBBDK..",
    ".................KDDDSBBBBDK..",
    "................KDDDSBBBBDK...",
    "..............KKDDSSBBBBBDK...",
    ".............KDDDSBBBBBBBDK...",
    "............KDDSSBBBBBBBDDK...",
    "...........KDDSBBBBBBBffDDK...",
    "..........KDBSBBBBBBBffDDDK...",
    ".........KDBSBBBBBBBfffDDDDK..",
    "........KDBSBBBBBBBBBffDDDDK..",
    ".......KDDBSBBBBffBBBfffDDDK..",
    ".......KDBSBBBBfffBBBfffDDDK..",
    "......KDDSBBBBBfffBBBfffDDDDK.",
    "......KDSBBBBBBffffBBBfffDDDK.",
    ".....KDSBBBBBBBffffBBBfffDDDK.",
    ".....KDBBBBfBBBBfffBBBfffDDDK.",
    "....KDBBBBffBBBBffffBBBffDDDDK",
    "...KDDBBBffffBBBffffBBBfffDDDK",
    "...KDBBBfffffBBBffffBBBfffDDDK",
    "..KDDBBffffffBBBfffffBBBffDDDK",
    "..KDBBfffffffBBBDDDffBBBfffDK.",
    ".KDDBDfffffffBBBDDDDDDBDfffDK.",
    ".KDBDffffffffDDDDDDDDDDDDDDDK.",
    "KDDDDfffffffDDDDDKKKKDDDDDDDK.",
    ".KDDfffffffDDKKKK....KKDDDDK..",
    ".KDDDfffffDDK..........KDDDK..",
    "..KDDfffDDKK............KKDK..",
    "...KDDfDDK................K...",
    "...KDDDDK.....................",
    "....KDKK......................",
    ".....K........................"
  ] };
  const statue = { x: 5, y: -5, rows: [
    ".............................K......................",
    "............................KDK.....................",
    "............................KDDK....................",
    "............................KADK....................",
    "..........K.................KAADK...................",
    ".........KDK................KBADK...................",
    ".........KDDK..............KDBAADK..................",
    ".........KADK..............KDBAADK..................",
    ".........KAADK.............KDBAAADKK................",
    ".........KBADK.............KDBBAAAADK...............",
    "........KDBAADK........KKKKKDBBAAAAADKK.............",
    "........KDBAADK......KKSSSSSSDBBAAAAAADKK...........",
    "........KDBAAADKK...KSSSSSSSSDBBBBAAAAAADK.....K....",
    "........KDBBAAAADKKKSSSSSSSSASDBBBBBAAAAADK..KKBK...",
    "........KDBBAAAAADSSSSSSSSSBAASBBBBBBBBBBDKKKBBBK...",
    ".........KDBBAAAAAADSSSSSSBAAAADBBBBBBBBBDDBBBBBK...",
    ".........KDBBBBAAAAAADSSSBBAAAASDDDDBBBBBDDBBBBK....",
    ".K........KDBBBBBAAAAADSBBBBAAAASSSSSSSBBBBBBBBK....",
    "KBKK.......KBBBBBBBBBBDSSBBBAAAAASSSSSBBBADBBBBK....",
    ".KBBKK....KSDBBBBBBBBBDDSBBBBAAABSSSSSBBADDBBBBK....",
    ".KBBBBKK.KSAADDDDBBBBBDDSSBBBABBSSSSSSBADDDDBBBK....",
    "..KBBBBBKKSAAAAACCAAAAAAAAABBBBBSSSSSAADDDDDBBBK....",
    "..KBBBBBBBSAAAAAAACCCAAAAAABBBBSSSSSASDDDDDDDBK.....",
    "...KBBBBBBBBADDDAAAAACCCAAAABBBSSSSASDDDDDDDDBK.....",
    "...KBBBBBBBBBADDDDDDDAAACCASBBSSSSASDDDDDDDDDDK.....",
    "....KBBBBBBBBAADDDDDDDDDDDCSSBSSSSSDDDDDDDDDDDK.....",
    "....KBBBBBBBBBADDDDDDDDDDDDCCSSSSSDDDDDDDDDDDK......",
    ".....KBBBBBBBBAADDDDDDDDDDDDDCSSSDDDDDDDDDDDDK......",
    ".....KBBBBBBBBBSSDDDDDDDDDDDBBBBBBBBBBBBBDDDDK......",
    "......KBBBBBBBBSSSDDDDDDDDBBBSSSSSSSSSSSBBDDDK......",
    "......KBBBBBBBBBSSSDDDDDBBBSSSSSSSSSSSSSSDBDDK......",
    ".......KSSBBBBBBSSSDDDBBBSSSSSDSSSSSSSSDDSSSBK......",
    "........KSSSSSBBBSSSBBBSSSSSSSSDDSSSSSSSSSSSSBK.....",
    "........KSSSSSSSSSSSBBBBSSSSSSSSSSSSSSSSSSSBBBBK....",
    "........KSSSSSSSSSSSSBBBBBSSSSSSSSSSSSSSSBBKKBK.....",
    ".........KSSSSSSSSSSSBBKKBBBSSSSSSSSSSBBKCCBBK......",
    ".........KBSSSSSSSSSSBBBBKCCBBBBBBBBBBKCCCCBBK......",
    "..........KBBSSSSSSSSSBBBBBCCCKKBBBKKKBBCCCBK.......",
    ".........KSKBBBBSSSSSSBBBBBCCCBBKKKBBBBBCCBK........",
    "........KSAAKBBBBBBBBBBBBBBBCBBBBBBBBBBBBCK.........",
    "........KSAAAKDBBBBBBBBBBBBBCBBBBBBBBBBBKKK.........",
    ".......KSAAAAAKKDDBBBBBBBBDDDBBBBBBBBBKKSSBK........",
    ".......KSAAAAKDAKKDDDDDDDDDDDDDDBBBKKKSSSSBDK.......",
    ".....KKSSSSSAKDAAAKKKDDDDDDDDDDDKKKBBDKSSSBBK.......",
    "....KSSSSSSSSKDAAAAASKKKKKKKKKKKAAABBDKSSSBBDK......",
    "...KSSSSSSSSSKDSAAAAABBKAAAAKDAAAAABBDKSSSBBDK......",
    "..KSSSSSSSSSSKDSAAAAABBDKAAAKDAAAAABBDKSSBBBDK......",
    "..KSSSSSSSSSSKDSAAAAABBDKBAAKDAAAAABBDKSSBBDDK......",
    ".KSSSSSSSSSSSSKDAAAAABBDKABBKDAAAAABBDKSBBBDDK......",
    ".KSSSSSSSSSSSSKDAAAAABBDKAAAKDAAAAASBDKAAASSSSKK....",
    ".KSSSSSSSSSSSBKDAAAAABBDKAAAKDSAAAAABBKAAAASSSSSK...",
    ".KSSSSSSSSSSSBKDAAAAABBDKSAAKDSAAAAABBDKAAASSSSSSK..",
    ".KSSSSSSSSSSBBKDAAAAASBDKSSSKDSAAAAABBDKAAASSSSSSBK.",
    ".KSSSSSSSSAAAAKDSAAAAABBKSSSSKDASAAASSSKKSSDSSSSSBDK",
    ".KBSSSSAAAAAAAKDSAAAAABBDKSSSKSAAAAAASSSBKSDSSSSBBDK",
    ".KBSSSAAAAAAAAKDSAAAAABBDKBBBKAAAAAAASSSSKSDSSSBBDDK",
    ".KBBBAAAAAAAAAAKDASAAASSSKKDKSAAAAAASSBSSBKDSBBBDDK.",
    "..KBSSAAAAAAASSKSAAAAAASSSBKKSSSSSBSSSBSBBKDBBBDDK..",
    "..KDSSSSSSSDSSSKAAAAAAASSSSKKSSSSSBSSSBBBDKDDDDDK...",
    "...KSSSSSSSDSSKSAAAAAASSBSSBKKSSSSBSSSBBDKDDDDKK....",
    "....KSSSSSSDSSKSSSSSBSSSBSBBKKBBSSBBBBDDDKKKKK......",
    ".....KSSSSSDSSKSSSSSBSSSBBBDKDKKDDDDDDDKK...........",
    "......KBBBBDBBBKSSSSBSSSBBDKKKK.KKKKKKK.............",
    ".......KKDDDDDDKBBSSBBBBDDDK........................",
    ".........KKKKKKKKKDDDDDDDKK.........................",
    "..................KKKKKKK..........................."
  ] };
  const eyes = { x: 24, y: 17, rows: [
    "......................R",
    "....................RRR",
    "..................RRRR.",
    "RR..............RYYRR..",
    "RRRRR............YYR...",
    ".RRRYYRR...............",
    ".RRRYYR................",
    "...RRR................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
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
    const t = frame % 56;
    const wake = Math.min(1,Math.max(0,Math.min(t-8,47-t)/10));
    const spread = Math.min(1,Math.max(0,Math.min(t-14,43-t)/10));
    const y = -Math.round(3*spread);
    turn(rightWing,41,35,(0.32*spread-0.22)*180/Math.PI,-3,y,true);
    turn(leftWing,20,36,(0.41-0.52*spread)*180/Math.PI,3,y,true);
    paint(statue);
    if (wake>0.2) paint(eyes);
    if (wake===1) {
      star(28,22,2,"R","Y");
      star(42,20,2,"R","Y");
    }
    return canvas;
  };
})();
return gargoyle_iso;
},
function(){
const seahorse_iso = (() => {
  // サンゴのタツノオトシゴ　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const fin = { x: -1, y: 17, rows: [
    "...KK..................",
    "..KHHKKK...............",
    "..KHHHHHKKK............",
    ".KHHTTTHHHHKK..........",
    ".KHHGTTTTTTHHK.........",
    ".KHHTYTTTTTTHHK........",
    "KHHTTGYTTTTTTHHK.......",
    "KHHTTTGYYTTTTTHK.......",
    ".KHHTTGGGYTTTTTHK......",
    "..KHHTTGGGYTTTTHHK.....",
    "..KHHTTGGGGYYTTTHHK....",
    "...KHHJJGGGGGYTTTHK....",
    "....KHHTJJGGGGYTTTHK...",
    "...KHHTGGGJJJGGYYTHK...",
    "..KHHTGGGGGGYJJYYYTHK..",
    ".KHHTYYYYYYYGGGGGTTHK..",
    "KHHTGGGGYYYYYYGGGGTTK..",
    ".KHHTGGGGGGGGGYYYYTTHK.",
    ".KHHTTTGGGGGGGGGYGTTHK.",
    "..KHHTTTTGOOOOGYGGGTTK.",
    "...KHHOOOOTGGGYGGGGTTHK",
    "....KHTTTTGGYYGGGTTTHHK",
    "....KHHTTTGYGGGTTTHHHK.",
    ".....KHTTGYGTTTTTHHKK..",
    ".....KHTGYTTTTTHHHK....",
    ".....KTTTTTTTHHHHK.....",
    ".....KTTTTTHHHHKK......",
    "....KHTTHHHHHKK........",
    "....KHHHHHKKK..........",
    "....KHHKKK.............",
    ".....KK................"
  ] };
  const horse = { x: 8, y: -1, rows: [
    "...............K.................................",
    "..............KOK................................",
    "..............KOOK...............................",
    ".............KOOOOK.......K......................",
    ".............KOOGOOK....KKOK.....................",
    "......K......KOOGGOKKKKKOOOK.....................",
    ".....KOKK...KOOGGTTTTTTTTTOKK....................",
    ".....KOOOK..KOTTGGGGGTTTTTTTOK...................",
    "......KOOOKKKTGGGGGGGGTTTTTTTTKK.................",
    "......KOOOOTGGGGGGGGGGGTTTTTTTTOK................",
    "......KOOGTGGGGGGGGGGGGTFFFTTTTOOK...............",
    "......KOOTTGGGGIIIIIGGFFFFFFFTTOOJK..............",
    ".KKKK..KOTGGGGIGGGGGGFFFKKWWWFTOOOK..............",
    "KOOOOKKKTTGGGIGGGGGGFFFKKKWWWKFOOOJK.............",
    ".KOOOOOOTTTGIGGGGGGGFFFKKKWWWKFOOOJK.............",
    "..KOOOOOTTTGGGGGGGGTFFKKKKKKKKKJJJJK.............",
    "...KKOOTTTTTTTTTTTTTFFKKKKKKKKKIIJJHKK...........",
    "....KGGTTTTTTTTTTTTTFFKKWKKKKKKTTIITJJKKK........",
    "...KOOGTTTTTTTTTTTTTFFFKKBBBKKFTTTTIIITJJKKKKKK..",
    "...KOOGGTTTTTTTTTTTTFFFKBBBBBKFTTTTTTTIITJJTTTTK.",
    "..KOOOOGTTTTTTTTTTTTTFFFKBBBKFTTTTTTTTTTIITTTJJTK",
    "..KOOOOOOTTTTTTTPPPPPTFFFFFFFOOTTTTTTTTTTTTTTJJJK",
    ".KOOOOOOOOTTTTTTPPPPPTOOFFFHHJOOOOTTTTTTTTTTJJJJK",
    "..KKHTGGGJOOOTTTTTOOOOOOOOJHHHHJOOOOOTTTTTTTJJJTK",
    "...KTGGGGGJOOOOOOOOOOOOOJJJJJHHHHHJOOOOTTTTJJJJTK",
    "..KHTGGGGGGJJOOOOOOOOJJJJJJHHHHHHHHHHJOOOTTJJJTHK",
    "..KTGGGGGGGGGJJJJJJJJJJJJHHHHHKKKKHHHHHJOTTTJJTHK",
    ".KHTGGGGGGGGGGHHJJJJHHHHHHHHHK....KKKHHHHHTTTTHK.",
    ".KOTGGGGGGGGYGGGIHHHHHHHHHKKK........KKHHHHHHHK..",
    ".KOTGGGGGGYYYGGIIIIIIIIIOK.............KKKHHHK...",
    ".KOTGGGGGGYYYGGIIIIIIIIIIJK...............KKK....",
    ".KOTGGGGGGYYYGGIIIIIIIIIIOK......................",
    ".KOTGGGGGGYGGGITTIIIIIIIIIJK.....................",
    ".KOTGGGGGGGGGGIIITTIIIIIIIJK.....................",
    ".KHOGGGGGGGGGGIIIIITTTIIIIIK.....................",
    ".KHOGGGGGGGGGGIIIIIIIITTTTTK.....................",
    ".KHOTGGGGGGGGGIIIIIIIIIIIIIK.....KKKK............",
    "..KOTGGYYYGGGGITTIIIIIIIIIIK..KKKGGJJK...........",
    "..KOTTGYYYGGGGIIITTTTIIIIIIK.KGGGGGGJJKK.........",
    "..KHTTTYYYGGGTIIIIIIITTTTTTKKGGTTGGGGGJJK........",
    "..KHOTTTTTTTTTIIIIIIIIIIIIIKHGGGTJTGGGGJJK.......",
    "..KHHOTTTTTTTTTTIIIIIIIIIIIKHGGGTJTTGGGGJJK......",
    "...KHOOTTTTTTTTITTIIIIIIIIIKGGGTTJJTTTGGGJJK.....",
    "...KHHOOOOOOOOOOIITTTTTTTIKKGGGTJJHHJTGGGJJHK....",
    "....KHJOOOOOOOOOIIIIIIIIIIKGGGTTJHHHHHGGGJJHK....",
    ".....KHJJJOOOJJJJIIIIIIIIIKJGGGTTGTTHHGGGJJHK....",
    ".....KOTHJJJJJJJJHIIIIIIIKKJJGGGGGGTJHTGGGJJK....",
    ".....KOTGGHHHHHHHHHHIIIKK..KJJGGGGTTJHTGGGJJHK...",
    ".....KOTGGGGHHHHHHHKKKK.....KJJGGTTJJHHGGGJJHK...",
    ".....KOTGGGGTOJHKKK..........KJJJJJJKKHGGGJJHK...",
    ".....KOOTGGGGTJJK.............KJJJJK.KGGGTJJHK...",
    ".....KHOTGGGGGTJJK.............KKKK.KGGGTTJJHK...",
    ".....KHOOTGGGGTOJHK................KGGITTJJHHK...",
    "......KHOOTGGGGTJJK.............KKKHGIGTJJHHK....",
    "......KHHOTGGIGTTJJKKK.......KKKTTTGIGTJJHHK.....",
    ".......KHOOTGGIGGTTTJJKKKKKKKTTTGGGIGTTJJHK......",
    "........KHOTGGGIGGGGTTTTJTTTTGGGGIIGTTJJHHK......",
    "........KHOOTGGGIIIGGGGGTGGGGGIIITGTTJJHHK.......",
    ".........KHOOTTGGGGIIIIGGGGIIIGGHTTTJJHHK........",
    ".........KHHOOOTTTGGGGGIIIIGGGGTHHJJJHHHK........",
    "..........KHHOOOOOTTTTGGGGGTTTTOOHHHHHHHK........",
    "...........KHHHOOOOOOOTTTTTOOOOOOOHHHHHK.........",
    "............KHHHHHOOOOOOOOOOOOOJJHHHHHK..........",
    ".............KKHHHHHHHOOOOOJJHHHHHHHKK...........",
    "...............KKKHHHHHHHHHHHHHHHKKK.............",
    "..................KKKKHHHHHHHKKKK................",
    "......................KKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 17, y + 12, 1, 1);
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
    const y = Math.round(2*Math.sin(t*Math.PI/18));
    const sway = Math.round(Math.cos(t*Math.PI/18));
    turn(fin,16,31,0.18*Math.sin(t*Math.PI/3)*180/Math.PI,sway,y,true);
    paint(horse,sway,y);
    return canvas;
  };
})();
return seahorse_iso;
},
function(){
const parachute_iso = (() => {
  // 補給用パラシュート　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 91;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", O: "#ca7026",
    H: "#733828", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const canopy = { x: -28, y: -1, rows: [
    ".........................KKKKKKK.........................",
    "....................KKKKKPWPPRWRKKKKK....................",
    ".................KKKPPWWWRPPPPRRWWWRRKKK.................",
    "..............KKKPPWWWWWRRPPPPRRRWWWWCRRKKK..............",
    ".............KPPPPWWWWWRRPPPPPRRRRWWWWWRRRRK.............",
    "...........KKPPPWWWWWWWPPPPPPPRRRRWWWWWWCRRRKK...........",
    "..........KPPPPWWWWWWPPPPPPPPPRRRRRWWWWWWCRRRRK..........",
    "........KKPPPPWWWWWWPFFFPPPPPPRRRRRRWWWWWWCRRRRKK........",
    ".......KPPPPPWWWWWWPFFFFFPPPPPRRRRRRWWWWWWWCRRRRRK.......",
    "......KRPPPRWWWWWWPPPFFFPRRRRRRRRRRECCWWWWWCARRRREK......",
    ".....KRPPPRRWWWWWWPPPPPPRRRRRRRRRRRRECWWWWWCCERRRREK.....",
    "....KRPPPPRWWWWWWWWPPPRRRRRRRRRRRRRRECCWWWWWCAERRREEK....",
    "....KRPPPRWWWWWWWWWWRRRRRRRRRRRRRRRRECCWWWWWCCARRRREK....",
    "...KRPPPRRWWWWWWWWWRRRRRRRRRRRRRRRRREECWWWWWCCAERRRREK...",
    "..KRRPPPRWWWWWWWWWWRRRRRRRRRRRRRRRRREECCWWWWCCAAERRREEK..",
    "..KRRPPRRWWWWWWWWWWRRRRRRRRRRRRRRRRREECCWWWWWCCAERRREEK..",
    ".KRRPPRRRWWWWWWWWWWRRRRRRRRRRRRRRRRREECCCWWWWCCAEERRREEK.",
    ".KRRPPRRWWWWWWWWWWCRRRRRRRRRRRRRRRRREEACCWWWWCCAAERRREEK.",
    ".KRRPRRRWWWWWWWWWWCRRRRRRRRRRRRRRRRREEACCCWWWCCAAEERREEK.",
    "KRRRRRRRWWWWWWWWWWRRRRRRRRRRRRRRRRRREEECCCWWWCCAAEERREEEK",
    "KRRRRRRRWWWWWWWWWWERRRRRRRRRRRRRRRRREEECCCCWCCCCAEEEREEEK",
    "KRRRRRRRWWWWWWWWWWERRRRRRRRRRRRRRRRREEEACCCCCCCCAEEEREEEK",
    "KRRRRRRCWWWWWWWWWWERRRRRRRRRRRRRRRREEEEACCCCCCCCASEEEEEEK",
    "KEEEERRCWWWWWWWWWCERRRRRRRRRRRRRRRREEEEACCCCCCCAASEEMMMMK",
    "KEKKEEECWWWWWWWWWCERRRRRRRRRRRRRRRREEEEACCCCCCCAASMMMKKMK",
    ".K..KKECSSAAAAAWWCERRRRRRRRRRRRRRRREEEEACCBBBBBBBSMKK..K.",
    "......KBSKKKKAASSCEERRMMMMMMMMMMMMMEEEEABBBBKKKKBBK......",
    ".......KK....KKKSBEMMMMMMMMMMMMMMMMMMMEBBKKK....KK.......",
    "................KKMMKKKKKKKKKKKKKKKKKMMKK................",
    ".................KMK.................KMK.................",
    "..................K...................K.................."
  ] };
  const crate = { x: -16, y: 39, rows: [
    "...............KKKKKK............",
    ".............KKIIDDDDK...........",
    "...........KKIIDDDCSDK...........",
    ".........KKIIDDDCCDSDIKK.........",
    ".......KKIIDDDCCDDDSDIIIKKKKK....",
    ".....KKIIDDDCCDDDIDSDIIIIDDDDK...",
    "...KKIIDDDCCDDDIIIDSDIIDDDCSDK...",
    ".KKIIDDDCCDDDIIIIIDSDDDDCCDSDIKK.",
    "KTTDDDCCDDDIIIIIIIDDDDCCDDDSDITTK",
    "KJJDADDDDIIIIIIIIDDDCCDDDIDSDTOOK",
    "KJJDADDIIIIIIIIDDDCCDDDIIIDSDOOOK",
    "KJJDADJTTIIIIDDDCCDDDIIITTDSDOOOK",
    "KJHDADJJJTTDDDCCDDDSDITTOODSDTHOK",
    "KJODADIJJJJDADDDDIDSDTOOOODSDHOOK",
    "KJJDADTIJJJDADDIIIDSDOOOOTDSDOOOK",
    "KJJDADTIHJJDADJTTTDSDOOOHTDSDOOOK",
    "KJHDADTTIHHDADJJIODDDOHHTTDSDOHOK",
    "KJJDADJTTIODADJJIOOOHHOTTTDSDHOOK",
    "KJJDADHJTTIDADHJIOHHOOTTTODSDOOOK",
    "KJJDADJHTTIDADOHHHOOOTTTHHDSDOOOK",
    "KJJDADJJJTTDADJOOOOOTTTHOODDDOOOK",
    "KHHDADJJJJTDADJJIOOOTTTOOOOOOOHHK",
    "KHHDADJJJJJDADHJIOHTTTOOOOOOHHHHK",
    ".KKDDDHJJJJDADJHHHTTTOOOOOHHHHKK.",
    "...KKHHHHJJDADIJITTTOOOOHHHHKK...",
    ".....KKHHHHDADTTIOTOOOHHHHKK.....",
    ".......KKHHDADTJIOOOHHHHKK.......",
    ".........KKDDDHJIOHHHHKK.........",
    "...........KKHHHHHHHKK...........",
    ".............KKHHHKK.............",
    "...............KKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 45, y + 11, 1, 1);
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
    const phase = t*Math.PI/24;
    const x = Math.round(3*Math.sin(phase));
    const y = Math.round(1.4*Math.cos(phase*2));
    const drift = Math.round(4*Math.sin(phase-0.95));
    const lower = Math.round(Math.cos(phase*2-0.8));
    for (const [from,to] of [[-26,-13],[-20,-10],[-10,-5],[10,5],[20,10],[26,13]]) {
      const len = 22+lower-y;
      for (let j=0;j<=len;j++) {
        const px = Math.round(x+from+(to+drift-from-x)*j/len);
        dot(px,24+y+j,"D");
        dot(px+1,24+y+j,"S");
      }
    }
    paint(canopy,x,y);
    turn(crate,0,41,(x-drift)*180/(48*Math.PI),drift,lower,true);
    return canvas;
  };
})();
return parachute_iso;
},
function(){
const honey_iso = (() => {
  // 森のはちみつ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 93;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const jar = { x: -1, y: 16, rows: [
    "...............KKKKKKKKKKKKKKKKK...............",
    "............KKKCCCCWWWWCCCCCCCCCKKK............",
    "..........KKCCWWWWWSSSSSSSSSWWWCCCCKK..........",
    ".........KCCWWWSSDDDDDDDDDDDDDSSWWCCCK.........",
    "........KCWWSSDDDDDDDDDDDDDDDDDDDSSWCCK........",
    ".......KWWWSDDDDDHHHHHHHHHHHHHDDDDDSWCCK.......",
    "......KWCWSDDDHHHHHHHHHHHHHHHHHHHDDDSWCCK......",
    ".....KCCCSDDHHHHHHHHHHHHHHHHHHHHHHHDDSCCCK.....",
    ".....KWWWSDHHHHHHHHHHHOOOHHHHHHHHHHHDSWWWK.....",
    ".....KWWWSDHHHHHOOGGGGGGGGGOOOOHHHHHDSWWWK.....",
    ".....KAWWWSHHHOGGGGGGGGGGGGGGGOOOHHHSWWWBK.....",
    ".....KSAWWWSHOGGGGGGGGGGGGGGGGGOOOHSWWWBBK.....",
    ".....KSSAWWWSSOGGGGGGGGGGGGGGGOOOSSWWWBBBK.....",
    "......KSSCCWWWWSOOGGGGGGGGGOOOOSWWWWWSBBK......",
    "......KCSAWCCWWWWWWSSSOOOSSSWWWWWWWSSBBAK......",
    ".....KCWSAAAWCCWWWWWWWWWWWWWWWWWCCCBBBBAAK.....",
    "....KCCCSSAAAAACCCCCCWWWWWWWCCCCSSBBBBBAAAK....",
    "...KCCCYYSSAAAAAAAAAACCCCCCCSSSSSSBSBBYAAASK...",
    "..KCCYCYYYSAAAAAAAAAAAAAAAAASSSSASSBBYYYAAASK..",
    "..KCYCYYYYYAAAAAAAAAAAAAAAAAAAAAABBBGGYYYAASK..",
    ".KCCYCYYGYYYAAAAAAAAAAAAAAAAASSSSBBGGGGYYGASSK.",
    ".KCCCYYYGGYYYYAAAAAAAAAAAAAASSSSSGGGGGGYYGGSSK.",
    ".KCCYYYYGFFYYYYYYYAAAAAAAAAASGGGGGGGGGGYYGGSSK.",
    "KACCYYYYYFFGGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGSSBK",
    "KACCGYYWWFFGGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGSSBK",
    "KACCGGYWWFFGGGGGGGGGGGGGGGGGGGGGGGGGYYYGGGGSSBK",
    "KACSSGGWWFFYYGGGGGGGGGGGGGGGGGGGGGYYYGGGGGSSSBK",
    "KACSSGGWWFFYYYYYYGGGGGGGGGGGGGYYYYYGGGGGGHSSSBK",
    "KAASSGGWWGGGYYYYYYYYYYYYYYYYYYYYYGGGGGGGJHSSBBK",
    "KAASSGGWWGGGGGGGGYYYYYYYYYYYGGGGGGGGGGGJJHSSBBK",
    "KAASSGGWWGGGGGGGGGGGGGGGGGGGGGGGGGGGGOJJHHSSBBK",
    "KAAASGGWWGGGGGGGGGGGGGGGGGGGGGGGGGOOOJJJHHSBBBK",
    ".KAASOGWWGGGGGGGGGGGGGGGGGGGGGGOOOOOJJJHHHSBBK.",
    ".KAASSGGGGGGGGGGGGGGGGGGGGGGGGOOOOOJJOHHHSSBBK.",
    ".KAAASOGGGWWGGGGGGGGGGGGGGGGOOOOOOJOOHHHHSBBBK.",
    "..KAASSOGGWWGGGGGGGGGGGGGGOOOOOOJOOJHHHHSSBBK..",
    "..KAAASSOOWWGGGGGGGGGGGGOOOOOOOOOJJHHHHSSBBBK..",
    "...KAASSJOOOOGGIIGGGGOOOOOOOOOOJJJHHHHHSSBBK...",
    "....KAASSJOOOOOOOIIOOOOOOOOJJJJJHHHHHHSSBBK....",
    ".....KSASAJJOOOOOOOIIOOOJJJJJJHHHHHHHSSBBK.....",
    "......KSSSAAJJJJJJJJJJJJJJJJHHHHHHHSSSABK......",
    ".......KSSSSAAJJJJJJJJJJJHHHHHHHHHSSAABK.......",
    "........KSSSSSAAHHHHHHHHHHHHHHHSSSAABBK........",
    ".........KBSSSSSAAAAHHHHHHHHAAAAAABBBK.........",
    "..........KKBBBSSSSSAAAAAAAASSSBBBBKK..........",
    "............KKBBBBBBSSSSSSSBBBBBBKK............",
    "..............KKKKBBBBBBBBBBBKKKK..............",
    "..................KKKKKKKKKKK.................."
  ] };
  const stick = { x: 12, y: -2, rows: [
    "...........................................KKKK....",
    ".........................................KKKKKKK...",
    ".......................................KKKKTTJJKK..",
    ".....................................KKKKTTITTJJKK.",
    "...................KKK.............KKKKTTIITTOJJHKK",
    "..................KHHHKK.........KKKKTTIITTOOOJJHKK",
    "..............KKKKHOOOHHK......KKKKTTIITTOOOJJJHHKK",
    ".............KHHHHOGYYGOHK...KKKKTTIITTOOOJJJHHHKK.",
    ".........KKKKHOOOHHYYYYGGHKKKKKTTIITTOOOJJJHHHHKK..",
    "........KHHHHOGYYGOHYYYYGHHKKTTIITTOOOJJJHHHHKKK...",
    "....KKKKHOOOHHYYYYGGHYYYGGHTTIITTOOOJJJHHHHKKKK....",
    "...KHHHHOGYYGOHYYYYGHHYYGGOHITTOOOJJJHHHHKKKK......",
    "..KHOOOHHYYYYGGHYYYGGHYYGGGHTOOOJJJHHHHKKKK........",
    ".KHOGYYGOHYYYYGHHYYGGOHGGGGHHOJJJHHHHKKKK..........",
    "KHHGYYYYGGHYYYGGHYYGGGHGGGGOHJJHHHHKKKK............",
    "KHOGYYYYYGHHYYGGOHGGGGHHGGGOHHHHHKKKK..............",
    "KHOGYYYYYGGHYYGGGHGGGGOHGGGOHHHKKKK................",
    "KHOGYYYYYGGOHGGGGHHGGGOHGGOOHKKKK..................",
    "KHOGGYYYYGGGHGGGGOHGGGOHOOOHHKK....................",
    "KHHOTGYYGGGGHHGGGGOOOOOHOOOHHK.....................",
    "KHHOGTYYYGGGGGGYYYGOOOOOOOHHHK.....................",
    "KHHOOGGGGYYYYYYGGGGGOOOOOHHHK......................",
    ".KHHOOGGGGGGGGGGGGGGGOOOHHHK.......................",
    ".KHHHOOGGGGGGGGGGGGOOOOOHKK........................",
    "..KHHOOOGGGGGGGGOOOOOOOKK..........................",
    "..KHHHOOOGGGOOOOOOOOOKK............................",
    "...KHHHOOOOOOOOOOKKKK..............................",
    "....KHHHHOOOOKHKK..................................",
    ".....KHHHHHHK.K....................................",
    "......KKKHKK.......................................",
    ".........K........................................."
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
    paint(jar);
    const lift = Math.round(8*Math.sin(t*Math.PI/48)**2);
    const x = Math.round(lift*0.5);
    const start = 21-lift;
    const thread = t<24 ? 27 : Math.max(start,27-(t-24)*2);
    for (let y=start;y<=thread;y++) {
      line("J",21+x,y,23+x,y);
      dot(22+x,y,"G");
    }
    if (t>=24 && t<=30) {
      const y = 17+Math.round((t-24)**2/4);
      disc("O",26,y,2);
      disc("G",26,y,1);
    }
    if (t>=30 && t<=36) line("Y",19,27,29,27);
    paint(stick,x,-lift);
    return canvas;
  };
})();
return honey_iso;
},
function(){
const waterwheel_iso = (() => {
  // 水車小屋　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 89;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const mill = { x: 6, y: -1, rows: [
    "..................KK............................................",
    ".................KNNKK..........................................",
    "................KNLLNNKK........................................",
    "................KUUULLNNKK......................................",
    "...............KNULLUULLNNKK....................................",
    "..............KNUNUULLUULLNNKK..................................",
    "..............KUUUNNUULLUULLNNKK................................",
    ".............KUUUUUUNNUULNUULLNNKKK.............................",
    "............KNUUUUUUUUNNUNLLUULLNNNKK...........................",
    "...........KNUUUUUUUUUUUNNUUUUUULLNNNKK.........................",
    "...........KUULLUUUUUUUUUUNNUUUUNULLNNNKK.......................",
    "..........KNUNUULLUUUUUUUUUUNNUUNUUULLNNNKK.....................",
    ".........KNUUUNNUULLUUNUUUUUUUNNUUUUUULLNNNKK..K................",
    ".........KUUUUUUNNUULNUUUUUUUUUUNNUUUUUNLLNNNKKJK...............",
    "........KUUUUUUUUUNNUNLLUUUUUUUUUUNNUUUNUULLNNNKKK..............",
    ".......KNUUUUUUUUUUUNNUUUUUUUNUUUUUUNNNUUUUULLNNNKK.............",
    ".......KUULLUUUUUUUUUUNNUUUUNUUUUUUUUUNNUUUUUULLVVK.............",
    "......KUUNUULLUUUUUUUUUUNNUUNUUUUUUUUUUUNNUUUUNNNVVKK...........",
    ".....KNUUUNNUULLUUNUUUUUUUNNUUUUUUUUNUUUUUNNUUNNVNVVVK..........",
    "....KNUUUUUUNNUULNUUUUUUUUUUNNUUUUUNUUUUUUUUNNNNVVNLVVK.........",
    "....KUUUUUUUUUNNUNLLUUUUUUUUUUNNUUUNUUUUUUUUUNNVVVVNLVVK........",
    "...KUUUUUUUUUUUUNNUUUUUUUNUUUUUUNNNUUUUUUUUUNNVVKVVVNLVVK.......",
    "..KNUULLUUUUUUUUUUNNUUUUNUUUUUUUUUNNUUUUUUUNNNVVKKVVVNLVVK......",
    "..KUUNUULLUUUUUUUUUUNNUUNUUUUUUUUUUUNNUUUUUNNVVKTTKVVVNNVVKK....",
    ".KNNNUNNUULLUUNUUUUUUUNNUUUUUUUUNUUUUUNNUUNNVVVKTTTKVVVVNVVVK...",
    ".KVVNNNUNNUULNUUUUUUUUUUNNUUUUUNUUUUUUUUNNNVVVKTTTTTKVVVVNLVVK..",
    ".KVVVVNNNUNNUNLLUUUUUUUUUUNNUUUNUUUUUUUUUNNVVKTTTjTTTKVVVVNLVVK.",
    "KVVVVVVVNNNUNNUUUUUUUNUUUUUUNNNUUUUUUUUUNNVVVKTjjjTTTTKKVVVNLVVK",
    "KVVVVVVVVVNNNUNNUUUUNUUUUUUUUUNNUUUUUUUUNVVVKjjGGjTTTTHHKVVVNLVK",
    "KVVVVVVVVVVVNNNUNNUUNUUUUUUUUUUUNNUUUUUNNVVKjGHGGjTTHHTTHKVVVNK.",
    ".KKVVVVVVVVVVVNNNUNNUUUUUUUUNUUUUUNNUUNNVVVKGGHGGjHHTTOOHJKVVVK.",
    "...KKVVVVVVVVVVVNNNNNNUUUUUNUUUUUUUUNNNVVVKGGGHHHjTTOOTTHJKKVK..",
    ".....KKVVVVVVVVVVVNNNNNNUUUNUUUUUUUUUNNVVVKGGHHGGjOOTTTTHJK.K...",
    "......KKKVVVVVVVVVVVNNNNNNNUUUUUUUUUNNVVVKjHHGHGGjTTTTHHHJK.....",
    "......KJJKKVVVVVVVVVVVNNNNNNUUUUUUUUNVVVKTjGGGHjjjTTHHTTHJK.....",
    "......KJHHJKKVVVVVVVVVVVNNNNNNUUUUUNNVVVKHjGGjjjTTHHTTOOHJK.....",
    "......KJJJHHJKKVVVVVVVVVVVNNNNNNUUUNVVVKTTjjjjTTHHTTOOTTHJK.....",
    "......KJJJJJHHJKKVVVVVVVVVVVNNNNNNNVVVKTOOjjTTHHTTOOTTTTHJK.....",
    "......KJJJJJJJHHJKKKVVVVVVVVVVNNNNNVVVKOTTTTHHTTOOTjjTHHHJK.....",
    "......KJJJJJJJJJHHJJKKVVVVVVVVVVNNVVVKTTTTHHTTOOTjjjjHTTHJK.....",
    "......KJHHJJJJJJJJHHJJKKVVVVVVVVNVVVVKTTHHTTOOTjjjHHjTOOHJK.....",
    "......KJJJHHJJJJJJJJHHJJKKVVVVVVVVVVKTHHTTOOTjjjHHHHjOTTHJK.....",
    "......KJJJJJHHJJJJJJJJHHJJKKVVVVVVVKHHTTOOTjjjHHJHHHjTTTHJK.....",
    "......KJJJJJJJHHJJJJJJJJHHJJKKVVVVVKTTOOTjjjOHHHJHjHjTHHHJK.....",
    "......KJJJJJJJJJHHJJJJJJJJHHJJKKVVKjOOTTTjHHOHHHjjHHjHTTHJK.....",
    "......KJHHJJJJJJJJHHJJJJJJJJHHJJKKJjTTTTHjHHOHjjJHHHjTOOHJK.....",
    "......KJJJHHJJJJJJJJHHJJJJJJJJHHJJJjTTHHTjHHjjHHJHHHjOTTHJK.....",
    "......KJJJJJHHJJJJJJJJHHJJJJJJJJHHJjHHTTOjjjOHHHJHHHjTTTHJK.....",
    "......KJJJJJJJHHJJJJJJJJHHJJJJJJJJHjTTOOTjHHOHHHYYHHjTHHHJK.....",
    "......KjJJJJJJJJHHJJJJJJJJHHJJJJJJJjOOTTTjHHOHHHYYHHjHTTHJK.....",
    "......KjHHJJJJJJJJHHJJJJJJJJHHJJJJJjTTTTHjHHOHHHJHHHjTOOHJK.....",
    ".......KjjHHJJJJJJJJHHJJJJJJJJHHJJJjTTHHTjHHOHHHJHjHjOTTHJK.....",
    "........KKjjHHJJJJJJJJHHJJJJJJJJHHJjHHTTOjHHOHHHjjHHjTTTHJK.....",
    "..........KKjjHHJJJJJJJJHHJJJJJJJJHjTTOOTjHHOHjjJHHHjTHHJJK.....",
    "............KKjjHHJJJJJJJJHHJJJJJJJjOOTTTjHHjjHHJHHHjHJJOK......",
    "..............KKjjHHJJJJJJJJHHJJJJJjTTTTHjjjOHHHJHjjjJOOK.......",
    "................KKjjHHJJJJJJJJHHJJJjTTHHTjHHOHHHjjjJOOKK........",
    "..................KKjjHHJJJJJJJJHHJjHHTTOjHHHHjjjJOOKK..........",
    "....................KKjjHHJJJJJJJJHjTTOOTjHHjjjJOOKK............",
    "......................KKjjHHJJJJJJJjOOTTTjjjjJOOKK..............",
    "........................KKjjHHJJJJJjTTTTHjjJOOKK................",
    "..........................KKjjHHJJJjTTHHJJOOKK..................",
    "............................KKjjHHJjHHJJOOKK....................",
    "..............................KKjjHjJJOOKK......................",
    "................................KKjJOOKK........................",
    "..................................KKKK.........................."
  ] };
  const wheel = { x: -20, y: -20, rows: [
    "................jjjjjjjjj................",
    "...............jjTTTTTTTjj...............",
    "...............jTTTTTTTTTj...............",
    "........jjj....jjjjjOjjjjj....jjj........",
    ".......jjTjjjjjOOOOOOOOOOOjjjjjTjj.......",
    "......jjTTTjOOOTTTTTTTTTTTOOOjTTTjj......",
    ".....jjTTjjOOTTTTTTTTTTTTTTTOOjjTTjj.....",
    "....jjTTjjOTTTTjjjjjjjjjjjTTTTOjjTTjj....",
    "...jjTTjOOTTTjjj..jOOOj..jjjTTTOOjTTjj...",
    "...jTTjjOTTTjj....jOOOj....jjTTTOjjTTj...",
    "...jjTjOTTTjj.....jOOOj.....jjTTTOjTjj...",
    "....jjOTTTjOOj....jOOOj....jOOjTTTOjj....",
    "....jOOTTjjOOOj...jOOOj...jOOOjjTTOOj....",
    "....jOTTjj.jOOOj..jOOOj..jOOOj.jjTTOj....",
    "....jOTTj...jOOOj.jOOOj.jOOOj...jTTOj....",
    ".jjjOTTjj....jOOOjjOOOjjOOOj....jjTTOjjj.",
    "jjTjOTTj......jOOOjOOOjOOOj......jTTOjTjj",
    "jTTjOTTj.......jOOjOOjOOOj.......jTTOjTTj",
    "jTTjOTTjjjjjjjjjjOjOjOOOjjjjjjjjjjTTOjTTj",
    "jTTjOTTjOOOOOOOOOjjjOOOjOOOOOOOOOjTTOjTTj",
    "jTTOOTTjOOOOOOOOOOjOOOjOOOOOOOOOOjTTOOTTj",
    "jTTjOTTjOOOOOOOOOOOjOjjjOOOOOOOOOjTTOjTTj",
    "jTTjOTTjjjjjjjjjjjjjjOjOjjjjjjjjjjTTOjTTj",
    "jTTjOTTj.......jOOOjOOjOOj.......jTTOjTTj",
    "jjTjOTTj......jOOOjOOOjOOOj......jTTOjTjj",
    ".jjjOTTjj....jOOOjjOOOjjOOOj....jjTTOjjj.",
    "....jOTTj...jOOOj.jOOOj.jOOOj...jTTOj....",
    "....jOTTjj.jOOOj..jOOOj..jOOOj.jjTTOj....",
    "....jOOTTjjOOOj...jOOOj...jOOOjjTTOOj....",
    "....jjOTTTjOOj....jOOOj....jOOjTTTOjj....",
    "...jjTjOTTTjj.....jOOOj.....jjTTTOjTjj...",
    "...jTTjjOTTTjj....jOOOj....jjTTTOjjTTj...",
    "...jjTTjOOTTTjjj..jOOOj..jjjTTTOOjTTjj...",
    "....jjTTjjOTTTTjjjjjjjjjjjTTTTOjjTTjj....",
    ".....jjTTjjOOTTTTTTTTTTTTTTTOOjjTTjj.....",
    "......jjTTTjOOOTTTTTTTTTTTOOOjTTTjj......",
    ".......jjTjjjjjOOOOOOOOOOOjjjjjTjj.......",
    "........jjj....jjjjjOjjjjj....jjj........",
    "...............jTTTTTTTTTj...............",
    "...............jjTTTTTTTjj...............",
    "................jjjjjjjjj................"
  ] };
  const hub = { x: 11, y: 37, rows: [
    "....KKKKK....",
    "..KKIIITTKK..",
    ".KTIIIIITTJK.",
    ".KIIIIISTTOK.",
    "KTIIIIISSTOJK",
    "KTISIWISSDOJK",
    "KTTSIISSADOJK",
    "KTTASSSAADJHK",
    "KOOTAAAADJJHK",
    ".KOOODDDJJHK.",
    ".KJJJJJJHHHK.",
    "..KKHHHHHKK..",
    "....KKKKK...."
  ] };
  const drop = { x: -1, y: -1, rows: [
    ".n.",
    "dnd",
    ".d."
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
    const t = frame % 64;
    paint(mill);
    const angle = t*Math.PI/32;
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const back of [true,false]) {
      for (let y=-24;y<=24;y++) for (let x=-19;x<=19;x++) {
        const u=x/0.83, v=y-x*0.32;
        const i=Math.round(u*c+v*s)-wheel.x;
        const j=Math.round(v*c-u*s)-wheel.y;
        const color = wheel.rows[j]?.[i];
        if (!color || color===".") continue;
        if (back) {
          disc("K",17+x,43+y,1);
          line("j",17+x,43+y,21+x,41+y);
        }
        else dot(17+x,43+y,color);
      }
    }
    paint(hub);
    for (let i=0;i<4;i++) {
      const k=(t+i*2)%8;
      const x=17-k-i*2;
      const y=62-Math.round((8-k)*k*(i%2+1)/5);
      paint(drop,x,y);
    }
    return canvas;
  };
})();
return waterwheel_iso;
},
function(){
const snowflake_iso = (() => {
  // 六花の結晶　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const crystal = { x: -31, y: -31, rows: [
    ".............................KKKKK.............................",
    "............................KbbdbbK............................",
    "............................KbdddbK............................",
    "............................KddWddK............................",
    "............................KdnnndK............................",
    "............................KddnddK............................",
    "............................KddnddK............................",
    ".......................KKK..KddnddK..KKK.......................",
    "......................KcdcKKKddnddKKKcdcK......................",
    "......................KdnddcKddnddKcddndK......................",
    "......................KcdnndcddnddcdnndcK......................",
    "......................KccddndcdndcdnddccK......................",
    "......................KacccdnddcddndcccaK......................",
    "...........KKK........KaaaccdncdnndccaaaK........KKK...........",
    ".KKKKK....KcdcK........KaaaccddnddccaaaK........KcdcK....KKKKK.",
    "KbbdbbKK..KdndK........KcdcacdcdcdcacdcK........KdndK..KKbbdbbK",
    "KbddddbbKKKdndcK.......KdndcaddnddacdndK.......KcdndKKKbbddddbK",
    "KddWndddbbKcdndK..KKK..KcdndcddnddcdndcK..KKK..KdndcKbbdddnWddK",
    "KbdnnnddddbbdndK.KcdcK.KccdndcdndcdndccK.KcdcK.KdndbbddddnnndbK",
    "KbbdndnndddddndK.KdndK.KaccdndcncdndccaK.KdndK.KdndddddnndndbbK",
    "KcbbddddnndddndcKKdndcKKaaccdndcdndccaaKKcdndKKcdndddnnddddbbcK",
    "KaccbbddddnncdndbbcdndK.KaaccdcdndccaaK.KdndcbbcddcnnddddbbccaK",
    "KaaaccbbdcddddndddbdndK..KaaccbbbccaaK..KdndbdddnndddcdbbccaaaK",
    ".KaaaacdddnnncdcddddndKK..KabbbnbbbaK..KKdnddddcddnnndddcaaaaK.",
    "..KKcddnnndddcddnnddndcbKKbbbnnnnnbbbKKbcdnddnnddcdddnnnddcKK..",
    "...KdnndddccbbddddncdnddbbbnnnndnnnnbbbdcddcnddddbbccdddnndK...",
    "...KcddccccaccbcdddddnbbbnnnnddcddnnnnbbbnnddddcbccaccccddcK...",
    "...KccccaaaacdddnnnncdbnnnnddddWccddnnnnbddnnnndddcaaaaccccK...",
    "...KaaaaaaaKdnnnddddcdbnndddddWWWcccddnnbdcddddnnndKaaaaaaaK...",
    "...KaaaaKKKKcdddccccbbbnndddddWWWWcccdnnbbbccccdddcKKKKaaaaK...",
    "....KKKK...KcccccaaaccbnnddddWWWWWcccdnnbccaaacccccK...KKKK....",
    "...........KaaaaaaaaaabnndddWWWWWWWccdnnbaaaaaaaaaaK...........",
    "...........KaaaaaKKKaabnnddddWWWWWcccdnnbaaKKKaaaaaK...........",
    "...........KcddcKKKKbbbnndddddWWWccccdnnbbbKKKKcddcK...........",
    "...........KdnnddddcbdbnnddddddWccccddnnbdbcddddnndK...........",
    "....KKKK...KcddnnnndddbnnndddddcccdddnnnbdcdnnnnddcK...KKKK....",
    "...KcddcKKKKcccddddnnnbbnnnndddcdddnnnnbbndnddddcccKKKKcddcK...",
    "...KdnndddcKbbbdddcdddcdbbnnnndddnnnnbbddndccdddbbbKcdddnndK...",
    "...KcddnnndddcdddnndndcbccbbnnnnnnnbbccbcdndnndddcdddnnnddcK...",
    "...KcccdddnnnddcndddndccaaccbbnnnbbccaaccdndddncdcnnndddcccK...",
    "...KaabbbcdddnndddddndaaaaaaccbbbccaaaaaadndddddnddddcbbbaaK...",
    "..KKbbbddddncddcdbcdndaaKKaacdndcdcaaKKaadndcbddndcnddddbbbKK..",
    ".KbbbddddnnddndcccdndcKK..KcdndcdndcK..KKcdndcccdnddnnddddbbbK.",
    "KbbdnddnnddddndcaadndcK..KcdndcncdndcK..KcdndaacdnddddnnddndbbK",
    "KbdnnnnddddbdndaaacdcaK.KcdndcdndcdndcK.KacdcaaadndbddddnnnndbK",
    "KddWnddddbccdndaKKcccaKKcdndcddnddcdndcKKacccKKadndccbddddnWddK",
    "KbdddddbccadndcK.KaaaK.KdndccddnddccdndK.KaaaK.KcdndaccbdddddbK",
    "KbbddbccaaadndcK.KaaaK.KcdccadcdcdaccdcK.KaaaK.KcdndaaaccbddbbK",
    "KcccccaaaaKcdcaK..KKK..KcccacddnddcacccK..KKK..KacdcKaaaacccccK",
    "KaaaaaaaKKKcccaK.......KaaacdnndcndcaaaK.......KacccKKKaaaaaaaK",
    "KaaaaaKK..KaaaK........KaacdnddcddndcaaK........KaaaK..KKaaaaaK",
    ".KKKKK....KaaaK........KcddndcdndcdnddcK........KaaaK....KKKKK.",
    "...........KKK........KcdnndcddnddcdnndcK........KKK...........",
    "......................KdnddccddnddccddndK......................",
    "......................KcdcccaddnddacccdcK......................",
    "......................KcccaaaddnddaaacccK......................",
    "......................KaaaaaKddnddKaaaaaK......................",
    "......................KaaaKKKddnddKKKaaaK......................",
    ".......................KKK..KdnnndK..KKK.......................",
    "............................KddWddK............................",
    "............................KbdddbK............................",
    "............................KbbdbbK............................",
    "............................KcccccK............................",
    "............................KaaaaaK............................",
    "............................KaaaaaK............................",
    ".............................KKKKK............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 39, 1, 1);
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
    const t = frame % 42;
    const frost = Math.min(28,Math.max(0,t-3));
    each(crystal,(x,y,c)=>{
      const r = Math.round(Math.hypot(x,y/0.86)*0.8);
      let color = c;
      if (r<=frost && t<37 && c!=="K") {
        if (c==="a") color="b";
        else if (r>frost-3 || c==="n") color="W";
        else color="n";
      }
      dot(x,y,color);
    });
    if (t>=26 && t<35) {
      for (let i=0;i<6;i++) {
        const a = i*Math.PI/3;
        star(Math.round(31*Math.sin(a)),-Math.round(27*Math.cos(a)),4-Math.abs(t-30),"W");
      }
    }
    return canvas;
  };
})();
return snowflake_iso;
},
function(){
const weathervane_iso = (() => {
  // 風見鶏　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", E: "#bf1c39", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", m: "#571e33",
    F: "#f19c68"
  };
  const vane = { x: -1, y: 5, rows: [
    "......KKKKKKK.......................................................",
    ".....KDDDDDDDKK.....................................................",
    "....KDDDDDBBBDDK....................................................",
    "...KDDBSSSSSBBDDK...................................................",
    "..KDDSSBBBBBBBBBDKK.................................................",
    ".KDDSBBBBBBBBBBBBDDK................................................",
    ".KDDBBBBDDDBBBBBBBDDK...............................................",
    ".KDBBDDDDDDDDBBBBBBDK....KKKKKKKKKKK................................",
    ".KDDDDDKKKKDDDDBBBBDDK.KKBBBBBBBBBBBKK..............................",
    "KDDDDKK.KDDDDDDDDBBBDKKBBBBBBBBBBBBBBBKK............................",
    "KDDDK..KDDDBBBDDDDBBDBBBBBBBBBBBBBBBBBBDK...........................",
    "KDKK..KDDDBDDDBBBDDDBBBBBBBBBBBBBBBBBBBBDK..........................",
    ".K....KDDBDDDDDDDBBBBBBBBBBBDBBBBBBBBBBBDDK.........................",
    ".....KDDBDDDDDDDDBBBBBBBBBBBBBDDBBBBBBBBDDDK........................",
    ".....KDBDDDDDKDDDBBSSSSSSSBBBBBDDDBBBBBBDDDKK.......................",
    ".....KBDDDKKKDDBBBBBBBBBBBSSBBBBBDDBBBBBDDDKK.......................",
    "....KDDDDK..KDDBDDBBBBBBBBBBSSBBBDDDBBBBDDDKK.......................",
    "....KDDDK..KDDBDBDBBBBBBBBBBBBBBBBDDDBBDDDDKKK......................",
    "..KKDDKK...KDDBDBBDDBBBBBBBBBBBBBBDDDBDDDDDKKK......................",
    ".KHKDKKKK.KDDBDDBBDDDBKKBBBBBBBBBBDDDDDDDDKKKK......................",
    ".KYYKHHHHKKDDDDDDBBDDDDBKKBBBBBBBDDDDDDDDDKKK.......................",
    "..KHOYYYYHHKDDDDDBBBDDDKKDDDDDDDDDDDDDDDDKKKK.......................",
    "...KOOOOOYYKDDDDDDBBBDKDDDDDDDDDDDDDDDDDKKKKK.......................",
    "....KOOOOOOOKDDKKKDDBBBDDDDDDDDDDDDDDDKKKKKK........................",
    "....KHOOOOOOKDK...KDDDDDDDDDDDDDDDDDDKKKKKK.........................",
    "...KOOHGGOOOOKHK...KDDDDDDDDDDDDDDDKKKKKKK..........................",
    "...KGGHOOGGGOOYK....KKDDDDDDDDDDKKKKKKKKK...........................",
    "..KHOOGHOOOOGGOYKKKK.KKKKKKKKKKKKKKKKKKK............................",
    "...KHHHOOOOOOOOYHOOOKKKKKKKKKKKKKKKKKKOK............................",
    "....KHOOOOOOOOOHYGOOOOOOOKKKKKKKKKKKOOK.............................",
    "...KHOOOOOOGGOHHHHGGGGOOOOOOKKKK..KOOOK...........K.................",
    "..KHOOOOGGGOOHHHHHOOOOOOOOOOOOOOKKOOOOK..........KHK................",
    ".KHOOOGGOOOHHHHHHHHHHHOOOOOOOGOOOOOOOOKK.........KHYKK..............",
    "KHHHHHOOOOHHHHKKKKKHHHHHOOOOOOGGGGOOOOOOKKKK......KHYYK.............",
    ".KKKHHHHHHHHHK.....KKKKHHHHHHHOOOOOOOOOOOOOOKKKK..KHYYYKK...........",
    "....KKKKHHHKK..........KKKKHHHHHHHOOOOOOOGOOOOOOKKKHHYYYYK..........",
    "........KKK................KYYYHHHHHOOOOOOGGGGOOOOOOHYYYYYK.........",
    "..........................KYYYYYYYYHHHHHHHOOOOGGGGOOHHYYYYYKK.......",
    ".........................KYYYYYYYYYYGGOHHHHHHHOOOOGGHHYYYYYYYK......",
    ".........................KYYYYYYYYYYGGOKKKKHHHHHHHOOOHHYYYYYYYKK....",
    ".........................KYYYYYYYYYGGOOK...KKKKHHHHHHHHGGGYYYYYYK...",
    ".........................KYYYYYYYYGGOOHK.......KKKKHHHGGGGGGGGYYYK..",
    ".........................KGGYYYGGGGOOHHK...........KHGGGGGGGGGGGGGK.",
    "..........................KGGGGGGOOOHHK...........KHHGGGGGGGGGGHHHHK",
    "...........................KOOOOOOHHHK............KHGGGGGGGHHHHHKKK.",
    "............................KYHHHHHOK............KHGGGHHHHHHKKKK....",
    "............................KYYYYYGOK............KHHHHHHKKKK........",
    "............................KYYYYYGOK...........KHHHKKKK............",
    "............................KYYYYYGOK............KKK................",
    "............................KYFFFFFOK...............................",
    "...........................KFYYYYYYYFK..............................",
    "..........................KFYYYYYYYYYFK.............................",
    ".........................KYYYYYYYYYYYYYK............................",
    ".........................KGYYYYYYYYYYYHK............................",
    ".........................KOYYYYYYYYYYOHK............................",
    ".........................KOGYYYYYYYGOHHK............................",
    "..........................KGGGYYYYGOHHK.............................",
    "...........................KGGGGGGOOHK..............................",
    "............................KKGGGGOKK...............................",
    "..............................KKKKK................................."
  ] };
  const cock = { x: 28, y: -3, rows: [
    "..........KKKKK................",
    ".........KRRRRRK...............",
    "........KRRRRRRRKKKKK..........",
    "........KRRPPPRRRRRRRK.........",
    "....KKKKRRPRRRRRRRRRRRK........",
    "...KRRRRRPRRRRRRRRRRRRK........",
    "..KRRRPRRRRRRRRRRRRRRREK.......",
    "..KRRPRRRRRRRRRRRRRRRREK.......",
    ".KRRPRRRRRRRRRRRRRRRREEK.......",
    ".KRRRRRRRRRRRRERRRRREEK........",
    ".KRRRRRRRERREEEERRREEEK........",
    "..KRRRRREEEEEEESEEEEEK.........",
    "..KERRREEESSSKKKBBBBK..........",
    ".KSSEEEEESSKKKKKKKBBDK.........",
    ".KSSDDDDDDDKKKYYKKOOOKKK.......",
    ".KSDDDDDBBBKKKYYKKOGGGOOKK.....",
    ".KSDDDDDBBBKKKKKKKOGGGGGGOK....",
    ".KBDDDDBBBBKKKKKKKGGGGGGGGGKK..",
    ".KDDDDDBBBBBBKKKBBGGGGGGGGGGOK.",
    ".KDDDDBBBBBBBBBBBRRROOOOOOOOOOK",
    ".KDDDDBBBBDBBBBBRRRREOOOOOOKKK.",
    "KDDDDBBDDDBBBBBRRRRREmKKKKK....",
    "KDDDDDDDDDBBBBBRRRRREmK........",
    ".KKKDDDDDBBBBBBRRRREEmK........",
    "...KDDDDDBBBDBBERREEEmK........",
    "..KDDDDDBBDDDBBEEEEEmmK........",
    "..KDDDDDDDDDDBBBEEEmmK.........",
    ".KDDDDDDDDDDBBBBDmmmK..........",
    "..KKKKKDDDDDBBBDDKKK...........",
    ".....KDDDDDDBBDDK..............",
    ".....KDDDDDDBDDDK..............",
    ".....KDDDDDDDDDK...............",
    "....KDDDDDDDDDK................",
    "....KDDDDDDDDK.................",
    ".....KKKKKKKK.................."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const wind = Math.sin(t*Math.PI/12)*(0.6+0.4*Math.sin(t*Math.PI/24));
    paint(vane);
    turn(cock,37,22,0.18*wind*180/Math.PI,Math.round(wind),0);
    return canvas;
  };
})();
return weathervane_iso;
},
function(){
const puzzle_iso = (() => {
  // 最後のピース　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 95;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    o: "#ff6b22", d: "#64ceff", F: "#fff2ce", J: "#aa5128",
    n: "#bcf4ff"
  };
  const board = { x: -32, y: -28, rows: [
    "..................KKKKK.................................",
    ".................KWWWWWKK...............................",
    ".................KWWWWWWWKK.............................",
    "................KWWWWWWWWWWKKK..........................",
    "................KWWWWWWWWWWWWWKK........................",
    "...............KWWWWWWWWWWWWWWWWKK......................",
    "...............KWWWWWWWWWWWWWWWWnnKKK...................",
    "..............KWWWWWWWdddWWWWWWWnnnnnKK.................",
    "..............KWWWWWWddddddWWWWdddnnnnnKK...............",
    ".............KnnndWWWddddddddWWdddddnnnnnK..............",
    ".............KnndddddddddddddddddddddddnnK..............",
    "............KnnndddddddddddddddddddddddddK..............",
    "............KnndddddddddddddddddddddddddbK..............",
    "...........KnnndddddddddddddddddddddddddbK..............",
    "...........KnndddddddddddddddddddddddddbbK..............",
    "..........KnnndddddddddddddddddddddddddbbK..............",
    "..........KnndddddddddddddddddddddddddcccK..............",
    ".........KnnnddddddddddddddddddddddddcccccK.............",
    ".........KnnddddddddddddddddddddddddcccccccK............",
    "........KnnndddddddddddddddddddddddccccccccK............",
    "........KnndddddddddddddddddddddddcccccccccK............",
    ".......KnnnddddddddddddddddddddddccccccccccK............",
    ".......KnnddddddddddddddddddddddcccccccccccK............",
    "......KnnndddddddddddddddddddddcccccccccccbK............",
    "......KnndddddddddddddddddddddcccccccccccbbK............",
    ".....KnnnddddddddddddddddddddcccccbbbbbbbbbK............",
    ".....KnnddddddddddddddddddddcccccbbbbbbbbbbK............",
    "....KnnndddddddddddddddddddccccccbbbbbbbbbbK............",
    "....KnndddddddddddddddddddccccccbbbbbbbbbbaK............",
    "...KnnnddddddddddddddddddccccccccccbbbbbbaK.............",
    "...KnnddddddddddddddddddcccccccccccccaaaaK..............",
    "..KnnndddddddddddddddddccccccccccccccKKKK...............",
    "..KnndddddddddddddddddcccccccccccccccK..................",
    ".KnnnddddddddddddddddccccccccccccccccK..................",
    ".KnnddddddddddddddddcccccccccccccccccK..................",
    "KnnndddddddddddddddccccccccccccccccccK..........KKK.....",
    "KbbbddddddddddddddccccccccccccccccccccK........KcccKK...",
    "KbbbbbdddddddddddccccccccccccccccccccccKK....KKccccccKK.",
    "KbbbbbbbddddddddcccccccccccccccccccccccccKKKKccccccccbbK",
    "KbbbbbbbbbdddddcccccccccccccccccccccccccccccccccccccbbbK",
    "KbbbbbbbbbbbbdccccccccccccccccccccccccccccccccccccccbbbK",
    "KbbbbbbbbbbbbbbccccccccccccccccccccccccccccccccccccbbbbK",
    "KabbbbbbbbbbbbbbbccccccccccccccccccccccccccccccccccbbbbK",
    ".KabbbbbbbbbbbbbbbbbccccccccccccccccccccccccccccccbbbbbK",
    "..KaaabbbbbbbbbbbbbbbbccccccccccccccccccccccccccccbbbbbK",
    "...KKKaabbbbbbbbbbbbbbbbcccccccccccccccccccccccccbbbbbaK",
    "......KKaabbbbbbbbbbbbbbbbcccccccccccccccccccccccbbbbbK.",
    "........KKaaabbbbbbbbbbbbbbbbcccccccccccccccccccbbbbbaK.",
    "..........KKKaabbbbbbbbbbbbbbbbcccccccccccccccccbbbbbK..",
    ".............KKaabbbbbbbbbbbbbbbbccccccccccccccbbbbbaK..",
    "...............KKaabbbbbbbbbbbbbbbbccccccccccccbbbbbK...",
    ".................KKaaabbbbbbbbbbbbbbbbccccccccbbbbbaK...",
    "...................KKKaabbbbbbbbbbbbbbbbccccccbbbbbK....",
    "......................KKaabbbbbbbbbbbbbbbbcccbbbbbaK....",
    "........................KKaabbbbbbbbbbbbbbbbbbbbbbK.....",
    "..........................KKaaabbbbbbbbbbbbbbbbbbaK.....",
    "............................KKKaabbbbbbbbbbbbbbbbK......",
    "...............................KKaabbbbbbbbbbbbbaK......",
    ".................................KKaaabbbbbbbbbbK.......",
    "...................................KKKaabbbbbbbaK.......",
    "......................................KKaabbbbbK........",
    "........................................KKaaaaaK........",
    "..........................................KKKKK........."
  ] };
  const tab = { x: -1, y: -19, rows: [
    "..........KK......................",
    ".........KYYKKK...................",
    ".........KYYYYYKK.................",
    "........KYYGGGYYYKK...............",
    "........KYYGGGGGYYYKK.............",
    ".......KYYGGGFFFFGGYYKKK..........",
    ".......KYYYGGGFFFFFGGYYYKK........",
    ".......KJJYYGGGGGFFFFGGYYYKK......",
    ".......KJJJYGGGGGGGFFFFFGYYYKKK...",
    ".......KJJJJYGGGGGGGGFFFGGGGYYYK..",
    ".......KJJJJYGGGGGGGGGGGGGGGGGYYK.",
    ".......KJJJJYYGGGGGGGGGGGGGGGGGJJK",
    ".......KHHJJYYGGGGGGGGGGGGGGGGGJJK",
    "........KKHJYYooooooooooooooooJJJK",
    "..........KYYoooooooooooooooooJJJK",
    "...KKKKKKKYYoooooooooooooooooJJJJK",
    "..KYYYYYYYYooooooooooooooooooJJJJK",
    ".KYYYYYYooooooooooooooooooooJJJJJK",
    ".KYYooooooooooooooooooooooooJJJJHK",
    "KYYYYooooooooooooooooooooooJJJJJK.",
    "KJJJYYYooooooooooooooooooooJJJJHK.",
    "KJJJJJYoooooooooooooooooooJJJJJK..",
    "KJJJJJYYooooooooooooooooooJJJJHK..",
    "KJJJJJYooooooooooooooooooJJJJJK...",
    "KJJJJJYooooooooooooooooooJJJJHK...",
    "KHHHJJYoooooooooooYoooooJJJJJK....",
    ".KKKHHYYoooooooYYYYYYoooJJJJHK....",
    "....KKJYYooooooYYJJJYYYJJJJJK.....",
    ".....KJJYYYooYYYJJJJJJYJJJJHK.....",
    ".....KJJJJYYYYJJJJJJJJJJJJJK......",
    ".....KJJJJJJJJJJJJJJJJJJJJHK......",
    ".....KJJJJJJJJJJJJJJJJJJJJK.......",
    ".....KHJJJJJJJJJJHHHJJJJJHK.......",
    "......KHJJJJJJJJHKKKHHJJJK........",
    ".......KHHJJJJHHK...KKHHHK........",
    "........KKHHHHKK......KKK.........",
    "..........KKKK...................."
  ] };
  const inset = { x: -1, y: -19, rows: [
    "..........HH......................",
    ".........HYYHHH...................",
    ".........HYYYYYHH.................",
    "........HYYGGGYYYHH...............",
    "........HYYGGGGGYYYHH.............",
    ".......HYYGGGFFFFGGYYHHH..........",
    ".......HYYYGGGFFFFFGGYYYHH........",
    "........HHYYGGGGGFFFFGGYYYHH......",
    "..........HYGGGGGGGFFFFFGYYYHHH...",
    "...........HYGGGGGGGGFFFGGGGYYYH..",
    "...........HYGGGGGGGGGGGGGGGGGYYH.",
    "...........HYYGGGGGGGGGGGGGGGGGJJH",
    "...........HYYGGGGGGGGGGGGGGGGGJJH",
    "...........HYYooooooooooooooooJJHK",
    "..........HYYoooooooooooooooooJJHK",
    "...HHHHHHHYYoooooooooooooooooJJHJK",
    "..HYYYYYYYYooooooooooooooooooJJHJK",
    ".HYYYYYYooooooooooooooooooooJJHJJK",
    ".HYYooooooooooooooooooooooooJJHJHK",
    "HYYYYooooooooooooooooooooooJJHJJK.",
    ".HHHYYYooooooooooooooooooooJJHJHK.",
    "....HHYoooooooooooooooooooJJHJJK..",
    ".....HYYooooooooooooooooooJJHJHK..",
    ".....HYooooooooooooooooooJJHJJK...",
    ".....HYooooooooooooooooooJJHJHK...",
    ".....HYoooooooooooYoooooJJHJJK....",
    ".....HYYoooooooYYYYYYoooJJHJHK....",
    "......HYYooooooYYHHHYYYJJHJJK.....",
    ".......HYYYooYYYH...HHYJJHJHK.....",
    "........HHYYYYHH......HHHJJK......",
    "..........HHHH..........JJHK......",
    ".......................JJJK.......",
    ".......................JJHK.......",
    "......................JJJK........",
    "......................HHHK........",
    "......................KKK........."
  ] };
  const seam = { x: 0, y: -18, rows: [
    ".........WW.............",
    ".........WW.............",
    "........WW..............",
    "........WW..............",
    ".......WW...............",
    ".......WWW..............",
    ".........WW.............",
    "..........W.............",
    "...........W............",
    "...........W............",
    "...........WW...........",
    "...........WW...........",
    "...........WW...........",
    "..........WW............",
    ".........WW.............",
    "..WWWWWWWW..............",
    ".WWWWWW.................",
    ".WW.....................",
    "WWWW....................",
    "...WWW..................",
    ".....W..................",
    ".....WW.................",
    ".....W..................",
    ".....W..................",
    ".....W...........W......",
    ".....WW.......WWWWWW....",
    "......WW......WW...WWW..",
    ".......WWW..WWW......WWW",
    ".........WWWW..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 45, 1, 1);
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
    paint(board);
    const separation = Math.min(1,Math.max(0,Math.max(17-t,t-37)/10));
    const gap = Math.round(11*separation);
    paint(gap===0 ? inset : tab,gap,-gap);
    if (t>=17 && t<=22) paint(seam);
    if (t>=19 && t<26) star(8,-6,4-Math.abs(t-22),"W");
    return canvas;
  };
})();
return puzzle_iso;
},
function(){
const phone_iso = (() => {
  // 着信の受話器　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", Y: "#fff28a", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", X: "#3bd7bf", z: "#9cffe7",
    Q: "#0b5263"
  };
  const phone = { x: -2, y: -1, rows: [
    ".................KK.............................................",
    "..............KKKVVK............................................",
    "..........KKKKVVNUUVKK..........................................",
    "........KKVNNNUUUUUUVVK.........................................",
    ".......KNNNUUUULLLUUUVVK........................................",
    "......KVNUULLLLLLLLLUUVVK.......................................",
    "......KNNULLLLLLYYLLLLUVK.......................................",
    ".....KVNUULLLYYYLLLLLLUVVK......................................",
    "....KVNNULLLYLLLLLLLLLUUVK......................................",
    "....KVNUULLYLLLLLLLLLLUUVK......................................",
    "...KVNNULLYLLLLLLLLLLLLUVVK.....................................",
    "..KVVNULLYLLLLLLLLLLLLLUNVK.....................................",
    "..KVNNULYLLLLLLLLLLLLLLUUVK.....................................",
    ".KVVNULLLLLLLLLLLLLLLLLUUVVK....................................",
    ".KVNNUULLLLLLLLLLLLLLUUUUVVK....................................",
    "KVVNNUULLLLLLLLLLLLUUUUUNNVK....................................",
    "KVVNNUUULLLLLLLLUUUUUUUNNNVVK...................................",
    "KVVNNNUULLLLLLUUUUUUUUNNNVVVK...................................",
    "KVVVNNULULLUUUUUUUUUUNNNNVVNK...................................",
    "KVVVNNULUUUUUUUUUUUNNNNNVVNK....................................",
    "KVVVNNUULUUUUUUUUNNNNNVVVVVK....................................",
    "KVVVNNUULUUUVUNNNNNNVVVVVNK.....................................",
    "KVVVVNUUULUUUVNNNNVVVVVVNK......................................",
    "KVVVVNNUULUUUUVNVVVVVVNNVK......................................",
    "KVNVVNNUULUUUUNVVVVVNNVVK.......................................",
    "KVVVVNNUUULUUUUNVVVVVVVK........................................",
    "KVVNVVNNUULUUUUNNVVVVKK.........................................",
    ".KVVVVNNUUULUUUUNVVVVK..........................................",
    ".KVVVVNNNUULUUUUNNVVVVK.........................................",
    "..KVNVVNNNUULUUUUNNVVVVK........................................",
    "..KVVVVVNNUUULUUUUNNVVVK........................................",
    "..KVVVVVNNNUUULUUUUNVVVVK.......................................",
    "...KVNVVVNNNUUULUUUUNVVVVKK..................KKKK...............",
    "...KVVVVVVNNNUUULUUUUNVVVVVK............KKKKKVVVVKK.............",
    "...KVVNVVVVNNUUULUUUUNNVVVVVK.........KKVVUUUUUUUVVKK...........",
    "....KVVVVVVNNNUUULUUUUNNNVVVVK.......KVVVULLLLLLLUUVVK..........",
    "....KVVNVVVVNNNUUULUUUUNNNVVVVKK....KVVVULLLLLLLLLLUVVKK........",
    ".....KVVNVVVVNNUUUULUUUUNNNVVVVVK.KKVVVULLLYYYYYYLLLLUVVKK......",
    ".....KVVVNVVVVNNUUUULUUUUNNNNVVVVKVVVVULLYYLLLLLLYYLLLUUVVKK....",
    "......KVVVNVVVNNNUUUULLUUUUNNNVVVVVVUULLYLLLLLLLLLLYYLLLUVVVK...",
    ".......KVVVNVVVNNNUUUUULUUUUNNNVVVVUULLLLLLLLLLLLLLLLLLLLLUVVK..",
    "........KVVVNVVVNNNNUUUULUUUUUNNNVUULLLLLLLLLLLLLLLLLLLLLLLUVK..",
    ".........KVVVVVVVNNNNUUUULLUUUUUNUUVLLLLLLLLLLLLLLLLLLLLLLUUVVK.",
    "..........KVVNVVVVVNNNUUUUULLUUUUUUUVLLLLLLLLLLLLLLLLLLLLUUUVVK.",
    "...........KVVNVVVVVNNNUUUUUULLUUUUUUVLLLLLLLLLLLLLLLLLLUUUUNVK.",
    "...........KVVVNVVVVVNNNNUUUUUULLUUUUUVULLLLLLLLLLLLLLLUUUUUNVK.",
    "............KVVVNVVVVVVNNNUUUUUUULLUUUVUULLLLLLLLLLLLLUUUUUNNVVK",
    ".............KVVVNVVVVVVNNNUUNNUUUULLUUVUUULLLLLLLLLUUUUUUNNNVVK",
    "..............KVVVNVVVVVVNNNNUUNNNUUUUUUVVUUULLLUUUUUUUUUNNNVVVK",
    "...............KVVVNNVVVVVVNNNUUUUNNUUUUUUVVUUUUUUUUUUUUNNNVVVNK",
    "................KVVVVNNVVVVVNNNNUUUUNNNUUUUUVVUUUUUUUUUNNNVVVNK.",
    ".................KVVVVVNVVVVVNNNNNUUUUUNNNNNNNVVUUUUUVVVVVVVNVK.",
    "..................KKVVVVNNVVVVVNNNNNNUUUUUUUUUUUVVVVVNNVVVVVVK..",
    "....................KKVVVVNNVVVVVNNNNNNNUUUUUUUUUNNNNNVVVVVNK...",
    "......................KVVVVVNVVVVVVVNNNNNNUUUNNNNNNNVVVVVVNK....",
    ".......................KKVVVVNNVVVVVVVVVNNNNNNNNNVVVVVVVVNVK....",
    ".........................KKVVVVNNVVVVVVVVVVNNNVVVVVVVVVVNVK.....",
    "...........................KVVVVVNNNVVVVVVVVVVVVVVVVVVNNVK......",
    "............................KKVVVVVVNNNNVVVVVVVVVVVNNNVVK.......",
    "..............................KKVVVVVVVVNNNNVVVVNNNVVVVK........",
    "................................KKKVVVVVVVVVNNNNVVVVVKK.........",
    "...................................KKKKVVVVVVVVVVVKKK...........",
    ".......................................KKKKVVVVKKK..............",
    "...........................................KKKK................."
  ] };
  const first = { x: 26, y: 10, rows: [
    "....KKKK...............",
    "..KKQQQQKKK............",
    ".KQXXXXXXQQKK..........",
    ".KQXzzzzzzXXQKK........",
    "KQQXXXXXXXzzXXQK.......",
    ".KQQQQQXXXXXzzXQK......",
    ".KQQQQQQQXXXXXXXQK.....",
    "..KKQQQQQQQXXXXXXQK....",
    "....KKKKQQQQXXXXXXQK...",
    "........KKQQQXXXXXQK...",
    "..........KQQQXXXXXQK..",
    "...........KQQQXXXXQK..",
    "............KQQXXXXQQK.",
    ".............KQQXXXXQK.",
    ".............KQQXXXXQK.",
    "..............KQQXXXQQK",
    "..............KQQXXXQQK",
    "..............KQQXXXQQK",
    "..............KQQXXXQQK",
    "...............KQQQQQK.",
    "...............KQQQQQK.",
    "................KKQKK..",
    "..................K...."
  ] };
  const second = { x: 26, y: -1, rows: [
    "....KKKKKK........................",
    "..KKQQQQQQKKK.....................",
    ".KQXXXXXXXXQQKKK..................",
    ".KQXzzzzzzXXXXQQKK................",
    "KQQXXXXXXXzzXXXXXQKK..............",
    ".KQQQQQQQXXXzzXXXXXQK.............",
    ".KQQQQQQQQQQXXXXXXXXQKK...........",
    "..KKQQQQQQQQQQXXXXXXXXQK..........",
    "....KKKKKKQQQQQQXXXXXXXQK.........",
    "..........KKKQQQQQXXXXXQK.........",
    ".............KKQQQQXXXXXQKK.......",
    "...............KKQQQXXXXXXQK......",
    ".................KQQQXXXXXQK......",
    "..................KQQQXXXXXQK.....",
    "...................KQQQXXXXQK.....",
    "....................KQQQXXXXQK....",
    ".....................KQQXXXXXQK...",
    "......................KQQXXXXQK...",
    "......................KQQXXXXQQK..",
    ".......................KQQXXXXQK..",
    ".......................KQQXXXXQK..",
    "........................KQQXXXQQK.",
    "........................KQQXXXXQK.",
    "........................KQQXXXXQK.",
    "........................KQQXXXXQQK",
    ".........................KQQXXXQQK",
    ".........................KQQXXXQQK",
    ".........................KQQXXXQQK",
    ".........................KQQXXXQQK",
    ".........................KQQXXXQQK",
    ".........................KQQXXXQQK",
    "..........................KQQQQQK.",
    "..........................KQQQQQK.",
    "...........................KKQKK..",
    ".............................K...."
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
    const ring = t%12;
    const active = t<24;
    const jitter = active ? [0,1,0,-1][t%4] : 0;
    turn(phone,24,29,0.075*jitter*180/Math.PI,jitter,0,true);
    if (active && ring<9) paint(first,3,-3);
    if (active && ring>2 && ring<11) paint(second,3,-3);
    return canvas;
  };
})();
return phone_iso;
}
]);
