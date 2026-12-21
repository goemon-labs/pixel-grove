window.pixelBatch("121-iso",[
function(){
const gardener_iso = (() => {
  // 花屋の庭師　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", t: "#ffdab3", V: "#154336", N: "#206248",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", Q: "#0b5263"
  };
  const florist = { x: -1, y: -4, rows: [
    ".....................KKKKKKKKK.....................",
    ".................KKKKYYYYYYYYYKKKK.................",
    "...............KKYYYYYYYYYYYYYYYYGKK...............",
    ".............KKYYYYYYYYFFYYYYYYYYYGGKK.............",
    "............KYYYYYYFFFFYYYYYYYYYYYYGGGK............",
    "...........KYYYYYFFYYYYYYYYYYYYYYYYGGGGK...........",
    "..........KYYYYYFYYYYYYYYYYYYYYYYYYGGGGGK..........",
    ".........KYYYYFFYYYYYYYYYYYYYYYYYYYGGGGGGKKKK......",
    "........KYYYYFYYYYYYYYYYYYYYYYYYYYYGGGGGGOYGGKK....",
    "........MMMMMMMMMYYYYYYYYYYYYYYYYYGGGGGGGGYYYGGKK..",
    "......KMPPPPPPPPRMYYYYYYYYYYYYYYYYGGGGGGRRRRYYGGGK.",
    ".....KYMPPPPPPPPRMYYYYYYYYYYYYYYYGGGGGRRRRRRYYGGGGK",
    "...KKYYMPPPRPPPRRMYYYYYYYYYYYYYYGGGRRRRRRRRRMYGGGGK",
    "..KYYYMPRRRRYRRRERMYYYYYYYYYYYGGGRRRRRRRRRMMYYGGGGK",
    ".KYYYYMPEEEWYGEMMRMRYYYYYYRRRRRRRRRRRRRRMMMYYGGGGGK",
    "KYYYYYMPPPGYYGOPRRMRRRRRRRRRRRRRRRRRRMMMMOYYGGGGGJK",
    "KYYYYYMRRRRGGOPPREMRRRRRRRRRRRRRRRRMMMMOOOGGGGGGJK.",
    "KYYYYYMEEEMMOPPPRMMRRRRRRRRRMMMMMMMMGOOOOGGGGGJKK..",
    "KYYYYYYMPPPRRPPRRMMMMMMMMMMMMMMMMMTTOOOOGGGGJJK....",
    "KGYYYYYMRRRRERRREMGMMMMMMMMGGGGTTTOOOOOGGGJJKK.....",
    "KJGGYYYMEEEMMEEMMMGGGGGTTTTTTTTOOOOOOOGJJKKKK......",
    ".KJJGGGYMMMMMMMMMGGGGGGGGGGGOOOOOOOOJJKKKttJK......",
    "..KKJJGGGGGGGGGGGOOOOOOOOOOOOOOOOOKKKKttttttHK.....",
    "....KKKJJJJJJGGGGGGGGOOOOOOOOOKKKKJJJttttttttK.....",
    "....KOOKKKKKKKKKKKKKKKKKKKKKKKJJJJJJttttKKtttK.....",
    "...KOOOKOOOOOJJJJJJJJJJJttJJJJJJJJtttttKKWKtttK....",
    "...KOOOKJOOOOJJJJJJJJJJJtttttJJJtttttttKKKKtttK....",
    "...KOOOKJOOJOJJJJJJJJJJttttKKKtttttttttKQQKtttK....",
    "...KOOOKJJOJOJJJJJJJJJJtttKKWWKtttttttttKKttttK....",
    "...KOOOOKJJOJOJJJJJJJJttttKKWWKtttttttttttttttK....",
    "...KJOOOKJJJJOJJJJJJJJttttKKKKKttttttttPPPPtttK....",
    "...KJOOOKJJJJOJJJOJJJtttttKQQQKttttttttPPPPtttK....",
    "...KJJOOOKJJJOJJJJJJJstttttKKKtttttttttttttttK.....",
    "...KJJJOOKJJJJOJJJJJsstPPPPPPtttttttHttttttttK.....",
    "....KJJJOOKJJJJOJJJJJssPPPPPPtttHttHttttttttK......",
    "....KJJJJJOKJJJOJJJJJJsstttttttttHHttttttttK.......",
    ".....KJJJJJJKJJJOJJJJJJssstttttttttttttttsK........",
    ".....KJJJJJJJKJJJOJJJJJJssstttttttttttttsK.........",
    "......KJJJJJJJKJJJJJJJJJJJssssstttttsssKK..........",
    ".......KJJJJJJKKHHJJJJJJJJHHHHsssssHHKKWK..........",
    ".......KHJJJJKcWKKHHHHHHHHHHHHHHHHHKKWWWK..........",
    "........KKJJKKWWWWKKKHHHHHHHHHHHKKKGOWWWWK.........",
    "..........KJKccWWWbbbKKKKKKKKKKKcGGObbWWK..........",
    "...........KKccWWWbbbbbYYGccccccccOcbbWWK..........",
    "...........KKcccWWWbbbGYYGOcccccccccbbWaK..........",
    "...........KKccccWWbbbbGGOcccccccccccbaaK..........",
    "...........KKccccccbbbbcOccccccccccccbaaK..........",
    "...........KKcccccccbbbccccccccccccccbaaK..........",
    "............KcccccccbbbbcccccccccccccbaaK..........",
    "............KKccccccbbbbcccccccccccccbaK...........",
    "............KKccccccbbbbcccccccccccbbaaKK..........",
    "............KaKccccccbbbcccccccbbbbbaaKcK..........",
    "............KaKaaccccbbbcccbbbbbbbbaaaKcK..........",
    "............KabKaaaaaaaaaaabbbbbbbaaaKcbK..........",
    "............KabcKKaaaaaaaaaaaaaaaaaKKGOJJK.........",
    "............KaCcccKaaaaaaaaaaaaaaaKTTOOOJJK........",
    ".............KcccccKKKaaaaaaaaaKKKTTOOOJJJHK.......",
    ".............KccccccccKKKKKKKKKOOOOOOOJJJJHK.......",
    ".............KccccOOOOOcbK.KJOOOOOOOJJJJJHHK.......",
    ".............KcOTTTTGGGOJJK.KJJJJJJJJJJJHHK........",
    ".............KTTTGGGTTOOOJJK.KJJJJJJJJHHHK.........",
    "............KOTTTTTTTOOOJJJHK.KKKHHHHHKKK..........",
    "............KOOOOOOOOOOJJJJHK....KKKKK.............",
    "............KJOOOOOOOJJJJJHHK......................",
    ".............KJJJJJJJJJJJHHK.......................",
    "..............KJJJJJJJJHHHK........................",
    "...............KKKHHHHHKKK.........................",
    "..................KKKKK............................"
  ] };
  const bouquet = { x: 14, y: 21, rows: [
    ".............................................K....",
    "...........................................KKVK...",
    ".........................................KKVVVK...",
    "........................................KVVVVVK...",
    ".............................HHHHHHHHHKKVVVVLK....",
    "............................HYFFYYFFYYHVVVVLLK....",
    "...........................HFFFFFFFFYYYHVVLLVK....",
    "...........................HFFFYFFFYYYYHVLLLVK....",
    "..........................HYYYYYYYYYYYYOHLNLK.....",
    "...................K......HYYYYYYYYYYYGYHNLVK.....",
    "..................KTK....HFFYYYYTTTYYGOYYHLVK.....",
    "............K....KTTTMMM.HFFFGGTGTTOMMMMMMMMM.....",
    "...........KVKK.KTTMMPPPHYYYYYYTTTOMPPPPPPPPRM....",
    "...........KVVVKTTMPPPPPPHYYYYYOOOMPPPPPPPPPRRM...",
    "...........KVVTTTTMPPPPPPHYYYYYGOJMPPPPPPPPPRRM...",
    "...........KVTTTITMPPPPPPPHGGGOOYMRPPPRPPPPRRRMM..",
    "...........KTTIIIMMRRRRRRRHYYYYYYMPRPRRRPRRRRERM..",
    "..........KTIIIIMPPERRRYYYRHYYYYMPPRRRYYYYGREMRRM.",
    ".........KFFIIIIMPPPPMYWYYGHHYYYHPPPEEYWYYGMMPRRM.",
    ".........KFFFFIIMPPPPRYYYGHHYHHHYHHPPRYYYGGPPRRRMM",
    ".........KFFFFFIMRRRRRGGGHFFFYFFFYYHRRGGGGOPRRREM.",
    ".....KKKKTFFFFFIMERRREMOHYFFYYFFYYYGHROGOOOPRREMM.",
    "...KKtttKKFFFFFFIMMMMMPPHYYYYYYYYYYGHMMPRRPPRRMM..",
    "..KFFFFtttKFFFFFIIMPPPPHFYYYYTTKKKGOYHPRRRMRRRMM..",
    ".KFFFFFFtttKFFFFFIMRRRHYFFYYTKKtttKKYGHRRERRREM...",
    ".KFFFFFttttKRRFFIIMERRHYYYYYKFFFFtttKGHREMRREMM...",
    "KtFFFFtttttsKRRIIIIMMMHYYYYKFFFFFttttKHMMEEMMM....",
    "KtttttttttssKRRRIIIIIMMHYYYKFFFFFttttKMMMMMMM.....",
    "KtttttttttssKIRRRIIIIIIIHYKtttttttttssK...........",
    ".KtttttttssKIIIRRRRIIIIIHYYKtttttttssK............",
    ".KsttttssssKIIIIRRRRRIITTHYKttttttsssK............",
    "..KsssssssKIIIIIIRRRRRTTTTHHKsssssssK.............",
    "...KKsssKKTTTTIIIITRRRRTTKK.HKKsssKK..............",
    ".....KKKKTTTTTTTTTTTTRKKK......KKK................",
    ".........KKKKTTTTTKKKK............................",
    ".............KKKKK................................"
  ] };
  const sleeve = { x: 7, y: 31, rows: [
    "......K............",
    "...KKKAKKK.........",
    "..KAWWWAAAK........",
    ".KCWWWWWCAAK.......",
    ".KWWWWWWWCAAK......",
    "KCWWWWWWWWCAAK.....",
    "KCWWWWWWWWWCAAK....",
    "KCCWWWWWWWWWAAK....",
    "KBCCWWWWWWWWCAAK...",
    "KBCCCWWbWWWWWCbAK..",
    ".KBCCbbbbWWWWbbcAK.",
    ".KBBbbbbbWWbbbcAAK.",
    "..KBbbbbbbbbccWCABK",
    "...KBbbbbbbcbWWCAAK",
    "....KbbbbbcbWWCCABK",
    "....KBbbccbbWCCAABK",
    "....KbbcbbbbbCCAABK",
    ".....KbbbbbCCAAABK.",
    "......KbbBBBABBBBK.",
    ".......KKKBBBBBKK..",
    "..........KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 14, 1, 1);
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
    const t = frame % 40;
    const hug = Math.max(0,Math.sin(t*Math.PI/20));
    const y = -Math.round(3*hug);
    paint(florist);
    turn(bouquet,26,45,-0.085*Math.sin(t*Math.PI/10)*180/Math.PI,5-Math.round(hug),y+1,true);
    paint(sleeve,1,y+1);
    return canvas;
  };
})();
return gardener_iso;
},
function(){
const manta_iso = (() => {
  // 空飛ぶエイ　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", Y: "#fff28a",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    n: "#bcf4ff"
  };
  const tail = { x: 0, y: 2, rows: [
    "..K............................",
    ".KaK...........................",
    ".KaK...........................",
    "KaaaK..........................",
    "KabaK..........................",
    "KabaaK.........................",
    ".KabaK.........................",
    ".KabaaK........................",
    ".KaabaK........................",
    ".KaabaaK.......................",
    "..KaabcaK......................",
    "..KaabacaKKK...................",
    "...KaabaccaaKKKKKKKKKKKKKK.....",
    "....KaabbacccccaaaaaaaaaaaK....",
    ".....KaaabbbaaacccccaaaaaaK....",
    ".....KaaaaaabbbbaaaaaaaaaaaK...",
    "......KaaaaaaaaabbbbbbaaaaaK...",
    ".......KaaaaaaaaaaaaaabbbbaaK..",
    "........KKaaaaaaaaaaaaaaaaaaK..",
    "..........KKaaaaaaaaaaaaaaaaaK.",
    "............KKaaaaaaaaaaaaaaaK.",
    "..............KKKaaaaaaaaaaaaaK",
    ".................KKaaaaaaaaaaaK",
    "...................KKKKKKKKKKK."
  ] };
  const wingBack = { x: 21, y: -4, rows: [
    "...........................KKKK......",
    ".........................KKaaaaK.....",
    ".......................KKaabaaaK.....",
    "......................KaabbbaaK......",
    "....................KKaabbbaaaK......",
    "...................KaabbbcbaaK.......",
    ".................KKaabbcdbbaaK.......",
    "...............KKaabbcddcbaaK........",
    "..............KaabbcddccbbaaK........",
    ".............KaabccdcccbbaaK.........",
    "............KabbcddccccbbaaK.........",
    "...........KabbcdcccccbbbaaaK........",
    ".........KKabbbdcccccbbbbbaaK........",
    "........KaaabbccccccbbbbbbaaaK.......",
    ".......KaaabbcccccccbdbbbbbaaK.......",
    "......KaaabbcccccccdnWnbbbbaaK.......",
    ".....KaaabbcccccccbbbnbbbbbaaaK......",
    ".....KaaabbcccccccbbbbbbbbbbaaK......",
    "....KaaabbcccccccbbbbbbbbbbbaaK......",
    "....KaabbccccccccbbbbbbYYbbbbaaK.....",
    "...KaabbbbccccccbbbbbbbYYbbbbaaK.....",
    "...KaabbbbbbccccbbbbbbbbbbbbbbaaK....",
    "..KaabbbbbbbbbcbbbbbbbbbbbbbbbaaK....",
    "..KaaaaabbbbbbbbbbbbbbbbbbbbbbbaaK...",
    ".KaaaaaaaaaaaabbbbbbbbbbbbbbbbbaaK...",
    ".KaaaaaaaaaaaaaaaaabbbbbbbbbbbbbaK...",
    "KaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbaaK..",
    ".KKKKKKaaaaaaaaaaaaaaaaaaaaaaabbbaK..",
    ".......KKKKKKKKaaaaaaaaaaaaaaaaaaaaK.",
    "...............KKKKKKaaaaaaaaaaaaaaK.",
    ".....................KKKKKKaaaaaaaaaK",
    "...........................KKKKKKaaaK",
    ".................................KKK."
  ] };
  const body = { x: 12, y: 6, rows: [
    "................................a....................",
    "...............................aba...................",
    "...............................ana...................",
    "..............................abnba..................",
    "..............................anWda..................",
    ".............................abnWdba.................",
    "..............KKKKK..........anWWdda.................",
    "........KKKKKKaaaaaKKKK......anWWddba................",
    "......KKaaabbbbbbaaaaaaKKKK.abnWWddda................",
    "...KKKaabbbbbbbbbccccbbbaaaKanWWndddba...............",
    ".KKabbbbbbbcccccddddddccbbbabnWWndddda...............",
    "KabbbbbcccddddddccccccdddccannWWnddddba..............",
    ".KabbbbbcccccccccccccccccddanWWWnddddda..............",
    ".KaabbbbbcccccccccccYcccccannWWndddddcbaKKKKK........",
    "..KabbbbbbbccccccccYYYccccannnnndddccbbabbbaaKKKKK...",
    "...KabbbbbbbccccccccYccccabccccccccddbabbbbbbbbbbaK..",
    "...KaabbbbbbbccccccccccccabbddddddddbbabbbbbbbbbaaK..",
    "....KaabbbbbbbbcccccccccccabbbdddddbbacccbbbbbbbaK...",
    ".....KaCbbbbbbbbccccccWWcccaabbddddbacccccbbbbbaaK...",
    ".....KaabbbbbbbbbcccccWWcccccabbbdbaccccKKKbbbaaaK...",
    "......KaabbbbbbbbbbcccccccccccabbbbacccKKWWKbaaaaK...",
    "......KaaabbbbbbbbbbbccccccddccaabacccKKKWWdKaaaK....",
    ".......KaaabbbbbbbbbbbbccccccccccacccbKKKddKKaaaK....",
    "........KaabbbbbbbbbbbbbbbbbbccccccbbbbKKKKKbaaaaK...",
    "........KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbKKKaabbaaK...",
    ".........KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbabbbbbaaK..",
    "..........KaaaCbbbbbbbbbbbbbbbbbbbbbbbbbaabbbbbbbbaK.",
    "..........KaaaaCCbbbbbbbbbbbbbbbbbbbbaaabbbbbWbbbbbK.",
    "...........KaaaaCCCCbbbbbbbbbbbbbaaaabbbbbbWWbCCCaaaK",
    "............KaaaaaCCCCCbbbbbbbaaabbbbbbCCWWCCCCCaaaK.",
    ".............KKaaaaaCCCCCbbbbbbbbbbCCCCWWCCCCCCaaaK..",
    "...............KKaaaaaCCCCCCbbbCCCCWWWWCCCCCCCaaaK...",
    ".................KKaaaaaCCCCCCCCWWWCCCCCCCCCaaKKK....",
    "...................KKaaaaaaaCCCCCCCCCCCCCaKKKK.......",
    ".....................KKaaaaaaaaaaCCCCaaaaK...........",
    ".......................KKaaaaaaaaaaaaaaKK............",
    ".........................KKKKKKKaaaaaaK..............",
    "................................KKKKKK..............."
  ] };
  const fin = { x: 8, y: 18, rows: [
    ".........KK.........................",
    "........KaaKK.......................",
    "........KaaaaKKK....................",
    "........KabaaaaaKKK.................",
    "........KabbbaaaaaaKK...............",
    "........KbbbbbbaaaaaaKK.............",
    "........KabbbbbcbaaaaaaKK...........",
    "........KabbbbcbbcbbaaaaaKK.........",
    "........KabbbbbcccccbbbaaaaKK.......",
    "........KabbbbbccccccccbbbaaaKK.....",
    "........KabbbbbcccccdccccbbbbaaKK...",
    "........KabbbbbccccccddccccbbbbaaK..",
    "........KabbbbbbYccccccddccccbbaaK..",
    "........KabbbbbYYYcccccccdccbbbaaaK.",
    "........KabbbbYYYYYcccWWWdccbbbaaaK.",
    "........KabbbbbYYYccccWWWccbbbbaaaK.",
    "........KabbbbbbYcccccWWWcbbbbbaaaaK",
    "........KabbbbbbbccccccdcbbbbbaaaaaK",
    "........KabbbbbbbccccccdcbbbbaaaaaK.",
    ".......KaabbbbbbccccccccbbbbaaaaaK..",
    ".......KaabbbbbbcccccccbbbbaaaaaK...",
    ".......KaabbbWWbccccccbbbbaaaaaK....",
    ".......KaabbbWWccccccbbbbaaaaaaK....",
    ".......KabbbbbbccccbbbbbaaaaaaK.....",
    "......KaabbbbbbcccbbbbbaaaaaaK......",
    "......KabbbbbbcccbbbbbaaaaaaK.......",
    "......KabbbbbbcbbbbbbaaaaaaK........",
    ".....KaabbbbbbbbbbbaaaaaaaK.........",
    ".....KabbddbbbbbbaaaaaaaKK..........",
    "....KaabbddbbbbaaaaaaaKK............",
    "....KaabbbbbbbaaaaaaKK..............",
    "...KaabbbbbbaaaaaaKK................",
    "..KaaabbbbaaaaaaKK..................",
    "..KaabbbaaaaaaKK....................",
    ".KaaabaaaaaaKK......................",
    ".KaaaaaaKKKK........................",
    "KaaaKKKK............................",
    ".KKK................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 17, 1, 1);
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
    const t = frame % 40;
    const phase = t*Math.PI/20;
    const dy = Math.round(2*Math.sin(phase));
    each(tail,(x,y,c)=>dot(x+Math.round(Math.sin(phase+y/5)*2),y+dy,c));
    turn(wingBack,34,20,0.29*Math.sin(phase)*180/Math.PI,0,dy,true);
    paint(body,0,dy);
    const lift = j => Math.round(5*Math.sin(phase-j/14)*j/fin.rows.length);
    each(fin,(x,y,c,i,j)=>{
      const to = lift(j);
      for (let k=Math.min(to,lift(j-1));k<=to;k++) dot(x,y+dy+k,c);
    });
    return canvas;
  };
})();
return manta_iso;
},
function(){
const flamingo_iso = (() => {
  // 片足のフラミンゴ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", M: "#7e1933",
    q: "#251728", m: "#981859", p: "#ff90b5", u: "#ffcedc",
    I: "#ffdf9e", r: "#de4180"
  };
  const body = { x: -1, y: 16, rows: [
    ".KKK..............KKKKKKKKK..............",
    "KpppKKKKKK..KKKKKKppppppprrKKKK..........",
    "KmppuuupppKKpppppppppppppppprrrKK........",
    ".KrppppuuuuuppppppppppppppppprrrrKK......",
    ".KmrppppppppuuuuuuuuuuuupppppprrrrrK.....",
    "..KmrrppppppppppppppppppuuppppprrrrrK....",
    "..KmmrrpppppppppppppppppppuuppprrrrrrK...",
    "...KmrrpppppppppppppppppppppppprrrrrrmK..",
    ".KKKKmpppppppppppppppppppppppppprrrrrrmK.",
    "KmmmmrrrmmpppppppppppppppppppppprrrrrrmK.",
    ".KmmmmrrrrmmrppppppppppppppppppprrrrrrmmK",
    "..KKmmmprrrrmmmrrrppppppppppppppprrrrmmmK",
    "....KmmppprrrrrmmrrrrpppppppppppprrrrmmmK",
    "....KrpmpppprrrrrmmmmmmmmppppppprrrrmmmmK",
    "....KrrrrppppprrrrrrrrrrrppppppprrrrmmmmK",
    "....KrrrprrrrppprrrrrppppprrppprrrrmmmmmK",
    "....KrrrrrppprrrrppppprrrrppppprrrmmmmmmK",
    ".....KrrrrrrrpppprrrrrppppppprrrrmmmmmmK.",
    ".....KrrrrrrrrrrppppppppppprrrppmmmmmmmK.",
    "......KrrrrrrrrrrrrrrrrrrrrrppmmmmmmmmK..",
    ".......KrrrrrrrrrrrrrrrrrpppmmmmmmmmmK...",
    "........KmrrrrpppprrrrrppmmmmmmmmmmmK....",
    ".........KmmmmmrrrpppppmmmmmmmmmmmmKK....",
    "..........KKmmmmmmmmmmmmmmmmmmmmmKKrK....",
    "............KKmmmmmmmmmmmmmmmmmKKprrK....",
    "..............KKKKmmmmmmmmmKKKKKMprrrK...",
    ".................KKKKKKKKKKKK..KMrprrK...",
    "..................KKMMrppprrrK..KMprrMK..",
    "...................KKMMrrppprrKKKMprrrK..",
    "...................KrKKMMrrppprrKMrprrK..",
    "...................KrrrKMMMrppprrKMprrrK.",
    "...................KrrrKKKMMrrppprrrprrK.",
    "...................KrrrK..KKMMrppprpprrMK",
    "...................KrrrK....KMMrrpprrrrMK",
    "...................KrrrK.....KKMMrrrrMMK.",
    "...................KrrrK.......KMMMMMMK..",
    "...................KrrrK........KKMMKK...",
    "...................KrrrK..........KK.....",
    "...................KrrrK.................",
    "...................KrrrK.................",
    "...................KrrrK.................",
    "...................KrrrK.................",
    "...................KrrrK.................",
    "...................KrrrKKKK.KKK..........",
    "...................KMMMMMMMKrrrKK........",
    "...................KMMrMrrrrMMMMMK.......",
    "...................KMMMrrMMMMrrrMK.......",
    "....................KKKKKrrrrMMMMK.......",
    ".........................KKKKKKKK........"
  ] };
  const neck = { x: 25, y: 3, rows: [
    "...........KKKKKKK...",
    ".......KKKKppppprrK..",
    "....KKKppppuuuuuprrK.",
    "...KpppuuuuuuuuupprmK",
    "..KpuuuuuuuuuuuupprmK",
    ".KppuuuuuuuuuppppprmK",
    ".KppuuuuupppppppprrmK",
    ".KpuuuuppppppppprrmmK",
    "KppuuuupppppprrmmmmK.",
    "KppuuuppprrmmmmmmmK..",
    "KpuuuuuprrmmmmmKKK...",
    "KpuuuuuuprrKKKK......",
    "KpppuuuuuprrK........",
    "KmpppuuuupprmK.......",
    "KmmpppuuuuprrK.......",
    ".KmmppuuuuuprrK......",
    "..KmpppuuuuuprrK.....",
    "...KmpppuuuupprmK....",
    "...KmmpppuuupprmK....",
    "....KmmppuuuuprrK....",
    ".....KmppuuuupprmK...",
    "......KpppuuupprmK...",
    "......KppuuuupprmK...",
    ".....KpuuuuuupprmK...",
    "....KpuuuuuuppprmK...",
    "...KpuuuuuuppprrmK...",
    "..KppuuuupppprrmmK...",
    "..KppuuupppprrmmK....",
    "..KpppppppprrmmK.....",
    "..KmppppprrmmmK......",
    "..KmmppprrmmmK.......",
    "...KmmmmmmmKK........",
    "....KmmmmmK..........",
    ".....KKKKK..........."
  ] };
  const arched = { x: 23, y: 4, rows: [
    ".....K..............",
    "...KKrKK............",
    "..KppprrK...........",
    ".KpuuuprrKK.........",
    "KppuuuupprrK........",
    "KppuuuuuuprrK.......",
    "KpppuuuuuuprrK......",
    "KmpppuuuuuuprrK.....",
    "KmmppppuuuuuprrK....",
    ".KmmppppuuuupprmK...",
    "..KmmppppuuuuprrK...",
    "...KmmmppuuuuuprrK..",
    "....KmmpppuuuupprmK.",
    ".....KKmpppuuupprrK.",
    "......KmmppuuuuprrK.",
    ".......KmppuuuupprmK",
    "........KpppuuupprrK",
    "........KmppuuupprrK",
    "........KmpuuuupprrK",
    "........KppuuuupprrK",
    "........KpuuuuppprmK",
    ".......KppuuuupprrmK",
    ".......KpuuuuppprmmK",
    "......KppuuuupprrmK.",
    "......KpuuuuppprmmK.",
    ".....KppuuuupprrmK..",
    ".....KppuuuppprmmK..",
    ".....KppppppprrmK...",
    ".....KmppppprrmmK...",
    ".....KmmppprrmmK....",
    "......KmmmrmmmK.....",
    ".......KmmmmmK......",
    "........KKKKK......."
  ] };
  const head = { x: 30, y: 0, rows: [
    "......KKKKKKKKK...............",
    ".....KpppppppppK..............",
    "...KKuuuuuupppppKK............",
    "..KpuuuuuuupppppprK...........",
    "..KuuuuuuuuuppppprK...........",
    ".KpuuuuuuuupppppprrK..........",
    "KppuuuuuuuppqqppprrrK.........",
    "KppuuuuuuppqWWqpprrrK.........",
    "KppppuuppppqqqqprrrrK.........",
    "KpppppppppppqqpprrrmK.........",
    "KpppppppppppppprIIIIKK........",
    "KpppppppppppIIIIIIIIIIK.......",
    "KrppppppppppIIIIIIIIIIIKK.....",
    ".KrpppppppprrIIIIIIIIIIIIKK...",
    "..KrrrrrrrrrmmIIIIIIIqqqqqqK..",
    "..KrrrrrrrrrrrmmIIIIqqqBBqqqK.",
    "...KKrrrrrrrmmIImmmmmqqqqBBqK.",
    ".....KmmmmmmmmmKIIqqqqqqqqBqqK",
    "......KKKKKKKKK.KKKqqqqqqqqBqK",
    "...................KqqqqqqqBqK",
    "....................KKqqqqqqK.",
    "......................KqqqqqK.",
    "......................KqqqqqK.",
    "......................KqqqqK..",
    "......................KqqqqK..",
    "......................KqqqK...",
    "......................KqKK....",
    ".......................K......"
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
    const t = frame % 56;
    const dip = Math.max(0,Math.sin((t-5)*Math.PI/28));
    const peck = Math.max(0,Math.min(1,(dip-0.74)*5));
    paint(body);
    paint(dip<0.5 ? neck : arched);
    const dx = -Math.round(12*dip);
    const dy = Math.round(peck*(2+1.4*Math.cos((t-19)*Math.PI/4)));
    turn(head,40,9,1.86*dip*180/Math.PI,dx,dy,true);
    return canvas;
  };
})();
return flamingo_iso;
},
function(){
const harp_iso = (() => {
  // 妖精のハープ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", c: "#258ee8",
    d: "#64ceff", F: "#fff2ce"
  };
  const frameGold = { x: -1, y: -1, rows: [
    ".......KKKKK.....KKKKKKKKKKKK............................K..",
    ".....KKYYYGGKK.KKOYYYYYYYYOOOKK.........................KHK.",
    "....KYYYYYYGGGKOYYYYYYYYYYYYOOOKK.......................KHK.",
    "...KYYYYdddYGGGKYYYYYWWWWYYYYYOOOKK....................KHHK.",
    "..KYYYddddddcGGOKYYWWYYYYYYYYYYYOOOKK.................KKHHK.",
    ".KYYYdddddddccGOOYYOYYYYOYYYYYYYYYOOOKK..............KOHGHK.",
    ".KYYYdWWWdddccGGOYGOGGYGOGYYYYYYYYYYOOOKK...........KYYHGHK.",
    "KGYYddWWWdddccaOOOOHOOOOHGGYYOYYYYYYYYOOOKKKK......KGYHGGHOK",
    "KGYYddWWWddcccaOOHKOOHOOOOOYGOYYYYYYYYYYYYOOOKKKKKKOYYOOOHHK",
    "KGYYdddddddcccaOOHKHHHHHHHHOOHGGYYOYYYYYYYYYYYOOOOYYYYYGOOHK",
    "KGGYcddddccccaaOOHKHHKKKKHHHHOOGYGOYYYYYYYYYYYYYYYYYYYYYOOHK",
    "KGGGcccccccccaaOOHKKK....KKHHHHOOOHGYYYOYYYYYYYYYYYYYYYGOOHK",
    "KGGGGcccccccdaOOHHK........KKHHHHOOGGYGOYYYYOYYYYYYYYYGGOOHK",
    "KOGGGaccccaaaaOHHHK..........KKHHHHOOOOHGGYGOYYYYYYYGGGGOOHK",
    ".KOGGGaaaaaaaOOHHK.............KKHHHHOOOGGOOHGYYYYGGGGYOOHHK",
    ".KOOOGGOaaaOOOHHHK...............KKHHHHHHOOOGGGGGGGGOOYHHHHK",
    ".HKOOOOOOOOOHHHHK..................KKHHHHHHHHOOOOOOOOYHHHHK.",
    ".HGKOOOOOOHHHHHK.....................KKKKHHHHHHHHHHHHYHHHHK.",
    ".HGGKHHHHHHHHHK..........................KKKKHHHHHHHYGGHHK..",
    ".HOGGKKHHHHHKK...............................KKHHGGGYGHHK...",
    ".HOGGGGKKKKKHH................................KHHGGYGHHHK...",
    "..HHGGGGGOOHH................................KHHGGGYGHHK....",
    "..KGHHHHHHHHK...............................KHHHGGYGHHHK....",
    "..KGYWYYYGOHK...............................KHHGGGYHHHK.....",
    "..KGYWYYYGOHK..............................KHHHHHYHHHHK.....",
    "..KGYWYYYGOHK..............................KYYHHYHHHHK......",
    "..KGYWYYYGOHK.............................KYYYYYGGHHHK......",
    "..KGYWYYYGOHK............................KYYYYYGGOOHK.......",
    "..KGYWYYYGOHK..........................KKYYYYYGGOOHHK.......",
    "..KGYWYYYGOHK.........................KOYYYYYGGOOHHK........",
    "..KGYWYYYGOHK........................KYYYYYYGGOOHHK.........",
    "..KGYYYYYGOHK.......................KYYYYYYGGOOHHK..........",
    "..KGYYYYYGOHK......................KYYYYYYGGOOHHK...........",
    "..KGYYYYYGOHK.....................KYYYYYYGGOOHHK............",
    "..KGYYYYYGOHK....................KYYYYYYGGOOHHK.............",
    "..KGYYYYYGOHK..................KKYYYYYYGOOOHHK..............",
    "..KGYYYYYGOHK................KKOYYYYYYGOOHHHK...............",
    "..KGYYYYYGOHK...............KOYYYYYYYGOOHHKK................",
    "..KGYYYYYGOHK.............KKYYYYYYYYGOOHHK..................",
    "..KGYYYYYYOOK...........KKOYYYYYYYYGOOHHK...................",
    "..KGYYYYYYGOHK.........KOYYYYYYYYGGOOHHK....................",
    "..KGGYYYYYGOHK.......KKYYYYYYYYYGGOOHHK.....................",
    "..KHGYYYYYGOHK......KOYYYYYYYYGGOOOHHK......................",
    "..KHGYYYYYYOOK....KKYYYYYYYGYGOOOHHHK.......................",
    "...KGYYYYYYGOHK.KKKYYYYYYGYYGOOHHHKK........................",
    "...KGGYYYYYGOHKKHHHKKKKKKKKKKKKKKK..........................",
    "...KHGYYYYYGKKGGGGGGGGGGGGGGGGGGKK..........................",
    "...KHGYYYYKKGGGYYYYYYFFFFFYYYYYYGGK.........................",
    "....KGYKKKGGYYFFFFFFFYYYYYYYYYYYYYGKK.......................",
    "....KKKGGGYYFFYYYYYYYYYYYYYYYYYYYYYYGKK.....................",
    "...KKGGYYFFFYYYYYYYYYYYYYYYYYYYYYYYYYGGK....................",
    ".KKGGYYFFYYYYYYYYYYYYYYYYYYYYYYYYYYGGGGGK...................",
    "KGGGGFFYYYYYYYYYYYYYYYYYYYYYYYYYGGGGOOGOOK..................",
    "KHOGGGGGGYYYYYYYYYYYYYYYYYYYYYGGGGOOGOOOOK..................",
    "KHOOOGGGGGGYYYYYYYYYYYYYYYYGGGGGOOGOOOOOOK..................",
    "KHOOOOOOGGGGGYYYYYYYYYYYGGGGGGOOGOOOOOOOOHK.................",
    "KHOOOOOOOOGGGGGGGGGGGGGGGGGOOOGOOOOOOOOHHHK.................",
    "KHOOOOOOOOOOOGGGGGGGGGGGGOOGGOOOOOOOOHHHKK..................",
    "KHOOOOOOOOOOOOOGGGGGGGGOOGGOOOOOOOOHHHKK....................",
    "KHHHOOOOOOOOOOOOOOGGGOOGGOOOOOOOHHHHKK......................",
    ".KKHHHHHOOOOOOOOOOOOGHGOOOOOOOHHHHKK........................",
    "...KKKHHHHHHOOOOOOOOOHOOOOOHHHHHKK..........................",
    "......KKKKHHHHHHOOOOOHOOOHHHHKKK............................",
    "..........KKKHHHHHHHOHOHHHHKK...............................",
    ".............KKKHHHHHHHHHKK.................................",
    "................KKKKHHHKK...................................",
    "....................KKK....................................."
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
    for (let i=0;i<6;i++) {
      const x = 42-i*5;
      const top = [12,11,9,7,5,5][i];
      const end = [29,34,39,42,46,48][i];
      const age = t-i*5;
      for (let y=top;y<=end;y++) {
        const dx = age>=0 && age<6 ? Math.round(Math.sin((y-top)*Math.PI/(end-top))*(age%2 ? -1 : 1)) : 0;
        dot(x+dx,y,"O");
        dot(x+dx+1,y,"W");
      }
      if (age>0 && age<10) star(x,end-age*2,1,"Y","Y");
    }
    paint(frameGold);
    return canvas;
  };
})();
return harp_iso;
},
function(){
const onigiri_iso = (() => {
  // 梅のおにぎり　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", V: "#154336", N: "#237942",
    Q: "#0b5263"
  };
  const rice = { x: -37, y: -8, rows: [
    "............................KKK.................................",
    "........................KKKKCCCKK...............................",
    ".....................KKKCCCCCCCCCKK.............................",
    "....................KCCCCCCCCCCCCCCKK...........................",
    "...................KCCCCCCCWWWCCCCCCCKK.........................",
    "..................KCCCCCWWWCCCCCCCCCCCCKK.......................",
    ".................KCCCCCWCCCCCCCCCCCCCCCCCKK.....................",
    "................KCCCCCWCCCCCCCCCCCCCCCCCCCCKK...................",
    "...............KCCCCWWCCCCCCCCCCCCCCCWWCCCCCCK..................",
    "...............KCCCWCCCCCCCCCCCCCCCWWWWWWWCCCCK.................",
    "..............KAAAWCCCCACCCCCCCCCWWWWWWWWWWWCCCK................",
    "..............KAAWCACCAACCCCCCCWWWWWWWWWWWWWWCCK................",
    ".............KAAAWCSAAAAACCCCWWWWWWWWWWWWWWWWCCCK...............",
    "............KAAAWCAAAAAAACCCWWWWWWWMMMMMMMWWWWCCK...............",
    "............KAAAWCAAAAAACCCCWWWWWMMRRRRRREMMWWCCCK..............",
    "...........KAAAWCSAAAAAACCCWWWWWMRRRRRRRRREEMWWCCK..............",
    "..........KAAAAWCAAAAAACCCCWWWWMRRRRPPRRRRREEMCCCCK.............",
    "..........KAAAWCSAAAAAACCCWWWWCMRRPPRRRRRRRREEMWCCCK............",
    ".........KAAAWCSAAAAAACCCCWWWWMRRPPPRRRRRPRREEMMWCCK............",
    ".........KAAAWCAAAAAAACCCWWWWWMRPPPPRRRRRRRRREEMWCCCK...........",
    "........KAAAWCSAAAAAACCCWWWWWMRPRRRRRRRRRRRRREEMWWCCK...........",
    ".......KAAAAWCAAAAAAACCCWWWWWMRRRRRRRRRRRRRREEEMMWCCCK..........",
    ".......KAAAWCSAAAAAACCCWWWCWMMERRRRRRRRRRRREEEEMMWWCCCK.........",
    "......KAAAACSAAAAAACCCCWWWCCMMERRRRRRREERREEEEMMWWWCCCK.........",
    "......KAAAACAAAAAAACCCWWWWWWWMMERRRREERREEREEEMMWWWWCCCK........",
    ".....KAAAACSAAAAAACCCCWWWWWWWMMEERRRRRRRRREEEMMWWWWWCCCK........",
    "....KAAAACCAAAAAAACCCWWWWWWWWMMMEERRRRRREEEEMMMWWWCWWCCCK.......",
    "....KAAAACSAAAAAACCCWWWWWWWWWWMMMEEEEEEEEEEMMMWWWWCCCWCCK.......",
    "...KAAAACSAAAAAAACCCWWWWWWWWWWWMMMMEEEEEEMMMMWWWWWWWWWCCCK......",
    "..KAAAAACAAAAAAACCCWCWWWWWWWWWWWMMMMMMMMMMMWWWWWWWWWWWWCCCK.....",
    "..KAAAACSAACWWACCCCWCCCWWWWWWWWWWMMMMMMMMWWWWWWWWWWWWWWCCCK.....",
    ".KAAAACCAAACCCACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK....",
    ".KAAAACSAAAAAACCCCWWWWWWWWWWWWWWWWCWWWWWWWWWWCWWWWWWWWWWCCCK....",
    "KAAAACSAAAAAAACCCWWWWWWWWWWWWWWWWWCCCWWWWWWWWCCCWWWWWWWWWCCCK...",
    "KAAAACAAAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK...",
    "KAAACSAAAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK..",
    "KAAACAAAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK..",
    "KAACAAAAAAAACCCWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.",
    "KAAAAAAAAAACCCWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.",
    "KAAAAAAAAAACCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCWWWWCCCK.",
    "KAAAAAAAAAACCWWWWWWWWWWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCWCCCK.",
    "KAAAAAAAAAACCWWWWWWWWWWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWCCCCK",
    "KAAAAAAAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWCCCK",
    "KAAAAAAAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCWWWWWWWCCCK",
    "KAAAAAAAAAACCWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCK.",
    "KAAAAAAAAAACCWWCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.",
    "KAAAAAAAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK..",
    "KAAAASSAAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCK..",
    "KAAAASSSAAACCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCK...",
    "KAAAASSSSCAACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCKK....",
    ".KAAASSSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCKKK......",
    "..KAASSSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCKKK.........",
    "..KAAASSSCCCCWWWWWWWWCWWWWWWWWWWWWWWWWWWWWCCCCCCKKKK............",
    "...KAAASSCCCCCWWWWWWWCCCWWWWWWWWWWWWWWWCCCCCCKKK................",
    "....KKASSSCCCCWWWWWWWWWWWWWWWWWWWWWCCCCCCCKKK...................",
    "......KKSSSCCCCWWWWWWWWWWWWWWWWWCCCCCCCKKK......................",
    "........KKSCCCCWWWWWWWWWWWWWWCCCCCCCKKK.........................",
    "..........KKCCCCCWWWWWWWWCCCCCCCCKKK............................",
    "............KKCCCCCWWWCCCCCCCKKKK...............................",
    "..............KKCCCCCCCCCCKKK...................................",
    "................KKKCCCCKKK......................................",
    "...................KKKK........................................."
  ] };
  const nori = { x: -22, y: 22, rows: [
    "...............................KK...",
    "............................KKKDDKK.",
    ".........................KKKDDDVVDDK",
    "......................KKKDDDVVNNVDDK",
    "..................KKKKDDDVVNNNVVVDDK",
    "...............KKKDDDDVVVNNVVVVVVDDK",
    "............KKKDDDDVVVNNNVVVVVVVVDDK",
    ".........KKKDDDDVVVNNNVVVVVVVVVVVDDK",
    ".......KKDDDDVVNNNNVVVVVVVVVVVVVVDDK",
    "......KDDDVNNNNQVVVVVVVVVVVVVVVVVDDK",
    "......KDVNNQQQNNVVVVVVVVVVVVVVVVVDDK",
    "......KDVVQQNNQVVVQQVVVVVVVVVVVVVVDK",
    "......KDVVNNQQQQQQQVVVVVVVVVVVVVVVDK",
    "......KDVVQQQQQQQQQVVVVVVVVVVVQVVVDK",
    "......KDVVQQQQQQQQVVVVVVVVVVVQQVVVDK",
    "......KDVVQQQQQQQVVVVVVVVVVVQQVVVVDK",
    "......KDVVQQQQQQQVVVVVVVVVVQVQVVVVDK",
    "......KDVVQQQQQQVVVVVVVVVVQVQVVQQVDK",
    "......KDVVQQQQQQVVVVVVVVVVQVQQQVVVDK",
    "......KDVVQQQQQVVVVVVVVVVQVVVVVDDVDK",
    "......KDDVQQQQVVVVVVVVVVQVVVDDDVVVDK",
    "......KDDVQQQQVVVVVVVVVQVDDDVVVVDDDK",
    "......KDDVQQQVVVVVVVVVDDDVVVVVDDDKK.",
    "......KDDVVVVVVVVVVVDDVVVVVDDDDKK...",
    "......KDDVVVVVVVVDDDVVVVDDDDKKK.....",
    ".KKK..KDDVVVVVDDDVVVVVDDDKKK........",
    "KDDDKKKDDVVDDDVVVVVDDDDKK...........",
    "KDDDDDDDDDDVVVVVDDDDKKK.............",
    "KDDDDDDDDVVVVVDDDDKK................",
    ".KKDDDDDDVVDDDDKKK..................",
    "...KKDDDDDDDKKK.....................",
    ".....KKDDDKK........................",
    ".......KKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 45, y + 16, 1, 1);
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
    const t = frame % 36;
    const press = [0,0,1,2,3,3,2,1,0,0,1,2,3,2,1][t] || 0;
    const width = rice.rows[0].length-2*press;
    rice.rows.forEach((row,j)=>{
      for (let i=0;i<width;i++) {
        const k = Math.floor(i*row.length/width);
        let c = row[k];
        if (c === ".") continue;
        const left = Math.floor((i-1)*row.length/width);
        const right = Math.floor((i+1)*row.length/width);
        if (!row[left] || !row[right] || row[left]==="." || row[right]===".") c="K";
        dot(rice.x+i+press,rice.y+j,c);
      }
    });
    paint(nori);
    return canvas;
  };
})();
return onigiri_iso;
},
function(){
const fountain_iso = (() => {
  // 広場の噴水　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", c: "#258ee8",
    d: "#64ceff", n: "#bcf4ff"
  };
  const stone = { x: -31, y: 8, rows: [
    ".............................BBBBB.............................",
    "..........................KBBWWCWWBBK..........................",
    ".....................KKKKKBWCCCCCCCWBKKKKK.....................",
    "...................KKWWWWWBCCCCCCCCCBWWWWWKK...................",
    ".................KKWWWAAAbBCCCCCCCCCBbAAAWWWKK.................",
    "................KWWWAbbbbbBCCCCCCCSSBbbbbbAWWWK................",
    "...............KWWAbbbbcccBCCCCCCASSBcccbbbbAWWK...............",
    "..............KWWAbbccddddBCCCCCCASSBddddccbbAWWK..............",
    ".............KWWAbbccdddddBCCCCCCASSBdddddccbbAWWK.............",
    ".............KWWAbccddddddBSACCCCABBBddddddccbAWWK.............",
    ".............KWWAbcdddddddBSAAAAASBBBdddddddcbAWWK.............",
    "..............KWWAccdddddddBBAAAASBBdddddddccAWWK..............",
    "..............KBWWAccddddddddBBBBBddddddddccAWWBK..............",
    "..............KBBWWWccdddddddddddddddddddccWWWBBK..............",
    "...............KBBSWWWAcccdddddddddddcccAWWWSBBK...............",
    "................KBSSSWWWWWAAAcccccAAAWWWWWSSSBK................",
    "................KBSSSAAAAAWWWWWWWWWWWCAAAASSSBK................",
    ".................KBSSSAAAAAACCCCCCCCCCAAASSSBK.................",
    "..................KBSSAAAAAACCCCCCCCCCAAASSBK..................",
    "..............KKKKWKBSAAAAAACCCCCCCCCCAAASBKWKKKK..............",
    "...........KKKWWWWAAKBSAAAAACCCCCCCCCAAASBKAAWWWWKKK...........",
    "........KKKWWWAAAbbbbKKBAAAAACCCCCCCCAABKKbbbbAAAWWWKKK........",
    "......KKWWWAAAbbbbbbcccKBBBAACCCCCCCBBBKcccbbbbbbAAAWWWKK......",
    ".....KWWWAAbbbbcccddddddKKKBBBBBBBBBKKKddddddcccbbbbAAWWWK.....",
    "....KWWAAbbbcccddddddddddKAKKKKKKKKKSKddddddddddcccbbbAAWWK....",
    "...KWWAbbbccdddddddddddddKAWWCCCCAASSKdddddddddddddccbbbAWWK...",
    "..KWWAbbccdddddddddddddddKAWWCCCCAASSKdddddddddddddddccbbAWWK..",
    ".KWWAbbccddddddddddddddKKWAWWCCCCAASSWKKddddddddddddddccbbAWWK.",
    ".KWWAbccnWWWnnndddddddKWCCAWWCCCCAASSCCWKdddddddnWWWnnnccbAWWK.",
    "KWWAbccnnWWWnnnndddddKWCCCSACCCCCAABBCCCWKdddddnnWWWnnnnccbAWWK",
    "KWWAbcddnnnnnnndddddKCCCCCSAAAAAASSBBCCCCCKdddddnnnnnnnddcbAWWK",
    "KWWAbcddddndddddddddKACCCCCCAAAAASSCCCCCCBKddddddddddddddcbAWWK",
    "KBWWAcdddddnnnddddddKSACCCCCCCCCCCCCCCCCBBKddddddddddddddcAWWBK",
    ".KWWAccdddddddnnWWWnnnSCCCCCCCCCCCCCCCSSBnWWWnnnddddddddccAWWK.",
    ".KBWWAccddddddnnWWWnnnnAACCCCCCCCCCAAABBnnWWWnnnnddnnddccAWWBK.",
    ".KBBWWAccddddddnnnnnnnKAAAAAAAAAAASSSSBBKnnnnnnndnndddccAWWBBK.",
    "..KBBWWAccdddddddddddddKKAAAAAAAAASSSSKKdddnnnnnnddddccAWWBBK..",
    "...KBBWWWAccdWWWWdddddWWdKKKKKKKKKKKKKdddddddddddddccAWWWBBK...",
    "...KBBBSWWWAcccddWWWWWddddddddddddddddddddddddddcccAWWWSBBBK...",
    "....KBBBSSSWWWAcccdddddddddddddddddddddddddddcccAWWWSSSBBBK....",
    ".....KBBSSSSSAWWWWAAccccdddddddddddddddccccAAWWWWASSSSSBBK.....",
    "......KBBSSSSSAAAAWWWWWWAAAAAcccccAAAAAWWWWWWAAAASSSSSBBK......",
    ".......KBSSSSSAAAAAAAAAAWWWWWWWWWWWWWWWCCCCCAAAAASSSSSBK.......",
    "........KKSSSSAAAAAAAAAAACCCCCCCCCCCCCCCCCCAAAAAASSSSKK........",
    "..........KSSSSAAAAAAAAAAACCCCCCCCCCCCCCCCCAAAAASSSSK..........",
    "...........KBSSAAAAAAAAAAACCCCCCCCCCCCCCCCCAAAAASSBK...........",
    "............KKBBAAAAAAAAAACCCCCCCCCCCCCCCCCAAAABBKK............",
    "..............KKKBBAAAAAAACCCCCCCCCCCCCCCCAABBKKK..............",
    ".................KKKBBBBBACCCCCCCCCCCCBBBBBKKK.................",
    "....................KKKKKBBBBBBBBBBBBBKKKKK....................",
    ".........................KKKKKKKKKKKKK........................."
  ] };
  const jet = { x: -24, y: -2, rows: [
    "............bbbb...........",
    "........bbbbccccbb.........",
    ".......bccccdddcccbb.......",
    "......bccWWWWddddcccb......",
    ".....bccdnnddnnndddccb.....",
    "....bcdnndddddddndddccb....",
    "...bcdnddddcccdddnnddccb...",
    "..bccdddccccccccdddnddcb...",
    "..bcdddcccbbbccccdddnddcb..",
    "..bcddcbbb...bbbcccdndddcb.",
    ".bcddcb.........bbccdnddcb.",
    ".bcdcb...........bcccnddcb.",
    ".bdccb............bcccnddb.",
    ".bccb.............bcccdddb.",
    "bccb...............bcccddcb",
    "bcb................bccccdcb",
    ".b..................bcccccb",
    ".....................bccccb",
    "......................bbccb",
    "........................bb."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 11, 1, 1);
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
    paint(stone);
    const rise = Math.round(Math.sin(t*Math.PI/9));
    paint(jet,0,rise);
    each(jet,(x,y,c)=>dot(-x,y-rise,c));
    for (const [x,delay] of [[-15,12],[-10,17],[10,35],[15,40]]) {
      const start = Math.abs(x)===15 ? 19 : 23;
      for (let i=0;i<19;i++) {
        const u = x+Math.sign(x)*Math.round(i/4);
        const color = (t+delay-i-18)%6===0 ? "W" : "d";
        line("c",u-1,start+i,u+1,start+i);
        line(color,u-1,start+i,u,start+i);
      }
    }
    for (const [x,delay] of [[-21,6],[21,46]]) disc("d",x,11+(t+delay)%9,1);
    return canvas;
  };
})();
return fountain_iso;
},
function(){
const maple_iso = (() => {
  // 紅葉の一枝　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    o: "#ff6b22", J: "#aa5128", j: "#482333"
  };
  const branch = { x: -4, y: -4, rows: [
    "..KKKKKK..........................................................",
    ".KOOOOHHKKK.......................................................",
    "KjOOOOOOOHHKK.....................................................",
    "KJOOOOOOOOOHHKKK..................................................",
    "KjJJOOOOOOOOOOHHKKK...............................................",
    "KjHJJJJOOOOOOOOOOHHKK.............................................",
    "KjjjHJJJJOOOOOOOOOOHHKK...........................................",
    ".KjjjjjHJJJJOOOOOOOOOHHKK.........................................",
    "..KKjjjjjHJJJJJOOOOOOOOHHK........................................",
    "....KKKjjjjjHJJJJOOOOOOOHHKK......................................",
    ".......KKjjjjjjHJJJOHJHOOOHHKK....................................",
    ".........KKKjjjjjHJJHJHOOOOOHHKK..................................",
    "............KKKjjjjHJHHOOOOOOOHHKKKK..............................",
    "...............KKjjHJHHJOOOOOOOOOOHHKKKKKKK.......................",
    ".................KKHJHHJJJOOOOOJJJJOOOOOOHHKKKKKKK................",
    ".................KHJHHjjHJJJOOOOOJJJJJJJJJJOOOOOHHKKKK............",
    ".................KHJHHjjjjHJJJJJJJJHOOOOOOOJJJJOOOOOHHKK..........",
    ".................KHJHKKKjjjjHJJJJJJHJJJOOOOOOOOOOOOOOOHHKK........",
    "................KHJHHK..KKjjjjjJJJHJJJJJJJJJJJOHJHOOOOOOHHK.......",
    "................KHJHHK....KKjjjJJJHjjjjHJJJJJJJHJHOOOOOOOHHKK.....",
    "................KHJHK.......KKJJJHjjjjjjjjjjjjHHJHJJOOOOOOOHHKK...",
    "...............KHJHHK........KJJJHKKKKKjjjjjjjjHHJHJJJOOOOOOOHHK..",
    "...............KHJHHK.......KJJJHK.....KKKKKKKjHHJHjHJJOOOOOOOHHK.",
    "...............KHJHK........KJJJHK............KKHJHjjjHJJOOOOOHHjK",
    "..............KHJHHK.......KJJJHK..............KHJHKjjjHJJJOOOJHjK",
    "..............KHJHHK.......KHJJJK..............KHJHKKKjjjHJJJJHHjK",
    "..............KHHHK........KHJJJK..............KHJHK..KjjjjHJHHHjK",
    "..............KHHHK.........KHJJJK.............KHHJHK..KKjjjjjjjjK",
    "...............KKK..........KHJJJK.............KHHJHK....KKjjjjjK.",
    ".............................KHJJJK.............KHJHK......KKKKK..",
    ".............................KHJJJK.............KHHHK.............",
    "..............................KHJHK.............KHHHK.............",
    "..............................KHHHK..............KKK..............",
    "...............................KKK................................"
  ] };
  const red = { x: -4, y: 8, rows: [
    "..........KK..........................",
    ".........KMMKK........................",
    "..........KMMMKK......................",
    "..........KMMMMMKK.............K......",
    "...........KRMMMMMK..........KKMK.....",
    "...........KMRRMMMMK.......KKMMMK.....",
    "............KoRRRMMK......KMMRMK......",
    "..KKKK......KoRRRRRMK...KKMMRRMK......",
    ".KMMMMKKKKK..KoRRRRMEKKKMMRRRMMK......",
    "..KMMMMMMMMKKKoRRRRREKMMMRoRRMK.......",
    "...KMRRMMMMMMKKoRRRREEMMRoRRMMK.......",
    "...KMMRGRRMMMMKoRRREEERRoRRRMK........",
    "....KMMRGRRRMMMKoRREEERoRRRMMK........",
    ".....KMMRGGRRRMMoRREEEoRRRRMMK........",
    "......KMMRRGRRRRMoREEoERRRMMKKKKKKKKK.",
    "......KMMMRRGRRRRoREoEERRRMMMMMMMMMMMK",
    ".....KKMMMMRRGGRRRooEEEEEEERRRRRRRMMK.",
    "...KKMMMMMRRRRRGGGoEEEEEoooooooERMMK..",
    ".KKMMMRRRRRRRRRRRoooooooEEEEEERMMMK...",
    "KMMRRRRRRRRRRRRRRooEEEEEEEERRMMMKK....",
    ".KKMMMMRRRRRRRRRoRoEEEEERRRMMMMK......",
    "...KKMMMMMMRRRRoRRoEEERRMMMMKKK.......",
    ".....KKMMMRRRRoRRRoEEERMMMKK..........",
    ".......KMMRRooRRRRoEERRRMMK...........",
    "......KMMRRoRMMRRoEEEMRRRMMK..........",
    "......KMMRoRMMMRRoEEMMMRRRMK..........",
    "......KMRoMMMKKRRoEEMKKMMRRMK.........",
    ".....KMMRMMKK.KRRoEMK..KMMMRK.........",
    ".....KMRMMK...KMRoRMK...KKMMMK........",
    ".....KMMMK....KMRoRMK.....KMMK........",
    "....KMMKK......KRoRMK......KKMK.......",
    "....KMK........KRRMK.........K........",
    ".....K.........KMRMK..................",
    "...............KMRMK..................",
    "................KMMK..................",
    "................KMK...................",
    "................KMK...................",
    ".................K...................."
  ] };
  const gold = { x: 29, y: 11, rows: [
    "............K......................",
    "...........KJK.....................",
    "...........KJJKK.............K.....",
    "...K.......KJJJJK...........KJK....",
    "..KJKK......KGJJJK.........KJJK....",
    "...KJJK.....KGGJJJK.......KJJJK....",
    "...KJJJKK...KJYGJJK......KJJJJK....",
    "....KGJJJKK.KJYGGJJK....KJJGJJK....",
    "....KJGGJJJKKJGYGGJK...KJJYGJJK....",
    ".....KJYGJJJKJGYGGJJK.KJJYGJJK.....",
    ".....KJJYYJJJKJYGGGJKKJYYGGJJK.....",
    "......KJGGYGJJJGYGOJJJYGGGJJJK.....",
    "......KJJGGYGJJGYGOJJYGGGOJJJK.....",
    "......KKJJGGYYJGYOOYYGGOOJJJJK.....",
    "....KKJJJJGGGGYGGYYOGOOOGGGJJJK....",
    "..KKJJJJGGGGGGGYYYOOOOOOGGGGJJJK...",
    ".KJJJJGGGGGGGGGGOYYOOOOGGGGGGJJJK..",
    "KJJJGGGGGGGGGGGGOOYOOOOOOGGGGGGJK..",
    ".KKKJJJJJGGGGGGGGOOYOOOOOOOOOOGGJK.",
    "....KKKKKJJJJGGGGGOYOGJJJJJJJJJJJJK",
    ".........KKJGGGGGGGOYOJJKKKKKKKKKK.",
    "..........KJGGGGJGGGOYGJJK.........",
    ".........KJJGGGJJJGGOYOJJK.........",
    ".........KJJGGJJJJJGGOYGJK.........",
    ".........KJGGJJJJKJJGGYOJJK........",
    ".........KJGJJJJK.KJJJGYGJK........",
    ".........KJJJJKK...KKJJGGJK........",
    "........KJJJJK.......KJJGGJK.......",
    "........KJJJK.........KJJGJK.......",
    "........KJKK...........KJJJK.......",
    ".........K..............KKJJK......",
    "..........................KJK......",
    "...........................K......."
  ] };
  const falling = { x: 15, y: 16, rows: [
    ".............K.............",
    "............KEK............",
    ".....K......KEEK...........",
    "....KEKK....KEEEK....KK....",
    "....KEEEK...KEoEK..KKEEK...",
    ".....KEEEKK.KEooEKKEEEEK...",
    ".....KEEoEEKKEooEEEEooK....",
    ".KKKKKKEGoEEEEoooEoooEK....",
    "KEEEEEEEEGoEEooooooGEEK....",
    ".KEEEEEEEEGoEooooGGoEK.....",
    "..KEoooooooGoooGGooEEKK....",
    "...KEoooooooGGGooooEEEEKK..",
    "....KEEooooGGGoooooooEEEEK.",
    "....KEoooGGooGoooooooooEEEK",
    "...KEEooooooGooooEEEEEKKKK.",
    "...KEoooooooGoooooEKKK.....",
    "..KEEoooEEooGoooooEEK......",
    "..KEooEEKEEGoEEEoooEK......",
    ".KEEKKKKKEEGoEKEEEoEK......",
    "..KK....KEEoEEKKKEEEEK.....",
    ".........KEoEK...KKEEK.....",
    ".........KEEK......KK......",
    ".........KEEK..............",
    ".........KEK...............",
    "..........K................"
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
    const t = frame % 56;
    const wind = Math.sin(t*Math.PI/28);
    const degrees = 180/Math.PI;
    paint(branch);
    turn(red,13,16,0.15*wind*degrees,0,0,true);
    turn(gold,43,20,-0.15*wind*degrees,0,0,true);
    const fall = Math.max(0,t-16);
    turn(falling,28,27,0.07*fall*degrees,Math.round(5*Math.sin(fall/6)),Math.round(fall*0.57),true);
    return canvas;
  };
})();
return maple_iso;
},
function(){
const coin_iso = (() => {
  // 跳ねる金貨　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", I: "#ffdf9e"
  };
  const face = { x: -27, y: -27, rows: [
    "......................OOOOOOOOOOO......................",
    "..................OOOYYYYYYYYYYYYYOOO..................",
    "................OOYYYYYYYYYYYYYYYYYYYOO................",
    "..............OOYYYYYYYYYYYYYYYYYYYYYYYOO..............",
    "............OOYYYYYYYYYYYYYYYYYYYYYYYYYYYOO............",
    "...........OYYYYYWWYYYYOOOOOOOOOYYYYYYYYYYYO...........",
    "..........OYYYWWWYYYOOOOOOOOOOOOOOOYYYYYYYYYO..........",
    ".........OYYYWYYYOOOOOOOOOOOOOOOOOOOOOYYYYYYGO.........",
    "........OYYYWYYYOOOOOOOYYYYOYYYYOOOOOOOYYYGGGGO........",
    ".......OYYYWYYOOOOOOYYYYYYOOOYYYYYYOOOOOOGGGGGGO.......",
    "......OYYYWYYOOOOOYYYYYYGOOIOOGYYYYYYOOOOOGGGGGGO......",
    ".....OYYYWYYOOOOYYYYGGGGGOIIYOGGGGGYYYYOOOOGGGGGGO.....",
    "....OOYYWYYOOOOYYYGGGGGGOIIYYYOGGGGGGYYYOOOOGGGGGOO....",
    "....OYYWYYOOOOYYYGGGGGGOOIIYYYOOGGGGGGYYYOOOOGGGGGO....",
    "...OYYYWYOOOOYYGGGGGGGOOIIIYYYYOOGGGGGGGYYOOOOGGGGGO...",
    "...OYYWYYOOOYYGGGGGGGOOIIIYTYYYYOOGGGGGGGYYOOOGGGGGO...",
    "..OYYYWYOOOYYGGGGGGGGWIIIITTGYYYYOGGGGGGGGYYOOOGGGGGO..",
    "..OYYWYOOOYYGGGGGGGGWIIIITTTGGYYYYOGGGGGGGGYYOOOGGGGO..",
    ".OOYYYYOOOYGGGGGGGGWYIIIITTTGGGYYYYOGGGGGGGGYOOOGGGGOO.",
    ".OYYYYYOOYYGGGGGGGOWIIIITTTTGGGYYYYOOGGGGGGGYYOOGGGGGO.",
    ".OYYYYOOOYGGGGGGGOWIIIITTTTTGGGGYYYYOOGGGGGGGYOOOGGGGO.",
    ".OYYYYOOYYGGGGGGGWIIIITTTTTTGGGGGYYYYOGGGGGGGYYOOGGGGO.",
    "OOYYYYOOYGGGGGGGWIIIIITTTTTTGGGGGGYYYYOGGGGGGGYOOGGGGOO",
    "OYYYYOOOYGGGGGGOIIIIITTTTTTTGGGGGGGYYYYOGGGGGGYOOOGGGGO",
    "OYYYYOOYYGGGGGOWWWIITTTTTTTTGGGGGGGGYYYYOGGGGGYYOOGGGGO",
    "OYYYYOOYGGGGGOOWWWITTTTTTTTTGGGGGGGGYYYYOOGGGGGYOOGGGGO",
    "OYYYYOOYGGGGGOIIIYTTTTTTTTTTGGGGGGGGGYYYYOGGGGGYOOGGGGO",
    "OYYYYOOYGGGGOYYYYTTTTTTTTTTTGGGGGGGGGGYYYYOGGGGYOOGGGGO",
    "OYYYYOOYGGGOOOYYYYTTTTTTTTTTGGGGGGGGGYYTYOOOGGGYOOGGGGO",
    "OYYYYOOYGGGGOOOYYYYTTTTTTTTTGGGGGGTTYYTYOOOGGGGYOOGGGGO",
    "OOYYYOOYGGGGGOOYYYYYTTTTTTTTGGTTTTTGYTYYOOGGGGGYOOGGGOO",
    "OOYYYOOYGGGGGGOOYYYYTTTTTTTTTTTTTTGYYTYOOGGGGGGYOOGGGOO",
    "OOYYYYOYGGGGGGOOOYYYYTTTTTTTTTTTTTYYTYOOOGGGGGGYOGGGGOO",
    ".OYYYYOOGGGGGGGOOOYYYYTTTTTTTTTTTYYTYOOOGGGGGGGOOGGGGO.",
    ".OOYYYOOYGGGGGGGOOOYYYYTTTTTTTTTYYTYOOOGGGGGGGYOOGGGOO.",
    ".OOYYYYOYGGGGGGGGOOOYYYYTTTTTTTYYTYOOOGGGGGGGGYOGGGGOO.",
    ".OOYYYGOOGGGGGGGGGOOYYYYYTTTTTGYTYYOOGGGGGGGGGOOGGGGOO.",
    "..OOYGGOOYGGGGGGGGGOOYYYYTTTTTYYTYOOGGGGGGGGGYOOGGGOO..",
    "..OOGGGGOOGGGGGGGGGOOOYYYYTTTYYTYOOOGGGGGGGGGOOGGGGOO..",
    "...OOGGGGOYGGGGGGGGGOOOYYYYTYYTYOOOGGGGGGGGGYOGGGGOO...",
    "...OOOGGGOOGGGGGGGGGGOOOYYYYYTYOOOGGGGGGGGGGOOGGGOOO...",
    "....OOGGGGOOGGGGGGGGGGOOOYYYYYOOOGGGGGGGGGGOOGGGGOO....",
    "....OOOGGGGOOGGGGGGGGGGOOYYYYYOOGGGGGGGGGGOOGGGGOOO....",
    ".....OOOGGGGOOGGGGGGGGGGOOYYYOOGGGGGGGGGGOOGGGGOOO.....",
    "......OOOGGGGOOGGGGGGGGGOOOYOOOGGGGGGGGGOOGGGGOOO......",
    ".......OOOGGGGOOYGGGGGGGGOOOOOGGGGGGGGYOOGGGGOOO.......",
    "........OOOGGGGGOOGGGGGGGGOOOGGGGGGGGOOGGGGGOOO........",
    ".........OOOGGGGGOOOGGGGGGGOGGGGGGGOOOGGGGGOOO.........",
    "..........OOOOGGGGGGOOOYGGGGGGGYOOOGGGGGGOOOO..........",
    "...........OOOOOGGGGGGGOOOOOOOOOGGGGGGGOOOOO...........",
    "............OOOOOOGGGGGGGGGGGGGGGGGGGOOOOOO............",
    "..............OOOOOOOGGGGGGGGGGGGGOOOOOOO..............",
    "................OOOOOOOOOOOOOOOOOOOOOOO................",
    "..................OOOOOOOOOOOOOOOOOOO..................",
    "......................OOOOOOOOOOO......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 42, 1, 1);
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
    const t = frame % 36;
    const lift = -Math.round(7*Math.sin(t*Math.PI/36)**2);
    const angle = t*Math.PI/18;
    const c = Math.cos(angle), s = Math.sin(angle);
    const slope = 0.43, rise = Math.sqrt(1-slope*slope);
    const pixels = [];
    // 厚みのある円盤を上方から見たときの表面と側面を描き分けます。
    for (let y=-29;y<=29;y++) {
      for (let x=-29;x<=29;x++) {
        const index = (y+31)*63+x+31;
        const u = c*x+slope*s*y, v = rise*y, w = s*x-slope*c*y;
        const a = -rise*s, b = slope, d = rise*c;
        if (Math.abs(d)>0.001) {
          const z = (Math.sign(d)*4.5-w)/d;
          const i = u+a*z, j = v+b*z;
          if (i*i+j*j<=26.95**2) {
            pixels[index] = face.rows[Math.round(j)-face.y][Math.round(i)*Math.sign(c)-face.x];
            continue;
          }
        }
        const k = a*a+b*b, h = a*u+b*v;
        const delta = h*h-k*(u*u+v*v-26.95**2);
        if (delta<0) continue;
        const z = (-h+Math.sqrt(delta))/k;
        const side = w+d*z;
        if (Math.abs(side)>4.5) continue;
        const groove = Math.cos(40*Math.atan2(v+b*z,u+a*z))>0.54;
        pixels[index] = Math.abs(side)>3.8 ? "H" : groove ? "O" : y< -6 ? "Y" : "G";
      }
    }
    for (let k=63;k<63*62;k++) {
      let color = pixels[k];
      if (!color && (pixels[k+1] || pixels[k-1] || pixels[k+63] || pixels[k-63])) color="K";
      if (color && color!==".") dot(k%63-31,Math.floor(k/63)-31+lift,color);
    }
    if (t>=15 && t<=21) star(13,-20+lift,4-Math.abs(18-t),"W");
    return canvas;
  };
})();
return coin_iso;
},
function(){
const microphone_iso = (() => {
  // 録音マイク　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff"
  };
  const mic = { x: -20, y: -1, rows: [
    "...................KKK...................",
    "...............KKKKCCCKKKK...............",
    ".............KKCCCCCCCCCCAKK.............",
    "............KCCWWWWWCCCCCCAAK............",
    "...........KCWWWWWWWWCCCCCCAAK...........",
    "..........KCWWWWWWWWWCCCCCCCAAK..........",
    ".........KBBWWWWWWWWWCCCCCCCBBSK.........",
    ".........KCCWBBWWWWWCCCCCBBCAAAK.........",
    "........KCCCWWWWBBWBBCBBCCCCAAASK........",
    "........KCCBBWWWWWCCCCCCCCCAABBSK........",
    "........KCCCCCBBCCCCCCCCCCBBAAASK........",
    "........KCCCCWWWCBBCBBCBBCAAAAASK........",
    "........KCBBCWWWCCCCCCCCCCAABBSSK........",
    "........KCCCCBBWCCCCCCCCCBBAAASBK........",
    "........KCCCCWWWBBCBBCBBAAAAASSBK........",
    "........KACBBWWWCCCCCCCAAAAAABBBK........",
    "........KAACCWBBCCCCCCCAAABBSSBBK..KKK...",
    "........KAAACWWWCBBCBBCBBAASSBBBK.KKKKK..",
    "........KABBCWWWCCCCCCCAASSSBBBBKKKcccKK.",
    "...KKK..KAAACBBWCCCCCCCASBBBBBSBKKccccbK.",
    "..KaaaK.KAAACWWWBBCBBCBBSBBBBSSBKccCCAcaK",
    ".KbKKKaKBBAACWWWCCCCCCCBBBBBSAABKccCCAbaK",
    ".KKcccKKBBBBAAAWCCCCCCCBBBAAABBBKcACAABaK",
    "KKccccbKBBBBBBBAAAAAAAAAAAABBBBBKccAASaaK",
    "KccCCAcaKABBBBBBBBBBBBBBBBBBBBBBKbbBBBaaK",
    "KccCCAbaKAAABBBBBBBSSSSSSBBBBBSBKKaaaaaKK",
    "KcACAABaKAAAAABBBBSSDDDDDSBBSSSBKaKaaaKaK",
    "KccAASaaKAAAAAAAASSDDPRRDDBBSSSBKabKKKaaK",
    "KbbBBBaaKAAAAAAASSDRWWPRREDBBSSBKabcbaaaK",
    "KKaaaaaKKAAAAAABSDDPWWPRRRDDBDSBKabcbaaaK",
    "KaKaaaKaKAAAAAASSDRPPPPRRRMDBDSBKabcbaaaK",
    "KabKKKaaKSAAAAABSDRRRRRRREMDDDSBKabcbaaaK",
    "KabcbaaaKSAAAAABSDRRRRRRREMDDDSBKabcbaaaK",
    "KabcbaaaKKSAAAABBDDRRRRREMDDDDBKKabcbaaaK",
    "KabccbaaKKSAAAAABBDEEEEEMMDDDBBKKbbbbaaaK",
    "KabccbaaK.KAAAAAABBDDMMMDDDDBBK.KbbbbaaaK",
    ".KabccbaaK.KAAAAAADDDDDDDDDSBK.KbbbbaaaK.",
    ".KabcbcbaaK.KAAAAAADDDDDDDSSK.KbcbbbaaaK.",
    "..KabccbaaK..KAAAAAAAAAASSSK.KbcbbbaaaK..",
    "..KaabccbaaKK.KKKAAAAAAAKKKKKabbbbaaaaK..",
    "...KabcbcbaaaK..KKKKKKKKKKKabcbbbaaaaK...",
    "....KabcbccbaaKKKKAAAAKKaabccbbbbaaaK....",
    "....KaabccbcbaaaaaKKKKabcccbbbbbaaaK.....",
    ".....KaabbcbccccbaaaabccbbbbbbaaaaaK.....",
    "......KaaabbbbbbccccccbbbbbbaaaaaaK......",
    ".......KaaabbbbbbbbbbbbbbaaaaaaaKK.......",
    "........KKaaaaabbbbbbbbaaaaaaaKK.........",
    "..........KaaaaaaaaaaaaaaaaaKK...........",
    "...........KKaaaaaaaaaaaaKKK.............",
    ".............KKKKaaaaaaKK................",
    "................KKKKKKKBK................",
    "............KKKKKAWAAAABKKKKK............",
    ".........KKKAAACAAWAAAABACAAAKKK.........",
    ".......KKAAABBAAASWAAAABAAASSAAAKK.......",
    "......KAAABBBBAAASAAASSBAABBBSSAAAK......",
    ".....KAABBBBBBSAAAAAASSASSBBBBBSSAAK.....",
    "....KAASBBBBBBSAAAAAAAAABBBBBBBaaSAAK....",
    "....KSSSBBBBBBBAAAAAAASSBBBBBBBaaSSSK....",
    "....KSSSaaBBBBBBBAAAAASSBBBBBaaaaSSSK....",
    "....KBSSSSaaBBBBBBBBBBBBBBBaaaaSSSSaK....",
    "....KBBSSSSSaaaaaaaaaaaaaaaaaSSSSSaaK....",
    "....KaBSSSSSSSSSSaaaaaaaSSSSSSSSaaaaK....",
    "....KaaSSSSSSSSSSSSSSSSSSSSSSBaaaaaaK....",
    ".....KaaBSSSSSSSSSSSSSSSSBBBBBaaaaaK.....",
    "......KaBBBBSSSSSSSSSSSSSBBBBaaaaaK......",
    ".......KKBBBBBBBBBBBBBBBBaaaaaaaKK.......",
    ".........KKKBBBBBBBBBBBBBaaaaKKK.........",
    "............KKKKKKKKKKKKKKKKK............"
  ] };
  const wave = { x: 20, y: 7, rows: [
    "..a......",
    ".aca.....",
    "adcca....",
    ".adcca...",
    ".adcca...",
    "..adcca..",
    "..adcca..",
    "...adcca.",
    "...adcca.",
    "...adcca.",
    "....adcca",
    "....adcca",
    "....adcca",
    "....adcca",
    "....adcca",
    "....adcca",
    "...adcca.",
    "...adcca.",
    "...adcca.",
    "..adcca..",
    "..adcca..",
    ".adcca...",
    ".adcca...",
    "adcca....",
    ".aca.....",
    "..a......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 42, y + 9, 1, 1);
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
    const t = frame % 36;
    paint(mic);
    if (t%18>=10) disc("M",2,30,4);
    const pulse = t%12;
    for (const sign of [-1,1]) {
      for (let i=0;i<2;i++) {
        if (pulse<4*i || pulse>7+i*3) continue;
        each(wave,(x,y,c)=>dot(sign*(x+i*5),y,c));
      }
    }
    return canvas;
  };
})();
return microphone_iso;
},
function(){
const umbrella_iso = (() => {
  // 雨の日の傘　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    b: "#2a56ae", c: "#258ee8", T: "#ea9647", d: "#64ceff",
    J: "#aa5128", n: "#bcf4ff"
  };
  const umbrella = { x: -31, y: -2, rows: [
    ".............................KKKKK..............................",
    "............................KCCCCCK.............................",
    "...........................KCCCCCCCK............................",
    "...........................KACCCCCSK............................",
    "...........................KACCCCASK............................",
    "......................KKKKKbACCCCASKKKKKK.......................",
    "...................KKKbbbbbcSCCCCABbbbbbbKK.....................",
    ".................KKbbcccccAWSAAAASBAAAAbbbbKKK..................",
    "...............KKbbccdcAAWWWWAAAASWWWWAAAAbbbbKK................",
    ".............KKbcccddAAWWWWWWCdnddWWWWWWWAAbbbbbKK..............",
    "...........KKbcccddcAWWWWWWWCcnnddAWWWWWWWWAbbcbbbK.............",
    ".........KKbcccddccAWWWWWWWWCcnndddAWWWWWWWWAbbcbbbK............",
    "........KbbccddccAAWWWWWWWWCcdnnddddAWWWWWWWWAAbcbbbK...........",
    ".......KbbcddcccAAWWWWWWWWCCcnnnnddddWWWWWWWWWAAbcbbbKK.........",
    "......KbbcdccccAAWWWWWWWWCCccnnnnddddcWWWWWWWWWAAbccbbbK........",
    ".....KbccdcccccAWWWWWWWWWCCcdnnnndddddAWWWWWWWWAAAbbcbbbK.......",
    ".....KccdcccccAWWWWWWWWWCCCcdnnnndddddcAWWWWWWWWAAAbbcbbbK......",
    "....KccdcccccAWWWWWWWWWCCCCcnnnnnddddddcWWWWWWWWWAAbbbcbbbK.....",
    "...KccdccccccWWWWWWWWWWCCCcdnnnnnddddddcAWWWWWWWWWAAbbbcbbbK....",
    "..KbccccccccCWWWWWWWWWCCCCcdnnnnnddddddccWWWWWWWWWAAbbbcbbbK....",
    "..KccccccccAWWWWWWWWWWCCCCcdnnnnnddddddccAWWWWWWWWWAbbbbcbbbK...",
    "..KccccccccAWWWWWWWWWCCCCCcdnnnnddddddddccWWWWWWWWWAAbbbcbbbK...",
    ".KbcccccccACWWWWWWWWWCCCCccnnnnnddddddddccWWWWWWWWWAAbbbbcbbbK..",
    ".KbcccccccAWWWWWWWWWWCCCCccnnnnnddddddddccAWWWWWWWWAAAbbbcbbbK..",
    ".KccccccccAWWWWWWWWWCCCCCccnnnddddddddddcccWWWWWWWWWAAbbbbcbbbK.",
    ".KcccccccAAWWWWWWWWWCCCCCcddddddddddddddcccWWWWWWWWWAAbbbbbbbbK.",
    ".KcccccccAWWWWWWWWWWCCCCCcddddddddddddddcccWWWWWWWAAAAAbbbbbbbK.",
    "KccccccccAWWWWWWWWWCCCCCCcddddddddddddddcccAWWWAAAAAAAAbbbbbbbK.",
    "KccccccccACCCCWWWWWCCCCCCcddddddcccccccccccAWAAAAAAAbbbbbbbbbbbK",
    "KbbbbbbccACCCCCCCCCCCCCCCcddddcccccccccccccAAAAAbbbbKKKKbbbbbbbK",
    ".KKbbbbccCCCAAACCCCCCCCCCcddccccccccccccccccAAAbKKKKBBBBKKbbbbbK",
    "...KKbbbACAAAAAAAAACCCCCCccccccbbbbbbbbcccccAAAKBBBBBBBBKKKKKbbK",
    ".....KbbAAAAbbbAAAAAACCCCcccccbbbbKKKbbbbcccAAbKBBBBBKKK.....KK.",
    "......KbAAbbKKKbbbbAAAACCccccbbKKKBBBKKKbbbcAbKBBBBKK...........",
    ".......KbbKK.KKKKKKbbAAAAccbbKKBBBBBBBBBKKKbbKKKKKK.............",
    "........KK.......KKKKbbAAcbbKBBBBBBBBBBKKKKKKK..................",
    ".....................KKbbAbKBBBBJHKKKKK.........................",
    ".......................KKbKKKHTJJHK.............................",
    ".........................K..KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    "............................KHTJJHK.............................",
    ".................KKK........KHTJJHK.............................",
    "................KOOOK.......KHTJJHK.............................",
    "................KOOOK.......KHTJJHK.............................",
    "...............KHOOOHK......KHTJJHK.............................",
    "...............KHOOOHK......KJTJJHK.............................",
    "...............KHOJJHK......KOTJJHK.............................",
    "...............KHOJJHK.....KJTJJHK..............................",
    "...............KHOJJJKK..KKKOTJJHK..............................",
    "...............KHJOJJJJKKJJJTJJHK...............................",
    "................KHJOOJJTTTTTJJJHK...............................",
    ".................KHJJOOOOJJJJJHK................................",
    "..................KHHJJJJJJHHHK.................................",
    "...................KHHHHHHHHHK..................................",
    "....................KKHHHHKKK...................................",
    "......................KKKK......................................"
  ] };
  const rain = { x: -4, y: -1, rows: [
    "....b....",
    "...bcb...",
    "..bcdcb..",
    "..bcdcb..",
    ".bcddccb.",
    ".bnnddcb.",
    "bcnnddccb",
    "bccdddccb",
    ".bcddccb.",
    "..bccbb..",
    "...bb...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 12, 1, 1);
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
    const angle = 0.09*Math.sin(t*Math.PI/24);
    turn(umbrella,0,33,angle*180/Math.PI,0,0,true);
    for (const [x,h,start] of [[-29,27,0],[29,28,12],[-23,31,24],[13,31,36]]) {
      const age = (t+start)%48;
      if (age<12) {
        const y = h+Math.round(x*angle+age**2/6);
        paint(rain,x,y);
      }
    }
    return canvas;
  };
})();
return umbrella_iso;
}
]);
