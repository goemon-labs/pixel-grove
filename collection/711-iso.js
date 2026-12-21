window.pixelBatch("711-iso",[
function(){
const goldfishscoop_iso = (() => {
  // 夏祭りの金魚すくい　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    t: "#ffdab3", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    J: "#aa5128", n: "#bcf4ff", Q: "#0b5263"
  };
  const summer = { x: -4, y: -3, rows: [
    "..........KKK..................................",
    ".......KKKKKKKKK...............................",
    "......KKKKBBBKKKKKKKKKKKKKKK...................",
    ".....KKBBBBBBBBBKKKKKKKKKKKKKKK................",
    "....KKBBBBBBBBBBBBBBBBBBBBBBKKKKK..............",
    "...KKBBBBBBBBBBBBBBBBBBBBBBBBBBKKK.............",
    "..KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK...........",
    ".KKBBBBBBBBBBBBBSSSSSSSBBBBBDBBBBDKKK..........",
    ".KKBBBBBBBBBBBSSBBBBBBBBBBBBBBDDBBDDKK.........",
    "KKBBBBBBBBBKKSBBBBBBBBBBBBBBBBBDDDBDDKK........",
    "KKBBBBBBBBKYYKKBBBBBBBBBBBBBBBBBDDDDDDKK.......",
    "KKBBBKKKBKYYYYGKBBBBBBBBBBBBDDDBDDDDDDKK.......",
    "KKBBKYYYKYYYYYGKBBBBBBBBBBDDDDDDDDDDDDDKK......",
    "KKDKYYYYYYYYYYGKBBBBBBBBDDDDDDDDDDDDDDDKK......",
    ".KKYYYYYYYYYYGGKKBBBBHDDDDDDDDDDDDDDDDDqKK.....",
    ".KKYYYYYGPPRGGOYYKBDDDDDDDDDDDDDDDDDDDDqKK.....",
    "..KYYYYPPPPPREYYYYKDDDDDDDDDDDDDDDDDDDDDKK.....",
    "..KKGGGPPPPRREYYYYOKDDDDDDDDDDDDDDDDDDDDqKK....",
    "..KKKOOPPPRRREYYYGOKDDDDDDDDtDDDDDDtDDDDDKK....",
    "..KKYYYRRRRREMYYGGOKDDDDDDDttttDDDDttDDDDKK....",
    "..KYYYYEEEEEMMGGGOKDDDDDDDtttttttDDtttDDDDKK...",
    "..KYYYYYGMMMYYGOOKDDDDDDDtttttttttttKKttDDKK...",
    "..KYYYYGGOYYYYGKKDDDDtttKKKttttttttKKWKtttKK...",
    "...KGGGGOYYYYYGKDDDDtttKKWWKtttttttKKKKtttKK...",
    "...KKOOOKYYYYGOKDDDDtttKKWWKtttttttKaaKtttKK...",
    "....KKKKBKGGGOOKDDDttttKKKKKttttttttKKttttKK...",
    "....KKDDBBKOOKKDDDDttttKaaaKttttttttttPPPsKK...",
    ".....KKDDDsKKttDDtttttttKKKtttttttttttPPPKK....",
    ".....KKDDDssstttttstPPPPPtttttttttttttttsKK....",
    "......KKDDDsstttttstPPPPPtttttHtttHtttttHKK....",
    ".......KKqDssssssssstttttttttttHHHtttttHKKKK...",
    ".......KKKKKKKKssDHssstttttttttttttttsHKaaKKK..",
    "......KKKKcccccKKqqHssstttttttttttttsHKbbbaaKK.",
    ".....KKKcccccccccKqqHHsssstttttttssHHKbbbaaaaKK",
    ".....KKcccccccccccKKqHHHsssssssssHHHKbbWbaaaaKK",
    "....KKccccccccccccbbKKKKHHHHHHHHHKKKbbWWWaaaaKK",
    "....KcccccccccbbbbCbKbaCKKKKKKKKKbbKKWWPWWaaaKK",
    "...KKcccccbbbbbbbbCbbKKaCCCCCCCCKKKMMKWWWaaaaKK",
    "..KKKccbbbbbbbbbbbbCbKMKKKCCCKKKMMRRRKbWaaaaaKK",
    "..KKKccbbbbbbWbbbbbCbKRRRMKKKMRRRRPPRKaaaaaaKK.",
    "..KKKccbbbbbWWWbbbbbCbKPRRRRRRPPPPRRMKaaaaaaKK.",
    "..KKKccbbbbWWPWWbbbbCbKRPPPPPPRRRRRRMKaaaaaaKK.",
    "..KKKbcbbbbbWWWbbbbbCbKRRRRRRRRRRRRMKaaaaaaaKK.",
    "...KKKbbbbbbbWbbbbbbbCbKRRRRRRRRRRRMKaaaaaaaKK.",
    "....KKKbbbbbbbbbbbbbbCbKRRRRRRRRRMMMKaaaaKKKK..",
    ".....KKKbbbbbbbbbbbbCbKRRRRRRRRMMMMMKKKKKKKK...",
    "......KKbbbbbbbbbbCCKKMRRRRRMMMMMMMMKKKKK......",
    "......KKbbbbbbbbbCbKMMMMMMMMMMMMMKKKaK.........",
    "......KKbbbbbbbbbKKKKKKMMMMMKKKKWaaaaaK........",
    "......KaKKbbbbbbKbbbbbbKKKKKbaaWWWaaaaK........",
    "......KaaaKKbbKKbbWbbbbbbbbbbaWWPWWaaaK........",
    "......KaabbcKKbbbWWWbbbbbbbbbaaWWWaaaaK........",
    ".....KaaabbcbbbbWWPWWbbbbbbbbaaaWaaaaaaK.......",
    ".....KaaabbccbbbbWWWbbbbbbbbbbaaaaaaaaaK.......",
    ".....KaaabbbbccccbWbbbbbbbbbbbaaaaaaaaaK.......",
    "......KKaaabbbbbbccccbbbbbbbbbaaaaaaaKK........",
    "........KKaaabbbbbbbbcccbbbbbbaaaaaSSBDK.......",
    ".........KAAAaaabbbbbbbbbbbbbbaaSSSSBBDK.......",
    "........KAAAAAAaaaaaaaaaaaaaaaSSSBBBBDDK.......",
    ".......KSSAAAAASSSSBBBDKKKBBBBBBBBDDDKK........",
    "........KSSSSSSSSBBBBDK...KKKDDDDDKKK..........",
    ".........KBBBBBBBBDDDK.......KKKKK.............",
    "..........KKDDDDDDDKK..........................",
    "............KKKKKKK............................"
  ] };
  const bowl = { x: 26, y: 35, rows: [
    "..........KKKKKKKKKKKKK..........",
    "......KKKKnnnnnnnnnnnnnKKKK......",
    "....KKnnnnnnncccccccnnnnnnnKK....",
    "...KnnnncccccccccccccccccnnnnK...",
    "..KnncccccccdddddddddcccccccnnK..",
    ".KnncccdddddddddddddddddddcccnnK.",
    "KnnccdddddddddddddddddddddddccnnK",
    "KnncdddddddddddddddddddddddddcnnK",
    "KnndddddddddddddddddddddddddddnnK",
    ".KnndddddddddddddddddddddddddnnK.",
    ".KcnndddddddddddddddddddddddnnQK.",
    ".KccnnndddddddddddddddddddnnnQQK.",
    ".KccccnnnnnndddddddddnnnnnncQQQK.",
    ".KccccccccnnnnnnnnnnnnncccccQQQK.",
    "..KccccccccccccccccccccccccQQQK..",
    "..KcccccccccccccccccccccccQQQQK..",
    "...KccccccccccccccccccccQQQQQK...",
    "....KcccccccccccccccccQQQQQQK....",
    ".....KccccccccccccccQQQQQQQK.....",
    "......KQQccccccccQQQQQQQQQK......",
    ".......KKQQQQQQQQQQQQQQQKK.......",
    ".........KKKKQQQQQQQKKKK.........",
    ".............KKKKKKK............."
  ] };
  const scoop = { x: 12, y: 16, rows: [
    "................................KKKKK...........",
    "............................KKKKRRRRRKKKK.......",
    "..........................KKRRRRRRRRRRRRRKK.....",
    ".........................KRRRRFWWWWWWWFRRRRK....",
    "........................KRRFWWWWWWWWWWWWWFRRK...",
    ".......................KRRFWWWWWWWWWWWWWWWFRRK..",
    "......................KRRFWWWWWWWWWWWWWWWWWFRRK.",
    "......................KRFWWWWWWWWWWWWWWWWWWWFRK.",
    ".....................KRRFWWWWWWWWWWWWWWWWWWWFRRK",
    ".....................KRRFWWWWWWWWWWWWWWWWWWWFRRK",
    ".....................KRRFFWWWWWWWWWWWWWWWWWFFRRK",
    "..................KKKJRRFFFWWWWWWWWWWWWWWWFFFRMK",
    "................KKJJTTTRRFFFWWWWWWWWWWWWWFFFRRK.",
    ".............KKKJTTTTTTRRRFFFFFWWWWWWWFFFFFRRMK.",
    ".....KKK..KKKJJTTTTTTTTJRRRFFFFFFFFFFFFFFFRRMK..",
    "...KKFttKKJJTTTTTTTTJJJJMRRRRRFFFFFFFFFRRRRMMK..",
    "..KFFFFFttTTTTTTTJJJJHHHHKMRRRRRRRRRRRRRRMMKK...",
    ".KFFFFFFttsTTTTJJJHHHHKKK.KMMMMMRRRRRMMMMMK.....",
    "KFFFFFFFtttsJJJJHHHKKK.....KKKMMMMMMMMMKKK......",
    "KFFFFFFtttssJHHHHKK...........KKKKKKKKK.........",
    "KtFFFFtsssssHHKKK...............................",
    "KttttttttssHKK..................................",
    "KstttttsssHHK...................................",
    ".KsssssssHHK....................................",
    "..KssssHHHK.....................................",
    "...KKHHHKK......................................",
    ".....KKK........................................"
  ] };
  const rim = { x: 21, y: 41, rows: [
    "....KKKKKKK...........................",
    "...KKKKKKKKK......................KK..",
    "..KKFFtttttKK..................KKKQQK.",
    ".KKFFFtttttsKKKKKKKKK.KKKKKKKKKQQQcnQK",
    ".KKFFFFFFttsKQQQQQQQQKQQQQQQQQQccnnQQK",
    "KKtFFFFFtttsHKWWWWWWdQdddddddccnncQQQK",
    "KKtFFFFtttssHKnnndddddddddnnnnnccQQQQK",
    "KKsttttttssHHKdddnnnnnnnnndccccccQQQQK",
    ".KKtttttsssHKWWWWdddddddddccccccQQQQK.",
    ".KKssssssHHHKWWWWddddddccccccccQQQQQK.",
    "..KKHssHHHHKddddddddcccccccccQQQQQQK..",
    "...KKKKKKKKccccccccccccccccQQQQQQQK...",
    "....KKKKKKQccccccccccccccQQQQQQQQK....",
    "..........KQQQccccccccQQQQQQQQQQK.....",
    "...........KQQQQQQQQQQQQQQQQQQQK......",
    "............KKQQQQQQQQQQQQQQQKK.......",
    "..............KKKKQQQQQQQKKKK.........",
    "..................KKKKKKK............."
  ] };
  const fish = { x: 35, y: 15, rows: [
    ".............K........",
    "............KRK.......",
    ".K........KKRRRKK.....",
    "KMKK....KKRRRRRRRKK...",
    "KMRMK..KRRRRPPPPRREK..",
    ".KMRRKKRPPPPPPPKKKREK.",
    ".KMRRRMPPPPPPPPKWKREK.",
    "..KMRRRPPPPPPPPKKKEEMK",
    "..KMRRRRPPPPPRRRRREEMK",
    "..KMMRRRRRRRRERREEEMMK",
    ".KMMRRRRRRREERREEEMMK.",
    ".KMMRRREEEEEEEEEEMMMK.",
    ".KMRRMMKMEEEEEEMMMMK..",
    "KMMMMKK.KKMMMMMMMKK...",
    "KMMKK.....KKKKKKK.....",
    ".KK..................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 12, 1, 1);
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
    const t = frame % 64;
    const k=(t+20)%64,lift=pulse(k,5,18,25,38),tip=pulse(k,25,33,38,50);
    const y=Math.round((1-lift)*9);
    paint(summer);
    paint(bowl);
    const released=pulse(k,32,42,56,63);
    turn(scoop,18,36,(.14*tip-.045*released)*180/Math.PI,Math.round(2*released)-2,y-Math.round(11*released),true);
    if(k>3&&k<59){
      const fall=pulse(k,26,37,58,63);
      const py=k<26?y:Math.round(fall*19)-Math.round(3*Math.sin(fall*Math.PI));
      turn(fish,46,23,Math.sin(k*.9)*.17*180/Math.PI,2-Math.round(7*fall),py-1);
    }
    paint(rim);
    if(k>36&&k<43)star(49,42,2,"Y");
    return canvas;
  };
})();
return goldfishscoop_iso;
},
function(){
const quiltwyrm_iso = (() => {
  // 毛糸玉の竜　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", A: "#acbfe0", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", Y: "#fff28a", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", m: "#981859", p: "#ff90b5",
    N: "#237942", d: "#64ceff", F: "#fff2ce", I: "#ffdf9e",
    n: "#bcf4ff", r: "#de4180", Q: "#0b5263"
  };
  const yarn = { x: 1, y: 16, rows: [
    ".................KKKKKKKKKKK.................",
    "..............KKKppmmppprmrrKKK..............",
    "............KKrmppprmppprrpppppKK............",
    "..........KKppprmppprmppprrppppppKK..........",
    ".........KpmmpppmmpppmmppprrrrmmmmmK.........",
    "........KpppmmpppmmpppmmppprrmmmmmmmK........",
    ".......KmmpppmmpppmmpppmmppprrpppppppK.......",
    "......KrpmmpppmmpppmmpppmmppprmpppppppK......",
    ".....KrpppmppprmppprmppprmppprrppppppppK.....",
    "....KrrppppmppprmppprmppprmppprrmmmmmpppK....",
    "...KrrpppppmmpppmmpppmmpppmmppprrmmmmmmmmK...",
    "...KrrppppppmmpppmmpppmmpppmmppprmppprrMMK...",
    "..KrrppppppppmppprmppprmppprmppprrpppprrrrK..",
    "..KrrpppppppprmppprmppprmppprmppprrprrrrrrK..",
    ".KrrrppppppprrmmpppmmpppmmpppmmppprmMrrrrrrK.",
    ".KrrrrppppprrppmmpppmmpppmmpppmmprrmMMMMMMMK.",
    ".KrrrrpppprrppppmppprmppprmppprMrrrmmmmMMMMK.",
    "KrrrrrppprrppprrmmppprmppprmpprmMrrrmMrrrrrmK",
    "KrrrrppprrppprrmpmppprmppprmrrrmMrrrmmrrrrrrK",
    "KrrrppprrppprrppppmppprmpppmMrrrmMrrrmMrrrrrK",
    "KrrrppprppprrpppprmppprmprrmMrrrmMrrrmMMMMMrK",
    "KrrppprppprrpppprrpppprmrrrmMrrrmMrrrmMMMMMMK",
    "KrppprppprrppprrmpppppmmrrrmmrrrmmrrrmmrrrrmK",
    "KppprppprrppprrmpppmprrmMrrrmMrrrmMrrrmMrrrrK",
    "KpppppprrppprrpppprMrrrmMrrrmMrrrmMrrrmMrrrmK",
    "KpprppprppprrpppprmMrrrmMrrrmMrrrmMrrrmMMMMmK",
    ".KpppprppprrppppmmrrrrrmMrrrmMrrrmMrrrmMMMMK.",
    ".KppprppprrppprmMrrrrrrmMrrrmMrrrmMrrrMMmmmK.",
    ".KpprppprrpppmmMrrrrrrrmMrrrmMrrrmMrmmMMmmmK.",
    "..KpppprrpppmmrrrrmmrrrmMrrrmMrrrmMmmmMMmmK..",
    "..KrppprpprmmrrrrmmMrrrmMrrrmMrrrMMmmmMMMMK..",
    "...KpprpprmmrrrrmmrrrrrmMrrrmMrrmMMmmmMMMK...",
    "...KprprrmmrrrmmMrrrrrrmMrrrmMmmmMMmmmMMmK...",
    "....KprrmmrrrmmMrrrrrrrmMrrrmMmmmMMmmmMMK....",
    ".....KrmmrrrmmrrrrmmrrrmMrrmMMmmmMMmmmMK.....",
    "......KmrrrmmrrrrmmMrrrmMrmmMMmmmMMmmmK......",
    ".......KrrmmrrrrmmrrrrrmMmmmMMmmmMMmmK.......",
    "........KmmrrrmmMrrrrrrMMmmmMMmmmMMmK........",
    ".........KrrrmmMrrrrrmMMmmmMMmmmMMmK.........",
    "..........KKmmrrrrmrmmMMmmmMMmmmMKK..........",
    "............KKrrrmMmmmMMmmmMMmmKK............",
    "..............KKKMMmmmMMmmmMKKK..............",
    ".................KKKKKKKKKKK................."
  ] };
  const head = { x: 19, y: -2, rows: [
    "...K......................................",
    "..KKKK......................K.............",
    ".KKYKKK....................KHK............",
    ".KKYYYKK..................KHHK............",
    "..KKYYYKKK................KHHK............",
    "..KKYFYYKKKK.............KHYHK............",
    "...KKYFFYYKKKKKK........KHYFHHK...........",
    "...KKYYYFFYYKKKKKKKKKK..KHFYHHK...........",
    "...KKHYYYYFFFYYYKKccccKKHYFYHHK...........",
    "....KKHYYYYYYFFFYYKdccccYFYYYHK...........",
    "....KKYHYYYYYYYYYYKddcccYYYYYHK...........",
    ".....KKYHYYYYYYYYYKnnnnYYYYYYHK...........",
    "......KKYHYYYYYYYYKnnnnnnYYYYcHK..........",
    "..KKK..KKYHYYYYYYYKnnnnncccYYccK..........",
    ".KbbbKKcdKYHHHYYYYKnnncccccccccbK.........",
    "..KbbbcdddKYYYHHHYKdddcccccccccbbK........",
    "..KbbbcddddKKKKKKKdddccccccccccKKK........",
    "...KbbcddddddddddddddKKKccccccKKWKK.......",
    "...KbccdddddddddddddKKWWKcccccKKKKK.......",
    "....KcccdddddddddddcKKWWKcccccKQQKK.......",
    "....KccccddddddddcccKKKKKKKKKKKKKKKKK.....",
    "....KcccccccccccccccKNKKKddddddcccKKKK....",
    "....KccccccccccccccccKcddddddddddddcbKK...",
    "..KKbcccccccccccccccKddddddddddddddddbKK..",
    ".KbbbccccccccccPPPPKcdddddddddaaddddaabKK.",
    "KbbbbbcccccccccPPPPKddddddddddaaddddaadKK.",
    ".KKbbbccccccccccccKcddddddddddddddddddbQKK",
    "...KKcbcccccccccccKccddddddddddddddddbQQKK",
    "...KcccbccccccccccKccccadddddddddddbbbQQKK",
    "..KaccccbbcccccccccKccccaaccccccbbbbbQQKK.",
    "..KccccccbbbbbbbbbbKbbcccFFaccbbbaaaaQQKK.",
    ".KacccccccbbbbbbbbbbKbbbbFFFFaaaabQQQQKK..",
    ".KaccccccccaabbbbbbaaKQbbbFFbbbQQQQQQKK...",
    ".KcccccccccccaaaaaaaaaKKKQFFQQQQQQKKKK....",
    ".KacccccccccccccIaaaaaIIKKFKKKKKKKKKK.....",
    ".KacccccccccccccIIIIIIIaKKKKKKKKKK........",
    ".KaccccccccccccIIIIIIIIK..K...............",
    ".KaacccccccccccIIIIIIIK...................",
    "..KacccccccccccIIIIIIIK...................",
    "..KaaccccccccccIIIIIIK....................",
    "...KaabcccccccIIIIIKK.....................",
    "....KaaabbcbbbIIIaK.......................",
    ".....KaaaaaaaaIaaK........................",
    "......KKaaaaaaaKK.........................",
    "........KKKKKKK..........................."
  ] };
  const tail = { x: -2, y: 13, rows: [
    "........KKK............",
    ".......KbbbK...........",
    "......KcccbbKK.........",
    ".....KcccccbYYK........",
    "....KacccYddYYK........",
    "....KcccddYYYYK........",
    "...KacccdYYYYYK........",
    "...KcccdcYYYYaK........",
    "..KacccdccYYYKK........",
    "..KcccdccbYYYYYKKK.....",
    ".KacccdccbYYYYYYYYK....",
    ".KcccdccbbYYYYYYYK.....",
    "KaccccccbbaYYYYYK......",
    "KaccccccbbaKYYYK.......",
    "KaccccccbbaKKYK........",
    "KaaccccccbbK.K.........",
    ".KaccccccbbbKKKK.......",
    ".KaacccccccbbbbbKKK....",
    "..KacccccccccccbbbbK...",
    "..KaacccccccccccccbbK..",
    "...KaccccccccccccccbbK.",
    "...KaacccccccccccccbbaK",
    "....KaabbccccccccccbbaK",
    ".....KaaaabbbcccccbbaaK",
    "......KaaaaaaabbbbbaaK.",
    ".......KKKaaaaaaaaaaK..",
    "..........KKKKaaaaaK...",
    "..............KKKKK...."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const h = Math.round(part.rows.length*sy), w = Math.round(part.rows[0].length*sx);
    const left = cx+dx+Math.round((part.x-cx)*sx);
    const top = cy+dy+Math.round((part.y-cy)*sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const k=(t+24)%60,out=pulse(k,4,20,40,54),sneeze=pulse(k,27,30,32,37);
    const shift=Math.round(10*(1-out)),shake=Math.round(2*Math.sin(k*2.1)*sneeze);
    turn(tail,11,33,-.36*Math.sin(k*Math.PI/15)*180/Math.PI,2,-4,true);
    const thread=Math.round(23*out);
    stroke(21,55,30+thread,53,4,"M");
    stroke(21,55,30+thread,53,2,"p");
    if(out<.95)stretch(head,31,27,.57+.43*out,.57+.43*out,-shift,shift);
    else turn(head,36,32,.29*sneeze*180/Math.PI);
    turn(yarn,23,37,1.45*out*180/Math.PI,shake,0,true);
    if(k>29&&k<38){
      const x=50+k-30;
      disc("A",x,30,3);
      disc("W",x,29,2);
      disc("n",x+2,34,1);
    }
    return canvas;
  };
})();
return quiltwyrm_iso;
},
function(){
const frigatebird_iso = (() => {
  // のど袋のグンカンドリ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", q: "#363047", p: "#ff635d",
    Z: "#10959a", d: "#64ceff", F: "#fff2ce", r: "#f43c49"
  };
  const bird = { x: -1, y: -1, rows: [
    "....................................KKK........................",
    ".................................KKKBBBKKK.....................",
    "...............................KKSSSSSSBBBKK...................",
    "..............................KSSSSSSSSSBBBBK..................",
    ".............................KSSSSSSSSSSSBBBDK.................",
    "............................KSSSSSSSSSZZZBBBBDK................",
    "...........................KSSSSSSSSZZZZZZZqBDDK...............",
    "...........................KSSSSSSSZZZKKZZZZqqDK...............",
    "..........................KBSSSSSSSZZKKWKZZSSqqqK..............",
    "..........................KBSSSSSSSZZKKKKZZFWWSqK..............",
    "..........................KBSSSSSSSZZKddKZSFFFWWSKKK...........",
    "..........................KBBSSSSSSZZZKKZZSFFFFFWWSSKK.........",
    "..........................KBBBBSSSBqZZZZZSFFFFFFFFWWFSKK.......",
    "..........................KBBBBBBBBqqqZZZqDDFFFFFFFFWWFSKK.....",
    "..........................KDBBBBBBBqqqqqqqSSDDDFFFFFFFWWFSK....",
    "...........................KDBBBBBBqqqqqqqqSSAADDFFFFFFFWWSK...",
    "..........................KBDDBBBBBBqqqqqqqSSSSAAADDFFFFFFWSK..",
    ".........................KqBBDDDDDDDDqqqqqqqqSSSSSAAADDFFFFFSK.",
    "........................KqBBBBDDDDDDDDDqqqqqqKKKKSSSSAAADFFFFSK",
    ".......................KqBBBBBBqqDDDDqqqqqqqK....KKKKSSSAAFFFSK",
    "......................KqBBBBBBBBWqqqqqqqqqqqqK.......KKKKSDFSSK",
    ".....................KqDBBBBBBBBBWWWqqqWWqDqqK...........KDSSSK",
    "....................KqBBBBBBBBBBBWWWWWWWWqDDqqK..........KDSSSK",
    "...................KBBBBBqBBBBBBBBWWWWWWqqDDqqK..........KDSSK.",
    "..................KBBBBBqqBBBBBBBqqqWWWWqDDDDqqK.........KSKK..",
    ".................KBBBBBqqqqBBBBBBqqqqqWqqDDDDqqK..........K....",
    "................KBBBBBBqqqqBBBBBqqqqqqqqDDDDDqqK...............",
    "...............KBBBBBBqqqqqqBBBBqqqqqqqqDDDDDqqK...............",
    "..............KBBBBBBqqqqqqqBBBqqqqqqqqqDDDDqqqK...............",
    "..............KBBBBBBqqqqqqqqBBqqqqqqqqDDDDDqqqK...............",
    ".............KBBBBBBqqqqqqqqqBqqqqqqqqqDDDDDqqqK...............",
    "............KBBBBBBBBqqqqqqqqqqqqqqqqqBDDDDDqqqK...............",
    "............KBBBBBBBBBBqqqqqqqqqqqqqqBDDDDDqqqK................",
    "...........KBBBBBBBBBBBBqqqqqqqqqqqqBBDDDDDqqqK................",
    "...........KBBBBBBBBBBBBBBqqqqqqqqqBBDDDDDqqqqK................",
    "...........KBBBBBBBBBBBBBBBBqqqqqqBBDDDDDqqqqqK................",
    "...........KBBBBBBBBBBBBBBBBBqqqqBBBDDDDDqqqqK.................",
    "..........KKBBBBBBBBBBBBBBBBBBBqBBBDDDDDqqqqqK.................",
    ".......KKKqqBBBBBBBBBBBBBBBBBBBBBBDDDDDqqqqqqK.................",
    ".....KKqqqqBBBBBBBBBBBBBBBBBBBBBDDDDDDqqqqqqK..................",
    "...KKqqqBBBqBBBBBBBBBBBBBBBBBBBDDDDDDqqqqqKK...................",
    "..KqqBBBqqqqqBBBBBBBBBBBBBBBBBDDDDDDqqqqqK.....................",
    ".KqBBqqqqqqqqDBBBBBBBBBBBBBBDDDDDDqqqqqqK......................",
    ".KqqqqqqqqqqqqDBBBBBBBBBBDDDDDDDDqqqqqKK.......................",
    "KqqqqqqqqqKKKKKDDDDBBDDDDDDDDDDqqqqqqK.........................",
    ".KKKKKKKKK.....KDDDDDDDDDDDDqqqqqqqqK..........................",
    "..............KqqDqDDDDDDqqqqqqqqqKK...........................",
    ".............KqqDqqqqqqKKKKKKKKKKK.............................",
    "............KqDDqqqqqqK........................................",
    "...........KqDqqqqqqKK.........................................",
    "..........KqDqqqqqqK...........................................",
    ".........KqDqqqqqKK............................................",
    "........KqDqqqqqK..............................................",
    ".......KqDqqqqKK...............................................",
    "......KqqqqqqK.................................................",
    ".....KqqqqqKK..................................................",
    "....KqqqKKK....................................................",
    ".....KKK......................................................."
  ] };
  const pouch = { x: 22, y: 16, rows: [
    "................KKK................",
    "...........KKKKKrrrKKKK............",
    ".........KKRRRRRRRRRRRrKK..........",
    "........KRRRRRRPPPPRRRRRRKK........",
    "......KKRRRRPPPPPPPPPRRRRRRK.......",
    ".....KRRRRRPPPPPPPPPPRRRRRRRK......",
    "....KRRRRPPPWWWWWPPPPRRPPPRRRK.....",
    "...KRRRRPPPWPPPPPPPPRRRPPPRRRRK....",
    "...KRRRPPPWPPPPPPPPPRRRRRRRRRREK...",
    "..KRRRRPPWPPPPPPPPPRRRRRRRRRRREEK..",
    "..KRRRPPPPPPPPPPPPRRRRRRRRRRRREEK..",
    ".KrRRRPPPPPPPPPPRRRRRRRRRRRRRRREMK.",
    ".KRRRRPPPPPPPPPRRRRRRRRRRRRRRRREEK.",
    ".KRRRRRRPPPPRRRRRRRRRRRRRRRRRRREEK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEK.",
    "KrRRRRRRRRRRRRRRRRRRRRRRRRRRRpREEMK",
    "KrRRRRRRRRRRRRRRRRRRRRRRRRRRRpREEMK",
    "KRrRRRRRRRRRRRRRRRRRRRRRRRRRRpEEMMK",
    "KRrRRRRRRRRRRRRRRRRRRRRRRRRRpREEMMK",
    "KRrRRRRRRRRRRRRRRRRRRRRRRRRRpREEMMK",
    ".KRrRRRRRRRRRRRRRRRRRRRRRRRpREEMMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRRpRREMMMK.",
    ".KRRRRRRRRRRRRRRRRRRRRRRRpRREEMMMK.",
    ".KERRRRRRRRRRRRRRRRRRRRRpRREEMMMMK.",
    "..KRRRRRRRRRRRRRRRRRRRRRREEEMMMMK..",
    "..KERRRRRRRRRRRRRRRRRRRREEEMMMMMK..",
    "...KERRRRRRRRRRRRRRRRREEEEMMMMMK...",
    "....KEEERRRRRRRREEEEEEEEEMMMMMK....",
    ".....KEEEEEEEEEEEEEEEEEMMMMMMK.....",
    "......KEEEEEEEEEEEEEEMMMMMMMK......",
    ".......KMEEEEEEEEEMMMMMMMMMK.......",
    "........KKMMMMMMMMMMMMMMMKK........",
    "..........KKMMMMMMMMMMMKK..........",
    "............KKKKMMMKKKK............",
    "................KKK................"
  ] };
  const wing = { x: 1, y: 18, rows: [
    ".....................KKK......",
    "..................KKKDDDKK....",
    ".................KDDDDBBBDKK..",
    "................KDDDBBBSSBBBK.",
    "..............KKDDBSSSSBBBBBDK",
    ".............KDDBSSBBBBBBBBBDK",
    "............KDDBSBBBBBBBBBBBDK",
    "...........KDDBSBBBBBBBBBBBDDK",
    "..........KDDDSBBBBBBBBBBBBDK.",
    ".........KDDDSBBBBBBBBBBBBBDK.",
    "........KDDDSBBBBBBBBBBBBBDDK.",
    "........KDDSBBBBBBBDBBBBDDDK..",
    ".......KDDSBBBBBBBDBBBDDDDDK..",
    "......KDDDBBBBBBBDDBDDDBDDK...",
    ".....KDDDBBBqBBqBDDDDDBqDK....",
    ".....KDDDBBqqBqBDDDDDBqDK.....",
    "....KDDDBqqqBqBDDDDDBqDDK.....",
    "...KDDDDqqqqqBDDDDDBqDDK......",
    "..KDDDDqqqqqBDDDDBBqDDK.......",
    "..KDDDqqqqqBDDDDBDqDDK........",
    ".KDDDqqqqqDDDDDBDqDKK.........",
    "KDDDqqqqDDDDDDBDqDK...........",
    ".KKqqDDDDDDDDBqqDK............",
    ".KDDDDDKKDDDqqDDK.............",
    ".KDDDKKKDDqqDDDK..............",
    "KDDKK.KDqqDDDKK...............",
    ".KK..KDDDDDDK.................",
    ".....KDDDDKK..................",
    "....KDDKKK....................",
    ".....KK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
    const swell=pulse(t,3,23,33,50),tremble=pulse(t,16,22,36,41);
    paint(bird);
    stretch(pouch,37,16,.36+.64*swell,.32+.68*swell);
    turn(wing,25,24,Math.sin(t*Math.PI/2)*.16*tremble*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return frigatebird_iso;
},
function(){
const greatscythe_iso = (() => {
  // 星刈りの大鎌　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", f: "#49266a"
  };
  const scythe = { x: 1, y: -1, rows: [
    "..............................KKKKKK........................",
    "......................KKKKKKKKKKKKKKKKKKK...................",
    "....................KKKKKKKKKKBBBBBBKKKKKKK.................",
    "..................KKKKYYYYYGGKKWWWWBBBBBBKKKK...............",
    ".................KKKYYYiiihhGGGKKAAWWWWWBBBKKKK.............",
    "................KKYYYiiiiiihhhGGOKSSSAAAWWBBBKKKK...........",
    "...............KKYYYiiiiiiiihhgGOOKAASSSSAWWBBBKKK..........",
    "...............KKYYiiiiiWiiiihhgGOKAAAAAASSAWWBBBKK.........",
    "..............KKYYYiiiiWWWiiihhgGOOKAAAAAAASAAAABBKK........",
    "..............KKYYhiiiiWWWWiiihgfOOKCCCAAAAASAAAABBKK.......",
    ".............KKGYYhiiiWWWWhhiiigfOOHKCCCCCAAASSAAABKK.......",
    ".............KKGYYhiiWWWWWhhiiiifOOHKCCCCCCCAAASAAABKK......",
    ".............KKGGYhhiiWWWWhhiiigfOHHKWWCCCCCCAAASSABBKK.....",
    ".............KKGGGhhhiiWWWiiiigffOHHKCCWWCCCCCAAAASABBKK....",
    ".............KKOGGGhhhiiWiiiigffOHHHKCCCCWWCCCCCAAAAABKK....",
    "..............KKGGGgggiiiiiiifffOHHKCCCCCCCWCCCCCAAAAABKK...",
    "..............KKOGGGgggiiiiifffOHHHKCCCCCCCCWWCCCCAAAABKK...",
    "...............KKOOGGffgiiifffOHHHKBBBBACCCCCCWCCCAAAAABKK..",
    "...............KKOOOOOOffiffOHHHHHKBBBBBBBCCCCCWCCCAAAABKK..",
    "................KKHOOOOOOOOHHHHHHKBBBBBBBBBACCCCWCCAAAABKK..",
    "................KfKKHHHHHHHHHHHKKDDDDDDBBBBBAACCWCCCAAABBKK.",
    ".............KKKKghiKKHHHHHHHKKKKKDDDDDDDBBBBBACCWCCAAAABKK.",
    "............KGOOfhiiigKKKKKKKKKKKKKKKKKDDDDBBBBACCWCCAAABKK.",
    "...........KGGGGOOiihgggffKKK.....KKKKKKKDDDDBBBCCWCCAAABBKK",
    "...........KHGGGGGOOggggfK.............KKKKDDDBBACCWCCAABBKK",
    "...........KHHGGGGGGOOgffK...............KKKKDBBBACWCCAAABKK",
    "............KHHHGGGGGGOOK..................KKKDBBACWCCAAABKK",
    ".............KHHHHGGGGGOHK..................KKDBBBACWCAAABKK",
    "............KfiiHHHHGGOOHK...................KKDBBACWCAAABKK",
    "............KihiihHHHHHHHK...................KKDBBBAWCAABBKK",
    "...........KfiiiigggHHHHK.....................KKDBBAWCAABDKK",
    "...........KihiihgggffKK......................KKDBBBWCAABDKK",
    "..........KfiiiiggggfK.........................KKBBBWCAABKK.",
    "..........KihiihgggffK.........................KKBBWAAAABKK.",
    ".........KfiiiiggggfK..........................KKBBWAAABBKK.",
    "......KKKKihiihgggffK..........................KKBBWAAABBKK.",
    ".....KGOOfiiiiggggfK...........................KKBBWAAABBKK.",
    "....KGGGGOOiihgggffK...........................KKBBWAABBDKK.",
    "....KHGGGGGOOggggfK............................KKBBWAABBDKK.",
    "....KHHGGGGGGOOgffK............................KKBWAABBDKK..",
    ".....KHHHGGGGGGOOK.............................KKBWABBBDKK..",
    "......KHHHHGGGGGOHK...........................KKBWAABBDKK...",
    "..KKKKfhiHHHHGGOOHK...........................KKBWABBBDKK...",
    ".KGOOKghiihHHHHHHHK...........................KKWBBBBDKK....",
    "KGGGGOOiiigggHHHHK...........................KKBWBBBDDKK....",
    "KHGGGGGOOhgggffKK............................KKWBBBDDKK.....",
    "KHHGGGGGGOOggfK..............................KKWBBDDKK......",
    ".KHHHGGGGGGOOfK.............................KKBBDDDKK.......",
    "..KHHHHGGGGGOHK.............................KKBDDDKK........",
    "...KKHHHHGGOOHK.............................KKDDKKK.........",
    ".....KfHHHHHHHK.............................KKDKKK..........",
    "......KffHHHHK...............................KKK............",
    ".......KKKKKK.................................K............."
  ] };
  const spark = { x: 21, y: 20, rows: [
    ".............K.............",
    "............KHK............",
    "...........KHGHK...........",
    "...........KHYHK...........",
    "..........KHGYGHK..........",
    "..........KHYYGHK..........",
    ".........KHOYYGGHK.........",
    "..KKKKKKKKHOYWYGHKKK.......",
    ".KHHHHHHHHOYYWYGGHHHKKKKK..",
    "KHOOOOOOYYYYYWYGGGGGHHHHHK.",
    ".KHGYYYYYYYYYWYGGGYYYYGGOHK",
    "..KHGGYYYYWWWWWWWYYYYGGOHK.",
    "...KHOGGGGYYYWYYYYYGGOOHK..",
    "....KHHGGGGYYWYYYGGGOOHK...",
    ".....KKHOGGYYYYGGGOOHHK....",
    "......KHOGYYYYGGGGOHKK.....",
    "......KHGGYYGGGGGGOHK......",
    ".....KHOGGGGGGGGGGGHK......",
    ".....KHOGGGGGOGGGGGHK......",
    ".....KHGGGGOOHOOGGGOHK.....",
    ".....KHGGOOHHKHHOOGOHK.....",
    "....KHOOOHHKK.KKHOOOHK.....",
    "....KHOHHKK.....KHHOHK.....",
    ".....KHKK........KKHK......",
    "......K............K......."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
        if (c !== ".") dot(left+i, top+j, c);
      }
    }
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
    const cut=pulse(t,10,21,28,44),shrink=pulse(t,16,22,42,52);
    if(shrink<1)stretch(spark,34,32,1-shrink,1-shrink,Math.round(4*cut),0);
    turn(scythe,21,24,.38*cut*180/Math.PI,Math.round(2*cut),Math.round(4*cut),true);
    if(t>18&&t<35){
      const age=t-19;
      for(const [u,v] of [[1,-1],[0,1],[-1,-1],[1,.4],[-1,.3]]){
        const x=34+Math.round(u*age),y=33+Math.round(v*age);
        star(x,y,age<8?2:1,"G");
      }
    }
    return canvas;
  };
})();
return greatscythe_iso;
},
function(){
const peachbun_iso = (() => {
  // 桃の中華まん　68コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    O: "#ca7026", H: "#733828", p: "#ff90b5", N: "#237942",
    U: "#4db349", L: "#adec55", T: "#ea9647", u: "#ffcedc",
    F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const steamer = { x: 1, y: 19, rows: [
    ".....................KKKKKKKKKKKKKKKKK.....................",
    "...............KKKKKKIIIIIIIIIIIIIIIIIKKKKKK...............",
    "............KKKIIIIIIIIIHHHHHHHHHHHIIIIIIIIIKKK............",
    ".........KKKIIIIIHHHHHHHHHHHHHHHHHHHHHHHHHIIIIIKKK.........",
    ".......KKIIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIIKK.......",
    ".....KKIIIHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHIIIKK.....",
    "....KIIIHHHHHHHHHHHHJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHIIIK....",
    "...KIIHHHHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHIIK...",
    "..KIIHHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHHIIK..",
    ".KIIHHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHHIIK.",
    "KIIHHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHHIIK",
    "KIIHHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHHIIK",
    "KIIHHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHIIK",
    "KIIHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIK",
    "KIIHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHIIK",
    "KTIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIHK",
    "KTJIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIJHK",
    "KTTJIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIJHHK",
    "KTTTJIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIJHHHK",
    "KTTTTJJIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIJJJHHHK",
    "KTTTTJIJJIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIJJJJJIHHK",
    "KTTTTJIIIJJJIIIJJJJJJJJJJJJJJJJJJJJJJJJJJJJJIIIJJJJJJJJIHHK",
    "KTTTTJIIIIIIJJJIIIIIIJJJJJJJJJJJJJJJJJIIIIIIJJJTJJJJJJJIHHK",
    "KJOTTJIIIIIIJIIJJJJJJIIIIIIIIIIIIIIIIIJJJJJJTTTTJIJJJJJIJHK",
    "KJIOTJIIIIIIJIIIIIIIIJJJJJJJJJJJJJJJJJTTTTTTTTTTJIJJJJJJOHK",
    ".KJIOJIIIIIIJIIIIIIIIIIIIIIIIIIIIIJIIITTTTTTTTTTJIJJJJJOHK.",
    "..KJIOOIIIIIJIIIIIIIIIIIIIIIIIIIIIJIIITTTTTTTTTTJIJJJJOHK..",
    "...KJIIOOIIIJIIIIIIIIIIIIIIIIIIIIIJIIITTTTTTTTTTJJJJOOHK...",
    "....KJTIIOOOJIIIIIIIIIIIIIIIIIIIIIJIIITTTTTTTTTJJJOOHHK....",
    ".....KKTTIIIOOOIIIIIIIIIIIIIIIIIIIJIIITTTTTTJJJOOOHHKK.....",
    ".......KKTTTIIIOOOOOOIIIIIIIIIIIIIJIIIOOJJJJOOOHHHKK.......",
    ".........KKKTTTIIIIIIOOOOOOOOOOOOOOOOOIIIIOOJJJKKK.........",
    "............KKKTTTTTTIIIIIIIIIIIIIIIIIJJJJJJKKK............",
    "...............KKKKKKTTTTTTTTTTTTTTTTTKKKKKK...............",
    ".....................KKKKKKKKKKKKKKKKK....................."
  ] };
  const buns = { x: 4, y: 13, rows: [
    ".....................................K...............",
    "....................................KpK..............",
    "...................................KpppK.............",
    "..............K....................KpppK.............",
    ".............KpK..................KpppppK............",
    "............KpppK................KppppppKK...........",
    "............KpppK..............KKppppppuppKK.........",
    "...........KpppppK............KpppppppppupppKK.......",
    "..........KppppppKK..........KpppppuuuuuuppppuKK.....",
    "........KKppppppuppKK........KWuWWWWWWWuuuuuuuuuK....",
    ".......KpppppppppupppKK.....KWWWWWWWWWWWWuFFFFuuuK...",
    "......KpppppuuuuuuppppuKK..KWWWWWWWWWWWWFuFFFFFuuK...",
    "......KWuWWWWWWWuuuuuuuuuKKWuWWWWWWWWWWFuFFFFFFFuuK..",
    ".....KWWWWWWWWWWWWuFFFFuuuKWWWWWWWWWWWFFuFFFFFFFFuK..",
    "....KWWWWWWWWWWWWFuFFFFFuuKWWWWWWWWWWWFFFFFFFFFFFuuK.",
    "...KWuWWWWWWWWWWFuFFFFFFFuuKWWWWWWWWWWFFFFFFFFFFFITK.",
    "...KWWWWWWWWWWWFFuFFFFFFFFuKWWWWWWWWWWFFFFFFFFFFFIUUK",
    "..KWWWWWWWWWWWWFFFFFFFFFFFuuKWWWWWWWWWFFFFFFFFFFUUUUK",
    "..KWWWWWWWWWWWWFFFFFFFFFFFITKWWWWWWWWWFFFFFFFFUUUUUK.",
    "..KWWWWWWWWWWWWFFFFFFFFFFFIUUKNNNWWWWWFFFFFFUUUUULUK.",
    ".KKFWWWWWWWWWWWFFFFFFFFFFUUUUKLNNNNWWWWFFFFUUUULLUK..",
    "KNNNNWWWWWWWWWWFFFFFFFFUUUUUKNNLLNNNNWWFFUUUULLUUUK..",
    ".KNLLNNNNNWWWWWFFFFFFUUUUULUKNNNNLLNNNNIUUULLUUUUK...",
    ".KNNNLLLNNNNWWWWFFFFUUUULLUKNNNNNNNLNNNUUULUUUUUK....",
    "..KNNNNNLLNNNNWWFFUUUULLUUUKKNNNNNNNNNNTUUUUUUKK.....",
    "..KNNNNNNNLLNNNNIUUULLUUUUK..KKNNNNKKTTTKKUUKK.......",
    "...KNNNNNNNNLNNNUUULUUUUUK.....KKKK..KKK..KK.........",
    "....KKNNNNNNNNNNTUUUUUUKK............................",
    "......KKNNNNKKTTTKKUUKK..............................",
    "........KKKK..KKK..KK................................"
  ] };
  const cover = { x: 0, y: 16, rows: [
    "..............................KK.............................",
    "............................KKKKKK...........................",
    "..........................KKKKJJKKKK.........................",
    ".....................KKKKKKKJTTJJJKKKKKK.....................",
    "................KKKKKIIOKKJTTIITTJJJKKIOKKKKK................",
    "............KKKKIOTIIOKKJTTIIOOIITTJJJKKIOTIIKKKK............",
    "..........KKJOTTTIIOJKHTTOIOOJJOOIITTJJHKIIOJOTTTKK..........",
    "........KKJOTTJOTTJOTKOTIIOJJJHHJOOIIOJJKTJOTTJOTTJKK........",
    ".....KKKJOTTTIIOJOTTTKOIOJJJHHHHHHJOTOJJKOTTTIIOJOTTTKKK.....",
    "....KITIIOTIIOTIIOTIIKOTOJJHHHKKHHHOTOJJKOTIIOTIIOTIIOTIK....",
    "..KKIITTTIIOJOTTTIIOJKOTOJJHKKTTKKHOTOJJKIIOJOTTTIIOJOTIIKK..",
    ".KIIITJOTTJOTTJOTTJOTKOTOJJKTTJOTTKOOOJJKTJOTTJOTTJOTTJOIIIK.",
    ".KIIJIIOJOTTTIIOJOTTTKOOOJJKTIIOJOKHOJJHKOTTTIIOJOTTTIIOJIIK.",
    "KIIIJOTIIOTIIOTIIOTIIKHOJJHKIOTIIOKHHJHHKOTIIOTIIOTIIOTIJIIIK",
    "KTTTJJTTTIIOJOTTTIIOJKHHJHHKJOTTTIKHHHHHKIIOJOTTTIIOJOTJJTTTK",
    "KTTTTJJOTTJOTTJOTTJOTKHHHHHKTTJOTTJKKKKKTTJOTTJOTTJOTTJJTTTTK",
    "KOTTTTJJJOTTTIIOJOTTTIKKKKKTTIIOJOTTTIIOJOTTTIIOJOTTTJJTTTTHK",
    "KOIITTTJJJTIIOTIIOTIIOTIIOTIIOTIIOTIIOTIIOTIIOTIIOTJJJTTTIIHK",
    "KJOOITTTJJJJJOTTTIIOJOTTTIIOJOTTTIIOJOTTTIIOJOTTTJJJJTTTIHHHK",
    "KJGGOIIITTJJJJJJTTJOTTJOTTJOTTJOTTJOTTJOTTJOTJJJJJJTTIIIHOOHK",
    ".KJJGTTTIIITTJJJJJJJJIIOJOTTTIIOJOTTTIIOJJJJJJJJTTIIIJJJOHHK.",
    ".KJJJGGGTTTIIIITTJJJJJJJJJJJJJJJJJJJJJJJJJJJTTIIIIJJJOOOHHHK.",
    "..KKJJOOGGGTTTTIIIIIIIITTJJJJJJJJJJJTTIIIIIIIIOOOJOOOHHHHKK..",
    "....KJOOOOOGGGGTTTTTTTTIIIIIIIIIIIIIIITTOOOOOOOOOOHHHHHHK....",
    ".....KKKOOOOOOOGGGGGOOOTTTTTTTTTTTTTTTOOOOOOOOJJJHHHHKKK.....",
    "........KKKOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJHKKK........",
    "...........KKKKOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJKKKK...........",
    "...............KKKKKKKKOOOOOOOOOOOOOOOKKKKKKKK...............",
    ".......................KKKKKKKKKKKKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 19, 1, 1);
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
    const t = frame % 68;
    const k=(t+24)%68,lift=pulse(k,6,21,43,61);
    paint(steamer);
    if(lift>.5){
      for(const x of [7,30,52]){
        const start=Math.round(28-lift*13);
        for(let j=0;j<8;j++){
          const u=Math.round(2*Math.sin((j+x)*.7+t*Math.PI/8.5));
          line("C",x+u-1,start+j,x+u+2,start+j);
          line("W",x+u,start+j,x+u+1,start+j);
        }
      }
    }
    each(buns,(x,y,c)=>{if(y>=Math.round(27-27*lift))dot(x,y,c);});
    paint(cover,0,-Math.round(27*lift));
    return canvas;
  };
})();
return peachbun_iso;
},
function(){
const grainmill_iso = (() => {
  // 谷の粉ひき小屋　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", w: "#dec0a1",
    y: "#9b7d71", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", k: "#63515a", Q: "#0b5263"
  };
  const mill = { x: -3, y: -1, rows: [
    "............KKKKKKK...........................................",
    "...........KKKKKKKKK..........................................",
    "..........KKNNNNNNNKK.........................................",
    "........KKKNNNLLUVUNKKK.......................................",
    ".......KKKNLLLUUUUVUNKKK....................KK................",
    "......KKNNLUUUUUUUVUUNNKK.................KKKKK...............",
    ".....KKNNLUUUUUUUUUVUUNNKK..............KKKKVVKK..............",
    "....KKNNLUUUUUUUUUUUVUUNNKK..........KKKKKVVLLVKK.............",
    "...KKNNNLUUUUUUUUUUUVUUUNNKK.......KKKKKVVLLUUUKK.............",
    "...KKNNLUUUUUUUUUNNNNVNNNNKK....KKKKKVVVLLUUUUUVKK............",
    "..KKNNLUUUUUUUUUNNNNNVNNNNNKK.KKKKKVVLLLUUUUUUUUKK............",
    ".KKNNLUUUUUUUUNNNNNNNNVNNNNNKKKKVVVLLUUUUUUUUUUUVKK...........",
    ".KKNNUUUUUUUUNNNNNNNNNVNNNKKKKVVLLLUUUUUUUUUUUUUUKK...........",
    "KKNNUUUUUUUUNNNNNNNNNNVNNKKKVVLLUUUUUUUUUUUUUUUUUVKK..........",
    "KKVNNNNUUUNNNNNNNNNNNNNVKKVVLLUUUUUUUUUUUUUUUUUVVUKK..........",
    "KKVVNNNNNNNNNNNNNNNNNNNKKVLLUUUUUUUUUUUUUUUUUVVUUUNKK.........",
    ".KKVVNNNNNNNNNNNNNNNNNKKVLNLUUUUUUUUUUUUUUUVVUUUUUUVKK........",
    "..KKVVVNNNNNNNNNNNNNNKKVLNNNLUUUUUUUUUUUUVVUUUUUUUUNKK........",
    "...KKVVVVVVNNNNNNNVVVKKVLNNNLUUUUUUUUUUVVUUUUUUUUUUUVKK.......",
    "...KSKKVVVVVVVVVVVVVKKVLNNNNNLUUUUUUUVVUUUUUUUUUUUUUNKKK......",
    "...KSSSKKKVVVVVVVVVKKVLNNNVNNLUUUUUVVUUUUUUUUUUUUUUUUVVKK.....",
    "...KSSASSSKKKKKKKKKKVLNNNVVNNNLUUVVUUUUUUUUUUUUUUUUNVVKK......",
    "...KSSACCCSSSSSSSKKVNLNNVVVVNNLVVUUUUUUUUUUUUUUUUNVVNNVKK.....",
    "...KSSACCCWCCCCCKKVNLNNVVVVVNNNLUUUUUUUUUUUUUUUNVVNNNNNVKK....",
    "...KSSACCCWCCCCCKKVLNNVVVVKVVNNLUUUUUUUUUUUUNNVVNNNNNNNNKK....",
    "...KSSACCCWCCCCKKVLNNVVVVKKVVNNNLUUUUUUUUUNNVVNNNNNNNNNNVKK...",
    "...KBSACCCWCCCKKVLNNVVVVKFFKVVNNLUUUUUUNNNVVNNNNNNNNNNUUNKK...",
    "...KDBCCCCWCCKKVNLVVVVVKFFFKVVNNNLUUUNNNVVNNNNNNNNNNUUNNNVKK..",
    "...KSDBCCCWCKKVNLVVVVVKFFFFFKVVNNLUNNNVVNNNNNNNNNNUUNNNNNNKK..",
    "...KSSDBBBCKKVNLVVVVVKFFFFFFKVVNNNLNVVNNNNNNNNNNUUNNNNNNNNVKK.",
    "...KSSSDDDBKKVLVVVVVVKFFFFFFFKVVNNLVNNNNNNNNNNUUNNNNNNNNNNNKK.",
    "...KSSASSSKKVNLVVVVVKFFFFFFyyKVVVNNLNNNNNNNNUUNNNNNNNNNNNNVVKK",
    "...KSSACCKKVNLVVVVVKFFFFFFFywwKVVNNLNNNNNNUUNNNNNNNNNNNNVVNVKK",
    "...KSSACKKVNLVVVVVKFFFFFFFFFFFKVVVNNLNNNUUNNNNNNNNNNNNVVNNVVKK",
    "...KSSACKKVVVVVVVKFFFFFFFFFFFFFKVVNNLNUUNNNNNNNNNNNNVVNNVVVVKK",
    "...KSSACKKVVVVVVKFFFFFFFFFFFFFFFKVVNULNNNNNNNNNNNNKVNNVVVVVVKK",
    "...KBSACKKVVVVVKSFFFFFHFHFFFFFFFKVVNNLNNNNNNNNNNKKQKVVVVVVKKK.",
    "...KDBCCCKKKVVKSSFFFFFHHJHHFFFFFFKVVNNLNNNNNNNKKQQQKVVVVKKKK..",
    "...KSDBCCCKKKKKSSFFFFHJJJJJHHFFFFKVVNNLNNNNNKKQQddQKVVKKKK....",
    "...KSSDBBBCCKKKSSFFFFHJJTTHJJFFFFFKVVNNNNNKKQQQdddQKKKwK......",
    "...KSSSDDDBBBBKSSFFFFHJTJJHTTHHFFFKVVNNNNKQQddQdddQKwwwK......",
    "...KSSASSSDDDDKSSFwwwHJTJJHJJJHFFFFKVVNVNKQdddQdQQQKwwwK......",
    "...KSSACCCSSSSKSSFFFwHJTJJHJJJJFFFFKVVVVVKQdddQQddQKwwwK......",
    "...KSSACCCWCCCKSSFFFFHJTJJHJJJJHFFFFKVVVVKQdQQQdddQKwwwK......",
    "...KSSACCCWCCCKSSFFFFHJTJJHJJJJHFFFFKVVVVKQQddQdQQKwwwwK......",
    "...KSSACCCWCCCKSSSSFFHJTJJHJJJJHFFFFFKVVKKQdddQQKKQwwwwK......",
    "...KBSACCCWCCCKSSSASSHJTJJHJJJJHFFFFFyKKwKQdQQKKQQwwwwBK......",
    "...KDBCCCCWCCCKSSSSAAHJTJJHJJJJHFFFFFwwwwKQQKKQQwwwwBBSK......",
    "...KSDBCCCWCCCKSSSSSSHJTJJHJGJJHFFFFFwwwwwKKQQwwwwBBSSBK......",
    "...KBSDBBBCCCCKSSSSSSHJTJJHJGGJHFFFFFwwwwwQQwwwwBBSSBBBK......",
    "...KBBSDDDBBBBKSySSSSHJTJJHJJGJHFFFFFwwwwwwwwwBBSSBBBBBK......",
    "....KBSSSSDDDDKkSFSSSHJTJJHJJJJHFFFFFwwwwwwwBBSSBBBBBBBK......",
    ".....KSSSSSSSSKkkkSFSHJTJJHJJJJHSFFFFwwwwwBBSSBBBBBBBBBK......",
    "......KSSSSSSSSKkkkkSHHJJJHJJJJHASSFFwwwBBSSBBBBBBBBBBkK......",
    ".......KKKSSSSSSKKkkkkSHHJHJJJJHSAASSwBBSSBBBBBBBBBBkKK.......",
    "..........KKKKKKKKKKkkkkSHHJJJJHSSSAAwSSBBBBBBBBBBkKK.........",
    "....................KKkkkkSHHJJHSSSSSwBBBBBBBBBBkKK...........",
    "......................KKkkkkSHHHSSSSSSBBBBBBBBkKK.............",
    "........................KKkkkkSHSSSSSSBBBBBBkKK...............",
    "..........................KKkkkkSSSSSSBBBBkKK.................",
    "............................KKkkkkSFSSBBkKK...................",
    "..............................KKkkkkkkkKK.....................",
    "................................KKkkkKK.......................",
    "..................................KKK........................."
  ] };
  const chute = { x: 19, y: 15, rows: [
    "........KK.........................",
    "....KKKKHHKK.......................",
    "..KKHHHITHHHK......................",
    ".KHHTTTTIITHHKK....................",
    ".KTTHHTTTTIITHHKK..................",
    ".KITTTHHTTTTITHHHK.................",
    ".KHIITTTHTTTTIITHHKK...............",
    "KHHHOIITTHHTTTTIITHHK..............",
    "KHHHHHOITTTHHTTTTIITHKK............",
    "KHHHHHHOIITTTHHTTTTITHHKK..........",
    ".KHHHHHHHOIITTTHTTTTIITHHK.........",
    "..KKHHHHHHOOIITTHHTTTTIITHKK.......",
    "....KKHHHHHHOJITTTHHTTTTITHHK......",
    "......KHHHHHHOOIITTTHTTTTIITHKK....",
    ".......KKHHHHHHOOIITTHHTTTTIITHKK..",
    ".........KKHHHHHHOJITTTHHTTTTIITHK.",
    "...........KHHHHHHOOIITTTHHTTTTITHK",
    "............KKHHHHHHOJIITTTHTTTTHHK",
    "..............KKHHHHHOOJIITTTTHHOHK",
    "................KHHHHHHOJJITJHOOHHK",
    ".................KKHHHHHOOJHOOHHHHK",
    "...................KKHHHHHOOHHHHHHK",
    ".....................KHHHHHHHHHHKK.",
    "......................KKHHHHHHKK...",
    "........................KKHHKK.....",
    "..........................KK......."
  ] };
  const sack = { x: 37, y: 38, rows: [
    ".......KKKKKKKKK.......",
    ".....KKWWWWWWWWWKK.....",
    "....KWWWWJJJJJWWWWK....",
    "....KWWJJJJJJJJJWWK....",
    "...KWWJJGGGGGGGJJWWK...",
    "....KWWGGGGGGGGGWWK....",
    "....KWWWGGGGGGGWWWK....",
    ".....KKWWWWWWWWWCK.....",
    "......KBBBBBBBBBK......",
    "....KKWCWWWWWWWCCKK....",
    "...KWWCAWWWWWWWCCCSK...",
    "..KWWWCAWWWWWWWWCCCSK..",
    ".KWWWCAWWWWWWWWWCCCSSK.",
    "KCWWWCAWWWWWWWWWCCCSSBK",
    "KCWWCAWWWWWWWWWWCCCCSBK",
    "KCWWCAWWWWWWWWWWWCCCCBK",
    "KCCCAWWWWWWWWWWWWCSSSBK",
    "KCCCWWWWWWWWWWWWWSSSBBK",
    "KCCWWWWWWWWWWWWWSSSSBBK",
    "KSCCWWWWWWWWWWWSSSSBBBK",
    ".KSSCWWWWWWWWSSSSBBBBK.",
    "..KSSSSSWWWWSSSSBBBBK..",
    "...KSSSSSSSSSBBBBBBK...",
    "....KKBBBBBBBBBBBKK....",
    "......KKBBBBBBBKK......",
    "........KKKKKKK........"
  ] };
  const tie = { x: 38, y: 41, rows: [
    "....KKK........KK...",
    "..KKJJJKKK...KKJJK..",
    ".KJJJJJJJJKKKJJJJJK.",
    "KJJJJJJJJYYGJJJJJJK.",
    ".KJYYYYJYYYGOJJYYYJK",
    ".KJJJJJYGYGGOYYJJJJK",
    "..KJJJJJGGGOHJJJJJK.",
    "...KJJJKKOHHKKKKKK..",
    "...KJJJK.KKK........",
    "..KJJJK.............",
    "...KJK..............",
    "....K..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 9, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
    const grain=pulse(t,5,45,57,68);
    paint(mill);
    paint(chute);
    stretch(sack,48,62,.79+.21*grain,.65+.35*grain);
    if(t>4&&t<46)for(let j=0;j<3;j++){
      const v=(t+j*3)%Math.max(3,8-Math.round(grain*5)),x=50-Math.round(v/2)+j-1;
      disc("T",x,37+v,1);
      dot(x,37+v,"Y");
    }
    if(t>45&&t<=61)stretch(tie,48,46,Math.min(1,(t-45)/7),1);
    return canvas;
  };
})();
return grainmill_iso;
},
function(){
const persimmon_iso = (() => {
  // 秋の柿の実　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", E: "#bf1c39", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", o: "#ff6b22",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const branch = { x: -4, y: 1, rows: [
    ".............KKKKK...................................KKKKK..",
    "............KJTJJJKK...............................KKJTJJJK.",
    "............KTTITJJJKK...........................KKJTTTTJJK.",
    "...........KOOTTIITJJJKK.......................KKJTTTTTOOJHK",
    "...........KHOOTTTIITJJJKK...................KKJTTTTTTOOJJHK",
    ".........KKKHJVVVVTTIITJJJKK............KKKKKJTTTTTTOOJJJJHK",
    "......KKKVVVVVUUUVVVVVIITJJJKK..KKKKKKKKJTTTTTTTTTOJJJJJJHK.",
    ".....KVVVVVUUUUUUUUVVVVVVITJJJKKJTTTTTJJJJTTTTTTOJJOJJJHHK..",
    "....KVVVUUUUUUUUUUUUUVVVVTIIIITTTTJJJOOOOJJTTTJJJOJJJHHHK...",
    "....KVUUUUUUUUUUUUUUUUUVVTTTTTIIIIOOOOOOOJJJJJOOJJJHHHKK....",
    "...KVNUUUUUUUUUUUUULLNNVVOOTTTOOOOOOOOOOOJJHOOJJJHHHKK......",
    "..KVNUUUUUUUUUUUULLNNNVVVOOOOHOOOOOOOOOJJJHHHHHHHHKK........",
    "..KVNUUUUUUUUUULLNNNNNVVVHJOOOOOOOOJJJJJHHHHHHHHKK..........",
    ".KVNUUUUUUUUULLNNNNNNVVVKHHHHOOOOJJJHHHHHHHKKKKK............",
    ".KVNUUUUUUULLNNNNNNNNVVVKKKHHOOOJJHHHHHHKKK.................",
    ".KVNUUUUULLNNNNNNNNNVVVK...KHOOOJJHHKKKK....................",
    ".KVUUUULLNNNNNNNNNNNVVK....KOOOOJJHK........................",
    ".KNUULLNNNNNNNNNNNNVVVK...KHOOOOJJHK........................",
    "KVULLNNNNNNNNNNNNVVVVK....KHOOOJJHHK........................",
    "KVLNNNNNNNNNNNNVVVVKK.....KHOOOJJHK.........................",
    "KNNNNNNNNNNNVVVVKKK.......KHHJJJHHK.........................",
    "KNNNNNVVVVVVVVKK...........KHHHHHK..........................",
    "KVVVVVVVVVVKKK..............KHHHK...........................",
    ".KKKKKKKKKK..................KKK............................"
  ] };
  const blade = { x: -2, y: -5, rows: [
    "........KKKKKKKKKKK...............",
    "......KKVVVVVVVVVVVKK.............",
    ".....KVVVVVUUUUUVVVVVKK...........",
    "....KVVVVUUUUUUUUUUUUVVKK.........",
    "..KKVVVUUUUUUUUUUUUUUUUVVKK.......",
    ".KVVVUUUUUUUUUUUUULLUUUUVVVK......",
    "KVVNLLLUUUUUUULLLLUUUUUUUUVVK.....",
    ".KVVNNNLLLLULLUUUUUUUUUUUUUVK.....",
    ".KVVVNNNNNNLLLLUUUUUUUUUUUUUVK....",
    "..KVVVNNNNNNNNNLLLUUUUUUUUUUVVK...",
    "...KVVVNNNNNNNNNUNLLUUUUUUUUUVK...",
    "...KVVVVNNNNNNNNNUNNLLUUUUUUUVVK..",
    "....KVVVVNNNNNNNNUNNNNLUUUUUUUVVK.",
    ".....KVVVVNNNNNNNNUNNNNLLUUUUUVVK.",
    "......KKVVVVNNNNNNUNNNNNNLLUUUUVVK",
    "........KVVVVVNNNNNNNNNNNNNLLUUVVK",
    ".........KKVVVVVVNNNNNNNNNNNNLNNVK",
    "...........KKVVVVVVNNNNNNNNNNNNNK.",
    ".............KKKVVVVVVVVVVVVVVVVK.",
    "................KKKKKVVVVVVVVVVVK.",
    ".....................KKKKKKKKKKK.."
  ] };
  const fruit = { x: -2, y: 10, rows: [
    "..................KKK................................",
    ".............KKKKKKKKKK..............................",
    "..........KKKKKKKKVVVKKK............KKKKKKKKKK.......",
    ".........KKKKVVVVVVVVVVKKK........KKKKKKKKKKKKK......",
    "........KKVVVVVVVVNNNNNVKKK.....KKKKVVVVVVVVVVKK.....",
    ".........KKVVNNNNNUNNNNNVVKKKKKKKKVVVVVVNNNNVKK......",
    "..........KKVVNNNNNUUNNNNVVKKKKKVVVVNNNNUUNVKK.......",
    "...........KKVVNNNNNUUUNNNVTTTTOVVNNNNUUNVVVKK.......",
    "............KKVVVNNNNUUUUNTTTTTOJNNNUUNVVVVKK........",
    ".............KKKVVNNNNUUUUTTTOOOJNUUNVVVVVKK.........",
    "...........KKKKKKVVNNNUUUUOOOOJJHUNNNNVVVKK..........",
    "........KKKKKKKKVVUUUUULLLLJJHHHUUNNNNNNVVKK.........",
    ".......KKKKVVVUUULLLLLLUUUUNNUUNNUUUUUNNNVVKK........",
    "......KKVVVVULLLLUUUUUUUUNNNNUUNNNNNNNUUUNVVKK.......",
    "......KKKVVVVVNNNNNNNNNNNNNNNNUUNVVNNNNNNNNNVKK......",
    ".....KGGGKKVVVVVVVNNNNNNVVVNNNUUNVVVVVVVVNNNNVKK.....",
    "....KGGGGGGKVVVVVVVVVVVVVVVVNNNUNVVKKKKKVVVVVVVKK....",
    "...KGGGGGGGGKKVVVVVVKKKKKKVVVNNNVVKTTTTTKKKKKKKK.....",
    "..KTGGGGGGGFFFKKKKKKTTTTTTKVVNNNVVKTTTTTTTTTTTooK....",
    "..KGGGGGGIFFFFFFFFIITTTTTTTKVVNNVVKTTTTTPTTTTToooK...",
    ".KTGGGGGIFFFFFFFFFIITTTTTTTTKKVNVVKTTTTTTPTTTTToooK..",
    ".KTGGGGIIFFFFFFFFIITTTTTTTTTTTKVVKTTTTTTTTPPTTToooK..",
    "KTTGGGGIIIFFFFFFIIITTTTTTTTTTTTKVKTTTTTTTTTTPTTToooK.",
    "KTTGGGIIIIIIIIIIIIITTTTTTTTTTTTTKTTTTTTTTTTTPTTToooK.",
    "KTTTGGIIIIIIIIIIIIGTTTTTTTTTTTTTTTTTTTTTTTTTTPTToooK.",
    "KTTTGGGIIIIIIIIIIGGTTTTTTTTTTTTTTTTTTTTTTTTTTPTToooK.",
    "KTTTTGGGGIIIIGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTToooK.",
    "KoTTTTGGGGGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTooooJK",
    "KTTTTTTTGGIIIGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTTTTooooJK",
    "KooTTTTTTTIIIGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTTToooooJK",
    "KooTTTTTTTTTGGGGGGGGGGTTTTTTTTTTTTTTTTTTTTTTTToooooJK",
    "KoToTTTTTTTTTTTTTGGGGGGTTTTTTTTTTTTTTTTTTTTTToooooJJK",
    ".KoooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToTooooJK.",
    ".KoTooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToTooooJJK.",
    ".KooToooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooToooJJJK.",
    "..KooooooTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTToooToooJJJK..",
    "..KooooooooTTTTTTTTTTTTTTTTTTTTTTTTTTToooTToooJJJJK..",
    "...KooooooooooTTTTTTTTTTTTTTTTTTTTToooooTooooJJJJK...",
    "...KooooooooooooooTTTTTTTTTTTTToooooooTToooEJJJJJK...",
    "....KooooooooooooooooooooooooooooooooTooooEJJJJJK....",
    ".....KoooooooooooooooooooooooooooooooooEEEJJJJJK.....",
    "......KoooooooooooooooooooooooooooooEEEEJJJJJJK......",
    ".......KooooooooooooooooooooooooEEEEEEJJJJJJJK.......",
    "........KEEoooooooooooooooooEEEEEEEEJJJJJJJJK........",
    ".........KEEEEooooooooooEEEEEEEEEEJJJJJJJJJK.........",
    "..........KKEEEEEEEEEEEEEEEEEEEJJJJJJJJJJKK..........",
    "............KKJEEEEEEEEEEEEJJJJJJJJJJJJKK............",
    "..............KKJJJJJJJJJJJJJJJJJJJJJKK..............",
    "................KKKKJJJJJJJJJJJJJKKKK................",
    "....................KKKKKKKKKKKKK...................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
    paint(branch);
    const drop=Math.min(1,Math.max(0,(t-30)/29)),yellow=pulse(t,6,25,59,63);
    if(t<60){
      const autumn={V:"H",N:"O",U:"G",L:"Y"};
      const leaf={...blade,rows:blade.rows.map(row=>[...row].map((c,i)=>i<yellow*row.length?autumn[c]||c:c).join(""))};
      const x=Math.round(22+5*Math.sin(drop*8)),y=Math.round(8+33*drop);
      if(drop<.38){
        turn(leaf,14,5,(.12*Math.sin(t/4)+drop*5.8)*180/Math.PI,x,y,true);
        paint(fruit);
      }else{
        paint(fruit);
        turn(leaf,14,5,drop*5.8*180/Math.PI,x,y,true);
      }
    }else{
      stretch(blade,0,0,(t-59)/13,(t-59)/13,22,8);
      paint(fruit);
    }
    return canvas;
  };
})();
return persimmon_iso;
},
function(){
const sundial_iso = (() => {
  // 庭の日時計　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", a: "#202e63"
  };
  const dial = { x: 0, y: 19, rows: [
    "..............................K..............................",
    ".....................KKKKKKKKKBKKKKKKKKK.....................",
    "................KKKKKWWWWWWWWDBDWWWWWWWWKKKK.................",
    ".............KKKWWWWWCCSCCCCCDBDCCCCCSCCWWWWKKK..............",
    "..........KKKWWWWSCCCCCCSCCCCDBDCCCCCSCCCCCSWWWKKK...........",
    "........KKWWWWCCCCSCCCCCSCCCCDBDCCCCSCCCCCSCCCCWBWKK.........",
    ".......KWWWDDBBCCCCSCCCCCCCCCDBDCCCCCCCCCSCCCCBBDDWWKK.......",
    "......KWWWCCDDDBCCCCSCCCCCCCCDDDCCCCCCCCSCCCCBDDDCCWWWK......",
    ".....KWWCCCCCDDDBBCCCCCCAAAAAADAAAAAACCCCCCBBDDDCCCCCWWK.....",
    "....KWWSSCCCCCCDDDBCCAAACCCCCCCCCCCCCAAACCBDDDCCCCCCSSWWK....",
    "...KWWCCCSSSCCCCDDDDACCCCCCCCCCCCCCCCCCCADDDDCCCCSSSCCCWWK...",
    "..KWWCCCCCCCSSCCCADCCCCCCCCAAAAAAACCCCCCCCDACCCSSCCCCCCCWWK..",
    ".KWWWCCCCCCCCCCAAACCCCCCAAAAAAAAAAAAACCCCCCAAACCCCCCCCCCWWWK.",
    ".KWWCSSSSSCCCCCAACCCCCAAAAAAAAAAAAAAAAACCCCCAACCCCCSSSSSCWWK.",
    "KWWWCCCCCCCCCCAACCCCCAAAAAAAAAAAAAAAAAAACCCCCAACCCCCCCCCCWWWK",
    "KWWWBBBBBBBBBBAACCCCAAAAAAAAAAAAAAAAAAAAACCCCAABBBBBBBBBBWWWK",
    "KWWDDDDDDDDDDDDCCCCCAAAAAAAAAAAAAAAAAAAAACCCCCDDDDDDDDDDDDWWK",
    "KAWWDDDDDDDDDDAACCCCAAAAAAAAAAAAAAAAAAAAACCCCAADDDDDDDDDDWWAK",
    "KAWWCCCCCCCCCCAACCCCCAAAAAAAAAAAAAAAAAAACCCCCAACCCCCCCCCCWWAK",
    "KAWWCSSSSSCCCCCAACCCCCAAAAAAAAAAAAAAAAACCCCCAACCCCCSSSSSCWWAK",
    "KABWWCCCCCCCCCCAAACCCCCCAAAAAAAAAAAAACCCCCCAAACCCCCCCCCCWWBAK",
    "KSAWWCCCCCCCSSCCCABCCCCCCCCAAAAAAACCCCCCCCBACCCSSCCCCCCCWWADK",
    "KSABWWCCCSSSCCCCBBDDACCCCCCCCCCCCCCCCCCCADDBBCCCCSSSCCCWWBADK",
    "KSSABWWSSCCCCCCBDDDCCAAACCCCCCCCCCCCCAAACCDDDBCCCCCCSSWWBADDK",
    "KSSSABWWCCCCCBBDDDCCCCCCAAAAAABAAAAAACCCCCCDDDBBCCCCCWWBADDDK",
    "KBSSSABBWWCCBDDDCCCCSCCCCCCCCDBDCCCCCCCCSCCCCDDDBCCWWBBADDDDK",
    "KBSSSAAABWWDDDDCCCCSCCCCCCCCCDBDCCCCCCCCCSCCCCDDDDWWBAABDDDDK",
    ".KBSSAAAABBWDWCCCCSCCCCCSCCCCDBDCCCCSCCCCCSCCCCWDWBBAABBDDDK.",
    ".KBBSACCAAABBBWWWSCCCCCCSCCCCDBDCCCCCSCCCCCSWWWBBBAABBBBDDDK.",
    "..KBBAAACCCAAABBBWWWWCCSCCCCCDBDCCCCCSCCWWWWBBBAAABBBBBBDDK..",
    "...KBBAAAAACCAAAABBBBWWWWWWWWDDDWWWWWWWWBBBBAAASSBBBBBBDDK...",
    "....KBSAAAAAACCCAAAAABBBBBBBBBDBBBBBBBBBAAAASSSSSBBBBBDDK....",
    ".....KSSSAAAAAAACCCCCCAAAAAAAAAAAAAAAAAASSSSSSSSSBBBDDDK.....",
    "......KSSSSAAAAAAAAAAACCCCCCAAAAAAAAAAAASSSSSSSSSBDDDDK......",
    ".......KKSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBBDDDKK.......",
    ".........KKSSSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSBBBBBDKK.........",
    "...........KKKSSSSSSSSAAAAAAAAAAAAAAAAABBBBBBBBKKK...........",
    "..............KKKSSSSSSSSSSSSSSSSSSSSSSBBBBBKKK..............",
    ".................KKKKKSSSSSSSSSSSSSSSSSKKKKK.................",
    "......................KKKKKKKKKKKKKKKKK......................"
  ] };
  const needle = { x: 17, y: 13, rows: [
    "..............K........",
    ".............KYK.......",
    ".............KYHK......",
    "............KYGOK......",
    "............KYGOHK.....",
    "...........KYYGOHK.....",
    "...........KYWGOOK.....",
    "..........KYYWOGOHK....",
    "..........KYWGOGOHK....",
    ".........KYYWGOGOOK....",
    ".........KYWGGOGOOHK...",
    "........KYYWGGOOGOHK...",
    "........KYWYGGOOGOHK...",
    ".......KYYWGGGOOGOOK...",
    ".......KYWYGGGOOOGOHK..",
    "......KYYWYGGGOOOGOHK..",
    "......KYWYGGGGOOOGOOK..",
    ".....KYYWYGGGOOOOGOOHK.",
    ".....KYWYYGGGOOOOOGOHK.",
    "....KYYWYGGGGOOOOOGOOK.",
    "....KYWYYGGGGOOOYYOOOHK",
    "...KYYYYGGGGGOYYOOOOHHK",
    "...KYYYGGGGGYYOOOOHHHHK",
    "..KYYYGGGGYYOOOOOHHHHK.",
    "..KYYGGGYYOOOOOHHHHKK..",
    ".KYYGGYYOOOOOOHHHHK....",
    ".KYGYYOOOOOOHHHHKK.....",
    "KGYYOOOOOOHHHHHK.......",
    ".KHOOOOHHHHHHKK........",
    ".KHHHHHHHHHKK..........",
    "..KKHHHHKKK............",
    "....KKKK..............."
  ] };
  const sun = { x: -7, y: -7, rows: [
    ".....KKKKK.....",
    "...KKYYYYYKK...",
    "..KYYYYYYYYGK..",
    ".KYWWWYYYYYGGK.",
    ".KYWWWYYYYYGGK.",
    "KYYWWWYYYYYGGOK",
    "KYYYYYYYYYYGGOK",
    "KYYYYYYYYYYGOOK",
    "KYYYYYYYYYYGOHK",
    "KGYYYYYYYYGOOHK",
    ".KGGYYYYYOOOHK.",
    ".KOGGGGOOOOHHK.",
    "..KOOOOOOHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
    const t = frame % 72;
    const angle=Math.PI*(.5-.5*Math.cos(t*Math.PI/36));
    const x=30-Math.round(19*Math.cos(angle)),y=16-Math.round(10*Math.sin(angle));
    paint(dial);
    const sx=30+Math.round(18*Math.cos(angle)),sy=35+Math.round(9*Math.sin(angle));
    stroke(30,36,sx,sy,3,"a");
    stroke(30,35,sx,sy-1,1,"B");
    paint(needle);
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4+t*Math.PI/36;
      stroke(x+Math.round(9*Math.cos(a)),y+Math.round(9*Math.sin(a)),x+Math.round(10*Math.cos(a)),y+Math.round(10*Math.sin(a)),2,"G");
    }
    paint(sun,x,y);
    return canvas;
  };
})();
return sundial_iso;
},
function(){
const manaorbit_iso = (() => {
  // 精霊を召喚　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", S: "#8893b6", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", Z: "#10959a", X: "#3bd7bf",
    F: "#fff2ce", z: "#9cffe7", Q: "#0b5263"
  };
  const triangle = { x: -1, y: -1, rows: [
    "............................KKKKK...............................",
    "..........................KKYYYGGKK.............................",
    ".........................KYYzzzXXGGK............................",
    "........................KYYzzzzzXXGOK...........................",
    ".......................KYYzzzzzzXXXGOK..........................",
    ".......................KYzzzzzzzXXXZOK..........................",
    "......................KGYzzzzzzXXXZZOHK.........................",
    "......................KGYXzzzzXXXXZZOHK.........................",
    "......................KGGXXXXXXXXZZQOHK.........................",
    "......................KGGXXXXXXZZZQQOHK.........................",
    "......................KGGGZZZZZZZQQOHHK.........................",
    ".......................KGGGZZZZQQQOHHK..........................",
    ".......................KOOGGQQQQQOHHHOK.........................",
    ".......................KYOOOOOOOOHHHGOHK........................",
    "......................KGYYHOOOHHHHHYYOOK........................",
    "......................KYYYYGHHHHHYYYYYOOK.......................",
    ".....................KGYYYYGOOHHGGYYYYGOHK......................",
    ".....................KYYYYGGOHHKHGGYYYYOOK......................",
    "....................KGYYYYGOOHKKHHGYYYYYOOK.....................",
    "....................KYYYYGGOHHK.KHGGYYYYGOHK....................",
    "...................KGWYYYGOOHK...KHGGYYYYOOK....................",
    "...................KYWYYGGOHHK...KHHGYYYYYOOK...................",
    "..................KGWYYYGOOHK.....KHGGYYYYGOHK..................",
    "..................KYWYYGGOHHK......KHGGYYYYOOK..................",
    ".................KGWYYYGOOHK.......KHHGYYYYYOOK.................",
    ".................KYWYYGGOHHK........KHGGYYYYYOOK................",
    "................KGWYYYGOOHK..........KHGGYYYYGOHK...............",
    "................KYWYYGGOHHK..........KHHGGYYYYOOK...............",
    "...............KGWYYYGOOHK............KHHGYYYYYOOK..............",
    "...............KYWYYGGOHHK.............KHGGYYYYGOHK.............",
    "..............KGWYYYGOOHK...............KHGGYYYYOOK.............",
    "..............KYWYYGGOHHK...............KHHGYYYYYOOK............",
    ".............KGWYYYGOOHK.................KHGGYYYYGOHK...........",
    ".............KYYYYGGOHHK..................KHGGYYYYOOK...........",
    "............KGYYYYGOOHK...................KHHGYYYYYOOK..........",
    "............KYYYYGGOHHK....................KHGGYYYYGOHK.........",
    "...........KGYYYYGOOHK......................KHGGYYYYOOK.........",
    "...........KYYYYGGOHHK......................KHHGYYYYYOOKKK......",
    "..........KGYYYYGOOHK........................KHGGYYYYYYYGGKK....",
    "..........KYYYYGGOHHK.........................KHGGYYYzzzXXGGK...",
    ".........KGYYYYGOOHK..........................KHHGYYzzzzzXXGOK..",
    ".........KYYYYGGOHHK.........................KKKHYYzzzzzzXXXGOK.",
    "........KGYYYYGOOHK....................KKKKKKOOOOYzzzzzzzXXXZOK.",
    "........KYYYYGGOHHK.............KKKKKKKOOOOYYYYYGYzzzzzzXXXZZOHK",
    "......KKGYYYYGOOHK.......KKKKKKKOOOOOYYYYYYYYYYYGYXzzzzXXXXZZOHK",
    "....KKYYYGGYGGOHHK.KKKKKKOOOOOYYYYYYYYYYYYYYYYYYGGXXXXXXXXZZQOHK",
    "...KYYzzzXXGGOOHKKKOOOOYYYYYYYYYYYYYYYYYYYYYYGGGGGXXXXXXZZZQQOHK",
    "..KYYzzzzzXXGOOOOYYYYYYYYYYYYYYYYYYYYYYGGGGGGGGGGGGZZZZZZZQQOHHK",
    ".KYYzzzzzzXXXGOYYYYYYYYYYYYYYYYYGGGGGGGGGGGGGOOOOGGGZZZZQQQOHHK.",
    ".KYzzzzzzzXXXZOYYYYYYYYYYGGGGGGGGGGGGGGOOOOOOHHHHOOGGQQQQQOHHHK.",
    "KGYzzzzzzXXXZZOHYYYGGGGGGGGGGGGGOOOOOOOHHHHHHHHKKKOOOOOOOOHHHK..",
    "KGYXzzzzXXXXZZOHGGGGGGGGGOOOOOOOHHHHHHHHHKKKKKK...KHOOOHHHHHK...",
    "KGGXXXXXXXXZZQOHGGGOOOOOOHHHHHHHHHKKKKKKK..........KKHHHHHKK....",
    "KGGXXXXXXZZZQQOHOOOHHHHHHHHKKKKKKK...................KKKKK......",
    "KGGGZZZZZZZQQOHHHHHHHKKKKKK.....................................",
    ".KGGGZZZZQQQOHHKKKKKK...........................................",
    ".KOOGGQQQQQOHHHK................................................",
    "..KOOOOOOOOHHHK.................................................",
    "...KHOOOHHHHHK..................................................",
    "....KKHHHHHKK...................................................",
    "......KKKKK....................................................."
  ] };
  const gem = { x: 14, y: 13, rows: [
    ".................KK............",
    "...............KKVLK...........",
    ".............KKVLLLUK..........",
    "...........KKVLLLLLLUK.........",
    ".........KKVLLLLLLLLUUK........",
    "........KVLLLLLLLLLLLUUKK......",
    ".......KVLLLLLLLLLLLLUUUVK.....",
    "......KVLWLLLLLLLLLLLUUUNVK....",
    ".....KVLWWWLLLLLzzXLLLUUUNVK...",
    "....KVLWWWWWLLzzzXXLLLUUUUNVK..",
    "....KVLLWWWzzzzzXXXLLUUUUUUNVK.",
    "...KVLLLLWzzzzzXXXLLLUUUUUUULVK",
    "..KVLLLzzzzzzXXXXXLLUUUUUUULNVK",
    ".KVLLLLXzzzzXXXXXXLUUUUUULLQNVK",
    "KVLYYYLXzzzzXXXXXXUUUUUULNQQVVK",
    "KVUUULYYYYzzXXXXXXUUUUULNQQQVVK",
    "KVVUUUUUXzYYXXXXXXUUUULNQQQQVVK",
    "KVVVUUUUXXzXYYXXXUUUULQQQQQQVVK",
    ".KVVVUUUXXzXXXYYXUULLQQQQQQQVK.",
    ".KVVVVUUXXXXXXXXYULUQQQQQQQNVK.",
    ".KVVVVVUUXXXXXXUULUQQQQQQQQVVK.",
    ".KVVVVVVUXXXXUUVVUQQQQQQQQQVVK.",
    ".KVVVVVVVXXVVVVVVNQQQQQQQQQVVK.",
    ".KVVVVVVVVVVVVVVVNQQQQQQQQQVVK.",
    ".KVVVUUUVVVVVUUVVNQQQQQQQQVVVK.",
    "..KVVVVVUUUUUVVVVQQQQQQQQVVVK..",
    "..KVVVVVVVVVVVVVVQQQQQQQVVVK...",
    "..KVVVVVVVVVVVVVNQQQQQQVVVK....",
    "..KVVVVVVVVVVVVVNQQQQQVVVK.....",
    "...KVVVVVVVVVVVVNQQQQVVVK......",
    "....KKVVVVVVVVVVNQQQVVVK.......",
    "......KKVVVVVNVVQQQVVKK........",
    "........KKVVVVVNQQVVK..........",
    "..........KKVVVVQVVK...........",
    "............KKVVVVK............",
    "..............KKVK.............",
    "................K.............."
  ] };
  const pearl = { x: -6, y: -6, rows: [
    ".....KKK.....",
    "...KKCCCKK...",
    "..KWWWWCCCK..",
    ".KWWWWWWCCAK.",
    ".KWWWWWWWCCK.",
    "KCWWWWWWWCCZK",
    "KCWWWWWWWCAZK",
    "KCCWWWWWCAAZK",
    ".KCCWWWCAAZK.",
    ".KACCCCAAZZK.",
    "..KAAAAZZZK..",
    "...KKZZZKK...",
    ".....KKK....."
  ] };
  const spirit = { x: 19, y: 8, rows: [
    "...........K...........",
    "..........KGK..........",
    ".........KGYK..........",
    "........KGYYK..........",
    ".......KGGYYGK..K......",
    "......KGGYYYGKKKGK.....",
    ".....KGGGYYYYKGGGK.....",
    ".....KGYYYYYYYYYGK.....",
    "....KYYYYYYYYYYYGK.....",
    "...KYYFFFFYYYYYYYGK....",
    "..KYYYFFFFYYYYYYYYGK...",
    ".KYYYYFFFFYYYYYYYYYGK..",
    ".KYYYYYYYYYYYYYYYYYGOK.",
    "KYYYYYYYYYYYYYYYKKYYOK.",
    "KYYYYYYYKKYYYYYKKWKYOHK",
    "KYYYYYYKKWKYYYYKKKKYOHK",
    "KYYYYYYKKKKYYYYKHHKYOHK",
    "KYYYYYYKHHKYYYYYKKYYOHK",
    "KGYYYYYYKKYYYYYYYPPPOHK",
    "KGYYYPPPPYYYYYYYYPPPHHK",
    "KGGYYPPPPYYYHYHYYYOOHHK",
    ".KGGYYYYYYYYYHYYYOOHHK.",
    ".KOGGYYYYYYYYYYYOOHHHK.",
    "..KOGGGYYYYYYYOOOHHHK..",
    "...KOOGGGOOOOOOOHHHK...",
    "....KOOOOOOOOOHHHHK....",
    ".....KHOOOOHHHHHHK.....",
    "......KKHHHHHHHKK......",
    "........KKKKKKK........"
  ] };
  const wings = { x: 4, y: 4, rows: [
    "..................................................KK.",
    "................................................KKSSK",
    ".KK............................................KSSSSK",
    "KSSKK.........................................KSSSWSK",
    "KSSSSK.......................................KSSSWWSK",
    "KSWSSSK......................................KSSWWWSK",
    "KSWWSSSK....................................KSSWWWSSK",
    "KSWWWSSK...................................KSSWWWWSSK",
    "KSSWWWSSK.................................KSSWWWWCSSK",
    "KSSWWWWSSK...............................KSSSWWWCWSSK",
    "KSSCWWWWSSK..............................KSSWWWCWSSSK",
    "KSSWCWWWSSSK............................KSSWWCCWSSSK.",
    "KSSSWCWWWSSK..........................KKSSWWCWWSSSKSK",
    ".KSSSWCCWWSSK........................KSSSWWCWWSSSSSK.",
    "KSKSSSWWCWWSSKK....................KKSSWWCCWWSWWWSSK.",
    ".KSSSSSWWCWWSSSK..................KSSSWCCWWWWWWWSSK..",
    ".KSSWWWSWWCCWWSSKK...............KSSWCCWWWWWWWWSSSK..",
    "..KSSWWWWWWWCCWSSSK.............KSSWWWWWWWWWWWWSSK...",
    "..KSSSWWWWWWWWCCWSSK............KSSWWWWWWWWWWWSSSK...",
    "...KSSWWWWWWWWWWWWSSK..........KSSSWWWWWWWWWSSSSK....",
    "...KSSSWWWWWWWWWWWSSK..........KSSSWWWWWWWSSSSSSK....",
    "....KSSSSWWWWWWWWWSSSK........KSSSSWWWWWWWCCWSSK.....",
    "....KSSSSSSWWWWWWWSSSK........KSSSSWWWCCCCWWSSK......",
    ".....KSSWCCWWWWWWWSSSSK........KSSSWCCWWWWWSSSK......",
    "......KSSWWCCCCWWWSSSSK.........KSSWWWWWWSSSSK.......",
    "......KSSSWWWWWCCWSSSK...........KSSSSSSSSSSK........",
    ".......KSSSSWWWWWWSSK.............KSSSSSKKKK.........",
    "........KSSSSSSSSSSK...............KKKKK.............",
    ".........KKKKSSSSSK..................................",
    ".............KKKKK..................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 13, 1, 1);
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
      const row = part.rows[Math.floor((j+.5)*part.rows.length/h)];
      for (let i = 0; i < w; i++) {
        const c = row[Math.floor((i+.5)*row.length/w)];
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
    const t = frame % 64;
    paint(triangle);
    paint(gem);
    const gather=pulse(t,7,24,48,61),fly=pulse(t,22,29,46,53);
    if(fly<.8)for(const [x,y] of [[29,7],[7,51],[54,44]]){
      paint(pearl,Math.round(x+(30-x)*gather),Math.round(y+(30-y)*gather));
    }
    if(fly){
      const h=Math.round(6-fly*13+2*Math.sin(t*Math.PI/8));
      stretch(wings,30,24,fly,fly*(.72+.34*Math.cos(t*Math.PI/3)),0,h);
      stretch(spirit,30,24,fly,fly,0,h);
    }
    if(t>18&&t<31)star(30,30,Math.round(10*pulse(t,18,23,24,31)),"Y");
    return canvas;
  };
})();
return manaorbit_iso;
},
function(){
const dualcheck_iso = (() => {
  // 既読になる　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", X: "#3bd7bf", d: "#64ceff",
    z: "#9cffe7", n: "#bcf4ff"
  };
  const speech = { x: -6, y: -26, rows: [
    "..............................................KKKKKKKK.......",
    "............................................KKbbbbbbbbKK.....",
    "..........................................KKbbbbbbbbbbbbKK...",
    "........................................KKbbbbbbbbdbbbbbbbK..",
    "......................................KKbbbbbbbbdbbcbcbcbbK..",
    "....................................KKbbbbbbbbdbbccdcdcdcbbK.",
    "..................................KKbbbbbbbbdbbccddddddddcbbK",
    "................................KKbbbbbbbbdbbccnndddddddddbbK",
    "..............................KKbbbbbbbbdbbccnndddddddddddcbK",
    "............................KKbbbbbbbbdbbccnnddddddddddcddcbK",
    "..........................KKbbbbbbbbdbbccnnddddddddccccccccbK",
    "........................KKbbbbbbbbdbbccnnddddddcdccccccccccbK",
    "......................KKbbbbbbbbdbbccnnddddddccccccccccccccbK",
    "....................KKbbbbbbbbdbbccnnddddddccccccccccccccccbK",
    "..................KKbbbbbbbbdbbccnnddddddccccccccccccccccccbK",
    "................KKbbbbbbbbdbbccnnddddddccccccccccccccccccccbK",
    "..............KKbbbbbbbbdbbccnnddddddccccccccccccccccccccccbK",
    "............KKbbbbbbbbdbbccnnddddddccccccccccccccccccccccccbK",
    "..........KKbbbbbbbbdbbccnnddddddccccccccccccccccccccccccccbK",
    ".........KbbbbbbbbdbbccnnddddddccccccccccccccccccccccccccccbK",
    "........KbbbbbbbdbbccnnWdddddccccccccccccccccccccccccccccccbK",
    ".......KbbbbbbdbbccnnWWddddccccccccccccccccccccccccccccccccbK",
    "......KbbbbbbdbccnnWWddddccccccccccccccccccccccccccccccccccbK",
    ".....KbbbbbbdbccnddddddccccccccccccccccccccccccccccccccccccbK",
    "....KbbbbbbdbccndWWddccccccccccccccccccccccccccccccccccccccbK",
    "...KbbbbbbdbcdnWWddccccccccccccccccccccccccccccccccccccccccbK",
    "...KbbbbbdbcdWWddddccccccccccccccccccccccccccccccccccccccccbK",
    "..KbbbbbdbcdnddddcccccccccccccccccccccccccccccccccccccccccbbK",
    "..KbbbbbdccnWddddccccccccccccccccccccccccccccccccccccccccbbK.",
    ".KbbbbbdbccnWddccccccccccccccccccccccccccccccccccccccccccbbK.",
    ".KbbbbbdbcdWdddccccccccccccccccccccccccccccccccccccccccccbbK.",
    ".KbbbbdbcdnddcccccccccccccccccccccccccccccccccccccccccccbbK..",
    "KbbbbbdbcdWddccccccccccccccccccccccccccccccccccccccccccbbK...",
    "KbbbbbdccnddcccccccccccccccccccccccccccccccccccccdcccccbbK...",
    "KbbbbdbcdddccccccccccccccccccccccccccccccccccccddccccbbKK....",
    "KbbbbdbcdddccccccccccccccccccccccccccccccccccddcccccbbbK.....",
    "KbbbbdbcdddccccccccccccccccccccccccccccccccddccccccbbKK......",
    "KbbbbdbcdddccccccccccccccccccccccccccccccddccccccbbbbK.......",
    "KbbbbdbcddcccccccccccccccccccccccccccccddcccccccccbbK........",
    "KbbbbdbcddcccccccccccccccccccccccccccddcccccccccccbbK........",
    "KbbbbdbcdcccccccccccccccccccccccccccccccccccccccccbbK........",
    "KbbbbdbcdcccccccccccccccccccccccccccccccccccccccccbbbK.......",
    "KbbbbdbcdccccccccccccccccccccccccccccccbbbcccccccccbbK.......",
    "KbbbbdbccccccccccccccccccccccccccccccbbbbbbbcccccccbbK.......",
    "KbbbbdbccccccccccccccccccccccccccccbbbbbbbbbbbcccccbbK.......",
    "KbbbbdbccccccccccccccccccccccccccbbbbbbabbbbbbbbccccbK.......",
    "KbbbbdbccccccccccccccccccccccccbbbbbbKKKKababbbbbbccbbK......",
    "KbbbbdbccccccccccccccccccccccbbbbbbKK....KKKKabbbbbbbbK......",
    "KbbbbdbccccccccccccccccccccbbbbbbKK..........KKabbbbbbK......",
    "KbbbbdbccccccccccccccccccbbbbbbKK..............KKKKabbK......",
    "KbbbbdbccccccccccccccccbbbbbbKK....................KKK.......",
    "KbbbbdbccccccccccccccbbbbbbKK................................",
    "KbbbbdbbcccccccccccbbbbbbKK..................................",
    ".KKbbdbbcccccccccbbbbbbKK....................................",
    "..KaadbbbccccccbbbbbbKK......................................",
    "...KKaadbbbbbbbbbbbKK........................................",
    ".....KKabbbbbbbbbKK..........................................",
    ".......KKabababKK............................................",
    ".........KKKKKK.............................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 35, 1, 1);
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
    const length=pulse(t,8,24,43,52),glow=pulse(t,24,28,37,44);
    paint(speech);
    function tick(x,f){
      const a=Math.min(1,f*2.8),b=Math.max(0,(f-.36)/.64);
      const path=(color,width,dy)=>{
        const y=18-Math.floor(x/2)+dy;
        stroke(x,y,x+Math.round(8*a),y+Math.round(5*a),width,color);
        if(b>0)stroke(x+8,y+5,x+8+Math.round(12*b),y+5-Math.round(22*b),width,color);
      };
      path("a",7,1);
      path(glow>.5?"X":"C",5,0);
      path(glow>.5?"z":"W",3,-1);
    }
    tick(8,1);
    if(length>0)tick(23,length);
    if(glow){
      star(16,17,Math.ceil(4*glow),"n");
      star(43,-12,Math.ceil(5*glow),"n");
    }
    return canvas;
  };
})();
return dualcheck_iso;
}
]);
