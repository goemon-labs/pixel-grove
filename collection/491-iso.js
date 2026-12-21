window.pixelBatch("491-iso",[
function(){
const glassblower_iso = (() => {
  // ガラス職人　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    s: "#f39964", t: "#ffdab3", h: "#512531", o: "#ff6b22",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff"
  };
  const artisan = { x: 0, y: 0, rows: [
    "............KKKKKKKKK....................",
    ".........KKKOOOJJHHHHKKK.................",
    "........KOTHHJJJJJJHHHHJK................",
    "......KKHHHJJJOOJJJJJJHHHKKKKKKKK........",
    ".....KOHHJJJOTTTOOOJJJJJJHHHHHHHHK.......",
    "....KOHJJJOTTOOOTTOOOOJJJJJJHHHJHK.......",
    "...KOHJJOTTOOOOOOOOTTOOOJJJJOOOJK........",
    "..KOHHJOOOOOOOOOOOOOOTTTOOOOOOJJK........",
    "..KHHJJJJJJJJOOOOOOOOOOOOOOOOJJHHK.......",
    ".KHHHJJJJJJJJJJOOOOOJJJOOOOOJJJHHHK......",
    "KHHHJJJJJJJJJJJJOOOJJJJJJJJJJJJJJHK......",
    "KHHHJJJJJJJJJJJJJJOJJJJJJJJJJJJKJJHK.....",
    "KHHJJJHHJJJJJJHJJJJJJHHHJJJJJKKSKKHHK....",
    "KOHJHHHHHHJJJJHHHJJKJHHHHHJJKAAAASKK.....",
    "KOHHHHHHHHHHJJHHKKKSKKKIHHHKAAKKASBK.....",
    "KOHHDBBDHHHHHHIKAAAAASSKttHKAKKAWASK.....",
    "KOHHDDDBBBBHHHKAAKKKAKSSKtKAAKAAAKSBK....",
    "KOOHDDDDDDDBBKAAKKKAWAKSBKKAAKAAAKBBK....",
    "KJOHHHDDDDDDKSAKKAAAAKKKBDKSAAAAKSBDK....",
    "KJOHHHHHHDDDKSAKAAAAKKKKBDKSAAAKSKBDK....",
    "KJJOtttHHHHsKSAAAAAKKSKKBDKSSAKSKKBDK....",
    "KJJttttHtttsKSAAAKKKSKKKBDKKBKKKKKDK.....",
    ".KJttttHHHtsKBSAKKKSKKKKDDKKBBKKKDDK.....",
    ".KHtttHtttsssKBSKKKKKKKDDKIsKDDDDDKK.....",
    "..KsttttssssHHKBBKKKKKDDKsssHKKDKKHK.....",
    "..KssssssssHHHtKDDDDDDDKtHHHsssKHHK......",
    "...KssssssHHHttPKKKDKKKtttsHHHHHHHK......",
    "....KHHHHHHHtttPPPPKttttssHHHHHHHK.......",
    "....KKhHHHHsttttttttttsssssHHHHHKKK......",
    "...KWWKKhHHHssssssssssssssHHHHHKSSSK.....",
    "..KCWWWWKhhhhsssssssssssHHHHHHKWWCSSK....",
    "..KCWWWWWKKKhhHHsssssHHHHHHHHKWWWWCSSK...",
    ".KSCWWWWWWWWKKKKHHHHHHHHHHHKKWWWWWWCSSK..",
    ".KSCWWWWWWWWCAAJKKKKKKKKKKKJJHWWWWWWASSK.",
    ".KSCWWWWWWWWCAASJJJJJJJJJJJJJHWWWWWWCSSBK",
    ".KSCCWWWWWWWWAAAAAJJJGGJJJJJJJHWWWWWASSBK",
    "..KSCWWWWWWWWWWWWAAAAGGJJJJJJJHCWWWCASSBK",
    "..KSCWWWWWWWWWAWWWWWAAJJJJJJJJHHACAAASSBK",
    "..KSCWWWWWWWWWAWWWWWWAAJJJJJJJJHAAAASSBBK",
    "..KSCCWWWWWWWWAWWWWWWCAAJJJJJJJHSSSSSBBK.",
    "...KSCWWWWWWWAWWWWWWWCAAJJJJJJJHHBBBBBK..",
    "...KSCCWWWWWWAWWWWWWWCAASHHHHJJHHBBBBK...",
    "....KSCCCWWWWAWWWWWWWCAASTTTHJJHHKKKK....",
    "....KSSCCCCCCAWWWWWWCCAASJJJHJJHHK.......",
    ".....KSSACCCCCACCCCCCAASJJJJHJJHHHK......",
    "....KBKSSSAAACACCCCCAASSJJJJHJJHHHK......",
    "....KBBKKSSSSSAAAAAAASSJJJHHJTJHHHK......",
    "....KBBBBKHSSSSSSSSSSTTHHHJTTHHHHK.......",
    "....KBBBBBKKHHHSSSSSOHHTTTTHHHHKKK.......",
    "....KBBBBBBBKKHHHHJJJOJHHHHHHKKTJHK......",
    "....KBBBBBBBBBKKHHHHJJJHHHHKKJJJHHhK.....",
    "....KBBBBOOOJJBKKKHHHHHHHKKJJJJJHHhK.....",
    "....KBOOOOOTTOJJHKKKHHHKKJJJJJHHHhhK.....",
    "....KOOOOOOOOTTTJHK.KKKJJJJHHHHHhhK......",
    "...KJOOOOOOOOJJJHHhKKDHHHHHHHhhhhDDK.....",
    "...KJJOOOOOJJJJJHHhK.KDDDhhhhhDDDDK......",
    "...KJJJJJJJJJJHHHhhK..KDDDDDDDDDDDK......",
    "....KHJJJJJHHHHHhhK....KKDDDDDDDKK.......",
    "....KDHHHHHHHhhhhDDK.....KKKKKKK.........",
    ".....KDDDhhhhhDDDDK......................",
    "......KDDDDDDDDDDDK......................",
    ".......KKDDDDDDDKK.......................",
    ".........KKKKKKK........................."
  ] };
  const puff = { x: 14, y: 24, rows: [
    "...IIIIIIt...",
    ".IIIFFFFIIts.",
    "IIIPPPPIIItts",
    "IIIPPPPIIttss",
    "tIIIIIttttsss",
    ".stttttsssss.",
    "...sssssss..."
  ] };
  const pipe = { x: 15, y: 23, rows: [
    ".............K......................",
    "............KKKK....................",
    "...........KKSKKKK..................",
    "..........KKCSSSKKKK................",
    ".........KKBBCCSSSKKKK..............",
    "..........KKBBSCCSSIItKK............",
    "...........KKBBBStIIItttKK..........",
    "............KKBBBIIsItttKKKKKKK.....",
    ".............KKKtIIIssttHSKKKKKK....",
    "..............KKttttttssHSSSOOOKK...",
    "..............KKtttttttsHCCSOOOKK...",
    ".............KtttHttttsHBBSOOOOSKK..",
    "............KttttsHsssHHBBBOOOOSSKK.",
    ".........KKKtttttttHHHHHKKOOOOSSBBKK",
    "...KKKKKKstttttttttssHHKKKOOOOBBBKK.",
    "..KIIIItttttttttttssHHK.KKOOOKBBKK..",
    ".KIIIIIIttttttttssHHHK...KKKKKKKK...",
    "KtIIIIItsttstttssHHHK.....KKK.KK....",
    "KtIIIItttststtssHHKK................",
    "KttttttttssHssHHHK..................",
    "KtttttttttsHHHHHK...................",
    "KsttttttssHHHHKK....................",
    ".KstttsssHHKKK......................",
    "..KHsssHHHK.........................",
    "...KKKKKKK.........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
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
    const k=(t+29)%72;
    const breath=Math.min(1,Math.max(0,k/18),Math.max(0,(39-k)/8));
    paint(artisan);
    if(breath>.4)paint(puff,Math.round(2*breath)-1);
    paint(pipe);
    const size=2+Math.round(6*Math.min(1,k/25,(72-k)/13));
    const x=45+size,y=36+Math.round(size/2);
    const cool=Math.round(19*Math.min(1,Math.max(0,(k-32)/16)));
    for(let j=-size;j<=size;j++)for(let i=-size;i<=size;i++){
      const d=i*i+j*j;
      if(d>size*size+size/2)continue;
      const cold=cool>size-i;
      const light=(i+1)**2+(j+2)**2<(size-2)**2;
      const shade=j+i>size*.75;
      const tint=cold?(light?"n":shade?"S":"d"):(light?"G":shade?"J":"o");
      dot(x+i,y+j,d>(size-1)**2?"K":tint);
    }
    if(size>=4)star(x-2,y-2,size>6?2:1,cool<8?"Y":"W");
    if(k>47&&k<56)star(x+4,y+3,2,"W");
    return canvas;
  };
})();
return glassblower_iso;
},
function(){
const teapotspirit_iso = (() => {
  // 化け急須　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", Z: "#10959a", X: "#3bd7bf", F: "#fff7c5",
    z: "#9cffe7", Q: "#0b5263"
  };
  const feet = { x: 12, y: 48, rows: [
    "..........................KKKKKKK.....",
    "........................KKXzzzXXZKK...",
    ".......................KzzzzzzzXXZZK..",
    ".....KKKKKKK..........KzzzzzzzzzzXZQK.",
    "...KKXzzzXXZKK.......KXzzzzzzzXXXZZQQK",
    "..KzzzzzzzXXZZK......KXXXXXXXXXXZZZQQK",
    ".KzzzzzzzzzzXZQK.....KZXXXXXXXZZZQQQQK",
    "KXzzzzzzzXXXZZQQK.....KZZZZZZZZZQQQQK.",
    "KXXXXXXXXXXZZZQQK......KQQQQQQQQQQQK..",
    "KZXXXXXXXZZZQQQQK.......KKQQQQQQQKK...",
    ".KZZZZZZZZZQQQQK..........KKKKKKK.....",
    "..KQQQQQQQQQQQK.......................",
    "...KKQQQQQQQKK........................",
    ".....KKKKKKK.........................."
  ] };
  const kettle = { x: 0, y: 12, rows: [
    ".......................KKKKKKKKKKKKK.............................",
    "....................KKKKKKKKKKKKKKKKKKK..........................",
    ".......KKKKKKKK...KKKKKFFFFFFFFFFFFFKKKKK........................",
    ".....KKzzzXXXXXKKKKKFFFFYKKKKKKKKKYFFFFKKKK......................",
    "....KzzzzXzzzzXXKKFFFKKKKKKKKKKKKKKKKKFFFKKK.....................",
    "...KXXzzzzXXXXzKFFFKKKKKKQQQQQQQQQKKKKKKFFFKK........KKKKKK......",
    "..KXXXzXXXXXXXKFFYKKKQQQQQQQQQQQQQQQQQKKKYFFKK......KKKKKKKK.....",
    "..KXXXzXXXXXXKFFYKKQQQQQQQQQQQQQQQQQQQQQKKYFFKK....KKYYYYYYKKK...",
    ".KXXWWXXXXXKKKFFKKQQQQQQQQQQQQQQQQQQQQQQQKKFFKK...KKYWWWWQYYKKK..",
    ".KXXWWXXXXK.KKYYKQQQQQQQQQQQQQQQQQQQQQQQQQKYYKK...KKYYQQQQQQYYKK.",
    ".KXXWWXXXK..KKYYKQQQQQQQQQQQQQQQQQQQQQQQQQKYYKK...KKOYQQQQQQQYKK.",
    ".KXXzXXXK...KKYYYQQQQQQQQQQQQQQQQQQQQQQQQQYYYKK...KKOYYQQQQQQYYKK",
    "KXXXzXXXK...KKGYYYQQQQQQQQQQQQQQQQQQQQQQQYYYHKKK...KKOOYYQQQQYYKK",
    "KXXzXXXXK...KKOGYYYQQQQQQQQQQQQQQQQQQQQQYYYHHKZKK...KKOOYYYYYYOKK",
    "KXXzXXXK...KKKOOYYYYYQQQQQQQQQQQQQQQQQYYYOOHHKZZKK..KKQOOOOOOOOKK",
    "KXXzXXXK..KKXXKOGGYYYYYYYQQQQQQQQQYYYYYOOHHHKZZZZKK.KKQXzXOOOQKK.",
    "KXXXXXXK.KKXXXXKGGGGYYYYYYYYYYYYYYYYGGGHHHHKXZZZZQKKKKQXzXZZQKK..",
    ".KZXXXXK.KKXXXzzKKGGGGGYYYYYYYYYYYGGOOOHHKKXKKKZZZKKKQZzXXZZQKK..",
    ".KZZZZXKKKXXXXzzWzKKGGGGGGGGGGGGGGOOOOOKKXXKQQQKKKKQQZXzXZZZQKK..",
    ".KZZZZZKKKXXXXzWzzzzKKKGGGGGGGGGGGOOKKKXXKKKQZZZQQQQZXzXXZZQQKK..",
    ".KZZZZZKKKXXXzzzzzzXXXXKKKKKKKKKKKKKXXXXKWWWKZZXXZZZXzXXZZZQQKK..",
    "..KZZZZZKKXXXzzzzzXXXXXXXKKWWWKKXXXXXXXKWWWWWKZZXXXXzXXZZZZQQKK..",
    "..KZZZZZKXXXXXXzzzXXXXXXXKWWKKKKXXXXXXXKWWKKKKZZXXXzXXXZZZZQKK...",
    "...KZZZZKXXXXXZXXXXXXXXXKWWKKWKKKXXXXXXKWWKKKKZZZXXXXXZZZZQQKK...",
    "...KZZZZKXXXXXZXXXXXXXXXKWWKKKKKKXXXXXXKWWKKKKZZZXXXXZZZZZQQKK...",
    "....KQQQKXXXXXZXXXXXXXXXKWWKKKKKKXXXXXXKWWWKWKZZZZZZZZZZZQQKK....",
    ".....KQQKXXXXXXZXXXXXXXXKWWKKKKKKXXXXXXXKWWWKZZZZZZZZZZZQQKK.....",
    "......KQQKXXXXXZXXXXXXXXKWWKKKKKKXXXXXXZZKKKPPPPZZZZZZQQQQKK.....",
    ".......KQKXXXXGZXXXXXXXXXKWWKKKKXXXXXXZZZZZZPPPPZZZZZQQQQKK......",
    "........KKZXXXXGXXXXPPPPPKKWWWKKXXXXXZKZZZZZZZQZZZQQQQQQKK.......",
    "........KKZXXXXXGXXXPPPPPXXKKKXXXXKZZKZZZZZZZQQQQQQQQQKKK........",
    ".........KKZZXXXXGGXXXXXXXXXXXXXXZZKZKZZZZZZQQKQQQQQKKKK.........",
    ".........KKZZZXXXXZGXXXXXXXXXXXZZZZZKZZZZZZQQQKQQKKKKK...........",
    "..........KKZZZZZXXXGGXXXXXXZZZZZZZZZZZZZQQQQGGKKKKK.............",
    "...........KKZZZZZZZZZGGYYZZZZZZZZZZZZZZQQQGGQQQKK...............",
    "............KKZZZZZZZZZZZGYYYZZZZZZZZZQQQGGZZQQKK................",
    ".............KKZZZZZZZZZZZZZZYYYYYYYYYGGGZZQQQKK.................",
    "..............KKQZZZZZZZZZZZZZZZZZQZZZZQQQQQQKK..................",
    "...............KKQQZZZZZZZZZZZQQZZZQQQQQQQQQKK...................",
    "................KKKQQQQQQQQQQQQQQQQQQQQQQQKKK....................",
    ".................KKKKQQQQQQQQQQQQQQQQQQQKKKK.....................",
    "...................KKKKQQQQQQQQQQQQQQQKKKK.......................",
    ".....................KKKKKKKKQQQKKKKKKKK.........................",
    ".......................KKKKKKKKKKKKKKK...........................",
    ".............................KKK................................."
  ] };
  const cap = { x: 13, y: 5, rows: [
    "..............KKKKK..............",
    ".............KHHHHHK.............",
    "............KHYFFYGHK............",
    "...........KHFFFFYYGHK...........",
    "...........KHFWWFYYGHK...........",
    "..........KHYFWWFYYGOHK..........",
    "........KKKHYYYYYYGGHHKKK........",
    "......KKzzzHGYYYYGGOHHXXZKK......",
    "....KKzzzzzzHGGGGGOHHXXXXXZKK....",
    "...KXzzzzzzzHOOOOOHHHXXXXXXZZK...",
    "..KXzzzzWWWWzHHHHHHHzXXXXXXZZZK..",
    ".KXzzzzzWWWWzzHHHHHzXXXXXXZZZZQK.",
    ".KXXzzzzzzzzzzzzzzXXXXXXXXZZZZQK.",
    ".KXXXzzzzzzzzzzXXXXXXXXXXZZZZQQK.",
    "KFXXXXXXXXXXXXXXXXXXXXXZZZZZQQQFK",
    "KYZXXXXXXXXXXXXXXXXXXZZZZZZQQQQYK",
    "KYYZZXXXXXXXXXXXXXZZZZZZZQQQQQYYK",
    "KOYYZZGGZZZZZZZZZZZZZZZQQGGQQYYHK",
    "KOYYYYZZGGZZZZZZZZZZQQQGGQQYYYYHK",
    ".KOYYYYYQQGGGGGGGGGGGGGQQYYYYYHK.",
    ".KOOGYYYYYYYQQQQQQQQQYYYYYYYHHHK.",
    "..KOGGGYYYYYYYYYYYYYYYYYYYHHHHK..",
    "...KKGGGGGGYYYYYYYYYYYOOOOHHKK...",
    ".....KKGGGGGGGGGGGGGGOOOOOKK.....",
    ".......KKKKGGGGGGGGGGOKKKK.......",
    "...........KKKKKKKKKKK..........."
  ] };
  const steam = { x: 28, y: 14, rows: [
    ".......BBBBB.......",
    "....BBBWWWWWBBB....",
    "..BBWWWWWWWWWWWBB..",
    ".BWWWWWBBBBBWWWWWB.",
    "BWWWWBB.....BBWWWWB",
    "BWWWB.........BWWWB",
    "BWWWWBB.....BBWWWWB",
    "BAWWWWWBBBBBWWWWWAB",
    ".BAAWWWWWWWWWWWAAB.",
    "..BAAAAWWWWWAAAAB..",
    "...BBBAAAAAAABBB...",
    "......BBBBBBB......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const k=(t+12)%60;
    const hop=n=>n<0||n>12?0:1-((n-6)/6)**2;
    const lift=hop(k-4)+.67*hop(k-16)+.4*hop(k-28);
    const dy=Math.round(1.2*Math.sin(Math.PI*k/15));
    paint(feet);
    paint(kettle,0,dy);
    turn(cap,29,20,.26*lift*Math.cos(k*Math.PI/9)*180/Math.PI,0,dy-Math.round(6*lift),true);
    if(k>=9&&k<34){
      const u=(k-9)/25;
      paint(steam,Math.round(6*Math.sin(u*Math.PI)),5-Math.round(17*u));
      if(k<20)disc("W",36,24-Math.round(10*u),1);
    }
    return canvas;
  };
})();
return teapotspirit_iso;
},
function(){
const flyingfish_iso = (() => {
  // 波間のトビウオ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", W: "#fffefd",
    P: "#ff8980", q: "#363047", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", Z: "#10959a", d: "#64ceff", n: "#bcf4ff"
  };
  const farFin = { x: 11, y: 0, rows: [
    ".KKKKK..........................",
    "KaaaaaKKKKKK....................",
    ".KaaaaaaaaaaKK..................",
    "..KacccaaaaaaaKKK...............",
    "...KaccddccccaaaaKKK............",
    "...KaaccdddccccbcaaaKK..........",
    "....KaaccdddndccbccaaaKK........",
    ".....KaaccdddnnddbcccaaaK.......",
    "......KaaccdddnnddbbcccaaK......",
    ".......KaaccdddnnnWdbcccaaK.....",
    "........KaaccdddnnnWdbcccaaK....",
    ".........KaaccdddnnnWdbcccaK....",
    ".........KaaaccdddnnnWdbccaaK...",
    "..........KaaaccddnnnWdbcccaaK..",
    "...........KaaaacddnnnWdbcccaK..",
    "............KaaaacddnnnWbdccaaK.",
    ".............KaaaacddnnndbccaaK.",
    "..............KaaaacddnndbccaaK.",
    "...............KKaaacddnndbccaK.",
    ".................KaaacddncbccaaK",
    "..................KaaacddccccaaK",
    "...................KKaacdccccaK.",
    ".....................KaacccaaaK.",
    "......................KaaaaaaK..",
    ".......................KKaaaaK..",
    ".........................KaaK...",
    "..........................KK...."
  ] };
  const fish = { x: 0, y: 2, rows: [
    ".....K.......................................................",
    "....KaK......................................................",
    "....KaaK.....................................................",
    "....KaaK.....................................................",
    "....KacaK....................................................",
    "....KaccK....................................................",
    "....KaccaK...................................................",
    "...KaadccK...................................................",
    "...KaadccaK..................................................",
    "...KaaadccK..................................................",
    "...KaaadccaK.................................................",
    "...KaaadcccK.............KKKKKKKKK...........................",
    "....KaacdccaK....KKKKKKKKaaaaaaaaaKKKK.......................",
    "....KaaadcccK..KKaaaabbbbcccccccccaaaaKKKK...................",
    ".....KaaadccaKKbbbbcccccnnnnnnnnnncccccccaKKK................",
    ".....KaaaadbbbbccccdddddddddddddddnnnncccccaaKK..............",
    "......KaaccaabbbbbccccddddddddddddddddnnnccccbaKK............",
    ".....KaaccccaaAbbbbbbbccccccddddddddddddddddcccbaK...........",
    ".....KaccccccaaAAAbbbbbbbbccccccccdddddddddddccccaKK.........",
    "....KaacccccaaKaAAAAbbbbbbbbbbcccccccccddddddddqqqbaKK.......",
    "...KaacccccaaK.KaaAAAWWbbbbbbbbbbbbccccccccccdqqWWqbaaK......",
    "..KaaccccaaaK...KaaAAAWWWbbbbbbbbbbbbbbccccccqqqWWqqcbaK.....",
    "..KaccaaaaaK.....KaaAAAAWWWWWbbbbbbbbbbbbbBccqqqqqqqccbaK....",
    ".KaaaaaaKKK.......KKaAAAAWWWWWWWWWbbbbbbbBbbbqqqqqqqcccbK....",
    "KaaaKKKK............KaAAAAWWWWWWWWWWWWWbbBbbbqqqqqqqbcccaK...",
    ".KKK.................KaAAAAAWWWWWWWWWWWWBWWWbqqZZZqqbbbbbaK..",
    ".....................KbbAAAAAWWWWWWWWWWWBWWWWWqqqqqbbbbbbbaK.",
    "....................KbbbbaAAAAWWWWWWWWWWBWWWWWWqqqWWbbbbbbaK.",
    "....................KbbKKKaAAAAAWWWWWWWWBWWPPPPPWWWWWWWqqqqaK",
    ".....................KK...KaAAAAAAWWWWWWWBWPPPPPWWWWWqqWWAAaK",
    "...........................KKaAAAAAAAWWWWBWWWWWWWWWWWWWWAAaaK",
    ".............................KaaaAAAAAAAWWBWWWWWWWWWWWWAAAaK.",
    "..............................KKaaaaAAAAAAAWWWWWWWAAAAAAAaaK.",
    "................................KKKaaaaAAAAAAAAAAAAAAAAaaaK..",
    "...................................KKKaaaaaaaAAAAAAAaaaaKK...",
    "......................................KKKaaaaaaaaaaaaaKK.....",
    ".........................................KKKKKKKKKKKKK......."
  ] };
  const nearFin = { x: 0, y: 22, rows: [
    "...........................KKK.........",
    "........................KKKaaaKKK......",
    "....................KKKKaacccbaaaKKK...",
    "..................KKaaaadddnnncccbaaKK.",
    "................KKaaacdnWWnnnddddddbaaK",
    "..............KKaabcnWWWnnndddddddbaaK.",
    ".............KaabcnWWnnnndddddcddbaaK..",
    "...........KKabcdnnnnnndddddccdccaaK...",
    ".........KKabcdnnnnnddddddccddccbaaK...",
    "........KaabddnnnnddddddccddccdbaaK....",
    "......KKabddnnnnddddddcccdccddbaaK.....",
    ".....KaabddnnnddddddcccddcbdbbaaK......",
    "....KabddnnnddddddcbbddbbddbaaKK.......",
    "..KKbdddnnddddbbbddddbbbdaaaKK.........",
    ".KabddddbbbbbbdddbbbaaaaaaKK...........",
    "KaaaaaabbbbbbbaaaaaaaKKKKK.............",
    ".KKKKKaaaaaaaaKKKKKKK..................",
    "......KKKKKKKK........................."
  ] };
  const swell = { x: 0, y: 41, rows: [
    ".................................................aa..........",
    ".........a..................................aaa.annaaaa......",
    "........abaaa..............................aWWWannnWWWnaaa...",
    ".......abcWWWaa....a......................aWWWWWnWWWWWWWnna..",
    "......abWWWWWWWa.aaWaa...................aWWWWWWWWWWWWWWWnna.",
    ".....abWWWWWWWWWaWWWWWa.................anWWWWWWWWWWWWWWWnnna",
    "....abnWWWWWWWWWnWWWWWa................annWWWWWWWWWWWWWWWnna.",
    "...abnnWWWWWWWWWnWWWWWnaa..............annnWWWWWnWWWWWWWnba..",
    "..annnWWWWWWWWWnnnnWWWnnna............annWWnWWWnnnnWWWnnbba..",
    ".annWWnnnnWWWnnnnnnnnnWWWnaaaaaa.....anWWnnnnnnnnnnnnnnccbba.",
    "annnnnnnnnnnnndddnnnnnnnnWWWWWWdaaaaaWWnnnnnnnnnnnnnnccccbba.",
    ".abbccddnnnnddddddddnnnnnnnnnnnWWWWWWnnnnnnnnnnnnnccccccccbba",
    "..aabbccdddddddddddddddddnnnnnnnnnnnnnnnnnnnddddddccccccccbba",
    "....aabbccddddddddddddddddddddddnnnnnndddddddddddcnnccccbbba.",
    "......abbbnnnddddnncccccccdddddddddddddddddddcccnnccccbbbaa..",
    ".......aabbbcnnnncccccccccbbbbbbdddddddccccccnnncccbbbbba....",
    ".........abbbbcccccbbbbbbbbbbbbbbbbbbbbbbbbnnccccbbbbbba.....",
    "..........aabbbbbbbbbbbbbaaaaabbbbbbbbbbbbbbbbbbbbbbbaa......",
    "............aabbbbaaaaaaa.....aaabbbbbbbbbbbbbbbbaaaa........",
    "..............aaaa...............aaaabbbbbaaaaaaa............",
    ".....................................aaaaa..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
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
    const t = frame % 60;
    const k=(t+27)%60;
    const u=Math.max(0,Math.min(1,(k-5)/46));
    const air=Math.sin(u*Math.PI);
    const fold=(1-Math.min(1,1.8*air))**2;
    const dy=Math.round(21*(1-air));
    const pitch=-.24*Math.sin(2*Math.PI*u);
    turn(farFin,35,24,(pitch-.53*fold)*180/Math.PI,0,dy,true);
    turn(fish,35,24,pitch*180/Math.PI,0,dy,true);
    turn(nearFin,35,24,(pitch+.4*fold)*180/Math.PI,0,dy,true);
    const bob=Math.round(Math.cos(k*Math.PI/10));
    each(swell,(x,y,c)=>dot(x+Math.round(Math.sin(k*Math.PI/15+y/3)),y+bob,c));
    for(let i=0;i<5;i++){
      const age=k-(i<3?4:44)-2*(i%3);
      if(age<0||age>12)continue;
      const y=49-Math.round((3+i%2)*age*(1-age/12));
      const x=(i<3?12:35)+i*3+Math.round((i%2?1:-1)*age*.6);
      disc("c",x,y,2);
      disc("n",x,y-1,1);
    }
    return canvas;
  };
})();
return flyingfish_iso;
},
function(){
const kaleidoscope_iso = (() => {
  // 魔法の万華鏡　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", p: "#ff90b5", u: "#ffcedc", F: "#fff2ce",
    n: "#bcf4ff", f: "#49266a"
  };
  const barrel = { x: -1, y: 2, rows: [
    "...........................................KKK...................",
    ".......................................KKKKFFFKKKK...............",
    ".....................................KKFFFFFFFFFFYKKK............",
    "...................................KKFFFFFFFFFFYYYYYYK...........",
    ".................................KKFFFFFFFFFFFYYYYYYYYKK.........",
    "................................KFFFFHHHHHHHHFYYYYYYYYYGK........",
    "...............................KFFHPRRRRRRRRHHHYYYYYYGGGGK.......",
    "..............................KFPFFFFFFFFREEEEHHHYYYGGGGGGK......",
    "............................KKFPRRRRRRRHFYYEEEEEHHHGHGGGGGGK.....",
    "..........................KKPPRRRRRRRREEEHYYYEEEEEHHHGGGGGGK.....",
    "..................KKKKKKKKPPRRRRRRRREEEEEEEHYHHEEEHGHGGGGGGOK....",
    "...............KKKFFFFFFFFFRRRRRRREEEEEEEEEEEHGGHHGGHHGGGOOOOK...",
    "............KKKFHHHHHFFFFFFYYYHFEEEEEEEEEEEEEEHGFGGGHHGGOOOOOK...",
    "..........KKHHHFFFFFFFFHHYYYYYYYHYEEEEEEEEEEEEEHGFGGGHHGOOOOOOK..",
    ".........KHHFFFFFFFFFFFFFFHHYYYYYHHYEEEEEEEEEEHGGGFGGGGHHOOOOOK..",
    ".......KKHFFFFFOOOOOOOOFFFFFHYYYYGGHHGEEEEEEEHGGGGGGGHHHOOOOOOK..",
    "......KHHFFFOWWKKKKKKKKOOOFFFFHGGGGGHHGEEEEEHHHHHGGGHMMHHOOOOOOK.",
    ".....KHFFFFWWKKbbbbbbbbbKKOOFFFHGGGGGHHGEEEEEMMMMHGHMMMMHOOOOOHK.",
    ".....KFFWWWKKbbbbbbbbbbbbbKKOFYYHGGGGGHHGEEMMMMMMHGHOMMMHOOOHHHK.",
    "....KHFFWWKbbbbaaaaaaaaabbbbKOOYYHGGGGEHGMMMMMMMMMHHOMMMHHOHHHHK.",
    "...KHFFWKKbbbaaaaaaaaaaaaabbbKOOYYHGGGOHHOMMMMMMMMHHOMMMMHOHHHHHK",
    "..KHFFFWKbbaaaaaaaaaaaaaaaaabbbKOYYHOOOOHHOMMMMMMMMHOHMMMHHHHHHHK",
    "..KHFFWKbbaaaaaaaaaaaaaaaaaaabbKOYYHOOOOMHOMMMMMMMMMHHMMMHHHHHHHK",
    "..KFFWKbbaaaaaaaaaaaaaaaaaaaaabbKOYYHOOOOHHOMMMMMMMMHHMMMHHHHHHHK",
    ".KHFFWKbbaaaaaaaaaaaaaaaaaaaaaabbKOYGOOOOMHOMMMMMMMMHHMMMHHHHHHHK",
    ".KFFOWbbaaaaaaaaaaaaaaaaaaaaaaaabbOYGHOOOOHOMMMMMMMMHHMMMHHHHHHHK",
    ".KFFWKbbaaaaaaaaaaaaaaaaaaaaaaaabbKOGGOOOOHHHMMMMMMMHHMMMHHHHHHK.",
    "KHFFWKbaaaaaaaaaaaaaaaaaaaaaaaaaabfOGGHOOOMHHMMMMMMMHHMMMHHHHHHK.",
    "KHFFWbbaaaaaaaaaaaaaaaaaaaaaaaaaaffKOGHOOOHHHMMMMMMMHHMMMHHHHHHK.",
    "KHFFKbbaaaaaaaaaaaaaaaaaaaaaaaaaaafKOGGOHHHHHMMMMMMMHHMMMHHHHHHK.",
    "KHFOKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffOGGHHHHHHMMMMMMMHHMMMHHHHHK..",
    "KHFOKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKGGHHHHHHMMMMMMMHHMMHHHHHHK..",
    "KHFOKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKGGHHHHHHMMMMMMMHMMMHHHHHK...",
    "KHFOKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKOGHHHHHHMMMMMMHHMMHHHHHK....",
    "KHFFKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKOGHHHHHHMMMMMMHMMMHHHHHK....",
    "KHFFKbbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKOGHHHHHHMMMMMHHMMHHHHHK.....",
    "KHFFObbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKOOHHHHHHMMMMMHMMHHHHHK......",
    ".KFFOKbaaaaaaaaaaaaaaaaaaaaaaaaaaaffKOOHHHHHMMMMMHMMHHHHHK.......",
    ".KHFOKbbaaaaaaaaaaaaaaaaaaaaaaaaaaffKOOHHHHHMMMMHMMHHHHKK........",
    ".KHFFObfaaaaaaaaaaaaaaaaaaaaaaaaaafKOGOHHHHMMMMHMMHHHKK..........",
    "..KFFOKffaaaaaaaaaaaaaaaaaaaaaaaaffKOGOHHHHMMMHMOHHKK............",
    "..KHFFOffaaaaaaaaaaaaaaaaaaaaaaaaffKGOOHHHMMMHOKKKK..............",
    "...KFFOKffaaaaaaaaaaaaaaaaaaaaaaffKOGOHHHMMMKKK..................",
    "...KHFFOKffaaaaaaaaaaaaaaaaaaaaaffKGOOHHHMKK.....................",
    "....KHFFOKffaaaaaaaaaaaaaaaaaaaffKOGOHHHKK.......................",
    "....KHFFOKfffaaaaaaaaaaaaaaaaaffKOGOOHHHK........................",
    ".....KHYYOOKfffaaaaaaaaaaaaafffKKGOOHHHK.........................",
    "......KHYYOOKffffaaaaaaaaaffffKGGOOHHHK..........................",
    ".......KHYYYOKKfffffffffffffKKGOOOOHHK...........................",
    "........KHYYYOOKKfffffffffKKKGOOOOHHK............................",
    ".........KHYYYYOOOKKKKKKKKOOOOOOHHHK.............................",
    "..........KKHYGGGGOOOOOOOOOOOOOHHKK..............................",
    "............KHHGGGGGGGGGGOOOOHHKK................................",
    ".............KKKHHGGGGGGOOHHHKK..................................",
    "................KKKKHHHHHKKKK....................................",
    "....................KKKKK........................................"
  ] };
  const gem = { x: -4, y: -14, rows: [
    "....a....",
    "...ana...",
    "..annna..",
    ".acnWWua.",
    ".anWWWua.",
    "acnnuuupa",
    "acnpuuppa",
    ".cnppppa.",
    ".acnpppa.",
    "..cnppa..",
    "..acppa..",
    "...cpa...",
    "...aca...",
    "....a....",
    "....a...."
  ] };
  const hub = { x: 15, y: 31, rows: [
    "...KKK...",
    "..KYYGK..",
    ".KFFYYGK.",
    "KGFFYGGOK",
    "KGYYGGOHK",
    "KGGGGOOHK",
    ".KOOOOHK.",
    "..KHHHK..",
    "...KKK..."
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
    const a=t*Math.PI/36;
    const spread=.5-.5*Math.cos(2*a);
    paint(barrel);
    for(let j=0;j<6;j++){
      const angle=a+j*Math.PI/3;
      const radius=7.5*spread;
      const x=Math.round(Math.sin(angle)*radius);
      const y=-Math.round(Math.cos(angle)*radius);
      const spin=angle+Math.PI*spread;
      const dx=Math.round(Math.sin(spin)*7);
      const dy=-Math.round(Math.cos(spin)*7);
      turn(gem,0,0,spin*180/Math.PI,19+x-Math.round(spread*dx),35+y-Math.round(spread*dy));
    }
    paint(hub);
    if(t<8||t>65)star(7,20,2,"W");
    if(t>28&&t<40)star(34,45,2,"W");
    return canvas;
  };
})();
return kaleidoscope_iso;
},
function(){
const stewpot_iso = (() => {
  // ほかほかシチュー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", Y: "#fff28a", O: "#ca7026",
    H: "#733828", q: "#363047", i: "#ffce7e", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#a84d2f", r: "#ff8b23"
  };
  const pot = { x: -32, y: -20, rows: [
    "......................................................KKKK.......",
    "....................................................KKqqqqKK.....",
    "..................................................KKqqAABBqqK....",
    "................................................KKqqAAAAAABBqK...",
    "..............................................KKqqAAAAAAAAABBqK..",
    ".........................KKKKKKKKKKKKKKK....KKqqAAAAAABWWAAABDqK.",
    ".....................KKKKqqqqqqqqqqqqqqqKKKKqqAAAAAABBDDDWWABBqK.",
    "..................KKKqqqqWWWWWWWWWWWWWWWqqqqAAAAAABBDDDDDDAAABDqK",
    "................KKqqqWWVVVVVWWWWWWWWWWWWWWWWqqqABBDDDDqqqDAAABDqK",
    "...............KqqWWWWVLLLLUVHHHHHHHHHHHWWWVVVVVqDDDqqKKqAAABBDqK",
    ".............KKqWWWWWVLLLLLUUVIIIIIIIIIIHHVLLLLUVqqqKKKqAAAABDDqK",
    "............KqqWWWWHVVLLLLUUNNVIIIIIIIIIIVLLLLLUUVqqKKqAAAABBDqK.",
    "...........KqWWWWHHVULLLUUUNNNVFFFFFFFFIVVLLLLUUNNVWqqAAAABBDDqK.",
    "..........KqWWWHHIIVLLLNUNNNUNVVFFFFFFFVULLLUUUNNNVWWqAABBDDDqK..",
    ".........KqWWWHIIIIVLLLUUUNUNNVVFFFFFFFVLLLNUNNNUNVVWWqBBDDDqK...",
    "........KqWWWHIIIFFVUUUUNNVNNNVVFFFFFFFVLLLUUUNUNNVVWWWqDDqqK....",
    "........KqWWHIIIFrrVVNNNNVVNNVVFFFFFFFFVUUUUNNVNNNVVHWWqDqKK.....",
    ".......KqWWWHIFrrTTTVVVVVVVVVVVFFFFFFFFVVNNNNVVNNVVIHWWWqK.......",
    ".......KqWWHIiiTTrrrTTVVNNNNVVFFFFFFFFFFVVVVVVVVVVVIIHWWqK.......",
    ".......KqWWHIOOiirrriWWVNNVVFFFFFFFFFFFrrrVVNNNNVVFFIHWWqK.......",
    ".......KqCCHIOOOOiiiTTTWWWWWFFFFFFFFFrrTTWWVNNVVFFFFIHCCqK.......",
    ".......KqCqqqJJOOOrTTTJJFFFFFFFFFFFiiTTrrrTWWWWWFFFFIHCCqK.......",
    "......KKqqAABWJJJOrTJJJJFFFFFFFFFFFOOiirrriiTTFFFFFFIHCCqK.......",
    "....KKqqAAAAABWWWWWWWFFFFFFFFFFFFFFOOOOiiiTTTTFFFFFFHCCCqK.......",
    "...KqqAAAAAABBDqFWFFFFFFFFFFFFFFFFFJJOOOrTTTJJFFFFFIHCCDqK.......",
    "..KqAAAAAABBDDDqFFFFFFFFFFFFFFFFFFFWJJJOrTJJJJFFFFFHCCCDqK.......",
    ".KqAAAAABBDWDDqIFFFWWFFFFFFFFFFFFFFFWWWWWWWFFFFFFIHCCCDDqK.......",
    ".KqAAABBDWWDqqWHHFFFFWWWWFFFFFFFFFFFFFFFFFFFFFFFHHCWCDDqK........",
    "KqAAABBWWDqqCCCWCHHFFFFFFWWWWWWWWWWWWFFFFFFFFFHHCWWCBDDqK........",
    "KqAAABBDqqqBBCCCWWCHHIFFFFFFFFFFFFFFFFFFFFFIHHCWWCBBDDqK.........",
    "KqDAAABBqKKqBAqCqqqWCHHHHIFFFFFFFFFFFFFIHHHHCWWCCBDDDqK..........",
    "KqDDAAABBqKEqqDqqBBqWWWWCHHHHHHHHHHHHHHHCWWWWCCBBDDDqMK..........",
    ".KqDDAAABBqqqqDDDqBDqCCCWWWWWWWCCCCCCWWWWCCCAAADDDqqMMK..........",
    "..KqDDAAAABBAqADDDqDqCCCCCCCCCCWWWWWWCCCAAAABBBDDqMMMMK..........",
    "...KqDDAAAAAqDDAADqDqAAAACCCCCCCCCCCCCCCBBBBBBBqqMMMMMK..........",
    "....KqDDAAAAqDDDDDqqqAAAAAAAAAAAAAAAAAABBBBBqqqEMMMMMK...........",
    ".....KqDDDAABqDDDDqPRqqqqAAAAAAAAAAAAAABqqqqEEEEMMMMMK...........",
    "......KqDDDDDDqqDDqPRRRRRqqqqqqqqqqqqqqqEEEEEEEEMMMMK............",
    ".......KqqDDDDqqqqPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMMK............",
    "........KKqqqqMRPPPPRRRRRRRRRRRRRRRRRRRREEEEEEEEMMMK.............",
    "..........KKKKKEPPPPPRRRRRRRRRRRRRRRRRRREEEEEEEEMMK..............",
    "...............KEPPPPRRRRRRRRRRRRRRRRRRREEEEEEEMMK...............",
    "...............KEEEPPRRRRRRRRRRRRRRRRRRREEEEEMMMMK...............",
    "................KEEEEERRRRRRRRRRRRRRRRRREEEMMMMMK................",
    ".................KEEEEEEEERRRRRRRRRRRRRMMMMMMMMK.................",
    "..................KKEEEEEEEEEEEEEEEEEEEMMMMMMKK..................",
    "....................KEEEEEEEEEEEEEEEEEMMMMMMK....................",
    ".....................KKKEEEEEEEEEEEEEEMMMKKK.....................",
    "........................KKKEEEEEEEEEEEKKK........................",
    "...........................KKKKKKKKKKK..........................."
  ] };
  const ladle = { x: -8, y: -26, rows: [
    ".....................KKKKK..",
    "....................KIIIITK.",
    "...................KIIIIITOK",
    "...................KIIIITTOK",
    "...................KTIITTTOK",
    "..................KTTTTTTOJK",
    "..................KTOHTOOJJK",
    ".................KTTTOHHJJK.",
    ".................KTTTOJJHHK.",
    "................KTTTOOJKKK..",
    "...............KTTTOOJJK....",
    "...............KTTTOJJK.....",
    "..............KTTTOOJK......",
    ".............KTTTOOJJK......",
    ".............KTTTOJJK.......",
    "............KTTTOOJK........",
    "............KTTTOJJK........",
    "...........KTTTOOJK.........",
    "..........KTTTOOJJK.........",
    "..........KTTTOJJK..........",
    "......K..KTTTOOJK...........",
    "..KKKKOKKTTTOOJJK...........",
    ".KOOOTTTTOOTOJJK............",
    ".KTTIIIIITTTOJK.............",
    "KOOOOOOOOOOOTOK.............",
    ".KOOOOOOOOOOOTOK............",
    "..KOOOOOOOOOOOOOK...........",
    "...KOOOOOOOOOOOK............",
    "....KKOOOOOOOOOK............",
    "......KKKKOKKKK.............",
    "..........K................."
  ] };
  const foam = { x: -5, y: -5, rows: [
    "....OOO....",
    "..OOWWWOO..",
    ".OWWWWWWFO.",
    "OWWWWWWWFFO",
    "OWWWWWWFFFO",
    "OWWWWWFFFIO",
    "OFWWWFFFFIO",
    "OFFFFFFIIIO",
    ".OIFFIIIIO.",
    "..OOIIIOO..",
    "....OOO...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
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
    const a=t*Math.PI/24;
    paint(pot);
    const x=Math.round(11*Math.cos(a)),y=Math.round(3*Math.sin(a));
    turn(ladle,0,0,(.16*Math.cos(a)-.17)*180/Math.PI,x,y,true);
    line("F",x-7,y+2,x+3,y+2);
    line("F",x-6,y+3,x+6,y+3);
    line("W",x-2,y+4,x+5,y+4);
    const age=t%24;
    if(age<6)disc("Y",-3,2,1+Math.floor(age/3));
    else if(age<=15)paint(foam,-3,1-Math.floor((age-6)/3));
    else if(age<22){
      const d=age-15;
      disc("W",-4-d,-Math.round(d*(6-d)/2),1);
      disc("Y",-1+d,-1-Math.round(d*(6-d)/3),1);
    }
    return canvas;
  };
})();
return stewpot_iso;
},
function(){
const crossing_iso = (() => {
  // 遮断機のある踏切　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047"
  };
  const post = { x: -2, y: -4, rows: [
    "...............................K.....",
    ".............................KKKK....",
    ".....KK.....................KKKSKK...",
    "....KKKK...................KKSSBqKK..",
    "...KKSSKKK................KKSBBBqKK..",
    "...KKBBSKKK.............KKKSBBBBqKK..",
    "...KKBBBSSKKK..........KKKSBBBBDqKK..",
    "...KKBBBBBSKKKK.......KKYSBBBDDDqKK..",
    "...KKDDBBBBSYKKK....KKKYGBBBDDDqqKK..",
    "...KKDDDBBBBGYYKKK.KKKYGGBBDDqqqKK...",
    "....KKqDDDBBGGGYKKKKYYGGGBDDqqKKK....",
    ".....KKKDDDBGGGGYYYGGGGGODDqqKKK.....",
    "......KKKqDDOGGGYYYGGGGOODqqKK.......",
    "........KKKDOOOGYYYGOKOOqqqKK........",
    ".........KKKqOOOYYGGOYKKqKKK.........",
    "...........KKKqOGGGOOGYYKKK..........",
    "..........KKKYKKOOOOHGGGYSKKK........",
    ".........KKSYGGGKHHHOGGGGBSKKK.......",
    "........KKSBGGGOOKKOOOGGGBBSSKKK.....",
    "......KKKSBBGGOOOqqKqOOOGBBBBSKKK....",
    ".....KKKSBBBGOOqqqKGKKOOODBBBBSSKK...",
    "....KKSSBBBDOOqqKKGGOOKqKKKKKBBBqKK..",
    "...KKSBBBBDDOqqKGGGGBBKKSSSBBKKBqKK..",
    "...KKBBBBDDqqqKYGGSBBKSSSAAABBBKqKK..",
    "...KKBBBDDqqKKYYDDSBKSSAASSSAABDKKK..",
    "...KKBDKKKKKKYDDDDSKSSASqKKKKKqBDKK..",
    "...KKKKSSSBBKKDDDDSKSASqKMMMMMKqDKK..",
    "...KKSSSAAABBBKDDDKBASqKMEEEMMMKqqKK.",
    "..KKSSAASSSAABDKDDKBSqKEEEEEEEMMKqKK.",
    ".KKSSASqKKKKKqBDKGKBSKMERREEEEMMMKKK.",
    ".KKSASqKMMMMMKqDKGKBqKEERREEEEEMMKqKK",
    "KKBASqKMEEEMMMKqqKKBqKEEEEEEEEEMMKqKK",
    "KKBSqKEEEEEEEMMKqKKBqKEEEEEEEEEMMKqKK",
    "KKBSKMERREEEEMMMKKKDqKMEEEEEEEMMMKqKK",
    "KKBqKEERREEEEEMMKqKKqKMEEEEEEEMMMKqKK",
    "KKBqKEEEEEEEEEMMKqKKDKMMMEEEMMMMMKKK.",
    "KKBqKEEEEEEEEEMMKqKDKqKMMMMMMMMMKqKK.",
    "KKDqKMEEEEEEEMMMKqKBOKqKMMMMMMMKqKK..",
    ".KKqKMEEEEEEEMMMKqKGOOKqKMMMMMKqKK...",
    ".KKDKMMMEEEMMMMMKKGGOOOKqKKKKKqKK....",
    "..KKqKMMMMMMMMMKqKGGOOOOKKKKKKKK.....",
    "...KKqKMMMMMMMKqKGGGOOBBKKKKKKK......",
    "....KKqKMMMMMKqKGGGGBBBBKK...........",
    ".....KKqKKKKKqKYGGSBBBBBKK...........",
    "......KKKKKKKKYYDDSBBBBBKK...........",
    ".......KKKKKKYDDDDSBBBBBKKK..........",
    "..........KKKDDDDDSBBBOOKSSKK........",
    ".........KAAKDDDDDSBOOOOKSSAAK.......",
    ".........KDDKDDDDDGGOOOOKAABBK.......",
    ".........KDDKDDDGGGGOOOOKBBBBK.......",
    ".........KDDKqYYGGGGOOOOKBBBBK.......",
    ".........KDDKYYYGGGGOOqqKBBBBK.......",
    ".........KDDDKKYGGGGqqKKBBBBBK.......",
    ".........KDDDDqKKGqqKKBBBBBBBK.......",
    ".........KDDDDDDqKKKBBBBBBBBBK.......",
    ".........KqqDDDDDDDSBBBBBBBqqK.......",
    ".........KqqqqDDDDDSBBBBBqqqqK.......",
    "..........KKqqqqDDDSBBBqqqqKK........",
    "............KKqqqqDSBqqqqKK..........",
    "..............KKqqqqqqqKK............",
    "................KKqqqKK..............",
    "..................KKK................"
  ] };
  const arm = { x: 18, y: 40, rows: [
    ".KKK...................................",
    "KSSSKKK................................",
    "KSSSSYYKKK.............................",
    "KBBBSYYYYYKKK..........................",
    "KBBBBGGYYYYSSKK........................",
    "KBBBBGGGGGYSSSSKKK.....................",
    "KqqqBGGGGGGBBSSSSYKKK..................",
    ".KKKqOOGGGGBBBBSSYYYYKKK...............",
    "....KKKOOOGBBBBBBGYYYYYSKK.............",
    ".......KKKOqqBBBBGGGGYYSSSKKK..........",
    "..........KKKqqBBGGGGGGBSSSSSKKK.......",
    ".............KKqqOGGGGGBBBSSSYYYKKK....",
    "...............KKKOOOGGBBBBBBYYYYYYKKK.",
    "..................KKKOOqBBBBBGGGYYYPPPK",
    ".....................KKKqqBBBGGGGGGPPPK",
    "........................KKqqqGGGGGGEEEK",
    "..........................KKKOOOGGGEEEK",
    ".............................KKKOOOEEEK",
    "................................KKKMMMK",
    "...................................KKK."
  ] };
  const hinge = { x: 12, y: 37, rows: [
    ".....KKKKK.....",
    "...KKAAASSKK...",
    "..KAADDDDDSBK..",
    ".KSADDYYGDDBDK.",
    ".KADDYYYYGDDBK.",
    "KSADYYYYYGODBqK",
    "KSDDYYYYGGODDqK",
    "KSDDYYYGGGODDqK",
    "KBDDGGGGGOHDDqK",
    "KBSDOGGOOOHDqqK",
    ".KBDDOOOHHDDqK.",
    ".KDBDDHHHDDqqK.",
    "..KDDDDDDDqqK..",
    "...KKqqqqqKK...",
    ".....KKKKK....."
  ] };
  const lamp = { x: 3, y: 26, rows: [
    "...PPRRR...",
    "..PPPPRRR..",
    ".PYWWPPRRR.",
    "RPYWWPRRRRE",
    "RPYYYPRRRRE",
    "RPPPPRRRRRE",
    "RRRRRRRRRRE",
    "RRRRRRRRREM",
    "RRRRRRRREEM",
    "RRRRRRREEMM",
    ".ERRREEEMM.",
    "..EEEEEMM..",
    "...MMMMM..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const k=(t+33)%72;
    const drop=Math.max(0,Math.min(1,(k-8)/20,(66-k)/14));
    const angle=-.55*(1+Math.cos(drop*Math.PI));
    paint(post);
    const right=Math.floor(k/6)%2;
    paint(lamp,right*17,-right*4);
    if(k%6<3)star(6+17*right,30-4*right,2,"Y");
    turn(arm,19,44,angle*180/Math.PI,0,0,true);
    paint(hinge);
    return canvas;
  };
})();
return crossing_iso;
},
function(){
const marigold_iso = (() => {
  // 鉢植えのマリーゴールド　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", h: "#512531", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const leaves = { x: -1, y: 2, rows: [
    "............................K.........................",
    "...........................KNK........................",
    "...........................KNK........................",
    "...........................KNNK.......................",
    "...........................KNNK.......................",
    "..........................KNUNNK......................",
    "..........................KNUNNK......................",
    "..........................KNUNNK......................",
    "..........................KNUNNNK.....................",
    "..........................KNNUNNK.KK..................",
    "..........................KNNUNNNKNNK.KKK.............",
    "..........................KNNUNNNNNNKKNNNK............",
    "...............KKK........KNNUNNNNNNKNUNNVK...........",
    "..............KNNNK......KNNNUNNNNNKNUNNNVK...........",
    ".............KVUNNNK...KKKNNNUNNNNNNUNNNVVK...........",
    ".............KVNUNNVK.KNNKNNNUNNNNNUNNNVVK............",
    ".............KVVUNNNK.KNNNNNNUNNNNNUNNVVK...KK........",
    "..............KVNUNNVKKNNNNNNUNNNNUNNNVK..KKVVK.......",
    "..............KVVUNNNKKNNNNNUNNNNNNNNVVKKKVVVK........",
    "...............KVNUNNVKNNNNNUNNNNNNNVVVKVVVNVKKKKKK...",
    "...............KVVUNNNKKNNNNUNNNNNNVVNVVVNNNVVVVVVVK..",
    "......KK.....K..KVNUNNVKNNNNUNNNNNNVNNVVNNNVVVNNVVNNK.",
    ".....KVVKK..KVK.KVVUNNNKNNNNUNVVNNVVNNNNNNNNUUUVVNNVVK",
    "......KVVVKKKVVK.KVNUNNVNNNNUNVVVVVNNNNNUULLUNVVNNVVK.",
    ".KKKKKKVNVVVKVVVKKVVUNNNNNNNUVVNNVVUNNLLLLUNVVVNNVVK..",
    "KVVVVVVVNNNVVVNVK.KVNUNNNNNNUVVNNNUULLUUUNNNNVVVVVVVK.",
    ".KVVNNVVVNNNVVNNVKKVVUNNNNNNVVNNUULLUUUNNNNVVVVNNVVK..",
    "..KVVUUUNNNNNNNNVVKKVVNNNNNUVVNULLUUNNNVVVVVVUUUVVK...",
    "...KVVNULLUUNNNNNVVVVVUNNNNVVNUUNVVVVVNVVVVLLUNVVK....",
    "....KVVVNULLLLNNUVVNNVVNNNNVVNNVVVVVVNNVVLLUNVVVK.....",
    ".....KVNNNNUUULLUUNNNVVUNNVVVVVVVVVUULLUUUNNNNVK......",
    "....KVVVVNNNNUUULLUUNNVVNNNUUVVNNUULLUUUNNNNVVVVK.....",
    ".....KKVVVVVVNNNUULLUNVVUNVUNVVNULLUUNNNVVVVVVKK......",
    ".......KKVVVVKVVVVVNUUNVVNVUVVNUUNVVVVVVVVVVKK........",
    ".........KKVVKKVVVVVVNNVVUNUVVNNVVVVVVVKVVKK..........",
    "...........KK..KKVVVVVVVVVUVVVVVVVVVVKK.KK............",
    ".................KKKKKKKVVVVNNVVVVKKK.................",
    ".......................KVVNVVVVVKK....................",
    "........................KVVVVVKK......................",
    ".........................KVVVK........................",
    "..........................KKK........................."
  ] };
  const pot = { x: 5, y: 30, rows: [
    ".....KK.............................KK.....",
    "....KKK....VV.......................KKK....",
    "...KKII...VNNVVV....................IIKK...",
    "..KKIVVVV.VNNNNNVV..................IIIKK..",
    ".KKIVNNNNVVVNNNNNNV.................HIIIKK.",
    ".KKIVNNNNNNNNNNNNNNV.V..............HHIIKK.",
    "KKIIIVNNUUUUNNNNNNNVVVVhhhhhhhhhhhhhhHIIIKK",
    "KKTTTVNNNNNNUUUUUNNNVVVVhhhhhhhhhhhhhHTTTKK",
    "KKTTTHVNNNNNNNNNNUUNVVVVhhhhhhhhhhhhhHTTTKK",
    "KKOTTHVNNNVNNNNNNNNUNVVVhhhhhhhhhhhhhHTTHKK",
    "KKOTTThVVVVNNNNNNNNVVVVVhhhhhHHHHhhhhTTTHKK",
    "KKOOTTThhhVNNNNVVVVVUVVVhhhHHhhhhhhhTTTHHKK",
    "KKJOOTTTThhVVVVhhhhhVVVhhHHhhhhhhhTTTTHHHKK",
    "KKJOOTTTIIIIhhhhhhhhhVhhhhhhhhhhTTTTJJHHHKK",
    ".KKJOTTTIIIITTTHhhhhhhhhhhhHTTTTTTJJJJHHKK.",
    ".KKJJTTTTTTTTTTTTTTTTTTTTTTTTTTTOOJJJJHHKK.",
    "..KKJOOTTTTTTTTTTTTTTTTTTTTOOOOOOOJJHHHKK..",
    "...KKOOOOTTTTTTTTTTTTTTTTTTOOOOOOOHHHHKK...",
    "....KKKOOOOOTTTTTTTTTTTTTTTOOOOJJHHHKKK....",
    ".....KKKKOOOOOOOOTTTTTTTTTOJJJJJJHKKKK.....",
    ".......KOKKKOOOOOOOOOOOOOOOJJJJKKKHK.......",
    ".......KOOOTKKKKKOOOOOOOOOKKKKKHHHHK.......",
    ".......KJOOTOOOOOKKKKKKKKKOJJJJHHHHK.......",
    "........KOOTOOOOOOOOOOOOOOOJJJJHHHK........",
    "........KJOOTOOOOOOOOOOOOOOJJJJHHHK........",
    "........KJJJOTOOOOOOOOOOOOOJJJHHHHK........",
    ".........KJJJJOOOOOOOOOOOOJJJHHHHK.........",
    "..........KJJJOOOOOOOOOOJJJHHHHHK..........",
    "...........KKJOOOOOOOJJJJJJHHHKK...........",
    ".............KKKOOOOOJJJJJJKKK.............",
    "................KKKKKKKKKKK................"
  ] };
  const sun = { x: -1, y: 2, rows: [
    "............KKKKK............",
    ".......KKKKKGGGGoKKKKK.......",
    "......KGGGGGGGGGoGGGGoK......",
    ".....KGGGGGGGoGGGGoGGoOK.....",
    "...KKKGGGGYYYYGGYYGoooOKKK...",
    "..KGGGGGGYYYYYYYYYGGoGGGGoK..",
    ".KGGGGGGGGYYYYYYYYGGGGoGGoOK.",
    ".KGGGGGYYYGGGGYYYYGGGoGoooOK.",
    ".KGGGGYYYYGGGFFYGGGGoGooooOK.",
    ".KoooGGYYYGGYYYYGGGooGoooOJK.",
    "KGOooGGGGGGGYYYGGOooJoooOJJOK",
    "KGGOOooGGGGGGGGGOoJJGooJJJoOK",
    "KGGGoGoGGGGooOOOGGGGoJJooooOK",
    "KooooGGGoooJJGGGoGGooGoooOOJK",
    "KOooOGGGGoGGGGGooGooJooooOJJK",
    ".KOOJoooooGGGGooJoJJoooJOOJK.",
    ".KoooOoooJJoooJJGGGooJJOOOJK.",
    ".KOOOOOJHGGGGoooGGoooOJOOJHK.",
    ".KJOOJJHHooooooJooooJOJJJHHK.",
    "..KJJHHHoOoooJJoooJJOOJHHHK..",
    "...KKKOOOOOJHoOOOJOOOJHKKK...",
    ".....KJOOJJHHOOOJHOJJHHK.....",
    "......KJJHHHOOJJHHJHHHK......",
    ".......KKKKKJJHHHKKKKK.......",
    "............KKKKK............"
  ] };
  const gold = { x: 29, y: 2, rows: [
    "..........KKK..........",
    ".......KKKGGoKKK.......",
    "......KGGGGGGGGoK......",
    "....KKGGGYGGYYYooKK....",
    "...KGoGGYYYYYGGGGGoK...",
    "..KGGoGGYYYYYYGGooGoK..",
    ".KoGGGGGGGFFYYGGooooJK.",
    ".KoGGYGGGYYYYGGGJoJOJK.",
    ".KooGGGGGYYYGGOoJoJOJK.",
    "KoGOoGGGGGGGGOoJJJoJoJK",
    "KoGGGooGGoOOOJJoJoJoOJK",
    "KoooGGJGJJJGoJoJooJOOJK",
    ".KOOoGGoGGooJJJoJJOOHK.",
    ".KOJJooooJJJJoooJOOJHK.",
    ".KOOOOJJJoooJooJOHJJHK.",
    "..KJJJJooooJJJJOJHJHK..",
    "...KHHHOJJJHOJHJJHHK...",
    "....KKJJJJHOJJHJHKK....",
    "......KHHHJJJHHHK......",
    ".......KKKHHHKKK.......",
    "..........KKK.........."
  ] };
  const bud = { x: 44, y: 18, rows: [
    "....KKK....",
    "...KGGTK...",
    "..KGGGGTK..",
    ".KGGGGTTOK.",
    ".KGGGGTTOK.",
    ".KTGGTTOOK.",
    "KUTTTTTOJVK",
    "KUUTTTOOUVK",
    "KUUUOOOUNVK",
    "KNUUJUUNNVK",
    "KNNNUNNNVVK",
    ".KNNNNNVVK.",
    ".KVNNVVVVK.",
    "..KVVVVVK..",
    "...KKKKK..."
  ] };
  const bloom = { x: 42, y: 17, rows: [
    "......KKK......",
    "....KKGGGKK....",
    "..KKGYYYYGoKK..",
    ".KGYYYFFYGGooK.",
    "KGYYYYYYYGoGoOK",
    "KGGGGYYYGGOGoOK",
    "KooGGGGGGOoooJK",
    "KGGoooOOOGoJoOK",
    "KooGoooJoJoooJK",
    "KoOooJoooooJOJK",
    "KOOOJooJoJOJJHK",
    ".KJJHOJHOJJHHK.",
    "..KKJJHOJHHKK..",
    "....KKJJHKK....",
    "......KKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 7, 1, 1);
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
    const a=Math.sin(t*Math.PI/36),b=Math.sin((t-5)*Math.PI/36);
    const sway=y=>(38-y)*a*.1;
    each(leaves,(x,y,c)=>dot(x+Math.round(sway(y)),y,c));
    paint(pot);
    paint(sun,Math.round(sway(14)),Math.round(b));
    paint(gold,Math.round(sway(12)+b),-Math.round(b));
    const dx=Math.round(sway(24));
    paint(bud,dx);
    const open=Math.max(0,Math.min(1,(t-14)/13,(64-t)/11));
    if(open>0){
      each(bloom,(x,y,c)=>{
        if(Math.abs(x-49)<=2+6*open&&Math.abs(y-24)<=3+5*open)dot(x+dx,y,c);
      });
    }
    return canvas;
  };
})();
return marigold_iso;
},
function(){
const waterlevel_iso = (() => {
  // 水平を合わせる　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", Z: "#10959a",
    T: "#ea9647", F: "#fff2ce", J: "#aa5128"
  };
  const shell = { x: -27, y: -16, rows: [
    ".......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".....KKAAAAAYOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOYYYYYYYYYYAAAAAK",
    "...KKAAAAAYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYAAAAAAqK",
    ".KKAAAAFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFYYAAAAAAqBqK",
    "KqqqqqYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYqqqqqAqBBBqK",
    "KSSSSqYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYSSSSqBBDDBqK",
    "KSAASqYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYSAASqDDDDBqK",
    "KSAASqGGGGGGGGGHHHHHHHHHHHHHHHHHHHHHHHHHGGGGGGGGGSAASqDDDDBqK",
    "KSAASqGGGGGGGHHqqqqqqqqqqqqqqqqqqqqqqqqqHHGGGGGGGSAASqDDDDBqK",
    "KSAASqGGGGGGHqqVVVVVVVVVVVVVVVVVVVVVVVVVqqHGGGGGGSAASqDDDDBqK",
    "KSAASqGGGGGHqVVVVVVVVVVVVVVVVVVVVVVVVVVVVVqHGGGGGSAASqDDDDBqK",
    "KSSSSqGGGGHqVVUUUUUUUUUUUUUUUUUUUUUUUUUUUVVqHGGGGSSSSqDDDDBqK",
    "KSSSSqGGGHqVVYYWWWWWWWYYYYYYYYYYYYYYYYYYYYVVqHGGGSSSSqDDDDBqK",
    "KSSSSqGGHqVVYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYVVqHGGSSSSqDDDDBqK",
    "KBBBBqGGHqVLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLVqHGGBBBBqDDDDBqK",
    "KBBBBqGGHqVLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLVqHGGBBBBqDDDDBqK",
    "KBBBBqGGHqVLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLVqHGGBBBBqDDDDBqK",
    "KBBBBqGGHqVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVqHGGBBBBqDDDDBqK",
    "KBBBBqGGHqVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVqHGGBBBBqDDDDBqK",
    "KBBBBqGGHqVVUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUVVqHGGBBBBqDDDDBqK",
    "KBBBBqGGGHqVVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNVVqHGGGBBBBqDDDDBqK",
    "KBBBBqGGGGHqVVNNNNNNNNNNNNNNNNNNNNNNNNNNNVVqHGGGGBBBBqDDDDBqK",
    "KBBBBqGGGGGHqVVVVVVVVVVVVVVVVVVVVVVVVVVVVVqHGGGGGBBBBqDDDDBqK",
    "KBBBBqGGGGGGHqqVVVVVVVVVVVVVVVVVVVVVVVVVqqHGGGGGGBBBBqDDDDBqK",
    "KBBBBqTHTHTTTHHqqqqqqqqqqqqqqqqqqqqqqqqqHHTTTHTHTBBBBqDDDDBqK",
    "KDDDDqTHHHTTTTTHHHHHHHHHHHHHHHHHHHHHHHHHTTTTTHHHTDDDDqDDBBqqK",
    "KDDDDqTHHHTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTHHHTDDDDqBBqqqK.",
    "KDDDDqJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDDDDqqqqKK..",
    "KqqqqqJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJqqqqqqKK....",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };
  const bubble = { x: -4, y: -5, rows: [
    "...ZZZ...",
    ".ZYYYYYZ.",
    ".YWWWFYY.",
    "ZYWWWFYYZ",
    "ZYFFFFYYZ",
    "ZYYYYYYYZ",
    "VYYYYYFYV",
    "VZYYYYYZV",
    ".VVZZZVV.",
    "..VVVVV..",
    "...VVV..."
  ] };
  const marks = { x: -7, y: -6, rows: [
    "KK...........KK",
    "BK...........BK",
    "BK...........BK",
    "BK...........BK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK",
    "KK...........KK"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 42, 1, 1);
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
    const rise=Math.max(0,Math.min(1,(k-35)/15));
    const fall=Math.max(0,Math.min(1,(22-k)/15));
    const angle=-.25*(k<33?fall:rise);
    const u=k<7?9:k<24?9*(24-k)/17:k<35?-2*Math.sin((k-24)*Math.PI/11):9*rise;
    const x=Math.round(u*Math.cos(angle)),y=Math.round(u*Math.sin(angle));
    const degrees=angle*180/Math.PI;
    turn(shell,0,0,degrees,0,0,true);
    turn(bubble,0,0,degrees,x,y);
    turn(marks,0,0,degrees);
    if(k>=29&&k<34)star(-1,-2,2,"W");
    return canvas;
  };
})();
return waterlevel_iso;
},
function(){
const routeplan_iso = (() => {
  // 経路を表示　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", W: "#fffefd",
    R: "#f43c49", E: "#bf1c39", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", N: "#237942",
    U: "#4db349", L: "#adec55", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", n: "#bcf4ff"
  };
  const map = { x: -1, y: 17, rows: [
    "............................KK...............................KK.",
    "..........................KKSWKK...........................KKWWK",
    "........................KKWWSWWWKK.......................KKWWWWK",
    "......................KKWWWSNUWWWWKK...................KKWWWWWBK",
    "....................KKWWWWLLNUUUWWWWKK...............KKWWWWLWWBK",
    "..................KKWWWWLLLNUIUUUUWWWWKK...........KKWWWWLLLWWBK",
    "................KKWWWWWLLLLNUUIUUUUUWWWWKK.......KKWWWWLLLLWWBK.",
    "..............KKWWWWLIWLLLNUUUIUUUUUUUWWWWKK...KKWWWWLLLLLLWWBK.",
    "............KKWWWWLIIWLLLLNUUUUIUUUUUUUUWWWWKKKWWWWLLLLLLLLWBBK.",
    "...........KWWWWLIIIIWLLLNUUUUUIUUUUUUUUUUWWWSWWWLLLLLLLLLWWBK..",
    "..........KWWWLIIIIIWLLLLNUUUUUUIUUUUUUUUUUUWSWLWLLLLLLLFFWWBK..",
    "..........KWLIIIIIIIWLLLLNUUUUUUIUUUUUUUUUUUSNLLWLLLLLFFFFFBK...",
    ".........KWWLIIIIIILWLLLNUUUUUUUUIUUUUUUUUUUUNLLWLLFFFFFFFWBK...",
    ".........KWLIIIIIILnnnnnNUUUUUUUUIUUUUUUUUUUNLLLWFFFFFFFLWWBK...",
    ".........KWLInnnnnnddddNnUUUUUUUUUIUUUUUUUUUNLLFWFFFFFLLWWBK....",
    "........KWnnndWWWdddWWdNccnUUUUUUUIUUUUUUUUNLLFWFFFLLLLLWWBK....",
    "........KnWWWWdddWWWddNccccnUUUUUIUUUUUUUUUNLFFWFLLLLLLLWBBK....",
    ".......KWndddddddddddnNcccccnUUUUIUUUUUUUUNLLFFWnnnLLLLWWBK.....",
    ".......KWndddddnnnnnnNndccccccnUUIUUUUUUUUNnnnnWdddnnLLWWBK.....",
    ".......KWLnnnnnLLWLLLNUnnccccccnnnnUUUUnnnNddddWdddddnnWBK......",
    "......KWWLLLLLLLWLLFFNUUUncccccccccnnnnddNddddddWddddddnBK......",
    "......KWLLLLLLLLWFFFNFFFUUndcccccccccccddNddddddWddddddnBK......",
    "......KWLLLLLLLWFFFFNFFFFFUnnccccccccccdNddddnnnnWnddddnK.......",
    ".....KWWLLLLLFFWFFFNUUFFFFFFUnnnnccccccdNnnnnLLLLWLnnnnBK.......",
    ".....KWLLLLFFFFWFLUNUUUUFFFFFFUIUnnnnnnNnFLLLLLLLLWLLWBBK.......",
    "....KWWLLFFFFFFWLUNUUUUUUUFFFFFIUUUFFFFNFLLLLLLLLLWLWWBK........",
    "....KWWFFFFFFLWLUUNUUUUUUUUUFFFFFFFFFFNLLLLUUULLLLLLWWBK........",
    "....KWFFFFFUULWUULSWUUUUUUUUUUFFFFFFFUNLLLUUUUUUULLWWBK.........",
    "...KWWLFFUUUUUWLWWSWWWUUUUUUUUUUFFFUUUNLLLUUUUUULWWWWBK.........",
    "...KWLLUUUUULLWWWWSBWWWWUUUUUUUUUUUUUNLLLUUUUULWWWWBBBK.........",
    "...KWLUUULLLWWWWBBSBBBWWWWUUUUUUUUUUUNLLUUUULWWWWBBBBK..........",
    "..KWWUULLLWWWWBBBBBBBBBBWWWWUUUUUUUUNLLLUULWWWWBBBBBBK..........",
    "..KWLLLLWWWWBBBBBBKKBBBBBBWWWWUUUUUUNLLULWWWWBBBBBBKK...........",
    ".KWWLLWWWWBBBBBBKK..KKBBBBBBWWWWUUUNLLLWWWWBBBBBBKK.............",
    ".KWWWWWWBBBBBBKK......KKBBBBBBWWWWUNLWWWWBBBBBBKK...............",
    ".KWWWWBBBBBBKK..........KKBBBBBBWWWSWWWBBBBBBKK.................",
    "KWWWBBBBBBKK..............KKBBBBBBWSWBBBBBBKK...................",
    "KWBBBBBBKK..................KKBBBBBSBBBBBKK.....................",
    "KBBBBBKK......................KKBBBSBBBKK.......................",
    "KBBBKK..........................KKBBBKK.........................",
    "KBKK..............................KKK...........................",
    ".K.............................................................."
  ] };
  const start = { x: 4, y: 37, rows: [
    "....KKKKKKK....",
    "...KWWnnnnWK...",
    "..KWnncccccWK..",
    ".KnnccWWWccccK.",
    "KWccWWWWWWWccWK",
    "KdccWWWWWWWccdK",
    "KdccWWWWWWWccdK",
    "KbccccWWWccccaK",
    "KbcdcccccccdaaK",
    ".KccdddddddaaK.",
    "..KccccccbbaK..",
    "...KcccccbbK...",
    "....KKKKKKK...."
  ] };
  const goal = { x: 39, y: 24, rows: [
    ".......KKK.......",
    "....KKKFFFKKK....",
    "...KFFPPPPPPFK...",
    "..KFPPRRRRRRRFK..",
    ".KFPRRFFFFFRRRFK.",
    "KFRRRFFMMMFFRRRFK",
    "KPRRFFFMMMFFFRRPK",
    "KPRRRFFMMMFFRRRPK",
    "KEPRRRFFFFFRRRPMK",
    "KEEPRRRRRRRRRPMMK",
    ".KERPPRRRRRPPMMK.",
    "..KRRRRPPPREEMK..",
    "...KRRRRRRREEK...",
    "....KKKRRRKKK....",
    ".......KKK......."
  ] };
  const flag = { x: 44, y: 4, rows: [
    "..KKK..............",
    ".KYYGK.............",
    "KYYYGOK............",
    "KGYGGOKKKKK........",
    "KOGGOHKYYYOKK......",
    ".KHHHFFFFYYYOKK....",
    ".KYOYYYYYYYYYYOKK..",
    ".KYOGYYYGGOYYYYGOK.",
    ".KYOGYYGGGOGGGGGOK.",
    ".KYOGYGGGGOGGGGOK..",
    ".KYOGGGGGOGGGGGOK..",
    ".KYOGGGGGOGGGGOK...",
    ".KYOGGGGGOGGGGGOK..",
    ".KYOGGGGOOOGGGGOK..",
    ".KYOGGOOOOOOOOGGOK.",
    ".KYOOOOOKKKKOOOOOK.",
    ".KYOHKKK....KKKKOOK",
    ".KYOHK..........KK.",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KYOHK.............",
    ".KHHHK.............",
    ".KHHHK.............",
    "..KKK.............."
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
    const k=(t+45)%72;
    paint(map);
    const trail=[[15,40],[19,39],[23,40],[27,39],[29,36],[28,32],[27,28],[30,26],[34,26],[37,28],[40,30],[44,30]];
    const count=Math.min(trail.length,Math.floor(k/3),Math.max(0,(72-k)*2));
    for(let i=0;i<count;i++){
      const [x,y]=trail[i];
      disc("W",x,y,2);
      disc("a",x,y,1);
      line("b",x-1,y-1,x,y-1);
      dot(x,y,"c");
    }
    paint(start);
    paint(goal);
    if(k>=36&&k<65){
      const angle=-.98*(1-Math.min(1,(k-36)/7,(65-k)/4));
      turn(flag,47,30,angle*180/Math.PI,0,0,true);
      if(k>43&&k<52)star(50,10,2,"W");
    }
    return canvas;
  };
})();
return routeplan_iso;
},
function(){
const musicbox_iso = (() => {
  // オルゴールの再生　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", m: "#981859",
    T: "#ea9647", u: "#ffcedc", d: "#64ceff", j: "#482333",
    n: "#bcf4ff", r: "#de4180"
  };
  const caseBody = { x: -2, y: 18, rows: [
    "......................K.......................................",
    "....................KKKKK.....................................",
    "..................KKKKGKKKK...................................",
    "................KKKKGGGGGKKKK.................................",
    "..............KKKKGGGGjGGGGKKKK...............................",
    "............KKKKGGGGjjjjjGGGGKKKK.............................",
    "..........KKKKGGGGjjjjjjjjjGGGGKKKK...........................",
    "........KKKKGGGGjjjjjDDDjjjjjGGGGKKKK.........................",
    "......KKKKGGGGjjjjjDDDDDDDjjjjjGGGGKKKK.......................",
    "....KKKKGGGGjjjjjDDDDDDDDDDDjjjjjGGGGKKKK.....................",
    "..KKKKGGGGjjjjjDDDDDDDDDDDDDDDjjjjjGGGGKKKK...................",
    ".KKKGGGGjjjjjDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK.................",
    "KKYGGGjjjjjDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK...............",
    "KKmYYGGjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK.............",
    "KKrmGOYGGjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK...........",
    "KKmrYOmYYGGjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK.........",
    "KKjmYOrmmYYGGjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKKK.......",
    "KKmjYOmrrmmYYGGjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGGKKK......",
    "KKmmGOjmmrrmmYYHHjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjjjjGGGYKK.....",
    "KKmmGOmTjmmrrmHGOHHjjDDDDDDDDDDDDDDDDDDDDDDDDDDDjjGGYYMKK.....",
    "KKmmGOmmTjjmmrHGYYOHHjjDDDDDDDDDDDDDDDDDDDDDDDjjGGYYGOrKK.K...",
    "KKmmGOmmmTmjjmHGGGYYOHHjjDDDDDDDDDDDDDDDDDDDjjGGYYMMYOMKKKOK..",
    "KKmmGOmmmTmmTjHOGGGGYYOHGjjDDDDDDDDDDDDDDDjjGGYYMMrrYOjKOGOOK.",
    "KKmOOOmmmmTTmTHOGGHHGGOHYGGjjDDDDDDDDDDDjjGGYYMMrrMMYOOGGOOHHK",
    "KKjYOOOmmmmmmmTOGGHHGGOHmYYGGjjDDDDDDDjjGGYYMMrrMMjjOGGOOOHHK.",
    "KKjjjYYOOmmmmmHOGGHHGGOHrmmYYGGjjDDDjjGGYYMMrrMMjjOGGOOOHHHK..",
    ".KKjjjjYYOOmmmmHOGGGGGOHmrrmmYYGGjjjGGYYMMrrMMjjOGGOOOHHHHK...",
    ".KKKKjjjjYYOOmmmHOGGGGOHjmmrrmmYYGGGYYMMrrMMjjOGGOOOHHHHKK....",
    ".KKGGKKjjjjYYOOmHOOGGOOHTjjmmrrmGOYYMMrrMMjjOGGOOOHHHHMKK.....",
    "..KKOOOKKjjjjYYOOHOOOOHmmTmjjmmrYOMMrrMMjjMGGOOOHHHHOOMKK.....",
    "...KKHHHKKKjjjjYYOHOHHmmmTmmTTjmYOrrMMjjMMHHOOHHHHOOOOMKK.....",
    "....KKKKKKKKKjjjjYYHOmmmmmTTmmmjYOMMjjMMMMMHHHHHOOYYMMjKK.....",
    ".....KKK...KKKKjjjjYYOOmmmmmmmmmGOjjMMMMMMMMHHOOYYMMjjKKK.....",
    ".............KKKKjjjjYYOOmmmmmmmGOMMMMMMMMMMOOYYMMjjKKHKK.....",
    "...............KKKKjjjjYYOOmmmmmGOMMMMMMMMOOYYMMjjKKOHKK......",
    ".................KKKKjjjjYYOOmmmGOMMMMMMOOYYMMjjKKHHHKK.......",
    "...................KKKKjjjjYYOOmGOMMMMOOYYMMjjKKKKKKKK........",
    ".....................KKKKjjjjYYOOOMMOOYYMMjjKKKK..KKK.........",
    ".......................KKKKjjjjYOOOOYYMMjjKKKK................",
    ".........................KKKKjjjjYYYMMjjKKKK..................",
    "...........................KKKKjjjMMjjKKKK....................",
    "............................KKGKKjjjKKKK......................",
    ".............................KKOOKKKKK........................",
    "..............................KKHHHKK.........................",
    "...............................KKKKK..........................",
    "................................KKK..........................."
  ] };
  const lid = { x: 19, y: -1, rows: [
    ".KK................................",
    "KjjKK..............................",
    "KjrjjKK............................",
    "KjruujjKK..........................",
    "KjrrruujjKK........................",
    "KjrHYrruujjKK......................",
    "KjrHYYYrruujjKK....................",
    "KjrHYGGYYrruujjKK..................",
    "KjrHYGjGGYYrruujjKK................",
    "KjrHYGjjjGGYYrruujjKK..............",
    "KjrHYGjmmjjGGYYrruujjKK............",
    "KjrHYGjmrmmjjGGYHHruujjKK..........",
    "KjrHYGjmrrrmmjjHGGHrruujjKK........",
    "KjrHYGjmrrrrrmHHGGGYYrruujjKK......",
    "KjrHYGjmrrrrrrHGGYGHGYYrruujjKK....",
    "KjrHYGjmrrrrrHGGYYGHjGGYYrruujjKK..",
    "KjrHYGjmGGGGHHGGWYYGHjjGGYYrruujjK.",
    "KjrHYGjmrrrrGGGGWWYGHmmjjGGYYrrurjK",
    "KjmHYGjmmrrrrHGYYWYGGrrmmjjGGYYrrjK",
    "KjmHHGGjjmmrrHGYYYYYGHrrrmmjjGGHrjK",
    "KjjmmHHGGjjmmrHGGYGYGHrrrrrmjGGHrjK",
    "KjjjjYYHHGGjjmmGGGGGGGHGGrrmjGGHrjK",
    ".KKjjjjYYHHGGjjHGGGGGHrrrrrmjGGHrjK",
    "...KKjjjjYYHHGGHGGGGHHrrrGrmjGGHrjK",
    ".....KKjjjjmmHHGHGGHmrrrrrGmjGGHrjK",
    ".......KKjjjjmmHHGHHjmmrrrrmjGGHrjK",
    ".........KKjjjjmmHHGGjjmmrrmjGGHrjK",
    "...........KKjjjjmmHHGGjjmmmjGGHrjK",
    ".............KKjjjjmmHHGGjjmjGGHrjK",
    "...............KKjjjjmmHHGGjjGGHrjK",
    ".................KKjjjjmmHHGGGGHrjK",
    "...................KKjjjjYYHHGGHrjK",
    ".....................KKjjjjYYHHHrjK",
    ".......................KKjjjjYYHmjK",
    ".........................KKjjjjmmjK",
    "...........................KKjjjjjK",
    ".............................KKjjjK",
    "...............................KKjK",
    ".................................K."
  ] };
  const barrel = { x: 10, y: 19, rows: [
    "....KKKKK...........................",
    "...KYYGYYKK.........................",
    "..KGGYYWCCWKK.......................",
    ".KGGGGCWWWCCWKK.....................",
    "KOOOGACCCWWWCCWKK...................",
    "KOOOBAAACCCWWWCCWKK.................",
    "KOOOBBBAAACCCWWWCCWKK...............",
    "KOOOBBBBBAAACCCWWWCCWKK.............",
    "KHHOBBBBBBBAAACCCWWWCCWKK...........",
    "KHHHBBBBBBBBBAAACCCWWWCCWKK.........",
    ".KHHDBBBBBBBBBBAAACCCWWWCCWKK.......",
    "..KHHDDBBBBBBBBBBAAACCCWWWCCWKK.....",
    "...KKHBDDBBBBBBBBBBAAACCCWWYGYYKK...",
    ".....KKDBDDBBBBBBBBBBAAACCGWYYGYYK..",
    ".......KKDBDDBBBBBBBBBBAAGGGGYGYYYK.",
    ".........KKDBDDBBBBBBBBBOOGGYYYYGYGK",
    "...........KKDBDDBBBBBBBOOOYYYYYGOYK",
    ".............KKDBDDBBBBBOOOYYYYGGOGK",
    "...............KKDBDDBBBOOOGYYGGGOGK",
    ".................KKDBDDBHOOGGGGGOHOK",
    "...................KKDBDHHHOGGOOHHOK",
    ".....................KKDBHHOOOOHHOK.",
    ".......................KKDHHOOHOHK..",
    ".........................KKHHHHHK...",
    "...........................KKKKK...."
  ] };
  const comb = { x: 8, y: 30, rows: [
    "..H......................",
    "GGYHH....................",
    "HHGYYHH..................",
    ".HHHGYYHH................",
    ".HHHHHGYYHH..............",
    "...HHHHHGYYHH............",
    ".....HHHHHGYYHH..........",
    ".......HHHHHGYYHH........",
    ".........HHHHHGYYHH......",
    "...........HHHHHGYYHH....",
    "..............HHHHGYYHH..",
    "................HHHHGYYHH",
    "..................HHHHGYY",
    "....................HHHH.",
    "......................HH."
  ] };
  const cover = { x: -1, y: -1, rows: [
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK",
    "KmmGGGGGGGGGGGGGGHGGGGGGGGGGGGGGmmK",
    "KmmGPPPPPPPPPPPPHGHPPPPPPPPPPPPGmmK",
    "KmmGPrrrrrrrrrrHGGGHrrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrrHGYGHrrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrHGYYGGHrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrHGYYYYGGHrrrrrrrrrGmmK",
    "KmmGPrrrrrrrHGGWWWYGGGHrrrrrrrrGmmK",
    "KmmGPrrrrrrrHGYWWWYYGGHrrrrrrrrGmmK",
    "KmmGPrrrrrrHGYYWWWYYGGGHrrrrrrrGmmK",
    "KmmGPrrrrrrrHGGGGGGGGGHrrrrrrrrGmmK",
    "KmmGPrrrrrrrHGGGGGGGGGHrrrrrrrrGmmK",
    "KmmGPrrrrrrrrHGGGGGGGHrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrHGGGGGHrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrrHGGGHrrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrrHGGGHrrrrrrrrrrrGmmK",
    "KmmGPrrrrrrrrrrrHGHrrrrrrrrrrrrGmmK",
    "KmmGGGGGGGGGGGGGGHGGGGGGGGGGGGGGmmK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK",
    "KmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmK",
    "KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK"
  ] };
  const key = { x: 51, y: 28, rows: [
    "....KKKKK....",
    "...KKKKKKK...",
    "..KKYYYYGKK..",
    ".KKYYYYYGGKK.",
    "KKYYYYKYGGOKK",
    "KKYYYKKKGGOKK",
    "KKYYYKKKGGOKK",
    "KKGYKK.KKOOKK",
    "KKGGGKKKGOHKK",
    "KKGGGKKKOOHKK",
    "KKOGGYYGOHHKK",
    ".KKYYYYYGOKK.",
    ".KGYYYYGGOHK.",
    ".KGYYYGGGOHK.",
    ".KOGGGGGOHHK.",
    ".KKOOOOOHHKK.",
    "KKYYYHHHGGOKK",
    "KKYYYKKKGGOKK",
    "KKYYYKKKGGOKK",
    "KKGYKK.KKOOKK",
    "KKGGGKKKGOHKK",
    "KKGGGKKKOOHKK",
    "KKOGGGKOOHHKK",
    ".KKOOOOOHHKK.",
    "..KKHHHHHKK..",
    "...KKKKKKK...",
    "....KKKKK...."
  ] };
  const note = { x: -5, y: -13, rows: [
    "........a.........",
    ".......acaa.......",
    "......abddcaa.....",
    "......adccddcaa...",
    "......adccccddca..",
    "......adccccccca..",
    "......adcccccccca.",
    "......adbbaacccca.",
    "......adbba.aaccca",
    "...aaaadbba...aaca",
    "..adddddbba.....a.",
    ".adnnndbbba.......",
    "adddddcbbba.......",
    "acdddccbbba.......",
    "accccccbbaa.......",
    ".abbbbbbaa........",
    "..aaaaaaa.........",
    "...aaaaa.........."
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
    const t = frame % 72;
    const k=(t+34)%72;
    const open=Math.max(0,Math.min(1,(k-10)/12,(67-k)/10));
    paint(caseBody);
    const winding=k<17?Math.PI*k/8:0;
    const height=.23+.77*Math.abs(Math.cos(winding));
    each(key,(x,y,c)=>dot(x-1,41+Math.round((y-41)*height),c));
    if(open>=.42){
      const scale=(open-.42)/.58;
      each(lid,(x,y,c)=>{
        const pivot=20+Math.floor((x-20)/2);
        dot(x,pivot+Math.round((y-pivot)*scale),c);
      });
    }
    if(open>0){
      paint(barrel);
      const speed=k-10;
      for(let i=0;i<7;i++){
        const x=18+3*i,y=21+Math.floor((x-15)/2)+(Math.floor(speed/2)+i*5)%8;
        line("D",x,y,x+1,y);
        dot(x,y-1,"W");
        const pluck=(speed+5*i)%8<2;
        const tip=27+Math.floor((x-15)/2)-(pluck?2:0);
        line("O",x-6,tip+(pluck?5:3),x,tip,2);
        line("G",x-6,tip+(pluck?5:3),x,tip);
        line(pluck?"W":"Y",x,tip,x+1,tip);
      }
      paint(comb);
    }
    if(open<.42){
      const depth=1-2*open;
      for(let z=3;z>=0;z--){
        each(cover,(i,j,c)=>{
          const v=Math.round(j*depth);
          const x=20+i-v,y=17+z+Math.floor((i+v)/2);
          dot(x,y,z===0?c:z===1?"G":z===2?"O":"K");
        });
      }
    }
    for(let i=0;i<2;i++){
      const age=k-23-14*i;
      if(age<0||age>19)continue;
      const x=Math.round(37+8*i+Math.sin(age*.36)*2);
      paint(note,x,32-age);
    }
    return canvas;
  };
})();
return musicbox_iso;
}
]);
