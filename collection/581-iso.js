window.pixelBatch("581-iso",[
function(){
const cobbler_iso = (() => {
  // 町の靴職人　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", s: "#f39964",
    t: "#ffdab3", h: "#512531", T: "#ea9647", F: "#fff2ce",
    J: "#aa5128"
  };
  const cobbler = { x: 0, y: 0, rows: [
    "..............KKKKKKKKKKK..................",
    "...........KKKCCCCCCCCCCCKKK...............",
    ".........KKCWWWWWWWWCCCCCCCAKK.............",
    "........KCWWWWWWWWWAAWWWWCCCAAK............",
    "......KKWWWWWWWWWWWWWAAAAAAAttAKK..........",
    ".....KCWWWWWWWWAAAAAAAAAAAAAAAAtSK.........",
    "....KCWWWWWWWAAAAAAAAAAAAAAAttttttK........",
    "...KCWWWWWAAAAAAAAAAAAFFFFFttttttttK.......",
    "...KCWWWAAAAAAAAAAFFFFFFFFFttttttttsK......",
    "..KCWWWWAAAAAAAAAFFFFFFFFFFtttttttttsK.....",
    ".KCCWWWAAAAAAAAAAFFFFFFFFFFttttDDDDDDDKK...",
    ".KCCWWWAAAAAAAAAFFFFFFFFFFFttDDDtttttDDDK..",
    ".KCCWWAAAAAAAAAFFDDDDDDDFFtttDDtttttttDDK..",
    "KCCCWAAAAAAAAAFDDDtttttDDDttDDWWWttttttDDK.",
    "KCCCAAAAAAAAAAFDDtttttttDDtDDtWWWtKKttttDDK",
    "KCCCAAAAAAAAAADDWWWttttttDDDDttttKKWKtttDDK",
    "KCCAAAAAAAAAADDtWWWtKKttttDDDttttKKKKtttDDK",
    "KCCAAAAAAAAAADDttttKKWKtttDDDDtttKBBKtttDDK",
    "KCCCCttttAAAADDttttKKKKtttDDDtttttKKttttDDK",
    "KACCCttttAAAADDttttKBBKtttFFFttttttttttDDK.",
    "KACCttttttAAHDDtttttKKtttFFFFFttttttttDDK..",
    "KAACttttttAAHtDDttttttttFFFFFtttsCCttDDDK..",
    ".KAAtttttssAHttDDttCCCCCtFFFtttsJWWCCDKK...",
    ".KAAstttssssHttDDCCCWWWWttttttssJWWWWCCK...",
    ".KSAsssssssHHttCCCWWWWWWWsssssJJWWWWWWCCK..",
    "..KSAsssssHHssCCCWWWWWWWWWJJJJJWWWWWWWWCK..",
    "...KSHssHHHHACCCWWWWWWWWWCCCCCCCWWWWWWWWCK.",
    "...KSSHHHHHACCCCWWWWWWWCCCCBCCCCCCCCWWCCCK.",
    "....KSSSSSSACCCCCCCCCCCCCCBBBBCCCCCCCCCCCK.",
    ".....KBSSSSSCCCCCCCCCCCCBBBJJBBBCCCCCCCCBK.",
    "....KWWWSSSSBCCCCCCCCCBBBJJJJJBBBBBBBBBBK..",
    "...KWWWWWBBBBBBBBBBBBBBBBBBBBBShhhhhhKKK...",
    "..KWWWWWWWWBBBBBBBBBBBBBBBBBAAShhhhhhK.....",
    ".KWWWWWWWWWWWWBBBBBBBBBBBAAAAhhhhhhhhK.....",
    ".KWWWWWWWWWWWWCCAJJJJhhAAhhhhhhJJJJhhhK....",
    "KWWWWWWWWWWWWWCCAAJJJJhhhJJJJJJJJJJhhhK....",
    "KWWWWWWWWWWWWCCCASJJJJJJJJJJJJJJJJJhhhK....",
    "KWWWWWWWWWWWWCCAASJJJJJJJJJJJJJJJJJJhhK....",
    "KWWWWWWWWWWWCCCAASJJJJJJJJJJJJJJJJJJhhK....",
    "KCWWWWWWWWCCCCAASSJJJJJJJJJJJJJJJJJJhhhK...",
    ".KCCWWWWCCCCCAAASJJJJJJJJJJJJJJJJJJJhhhK...",
    ".KCCCCCCCCCCAAASSJJJJJJJJJJJJJJJJJJJJhhK...",
    "..KACCCCCCAAASSSHHHHHHHHHHHHHJJJJJJJJhhK...",
    "..KSAAAAAAAASSSHHHHHHHHHHHHHHJJJJJJJJhhK...",
    "...KSSAAASSSSSHHHHHHHHHHHHHHHJJJJJJJJhhhK..",
    "...KBSSSSSSSJJJHHHHHHHHHHHHHHJJJJJJJJhhhK..",
    "....KBBSShJJJJJHHHHHHHHHHHHHHHJJJJJJJJhhK..",
    ".....KBBhhJJJJJJHHHHHHHHHHHHHHJJJJJJJJhhK..",
    "......KDhhJJJJJJHHHHHHHHHHHHHHJJJJJJJJhhhK.",
    "......KKhJJTTJJJJHHHHHHHHHHHHHJJJJJJhhhhhK.",
    "......KhhJJJJTTTJHHHHHHHJJJJJJJJJJhhhhhhhK.",
    "......KhhhhJJJJJTTTJJJJJJJJJJJJJhhhhhhhKK..",
    "......KKshhhhhhJJJJTTTTTTTTJJhhhhhhhDDqKK..",
    "......KKssSShhhhhhJJJJJJJJJhhhhhhBDDDqqKK..",
    "......KKSSSSSSShhhhhhhJJJhhhhhhDDDDqqqKK...",
    ".....KKSSSSSSSSSSBBhhhhhhhhhDDDDDqqqqKK....",
    "....KKBSSSSSSSSSBBBBDDhhhKqqqqqqqqqKKK.....",
    "....KKBBSSSSSSBBBBBDDDqKKKKKKKKKKKKKK......",
    "....KKBBBBBBBBBBBBDDDqqKK.KKKKKKKKK........",
    ".....KKDBBBBBBBDDDDqqqKK...................",
    "......KKDDDDDDDDDqqqqKK....................",
    ".......KKKqqqqqqqqqKKK.....................",
    "........KKKKKKKKKKKKK......................",
    "..........KKKKKKKKK........................"
  ] };
  const boot = { x: 31, y: 20, rows: [
    "..........KKKKK..................",
    "......KKKKYYYYYKKKK..............",
    ".....KYYYYYYYYYYYYYK.............",
    "....KYYYYDDDDDDDYYYYK............",
    "...KYYYDDDDDDDDDDDYYYK...........",
    "...KYYDDDDDDDDDDDDDYYK...........",
    "...KYYYDDDDDDDDDDDYYYK...........",
    "...KGYYYYDDDDDDDYYYYHK...........",
    "...KGYYYYYYYYYYYYYYOHK...........",
    "...KOYYYYYYYYYYGGGOOHK...........",
    "...KOGYYYYYYYYYGGGOHHK...........",
    "....KGGGGGYYYYYOOOHHDK...........",
    "....KEGGGGYYYGGOOOHEDK...........",
    "....KEERRRGGGYYYRREEDK...........",
    "....KEERRRRRRYYRRRREDK...........",
    "....KEERRRRYYYRRRRREEDK..........",
    "....KEEERRRRRRYYYRREEDDKKK.......",
    "....KEEERRRRRRRRRRREEEEEDDKKK....",
    "....KEEERRRRRRRRRRRRRRRRRRREEKK..",
    "....KEEERRRRRRRRRRRPPPPPPPRREEDK.",
    "....KEEERRRRRRRRRRRRRRRRRRPPREDK.",
    "...KKFFFttRRRRRRRRRRRRRRRRRRRREK.",
    "..KFFFFFFttsRRRRRRRRRRRRRRRREEEK.",
    ".KFFFFFFFtttsEEEEERRRRRRREEEEEDDK",
    ".KFFFFFFFtttsEEEEEEEEEEEEEEEHHHDK",
    "KtFFFFFFtsstsHHHHHHEEEEEEEHHHHHDK",
    "KtFFFFsssttssHDDHHHHHHHHHHHHHDDDK",
    "KtttssttttssHHDDDDDDHHHHHDDDDDKK.",
    ".KtttttttsssHDDDDDDDDDDDDDDDKK...",
    ".KssssssssHHHKKDDDDDDDDDDDKK.....",
    "..KHssssHHHHK..KKKKKKKKKKK.......",
    "...KKHHHHHKK.....................",
    ".....KKKKK......................."
  ] };
  const hammer = { x: 12, y: 33, rows: [
    "....................KKK.....",
    "..................KKAAAKK...",
    "................KKAAWWWAAKK.",
    "....KKKKKKK....KWWWWAAAWWWWK",
    "...KFFFFFttK...KBBCWAAAWWSSK",
    "..KFFFFFFtttK..KBBCBWWWSSSSK",
    ".KFFFFFsssttsKKKBBCBBASSSSSK",
    "KtFFFFFFFtsssHJJBBCBBASSSSSK",
    "KtFFFFFFttttsHOOBBCBBASSSSSK",
    "KtFFFFFttttssHJJBBCBBASSSSSK",
    "KtttttttttsssHHHBBBBBASSSSSK",
    "KstttttttsssHHHHDDBBBASSSDDK",
    ".KsttttssssHHKKKDDDDBASDDDDK",
    "..KssssssHHHK...KKDDDDDDDKK.",
    "...KHHHHHHHK......KKDDDKK...",
    "....KKKKKKK.........KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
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
    const t = frame % 54;
    const beat=t<31?t%16:0;
    const tap=Math.max(0,Math.min(1,(beat-2)/6,(14-beat)/4));
    paint(cobbler);
    paint(boot);
    turn(hammer,19,42,(-.99+.96*tap)*180/Math.PI,0,0,true);
    if(beat===8||beat===9)star(37,40,2,"Y");
    return canvas;
  };
})();
return cobbler_iso;
},
function(){
const icecreamimp_iso = (() => {
  // とろける雪菓の精　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", W: "#fffefd",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", m: "#981859",
    p: "#ff90b5", i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1",
    Z: "#10959a", d: "#64ceff", n: "#bcf4ff", r: "#de4180",
    f: "#49266a"
  };
  const cone = { x: -2, y: 16, rows: [
    "........................KKKKKKKKKKK........................",
    "...................KKKKKdddddddddddKKKKK...................",
    "................KKKddnnnnnnnnnddddddddccKKK................",
    "..............KKdnnnnnnnnnnnnnnnddddddddcccKK..............",
    ".............KdnnnnnnnnnnnnnnnnnnddddddddccccK.............",
    "...........KKnnnnnnnnnnnnnnnnnnnnnddddddddccccKK...........",
    "..........KdnnnnnnnnnnnnnnnnnnnnnnddddddddcccccbK..........",
    ".........KdnnnnnnnnnnnnnnnnnnnnnnndddddddddccccbbK.........",
    "........KdnnnnnnnnnnnnnnnnnnnnnnndddddddddccccccbbK........",
    ".......KddnnnnnnnnnnnnnnnnnnnnnnndddddddddccccccbbaK.......",
    ".......KddnnnnnnnnnnnnnnnnnnnnndddddddddddcccnnnnnddKK.....",
    "......KddnnnnnddnnnnnnnnnnnnnndddddddddddcccnnnnndddccKK...",
    "......KdnnnnnndddnnnnnnnnnnnddddddddddddcccnnnnddddddccbK..",
    ".....KKnnnnnnnnddcnnnnnnnddddddddddddddcccdnnndddddddcccbK.",
    "...KKdddccnnnndddcbddddddddddddddddddnnnnndnnndddddddcccbK.",
    "..KddddddccbndddnnnnndddddddddddddddnnnnnndnncddddddcccbbaK",
    ".KdddddddcccbddnnnnnndddddnnnnndddcnnnnnnndddccddddccccbbaK",
    ".KdddddddcccbdnnnnnnnnddcnnnnnnddddnnnnnnncddcccccccccbbaaK",
    "KcddddddccccbannnnnnndddnnnnnnnndddnnnnnnddccdcccccccbbbaK.",
    "KcdddddccccbbannnnnnddddnnnnnnnddddnnnnnddddccbbbbbbbbaaaK.",
    "KcccccccccbbaannnnndddddnnnnnndddddddddddddccbbabbbbaaaaK..",
    ".KcccccccbbbadddddddddcdnnnnnddddccdddddddcccbbaaaaaaaKK...",
    ".KbbbbbbbbaaacdddddddccdddddddddcccccddcccccbbaafKKKKK.....",
    "..KabbbbaaaagbccddccccccdddddddcccbbccccccbbbafffK.........",
    "...KKaaaaaKgghaccccccbbbccddcccccbbaabbbbbbbafffK..........",
    ".....KKKKK.KKhhhbbbbbbbbbccccccbbbaaaaaaaaafffKK...........",
    ".............KKhhhhaaaaaaabbbbbbbaaaaaaaggffKK.............",
    "...............KKhhhhhhhaaaaaaaaaaagggggggKK...............",
    ".................KifhhhhhhhhhhhhhhhggggffK.................",
    ".................KfifhhhhhhhifhhhggggifffK.................",
    "..................KfifhhhhhhfifhgggggfffK..................",
    "..................KfhifhhhhfhhifggggfffK...................",
    "...................KfhifhhfhhhhifggfgffK...................",
    "....................KfhiffhhhhhgiffgffK....................",
    "....................KfhhffhhhhgggffffK.....................",
    ".....................KffhifhhhggfgiffK.....................",
    "......................KhhhifhggfggffK......................",
    "......................KfhhhifgfggffK.......................",
    ".......................KfhhhifgggffK.......................",
    ".......................KfhhhfifgffK........................",
    "........................KfhfggiffK.........................",
    ".........................KffgggffK.........................",
    ".........................KfffgffK..........................",
    "..........................KfffKK...........................",
    "...........................KKK............................."
  ] };
  const head = { x: 3, y: -1, rows: [
    ".............................................K..",
    "..K.........................................KAK.",
    ".KAK........................................KAK.",
    ".KAAK......................................KAAK.",
    ".KWAK.............KKKKKKKKKKKKK............KWAK.",
    "KAWWAK.........KKKnnnnnnnnnnnddKKK........KWWAAK",
    "KAAWWAK......KKnnnWWWWWnnnnnnnndddKK.....KAWWAAK",
    "KAAWWWAK...KKnWWWWWWWWWWWWWWWnnnddddKK...KWWWAAK",
    "KAAWWWWKK.KnWWWWWWWWWWWWWWWWWWnnnddddcK.KWWWWAAK",
    ".KAWWWWWWKnWWWWWWWWWWWWWWWWWWWWnnnddddcKKWWWWAAK",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWWWnnnnddddccWWWWWAAK",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWWnnnnndddddWWWWWWAK.",
    ".KAAWWWWWWWWWWWWWWWWWWWWWWWWnnnnnndddddWWWWWAAK.",
    "..KAAWWWWWWWWWWWWWWWWWWWWWWnnnnnnnddddWWWWWAAK..",
    "..KAAAAWWWAWWWWWWWWWWWWWWnnnnnnnnnddddAAWWAAAK..",
    "...KAAAAAWAAWWWWWWWWWWWWnnnnnnnnnddddAAAAAAAK...",
    "....KnAAAAAAWWWWWWWWWWWnnnnnnnnnndddKKKAAAAbK...",
    "...KdnnnAAAWWWWWWWWWWnnnnnnnnnnndddKKWWKAcbbaK..",
    "...KdnnnnnAWWWWWWWnnnKKKnnnnnnnddddKKWWKccbbaK..",
    "...KdnnnnnnnnnnnnnnnKKWWKnnnnndddddKKKKKcbbbaK..",
    "...KdnnnnnnndnnnnnnnKKWWKnnnnddddddKZZZKcbbbaK..",
    "...KddnnnnnnnndnnnnnKKKKKnnddddddddcKKKcbbbaaK..",
    "...KdnnnnnnnnnddnnnnKZZZKdddddddddcccccbbbbaaK..",
    "...KnnnnnnnnnndddnnnnKKKdddddddddcccccbbbbaaaK..",
    "..KnnnnnnnnnnndddcnddddddddddddcccccpppppaaaK...",
    "..KnnnnnnnnnnddddcddddddddddddccccccpppppaaaK...",
    "..KdnnnnnnnndddppppppddddddDDDDDDccbbbbbaaaK....",
    "..KdnnnnnndddddppppppddddcDmmrrrmDbbbbbaaaaK....",
    "..KddddddddddddcccdddccccccDrrrrDbbbbaaaaaK.....",
    "...KddddddddddccccccccccccccDDDDbbbbaaaaaK......",
    "....KdddddddcccccccccccccccbbbbbbbaaaaaaK.......",
    ".....KcccccccccccccccccbbbbbbbbbaaaaaaaK........",
    "......KKcccccbbbbbbbbbbbbbbbbbaaaaaaaaK.........",
    "........KKKKKabbbbbbbbbbbbbaaaaaaaaaKK..........",
    ".............KKaaaaaaaaaaaaaaaaaaaKK............",
    "...............KKKaaaaaaaaaaaaaKKK..............",
    "..................KKKKKKKKKKKKK................."
  ] };
  const drip = { x: 37, y: 13, rows: [
    ".....a......",
    "....aba.....",
    "....abba....",
    "...abbba....",
    "..aWWWnna...",
    ".aWWWWnnda..",
    "anWWWWnndca.",
    "anWWWnnndca.",
    "annnnnnddcba",
    "annnnnddcbba",
    "addddddccba.",
    ".adddcccbba.",
    "..acccbbba..",
    "...aaaaaa..."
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
    const lean=Math.max(0,Math.min(1,k/14,(52-k)/16));
    const lick=Math.max(0,Math.min(1,(k-26)/6,(46-k)/9));
    paint(cone);
    turn(head,27,27,.19*lean*180/Math.PI);
    if(k>=12&&k<37){
      const dy=Math.round(Math.min(13,(k-12)*.67));
      paint(drip,1,dy);
    }
    if(lick>0){
      for(let j=0;j<10*lick;j++){
        const y=28+Math.round(5*Math.sin(j*Math.PI/12));
        disc("m",33+j,y,2);
        disc("p",33+j,y-1,1);
      }
    }
    return canvas;
  };
})();
return icecreamimp_iso;
},
function(){
const bison_iso = (() => {
  // 草原のバイソン　42コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", O: "#ca7026", H: "#733828",
    q: "#363047", w: "#dec0a1", h: "#512531", y: "#9b7d71",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128", k: "#63515a",
    x: "#20151e"
  };
  const herd = { x: 3, y: 1, rows: [
    ".......................KKKKKKKKK..............",
    ".....................KKJJJJJJJJJKK............",
    "...................KKJOOOOOOJJJJJJKK..........",
    "..................KJOOOOOOOOOJJJJJJJK.........",
    ".................KOOOOOOOOTTTOJJJJJJJK........",
    "................KOOOOOTTTTOOOOJJJJJJJJK.......",
    "...............KJOOOOTOOOOOOOOJJJJJJJJJK......",
    "..............KJOOOTTOOOOOOOOOOJJJJJJJJHK.....",
    "..............KOOOTOOOOOOOOOOOOJJJJJJJJHK.....",
    ".............KJOOTOOOOOOOOOHHHHHJJJJJJJJHK....",
    ".............KJOOOOOOOOOJJJJJJJHHHHJJJJJHK....",
    "............KJOOOOOOOOHJJJJJJJJJHHHHhJJJHHK...",
    ".........KKKJJOOOOOOOJJJJJJJJJJJJHHHHhJJHHK...",
    ".......KKJOOOJOOOOOOJJJJJJJJJJJJJHHHHHhJHHK...",
    "......KJOOOOJJJOOOOJJJJJJJJJJJJJJJHHHHhhHHDK..",
    ".....KOOOOOOJJJOOOOJJJJJJJJJJJJJJJHHHHHhHHDK..",
    "....KOOOOOOOJJJJOOJJJJJJJJJJJJJJJJHHHHHhhHDK..",
    "...KOOOOOOOOJJJJJOJJJJJJJJJJJJJJJHHHHHHhhHDK..",
    "..KJOOOOOOOOJJJJJHJJJJJJJJHJJJJJJHHHHHHhhhDK..",
    "..KOOOOOOOOOJJJJJJJJJJJJHHHJJJJJJHHHHHHhhhDK..",
    ".KJOOOOOOOOOJJJJJJJJJJHHHHJJJJJJHHHHHHHhhhDK..",
    ".KJOOOOOOOOOJJJJHJJJHHHHHHJJJJJJHHHHHHhhhhDK..",
    "KJJOOOOOOOOOJJJJHJJJHHHHHJJJJJJHHHHHHHhhhhDK..",
    "KJJJOOOOOOOOOJJJHJJHHHHHHJJJJJHHHHHHHhhhhDDK..",
    "KJJJJOOOOOOOOJJJHHHHHHHHJJJJHHHHHHHHHhhhhDDK..",
    "KJJJJJJJJJJJJJJJHHHHHHHHJJJHHHHHHHHHhhhhhDDK..",
    "KJJJJJJJJJJJJJJDHHHHHHHHHHHHHHHHHHHHhhhhDDDK..",
    "KJJJJJJJJJJJJJHDHHHHHHHHHHHHHHHHHHHhhhhhDDDK..",
    "KJJJJJJJJJJJJJJDDHHHHHHHHHHHHHHHHHhhhhhDDDDK..",
    ".KJJJJJJJJJJJJJDDHHHHHHHHHHHHHHHHhhhhhhDDDDK..",
    ".KJJJJJJJJJJJJJJDHHHHHHHHHHHHHHhhhhhhhDDDDDK..",
    "..KJJJJJJJJJJJJJDDHHHHHHHHHHHhhhhhhhhDDDDDDK..",
    "..KHJJJJJJJJJJJJDDHHHhHHHHhhhhhhhhhhDDDDDDDK..",
    "...KHHJJJJJJJJJJDDHHHhhhhhhhhhhhhhhDDDDDDDDK..",
    "....KHHHHHHHHHHHHDHHhhhhhhhhhhhhhDDDDDDDDDDK..",
    ".....KHHHHHHHHHHHDDHDhhhhhhhhhhDDDDDDDDDDDDK..",
    "......KDDHHHHHHDDDDHDDDhhhhhhDDDDDDDDDDDDDDK..",
    ".......KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    ".........KKBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".........KKDBBBBBqDDDDDDDDDDDDDDDDDDDDDDDDDqKK",
    ".........KKDDDDDDqDDqqKDDDDDDDKKKDDDDDDqDDDqKK",
    "..........KKDDDDDDqqqKKKDDDDDK.KKDDDDDDqDDqqKK",
    "...........KKKqqqqqKKK..KKDKK...KKDDDDDDqqqKK.",
    "............KKKKKKKKK.....K......KKKqqqqqKKK..",
    "..............KKKKK...............KKKKKKKKK...",
    "....................................KKKKK....."
  ] };
  const front = { x: 4, y: 27, rows: [
    ".....KKK..........................",
    "...KKHHHKK........................",
    "..KDJJJHHDK.......................",
    "..KJJJJJHHK..............KKK......",
    ".KDJJJJJHHDK...........KKHHHKK....",
    ".KDJJJJJHHDK..........KDJJJHHDK...",
    ".KJJJJJJHHDK..........KJJJJJHHK...",
    "KDJJJJJJHHDK.........KDJJJJJHHDK..",
    "KDJJJJJHHDDK.........KDJJJJJHHDK..",
    "KDJJJJJHHDK..........KJJJJJJHHDK..",
    "KDJJJJJJHHK.........KDJJJJJJHHDK..",
    "KDJJJJJJHHDK........KDJJJJJHHDDK..",
    "KDDJJJJJHHDK........KDJJJJJHHDK...",
    ".KDJJJJJHHDK........KDJJJJJJHHK...",
    ".KDJJBBBBDDK........KDJJJJJJHHDK..",
    ".KDBBBBBqBDDK.......KDDJJJJJHHDK..",
    ".KBBBBBBqBDDqK.......KDJJJJJHHDK..",
    ".KDBBBBBqDDDqK.......KDJJBBBBDDK..",
    ".KDDDDDDqDDqqK.......KDBBBBBqBDDK.",
    "..KDDDDDDqqqK........KBBBBBBqBDDqK",
    "...KKqqqqqKK.........KDBBBBBqDDDqK",
    ".....KKKKK...........KDDDDDDqDDqqK",
    "......................KDDDDDDqqqK.",
    ".......................KKqqqqqKK..",
    ".........................KKKKK...."
  ] };
  const tail = { x: 1, y: 21, rows: [
    ".....KKK.",
    "....KDHDK",
    "...KDHDDK",
    "...KDHDDK",
    "..KDHDDK.",
    "..KDHDDK.",
    "..KDHDK..",
    ".KKDHDK..",
    "KDDDDDK..",
    "KDDDDDK..",
    "KDkDDDK..",
    "KDkDDDK..",
    "KDkDDDK..",
    "KDDDDDK..",
    ".KDDDDK..",
    "..KDKK...",
    "...K....."
  ] };
  const head = { x: 16, y: 1, rows: [
    "...K......................................",
    "..KqK..........................K..........",
    ".KqAqK........................KSK.........",
    ".KqAAqK.......................KSSK........",
    ".KqAAqK.......................KSSK........",
    ".KqAIAqK......................KISSK.......",
    ".KqAIIqK.....................KSIISK.......",
    "KqAAIIIqK....................KSIWSSK......",
    "KqAAIIIqqKKKK................KSIWISK......",
    "KqAAAIWIIqqqqKKK.....KKKKK..KKSWIISSK.....",
    "KqAAAIIWIIIIAqqqKKKKKHHHHHKKSIIWIISSK.....",
    ".KqAAIIIWWIIIIIAqqHHHHHHHHHHHIWIISSK......",
    ".KqAAIIIIIWWWWIIIAqqHHDDDHHHHHHIISSK......",
    "..KqAAIIIIIIIIWWWWAAqDDHHHDDDHHHDSK.......",
    "..KqAAAIIIIIIIIIIIAAqHHHHHHHDDDHHDK.......",
    "...KqAAAIIIIIIIIIIAAqHHHHHHHHDDDHDDK......",
    "....KqAAAIIIIIIIAAAqHHHHHHHHHHDDDHDDK.....",
    ".....KqqAAIIAAAAAAAqHHHHHHHHHHHHDDDDK.....",
    "......KKqAAAAAAAAqqHHHHDHHHHHHDHHDDDDK....",
    "........KqqAAqqqqDDHHHHDDHHHHDDDDDDDDK....",
    ".......KHHHqqHHJJDDHHHDDDDHHHDDDDDDDDqK...",
    "......KJHHHHHHJJJDDDHDDDDDDHDDHHHDDDDqK...",
    "......KJHHHHHHJJJDDDDDDDHDDDDDHHHxxDDqK...",
    "......KJJHHHJJJJDDDDDDDDHHDDDHHHxxWxDqqK..",
    ".......KJJJJJJJDDHHDDxxxHHHDHHHHxxxxDqqK..",
    ".......KHJJJJDDDHHHHxxWWxHHHHHHHxTTxDqqK..",
    ".......KHHDDDDDHHHHHxxWWxHHHHHHDDxxDqqqK..",
    ".......KHHHHHHHHHHHHxxxxxHHHwwwyyDDDqqqK..",
    "........KHHHHHHHHHHHxOOOwwwwwwwwwyyykqK...",
    "........KHHHHHHHHHHHHxxwwwwwwwwwwwyyDkKK..",
    "........KDHqHHHHHHHHHywwwwDDDwwwwwyDDDkDK.",
    ".........KDqqqHHHHHHHwwwwwDDDwwwwyyDDDkkK.",
    ".........KDqqqqHHHHHywwwwDDDDDwwyyyDDDkkDK",
    "..........KDqqqqHHHHyywwwwDDDwyyyyyyDkkDDK",
    "..........KDqqqqqqDDyyyyyyDDDyyyyyykkkkDDK",
    "...........KqqqqqqqqqyyyyyyyyyyyykkkkkDDK.",
    "...........KqqqqqqqqqkkyyyyyyykkkkkkDDDDK.",
    "............KqqqqqqqqqqkkkkkDDDDDDDDDDKK..",
    "............KqqqqqqqqqqqDDkkkDDDDDDDDK....",
    "............KqqqKKqqqqqqqqqqDDDDDKKKK.....",
    ".............KKK..KqqqqqqqKqqqqKK.........",
    "...................KqqqqKK.KKKK...........",
    "...................KqqqK..................",
    "....................KqK...................",
    ".....................K...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 16, 1, 1);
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
    const k=(t+20)%42;
    const rush=Math.max(0,Math.min(1,(k-14)/6,(39-k)/14));
    const x=Math.round(5*rush);
    const lower=Math.max(0,Math.min(1,(k-7)/8,(32-k)/9));
    const y=Math.round(1.5*lower*Math.sin(1.2*k));
    turn(tail,7,23,1.7*lower*180/Math.PI,x+3,y,true);
    paint(herd,x,y);
    turn(front,21,34,.24*lower*Math.sin(k)*180/Math.PI,x,0,true);
    turn(head,36,24,(.39*lower+.08*Math.sin(k*.6))*180/Math.PI,x-1,y,true);
    return canvas;
  };
})();
return bison_iso;
},
function(){
const winchbelt_iso = (() => {
  // 巻き上げ式ベルト　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    T: "#ea9647", I: "#ffdf9e", J: "#aa5128"
  };
  const strap = { x: 0, y: -1, rows: [
    ".........................................KKK...............",
    "........................................KOOOK..............",
    ".......................................KGYGOOK.............",
    "...........................KKKKKKKKKKKKHGYGOOHK............",
    ".......................KKKKOOOOOOOOOOOOHGYGOOHKKKK.........",
    "...................KKKKOOOOOOOOOOOOOOOOHGGYGOOOOOOKK.......",
    "................KKKOOOOOOOOOOOOOOOOOOOOHGGYGOOHOOOOOKK.....",
    "..............KKOOOOOOOOOOOOOODDDDDDDDDHHGYGOOHOOOOOOOK....",
    "............KKOOOOOOOOOOODDDDDDDDDDDDDDDHGYGOOHDOOOOOOOK...",
    "..........KKOOOOOOOOODDDDDDDDDDDDDDDDDDDHGYGOOHDDDOOOOOOK..",
    "........KKOOOOOOOODDDDDDDDDDDDDDDDDDDDDDHGGYGOODDDDDOOOOOK.",
    ".......KOOOOOOOODDDDDDDDDDDDDDDDqqqqqqqqHGGYGOOHDDDDDOOOOOK",
    "......KOOOOOODDDDDDDDDDDDDqqqqqqqqqqqqqqHHGYGOOHqqDDDDOOOOK",
    ".....KOOOOOODDDDDDDDDDqqqqqqqqqqqqqqqqqqqHGGGOOHqqqqDDOOOOK",
    "....KOOOOODDDDDDDDqqqqqqqqqqqqqqqqqqqqqqqHGGGOOHqqqqqDOOOOK",
    "...KOOOOODDDDDDDqqqqqqqqqqqqqqqqqqqqqqqqqHHOOOHHqqqqqqOOOOK",
    "..KOOOOODDDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqHHHHHqqqqqqqOOOOK",
    ".KOOOOODDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqHHHqqqqqqqqOOOOK",
    ".KOOOODDDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOHK",
    "KOOOODDDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOHK",
    "KOOOODDqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOHHK",
    "KOOOODqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOHHHK",
    "KOOOODqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOOHHHHK",
    "KOOOOqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOOHHHHHK",
    "KOOOOqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOOOHHHHHHK",
    "KOTOOqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOOOOOHHHHHHHK",
    "KJOTOOqqOqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqOOOOOOOOHHHHHHHHHK",
    "KJJOTTGYGOHqqqqqqqqqqqqqqqqqqqqqqqqqqDOOOOOOOOOHHHHHHHHHHHK",
    "KJJJOOGYGOOqqqqqqqqqqqqqqqqqqqqqqDOOOOOOOOOOOHHHHHHHHHHHHHK",
    "KJJJJOGYGOOTOqqqqqqqqqqqqqqDDOOOOOOOOOOOOOOHHHHHHHHHHHHHHHK",
    "KJJJJJGYGOOOTTTTTOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHK",
    "KJJJJJGYGOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHK",
    "KJJJJJGYGOOHHOOOOOOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHHK",
    "KJJJJJGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KJJJJJGGYGOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KJJJJJGGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK..",
    "KOJJJJHGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK...",
    "KJOOJJHGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK....",
    "KJJJOOJGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.....",
    "KJJJJJOGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK......",
    "KJJJJJJGYGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHK.......",
    ".KJJJJJGYGOOOOOOOOOOOOOOHHHHHHHHHHHHHHHHHHHHHHHHHKK........",
    "..KJJJJGGGOOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..........",
    "...KJJJGGGOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK............",
    "....KJJHHOHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKK..............",
    ".....KKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK................",
    ".......KKJJHHHHHHHHHHHHHHHHHHHHHHHHHKKKK...................",
    ".........KKKKHHHHHHHHHHHHHHHHHHHKKKK.......................",
    ".............KKKKKKKKKKKKKKKKKKK..........................."
  ] };
  const holes = { x: 24, y: 17, rows: [
    "..............................KK........",
    "............................KKHHKK......",
    ".........................KKKHHJJHHKK....",
    ".......................KKHHHJJJJJJHHKK..",
    "....................KKKHHJJJJTTTJJJJHHK.",
    "..................KKHHHJJJJTTJJJTTTJJHK.",
    "...............KKKHHHJJJJTTJJJJJJJJJJHK.",
    ".............KKHHHJJJJTTTJJJJJJJJJJJJHK.",
    "..........KKKHHHJJJJTTJJJJJJJJJJJJJJJHK.",
    "........KKHHHJJJJTTTJJJJJJJJJJJJJJJJJHK.",
    ".....KKKHHHJJJJTTJJJJJJJJJJJJJJJJJJJJJHK",
    "...KKHHHHJJJJTTJJJJJJJJJJJJJJJKKKJJJJJHK",
    ".KKHHHJJJJTTTJJJJJJJJJJJJJJJJOKKKOJJJJHK",
    "KHHHJJJJTTJJJJJJJJJJJJJJJJJJJKKKKKJJJJHK",
    "KHJJJJTTJJJJJJJJJJJJJKKKJJJJJOKKKOJJJJHK",
    "KHJJJJJJJJJJJJJJJJJJOKKKOJJJJOKKKOJJJHHK",
    "KHJJJJJJJJJJJJJJJJJJKKKKKJJJJOOOOOJJHHK.",
    ".KHJJJJJJJJJKKKJJJJJOKKKOJJJJJOOOJJJHK..",
    ".KHJJJJJJJJOKKKOJJJJOKKKOJJJJJOOJJJHHK..",
    ".KHJJJJJJJJKKKKKJJJJOOOOOJJOOOJJJJHHK...",
    ".KHJJJJJJJJOKKKOJJJJJOOOJOOJJJJJHHHK....",
    ".KHJJJJJJJJOKKKOJJJJJJOOOJJJJJHHHHK.....",
    ".KHHJJJJJJJOOOOOJJJOOOJJJJJHHHHHKK......",
    "..KHJJJJJJJJOOOJOOOJJJJJJHHHHHKK........",
    "..KHJJJJJJJJJOOOJJJJJJHHHHHKKK..........",
    "..KHJJJJJJJOOJJJJJJJHHHHKKK.............",
    "..KHJJJJOOOJJJJJJHHHHHKK................",
    "..KHJJOOJJJJJJHHHHHKKK..................",
    "..KHHJJJJJJJHHHHKKK.....................",
    "...KHJJJJHHHHHKK........................",
    "...KHJJHHHHKKK..........................",
    "...KHHHHKKK.............................",
    "...KHHKK................................",
    "....KK.................................."
  ] };
  const wheel = { x: 9, y: 16, rows: [
    "............KKKKKKKKK..............",
    "..........KKCCCCCCCAAKK............",
    "........KKCCCWWWCCCCCAAKK..........",
    ".......KCCWWWWWWCCCCCCAASK.........",
    "......KCWWWWWDDDDDDDCCCAASK........",
    ".....KCWWWDDDDDDDDDDDDDAAASK.......",
    "....KCWWWDDDDCCCCCCCDDDDAASSK......",
    "...KCWWWDDDCWWWWWCCCCADDDAASBK.....",
    "...KWWWDDDWWWWWWWWCCCCADDDASSDK....",
    "..KCCWDDDWWWWWWSSSCCCCAADDDSSBDK...",
    "..KCWWDDCWWWWSSSSSSBCCAASDDSSBDDK..",
    ".KCCWDDDWWWSSSSSSSSSBBAAADDDSBBDK..",
    ".KCCCDDCWWWSSSSSSSSSBBAAASDDSBBDDK.",
    "KDCCDDDCWWSSSSSSSSSSBBBAASDDDBBDDK.",
    "KDCCDDCCWWSSSSSSSSSSBBBAASBDDBBDDK.",
    "KACCDDCCWSSSSSSSSSSBBBBDASBDDBBDDDK",
    "KACCDDCCCSSSSSSSSSSBBBBDSSBDDBBDDDK",
    "KACCDDCCCBSSSSSSSSBBBBDDSSBDDBBDDDK",
    "KAACDDCCCBSSSSSSSBBBBBDDSSBDDBDDDDK",
    "KAACDDACCBBSSSSBBBBBBDDDSBBDDBDDDDK",
    "KDAADDAACCBBBBBBBBBBDDDSSBBDDBDDDDK",
    "KDAADDDAACBBBBBBBBBDDDDSBBDDDDDDDDK",
    "KDSAADDAAAABBBBBBBDDDDSBBBDDBDDDDDK",
    "KDSAADDDAAADDDBDDDDDDDBBBDDDDDDDDDK",
    ".KDSAADDSSAAADDDDDDDSBBBBDDDDDDDDDK",
    ".KDSSSDDDSSSSSSDDDSSBBBBDDDDDDDDDDK",
    ".KDDSSSDDDSSSSSSSSBBBBBDDDDDDDDDDK.",
    "..KDBSSSDDDBBBBBBBBBBBDDDDDDDDDDDK.",
    "..KDDBSSSDDDDBBBBBBBDDDDDDDDDDDDK..",
    "...KDDBBBSDDDDDDDDDDDDDDDDDDDDDDK..",
    "....KDDBBBBBBDDDDDDDDDDDDDDDDDDK...",
    ".....KDDDBBBBBBBBDDDDDDDDDDDDDK....",
    "......KDDDDDDDDDDDDDDDDDDDDDDK.....",
    ".......KDDDDDDDDDDDDDDDDDDDDK......",
    "........KDDDDDDDDDDDDDDDDDDK.......",
    ".........KKDDDDDDDDDDDDDDKK........",
    "...........KKKDDDDDDDDKKK..........",
    "..............KKKKKKKK............."
  ] };
  const lever = { x: 12, y: 9, rows: [
    ".....KKKKKKK........",
    "....KPPPPPRRK.......",
    "...KPPPPPPPRRK......",
    "..KPPPPPPPPRREK.....",
    ".KPPPPPPPPPPREEK....",
    ".KPPPPPPPPRRREEK....",
    "KRPPPPPPPRRRREEMK...",
    "KRRPPPPPRRRREEEMK...",
    "KRRRRRRRRRRREEMMK...",
    ".KRRRRRRRREEEEMK....",
    ".KERRRRRREEEEMMK....",
    "..KEEEEEEEEMMMMK....",
    "...KEEEEEMMMMEMK....",
    "....KMMMMMMMEEMK....",
    ".....KKKMPPPEEMK....",
    ".......KMRPPPEEK....",
    ".......KMRPPPEEMK...",
    ".......KMMPPPEEMK...",
    "........KMPPPEEMK...",
    "........KMPACCASK...",
    "........KMCCCCAASK..",
    "........KCCCCCAASBK.",
    "........KCCCCCAASSK.",
    "........KCCCCAAASBK.",
    ".......KSAAAAAASSBDK",
    "........KAAAAASSBBK.",
    "........KSAASSSSBDK.",
    "........KBSSSSBBDDK.",
    ".........KBBBBBDDK..",
    "..........KDDDDDK...",
    "...........KKKKK...."
  ] };
  const clasp = { x: 37, y: 17, rows: [
    "...KKK.....",
    "..KYOOK....",
    ".KYYYOOK...",
    "KHYYYOOHK..",
    "KHYIYOOHK..",
    "KHYIYOOHK..",
    "KHYIYOOHK..",
    "KHGIYYOOK..",
    "KHGIYYOOHK.",
    "KHHIYYOOHK.",
    ".KHYIYOOHK.",
    ".KHYIYOOHK.",
    ".KHYIYOOHK.",
    ".KHYIYOOHK.",
    ".KHYIYOOHK.",
    ".KHYIYOOHK.",
    ".KHGIYYOOK.",
    ".KHGYYYOOHK",
    ".KHHYYYOOHK",
    "..KHYYYOOHK",
    "..KHYYYOOHK",
    "..KHGYGOOHK",
    "..KHGGGOOHK",
    "..KHHOOOHHK",
    "...KHHHHHK.",
    "....KHHHK..",
    ".....KKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 14, 1, 1);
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
    const t = frame % 54;
    const k=(t+14)%54;
    const swing=Math.max(0,Math.min(1,(k-6)/11,(47-k)/8));
    const pull=Math.max(0,Math.min(1,(k-13)/11,(47-k)/8));
    paint(strap);
    paint(holes,-Math.round(11*pull),Math.round(3*pull));
    paint(wheel);
    for(let j=0;j<5;j++){
      const a=2*Math.PI*j/5+pull*2;
      disc("W",Math.round(25+11*Math.cos(a)),Math.round(33+12*Math.sin(a)),1);
    }
    turn(lever,25,33,-1.06*swing*180/Math.PI,0,0,true);
    const closed=Math.max(0,Math.min(1,(k-21)/6,(46-k)/6));
    turn(clasp,41,21,-.9*(1-closed)*180/Math.PI,0,0,true);
    if(k>25&&k<31)star(40,29,2,"W");
    return canvas;
  };
})();
return winchbelt_iso;
},
function(){
const spaghetti_iso = (() => {
  // ナポリタン　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", o: "#ff6b22", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", T: "#ea9647",
    I: "#ffdf9e", J: "#aa5128"
  };
  const plate = { x: -1, y: 22, rows: [
    ".........................KKKKK...................................",
    ".......................KKRRRREKKKKKK.............................",
    "......................KRRRPPPPPROOOOKKKKKK.......................",
    "....................KKKRPPRRRRRRRooOOOOOOOKKK....................",
    "................KKKKooERRRRRRRIIRRoooooJOOOOOKKKK................",
    ".............KKKWoooooEERRRRRRRRRREooooooJoJOOOJWKKK.............",
    "..........KKKWWOooooJoMEERIRRRRRRRETTTTTTooooJOOJJWWKK...........",
    ".........KUUUUUUUUJooTTMEEEERRRREEMJJJJJJTTTToJJOJJWWWKK.........",
    "........KUULLLLLLLUUTJoMMEEEEEEEEMoJoJTTJJJJJTooJJJJWWWWK........",
    "......KKUULLLNNNLLLLUUTTMMMEEEEMMMooooooooooRRRRREJJJWWWWKK......",
    ".....KWWULLNNoTJoNNLLLUJJJMMMMMMooTTTTTTTTTRRRPPPPPEJJWWWWWK.....",
    "....KWWWULNoTTJJTJJNNLLUJoooJooTTTJJJJJJJJJRPPRRRRRREJHWWWWWK....",
    "...KWWWWUUNTJJJJTJoJTNLUUTTJoTTJJJJJTJJJToJERRRRRRIIREHHWWWWWK...",
    "..KWWWWWVULNJoJJTJTJTNLLUoJoTJJJoooJTJoJJTJEERRRRRRRRRHHWWWWWWK..",
    "..KWWWWWJVUNJJoJToJJToNLUTJTTJJTTTJoTJTTJooEEEIRRRRRRRHHAWWWWWK..",
    ".KWWWWWAJTVUNNTJJoJJJTNUUJJTJJooooJTJJoooTTMEEEERRRRREHHHAWWWWWK.",
    ".KWWWWAAJTJVVUNNoTJTNNUUVJJToJTTTJoTJTTTTJJJUEEEEEEEEEHHHAAWWWWK.",
    "KWWWWWAAJJTJVVVUUNNNUUUVVJJJTooJooTJJJJJUUUUUUUUEEEEEMJHHAAWWWWWK",
    "KWWWWWACJJJJJTTVVVVVVVVERRRRJTToooJJooUULLLLLLLLUMMMMJJHCCAWWWWWK",
    "KWWWWWACJTJJJTJJoooooRPPPPPRRRJTTToooULLLNNNNNLLUUJJTJJHCCAWWWWWK",
    "KWWWWWACJTJJJTJJTTTTPPRRRRRRRRJJJJTUULLNNTTTTJNLLUooTJJHCCAWWWWWK",
    "KWWWWWACJToJJToJJJJRRRRRRRIIRREJJJJULLNTJJJJJJJNUUTTJJJWCCAWWWWWK",
    "KAWWWWACJJToJJToJJJRRRRRRRRRREMJooULLNTJJTJoooNLUVJJJTJWCCAWWWWBK",
    "KAWWWWWACJJTJJJTooERRRIRRRRREEMooUULNTJJoooTTTNUVJJJTJJWCAWWWWWBK",
    "KAAWWWWWCCJJTJJJTTMEERRRREEEEMTTJULLNJJTTTTJJNUUVJJTJJWCCWWWWWBBK",
    "KSAWWWWWWCWJJJTJJJTEEEEEEEEEMMoooUUNJJJJJJJJNUVVJTJJJWWCWWWWWWBBK",
    "KSAAWWWWWWCWWJJTJJJMMEEEEEMMMTTTTVULNTTJJJNNUVVTJJJWWWCWWWWWWBBBK",
    ".KSAAWWWWWWCWWJJJJJJMMMMMMMJJJJJJVVUUNNNNNUVVJJJJWWWWCWWWWWWBBBK.",
    ".KSAAAWWWWWWACWWWWWJJJJTTTTTTTTTTTVVVVUVVVVJJJWWWWWCAWWWWWWBBBBK.",
    "..KSAAWWWWWWWWAWWWWWWWJJJJJJJJJJJJJJVVVVHHWWWWWWWWAWWWWWWSSBBBK..",
    "..KSSAWWWWWWWWWWWCWWWWWWWWWWWHHHHHHHWWWWWWWWWWWCWWWWWWWWSSSBBBK..",
    "...KSSWWWWWWWWWWWWWWAWWWWWWWWWWWWWWWWWWWWWWWAWWWWWWWWWSSSSSBBK...",
    "....KSAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWSSSSSBBBK....",
    ".....KAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAASSSSBBBK.....",
    "......KKAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAASSBBBKK......",
    "........KAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAABBBBK........",
    ".........KKAAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAASSSBBKK.........",
    "...........KKAAAAAAAWWWWWWWWWWWWWWWWWWWWWWAAASSSSSSSKK...........",
    ".............KKKAAAAAAAAAAWWWWWWWWWWWWWAASSSSSSSSKKK.............",
    "................KKKKAAAAAAAAAAAAAAAAAAAAASSSSKKKK................",
    "....................KKKKKKAAAAAAAAAAAAAKKKKKK....................",
    "..........................KKKKKKKKKKKKK.........................."
  ] };
  const fork = { x: 22, y: 11, rows: [
    ".......................D...",
    ".....................DDBDD.",
    "....................DACABDD",
    "...................DACAABBD",
    "..................DACAAABDD",
    "..................DACAABDDD",
    ".................DACAABBDDD",
    "................DACAAABDDD.",
    "...............DACAAABDDD..",
    "..............DACAAABDDDD..",
    ".............DACAAABDDDD...",
    ".............DACAABDDDD....",
    ".......DD...DACAABBDDD.....",
    "......DBBDDDACAAABDDD......",
    ".....DBSCBBACAAABDDD.......",
    ".....DSCSCCCBAABDDDD.......",
    "....DSCSBBBBSCBBDDD........",
    "....DSCSBBBSCSCCCBDD.......",
    "...DSCSDDBSCSBBBBSCBD......",
    "..DSCSD..DSCSBBBSCSD.......",
    ".DSCSD..DSCSDDBSCSBD.......",
    ".DSCSD.DSCSD..DSCSD........",
    "DSCSD.DSCSD..DSCSD.........",
    ".DSD..DSCSD.DSCSD..........",
    "..D..DSCSD.DSCSD...........",
    "......DSD..DSCSD...........",
    ".......D..DSCSD............",
    "...........DSD.............",
    "............D.............."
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k=(t+33)%60;
    const lift=Math.min(1,Math.max(0,(k-13)/14),(60-k)/12);
    const x=Math.round(5*lift),y=4-Math.round(14*lift);
    paint(plate);
    turn(fork,33,29,.16*Math.sin(k*Math.PI/5)*180/Math.PI,x,y,true);
    const turns=Math.min(5,Math.floor(k/3));
    const slack=Math.max(0,Math.min(1,(k-31)/13));
    if(turns){
      const h=37-y-(29-turns);
      for(let j=0;j<=h;j++){
        const u=Math.round(28+x+(2+slack*2)*Math.sin((j+k)*.47));
        const v=29-turns+j+y;
        disc("J",u,v,2);
        disc("G",u,v,1);
      }
    }
    for(let i=0;i<turns;i++){
      const v=35-i*2+y+(i===0?Math.round(6*slack):0);
      const u=25+i+x+Math.round(Math.sin((i+k)*.52));
      line("J",u,v,u+11,v+2);
      line("o",u+1,v-1,u+11,v+1);
      line("T",u+2,v-2,u+10,v);
      line("I",u+3,v-2,u+6,v-1);
    }
    return canvas;
  };
})();
return spaghetti_iso;
},
function(){
const dumptruck_iso = (() => {
  // 採石場のダンプカー　66コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", q: "#363047", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };
  const truck = { x: 6, y: 5, rows: [
    "....................................KK.............",
    "..................................KKKKKK...........",
    "................................KKKKAAKKKK.........",
    "..............................KKKKAAAAAAKKKK.......",
    "............................KKKKAAAAAAAAAAKKKK.....",
    "..........................KKKKAAAAAAAAAAAAAAKKKK...",
    ".........................KKKAAAAAAAAAAAAAAAAAAKKK..",
    "........................KKCAAAAAAAAAAAAAAAAAAACCKK.",
    "........................KKBCCAAAAAAAAAAAAAAACCSSKK.",
    "........................KKDBBCCAAAAAAAAAAACCSSDDKK.",
    "........................KKDDDBBCCAAAAAAACCSSDDDDKK.",
    ".........................KKDDDDBBCCAAACCSSDDDDKKK..",
    "..........................KKKDDDDBBCCCSSDDDDKKaaK..",
    "...........................KbKKDDDDBASDDDDKKnnaaK..",
    "..........................KabnnKKDDDDDDDKKnndndaK..",
    "..........................KabnnnnKKDDDKKnnddnddaK..",
    "..........................KabnnnnnnKKKadddddnddaK..",
    "..........................KbdnnnnndddbaddddndddaaK.",
    "..........................KbdnnnnddddbaddddndddaaK.",
    "..........................KbdnnddddddbadddnddddaaK.",
    "...............KKK........KbdndddddddbadddndddddaK.",
    ".............KKDDDKKK.....KbdddddddddbaddnddddddaK.",
    "...........KKDDDDDDDDKKK..KbdddddddddbadddddddddcK.",
    "........KKKDDDDDDDDDDDDDKKKbccdddddddbadddddddcccaK",
    "......KKDDDDDDDDDDDDDDDDDDabccccdddddbadddddcccccaK",
    "....KKDDDDDDDDDDDDDDDDDDDDabcccccccddbaddccccccccaK",
    "...KBBDDDDDDDDDDDDDDDDDDDDacCccccccccccccccccccccaK",
    "...KBKKKKKKKDDDDDDDDDDDDDDaccCCccccccccccccccccHHcK",
    "...KKBBBBBDDKDDDDDDDDDDDDDaccccCCccccccccccccHHHHcK",
    "..KKBBBBBBDDDKDDDDDDDDDDDDbccccccccccccccccHHHYYHcK",
    ".KKBBBBBBBBDDqKBBDDDDDDDDDbccccccccccccccHHHYYHHHcK",
    ".KKBBBCAABBDDqKBBBBBDDDDDDcccccccccccccHHHYYHHHHHcK",
    "KKBBBCCCAADDDqqKBKKKKKKKDDcccccccccccccHYYHHHHHccaK",
    "KKBBCCBBBASDDqqKKBBBBBDDKacccccccccccccHHHHHHccaaaK",
    "KKBBCBBBBDSDDqqKBBBBBBDDDKbbcccccccccccHHHHccaaaaaK",
    "KKDBABBBBDBDqqKBBBBBBBBDDqKabbbccccccccHHccaaaaaaaK",
    "KKDDADBBDDBDqqKBBBCAABBDDqKaaaaKKKKKKKcccaaaaaaaaaK",
    "KKDDSSDDDBDqqKBBBCCCAADDDqqKaaKBBBBBDDKaaaaaaaaaaaK",
    "KKqDDBBBBDqqqKBBCCBBBASDDqqKaKBBBBBBDDDKaaaaaaaaDK.",
    ".KKqDDDDDqqqKKBBCBBBBDSDDqqKKBBBBBBBBDDqKaaaaaDDDK.",
    ".KKqqqqqqqqKKKDBABBBBDBDqqKKKBBBCAABBDDqKaaaDDDDK..",
    "..KKKqqqqKKKKKDDADBBDDBDqqKKBBBCCCAADDDqqKDDDDKK...",
    "...KKKKKKKKKKKDDSSDDDBDqqqKKBBCCBBBASDDqqKDDKK.....",
    "....KKKKKKKKKKqDDBBBBDqqqKKKBBCBBBBDSDDqqKKK.......",
    ".....KKKKKKK.KKqDDDDDqqqKKKKDBABBBBDBDqqKKK........",
    ".............KKqqqqqqqqKKKKKDDADBBDDBDqqKKK........",
    "..............KKKqqqqKKKKKKKDDSSDDDBDqqqKKK........",
    "...............KKKKKKKKKKKKKqDDBBBBDqqqKKKK........",
    "................KKKKKKKKK..KKqDDDDDqqqKKKK.........",
    ".................KKKKKKK...KKqqqqqqqqKKKKK.........",
    "............................KKKqqqqKKKKKK..........",
    ".............................KKKKKKKKKKK...........",
    "..............................KKKKKKKKK............",
    "...............................KKKKKKK............."
  ] };
  const bed = { x: 3, y: 14, rows: [
    "..KKKK.................................",
    ".KGYYGKKK..............................",
    "KHGGGYYYGKK............................",
    "KHGGGGGGYYGKKK.........................",
    "KHHHGGGGGGYYYGKKK......................",
    ".KHHHHHGGGGGGYYYGKKK...................",
    "..KHHHHHHGGGGGGGYYYGKKK...........KKK..",
    "..KHOGGHHHHHGGGGGGGYYYGKK........KGGGK.",
    "...KOOGGGHHHHHHGGGGGGGYYGKKK....KGYGGHK",
    "...KHOGGGOOOHHHHHHGGGGGGYYYGKKKKGYGGGHK",
    "...KHOGGGYOOGGGHHHHHHGGGGGGYYYGGYGGGHHK",
    "...KHOOGGYOOGGGGOOHHHHHGGGGGGGYYGGGHHK.",
    "....KOOGGYOOOGGGYOOGGHHHHHGGGGGGGGHHK..",
    "....KHOGGYOOOGGGYOOGGGGHHHHHHGGGGHHK...",
    "....KHOYYGOOOGGGYOOOGGGOOOHHHHHHHHK....",
    "....KHYYYYGOOGGGYOOOGGGYOOGGGHHHHK.....",
    "....KYYYYGGOOGGGYOOOGGGYOOGGGGOHHK.....",
    "....KGYYGGOHOGGGYOOOGGGYOOOGGGOHHK.....",
    "....KGGGGOOHOOGGGOOOGGGYOOOGGGOHHK.....",
    ".....KOOOOHHHOOOOOOOGGGYOOOGGGOOHK.....",
    "......KHHHKKHHHHOOOOOGGYOOOGGGOOHK.....",
    ".......KKK..KKKHHHHOOOOOOOOGGGOOHK.....",
    "...............KKKHHHHHOOOOOGGOOHK.....",
    "..................KKKKHHHOOOOOOOHHK....",
    "......................KKKHHHHHOOHHK....",
    ".........................KKKHHHHHHK....",
    "............................KKKKHHK....",
    "................................KK....."
  ] };
  const stoneA = { x: 8, y: 7, rows: [
    "........KKKK.....",
    "...KKKKKBBBBK....",
    "..KBBBBCCCCCBK...",
    "..KBBBCCCCCSSK...",
    ".KBBBCCCCCCSSSK..",
    ".KBBCCCCCCSSSSBK.",
    ".KBCCCCCCCSSSSSK.",
    "KBBSSSCCCSSSSSBBK",
    "KBSSSSSSSSSSSSBBK",
    "KBBSSSSSSSSSSBBBK",
    ".KBSSSSSSSSSBBBBK",
    ".KBBSSSSSSSSBBBBK",
    "..KBSSSSSSSBBBBK.",
    "..KBBBBBBBBBBBBK.",
    "...KBBBBBBBBBBBK.",
    "...KBBBBBBBBBBBK.",
    "....KKKKKKKKKKK.."
  ] };
  const stoneB = { x: 19, y: 7, rows: [
    "......KK...........",
    ".....KDDKKKK.......",
    "....KDDAADDDKK.....",
    "....KDAAAAADDDK....",
    "...KDDAAAAAAADDK...",
    "..KDDAAAAAAAASDK...",
    ".KDDAAAAAAAAASDDK..",
    ".KDSAAAAAAAAASSDK..",
    "KDDAAAAAAAAAASSDDK.",
    "KDSSAAAAAAASSSSSDK.",
    ".KSSSSAAASSSSSSDDDK",
    ".KDSSSSSSSSSSSDDDK.",
    "..KSSSSSSSSSSDDDDK.",
    "..KDSSSSSSSSDDDDK..",
    "..KDSSSSSSSDDDDDK..",
    "...KDDDSSSDDDDDK...",
    "...KDDDDDDDDDDDK...",
    "....KKKKKDDDDDK....",
    ".........KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 10, 1, 1);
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
    const t = frame % 66;
    const k=(t+12)%66;
    const lift=Math.max(0,Math.min(1,(k-11)/20,(60-k)/14));
    const angle=-.83*lift*180/Math.PI;
    paint(truck);
    for(let i=0;i<2;i++){
      const stone=i?stoneB:stoneA;
      const age=k-19-i*9;
      if(age<0)turn(stone,11,31,angle,0,0,true);
      else if(k<57){
        const x=16+i*12,y=15;
        const ox=i?13:7,fall=Math.min(1,age/8);
        const land=i?11:2;
        const dx=Math.round(-ox*(1-fall)+(land-x)*fall);
        const drop=Math.min(i?20:29,Math.round(age*age*.14));
        turn(stone,x,y,-Math.min(17,age)*.18*180/Math.PI,dx,drop,true);
      }
    }
    turn(bed,11,31,angle,0,0,true);
    return canvas;
  };
})();
return dumptruck_iso;
},
function(){
const plumblossom_iso = (() => {
  // 紅梅とうぐいす　54コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", w: "#dec0a1",
    m: "#981859", p: "#ff90b5", h: "#512531", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", l: "#cef58a",
    u: "#ffcedc", F: "#fff2ce", J: "#aa5128", r: "#de4180"
  };
  const branch = { x: 0, y: 15, rows: [
    ".....KKKKK.....KKK............................................",
    "....KppprrK...KHHHK...........................................",
    "...KppppprrK.KhJHHHK..........................................",
    "..KpuuupprrrKKhHJHHhK.........................................",
    ".KppuuupprrrmKhhJHHHK.........................................",
    ".KpppppprrrmmKKhHJHHhK........................................",
    ".KrpppprrrrmmKKhhJHHHK........................................",
    ".KrrrrrrrrmmMK.KhHJHHhK.......................................",
    ".KrrrrrrmmmMMKKKhhJHHHK.......................................",
    "..KmmmmmmmMMHHhKKhHJHHhK.............................KKKKKK...",
    "...KmmmmMMMhhhHhKhhJHHHK...........................KKppprrHK..",
    "....KMMMMMKhhhhHHhhHJHHhK....................KKKKKKHppppprrHK.",
    ".....KKKKK.KKhhhhHHhJHHHK..........KKKKKKKKKKHHHHHOpppppprrrHK",
    ".............KhhhhhHhJHHhK....KKKKKHHHHHHHHHOOOOOOppppppprrrmK",
    "..............KKhhhhHHhHhK..KKHHHHOOOOOOOOOOOOOOOOpppppprrrmmK",
    "................KKhhhhHhhKKKHOOOOOOOOOOOOOOOOOOOOOrpppprrrrmmK",
    "..................KhhhhhhKHOOOOOOOOOOOOOOOOOOOJJJJrrrrrrrrmmMK",
    "...................KhhhhhOOOOOOOOOOOJJJJJJJJJJJJJJrrrrrrmmmMMK",
    "...................KhJHHhOOOOOOJJJJJJJJJJJJJJJHHHHHmmmmmmmMMK.",
    "...................KhJHHhOOOOJJJJJJJHHHHHHHHHHHhhhhhmmmmMMMK..",
    "..................KOhJHHhOOJJJJHHHHHHhhhhhhhhhhhKKKKKMMMMMK...",
    ".................KOOhJHHhJJJJHHHhhhhhhKKKKKKKKKK.....KKKKK....",
    "................KOOOhJHHhJJHHHhhhKKKKKKKKKK...................",
    "..............KKOOOOhJHHhHHHhhhKK....KppprrK..................",
    ".............KHOOOOOhJHHhHhhhKK.....KppppprmK.................",
    "............KOOOOOOJhHHHhhhKK......KrppppprrmK................",
    "...........KOOOOOOJJhhhhhKK........KppppprrrmK................",
    "..........KOOHHHHHJHHhhhK..........KrppprrrmMK................",
    ".........KOOhJJJHHHHHHKKKK.........KrrrrrrmmMK................",
    "........KOOOhHHHJJJJHHHHHHKKKK....KKmrrrrmmMMK................",
    "......KKOOOOhhhhHHHHJJJJHHHHHHKKKKHHHmmmmmMMHhK...............",
    ".....KHOOOOOJhhhhhhhHHHHJJJJHHHHHHJJJJMMMMMHHhK...............",
    "....KOOOOOOJJHHhhhhhhhhhHHHHJJJJJJHHHHHHHHhhhhK...............",
    "...KOOOOOOJJHHhhKKKKhhhhhhhhHHHHHHHHhhhhhhhhhK................",
    "..KOOOOOOJJHHhhK....KKKKhhhhhhhhhhhhhhhhhhKKK.................",
    ".KOOOOOJJJHHhhK.........KKKKhhhhhhhhKKKKKK....................",
    "KJOOOOJJJHHhhK..............KKKKKKKK..........................",
    "KJOOOJJHHHhhK.................................................",
    "KJJJJJHHhhhK..................................................",
    "KhJJJHHhhKK...................................................",
    "KhhHHHhhK.....................................................",
    ".KhhhhhK......................................................",
    "..KKKKK......................................................."
  ] };
  const bud = { x: 6, y: 8, rows: [
    "..........KKKKK........",
    ".........KMMMMMK.......",
    "....KKKKKMppurrMK......",
    "...KMMMMMpuuprrrMKK....",
    "..KMppurrMppprMMMMMK...",
    ".KMpuuprrrMFrMppurrMK..",
    "KMrpppprrrYYGpuuprrrMK.",
    "KMrrrrrFrYYYYGppprrrmMK",
    "KMrrrrrrYYYYGGYFrrrrMMK",
    ".KMrrrrmGYYYYYOMrrrmMMK",
    "..KMmmmMGGYGYOHrMmmMMK.",
    "..KMMMMMMYOOYHrrrMMMK..",
    "..KMrrrrFrHHHFrrrmMK...",
    "..KMrrrrrrrmMMrrrMMK...",
    "...KMrrrrmmMMrrrmMMK...",
    "....KMmmmMMMrrmmMMK....",
    ".....KMMMMMmmmMMMK.....",
    "......KKKKKMMMMMK......",
    "...........KKKKK......."
  ] };
  const peach = { x: 3, y: 20, rows: [
    "..............KKKKK.........",
    ".............KMMMMMK........",
    "......KKKKK.KMrprrrMK.......",
    ".....KMMMMMKMppppprrMK......",
    "....KMrprrrMppppuprrrMK.....",
    "...KMppppprrMpuuprrrrmMK....",
    "..KMppppuprrrMpprrrrrmMK....",
    ".KMrppuuprrrrmMrrrMMMMMK....",
    ".KMrpppprrrrrmMrrMrprrrMK...",
    ".KMrrrrrrrrrrmFrMppppprrMK..",
    ".KMrrrrrrrFrYYYMppppuprrrMK.",
    ".KMrrrrrrrrYYYYGppuuprrrrmMK",
    "..KMrrrrrmYYYYGGOppprrrrrmMK",
    ".KMpMmmmmmGYYYYYYFrrrrrrrmMK",
    "KMrppMMMMMGYYYOOHrMrrrrrmMMK",
    "KMrpppMMMMFOOOYHprrMrrrmmMMK",
    "KMrrrrrrrrrrHHYuprrrMmmmMMK.",
    "KMrrrrrrrrrmMMFprrrrmMMMMK..",
    "KMrrrrrrrrmmMMprrrrrmMMMK...",
    ".KMrrrrrmmmMMrrrrrrrmMMK....",
    "..KMmmmmmMMMrrrrrrrmMMK.....",
    "...KMMMMMMMrrrrrrrmmMMK.....",
    "....KMMMMMMrrrrrmmmMMK......",
    ".....KKKKKKMmmmmmMMMK.......",
    "...........KMMMMMMMK........",
    "............KMMMMMK.........",
    ".............KKKKK.........."
  ] };
  const plum = { x: 16, y: 35, rows: [
    "........KKKKK...........",
    ".......KMMMMMK..........",
    "......KMrpprrMKKKKKK....",
    ".....KMpppurrrMMMMMMK...",
    "....KMppuuprrrMrpprrMK..",
    "....KMppppprrMpppurrrMK.",
    "...KMMMMMrrrMppuuprrrmMK",
    "..KMrpprrMrFMppppprrrmMK",
    ".KMpppurrrMYYGrrrrrrrmMK",
    "KMppuuprrrYYYYGFMMMrmMMK",
    "KMppppprrYYYYYYOprrMmMMK",
    "KMrrrrrrFYYYYGOOurrrMMK.",
    "KMrrrrrrrGGGYYYHprrrmMK.",
    "KMrrrrrrmmOOYOHFprrrmMK.",
    ".KMmmmmmMMMYHHmMrrrrmMK.",
    "..KMMMMMMMpFrrmMrrrmMMK.",
    "...KMMMMMrrrrrmMrrmmMMK.",
    "....KMrrrrrrrmMMmmMMMK..",
    "....KMrrrrrrmmMMMMMMK...",
    ".....KMmmmmmMMMMMMMK....",
    "......KMMMMMMMKKKKK.....",
    ".......KMMMMMK..........",
    "........KKKKK..........."
  ] };
  const songbird = { x: 19, y: 5, rows: [
    "........................KKKKKKKKK............",
    "......................KKllllllLLLKK..........",
    ".....................KlllllllllLLLUK.........",
    "....................KlllllllllllLLLUK........",
    "................KKKKllllllllllWWWLLLUK.......",
    "..............KKULLlllllllllWWWWWWWLUUK......",
    ".K..........KKLLLLLllllllllWWWKKKWWWUUK......",
    "KVKK.......KULLLLLLllllllllWWKKWWKWWUUNK.....",
    "KVVVK.....KLLLLLLLLllllllllWWKKWWKWWUUNK.....",
    ".KVVVKK..KULLLLLLLLllllllllWWKKKKKWWHHNK.....",
    ".KVNVVVKKULLLLLLLLLLNNlllllWWKHHHKWWHGHHKK...",
    ".KVVNNVVKULLLLLNNNNNNNNNNLLWWWKKKWWWHHGGHHKK.",
    "..KVNNNNUULLLNNNNNNNNNNNNNLWWWWWWWWWHHHHGGHHK",
    "..KVVNNNUUVNNNLLLLLLLLNNNNLLWWWWWWWUHHHHHHKK.",
    "...KVNNNUVNNLLNNNNNNNNNNNNLLLLWWWUUNHHKKKK...",
    "...KVVNNVNLLNNNNNNNNNNNNNNLUUUpppppNNNK......",
    "...KVVNVLLNNNNNNUUUUUUNNNVUUUUpppppNNK.......",
    "....KVVNNNNNNNUUNNNNNNNNVUUUUUNNNNNNK........",
    "....KVVNNNNNUUNNNNNNNNNVNUNNNNNNNNNK.........",
    "....KVVNNNUUNNNNNNNNNNVFNNNNNNNNNFFK.........",
    "....KVVNNNNNNNNNNNNNVVFFFFFFFFFFFFwK.........",
    "....KVVVNNNNNNNNNNVVVwFFFFFFFFFFFwwK.........",
    ".....KVVVVVNNVVVVVwwwwwwwFFFFFwwwwK..........",
    "......KKVVVVVVVNNNwwwwwwwwwwwwwwwK...........",
    "........KKKKKKVNNNNNwwwwwwwwwwwKK............",
    "..............KKVVVVVVVwwwwwKKK..............",
    "................KKHKKKKKKKHHHHK..............",
    ".................KHHHHHK..KKKK...............",
    "..................KKKKK......................"
  ] };
  const petal = { x: 11, y: 26, rows: [
    "......m....",
    "...mmmrmm..",
    "..mrrrprrm.",
    ".mrrrprrrrm",
    "mrrpprrrrrm",
    "mrprrrrrrMm",
    "mMrrrrrrMm.",
    "mMMMrMMMm..",
    ".mmMMMmm...",
    "...mmm....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 12, 1, 1);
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
    const jump=Math.max(0,Math.min(1,(t-6)/12,(50-t)/11));
    const y=-Math.round(8*Math.sin(jump*Math.PI));
    paint(branch);
    paint(songbird,-Math.round(9*jump),y);
    paint(bud);
    paint(peach);
    paint(plum);
    for(let i=0;i<2;i++){
      const age=t-17-i*6;
      if(age>=0&&age<24){
        const dx=Math.round(8+age*.58+5*Math.sin(age*.37))-9*i;
        turn(petal,16,31,age*.26*180/Math.PI,dx,age-i*5);
      }
    }
    return canvas;
  };
})();
return plumblossom_iso;
},
function(){
const tuningfork_iso = (() => {
  // 音叉で調律　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    T: "#ea9647", d: "#64ceff", n: "#bcf4ff"
  };
  const low = { x: 26, y: 11, rows: [
    "..........................KKK....",
    ".........................KBBBK...",
    "........................KCWCBBK..",
    ".......................KCWCCCBBK.",
    "......................KCCCCCCCCK.",
    ".....................KCWCCCCCCCDK",
    "....................KCWWCCCCCCCK.",
    "...................KCWWWCACCCDDK.",
    "..................KCWWWCAABBDDK..",
    ".................KCWWWCAABBDDK...",
    "................KCWWWCAABBDDK....",
    "...............KCWWWCAABBDDK.....",
    "..............KCWWWCAABBDDK......",
    ".............KCWWWCAABBDDK.......",
    "............KAWWWCAABBDDK........",
    "............KCWWWAABBDDK.........",
    "...........KCWWWCABBDDK..........",
    "..........KCWWWCAABBDK...........",
    ".........KCWWWCAABBDK............",
    "........KCWWWCAABBDDK............",
    ".......KCWWWCAABBDDK.............",
    "......KCWWWCAABBDDK..............",
    ".....KCWWWCAABBDDK...............",
    "....KCWWWCAABBDDK................",
    "...KCWWWCAABBDDK.................",
    "..KCWWWCAABBDDK..................",
    ".KAWWWCAABBDDK...................",
    ".KACWCAABBDDK....................",
    "KDAAAAABBDDK.....................",
    ".KDAAABBDDK......................",
    ".KDDBBBDDK.......................",
    "..KDDDDDK........................",
    "...KKDKK.........................",
    ".....K..........................."
  ] };
  const high = { x: 9, y: 0, rows: [
    ".........................KKK....",
    "........................KBBBK...",
    ".......................KCWCBBK..",
    "......................KCCCCCCBK.",
    ".....................KCWCCCCCBK.",
    "....................KCWCCCCCCCDK",
    "...................KCWWWCCCCCDK.",
    "..................KCWWWCCCCCCDK.",
    ".................KCWWWCAABBDDK..",
    "................KCWWWCAABBDDK...",
    "...............KCWWWCAABBDDK....",
    "..............KCWWWCAABBDDK.....",
    ".............KCWWWCAABBDDK......",
    "............KAWWWCAABBDDK.......",
    "............KCWWWAABBDDK........",
    "...........KCWWWCABBDDK.........",
    "..........KCWWWCAABBDK..........",
    ".........KCWWWCAABBDK...........",
    "........KCWWWCAABBDDK...........",
    ".......KCWWWCAABBDDK............",
    "......KCWWWCAABBDDK.............",
    ".....KCWWWCAABBDDK..............",
    "....KCWWWCAABBDDK...............",
    "...KCWWWCAABBDDK................",
    "..KCWWWCAABBDDK.................",
    ".KAWWWCAABBDDK..................",
    ".KACWCAABBDDK...................",
    "KDAAAAABBDDK....................",
    ".KDAAABBDDK.....................",
    ".KDDBBBDDK......................",
    "..KDDDDDK.......................",
    "...KKDKK........................",
    ".....K.........................."
  ] };
  const handle = { x: -2, y: 21, rows: [
    "..............KKKKK........................",
    ".............KBCBBBK.......................",
    "............KACWCABBK......................",
    "............KCWWWCBBK......................",
    "...........KDCWWWCBBDK.....................",
    "...........KDCWWWCBBDK.....................",
    "...........KDCWWWCBBDK.....................",
    "...........KDCWWWCBBDK.....................",
    "...........KDCWWWCABBK.....................",
    "...........KDACWWWCABBK....................",
    "...........KDAACWWWCABBKKKK........KKKKK...",
    "...........KDAAACWWWCCBBBbbK......KBCBBBK..",
    "............KDAAACWWWWCABBbbK....KACWCABBK.",
    "............KDDAAACWWWWCABBbbK..KACWWWCBBK.",
    ".............KDDAAACWWWWCABBbaKKACWWWCABBDK",
    "..............KDDAAACCWWWCCCCCCCCWWWCAABBDK",
    ".............KGTDDAAAACWWWWWWWWWWWWCAAABBDK",
    "............KHHGTDDBAAACWWWWWWWWWWCAAABBDK.",
    ".............KHHGTDDDAAACWWWWWWWWCAAABBDDK.",
    "..............KHHGTTDDAAACWWWWWWWAAABBDDK..",
    "..............KcHHGTTDDAAAAAAAAAAAABBDDK...",
    ".............KcdcHHGTTDDBBBBBBBBBBBBDDK....",
    "............KcdcccHHGTTDDDDDDDDDDDDDDK.....",
    "...........KcdcccccHHGTTKDDDDDDDDDDKK......",
    "..........KcdcccccbbHHGTTKKKKKKKKKK........",
    ".........KcdcccccbbaaHHGTTK................",
    "........KcdcccccbbaaKKHHTHHK...............",
    ".......KcdcccccbbaaK..KHHHK................",
    "..KKK.KcdcccccbbaaK....KHK.................",
    ".KTTTKcdcccccbbaaK......K..................",
    "KHGTTTdcccccbbaaK..........................",
    "KHTGTTTccccbbaaK...........................",
    "KHHTGTTTccbbaaK............................",
    ".KHHTGTTTbbaaK.............................",
    "..KHHTGTTTaaK..............................",
    "...KHHTGTTTK...............................",
    "....KHHTGTTTK..............................",
    ".....KHHTGTTHK.............................",
    "......KHHTTTHK.............................",
    ".......KHHHHHK.............................",
    "........KHHHK..............................",
    ".........KKK..............................."
  ] };
  const mallet = { x: 28, y: 29, rows: [
    "...........................KKK..",
    ".........................KKOOOK.",
    "........................KOOTOOHK",
    "......................KKOTTOOOHK",
    ".....................KOOTOOOOHHK",
    "...................KKOTTOOOHHHK.",
    "..................KOOTOOOOHHHK..",
    ".................KOTTOOOHHHKK...",
    "...............KKOTOOOOHHHK.....",
    "..............KOOTOOOHHHKK......",
    "......KKKKKKKKOTTOOOHHHK........",
    "....KKPPPPPRROTOOOOHHKK.........",
    "...KPPPPPPPPRRROOHHHK...........",
    "..KPPPPPPPPPPRREHHHK............",
    ".KPPPPPPPPPPRRREEKK.............",
    ".KPPPPPPPPPPRRREEK..............",
    "KRPPPPPPPPPRRRREEMK.............",
    "KRPPPPPPPPRRRRREEMK.............",
    "KRRPPPPPPRRRRREEEMK.............",
    "KRRRRRRRRRRRREEEMMK.............",
    "KRRRRRRRRRRREEEEMMK.............",
    ".KRRRRRRRRREEEEMMK..............",
    ".KEERRRREEEEEEMMMK..............",
    "..KEEEEEEEEEMMMMK...............",
    "...KMEEEEEMMMMMK................",
    "....KKMMMMMMMKK.................",
    "......KKKKKKK..................."
  ] };
  const wave = { x: -1, y: -1, rows: [
    "...........cc...",
    ".........ccccc..",
    ".......cccccc...",
    "......ccccc.....",
    ".....cccc.......",
    "....ccc.......d.",
    "...ccc......dddd",
    "..ccc......ddnd.",
    "..ccc....ddnnd..",
    ".ccc....dnnd....",
    ".ccc...dndd.....",
    "ccc....ndd......",
    "ccc...dnd.......",
    ".c....ndd.......",
    ".....ddd........",
    "......d........."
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
    const k=(t+8)%48;
    const decay=Math.max(0,1-(k-11)/22);
    const shake=k<11?0:Math.round(1.6*decay*Math.sin((k-11)*Math.PI/2));
    paint(low,shake,shake);
    paint(high,-shake,-shake);
    paint(handle);
    const tap=Math.max(0,Math.min(1,(k-4)/7,(19-k)/8));
    turn(mallet,56,32,(.54*tap-.18)*180/Math.PI,0,0,true);
    if(k>=11&&k<31)paint(wave,37+Math.round((k-11)/4),0);
    if(k===11||k===12)star(33,39,3,"W");
    return canvas;
  };
})();
return tuningfork_iso;
},
function(){
const timingbeat_iso = (() => {
  // 拍に合わせる　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", W: "#fffefd",
    M: "#7e1933", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    p: "#ff90b5", u: "#ffcedc", d: "#64ceff", n: "#bcf4ff",
    r: "#de4180"
  };
  const panel = { x: 0, y: -5, rows: [
    ".......................................................K......",
    "..................................................KKKKKbKK....",
    "..............................................KKKKbbbbbbbbK...",
    "..........................................KKKKbbbbcbbbbbbbbK..",
    ".....................................KKKKKbbbbccccbbbbbaabbbK.",
    ".................................KKKKbbbbbccccbbbbaaaaaaabbbK.",
    ".............................KKKKbbbbcccccbbbbaaaaaaaaaaabbbDK",
    "........................KKKKKbbbbccccbbbbbaaaaaaaaaaaaaaaabbDK",
    "....................KKKKbbbbbccccbbbbaaaaaaaaaaaaaaaaaaaaabbDK",
    "................KKKKbbbbcccccbbbbaaaaaaaaaaaaaaaaaaaaaaaaabbDK",
    "...........KKKKKbbbbccccbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBabbDK",
    ".......KKKKbbbbbccccbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaabbDK",
    ".....KKbbbbcccccbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaabbDK",
    "...KKbbccccbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaabbDK",
    "..KbbbbbbbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaabbDK",
    ".KbbbccaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaabbDK",
    ".KbccaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaabbDK",
    ".KcbaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbDK",
    "KbbbaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBabbDK",
    "KbbaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaabbDK",
    "KbbaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaabbDK",
    "KbbaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaabbDK",
    "KbbaBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaabbDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaabbDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaabbDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbDK",
    "KbbaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBabbDK",
    "KbbaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaabbDK",
    "KbbaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaabbDK",
    "KbbaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaabbDK",
    "KbbaBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaabbDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaabbbDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaabbDDK",
    "KbbaaaaaaaaaaaaaaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaabbDDK",
    "KbbaaaaaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbDDK",
    "KbbaaaaaaaaaaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbDDDK",
    "KbbaaaaaaaaBBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbDDDDK.",
    "KbbaaaaBBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDK.",
    "KbbaBBBaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDK.",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDK..",
    "KbbaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDKK...",
    "KbbaaaaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDDK.....",
    "KbbaaaaaaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDKKKKK......",
    "KbbbaaaaaaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDKKKK...........",
    "KbbbaaaaaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDDKKKK...............",
    "KbbbaaabbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDKKKKK...................",
    "KDbbbbbbbbbbbbbbDDDDDDDDDDDDDDDDDDKKKK........................",
    ".KDbbbbbbbbDDDDDDDDDDDDDDDDDDDKKKK............................",
    ".KDDDbbDDDDDDDDDDDDDDDDDDKKKKK................................",
    ".KDDDDDDDDDDDDDDDDDDDKKKK.....................................",
    "..KDDDDDDDDDDDDDDKKKK.........................................",
    "...KDDDDDDDDKKKKK.............................................",
    "....KKDDKKKK..................................................",
    "......KK......................................................"
  ] };
  const ring = { x: 2, y: 6, rows: [
    "............KKKKKKK............",
    ".........KKKGGGGGGGKKK.........",
    "........KGGGYYYYYYYGGGK........",
    "......KKGGYYGGGGGGGGGGGKK......",
    ".....KGGGYGGGGGGGGGGGGGGGK.....",
    "....KGGYYGGGGHHHHHGGGGGGGGK....",
    "....KGYGGGHHHHHHHHHHHGGGGGK....",
    "...KGYGGGHHKKKKKKKKKHHGGGGGK...",
    "..KGGYGGHHK.........KHHGGGGGK..",
    "..KGYGGHHK...........KHHGGGGK..",
    ".KGGYGGHK.............KHGGGGGK.",
    ".KGYGGHK...............KHGGGGK.",
    ".KGGGGHK...............KHGGGGK.",
    ".KGGGHK.................KHGGGK.",
    "KOGGGHK.................KHGGGOK",
    "KOGGGHK.................KHGGGOK",
    "KOGGGHK.................KHGGGOK",
    "KOGGGHK.................KHGGGOK",
    "KOGGGHK.................KHGGGOK",
    "KHGGGHK.................KHGGGHK",
    "KHGGGGK.................KGGGGHK",
    ".KOGGGK.................KGGGOK.",
    ".KOGGGGK...............KGGGGOK.",
    ".KHOGGGK...............KGYGOHK.",
    "..KOOGGGK.............KGYGOOK..",
    "..KHOGGGGK...........KGYGGOHK..",
    "...KHOGGGGK.........KGYGGOHK...",
    "....KHOOGGGKKKKKKKKKGYGOOHK....",
    ".....KHOOGGGGGGGGGGGGGOOHK.....",
    "......KHOOOOGGGGGGGOOOOHK......",
    ".......KHHOOOOOOOOOOOHHK.......",
    "........KKHHHOOOOOHHHKK........",
    "..........KKKKHHHKKKK..........",
    "..............KKK.............."
  ] };
  const pink = { x: -7, y: -17, rows: [
    "............KK.......",
    ".........KKKrrKK.....",
    "........KrrrpprrKK...",
    "........KrpppppprrKK.",
    "........KruppppppprrK",
    "........KrupppppppprK",
    "........KrupprppppprK",
    "........KrupprrrrpprK",
    "........KrupprKKrrrrK",
    "........KrupprK.KrrrK",
    "........KrupprK..KKrK",
    "......KKKrupprK....K.",
    "....KKppppppprK......",
    "..KKppuuuuppprK......",
    ".KppuuppppppppK......",
    ".KpuppppppppppK......",
    "KpppppppppppppK......",
    "KppppppppppppMK......",
    "KppppppppppppMK......",
    "KMpppppppppMMMK......",
    "KMMMpppppMMMMK.......",
    "KMMMMMMMMMMMK........",
    ".KKMMMMMMMKK.........",
    "...KKKKKKK..........."
  ] };
  const blue = { x: -7, y: -17, rows: [
    "............KK.......",
    ".........KKKccKK.....",
    "........KcccddccKK...",
    "........KcddddddccKK.",
    "........KcndddddddccK",
    "........KcnddddddddcK",
    "........KcnddcdddddcK",
    "........KcnddccccddcK",
    "........KcnddcKKccccK",
    "........KcnddcK.KcccK",
    "........KcnddcK..KKcK",
    "......KKKcnddcK....K.",
    "....KKdddddddcK......",
    "..KKddnnnndddcK......",
    ".KddnnddddddddK......",
    ".KdnddddddddddK......",
    "KdddddddddddddK......",
    "KddddddddddddbK......",
    "KddddddddddddbK......",
    "KbdddddddddbbbK......",
    "KbbbdddddbbbbK.......",
    "KbbbbbbbbbbbK........",
    ".KKbbbbbbbKK.........",
    "...KKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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
    const k=(t+15)%48;
    paint(panel);
    paint(ring);
    for(let i=0;i<2;i++){
      const age=(k+i*24)%48;
      if(age<19){
        const x=47-Math.round(30*age/18);
        paint(i?blue:pink,x,27-Math.round((x-17)*.23));
      }else if(age<28){
        const r=3+(age-19)*1.32;
        const color=i?"n":"u";
        for(let j=0;j<24;j++){
          const a=j*Math.PI/12;
          disc(color,17+Math.round(r*Math.sin(a)),23+Math.round(r*Math.cos(a)),1);
        }
        star(17,23,28-age,"W");
        disc("W",17,23,Math.floor((28-age)*.55));
      }
    }
    return canvas;
  };
})();
return timingbeat_iso;
},
function(){
const bottlemail_iso = (() => {
  // お問い合わせ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", T: "#288eee", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128", n: "#bcf4ff"
  };
  const bottle = { x: 2, y: 5, rows: [
    "....................................K.............",
    "...................................KbK............",
    ".................................KKbbbK...........",
    "................................KbbbbdbK..........",
    "........................KKKKKKKKbbbddddbK.........",
    "......................KKbddddddbbbddddddbK........",
    ".....................KbnnnnnnbbbbddddddddbK.......",
    "....................KnnnnnnnbbbdddddddddddbK......",
    "...................KnnnnnnnnnbdddddddddddddbK.....",
    "..................KnnnnnnnnnnbbnndddddddddddbK....",
    ".................KnnnnnnnnnnnnnddddddddddddddbK...",
    "................KnnnnnnnnnnnnnnbddddddddddddddbK..",
    "...............KnnnnnnnnnnnnnnnndddddddddddddddbK.",
    "..............KnnnnnnnnnnnnnnnnnbdddddddddddddbbbK",
    ".............KnnnnnnnnnnnnnnnnnnndddddddddddddbbK.",
    "............KnnnnnnnnnnnnnnnnnnnnndddddddddddbbbK.",
    "...........KnnnnnnnnnnnnnnnnnnnnnnnddddddddddbbK..",
    "..........KnnnnnnnnnnnnnnnnnnnnnnnndddddddddbbbK..",
    ".........KnnnnnnnnnnnnnnnnnnnnnnnnnnddddddddbbK...",
    "........KnnnnnnnnnnnnnnnnnnnnnnnnnnndddddddbbbK...",
    ".......KnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddbbbK....",
    "......KnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddddbbK.....",
    ".....KnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddbbbK.....",
    "....KnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndddbbaK.....",
    "...KnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnddbbbK......",
    "..KcnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnnndccbbaK......",
    "..KnnnddddddddnnnnnnnnnnnnnnnnnnnnnndccbbaK.......",
    ".KcnddddddddddddnnnnnnnnnnnnnnnnnnndccbbaaK.......",
    ".KdndddddddddddddnnnnnnnnnnnnnnnnndccbbaaK........",
    "KadddddddddddddddddnnnnnnnnnnnnnndccbbaaK.........",
    "KcddddddddddddddddddnnnnnnnnnnnndccbbaaK..........",
    "KcdddddddddddddddddddnnnnnnnnnndcccbaaK...........",
    "KcddddddddddddddddddddnnnnnnnndcccbaaK............",
    "KcddddddddddddddddddddnnnnnnndcccbaaK.............",
    "KcdndddddddddddddddddddnnnnndcccbaaK..............",
    "KacnnddddddddddddddddddnnnndcccbaaK...............",
    "KacddnddddddddddddddddddnndccbbaaK................",
    "KaccndndddddddddddddddddndccbbaaK.................",
    ".KacddnddddddddddddddddddccbbaaK..................",
    ".KaccddnddddddddddddddddccbbaaK...................",
    "..KaccddnnddddddddddddddcbbaaK....................",
    "..KaaccdddnnddddddddddddbbaaK.....................",
    "...KaacccdddnndddddddddbbaaK......................",
    "....KaaccccddddddddddddbaaK.......................",
    ".....KaabccccddddddddbbaaK........................",
    "......KaaabbcccccbbbbaaaK.........................",
    ".......KKaaaaaaaaaaaaaKK..........................",
    ".........KKaaaaaaaaaKK............................",
    "...........KKKKKKKKK.............................."
  ] };
  const scroll = { x: 8, y: 11, rows: [
    ".......................HHHHHHHHH.....",
    "......................HOOOOOFOOOH....",
    "......................HFFFFFOFFOOH...",
    "......................HFFFFFFOFFOOH..",
    "......................HOFFFFFFOFIOOH.",
    ".....................HFOFFFJFFFOFOOH.",
    "....................HFFFOFFFJJFFOOOHH",
    "...................HFFFFFOFFFFJFFOOHH",
    "..................HFFFFFFFOFFFFFFOOHH",
    ".................HFFFFFFFFIOFFFFFFHH.",
    "................HFFFFFFFFIIIOFFFFFHH.",
    "............HHHHFFFFFFFFFIIIIIOOOOH..",
    "...........HPPRFFFFFFFFFIIIIIIIIHH...",
    "..........HPPPPRFFFFFFFIIIIIIIIHH....",
    "..........HMPPPPPPRFFFIIIIIIIIHH.....",
    "..........HMMPPPPPPRFIIIIIIIIHH......",
    ".........HFFMMPPPPPRRIIIIIIIHH.......",
    "........HFFFFMPPPPRRMIIIIIIHH........",
    ".......HFFFFFFRRRRRRMIIIIIHH.........",
    "......HFFFFFFFFRRRRRRIIIIHH..........",
    ".....HFFFFFFFFFFMRRRRRRRHH...........",
    "....HFFFFFFFFFFIRRRRRRRRH............",
    "...HFFFFFFFFFFIIRRRRRRRRH............",
    ".HHFFFFFFFFFFFIRRRRRRRRRMH...........",
    "HOOOOFFFFFFFFIIRRRRRRRRRMH...........",
    "HOIIIOFFFFFFIIIIIIIRRRMMMH...........",
    "HOIIIIIOFFFIIIIIIIHRRMMMH............",
    "HOIIIIIIOFIIIIIIIHHHRHHH.............",
    "HHOIIIIIIOIIIIIIHH..H................",
    "HHOIIIIIIIOIIIIHH....................",
    "HHIOIIIIIIOIIIHH.....................",
    ".HHIOIIIIIIOIHH......................",
    ".HHHIOIIIIIOHH.......................",
    "..HHHOOOIIIOH........................",
    "...HHHHHOOOOH........................",
    "....HHHHHHHH.........................",
    "......HHH............................"
  ] };
  const glare = { x: 8, y: 15, rows: [
    "...............WWW..........",
    "...............WWW..........",
    "...............WWW..........",
    "............WWW.............",
    "...........WWWW.............",
    "..........WWWWW.............",
    ".........WWWWW..............",
    "........WWWWW...............",
    ".......WWWWW................",
    "......WWWWW.................",
    ".....WWWWW..................",
    "....WWWWW...................",
    "...WWWWW....................",
    "..WWWWW.....................",
    ".WWWWW......................",
    "WWWWW.......................",
    "WWWW........................",
    "WWW.........................",
    "............................",
    "...........................n",
    "..........................n.",
    ".........................n..",
    "........................n...",
    ".......................n....",
    "......................n.....",
    ".....................n......",
    "....................n.......",
    "...................n........",
    "..................n.........",
    ".................n..........",
    "................n...........",
    "...............n............",
    "..........WWWW.............."
  ] };
  const plug = { x: 34, y: -2, rows: [
    "........KKK.............",
    ".......KHHHKKKKKK.......",
    "......KHHOOOHHJJJKK.....",
    ".....KHOOOOOOOHHJJJK....",
    ".....KHOOOOOOOOOHOJJK...",
    ".....KHOIIIIIOOOOHJJK...",
    ".....KHOOOOOOIIOOOHJJK..",
    ".....KOOOOOOOOOIIOOHJK..",
    "....KOTHOOOOOOOOOIOOHHK.",
    "...KOTTTHOOOJJOOOOIOHHK.",
    "..KOTTTTHOOOJJOOOOOIOHK.",
    "..KTTTTTTHOOOOOOOOHOIOK.",
    ".KOTTTTTTTHOOOOOOOOOOOHK",
    ".KOTTTTTTTTHOOOOOOOOOOHK",
    "KHOTTTTTTTTTHOOOOOOOOOHK",
    "KHOTTTTTTTTTOHHOOOOOOOHK",
    "KHOOTTTTTTTOOOJHHOOOHHK.",
    ".KHOOTTTTTOOOJJHHKHHHK..",
    ".KHOOOOOOOOOJJHHK.KKK...",
    "..KHJOOOOOJJJHHK........",
    "..KHHHJJJJJHHHK.........",
    "...KKHHHHHHHKK..........",
    ".....KKHHHKK............",
    ".......KKK.............."
  ] };
  const neck = { x: 32, y: 4, rows: [
    "...aaa................",
    "..ancca...............",
    ".aWWWWca..............",
    "addnnnWca.............",
    "abddnnnWca............",
    "abbddnnnWca...........",
    ".abbddnnnWca..........",
    "..abbddnnncca.........",
    "...abbddnnncca........",
    "....abbddnnncca.......",
    ".....abbddnndcca......",
    "......abbddnndcca.....",
    ".......abbddnndcca....",
    "........abbddnndcca...",
    ".........abbddnndcca..",
    "..........abbddnndcca.",
    "...........abbddnddcba",
    "............abbdddccba",
    ".............abbdccbba",
    "..............abbbbba.",
    "...............abbba..",
    "................aaa..."
  ] };
  const surf = { x: 1, y: 41, rows: [
    "........aa..........................................a......",
    ".......aaaaaaa............aaaa..aaaa........aaaa..aaaa.....",
    ".....aannWWaaaaaaaaa....aannWWaaaaaaaaaa..aannWWaaaaaaaaa..",
    "...aannWWnnWWaaaannnaaaannWWnnWWaaaannnaaannWWnnWWaccannna.",
    ".aannWWnnnnnnWWnnnnnaannWWnnnnnnWWnnnnnannWWnnnnnnWWnnnnna.",
    "annWWnnnnnnnnnnWWnnnnnWWnnnnnnnnnnWWnnnnWWnnnnnnnnnnWWnnna.",
    "aWWnnnnddddnnnnnnnndWWnnnnddddnnnnnnnnWWnnnnddddnnnnnnnndda",
    "annnnddddddddnnnndddnnnnddddddddnnnnddnnnnddddddddnnnndddda",
    "addddddddddddddddddddddddddddddddddddddddddddddddddddddddda",
    "adddddddddddddddddddddddddddddddddddddddddddddddddddddddda.",
    "addddddddcdddddddddcddddddddcdddddddddddddddddcddddddddda..",
    "aaddddcccccccddddccccddddcccccccddddcccddddcccccccddddaa...",
    "aaaacccccccccccccccccccccccccccccccccccccccccccccccaaaaa...",
    "aaaaaaccccccccccccccccccccccaaacccccccccccccccccaaaaaaa....",
    ".aaaaaaaccccccccccccccccaaaaaaaaaaacccccccccccaaaaaaa......",
    "...aaaaaaaccccccccccaaaaaaaaaaaaaaaaaaaccccaaaaaaaa........",
    ".....aaaaaaaccccaaaaaaaaaa....aaaaaaaaaaaaaaaaaaa..........",
    ".......aaaaaaaaaaaaaaa.............aaaaaaaaaaaa............",
    "..........aaaaaaaaa......................aaaa..............",
    "............aaa............................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 7, y + 11, 1, 1);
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
    const t = frame % 72;
    const k=(t+26)%72;
    const a=k*Math.PI/36;
    const rock=.09*Math.sin(2*a),y=Math.round(1.4*Math.cos(2*a));
    const open=Math.max(0,Math.min(1,(k-12)/11,(62-k)/10));
    const paper=Math.round(10*Math.max(0,Math.min(1,(k-20)/13,(54-k)/13)));
    turn(bottle,26,32,rock*180/Math.PI,0,y,true);
    turn(scroll,26,32,rock*180/Math.PI,paper,y-paper);
    turn(glare,26,32,rock*180/Math.PI,0,y);
    turn(plug,46,10,(rock+.81*open)*180/Math.PI,Math.round(7*open),y+Math.round(16*open),true);
    turn(neck,26,32,rock*180/Math.PI,0,y);
    each(surf,(x,v,c,i,j)=>dot(x+2+Math.round(2*Math.sin(2*a+j*.28)),v,c));
    return canvas;
  };
})();
return bottlemail_iso;
}
]);
