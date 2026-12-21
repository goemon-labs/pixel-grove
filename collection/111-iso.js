window.pixelBatch("111-iso",[
function(){
const astronaut_iso = (() => {
  // 月面の飛行士　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", X: "#3bd7bf",
    T: "#ea9647", F: "#fff2ce"
  };
  const suit = { x: -1, y: 16, rows: [
    "...........KK.............................................",
    ".........KKCCKK...........................................",
    ".......KKCCCCCCKK.........................................",
    ".....KKCCCCCCCCCCKK.......................................",
    "...KKCCCCCCCCCCCCCCKK.....................................",
    ".KKCCCCCCCCCCCCCCCCCCKK...................................",
    "KWCCCCCCCCCCCCCCCCCCCCCKKKKKKKKK..........................",
    "KSWWCCCCCCCCCCCCCCCKKKKCCCCCCCCCKKKK......................",
    "KSSSWWCCCCCCCCCCKKKCCCCCCCCCCCCCCCCCKKK...................",
    "KSSSSSWWCCCCCCCKCCCCCCCCCCCCCCCCCCCCCCCK..................",
    "KEESSSSSWWCCCCKCCCCCCCCCCCCCCCCCCCCCCCCCK.................",
    "KREEESSSSSWWCKKKKKKCCCCCCCCCCCCCCCCCCCCCCK................",
    "KERREEESSSSSKKCCCSSKKCCCCCCCCCCCCCCCCCCCCK................",
    "KEEERREEESSKBCWWWCSSBKCCCCCCCCCCCCCSCCCCCK................",
    "KEEEEERREEEKCWWWWWCSSKCCCCCCCCCCCSSaSCCKKKKKK.............",
    "KSSEEEEERRKACWWWWWCASBKCCCCCCCCSSaaaSCKSCCSSSKKK..........",
    "KSSSSEEEEEKCWWWWWWCASBKCCCCCCSSaaccaSKCWWWWCCSSSKKKK......",
    "KSSSSSSEEKACWWWWWWCASBKCCCCSSaaccbbaKAWWWWWWWWCCCSSSKK....",
    "KSSSSBSSSKACWWWWWCAASBKCCSSaaccbbRbaKCWWWWWWWWWWWWCSSSK...",
    "KSSSSSBBKKCWWWWWWCASSBKCSaaccbbRRRbKBAWWWWWWWWWWWWWWCSSK..",
    "KSSSSBSKERREWWWWWCASBBKSaccbbYbRRbbKBACWWWWWWWWWWWWWWASSK.",
    "KSSSSSBKEEERRREWCAASBKCSabbYYYbbbXbKBAAACWWWWWWWWWWWWCSSK.",
    "KSSSSSSKEEEEEERRRESSBKCSabYYYbbXXbbaKBAAAACCWWWWWWWWWASSBK",
    "KSSSSSSKACEEEEEEERREBKCSabYbbXXbbaaaKBBSAAAAACCCWWWWCASSBK",
    "KSSSSSSKCWWWWWCCEEEEKCCSabbXXbbaaaaSWKBBBSSAAAAAACCAAASSBK",
    "KSSSSSKACWWWWWCCAEEEKCCSabXbbaaaaSSWWWKKBBBBSSSAAAAAASSBK.",
    "KSSSSSKACWWWWWWCCABKAAASabbaaaaSSWWWWWWBKKBBBBBBSSSSSSBBK.",
    "KBSSSSKACWWWWWCCAABKAAASaaaaaSSWWWWWWWWKCKKKKBBBBBBBBBBK..",
    "KBBBSSKACWWWWCCCAASKAAASaaaSSWWWWWWWWBKCCCCK.KKKKBBBBKK...",
    ".KBBBBKBCCCCCCCAASBKSSASaSSWWWWWWBBBBKWEECCAK....KKKK.....",
    "..KKBBKBACCCCCAAASBKKBSSSSWWWBBBBBBBEEECCCCAK.............",
    "....KKBKAACCAAAASBBKEKKKBBBBBBBBBKEECCCCCCAAK.............",
    "......KKBAAAAASSBBKRRRRREEKKKKKKEECCCCCCCAASK.............",
    "........KKSSSSSBBKRREWWEECCKKACCCCCCCCCCAASSK.............",
    "..........KBBBBBKREWWWWWWCCCCKCCAACCCAAASSSBK.............",
    "...........KKKKKEEWWWWWWWCCCCAKCCCSASSSSSCBBK.............",
    "..............KBECWWWWWWCCCCCAKCCCCCCCCAABBK..............",
    "..............KBCCCCCCCCCCCCAAKAAACCCCCBBBBK..............",
    "..............KCCCCCCCCCCCCAASKAAAAAAAABBBK...............",
    "..............KACCCCCCCCCCAASSKKKKAAAAAKKK................",
    "..............KBCCAACCCAAASSSBK...KKKKK...................",
    "..............KBCCCCSASSSSSCBBK...........................",
    "...............KACCCCCCCCAABBK............................",
    "...............KAAAACCCCCBBBBK............................",
    "................KAAAAAAAABBBK.............................",
    ".................KKKAAAAAKKK..............................",
    "....................KKKKK................................."
  ] };
  const helmet = { x: 4, y: -1, rows: [
    "...............KKKKKKKKKKK..................",
    "............KKKWWWWWWWWWWCKKK...............",
    "..........KKWWWWWWWWWWWWWWWWCKK.............",
    "........KKWWWWWWWWWWWWWWWKKKKKKKK...........",
    ".......KWWWWWWWWWWWWWWKKKBBBBBBBBKKK........",
    "......KWWWWWWWWWWWCCKKBBBaaaaaaaaaaBK.......",
    ".....KWWWWWWCCCCCCWKBBaaaaGYYYYYYYGaaKK.....",
    "....KWWWWWWCWWWWWKKBBaaOYYYYYYYYYYYYGaBK....",
    "...KWWWWWCCWWWWWKBBaaHYYYFFFFFYYYYYYYGaBK...",
    "...KWWWWCWWWWWWKBBaaOYYFWWWWWFYYWWWYYGGaK...",
    "..KWWWWCWWWWWWKBBaaOYYFWFFFFFFYYWWWYYYGOaK..",
    ".KWWWWWWWWWWWWKBBaOYFWWFFFFFFFYYYYYYYYGGHaK.",
    ".KWWWWWWWWWWWKBBaHYYWFFFFFFFFYYYYYYYYYGGOaK.",
    ".KWWWWWWWWWWWKBaaOYWFFFFFFFFFYYYYYYYYGGGOaK.",
    ".KWWWBBBBBWWKBBaHYYFFFFFFFFYYYYYYYYYYGGGOHaK",
    "KCWWBWWCCCBWKBBaOYYFFFFFFFYYYYYYYYYYGGGGOHaK",
    "KCWBWWWWCCCBKBaaOYYFFFFFYYYYYYYYYYYGGGGGOHaK",
    "KCBWWWWWWCCABBaHOGYYYYYYYYYYYYYYYYGGGGGOOHaK",
    "KBCWWWWWWCCASBaHOGYYYYYYYYYYYYYYYGGGGGGOHaaK",
    "KBWWWWWWCCCASBaHOGGYYYYYYYYYYYYGGGGGGGOOHaK.",
    ".BWWWWWWCCCASBaHOOGGGYYYYYYYGGGGGGGGGTOHHaK.",
    "BCCERRRREEAASBBaHOGGGGGGGGGGGGGGGGGGTOOHaaK.",
    "BCCERRRREEAASBBaHOOGGGGGGGGGGGGGGGTTOOHHaK..",
    "BACEEEEEEEASSBBaHHOOGGGGGGGGGGGGTTOOOHHaK...",
    ".BCCCCCCAAASBBBBaHHOOOGGGGGGGTTTOOOHHHaaK...",
    ".BAACAAAAASSBBKBBaHHOOOOOOOTTOOOOOHHHaaK....",
    ".BSAAAAAASSBBBKBBBaHHHHOOOOOOOOHHHHHaaK.....",
    "..BSAASSSSBBBAAKBBBaaHHHHHHHHHHHHHaaKK......",
    "...BSSSSBBBBAAAAKKBBaaaHHHHHHHHaaaaK........",
    "....BBBBBBBAAAAAAAKBBBaaaaaaaaaaBKK.........",
    ".....BBBBBAAAAAAAAAKKKBBBBBBBBKKKK..........",
    "........KKSSSSSSSSSSSSKKKKKKKKBKK...........",
    "..........KKBBSSSSSBBBBBBBBBBKK.............",
    "............KKKBBBBBBBBBBBKKK...............",
    "...............KKKKKKKKKKK.................."
  ] };
  const hand = { x: 37, y: 17, rows: [
    "..........KKK.......",
    ".........KAAAK......",
    "......KKKSCAASKKK...",
    ".....KAAASCAASAAAK..",
    "..KKKSCAASCAASCAASK.",
    ".KWCCSCAASCCCSCAASK.",
    "KWWWCCCWWWWWWCCCASK.",
    "KAWWWCCWWWWWWCCCCSK.",
    "KAAWWWCAWWWWWCCCCAK.",
    ".KAWWWCCWWWWCCCCCASK",
    "..KAWWWCCWWCCCCCCAAK",
    "..KAAWWWCACCCCCCCASK",
    "...KAAWCCACCCCCCAASK",
    "...KCAAAAACCCCCAASSK",
    "....KERRRECCCAAASSK.",
    "....KEEEERRRRESSSK..",
    "....KEEEEEEEERRREK..",
    "....KCAAEEEEEEEEEK..",
    "....KCAAAAAAEEEEEK..",
    "....KCCCCCCCCASSK...",
    "....KCCCCCCAAASBK...",
    "....KAAAAAAAASBBK...",
    ".....KSAAAASSBBK....",
    "......KSSSSBBBK.....",
    ".......KKBBBKK......",
    ".........KKK........"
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
    const bob = Math.round(2*Math.sin(t*Math.PI/24));
    paint(suit,0,bob);
    paint(helmet,0,bob);
    const wave = 0.31*Math.sin(t*Math.PI/6)*Math.max(0,Math.sin(t*Math.PI/24));
    turn(hand,47,36,(0.15+wave)*180/Math.PI,5,bob,true);
    return canvas;
  };
})();
return astronaut_iso;
},
function(){
const cyclone_iso = (() => {
  // つむじ風の精　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", G: "#ffbf2f", Y: "#fff28a",
    V: "#154336", U: "#31a760", L: "#adec55"
  };
  const vortex = { x: -1, y: -2, rows: [
    "..........................KKKKKKKKKKK..................",
    "....................KKKKKKAAAAAAAAAAAKKKKKKK...........",
    "................KKKKAAAAAAAABCCCCCCCAAAAAAASKKK........",
    "............KKKKAAAABCCCCCCCCBBBBBBBBBBBBBAAAASKKK.....",
    "..........KKAAAABBCCCBBBBBBSSSSSSSSSSSSSSSBBBAAASSK....",
    "........KKAAABBBCCBBBBSSSSSSSSSSSSSSSSSSSSSSSSAAASSK...",
    "......KKAAABBCCCBBSSSSSSSDDAAAAADDDDDDSSSSSSSSSAAASSK..",
    ".....KAAABBCCBBSSSSSSDAAAAADDDDDAAAADDDDDSSSSSSSAAASSK.",
    "....KAABBCCBBSSSSSDDDADDDDDKKKKKKKKKAADDDDSSSSSSSAASSSK",
    "...KAABBCBBBSSSSSDDDADDDKKKKKKKKKKKKKKDDDDSSSSSSSAASSSK",
    "..KAAACCBBBSSSSDDDDADDKKKKKKKKKKKKKKKDDDDDSSSSSSAAASSSK",
    ".KAAACBBBBSSSSSDDDADDKKKKKKKKKKKKKKDDDDDSSSSSSSAAAASSBK",
    ".KAAABBBBBSSSSSDDADDDDKKKKKKKKKKDDDDDDDSSSSSSSAAAASSSBK",
    ".KAAABBBBBBSSSSSDDDDDDDDDDDDDDDDDDDDSSSSSSSSAAAAASSSBK.",
    "KSAAAABBBBBBSSSSSSSDDDDDDDDDDDDDSSSSSSSSSBAAAAAASSSBBK.",
    "KSAAAAABBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBBBAAAAAAASSSBBBK.",
    "KSSAAAAABBBBBBBBBSSSSSSSSSSSSSSSBBBBBCCAAAAAASSSSBBBBK.",
    "KBSSAAAAAACCBBBBBBBBBBBBBBBBBBBBBCCCCAAAAAASSSSBBBKKBK.",
    "KBBSSAAAAAAACCCAAABBBBBBBAAAACCCCAAAAAAAASSSSBBBBKKKK..",
    ".KBBSSSAAAAAAAACCCCCCCCCCCCCCAAAAAAAASSSSSSBBBBKKKKKK..",
    ".KBBBSSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBBBBYYKKKKKK..",
    "..KBBBBBSSSSSSSSAAAAAAAAAAASSSSSSSSSSSBBBBBYYYGKKKKKK..",
    "...KKBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSBBBBBKKYYYYGKKKKKK..",
    ".....KKBBBBBBBBBBBBSSSSSSSSSSBBBBBBBBKKKKYYYYGKKKKKKK..",
    ".......KKKBBBBBBBBBBBBBBBBBBBBBBBKKKKKKYYYYYYGKKKKKKK..",
    "........KKKKKKKBBBBBBBBBBBKKKKKKKKKKKKYYYYYYGGKKKKKK...",
    "........KKKKKKKKKKKKYYYYYYYKKKKKKKKKKYYYYYGGGGKKKKKK...",
    "........KKKKKKKKKKKKGYYYYYYYYYKKKKKKKGYYYGGGGKKSKKBK...",
    "........KKKKKKKKKKKKKGYYYYYYYYYGKKKKKKYGGGGKKKKSBKK....",
    "........KKKKKKKKKKKKKKGYYYYYYYYGKKKKKKGGGKKKKKSBBBK....",
    "........KKKKKKKSSKKKKKKGGGGGGGGGKKKKKKGKKKKKASBBBBK....",
    "........KKKKBSSSSKKKKKKGGGGGGGGGKKKKKKKKKKSSBBBBBK.....",
    ".........KKSSSSSACKKKKKKGGGGGGGGKKKKKKKKSSBBBBKBBK.....",
    "........KBSSSSSAAAKKKKKKKKKKKKKKKKKKKSSBBBBBBBBBK......",
    ".......KBSSSSSAAAAAAAAAKKKKKKKKASSSBBBBBBBBBBBBK.......",
    ".......KBSSSSSSAAAAAAAAAAASSSSSBBBBBBBBBSBBBBBK........",
    ".......KBBBSSSSSSSSSSSSSBBBBBBBBBBBBBASBBBBBBBK........",
    "........KBBBBBBBBBBBBBBBBBBBBBBBBAASSBBBBBBBBK.........",
    ".........KKBBBBBBBBBBBBBBBBAAAASSBBBBBBSBBBBK..........",
    ".........KBSSSSAAAAAAAAAAASSSBBBBBBBBSSBBBBK...........",
    ".........KBBBSSSSSSSSSSBBBBBBBBBBBAAAASBBBBK...........",
    "..........KBBBBBBBBBBBBBBBBBBCCCAAAAAABBBBK............",
    "...........KKBBBBBBBBBBCCCCAAAAAAAAABBBBBK.............",
    ".............KKKSSSAAAAAAAAAAAAAAABBBBBBK..............",
    "..............KBSSSAAAAAAAAAAASBBBBBBBBK...............",
    "..............KBBSSSSSSSSSSBBBBBBBSBBBK................",
    "..............KBBBBBBBBBBBBBBBBSSSBBKK.................",
    "...............KKBBBBBBBBBBCCCAAAABK...................",
    ".................KKKKSSSCCAAAAAAABK....................",
    "...................KBSSAAAAAAAABBK.....................",
    "...................KBBSSSSSSBBBBK......................",
    "...................KBBBBBBBBBBBK.......................",
    "....................KKBBBBBBBBBK.......................",
    "......................KKSCCCAAK........................",
    "......................KSSAAAAAK........................",
    ".....................KBSSAAABK.........................",
    ".....................KBBBBBBK..........................",
    "......................KBBBBK...........................",
    ".....................KBBBBK............................",
    ".....................KBBBK.............................",
    "......................KKK.............................."
  ] };
  const leaf = { x: -6, y: -4, rows: [
    ".KKKKKK.......",
    "KVVVVUUKK.....",
    "KVLLUUUUVKK...",
    ".KVULLUUUUVK..",
    ".KVVVULLUUUK..",
    ".KVVVVVULLUVK.",
    "..KVVVVVVUUUK.",
    "...KKVVVVVVUVK",
    ".....KKKKVVVVK",
    ".........KKKK."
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
  function each(part, plot) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") plot(part.x + i, part.y + j, row[i], i, j);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const phase = t*Math.PI/18;
    const bob = Math.round(Math.sin(phase));
    const x = 27+Math.round(25*Math.cos(phase));
    const y = 26-Math.round(14*Math.sin(phase*2));
    if (Math.sin(phase)<0) paint(leaf,x,y);
    each(vortex,(u,v,c)=>{
      const sway = Math.round(Math.max(0,v-16)/6*Math.sin(phase*2-v/9));
      dot(u+sway,v+bob,c);
    });
    if (Math.sin(phase)>=0) paint(leaf,x,y);
    return canvas;
  };
})();
return cyclone_iso;
},
function(){
const squirrel_iso = (() => {
  // くるみリス　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const tail = { x: -1, y: 4, rows: [
    "................KKK....................",
    ".............KKKHHHKK..................",
    "..........KKKHHHHJJJHKKK...............",
    "........KKHHHJJJJJJJJJHHKK.............",
    ".......KHHJJJJJJJJJJJJJJHHK............",
    "......KHHJJJJJJJJTTTTJJJJJHK...........",
    "......KHJJJJTTIIIIIITTJJJJJK...........",
    ".....KHJJJJTIITTTTTTTTTJJJJHK..........",
    "....KHHJJJTITTTTTTTTTTTTJJJJK..........",
    "...KHHJJJTITTTTTTTTTTTTTTJJJHK.........",
    "...KHJJJIITTTTHHHHHHHTTTJJJJHK.........",
    "..KHJJJITTTTTHHHHHHHHHTTJJJJJHK........",
    ".KHJJJTITTTTHHHHHHHHHHTJJJJJJHK........",
    ".KHJJTITTTTHHHHHHHHHHHHJJJJJHK.........",
    ".KHJJTITTTHHHHHHHHHHHHHJJJJJHK.........",
    ".KHJJITTTHHHHHHHHJJHHHHHJJJHHK.........",
    ".KHJJITTHHHHHHHJJJJJHHHJJJHHK..........",
    ".KHJITTTHHHHHHJJJJJJHHHJJHHHK..........",
    "KHJJJTTTHHHHHHHJJJJJJHJJJHHK...........",
    "KHJJTTTTHHHHHHHHJJJJJJJJHHK............",
    "KHJJTTTTHHHHHHHHHHHHHHHHHK.............",
    "KHJJTTTHHHHHHHHKHHHHHHHKK..............",
    "KHJJTTTHHHHJHHHKKKKKHHK................",
    "KHJJTTTHHHHHHHHK....KK.................",
    "KHHJJTTHHHHHHHK........................",
    ".KHJJTTHHHHHHHK........................",
    ".KHHJJTHHHGJHHK........................",
    ".KHHJJTTHHGGHHHK.......................",
    "..KHJJJTHHHGJHHHK......................",
    "..KHHJJTHHJGGJHHHK.....................",
    "...KHJJJHHJJGJHHHK.......KKKKKK........",
    "...KHJJJJHJJGGJHHHKKKKKKKHHHHHHK.......",
    "...KHHJJJHJJJGJHHHHHHHHHHHHHHHHHK......",
    "....KHJJJHJJJGGJJJHHHHHHHHHHHHHHK......",
    "....KHHOJJJJJJGGGJJJJJJJHHHHHHHHHK.....",
    "....KHHJOJJJJJGGGGGJJJJJJJJJHHHHHHK....",
    ".....KHHJOJJJJJGGGGGGJJJJGGGJHHHHHHK...",
    ".....KHHHJOJJJJGGGGGGGGGGGGGJJHHHHHK...",
    "......KHHHJOJJJJJGGGGGGGGGGJJJJHHHHHK..",
    ".......KHHJJOJJJJJJGGGGGGGGJJJJJHHHHHK.",
    "........KHHJJOOJJJJJJJGGGGJJJJJJJHHHHK.",
    ".........KHHJJJOOJJJJJJJGGJJJJJJJJHHHHK",
    "..........KHHJJJJOOOJJJJJJJJJJJJJHHHHK.",
    "...........KHHHJJJJJOOJJJJJJJJJHHHHKK..",
    "............KHHHHHJJJJJJJJJJJJHHHHK....",
    ".............KKHHHHHHJJJJJJJHHHHKK.....",
    "...............KKKHHHHHHJJHHHHKK.......",
    "..................KKKKHHHHHHHK.........",
    "......................KKKHHKK..........",
    ".........................KK............"
  ] };
  const body = { x: 18, y: -1, rows: [
    ".................................K...........",
    "................................KHK..........",
    "...............................KHHK..........",
    ".....KK.......................KHTHK..........",
    "....KHHKKK..................KKTTTHK..........",
    "....KHHHHHKKK..............KTTTTTHK..........",
    "....KHHTHHHHHKK...KKKKKKKKKTTTTTTHK..........",
    ".....KHTTHHHHHHKKKTTTTOOOOOTTTTTTHK..........",
    ".....KHTTTHHHHHTTTTTTTTTTOOOOOTTTHHK.........",
    ".....KHHTTTHHTTTTTTTTTOOOOOOOOOOTHHK.........",
    ".....KHHTTTTTTTTTTTOOOOOOOOOOOOOOOHK.........",
    "......KHTTTTTTTTTOGGGOOOOOOOOOOOOOOK.........",
    "......KHTTTTTTGGGGOOOOOOOOOOOOOOOOOOK........",
    "......KHTTTTTGOOOOOOOOOOOOOOOOOOOOOOOK.......",
    "......KTTTTTGTOOOOOOOOOOOOOOOOOOOOOOOJK......",
    "......KTTTTGTOOOOOOOOOOOOOOOOOOOOOKKOOK......",
    ".....KOTTTGTOOOOOOOOOOOOOOOOOOOOOKKWKOOK.....",
    ".....KOTTTTTOOOOOOOOOOOOOOOOOOOOOKKKKOOK.....",
    "....KOOTTTTTOOOOOOOOOKKKOOOOOOOOOKHHKOOHK....",
    "....KOOTTTTTOOOOOOOOKKWWKOOOFFFFFFKKOOOJK....",
    "....KOOOTTTTOOOOOOOOKKWWKFFFFFFFFFFFFFOHKKK..",
    "....KOOOTTTTOOOOIIIIKKKKKFFFFFFFFFFFFFKKKKKK.",
    "....KOOOOOTTOOIOOOOOKHHHKFFFFFFFFFFFFKKKKKKKK",
    "....KOOOOOOOOOOOOOOOOKKKFFFFFFFFFFFFFKKKKKKKK",
    "....KOOOOOOOOOOOOOOOOFFFFFFFFFFFFFFFFKKKKKKKK",
    ".....KOOOOIOOOOPPPPPPFFFFFFFFFFFFFFFFFKKKKKFK",
    ".....KOOOIIIOOOPPPPPPOFFFFFFFFFFFFFFFFHFFFFFK",
    "......KOOIIIIIOOOOOOOOFFFFFFFFFFFFFFFHFFFFFFK",
    "......KOOIIIIIIOOOOOOOFFFFFFFFFFFFFFHFFFFFFFK",
    ".......KJIIIIIIIIIOOOOFFFFFFFFFFFHHHFFFFFFFFK",
    "......KOKIIIIIIIIIIIFFFFFFFFFFHHWWIWHFFFFFFK.",
    ".....KOOTKIIIIIIIIIIFFFFFFFFFFFHWWIWHFFFFFFK.",
    "....KOOTTTKIIIIIIIIIIFFFFFFFFFFHWWIWHFFFFFK..",
    "....KOOTTTTKIIIIIIIIIIIFFFFFFFFHWWIWHFFFKK...",
    "...KOOOTTTTTKKIIIIIIIIIIIFFFFFFHHHHHHFKK.....",
    "...KOOOOTTTTTTKKIIIIIIIIIIIIFFFFFFFKKK.......",
    "...KOOOOTTTTTTTIKKKKIIIIIIIIIKKKKKKK.........",
    "..KOOOOOOOTTTTIIFFFFKKKKKKKKKFFFFFFHK........",
    "..KOOOOHHHHHHHHHFFFFFFFFFFFFFFFFFFFHK........",
    "..KOOHHOTTTTOOOJHHFFFFFFFFFFFFFFFFFHK........",
    "..KOHOTTTTTTTTOOJJHFFFFFFFFFFFFFFFFFK........",
    "..KHTTTTTTTTTOOOOJJHFFFFFFFFFFFFFFFFK........",
    "..HOTTTTTTTTTOOOOJJJHFFFFFFFFFFFFFFFK........",
    ".HOTTTTTTTTTTOOOOJJJJHFFFFFFFFFFFFFFK........",
    ".HOTTTTTTTTTTOOOOJJJJHFFFFFFFFFFFFFFK........",
    ".HOTTTTTTTTTOOOOOJJJJHFFFFFFFFFFFFFIK........",
    "HJOOTTTTTTOOOOOOJJJJJHHFFFFFFFFFFFFIK........",
    "HJOOOOOOOOOOOOOJJJJJJHHFFFFFFFFFFFFK.........",
    "HJOOOOOOOOOOOOJJJJJJHHHFFFFKKKKKKKKK.........",
    ".HJOOOOOOOOOOJJJJJJJHHFFKKKTTTTTTOOOKKK......",
    ".HJJOOOOOOJJJJJJJJJHHHFKOTTTTTTTTTOOOOJK.....",
    ".HJJJJJJJJJJJJJJJJHHHHKTTTTTTTTTTTTTOOJJK....",
    "..HJJJJJJJJJJJJJJHHHHKOTTTTTTTTTTOOOTTJJHK...",
    "...HJJJJJJJJJJJHHHHHKKKOTTTTTTTOOOOOOJJJHK...",
    "....HHJJJJJJJHHHHHHOOOJKOOOOOOOOOOOJJJJHHK...",
    ".....HHHHHHHHHHHHHTTOOJJKOOOOOOOJJJJJHHHK....",
    ".....KOHHHHHHHHHTOOOTTJJHKJJJJJJJJHHHHHK.....",
    ".....KOOTTTTTTTOOOOOOJJJHKKHHHHHHHHHKKK......",
    ".....KJOOOOOOOOOOOOJJJJHHK.KKKKKKKKK.........",
    "......KJOOOOOOOOJJJJJHHHK....................",
    ".......KHJJJJJJJJJHHHHHK.....................",
    "........KKKHHHHHHHHHKKK......................",
    "...........KKKKKKKKK........................."
  ] };
  const nut = { x: 26, y: 31, rows: [
    "...................KKKKKKK...........",
    ".................KKOOOOOOOKK.........",
    "................KOHTTTOHOOOOK........",
    "...............KOTTGTTTOHGOOOKKKK....",
    "............KKKKTTTTGTTOOHGOOJKTOK...",
    "........KKKKJJJJKKTTGHOOOOHGOJKTTOK..",
    ".....KKKJJTTTTTTJJKTTGOOOOHOGJJKTOJK.",
    "...KKJTTTTTTIIITOJHKOGOOOHOOOJJKTOOK.",
    "..KTTTTTIIIITTTTOJJKHGOOOHOOOJJKTOJHK",
    ".KOTTTTTTTTTTTTTOJJHKGOOOOHOJJJKOOJHK",
    ".KOTTTTTTTTTTTTTOJJHKHGOOOOHJJHKOJJHK",
    "KHOTTTTTTTTTTTJJJJHHKOHGOOOJHJHKOJHK.",
    "KHOTTTTTTTOOOOOOJJHKOOOOGOJJHHHKJHHK.",
    "KHOOOOOOOOOOOOJJHHHKOOOOHGJHJHKJHHK..",
    ".KHOOOOOOOJJJJHHHHKOOOJJHJJHHHKHHK...",
    ".KHHHJJJJJHHHHHHKKJJJJJJHJHHHKKKK....",
    "..KHHHHHHHHHHHKKKJJJJJJJHHHHK........",
    "...KKHHHHHKKKK...KKHHHHHHHKK.........",
    ".....KKKKK.........KKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 11, 1, 1);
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
    const phase = t*Math.PI/24;
    each(tail,(x,y,c)=>{
      const shift = Math.round((44-y)*Math.sin(phase-y/13)/12);
      dot(x+shift,y,c);
    });
    paint(body);
    const nibble = [0,1,2,4,3,2,4,3,2,4,2,1][t%24] || 0;
    paint(nut,0,-nibble);
    return canvas;
  };
})();
return squirrel_iso;
},
function(){
const backpack_iso = (() => {
  // 冒険のリュック　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 88;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    T: "#ea9647", d: "#64ceff", I: "#ffdf9e", J: "#aa5128",
    j: "#482333", Q: "#0b5263"
  };
  const bag = { x: -2, y: -4, rows: [
    "...........................KKKK...........................",
    ".........................KKTTHHKK.........................",
    ".......................KKTTTTTTHHKK.......................",
    ".............KKKKKKK.KKKKTTTTTTTTHHKK.....................",
    "............KJOOOJJJKKjjjKTJJTTTTTTHHKK...................",
    "..........KKTTITTTOJJjJJJjKJJJJTTTTTTHHK..................",
    ".........KHTIIIIITTjjJOJJjKHHHJJJTTTTTHHK.................",
    ".........KTIIIIIIIjJJOJJJjKKjjjHJJJTTTHHjK................",
    "........KOTIIIGIIjJOOJJJjJJJKKjjjHJTTTHHjK................",
    "........KOIIIIIGjJOJJJJjTTOJJJKKjjjJTTTHHK................",
    ".......KHOTIIIIIjOJJJjjIITTTOJJJKKjJTTTHHjK...............",
    ".......KOOTIIIIjJOJJjIIIIIITTTOJJJKKTTTHHjK...............",
    ".......KHOTTIIIjOJJJjGGIIIIIITTTOJJJKKTHHKKK..............",
    ".......KHOOTTIjJOJJjIIIGGIIIIIITTTOJJJKKKjjjK.............",
    ".......KHOOOTTjOJJJjIIIIIGGIIIIIITTTOJJJjJJJjK............",
    "......VVKHOOOTjOJJjIIIIIIIIGGIIIIIITTTjjJOJJjK............",
    ".....KVVKHHOOOjOJJjIIIIIIIIIIGGIIIIIIjJJOJJJjK............",
    ".....KUUVKHHOOjOJJjTTIIIIIIIIIIGGIIIjJOOJJJjJJKK..........",
    ".....KUUUKHHHOjOJJjTTTTIIIIIIIIIIGGjJOJJJJjTOJJJKKK.......",
    ".....KUUUUKHHHjOJJjOTTTTTIIIIIIIIIIjOJJJjjITTTOJHGHKK.....",
    ".....KUUUUUKKHjOJJjOOOTTTTTIIIIIIIjJOJJjIIIIITGGGGGGGK....",
    ".....KUUUUUUUKjOJJjOOOOOTTTTTIIIIIjOJJJjGIIIHGGGGGGGGGK...",
    ".....KUUUUUUUKjJJJjHJOOOOOTTTTTIIjJOJJjIIGGHGGGJJJJJGGHK..",
    ".....KUUUUUUUKjJJJjHHHJOOOOOTTTTTjOJJJjIIIHGGGJJJIJJJGGHK.",
    ".....KVUUUUUjJKjjjKKKHHHJOOOOOTTTjOJJjIIIIHGGJJIIIIIJGGHK.",
    ".....KNUUUULjJJKKKUUUKKHHHJOOOOOTjOJJjIIIHGGJJIIIIIIJJGHKK",
    ".....KVNUUUUjJJJjUUUUUUKKHHHJOOOOjOJJjTIIHGGJIIIJJJIIJGHHK",
    ".....KVUUUUUjJJJjUUUUUUUUKKHHHJOOjOJJjTTTHGJJIIIJIJIIJGHHK",
    ".....KVUNUUYjJJJjLUUUUUUUUUKKHHHJjOJJjTTTHGJJIIJIIIJJJGHHK",
    "...KKOVUUNUGYYJJjULLUUUUUUUUUKKHHjOJJjOOHHGJIIIJIIIJJJGHHK",
    ".KKOOOVUUUUGGGYYjUUULLUUUUUUUUUKKjOJJjOOHHGJIIIIIIJIJGHHHK",
    "KTTOOOVVUUNGHHIGGGUUUULLUUUUUUUUKjJJJjJOOHGJJIIIIIJJJGHHKK",
    "KHHTTOOVVUUGHHHHGGUUUUUULLUUUUUUKjJJJjHHJHHGJIIIIJJJGHHHKK",
    "KHHHHTTOVVUHGGHHHGUUUUUUUULLUUUjUKjjjKKHHHHGJJJIJJJGHHHKNK",
    "KHHHHHHTVVVUHHGGHGUUUUUUUUUULLUjJJKKKUUKKHHHGJJJJJGHHHHKNK",
    "KHHHHHHHHVVVjJHHGGUUUUUUUUUUUULjJJJjUUUUVKKHHHHGHHHHHKKNNK",
    "KHOOHHHHHHVVjJJJHHNNUUUUUUUUUUUjJJJjUUUUVVVKHHHHHHHKKNNNNK",
    "KHHHOOHHHHVVjJJJjUUUNNUUUUUUUUUjJJJjUUUUVVVNKKHHHKKNNNNNNK",
    "KHHHHHHOHHOVjjJJjVUUUUNNUUUUUUYYJJJjUUUUVVVNNNKKKNNNNNNNNK",
    "KHOHYGGHOOVVUUjjjVVVUUUUNNUUUUGGYYJjUUUUVVVNNNNNNNNNNNNNNK",
    "KHHOGGGHHHVVUUUUjUVVVVUUUUNNUUGHGIYGUUUUVVVNNNNNNNNNNNNNNK",
    "KHHHHHHHHHVVUUUUUUUUVVVVUUUUNNGHHHGGGUUUVVVNNNNNNNNNNNNNNK",
    "KHHHHHHOOHVVUUUUUUUUUUjJVVUUUUGGHHHHGUUUVVVNNNNNNNNNNNNNNK",
    "KHHHHHHHHOVVVVUUUUUUUUjJJJVVUUHHGGHHGUUNVVVNNNNNNNNNNNNNNK",
    "KHHHHHHHHHVVNNUUUUUUUUjJJJjVVVUjHHGGGUNUVVVNNNNNNNNNNNNNNK",
    "KHHHHHHHHHVVNNVVUUUUUUjJJJjUVVVjJJHHGNNVVVVNNNNNNNNNNNNNNK",
    "KHHHHHHHHHVVNNNNNNUUUYjJJJjUUUVjJJJjHUUVVVVNNNNNNNNNNNNNNK",
    "KjjHHHHHHHVVNNNNVVNNUGYYJJjUUUUjJJJjUVVVVVVNNNNNNNNNNNNNNK",
    "KjjjjHHHHHVVNNNNNNVVNGGGYYjUUUUUjjJjVVVUUVVNNNNNNNNNNNNNNK",
    ".KKjjjjHHHOVNNNNNNNNVGHHIGGGUUUUUUjjVVVUUVVNNNNNNNNNNNNNNK",
    "...KKjjjjHOJVVNNNNNNNGHHHHGGUUUUUUUUVVUUUVVNNNNNNNNNNNNNNK",
    ".....KKjjjjjVVVVNNNNNHGGHHHGUUUUUUUUVVUUUVVNNNNNNNNNNNNNNK",
    ".......KKjjjKVVVVVNNNNHHGGHGNNUUUUUUVVVUUVVNNNNNNNNNNNNNNK",
    ".........KKK.KVVVVVVNNjJHHGGVVNNUUUUVVVUUVVNNNNNNNNNNNNNNK",
    "...............KVVVVVVjJJJHHNNVVNNUUVVVUUVVNNNNNNNNNNNNNNK",
    ".................KVVVVjJJJjNNNNNVVVVVVVUUVVNNNNNNNNNNNNNNK",
    "...................KVVjjJJjNNNNNNNNNVVVUUVVNNNNNNNNNNNNVVK",
    ".....................KVVjjjVNNNNNNNNVVVUUVVNNNNNNNNNNVVVVK",
    ".......................KVVjVVVNNNNNNVVVUUVVNNNNNNNNVVVVVVK",
    "..........................VVVVVVNNNNVVVUUVVNNNNNNVVVVVVVK.",
    "............................VVVVVVNNVVVUUVVNNNNVVVVVVVKK..",
    "..............................VVVVVVVVVUUVVNNVVVVVVVKK....",
    "................................VVVVVVVUUVVVVVVVVVKK......",
    "..................................VVVVVVVVVVVVVVKK........",
    "....................................KKKVVVVVVVKK..........",
    ".......................................KKVVVKK............",
    ".........................................KKK.............."
  ] };
  const flask = { x: 42, y: 28, rows: [
    "........KKK........",
    "......KKTTTKK......",
    ".....KOOOOOOOK.....",
    "....KOOOOOOOOOK....",
    "....KOddXXXddHK....",
    "...KdXXXXXXXXXdK...",
    "...KXXXXXXXXXXXK...",
    "...KXXXXXXXXXXXK...",
    "...KXddddXXXXXZK...",
    "...KddddddXXXXZK...",
    "..KXdWWWddXXXXZZK..",
    ".KXXdWWWddXXXXZZQK.",
    ".KXddWWWdXXXXXZZZK.",
    ".KXXddddXXXXXXZZZK.",
    ".KXXXddXXXXXXXHJJHK",
    "KHJJHXXGGGGGHJJHHHK",
    "KHHHJJJGHHHGJHHHHHK",
    "KHHHHHHGHHHGHHHHQQK",
    ".KXHHHHGGGGGHHZQQK.",
    ".KZXXXXOOOOOZZZQQK.",
    ".KZZXXXXZZZZZZQQQK.",
    ".KZZZZZZZZZZZQQQQK.",
    "..KZZZZZZZZZQQQQK..",
    "...KZZZZZZZQQQQK...",
    "...KQQZZQQQQQQQK...",
    "....KKQQQQQQQKK....",
    "......KKQQQKK......",
    "........KKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 14, 1, 1);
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
    const t = frame % 32;
    const step = t*Math.PI/16;
    const dy = Math.round(1.5*Math.cos(step*2));
    const dx = Math.round(1.5*Math.sin(step));
    paint(bag,dx,dy);
    turn(flask,51,34,0.22*Math.sin(step-0.5)*180/Math.PI,dx+1,dy+2,true);
    return canvas;
  };
})();
return backpack_iso;
},
function(){
const pudding_iso = (() => {
  // 喫茶店のプリン　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 79;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", w: "#ce9154", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const plate = { x: -31, y: 24, rows: [
    ".....................KKKKKKKKKKKKKKKKKKKKK.....................",
    "................KKKKKWWWWWWWWWWWWWWWWWWWWWKKKKK................",
    "............KKKKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWKKKK............",
    "..........KKWWWWWWWWWSSSSSSSSSSSSSSSSSSSSSWWWWWWWWWKK..........",
    "........KKWWWWWWWSSSSSSCCCCCCCCCCCCCCCCCSSSSSSWWWWWWWKK........",
    "......KKWWWWWSSSSSCCCCCHHHHHHHHHHHHHHHHHCCCCCSSSSSWWWWWKK......",
    "....KKWWWWWSSSCCCCHHHHHOOOOOOOOOOOOOOOOOHHHHHCCCCSSSWWWWWKK....",
    "...KWWWWWSSSCCCHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHCCCSSSWWWWWK...",
    "..KWWWWWSSCCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCCSSWWWWWK..",
    ".KWWWWWSCCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCCSWWWWWK.",
    ".KWWWWSCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCSWWWWK.",
    "KWWWWSCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCSWWWWK",
    "KWWWWCCCHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHCCCWWWWK",
    "KCWWWCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCWWWCK",
    "KCWWWCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCWWWCK",
    "KCCWWCCHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCWWCCK",
    "KACWWCCCHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHCCCWWCBK",
    "KACCWWCCIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCWWCCBK",
    "KSACCWWCCHIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCWWCCBBK",
    "KSAACCWWCCCHIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCCWWCCBBBK",
    ".KSAACWWWWCCCHHOIIIIOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHCCCWWWCSBBBK.",
    ".KSSACCWWWWWCCCHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHCCCWWWCSSSBBBK.",
    "..KSSSCCCWWWWWCCCCHHHHHOOOOOOOOOOOOOOOOOHHHHHCCCCWWWCSSSSBBBK..",
    "...KSSAACCCWWCWWWWCCCCCHHHHHHHHHHHHHHHHHCCCCCWWWWCCSSSSBBBBK...",
    "....KKAAACCCCWWWWCWWWWWCCCCCCCCCCCCCCCCCWWWWWCCAAAASSBBBBKK....",
    "......KKAAACCCCCCWWWWWWCCWWWWWWWWWWWWWCCCCAAAAAAAAABBBBKK......",
    "........KKAAACCCCCCCCCCWWWWCCCCCCCCCCCCCCAAAAAASSSBBBKK........",
    "..........KKAAAACCCCACCCCCCCCCCCCCCCCCCCCASSSSSSSSBKK..........",
    "............KKKKAAAACCCCCCAAAAAAAAAACCCCCCSSSSSKKKK............",
    "................KKKKKAAAAACCCCCCCCCCAAAASSKKKKK................",
    ".....................KKKKKKKKKKKKKKKKKKKKK....................."
  ] };
  const custard = { x: -22, y: -6, rows: [
    ".........................H...................",
    "........................HwH..................",
    ".......................HwWwH.................",
    ".....................HHwWWwH.................",
    "...................HHwwwWWwH.................",
    "..................HwwWWWWWwH.................",
    ".................HwWWWWWWWwH.................",
    "................HwWWWWWWWWFwH................",
    "................HwWWWWWWWWIwwH...............",
    "...............HHwFWWWIIIIwFFwH..............",
    "..............HwwWWIIIFFIwWFFIwH.............",
    ".............HwWWWWWWwwwWWFFFIwH.............",
    "..........KKHwWWWFWWWWWIIIIIIwwHKKK..........",
    ".........KOHwWWWWWFIIIIFFFIwwwwHJJOK.........",
    ".......KKOJHwWWWWWWWIIIIwwwFIwwwHJJOKK.......",
    "......KOJJJHwFWWWWWWWWWIIIIIIwFIwHJJJOK......",
    "......KOJTHwWWFFFFIIIIIFFFIwwFFFIwHJJOK......",
    ".....KOJTHHwWWWIIIFFFFFIIwwwFFFIwwHHJJOK.....",
    ".....KJJJHHwFWWWWWwwwwwwwIIIIFIwwwHHJJJK.....",
    ".....KJJJHHHwFFFFIIIIIIFFFFFIIwwwHHHJJJK.....",
    ".....KJJJJHHHwwIIFFFFFFFIIIwwwwwHHHJJJHK.....",
    ".....KJJJOOHHHHwwwwwwwwwwwwwwwHHHHOOJJHK.....",
    ".....KJJJIJOOHHHHHwwwwwwwwwHHHHHOOJJJHHK.....",
    ".....KJJJJIIJOOOHHHHHHHHHHHHHOOOJJJJJHHK.....",
    ".....KJJJJJJIIIIOOOOOOOOOOOOOJJJJJJJJHHK.....",
    ".....KOJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHTK.....",
    "....KOOJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHTTK....",
    "....KOOOTJJJJJJJJJJJJJJJJJJJJHJJJHHHTTTTK....",
    "....KOOOTTJJJJJJJHJJJJJJJJJJJHJJJHHGGTTTK....",
    "....KOOOTTWWFJJJHHHJJJJJJJJJJHJJTGGGGTTTK....",
    "...KOOOTTTWWFIYTHHHJJJJJJJJJJJIIIGGGGGTTTK...",
    "...KOOOTTTWWFIYYHHHYYYYYYIIJJJHIIGGGGGTTTK...",
    "...KOOOTTTWWFIYYHHHYYYYYYIIJJJHIIGGGGGTTTK...",
    "...KOOOTTFFFFIYYYHYYYYYYYIIJJJHIIGGGGGTTTK...",
    "..KOOOOTTFFFFIYYYYYYYYYYYIIJJJHIIGGGGGTTTTK..",
    "..KOOOTTTFFFIIYYYYYYYYYYYIIIJHHIIIGGGGGTTTK..",
    "..KOOOTTTFFFIYYYYYYYYYYYYIIIHHHIIIGGGGGTTTK..",
    "..KOOOTTTFFFIYYYYYYYYYYYYIIIIIIIIIGGGGGTTTK..",
    ".KOOOOTTGGGIIYYYYYYYYYYYYIIIIIIIIIGGGGGTTTTK.",
    ".KOOOTTTFFGIIYYYYYYYYYYYYIIIIIIIIIGGGGGGTTTK.",
    ".KOOOTTTFFGIIYYYYYYYYYYYYIIIIIIIIIGGGGGGTTTK.",
    ".KOOOTTTFFIIIYYYYYYYYYYYYIIIIIIIIIIGGGGGTTTK.",
    "KOGOOTTTGGIIIYYYYYYYYYYYYIIIIIIIIIIGGGGGTTTOK",
    "KOGOOTTTGGIIIYYYYYYYYYYYYIIIIIIIIIIGGGGGTTTOK",
    "KOGGGTTGGGIIIYYYYYYYYYYYYIIIIIIIIIIGGGGGTTTOK",
    ".KOGGGTGGGIIIYYYYYYYYYYYYIIIIIIIIIIGGGGTTTOK.",
    "..KOGGGGGGIIYYYYYYYYYYYYYIIIIIIIIIIGGTTTTOK..",
    "...KOOGGGGGIYYYYYYYYYYYYYIIIIIIIIITTTTTOOK...",
    "....KOOOGGGGGGGGYYYYYYYYYIIIIGGTTTTTTOOOK....",
    ".....KKOOOOGGGGGGGGGGGGGGGGGGGGTTTOOOOKK.....",
    ".......KKKOOOOOGGGGGGGGGGGGGGGOOOOOKKK.......",
    "..........KKKKKOOOOOOOOOOOOOOOKKKKK..........",
    "...............KKKKKKKKKKKKKKK..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 15, 1, 1);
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
    const t = frame % 40;
    const ripple = t<24 ? Math.sin(t*Math.PI/4)*(24-t)/24 : 0;
    paint(plate);
    each(custard,(x,y,c)=>{
      dot(x+Math.round(ripple*(41-y)/8),y,c);
    });
    return canvas;
  };
})();
return pudding_iso;
},
function(){
const airplane_iso = (() => {
  // プロペラ飛行機　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 86;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };
  const plane = { x: -1, y: -7, rows: [
    "....................................................KKKKK........",
    "..................................................KKRPPRRKK......",
    "................................................KKRPPPPPPPRKK....",
    "..............................................KKRPPPPPPPPRRRRKK..",
    "............................................KKRPPPPPPPPRRRRRRRRK.",
    "..........................................KKRPPPPPPPPRRRRRRRRRRRK",
    "........................................KKRPPPPPPPPRRRRRRRRRRRRRK",
    "......................................KKRPPPPPPPPRRRRRRRRRRRREREK",
    ".....KK.............................KKRPPPPPPPPRRRRRRRRRRRREERRMK",
    "....KEEKKK........................KKRPPPPPPPPRRRRRRRRRRRREERRREMK",
    "..KKEEEREEK.....................KKRPPPPPPPPRRRRRRRRRRRREERRREEMK.",
    ".KEEERPPREEK..................KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMK.",
    "KEERPPRRPEEK................KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMMK..",
    "KEERRRRRPREEK.............KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMMKK...",
    "KEEWRRRRRPEEK...........KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMMKK.....",
    "KEEWWWRRRPREEK........KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMMKKDK.....",
    ".KEWWWWWRRPEEK......KKRPPPPPPPPRRRRRRRRRRRREERRREEMMMMKKDDDK.....",
    ".KEWWWWWWWRREEK...KKRWPPPPPPPRRRRRRRRRRRREERRREEMMMMKK.KDSDK.....",
    ".KERWWWWWWWWREKKKKRWWWWWPPPRRRRRRRRRRRREERRREEMMMMKK...KDSDK.....",
    ".KERRRWWWWWWWEKKRWWWWWWWWWRRRRRRRRRRREERRREEMMMMKKDK...KDSDK.....",
    ".KERRRRRWWWWKKRPWWWWWWWWWWWRRRRRRRREERRREEMMMMKKDSDK...KDSDK.....",
    ".KEEERRRRRKKRPPPPWWWWWWWWWWWWRRRREERRREEMMMMKK.KDSDK...KDSDK.....",
    "..KEEEEERKRPPPPPPPPWWWWWWWWWWWWEERRREEMMMMKK...KDSDK...KDSDK.....",
    "..KEEEEEKPPPPPPPPRRRRWWWWWWWWEEWRREEMMMMKK.....KDSDK...KDSDK.....",
    "..KEEEEEKRRRPPPRRRRRRRWWWWWEEWWREEMMMMKK.......KDSDK...KDSDK.....",
    "..KEEEEKKRRRRRRRRRRRRRRRWEEWWREEMMMMKKKKK......KDSDK...KDSDK.....",
    "...KKKKRKRRRRRRRRRRRRRREERWREEMMMMKKKRRREKKK...KDSDKKKKKDSDK.....",
    "...KKRPPKERRRRRRRRRRRRERRREEMMMMKKdcbKRRRRRRKKKKKKKKRPPKDSDK.....",
    ".KKRPPRRKMEERRRRRRRRRRRREEMMMMKKdddccKRRRRRKKYYYYYYGKKPKDSDKK....",
    "KRPPRRRRKMMMEERRRRRRRREEMMMMKKdddddccbKRRRKYYYYYYYYYYGKKDSDKRKK..",
    "KRRRRRRRRKMMMMEEEEEEEEMMMMKKdbdddddccbKRRKYYYYYYYYYYYYGKKSDKRRRK.",
    "KMRRRRRRRRKKMMMMMMMMMMMMKKddbdddddccbDKPKYYYYYYYOYGGGGGGOKDKRRRRK",
    "KMRRRRRRRMMMKKMMMMMMMMKKKdddbddddcccbDKRKYYYYYYOGYGGGGGGGOKKRRRRK",
    ".KMMMMMMMMMKKKKKKKKKKKADKdddbdddcccbDDKKYYYYYYOGYGGGGGGGGGKKREREK",
    ".KMMMMMMMKK...KDADKMKDADKddddbccccbbDKRKYYYYYYGYGGGGGGGGGGOKERRMK",
    "..KKKKKKK.....KDADKMKDADKddccbccbbbDDKRKYYYYYOGGGGGGGGGGGGOKRREMK",
    "..............KDADKMKDADKcccccbbbDDDKRKYYYYYYGGGGGGGGGGGGGOKEEMK.",
    "..............KDADKKKDADKbbbbKbDDDDKRRKYYYYYOGGGGGGGGGGGGGOKMMMK.",
    "..............KDADK.KDADKKDKKPKKDKKRRRKYYYYYOGGGGGGGGGGGGGOKMMK..",
    "..............KDADK.KDADKKKPPPPPKKERRRKGYYYYOGGGGGGGGGGGGGOKKK...",
    "..............KDADK.KDADKPPPPPPPPRKEEEKGYYYYOGGGGGGGGGGGGGOK.....",
    "..............KDADK.KDADKPPPPPPRRRRKKEEKGYYYOGGGGGGGGGGGGOOK.....",
    "..............KDADKKKDADKPPPPRRRRRRRRKKKGGGYOGGGGGGGGGGGGOK......",
    "..............KDADKPKDADKPPRRRRRRRRRRRRKOGGGOGGGGGGGGGGGOOK......",
    "..............KDADKWKDADKRRRRRRRRRRRRRRRKOGGOOGGGGGGGGGOOK.......",
    ".............KKDADKWWKDKWWRRRRRRRRRRRRRMKOOOGOOGGGGGGGOOOK.......",
    "...........KKPKDADKWWWKWWWWWRRRRRRRRRMMMKKHOOOOOGGGGGOOOK........",
    "..........KPPPKDADKWWWWWWWWWWWRRRRRMMMMKMKKHHOOOOOOOOOOK.........",
    "..........KRPPPKDKRRRWWWWWWWWWWWRMMMMKKMMMKKKHHHOOOOOKK..........",
    "..........KRRPPRKRRRRRWWWWWWWWWMMMMKKMMMKKAAAKKKKKKKKK...........",
    ".........KRRRRRRRRRRRRRRWWWWWMMMMKKMMMKK.KAAAAASBBBDDK...........",
    ".........KRRRRRRRRRRRRRRRRWMMMMKKMMMKK...KAAAAASBBBDDK...........",
    ".........KMRRRRRRRRRRRRRRMMMMKKMMMKKK....KDSASSBBBBDDK...........",
    ".........KMMMRRRRRRRRRRMMMMKKMMMKKBDDK....KBSBBBBBDDDK...........",
    "..........KMMMMRRRRRRMMMMKKKDMKKASBBDDK....KBBBBBBDDK............",
    "...........KKMMMMMMMMMMKK..KBKAAAABBDDDK....KDBBDDDK.............",
    ".............KKMMMMMMKK....KAAAAAASBBDDK.....KKDDKK..............",
    "...............KKKKKK......KAAAAASBBBDDK.......KK................",
    "...........................KAAAAASBBBDDK.........................",
    "...........................KDSASSBBBBDDK.........................",
    "............................KBSBBBBBDDDK.........................",
    ".............................KBBBBBBDDK..........................",
    "..............................KDBBDDDK...........................",
    "...............................KKDDKK............................",
    ".................................KK.............................."
  ] };
  const prop0 = { x: -3, y: -19, rows: [
    "...K...",
    "..KSK..",
    ".KGGGK.",
    "KBGGGBK",
    "KBGGGBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBASSBK",
    "KBGGGBK",
    "KBGGGBK",
    ".KGGGK.",
    "..KBK..",
    "...K..."
  ] };
  const prop1 = { x: -7, y: -15, rows: [
    "...K...........",
    "..KSK..........",
    ".KGGGK.........",
    "KBGGGBK........",
    "KBGGGSK........",
    ".KBASSBK.......",
    ".KBASSBK.......",
    ".KBBASSK.......",
    "..KBASSBK......",
    "..KBASSBK......",
    "..KBBASSK......",
    "...KBASSBK.....",
    "...KBASSBK.....",
    "...KBBASSK.....",
    "....KBASSBK....",
    "....KBASSBK....",
    "....KBBASSK....",
    ".....KBASSBK...",
    ".....KBASSBK...",
    ".....KBBASSK...",
    "......KBASSBK..",
    "......KBASSBK..",
    "......KBBASSK..",
    ".......KBASSBK.",
    ".......KBASSBK.",
    ".......KBBASSK.",
    "........KBGGGBK",
    "........KBGGGBK",
    ".........KGGGK.",
    "..........KBK..",
    "...........K..."
  ] };
  const prop2 = { x: -10, y: -7, rows: [
    "...K.................",
    "..KSKK...............",
    ".KGGGSKK.............",
    "KBGGGSSSKK...........",
    ".KGGGAASSSK..........",
    "..KBBBSAASSKK........",
    "...KBBBBSASSSKK......",
    "....KKBBBBAASSSKK....",
    "......KKBBBSAASSSK...",
    "........KKBBBSAASSK..",
    "..........KBBBBSGGGK.",
    "...........KKBBBGGGBK",
    ".............KKBGGGK.",
    "...............KKBK..",
    ".................K..."
  ] };
  const prop3 = { x: -11, y: -5, rows: [
    "...KK..................",
    "..KSSKKKK..............",
    ".KGGGSSSSKKKK..........",
    "KBGGGAAASSSSSKKKK......",
    ".KGGGSSSAAAASSSSSKKK...",
    "..KBBBBBBSSSAAAASSSSK..",
    "...KKBBBBBBBBSSSAAGGGK.",
    ".....KKKKBBBBBBBBSGGGBK",
    ".........KKKKBBBBBGGGK.",
    ".............KKKKBBBK..",
    ".................KKK..."
  ] };
  const prop4 = { x: -9, y: -11, rows: [
    "...............K...",
    "..............KSK..",
    ".............KGGGK.",
    "............KAGGGBK",
    "...........KBAGGGK.",
    "...........KASSBBK.",
    "..........KASSBBK..",
    ".........KASSBBK...",
    "........KBASSBK....",
    "........KASSBBK....",
    ".......KASSBBK.....",
    "......KASSBBK......",
    ".....KBASSBK.......",
    ".....KASSBBK.......",
    "....KASSBBK........",
    "...KASSBBK.........",
    "..KBASSBK..........",
    "..KASSBBK..........",
    ".KGGGBBK...........",
    "KBGGGBK............",
    ".KGGGK.............",
    "..KBK..............",
    "...K..............."
  ] };
  const prop5 = { x: -6, y: -17, rows: [
    ".........K...",
    "........KSK..",
    ".......KGGGK.",
    "......KBGGGBK",
    "......KBGGGBK",
    "......KASSBBK",
    ".....KBASSBK.",
    ".....KBASSBK.",
    ".....KBASSBK.",
    ".....KBASSBK.",
    ".....KASSBBK.",
    "....KBASSBK..",
    "....KBASSBK..",
    "....KBASSBK..",
    "....KASSBBK..",
    "...KBASSBK...",
    "...KBASSBK...",
    "...KBASSBK...",
    "...KBASSBK...",
    "...KASSBBK...",
    "..KBASSBK....",
    "..KBASSBK....",
    "..KBASSBK....",
    "..KBASSBK....",
    "..KASSBBK....",
    ".KBASSBK.....",
    ".KBASSBK.....",
    ".KBASSBK.....",
    ".KASSBBK.....",
    "KBASSBK......",
    "KBGGGBK......",
    "KBGGGBK......",
    ".KGGGK.......",
    "..KBK........",
    "...K........."
  ] };
  const hub = { x: 51, y: 29, rows: [
    ".....K.....",
    "..KKKCKKK..",
    ".KCWWWCAAK.",
    ".KWWWWCCAK.",
    "KCWWWCCAASK",
    "KCCCCCAAASK",
    "KACCCAAASBK",
    ".KAAAAASBK.",
    ".KSSSSSBBK.",
    "..KKKBKKK..",
    ".....K....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 17, 1, 1);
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
    const y = Math.round(2*Math.sin(t*Math.PI/18));
    paint(plane,0,y);
    const prop = [prop0,prop1,prop2,prop3,prop4,prop5][t%6];
    paint(prop,56,34+y);
    paint(hub,0,y);
    return canvas;
  };
})();
return airplane_iso;
},
function(){
const volcano_iso = (() => {
  // 噴火する火山　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 85;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    R: "#f43c49", M: "#7e1933", G: "#ffbf2f", Y: "#fff28a",
    q: "#363047", o: "#ff6b22"
  };
  const peak = { x: -1, y: 12, rows: [
    "...........................KKKKKKKKKKKKK..........................",
    "........................KKKRRRRRRRRRRRRRKKK.......................",
    "......................KKRRRRoooooooooooRRRRKK.....................",
    "....................KKRRRoooGGGGGGGGGGGoooRRRK....................",
    "...................KMRRoooGGGGYYYYYGGGGGGoooRRK...................",
    "...................KRRooGGGYYYYYYYYYYYGGGGGooRRK..................",
    "..................KMRRooGGGYYYYYYYYYYYGGGGGooRRMK.................",
    "..................KMRRooGGGYYYYYYYYYYYGGGGGooRRMK.................",
    ".................KDMMRRoooGGGGYYYYYGGGGGGoooRRMMK.................",
    ".................KDMMMRRRoooGGGGGGGGGGGoooRRRMMDDK................",
    ".................KMMMMMMRRRRoooooooooooRRRRMMMMDDK................",
    ".................KMMMMMMMMMRRRRRRRRRRRRRMMMMMMMDDK................",
    "................KDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDDK...............",
    "................KDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDDK...............",
    "................KBSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDK...............",
    "...............KDSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDK...............",
    "...............KBSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDDK..............",
    "...............KSSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDK..............",
    "..............KDSSSMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDK..............",
    "..............KBSSSMMMMMMMMMMMMMMMMMMMMMMDMMMMMMMMDDK.............",
    ".............KDSSSSSMMMMMMMMBBMMMMMMMMMMMDDMMMMMMMMDK.............",
    ".............KBSSSSSMMMMMMMMBBMMMMMMMMMMMDDMMMMMMMMDDK............",
    "............KDBSSSSBMMMMMMMMBSMMMMMMMMMMMDDDMMMMMMMMDK............",
    "............KDSSSSSBMMMMMMMBBSMMMMMMMMMMMDDDMMMMMMMMDDK...........",
    "...........KDBSSSSSMMMMMMMMBSSMMMMMMMMMMBDDDBMMMMMMMMDK...........",
    "...........KDSSSSSBMMMMMMMDBSSMMMMMMMMMMBDDDDBBMMMMMMDDK..........",
    "..........KDBSSSSSMMMMMMMMDSSSMMMMMMMMMMBDDDDBBBMMMMMMDK..........",
    "..........KDSSSSSBMMMMMMMMBSSSMMMMBMMMMMBDDDDDBBBMMMMMDDK.........",
    ".........KDBSSSSBMMMMMMMMDBSSSSMMMBBMMMMBDDDDDqBBBBMMMMDDK........",
    "........KDBSSSSBBMMMMMMMMDBSSSSMMBBBqMMqqBDDDDqqBBBBMMMDDDK.......",
    ".......KDDSSSSSBMMMMMMMMDDSSSSSMMBBBqMMqqBDDDDqqBBBBBMMMDDK.......",
    ".......KDSSSSSBBMMMMMMMMDBSSSSSMBBBBqqMqqqDDDDqqqBBBBBDMDDDK......",
    "......KDBSSSSBBMMMMMMMMDDBSSSSSBBBBBqqqqqqDDDDqqqBBBBBBDDDDDK.....",
    ".....KDBSSSSBBBMMMMMMBDDDBSSSSSBBBBBqqqqqqDDDDqqqqBBBBBDDDDDDK....",
    "....KDBSSSSBBBMMMMMBBDDDBBSSSSSBBBBBqqqqqqqDDDqqqqBBBBBBDDDDDDK...",
    "...KDBSSSSBBBBMMMMBBBDDBBBSSSSSBBBBBqqqqqqqDDDDqqqqBBBBBBDDDDDDK..",
    "..KDDBSSBBBBBMMMBBBBDBBBBSSSSSBBBBBBqqqqqqqDDDDqqqqBBBBBBBDDDDDK..",
    "..KDBSSBBBBBBMSBBBBBBBBBBSSSSSBBDBBqqqqqqqqqDDDqqqqqBBBBBBDDDDDDK.",
    ".KDBSBBBBBBBSSSBBBBDSBBBBSSSBBBBBBBqqqqqqqqqDDDqqqqqqqBBBBBDDDDDDK",
    "KDBBBBBBBBSSBSBBBBDBSBBBBBBBBBBDBDBqqqqqqqqqDDDqqqqqqBBqqqqBDDDDDK",
    "KDDBBBBBBSBBBSBBBBDSBBBBBBBBBBBBBDBqqqqqqqqqqDDqqqqDBBqqqqqqqqqqDK",
    "KDDDDBBBBBBBSqqBBDBSBBBBBqqBBBDBBDqqqqqBqqqqqDDqqDDDqqqqqqqqqqqDK.",
    ".KDDDDqqqqqqqqqqBDSBBBBqqqqqBBDBBBDqqqqBqqqqqDDDDDDqqqqqqqqqqqDDK.",
    ".KDqqqqqqqqqqqqqqBBBBqqqqqqqqDDBBBDqqqBqBqqqqDDDDDqqqqqqqqqqqDKK..",
    ".KDDDqqqqqqqqqqqqBBqqqqqqqqqqDBBBBDqqqBqBqqqqqDDDqqqqqqqqqqDKK....",
    "..KKKKDDqqqqqqqqqqqqqqqqqqqqDDBBBBDqqBqqqqqqqqDqqqqqqqqqqDKK......",
    "......KKKKKqqqqqqqqqqqqqqqqqDDDDDDDDqqqqqqqqqqqqqqqqqqDKKK........",
    "...........KKKqqqqqqqqqqqqDDDDBBDDDDqqqqqqqqDqqqqDDDDKK...........",
    "..............KKDqqqqqDDDDDDDDDDDqqqqqqqDDKKKKKKKKKKK.............",
    "................KKKDDDDDKKKKKDDDqqqqqDDDKK........................",
    "...................KKKKK.....KKKqqDDDKKK..........................",
    "................................KKKKK............................."
  ] };
  const lava = { x: 13, y: 19, rows: [
    "...................o.......RRR............",
    ".........ooo......oooR.....RoRR...........",
    "........RGooR....oYoooR....GoRR...........",
    "........RGooR....oYoooRR....GoRR..........",
    "........RGooR....RoYoooR....GoRR..........",
    "........RGooR....RoYoooR.....GoRR.........",
    "........oGooR....RoYoooR.....GoRR.........",
    "........GoooR....RRoYoooR.....GoRR........",
    "........GooRR....RRoYoooR.....GoRR........",
    "........GooRR.....RoYoooR.....GoRR........",
    "........GooRR.....RYooooR.....GoRRR.......",
    ".......oGooRR.....oYoooRR......GoRR.......",
    "......oGoooRR....RoYoooRR......GoRR.......",
    "......GoooRR.....RYooooRR......GoRR.......",
    ".....oGooRR......RYooooR.......GoRRR......",
    "....oGoooRR.....RoooooRR........RoRRR.....",
    "...oGoooRR......RoooooRR.........RoRRRR...",
    "...GoooRR.......RoooooR...........RooRRR..",
    "..RoooRR........RoooooRR...........RRoRRR.",
    "..ooooRR........RoooooRR.............RoRR.",
    "..ooooR..........RoooRRR..............oRRR",
    ".RoooRR..........RRoRRRR..............RoRR",
    ".RoooRR..........RRRRRRR...............oRR",
    "RRoooR............RRRRR................oRR",
    "RRRRRR.............RRR.................RRR",
    "RRRRR.....................................",
    "RRRRR.....................................",
    ".RRR......................................"
  ] };
  const burst = { x: 15, y: -3, rows: [
    "...................R.................",
    "...................R.................",
    "..................RR.................",
    "..................RRR................",
    ".................RRoR.............R..",
    ".................RRoR...........RR...",
    ".......R.........RooR.........RRRR...",
    ".......RR.......RRooR........RRRR....",
    ".......RRR......RRooR......RRRRRR....",
    "........RRR.....RoooRR....RRRRoR.....",
    "R.......RoRR...RRGoooR..RRRRooRR.....",
    ".RR.....RooRR..RRGoooRRRRRooooR......",
    ".RRRR...RRooRRRRoGGooRRRRooooR.......",
    "..RRRRR..RoooRRRGGGooRRooooooR.....RR",
    "...RooRRRRRoooRRGGGGooooooGoR...RRRR.",
    "...RRoooRRRoooooGGYGooooGGGoRRRRRRR..",
    "....RRoooooRooooGYYGoooGGGoRRRooRRR..",
    ".....RRooGooooooGYYYGGGGGGoooooRRR...",
    "......RooGGGoooGYYYYGGGGGoooooRRR....",
    "......RRoGGGGGoYYYYYYGGGGooooRRR.....",
    ".......RRoGGGGYYYYYYYGGGooooRRR......",
    "........RRGGGGYYYYYYYYGGoooRRR.......",
    "........RRGGGYYYYYYYYYGoooRRRR.......",
    ".........RRRRRRRRRRRRooooRRRR........",
    "..................RRRRRRRRRR........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    const time = (t+10)%48;
    if (time<22) {
      const lift = Math.round(Math.abs(11-time)*1.5);
      each(burst,(x,y,c)=>{
        if (y+lift<=15) dot(x,y+lift,c);
      });
    }
    paint(peak);
    const limit = Math.min(45,19+time,19+(48-time)*2);
    each(lava,(x,y,c)=>{
      if (y<=limit) dot(x,y,c);
    });
    if (time<25) {
      for (const vx of [-4,-2,1,3]) {
        const x = 32+Math.round(vx*time/4);
        const y = 16+Math.round(time*(time-22)/8)+vx;
        disc("o",x,y,1);
        dot(x,y,"Y");
      }
    }
    return canvas;
  };
})();
return volcano_iso;
},
function(){
const poison_iso = (() => {
  // 毒の小瓶　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", H: "#733828",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff", f: "#49266a"
  };
  const flask = { x: -26, y: -3, rows: [
    ".....................KKKKKKKKK.......................",
    "..................KKKIIIIIIIIIKKK....................",
    ".................KIIIIIIITTTIIIIIKK..................",
    "................KIIIITTTTTTTTTTTIITK.................",
    "................KIITTTTTJJJJTTTTTTTTK................",
    "................KIITTTJJTTTTTTOTTTTTK................",
    "................KTITTTTTTTTTTTTTTTTTK................",
    "................KOTTTTTTTTTTTTTTTTTHK................",
    "................KOTTTTTTTTTTTTTTTJJHK................",
    "................KOTTTTTTTTTTTTOOJJJHK................",
    "..............KKWOTTHHTTTTTTTOOOJJJHWKK..............",
    ".............KWWWOTTHHTTTTTTTJJOJJJHWWWK.............",
    "............KWWCCOTTTTTTTTTTTJJOJJJHCCWWK............",
    "...........KWWCCBOTTTTTTTTTTTJJOJJJHBCCWWK...........",
    "...........KCCCBBJTTTTTTTTTTTOOOJJJHBBCCCK...........",
    "...........KCCCCBJJOTTTTTTTTTOOOJHHHBCCCCK...........",
    "...........KACCCCBJOOOOTTTTTTOJJHHHBCCCCBK...........",
    "...........KAACWWWWBOOOOOOOOOJJJHBCCCCCBBK...........",
    "...........KAACWWWWCCCCOOOOOOJCCCCCCCSSBBK...........",
    "...........KSACCCCCCCCCCCCCCCCCCCCASSSSBBK...........",
    "...........KSSCCCCCCCCCCCCCCCCCAAAASSSSBBK...........",
    "............KSSACCCCCCCCCCCCCCCAAAASSBBBK............",
    "...........KKCSAAAACCCCCCCCCCCCAAASBBBBCKK...........",
    "..........KCCnnnAAAAAAAAAAAAAAASSSSBBCCCCAK..........",
    ".........KCnnnnnnCCAAAAAAAAAAAASSSAACCCCCCAK.........",
    ".......KKCnnnnnnnCCCCCCCCCCCCCCCCCCCnCCCCCCAKK.......",
    "......KCCnnnnnnnnCCCCCCCCCCCCCCCCCCCnnCCCCCAAAK......",
    "......KCnnnnnnWnnCCCCCCCCCCCCCCCCCCCnnnCCCCCAAK......",
    ".....KCnnnnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCAAK.....",
    "....KCnnnnWWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCAAK....",
    "...KCCnnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCAAK...",
    "...KCnnnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCAAK...",
    "..KCCnnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCASK..",
    "..KCCnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCASK..",
    ".KCCnnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCAASK.",
    ".KCCnnWnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCASK.",
    ".KCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCASK.",
    "KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCASBK",
    "KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCSSBK",
    "KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCSSBK",
    "KCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCSSBK",
    "KCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCSSBK",
    "KCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCSSBK",
    "KCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCSBBK",
    "KCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCSBBK",
    "KACCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCBBBK",
    ".KCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCSBBK.",
    ".KACCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCCBBBK.",
    ".KACCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCCCBBBK.",
    "..KACCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCCCBBBK..",
    "..KAACCCCCCnnnnnnnnnnnnnnnnnnnnnnnnnCCCCCCCCCCCBBBK..",
    "...KAAACCCCCCnnnnnnnnnnnnnnnnnnnnnCCCCCCCCCCCCBBBK...",
    "...KAAAACCCCCCCnnnnnnnnnnnnnnnnnCCCCCCCCCCCCCBBBBK...",
    "....KAAAACCCCCCCCCnnnnnnnnnnnCCCCCCCCCCCCCCCBBBBK....",
    ".....KAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBK.....",
    "......KAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBK......",
    "......KSAAAACCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBBK......",
    ".......KKAAAAACCCCCCCCCCCCCCCCCCCCCCCCCBBBBBKK.......",
    ".........KSAAAACCCCCCCCCCCCCCCCCCCCCCCBBBBBK.........",
    "..........KSSSSAAACCCCCCCCCCCCCCCCCBBBBBBBK..........",
    "...........KKSSSSSSSSCCCCCCCCCCCBBBBBBBBKK...........",
    ".............KKBSSSSSSSSSSSBBBBBBBBBBBKK.............",
    "...............KKBBBBBBBBBBBBBBBBBBBKK...............",
    ".................KKKBBBBBBBBBBBBBKKK.................",
    "....................KKKKKKKKKKKKK...................."
  ] };
  const brew = { x: -21, y: 25, rows: [
    "..............hhhhhhhhhhhhhgg..............",
    ".........hhhhhhhhhhhhhhhhhhhhhhhg..........",
    "......hhhhhiiiWWWWiiiiiiiiiihhhhhhhg.......",
    "....hhhiiiWWWWiiiiiiiiiiiiiiiiiihhhhhg.....",
    "...hhiiiWWiiiiiiiiiiiiiiiiiiiiiiiihhhhgg...",
    "..hhiiWWiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhgg..",
    ".hhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhg..",
    ".hhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhgg.",
    ".hhhhiiiiiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhgg.",
    ".ghhhhhiiiiiiiiiiiiiiiiiiiiiiiiihhhhhhhggg.",
    "ghghhhhhhhhiiiiiiiiiiiiiiiiihhhhhhhhhhgggff",
    "ghgghhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhggggff",
    "gghggghhhhhhhhhhhhhhhhhhhhhhhhhhhhhgggggfff",
    "gghhhgggghhhhhhhhhhhhhhhhhhhhhhhggggggggfff",
    "ggghhhhggggggghhhhhhhhhhhhhgggggggggggggfff",
    "ggghhhhhhhgggggggggggggggggggggggggggggffff",
    "ggggghhhhhhhhhggggggggggggggggggggggggfffff",
    "ggggggghhhhhhhhhggggggggggggggggggggggfffff",
    "gggggggggggggggggggggggggggggggggggggffffff",
    ".gggggggggggggggggggggggggggggggggggffffff.",
    ".ggggggggggggggggggggggggggggggggggfffffff.",
    ".gggggggggggggggggggggggggggggggggffffffff.",
    "..gggggggggggggggggggggggggggggggffffffff..",
    "...ggghgggggggggggggggggggggggggffffffff...",
    "...gggghggggggggggggggggggggggffffffffff...",
    "....gggghhgggggggggggggggggggffffffffff....",
    ".....ggggghgggggggggggggggffffffffffff.....",
    "......fgggghhgggggggggggfffffffffffff......",
    ".......fffggghhhhgggffffffffffffffff.......",
    ".........ffffffffhhhhfffffffffffff.........",
    "..........fffffffffffhhffffffffff..........",
    ".............fffffffffffffffff.............",
    "................fffffffffff................"
  ] };
  const skull = { x: -10, y: 28, rows: [
    ".........KKKKKKK.........",
    "......KKKWWWWWWWKKK......",
    ".....KWWWWWWWWWWWWCK.....",
    "...KKWWWWWWWWWWWWWWCKK...",
    "..KWWWWWWWWWWWWWWWWWCAK..",
    "..KWWWWWWWWWWWWWWWWWWAK..",
    ".KWWWWWWWWWWWWWWWWWWWWAK.",
    ".KWWWWKKWWWWWWWWWWKKWWAK.",
    "KWWWWKKKKKWWWWWWKKKKKWWAK",
    "KWWWKKKKKKKWWWWKKKKKKKWAK",
    "KWWWKKKKKKKWWWWKKKKKKKWSK",
    "KWWWKKKKKKKWWWWKKKKKKKASK",
    "KCWWKKKKKKKWWWWKKKKKKKASK",
    ".KCWKKKKKKKWWWWKKKKKKKSK.",
    ".KCCCKKKKKWWBWWWKKKKKSSK.",
    "..KACAWKKWWWBBWWWKKASSK..",
    "..KAACWWWWWBBBWWWWWCSSK..",
    "...KKCWWWWWBBBBWWWWCKK...",
    "....KCWWWWWWWWWWWWWCK....",
    "....KCWWWWWWWWWWWWWCK....",
    "....KCCCCBBCCCBBCCCCK....",
    "....KAAAABBAAABBAAAAK....",
    "....KAAAABBAAABBAAAAK....",
    "....KAAAABBAAABBAAAAK....",
    ".....KKKKKKKKKKKKKKK....."
  ] };
  const glint = { x: -20, y: 29, rows: [
    ".....WW.................................",
    "........................................",
    ".WWW....................................",
    ".WWW....................................",
    ".WWW....................................",
    "WWWW....................................",
    "WWWW....................................",
    "WWW.....................................",
    "WWW.....................................",
    "WWWW....................................",
    "WWWW....................................",
    ".WWW....................................",
    ".WWW..................................WW",
    ".WWW..................................WW",
    ".......................................C",
    "...CCC.................................C",
    "...CCC................................C.",
    "...CCC................................C.",
    ".....................................C..",
    "....................................C...",
    "...................................C...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 11, 1, 1);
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
    const t = frame % 36;
    paint(flask);
    each(brew,(x,y,color,i,j)=>{
      const dy = Math.round(Math.max(0,1-j/10)*Math.sin((t+i)*Math.PI/9));
      dot(x,y+dy,color);
    });
    for (const [x,delay] of [[-13,0],[15,8],[13,14]]) {
      const age = (t+delay)%18;
      if (age<15) disc("i",x,44-age,age>10 ? 1 : 2);
      else if (age<17) star(x,29,1,"W");
    }
    paint(skull);
    paint(glint);
    return canvas;
  };
})();
return poison_iso;
},
function(){
const basketball_iso = (() => {
  // 弾むバスケットボール　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", o: "#ff6b22", T: "#ea9647", I: "#ffdf9e",
    J: "#aa5128", j: "#482333"
  };
  const ball = { x: -27, y: -27, rows: [
    "......................KKKKKKKKKKK......................",
    "..................KKKKTTTTTTTTTToKKKK..................",
    "................KKTGGGGGGGGGTTTTTToooKK................",
    "..............KKGGGGGGGGGGGGGGTTTTTToooKK..............",
    ".............KGGGGGGGGGGGGGGGGTTTTTTTooooK.............",
    "...........KKGGGIIIIIIGGGGGGGGGTTTTTToooooKK...........",
    "..........KGGGIIIIYYYYIGGGGGGGGTTTTTTTooooooK..........",
    ".........KGGGIIIYYYYYYIGGGGGGGGTTTTTTToooooooK.........",
    "........KGGGIIYYIIIIYYIGGGGGGGGTTTTTTTooooooooK........",
    ".......KGGGIYYIIYYYYYIIGGGGGGGGTTTTTTToooooooooK.......",
    "......KGGGIYIIYYYYYIIIGGGGGGGGGTTTTTTTooooooooooK......",
    ".....KTGGGIYYYYYYIIIIIGGGGGGGGGTTTTTTToooooooooooK.....",
    ".....KGGGGIYYYYIIIIIIGGGGGGGGGTTTTTTTToooooooooooK.....",
    "....KGGGGGIIIIIIIIIIGGGGGGGGGGTTTTTTTTooooooooooooK....",
    "...KTGGGGGIIIIIIIIIGGGGGGGGGGTTTTTTTToooooooooooooOK...",
    "...KTGGGGGGIIIIIIGGGGGGGGGGGTTTTTTTTToooooooooooooOK...",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTToooooooooooooooOK..",
    "..KTGGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTToooooooooooooooOK..",
    ".KTTGGGGGGGGGGGGGGGGGGGGGGTTTTTTTTTooooooooooooooooOJK.",
    ".KTTTGGGGGGGGGGGGGGGGGGGTTTTTTTTTToooooooooooooooooOJK.",
    ".KTTTGGGGGGGGGGGGGGGGGGTTTTTTTTTToooooooooooooooooOOJK.",
    ".KTTTTGGGGGGGGGGGGGGGTTTTTTTTTTTToooooooooooooooooOOJK.",
    "KoTTTTTGGGGGGGGGGGGTTTTTTTTTTTTTooooooooooooooooooOOJJK",
    "KoTTTTTTGGGGGGGGGTTTTTTTTTTTTTToooooooooooooooooooOOJJK",
    "KoTTTTTTTTTTTTTTTTTTTTTTTTTTTooooooooooooooooooooOOJJJK",
    "KoTTTTTTTTTTTTTTTTTTTTTTTTTToooooooooooooooooooooOOJJJK",
    "KooTTTTTTTTTTTTTTTTTTTTTTTToooooooooooooooooooooOOOJJJK",
    "KooTTTTTTTTTTTTTTTTTTTTTToooooooooooooooooooooooOOJJJJK",
    "KoooTTTTTTTTTTTTTTTTTTTooooooooooooooooooooooooOOOJJJJK",
    "KooooTTTTTTTTTTTTTTTToooooooooooooooooooooooooOOOJJJJHK",
    "KooooooTTTTTTTTTTTooooooooooooooooooooooooooooOOOJJJJHK",
    "KooooooooooooooooooooooooooooooooooooooooooooOOOJJJJJHK",
    "KoooooooooooooooooooooooooooooooooooooooooooOOOJJJJJHHK",
    ".KoooooooooooooooooooooooooooooooooooooooooOOOJJJJJJHK.",
    ".KooooooooooooooooooooooooooooooooooooooooOOOOJJJJJHHK.",
    ".KoooooooooooooooooooooooooooooooooooooooOOOOJJJJJJHHK.",
    ".KooooooooooooooooooooooooooooooooooooooOOOOJJJJJJHHHK.",
    "..KooooooooooooooooooooooooooooooooooooOOOOJJJJJJHHHK..",
    "..KoooooooooooooooooooooooooooooooooooOOOOJJJJJJJHHHK..",
    "...KooooooooooooooooooooooooooooooooOOOOJJJJJJJJHHHK...",
    "...KoooooooooooooooooooooooooooooooOOOOJJJJJJJJHHHHK...",
    "....KooooooooooooooooooooooooooooOOOOOJJJJJJJJHHHHK....",
    ".....KoooooooooooooooooooooooooOOOOOJJJJJJJJJJHHHK.....",
    ".....KOooooooooooooooooooooooOOOOOOJJJJJJJJJJHHHHK.....",
    "......KOooooooooooooooooooOOOOOOOJJJJJJJJJHJHHHHK......",
    ".......KOOOooooooooooooOOOOOOOOJJJJJJJJJJJJHHHHK.......",
    "........KJOOOOOOOOOOOOOOOOOOJJJJJJJJJJJJJHHHHHK........",
    ".........KJJOOOOOOOOOOOOOJJJJJJJJJJJJJJHHHHHHK.........",
    "..........KJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHK..........",
    "...........KKJJJJJJJJJJJJJJJJJJJJJHHHHHHHHKK...........",
    ".............KJJJJJJJJJJJJJJJJJHHHHHHHHHHK.............",
    "..............KKJJJJJJJJJJJJHHHHHHHHHHHKK..............",
    "................KKHHHHHHHHHHHHHHHHHHHKK................",
    "..................KKKKHHHHHHHHHHHKKKK..................",
    "......................KKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 42, 1, 1);
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    const age = t%16;
    const squash = [4,2,0,0,0,0,0,0,0,0,0,0,0,0,0,2][age];
    const dy = -Math.round(age*(16-age)/9);
    const angle = t*Math.PI/16;
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = 55+squash, h = 55-squash;
    for (let y=0;y<h;y++) {
      const v = y*54/(h-1)-27;
      const row = ball.rows[Math.round(v+27)];
      for (let x=0;x<w;x++) {
        const u = x*54/(w-1)-27;
        let color = row[Math.round(u+27)];
        if (color===".") continue;
        if (color!=="K") {
          // 球面の奥行きを使って、ふちに沿う溝を細くします。
          const z = Math.sqrt(Math.max(0,26.6**2-u*u-v*v));
          const a = u*c+v*s, b = v*c-u*s;
          const arc = Math.abs(a+z*0.15);
          const seam = Math.min(arc,Math.abs(b-z*0.22),
            Math.abs(arc-10.5-b*b/26));
          if (seam<0.88+z/60) color="j";
          else if (seam<1.75 && z>10) color="O";
        }
        dot(x-27-squash/2,y-27+dy+squash,color);
      }
    }
    return canvas;
  };
})();
return basketball_iso;
},
function(){
const battery_iso = (() => {
  // 充電中の電池　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 83;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", a: "#202e63", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const shell = { x: -1, y: -1, rows: [
    ".........K........................................................",
    ".......KKCKK......................................................",
    ".....KKCWWCCKK....................................................",
    "...KKCWWCCWWCCKK..................................................",
    ".KKCWWCCCCCCWWCCKK................................................",
    "KWWWCCCCCCCCCCWWCCKK..............................................",
    "KAWWCCCCCCCCCCCCWWCCKK............................................",
    "KAAAWWCCCCCCCCCCCCWWCCKK..........................................",
    "KAKAAAWWCCCCCCCCCCCCWWCCKK........................................",
    "KKWAKAAAWWCCCCCCCCCCCCWWCCKK......................................",
    "KKWKBKKAAAWWCCCCCCCCCCCCWWCCKK....................................",
    "KKWKBBBKKAAAWWCCCCCCCCCCCCWWCCKK..................................",
    "KKWBaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK................................",
    "KKWBaaaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK..............................",
    "KKWBaaaaaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK............................",
    "KKWBaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK..........................",
    "KKWBaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK........................",
    "KKWBaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCWWCCKK......................",
    "KKWBaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK....................",
    "KKWBaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK..................",
    "KKWBaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK................",
    "KKWBaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK..............",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK............",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK..........",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK........",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCCKK......",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCCCCCWK.....",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCCCCCWWAK.....",
    "KKWBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCCCCCWWAAAK.....",
    "KKWBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWCCCWWAAAAAK.....",
    "KAKKBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKKAAAWWWAAAAAAAK.....",
    "KAAAKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBKAAAAAAAAKKKAK.....",
    "KBAAASSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKAAAAAKKCCCKK.....",
    "KBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBAAAKKCCCCCCCKK...",
    "KBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKAKWWCCCCCCCCCKK.",
    ".KBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSSWWCCCCCCCAWK",
    "..KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSAASWWCCCAAAAK",
    "....KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSSSAASWAAAAAAK",
    "......KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSSSSSAACAAAAAK",
    "........KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "..........KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "............KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "..............KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "................KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "..................KKBBBBBCCKKSSaaaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "....................KKBBBBBCCKKSSaaaaaaaaaaaaaaaaBKKSSSSSSSCAAAAAK",
    "......................KKBBBBBCCKKSSaaaaaaaaaaaaaaBKKBBSSSSSCAAAAAK",
    "........................KKBBBBBCCKKSSaaaaaaaaaaaaBKKBBBBSSSCAAABBK",
    "..........................KKBBBBBCCKKSSaaaaaaaaaaBKAKKBBBBSCABBBBK",
    "............................KKBBBBBCCKKSSaaaaaaaaBKAAAKKBBBBBBBKK.",
    "..............................KKBBBBBCCKKSSaaaaaaBKAAAAAKKBBBKK...",
    "................................KKBBBBBCCKKSSaaaBBKAAAAAAAKKK.....",
    "..................................KKBBBBBCCKKSSBBBKAAAAAAAAAK.....",
    "....................................KKBBBBBCCKKSKKAAAAAAAAAAK.....",
    "......................................KKBBBBBCCKAAAAAAAAAAABK.....",
    "........................................KKBBBBBCCAAAAAAAABBBK.....",
    "..........................................KKBBBBBBAAAAABBBBK......",
    "............................................KKBBBBBBABBBBKK.......",
    "..............................................KKBBBBBBBKK.........",
    "................................................KKBBBKK...........",
    "..................................................KKK............."
  ] };
  const cell = { x: 5, y: 12, rows: [
    "V......",
    "VVV....",
    "VLLVV..",
    "VLYLLVV",
    "VLYYYLV",
    "VLLYYLV",
    "VLLLLLV",
    "VLLLLLV",
    "VLLLLLV",
    "VLLLLLV",
    "VLLLLLV",
    "VLLLLLV",
    "VUULLLV",
    "VUUUNLV",
    "VUUUNNV",
    "VUUUNNV",
    "VUUUNNV",
    "VVVUNNV",
    ".VVVVNV",
    "...VVVV",
    ".....VV"
  ] };
  const bolt = { x: 11, y: 8, rows: [
    "......................K..........",
    ".....................KGK.........",
    "....................KYGOK........",
    "...................KYYGOK........",
    "..................KYYGOOK........",
    ".................KHYYGOK.........",
    "................KHYWYGOK.........",
    "................KYWWYGOK.........",
    "...............KYWWYGOOK.........",
    "..............KYYWWYGOK..........",
    ".............KGYWWYYGOK..........",
    "............KGYWYWYYGOK..........",
    "...........KHYWYWYYGOOK..........",
    "..........KHYYWYWYYGOK...........",
    "..........KYYWYWYYYGOK...........",
    ".........KGYWYYWYYYGOK...........",
    "........KGYWYYWYYYGOOK...........",
    ".......KGYWYYYWYYYGOK.....KKKKKK.",
    "......KGYYWYYYYYYYGOKKKKKKOOOOOOK",
    ".....KGYYWYYYYYYYYGOOOOOOOOGGGOK.",
    "....KHGYWYYYYYYYYGOOOGGGGGGGGOK..",
    "...KHGYYYYYYYYYYYYYYYYYYYYGGOOK..",
    "...KGYYYYYYYYYYYYYYYYYYYGGGGOK...",
    "..KGGGGGGGGGGGGYYYYYYYGGGYGOK....",
    ".KHOOOOOOOOOOOOYYYYGGGGGYGOK.....",
    "KHHHHHHHOOOOOOOYYGGGGGGYGOK......",
    "KHHHHHHHHHHHHOGGGGGGGGGYOK.......",
    ".KKKKKHHHHHHHOGGGGGGGGYGOK.......",
    "......KKKKKHOOGGGGGGGYGOK........",
    "..........KHOOGGGGGGYGOK.........",
    ".........KHHOGGGGGGYGOK..........",
    ".........KHHOGGGGGGYGK...........",
    ".........KHHOGGGGGYGOK...........",
    ".........KHOOGGGGYGOK............",
    ".........KHOGGGGYGOK.............",
    "........KHHOGGGYGOK..............",
    "........KHHOGGGYGK...............",
    "........KHHOGGYGOK...............",
    "........KHOGGYGOK................",
    "........KHOGGGOK.................",
    ".......KHHOGGOK..................",
    ".......KHHOGGK...................",
    ".......KHHGGK....................",
    ".......KHOGOK....................",
    ".......KHOOK.....................",
    "......KHHOK......................",
    "......KHHK.......................",
    "......KHK........................",
    ".......K........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    paint(shell);
    const charge = (t+24)%48;
    const count = Math.min(5,1+Math.floor(charge/7));
    for (let i=0;i<count;i++) paint(cell,i*8,i*4);
    paint(bolt,0,charge>=29 && charge<34 ? -1 : 0);
    if (charge>=28 && charge<=34) star(32,9,3-Math.abs(charge-31),"W");
    return canvas;
  };
})();
return battery_iso;
}
]);
