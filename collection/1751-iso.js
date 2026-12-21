window.pixelBatch("1751-iso",[
function(){
const vinylrecord_iso = (() => {
  // レコード　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#110f21", D: "#201b30", B: "#37304c", S: "#625e82",
    A: "#a5aacb", R: "#f33743", E: "#bd1734", M: "#7a1536",
    P: "#ff7f7d", Y: "#fff18b", I: "#ffe1a0"
  };
  const vinyl = { x: -31, y: -19, rows: [
    "........................BBDDDDDDDDDDDBB........................",
    "...................BDDDDDDBBBBBBBBBBBDDDDDDB...................",
    "................DDDDBBBDDDDDDDDDDDDDDDDDBBBDDDD................",
    ".............BDDDBBDDDDBBBBBDDDDDDDBBBBBDDDDBBDDDB.............",
    "...........BDDBBDDDBBBDDDDDDDDBBBDDDDDDDDBBBDDDBBDDB...........",
    ".........BDDBDDDDBDDDDBBBDDDDDDDDDDDDDBBBDDDDBDDDDBDDB.........",
    "........DDBBDDBBDDDBBDDDDDBBBBBBBBBBBDDDDDBBDDDBBDDBBDD........",
    "......BDDBDDBBDDDBDDDDBBDDDDDDDDDDDDDDDBBDDDDBDDDBBDDBDDB......",
    ".....BDDBDDBDDDBDDDBBDDDDBBBBDDDDDBBBBDDDDBBDDDBDDDBDDBDDB.....",
    "....BDBDDDBDDBBDDBBDDDBBDDDDDDDDDDDDDDDBBDDDBBDDBBDDBDDDBDB....",
    "...BDBDDDBDDBDDDBDDDBDDDDBBDDDDDDDDDBBDDDDBDDDBDDDBDDBDDDBDB...",
    "...DDBDDBDDBDDBDDDBDDDBBDDDDBBBBBBBDDDDBBDDDBDDDBDDBDDBDDBDD...",
    "..DDBDDBDDBDDBDDDBDDBBDDBBEERRPPPPREEBBDDBBDDBDDDBDDBDDBDDBDD..",
    ".BDBDDBDDBDDBDDDBDDBDDBBERPPPPRRRRRRRREBBDDBDDBDDDBDDBDDBDDBDB.",
    ".DDBDDBDDBDDBDDBDDBDDBKRPPRRRRRRRRRRRRRRKBDDBDDBDDBDDBDDBDDBDD.",
    ".DDDDBDDBDDBDDBDDBDDBKPPRRRRRYYYYYRRRRRRRKBDDBDDBDDBDDBDDBDDDD.",
    "BDBDDBDDBDDBDDBDDBDDKERRRRRRYYKKKYYRRRRRREKDDBDDBDDBDDBDDBDDBDB",
    "BDBDDBDDBDDBDDBDBDDBKERRRRRRYK...KYRRRRRREKBDDBDBDDBDDBDDBDDBDB",
    "BDBDDBDDBDDBDBDDBDDBKERRRRRRYYKKKYYRRRRRREKBDDBDDBDBDDBDDBDDBDB",
    "BDBDDBDDBDDBDDBDBDDBKMRRRRRRRYYYYYRRRRRRRMKBDDBDBDDBDDBDDBDDBDB",
    "BDBDDBDDBDDBDDBDDBDDKMMMRRRRRRRRRRRRRRRRMMKDDBDDBDDBDDBDDBDDBDB",
    "KDDDDBDDBDDBDDBDDBDDBKMMMMRRRRRRRRRRRREMMKBDDBDDBDDBDDBDDBDDDDK",
    "KDDBDDBDDBDDBDDBDDBDDBKMMMMMMMMMMMMMMMMMKBDDBDDBDDBDDBDDBDDBDDK",
    "BBDBDDBDDBDDBDDDBDDBDDBBMMMMMMMMMMMMMMMBBDDBDDBDDDBDDBDDBDDBDBB",
    "KKDDBDDBDDBDDBDDDBDDBBDDBBMMMMMMMMMMMBBDDBBDDBDDDBDDBDDBDDBDDKK",
    ".BKDDBDDBDDBDDBDDDBDDDBBDDDDBBBBBBBDDDDBBDDDBDDDBDDBDDBDDBDDKB.",
    ".KKBDBDDDBDDBDDDBDDDBDDDDBBDDDDDDDDDBBDDDDBDDDBDDDBDDBDDDBDBKK.",
    "..BKBDBDDDBDDBBDDBBDDDBBDDDDDDDDDDDDDDDBBDDDBBDDBBDDBDDDBDBKB..",
    "..KBKBDDBDDBDDDBDDDBBDDDDBBBBDDDDDBBBBDDDDBBDDDBDDDBDDBDDBKBK..",
    "...KBKBDDBDDBBDDDBDDDDBBDDDDDDDDDDDDDDDBBDDDDBDDDBBDDBDDBKBK...",
    "....KBKKDDBBDDBBDDDBBDDDDDBBBBBBBBBBBDDDDDBBDDDBBDDBBDDKKBK....",
    ".....KBBKBDDBDDDDBDDDDBBBDDDDDDDDDDDDDBBBDDDDBDDDDBDDBKBBK.....",
    "......KKBKKBDDBBDDDBBBDDDDDDDDBBBDDDDDDDDBBBDDDBBDDBKKBKK......",
    "........KBBKKBDDDBBDDDDBBBBBDDDDDDDBBBBBDDDDBBDDDBKKBBK........",
    ".........KKBBKKKDDDDBBBDDDDDDDDDDDDDDDDDBBBDDDDKKKBBKK.........",
    "...........KKBBBKKKBDDDDDDBBBBBBBBBBBDDDDDDBKKKBBBKK...........",
    ".............KKKBBBKKKKKBBDDDDDDDDDDDBBKKKKKBBBKKK.............",
    "................KKKBBBBBBKKKKKKKKKKKKKBBBBBBKKK................",
    "...................KKKKKKBBBBBBBBBBBBBKKKKKK...................",
    ".........................KKKKKKKKKKKKK........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 64;
    const a=t*Math.PI/32-2.25;
    const dx=Math.cos(a),dy=Math.sin(a);
    each(vinyl,(x,y,color)=>{
      const label=Math.hypot(x,(y+2)*1.75)<10;
      const v=label?(y+2)*1.75:(y+1)*1.69;
      const r=Math.hypot(x,v);
      const d=Math.abs(x*dy-v*dx);
      if(r>12&&r<=29&&d<=r*.34){
        const groove=color==="B";
        color=d<r*.1?(groove?"A":"S"):(groove?"S":"B");
      }
      if(r>4&&r<9&&(x*dx+v*dy)>r*.58)color=d<r*.33?"I":"P";
      dot(x,y,color);
    });
    return canvas;
  };
})();
return vinylrecord_iso;
},
function(){
const turntable_iso = (() => {
  // レコードプレーヤー　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#242036", B: "#494763", S: "#818db3",
    A: "#acbfdf", C: "#deeeff", W: "#fffefa", R: "#f33743",
    Y: "#fff393", O: "#cd702f", H: "#7e3823", T: "#ec9345",
    J: "#ab4e27", j: "#541f25"
  };
  const deck = { x: -32, y: -25, rows: [
    "...............................KKK...............................",
    "...................KKKKKKKKKKKKOOOKKK............................",
    "................KKKKKKKKKKKKKKKKKKOOOKK..........................",
    "..............KKKKKCCCCCCCCCCCCCCCKKKOOKK........................",
    "............KKKKCCCDDDDDDDDDDDDDDDCCCKKOOKK......................",
    "...........KKKCCDDDDBBDDDDDDDDDBBDDDDCCKKOOKK....................",
    "..........KKCCDDDBDDDDDBBBBBBBDDDDDBDDDCCKOOOKK..................",
    ".........KKCCDDBDDDBBDDDDDDDDDDDBBDDDBDDCCKTOOOKK................",
    "........KKCCDDBDDBDDDBBDDWCCDDBBDDDBDDBDDCCKTTOOOKKK.............",
    "........KKCDDBDDBDDBDDDDBWCCBDDDDBDDBDDBDDCKTCCDDDCCKK...........",
    ".......KKCDDBDDBDDBDDBDBBWCCBBDBDDBDDBDDBDDCDDDDDDDDDCK..........",
    ".......KKCDDBDDBDDDDBDBBBWCABBBDBDDDDBDDBDCDDDDDDDDDDDCKK........",
    ".......KKCDDBDDDDBDDBDBBBCCABBBDBDDBDDDDBDADDDDDDDDDDDAOOKK......",
    "......KKKCDDBDDBDDDDBDBBBAASBBBDBDDDDBDDBDADDDDDDDDDDDATOOOKK....",
    "....KKOOKCDDBDDBDDBDDBDBBAASBBDBDDBDDBDDBDSADDDDDDDDDADTTTOOOKK..",
    "..KKOOTTKSCDDBDDBDDBDDDDBBBBBDDDDBDDBDDBDDSAAAADDDAASBDJJTTTOOOK.",
    ".KOOTTTTYYYCDDBDDBDDDBBDDDDDDDBBDDDBDDBDDCSAAAAAAASSSBDTTJJTTTOK.",
    "KOOTTTTDYYYDCDDBDDDBBDDDDDDDDDDDBBDDDBDDCCBAAAAAAASSSBDTTTJTTTOOK",
    "KOOOTTTDYYYDCCDDDBDDDDDBBBBBBBDDDDDBDDDCCBBSSAAAAASSDDDTJJTTTTOOK",
    "KjOOOOTDDDDDAACCDDDDBBDDDDDDDDDBBDDDDCCBBBDSSSSSSSBBDDJJTTTTTOOOK",
    "KjOOOOOOTKBBAAAACCCDDDDDDDDDDDDDDDCCCSBBBDDKTSSSSSBBTTTTTTTOOOOjK",
    "KjHHOOOOOOKBSSAAAAACCCCCCCCCCCCCCCSSSSBDDDKTTTTTTTTTTTTTTOOOOHHjK",
    "KjJJHHOOOOOKSSSSAAAAAAAAAAAAAAAASSSSSDDDDKTTTTTTTTTTTTTOOOOHHHHjK",
    "KjHJJOHHOOOOKKSSSSSAAAAAAAAAAAAASSBBBDDKKTTTTTTTTTTTTOOOOHHHHHHjK",
    "KDHJJJOOHHOOOOKKSSSSSSSSSSSSSSSSBBBBBKKTTTTTTTTTTTTOOOOHHHHHHHHjK",
    ".KHJJJJJOOHHOOOOKKKSSSSSSSSSSSSSBBKKKTTTTTTTTTTTTOOOOHHHHHHHHHHjK",
    ".KHJJJjjJJOOHHOOOOOKKKKKKKKKKKKDDDTTTTTTTTTTTTTOOOOHHHHHHHHHHHHjK",
    ".KHHHJJJjjJJOOHHOOOOOTTTTOOTTDDCCCDDTTTTTTTTTOOOOOHHHHHHHJJHHHHjK",
    ".KHHHHHJJJjjJJOOHHOOOOOTTTTODWWCCCWWDTTTTTTOOOOOHHHHHHHJJHHHHHHjK",
    ".KjjHHHHHJJJjjJJJOHHOOOOOTTTDDRRRWDDDOTTTOOOOOHHHHHHHJJHHHHHHHHjK",
    ".KDDjjHHHHHJJJjjJJJJHHOOOOOTDDRRRDDDDTTOOOOOHHHHHHHJJHHHHHHHHjjDK",
    ".KDDDDjjHHHHHJJJjjJJJJHHOOOOODDDDDDDTOOOOOHHHHHHHJJHOHHHHHHjjjDK.",
    "..KDDDDDjjHHHHHJJJjjjJJJHHOOOOODDDOOOOOOHHHHHHHJJHOOHHHHHjjjjDDK.",
    "...KKDDDDDjjHHHHHJJJJjjJJJHHOOOOOOOOOOHHHHHHHJJHOOHHHHHjjjjDDDK..",
    ".....KKDDDDDjjHHHHHJJJJjjJJJHHOOOOOOHHHHHHHJJHOOHHHHHjjjjDDDDK...",
    ".......KKDDDDDjjHHHHHJJJJjjJJJHHHHHHHHHHHJJHOOHHHHHjjjjDDDDKK....",
    ".........KKDDDDDjjjHHHHJJJJJJJJJOJJHHHHJJHOOHHHHHjjjjDDDDKK......",
    "...........KKDDDDDDjjHHHHJJJJJJJJJJHHJJHHHHHHHHjjjjDDDDKK........",
    ".............KKDDDDDDjjHHHHJJJJJJJJJJHHHHHHHHjjjjDDDDKK..........",
    "...............KKDDDDDDjjHHHHJJJJJJHHHHHHHHjjjDDDDDKK............",
    ".................KKDDDDDDjjHHHHJJJJHHHHHHjjjDDDDDKK..............",
    "...................KKDDDDDDjjHHHHJJHHHHjjjDDDDDKK................",
    ".....................KKDDDDDDjjHHHHHHjjjDDDDDKK..................",
    ".......................KKDDDDDDjjjjjjjDDDDDKK....................",
    ".........................KKDDDDDDDDDDDDDDKK......................",
    "...........................KKDDDDDDDDDDKK........................",
    ".............................KKDDDDDDKK..........................",
    "...............................KKKKKK............................"
  ] };
  const arm = { x: 2, y: -21, rows: [
    "............KKKKK...",
    "...........KCCCCCK..",
    "..........KCWWWAACK.",
    ".........KCWWWWWAACK",
    ".........KAAWWWAAAAK",
    ".........KAAAAAAAAAK",
    ".........KAAAAAAAABK",
    ".........KAAAAAAABBK",
    ".........KBAAAAASBDK",
    ".........KBSAAAASDDK",
    "..........KSSSSSBDK.",
    "...........KSSSSBK..",
    "......KK...KDWBBDK..",
    "....KKDDKKKKDWBBDK..",
    "..KKDDAADDDKWWBBDK..",
    ".KDDAAAAAAWDAABBDK..",
    "KDCAWWAAWWCCDBBDDK..",
    "KDBCCAWWCCSSDDDDK...",
    "KDDBBCCCSSDDDDDK....",
    "KDDRRRASDDDDDKK.....",
    ".KDRRRDDDDDDK.......",
    "..KDDDDDDDKK........",
    "...KKDDDKK..........",
    ".....KKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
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
    const lower=pulse(t,4,21,43,64);
    paint(deck);
    const a=t*Math.PI/12;
    const x=-6+Math.round(15*Math.cos(a));
    const y=-13+Math.round(8*Math.sin(a));
    disc("W",x,y,1);
    turn(arm,16,-14,(.65*lower-.14)*180/Math.PI,0,Math.round(lower)-1,true);
    return canvas;
  };
})();
return turntable_iso;
},
function(){
const videocassette_iso = (() => {
  // ビデオテープ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#272638", B: "#413f56", S: "#767991",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", R: "#f33743",
    M: "#7a1536", H: "#773520"
  };
  const cassette = { x: -32, y: -16, rows: [
    ".........................................K.......................",
    ".......................................KKBKK.....................",
    ".....................................KKBDDHBKK...................",
    "...................................KKBDDHHHHHBKK.................",
    ".................................KKBDDHHHHHHDDBBKK...............",
    "...............................KKBDDHHHHHHDDDDDDBBKK.............",
    ".............................KKBDDHHHHHHDDDDDDDBSBBBKK...........",
    "...........................KKBDDHHHHHHDDDDDDDKKKKKBBBBKK.........",
    ".........................KKBDDHHHHHHDDDDDDKKSDWWWDSKKBBBKK.......",
    ".......................KKBDDHHHHHHDDDDDDDKSWWWWWWWWWSKBBBBKK.....",
    ".....................KKBDDHHHHHHDDDDDDDBKSWWWWWWWWWWWSKBBBBBKK...",
    "...................KKBDDHHHHHHDDDDDDDBSKSCWWWBBBBBWWWDSKBBBBBBKK.",
    ".................KKBDDHHHHHHDDDDDDDBSAAKSDWWWBBBBBWWWDSKBBBBDBBSK",
    "...............KKBDDHHHHHHDDDDDDDBSAACCKSDAWWBBBBBWWADSKBBDDBSSBK",
    ".............KKBDDHHHHHHDDDDDDDBSMACCCCCKSDAAAWWWAAADSKBDDBSSBBBK",
    "...........KKBDDHHHHHHDDDDDDDBSRMMMMCCCCCKSDDAAAAADDSKDDBSSBBBBBK",
    ".........KKBDDHHHHHHDDDDDDDBSRRRRRMMMCCCCCKKSDDDDDSKDDBSSBBBBBBBK",
    ".......KKBDDHHHHHHDDDDDDDBSSKKRRRRRMMMMCCCCAAKKKKKDDBSSBBBBBBBBBK",
    ".....KKBDDHHHHHHDDDDDDDBSSBBBKKKRRRRRMMMMAAAAKBBDDBSSBBBBBBBBBBBK",
    "...KKBDDHHHHHHDDDDDDDKKKKKBBBBBKKRRRRRRMMMAKBBDDBSSBBBBBBBBKKDBBK",
    ".KKBDDHHHHHHDDDDDDKKSDWWWDSKKBBBBKKRRRRRMKBBDDBSSBBBBBBBBKKDDBBKK",
    "KSDDHHHHHHDDDDDDDKSWWWWWWWWWSKBBBBBKKRRKBBDDBSSBBBBBBBBKKDDBBKKKK",
    "KDSSDHHHDDDDDDDBKSWWWWWWWWWWWSKBBBBBBKBBDDBSSBBBBBBBBKKDDBBKKKKK.",
    "KDDDSSDDDDDDDBSKSCWWWBBBBBWWWDSKBBBBBBDDBSSBBBBBBBBKKDDBBKKKKKK..",
    "KBDDDDSSDDDBSSBKSDWWWBBBBBWWWDSKBBBBDDBSSBBBBBBBBKKDDBBKKKKKK....",
    "KDBBDDDDSSSSBBBKSDAWWBBBBBWWADSKBBDDBSSBBBBBBBBKKDDBBKKKKKK......",
    "KDDDBBDDDDSSBBBBKSDAAAWWWAAADSKBDDBSSBBBBBBBBBBDDBBKKKKKK........",
    "KDDDDDSBDDDDSSBBBKSDDAAAAADDSKDDBSSBBBBBBBBBBDDBBKKKKKK..........",
    "KDDDDDDSSBDDDDSSBBKKSDDDDDSKDDBSSBBBBBBBBBBDDBBKKKKKK............",
    "KKDDDDDDDSSBDDDDSSBBBKKKKKDDBSSBBBBBBBBBKKDBBKKKKKK..............",
    "KKKKDDDDDDDSSBDDDDSSBBBBDDBSSBBBBBBBBBKKDBBKKKKKK................",
    ".KKKKKDDDDDDDSSBDDDDSSBBBSSBBBBBBBBBKKDBBKKKKKK..................",
    "..KKKKKKDDDDDDDSSBDDDDSSSBBBBBBBBBKKDBBSSKKKK....................",
    "....KKKKKKDDDDDDDSSBDDDBBBBBBBBBKKDBBSSKKKK......................",
    "......KKKKKKDDDDDDDSBBDBBBBBBBKKDBBSSKKKK........................",
    "........KKKKKKDDDDDDDDBBBBBBKKDBBSSKKKK..........................",
    "..........KKKKKKDDDDDDDBBBKKDBBSSKKKK............................",
    "............KKKKKKDDDDDBBDDBBSSKKKK..............................",
    "..............KKKKKKDDDBDBBSSKKKK................................",
    "................KKKKKKDBBKKKKKK..................................",
    "..................KKKKKKKKKKK....................................",
    "....................KKKKKKK......................................",
    "......................KKK........................................"
  ] };
  const closed = { x: -32, y: -19, rows: [
    ".........................................K.......",
    ".......................................KKSKK.....",
    ".....................................KKSSBBBKK...",
    "...................................KKSSBBBBBBBKK.",
    ".................................KKSSBBBBBBBBBBSK",
    "...............................KKSSBBBBBBBBBBSSDK",
    ".............................KKSSBBBBBBBBBBSSDDKK",
    "...........................KKSSBBBBBBBBBBSSDDKKK.",
    ".........................KKSSBBBBBBBBBBSSDDKKKK..",
    ".......................KKSSBBBBBBBBBBSSDDKKKK....",
    ".....................KKSSBBBBBBBBBBSSDDKKKK......",
    "...................KKASBBBBBBBBBBSSDDKKKK........",
    ".................KKAABBBBBBBBBBSSDDKKKK..........",
    "...............KKAABBBBBBBBBBSSDDKKKK............",
    ".............KKAABBBBBBBBBBSSDDKKKK..............",
    "...........KKAABBBBBBBBBBSSDDKKKK................",
    ".........KKAABBBBBBBBBBSSDDKKKK..................",
    ".......KKAABBBBBBBBBBSSDDKKKK....................",
    ".....KKAABBBBBBBBBBSSDDKKKK......................",
    "...KKAABBBBBBBBBBSSDDKKKK........................",
    ".KKAABBBBBBBBBBSSDDKKKK..........................",
    "KAABBBBBBBBBBSSDDKKKK............................",
    "KKSSBBBBBBBSSDDKKKK..............................",
    "KKKKSSBBBSSDDKKKK................................",
    ".KKKKKSSSDDKKKK..................................",
    "..KKKKKDDKKKK....................................",
    "....KKKKKKK......................................",
    "......KKK........................................"
  ] };
  const tilting = { x: -32, y: -20, rows: [
    ".........................................KK.....",
    ".......................................KKSBKK...",
    ".....................................KKSSBBBBKK.",
    "...................................KKSSBBBBBBBSK",
    ".................................KKSSBBBBBBBSSDK",
    "...............................KKSSBBBBBBBSSDDKK",
    ".............................KKSSBBBBBBBSSDDKKK.",
    "...........................KKSSBBBBBBBSSDDKKKK..",
    ".........................KKSSBBBBBBBSSDDKKKK....",
    ".......................KKSSBBBBBBBSSDDKKKK......",
    ".....................KKSSBBBBBBBSSDDKKKK........",
    "...................KKASBBBBBBBSSDDKKKK..........",
    ".................KKAABBBBBBBSSDDKKKK............",
    "...............KKAABBBBBBBSSDDKKKK..............",
    ".............KKAABBBBBBBSSDDKKKK................",
    "...........KKAABBBBBBBSSDDKKKK..................",
    ".........KKAABBBBBBBSSDDKKKK....................",
    ".......KKAABBBBBBBSSDDKKKK......................",
    ".....KKAABBBBBBBSSDDKKKK........................",
    "...KKAABBBBBBBSSDDKKKK..........................",
    ".KKAABBBBBBBSSDDKKKK............................",
    "KAABBBBBBBSSDDKKKK..............................",
    "KKKSSBBBSSDDKKKK................................",
    "KKKKKSSSDDKKKK..................................",
    ".KKKKKDDKKKK....................................",
    "...KKKKKKK......................................",
    ".....KKK........................................"
  ] };
  const raised = { x: -32, y: -20, rows: [
    ".........................................K.....",
    ".......................................KKSKK...",
    ".....................................KKSSBBBKK.",
    "...................................KKSSBBBBBBSK",
    ".................................KKSSBBBBBBSSDK",
    "...............................KKSSBBBBBBSSDDKK",
    ".............................KKSSBBBBBBSSDDKKK.",
    "...........................KKSSBBBBBBSSDDKKKK..",
    ".........................KKSSBBBBBBSSDDKKKK....",
    ".......................KKSSBBBBBBSSDDKKKK......",
    ".....................KKSSBBBBBBSSDDKKKK........",
    "...................KKASBBBBBBSSDDKKKK..........",
    ".................KKAABBBBBBSSDDKKKK............",
    "...............KKAABBBBBBSSDDKKKK..............",
    ".............KKAABBBBBBSSDDKKKK................",
    "...........KKAABBBBBBSSDDKKKK..................",
    ".........KKAABBBBBBSSDDKKKK....................",
    ".......KKAABBBBBBSSDDKKKK......................",
    ".....KKAABBBBBBSSDDKKKK........................",
    "...KKAABBBBBBSSDDKKKK..........................",
    ".KKAABBBBBBSSDDKKKK............................",
    "KAABBBBBBSSDDKKKK..............................",
    "KKSSBBBSSDDKKKK................................",
    "KKKKSSSDDKKKK..................................",
    ".KKKKDDKKKK....................................",
    "..KKKKKKK......................................",
    "....KKK........................................"
  ] };
  const openFlap = { x: -32, y: -21, rows: [
    ".........................................KK...",
    ".......................................KKSBKK.",
    ".....................................KKSSBBBSK",
    "...................................KKSSBBBSSDK",
    ".................................KKSSBBBSSDDKK",
    "...............................KKSSBBBSSDDKKK.",
    ".............................KKSSBBBSSDDKKKK..",
    "...........................KKSSBBBSSDDKKKK....",
    ".........................KKSSBBBSSDDKKKK......",
    ".......................KKSSBBBSSDDKKKK........",
    ".....................KKSSBBBSSDDKKKK..........",
    "...................KKASBBBSSDDKKKK............",
    ".................KKAABBBSSDDKKKK..............",
    "...............KKAABBBSSDDKKKK................",
    ".............KKAABBBSSDDKKKK..................",
    "...........KKAABBBSSDDKKKK....................",
    ".........KKAABBBSSDDKKKK......................",
    ".......KKAABBBSSDDKKKK........................",
    ".....KKAABBBSSDDKKKK..........................",
    "...KKAABBBSSDDKKKK............................",
    ".KKAABBBSSDDKKKK..............................",
    "KAABBBSSDDKKKK................................",
    "KKKSSSDDKKKK..................................",
    "KKKKDDKKKK....................................",
    ".KKKKKKK......................................",
    "...KKK........................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const open=pulse(t,2,12,26,37);
    paint(cassette);
    const angle=2*Math.PI*pulse(t,9,27,29,40);
    for(const [x,y] of [[-9,8],[15,-4]]){
      for(let i=0;i<3;i++){
        const a=angle+i*2*Math.PI/3;
        const u=x+Math.round(3.5*Math.cos(a)),v=y+Math.round(2.4*Math.sin(a));
        span(u-1,v,2,"K");
        dot(u,v-1,"K");
      }
    }
    paint([closed,tilting,raised,openFlap][Math.round(3*open)]);
    return canvas;
  };
})();
return videocassette_iso;
},
function(){
const powerbank_iso = (() => {
  // モバイルバッテリー　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", X: "#1adac3",
    z: "#9effe4", n: "#a6f2ff"
  };
  const pack = { x: -30, y: -26, rows: [
    ".............................KKKK...........................",
    "..........................KKKDCCCKK.........................",
    ".........................KDCWWWWWWCKKK......................",
    "........................KDCWWWWWWWWWCCKKK...................",
    ".......................KDCWWWWWWWWWWWWWCDKK.................",
    "......................KDCWWWWWWWWWWWWWWWWCCKKK..............",
    ".....................KDCWWSSWWWWWWWWWWWWWWWCCCKKK...........",
    ".....................KCWWSSSSSSWWWWWWWWWWWWWWWCCDKKK........",
    "....................KCCWSSBBSSSSSWWWWWWWWWWWWWWCCCCDKK......",
    "...................KDCWWSBBBBBBSSSSSWWWWWWWWWCCCCCWCCDK.....",
    "..................KDCWWSBBDBBBBBBBSSSSSWWWWCCCCCCCCCWCCK....",
    ".................KDCWWSBBDDDBBBBBBBBBSSSSCCCCCCCCCCCCCWCK...",
    "................KDCWWWWSSBDBBBDBBBBBBBBBSSSSCCCCCCCCCWWCCK..",
    "...............KDCWWWWWSSSSBBDDDBBDBBBBBBBBSSSCCCCCWWWWWCCK.",
    "..............KDCWWWWWWWWSSSSSDBBDDDBBBBBBBBBSCCCCWWWWAWCCCK",
    "..............KCWWWWWWWWWWWWSSSSBBDBBBDBBBBBSSCCWWWWAAACCCCK",
    ".............KCWWWWWWWWWWWWWWWWSSSSBBDDDBBBBSSWWWWAAAAACCCDK",
    "............KCWWWWWWWWWWWWWWWWWCCCSSSSDBBBBSSWWWWAAAAAACACDK",
    "...........KCWWWWWWWWWWWWWWWWCCCCCCCCSSSBBSSWWWAAAAAAACACSDK",
    "..........KCWWWWWWWWWWWWWWWWCCCCCCCCCCCCSSWWWAAAAAAAACACCSDK",
    ".........KCCWWWWWWWWWWWWWWCCCCCCCCCCCCCCWWWWAAAAAAAACACCSSDK",
    "........KDCWWWWWWWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAAAACACCSSSDK",
    ".......KDCWWWWWWWWWWWWWCCCCCCCCCCCCCCWWWAAAAAAAAACCCACSSSSDK",
    "......KDCWWWWWWWWWWWWCCCCCCCCCCCCCCWWWWAAAAAAAACCACACSSCSSDK",
    "......KCWWWWWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAAACCAACACSSCSSSDK",
    ".....KCWWWWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAAACCAAACACCSCSSSBDK",
    "....KCWWWWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAACCAAAACACCSCSSSBBDK",
    "...KCWWWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAACCAAAAACACCSSCSSBBDK.",
    "..KDCWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAACCAAAAAACACCSSCSSBBDK..",
    "..KCWWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAACAAAAAAACACCSSCSSSBDK...",
    ".KDWWWWWWCCCCCCCCCCCCCCCWWWAAAAAAACCAAAAAAACCACSSCSSSBBDK...",
    ".KCWWWWCCCCCCCCCCCCCCCCWWAAAAAAAACAAAAAAAACCACSSCSSSBBDK....",
    ".KWWWCCCCCCCCCCCCCCCCWWWAAAAAAACCAAAAAAAACCACSSCSSSBBDK.....",
    "KCCWCCCCCCCCCCCCCCCCWWAAAAAAACCAAAAAAAAAACACSSCSSSBBDK......",
    "KDCCWCCCCCCCCCCCCCWWAAAAAAAACAAAAAAAAAAACACSSCSSSBBDK.......",
    "KDACCWWCCCCCCCCCWWWAAAAAAACCAAAAAAAAAAACACSSSCSSBBDK........",
    "KDBBCCCWWCCCCCCWWAAAAAAAACAAAAAAAAAAAACACSSSCSSBBDK.........",
    "KDAABBCCCCWCCWWAAAAAAAACCAAAAAAAAAAAACACCSSCSSBBBDK.........",
    "KDAADDBBCCCCCWAAAAAAACCAAAAAAAAAAAAACCACSSCSSSBBDK..........",
    "KDAADKKDBBBCCCCCAAAACAAAAAAAAAAAAAACCACSSCSSSBBDK...........",
    "KDAADKKKKDABBCCCCCAAAAAAAAAAAAAAAACCACSSCSSSBBDK............",
    "KDAADKXXKKKKDBBBCCCCCAAAAAAAAAAAWCCACSSCSSSBBDK.............",
    "KDAADKKKXXKKKKDABBCCCCCCAAAAAAACCCACSSCSSSBBDK..............",
    "KDBBDDDKKKXXKKKKDABBCCCCCCAAACCCAACSSSCSSBBDK...............",
    ".KDBBBDDDKKKXXKKDAAACCBCCCCCCCAACSSSSCSSBBBK................",
    "..KBBBBBDDDDKKKKDAADDACCCAACCCCSSSSSCSSBBBDK................",
    "..KDBBBBBBDDDDKKDAADKKDDDCCBBBSSSSSCSSBBBDK.................",
    "...KDDBBBBBBBDDDDAADDDKKDDDAABSSSSSSSSBBDK..................",
    "....KKDDBBBBBBBDDAADDDDDKKDAABSSSSSSSBBDK...................",
    "......KKDDBBBBBBBAAAADDDDDDAABSSSSSSBBDK....................",
    "........KKDDDBBBBBBAAAADDDDAABSSSSSBBDK.....................",
    "..........KKKDDBBBBBBBAAADDAABSSSSBBBK......................",
    ".............KKDDBBBBBBBAAAAABSSBBBBDK......................",
    "...............KKDDBBBBBBBBAABBBBBBDK.......................",
    ".................KKDDDBBBBBBBBBBBBDK........................",
    "...................KKKDDBBBBBBBBDDK.........................",
    "......................KKDDBBBDDDKK..........................",
    "........................KKDDDKKK............................",
    "..........................KKK..............................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 34, 1, 1);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 52;
    paint(pack);
    for(let i=0;i<4;i++){
      const glow=(t+7-i*6+52)%52;
      if(glow<27){
        const x=-4+i*4,y=-15+Math.round(i*1.5);
        stroke(x,y,x+1,y,2,glow<5?"z":"X");
        span(x-1,y-1,2,"n");
      }
    }
    return canvas;
  };
})();
return powerbank_iso;
},
function(){
const electricguitar_iso = (() => {
  // エレキギター　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", S: "#788eb7", A: "#abc4e5",
    C: "#daeefe", W: "#fffefb", R: "#f33743", E: "#bd1734",
    M: "#7a1536", P: "#ff7f7d", H: "#883b20", T: "#f79f2a",
    I: "#ffe1ab", J: "#ad531d"
  };
  const guitar = { x: -31, y: -32, rows: [
    ".......................................................KKKKK...",
    "...................................................KKKKCCSHHK..",
    "..................................................KCCSSAASSHHK.",
    "...............................................KKKSAASSSSSIIHK.",
    "..............................................KCCSHSSSTIIITTTHK",
    ".............................................KSAASSTTIITTTTTHHK",
    ".............................................KDSSSTIITTTTTTTHK.",
    "............................................KDDTTIITTTTTTTCCSK.",
    "...........................................KDDTIITTTTTTTTSAASSK",
    "..........................................KDDHHTTTTTTTTTTTSSSK.",
    ".........................................KDDHIHHTTTTTTTTTTHKK..",
    "........................................KDDHIJJHHTTTTTTTCCSK...",
    "........................................KDHIJJJJHHTTTTTSAASSK..",
    "..........................K............KDHSJJJJJJHHTTTTHSSSK...",
    "........................KKMKK.........KDHIJSJJJJJHHHTCCSKKK....",
    "......................KKMMMMMK.......KDHIJJJSJJJJJHHSAASSK.....",
    "....................KKMMMMEMMK......KDHSJJJJJSJJJHHHHSSSK......",
    "...................KMMMMEEMMMK.....KDHIJSJJJJJSJHHHDHDDK.......",
    "..................KMMMEEPMMMK.....KDHIJJJSJJJJJSHHDDDDK........",
    "..................KMEEEPRMMMK....KDDSJJJJJSJJJHHSDDDDK.........",
    ".................KMMEEPRRMMK....KDDIJSJJJJJSJHHHDDDDK..........",
    ".................KMEEPRRRMMK...KDDIJJJSJJJJJSHHDDDDK...........",
    "................KMMEPRRRMMK...KDDSJJJJJSJJJHHSDDDDK............",
    "................KMERPRRRMMK..KDDIJSJJJJJSJJHHDDDDK.............",
    "...............KMMEPRRRRMMK..KDIJJJSJJJJJSHHDDDDK..............",
    "...............KMEEPCRRRMMK.KDSJJJJJSJJJJHSHDDDK...............",
    "...............KMEPRCCCEEMKKDIJSJJJJJSJJHHHDDDK................",
    "...............KMEPECCCCCMMDIJJJSJJJJJSHHHDDDK.................",
    "...............KMMEECWCCCCDSJJJJJSJJJJHSHDDDK..................",
    "...............KMMECCWWCCDIJSJJJJJSJJHHHDDDK...................",
    "...............KMMECCWWWDIJJJSJJJJJSHHHDDDK....................",
    "..............KMMMECCWWWWDHJJJSJJJJHSHDDDK.....................",
    ".............KKMMERCWWWWWWDHJJJSJJHHHDDDK......................",
    ".........KKKKMMMMERCWWWWWDWDHHJJSHHHHDDK.....KK................",
    ".......KKMMMMMMEERRCWWWWDDDWDHHJHSHHDDK....KKMMKK..............",
    "......KMMMMEEEERRRRCWWWWWDDDDDHHHHHDDMMKKKKMMMMMMK.............",
    ".....KMMMEEERRRRRRCCWWWWWWDDDDDHHHDDCCMMMMMMMMMMMK.............",
    "....KMMEERRRPPPPRRCCWWWWWWWDDDDDHDDCEEEEEEEEEMMMMK.............",
    "...KMEERRRPPRRRRRRCCDWWWWWWWDDDDDDRRRRRRRRRRMMMMK..............",
    "..KMEERRWPRRRRRRRRCDDDWWWWWWWDDDDRRRRRRRRRREMMMMK..............",
    ".KMMERPWRRRRRRRRRCCWDDDWWWWCCCDDDRRRRRRRREEMMMMK...............",
    ".KMEERWRRRRRRRRRRCCWWDDDWWWCCRRDEEERRRREEEMMMMK................",
    ".KMERWRRRRRRRRRRCCCWWWDDDWCCREEEEEEEEEEMMMMMMK.................",
    "KMMRRPRRRRRRRRRCDCCWWWWDDDCCEEEEEEMMMMMMMMMMMK.................",
    "KMERPRRRRRRRRRRDDDCWWWWWDDDEEEMMMMMMMMMMMMMMK..................",
    "KMERRRRRRRRRRRCCDDDWWWWWCDDDMMMMMMMMMMMMMMMK...................",
    "KMERRRRRRRRRRRCCCDDDWWWCCCDMMMMMMMMMMMMMMKK....................",
    "KEMERRRRRRRRRRCCCCDDDWWCCCEMMMMMKKKKKKKKK......................",
    "KMMERRRRRRRRRCCCCWWDDDCCIITMMMMK...............................",
    ".KMERPRRRRRRRCCCCWWWDDDCITTMMMK................................",
    ".KEERRPRRRRRRRCCCCCCCDDDJJHMMK.................................",
    ".KMMERPRRRRRRRRCCCCCCRDEEEMMMK.................................",
    "..KMEERPRRRRRRRRCCCCIITEEMMMK..................................",
    "..KMEEERPPRRRRRRRCRRITTEEMMMK..................................",
    "..KEMEEERRPRRRRRRRRRTJHEMMMMK..................................",
    "..KMMMMEERRRRRRRRRREEEEMMMMMK..................................",
    "...KEMMMMERRRRRRRREEEEMMMMMK...................................",
    "...KMEEMMMMEEEEEEEEEEMMMMMMK...................................",
    "....KMMEMMMMMEEEEMMMMMMMMMK....................................",
    ".....KKMEEMMMMMMMMMMMMMMMK.....................................",
    ".......KMMMMMMMMMMMMMMMMK......................................",
    "........KKMMMMMMMMMMMMMK.......................................",
    "..........KKMMMMMMMMMKK........................................",
    "............KKKMMMKKK..........................................",
    "...............KKK............................................."
  ] };
  const bar = { x: -14, y: 8, rows: [
    "............KKKKK..",
    "...........KDDDDDK.",
    "..........KDWWWWWDK",
    ".......KKKKDDDDDDDK",
    "...KKKKSSSSKDDDDDK.",
    ".KKSSSSKKKK.KKKKK..",
    "KSSKKKK............",
    ".KK................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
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
    const t = frame % 42;
    paint(guitar);
    for(const shift of [-1,1]){
      const string=t<22?Math.round(Math.sin(t*2.4)*(1-t/25)):0;
      const mid=shift<0?string:-string;
      stroke(-14,14+shift,1,-2+shift+mid,1,shift<0?"C":"A");
      stroke(1,-2+shift+mid,20,-22+shift,1,"C");
    }
    const push=pulse(t,2,11,14,24);
    each(bar,(x,y,c,i)=>dot(x,y+Math.round(i*.38*push),c));
    return canvas;
  };
})();
return electricguitar_iso;
},
function(){
const drumkit_iso = (() => {
  // ドラムセット　32コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffbf24",
    Y: "#fff18b", O: "#e67926", b: "#1552af", c: "#148cef",
    d: "#4dcfff", F: "#fff4d0", J: "#af5126"
  };
  const stand = { x: -29, y: -23, rows: [
    "........KKK.....................................KKK........",
    ".......KBBBK...................................KBBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK...................................KCBBK.......",
    ".......KCBBK................KKK................KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK...............KCBBK.......",
    ".......KCBBK...............KDDDK..........KKKKKKCBBK.......",
    ".......KCBBK...............KDDDKKKKKKKKKKKDCCCCCCCDK.......",
    ".......KCBBK...KKKKKKKKKKKKKDDDCCCCCCCCCCCCDDDDDDDDK.......",
    ".......KCBBKKKKDDCCCCCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDK.......",
    ".......KDDCCCCCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKCBBK.......",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKK...KCBBK.......",
    ".......KDDDDDDDDDKKKKKKKKKKKKKK...............KAAAAAK......",
    ".......KCBBKKKKKK.............................KDDDDDK......",
    ".......KCBBK..................................KDDDDDK......",
    ".......KCBBK..................................KDDDDDK......",
    "......KAAAAAK.................................KASBABK......",
    "......KDDDDDK................................KABSBBAAK.....",
    "......KDDDDDK...............................KABBSBBBBAK....",
    "......KDDDDDK..............................KABBBSBBKBBAK...",
    "......KASBABK..............................KABBKSBBKKBBAK..",
    ".....KABSBBAAK............................KABBKSBBBK.KBBBK.",
    "....KABBSBBBBAK..........................KABBKKSBBK...KBBBK",
    "...KABBBSBBKBBAK........................KBBBK.KSBBK....KBK.",
    "...KABBKSBBKKBBAK........................KBK..KSBBK.....K..",
    "..KABBKSBBK..KBBBK........................K...KBBBK........",
    ".KABBKKSBBK...KBBBK............................KBK.........",
    "KBBBK.KSBBK....KBK..............................K..........",
    ".KBK..KSBBK.....K..........................................",
    "..K...KBBBK................................................",
    ".......KBK.................................................",
    "........K.................................................."
  ] };
  const tom = { x: -10, y: -12, rows: [
    "..........K..........",
    ".....KKKKKAKKKKK.....",
    "...KKAAWWWWWWWAAKK...",
    "..KACWWWWWWWWWWWCAK..",
    ".KAWWWWWWWWWWWWWWWAK.",
    "KACWWWWWWWWWWWWWWWCAK",
    "KACWWWWWWWWWWWWWWWCAK",
    "KACCCWWWWWWWWWWWCCCAK",
    "KBACCCCWWWWWWWCCCCABK",
    "KcBACCCCCCCCCCCCCABBK",
    "KcCBBAACCCCCCCAABBbBK",
    "KcCBBBBBBBABBBBCBBbBK",
    "KcCBBdddBBBBBdcCBBbBK",
    "KcCBBdddCBBddccCBBbBK",
    "KcBBBdddCBBddccCBBbBK",
    "KcddddddCBBddccBBBbBK",
    "KcCdddddCBBddccccCCBK",
    "KbBCCdddBBBddccCCbBBK",
    "KbcBBCCCCCCCCCCcBBBBK",
    ".KccdBBBBBBBBBBBcBBK.",
    "..KccccddddddcbbBBK..",
    "...KcccccccccbbbBK...",
    "....KKKccccccbKKK....",
    ".......KKKKKKK......."
  ] };
  const crash = { x: -10, y: -7, rows: [
    ".........ABB.........",
    ".........ABB.........",
    ".....YYYYBBBOYYY.....",
    "..YYFFYYYBBBYOGGGYY..",
    "YYFFGGGYYYYYOOGGGGGYY",
    "FFYGGGGOOOOOOOGGGGGGY",
    "YYYYGGGGOOOOOGGGGGYYY",
    "GGYYYYGGGGGGGGGGYYGGG",
    "OGGGYYYYYYYYYYYYGGGGJ",
    "OOGGGGGGGGGGGGGGGGGJJ",
    ".OOOOOOOOOOOOOOOOJJJ.",
    "...OOOOOOOOOOOOOOJ..."
  ] };
  const bass = { x: -21, y: -7, rows: [
    "..............KKKKKK.........................",
    "...........KKKBAAAAAKKKK.....................",
    ".........KKBAAAAccccccAAKK...................",
    ".......KKBAAAcccddccccccccKK.................",
    "......KBAAAccdddcccccbbbbbccKK...............",
    ".....KBAAccddcccccbbbbbAADAAbbKK.............",
    "....KBAAbbdcccccbbbbAAAADDDAAAAAK............",
    "...KBAAbddbbccbbbbAABBBBBDBBBBBAAKK..........",
    "...KBAbdbbbbbbbbAABBBBWWWWWWCBBBBAAK.........",
    "..KAAAdbbbbbbbbDABBWWWWWWWWWWWWCBBADK........",
    ".KBAAAAAAbbbbbDDDBWWWWWWWWWWWWWWCBDDDK.......",
    ".KBAbbbbbAAbbAADBWWWWWWWWWWWWWWWWCBDAAK......",
    ".KBAbbbbbbbbbABBWWWWWWWWWWWWWWWWWWCBBAAK.....",
    ".KBAbbbbbbbbABBWWWWWWWWWWWWWWWWWWWWCBBAK.....",
    "KBAAbbbbbbbAABWWWWWWWWWWWWWWWWWWWWWCCBAAK....",
    "KBAbbbbbbbbABBWWWWWWWWWWWWWWWWWWWWWWCBBAK....",
    "KAAbbbbbbbbABBWWWWWWWWWWWWWWWWWWWWWWCCBAK....",
    "KBAAbbbbbbbABWWWWWWWWWWWWWWWWWWWWWWWCCBADK...",
    "KBAbAAbbbbAABWWWWWWWWWWWWWWWWWWWWWWWCCBAAK...",
    "KBAbbbAAbbADBWWWWWWWWWWWWWWWWWWWWWWWCCBDAK...",
    "KBAbbbbbbbDDDWWWWWWWWWWWWWWWWWWWWWWCCCDDDK...",
    "KBAbbbbbbbADBWWWWWWWWWWWWWWWWWDDDWWCCCBDAK...",
    ".KBbbbbbbbAABCWWWWWWWWWWWWWWWDDDDDWCCCBAAK...",
    ".KBAbbbbbbDABCWWWWWWWWWWWWWWWDDDDDCCCCBADK...",
    "..KBbbbbbbBABCCWWWWWWWWWWWWWDDDDDDDCCBBADK...",
    "..KBAbbbbBBBBBCCWWWWWWWWWWWWWDDDDDCCCBBBK....",
    "...KBbbbBBAAABCCCWWWWWWWWWWWWDDDDDCCCBBBBK...",
    "....KBbbBABDABBCCCWWWWWWWWWWWWDDDCCCBBBBBK...",
    ".....KBBBAbbAABBCCCCCWWWWWWCCCCCCCCBBADBBBK..",
    "......KBABbbDAADBCCCCCCCCCCCCCCCCCBDAADKBBBK.",
    ".....KBABcbbbDDDDBCCCCCCCCCCCCCCCBDDDDKKBBBK.",
    "....KBBAKKccbbDDABBCCCCCCCCCCCCBBBADDK..KBBBK",
    "....KBABK.KKccbDAABBBBCCCCCCCBBBBAADK....KBK.",
    "...KBBBK....KKcbDDAABBBBBDBBBBBAADDK......K..",
    "....KBK.......KKbDDAAAAADDDAAAADDDK..........",
    ".....K..........KKbDDDDAADAADDDDKK...........",
    "..................KKKbDDDDDDKKKK.............",
    ".....................KKKKKKK................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 40, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 32;
    paint(stand);
    for(const side of [-1,1]){
      const hit=side<0?t:(t+24)%32;
      const drop=Math.round(3*pulse(hit,-1,1,2,6));
      paint(tom,side*10,-9+drop+(side<0?2:-1));
      const ring=(hit+16)%32;
      const swing=ring<12?.37*Math.sin(ring*1.5)*(1-ring/12):0;
      drape(crash,(x,y)=>[side*20+x,y+x*(side*.13+swing)-(side<0?24:21)]);
    }
    const beat=pulse(t,13,16,17,21)+pulse(t,21,24,25,29);
    stretch(bass,0,24,1+beat*.06,1-beat*.06);
    return canvas;
  };
})();
return drumkit_iso;
},
function(){
const musicstand_iso = (() => {
  // 譜面台　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#181528", D: "#28243b", B: "#434265", S: "#667397",
    A: "#abc7ea", C: "#daefff"
  };
  const legs = { x: -22, y: -11, rows: [
    ".....................KK.......................",
    "....................KSSK......................",
    "....................KSSK......................",
    "....................KSSKK.....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDSSDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KDASDDK....................",
    "...................KAAAAAK....................",
    "..................KAAAAAAAK...................",
    "..................KAAAAAABKK..................",
    "................KKKAAAAABBBBKKKK..............",
    ".............KKKSSSAAAAABBBBSSSSKKKK..........",
    "..........KKKSSSDDDBAAAABBBBDDDDSSSSKKKKK.....",
    ".......KKKDSSDDDDDDBSSSSBDDDDDBBBDDDSSSSDKKKK.",
    "....KKKDSSSDDBBDDDDKSSSSBDKBBBDDDDDDDDDDDDDDDK",
    ".KKKDSSSDDDDDDDBBBKKKKDSDBBKKKKKKKDDDDDDDDDDDK",
    "KBBBBDDDDDDDKKKKKKBBBBKSDDDK......KKKKKDDDDDDK",
    "KDDDDDDDDKKK......KKKKBBSDDK...........KDDDDDK",
    "KDDDDDKKK.............KKSDDDK...........KKKKK.",
    "KDDDDDK................KDSDDKK................",
    ".KKKKK..................KDDDDDK...............",
    "........................KDDDDDK...............",
    "........................KDDDDDK...............",
    "........................KDDDDDK...............",
    ".........................KKKKK................"
  ] };
  const rest = { x: -26, y: -28, rows: [
    "...........................................KKKK.........",
    "........................................KKKSSSSKK.......",
    ".....................................KKKSSSSSSSBBK......",
    "..................................KKKSSSSSSSSASSSBK.....",
    "...............................KKKSSSSSSSSAAABBSSBK.....",
    "............................KKKSSSSSSSSAAABBBBBBBBK.....",
    ".........................KKKSSSSSSSSAAABBBBBBDDBBBK.....",
    ".....................KKKKSSSSSSSSAAABBBBBBBDDDDBBBK.....",
    "..................KKKSSSSSSSSSAAABBBBBBDBBKDDDDBBBK.....",
    "...............KKKSSSSSSSSSAAABBBBBBDDDKKKKDDDDBBBK.....",
    "............KKKSSSSSSSSAAAABBBBBBBBDDDDK..KDDDDBBBK.....",
    ".........KKKSSSSSSSSAAABBBBBBBDDBKKDDDK...KDDDDBBBK.....",
    "......KKKSSSSSSSSCCCBBBBBBBBBDDKK.KDDDK...KDDDDBBBK.....",
    "...KKKSSSSSSSSCCCBBBBBBDBSBBBDK...KDDDK.KKDDDDDBBBK.....",
    "..KSSSSSSSSCCCBBBBBBBDDDBSBBBDK...KDDDKKDDDDDDDBBBK.....",
    "..KSSSSSCCCBBBBBBDBBKDDDBSBBBDK..KDDDDDDKDBDDDDBBBK.....",
    ".KSSSACCBBBBBBDDDKKKKDDDBSBBBDKKKKDDDDDDBBKDDDDBBBK.....",
    "KSSSSSBBBBBBBDDDDK..KDDDBSBBBDKDDDDDDDDKKKKDDDDBBBK.....",
    "KSSSSBBBDDBKKDDDK...KDDDBSBBBDDKDBBDDDDK..KDDDDBBBK.....",
    "KDSSSBDDDKK.KDDDK...KDDDBSBBBDDDBKKDDDK...KDDDDBBBK.....",
    "KDDSBBDDK...KDDDK.KKDDDDBSBBBDDKK.KDDDK...KDDDDBBBK.....",
    "KDDSBBDDK...KDDDKKDDDDDDBSBBBDK...KDDDK.KKDDDDDBBBK.....",
    "KDDSBBDDK..KDDDDDDKDBDDDBSBBBDK...KDDDKKDDDDDDDBSSKKK...",
    "KDDSBBDDKKKKDDDDDDBBKDDDBSBBBDK..KDDDDDDDDBDDSSSBBBBBKK.",
    "KDDSBBDDKDDDDDDDDKKKKDDDBSBBBDKKKKDDDDDDBBSSSBBBBBBBBBBK",
    "KDDSBBDDDKDBBDDDDK..KDDDBSBBBDKDDDDDDDDSSSBBBBBBBBBAAADK",
    "KDDSBBDDDDBKKDDDK...KDDDBSBBBDDDDBBDSSSBBBBBBBBBAAADDDDK",
    "KDDSBBDDDKK.KDDDK...KDDDBSBBBDDDBSSSBBBBBBBBBAAADDDDDDDK",
    "KDDSBBDDK...KDDDK.KKDDDDBSBBBDSSSBBBBBBBBBAAADDDDDDDDDK.",
    "KDDSBBDDK...KDDDKKDDDDDDBSBSSSBBBBBBBBBAAADDDDDDDDDKKK..",
    "KDDSBBDDK..KDDDDDDDDBDDSSSSBBBBBBBBBAAADDDDDDDDDKKK.....",
    "KDDSBBDDKKKKDDDDDDBBSSSBBBBBBBBBBAAADDDDDDDDDKKK........",
    "KDDSBBDDKDDDDDDDDSSSBBBBBBBBBBAAADDDDDDDDDKKK...........",
    "KDDSBBDDDDDBBDSSSBBBBBBBBBBAAADDDDDDDDDKKK..............",
    "KDDSBBDDDDBSSSBBBBBBBBBCCCCDDDDDDDDDKKK.................",
    "KDDSBBDDSSSBBBBBBBBBCCCDDDDDDDDDDKKK....................",
    "KDDBBSSSBBBBBBBBBCCCDDDDDDDDDDKKK.......................",
    ".KSSSBBBBBBBBBCCCDDDDDDDDDDKKK..........................",
    ".KDBBBBBBBBCCCDDDDDDDDDKKKK.............................",
    ".KDDBDBBCCCDDDDDDDDDKKK.................................",
    ".KDDDDDCDDDDDDDDDKKK....................................",
    ".KDDDDDDDDDDDDKKK.......................................",
    "..KDDDDDDDDKKK..........................................",
    "...KKKKDKKK.............................................",
    ".......K................................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 42, 1, 1);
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
      const row = part.rows[Math.round(j*(part.rows.length-1)/Math.max(1,h-1))];
      for (let i = 0; i < w; i++) {
        const c = row[Math.round(i*(row.length-1)/Math.max(1,w-1))];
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(legs);
    const raise=pulse(t,2,16,24,41);
    const angle=pulse(t,11,20,23,35);
    stretch(rest,0,4,1,1-angle*.12,-2,-2-Math.round(5*raise));
    return canvas;
  };
})();
return musicstand_iso;
},
function(){
const clarinet_iso = (() => {
  // クラリネット　40コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#252033", B: "#3b3a50", S: "#7485a4",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#ffed76"
  };
  const tube = { x: -32, y: -32, rows: [
    "...........................................................KK...",
    ".........................................................KKDDKK.",
    ".......................................................KKDDDBDDK",
    ".....................................................KKDDDBBBDDK",
    "...................................................KKDDDDBCCBDDK",
    "..................................................KDDDDCCCBBDDK.",
    ".................................................KDDDDCBBBBBDDK.",
    ".............................................KKKKDDDCCBBBBBBDDK.",
    "............................................KDGDDDDCBBBBBBBDDK..",
    "............................................KDYGDBCBBBBBBBDDDK..",
    "............................................KDDYGDBBBBBBBKDDK...",
    ".........................................KKK.KDDYGDBBBBDKDDDK...",
    "........................................KDADKBBDDYGDBBDKDDDK....",
    "........................................KDCADSBBDDYGDKKDDDDK....",
    "........................................KDDCADBBBDDGGDDDDDK.....",
    ".........................................KDDCADBBBDDGGDDDK......",
    "........................................KBSDDCADBBDDDGGDDK......",
    ".......................................KBSBBDDCADDDDDDGGDK......",
    "......................................KBSBBBBDDSADDADDDGDK......",
    ".....................................KBSBBBBBBDDSADDDKDDDK......",
    "....................................KBSBBBBBBBDDDSADK.KKK.......",
    "...................................KBSBBBBBBBDDDDDSADK..........",
    "..................................KBSBBBBBBBDDDDSDDSDK..........",
    ".................................KBSBBBBBBBDDDDSAKDDDK..........",
    "................................KBSBBBBBBBDDDDSAK.KKK...........",
    "...............................KBSBBBBBBBDDDDSAK................",
    "..............................KBSBBBBBBBDDDDSAK.................",
    ".............................KBSBBBBBBBDDDDSAK..................",
    "........................KKK.KBSBBBBBBBDDDDSAK...................",
    ".......................KDADKBSBBBBBBBDDDDSAK....................",
    ".......................KDCADSBBBBBBBDDDDSAK.....................",
    ".......................KDDCADBBBBBBDDDDSAK......................",
    "........................KDDCADBBBBDDDDSAK.......................",
    ".......................KBSDDCADBBDDDDSAK........................",
    "......................KBSBBDDCADDDDDSAK.........................",
    ".....................KBSBBBBDDSADDDSAK..........................",
    "....................KBSBBBBBBDDSADSAK...........................",
    "...................KBSBBBBBBBDDDSADK............................",
    "..................KBSBBBBBBBDDDDDSADK...........................",
    ".................KBSBBBBBBBDDDDSDDSDK...........................",
    "............KKK.KBSBBBBBBBDDDDSAKDDDK...........................",
    "...........KDADKBSBBBBBBBDDDDSAK.KKK............................",
    ".......KKKKKDCADBBBBBBBBDDDDSAK.................................",
    ".KKKKKKDDDDBDDCADDBBBBBDDDDSAK..................................",
    "KAAAAAAADBBBBDDCADDBBBDDDDSAK...................................",
    "KAWWWWWAAASSSSDDCADDBDDDDSAK....................................",
    "KABBBBWWWAASSSSDDCADDDDDSAK.....................................",
    "KBBBBBBBWWAAASSBDDSADDDSAK......................................",
    "KBBBBBBBBBWWAABBBDDSADDAK.......................................",
    "KBKKKKBBBBBWWAABBBDDSADK........................................",
    "KBKKKKKBBBBBWWAABBBDDSADK.......................................",
    ".KKKKKKKKBBBBWAAABBBDDSDK.......................................",
    ".KKKKKKKKKBBBBWAABBBBDDDK.......................................",
    "..KKKKKKKKKBBBBWAABBBDDDK.......................................",
    "..KBKKKKKKKKBBBBAAABBDDK........................................",
    "...KKKKKKKKKKBBBWAABDDDK........................................",
    "....KSKKKKKKKBBBBAAADDK.........................................",
    ".....KSKKKKKKKBBBAAADDK.........................................",
    "......KSKKKKKKKBBBAADK..........................................",
    ".......KSKKKKKKBBBAADK..........................................",
    "........KSSKKKKBBBAAK...........................................",
    ".........KKSSKKBBBAAK...........................................",
    "...........KKSSBBAAAK...........................................",
    ".............KKKKKKK............................................"
  ] };
  const arm = { x: -2, y: -3, rows: [
    "........D..",
    "..DD...DSD.",
    ".DWSDDDSWSD",
    "DSSWWSDWSSD",
    ".DSSSWWSSD.",
    "..DDSSSSSD.",
    "....DDSSD..",
    "......DD..."
  ] };
  const key = { x: -4, y: -3, rows: [
    "..DDDDD..",
    ".DWWCCCD.",
    ".DCCACCD.",
    "DBCCCCCBD",
    ".DBBBBBD.",
    ".DBBBBBD.",
    "..DDDDD.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 40, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 40;
    paint(tube);
    for(let i=0;i<5;i++){
      const x=[11,6,1,-5,-10][i];
      const y=-x-1;
      const press=Math.round(2*pulse(t-i*4,0,4,8,14));
      paint(arm,x,y+1);
      paint(key,x+press-2,y+press-2);
      if(press===2)dot(x,y,"B");
    }
    if(t<26)shine(14-t,t-10,1,"W");
    return canvas;
  };
})();
return clarinet_iso;
},
function(){
const flute_iso = (() => {
  // フルート　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb"
  };
  const flute = { x: -32, y: -20, rows: [
    "........................................................KKKKK....",
    "..................................................KKK.KKBAWCCK...",
    ".................................................KBBCKBCACWWCCK..",
    ".................................................KBWBCWWACWWCCK..",
    "................................................KKBBWCCAACWWWCCK.",
    "..............................................KKBCWBWBCAAACWWCCK.",
    ".............................................KBCWWCBBWBCAACWWCCCK",
    "...........................................KKCWWCCCCBBBBCAACWCCCK",
    ".........................................KKBCWCCCCCCABBBCAACCCCCK",
    ".......................................KKBCWWCCCCCAAAABBBCAACCCBK",
    ".....................................KKBCWWCCCCCAAAAASBBBBCAAAABK",
    "...................................KKBCWWCCCCCAAAAASBBSBBBCBAABK.",
    "..................................KBCWWCCCCCCAAAAABBSSSSBBBCBKK..",
    "................................KKCWWCCCCCCAAAAASBSSSSCCBBBBK....",
    "..............................KKCCWCCCCCCAAAAASBBSSSCCDDDBBBK....",
    "............................KKCCWWCCCCCAAAAASBBSSSCCDDDDDKKK.....",
    "..........................KKBCWWCCCCCAAAAASBBSSSSCDDDDDKK........",
    "........................KKBCWWCCCCCAAAAAASBSSSSCCDDDDKK..........",
    ".......................KBCWWCCCCCAAAAAASBBSSSCCDDDDKK............",
    ".....................KKCCWCCCCCCAAAAASBBSSSCCDDDDDK..............",
    "...................KKCCWWCCCCCAAAAASBBSSSCCDDDDDKK...............",
    ".................KKCCWWCCCCCAAAAASBBSSSSCDDDDDKK.................",
    ".............KKKKCCWWCCCCCAAAAAASBSSSSCCDDDDKK...................",
    "..........KKKBBCCWWCCCCCAAAAAASBBSSSCCDDDDKK.....................",
    "........KKWWWWWBCCCCCCAAAAAASBBSSSCCDDDDDK.......................",
    "......KKWWWWWWWWCCCCAAAAAASBBSSSSCDDDDDKK........................",
    ".....KWWWWWWWWWWBCAAAAAASSBSSSSCCDDDDKK..........................",
    "....KWWWWDDDDDAWWBCAAAASBBSSSCCDDDDKK............................",
    "....KWWADDDDDDAAWBBCASBBSSSCCDDDDDK..............................",
    "..KKWWADDDDDDDAAWBBCBBSSSCCDDDDDKK...............................",
    ".KCCWWADDDDDDAAWBBBBCSSSCDDDDDKK.................................",
    "KCCBWAADDDDDAAAWBBBBBCCCDDDDKK...................................",
    "KSSBBAAAAAAAAAWBSSBBBCDDDDKK.....................................",
    ".KBBBWAAAAAAWBBBSSCBBBCDDK.......................................",
    ".KBBBBBWWWWBBBSSSCDBBBBKK........................................",
    ".KBBBBBBBBBBBSSSBDDDBBBK.........................................",
    ".KBBBBBSSSSSSSBBBBDKKKK..........................................",
    ".KBBBBBSSSSSBBBBKKK..............................................",
    ".KBBBBBSSSBBBBBK.................................................",
    "..KBBBBSSBBBBKK..................................................",
    "...KBBBSSBBKK....................................................",
    "....KBBSBKK......................................................",
    ".....KKKK........................................................"
  ] };
  const cap = { x: -4, y: -5, rows: [
    ".....D...",
    "...DDCDD.",
    "..DWWCCCD",
    ".DWWACCSD",
    "DCCCCCSSD",
    "DSSCSSSDD",
    "DDSSSSDDD",
    ".DDDDDDD.",
    "..DDDDD..",
    "...DD...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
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
    paint(flute);
    for(let i=0;i<6;i++){
      const x=-11+i*6;
      const y=Math.round(-x*.55);
      const phase=(t+48-i*3)%48;
      const press=Math.round(pulse(phase,0,3,7,10)+pulse(phase,15,19,22,26));
      paint(cap,x+press,y+press*2-1);
      if(press)disc("S",x+1,y+1,1);
    }
    if(t<36){
      const x=Math.round(t*1.5)-25;
      shine(x,Math.round(-x*.55)-2,2,"W");
    }
    return canvas;
  };
})();
return flute_iso;
},
function(){
const panpipes_iso = (() => {
  // パンフルート　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", W: "#fffefa", Y: "#fff393", O: "#cd702f",
    H: "#7e3823", T: "#ec9345", F: "#fff1c0", I: "#ffd588",
    J: "#ab4e27", j: "#541f25"
  };
  const pipes = { x: -29, y: -27, rows: [
    "..................................................jjjjjjj..",
    ".................................................jYFYYYYYj.",
    "..........................................jjjjjjjYYjjjjjYYj",
    ".........................................jYFYYYYYjjjjjjjjYj",
    "..................................jjjjjjjYYjjjjjYYjHHHHHYYj",
    ".................................jYFYYYYYjjjjjjjjYjYYYYYYHj",
    "..........................jjjjjjjYYjjjjjYYjHHHHHYYjITTTOJHj",
    ".........................jYFYYYYYjjjjjjjjYjYYYYYYHjITTTOJHj",
    "..................jjjjjjjYYjjjjjYYjHHHHHYYjITTTOJHjITTTHTHj",
    ".................jYFYYYYYjjjjjjjjYjYYYYYYHjITTTOJHjjjjHTYTj",
    "..........jjjjjjjYYjjjjjYYjHHHHHYYjITTTOJHjITTTHTHHOOOHTYTj",
    ".........jYFYYYYYjjjjjjjjYjYYYYYYHjITTTOJHjjjjHTYJOHHHTYTHj",
    "..jjjjjjjYYjjjjjYYjHHHHHYYjITTTOJHjITTTHTHHOOOHTYTJHHHTYTHj",
    ".jYFYYYYYjjjjjjjjYjYYYYYYHjITTTOJHjjjjHTYJOHHHTYTHJHjTYTHHj",
    "jYYjjjjjYYjHHHHHYYjITTTOJHjITTTHTHHOOOHTYTJHHHTYTjjJHTYTJHj",
    "jYjjjjjjjYjYYYYYYHjITTTOJHjIjjHTYJOHHHTYTHJHjTYTHHjIHYTTJHj",
    "jYYHHHHHYYjITTTOJHjITTTHTHjOOOHTYTJHHHTYTjjJHTYTJHjHTYTHjHj",
    "jOYYYYYYYHjITTTOJHjIjjjTYJOHHHTYTHJHjTYTHHjIHYTTJHjHYTTOOHj",
    "jOTITTTOJHjITTTHTHjOOOHTYTJHHHTYTjjJHTYTJHjITYTHjjHTYTHHHHj",
    "jOTITTTOJHjIjjjTYJOHHHTYTHJHHTYTHHjIHYTTJHjHYTTOOOHYTTJHHHj",
    "jOTITTTHTHjOOOHTYTJHHHTYTjjJHTYTJHjITYTHjjHTYTHHHHTYTHHJjHj",
    "jOTIjjjTYJOHHHTYTHJHHTYTHHjIHYTTJHjHYTTOOOHYTTJHHHTTTjjJjj.",
    "jOjOOOHTYTJHHHTYTjjJHTYTJHjITYTHjjHTYTHHHHTYTHHJjjHTHjjj...",
    "jJOHHHTYTHJHHTYTHHjIHYTTJHjHYTTOOOHYTTJHHHTTTjjIJHj........",
    "jHJHHHTYTjjJHTYTJHjITYTHjjjTYTHHHHTYTHHJjjHTHTTOJHj........",
    "jHJHHTYTHHjIHYTTJHjHYTTOOOHYTTJHHHTTTjjOJHjOOOOOHHj........",
    "jOjJHTYTJHjITYTHjjjTYTHHHHTYTHHJjjHTHTTOJHjOOOOJHHj........",
    "jOTIHYTTJHjHYTTOOOHYTTJHHHTTTjjOJHjITTTOJHjOOOOJjj.........",
    "jOTITYTHjjjTYTHHHHTYTHHJHjHTHTTOJHjHHHHHJHjjjjjj...........",
    "jOTHYTTOOOHYTTJHHHTTTjjjJHjITTTOJHjIIIIIJHj................",
    "jOjTYTHHHHTYTHHJHjHTHTTOJHjITTTOJHjTTTTOJHj................",
    "jOHYTTJHHHTTTjjjJHjITTTOJHjITTTOJHjOOOOOHHj................",
    "jHTYTHHJHjHTHTTOJHjITTTOJHjITTTOJHjOOOOJHHj................",
    "jHTTTjjjJHjITTTOJHjITTTOJHjITTTOJHjOOOOJjj.................",
    "jOHTHTTOJHjITTTOJHjITTTOJHjHHHHHJHjjjjjj...................",
    "jOTITTTOJHjITTTOJHjITTTOJHjIIIIIJHj........................",
    "jOTITTTOJHjITTTOJHjITTTOJHjTTTTOJHj........................",
    "jOTITTTOJHjITTTOJHjITTTOJHjOOOOOHHj........................",
    "jOTITTTOJHjITTTOJHjITTTOJHjOOOOJHHj........................",
    "jOTITTTOJHjITTTOJHjITTTOJHjOOOOJjj.........................",
    "jOTITTTOJHjITTTOJHjHHHHHJHjjjjjj...........................",
    "jOTITTTOJHjITTTOJHjIIIIIJHj................................",
    "jOTITTTOJHjITTTOJHjTTTTOJHj................................",
    "jOTITTTOJHjITTTOJHjOOOOOHHj................................",
    "jOTITTTOJHjITTTOJHjOOOOJHHj................................",
    "jOTITTTOJHjITTTOJHjOOOOJjj.................................",
    "jOTITTTOJHjHHHHHJHjjjjjj...................................",
    "jOTITTTOJHjIIIIIJHj........................................",
    "jOTITTTOJHjTTTTOJHj........................................",
    "jOTITTTOJHjOOOOOHHj........................................",
    "jOTITTTOJHjOOOOJHHj........................................",
    "jOTITTTOJHjOOOOJjj.........................................",
    "jOHHHHHHJHjjjjjj...........................................",
    "jOIIIIIIJHj................................................",
    "jOTTTTTOJHj................................................",
    "jJOOOOOOHHj................................................",
    "jJOOOOOJHHj................................................",
    ".jjOOOOJjj.................................................",
    "...jjjjj..................................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 38, 1, 1);
  }
  function drape(part, project) {
    const body=[], columns=[];
    function add(x,y,c){
      dot(x-1,y,"K"); dot(x+1,y,"K");
      dot(x,y-1,"K"); dot(x,y+1,"K");
      body.push([x,y,c]);
    }
    for(let j=0;j<part.rows.length;j++){
      const row=part.rows[j];
      let left;
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c==="."){left=columns[i]=null;continue;}
        const [u,v]=project(part.x+i,part.y+j);
        const x=Math.round(u), y=Math.round(v);
        if(left&&left[0]+2===x)add(x-1,y,c);
        if(columns[i]&&columns[i][1]+2===y)add(x,y-1,c);
        add(x,y,c);
        left=columns[i]=[x,y];
      }
    }
    for(const [x,y,c] of body)dot(x,y,c);
  }
  function span(x,y,len,c) {
    for(let i=0;i<len;i++)dot(x+i,y,c);
  }
  function shine(x,y,r,color="W") {
    for(let i=-r;i<=r;i++){
      dot(x+i,y,color);
      dot(x,y+i,color);
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const angle=Math.sin(t*Math.PI/28)*.09;
    drape(pipes,(x,y)=>{
      const axis=Math.max(-24,Math.min(24,8*Math.round(x/8)));
      const shift=y< -14-axis/4||y>9-.75*axis?axis:x;
      return [x,y+Math.round(shift*angle)];
    });
    if(t<28){
      const i=Math.floor(t/4);
      const x=i*8-24;
      const y=-10-i*2+Math.round(x*angle);
      span(x-2,y,4,"F");
      if(t%4===1)shine(x-1,y,2);
    }
    return canvas;
  };
})();
return panpipes_iso;
}
]);
