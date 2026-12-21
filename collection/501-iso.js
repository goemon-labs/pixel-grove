window.pixelBatch("501-iso",[
function(){
const fencer_iso = (() => {
  // 白銀のフェンシング選手　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", q: "#363047", b: "#2a56ae",
    a: "#202e63", n: "#bcf4ff"
  };
  const backLeg = { x: -1, y: 30, rows: [
    "..............KKKKK....",
    ".............KSWSSSK...",
    "............KWCCCWSSK..",
    "...........KACCCCCASSK.",
    "...........KWCCCCCWSSK.",
    "..........KACCCCCCWSSBK",
    "..........KWCCCCCCASSBK",
    ".........KACCCCCCWASSBK",
    ".........KWCCCCCCAASSBK",
    "........KACCCCCCWASSBK.",
    ".......KKWCCCCCCAASSBK.",
    "......KSWCCCCCCWASSBK..",
    ".....KWCCCCCCCCAASSBK..",
    "....KWCCCCCCCCWASSBK...",
    "...KWCCCCCCCCWAASSBK...",
    "..KACCCCCCCCWAASSBK....",
    "..KWCCCWCCCWAASSBBK....",
    ".KBCWWCCCCCCAASBBK.....",
    ".KCWWWWWWWCCCASBK......",
    ".KWWWWWWWCCCAASK.......",
    "KCCCCCCCCCCAEASBK......",
    "KDCEEECCCAEESSBDK......",
    "KDAAAAEEEESSSBBK.......",
    ".KDSSSSSSSSBBBK........",
    "..KDDDBBBBBDDK.........",
    "...KKDDDDDDKK..........",
    ".....KKKKKK............"
  ] };
  const lead = { x: 12, y: 30, rows: [
    "....KKKKK.................",
    "...KSCSSSKK...............",
    "..KCWWWCSSSKK.............",
    ".KAWWWWWWCSSSK............",
    ".KCWWWWWWWWCSSKK..........",
    "KBAWWWWWWWWWCSSSKK........",
    "KBACWWWWWWWWWWCSSSK.......",
    "KBAACWWWWWWWWWWWCSSK......",
    ".KBAAACWWWWWWWWWWCSSK.....",
    ".KBBAAAACWWWWWWWWWASSK....",
    "..KBBSAAACWWWWWWWWCSSK....",
    "...KBBBSAAACWWWWWWCSSBK...",
    "....KKBBBAAAWWWWWWCSSBK...",
    "......KKBBSCWWWWWWASSBK...",
    "........KBBCWWWWWCASSBK...",
    ".........KBCWWWWWCASSBK...",
    ".........KBCWWWWWCSSBK....",
    ".........KAWWWWWWCSSBK....",
    ".........KCBBBWWWASSBK....",
    "........KBCWWWBBBBSSBK....",
    "........KBCWAAAAAAAAAKK...",
    "........KBAAAAAWWWAAAAAK..",
    "........KBAAAAAAAAWWWAAAK.",
    "........KBqAEEAAAAAAAAAAK.",
    ".........KBAAAEEEEEEEEAAK.",
    ".........KBqAAAAAAAAAAAAqK",
    "..........KBqqAAAAAAAAAqK.",
    "...........KKBqqqAAAAqqK..",
    ".............KKKqqqqqKK...",
    "................KKKKK....."
  ] };
  const coat = { x: -2, y: -2, rows: [
    "..............KKKKKKKKKKK..............",
    "............KKqqqqqqqqqqqKK............",
    "..........KKqqWWWWWWWWWCCqqKK..........",
    ".........KqqWWWWWWWWWWWWWCCqqK.........",
    "........KqWWWWWWWWWWWBBBBBBCAqK........",
    ".......KqWWWWWWWWWWBBBBBaaaBBBqKK......",
    "......KqWWWWWWWWWBBBaaaaaaaaaaBqqK.....",
    ".....KqWWWWWWWAWBBBaaaaabbbbaaaaBqK....",
    "....KqWWWWWWAAWBBaaabbbbbbbaabaaaBqK...",
    "....KqWWWWWAWWBBBaabbbAAAbaabaabaaqK...",
    "...KqWWWWAAWWWBBaabbbAbbbaabaabaaaaqK..",
    "...KqWWWAWWWWBBaabbbAbbbaabaabaabaaaqK.",
    "..KqCWWWAWWWWBBabbbAbbbaabaabaabaabaqK.",
    "..KqWWWAWWWWBBaaabAbbbaabaabaabaabaaaqK",
    "..KqWWWAWWWWBBaaabbbbaabaabaabaabaaaaqK",
    "..KqCWAWWWWWBBaabbbbaabaabaabaaaqqaaaqK",
    "..KqCWAWWWWWBBabbbbaabaabaaaqqqqCqqaaqK",
    "..KqCWWWWWWWBBaabbaabaabqqqqqqCCqqaDaqK",
    "..KqCCWWWWWWBBaabaabqqqqWWqqqqqqaDaaaqK",
    "..KqCCCCWWWWBBabaaqqqWWWqqqqDaaDaaDaaqK",
    "..KqACCCCCWWBBaaaqqqqqqqaaDaaDaaDaaaaqK",
    "...KqACCCCCCBBaaaaqqaDaaDaaDaaDaaDaaaqK",
    "...KqAACCCCCCBBaDaaDaaDaaDaaDaaDaaDaqK.",
    "..KWWqAACCCCCBBaaDaaDaaDaaDaaDaabaaaqK.",
    ".KCWWqSAAAAEAABBaaDaaDaaDaaDaabbaaaqK..",
    ".KCWWWqSAAAEEAABBaaDaabbbDaabbaDaaBqK..",
    "KBCCCCCqSSAEEEEBBBaaDaaDabbbaDaaaaqK...",
    "KBACCCCAqSSSEEEEBBBaaaaaDaaDaaaaBqK....",
    "KBAAAAAAqqBSEEREEEBBBaaaaaaaaaaBqMqK...",
    "KBBSAASSqCqqEEERREEEBBBBaaaBBEEqEMqK...",
    ".KBASSSqCCWREEEEERREEEEBBBEEEEEEMMqK...",
    ".KBAWWWqCCWWEEEEEEERREEEEERRREEMMqK....",
    ".KBBWWWqCCCWWEEEEEEEERRRRREEEEMMqK.....",
    "..KBAWWqCCCCCCCMEEEEEEEEEEEEEEBqK......",
    "..KBAWWqCCCCCCCCCCCEEEEEEEEESSBqK......",
    "..KBBAWqACCCCCCCCCCCCEEEAASSSBBqK......",
    "...KBAAqAACCCCCCCCCCAAAAWWWWSBBqK......",
    "...KBBAAqAACCCCCCCAWWWWWASSSBBqK.......",
    "....KBBSqAAABBAAAAAAAAAASSSBBBqK.......",
    "....KBBBqSAAAABBAAAAAASSSSBBBBqK.......",
    ".....KKBBqSAAAAABBAASSBBBBBBBqK........",
    ".......KKKqSSSAAASBBBBSSBBBBqK.........",
    "..........KqSSSSSSSSSSBBBBBqK..........",
    "...........KqBSSSSSSBBBBBBqK...........",
    "............KqBBBBBBBBBBBqK............",
    ".............KqqqBBBBBqqqK.............",
    "..............KKKqqqqqKKK..............",
    ".................KKKKK................."
  ] };
  const foil = { x: 7, y: 27, rows: [
    "...................KKKKK..KKKKKK...................",
    "...KKKKK..........KBBBBBKKCCCCCBK..................",
    "..KSCSSSKK.......KBCCCWWBCCCWWWCBK.................",
    ".KACWCCSSSK.....KBCCCCCWABCWCCCCBBK................",
    ".KCWWWWCASSKKKKKBCCCCCCWWABWAAACCBK................",
    "KBACWWWACCSSSCCBWCCCCCWWWASBAAAACBK................",
    "KBAACWWAWWCCCWWBWCCCCWWWAASBAAAAABK................",
    "KBAAACAWWWWWWWWBWWSSSWWWASSBAAAAABK................",
    ".KBAAAACWWWWWWWBWWWWWSSSASBBAAAAABK................",
    ".KBBSAAACCWWWCCBAAWWAAAASSBBAAAAABKK...............",
    "..KBBBAAAACCCAAABAAAAASSSBBAAAAAABWWKK.............",
    "...KKBBSAAAAAAASSBSSSSSBBBAAAAAABSSSWWKKK..........",
    ".....KBBBSSSSSSSBBBBBBBBBAAAAAAABSSSSSWWWKKK.......",
    "......KKBBBBBBBBBBBBBBBBCAAAAAABKKKKSSSSSWWWKKK....",
    "........KKBBBBBKKKKKKKKKBBAAABBK....KKSSSSSSWWWKK..",
    "..........KKKKK.........KBBBBBK.......KKKSSSSSSWWK.",
    ".........................KKKKK...........KKKSSSSSSK",
    "............................................KKKSSK.",
    "...............................................KK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const beat=(t+17)%48;
    const k=Math.max(0,Math.min(1,(beat-12)/5,(35-beat)/11));
    const x=Math.round(5*k),y=Math.round(3*k);
    paint(backLeg);
    paint(lead,x,Math.round(x/2));
    turn(coat,16,36,.14*k*180/Math.PI,Math.round(3*k),y,true);
    turn(foil,18,34,-.46*(1-k)*180/Math.PI,x,y,true);
    if(beat>=17&&beat<=22)star(59,45,2,"n");
    return canvas;
  };
})();
return fencer_iso;
},
function(){
const florabbit_iso = (() => {
  // 花冠の空うさぎ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", C: "#daeaff", W: "#fffefd",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", H: "#733828",
    m: "#981859", p: "#ff90b5", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    u: "#ffcedc", z: "#9cffe7", r: "#de4180", Q: "#0b5263"
  };
  const far = { x: 41, y: 15, rows: [
    ".................K.",
    "...............KKVK",
    "..............KVVVK",
    "............KKVVUVK",
    "...........KVVVUUVK",
    ".........KKVVUULVVK",
    "........KVVVUULUVVK",
    "......KKVVVUULUUVVK",
    ".....KVVVVUULUNNVVK",
    "....KVVVUUUNNNUVVVK",
    "....KVVUUULUUUUVVK.",
    "...KVVUUUULUUUVVVK.",
    "...KVVUUULUUUUVVK..",
    "..KVVUUULUUUUVVK...",
    "..KVVUULUUUVVVVK...",
    "..KVVULUUVVVVVK....",
    ".KVVULUVVVVVKK.....",
    ".KVVUVVVVKKK.......",
    "KVVVVVKKK..........",
    "KVVKKK.............",
    ".KK................"
  ] };
  const tail = { x: 2, y: 29, rows: [
    ".....KKKKK.................",
    "....KNNNNNK................",
    "...KNNNNNNNK...............",
    "..KNNNNNNNNK...............",
    ".KNNNVVVVNNNK..............",
    "KNNNVVLKVNNNK..............",
    "KNNNVLKKNNNVK..............",
    "KNNNLKKNNNVVK...........K..",
    "KVNLNKKVNVVK..........KKNK.",
    "KVNNNKKVVVK..........KNNNNK",
    ".KNNNK.KKK.........KKNNNNVK",
    ".KNNNKK...........KNNNNNVVK",
    ".KVNNNNK........KKNNNNVVVK.",
    ".KVVNNNNKKKKKKKKNNNNNVVKK..",
    "..KVVNNNNNNNNNNNNNNVVVK....",
    "...KVVVNNNNNNNNNNNVVKK.....",
    "....KKVVNNNNNNNNVVVK.......",
    "......KVVVVVVVVVVKK........",
    ".......KKKKKKKKKK.........."
  ] };
  const bunny = { x: 12, y: -1, rows: [
    "....KKK.............................KKKK...",
    "...KKKKKKKK.....................KKKKKKKKK..",
    "..KKmmmKKKKK...................KKKKKmmmmKK.",
    "..KKmpppmmmKK.................KKmmmmmppmKK.",
    ".KKmmppppppmKKK..............KKmmmpppppmKK.",
    ".KKmmpppppppmKKK............KKmmmppppppmmKK",
    "KKmmppuupppppmmKK..........KKmmmppppuppmmKK",
    "KKmmppuuuuuppppmKK.........KKmmpppuupppmmKK",
    "KKmmpppuuuuuupppmKK.......KKmmpppupppppmmKK",
    ".KKmpppuuuuuuppppmKK.....KKmmppppupppppmKK.",
    ".KKmmppuuuuuuupppmKK....KKmmppppuppppppmKK.",
    ".KKmmppuuuuuuuppppmKK.KKKKmmpppuppppppmKK..",
    ".KKmmmppuuuuuuppppmKKKMMMKmmppuppppppmmKK..",
    "..KKmmppuuuuuuupppmMMMuupMmpppuppppppmKK...",
    "..KKmmmppuuuuuupppMuuuuuupMppuppppppmmKK...",
    "...KKmmppppuuuuppMuuuuuuupMppMMppppmmKK....",
    "....KKmmpppppuuuMuuuuuuupprMMuuMpmmmKK.....",
    ".....KKmmmpppppuMuuupYYYprrpMuupMmKKK......",
    "......KKmmmmppppMpuuYYYYGruprMuppMKK.......",
    ".......KKmmmmMMMMpppYYYGGupprMGrupMK.......",
    "........KKKmMuuuMurrGGGGHpprrMGrprMKK......",
    ".........KKMuuuuMuuupGHHuprrMGHpprMKKK.....",
    "........KKXMuuYYMppppprupprMpruprMXXZKK....",
    "........KKXMppYYGMpprrrpprMrrpprMXXXXKK....",
    ".......KKXzMurGGHpMrrppprrMMMrrMXXXXXXKK...",
    "......KKXXzMppprppMMMMrrrMXXXMMXXXXXXXZKK..",
    "......KKXXzzMrrpprMzzzMMMXXXXXXXXXXXXXZKK..",
    ".....KKXXXzzzMMMMMzzzzzXXXXXXXXXXXXXXXZZKK.",
    ".....KKXXXXzzzzzzzzzzXXWWWWWWWWWWWKKXXZZKK.",
    ".....KKXXXXXzzzzzzzXXWWWWWWWWWWWWKKWKXZZKK.",
    ".....KKXXXXXXXXXXXXWKKKWWWWWWWWWWKKKKWZZKK.",
    ".....KKXXXXXXXXXXXWKKWWKWWWWWWWWWKZZKWWQKK.",
    "....KXKXXXXXXXXXXWWKKWWKWWWWWWWWWWKKWWWQKK.",
    "...KXzKXXXXXXXXXWWWKKKKKWWWWWWWWWWWWWWWQKK.",
    "..KXzzKXXXXXXXXXWWWKZZZKWWWWWWWWWWppppWWKK.",
    "..KzzzKXXXXXXXXWWWWWKKKWWWWmmmWWWWppppWWKK.",
    ".KXzzzzKXXXXXXXpppppWWWWWWWWmWWWWWWWWWWCKK.",
    ".KXzzzzKXXXXXXXpppppWWWWWWWQWQWWWWWWWWWCKK.",
    "KXXzzzzzKXXXXXXCWWWWWWWWWWQWWWQWWWWWWWCKK..",
    "KXXXzzzzzKXXXXXXWWWWWWWWWWWWWWWWWWWWWCCKK..",
    "KXXXXzzzzKZZXXXXCWWWWWWWWWWWWWWWWWWWCCKK...",
    "KXXXXXXXXXKKZZXXXCCWWWWWWWWWWWWWWWCCCKK....",
    "KXXXXXXXXXXWKZZZZZCCCWWWWWWWWWWWCCCKKK.....",
    "KXXXXXzzzzzXXKKQZZZZCCCCCCCCCCCCCKKKK......",
    "KXXXXzzzzzzXXXWKKQQQQQQCCCCCCCKKKKK........",
    ".KXXzzzzzzzXXXZWWKKKKQQQQQKKKKAKK..........",
    ".KXXzzzzzzzXXXZQWWWWWKKKKKzzXAAK...........",
    "..KXzzzzzzXXXXZQWWWWWWzzzzzzXXXK...........",
    "..KXzzzzzXXXXZZQWWWCCzzzzzzzXXXZK..........",
    "..KXXXXXXXXXZZZQCCCCCzzzzzzzXXXZK..........",
    "..KZXXXXXXXZZZQQCCCCXXzzzzXXXXZZQK.........",
    "...KZXXXZZZZZQQZAAAAAXXXXXXXXZZQK..........",
    "....KZZZZZZQQQQQQQAAAZXXXXXZZZQQK..........",
    ".....KQQQQQQQQQQQQQKKKZZZZZZQQQK...........",
    "......KKKKKKKKKKKKK...KKQQQQQKK............",
    "........................KKKKK.............."
  ] };
  const near = { x: 0, y: 22, rows: [
    ".KKKKK.....................",
    "KVVVVVKKKKKKK..............",
    "KVVLLUVVVVVVVKK............",
    ".KVVLLLLVVVVVVVKK..........",
    ".KVVVVLLLLLVVVVVVKK........",
    ".KVVVVVVLLLNLLVVVVVKK......",
    ".KVVVVUUVLLNLLLLLVVVVK.....",
    "..KVVVVUUVLNLLLLLLLVVVK....",
    "..KVVVVUUUVNLLLLLLLLVVK....",
    "...KVVVVUUUUVVLLLLLLLVVK...",
    "....KVVVUUUUUUVVLLLLLLVVK..",
    "....KVVVVUNNNNNUVVVLLLLVK..",
    ".....KVVVVVUUUUUUUUVVLLLVK.",
    "......KVVVVVVUUUUUUUUVVLLK.",
    ".......KKVVVVVVUUUUUUUUVVVK",
    ".........KKVVVVVVUUUVVVKKK.",
    "...........KKKVVVVKKKKK....",
    "..............KKKK........."
  ] };
  const petal = { x: 4, y: 14, rows: [
    "..mmmmm....",
    ".mrppppm...",
    "mrppppppm..",
    "mrpupppprm.",
    "mrppuppppm.",
    "mrrpupppprm",
    ".mrppuppprm",
    ".mrrpppprrm",
    "..mrrrrrrrm",
    "...mmrrrrm.",
    ".....mmmm.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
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
    const a=(t+10)*Math.PI/24;
    const dy=Math.round(2.5*Math.sin(a));
    const wing=.46*Math.cos(a*2)*180/Math.PI;
    turn(far,42,33,-wing,-1,dy,true);
    turn(tail,21,39,.25*Math.sin(a-1)*180/Math.PI,0,dy,true);
    paint(bunny,0,dy);
    turn(near,24,35,wing,2,dy,true);
    if(t>=5&&t<42){
      const age=t-5;
      turn(petal,9,19,2*a*180/Math.PI,Math.round(6-age/7+4*Math.cos(a*2)),age-7);
    }
    return canvas;
  };
})();
return florabbit_iso;
},
function(){
const rhino_iso = (() => {
  // ちびサイ　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    q: "#363047", p: "#ff90b5", F: "#fff2ce", I: "#ffdf9e"
  };
  const calf = { x: -1, y: 4, rows: [
    ".................KKKKKKKKK.....................",
    "..............KKKAAAAAAAASKKK..................",
    "............KKAAACAAAAAAAAASSKK................",
    "..........KKACCCCCCCCCAAAAAASSSKK..............",
    ".........KACCCCCCCCCCCCAAAAAASSSSK.............",
    "........KACCCCCCCCCCCCCAABAAASSSSSK............",
    ".......KACCCCCCCCCCCCCAABAAAAAASSSSK...........",
    "......KACCCCCCCCCCCCAAAABAAAAAAASSSSK..........",
    ".....KAACCCCCCCCCCCAAAABAAAAAAAAASSSBK.........",
    ".....KACCCCCCCCCCCAAAABAAAAAAAAAASSSSK.........",
    "....KAACCCCCCCCCCAAAAABAAAAAAAAAAASSSSK........",
    "....KAACCCCCCCCCAAAAAABAAAAAAAAAAASSSSBK.......",
    "...KAAAACCCCCCCCAAAAAABAAAAAAAAAAASSSSSK.......",
    "...KAAAACCCCCCCAAAAAABAAAAAAAAAAAASSSSSBK......",
    "...KAAAAAACCCCCAAAAAABAAAAAAAAAAASSSSSSBK......",
    "...KSAAAAAAAAAAAAAAAABAAAAAAAAAAASSSSSSBK......",
    "..KBSAAAAAAAAASAAAAAABAAAAAAAAAASSSSSSSBBK.....",
    "..KBSAAAAAAAAASAAAAAABAAAAAAAAAASSSSSSSBBK.....",
    ".KBBSSAAAAABBBSAAAAAAABAAAAAAAASSSSSSSBBBK.....",
    ".KBBSSSSAAAAAABBAAAAAABAAAAAAASSSSSSSSBBBK.....",
    ".KBBSSSSAAAAAAABBAAAAAABAAAAASSSSSSSSSBBBKK....",
    ".KBBBSSDAAAAAAABBDAAAAABAAAASSSSSSSSSBBBBBKK...",
    ".KBBBSSSAAAAAAASBBAAAAAAAASSSSSSSSSSBBBBBBBKK..",
    ".KBBBKSSAAAAAAASBBSSSSSSSSSSSSSSSSSSBBBBABBDKK.",
    "KBBBBDSSAAAAAAAABBSSSSSSSSSSSSSSSSSBBBBBASBBKK.",
    "KBBBBDKSAAAAAAAABBDSSSSSSSSSSSSSSSBBBBBBASBBKK.",
    "KBBBBDKSAAAAAAAASBBSSSSSSSSSSSSSBBBBBBBAAABBKK.",
    "KBBBDDKSAAAAAAAASBBKSSSSSSSSSSSBBBBBBBBAAABBDKK",
    "KDBDDDKDSAAAAAAASBBKSSSSSSSSSBBBBBBBBBAAAASBBKK",
    ".KDDDKKDSAAAAAAASBBKSSSSSSBBBBBBBBBBBAAAAASBBKK",
    "..KKKKKDSAAAAAAASSBKBBBBBBBBBBBBBBBBAAAAAASBBKK",
    "......KKAAAAAAAASSSKBBBBBBBBBBBBBBBAAAAAAASBBKK",
    "......KKAAAAAAAASSSKSCBBBBBBBBBBBDSAAAAAAASSBKK",
    "......KKAAACCAAASAAKSSSSSBBBBBKKKKAAAAAAAASSSKK",
    "......KKSACWWCAASAAKKBBBBBBBKK..KKAAAAAAAASSSKK",
    "......KKSSCCCSAABAAKKKKKKKKKK...KKAAACCAAASAAKK",
    ".......KKSSSSSBBBBKK.KKKKKKK....KKSACWWCAASAAKK",
    "........KKBBBBBBBKK.............KKSSCCCSAABAAKK",
    ".........KKKKKKKKK...............KKSSSSSBBBBKK.",
    "..........KKKKKKK.................KKBBBBBBBKK..",
    "...................................KKKKKKKKK...",
    "....................................KKKKKKK...."
  ] };
  const paw = { x: 19, y: 27, rows: [
    ".....qqq......",
    "...qqBBBqq....",
    "..qAAAAABBq...",
    ".qAAAAAAABBq..",
    "qDAAAAAAABBDq.",
    "qSAAAAAAASBBq.",
    "qSAAAAAAASBBq.",
    "qSAAAAAAAABBq.",
    "qSAAAAAAAABBDq",
    "qSAAAAAAAASBBq",
    "qSAAAAAAAASBBq",
    "qDSAAAAAAASBBq",
    "qDSAAAAAAASBBq",
    "qDSAAAAAAASSBq",
    ".qAAAAAAAASSSq",
    ".qAAAAAAAASSSq",
    ".qAAACCAAASAAq",
    ".qSACWWCAASAAq",
    ".qSSCCCSAABAAq",
    "..qSSSSSBBBBq.",
    "...qBBBBBBBq..",
    "....qqqqqqq..."
  ] };
  const head = { x: 14, y: 3, rows: [
    "............................K.............",
    "..KK......................KKBK........K...",
    ".KBBKKK.................KKBBBK.......KBK..",
    ".KBBBBBKK.............KKBBBBBK......KBIBK.",
    ".KBAABBBBK...........KBBBBBpBBK....KBIFBK.",
    "KBBAAAABBBK.........KBBBBABpBBK....KBFFBK.",
    "KBBAAAAAABBKK...KKKKKBBBBCBBBBK...KBIFFBK.",
    "KBBAppAAAABBBKKKAAAAAAABACABBBK...KBFWFBK.",
    ".KBBpppppAABBBAAAAAAAAABCCABBK...KBIWWIIBK",
    ".KBBAppppAAABBBAAAAAAABACCABSKK.KBIFWFIIBK",
    "..KBAppppAAAABBAAAAAAABCCCABSSSKKBIWWFIIBK",
    "..KBAAppppAAABAAAAAAABACCCAABSSBBIFWWFIIBK",
    "...KBAApppAABBAAAAAAABCCCCAABSSBIIWWWFIIBK",
    "...KBBBAApAABBAAAAAABACCCCAABSSBIFWWFFIIBK",
    "....KBBBAAABBAAAAAAABCCCCCAABSBIIWWWFIIIBK",
    ".....KABBBABBAAAAAABACCCAAABASBIWWWWFIIBK.",
    ".....KAAABBBAAAAAAABAAAAAAABABIWWWWFFIIBK.",
    ".....KAAAAABAAAAAAAABBAAAABABWWWWWWFIIIBK.",
    "....KAAAAAAAAAAAAAAAAABBAABBWWWWWWFIIIIBK.",
    "....KAAAAAAAAAAAAAAAAAAABBBWWWWWWFFIIIBK..",
    "....KAAAAAAAAAAqqqAAAAACCBWWWWWWFFIIIIBK..",
    "....KAAAAAAAAAqqWWqAACCCBFFFFFFFFIIIIBK...",
    "....KSAAAAAAAAqqWWqCCCCCCBIIFFFFIIIIIBK...",
    "....KSAAAAAAAAqqqqqCCCCCCCBIIIIIIIIIBASK..",
    "....KSSAAAAAAAqBBBqCCCCCCCCBIIIIIIIBAAASK.",
    ".....KSSAAAAAAAqqqCCCCCCCCCCBIIIBBBAAAASBK",
    ".....KSSSSAAAAAAAACCCCCCCCCCCBBBAAAADDSSBK",
    ".....KBSSSSSSSSSAAACCCCCCCCAAAAAAAAADDDSBK",
    "......KSSSSSSPPPPPAAAAAAAAAqqqqAAAAAADDSBK",
    ".......KBSSSSPPPPPAAAAAAAAqqqqqAAAAAASSSBK",
    ".......KBBBSSSSSAAAAAAAAAAqqqqAAAAAASSSBBK",
    "........KBBBBBBBAAAAAAAAAAAAAAAAAASSSSBBBK",
    ".........KDBBBBBBAAAAAAAAAAAAAAAASSSSBBBK.",
    "..........KKDBBBBBSAAAAAABBAAASSBBSBBBBK..",
    "............KDDDDDDSSSAAAASBBBBBSBBBBBK...",
    ".............KKKDDDDBSSSSSSSSSSBBBBBBK....",
    "................KKKKKKBBBBBBBBBBBBBKK.....",
    "......................KKKKBBBBBKKKK.......",
    "..........................KKKKK..........."
  ] };
  const puff = { x: 46, y: 24, rows: [
    ".......SSS..",
    ".....SSWWWS.",
    "....SCWWWWCS",
    "...SCCWWWWCS",
    "..SCCCWWWCCS",
    "..SCCCCCCCCS",
    ".SCCCCCCCCS.",
    "SCCCCCCCCS..",
    ".SSSCCCCS...",
    "....SSSS...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 15, 1, 1);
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
    const k=(t+8)%54;
    const scrape=k<26?Math.sin(k*Math.PI/6):0;
    const snort=Math.max(0,1-Math.abs(k-32)/7);
    paint(calf);
    turn(paw,25,33,.28*scrape*180/Math.PI,0,Math.min(0,Math.round(scrape*3)));
    turn(head,30,25,(.045*scrape-.14*snort)*180/Math.PI,0,0,true);
    for(let i=0;i<2;i++){
      const age=k-30-i*3;
      if(age>=0&&age<9)paint(puff,age-2-i*3,-2+age*(i?1:-1)+2*i);
    }
    return canvas;
  };
})();
return rhino_iso;
},
function(){
const chakram_iso = (() => {
  // 日輪の戦輪　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047"
  };
  const rim = { x: -30, y: -23, rows: [
    "............................KKKKKKKKKKKKKKK...................",
    "........................KKKKWWWWWWWWWWWWWWWKKK................",
    ".....................KKKWWWWWWWWWWWWWWWWWWWWWWKKK.............",
    "...................KKWWWWWWWWWWWWWWWWWWWWWCCCAWWWKK...........",
    ".................KKWWWWWWWWWWWWWWWWWWWWWWWCCCAAAWWWK..........",
    "...............KKWWCWWWWWWWWWWHHHHHHHHWWWCCCAAAASSWWK.........",
    ".............KKWWCCCCWWWWWHHYGGGGGGYYYYYHHHAAAASSSSWWKK.......",
    "............KWWAAACCCCWHHYYYYYGGGGYYYYYYYYYHHSSSSSSSSWWK......",
    "...........KWWAAAAACCHYYYYYYYYYYHHHHYYYYYYYYYHHSSSSSSSWWK.....",
    "..........KWAAAAAAAHYYYYYYHHHHHHHHHHHHHHHYYYGGGHSSSSSSAWK.....",
    ".........KWAAAAAAHYYYYYYHHHOOOOOOOOOOOOHHHHGGGGGHHSSAAAWWK....",
    "........KWAASSSSHYYYYYHHOOOOOOOOOOOOOOOOOOHHHGGGGHHAAAAAWWK...",
    ".......KWAAASSHHYYYYHHOOOOOOqqqqqqqqqqqqOOOHHHGGGGHAAAACCWK...",
    "......KWAAAAAHYYYYHHHOOOOqqqKKKKKKKKKKKKqqqOOHHGGGGHACCCCWWK..",
    ".....KWAAAAAHYYYYHHOOOOqqKKK............KKKqOOHHGGGGHCCCCWWK..",
    "....KWWCAAAHYYYYHHOOOOqKK..................KqqHHGGGGHCWWWWAOK.",
    "....KWCCCCAHYYYHHOOOqqK.....................KKOHHGGGHWWWWWAAK.",
    "...KWCCCCCHGYYHHOOOqKK........................KOHGGGGHWWWWAAK.",
    "..KWWWWCCHGGGYHOOOqK..........................KqHHGGGHWWWWAAOK",
    "..KWWWWWWHGGGHHOOqK............................KHHGGGHWWWWAAOK",
    "..KWWWWWHGGGHHOOqK.............................KHHYYGHWWWWAAOK",
    ".KWWWWWWHGGGHHOOK..............................KHHYYYHWWWWAAOK",
    ".KWWWWWWHGGGHOOqK..............................KHHYYYHWWWWAAOK",
    ".KWWWWWHGGGHHOOK...............................KHHYYYHWWWWAOOK",
    "KWWWWWWHGGGHHOqK...............................KHYYYHWWWWWAOOK",
    "KWWWWWWHGGGHHOK...............................KHHGGGHWWWWWAOqK",
    "KWWWWWWHGGGHHSK...............................KHHGGGHCCCCASSK.",
    "KWWWWWWHGGYHHSK..............................KHHGGGHCCCCCASSK.",
    "KWWWWWWHYYYHHSK..............................KHGGGGHAAAAAASqK.",
    "KWWWWWWHYYYYHSK.............................KHHGGGHAAAAAASSK..",
    "KWWWWWWWHYYYHHK............................KHHOOOHSSSSSASSSK..",
    "KSWWWWCCHYYYYHHK..........................KHHOOOOHSSSSAASSqK..",
    ".KACCCCCHYYYYHHK........................KKHHOOOOHBBBBSASSqK...",
    ".KAACCCAAHYYYYHHKK.....................KHHHOOOOHBBBBBASSSK....",
    ".KSAAAAAASHYYYYHHHK..................KKHHOOOOHHBBBBBASSSqK....",
    "..KAAAASSSHHYYYGHHHKKK............KKKHHOOOOOHBBBBBBASSSqK.....",
    "..KSAASSSSSHHYYYYYHHHHKKKKKKKKKKKKHHHOOOOOOHBBBBBBASSSqK......",
    "...KSASSSBBBBHYYYYYYHHHHHHHHHHHHHHHGGOOOOHBBBBBBBASSSqK.......",
    "...KqAABBBBBBBHHYYYYYYYYYHHHHYYYGGGGGOOHSSBBBBBAASSSqK........",
    "....KSAABBBBBBBBHHYYYYYYYYYYYYYYGGGGHHASSSSBBBAASSSqK.........",
    ".....KSSAABBBBBBSSHHHYYYYYYYYYYYGHHCCAAASSSBAASSSSqK..........",
    ".....KqSSAABBBBSSSSAAACHHHHHHHHWWCCCCAAASSAASSSSSqK...........",
    "......KqqSAAABBSSSSAAACCCWWWWWWWWCCCCAAAAASSSSSqqK............",
    ".......KKqSSAAASSSAAACCCCWWWWWWWWCCCCAAASSSSSqqKK.............",
    ".........KqSSSSAAAAAACCCCWWWWWWWWAAAASSSSSSqqKK...............",
    "..........KqqSSSSSAAAAAAAAAAAAAAASSSSSSSSqqKK.................",
    "...........KKqqqSSSSSSSSSSSSSSSSSSSSSSqqqKK...................",
    ".............KKKqqqSSSSSSSSSSSSSSSqqqqKKK.....................",
    "................KKKqqqqqqqqqqqqqqqKKKK........................",
    "...................KKKKKKKKKKKKKKK............................"
  ] };
  const flame = { x: -19, y: -23, rows: [
    ".....KKK.....KKKKKKKKKKK............",
    "....KHHHK...KMMMMMMMMMMMKK..........",
    "...KHYYGHK.KMMEEEEEEEEEEMMKK........",
    "..KHYYYYGHKMMEEEPPPPPPEEEEMMKK......",
    ".KHYYYPYGOHMEGGGGRRRRRPPRREEEMKK....",
    "KHGYPWWREGHHGGGGGGGGGRRREEEEEEEMKK..",
    "KHGYPWWREOHHGGGGGGGRRRREEEEMMMMMMMK.",
    "KHGYPPRREOHHGGGGGGRRRRRRREEEMMKKKK..",
    "KHGGRRREMOHHGGGGGGGGRRRRRREEEMMK....",
    "KHOGEEEMMHHHMMMMMGGGGRRRRRREEMMK....",
    ".KHOOOMOHHHMMMMMKKEERRRREEEEEEMMK...",
    "..KHOOOHHHKKKKKK..KEERRRREEMEEEMMK..",
    "...KHHHHHK.........KKEERREEEMMEEMMK.",
    "....KHHHK............KEEEREEMKMMMMK.",
    ".....KKK.............KMEEEEEEMKKKMMK",
    "......................KMMEEEEMK..KK.",
    ".......................KMMMEEEMK....",
    "........................KKMMMEMK....",
    "..........................KKMMMMK...",
    "............................KKMMK...",
    "..............................KK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 37, 1, 1);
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
    const spin=t*Math.PI/24;
    paint(rim);
    for(let i=0;i<3;i++){
      const angle=spin+i*Math.PI*2/3;
      const cs=Math.cos(angle),sn=Math.sin(angle);
      for(let y=-23;y<=23;y++)for(let x=-26;x<=26;x++){
        const v=(y+.135*x)/.74;
        const a=Math.round(cs*x+sn*v)-flame.x;
        const b=Math.round(cs*v-sn*x)-flame.y;
        const c=flame.rows[b]?.[a];
        if(c&&c!==".")dot(x,y,c);
      }
    }
    for(let i=0;i<2;i++){
      const a=spin+i*Math.PI-.8;
      const x=Math.round(26*Math.sin(a)),y=Math.round(-19*Math.cos(a)-.135*x);
      star(x,y,2+Math.round(Math.sin(spin*3)),"W");
    }
    return canvas;
  };
})();
return chakram_iso;
},
function(){
const gyoza_iso = (() => {
  // 羽根付き焼き餃子　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", C: "#daeaff", W: "#fffefd",
    O: "#ca7026", H: "#733828", b: "#2a56ae", c: "#258ee8",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const plate = { x: -1, y: 25, rows: [
    "........................KKKKKKKKKKK........................",
    "..................KKKKKKWWWWWWWWWWWKKKKKK..................",
    "..............KKKKWWWWbbbbbbbbbbbbbbbWWWWKKKK..............",
    "...........KKKWWWbbbbbbcccccccccccccbbbbbbWWWKKK...........",
    ".........KKWWWbbbccccccCCCCCCCCCTTTTTcccccbbbWWWKK.........",
    ".......KKWWbbbccccCCCCCCCCTTTTTTIITITTTCCccccbbbWWKK.......",
    "......KWWbbccccCCCCTTTTTTTTTIIIIIIIIIIITTCCCccccbbWWK......",
    ".....KWbbcccCCCTTTTTTTTTIIIIIIIIOOIIIIIIITTTCCCcccbbWK.....",
    "....KWbcccCCCTTTTTTTIIIIIIIIIIIIIIIIIIIIIIIITTCCCcccbWK....",
    "...KWbcccCCCTTTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITCCcccbWK...",
    "..KWbcccCCCTTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITCcccbWK..",
    ".KWbcccCCTTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITCCcccbWK.",
    ".KWbccCCTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITIIIIIITCCccbWK.",
    "KWbcccCCCTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITCCcccbWK",
    "KWbccCCCCCTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIITIITCCCccbWK",
    "KCbccCCCCCTTIIIITIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIICCCccbCK",
    "KCbccCCCCCCTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIOOIIIITCCccbCK",
    "KCbcccCCCCCCTIOOIIIIIIIIIIIIIIIIIIIIIIITIIIIIIIIIITTCcccbCK",
    "KcCbccCCCCCCCTIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIITTTCCccbCDK",
    "KcCbcccCCCCCCTTIIIIIIIIIIIITIIIIIIIIIOOIIIIIIITTTCCCcccbCDK",
    "KbcCbcccCCCCCCTTTIIIIIIIIIIIIIIIIIIIIIIIIIIITTTCCCCcccbCDDK",
    "KbccCbcccCCCCCCCTTTTIIIIIOOIIIIIIIIIIIIIIITTTCCCCCcccbCDDDK",
    ".KbccCbcccCCCCCCCCCTTTIIIIIIIIIIIIIIIITTTTTCCCCCCcccbCDDDK.",
    ".KbbcCCbbcccCCCCCCCCCCCTTIIIIITTTTTTTTTCCCCCCCCcccbbCbDDDK.",
    "..KbbCCCCbbccccCCCCCCCCCCCTTTTTCCCCCCCCCCCCCccccbbCCbbDDK..",
    "...KbbCCCCCbbWWcccCCCCCCCCCCCCCCCCCCCCCCCccccbbbCCbbbDDK...",
    "....KbcCCCCCCCbWWWcccccCCCCCCCCCCCCCccccccbbbCCCbbbbDDK....",
    ".....KcccCCCCCCCCbWWWbbcccccccccccccbbbbbWWWCccbbbDDDK.....",
    "......KccccCCCCCCCCCCWWWWWWbbbbbbbbWWWWWWccccccbDDDDK......",
    ".......KKcccccCCCCCCCCCCCCCWWWWWWWWCCCcccccccbbDDDKK.......",
    ".........KKcccccccCCCCCCCCCCCCCCCCCCCCcccbbbbbbDKK.........",
    "...........KKKccccccccccCCCCCCCCCCCcccbbbbbbbKKK...........",
    "..............KKKKccccccccccccccccccccbbbKKKK..............",
    "..................KKKKKKcccccccccccKKKKKK..................",
    "........................KKKKKKKKKKK........................"
  ] };
  const crisps = { x: 3, y: 23, rows: [
    "................K...KK...............",
    ".............KKKFKKKFHKKKK...........",
    "...........KKFFFFFFFFFFFFKK..........",
    "...........FFFOFFFFOOFFOFFHK.........",
    "........KKKFFOFOFFOFOFOFOFFHK........",
    ".......KFFFFFTFOOFTFIOTFOOFHK........",
    "......KFFOFFTFFIITFFFTFFIIFFHK.......",
    "....KKFFOFOFFFFFITFFFITFFITFHK.......",
    "...KFFFFTFOOFFFFFFFFFFFFFOOIHKK......",
    "...KFOOTFFIIFFFFFFFKKFFFIOOJJHK......",
    "..KFOFOFFFFITFKKIKKFFKKOOOJJJH.......",
    "..KHTFIOFFKFFKFFKFFFOFFKKKKJJK.......",
    ".KHTFFFIFKFKKFFOFFFOFFFFFFFKK........",
    ".KHIFFFITKFFFFOFFFFTFOFFFOFHKKK......",
    ".HIIIIIIKFOOFFTFOFTFFOFFOFOFFFFK.....",
    "KKHJIIOOKHTFOTFFOFFFFIOFTFOFFOFK.....",
    "..KJJOOKHTFFOFFFIOFFFFITFFIFOFOFK....",
    "..KHJJJKHIFFIOFFFIFFFFITFFFOTFOFHK...",
    "...KHHKHIIIFFIFFFITFFFFFFFFTFFIOFHK..",
    "....KHKKHJIIFITFFFFFFFFFFFFITFFIFHK..",
    ".....K..KJJIIIFFFFFOOFIIIFFFFFFIFFHK.",
    "........KHJOOOOOIOOOOOOIIIIFFFIOTFHK.",
    ".........KHJOOOOOOOOOOOOOOOIOOOOOIHK.",
    "..........KHJOOOOJJOOJJOOOOOOOOOOJJHK",
    "...........HHHTOOOOOOOOOOJJOJOOOJJJHK",
    "...........KKKHHOHHHHOOHOOOJOOOJJJJK.",
    "..............KKJJJJJHHOOOOOOJJHJHK..",
    "................KKKKHJJHHHHJJHKKKK...",
    "....................KHHHKKKKKK.......",
    ".....................KKK............."
  ] };
  const bite = { x: 25, y: 11, rows: [
    "....................K.............",
    "...................KOK........K...",
    "..................KTOOK......KOK..",
    ".................KHTOOHK....KTOOK.",
    ".................KIOOHHK...KTOOHHK",
    "................KHIOOHK...KHIOOHK.",
    "................KITOOHK...KIOOHHK.",
    "................KIOOHHK..KHIOOHK..",
    "...............KITOOHK...KIOOHHK..",
    "...............KITOOHK..KHIOOHK...",
    "...............KIOOHHK..KIOOHHK...",
    "..............KITOOHK..KHIOOHK....",
    "..............KITOOHK..KIOOHHK....",
    "..............KIOOHHK.KIOOHHK.....",
    ".............KITOOHK.KHIOOHK......",
    "........K..K.KKTOOHK.KIOOHHK......",
    "....KK.KFKKFKFFKKHHKKHIOOHK.......",
    "...KFFKFFFFFFFOFFKK.KIOOHHK.......",
    "..KKFOFFOOFFFOFFFFFKITOOHK........",
    "..KFOFFFTFOFFTFOFFFKIOOHHK........",
    ".KHHTFOTFFOFTFFOFFKIOOHHK.........",
    ".KHTFFOFFFIOFFFIOKHIOOHKF.........",
    "KHIIFFIOFFFIFFFFIKIOOHHKFK........",
    ".KHIIIFIFFFIFFFFKHIOOHKFOKK.......",
    "..KJIIFITFFFTFFFKIOOHHKFOFHK......",
    "..KJJOIIFFFFFFFKHTOOHKFFIFFH......",
    "...HJJOOOFIOFOOKTOOHHKTFFOFHK.....",
    "...KHHOOOOOOOOKHTOOHKFFFFIFFK.....",
    "....KHJOOOOJOOKTOOHHKIFFIITFHK....",
    ".....KHHTOOOJKHHOHHKOOOOOOOIHK....",
    "......KKHOOHOOKHHHKOOOOOOOOJHK....",
    "........KHJJHHHKHKOJJJJOOOJJJHK...",
    ".........KKKJJJHKOOOOOOOOOJJJHK...",
    "............KKHJJHHOOJOJJJJHJK....",
    "..............KHHHKHHKJHKHKKK.....",
    "...............KKK.KK.KK.K........"
  ] };
  const crack = { x: 32, y: 34, rows: [
    "JJFF........",
    "..JJFF......",
    ".....JFF....",
    "......JF....",
    "......F.....",
    "....OOFFF...",
    ".OOO.JJJ.FFF",
    "........JJJF",
    ".........JF.",
    ".........JF.",
    "........JF..",
    "........JF..",
    ".......J...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 60;
    const k=(t+26)%60;
    const rise=Math.max(0,Math.min(1,(k-8)/16,(56-k)/15));
    paint(plate);
    if(rise>.3)paint(crack);
    paint(crisps);
    turn(bite,40,37,-.16*rise*180/Math.PI,Math.round(2*rise),-Math.round(15*rise));
    if(k>=14&&k<24){
      const j=k-14;
      disc("O",41+Math.round(j/2),32+Math.round(j*j/10),1);
    }
    return canvas;
  };
})();
return gyoza_iso;
},
function(){
const snowmobile_iso = (() => {
  // 雪原のスノーモービル　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", Y: "#fff28a",
    q: "#363047", b: "#2a56ae", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff"
  };
  const track = { x: 4, y: 22, rows: [
    "............KK..................",
    ".........KKKqqKK................",
    "......KKKqqqqqqqK...............",
    "...KKKqqqqqqqqqqqKK.............",
    ".KKqqqqqqqqqqqqqqqqK............",
    "KqqqqqqqqqqqqqqqqqqqKK..........",
    "KqqDDKKKKKDqqqqqqqqqqqKK........",
    "KqDDKAAAASKDDDDqqqqqqqqqK.......",
    "KDDKAAAAASBKDDDDDqqqqqqqqKK.....",
    "KDDKAAADSSBKDKKKKKDDqqqqqqqK....",
    "KDDKAADDDSBKKAAAASKDDqqqqqqqKK..",
    "KqDKSSSDSBDKAAAAASBKDDDqqqqqqqK.",
    ".KqKBSSBBDDKAAADSSBKDKKKKKqqqqqK",
    "..KqKBBBDDKKAADDDSBKKAAAASKqqqqK",
    "...KqKKKKKDKSSSDSBDKAAAAASBKqqqK",
    "....KqDDDDDKBSSBBDDKAAADSSBKqqqK",
    ".....KqqDDDDKBBBDDKKAADDDSBKqqqK",
    "......KKqDDDDKKKKKDKSSSDSBDKqqqK",
    "........KKKqDDDDDDDKBSSBBDDKqqqK",
    "...........KKKDDDDDDKBBBDDKqqqK.",
    "..............KKKqDDDKKKKKqqKK..",
    ".................KKKqqqqqqqK....",
    "....................KKKqqKK.....",
    ".......................KK......."
  ] };
  const sled = { x: 1, y: 0, rows: [
    "....................................K.......................",
    "..................................KKqK......................",
    "................................KKqqAqK.....................",
    "..............................KKqqAAbAqK....................",
    "............................KKqqAAbbbAqK....................",
    "..........................KKqqAAbbddbbAqK...................",
    ".........................KqqAAbbdddddbbAqK..................",
    ".......................KKqAAbdnndWdddbbAqK..................",
    ".....................KKDqbbdnnnnndWdddbbAqK.................",
    "...................KKDDAAqbbdnnnnndWdddbAqK.................",
    ".................KKDDAADDqbbdnnnnnnWddddbAqK................",
    "..............KKKDDAADDDDDqbbdnnnnnnWdddbbAqK...............",
    "............KKqqKDDDDDDKKKDqbddnnnnnnWdddbAqK...............",
    "..........KKqqBBqDDDDKK..KDqbbddnnnnndddddbAqK..............",
    "........KKqqBBBBBBqqKK....KDqbbdnnnnnndddddbqK..............",
    "......KKqqBBBBBBBBBBqqKK..KqqbbddnnnnnnddddbqK..............",
    "....KKqqBBBBBBBBBBBBBBqqKKqMMqbbddnnnnnnddddbqK.............",
    "...KqqBBBBBBBBBBBBBBBBBBqqqMMDqbbddnnnnnnddbbqK.............",
    "..KqSSBBBBBBBBBBBBBBBBBBBqMMMMqbbddnnnnndbbbbbqK............",
    "..KqDDSSBBBBBBBBBBBBBBBBqMMMMMRqbbddnnddbbbbbqqqK...........",
    ".KqqDDDDSSBBBBBBBBBBBBBBqMMMMRRPqbddddbbbbbqqRRMqK..........",
    "KqMMqqqqDDSSBBBBBBBBBBBqMMMMRRRRqbbdbbbbbqqPPPRRMqK.........",
    ".KqEEMMMqqqqSSBBBBBBBBBqMMMRRRRRPqbbbbbbqRRPPPPRMqK.........",
    ".KqMEEERRMMMqqqqBBBBBBqMMMMRRRRRCqbbbbqqRRRRRRPPRMqK........",
    "..KqMECCRRRRMMMMqqqqBqMMMMRRRRCWWCqbqqRRRRRRRRRRRMqK........",
    "..KqqEECCCCCRRRMMMMMqqMMMRRRCWWCCRRqRRRRRRRRRRRRRDDqK.......",
    "...KqMEEECCCCWWWRRRMMMMMRRCWWCCCRRRRRRRRRRRRRRRDDYYDqK......",
    "....KqMEERCCCCCCWWWWWRMMCWWCCCCRRRRRRRRRRRRRDDDYYYYDqK......",
    "....KqMMEERRCCCCCCCCCWWWWCCCCRRRRRqRRRRRRRDDYYYYFFYYDqK.....",
    ".....KqMEERRRCCCCCCCCCCCCCCCRRRRRRqRRqRRDDYYFFFFYYYYDqK.....",
    "......KqMEEEERRCCCCCCCCCCCCRRRRRRqRRRqRDYYFFYYYYYYYYYDqK....",
    "......KqMMMEEEEEEECCCCCCCCRRRRRRRqRRqRRRDYYYYYYYYYYYYDqK....",
    ".......KqMMMMMEEEEEEEECCCRRRRRRRqRRRqRRRRDYYYYYYYYYDDMqK....",
    "........KqqMMMMMMMMEEEEEEEEERRRRRRRqRRRRRRDDYYYYYDDMMMqK.K..",
    ".........KKqqqMMMMMMMMEEEEEEEEEEERRRRRRRRRRRDYYDDEMMMqK.KqK.",
    "...........KKKqqqqMMMMMMMMEEEEEEEEEEEERRRREEEDDEEEMMMqKKqqqK",
    "..............KKKKqqqMMMMMMMMEEEEEEEEEEEEEEEEEEEMMMMqKKqqqqK",
    "..................KKKqqqMMMMMMMMEEEEEEEEEEEEEEMMEEMMqKKqBqqK",
    ".....................KKKqqqqMMMMMMMMEEEEEEEEMMEMMMMqKKqBBqqK",
    "........................KKKKqqqMMMMMMMMEEEMMMMMMMqqKKqqCBqqK",
    "............................KKDqqqMMMMMMMMMMMqqqqKKKqqCBqqqK",
    "..............................KDBSqqqqMMMqqqqBBBqqqqBBCBqqqK",
    "..............................KDDSBBBBqqqDDBBCCBBBBCCCBqqqqK",
    "...........................KK..KDBSBBSBBBDqqBBBCCCCBqBqqqqK.",
    "..........................KqqKKKDDSBBSBBDDqqqqqBBBBqqqqqqK..",
    ".........................KqBBqqqKDBSBSBBDKqqqqqqqqqqqqqqK...",
    ".........................KqBCCBBqqqSSBBBDKKKqqqqqqqBqqKK....",
    ".........................KqBBBCCBBBqqBBDDK..KKKqqqBBqqK.....",
    ".........................KqBBBBBCCCBBqqqKKK....KqqCBqqK.....",
    ".........................KqqqBBBBBBCCBBBqqqKKKKqqCBqqqK.....",
    "..........................KqqqqqBBBBBCCCBBBqqqqBBCBqqqK.....",
    "...........................KKqqqqqqBBBBBCCBBBBCCCBqqqqK.....",
    ".............................KKqqqqqqqqBBBCCCCBBBqqqqK......",
    "...............................KKKqqqqqqqqBBBBBqqqqqK.......",
    "..................................KKKqqqqqqqqqqqqqqK........",
    ".....................................KKqqqqqqqqqqKK.........",
    ".......................................KKKqqqqqqK...........",
    "..........................................KKKKKK............"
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
    const t = frame % 36;
    const jump=Math.sin(t*Math.PI/18)**4;
    paint(track);
    for(let i=0;i<5;i++){
      const x=28-(t+4*i)%20;
      const y=34+Math.floor((x-5)*.41);
      line("S",x,y,x+1,y);
    }
    turn(sled,9,28,-.22*jump*180/Math.PI,0,0,true);
    for(let i=0;i<3;i++){
      const j=(t+4*i)%12;
      const y=37-Math.round(Math.sin(j*Math.PI/12)*(7+i));
      const x=12-j;
      disc("A",x,y,2);
      disc("W",x,y-1,1);
    }
    return canvas;
  };
})();
return snowmobile_iso;
},
function(){
const pitcherplant_iso = (() => {
  // ウツボカズラの袋　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    d: "#64ceff", F: "#fff2ce", j: "#482333", z: "#9cffe7",
    n: "#bcf4ff", Q: "#0b5263"
  };
  const vine = { x: -1, y: 2, rows: [
    ".....KKK.............................KKK..................",
    "....KNNNK.........................KKKVVVKKKK..............",
    "....KUNNNKK.....................KKVVUUUUVVVVKKK...........",
    "...KVNUNNNNK.................KKKUUUUUUUUUUUUVVVKKKK.......",
    "....KVNUUNNNK.............KKKUUUUUUUUUUUUUUUUUUUVVVKKKK...",
    ".....KVNNUNNNK..........KKVUUUUUUUUUUUUUULLLUUUUUUUUVVVKK.",
    "......KVVNUNNNK........KVVUUUUUUUUULLLLLLUUUUUUUUUUUUUUVVK",
    ".......KVVNUNNNKK.....KVVUUUUULLLLLUUUUUUUUUUVVVVNNNNVVKK.",
    "........KKVNUNNNNK...KVUUUUULLUUUUVVVVVVVVVNNNNNNNNVKKK...",
    "..........KVNUUNNNKKKVUUUULLUUVVVVVVNNNNNNNNNNNNVVKK......",
    "...........KVNNUNNNVVUULLLUVVVNNNNNNNNNNNNNNNVVKKK........",
    "............KVVNUUVUULLUVVNNNNNNNNNNNNNNNNNVVKK...........",
    ".............KVVNVULLVNNNNNNNNNNNNNNNNNNVVVKK.............",
    "..............KKVVVNNNNNNNNNNNNNNNNNNVVVVKKKK.............",
    "..............KKVUVVVVVVVVVVVVVVKKKKKKKKKKKKKKKK..........",
    "............KKVVUUVKVVVVVVVVVKKKLLLLLLLLLLLLLKKKKK........",
    "...........KVVVUULVVKKKKVNUKKLLLLLMMMMMMMMMLLLLLKKKK......",
    "..........KVVVUULNVVK...KKKLLLMMMMMMMMMMMMMMMMMLLLKKK.....",
    ".........KVVVUUULNVVK..KKLLLMMMMMMjjjjjjjjjMMMMMMLLLKK....",
    ".........KVVUUULUNVVK.KKLLLMMMjjjjjjjjjjjjjjjjjMMMLLLKK...",
    "........KVVUUUULNNVVK.KKLLMMjjjjjjjjjjjjjjjjjjjjjMMLLKK...",
    "........KVNUUULUNNVVKKKLLLMjjjjjjjjjjjjjjjjjjjjjjjMLLLKK..",
    ".......KVNUUUULUNNNVVKKLLLMjjjjjjjjjjjjjjjjjjjjjjjMLLLKK..",
    ".......KVNUUULUUNNNVVKKLLLLjjjjjjjjjjjjjjjjjjjjjjEELLLKK..",
    "......KVVUUUULUNNNNVVKKGYLLLjjjjjjjjjjjjjjjjjjjjjLLEEHKK..",
    "......KVNUUULUUNNNNVVKKOLYYLLLEjjjjjjjjjjjjjjjjLLLLLLHKK..",
    ".....KVVUUUULUUNNNNVVKKOGLLYYEEELLjjjjjjjjRLLLLLLLLLHHKK..",
    ".....KVVUUULUUNNNNNVK.KKOLLLLEEELLLLLLLLLRRRLLLLLLOOHKK...",
    ".....KVVUUULUUNNNNNVK.KKOOGLEEELYYYFFFFFLLRRRLLLOOHHHKK...",
    ".....KVVUULUUUNNNNNVK..KKOGGEEELLLLLLLLLLLLRRRGGHHHHKK....",
    ".....KVNUULUUUNNNNVVK...KKKGGEGGLLLLLLLLLLLGROOOHHKKK.....",
    ".....KVNUULUUNNNNNVK.....KKKKGGGGGGGGGGGGGGOOOOOKKKK......",
    "....KVVNULUUUNNNNVVK......KTTKKKGGGGGGGGGGGOOKKKMK........",
    "....KVVUULUUNNNNNVVK......KTTTPTKKKKKKKKKKKKKEEMMK........",
    "....KVNUULUNNNNNVVK......KMTTTPTTRRGGGGGRRRROEEMEMK.......",
    "....KVNUULNNNNNNVVK......KMTTTPTRRRGGGGGRRRROEMEEMK.......",
    "....KVNULNNNNNNVVK.......KETTPTTRRGGGGGRRRRROEMEEMK.......",
    "....KVNULNNNNNVVK.......KMETTPTRRRGGGGGRRRRROMEEEMK.......",
    "....KNNNLNNNNVVVK.......KMETPTTRRRGGGGGRRRRROMEEEMK.......",
    "...KVNNLNNNVVVVK.......KMMETPTTRRRGGGGRRRRRROMEEEMK.......",
    "...KVNNLNNVVVVK........KMMTTPTRRRGGGGGRRRRRROMEEEMK.......",
    "..KVNNNNNVVVVK.........KMETTPTRRRGGGGGRRRRRROMEEEMK.......",
    "..KVNNNNVVVVVK.........KMETTPTRRRGGGGGRRRRRROMEEEMK.......",
    "..KVNNNVVVVVK..........KMETTPTRRRGGGGRRRRRRORMEEMMK.......",
    ".KVNNVVVVVKK...........KMMTTPTRRRRGGGRRRRRROEMEEMMK.......",
    ".KVNVVVVKK.............KMMETTTTRRRGGGRRRRROREMEMMK........",
    "KVVVVKKK...............KMMMETTTRRRGGGRRRRROEEEEMMK........",
    "KVVKK...................KMMMETTRRRRGRRRRROREEEMMK.........",
    ".KK......................KMMMETRRRRGRRRRRREEEEMMK.........",
    "..........................KMMEERRRRRRRRRRREEEMMK..........",
    "...........................KMMEEEEEERRRRREEEMMMK..........",
    "............................KMMMEEEEEEEEEEMMMMK...........",
    ".............................KMMMMMMEEEEMMMMKK............",
    "..............................KKKMMMMMMMMMKK..............",
    ".................................KKKKMMMKK................",
    ".....................................KKK.................."
  ] };
  const cap = { x: 23, y: 8, rows: [
    "..............KKKKK..............",
    "...........KKKVVVVVKKKKK.........",
    ".........KKVVVVUUUUUVVVVKK.......",
    "......KKKVUUUUUUUUUUUUUNNVKK.....",
    "....KKVVUUUUUULLLLLLLLLLUUUVKK...",
    "...KVVVUUUULLLUUUUUUUUUUUUUUUVKK.",
    "..KVVVULLLLUUNNNNNNNNNNNNNNNNNVVK",
    "..KVULLUUNNNNNNNNNNNNNNNNNVVVVKK.",
    ".KVUUNNNNNNNNNNNNNNVVVVVVVVVKK...",
    ".KVNNNNNNNVVVVVVVVVVVVVVVKKK.....",
    "KVVVVVVVVVVVVVVVVVKKKKKKK........",
    ".KKKKKKKKKKKKKKKKK..............."
  ] };
  const drop = { x: 35, y: 3, rows: [
    "....aaa....",
    "...annda...",
    "..annnnda..",
    ".anWWnndQa.",
    "adnWWnddQaa",
    "adnnndddQaa",
    "aQdddddQQaa",
    ".aQddQQQaa.",
    "..aQQQaaa..",
    "...aaaaa...",
    "....aaa...."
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
    const k=(t+22)%60;
    const tip=Math.max(0,Math.min(1,(k-22)/9,(48-k)/12));
    paint(vine);
    turn(cap,24,18,.35*tip*180/Math.PI,0,0,true);
    if(k<9)paint(drop,-3,k-9);
    else if(k<32)paint(drop,-3+Math.round(4*tip),Math.round(5*tip));
    else if(k<38)paint(drop,1,5+Math.floor((k-31)**2/5));
    if(k>=38&&k<46){
      const d=k-37;
      line("z",41-d,25,41,25);
      disc("n",41-d,23-Math.round(Math.sin(d*Math.PI/8)*3),1);
    }
    return canvas;
  };
})();
return pitcherplant_iso;
},
function(){
const abacus_iso = (() => {
  // 珠をはじくそろばん　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const frameWood = { x: -1, y: -16, rows: [
    ".......................................................K.......",
    "...................................................KKKKTK......",
    "................................................KKKTYYGTK......",
    "............................................KKKKTTTTGGGJK......",
    ".........................................KKKTTTTTTTJGGGJK......",
    ".....................................KKKKTTTTTTTJJJJJHHJK......",
    "..................................KKKTTTTTTTJJJJJJJJJHHJK......",
    "..............................KKKKTTTTTTTJJJJJJJHHHJJHHJK......",
    "..........................KKKKTTTTTTTJJJJJJJHHHHHHHJJHHHJK.....",
    ".......................KKKTTTTTTTTJJJJJJJHHHHHHHKKKHJJHHJK.....",
    "...................KKKKTTTTTTTJJJJJJJHHHHHHHKKKKj.KHJJHHJK.....",
    "................KKKTTTTTTTJJJJJJJJHHHHHHHKKK.jHIHj.KJJHHJK.....",
    "............KKKKTTTTTTTJJJJJJJHHHHHHHKKKK....jHIHj.KJJHHJK.....",
    ".........KKKTTTTTTTJJJJJJJHHHHHHHHKKKHIHj....jHIHj.KJJHHJK.....",
    ".....KKKKTTTTTTTJJJJJJJHHHHHHHKKKK..jHIHj....jHIHj.KJJHHHJK....",
    ".KKKKTTTTTTTJJJJJJJHHHHHHHKKKKj.....jHIHj....jHIHj.KHJJHHJK....",
    "KTYYGTTTTJJJJJJJHHHHHHHKKK.jHIHj....jHIHj....jHIHj.KHJJHHJK....",
    "KTGGGJJJJJJJHHHHHHHKKKK....jHIHj....jHIHj.....jHIHj.KJJHHJK....",
    "KJGGGJJJJHHHHHHHKKKHIHj....jHIHj....jHIHj.....jHIHKKKJJHHJK....",
    "KJTTJJHHHHHHKKKK..jHIHj....jHIHj.....jHIHj....KKKKIIIJJHHHK....",
    "KJTTJJHHHKKKj.....jHIHj....jHIHj.....jHIHj.KKKIIFIJJJHHHHHHK...",
    "KJTTJJKKKjHIHj....jHIHj....jHIHj.....jHKKKKIIIJJFJHHHHHHHHJK...",
    "KJTTJHJK.jHIHj....jHIHj.....jHIHj...KKKFIIIJJJHHHHHHHHJJHHJK...",
    "KHJTTJJK.jHIHj....jHIHj.....jHIHKKKKIIIFJJJHHHHHHHHHHHJJHHJK...",
    "KHJTTJJK.jHIHj.....jHIHj....KKKKIIIIJJJHHHHHHHHHHHHHHHJJHHJK...",
    ".KJTTJJK.jHIHj.....jHIHj.KKKIIFIJJJJHHHHHHHHHHHHHHHKKKJJHHJK...",
    ".KJTTJJK.jHIHj.....jHKKKKIIIJJFJHHHHHHHHHHHHHHHKKKKj.KJJHHHJK..",
    ".KJTTJJK..jHIHj...KKKFIIIJJJHHHHHHHHHHHHHHHHKKKjHIHj.KHJJHHJK..",
    ".KJTTJHJK.jHIHKKKKIIIFJJJHHHHHHHHHHHHHHHKKKK...jHIHj.KHJJHHJK..",
    ".KHJTTJJK.jKKKIIIIJJJHHHHHHHHHHHHHHHHKKKIHj.....jHIHj.KJJHHJK..",
    ".KHJTTJJKKKIFIJJJJHHHHHHHHHHHHHHHKKKK.jHIHj.....jHIHj.KJJHHJK..",
    "..KJTTJJIIIJFJHHHHHHHHHHHHHHHKKKKj.....jHIHj....jHIHj.KJJHHJK..",
    "..KJTTJJJJJHHHHHHHHHHHHHHHKKKjHIHj.....jHIHj....jHIHj.KJJHHJK..",
    "..KJTTJHHHHHHHHHHHHHHHKKKK...jHIHj.....jHIHj....jHIHj.KJJHHHJK.",
    "..KHTTHHHHHHHHHHHHHKKKIHj.....jHIHj....jHIHj....jHIHj.KHJJHHJK.",
    "..KHHTTHJHHHHHHKKKK.jHIHj.....jHIHj....jHIHj....jHIHj.KHJJHHJK.",
    "..KHJTTJJHHHKKKj.....jHIHj....jHIHj....jHIHj.....jHIHj.KJJHHJK.",
    "...KJTTJJKKKHIHj.....jHIHj....jHIHj....jHIHj.....jHIHj.KJJHHJK.",
    "...KJTTJJK.jHIHj.....jHIHj....jHIHj.....jHIHj....jHIHj.KJJHHJK.",
    "...KJTTJJK..jHIHj....jHIHj....jHIHj.....jHIHj....jHIHj.KJJHHHJK",
    "...KJTTJHJK.jHIHj....jHIHj....jHIHj.....jHIHj....jHIHj.KHJJHHJK",
    "...KHJTTJJK.jHIHj....jHIHj.....jHIHj....jHIHj....jHIHj.KHJJHHTK",
    "...KHJTTJJK.jHIHj....jHIHj.....jHIHj....jHIHj.....jHIHKKKTYYGTK",
    "....KJTTJJK.jHIHj.....jHIHj....jHIHj....jHIHj.....KKKKTTTTGGGJK",
    "....KJTTJJK.jHIHj.....jHIHj....jHIHj.....jHIHj.KKKTTTTTTTJGGGJK",
    "....KJTTJJK.jHIHj.....jHIHj....jHIHj.....jHKKKKTTTTTTTJJJJJJJHK",
    "....KJTTJJK..jHIHj....jHIHj....jHIHj....KKKTTTTTTTJJJJJJJHHHHHK",
    "....KJTTJHJK.jHIHj....jHIHj.....jHIHKKKKTTTTTTTJJJJJJJHHHHHHHK.",
    "....KHJTTJJK.jHIHj....jHIHj.....KKKKTTTTTTTJJJJJJJHHHHHHHKKKK..",
    "....KHJTTJJK.jHIHj.....jHIHj.KKKTTTTTTTTJJJJJJJHHHHHHHKKK......",
    ".....KJTTJJK.jHIHj.....jHKKKKTTTTTTTJJJJJJJHHHHHHHKKKK.........",
    ".....KJTTJJK.jHIHj....KKKTTTTTTTJJJJJJJJHHHHHHHKKK.............",
    ".....KJTTJJK..jHIHKKKKTTTTTTTJJJJJJJHHHHHHHKKKK................",
    ".....KJTTJHJK.jKKKTTTTTTTJJJJJJJHHHHHHHHKKK....................",
    ".....KHJTTJJKKKTTTTTTTJJJJJJJHHHHHHHKKKK.......................",
    ".....KHJTTJTTTTTTTJJJJJJJHHHHHHHKKKK...........................",
    "......KTYYGTTTTJJJJJJJHHHHHHHKKK...............................",
    "......KTGGGJJJJJJJHHHHHHHKKKK..................................",
    "......KJGGGJJJJHHHHHHHKKK......................................",
    "......KJJJJHHHHHHHKKKK.........................................",
    "......KHHHHHHHHKKK.............................................",
    "......KHHHHKKKK................................................",
    ".......KKKK...................................................."
  ] };
  const bead = { x: -5, y: -4, rows: [
    "......jj...",
    "...jjjGGjj.",
    "..jYGGGGOHj",
    ".jGYYYGGOj.",
    ".jGGGGOOHj.",
    "jOOOOOHHj..",
    ".jjHHHjj...",
    "...jjj....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 24, 1, 1);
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
    const t = frame % 72;
    const k=(t+16)%72;
    paint(frameWood);
    for(let i=0;i<5;i++){
      const x=9+9*i;
      const lift=Math.max(0,Math.min(1,(k-5*i)/3,(66-k-2*i)/4));
      const upper=i===2?Math.max(0,Math.min(1,(k-28)/4,(55-k)/4)):0;
      const slide=y=>paint(bead,x+Math.floor(y*.16),y-Math.floor(x*.28));
      slide(9+Math.round(3*upper));
      for(let j=0;j<3;j++){
        const raised=j<=i%3?Math.round(5*lift):0;
        slide(26+5*j-raised);
      }
    }
    return canvas;
  };
})();
return abacus_iso;
},
function(){
const frostlock_iso = (() => {
  // 氷結状態　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", j: "#482333", n: "#bcf4ff"
  };
  const fist = { x: 0, y: 5, rows: [
    "............................KKKKK.......................",
    "..........................KKjjjjjK......................",
    ".........................KjjIITHHjK..KKKKK..............",
    "..................KKKKK.KjIIIIITOHjKKjjjjjK.............",
    "................KKjjjjjKKjIIIIITTHHjjIITHHjK............",
    "...............KjjIITHHjjIIIIIITTOjIIIIITOHjK...........",
    "..............KjIIIIITOHjIIIIITTTOjIIIIITTHHjK..........",
    "..............KjIIIIITTHjTIIITTTOjIIIIIITTOHjjKKKK......",
    ".............KjIIIIIITTOjTTTTTTOOjIIIIITTTOHjjjjjjK.....",
    ".............KjIIIIITTTOjTTTTTOOOjTIIITTTOOjjIITHHjK....",
    ".............KjTIIITTTOOjjOOOOOOJjTTTTTTOOjIIIIITOHjK...",
    "..........KKKHjTTTTTTOOJjjJOOOJJJjTTTTTOOOjIIIIITTHHjK..",
    "........KKjjHHjTTTTTOOOJjjJOJJJTTjjOOOOOOjIIIIIITTOHjjK.",
    "......KKjjHHjjjjOOOOOOJOJjJOTTTTTjjJOOOJJjIIIIITTTOHjjK.",
    ".....KjjGGGGGGGjjOOOJJJOJjJOTTTTTjjJOJJJTjTIIITTTOOHjjK.",
    "....KjJJJJGGGGGGHjJJJTTOJjjJOTTTOJjJOTTTTjTTTTTTOOJHHjK.",
    "...KjJOOYYJGGGGGGHjTTTTOJjjJJOOOJjjjjjjjjjTTTTTOOOJHHjjK",
    "..KjGGGYOOYYGGGGGGHjTTTOJjjjJJJjjJJJJJJJJjjjjjjOOJOJHjjK",
    ".KjGGYYGGOOYJGGGGGGHjTOJHHjjjjjOOOOOOOOOOJJJJJJjjJOJHjjK",
    ".KjGYGGGGGOOYJGGGGGGHjJJHHjjjOOTTTTTTTTTTOOOOOOJJjOJHjjK",
    ".KjGGGGGGGGOYJJGGGGGHjJHHjjjOTTTTTTTTTTTTTTTTTTOJJjJHjjK",
    "KjGGGGGGGGGOYJJGGGGGGHjHjjjOTTTTTTTTTTTJTTTTTTTTOJJjHjjK",
    "KjGGGGGGGGGGOYJJGGGGGHjjjOOTTTTTTTTTTTTJTTTTTTTTOOJHjjjK",
    "KjGGIGGGGGGGOYJJGGGGGGHjOTTTTTTTTIIIIIIJITTTTTTTOOJJjjjK",
    "KjGGIGGGGYYYYGJJJGGGGGHjTTTTTTTIITTTTTJTTTTTTTTTOOJJjjjK",
    "KjGGIGGGGYYYYGOJJGGGGGGjTTTTTTITTTTTTTJTTTTTTTTTOOJJjjK.",
    "KjGGGIGGYYYYYGHJJGGGGGGHjTTTTITTTTTOOTJTTTTTTTTOOOJHjK..",
    ".KjGGIGGYYYYGGHJJJGGGGGHjTTIITTTTOOOOOOOOOOOOOOOOJJHjK..",
    ".KjGGIGGGYYGGGHJJJGGGGGHjTITTTTTOOOOOOOOOOOOOOOOJJHHjK..",
    ".KjGGIHGGGGGGHOOJHGGGGGHjTTTTTTOOOOJJOOOOOOOOOOJJHHjK...",
    ".KjGGHHHGHHHHHOHHHHGGGGHjTTTTOOOOJJHHHHJJJJJJJJHHHjK....",
    ".KjGGGHHHHGGGGHHHHGGGGGHjTTTOOOOJJHHHHHHHHHHHHHHHjK.....",
    ".KjHGGGHHHHGHHHHHJGGGGGHHjOOOOOJJHHjjjjjjjjjjjjjjK......",
    "..KjGGGGHHHHHHHOJJGGGGGHHjOOOJJHHHjOJJJJJJJHHHHKK.......",
    "..KjGGGGGGHHHHGOJJGGGGGHjOOOJJHHHjOJJJJJJHHHHHK.........",
    "..KjHGGGGGGHGGGOJJGGGGGHjOJJHHHjjJJJJJJJHHHHHK..........",
    "...KjGGGGGGGGGGOJJGGGGGHjJHHHHjJJJJJJJJHHHHHK...........",
    "...KjHGGGGGGGGGOJJGGGGGHjHHHjjJJJJJJJJHHHHHHK...........",
    "....KjGGGGGGGGOOJJGGGGHHjjjjJJJHHHHHHHHHHHHK............",
    "....KjHGGGGGGGOOJJGGGGHjHHHHHHHHHHHHHHHHHKK.............",
    ".....KjHGGGGGGOJJGGGGHHjHHHHHHHHHHHHHHKKK...............",
    "......KjHGGGGOOJJGGGHHjKKKKHHHHHHHHHKK..................",
    ".......KjHJOOJJJGGGHHHjK...KKKHHHKKK....................",
    "........KjHJJJJHHHHHHjK.......KKK.......................",
    ".........KjjHHHHHHHjjK..................................",
    "..........KKjjjHHjjKK...................................",
    "............KKKjjKK.....................................",
    "...............KK......................................."
  ] };
  const frost = { x: -1, y: -1, rows: [
    "..............................KKK.............................",
    "............................KKaaaKK...........................",
    ".........................KKKaannnaaKKK........................",
    ".......................KKaaannnnnnnnaaKKK.....................",
    "....................KKKaannnnnnnnnnnnnaaaKK...................",
    ".................KKKaannnnnnnndddnnnnnnnnaaKKK................",
    "...............KKaaannnnnnnndddddddnnnnnnnnnaaKKK.............",
    "............KKKaannnnnnnnnddddddddddddnnnnnnnnnaaKK...........",
    "..........KKaannnnnnnnndddddddddddddddddnnnnnnnnnaaKKK........",
    "........KKaannnnnnnnnddddddddddddddddddddddnnnnnnnnnaaKK......",
    ".......KaannnnnnnWWddddddddddddddddddddddddddnnnnnnnnnaaK.....",
    "......KaannnnWWWWWddddddddddddddddddddddddddddddnnnnnnnaaK....",
    "......KannnWWWWWWdddddddddddddddddddddddddddddddddnnnnnnaK....",
    ".....KannWWWWWWWddddddddddddddddddddddddddddddddddddnnnnnaK...",
    "....KannWWWWWWWddddddddddddddddddddddddddddddddddddnnnnnnnK...",
    "....KnnWWWWWWWdddddddddddddddddddddddddddddddddddnnnnnnnnnnK..",
    "...KnWWWWWWWWnnddddddddddddddddddddddddddddddddnnnnnnnnnndcK..",
    "..KnWWWWWWWWWWWnnndddddddddddddddddddddddddddnnnnWWnnnndWccaK.",
    ".KbddnWWWWWWWWWWWnnnnddddddddddddddddddddddnnnnWWWnnndWWWccaK.",
    ".KbdddddnnWWWWWWWWWnnnnndddddddddddddddddnnnnWWWWnndddddWcbaaK",
    "KabcdddddddnnnWWWWWWWnnnnnnddddddddddddnnnnWWWWnndddddddWcbaaK",
    "KabcddddddddddnnnnWWWWWnnnnnnndddddddnnnnWWWWWndddddddddWcbaaK",
    "KabbdddddddddddddnnnnnWWnnnnnnnnnddnnnnWWWWWWddddddddddWccbaaK",
    "KabbdddddddddddddddnnnnnnnnnnnnnnnnnnWWWWWWddddddddddddWccbaaK",
    "KaabcdddddddddddddddddnnnnnnnnnnnnnWWWWWWWdddddddddddddWccbaaK",
    "KaabcddddddddddddddddddddnnnnnnnnWWWWWWWWddddddddddddddWcbbaaK",
    ".KabcdddddddddddddddddddddddnnnnnWWWWWWWWddddddddddddddWcbbaaK",
    ".KabcddddddddddddddddddddddddddnnWWWWWWWdddddddddddddddccbbaaK",
    ".KabbcdddddddddddddddddddddddddbbWWWWWWWddddddddddddddcccnbaaK",
    ".KabbcdddddddddddddddddddddddddccWWWWWWdddddddddddddddcccnbaaK",
    ".KabbcdndddddddddddddddddddddddccWWWWWddddddddddddddddcccnbaaK",
    ".KabbcdndddddddddddddddddddddddccWWWWWddddddddddddddddccnbbaaK",
    ".KabbccnndddddddddddddddddddddcccWWWWddddddddddddddddcccnbbaK.",
    ".KabbccnndddddddddddddddddddddcccWWWcddddddddddddddddcccnbbaK.",
    ".KabbbcnndddddddddddddddddddddcccWWWcdddddddddddddddccccnbbaK.",
    ".KabbbcnnnddddddddddddddddddddcccWWccdddddddddddddccccccnbbaK.",
    ".KaabbnnnnddddddddddddddddddddcccWWcdddddddddddddcccccccnbbaK.",
    ".KaabbnnnnnddddddddddddddddddccccWccddddddddddddcccccccnbbbaK.",
    "..KabbnnnnnddddddddddddddddddcccccccddddddddddcccccccccnbbbaK.",
    "..KabbnnnnnddddddddddddddddddcccccccdddddddddccccccccccnbbbaK.",
    "..KabbnnnnnndddddddddddddddddcccccccdddddddccccccccccnnbbbbaK.",
    "..KabbnnnnnnddddddddddddddddccccccccddddddccccccccccnccbbbbaK.",
    "..KabbbnnnnnnnddddddddddddddcccccccdddddccccccccccnnccbbbbbaK.",
    "..KaabbbnnnnnnnnddddddddddddcccccccddddcccccccccnnccbbbbbbbaK.",
    "..KaaaabbbnnnnnnnnddddddddddcccccccdddcccccccccnccbbbbbbbbaaK.",
    "...KaaaaabbnnnnnnnnnddddddddcccccccdcccccccccnncbbbbbbbbaaaK..",
    "....KKaaaabbnnnnnnnnnndddddcccccccccccccccccncbbbbbbbbaaaKK...",
    "......KKaaaabbnnnnnnnnnndddcccccccccccccccccbbbbbbbbaaaKK.....",
    "........KKaaabbbbbnnnnnnnndcccccccccccccccbbbbbbbbaaaKK.......",
    "..........KaaaabbbbbbbbbnnnnccccccccccccbbbbbbbbaaaKK.........",
    "...........KKaaaabbbbbbbbbbbccccccccccbbbbbbbbaaaKK...........",
    ".............KKaaabbbbbbbbbbbbccccccbbbbbbbbaaaaK.............",
    "...............KKaaabbbbbbbbbbbbbccbbbbbbbaaaaKK..............",
    ".................KaaaabbbbbbbbbbbbbbbbbbaaaaKK................",
    "..................KKaaaaabbbbbbbbbbbbbaaaaKK..................",
    "....................KKaaaaaaaaabbbbbaaaaKK....................",
    "......................KKaaaaaaaaaaaaaaKK......................",
    "........................KKKKKKaaaaaaKK........................",
    "..............................KKKKKK.........................."
  ] };
  const crack = { x: 11, y: 8, rows: [
    ".................................a...........",
    "................................Waa..........",
    "...............................Waa...........",
    ".............................aWaa............",
    "............................WWaa.............",
    "...........................Waaa..............",
    "..........................Waa................",
    ".........................Waa.................",
    ".......................aWaa..................",
    "......................WWaa...................",
    ".....................Waaa....................",
    "....................Waa......................",
    ".....aaaaa.........Waa.......................",
    "aaaaa.....a.........Waaa.....................",
    "...........a.........WWaa....................",
    "...........a..........aWaa...................",
    "............a..........aWaa..................",
    ".............aa......aWWaa...................",
    "...............aaa.aWWaaa....................",
    "..................WWaaa..aaa.................",
    "................aWaaa.......aaaa.............",
    "..............aWWaa.............aa...........",
    "............aWWaaa...............a...........",
    "...........WWaaa.................a...........",
    "..........Waaa....................a..........",
    "...........Waa....................a..........",
    "............Waa...................aaa........",
    ".............Waa.....................aaaaa...",
    ".............aWaa.........................aaa",
    "............WWaa.............................",
    "..........aWaaa..............................",
    ".........WWaa................................",
    ".......WWaaa.................................",
    "......Waaa...................................",
    "....WWaaa....................................",
    "...Waaa......................................",
    "..aaaa.......................................",
    "...a........................................."
  ] };
  const fragment = { x: -4, y: -5, rows: [
    "....b....",
    "...bnb...",
    "...bWb...",
    "..bnWbb..",
    "..bWnnbb.",
    ".bnWnnbb.",
    ".bnnddddb",
    "bndddddb.",
    ".bbddddb.",
    "...bbdb..",
    ".....b..."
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
    const k=(t+28)%60;
    paint(fist);
    if(k<39){
      const limit=Math.max(0,58-Math.floor(k*58/26));
      each(frost,(x,y,c,i,j)=>{
        if(j<limit)return;
        const leather=fist.rows[y-fist.y]?.[x-fist.x];
        if(leather&&leather!=="."&&x>6&&x<51&&y>9&&y<46&&(c==="c"||c==="d")){
          c="KjH".includes(leather)?"b":"JO".includes(leather)?"c":leather==="T"?"n":"W";
        }
        dot(x,y,c);
      });
      if(k>=30)paint(crack);
    }else if(k<52){
      const age=k-39;
      for(let i=0;i<6;i++){
        const a=(i+.25)*Math.PI/3;
        const x=Math.round(29+(13+age)*Math.cos(a));
        const y=Math.round(27+(13+age)*Math.sin(a)-age+age*age*.08);
        turn(fragment,0,0,(a+age*.39)*180/Math.PI,x,y);
      }
    }
    return canvas;
  };
})();
return frostlock_iso;
},
function(){
const pushpinboard_iso = (() => {
  // メモを留める　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#455173",
    a: "#202e63", c: "#258ee8", p: "#ff90b5", T: "#ea9647",
    u: "#ffcedc", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff"
  };
  const board = { x: -1, y: -19, rows: [
    "....................................................K.....",
    ".................................................KKKIKK...",
    "..............................................KKKIIIIHHKK.",
    "...........................................KKKIIIIIIOHHHHK",
    "........................................KKKIIIIIIOOOOHHHHK",
    ".....................................KKKIIIIIIOOOOOOOHHHHK",
    "..................................KKKIIIIIIOOOOOOOOOOHHHHK",
    "...............................KKKIIIIIIOOOOOOHHHOOOOHHHHK",
    "............................KKKIIIIIIOOOOOOHHHHHHOOOOHHHHK",
    ".........................KKKIIIIIIOOOOOOHHHHHHTTHOOOOHHHHK",
    "......................KKKIIIIIIOOOOOOHHHHHHTTTTIHOOOOHHHHK",
    "...................KKKIIIIIIOOOOOOHHHaaaaaTTTTaIHOOOOHHHHK",
    "................KKKIIIIIIOOOOOOaHHaaadddcbaaaadaaaOOOHHHHK",
    ".............KKKIIIIIIOOOOOOHHadaaddaWWddcaWWdWddaOOOHHHHK",
    "..........KKKIIIIIIOOOOOOHHHHadWWdWaddddccbanWnndaOOOHHHHK",
    ".......KKKIIIIIIOOOOOOHHHHHHTadnnWnacddccbaannnndOOOOHHHHK",
    "....KKKIIIIIIOOOOOOHHHHHHTTTTadnnnnacccccbaannnnaOOOOHHHHK",
    "..KKIIIIIIOOOOOOHHHHHHTTTTTTaddnnnnnaccbbaannnndaOOOOHHHHK",
    ".KIIIIIOOOOOOHHHHHHOTTTTTTTTadnnnnnnaabaaaannnndaOOOOHHHHK",
    "KIIIOOOOOOHHHHHHTTOTTTTMTTOOadnnnnnnnaaaaannnnndaOOOOHHHHK",
    "KIOOOOOHHHHHHTTTTTTTTTMpMTTTadnnnnnnnnnnnnnnnnnaHOOOOHHHHK",
    "KOOOOHHHHHTTTTTTTTTTTMppMMTTadnnnnnnnnnnnnnnnndaHOOOOHHHHK",
    "KOOOOHHTTTTTTTTTTTTMMpuupMTTadnnnnnnnnnnnnnnnndaHOOOOHHHHK",
    "KOOOOHTTTTTTTOOTTTTppWuuppMTdnnnnnnnnnnnnnnnnndaHOOOOHHHHK",
    "KOOOOHTTTTTTTHHHTMMWWuuuupMadnnnnnnnnnnnnnnnnnaIHOOOOHHHHK",
    "KOOOOHTTTTOTHYYGHppuuuuuupMadnnnnnnnnnnnnnnnnnaIHOOOOHHHHK",
    "KOOOOHTTTOTHFFYYGHWuuuuuuupadnnnnnnnnnnnnnnnndaIHOOOOHHHHK",
    "KOOOOHTTTTHYYYYGGOHuuuuuuupannnnnnnnnnnnnnnnndaIHOOOOHHHHK",
    "KOOOOHTTTTHGYYGGOHHuuuuuuupannnnnnnnnnnnnnnnndTIHOOOOHHHHK",
    "KOOOOHTTTTHGGGGGOHHuuuuuuuadnnnnnnnnndnnddnddaTIHOOOOHHHHK",
    "KOOOOHTTTTMHOOOOHHuuuuuuuuadddnddddddddddddddaTIHOOOOHHHHK",
    "KOOOOHTTTMpWHHHHHuuuuuuuuuadaddaadaadaadaaaaaTTIHOOOOHHHHK",
    "KOOOOHTMMpWuuHHHuuuuuuuuuuuapaaTTaTTaTTaTTTTTTTIHOOOOHHHHK",
    "KOOOOHTppWuuuuuuuuuuuuuuuuuuppMTTTTTTTTTTTTTTTTIHOOOOHHHHK",
    "KOOOOHMpuuuuuuuuuuuuuuuuuuuuppMTTTTTTTTTTTTOOTTIHOOOOHHHHK",
    "KOOOOHMMuuuuuuuuuuuuuuuuuupppMTTTTTTTTTTTTTTTTTIHOOOOHHHHK",
    "KOOOOHTMpuuuuuuuuuuuuuuuupppMTTTTTTTTTTTTTTTTTTIHOOOOHHHHK",
    "KOOOOHTMpuuuuuuuuuuuuuuupppMTTTTTTTOOTTTTOOTTTTIHOOOOHHHHK",
    "KOOOOHTMpuuuuuuuuuuuuupppMMTTTTTTTTTTTTTTTTTTTIIHOOOOHHHHK",
    "KOOOOHTTMpuuuuuuuuuuuupppTTTTTTTTTTTTTTTTTTIIIHHHOOOOHHHHK",
    "KOOOOHTTMpuuuuuuuuuupppMMTTTTTTTTTTTTTTTIIIHHHOOOJJJOHHHHK",
    "KOOOOHTTMpuuuuuuuuupppMTTTTTTTTTTTTTTIIIHHHOOOJJJJJJOHHHHK",
    "KOOOOHTTTMpuuuuuuupppMTTTTTTTTTTTTIIIHHHOOOJJJJJJJJJHHHHHK",
    "KOOOOHTTTMpuuuuupppMMTTTTOOTTTTIIIHHHOOOJJJJJJJJJTTHHHHHHK",
    "KOOOOHTTTMMuuuuupppTTTTTTTTTIIIHHHOOOJJJJJJJJJTTTTTTTHHHK.",
    "KOOOOHTTTTMpuupppMMTTTTTTIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK..",
    "KOOOOHTTTTMpupppMTTTTTIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK.....",
    "KOOOOHTTTTMppppMTTTIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK........",
    "KOOOOHTTTTTMpMMTIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK...........",
    "KOOOOHTTTTTMpIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK..............",
    "KOOOOHTTTTIIMHHHOOOJJJJJJJJJTTTTTTTTTTKKK.................",
    "KOOOOHTIIIHHHOOOJJJJJJJJJTTTTTTTTTTKKK....................",
    "KOOOOHTHHHOOOJJJJJJJJJTTTTTTTTTTKKK.......................",
    "KOOOOHHOOOJJJJJJJJJTTTTTTTTTTKKK..........................",
    "KOOOOOOJJJJJJJJJTTTTTTTTTTKKK.............................",
    "KOOOJJJJJJJJJTTTTTTTTTTKKK................................",
    "KOJJJJJJJJTTTTTTTTTTKKK...................................",
    "KOJJJJJTTTTTTTTTTKKK......................................",
    "KOJJTTTTTTTTTTKKK.........................................",
    "KOTTTTTTTTTKKK............................................",
    ".KTTTTTTKKK...............................................",
    "..KKTTKK..................................................",
    "....KK...................................................."
  ] };
  const memo = { x: 15, y: -3, rows: [
    ".....................HHH.",
    "..................HHHWWOH",
    "...............HHHWWWFFOH",
    "............HHHWWWFFFFFOH",
    ".........HHHWWWFFFFFFFFOH",
    "......HHHWWWFFFFFFFFFFFOH",
    "...HHHWWWFFFFFFFFFFFFFFOH",
    ".HHWWWFFFFFFFFFFFFFFFFFOH",
    "HWWFFFFFFFFFFFFFFFFFFFFOH",
    "HFFFFFFFFFFFFFFFFFFFFFFOH",
    "HFFFFFFFFFFFFFFFFFFFFYYOH",
    "HFFFFFFFFFFFFFFFFFYYYYYOH",
    "HFFFFFFFFFFFFFFYYYYYYYYOH",
    "HFFFFFFFFFFFYYYYYYYYYYYOH",
    "HFFFFFFFFYYYYYYYYYYYYYYOH",
    "HFFFFFYYYYYYYYYYYYYYYYYOH",
    "HFFYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYYYOH",
    "HYYYYYYYYYYYYYYYYYYYYOOOH",
    "HYYYYYYYYYYYYYYYYYOOOHHH.",
    "HYYYYYYYYYYYYYYOOOHHH....",
    "HYYYYYYYYYYYOOOHHH.......",
    "HYYYYYYYYOOOHHH..........",
    "HYYYYYOOOHHH.............",
    "HYYOOOHHH................",
    "HOOHHH...................",
    ".HH......................"
  ] };
  const curl = { x: 29, y: 11, rows: [
    ".........H",
    "........II",
    "......IWWO",
    "...WWWWIOO",
    ".WWIIIIIOO",
    ".WIIIIIOOO",
    ".WIIIIOOOO",
    ".WIIIOOOOO",
    ".WIIOOOOOO",
    "IWIOOOOOOO",
    "IWIOOOOOHH",
    "IWOOHHHH..",
    "IHHHH.....",
    "HH........"
  ] };
  const pin = { x: 25, y: -5, rows: [
    "......KKK.....",
    "....KKRRRKK...",
    "...KPPPPPRRK..",
    "..KPWWWPPRREK.",
    ".KPPWWWPPRRREK",
    ".KPPPPPPPRRREK",
    ".KPPPPPPRRREEK",
    ".KRPPPPRRRREEK",
    ".KRRRRRRRREEMK",
    ".KRRRRRRREEEMK",
    ".KERRRREEEEMMK",
    "..KEEEEEEMMMK.",
    ".KSSMMMMMMMK..",
    "KSSSKKMMMKK...",
    ".KSK..KKK.....",
    "..K..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 27, 1, 1);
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
    const k=(t+25)%48;
    paint(board);
    if(k>=4){
      const enter=Math.max(0,(13-k)/9,(k-43)/5);
      turn(memo,27,8,-.19*enter*180/Math.PI,-Math.round(6*enter),-Math.round(13*enter));
      if(k>=26&&k<40)paint(curl);
    }
    if(k>=14&&k<43){
      const drop=Math.max(0,19-k,k-39);
      paint(pin,drop,-2*drop);
      if(k===20||k===21)star(27,8,2,"W");
    }
    return canvas;
  };
})();
return pushpinboard_iso;
}
]);
