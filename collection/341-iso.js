window.pixelBatch("341-iso",[
function(){
const sheriff_iso = (() => {
  // 荒野の保安官　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    t: "#ffdab3", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const cowboy = { x: -1, y: -3, rows: [
    "..............................K............",
    "...............KKK..........KKHK...........",
    ".............KKHHHKKKK....KKHHHHK..........",
    "...........KKHHHHHHHHHKKKKHHHTTJHK.........",
    "..........KHHHHTTTHHHHHHHHHTTJJJHK.........",
    "..........KJTTTHHHTTTTHHHTTJOOJJJHK.....KK.",
    ".........KHJTOOOOOOOOHTTTOOOOOJJJHK...KKHTK",
    "........KKJJTOOOOOOOOOOOOOOOOOOJJHHKKKHHHTK",
    ".K....KKjjJTOOOOOOOOOOOOOOOOOOOJJjjKHHHHTHK",
    "KTKKKKOOOHJTOOOOOOOOOOOOOOYYGOOjjjjOOHHHTHK",
    "KJTTOOOOOjjOOOOOOOOOOOOOOYYYYGjjjjjjOOTTHK.",
    ".KJJTJOOOjjjjjjOOOOOOOOOYYYYGGOjjjjjTTJJHK.",
    ".KJJJTTJjjjjjjjjjjjOOOOjGYYGGGOjjjTTJJJOHK.",
    ".KjJJJJTTJjjjjjjjjjjjjjjGGGGOOHTTTJJJJJOjK.",
    ".KjJJJJJJTTTJjjjjjjjjjjjjOOOOTTJJJJJJJOjjK.",
    "..KjHJJJJJJJTTTJjjjjjjTTTTTTTJJJJJJJOjjjK..",
    "...KjHHJJJJJJJJTTTTTTTJJJJJJJJJJJJjjjjjK...",
    "....KKjHHHHJJJJJJJJJJJJJJJJJJJJjjjjjjKK....",
    "....KJKKjjjjjjjHHJJJJJJJJHjjjjjjjjjKK......",
    "...KHJJJKKKKjjjjjjjjjjjjjjjjjjjKKKKsK......",
    "...KJJJJJJJtKKKKKKKKKKKKKKKKKKKsKKssHK.....",
    "...KJJJJJttttttstttttttttttttttKKWKssK.....",
    "..KKHJJJtttttttsHtttttKKKtttttsKKKKsHK.....",
    ".KMKHHJJtttsstssHttttKKWWKtttssKHHKsHK.....",
    "..KKHHHJtttHssssHttttKKWWKttssssKKssHK.....",
    "..KKHHHHstttsssHHttttKKKKKsssssssssHHK.....",
    "...KKHHHssssssHHHttttKHHHKssssssssHHHK.....",
    "...KKjHHHHsssHHHssPPPsKKKsssssHHsHHHK......",
    "....KKjHHHHHHHsssPPPPPssssssHHssHHHHK......",
    "....KMKjHHHHHHssssPPPssssssssssHHHHKK......",
    "....KKTKKjjHHHHssssssssssssssHHHHHKJK......",
    "...KKOTTTKjjjjjjjsssssssssHHHHHHKKKJK......",
    "...KKOTTTTKKjjjjjjjHHHHHHHHHHGHKMKJJK......",
    "..KMKOTTTTTTKKKKKjjjjjHHHHHHOGGHKJJJK......",
    "..KMKOTTTTTtttttOKKKKKKHHHHHGGGHHHHHJK.....",
    ".KMKOOOOHHtttttttJHKKMHOGGGGGYGGGGGOHK.....",
    "..KKKOOHHttttttttsKHcKMHOGGGYYYGGGOHJK.....",
    "....KOHHHttttttttsKHbbKKHOOGYYGGOOHJJK.....",
    "....KOHHHttttttttsKHbbbbKHOGGGGGOHjjJK.....",
    "....KJHHHttttttsssKHbbbbbHOGGGGGGHjjjK.....",
    ".....KJHHtttttsssHKjjbHHHHGGGOOGGOHjjK.....",
    ".....KKJHtttttsssHKjjHYYHOGOOHOOOOHjjK.....",
    "....KHHKHsstssssHHKjjHGGHOOHHjHHOOHjK......",
    "....KHHHKKssssHHHKjjjHGGHHHGHjjjHHjK.......",
    ".....KKHHHKHHHHHKjjjjHOGGGGOHjjjjKKK.......",
    "......KKKaaKKKKKaaajjjHHHHHHaaaaKOOK.......",
    "......KJOKaaaaaaaaaaaaaaaaaaaaaKOOOOK......",
    "......KJOOKKaaaaaaaaaaaaaaaaaKKOOOOOK......",
    "......KHOOOOKKKaaaaaaaaaaaKKKOOOOOOOHK.....",
    "......KHOOOOOOOKKKKKKKKKKKHOOOOOOOOOHK.....",
    "......KHHOOOOOOOOOOOOK..KKHHHHOOOOHHK......",
    ".......KHHOOOOOOOOOOOHK...KKHHHHHHHK.......",
    "........KHHHOOOOOOOOOHK.....KKKKKKK........",
    ".........KKHHHHOOOOHHK.....................",
    "...........KKHHHHHHHK......................",
    ".............KKKKKKK......................."
  ] };
  const hand = { x: 29, y: 20, rows: [
    "..........KKKKKKK...",
    ".........KttttttsK..",
    "........KttttttttsK.",
    "........KttttHsstsK.",
    ".......KtttttHttsssK",
    "....KKKKtHHHHttsssHK",
    "..KKTTTJstttttssssHK",
    ".KHTTTTTTssssssssHK.",
    ".KTTTTTTTsssssssHHK.",
    "KHOTTTTTTTHsssHHHK..",
    "KHOOTTTTTTTOOJJHK...",
    "KHHOOOOTTTOOJJHHK...",
    ".KHHJJOOOOOJJHHK....",
    ".KHHHHHJJJJJHHHK....",
    "..KKHHHHHHHHHHK.....",
    "....KKKHHHHHKK......",
    ".......KKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 20, 1, 1);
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
    const k=(t+7)%60, spin=k*Math.PI/10;
    const out=Math.max(0,Math.min(1,(k-32)/8,(59-k)/10));
    const cx=22+29*out+3*Math.cos(spin)*(1-out);
    const cy=-4+24*out+1.5*Math.sin(spin)*(1-out);
    const loop=[];
    for(let i=0;i<128;i++){
      const a=i*Math.PI/64;
      loop.push([Math.round(cx+(19-11*out)*Math.cos(a)),Math.round(cy+(4+9*out)*Math.sin(a)+2*Math.sin(spin)*Math.cos(a)*(1-out))]);
    }
    const hx=42+Math.round(3*out),hy=25+Math.round(Math.sin(spin));
    const [x,y]=loop[Math.round(64*out)], cord=[];
    for(let i=0;i<=28;i++){
      const u=i/28;
      cord.push([Math.round(x+(hx-x)*u+4*Math.sin(Math.PI*u)),Math.round(y+(hy-y)*u)]);
    }
    for(const [u,v] of loop)disc("K",u,v,2);
    for(const [u,v] of loop)disc("T",u,v,1);
    loop.forEach(([u,v],i)=>{if((i+3*k)%10<6)dot(u,v,"Y");});
    paint(cowboy);
    for(const [u,v] of cord)disc("H",u,v,1);
    for(const [u,v] of cord)dot(u,v,"I");
    paint(hand,hx-42,hy-25);
    return canvas;
  };
})();
return sheriff_iso;
},
function(){
const frostmoth_iso = (() => {
  // 雪原の大蛾　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", Z: "#10959a",
    X: "#3bd7bf", d: "#64ceff", n: "#bcf4ff", Q: "#0b5263"
  };
  const far = { x: 33, y: -1, rows: [
    ".................KKKKKK....",
    "...............KKaaaaaaK...",
    "............KKKaaaaaaaaaK..",
    "..........KKaaaaaaaabbaaK..",
    ".........KaaaaaaabbbbbbaaK.",
    "........KaaaabbbbbbbccnaaK.",
    ".......KaaabbbbbccccccnbaaK",
    ".......KaabbbQQWQbcccnbbaaK",
    "......KaabbQQQWWWQbbcnbbaaK",
    ".....KaaabQdQnnWnnQdbcbbaaK",
    "....KaaabQQQdnbWbndbbbbbaaK",
    "...KaaabbQQnndnnndnnbbbbaaK",
    "..KaaabbbQWnbnnnnnbnWbabaaK",
    "..KaabbbbWWWWnnWnnWWWWaaaaK",
    ".KaaabbbbbWnbnnnnnbnWaaaaK.",
    "KaaabbbbbbbnndnnndnnaaaaaK.",
    "KaabbbbbbbbbdnbWbndaaaaaK..",
    "KaabbbbbbcbdbnnWnnadaaaaK..",
    "KaabbbbbcccaaaWWWaaabaaK...",
    "KaabbbbcccccnaaWaabbaaaK...",
    "KaabbbbccccncccccbbaaaK....",
    "KaabbbccccncccccbbaaaK.....",
    "KaabbbcccncccccbbaaaK......",
    "KaabbcccnccccbbbaaaaK......",
    "KaabbccncccbbbbaaaaaaK.....",
    "KaabccnccbbbbbaaabbaaaK....",
    "KaabcncbbbbbbaaabbbbaaK....",
    "KaaccbbbbbbaaabbbbbbaaaK...",
    "KaabbbbbbaaabQQWQbbbbaaK...",
    "KaabbbbaaabQQQWWWQbbbaaaK..",
    "KaabbaabbbQQdnnWnndbbbaaK..",
    "KaaaabbbbbQQndnnndnbbbaaK..",
    ".KKaabbbbbQWnnnnnnnWbaaaK..",
    "..KaaabbbbWWWnnWnnWWWaaaK..",
    "...KaabbbbbWnnnnnnnWaaaaK..",
    "...KaaabbbbbndnnndnaabaaK..",
    "....KaabbbbbdnnWnndaabaaK..",
    "....KaaabbbaabWWWaaabaaK...",
    ".....KaaabbbbaaWaabbbaaK...",
    "......KaaaabbbbbbbbaaaK....",
    ".......KaaaaabbbbbaaaK.....",
    "........KKaaaaaaaaaaK......",
    "..........KKKaaaaaKK.......",
    ".............KKKKK........."
  ] };
  const body = { x: 21, y: 2, rows: [
    ".....KK.................................",
    "....KWWKK............................KK.",
    "....KWWWWK.........................KKWWK",
    "....KWWWWWK.......................KWWWWK",
    "....KWWWWWWK.....................KWWWWWK",
    ".....KWWWWWK....................KWWWWWWK",
    ".....KWWWWWWK..................KWWWWWWWK",
    "......KWWWWWCK................KCWWWWWWK.",
    ".......KWWWWWCK.............KKCWWWWWWK..",
    "........KCWWCWCKK....K.....KCWWCWWWWK...",
    ".........KKCCWCKnK..KnKK..KCWCCCWWKK....",
    "...........KCCWnnKKKnnnnKKCWCCCCKK......",
    "...........KCCnnnnnnnnnnnCWCCCKK........",
    "............KnnnnnnnnnnnndWCCK..........",
    "...........KnnnnnnnnnnnnnndCK...........",
    "..........KnnnnnnnnnnnnnnnddK...........",
    ".........KnnnnnnnnnnnnnnndddZK..........",
    ".........KnnnnnnnnnnnnnndddddK..........",
    "........KnnnnnnnnnnnnnnnddKKdZK.........",
    "........KnnnnnnnnnnnnnnddKKWKZK.........",
    "........KnnnnnnnnnKKKnnddKKKKZK.........",
    "........KnnnnnnnnKKWWKdddKZZKZK.........",
    ".......KWdnnnnnnnKKWWKddddKKZQK.........",
    "......KnWddnnnnnnKKKKKdddddZZQK.........",
    "......KnWddddddddKZZZKddddQZQQK.........",
    "......KnWWddddddddKKKddQdQZQQK..........",
    ".....KdnnWdddddPPPdddddZQZQQQK..........",
    "....KZdnnnCZddPPPPPddZZZZQQQK...........",
    "...KZZdnnCCCZZZPPPZZZZZQQQQCCK..........",
    "...KXXXdnCCCCQZZZZZZQQQQQQCCCK..........",
    "..KZXXXdCCCCCCCCQQQQQQQCCQKKK...........",
    "..KZXXXZCCCCCCCCCCCCCCCCCQK.............",
    ".KQZCXXCCCCCCCCCCCCCCCCCQK..............",
    ".KZZCCXCCCZdCCCCCCCZCCCCK...............",
    ".KZXXCCCXXZZZCCCCCZQQQCK................",
    "KQZXXXCCCCXQQQCCCQQQQQK.................",
    "KQZXXXXXCCCCCCQCQQQKKK..................",
    "KQZCXXXXXXCCCCCCCKK.....................",
    "KQZCCCXXXXXXXXZQK.......................",
    "KQZXCCCCXXXXXCQK........................",
    "KQZXXXCCCCCCCCQK........................",
    "KQQXXXXXCCCCCQK.........................",
    ".KQCXXXXXXZQQK..........................",
    ".KQCCCXXCCQQK...........................",
    ".KQQCCCCCCQK............................",
    "..KQQQCCQQK.............................",
    "...KKKQKKK..............................",
    "......K................................."
  ] };
  const hind = { x: 1, y: 26, rows: [
    "..........................KKKKK.",
    ".................KKKKKKKKKaaaaaK",
    "............KKKKKcccccccaaaaaaaK",
    "..........KKbbccccccccccccadaaK.",
    "........KKbbcccccccccccccddcaaK.",
    ".......KbbccccccccccccccdcccaaK.",
    "......KbbccccQQWQbcccccdcccccaK.",
    ".....KbbcccQQQWWWQbbcddccccccK..",
    "....KbbcccQdQnnWnnQdbccccccccK..",
    "...KbbcccQQQdnbWbndbbbccccccbK..",
    "..KbbccccQQnndnnndnnbbccccccbK..",
    ".KabbcccbQWnbnnnnnbnWbaccccbbK..",
    ".KbbccccbWWWWnnWnnWWWWacccbbbK..",
    ".KbbccccbbWnbnnnnnbnWaaccbbbK...",
    ".KbbccnncbbnndnnndnnaaccbbbbK...",
    "KabbbcdccbbbdnbWbndaaacbbbbK....",
    "KabbbcccccbdbnnWnnadabbbbbaK....",
    "KaabbbbccdcaaaWWWaaabbbbbaK.....",
    "KaabbbbbdncccaaWaabbbbbbaaK.....",
    ".KaabbbdbbbbbbbbbbbbbbbaaK......",
    "..KKabdbbbbbbbbbbbbbbaaaK.......",
    "....KaabbbbbbbbbbbbaaaaK........",
    ".....KaaaabbbbaaaaaaaaK.........",
    ".....KaaaaaaaaKKKaaaaK..........",
    ".....KaaaaaaKK...KKKK...........",
    "......KaaaKK....................",
    "......KaKK......................",
    ".......K........................"
  ] };
  const fore = { x: -1, y: 0, rows: [
    "....KKKKKKKK......................",
    "...KaaaaaaaaKKK...................",
    "..KaaaaaaaaaaaaKKKK...............",
    "..KabbbbbbbbbbaaaaaKK.............",
    ".KaabbWWbbbbndbbaaaaaK............",
    "KaaabWWWbbbccnbbbbaaaaK...........",
    "KaaabbWccdcccccbbbbbaaaK..........",
    "KaabbcccnncccccccbbbbbaaK.........",
    "KaabbccccncccccQQQWQQbbaaK........",
    "KaabbbcccncccQQQQWWWQQbbaaK.......",
    "KaabbbccccncQQQnnnWnnnQbbaaK......",
    ".KaabbccccnQQdnnnbWbnnndbbaaK.....",
    ".KaabbccccQQQndbbbWbbbdnbbaaK.....",
    ".KaabbbccdQQnnbdbbWbbdbnnbaaaK....",
    ".KaabbbccdQQnbbbdnnndbbbnbaaaK....",
    ".KaaabbccbQWnbbbnnnnnbbbnWaaaaK...",
    ".KaaabbbcbWWWWWWnnWnnWWWWWWaaaK...",
    "..KaabbbnbbWnbbbnnnnnbbbnWaaaaaK..",
    "..KaabbnncbbnbbbdnnndbbbnaacbaaK..",
    "...KaabbccbbnnbdbbWbbdbnnaadbaaaK.",
    "....KabbbcbbbndbbbWbbbdnaaadbaaaK.",
    "....KaabbbcbbdnnnbWbnnndaaddcaaaK.",
    ".....KaabnbcabbnnnWnnnaaadbddbaaK.",
    ".....KaaadbbcaaaaWWWaaaaddbddbaaK.",
    "......KaaaabbcdaaaWaaadddddbdbaaK.",
    ".......KaaaabbccddddddbbddddbdaaK.",
    "........KKaaaabbcccdddddbbdddbaaaK",
    "..........KKaaaaabbbccdddnbdddbaaK",
    "............KKaaaaaaaabbccdnnddaaK",
    "..............KKaaaaaaaaaaaacnnaaK",
    "................KKKKKaaaaaaaaaanaK",
    ".....................KKKKKKKKaaaaK",
    ".............................KKKK."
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
    const a=t*Math.PI/24, flap=(1-Math.cos(2*a))/2;
    const y=Math.round(2*Math.sin(a)), rot=flap*180/Math.PI;
    turn(far,34,26,-.39*rot,0,y,true);
    paint(body,0,y);
    turn(hind,29,28,.36*rot,0,y,true);
    turn(fore,30,29,.32*rot,0,y+Math.round(2*flap),true);
    for(let i=0;i<4;i++){
      const k=(t+11*i)%24;
      if(k<20)star(7+i*11+Math.round(2*Math.cos(k/4)),32+k+y,k>9&&k<16?2:1,"n");
    }
    return canvas;
  };
})();
return frostmoth_iso;
},
function(){
const boar_iso = (() => {
  // 突進イノシシ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", P: "#ff8980", O: "#ca7026",
    H: "#733828", p: "#ff90b5", T: "#ea9647", u: "#ffcedc",
    J: "#aa5128", j: "#482333", r: "#de4180"
  };
  const hide = { x: -1, y: -3, rows: [
    "............................K..............................",
    "...........................KDK.............................",
    "...........................KDK........K....................",
    ".................K........KDDDK.....KKDK...................",
    "................KDK.......KDDDK....KDDDK...................",
    "................KDDK.....KDDDDDK..KDDDDK...................",
    ".................KDDKK...KDDDDDKKKDDDDDK...................",
    ".........KK......KDDDDK.KDDDHDDDDDDDDDDK...................",
    "........KDDKK....KDDHDDKKDDHHHDDDDDDDDK....KK..............",
    "........KDDDDKKK.KDDHHDDDDDHHHDDDDDHDDKKKKKDDK..K..........",
    ".........KDDDDDDKKODHHHHDDHHHHHDDJJJJJJJJJDDDKKKHK.........",
    ".........KDDDDDDDDODHJHHHHHHHHHJJJOJJJJJJJJJKKHHHK.........",
    "....KKKKK.KDHHDDDDDHHJJJHHHHHJOOOOOOOOJJJJJJJJHHHK.........",
    "...KHHHHHKKDDHHHDDDHHHJPJHHHHOOOOOOOOOOJJJJJJJJHHK.........",
    "..KHHHHHHHKODDDHHHDJJHJPPJJHHHOOOOOOOOOJJJJJJJJJJK.........",
    ".KHHHHHHHKOODJJJDHHJJHHJPPJJHHHOOOOOOOOJJJJJJJJJJK.........",
    ".KHHHjjjKOOOJJJJJJJJJJHJPPPJJHHOOOOOOOOJJJJJJJJJJJK........",
    "KHHHjKHKKOOOJJJJJJJJJJHJPPPPJJHHOOOOOOOJJJJJJJJJJJHK.......",
    "KHHHjHHKOOOJJJTTJJJJJJHHJPPPPJHHHOOOOOOJJJJJJJJJJDJK.......",
    "KHHHKjHKOOJTTTJJJJJJJJJHJJPPPPJHHHOOOOJJJJJJJJJJDJJHK..K...",
    "KjHHHjKOOOTJJJJJJJJJJJJHHJJPPJJDDOOOOJJJJJJJJJJDJJJHK.KCK..",
    "KjHHHKKOOOTOOJJJTJJJJJJJJHHJJJDDDDDOJJJJJJJJJJDKKJJHjKKWCK.",
    ".KHHHKJOOTOOOOTTJJJJJJJJJJOHHJHDDDDDDJJJJJJJJJKKWKJHjKCWCK.",
    ".KjHHKJOOTOOTTOOJJJJJJJJJJJOOHHOODDDDDDJJJJJJJKKKKHHjKCWCCK",
    ".KjjjKJOTOOOOOOOOOJJOOJJJJJJJJJJJJJDDDDDJJJJJJKHHKHHjKWWCCK",
    "..KKjKJOOOOOOOOOOOOJOOJJJJJJJJJJJJKKWDDJJJJJppppuuuppKWWWCK",
    "....KKJOOOOOOOOOOOOOOOJJJJJJJJJJJJKKWWKJJrpppuuupppuuppWWCK",
    ".....KJJOOOOOOOOOOOOOOJJJJJJJJJJJJKKKKKJrppuupppppppMppWWCK",
    ".....KJJJOOOOOOOOOOOOOJJJJJJJJJJJJKHHHKrpuuppppppppMMMppWCK",
    ".....KJJJJOOOOOOOOOOOOJJJJJJJJJJJJJKKKrpupppMMpppppMMMppCCK",
    ".....KHJJOJJOOOOOOOOOOOJJJJJJJCJJJJJJrrppppMMMMppppMMMppMCK",
    "......KJJJJJJJJJJJJJJJJJJJJJJJCCJJJJJrrpppMMMMMppppMMMpprK.",
    "......KHJJJJJJJJJJJJJJJJJJJJJJBWCCJJMrrpppMMMMMppppMMMppMK.",
    ".......KHJJJJJJJJJJJJJJJJJJJJJBCWWCJrrrpppMMMMMpppppMpppMK.",
    ".......KHHHJJJJJJJJJJJJJJJJJJJBCCWWWCCrpppMMMMppppppppprMK.",
    ".......KKHHHHHJJJJJJJJJHHHHJJJJCCWWWWWWWCppMMppppppppprMK..",
    ".......KKHHHHHHHHHHHHHHHHHHHHJJBCCWWWWWWCpppppppppppprMK...",
    ".......KJKHHHHHHHHHHHHHHHHHHHHHHCCCWWWWWWCppppppppprrMK....",
    ".......KjJKHHHHHHHHHHHHHHHHHHjHHBCCCCCWWWCrrrrrrrrrrMK.....",
    ".......KjJOKjHHHHHHHHHHHHHHHHHHjjBBCCCCCCCCrrrrrrMMMK......",
    ".......KjJOOKKHHHHHHHHHHHHHHHHjjjjjBBCCCCCCMMMMMMMKK.......",
    "........KJOOOOKKjHHHHHHHHHHjjjjjjjjjjBBBBBBBKKKKKK.........",
    "........KJOOOOOOKKjjjjjjjjjjjjjjjjjKKKKKKKKK...............",
    "........KjJOBBBBBBKKKjjjjjjjjjjjKKKBBBBBBBBK...............",
    "........KjJBBBBBBBBBKKKKKKKKKKKKDBBBBBBjBBjK...............",
    "........KjBBBBBBBBBBBK.........KDBBBBBBjBDjK...............",
    ".........KDBBBBBBjBBjK.........KDDBBBBBjDjjK...............",
    ".........KDBBBBBBjBDjK..........KDDDDDDDDjK................",
    ".........KDDBBBBBjDjjK...........KDDDDDDDK.................",
    "..........KDDDDDDDDjK.............KKKKKKK..................",
    "...........KDDDDDDDK.......................................",
    "............KKKKKKK........................................"
  ] };
  const leg = { x: 16, y: 25, rows: [
    ".....HHHHHHH......",
    "....HJOOOJJJH.....",
    "...HOOOOOOJJJH....",
    "..HOOOOOOOJJJJH...",
    ".HOOOOOOOOJJJJJH..",
    ".HOOOOOOOOJJJJJHH.",
    "HJOOOOOOOJJJHHHHHH",
    "HJJOOOOOJJJJHHHHHH",
    "HJJJJJJJJJJJHHHHH.",
    "HJJJJJJJJJJJHHHHH.",
    "HJJJJJJJJJJJHHHHHH",
    ".HJJJJJJJJJJHHHHH.",
    ".HJJJJJJJJJJHHHHK.",
    "..HJJJJJJJJJHHHjK.",
    "...HJJJJJJHHHHHjK.",
    "....HHHHHHHHHJHjK.",
    "....KHHHHHHHJJHjK.",
    "....KjJJBBBBBBBjK.",
    "....KjJBBBBBBBBBK.",
    "....KjBBBBBBBBBBBK",
    ".....KDBBBBBBjBBjK",
    ".....KDBBBBBBjBDjK",
    ".....KDDBBBBBjDjjK",
    "......KDDDDDDDDjK.",
    ".......KDDDDDDDK..",
    "........KKKKKKK..."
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
    const scratch=t<24?Math.sin(t%12*Math.PI/6):0;
    const pounce=Math.max(0,Math.min(1,(t-24)/5,(48-t)/14));
    const x=Math.round(5*pounce);
    const y=-Math.round(Math.abs(scratch)+2*Math.sin(pounce*Math.PI));
    paint(hide,x,y);
    turn(leg,26,31,(.47*scratch-.42*pounce)*180/Math.PI,x,Math.min(0,Math.round(scratch*4)),true);
    if(t<24&&t%12>4){
      const k=t%12-5;
      disc("T",18-2*k,45-Math.round(3*Math.sin(k/2)),1);
    }
    return canvas;
  };
})();
return boar_iso;
},
function(){
const parasolblade_iso = (() => {
  // 仕込みの唐傘　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", h: "#512531",
    T: "#ea9647", j: "#ffd29e"
  };
  const blade = { x: 34, y: -1, rows: [
    "..........................KK.",
    "......................KKKKBBK",
    "..................KKKKBBBCWK.",
    "...............KKKBBBCCCWWBK.",
    "..............KBBCCCCCWWSBK..",
    ".............KBCCCCCWWSSSBK..",
    "...........KKBCCCCCWCSSSBK...",
    "..........KBBCCCCCWCSSSBK....",
    ".........KBCCCCCCWCSSSBBK....",
    "........KBCCCCWWWSSSSSBK.....",
    ".......KBCCCCWWCSSSSSBBK.....",
    "......KBCCCWWWCSSSSSBBK......",
    "....KKBCCCWCWCSSSSSBBK.......",
    "...KBCCCCWCWSSSSSSBBK........",
    "..KBCCCCCCWSSSSSBBKK.........",
    ".KBCCCCCWWSSSSSBBK...........",
    "KBCCCCCWCSSSSSBBK............",
    ".KBCCCWSSSSSSBBK.............",
    "..KBCWSSSSSSBKK..............",
    "...KBSSSSSBBK................",
    "....KBSSSBBK.................",
    ".....KBSBKK..................",
    "......KBK....................",
    ".......K....................."
  ] };
  const parasol = { x: -2, y: 3, rows: [
    ".....................................KKKK...............",
    "....................................KMMMMKK.............",
    "...................................KMGOORMMKK...........",
    "..................................KMGGGGORRMMKK.........",
    "..................................KMHGGGGGORRMMK........",
    "..................................KMHHGGGGGGORRMK.......",
    ".................................KKEMHHHGGGGGOORMK......",
    "...............................KKEPPPMHHHHGGGGOORMK.....",
    ".............................KKEPPPPRRMMHHHHGGGORMK.....",
    ".......................KKK.KKEPPPPPRRMMRMMHHGGGOORMK....",
    "......................KhhhKEPPPPPRRRMRRPRRMMHGGGOORMK...",
    ".....................KhGOOhhPPPPRRMMRRPRRRMMHHGGGOORMK..",
    "....................KhGGYYOOhhRRRMMRPPRRRMMMMHHGGGORMK..",
    "....................KhHGGGYYOOhhhhhPPRRRMMMRRMHGGGOORMK.",
    "..................KKRhHHGGGGYYYYYGGhRRRMMMRRRRMHGGGOOMK.",
    "................KKRPPPhHHHGGGYYYYYGOhRMMMRRRRRMHHGGGOHMK",
    "..............KKRPPPPPPhHHHHGYYPPPREHhMMMRRRRRMMHHGOOHMK",
    "............KKRPPPPPPPRRhhHHYYYPWPRROhMMRRRRRMMMMHHHHHMK",
    "..........KKRPPPPPPPRRRRRMhhGYYPPRREHhMRRRRRRMMMMMHHHMK.",
    "........KKRPPPPPPPPRRRRRMMRhGGGRRREMHhRRRRRRMMMMMjMMMK..",
    ".......KRPPPPPPPPRRRRRRMMRRhOGGEEEMMHhRRRRRMMMMMMjKKK...",
    "......KHGPPPPPPPRRRRRMMMRRPPhOOOOOHHOHhRRRRMMMMMjK......",
    "......KEHGPPPPPRRRRRMMMRPPPPRhHHHHHGOOhRRRMMMMMjK.......",
    "......KEEHGGPRRRRRRMMRRPPPPRRRhhhHGGGOHhRMMMMMjK........",
    "......KEEHRRGGRRRMMMRRPPPPRRRRMMhHGGGOOhEMMMMjK.........",
    ".......KEEHRRRRRMMMRRPPPPRRRRMMMMhHGTGOHhMMMjK..........",
    ".......KEEEHHRRMMMRRPPPPRRRRMMMMRhHGTGOOhMMjjK..........",
    ".......KEEERRHHMMRPPPPPRRRRMMMMRRRhHGTGOHhMjK...........",
    ".......KEEERMMHRRPPPPPRRRRMMMMRRRRhHGTGOHhjK............",
    ".......KjEEMMMHOPPPPPRRRRMMMMRRRRRRhHGTOHhK.............",
    "........KjjEMRRHOPPPRRRRRMMMRRRRRRRhHHTHHhK.............",
    ".........KKjEMRHPOORRRRRMMMRRRRRRRREhHHHhK..............",
    "..........KKKjRHHHROORRMMMMRRRRRRREMMhhhK...............",
    ".........KHOGKjRRRHHHOMMMMRRRRRRREEMMMjK................",
    ".........KqHOKjERRRRROMMMRRRRRRRREMMMjK.................",
    "........KqSSHOKjRRRRMHOOOOORRRRREMMMjK..................",
    "......KKSSSSSHGKERRMMMHRRRRORRREEMMjK...................",
    ".....KqSSSSSSHOKjjjjjMHHHHHORREEMMjjK...................",
    "..KKKqSSSSSSKBHOKjjjjjEEMRHROREMMjjK....................",
    ".KOOOSSSSSSKBDDHOKKKjjEEEERHOEEMjjK.....................",
    "KHGOOOSSSSKBDDqqHOOOKKKKjjEHEEMMjK......................",
    "KHOGOOOSBKBDDqqqKHHHK...KjjHEMMjK.......................",
    "KHHOGOOOKDDDqqqK.KHK.....KjEHMjK........................",
    ".KHHOGOKHDqqqqK...K......KjjHjjK........................",
    "..KHHGOOOqqqKK............KjjjK.........................",
    "...KHOGOOOqK...............KjK..........................",
    "...KHHOGOOHK................K...........................",
    "....KHHOOOHK............................................",
    ".....KHHHHHK............................................",
    "......KHHHK.............................................",
    ".......KKK.............................................."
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
    const reach=Math.min(1,Math.max(0,(k-8)/6),Math.max(0,(39-k)/7));
    paint(blade,-Math.round((1-reach)*15),Math.round((1-reach)*12));
    paint(parasol);
    if(k>14&&k<24){
      const x=34+k;
      star(x,Math.round((60-x)*.8),k<17||k>21?1:3,"W");
    }
    return canvas;
  };
})();
return parasolblade_iso;
},
function(){
const pineapple_iso = (() => {
  // 完熟パイナップル　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", F: "#fff2ce", I: "#ffdf9e",
    J: "#aa5128"
  };
  const crown = { x: -1, y: -8, rows: [
    "..............................V...............",
    ".............................VUV..............",
    "..........V.................VUNV..............",
    ".........VUV........V......VNUVV..............",
    ".........VNUV......VLV....VVUNVV..............",
    ".........VVUNV.....VLV...VVNUNVV..............",
    "..........VNUVV...VULNV..VNUNNVV..............",
    "..........VNUNVV..VULNV.VNUNNVV...............",
    "..........VVNUNVVVNULUNVNNUNNVV...............",
    "..........VVNUNNVVUULUNVNUNNNVV.............V.",
    "..........VVNNUNNVUULUNVNUNNVVV...........VVUV",
    ".VV........VNNUNVNULUUNNVNNNVVV.........VVUUV.",
    "VLVVV......VVNNUVNULUUNNVNNNVVV.....VVVVNUNVV.",
    ".VLUVVV....VVNNUVUULUUNNVNNNVVV...VVNLVNUNVV..",
    ".VULUUVVV..VVNNVNUULUUUNNVNVVV..VVNLLVUUNVVV..",
    "..VULLUVVVV.VVNVNUULUUUNNVNVVVVVNLLUVUNNVVV...",
    "..VVUULUUVVVVVVNUUULUUUNNNVVVVNULUUNVNNVVV....",
    "...VUUULUUUVVVVNUUULUUUNNNVVNULLUNNVNNVVVV....",
    "...VVUUULUUUVVVNUUULUUUNVVNULLUUNNVNNVVVV.....",
    "....VVUUULUUVVVNUUULUUUVNUULUUUNNVNNVVVV......",
    "....VVUUULUUUVVNUUULUUUVNUULUUNNNVNNVVVV......",
    ".....VVUUULUUVVNUUULUUVNUULUUUNNVNNVVVV.......",
    ".....VVUUULUUUVNUUULUUVNUULUUNNNVNVVVV........",
    "......VVUUULUUVVNUUULVNUULUUUNNVNVVVVV........",
    "......VVUUULUUUVNUUULVNUULUUNNNVNVVVV.........",
    ".......VVUUULUUVNUUUVNUULUUNNNVNVVVVV.........",
    ".......VVUUULUUVNUUUVNUULUUNNNVVVVVV..........",
    "........VVUUULUVNUUVNUULUUNNNVVVVVV...........",
    "........VVUUULUVNUUVNUULUUNNNVVVVVV...........",
    ".........VVUUULVNUVNUULUUNNNVVVVVV............",
    "..........VVVVVVVVVVVVVVVVVVVVVVV............."
  ] };
  const fruit = { x: 1, y: 12, rows: [
    ".................KK...........KKKKK....",
    "....KKKK........KVNK........KKNNNNNK...",
    "...KNNNNKK.....KVNNNK.....KKNNNNNLVVK..",
    "..KVNNNNNNKK..KKVNNNVKKKKKNNNNNNLNVK...",
    "..KVVNNNNNNNKKGGVNNNNGGONNNNNVLLNVVK...",
    "...KVNVNNNNNNNGGVNNNNVGNNNNLNVNNVVK....",
    "...KVVVVNNNNNNNGVNNNNNNNNNLNVVNVVK.....",
    "....KVVVVNNNNNNNVNNNNNNNNLNNVNVVK......",
    ".....KVVVNNNNNNNNNNNNNNNLNNVNVVGK......",
    ".....KYFVVVNNLNNNNNNNNNLNNVVVVGYGK.....",
    "....KYFGGVVVNNLLNNNNNNNNNVVVJGYOOGK....",
    "....KOJGJGYVVVNNLLNNNNNNVVYJGOJOJJK....",
    "...KYGGJGGOYVVVVNVNNNNNVVGGYJOOJOJGK...",
    "..KYFYOGGOGOGGVVVVNNNVVVGGGJOJOOJGYGK..",
    "..KFGYGGOGYGOGGGVVVVVVVGGGJOGOJOJYOGK..",
    ".KYJGJYOOYFYGOOGOGVVLVVGOOJGYGOJGJOJGK.",
    ".KOGJGOGOFGGYOOOYYFVVVVOOJGYOOJOJOJOJK.",
    ".KOGGGGYGJGJGYOGOGJGVVOGOGOJOJOGOOOOJK.",
    "KOGOGOYGYOJGGOGYGOGJGOGYGOOOJJGOGJOJJHK",
    "KGGOOGYFGYOGOGYGYGOGGGYGYGOOJOGYOGJJJHK",
    "KGGGGOFGGYOOOYGFGYOGOYGFGYOJJGYOOGOJJHK",
    "KOGOYOJGJGOOYGFGGGYOYGFGGGYJJOJOJJGJJHK",
    "KOGGYYOJGOGOGGJGJGOGOGJGJGGJOJOJOOGGJHK",
    "KOOYFYOGGGYGGGGJGOGYGOGJGGGOGOOOJGYGJHK",
    "KOGFGGYOOYGYOGGGGGYGYGOGGGJGOGJOOYOOGJK",
    "KOYJGJYJGYFGYOGGOYGFGYOGGJOGYOGJGJOJGJK",
    "KOOGJGJOJFGGYOOJYGFGGGYJOJGYOOJOJOJOOJK",
    "KOOGGGOGOJGJGYJOJGJGJGJOJGOJOJOGOOOOJHK",
    "KOOOGJGOGJJGGJOGOJGJGJOGOJOOJJGOGJOOJHK",
    ".KOOJOGYOGJGGOGOGOJGGOGOGOJOJOGYOGJJHK.",
    ".KOOJGYOOGJGJGOYOGJGJGOYOGJOJGYOOGJJHK.",
    ".KOJGOJOJOJJGOYOOOGJGOYOOOGJJOJOJOGJHK.",
    "..KOJOOJOJOJOOJOJOJJOOJOJOOJOJOJOOJHK..",
    "..KOJJOOJOGOJOOJOOJOJOOJOOJOGOJOOOJHK..",
    "...KOJOOJGYGOOOOOJOGOJOOOOJGYGOOOJHK...",
    "....KOJJGYOOGJOOJOGYGOJOOJGYOOGJJHK....",
    "....KJJGOJOJOGJJGGYOOGGJJGOJOJOGJHK....",
    ".....KJJOOJOOJJGOOJOJOOGJJOOJOOJHK.....",
    "......KJJOOOJJJJOOOJOOOJHHJOOOJHK......",
    ".......KJJOJJJJJJOOOOOJHHHJJOJJK.......",
    "........KKJJJJJJJJJOJJHHHHHJJKK........",
    "..........KKHHHHHHJJJHHHHHHKK..........",
    "............KKHHHHHJHHHHHKK............",
    "..............KKKKKKKKKKK.............."
  ] };
  const slice = { x: 26, y: 26, rows: [
    "..........KKKKKKKKKKK..........",
    ".......KKKGGGGGGGGGGGKKK.......",
    ".....KKGGGFFFFFFFFFFFGGGKK.....",
    "...KKGGFFFFIFFFFIFFFFFFFGGKK...",
    "..KGGFFFFFFFIFFFIFFFFIFFFFGGK..",
    ".KGGFFFIIFFFFIFFIFFIIFFFFFFGGK.",
    ".KGFFFFFFFIFFOOOOOFFFFFIIIFFGK.",
    "KGGYIIYYYYFFOOOOOOOFFYYYYYYYGGK",
    "KGGYYYYYYYFOOJJJJJOOFYYYYYYYGGK",
    "KGGYYYYYYYFFJJJJJJJFFYYYYIIYGGK",
    "KTGYYIIIYYYFFKKKKKFFIYYYYYYYGTK",
    "KTGGYYYYYYIIYYIYYIYYYYIIYYYGGTK",
    "KJTGGYYYYIYYYYIYYYIYYYYYYYGGTJK",
    "KJTYOGGYYYYYYYIYYYYIYYYYGGOTTJK",
    ".KJTYYOGGGYYYYYYYYYYYGGGOOTTJK.",
    ".KJOOTYYOOGGGGGGGGGGGOOOTTOOJK.",
    "..KOOOOTYYYYYOOOOOOOOTTTOOOOK..",
    "...KKOOOOOTTTTTTTTTTTOOOOOKK...",
    ".....KKOOOOOOOOOOOOOOOOOKK.....",
    ".......KKKOOOOOOOOOOOKKK.......",
    "..........KKKKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 16, 1, 1);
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
    const a=t*Math.PI/24;
    each(crown,(x,y,c)=>dot(x+Math.round((22-y)*.16*Math.sin(a)),y,c));
    paint(fruit);
    const lift=(1+Math.cos(a))/2;
    turn(slice,41,35,.23*Math.sin(a)*180/Math.PI,Math.round(2*lift),5-Math.round(22*lift),true);
    return canvas;
  };
})();
return pineapple_iso;
},
function(){
const fishinghut_iso = (() => {
  // 水上の釣り小屋　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", R: "#f43c49", E: "#bf1c39", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", a: "#202e63", c: "#258ee8", h: "#512531",
    Z: "#10959a", T: "#ea9647", d: "#64ceff", I: "#ffdf9e",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const hut = { x: 0, y: -8, rows: [
    "..........................K..................................",
    "........................KKWKK................................",
    ".......................KWWWWCK...............................",
    ".......................KWWWKWK...............................",
    "..............KK....KKKKWWWWCGKK.............................",
    ".............KBBKKKKWWWWWWWCCKGGK............................",
    ".............KKBBAAAAAWWCCCAABKK.............................",
    "............KMRKKBAAAAAWWWABBK...............................",
    "...........KMPPPRKBAAAAAWWBBBK...............................",
    "..........KMRMPPPRKKWWWWWBBBK................................",
    "..........KRMPRRRPPPKKBBBBBKKK...............................",
    ".........KRMPRRRRMPPPRKKKKKKQQKK.............................",
    "........KRRMPRRRMPRRRPPPRRMMKKQQKK...........................",
    ".......KRRMPRRRMPRRRRMPPPPRRMMKKQQKK.........................",
    "......KMRMPRRRRMPRRRMPRRRRPPRRMMKKQQKK.......................",
    ".....KMRMPRRRRMPRRRMPRRRRMPRPPRRMMKKQQKK.....................",
    "....KMRMPRRRRMPRRRRMPRRRMPRRRRPPRRMMKKKQKK...................",
    "...KMRMPRRRRMPRRRRMPRRRMPRRRRMPRPPRRPPMKKKKK.................",
    "...KRRMPRRRMPRRRRMPRRRRMPRRRMPRRRRPPMMPPPMKKKK...............",
    "..KRRMPRRRMPRRRRMPRRRRMPRRRMPRRRRRPMMMMMMPPMKKK..............",
    ".KRRMPRRRRMPRRRMPRRRRMPRRRRMPRRRRPMMMMMMMMMPPPMKK............",
    "KMPMPRRRRMPRRRMPRRRRMPRRRRMPRRRRPMMMMMMMMMMMMMPPMK...........",
    "KMMPPERRMPRRRRMPRRRMPRRRRMPRRRRPMMMMKKMMMMMMMMMMMK...........",
    "KMMMMPPMPRRRRMPRRRMPRRRRMPRRRRPMMMMKnnKKKKMMMMMMK............",
    ".KKMMMMPPERRMPRRRRMPRRRMPRRRRRPMMMKnnKKHKdKKKKMMK............",
    "...KKMMMMPPMPRRRRMPRRRMPRRRRRPMMMKnKKHHHKddddQKK.............",
    "....KKKMMMMPPERRMPRRRRMPRRRRPMMMKKKHHJJHKddddQK..............",
    "....KQcKKMMMMPPMPRRRRMPRRRRPMMMKKHHJJHHHKddddQK...KKKKK......",
    "....KQcadKKMMMMPPERRMPRRRRPMMMMKHJJHHYHHKddddQK..KTOOOTK.....",
    "....KQcadKCKKMMMMPPMPRRRRPMMMMKJJHHYYYHHKddddQK..KOOOOOK.....",
    "....KQcadKCaWKKMMMMPPERRPMMMMKHHHYYYYYHHKddddQK..KOOOOOK.....",
    "....KQcadKCBWWYKKMMMMPPPMMMMKKHHYYYYYHHHKddddQK..KOOOJHK.....",
    "....KQcadKCaBBYBYKKMMMMMMMMKdKHHYYYHHTJHKddddQK..KOOOJHK.....",
    "....KQcadKCaYYBBYYYKKMMMMMKddKHHYHHJTTJHKddddQKK.KOOOJHK.....",
    "....KQcadKCaYYYBBBYaCKKMMKdddKHHHOOJTGJHKddddQKTKKOOOJHK.....",
    "...KKQcadKCCaaYBYYBBCKcKKndddKHJOOOJHYJHKddddQKJIKOOOJHK.....",
    ".KKTKQcadKBBCCaBYYYaCKcadndddKHJOOOJGTJHKddddQKITKOOOJHKK....",
    "KITTKQcadcKKBBCCaaYaCKcadndddKHJOOOJTTJHKddddQKTTKOOOJHKK....",
    "KJIIKQcadccaKKBBCCaaCKcadndddKHJOOOJTTJHKddddQKTTKOOOJHKKK...",
    "KJJJIKQQcccadcKKBBCCCKcadndddKHJOOOJTJJHKdddQKTTTKOOOJHKTTKK.",
    "KhJJJJKKQQcadccaKKBBCKcadndddKHJOOOJJHHKddQKKTTTJKOOOJHKTJIIK",
    "KhhhJJJIKKQQcccadcKKBKcadndddKHJOJJHHKKdQKKTTTJIIKJJJHhKIIIOK",
    ".KhhhhJJJJKKQQcadccaKccadndddKHJJHHKKdQKKTTTJIITTKJJJHhKIOOOK",
    "..KKhhhhJJJJKKQQcccadccadndddKHHHKKdQKKTTTJIITTTTTKKKKKOOOOhK",
    "....KKhhhhJJJJKKQQcadccadndddKHKKdQKKTTTJIITTTTTTJIIIOOOOhhhK",
    "....KOKKhhhhJJJJKKQQcccadnddddKdQKKTTTJIITTTTTTJIIIOOOOhhhhK.",
    "....KOTOKKhhhhJJJIKKQQcadnddddQKKTTTJIITTTTTTJIIIOOOOhhhhKK..",
    "....KOOOOOKKhhhhJJJJKKQQcnddQKKTTTJIITTTTTTJIIIOOOOhhhhKK....",
    "....KOOOOOJHKKhhhhJJJJKKQQQKKTTTJIITTTTTTJIIIOOOOhhhhKKHK....",
    "....KJJJOJHhK.KKhhhhJJJJKKKTTTJIITTTTTTJIIIOOOOhhhhKKOJHK....",
    "....KJJJJJHhK...KKhhhhJJJJIIJIITTTTTTJIIIOOOOhhhhKKOOOJHK....",
    ".....KKKJKKK......KKhhhhJJJIIITTTTTJIIIOOOOhhhhKKJJJOJHhK....",
    "........K...........KKhhhhJJJJIITJIIIOOOOhhhhKK.KJJJJJHhK....",
    "......................KKhhhhJJJJIIIOOOOhhhhKK....KKKJKKK.....",
    "........................KKhhhhJJJTOOOhhhhKK.........K........",
    "..........................KKhhhhJTOhhhhKK....................",
    "............................KKhhhhhhhKK......................",
    "............................KOKKhhhKK........................",
    "............................KOTOKKKHK........................",
    "............................KOOOOOJHK........................",
    "............................KOOOOOJHK........................",
    "............................KJJJOJHhK........................",
    "............................KJJJJJHhK........................",
    ".............................KKKJKKK.........................",
    "................................K............................"
  ] };
  const buoy = { x: 39, y: 19, rows: [
    "........KKKKKKK......",
    "......KKWWWWWWWKK....",
    "....KKPPWWWWWWWRRK...",
    "...KMPPPWWWWWWWRRRK..",
    "..KMPPPPWWWWWWWRRRRK.",
    ".KMMPPPPWWBBBWWRRRRK.",
    ".KMPPPPPBKKBBBMRRRRRK",
    "KMMWWWWWK..KKMMWWWWWK",
    "KBBWWWWK....KBBBWWWWK",
    "KBBWWWWK.....KBBWWWWK",
    "KBBWWWWK.....KBBWWWWK",
    "KBBWWWWK.....KBBWWWWK",
    "KBBWWWWK.....KBBWWWWK",
    "KBBWWWWWK....KBWWWWWK",
    "KBBRRRRRKK..KBBRRRRRK",
    "KMMMRRRRWWKKKWWRRRRK.",
    ".KMMEEEEAAAAAAAEEEEK.",
    ".KMMMEEEAAAAAAAEEEK..",
    "..KMMMEEAAAAAAAEEK...",
    "...KMMMBAAAAAAAMK....",
    "....KKBBBBBBBBKK.....",
    "......KKKKKKKK......."
  ] };
  const water = { x: 1, y: 39, rows: [
    "..QQZZZZZZZnnn.............................................",
    "QZZWWWWWddZZZZQ............................................",
    "QZdddddddddZZZQ...............................QQZZZZZZZnnn.",
    "QZZdddddddZZZZQ.............................QZZWWWWWddZZZZQ",
    ".ddddddddZZQQ...............................QZdddddddddZZZQ",
    "............................................QZZdddddddZZZZQ",
    ".............................................ddddddddZZQQ..",
    "...........................................................",
    "...........................................................",
    "...........................................................",
    "...........................................................",
    "...........................................................",
    "..........................QQZZZZZZZnnn.....................",
    "........................QZZWWWWWddZZZZQ....................",
    "........................QZdddddddddZZZQ....................",
    "........................QZZdddddddZZZZQ....................",
    ".........................ddddddddZZQQ......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 16, 1, 1);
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
    const a=t*Math.PI/24;
    paint(hut);
    turn(buoy,50,20,.29*Math.sin(a)*180/Math.PI,0,0,true);
    each(water,(x,y,c,i,j)=>dot(x+Math.round(2*Math.sin(2*a+j*.6)),y+Math.round(Math.sin(2*a)),c));
    return canvas;
  };
})();
return fishinghut_iso;
},
function(){
const fireflyjar_iso = (() => {
  // 蛍の虫かご　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", h: "#512531",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    Z: "#10959a", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    n: "#257c51", Q: "#0b5263"
  };
  const cage = { x: -2, y: -4, rows: [
    ".........................KKKKK.........................",
    ".......................KKHHHHHKK.......................",
    ".....................KKHHHIIIHHHKK.....................",
    "....................KHHHIIHHHIIHHHK....................",
    "...................KHHIIHHHHHHHIIHHK...................",
    "..................KHHIHHHHHHHHHHHIHHK..................",
    "..................KHIHHHHHHKHHHHHIHHHK.................",
    ".................KHHIHHHHKK.KKHHHHIHHK.................",
    "................KHHIKKKKKKKKKKKKKKKHHHK................",
    "................KKKKIIIKKKKKKKKKIIIKKKK................",
    ".............KKKIIIIIKKYYYIIIYYYKKIIIIIKKK.............",
    "...........KKIIIITTOKYYIIHHHHHIIYYKOTTIIIIKK...........",
    "..........KIIITOOOHKYIIIHHHHHHHIIIYKHOOOTIIIK..........",
    ".........KIITOOHHHHKIIIIIHHHHHIIIIIKHHHHOOTIIK.........",
    "........KIITOOHTHHHKIIIIIIIIIIIIIIIKHHHTHOOTIIK........",
    ".......KIIIOOHHTHHHKTIIIIIIIIIIIIIJKHHHTHHOOIIIK.......",
    ".......KTTOOHHHTHHHKOIIIIIIIIIIIOOJKHHHTHHHOOTTK.......",
    ".......KTTTOOHHTHHHKOTTIIIIIIITTJJJKHHHTHHOOTTTK.......",
    "......KKJTTTOOHTHHHTKTTTTTTTTTOOJJKTHHHTHOOTTThKK......",
    "......KKHJTTTOOHHHHTHKKTTTTTTTOOKKHTHHHHOOTTThhKK......",
    ".....KHKHHJTTTTOOOHHHHHKKKKKKKKKHHHHHOOOTTTThhhKHK.....",
    "....KHOJKHHTTTTTTTTOOOOOOOHHHOOOOOOOTTTTTTHHhhKJJHK....",
    "....KHOHOKHJJTTTTTTTTTTTTTTTTTTTTTTTTTTJHHhhhKOJJHK....",
    "...KHOJHOJKJJJJJTTTTTTTTTTTTTTTTTTTJJJJHhhhhKJHOJJHK...",
    "..KHOJHOJJHKKJJJJJJJTTTTTTTTTTTTTTJHHHHHhhKKHOJHOJJHK..",
    "..KHOJHOJJHQIKKKJJJJJJJJJJJJJJJJJHHHHHHKKKhQHOJHOJJHK..",
    "..KHOJHOJJHQITQQKKKKJJJJJJJJJJJJJHHKKKKQIThQHOJHOJJHK..",
    ".KHOJHOJJHQQITQQQQhIKKKKKKKKKKKKKKKQhQQQIThQQHOJHOJJHK.",
    ".KHOJHOJJHQITQQQQQhITQQQQQITQQQQQITQhQQQQITQQHOJHOJJHK.",
    ".KHOJHOJJHQITQQQQQhITVVVVVITVVVVVITQhQQQQITQQHOJHOJJHK.",
    "KHOJJHOJJHQITQQQVVITVVVVVVITVVVVVVIThVVQQITQQHOJJHOJJHK",
    "KHOJJHOJJHQITQVVVVITVVVVVVITVVVVVVIThVVVVITQQHOJJHOJJHK",
    "KHOJJHOJJHQITVVVVVITVVVVVVITVVVVVVIThVVVVITQQHOJJHOJJHK",
    "KHOJJHOJJHQITVVVVVITVVVVVVITVVVVVVIThVVVVITVQHOJJHOJJHK",
    "KHOJJHOJJHVITVVVVVITVVVVVVITVVVVVVIThVVVVITVVHOJJHOJJHK",
    "KHOJJHOJJHVITVVVVVITVVVVVVITVVVVVVIThVVVVITVVHOJJHOJJHK",
    "KHOJJHOJJHVITVVVVVITVVVVVVITVVVVVVIThVVVVITVVHOJJHOJJHK",
    "KHOJJHOJJHVITVVVVVITUUVVVVITVVVVUUITUNVVVITVUHOJJHOJJHK",
    "KHOJJHOJJHUITVVVVVITUUUVVVITVVVUUUITUNVVVITUUHOJJHOJJHK",
    "KHOJJHOJJHUITVVVVNITUUUUVVITVVUUUUITUNVVUITUUHOJJHOJJHK",
    "KHOJJHOJJHUITUVVVNITUUUUUVITVVUUUUITUNVUUITUUHOJJHOJJHK",
    "KHOJJHOJJHUITUUVVNITLUUUUUITVUUUUUITNNUUUITULHOJJHOJJHK",
    "KHOJJHOJJHUITUUUVVITULUUUUITUUUUULITNNUUUITLUHOJJHOJJHK",
    "KHOJJHOJJHUITUUUUVITULUUUUITUUUULUITNUUUUITUUHOJJHOJJHK",
    "KHOJJHOJJHLITUUUUVITUULUUUITUUUULUITNUUUUITUNHOJJHOJJHK",
    "KHOJJHOJJHNITUUUUUITUULUUUITUUULUUITUUUULITNNHOJJHOJJHK",
    "KHOIIIIJJHNITUUUUUITUUULUUITUUUUUUITUUUUUITUUHOJIIIIJHK",
    "KHOIIIIJJHNITUUUUUITUUULUUITUUUUUUITUUUUUITUUHOJIIIIJHK",
    "KHOIIIIJJHNITLLUUUITUUUUUUITUUUUUUITNNUUUITUUHOJIIIIJHK",
    "KHOOIIIIJHNITNULLUITUUUUUUITUUUUUUITNNUUUITUUHOIIIIOJHK",
    "KHOHOIIIIHVITNNUULITUUUUUUITUUUUUUITNNUUUITLLHIIIIOHJHK",
    ".KHHHOIIIIQITNNNNUITLUUUUUITUUULLLITNNLLLITNNIIIIOHHHK.",
    "..KKKHOIIIIITNNNNNITNUUUUUITLLLUNNITNUUNNITIIIIIOHKKK..",
    "...KKHHOOIIIIIINNNITNUUULLITUUNNNNITNNNNIIIIIIOOHHKK...",
    "...KKHOHHOOIIIIIIIITNNLLUUITNNNNNNITIIIIIIIIOOHHJHKK...",
    "...KHKHHHHHOOOIIIIIIIIIIIIIIIIIIIIIIIIIIIOOOHHHHHKhK...",
    "....KHKKKKKHHHOOOOIIIIIIIIIIIIIIIIIIIOOOOHHHKKKKKhK....",
    "....KHHHOOOKKKHHHHOOOOOOOOOOOOOOOOOOOHHHHKKKHHHhhhK....",
    ".....KKHJJOOOOKKKKHHHHHHHHHHHHHHHHHHHKKKKJHHHhhhKK.....",
    ".......KJJJJJJOOOOKKKKKKKKKKKKKKKKKKKJJJJHhhhhhK.......",
    "........KKJJJJJJJJOOOOOOOOOOOOOOOOOJJHHHHHhhhKK........",
    "..........KKKKJJJJJJJJJJJJJJJJJJJJHHHHHHHKKKK..........",
    "..............KKKKJJJJJJJJJJJJJJJJHHHKKKK..............",
    "..................KKKKKKKKKKKKKKKKKKK.................."
  ] };
  const fly = { x: -8, y: -7, rows: [
    "..KK.........KK..",
    ".KZZKK.KKK.KKCCK.",
    "KZZZZZKZZZKCCCWCK",
    "KZZnZZZZZWQCWWCCK",
    ".KZZnnZZZQQCCCCK.",
    ".KZZZZQQQQKCCCCK.",
    "..KZZZOKKKHCCCK..",
    "...KKOOOOOOHKK...",
    "...KOOOOOOHHhK...",
    "...KOOOOOHHHhK...",
    "...KHHOOHHHhhK...",
    "....KHHHHHhhK....",
    ".....KhhhhhK.....",
    "......KKhKK......",
    "........K........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 12, 1, 1);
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
    const t = frame % 60;
    paint(cage);
    const a=t*Math.PI/30;
    for(let i=0;i<2;i++){
      const phase=i?2*a+1:a;
      const x=Math.round(25+Math.cos(phase)*(i?12:14));
      const y=Math.round((i?38:26)+5*Math.sin(phase*2));
      const light=Math.cos(phase*2+i);
      paint(fly,x,y);
      disc(light>.3?"Y":light>-.6?"G":"J",x,y+2,light>0?3:2);
      if(light>.3)star(x,y+2,1,"W");
      if(light>.8)star(x+(i?-5:5),y-3,1,"Y");
    }
    return canvas;
  };
})();
return fireflyjar_iso;
},
function(){
const hourbell_iso = (() => {
  // 卓上の呼び鈴　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    o: "#ee9627", T: "#ea9647", F: "#fff2ce"
  };
  const base = { x: -4, y: 27, rows: [
    ".........................KKKKKKKKKKK.........................",
    "..................KKKKKKKAAAAAAAAAAAKKKKKKK..................",
    "..............KKKKAAAAAAADDDDDDDDDDDAAAAAAAKKKK..............",
    "...........KKKAAAADDDKKKKKKKKKKKKKKKKKKKDDDAAAAKKK...........",
    "........KKKAAADDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDAAAKKK........",
    "......KKAAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAAKK......",
    ".....KAAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAAK.....",
    "....KAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAK....",
    "...KAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAK...",
    "..KAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAK..",
    ".KAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAK.",
    "KAADDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDAAK",
    "KAADDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDAAK",
    "KSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSK",
    "KSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSK",
    "KSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSK",
    "KBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSqK",
    "KBBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSqqK",
    "KBBBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSqqqK",
    "KBBBBSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSqqqqK",
    "KBBBBSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSDqqqqK",
    "KDBBBSSSSSSDDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKDDSSSDDDqqqqK",
    "KDDBAASSSSSSSSDDDKKKKKKKKKKKKKKKKKKKKKKKKKKKDDDSSSDDDDDDqqqqK",
    ".KDDBSAASSSSSSSSSSDDDKKKKKKKKKKKKKKKKKKKDDDSSSSBBDDDDDDDqqqK.",
    "..KDDSSSAAASSSSSSSSSSSSSSDDDDDDDDDDDSSSSSSSBBBBBBDDSSDDDqqK..",
    "...KDDSSSSSAAAASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBSSSSDDDDqqK...",
    "....KDBBSSSSSSSAAAAAASSSSSSSSSSYFFFYYOSSBBBSSSSBBDDDDqqqK....",
    ".....KBBBBBSSSSSSSSSSAAAAASSSSSFWFFYYGSSSSSBBBBBBDqqqqqK.....",
    "......KKBBBBBBSSSSSSSSSSSSSSSSYYYYYYGOHSBBBBBBBDDqqqqKK......",
    "........KKKBBBBBBBSSSSSSSSSSSSSGYYGGOOSSBBBDDDDDDqKKK........",
    "...........KKKBBBBBBBBBBBSSSSSSOOOOOHHBDDDDDDDDKKK...........",
    "..............KKKKBBBBBBBBBBBBBBBBBBBBBDDDDKKKK..............",
    "..................KKKKKKKBBBBBBBBBBBKKKKKKK..................",
    ".........................KKKKKKKKKKK........................."
  ] };
  const push = { x: 13, y: -3, rows: [
    "........KKKKKKKKKKK........",
    "......KKKKKKKKKKKKKKK......",
    "....KKKKWWWWWWWWWWWKKKK....",
    "...KKKWWAACCCCCCCAAWWKKK...",
    "..KKWWCWWWWWWWCCCCCCCWWKK..",
    ".KKWAWWWWWWWWWCCCCCCCCAWKK.",
    "KKWWCWWWWWWWCCCCCCCCCCCWWKK",
    "KKAACCCCCCCCCCCCCCCCCCCAAKK",
    "KKAACCCCCCCCCCCCCCCCCCCAAKK",
    "KKSAACCCCCCCCCCCCCCCCCAADKK",
    "KKSSAACCCCCCCCCCCCCCCAADDKK",
    "KKSSAAAAAACCCCCCCAAAABBDDKK",
    "KKBSAAAAAAAAAAAAAAASSBBDDKK",
    "KKBBWWAAAAAAAAAAASSSSBBDDKK",
    ".KKBSSWWWWWAAAAAASSSSDDDKK.",
    "..KKSSSSAAAAAAAAASSBBDDKK..",
    "...KKKSSSSSSSSSSSBBBBKKK...",
    "....KKKKSSSSSSSSSBBKKKK....",
    "......KKKKKKKKKKKKKKK......",
    "........KSAWWAASBDK........",
    "........KSAWWAASBDK........",
    "........KSAWWAASBDK........",
    "........KSAWWAASBDK........",
    "........KSAAAAASBDK........",
    "........KBAAAAASBDK........",
    "........KBSSAAABDDK........",
    ".........KSSSSSBDK.........",
    "..........KKSSSKK..........",
    "............KKK............"
  ] };
  const bell = { x: 1, y: 17, rows: [
    "....................KKKKKKKKKKK....................",
    ".................KKKYYYYYYYYYYYKKK.................",
    "..............KKKYYYYYYYYYYYYYYYYYKKK..............",
    "............KKYYYYYYYYYYYYYYYYYYYYYYYKK............",
    "...........KYYYYYYYYYYYYYYYYYYYYYYYYYGGK...........",
    ".........KKYYYYYFYYYYYYYYYYYYYYYYYYYGGGGKK.........",
    "........KYYYYYFFFFYYYYYYYYYYYYYYYYGGGGGGGGK........",
    ".......KYYYYYFFFFFYYYYYYYYYYYYYYYGGGGGGGGGGK.......",
    "......KYYYYYFFFFFYYYYYYYYYYYYYYGGGGGGGGYGGGGK......",
    ".....KYYYYYFFWWFFYYYYYYYYYYYYYGGGGGGGGGYGoGGGK.....",
    ".....KYYYYYFWWWFYYYYYYYYYYYYGGGGGGGGGGGGYGoGGK.....",
    "....KYYYYYFWWWFFYYYYYYYYYYYGGGGGGGGTTTTGYGGoGGK....",
    "...KHYYYYYWWWFFYYYYYYYYYYGGGGGGGGGGTTTTTTYTToTHK...",
    "..KHYYYYYFWWFFYYYYYYYYYGGGGGGGGGGGGTTTTTTYTToToHK..",
    "..KHYYYYYYFFFYYYYYYYYGGGGGGGGGGGGGGTTTTTTYTToToHK..",
    ".KHYYYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGTTTTTTYTToTooHK.",
    "KFHYYYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGYooooooHFK",
    "KFHYYYYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGYoooooOHFK",
    "KYOHYYYYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGoooooooOHOYK",
    "KYYHTYYYYYYGGGGGGGGGGGGGGGGGGGGGGGGGGGoooooooOOHYYK",
    "KYYOHTTTTGGGGGGGGGGGGGGGGGGGGGGGGGGGooooooooOHHOYYK",
    "KGYYOHHHTTTTTGGGGGGGGGGGGGGGGGGGGGooooooooOHHHOYYHK",
    "KOGFYOHHHHTTTTTTTGGGGGGGGGGGGGGGGooooooooHHHHOYYHHK",
    "KOOGFFOOHHHHTTTTTGGGGGGGGGGGGGGooooooooHHHHOOYYHHHK",
    ".KOOYYFFOOHHHHHHHGGGGGGGGGGGGooooooHHHHHHOOYYYOHHK.",
    "..KOOYYYFFOOOHHHHHHHHHHHHHHHHHHHHHHHHHOOOYYYOOHHK..",
    "...KOGGYYYFFFFOOOOHHHHHHHHHHHHHHHOOOOYYYYYOOHHHK...",
    "....KGGGGYYYYYFFFFFFFFOOOOOOOOOOYYYYYYYYGOHHHHK....",
    ".....KKGGGGGYYYYYYYYYYYYYYYYYYYYYYYGGGGOOHHHKK.....",
    ".......KKGGGGGGGYYYYYYYYYYYYYYYYYGGOOOOOOHKK.......",
    ".........KKKGGGGGGGGGGGGGGGGGGGGGOOOOOOKKK.........",
    "............KKKKGGGGGGGGGGGGGGGGGOOKKKK............",
    "................KKKKKKKKKKKKKKKKKKK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 11, 1, 1);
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
    const t = frame % 48;
    const k=(t+8)%48;
    const press=Math.max(0,Math.min(1,(k-4)/4,(14-k)/6));
    const shake=k>=9&&k<=29?Math.round(2.6*Math.sin((k-9)*Math.PI/2)*(29-k)/20):0;
    paint(base);
    paint(push,0,Math.round(6*press));
    paint(bell,shake);
    if(k>=10&&k<24){
      const x=12+2*(k-10);
      star(x+shake,22+Math.round((x-25)**2/24),2,"W");
    }
    if(k>=9&&k<17){
      for(const sign of [-1,1]){
        for(let j=0;j<5;j++)disc("O",26+(22+j)*sign,21-j,1);
      }
    }
    return canvas;
  };
})();
return hourbell_iso;
},
function(){
const snowboard_iso = (() => {
  // 雪山のボード　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    F: "#fff2ce", n: "#bcf4ff"
  };
  const board = { x: 1, y: 0, rows: [
    "................................................KKK......",
    ".............................................KKKaaaK.....",
    "............................................KabbnnbaKK...",
    "...........................................KabnndbbbaaK..",
    "...........................................KancddddbbaaK.",
    "..........................................KabnddddWccbaK.",
    ".........................................KaanddddWcccbbK.",
    "..................................KKKKK.KaabndddWWcccbbK.",
    ".................................KHHOOHKKabndddWWccccbbaK",
    ".................................KOYYYOHKabnddWWWccccbbaK",
    ".................................KOYOOYHHKnddWWWcccccbbaK",
    ".................................KYOOOYOHHKdWWWWcccccbaaK",
    ".................................KOOOOOOHHKWWWWccccccbaaK",
    "................................KHOOOOOFFFFKWWcccccccbaAK",
    "...............................KKOOFFFFGGGGGKWccccccbbaaK",
    ".............................KKKOOOFFFGGGGGGGKccccccbbaaK",
    "............................KaKOOOOOGGGGGHHGGGKccccbbaAK.",
    "..........................KKaaKDOOOOGGGHHHHHGGKccccbaaaK.",
    "........................KKaabdKDDOOOGGGHHHHHGGKcccbbaAaK.",
    ".......................KaaaddddKDDOOGGGHHHHHGGKccbbaaaK..",
    "................KKKKKKKaabddddnKDDDOOOGHHHHHGOGKbbaaAaK..",
    "...............KHHOOHKaadddddnWKDDDDOOOGHHHGGOOGKaaaaK...",
    "...............KOYYYOHKddnddnWWWKDDDDOOOOGHGOOOHDKaAaK...",
    "...............KOYOOYHHKnnddnWWWKDDDDDDOOOGOOHHDDKAaK....",
    "...............KYOOOYOHHKndnWWWWWKDDDDDDOOOHHDDDKAaaK....",
    ".............KKKOOOOOOHHKnnWWWWWWWKKDDDDDDOODDDDKaaK.....",
    "............KaKHOOOOOFFFFKWWWWWWWWccKKDDDDDDDDDKaaK......",
    "..........KKaaKOOFFFFGGGGGKWWWWWWccccbKKDDDDDKKaKK.......",
    "........KKaaaKOOOFFFGGGGGGGKWWWWccccbbbaKKDKKaaK.........",
    ".......KaaadKOOOOOGGGGGHHGGGKWWWccbbbaaaaAKaaKK..........",
    ".....KKaaaddKDOOOOGGGHHHHHGGKWWccbbbaaaaAaaaK............",
    "....KaaaddddKDDOOOGGGHHHHHGGKWcbbbaaaaAAaaaK.............",
    "...KaabddddddKDDOOGGGHHHHHGGKWbbbaaaaAaaaKK..............",
    ".KKaaddddddddKDDDOOOGHHHHHGOGKbaaaaAAaaaK................",
    "KdKdddddddddnKDDDDOOOGHHHGGOOGKaaaAaaaKK.................",
    "KbdbdddddddnWWKDDDDOOOOGHGOOOHDKaAaaaK...................",
    "KbbddbddddnWWWKDDDDDDOOOGOOHHDDKAaaKK....................",
    "KbbbbdbddnWWWWWKDDDDDDOOOHHDDDKaaaK......................",
    "KbbbbbddWWWWWWWWKKDDDDDDOODDDDKaaK.......................",
    "KAbbbbbdWWWWWWWWWcKKDDDDDDDDDKaKK........................",
    "KabbbbbbdWWWWWWWccbbKKDDDDDKKaK..........................",
    "KaAbbbbbbdWWWWWccbbaaaKKDKKaKK...........................",
    ".KabbbbbbWddWWcbbbaaaaaAKaaK.............................",
    ".KaAbbbbbbbWddbbaaaaaAAaaKK..............................",
    "..KaAabbbbbbbbaaaaaaAaaaK................................",
    "..KaaAAabbbbaaaaaaAAaaaK.................................",
    "...KaaaAAaaaaaAAAAaaaKK..................................",
    "....KaaaaAAAAAaaaaaaK....................................",
    ".....KKaaaaaaaaaaaKK.....................................",
    ".......KKaaaaaKKKK.......................................",
    ".........KKKKK..........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 14, 1, 1);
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
    const t = frame % 36;
    const a=t*Math.PI/18;
    turn(board,28,25,.18*Math.sin(a)*180/Math.PI,0,0,true);
    for(let i=0;i<5;i++){
      const k=(t+i*4)%36;
      if(k>16)continue;
      const y=Math.round(43-4*Math.sin(a)-(10+i*2)*Math.sin(k*Math.PI/16));
      const x=Math.round(10-k*.65+i%3-Math.sin(a)*3);
      disc("n",x,y,i%2?1:2);
      dot(x,y-1,"W");
    }
    return canvas;
  };
})();
return snowboard_iso;
},
function(){
const redo_iso = (() => {
  // やり直し　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", b: "#2a56ae", a: "#202e63",
    c: "#258ee8", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", l: "#cef58a", d: "#64ceff", n: "#bcf4ff"
  };
  const arrow = { x: -4, y: -1, rows: [
    "..........................................................K..",
    ".................................K...KK.................KKlK.",
    "............................KK.KKLKKKLLKK.K...........KKNlUK.",
    "..........................KKLLKLLLLLLLLLLKLKK.K......KVllUUK.",
    ".......................KKKNLllllllllllllLLLLLKLK...KKNNLLUUK.",
    ".....................KKLLLLLLLLLLLLLLLLLLLLLLLUUK.KVVNlLUUUK.",
    "...................KKNLlllllLLLLLLLLLLLLLLUUUUUUUKKVNlLLUUUK.",
    "..................KVLLlLLLLLLLLLLLLLLUUUUUUUUUUUUUVUlLLUUUNK.",
    "................KKNLllLLLLLLLLLLLUUUUUUUUUUUUUUUUUUlLLLUUUNK.",
    "...............KVNLlLLLLLLLLUUUUUUUUUUUUUUUUUUUUUUlLLLLUUUNK.",
    "..............KVLLlLLLLUUUUUUUUUUUUUUUUUUUUUUUUUUlLLLLUUUUNK.",
    "............KKLLllLUUUUUUUUUUUUUUUUUUUUUUUUUUUUUlLLLLUUUUUNK.",
    "..........KKNNllUUUUUUUUUUUUNNNNNNNNNNNUUUUUUUUlLLLLLUUUUUNK.",
    ".........KVVNUUUUUUUUUUUUUUUVVVVVVVVVNNNNUUUUUlLLLLLUUUUUUNUK",
    ".........KVNUlUUUUUUUUUUNNNKKKKKKKKVVVVNNNNUUlLLLLLLUUUUUUNUK",
    "........KVNUlUUUUUUUUUUVVKK........KKVVVVNNUlLLLLLLUUUUUUUNUK",
    ".......KVNUlUUUUUUUUUUKKK............KKVVNUlLLLLLLLUUUUUUUNNK",
    "......KVNNlUUUUUUUUUNK................KVNNlLLLLLLLLUUUUUUUNNK",
    ".....KVVNUUUUUUUUUUKK................KVVNULLLLLLLLUUUUUUUUNNK",
    ".....KVNNlUUUUUUUUUK.................KVUllLLLLUUUUUUUUUUUUNNK",
    "....KVVNUUUUUUUUUUK................KKNUlLLLLLUUUUUUUUUUUUUNNK",
    "....KVNUUUUUUUUUUK................KVNUlLLLUUUUUUUUUUUUUNNNNNK",
    "...KVNNUUUUUUUUUK................KVNNUUUUUUUUUNNUUUNNNNNNNNNK",
    "..KVVNLUUUUUUUUUK...............KVVNNUUUUUNNNNNNNNNNNNNNNNNNK",
    "..KVNNLUUUUUUUUK................KVVNUNNNNNNNNNNNNNNNNNNNNNNNK",
    ".KVVNNLUUUUUUUUK................KVNNUNNUNNNNNUNNNNNNNNVNNNNK.",
    ".KVVNNLUUUUUUUK................KVVNNVNNNNVVNNVVVVVVVKVVVVKK..",
    ".KVVNLLUUUUUUUK................KVVKVVVVKKVVKKKKKKKKK.KKKK....",
    ".KVNNLLUUUUUUUK.................KK.KKKK..KK..................",
    "KVVNNLLUUUUUUUK..............................................",
    "KVVNNLLUUUUUUUK..............................................",
    "KVVNNLLUUUNNNK...............................................",
    "KVVNNNNNNVVKK................................................",
    "KVVVVVVKKKK..................................................",
    ".KKKKKK......................................................"
  ] };
  const target = { x: -4, y: -7, rows: [
    "......................KK....",
    "...................KKKBBKK..",
    "................KKKBBBBBBBK.",
    ".............KKKBBBBBBBBBSSK",
    ".........KKKKBBBBBBBBBSSSCSK",
    "......KKKBBBBBBBBBBSSSCCCASK",
    "...KKKBBBBBBBBBBSSSCCCAAAASK",
    ".KKBBBBBBBBBSSSSCCCAAAAAAASK",
    "KBBBBBBBBSSSCCCCAAAAAABAAASK",
    "KBBBBBSSSCCCAAAAAAABBBBAAASK",
    "KBBBSSCCCAAAAAAABBBBBBBAAASK",
    "KBBBSCAAAAAABBBBKKKBBBBAAASK",
    "KBBBSCAAABBBKKKK..KBBBBAAASK",
    "KBBBSCAABKKK......KBBBBAAASK",
    "KBBBSCAABK........KBBBBAAASK",
    "KBBBSCAABK........KBBBBAAASK",
    "KBBBSCAABK........KBBBBAAASK",
    "KBBBSCAABK........KBBBBAAASK",
    "KBBBSCAABK........KBBBBAAASK",
    "KBBBSCAABK......KKKBBBBAAASK",
    "KBBBSCAABK...KKKBBBBBBBAAASK",
    "KBBBSCAABKKKKBBBBBBBBBBAAASK",
    "KBBBSCAABBBBBBBBBBBBBBAAAASK",
    "KBBBSCAABBBBBBBBBBBAAAAAASSK",
    "KBBBSCAABBBBBBBBAAAAAASSSSSK",
    "KBBBSCAABBBBAAAAAAASSSSSSKK.",
    "KBBBSCAABAAAAAAASSSSSSKKK...",
    "KBBBSCAAAAAASSSSSSSKKK......",
    "KBBBSCAAASSSSSSSKKK.........",
    "KBBBSCSSSSSSKKKK............",
    ".KBBSSSSSKKK................",
    "..KKSSKKK...................",
    "....KK......................"
  ] };
  const block = { x: -5, y: -7, rows: [
    ".................KKKK.....",
    "..............KKKddddK....",
    "...........KKKddddddddKK..",
    ".......KKKKdddddddddddddK.",
    "....KKKddddddddddddddaaaaK",
    "..KKddddddddddddddaaadcbaK",
    ".KdddddddddddddaaannnccbaK",
    "KddddddddddaaaannndddccbaK",
    "KbddddddaaannnndddddcccbaK",
    "KbbdddaannnWWWdddddccccbaK",
    "KbbbbannWWWdddddddcccccbaK",
    "KbbbbanWddddddddddcccccbaK",
    "KbbbbanddddddddddccccccbaK",
    "KbbbbandddddddddcccccccbaK",
    "KbbbbanddddddddccccccccbaK",
    "KbbbbanddddddddccccccccbaK",
    "KbbbbandddddddcccccccccbaK",
    "KbbbbadddddddccccccccccbaK",
    "KbbbbaddddddcccccccccccbaK",
    "KbbbbadddddccccccccccccbaK",
    "KbbbbadddddccccccccccccbaK",
    "KbbbbaddddcccccccccccbbbaK",
    "KbbbbadddcccccccccbbbaaaK.",
    "KbbbbaddcccccccbbbaaaaaaK.",
    "KbbbbaddcccbbbbaaaaaaKKK..",
    ".KbbbadcbbbaaaaaaaKKK.....",
    "..KbbabbaaaaaaaKKK........",
    "...KbaaaaaaKKKK...........",
    "....KKaaKKK...............",
    "......KK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 12, 1, 1);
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
    const k=(t+5)%48;
    const p=Math.max(0,Math.min(1,(k-10)/16,(48-k)/9));
    const x=Math.round(31*p*p*(3-2*p));
    const y=-Math.round(5*Math.sin(p*Math.PI)+x*.27);
    paint(arrow,0,k<16?-Math.round(3*Math.sin(k*Math.PI/16)):0);
    paint(target,33,29);
    paint(block,4+x,37+y);
    if(k>=26&&k<34)star(51,29,k<31?3:1,"W");
    return canvas;
  };
})();
return redo_iso;
}
]);
