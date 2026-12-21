window.pixelBatch("511-iso",[
function(){
const bagpiper_iso = (() => {
  // 高原のバグパイプ奏者　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    s: "#f39964", t: "#ffdab3", h: "#512531", V: "#154336",
    N: "#237942", U: "#4db349", Z: "#10959a", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const player = { x: -5, y: -1, rows: [
    ".............................KKK............................",
    "...........................KKMMMKKKKKKKKKKKKK...............",
    "...................KKK....KMMPPRMMBBBBBBBBBBBKKKK...........",
    ".................KKBIDKK.KMPPPPPREMBBBBBBBBBBBBBBKKK........",
    "................KIYDDDYIKMRPPPPPRREMSSSSBBBBBBBBBBDDK.......",
    "................KYDDDDKKBMPPPPPPRREMBBBBBBBBBBBBBBBDDKK.....",
    "................KYYDDKBBBMPPPPPRRREMBBBBBBBBBBBBBBBBDDDK....",
    "................KYYYKBBBBMRPPPRRREEMBBBBBBBBBBBBBBBBDDDDK...",
    "..........KKK...KYYKBBBBBMRRRRRREEMMBBBBBBBBBBBBBBBBDDDDqK..",
    "........KKBIDKK.KGGKBBBBBMRRRRREEEMMBBBBBBBBBBBBBBBDDDDDqK..",
    ".......KIYDDDYIKKGKBBBBBBMEEEEEEEMMMBBBBBBBBBBBBBBDDDDDDqqK.",
    ".......KYDDDDDYK.KKBBBBBBBMEEEEMMMMBBBBBBBBBBBBBBDDDDDDqqqK.",
    ".......KYYDDDYYK..KBBBBBBBBMMMMMMMBBBBBBBBBBBBBBDDDDDDqqqqK.",
    ".......KYYYYYGOK...KBBBBBBBBBMMMBBBBBBBBBBBBBBDDYYGDDqqqqqqK",
    ".......KYYYYYGOK...KDBBBBBBBBBBBBBBBBBBBBBBDDDDYYYYGqqqqqqqK",
    ".......KGGGYGOHqK...KDDBBBBBBBBBBBBBBBBBDDDDDDYYYYGGOGGqqqqK",
    "...KKK.KGGGGGOHqK...KKDDDDDDBBBBBBDDDDDDDDDDDDGYYGGOOqqqqqK.",
    ".KKBIDKKKKKGBBDDK...KKJqDDDDDDDDDDDDDDDDDDDDGGGGGGOOHqqqqqK.",
    "KIYDDDYIK.KqBBBGGK..KJJJOqDDDDDDDDDDDGGGGGGGqqqOOOOHqqqqqK..",
    "KYDDDDDYK.KqGGGDqK..KJJJJOqqqqqqGGGGGqqqqqqqqqqqHHHqqqqqHK..",
    "KYYDDDYYK..KBBBDDK..KHJJJJJHHqqqqqqqqqqqqqqqqqqqqqqqqqssHK..",
    "KYYYYYGOqK.KqBBBDqK..KJJJIIIHHHqqqqqqqqqqqqqqqqqqqqqWKssHK..",
    "KYYYYYGODK.KqBBBDDK.GKJJIIIIIHHHttttqqqqqqqqqqqqttKKKKssHK..",
    "KGGGYGOHDqK.KqBBBDqGGKHIIIIIItHstttttKKWWKttttttttKZZKssHK..",
    "KGGGGGOHDDK.KqBBBDGGGKHIIIIItttstttttKKWWKtttttttttKKssHHK..",
    ".KKKGqBBBDqK.KBBBGGG..KtIIItttsstttttKKKKKtttttttttssssHHK..",
    "....KqBBGGDK.KqBGGGqK.KttttttssHtttttKZZZKttttttttssssHHHK..",
    "....KGGGBBDqKKqGGGDqK.KsttttssHHttttttKKKttttttttssssHHHK...",
    ".....KqBBBDDK.GGGBDDK..KsssssHHttPPPPPttttttttttsssssHHHK...",
    "......KqBBBDqGGGBBBDqK.KKHHHHHtttPPPPPttttttHHHssssHHHHK....",
    "......KqBBBDGGGqBBBDqK..KKKhHHsstttttttttttHHHHHssHHHHHK....",
    ".......KqBBBDGKKBBBDDK..KqBKKhhsssttttttssssHHHsHHHHHHK.....",
    ".......KqBBBDDKKqBBBDqK.KqBBBKKhssssssssssssssHHHHHHHK......",
    "........KqBBBDqKqBBBDqK..KBBBDqKKhHsssssssssHHHHHHHKK.......",
    "........KqBBBDDKKBBBDDK..KBBBDDKSKKKHHHHHHHHHHHHHKK.........",
    ".........KqBBBDqKqBBBDqK.KqBBBDqKSEEKKHHHHHHHHHKK...........",
    ".........KqBBBDqKqBBBDqKKKqBBBDqKBBBEEKKKKKKKKKqq...........",
    "..........KqBDDqKKqBDDqKKNKqBDDqKBBBBBEEEEEEEEqqq...........",
    "..........KqqqqqKKqqqqqKVNKqqqqqKBBBBBBEEEEEEEEq............",
    "...........KqqqK..KqqqKKNNVKqqqKBBBBBBDDDEEEEEEEK...........",
    "............KKK....KKKKVNNVVKKKBBBDDDDDDDDEEEEEEE...........",
    "......................KVGGGVGDDDDDDDDDDDDqqqEEEEVK..........",
    ".....................KVNNNVGGGqDDDDDDDDqqqqqqVEVVK..........",
    ".....................KVNNVVGNNNqqqqqqqqqqqqqVVVVVVK.........",
    ".....................KVNNVVGNNNNNNqqqqqqqNVVVNVVVVK.........",
    "....................KVUUUVVGNNNNGNVVVNNNNNVVVNVUUVVK........",
    "....................KVUUUUUGUUNNGNVVVNNNUNVUUUUUUVVK........",
    "...................KVVNNNUUGUUUUGUUVVNNUUUUUUUUVVVVVK.......",
    "...................KVNNNNVGGGGUUGUUUUUUUUUUVGGNNVVVVK.......",
    "..................KVVNNNVVUUNNGGGGGGUUUNGUGGVUUNVVVVVK......",
    "..................KVVVVVVVGNUUUUGNNVGGGGNUUUUVVVVVVKK.......",
    "...................KKKVVVVVVVVNNGUUUVVNUUUNVVVVVVKK.........",
    "......................KKKVKVVVVVVVVVUUUNNUVVVVVKK...........",
    "........................KKCKKKKKKVVVVVVVVVVVKKK.............",
    "........................KBSSSSSSSKKKKKVVVVKK................",
    "........................KSSSSSAAAAABBDKKKK..................",
    ".......................KBSSSSSSSSBBBDDqK....................",
    ".......................KBBSSSSSBBBBBDDqK....................",
    ".......................KBBBBBBBBBBDDDqqK....................",
    "........................KDBBBBBDDDDDqqK.....................",
    ".........................KDDDDDDDqqqqK......................",
    "..........................KKKqqqqqKKK.......................",
    ".............................KKKKK.........................."
  ] };
  const heel = { x: 33, y: 40, rows: [
    "..KKKKKKKKK......",
    ".KBBBBBBBBBK.....",
    ".KBCCCCCCBBK.....",
    ".KBCCCCCCBBK.....",
    ".KBCCCCCCBBK.....",
    ".KBCCCCCCBBK.....",
    ".KBCCCCCCBBK.....",
    ".KBSSSSSSSBK.....",
    ".KBCCCCCCBBK.....",
    ".KBCCCSSSBBKKK...",
    ".KBSSSSSSSSBBDK..",
    ".KSSSSSAAAAABBDK.",
    "KBSSSSSSSSBBBDDqK",
    "KBBSSSSSBBBBBDDqK",
    "KBBBBBBBBBBDDDqqK",
    ".KDBBBBBDDDDDqqK.",
    "..KDDDDDDDqqqqK..",
    "...KKKqqqqqKKK...",
    "......KKKKK......"
  ] };
  const bag = { x: 0, y: 24, rows: [
    "..........KKKKKKKKK...........",
    ".......KKKRRRRRRRRRKKK........",
    ".....KKRPPPPPPPPRRRRRRKK......",
    "....KRPPGPPPPPPPPRRRRRRRK.....",
    "...KPPPGGGPPPPPPPRRRRRRRRK....",
    "..KRPPPYGGGPPPPPPRRRRRRRREK...",
    ".KRPPPPPYGGGPPPPPRRRRRRRREEK..",
    ".KRPPPPPPYGGGPPPRRRRRRRRREEK..",
    "KRRPPPPPPPYGGPPRRRRRRRRRREEMK.",
    "KRRRPPPPPPPYGGRRRRRRRRRRREEMK.",
    "KRRRRRRRRRRRGGGRRRRRRRRREEEMK.",
    "KRRRRRRRRRRRRGGGRRRRRRREEEMMMK",
    "KRRRRRRRRRRRGGGRRRRRRREEEEMMMK",
    ".KRRRRRRRRRRGGGRRRRRREEEEMMMMK",
    ".KRRRRRRRRRGGGRRRRREEEEMMMMMMK",
    "..KERRRRRRRGGGRRREEEEEMMMMMMMK",
    "...KEEERRRGGGEEEEEEEMMMMMMMMMK",
    "....KMEEEGGGEEEEEEMMMMMMMMMMK.",
    ".....KMMMGGGEMMMMMMMMMMMMMMMK.",
    "......KMGGGMMMMMMMMMMMMMMMMK..",
    ".......KKGMMMMMMMMMMMMMMMKK...",
    ".........KKMMMMMMMMMMMMKK.....",
    "...........KKKKMMMMKKKK.......",
    "...............KKKK..........."
  ] };
  const arm = { x: 13, y: 24, rows: [
    ".....KKK.....................................",
    "...KKDDDKK...................................",
    "..KDSSSDDDK................K.................",
    ".KqSSSSSDDqK..............KJK................",
    ".KBSSSSSBDDK.............KTJJK...............",
    ".KBSSSSSSDDqK...........KHTJJHK..............",
    "KqBSSSSSSBDDK...........KTJJHHK..............",
    "KqBBSSSSSSDDqK.........KHTJJHK...............",
    ".KqBSSSSSSSDDK........KKTJJHHK...............",
    ".KqBBSSSCCCSSqK.....KKDHTJJHKKKK.............",
    ".KqqBSSCCCCCCSSKK..KBSBDqJHFFFttK............",
    "..KqBBACCCCCCCCSSKKKBBSBDDFFFFFttK...........",
    "..KqqBACCCCCCCCCCSFFFFtSSFFFFFFttsK..........",
    "...KqBAACCCCCCCCFFFFsFttsFFFFFtttsK..........",
    "...KqqBAACCCCCCCFFFFFsststFFFtttssK..........",
    "....KqBBAAACCCCtFFFFFttssHtttttssHK.K........",
    "....KqqBBAAAACCtFFFFtttssHttttssHHKKGKK......",
    ".....KqqBBBAAAAsttttttssHHsssssHHDKGGGDK.....",
    "......KKKBBBBAAAtttttsssHqqHHHHHSBGGGDDDK....",
    ".........KKBBBBSssssssHHHKqqqBBBBGGGDDDDK....",
    "...........KKBBBBBHHHHHKK.KKqqBBBGGGDIDDDK...",
    ".............KKKKKKKKKK.....KqqqGGGDDDIDDDK..",
    ".............................KqGGGDDDDDIDDK..",
    "..............................KKGDDDDDDDIDDK.",
    "................................KDDDDDDDDIDK.",
    ".................................KDDDDDDDDDDK",
    "..................................KDDDDDDDDK.",
    "...................................KKDDDDDK..",
    ".....................................KDDDK...",
    "......................................KDK....",
    ".......................................K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 10, 1, 1);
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
    const t = frame % 36;
    const beat=t*Math.PI/9,press=.5+.5*Math.sin(beat);
    turn(heel,39,44,-.32*Math.max(0,Math.cos(beat*2))*180/Math.PI,0,0,true);
    paint(player);
    each(bag,(x,y,c,i,j)=>dot(x,y+Math.round(press*4*(1-j/bag.rows.length)),c));
    turn(arm,40,29,-.12*press*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return bagpiper_iso;
},
function(){
const reedlurker_iso = (() => {
  // かくれ蓮の妖怪　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    n: "#bcf4ff"
  };
  const body = { x: 1, y: 22, rows: [
    "..................KKKKKKKKKKK....................",
    "...............KKKcccccccccccKKK.................",
    "............KKKcccdddcccccccccccKKK..............",
    "...........KccddddddddddccccccccccbK.............",
    ".........KKcdddddddddddddcccaaaaaaabKK...........",
    "........KccdddddddddddddaaaaaaaaaaaaaaKK...K.....",
    ".......KccddddddddddddaaaaaaaaaaaaaaaaaaKKKGK....",
    "......KccddddddGGddddaaaaaaaaaaaaaaaaaaaaGGGK....",
    ".....KccdddddddGGGGaaaaaaaaaaaaaaaaaaaaaGGYGK....",
    ".....KccdddddddGYYGGGaaaaaaaaaaaaaaaaaGGYYYGK....",
    "....KccddddddddGYYYYYGGGaaaaaaaaaaaaaGYKKYYGK....",
    "....KccddddddddGYYYYYYYYYGaaaaaaaaaGYYKKWKYGaK...",
    "...KccccddddddddGYYYYYYKKYYGaaaaaaGYYYKKKKGGaK...",
    "...KccccddddddddGYYYYYKKWKYGaaaaaaGGYYKaaKGGaK...",
    "...KccccddddddddGYYYYYKKKKYaaaaaaaGGYYYKKYGGaaK..",
    "..KccccccccddddaGGYYYYKaaKGaaaaaaaaGGYYYGGGaaaK..",
    "..KccccccccccbcaGGYYYYYKKYGaaaaaaaaGGGGGGGaaaaK..",
    "..KccccccbbbbbbaGGGYYYYGGGGaaaaaaaaGGGGGaPPPPaK..",
    "..KccccbbbbbbbbaaGGGGGGGGGaaaaKKKKKaaaaaaPPPPK...",
    "..KcccbbbbbbbbbbaaGGGGGGGGaaKKKKKKKKKaaaaaaaaK...",
    "...KcbbbbbbbbPPPPPaaGGGaaaaKKKKKKKKKKKaaaaaaaK...",
    "...KbbbbbbbbbPPPPPaaaaaaaaKKKKKKKKKKKKKaaaaaK....",
    "..KbbbbbbbbbbbbbbaaaaaaaaaKKKKKKKKKKKKKaaaaK.....",
    ".KbbbbbbbbbbbbbbbcaaaaaaaaKKKMMMMMMMMMKaaaaK.....",
    ".KbbbbbbbbbbbbbbccaaaaaaaaaKKMMMMMMMMMcccaaaKK...",
    ".KbbbbbbbbbbbbbccccaaaaaaaaaKMMMMMMMMMnnccccaaK..",
    "KbbbbbbbbbbbbaaaaabbbaaaaaaaaaKKKKKnndddnnnccbaK.",
    "KbbbbbbbbbaaacccccaaabbaaaaaaaadddddddddcccccbaK.",
    ".KbbbbbbaaddddnnnccccaabbaaaaacdddddddcccccccbbaK",
    ".KbbbbbacdddnndddnnnccbaaaaaaacccccccccccccccbaaK",
    "..KKKbKadddddddddcccccbaaaaaaacccccccccccccbbbaaK",
    ".....KacdddddddcccccccbbaaaaaaacccccccccccbbbaaK.",
    ".....KacccccccccccccccbaaaaaaaabcccccccbbbbaaaaK.",
    ".....KacccccccccccccbbbaaaaaaKKaabbbbbbbaaaaaaK..",
    "......KacccccccccccbbbaaKKKKK..KKaaaaaaaaaaaKK...",
    "......KabcccccccbbbbaaaaK........KKKaaaaaKKK.....",
    ".......KaabbbbbbbaaaaaaK............KKKKK........",
    "........KKaaaaaaaaaaaKK..........................",
    "..........KKKaaaaaKKK............................",
    ".............KKKKK..............................."
  ] };
  const leaf = { x: 0, y: 0, rows: [
    ".....................................KKKK..........",
    ".................................KKKKNNNNK.........",
    "...............................KKNNNNNNNK..........",
    ".............................KKNNNNNNNNNK..........",
    "............................KNNNNNNNLNNK...........",
    "...........................KNNNNNNNLNNNK...........",
    "...........................KNNNNNNLNNNK............",
    "...................KKKKKKKKKNNNNNLNNNNK............",
    "..............KKKKKLLLLLLLLLNNNLLNNNNK.............",
    "...........KKKLLLLLLLLLLLLLNNNLNNNNUUKKK...........",
    "........KKKLLLLLLLLLLLLLLLLNNLNNNUUNUUUUKKK........",
    ".......KLLLLLLLLLLULLLLLLLNNLNNUUUNUUUUUUUUK.......",
    ".....KKLLLLLLLLLLLLULLLLLLNLNVUUUNUUUUUUUUUUKK.....",
    "....KLLLLLLLLLLLLLLLULLLLLNNNUUUNUUUUUUUUUUUUUK....",
    "...KLLLLLLLLLLLLLLLLULLLLUNNNUUNUUUUUUUUUUUUUUUK...",
    "..KLLLLLLLLLLLLLLLLLLULUUNNNVUNUUUUUUUUUUUNNUUUUK..",
    ".KLLLLLLLLLLLLLLLLLLLUUUUNNNVNUUUUUUUUNNNNUUUUUUUK.",
    "KLUUUULLLLLLLLLLLLLUUUUUUNNNNUUUUUUNNNUUUUUUUUUUUUK",
    "KLLLLLUUUUUUUULLLUUUUUUUNNNVUUUNNNNUUUUUUUUUUUUUUUK",
    "KLLLLLLLLLLLLLUUUUUUUUUUNNNVNNNUUUUUUUUUUUUUUUUUUUK",
    "KLLLLLLLLLLLLUUUUUUUUUUUVNVUUUUUUUUUUUUUUUUUUUUUUUK",
    "KLLLLLLLLLLUUUUUUUUUUUUUVVVLLUUUUUUUUUUUUUUUUUUUUUK",
    "KLLLLLLLLUUUUUUUUUUUUUUUNVVVULLLLLLLUUUUUUUUUUUUUUK",
    "KLLLLLLUUUUUUUUUUUUUUUUUNKVVVVUUUUUULLLLLLLUUUUUUUK",
    "KVLLLUUUUUUUUUUUUUUUUUUNUKKKVVVVUUUUUUUUUUULLLLUUVK",
    "KVVUUUUUUUUUUUUUUUUUUUUNUK..KKVVVVUUUUUUUUUUUUUUVVK",
    ".KVVUUUUUUUUUUUUUUUUUUNUUK....KKVVVVUUUUUUUUUUUVVK.",
    "..KVVUUUUUUUUUUUUUUUUUNUUK......KKVVVVUUUUUUUUVVK..",
    "...KVVVUUUUUUUUUUUUUUNUUUUK.......KKVVVVUUUUVVVK...",
    "....KVVVUUUUUUUUUUUUUNUUUUK.........KKVVVVUVVVK....",
    ".....KKVVVVUUUUUUUUUNUUUUUK...........KKVVVVKK.....",
    ".......KVVVVVVUUUUUUUUUUUUK.............KKVK.......",
    "........KKKVVVVVVVVUUUUUUUK...............K........",
    "...........KKKVVVVVVVVVVVVK........................",
    "..............KKKKKVVVVVVVK........................",
    "...................KKKKKKK........................."
  ] };
  const tip = { x: -7, y: -5, rows: [
    "....KKKKKKK....",
    "...KPPPPPRRK...",
    "..KPPPPPPPRRK..",
    ".KPPPPPPPRPPEK.",
    "KRPPPPPPRRRREMK",
    "KRRPPPPRRRREEMK",
    "KERRRRRRRREEMMK",
    ".KRRRRRREEEMMK.",
    "..KEEEEEEEMMK..",
    "...KMEMMMMMK...",
    "....KKKKKKK...."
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
    const k=(t+25)%54;
    const peek=Math.max(0,Math.min(1,(k-6)/9,(47-k)/9));
    const reach=Math.max(0,Math.min(1,(k-19)/4,(36-k)/6));
    paint(body);
    if(reach>0){
      const end=35+Math.round(18*reach);
      const wave=x=>44+Math.round((x-33)*.28+2*Math.sin((x-33)*.31));
      for(let x=33;x<=end;x++)disc("K",x,wave(x),4);
      for(let x=33;x<=end;x++){
        const y=wave(x);
        disc("E",x,y,3);
        disc("R",x,y-1,2);
        dot(x,y-2,"P");
      }
      paint(tip,end,wave(end));
    }
    turn(leaf,19,20,-.1*peek*180/Math.PI,0,Math.round(12*(1-peek)),true);
    return canvas;
  };
})();
return reedlurker_iso;
},
function(){
const wombat_iso = (() => {
  // 穴掘りウォンバット　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    w: "#dec0a1", y: "#9b7d71", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", k: "#63515a"
  };
  const body = { x: 1, y: 9, rows: [
    "..............KKKKKKKKKKK..............",
    "............KKyyyyyyyyyyyKK............",
    "..........KKywwwwwwwyyyyyyyKK..........",
    "........KKwwwwwwwwwwwwyyyyyyyKK........",
    ".......KywwwwwwwwwwwwwyyyyyyyyyK.......",
    "......KywwwwwwwwwwwwwwwyyyyyyyyyK......",
    ".....KywwwwwwwwwwwwwwwwyyyyyyyyyyK.....",
    "....KywwwwwwwwwwwwwwwwwyyyyyyyyyykK....",
    "...KywwwwwwwwwwwwwwwwwwyyyyyyyyyyykK...",
    "...KywwwwwwwwwwwwwwwwwwyyyyyyyyyyykK...",
    "..KywwwwwwwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    "..KywwwwwwwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    ".KyywwwwwwwwwwwwwwwwwyyyyyyyyyyyyykkDK.",
    ".KyywwwwyyyyywwwwwwwyyyyyyyyyyyyyykkDK.",
    ".KyyywyyywwwwyywwwwyyyyyyyyyyyyyykkkDK.",
    ".KyyyyyywyyyyyyywwyyyyyyyyyyyyyyykkkDK.",
    "KyyyyyywyyyyyyyykyyyyyyyyyyyyyyyykkkDDK",
    "KyyyyywyyyyyyyyyykyyyyyyyyyyyyyykkkkDDK",
    "KyyyywyyyyyyyyyyykyyyyyyyyyyyyyykkkkDDK",
    ".KyyyyyyyyyyyyyyykDyyyyyyyyyyyykkkkDDK.",
    ".KyyyyyyyyyyyyyykkkyyyyyyyyyyykkkkkDDK.",
    ".KyyyyyyyyyyyyyykkkyyyyyyyyyykkkkkDDDK.",
    ".KyyyyyyyyyyyyyykkDyyyyyyyyykkkkkDDDDK.",
    ".KyyyyyyyyyyyyykkkDyyyyyyyykkkkkDDDDK..",
    ".KyyyyyyyyyyyyykkkDyyyyyyykkkkkDDDDDK..",
    ".KyyyyyyyyyyyykkkDDkkyyykkkkkkDDDDDK...",
    ".KyyyyyyyyyyyyykkDDkkkkkkkkkkDDDDDDK...",
    ".KkyyyyyyyyyyyyykkDkkkkkkkkkDDDDDDK....",
    "..KkyyyyyyyyyyyyykkkkkkkkkDDDDDDDK.....",
    "..KkkkkyyyyyyyyykkkDkkkkkDDDDDDDK......",
    "...KkkkyyyyyyyykkkkDkkkkkDDDDDDK.......",
    "....KDkkkyyDDkkkkDDDkkkkkDDDDKK........",
    ".....KDDkkkkkDDDDDDkkkkkDDDKK..........",
    "......KKDDkkkDDDDDkkkkkDDKK............",
    "........KKKDDDDDkkkkKKKKK..............",
    "...........KKKKKKKKK..................."
  ] };
  const face = { x: 13, y: 4, rows: [
    "........KKK...................................",
    ".....KKKqqqKKK..................KKKKKKK.......",
    "....KqqqyyyqqqK................KwwwwwyyK......",
    "...KqwwwwwwyykqK..............KwwwwwwyyyK.....",
    "..KqwwwwwwwwyykqK............KwwwwwwwwyykK....",
    ".KqwwwwwwwwwyyykqK..KKKKKKKKKwwwwwsssssykkK...",
    ".KqwwwwwkkkwyyykqKKKyyyyyyyyyyywwssssssskkK...",
    "KqywwwkkkssskyykDqwwwwwwwwyyyyyyyysssssskkK...",
    "KqywwkkkssssskkkDqwwwwwwwwwwyyyyyyyysssskDK...",
    "KqyywkkssssssskkDqwwwwwwwwwwwyyyyyyyyysskDK...",
    "KqyyykkssssssskDDqwwwwwwwwwwwyyyyyyyyyykDDK...",
    "KqkyykkssssssskDDqwwwwwwwwwwwyyyyyyyyyyykDK...",
    ".KqkykkkssssskDDqwwwwwwwwwwwwyyyyyyyyyyyykK...",
    ".KqkkkkkkssskDDDqwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    "..KqkkkkkkkDDDDqwwwwwwwwwwwwwyyyyyyyyyyyykkK..",
    "...KqDDDDDDDDDqwwwwwwwwwwwwwyyyyyyyyyyyyykkkK.",
    "....KqqqDDDqqqwwwwwwwwwwwwwyyyyyyyyyyyyyykkkK.",
    ".....KyyqqqwwwwwwwwwwwwwwwyyyyyyyyyyyyyqqkkkDK",
    ".....KyyywwwwwwwwwwwwwwwwyyyyyyyyyyyyyqqWqkkDK",
    ".....KyyyywwwwwwwwwwqqqwyyyywwwwwwwwwwqqqqkkDK",
    ".....KyyyyywwwwwwwwqqWWqywwwwwwwwwwwwwqBBqkkDK",
    ".....KyyyyyyyyyyyyyqqWWqwwwwwqqqqqqqqwwqqwkkDK",
    ".....KyyyyyyyyyyyyyqqqqqwwwwqqqqqqqqqqwwwwwDDK",
    ".....KyyyyyyyyyyyyyqBBBqwwwqqDBBBBBDqqqwwwwDDK",
    ".....KyyyyyyyyyyyyyyqqqwwwqqDBSSBBBBqqqqwwwwDK",
    ".....KyyyyyyyyyyyyywwwwwwwqqBBBBBBDqqqqqwwwwDK",
    "......KyyyyyyyyyPPPPwwwwwwqqDDDDDDqqqqqqwwwwK.",
    "......KyyyyyyyyyPPPPwwwwwwwqqqqqqqqqqqqwwwwwK.",
    ".......KyyyyyyyyyyywwwwwwwwwqqqqqqqqqqwwDwwK..",
    ".......KkyyyyyyyyyyywwwwwwwDwqqqqqqqqwDDwwDK..",
    "........KkkyyyyyyyyywwwwwwwwDDwwDDwwDDwwwDK...",
    ".........KkkkkkyyyyyywwwwwwwwwDDwwwwwwwwDK....",
    "..........KDkkkkkkkkkkkwwwwwwwwwwwwwwwDDK.....",
    "...........KKkkkkkkkkkkkkwwwwwwwwwwDDDKK......",
    ".............KKDDkkkkkkkDDDDDDDDDDDDKK........",
    "...............KKDDDDDDDDDDDDDDDDDKK..........",
    ".................KKKDDDDDDDDDDDKKK............",
    "....................KKKKKKKKKKK..............."
  ] };
  const far = { x: 36, y: 25, rows: [
    "....KKKKK.........",
    "...KkkkkkK........",
    "..KyyyyykkK.......",
    ".KyyyyyyykkK......",
    ".KyyyyyyyykkK.....",
    "KDyyyyyyyykkK.....",
    "KDyyyyyyyyykkK....",
    "KDyyyyyyyyykkK....",
    ".KDyyyyyyyyykkK...",
    ".KDyyyyyyyyykkK...",
    "..KDyyyyyyyyykkK..",
    "..KDyyyyyyyyykkK..",
    "...KDyyyyyyyyykkK.",
    "...KDyyyyyyyyykkK.",
    "....KDyyyyyyyykkDK",
    "....KDyyyCFyCCkCCK",
    ".....KDyACWACWAWWK",
    ".....KDDyCAyACkACK",
    "......KDDkkkkkDDK.",
    ".......KDDDDDDDK..",
    "........KKDDDKK...",
    "..........KKK....."
  ] };
  const arm = { x: 19, y: 28, rows: [
    ".....KKKKK.................",
    "...KKwwwkkKK...............",
    "..KwwwwwwwkkK..............",
    ".KywwwwwwwwkkK.............",
    ".KwwwwwwwwwwkkK............",
    "KDwwwwwwwwwwwkkK...........",
    "KywwwwwwwwwwwwkkK..........",
    "KDywwwwwwwwwwwykDK.........",
    "KDywwwwwwwwwwwwkkKKKKK.....",
    "KDyywwwwwwwwwwwwwwwwkkKK...",
    ".KDyywwwwwwwwwwwwwwwwwkkK..",
    ".KDDyywwwwwwwwwwwwwwwwykDK.",
    "..KDDyywwwwwwwwwwwwwwwwkkK.",
    "...KDDywwwwwwwwwwwwwwwwkkDK",
    "....KDyywwwwwwwwwwwwwwwykDK",
    ".....KDyywwwwwwwAAwwCCykCDK",
    ".....KDDyywwwwwAWWwCWWyCWWK",
    "......KDDyyywwwCWWwCWWyCWWK",
    ".......KDDyyyyyCWyyCWykCWK.",
    "........KDDDkyyyAyyCkkDCDK.",
    ".........KDDDDDDDDDDDDDDK..",
    "..........KKDDDDDDDDDDKK...",
    "............KKKKKKKKKK....."
  ] };
  const dirt = { x: 20, y: 42, rows: [
    "..HHHHH..",
    ".HOOOOJH.",
    ".HOIOOJH.",
    "HJOOOJJHH",
    ".HJJJJHH.",
    ".HHJHHHH.",
    "..HHHHH.."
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
    const t = frame % 42;
    const a=t*Math.PI/7;
    const scoop=Math.sin(a);
    turn(far,42,31,-.42*scoop*180/Math.PI,0,Math.round(1.5*Math.cos(a)),true);
    paint(body);
    turn(arm,26,34,.63*scoop*180/Math.PI,0,-Math.round(1.5*Math.cos(a)),true);
    turn(face,30,24,.075*Math.cos(a)*180/Math.PI,0,Math.round(Math.sin(a*2)),true);
    for(let i=0;i<2;i++){
      const j=(t+5*i+1)%14;
      if(j<12)paint(dirt,-2*j+i,Math.round(2-(4+4*i)*Math.sin(j*Math.PI/11)));
    }
    return canvas;
  };
})();
return wombat_iso;
},
function(){
const runechain_iso = (() => {
  // 封魔の手かせ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", i: "#cbb7ff",
    h: "#9c6cfa", n: "#bcf4ff", f: "#49266a"
  };
  const left = { x: 0, y: 18, rows: [
    "...........KKKKKKKKK..........",
    ".........KKWWWWWWWWWKKK.......",
    ".......KKCWWWWWWWWWCCCAK......",
    "......KCCCCWWWWWWWWCCAAAK.....",
    ".....KCCCCCCWWWWWWCCAAASSK....",
    "....KCCCCCCCWWWWWWCAAASSSSK...",
    "...KCCCCCACCAAAAACCAASSSSSSK..",
    "..KWWCCCCBBBBAAAABBBSSSSSSSK..",
    ".KWWWWCCBBBBBAAAAABBBSSSAAAAK.",
    ".KWWWWWBBBBBBDDDDDBBBBAAAAAAK.",
    "KWWWWWABBBDDDKKKKKDDDBBAAAAABK",
    "KWWWWWAABDKKK.....KKKDBCCAAABK",
    "KWWWWWAADK...........KKCCCAABK",
    "KWWWWWADK...........KKAKKAAABK",
    "KWWWWWAK..........KKAAAAAKKABK",
    "KWWWCCCK........KKAAAAAAAAAKKK",
    "KWCCCAAAK......KCAAAACCAAAAACK",
    "KACCAAAASKKK...KBCCACCCCAACCSK",
    ".KAAAAAAAAACKKKKBBBCCDDAABSSSK",
    ".KBAAAAAAAACCCCKBBBACDDABBSSSK",
    ".KDBAAAAAACCCCCKBBBAADDBBDSSSK",
    "..KBBAAAAACCCCCKDBBBBBBBDSSSDK",
    "..KDBBAAAACCCCCKDDDBBDDDSSDDDK",
    "...KDBBBBCCCCCAAKDDDDBASDDDDK.",
    "....KDBBBBBBBBBBBKKDDDDDDDKK..",
    ".....KDBBBBBBBBBBBBKKDDDKK....",
    "......KDDDBBBBBBBBBDDKKK......",
    ".......KKKDDDDDDDDDKK.........",
    "..........KKKKKKKKK..........."
  ] };
  const rightBase = { x: 31, y: 17, rows: [
    ".........................KKK...",
    "........................KCCAK..",
    ".......................KCCCCAK.",
    ".......................KCCCCAK.",
    ".KKKKK................KCCCCAABK",
    "KWWWWWK...............KACCBBBDK",
    "KWWWWWK...............KAAABBBDK",
    "KWWWWWAK..............KKAABBBK.",
    "KWWWCCCK.............KSKBBBDDK.",
    "KWCCCAAAK...........KSSSKDDDKK.",
    "KACCAAAASKKK.....KKKSSSSSKKKBK.",
    ".KAAAAAAAAACKKKKKSSSSSSSSBBBDK.",
    ".KBAAAAAAAACCCCAASSSSSSSBBBBK..",
    ".KDBAAAAAACCCCCAASSSSSSBBBBDK..",
    "..KBBAAAAACCCCCAASSSSSBBBBDK...",
    "..KDBBAAAACCCCCAASSSBBBBBDK....",
    "...KDBBBBCCCCCAAASBBBBBBDK.....",
    "....KDBBBBBBBBBBBBBBBBBDK......",
    ".....KDBBBBBBBBBBBBBBDDK.......",
    "......KDDDBBBBBBBBBDDKK........",
    ".......KKKDDDDDDDDDKK..........",
    "..........KKKKKKKKK............"
  ] };
  const arc = { x: 31, y: 10, rows: [
    "...........KKKKKKKKK..........",
    ".........KKWWWWWWWWWKKK.......",
    ".......KKCWWWWWWWWWCCCAK......",
    "......KCCCCWWWWWWWWCCAAAK.....",
    ".....KCCCCCCWWWWWWCCAAASSK....",
    "....KCCCCCCCWWWWWWCAAASSSSK...",
    "...KCCCCCACCAAAAACCAASSSSSSK..",
    "..KWWCCCCBBBBAAAABBBSSSSSSSK..",
    ".KWWWWCCBBBBBAAAAABBBSSSAAAAK.",
    ".KWWWWWBBBBBBDDDDDBBBBAAAAAAK.",
    "KWWWWWABBBDDDKKKKKDDDBBAAAAABK",
    "KWWWWWAABDKKK.....KKKDBCCAAABK",
    "KWWWWWAADK...........KDCCCAABK",
    "KAAAAAADK.............KBBBBBBK",
    ".KAAAAAK...............KBBBBBK",
    ".KAAAAAK...............KBBBBBK",
    ".KDDDDDK...............KDDDDDK",
    "..KKKKK.................KKKKK."
  ] };
  const gem = { x: 26, y: 14, rows: [
    "......K.......",
    ".....KDK......",
    "....KDiDK.....",
    "...KDihiDK....",
    "...KihhiiDK...",
    "..KDWWhiiiDK..",
    ".KDhWWhiiiiDK.",
    "KDhhhhhiihhhDK",
    "KDhhhhfffffDDK",
    "KDDhhfffffiDK.",
    ".KDhffffffDDK.",
    ".KDffffffDDK..",
    ".KDDifffiDDK..",
    ".KDDDDiiDDK...",
    "..KDDDDDDDK...",
    "..KDDDDDDK....",
    "..KDDDKKK.....",
    "...KKK........"
  ] };
  const link = { x: -5, y: -8, rows: [
    "....KKK....",
    "...KBBBK...",
    "..KBBABBK..",
    ".KBAABBBBK.",
    ".KBAKKKBBK.",
    "KDADK.KDDDK",
    "KDDK...KDDK",
    "KDDK...KDDK",
    "KDDK...KDDK",
    "KDDK...KDDK",
    "KDDK...KDDK",
    "KDDDK.KDDDK",
    ".KDDKKKDDK.",
    ".KDDDDDDDK.",
    "..KDDDDDK..",
    "...KDDDK...",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 15, 1, 1);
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
    const k=(t+30)%60;
    const lift=Math.max(0,Math.min(1,(k-14)/12,(51-k)/10));
    paint(left);
    const y=-Math.round(3*lift);
    turn(arc,57,22,.88*lift*180/Math.PI,0,y,true);
    paint(rightBase,0,y);
    paint(gem,0,y);
    turn(link,0,0,-.68*180/Math.PI,24,42+Math.round(lift),true);
    turn(link,0,0,.42*180/Math.PI,38,39+Math.round(2*lift),true);
    turn(link,0,0,1.43*180/Math.PI,32,44+Math.round(4*lift),true);
    if(k>=8&&k<23)star(31,20+y,1+Math.round(3*Math.sin((k-8)*Math.PI/15)),"n");
    return canvas;
  };
})();
return runechain_iso;
},
function(){
const eclair_iso = (() => {
  // チョコエクレア　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", O: "#ca7026", H: "#733828",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const pastry = { x: 0, y: -3, rows: [
    "...........................................KKKKKKKKKKK........",
    ".........................................KKJJJJJJJJJJJKK......",
    ".......................................KKJJJJJJJJJJJJJJJK.....",
    ".....................................KKJJJJJJJJJJJJJJJJJJK....",
    "...................................KKJJHHHHHHTTTTTTTHHHHHjK...",
    ".................................KKJJHHHHHHTTHHHHHHHHHHHHjjK..",
    "...............................KKJJHHHHHHTTHHHHHHHHHHHHHHjjjK.",
    ".............................KKJJHHHHHHTTHHHHHHHHHHHHHHHHjjjK.",
    "...........................KKJJHHHHHHTTHHHHHHHHHHHHHHHHHHjjjK.",
    ".........................KKJJHHHHHHTTHHHHHHHHHHHHHHHHHHHHjjjK.",
    ".......................KKJJHHHHHHTTHHHHHHHHHHHHHHHHHHHHHHjjjK.",
    ".....................KKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjK.",
    "...................KKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjK.",
    ".................KKJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjjjjjjTK.",
    "...............KKJJHHHHHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjTK..",
    ".............KKJJHHHHHHHHHHHHHHHJJHHHjjjjjjjjjjjjjjjjjjjjOOK..",
    "...........KKJJHHHHHTTHHHHHHJJJJHHHjjjjjjjjjjjjjjjjjjjjjOOFIK.",
    ".........KKJJHHHHHTTHHHHHHJJHHHHHjjjjjjjjjjjjjjjjjjjjjjOOFFIK.",
    ".......KKJJHHHHHTTHHHHHHJJHHHHHjjjjjjjjjjjjjjjjjjjjjjjOOFFFITK",
    ".....KKJJHHHHHTTHHHHHHJJHHHHHjjjjjjjjjjjjjjjjjjjjjjjOOFFFFFITK",
    "....KJJHHHHIIIHHHHHHJJHHHHHjjjjjjjjjjjjjjjjjjjjjjjjOFFFFFFIITK",
    "...KJHHHHHTTHHHHHHHJHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjFFFFFFFIITK.",
    "..KHHHHHTTHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjFFFFFFFFIITTK.",
    ".KHHHHTTHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjOOFFFWFFFFIIITTTK.",
    "KHHHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjOOFFFWWIIIIIITTTTTK.",
    "KHHHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjFFFWWFFFTTTTTTTTTTK.",
    "KHHHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjFFWWFFFIIITTTTTTTTTK.",
    "KHHHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjjFWWIIIIIITTTTTTTTTTK..",
    "KHHHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjjjFFWWFFFTTTTTTTJJJJJJJJK..",
    "KHHHHHHHHjjjjjjjjjjjjjjjjjjjjjjjjOFFWWWFFFFIITTJJJJJJJJJJJK...",
    "KHHHHHHjjjjjjHHHHjjjjjjjjjjjjjjjjWWWFFFFFIIITTJJJJJJJJJJJK....",
    "KTHHHjjjjHHHHHHHHHHjjjjjjjjjjjjjWFFFIIIIIITTTHHHHHHHHHHKK.....",
    ".KTjjjjjjjHHHHHHHHjjjjjjjjjjFFFWFFFIITTTTTTTHHHHHHHHHKK.......",
    ".KOOjjjjjjHHHHHHHjjjjjjjOOFFFWWIIIIITTTHHHHHHHHHHHHKK.........",
    ".KFOOjjjjjjHHHHjjjjjjjjOFFWWWFITTTTTTTHHHHHHHHHHHKK...........",
    ".KFFOOOjjjjHHHjjjjjjjOFFFFFFIIITTHHHHHHHHHHHHHHKK.............",
    ".KFFFFOOOOjjjjjjOOOOFFFIIIIIITTTHHHHHHHHHHHHHKK...............",
    ".KTFFFFFFOOjjjjOOFFFFFWWTTTTTTTHHHHHHHHHHHHKK.................",
    ".KTFFFFFFFFFFFFFFFFWWWFFIITTHHHHHTTHHHHHHKK...................",
    ".KTTFFFFFFFWWFFFFWWFFFIIITTHHHTTTHHHHHHKK.....................",
    ".KTTTIIIIIFFFWWWWIIIIIITTTHHTTHHHHHHHKK.......................",
    ".KTTTTTTTTTFFFFFFITTTTTTTHTTHHHHHHHKK.........................",
    ".KTTTTTTOJJJIIIIIITTTHHHTTHHHHHHHKK...........................",
    ".KTTTITJJJJJJTTTTTTTHHTTHHHHHHHKK.............................",
    "..KTTJIIJJJJJJJHHHHHTTHHHHHHHKK...............................",
    "..KJJJJJIIJJJHHHHHHHHHHHHHHKK.................................",
    "...KJJJJJJIIIHHHHHHHHHHHHKK...................................",
    "....KJJJJHHHHHHHHHHHHHHKK.....................................",
    ".....KKHHHHHHHHHHHHHHKK.......................................",
    ".......KKHHHHHHHHHHKK.........................................",
    ".........KKKKKKKKKK..........................................."
  ] };
  const glaze = { x: 5, y: -1, rows: [
    ".........................................F..........",
    "........................................FFF.........",
    "........................................FFFF........",
    "........................................FFFFF.......",
    "........................................FFFFFFF.....",
    ".............................F.........FFFIIFFFF....",
    "............................FFF........FFFIIIFFFF...",
    "............................FWFFF......FFF..IIIFFF..",
    "............................FFWFFF.....FFF....IIFFF.",
    "............................FFFWWFF....FFF.....IIFFF",
    "...........................FFFIIIWFF...FFF......IIFI",
    ".................F.........FFFI.IIWFFFFFFI.......III",
    "................FFF........FFF...IIWWFFFFI..........",
    "................FFFFF......FFF....IIFWFFF...........",
    "................FFFFFF.....FFF.....IIIWFF...........",
    "................FFFFFFF....FFF.......IIFI...........",
    "...............FFFIIIFFF...FFF........III...........",
    "......F........FFFI.IIFFFFFFFI......................",
    ".....FFF.......FFF...IIFFFFFFI......................",
    "....FFWFF......FFF....IIFFFFF.......................",
    "....FWFWFF.....FFF.....IIIFFF.......................",
    "...FFWIIWFFF...FFF.......IIFI.......................",
    "...FWFIIIWWFF..FFF........III.......................",
    "..FWFI..IIFWFFFFFI..................................",
    ".FFWII...IIIWFFFFI..................................",
    ".FWFI......IIFFFF...................................",
    "FFFI........IIFFF...................................",
    "IFII.........IIFI...................................",
    "III...........III..................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 16, 1, 1);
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
    const t = frame % 60;
    const k=(t+34)%60;
    paint(pastry);
    const reach=Math.min(49,k*2,(60-k)*5);
    each(glaze,(x,y,c,i)=>{if(i<reach*glaze.rows[0].length/49)dot(x,y,c);});
    if(k>22&&k<46){
      const u=k-23;
      const y=9+Math.round(Math.min(u,10)*.87+Math.max(0,u-10)**2*.19);
      if(u<11)line("W",54,9,54,y,2);
      disc("O",55,y,3);
      disc("F",55,y-1,2);
      dot(54,y-2,"W");
    }
    return canvas;
  };
})();
return eclair_iso;
},
function(){
const planetarium_iso = (() => {
  // 夜のプラネタリウム　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa", T: "#ea9647",
    d: "#64ceff", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    f: "#49266a"
  };
  const hall = { x: -1, y: -1, rows: [
    ".......................KKKKKKKKKKKKKKK.......................",
    "....................KKKKKKKKKKKKKKKKKKKKK....................",
    ".................KKKKKKbbbbbbbbbbbbbbaKKKKKK.................",
    "...............KKKKKbbbbbbbbbbbbbbbbbbbaaKKKKK...............",
    "..............KKKbbbbbhhbbbbbbbbbbbbbbbbbaaaKKK..............",
    "............KKKbbbbbhhhbbbbbbbbbbbbbbbbbbbaaaaKKK............",
    "...........KKKbbbhhhhiihhhhbbbbbbbbbbbbbbbbaaaaKKK...........",
    "..........KKbbbhhhhiihhhhhhhbbbbbbbbbbbbbbbbaaaaaKK..........",
    ".........KKbbbhhhiihhhhhhhhhhbbbbbbbbbbbbbbbaaaaaaKK.........",
    "........KKbbbhhhihhhhhhhhhhhhbbbbbbbbbbbbbbbbaaaaaaKK........",
    ".......KKbbbhhiihhhhhhhhhhhhhhbbbbbbbbbbbbbbbaaaaaaaKK.......",
    "......KKbbbhhihhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbaaaaaaaaKK......",
    ".....KKbbbhhihhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbaaaaaaaaaKK.....",
    "....KKbbbhhhihhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbaaaaaaaaaaKK....",
    "....KKbbbhhihhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbbaaaaaaaaaaKK....",
    "...KKbbbhhihhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbbbaaaaaaaaaafKK...",
    "...KKbbbhhhhhhhhhhhhhhhhhhbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaKK...",
    "..KKbbbbhhhbhhhhhhhhhhhhhbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaafKK..",
    "..KKbbbhhhbbbhhhhhhhhhhbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaafKK..",
    ".KKbbbbhhbbbbbhhhhhhhbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaffKK.",
    ".KKbbbhhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaffKK.",
    ".KKbbbhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaffKK.",
    ".KKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaffKK.",
    "KKWbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaafffWKK",
    "KKWbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaafffWKK",
    "KKCbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaafffCKK",
    "KKCabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaffffCKK",
    "KKCabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaffffCKK",
    "KKSaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaafffffDKK",
    "KKBCaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaffffCDKK",
    "KKBSCaabbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaffffCDDKK",
    ".KKBSCaabbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaffffCDDKK.",
    ".KKBBCCaaabbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaffffCDDDKK.",
    "..KKBBCCaaaaabbbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaffffBBDDKK..",
    "...KKBBSCCaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKKaaaafffBCCDDKK...",
    "...KIKBSSSCCCaaaaaaaaaaaaaaaaaaaaaaaaaaKKIIIKKafCCCCDDDKOK...",
    "...KIIKKSSSSCCCCCaaaaaaaaaaaaaaaaaaaaKKIIIIIIIKKCDDDDKKaOK...",
    "...KIIIIKKSSSSSCCCCCCCaaaaaaaaaaaaaKKIIIIIIIIIIIKKDKKccbaK...",
    "...KIIIIacKKSSSSSSSCCCCCCCCCCCCCCKKIIIIIIIIIIIIIIIKKccccbaK..",
    "...KIIIIacFFKKKSSSSSSSSSSSSCCCCKKIIIIIIIIIIIIIIIIIFFKYYGbaK..",
    "...KIIIaccFFYYGKKKKSSSSSSSSSSSKFFIIIIIIIIIIIIIIIFFOOKYYGbaaK.",
    "...KIIIaccYYYGGbaaFKKKKKKKKSSSKJJFFIIIIIIIIIIIFFOOOOKYGGbaaK.",
    "...KTIIabcGGGGOaaaFFFFaccccKKKKJJJJFFIIIIIIIFFOOOOHHKGGOaaaK.",
    "...KTIIIabOGGOOaaFFFFFacFFYYGbKHHTJJJFFIIIFFOOOOHHOOKGOOaaK..",
    "...KTTIIaabbbaaaaFFFFaccFFYYGbKJJHHJJJJFFFOOOOHHOOOOKbaaaaK..",
    "...KOTHIFaaaaaaaFFFFFaccYYYGGbKJJTJHHJJJIOOOHHOOOaaOKaaaaK...",
    "...KJTTHHFaaaaaFFFFFFabcGGGGOaKJJTJJJHHJIOHHOOOaccaOKaaaHK...",
    "...KJOTTTHFFFFFFFFFFFFabOGGOOaKJJTJJJJJHHHOOOaIdccaOKOTHHK...",
    "....KJTTTIHHFFFFFFFFFFaabbbaaaKJJTJJJJJJIOOacWIcccaOKTTHK....",
    "....KJOTTIIIHHFFFFFFFFFaaaaaaaKJJTJJJJJJIaccWdIcccaOKTHHK....",
    ".....KJOTTTIIIHHHFFFFFFFaaaaaFKJJTJJJJJJIacWcdIcccaOKHHK.....",
    ".....KJJJTTTTIIIIHHHFFFFFFFFFFKJJTTJJJJJIaccdcIcccaHKHHK.....",
    "......KJJOTTTTTTIIIIHHHHHHIFFFKHHJJTTJJJIacdccIcccaHKHK......",
    ".......KKOOOTTTTTTTTIIIIIIHHHHKHHHHJJTTJIaccccIcccaKKK.......",
    ".........KOOOOOTTTTTTTTTTTTIIIIKKHHHHJJJIaccccIcccaKK........",
    "..........KKOOOOOOTTTTTTTTTTTTTTTKKHHHHJIaccccIcaaaKK........",
    "............KKKOOOOOOOOOTTTTTTTTTTTKKHHHHaccccaaaKKK.........",
    "...............KKKOOOOOOOOOOOOOOOOOOOKKHHaccaaaKKKK..........",
    "..................KKKKKKOOOOOOOOOOOOOKKKKaaaaKKKK............",
    "........................KKKKKKKKKKKKK..KKaaKKKK..............",
    "........................................KKKKK................",
    ".........................................KK.................."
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
    const k=(t+48)%72;
    paint(hall);
    const stars=[[10,23],[17,15],[24,22],[35,17],[33,8],[44,13],[45,22],[35,17]];
    for(let i=0;i<stars.length;i++){
      const age=k-i*6;
      if(age<0||k>63+i)continue;
      const [x,y]=stars[i];
      if(i&&k<63){
        const [u,v]=stars[i-1];
        for(let j=0;j<=Math.min(age*2,10);j++){
          dot(u+Math.round((x-u)*j/10),v+Math.round((y-v)*j/10),"d");
        }
      }
      star(x,y,age<4?2:1,"W","Y");
    }
    return canvas;
  };
})();
return planetarium_iso;
},
function(){
const ginkgo_iso = (() => {
  // 銀杏の秋枝　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#512531", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128"
  };
  const limb = { x: 0, y: 11, rows: [
    "...........................K.........................",
    "..........................KJK.........KKKK...........",
    ".........................KJJJK.......KhhhhK..........",
    "..........................KJJJK.....KhhhhhK..........",
    "..........................KJJJK.....KhhhhK...........",
    "...........................KJJJK...KhhhhhK...........",
    "................K..........KJJJK...KhhhhhK...........",
    "...............KJK..........KJJJK.KhhhhhK.......KKKK.",
    "..............KJJJK.........KJJJKKhhhhhhK.KKKKKKhhhhK",
    "...............KJJJK.........KJJJKhhhHhKKKhhhhhhhhhhK",
    "...............KJJJK.........KJJJhhHHHhhhhhhhhhhhhhhK",
    "................KJJJK.........KJJJHHHhhhhhhhhhhhhhKK.",
    "................KJJJK.........KJJJHHHhhhhhhhhhhKKK...",
    ".................KJJJK.......KhHJJJHhhhhhhhhKKK......",
    ".................KJJJK.....KKhHHHJHHhhhhhKKK.........",
    "..................KJJJK...KhHHOHHHHhhhKKK............",
    "..................KJJJK.KKhHOOHOHhhhKK...............",
    "...................KJJJKhHOOHHOOOOKK.................",
    "...................KJJJhOOHHHHhOOOOKK................",
    "...................KKJJJHHHHHhhhOOOOOK...............",
    "..................KhHJJJHHHHhhKKKKOOOOK..............",
    "................KKHOOHJJJHhhhK....KOOOOK.............",
    "..............KKHHOHHHHJHhhhK......KOOOOKKKKKKKK.....",
    ".............KHHOOHHHHHhhhKK......KOOOKKOYYYYGGTK....",
    "...........KKHHOHHHHHHhhhK.....KKKKOOOKKYYYYYYGGTK...",
    ".........KKHHOOHHHHHhhhKK....KKHHHKOOOKYYIIIYYGGGTK..",
    ".......KKHHOOHHHHHhhhhK.....KHHTTTHHOOGYYIIIYYGGGTJK.",
    ".....KKHHOOHHHHHHhhhKK.....KHGGGGTTOHKYYYYYYYGGGTTJK.",
    "...KKHHOOHHHHHHhhhhK......KHGGGGGGTTOHGYYYYYGGGGTTJHK",
    ".KKHHOOHHHHHHhhhhKK......KHGGGIIIGTTOOHGGGGGGGGTTJJHK",
    "KhHOOHHHHHHhhhhhK........KHGGGIIITTTOOHGGGGGGGTTTJJHK",
    ".KhHHHHHHHhhhhKK........KHTGGGGGGTTTOOJHGGGGTTTTJJHK.",
    ".KhhHHHHhhhhKK..........KHTGGGGGTTTOOJJHTTTTTTTJJHHK.",
    "..KhhHhhhhhK............KHTTTTTTTTTOOJHHTTTTTJJJHHK..",
    "...KhhhhhKK.............KHTTTTTTTTOOOJHHJJJJJJHHHK...",
    "...KhhhhK...............KHOTTTTTTOOOJJHHKHHHHHHHK....",
    "....KhKK.................KHOOOOOOOOJJHHK.KKKKKKK.....",
    ".....K...................KHJOOOOOJJJHHHK.............",
    "..........................KHJJJJJJJHHHK..............",
    "...........................KHHJJHHHHHK...............",
    "............................KHHHHHHHK................",
    ".............................KKHHHKK.................",
    "...............................KKK..................."
  ] };
  const left = { x: -1, y: 5, rows: [
    "..................KKKK.......",
    "...............KKKOOOOKKKK...",
    ".............KKOOOOOGGOOOOK..",
    "........KK..KOOOOGGGGYYYOOK..",
    "......KKOOKKKOOGGYYYYYYYYGOK.",
    "....KKOOGGGGOOOGGYYYYYYYYGGK.",
    "...KOOOYYIYYGOOGGYYYYYYYYYGOK",
    "..KOOOYIIYYYYOOGYYYYYYYYYGOOK",
    "..KOOYIYYYYYYGOOYYYYYTYYYGOOK",
    ".KOOGYYYYYYYYYGOGYYYYTYYGGOK.",
    ".KOGYYYYTYYYYYGGGYYYYTYYGGOK.",
    ".KOYYYYYYTGYYYYGGGYYTYYGGOOK.",
    ".KOYYYYYGGTTGYYGGGGYTYGGGOOK.",
    "KOOOYYGGGGGGTGGGGGGYTYGGGOK..",
    "KOOOYGGGGGGGGTGGGGGGTGGGGOK..",
    ".KOOGGGGGGGGGGTTGGGTGGGGOOK..",
    "..KOOOGGGGGGGGGGTGGTGGGGOK...",
    "..KOOOOOOOGGGGGGGTGTGGGGOK...",
    "...KOOOOOOOOOOGGGGTGGGGOOK...",
    "....KKKOOOOOOOOOGGGTGGGOK....",
    ".......KKKKKOOOOOGGTGGOOK....",
    "............KKKOOOOGTGOK.....",
    "...............KKOOOGOOK.....",
    ".................KKOOOK......",
    "...................KKOK......",
    ".....................K......."
  ] };
  const top = { x: 18, y: -1, rows: [
    "..........KK.....................",
    "......KKKKJJKK...................",
    "....KKJJJJJGGJKK...KKKKKKK.......",
    "...KJJJGYYYGGGJJK.KJJJJJJJK......",
    "..KJJGGYYIYYYYYJJKKJGGYYGGJK.....",
    "..KJGGYIIYYYYYYGJKJJGYYYYYGJK....",
    ".KJJGIIYYYYYYYYYJJJGGYYYYYYYJK...",
    ".KJGYYYYYYYYYYYYGJJGYYYYYYYYYJK..",
    "KJGYYYYYTYYYYYYYGJGGYYYYYYYYYGJK.",
    "KJJGYYYYYTYYYYYYGJGYYYYYTYYYYYGJK",
    ".KJGGGYYYTYYGGYYYGGYYYYTGGGYYYJK.",
    ".KJJGGGYYYTYGGGGYGGYYYTGGGGGGJJK.",
    "..KJGGGGGYTYGGGGGGGYYTGGGGGGGJK..",
    "..KJJGGGGGGTGGGGGGYYTGGGGGGGJJK..",
    "...KJGGGGGGGTGGGGGTTGGGGGGGJJK...",
    "...KJJGGGGGGTGGGGTYGGGGGGGJKK....",
    "....KJJJGGGGGTGGTGGGGGGGJKK......",
    ".....KKJJGGGGTGTGGGGGGJKK........",
    ".......KJJJGGGTGGGGGJKK..........",
    "........KJJJGGGGGGJKK............",
    ".........KKJJJGGJJK..............",
    "...........KJJJJKK...............",
    "............KKJK.................",
    "..............K.................."
  ] };
  const free = { x: -12, y: -13, rows: [
    "................KKK..........",
    "..............KKOOOKKK.......",
    "............KKOOOOGOOOK......",
    "...........KOOOOGYYGGOOK.....",
    "..........KOOOGGYIYYYGGK.....",
    ".........KOOOGYYYYIIYYYOK....",
    "........KOOGGYYYYYYYIIYGOK...",
    ".......KOOGGYYYYYTYYYYYGOK...",
    ".....KKOOGGGGYYTTYYYYYYGOOK..",
    "....KOOGGGGGGGTYYYYYYYYGGOK..",
    "...KOOGGGGGGTTGYYYYYYGGGGOK..",
    "..KOOGGGGGTTGGGGYYGGGGGOOOK..",
    ".KOGGGTTTTGGGGGGGGGGGOOOOOK..",
    "KOGGTTGGGGGGGGGGGGGOOOOOKK...",
    ".KOGGGTTGGGGGGGGGGGGGOOKKKK..",
    "..KOGGGGTTGGGGGGGGGGGGGGOOOK.",
    "...KOOGGGGTTTGGGYYYYGGGGGGOK.",
    "...KOOOGGGGGGTTGYYYYYYYYYGOK.",
    "....KOOOGGGGGGGTTYYYYYYYYGOOK",
    ".....KOOOGGGGGGGGTYYYYYYYGOOK",
    "......KOOOOGGGGGGGTTYYYYYGOOK",
    ".......KKOOOGGGGGGYYTYYYYOOK.",
    ".........KOOOGGGGGGYYTYYOOK..",
    "..........KKOOGGGGGYYYYGOOK..",
    "............KKOOGGGGYGGOOK...",
    "..............KOOGGGGGOOK....",
    "...............KKOOOOOOK.....",
    ".................KKKKKK......"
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a=t*Math.PI/36;
    paint(limb);
    turn(left,20,29,.13*Math.sin(2*a)*180/Math.PI,0,0,true);
    turn(top,32,21,.11*Math.sin(2*a-1)*180/Math.PI,0,0,true);
    if(t<62){
      const fall=Math.max(0,(t-21)/40);
      const x=Math.round(43+5*Math.sin(3*Math.PI*fall)-9*fall);
      const y=26+Math.round(fall*(18+5*fall));
      turn(free,0,0,(fall*5.2+.16*Math.cos(2*a))*180/Math.PI,x,y,true);
    }
    return canvas;
  };
})();
return ginkgo_iso;
},
function(){
const kettlegrill_iso = (() => {
  // 炭火の丸いグリル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", q: "#363047", o: "#ff6b22"
  };
  const grill = { x: -5, y: 7, rows: [
    "............................KKKKKKK............................",
    ".......................KKKKKPPPPPPPKKKKK.......................",
    "....................KKKPPPPPPPPPPPPRRRRRKKK....................",
    "..................KKPPPPPPPPPPPPPPPPRRRRRRRKK..................",
    ".................KPPPPPPPPPPPPPPPPPPRRRRRRRRRK.................",
    "...............KKPPPPPPPPPPPPPPPPPPPRRRRRRRRRRKK...............",
    "..............KPPPPPPPPPPCCCCCCCCCCCCCRRRRRRRRRRK..............",
    ".............KPPPPPPCCCCCKKKKKKKKKKKKKCCCCCRRRRRRK.............",
    "............KPPPPPCCCKKKKKKKBBBBDKKKKKKKKKCCCRRRREK............",
    "...........KRPPCCCKKKKKKKKBBBBBBBDDKKKKKKKKKKCCCREEK...........",
    "...........KPPCCKKKBBBBDKKBBBBBBBDDKKBBBBDKKKKKCCEEK...........",
    "..........KRCCCKKBBBBBBBDDBBBBBBDDqBBBBBBBDDKKKKCCCEK..........",
    ".........KRCCKKKKBBBBBBBDDDDDDDDDDqBBBBBBBDDKKKKKKCCEK.........",
    ".........KCCKKKKDBBBBBBDDqDDDDDDqqDBBBBBBDDqqKKKKKKCCK.........",
    "........KKCKKKKKKDDDDDDDDqKKqqqqqKKDDDDDDDDqKKKKKKKKCKK........",
    "..KKKKKKKCCKKKKKKDDDDDDqqqKKKKKKKKKDDDDDDqqBBBBDKKKKCCKKKKKKK..",
    ".KBBBBBBKCKKKKBBBBDqqqqBBBBDKKKKKBBBBDqqqBBBBBBBDDKKKCKBBBBBBK.",
    "KBBBBBBKCCKKBBBBBBBDDBBBBBBBDDKBBBBBBBDDKBBBBBBBDDKKKCCKBBBBBBK",
    "KBBBBBBKCCKKBBBBBBBDDBBBBBBBDDKBBBBBBBDDDBBBBBBDDqqKKCCKBBBBBBK",
    "KBBBDDDKCCKDBBBBBBDDDBBBBBBDDqDBBBBBBDDqqDDDDDDDDqKKKCCKDDDBBBK",
    "KBBBKKKKBCKKDDDDDDDDqDDDDDDDDqKDDDDDDDDqKDDDDDDqqqKKKCBKKKKBBBK",
    "KDBBBK.KBCCKDDDDDDqqqBBBBDDqqqKDDDDDBBBBDKKqqqqqKKKKCCBK.KBBBDK",
    "KDBBBKKKKBCKKKqqqqqBBBBBBBDDKBBBBDBBBBBBBDDKKKKKKKKKCBKKKKBBBDK",
    ".KBBBBBBKBCCKKKKKKKBBBBBBBDBBBBBBBBBBBBBBDDKKKKKKKKCCBKBBBBBBK.",
    ".KBBBBBBBKBCCKKKKKDBBBBBBDDBBBBBBDBBBBBBDDqqKKKKKKCCBKBBBBBBBK.",
    ".KDBBBBBBKRBCCCKKKKDDDDDDDDBBBBBBDDDDDDDDDqKKKKKCCCBMKBBBBBBDK.",
    ".KDDDDDDDDKRBBCCKKKDDDDDDqqDDDDDDDDDDDDDqqqKKKKCCBBMKDDDDDDDDK.",
    "..KKKKKKKKKRRBBCCCKKKqqqqqKDDDDDDqqqqqqqqKKKKCCCBBMMKKKKKKKKK..",
    "...........KRPWBBBCCCKKKKKKKKqqqqqKKKKKKKKCCCBBBMMMK...........",
    "...........KERPWRBBBCCCCCKKKKKKKKKKKKKCCCCCBBBMMMMMK...........",
    "............KEEPWRRRBBBBBCCCCCCCCCCCCCBBBBBMMMMMMMK............",
    ".............KEEPWRRRRRRBBBBBBBBBBBBBBBEEEMMMMMMMK.............",
    ".............KEEEPPERRRRRRRREEEEEEEEEEEEMMMMMMMMMK.............",
    "..............KEEEEPPEEEEEEEEDDDDDDDDEEMMMMMMMMMK..............",
    "...............KMEEEEPPEEEEEDBSAASSSBDMMMMMMMMMK...............",
    "................KKEEEEEEEEEEDBBDDBDDBDMMMMMMMKK................",
    ".................KKMMEEEEEEEEDDDDDDDDMMMMMMMKK.................",
    "................KSSKKMMMMMMMMMMMMMMMMMMMMMKKBDK................",
    "................KSSSBKKMMMMMMMMMMMMMMMMMKKSSBDK................",
    "................KSSSBDKKKKMMMMMMMMMMMKKKKSSSBBK................",
    "...............KSSSBBDK...KKKKKKKKKKK...KDSSSBDK...............",
    "...............KSSSBDDK......KSSSBDK....KDSSSBDK...............",
    "...............KSSSBDK.......KSSSBDK.....KSSSBBK...............",
    "..............KSSSBBDK.......KSSSBDK.....KDSSSBDK..............",
    "..............KSSSBDDK.......KSSSBDK.....KDSSSBBK..............",
    "............KKKKKBBDK........KSSSBDK......KDKKKKKK.............",
    "...........KSSSSBKDDK........KSSSBDK......KKSSSSBK.............",
    "..........KSSSSSBBKK.........KSSSBDK......KSSSSSBBK............",
    ".........KSSSASSBBDK.........KDSBBDK.....KSSSASSBBDK...........",
    ".........KSAAAAABBDK.........KDDDDDK.....KSAAAAABBDK...........",
    ".........KBAAAAABDDK..........KDDDK......KBAAAAABDDK...........",
    ".........KBAAAAADDqK...........KKK.......KBAAAAADDqK...........",
    ".........KDBBABDDqqK.....................KDBBABDDqqK...........",
    "..........KDDDDDqqK.......................KDDDDDqqK............",
    "...........KqqqqqK.........................KqqqqqK.............",
    "............KKKKK...........................KKKKK.............."
  ] };
  const heat = { x: 6, y: 15, rows: [
    ".................PPPPR..................",
    "...............PPPPPPRRE................",
    "........PPPPR..PPPPPPRRE..PPPPR.........",
    "......PPPPPPRRRPPPPRRREEPPPPPPRRE.......",
    "......PPPPPPRRERRRRRREEMPPPPPPRRE.......",
    ".....RPPPPRRREEEEEEEEEMRPPPPRRREEM......",
    "......RRRRRREEM..MMMMM..RRRRRREEM.......",
    "......EEEEEEEMM.........EEEEEEEMPPPPR...",
    "...PPPPRMMMMPPPPR.....PPPPRMMMPPPPPPRRE.",
    ".PPPPPPRREPPPPPPRRE.PPPPPPRRE.PPPPPPRRE.",
    ".PPPPPPRREPPPPPPRRE.PPPPPPRRERPPPPRRREEM",
    "RPPPPRRRERPPPPRRREERPPPPRRREEMRRRRRREEM.",
    ".RRRRRREEMRRRRRREEM.RRRRRREEM.EEEEEEEMM.",
    ".EEEEEEEMMPPPPREEMM.EEEEEPPPPR..MMMMM...",
    "...MMMMMPPPPPPRRE.PPPPRPPPPPPRRE........",
    "........PPPPPPRRPPPPPPRPPPPPPRRE........",
    ".......RPPPPRRREPPPPPPRPPPPRRREEM.......",
    "........RRRRRRERPPPPRRRRRRRRREEM........",
    "........EEEEEEEMRRRRRREEEEEEEEMM........",
    "..........MMMMM.EEEEEEEMMMMMMM..........",
    "..................MMMMM................."
  ] };
  const fire = { x: 9, y: -1, rows: [
    "...................H..............",
    "..................HMH.............",
    ".................HMMH.............",
    "................HMMRH.............",
    "................HMRRH.............",
    "...............HMMRRH.............",
    "..............HMMRRRMH............",
    "..............HMMRRRMH............",
    ".............HMMRRRRMH............",
    ".............HMMRRRRMH......H.....",
    ".............HMMRRoRMH.....HMH....",
    ".............HMMRooRRMH....HMH....",
    ".....H......HMMRRoooRMMH..HMMMH...",
    "....HMH.....HMMRooooRRMMH.HMRMH...",
    "...HMMMH....HMMRoooGRRRMH.HMRMH...",
    "...HMRMH...HMMRoooGGoRRMMHHMRRMH..",
    "..HMMRMMH..HMMoooGGGoRRRMMMRRRMH..",
    "..HMRRRMHHHMMRoooGGGooRRMMMRRRRMH.",
    ".HMMRRRMMMMMRoooGGGGooRRRMMRRRRMH.",
    ".HMRRRRMMMRRoooGGGGGooRRRRMRRoRMH.",
    "HMMRRRRMMRRRooGGGGGGoooRRRRRooRRMH",
    "HMRRoRRRRRRoooGGGGGYoooRRRRRooRRMH",
    "HMRRooRRRRoooGGGGYYYGoooRRRooRRRMH",
    "HMRRoooRRoooGGGGYYYYYGGoooRooRRMMH",
    "HMMRooooRoooGGGGYYYYYGGGoooooRRMH.",
    ".HMRRooooooGGGGYYYYYYGGGoooooRRMH.",
    ".HMRRoooooGGGGGYYYYYYGGGGooooRMMH.",
    ".HMRRoooooGGGGGYYYYYYYGGGoooRRMMH.",
    ".HMMMooooGGGGGYYYYYYYYGGGGooRMMH..",
    ".HMMMMMMMMMMMMYYYYYYYYGGGGooRMMH..",
    "..HHHHHHHHHHHHHHHHHHHHHHHHHHHHH..."
  ] };
  const mesh = { x: 5, y: 14, rows: [
    "...................CCBBA...................",
    ".................CCBB.BBAA.................",
    "........BBAA...CCBB.....BBAA...CCBB........",
    "..........BBAACBB.........BBACCBB..........",
    "...........CBBAA...........CCBBA...........",
    ".........CCBB.BBAA.......CCBB.BBAA.........",
    "..AA...CCBB.....BBAA...CCBB.....BBAA...CC..",
    "..BBAACBB.........BBACCBB.........BBACCBB..",
    "...CBBAA...........CCBBA...........CCBBA...",
    ".CCBB.BBAA.......CCBB.BBAA.......CCBB.BBAA.",
    "CBB.....BBAA...CCBB.....BBAA...CCBB.....BBA",
    "B.........BBAACBB.........BBACCBB.........B",
    "...........CBBAA...........CCBBA...........",
    "AA.......CCBB.BBAA.......CCBB.BBAA.......CC",
    ".BAA...CCBB.....BBAA...CCBB.....BBAA...CCB.",
    "..BBAACBB.........BBACCBB.........BBACCBB..",
    "...CBBAA...........CCBBA...........CCBBA...",
    "...BB.BBAA.......CCBB.BBAA.......CCBB.BB...",
    "........BBAA...CCBB.....BBAA...CCBB........",
    "..........BBAACBB.........BBACCBB..........",
    "...........CBBAA...........CCBBA...........",
    "...........BB.BBAA.......CCBB.BB...........",
    "................BBAA...CCBB................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 9, 1, 1);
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
    const t = frame % 48;
    const a=t*Math.PI/24,fuel=.5+.5*Math.cos(a);
    paint(grill);
    if(fuel>.14)paint(heat);
    if(fuel>.25){
      const scale=(fuel-.25)/.75;
      each(fire,(x,y,c,i,j)=>{
        const v=y+Math.round(17*(1-scale));
        if(v>27)return;
        const drift=Math.round((27-v)*.15*Math.sin(a*4+j*.23));
        dot(x+drift,v,c);
      });
    }
    paint(mesh);
    return canvas;
  };
})();
return kettlegrill_iso;
},
function(){
const checkpointtimer_iso = (() => {
  // 残り時間の延長　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", J: "#aa5128"
  };
  const watch = { x: -3, y: -2, rows: [
    "......................KKKKKKKKK..............................",
    "...................KKKKKKKKKKKKKKK...........................",
    "..................KKKKCCCAAACCCKKKK..........................",
    ".................KKCCAAAAAAAAAAACCKK.........................",
    "................KKCAAAAAAAAAAAAAAACKK........KKK.............",
    "................KKAAAAAAAAAAAAAAAAAKK.......KJJJK............",
    "................KKAAAAAAAAAAAAAAAAAKK......KTTTJJKK..........",
    "................KKSCCAAAAAAAAAAACCDKK.....KHTTTYJJJKK........",
    "................KKSAACCCCAAAACCCBBDKK.....KHTTTTYTJJOK.......",
    "................KKBAAAAAACCCCSSSBBDKK.....KHHTTTTYYJJOK......",
    "................KKBSSSAAAAAAASSBDDDKKK.....KHHTTTTTYJJOK.....",
    ".................KKSSSSSSKKKKKKKKKKKKKKKK...KHHJTTTTYJJJK....",
    "..................KKKKKKKGGGGGYYYYYYYYKKKKK..KHHHTTTTYYJJK...",
    "..................KKKKYGGGGGGGYYYYYYYYYYYKKKKYYHHHTTTTTYJJK..",
    "................KKKKYYYGGGGGGGGYYYYYYYYYYGGKKYYYYHHTTTTTTJJK.",
    "...............KKKYYYYYGGGGGGGHHHYYYYYYYGGGGOKYYGGHHJTTTTJJHK",
    "..............KKYYYYYYYGGHHHSSSSSSSHHHYYGGGGOOKKGOOHHHTTTJJHK",
    ".............KKYYYWWWYHHSSSSSSSSSSSSSSHHHGGOOOOOKOHHHHHJJJHHK",
    "............KKYYYYWWWHSSSSWWWWaWWWWWWSSSSHOOOOOOOKHKKKHHHHHK.",
    "...........KKYYYYWHHSSSWWWWWWaaaWWWWWWWWSSHHOOOOOJKK..KHHHK..",
    "..........KKYYYWWHSSSSWWWWWWWaaaWWWWWWWSWWSSHOOOOOKK...KKK...",
    ".........KKYYYWYHSSSSSSWWWWWWaaaWWWWWWSSSWWSSHOOOOOKK........",
    "........KKYYYWYHSSSWWSSSWWWWWaaaWWWWWSSSWWWWSSHOOOOOKK.......",
    ".......KKYYYWYHSSWWWWWSWWWWWWaaaWWWWWWSWWWWWWSSHOOOOKK.......",
    "......KKOYYYWHSSCWWWWWWWWWWWWWaWWWWWWWWWWWWWWWSSHOOOOKK......",
    ".....KKOYYYWYHSSWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSHOOOOKK......",
    ".....KKOYYWYHSSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWSSWSSHOOOOKK.....",
    "....KKOYYYYYHSSSSSWWBWWWWWWWWWWWWWWWWWWWWWWSSSSWSHOOOOKK.....",
    "...KKHOYYYYHSSWSSWWBBBBWWWWWWWWWWWWWWWWWWWWWSSWWSHGGOOKK.....",
    "...KKOOYYYYHSCWWWWWWBBBBBWWWWWWWWWWWWWWWWWWWWWWWSSHOOOOKK....",
    "..KKHOYYYYHSSWWWWWWWWBBBBBWWWWWWWWWWWWWWWWWWWWWWCSHOOOOKK....",
    "..KKHOYYYYHSCWWWWWWWWWWBBBBBWWWWWWWWWWWWWWWWWWWWCSHOOOOKK....",
    ".KKHOOYYYYHSCWWWWWWWWWWWWBBBBBWWWWWWWWWWWWWWWWWWCSHOOOOKK....",
    ".KKHOOYYYYHSCaaaaaWWWWWWWWBBBBBWWWWWWWWWWWWaaaaaCSHOOOOKK....",
    ".KKHOOYYYYHSaaaaaaaWWWWWWWWWBBBBWWWWWWWWWWaaaaaaaSHJJJJKK....",
    "KKHHOOYYYYHSCaaaaaWWWWWWWWWWWWBWWWWWWWWWWWWaaaaaCSHJJJJKK....",
    "KKHHOOYYYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSHJJJJKK....",
    "KKHHOOYYYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSHJJJJKK....",
    "KKHHOOYYYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCSHJJJJKK....",
    "KKHHOOYYYYHSCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCHJJJJKK.....",
    "KKHHOOOYYYYHCCWWSWWWWWWWWWWWWWWWWWWWWWWWWWWWSWCCSHJJJJKK.....",
    "KKHHOOOYYYYHSCWSSSWWWWWWWWWWWWWWWWWWWWWWWWWSSSCCHJJJJJKK.....",
    "KKHHOOOYYYYHSCSSSWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSHJJJJKK......",
    "KKHHHOOOYYYYHSCSWWWWWWWWWWWWWWWWWWWWWWWWWWWWCSCHJJJJJKK......",
    "KKHHHOOOYYYYHSCCCWWWWWWWWWWWWWaWWWWWWWWWWWCCCCSHJJJJKK.......",
    ".KKHHOOOOYYGGHSCCCWWWWSWWWWWWaaaWWWWWWSWWCCCCSHOJJJJKK.......",
    ".KKHHHOOOYGGGGHSCCCWWSSSWWWWWaaaWWWWWSSSCCCCCHOOOJJKK........",
    ".KKHHHOOOOGGGGGHCCCCCSSSWWWWWaaaWWWWWWSSSCCCHOOOOOKK.........",
    "..KKHHHOOOOGGGGOHCCCCCSCWWWWWaaaWWWCCCCSCCSHOOOOOJKK.........",
    "..KKHHHOOOOGGGGOOHHCCCCCCCCCCaaaCCCCCCCCCHHOOOOOJKK..........",
    "...KKHHHOOOOGGGGGGGHCCCCCCCCCCaCCCCCCCCHHOOOOOOJKK...........",
    "...KKHHHHOOOOGGGGGGGHHCCCCCCCCCCCCCCCHHJOOOOOOJKK............",
    "....KKHHHOOOOOOGGGGGGGGHHHCCCCCCCCHHJJJJJOOOOJKK.............",
    ".....KKHHHOOOOOOGGGGGGGGGGGGHHHOJJJJJJJJJJJJJKK..............",
    ".....KKHHHHOOOOOOJGGGGGGGGGGOOOOJJJJJJJJJJJJKK...............",
    "......KKHHHHHOOOJJJJGGGGGGGGOOOOJJJJJJJJJJJKK................",
    ".......KKHHHHHOOJJJJJJJGGGGGOOOOJJJJJJJJJHKK.................",
    "........KKKHHHHHJJJJJJJJJJJJJJJJJJJJJJJHHKK..................",
    ".........KKKHHHHHHJJJJJJJJJJJJJJJJJJJHHKKK...................",
    "...........KKKHHHHHHHJJJJJJJJJJJJJHHHKKKK....................",
    "............KKKKHHHHHHHHHHHHHHHHHHHKKKK......................",
    "..............KKKKKHHHHHHHHHHHHHKKKKK........................",
    "................KKKKKKKKKKKKKKKKKKK..........................",
    "...................KKKKKKKKKKKKK............................."
  ] };
  const hand = { x: 24, y: 16, rows: [
    "...K...",
    "..KMK..",
    "..KMK..",
    "..KMK..",
    ".KMRMK.",
    ".KMRMK.",
    ".KMRMK.",
    ".KMRMK.",
    ".KMRMK.",
    ".KMRMK.",
    "KMMRMMK",
    "KMMRMMK",
    "KMMRMMK",
    "KMMRMMK",
    "KMMRMMK",
    "KMMRMMK",
    ".KMRMMK",
    ".KMRMK.",
    ".KMRMK.",
    ".KMMMK.",
    ".KMMMK.",
    "..KKK.."
  ] };
  const hub = { x: 23, y: 28, rows: [
    "..KKKKK..",
    ".KACCABK.",
    ".KCCCCAK.",
    "KCCCCAABK",
    "KACCAABBK",
    "KAAAAABDK",
    ".KBBBBDK.",
    ".KDDDDDK.",
    "..KKKKK.."
  ] };
  const plus = { x: 33, y: 35, rows: [
    "..........KKKKKKKKK........",
    ".........KLLLLLLLLLK.......",
    "........KVLUUUUUUUUK.......",
    ".......KVVLUUUUUUUUK.......",
    ".......KVVLUUUUUUUUK.......",
    ".......KVVLUUUUUUUUK.......",
    ".......KVVLUUUUUUUUK.......",
    "...KKKKKVVLUUUUUUUUKKKKKKK.",
    "..KLLLLLLLLUUUUUUUULLLLLLLK",
    ".KVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVLUUUUUUUUUUUUUUUUUUUUUUK",
    "KVVUUUUUUUUUUUUUUUNNNNNNNNK",
    "KVVVVVVVVVUUUUUUUUNVVVVVVK.",
    "KVVVVVVVVVUUUUUUUUNVVVVVK..",
    ".KKKKKKKVVUUUUUUUUNKKKKK...",
    ".......KVVUUUUUUUUNK.......",
    ".......KVVUUUUUUUUNK.......",
    ".......KVVUUUUUUUUNK.......",
    ".......KVVNNNNNNNNNK.......",
    ".......KVVVVVVVVVVK........",
    ".......KVVVVVVVVVK.........",
    "........KKKKKKKKK.........."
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
    const rewind=Math.min(1,Math.max(0,(k-6)/23));
    const spin=(1-Math.cos(rewind*Math.PI))*-Math.PI+.48;
    paint(watch);
    turn(hand,27,32,spin*180/Math.PI);
    paint(hub);
    if(k>=25&&k<56){
      const bounce=Math.sin((k-25)*Math.PI/8)*Math.max(0,1-(k-25)/19);
      paint(plus,0,-2-Math.round(6*bounce));
      if(k>=32&&k<40)star(44,37,2,"W");
    }
    return canvas;
  };
})();
return checkpointtimer_iso;
},
function(){
const splitpane_iso = (() => {
  // 二画面に分ける　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", h: "#9c6cfa", g: "#7241b1", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff", f: "#49266a"
  };
  const display = { x: -1, y: -23, rows: [
    "......................................................K.......",
    "....................................................KKcKK.....",
    ".................................................KKKccddbKK...",
    "...............................................KKcccddddcbbK..",
    "............................................KKKccdddddddcbbbK.",
    "..........................................KKcccdddddddcccbbbbK",
    ".......................................KKKccddddddddaccccbbbbK",
    ".....................................KKcccdddddddaaaaccccbbbbK",
    "..................................KKKccddddddddaadddaccccbbbbK",
    "................................KKcccdddddddaaadddddaccccbbbbK",
    ".............................KKKccddddddddaaddddddddaccccaabbK",
    "...........................KKcccdddddddaaaddddddddddaccccaaaaK",
    "........................KKKccddddddddaadddddddddddddaccccaaaaK",
    "......................KKcccdddddddaaadddddddddddddddaccccaaaaK",
    "...................KKKccddddddddaadddddddddddddddnnnaccccaaaaK",
    ".................KKcccWddddddaaadddddddddddddddnnnnnaccccaaaaK",
    "..............KKKccWWWdddddaadddddddddddddddnnnnnnnnaccccaaaaK",
    "............KKcccWWdddddaaadddddddddddddddnnnnnnnnnnaccccaaaaK",
    ".........KKKccWWWdddddaadddddddddddddddnnnnnnnnnnnnnaccccaaaaK",
    ".......KKcccWWdddddaaadddddddddddddddnnnnnnnnnnnnnnnaccccaaaaK",
    "....KKKccWWWdddddaadddddddddddddddnnnnnnnnnnnnnnnnnnaccccaaaaK",
    "...KcccWWdddddaaadddddddddddddddWnnnnnnnnnnnnnnnnnnnaccccaaaaK",
    "..KcdWWdddddaadddddddddddddddnnnWWnnnnnnnnnnnnnnnnnnaccccaaaaK",
    ".KdddddddaaadddddddddddddddnnnnWWWWnnnnnfnfnnnnnnnnnaccccaaaaK",
    ".KdddddaaddddddddYYYddddnnnnnnWWWWWWnnnfffffffnfnnnnaccccaaaaK",
    "KcddcaadddddddYYYFYYYdnnnnnnnWWWWWWWnnnffffffffffffnaccccaaaaK",
    "KccccaddddddddYYFYYYYYnnnnnnnWWWWWWWWWffffffffffffffaccccaaaaK",
    "KccccadddddddYFFYYYYYYGnnnnnnWWWWWWWWWffffffffffffffaccccaaaaK",
    "KccccaddddddYYYYYYYYYYGnnnnnWWWWWgggWgWgffffffffffffaccccaaaaK",
    "KccccaddddddYFYYYYYYWYGnnnnWWhhWggggggggfffffffffcccaccccaaaaK",
    "KccccadddnnYYFYYYYYWWWWnnnnWhhhWgggggggggffffffcccccaccccaaaaK",
    "KccccadnnnnYFYYYYYYWWWWWWnWhhhggggggggggggfffcccccccaccccaaaaK",
    "KccccannnnGYYYYYYWWWWWWWWWhhhhgggggggggggggfccccccccaccccaaaaK",
    "KccccannnnGYYYYYYWWWfffffhhhhhggggggggggggccccccccccaccccaaaaK",
    "KccccannnnGYYYYYWWWhffffhhhhhhgggggggggcccccccccccccaccccaaaaK",
    "KccccannnnnGGYYWWWWhffffhhhhhggggggggcccccccccccccccaccccaaaaK",
    "KccccannnnnGGGhhhhhffffhhhhhhhhgggcccccccccccccccaaaccbbbaaaaK",
    "KccccannnnnnnGhhhhhfffhhhhhhhhggcccccdcccccccccaacccbbbbbaaaaK",
    "KccccannnnnnnhhhhhhfffhhhhhhhhggccdddcccccccaaaccbbbbbbbaaaaaK",
    "KccccannnnnnhhhhhhfffhhhhhhhhcccddccccccccaacccbbbbbbbbaaaaaaK",
    "KccccannnnnnhhhhhffffhhhhhhccccccccccccaaaccbbbbbbbbbbaaaaaaK.",
    "KccccannnnnhhhhhhfffhhhhcccccdddcccccaacccbbbbbbbbbbaaaaaaaK..",
    "KccccannnhhhhhhhfffhhhcccccddcccccaaaccbbbbbbbbbbaaaaaaaaaK...",
    "KccccannnhhhhhhffffcccccdddcccccaacccbbbbbbbbbbaaaaaaaaaKK....",
    "KccccannhhhhhhfffcccccddcccccaaaccbbbbbbbbbbaaaaaaaaaKKK......",
    "KccccanhhhhhhfffcccdddcccccaacccbbbbbbbbbbaaaaaaaaaKK.........",
    "KccccanhhhhhffcccddcccccaaaccbbbbbbbbbbaaaaaaaaaKKK...........",
    "KccccahhhhhhccdddcccccaacccbbbbbbbbbbaaaaaaaaaKK..............",
    "KccccahhhcccddcccccaaaccbbbbbbbbbbaaaaaaaaaKKK................",
    "KccccahcccddcccccaacccbbbbbbbbbbaaaaaaaaaKK...................",
    "KccccaccccccccaaaccbbbbbbbbbbaaaaaaaaaKKK.....................",
    "KccccaccccccaacccbbbbbbbbbbaaaaaaaaaKK........................",
    "KccccacccaaaccbbbbbbbbbbaaaaaaaaaKKK..........................",
    "KccccacaacccbbbbbbbbbbaaaaaaaaaKK.............................",
    "KccccaaccbbbbbbbbbbaaaaaaaaaKKK...............................",
    "KccccccbbbbbbbbbbaaaaaaaaaKK..................................",
    "KcccbbbbbbbbbbaaaaaaaaaKKK....................................",
    "KcbbbbbbbbbbaaaaaaaaaKK.......................................",
    "KbbbbbbbbcaaaaaaaaKKK.........................................",
    "KbbbbbbcccccaaaaKK............................................",
    ".KcbcccccccccKKK..............................................",
    "..KKcccccccKK.................................................",
    "....KKccKKK...................................................",
    "......KK......................................................"
  ] };
  const forest = { x: 13, y: 5, rows: [
    ".....ddddddddddddddddddddddddddddddddd.......",
    ".....ddddddddddddddddddddddddddddddddd.......",
    ".....ddddddddddddddWdddddddddddddddddd.......",
    ".....ddddddddddddWWWWWdddddddddddddddd.......",
    ".....dddddddddWWWWWWWWnWWWWddddddddddd.......",
    ".....dddddddddWWWWWWWnnWWWWdVddddddddd.......",
    ".....dddddddddWWWWWWnnnWWWWVNVdddddddd.......",
    ".....ddddddddddddnnnnndddddVLVdddddddd.......",
    ".....ddVdddddddddddnddddddVLLNVddddddd.......",
    ".....dVNVddddVddddddddddddLLLNVddddddd.......",
    ".....dVLVdddVNVdddddVddddVLLLNNVdddddd.......",
    ".....VLLNVddVLVddddVNVdddLLLNNNVddddVd.......",
    ".....LLLNVdVLLNVdddVLVddLLLLNNNNVddVNV.......",
    "....VLLLNNVLLLNVddVLLNVLLLLLNNNNVddVLV.......",
    "....LLLNNNVLLLNNVVLLLNVVNLLLNNNVVVVLLNV......",
    "...LLLLNNNNVLNNNVVLLLNNVNLLNNNNNVVLLLNVV.....",
    "..LLLLLNNNNVLNNNVLLLNNNVVLNNNNNNVVLLLNNV.....",
    "..VNLLLNNNVVVNNVLLLLNNNNVVNNNNNNVLLLNNNVV....",
    "...NLLNNNNNVLNNLLLLLNNNNVVNNNNNVLLLLNNNNVV...",
    "..NLLNNNNNNVVNVVNLLLNNNVVVVVVVVLLLLLNNNNVV...",
    "..NLNNNNNNNNVNNNNLLNNNNNVddHHdVVNLLLNNNVVVV..",
    ".NNNNNNNNNNNNVNNLLNNNNNNVVdHHdddNLLNNNNNV....",
    "VVVVVVVVVVVVVVVNLNNNNNNNNVVUUUUNLLNNNNNNVV...",
    ".....UHHVVVVVVNNNNNNNNNNNNVVUUVNLNNNNNNNNVV..",
    ".....UHHUUUUVVVVVVUUUUUUUUUUUVNNNNNNNNNNNNVV.",
    ".....UUUUUUUUUUUULLLLLUUUUUUVUUUUUUUUUVVVVVVV",
    ".....UUUUUULLLLLLUUHHUUUUUUUUUUUUUUHHU.......",
    ".....UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUHHU......."
  ] };
  const handle = { x: -5, y: -8, rows: [
    ".....K.....",
    "...KKCKK...",
    ".KKCCCCCKK.",
    "KWCCCCCCCWK",
    "KBWWCCCWWAK",
    "KBBBWWWAAAK",
    "KBBSSBSAAAK",
    "KBBSSBSAAAK",
    "KBBSSBSAAAK",
    "KBBSSBSAAAK",
    "KBBSSBSAAAK",
    "KBBBBBAAAAK",
    "KBBBBCAAAAK",
    "KDBBBCAAADK",
    "KDDDBCADDDK",
    ".KDDDDDDDK.",
    "..KKDDDKK..",
    "....KKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 31, 1, 1);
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
    const k=(t+24)%60;
    paint(display);
    const progress=Math.max(0,Math.min(1,(k-3)/10,(56-k)/8));
    const split=28+Math.round(7*Math.sin(Math.max(0,k-15)*Math.PI/18));
    const h=Math.round(28*progress);
    const slant=x=>Math.floor(-.4*x);
    each(forest,(x,y,c)=>{
      if(x>=split&&x<=50&&y>=5&&y<5+h)dot(x,y+slant(x),c);
    });
    for(let i=split-2;i<=split+2&&h>0;i++){
      const y=5+slant(i);
      line(Math.abs(i-split)===2?"B":"W",i,y,i,y+h-1);
    }
    if(progress===1)paint(handle,split,19+slant(split));
    return canvas;
  };
})();
return splitpane_iso;
}
]);
