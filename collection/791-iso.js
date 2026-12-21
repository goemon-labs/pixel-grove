window.pixelBatch("791-iso",[
function(){
const bruleechef_iso = (() => {
  // ブリュレの菓子職人　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    b: "#2a56ae", s: "#f39964", a: "#202e63", c: "#258ee8",
    t: "#ffdab3", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128", j: "#482333", z: "#9cffe7"
  };
  const chef = { x: -4, y: -3, rows: [
    "..................KKKKKKK....................",
    "................KKKKKKKKKKK..................",
    "...............KKKOOOOOJJKKKKKKKKKKK.........",
    "........KKKKKKKKOOOOOOTTTTJKKKKKKKKKK........",
    "......KKKKKKKKKOOOTTTTOOJJJJOOOOOJJJKKK......",
    ".....KKKOOOOOJOOOTOOOOOOOJJJHOOOOOJJJKKK.....",
    "....KKOOOOOOOOOTTOOOOOOOJJJJHHOOOOJJJJHKK....",
    "...KKOOOOOOOOOTOOOOOOOOOJJJJHHjOOOJJJJHKK....",
    "..KKOOOOOOOOJOOOOOOOOOOJJJJJHHjOOOJJJJHHKK...",
    ".KKJOOOOOOOOJOOOOOOOOOJJJJJHHHjOOOJJJJHHKK...",
    ".KKOOOOOOOOOJJOOOOOOOJJJJJJHHHjOOJJJJJHHjKK..",
    ".KKOOOOOOOOOJJJJOJJJJJJJJJHHHjjOJJJJJHHHjKK..",
    "KKJOOOOOOOOOJJJJJJJJJJJJJHHHHjjJJJJJJHHHjKK..",
    "KKJJOOOOOOOJHJJJJJJJJJJHHHHHjjjJJJJJHHHjjKK..",
    "KKJJJJJOJJJJJHJJJJJJJHHHHHHjjjJJJJJHHHHjjKK..",
    ".KKJJJJJJJJJHJHHHHHHHHHHHjjjjJJJJJHHHHjjKK...",
    ".KKJJJjjJJJJJHHHHHHHHHHHjjjjJJJJHHHHHjjjKK...",
    ".KKHHJJJjjJHHHHHjjHjjjjjjjjHHHHHHHHjjjjKK....",
    "..KKHHHHHHjjHHHjjjjjjjjjjHHHHHHHHjjjOjjKK....",
    "...KKHHHHHHHjjjjjjjjOOOOOOjHHjjjjjOOjKKK.....",
    "....KKjjHOOGGHHjjOOOjjjjjjjjjjHHOOjjjKK......",
    "....KKHJjjjGGOOOHHHHHHHHHOOOOOOOHHHjjKK......",
    "....KKHHJOOOOOOOOOOOOOOOOOJJJJJHHHjjjKKK.....",
    "....KKKHJJJJOOOOOOOOOOOOOOJJJJJjjjjjKjKK.....",
    "....KKHKKJJJJJJJJJJJJJJJJJHHHHHjjjKKjjjKK....",
    "...KKHHHHKKKJJJJJJJJJJJJJJHHHHHKKKjtjjjKK....",
    "...KKHHHHHHtKKKKKKKKKKKKKKKKKKKjjttttjjjKK...",
    "...KKHHHHHttttjjjjjttttjjtttttttttKKtttjKK...",
    "...KKHHHHHtttttjjjtttttKKttttttttKKWKtttKK...",
    "...KKHHHHHtttttjjjttttKKWKtttttttKKKKtttKK...",
    "....KKHHHHstttttjtttttKKKKtttttttKHHKttKK....",
    "....KKHHHHsstttsstttttKJJKttttttttKKtttKK....",
    "....KKHHHHHssssstttttttKKtttttttttPPPPtKK....",
    ".....KKHHHHHHsssstttttttttttttttttPPPPsKK....",
    ".....KKjHHHHHHsssttPPPPPttttttttttttttsKK....",
    "......KKjHHHHHHssstPPPPPttttHtttHttttsKK.....",
    ".....KKKKjHHHHHHsssttttttttttHHHttttsKKKK....",
    "....KKWWWKjjjjHHHssstttttttttttttttsKWWCKK...",
    "...KKWWWWWKKjjjjjjsssstttttttttttssKWWWCCKK..",
    "..KKWWWWWWWWKKjjjjjssssstttttttsssKWWWWCCCKK.",
    "..KKWWWWWWWWWWKKjjjjjsssssssssssKKWWWWWCCCKK.",
    ".KKWWWWWWWWWWCCCKKKKKKKKKKKKKKKKWWWWWWWCCCAKK",
    ".KKWWWWWWWWWWCCCCAWWWWWWSSWWWWCWWWWWWWCCCAAKK",
    ".KKCWWWWWWWWCCCCAAWWWWWWWWSWWWCWWWWWCCCCCAAKK",
    ".KKCWWWWWWWCCCCCAAWWWWWBBWSWWWWCCCCCCCCCAAKK.",
    ".KKCCCWWCCCCCCCAAAWWWWWBBWSWWWWCCCCCCCCAAAKK.",
    "..KKCCCCCCCCCCAAAWWWWWWWWWSWWWWWCCCCCAAAAKK..",
    "..KKCCCCCCCCCAAAAWWWWWWWWWWSWWWWWAAAAAAAKK...",
    "...KKACCCCAAAAAAWWWWWWWWWWWSWWWWWWCAAABKK....",
    "....KKAAAAAAAAACWWWWWWWWBBWSWWWWWWWCCCBKK....",
    ".....KKKKAAACCCCWWWWWWWWBBWSWWWWWWWCCCBKK....",
    "......KKKBCCCCCCWWWWWWWWWWWSWWWWWWWCCCBKK....",
    ".......KKBCCCCCCWWWWWWWWWWWSWWWWWWWCCCBKK....",
    ".......KKBBBBCCCWWWWWWWWWWCCSCCCCCCCCCBKK....",
    ".......KKBBBBBBBBBBCCCCCCCCCSCCCCCCBBBBKK....",
    ".......KKBBBBBBBBBBBBBBBBCCCSCCBBBBBBKKK.....",
    "......KJJKKKBBBBBBBBBBBBBBBBSBBBBBKKKHDK.....",
    ".....KJJJJJJKKKKKKBBBBBBBBBBBBBBKKHHHDDK.....",
    ".....KHJJJJJJJJJHHKKKKKKBBBBBKKKHHHHDDDK.....",
    ".....KHHJJJJJHHHHHHHDDDKKKKKKHHHHHHDDDK......",
    "......KHHHHHHHHHHHDDDDK.KKDHHHHHDDDDDK.......",
    ".......KDHHHHHHDDDDDDK....KKDDDDDDDKK........",
    "........KKKDDDDDDDKKK.......KKKKKKK..........",
    "...........KKKKKKK..........................."
  ] };
  const torch = { x: 7, y: 30, rows: [
    "............KKKK..................",
    "........KKKKRRRRKKKK..............",
    ".......KDDDDDDDDDDDDK.............",
    ".......KDWWWWWWWWWBDDKK...........",
    ".....KKKDBBSSSBBBBWBDDDKK.........",
    "....KKKKKKKKSSBBBBBAABDDDKKK......",
    "...KKFFFFFtsKSBBBBBAAWWBDDDDKKK...",
    "..KKFFFFFFttsKBBBBBAABBWWWBDDDDKK.",
    ".KKFFFFFFFtttsKBBBBAABBBBBWWWBDDDK",
    ".KKFFFFFFFtttsKDDDDDDBBBBBBBBWWBDK",
    "KKtFFFFFFsssssHKDDDDDDDDDBBBBBBBDK",
    "KKttFFFFttttsssKDDdaKDDDDDDDDBBDK.",
    "KKsttttttttssHHKccbaKKKKKDDDDDDDK.",
    ".KKttttttssssHKdccbaK....KKKKDDDK.",
    ".KKssttsssssssKdccbaK........KKK..",
    "..KKssssssHHHKddccbaK.............",
    "...KKHHHHHHHKdddccbaK.............",
    "....KKKKKKKKddddccbaK.............",
    ".....KKKKcddddddccbaK.............",
    "........KcddddddccbaK.............",
    "........KbddddddccbaK.............",
    "........KbccccccbbaaK.............",
    ".........KccccccbbaK..............",
    "..........KKKKKKKKK..............."
  ] };
  const dish = { x: 29, y: 38, rows: [
    "............KKKKKKKKK............",
    "........KKKKWWWWWWWWWKKKK........",
    ".....KKKWWWWWWWWWWWWWWWWWKKK.....",
    "...KKWWWWWGGGGGGGGGGGGGWWWWWKK...",
    "..KWWWWGGGIIIIIIIIIIIIIGGGWWWWK..",
    ".KWWWWGIIIIIIIIIIIIIIIIIIIGWWWWK.",
    "KWWWGIIIIIIIIIIIIIIIIIIIIIIIGWWWK",
    "KWWWIIIIIIIIIIIIIIIIIIIIIIIIIWWWK",
    "KWWWIIIIIIIIIIIIIIIIIIIIIIIIIWWWK",
    "KWWWIIIIIIIIIIIIIIIIIIIIIIIIIWWWK",
    "KWWWGIIIIIIIIIIIIIIIIIIIIIIIGWWWK",
    "KBWWWWGIIIIIIIIIIIIIIIIIIIGWWWWBK",
    "KCBWWWWGGGIIIIIIIIIIIIIGGGWWWWBBK",
    "KCCBBWWWWWGGGGGGGGGGGGGWWWWWBBBBK",
    "KCCCCBBBWWWWWWWWWWWWWWWWWBBBSBBBK",
    "KSCCCCCBBBBBWWWWWWWWWBBBBBSSBBBBK",
    ".KSCCCCCCCCBBBBBBBBBBBSSSSSBBBBK.",
    "..KSCCCCWWCCCCCCCSSSSSSSSSBBBBK..",
    "..KSSSSSCCWWCCCCCCCCCSSSBBBBBBK..",
    "...KKSSSSSSSSSSSSSSSSBBBBBBBKK...",
    ".....KBSSSSSSSSSSSBBBBBBBBBK.....",
    "......KKBBBBBBBBBBBBBBBBBKK......",
    "........KKKKBBBBBBBBBKKKK........",
    "............KKKKKKKKK............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k=(t+28)%72,heat=pulse(k,6,12,42,48),scan=pulse(k,10,42,59,70);
    const x=Math.round(11*scan)-4;
    paint(chef);
    stroke(7,41,15+x,41,7,"S");
    stroke(7,40,15+x,40,5,"W");
    paint(torch,x,1);
    paint(dish,-1);
    for(let i=-11;i<=Math.floor(22*scan)-11;i++){
      const h=Math.round(4*Math.sqrt(1-i*i/130));
      for(let j=-h;j<=h;j++){
        const color=(i*i+j*j)%5===0?"J":j>1?"O":"T";
        dot(44+i,46+j,color);
      }
    }
    if(heat){
      const u=38+x,v=Math.round(40+(6+Math.sin(t*Math.PI/2))*heat);
      const end=Math.round(u+(35+scan*19-u)*heat);
      stroke(u,40,end,v,5,"b");
      stroke(u,40,end,v,3,"d");
      stroke(u,40,end,v,1,"z");
    }
    return canvas;
  };
})();
return bruleechef_iso;
},
function(){
const glasshorse_iso = (() => {
  // ステンドグラスの仔馬　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", i: "#cbb7ff",
    h: "#9c6cfa", g: "#7241b1", Z: "#10959a", d: "#64ceff",
    f: "#49266a"
  };
  const rear = { x: 6, y: 27, rows: [
    "..............KK..........",
    ".............KaaKKKK......",
    "....KK......KaffaaaaKK....",
    "...KaaKKKK..KaffffffaaK...",
    "..KaggaaaaKKafffffffffaK..",
    "..KaggggggaaKfgfffffffaK..",
    ".KagggggggggaKagffffffaK..",
    ".KaghgggggggaKgaafffffaK..",
    ".KagahggggggaKiggaafffaK..",
    ".KaghaagggggaKiggggaafaK..",
    "KaggihhaagggaKgigggaffaK..",
    "KaggihhhhaagaKgigggaffaK..",
    "KagghihhhaggaKgiggaffaK...",
    ".KaghihhhaggaKgigabffaK...",
    ".KaghihhaggaKffgabbbfaK...",
    ".KaghihabggaKffgabbbaK....",
    ".KagghabbbgaKffabbbbaK....",
    ".KagghabbbaKKafbbbbbaK....",
    ".KaggabbbbaKKaaaaaaaaaK...",
    "..KagbbbbbaKKaaddddbaaaK..",
    "..KaaaaaaaaaKaabbbbdbaaaK.",
    "..KaaddddcaaaKabbbbbbaaaaK",
    "..KaaccccdcaaaKbbbbbbbaaaK",
    ".KaaaccccccaaaaKaaaaaaaaaK",
    ".KaaacccccccaaaKaaaaaaaaK.",
    ".KaaaaaaaaaaaaaKaaaaaKKK..",
    "..KaaaaaaaaaaaK.KKKKK.....",
    "...KKKaaaaaKKK............",
    "......KKKKK..............."
  ] };
  const tail = { x: -4, y: 22, rows: [
    "...........aaa........",
    "........aaagggaa......",
    ".......aggggggggaa....",
    "......aggghhggggggaa..",
    ".....aggghiaiihhgggga.",
    ".....agghiaahhhhhhggga",
    "....agghiahadhhhggggga",
    "...agghihadadgggggggga",
    "...agghiahddagggggggga",
    "...agghahdddagaaagggga",
    "...aggiahdddaga..aaaa.",
    "...aggihaddadga.......",
    "...aggihaddadga.......",
    "...aghhhdaaddga.......",
    "...aghhhdadddga.......",
    "...aghhaaddddga.......",
    "...aghahgdddgga.......",
    "..agaagggdgggga.......",
    "..aaggggggggga........",
    ".agggggggggaa.........",
    ".agggggggaa...........",
    "aggggaaaa.............",
    ".aaaa................."
  ] };
  const foal = { x: 8, y: 3, rows: [
    ".....................................K..............",
    "..................KK................KaKK............",
    ".................KaaKK.............KagaaK...........",
    "................KaaaaaKK..........KaggggaK..........",
    "................KaabaaaaKKKKKKKKKKKaggggaK..........",
    "................KaabbbaaaaaaaaaaaaagggggaK..........",
    "...............KaabbhbbbaaHHHHHHHHaaggigaK..........",
    ".............KKHaabbhhbbbHOOOOOOOOHHaaiggaK.........",
    "............KHHOaabbhhhhHOOOOGGGOOOOHHaggaK.........",
    "...........KHOOOababhhhhHOOGGGYYYYGGOOHaaaK.........",
    "............KHOOOaabbhhHOGGGYYGGGGGGGOOHHaK.........",
    ".............KHHOOaabbHOGGYYGGGGGGGGGGOOOHaK........",
    ".............KHOOOGaabHOGGGGGGGGGGGOGGGOOOHaK.......",
    "...........KKHOOGGadbaHOGGGGOOOGGGGOOOGGOOHaK.......",
    "..........KHHOGGYYaddaHOOOOOHHOOOGGOOOOOOOHaK.......",
    ".........KHOOGYYGaddddHOOHHHcqqqOOOOHHHOOOHaK.......",
    "........KHOOOOOOHadddddHHcccqqWWqHOOHccHHOHaK.......",
    ".........KHHOOHHGaddddddacccqqWWqcHHcccccHaaK.......",
    "..........KKHOOGGaddddddcacqqqqqqqacccaaaaaaaKK.....",
    "..........KHOGGYYacdddddcacqdqqqqqacaahhhhhaaaaK....",
    "........KKHOGYYGGacdddhdccaqqqqqqqaaiiiiiihhhaaaK...",
    ".....KKKHHOYYGGGGaccddhhcacaqZZZqaiiiiigiiiihhhaaK..",
    "....KHHHOOYGGGGGGGacccdhacccqZZZqhiiiiiigiiiihhgaaK.",
    "...KHOOOOGGGGGGGGOabcccaPPPPPqqqahiiiiiiigiqqqhgaaK.",
    "...KcHOOOOOOGGGOOOOabcacPPPPPccahhiiiiiiigiqqqhgfaaK",
    "..KcccHOOOOOOOOOOOHcabbchhhhhhhahhhiiiiiiigqqqggfaaK",
    ".KbccddHHOOOOOOOOHaccabbbhhhhhhahhhhhhhhhhhggggffaaK",
    ".KbcdddddHHHHHHHHbacccaabhhhhhhhahhhhhhhhhhhggggaaK.",
    "KbbccccaaaaacccccbaccccaaaaahhhhaghhhhhhhhhaafffaaK.",
    "KbaaaaacccacaacccbbacaaabaaaaaaahaggaaaaaaagfffaaK..",
    "KbccccccccacccaacbbaaaaaaaabaaaaaaaagggggffffaaaK...",
    "KbcccccccaccccccaabaabbacaaaababbbaaaafffffaaaaK....",
    "KgbccccccacccccccbaaabcddddaaababbbhaaaaaaaaaKK.....",
    ".KbccccccacccccaaaaabcdccccccaababhhffaaaaaKK.......",
    ".KgccccccacccaahhhaabdcccccccaabbahhfffaaKK.........",
    "..KggcccacaaahhhhhaabaccccccbaabhhhafffaaK..........",
    "...KghhcaahhhhhhhhaabcccccccbaahhhggaafaaK..........",
    "....KgghhhhhhhhhhaabbdcccccbbaahhgggaffaaK..........",
    ".....KfgghhhhhhhhaabbdccccaabaagigggaffaaK..........",
    "......KKffgghhhhhaabbcdcccabbaagiggaffaaK...........",
    "........KKffffhhhhaabcdcccabbaagigabffaaK...........",
    "..........KKKKffffaabcdccabbaaffgabbbfaaK...........",
    "..............KKKKaabcdcabbbaaffgabbbaaK............",
    ".................KaabbcabbbbaaffabbbbaaK............",
    ".................KaabbcabbbaaaafbbbbbaaK............",
    ".................KaabbabbbbaaaaaaaaaaaaaK...........",
    "..................KaabbbbbbaaaaaddddbaaaaK..........",
    "..................KaaaaaaaaaaaaabbbbdbaaaaK.........",
    "..................KaaaddddcaaaaabbbbbbaaaaaK........",
    "..................KaaaccccdcaaaabbbbbbbaaaaK........",
    ".................KaaaaccccccaaaaaaaaaaaaaaaK........",
    ".................KaaaacccccccaaaaaaaaaaaaaK.........",
    ".................KaaaaaaaaaaaaaaaaaaaaaaaK..........",
    "..................KaaaaaaaaaaaaaKaaaaaKKK...........",
    "...................KaaaaaaaaaaaK.KKKKK..............",
    "....................KKKaaaaaKKK.....................",
    ".......................KKKKK........................"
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
    const rearUp=pulse(t,6,17,25,38);
    const angle=-.34*rearUp,sway=.14*Math.sin(t*Math.PI/16)+rearUp*.33;
    paint(rear);
    turn(tail,14,29,sway*180/Math.PI,3);
    turn(foal,17,33,angle*180/Math.PI,0,0,true);
    const facets=[[38,32],[31,30],[24,34],[16,30],[7,29],[4,37]];
    facets.forEach(([u,v],i)=>{
      const f=Math.abs(t-19-i*4);
      if(f>3)return;
      const a=i<4?angle:sway,cx=i<4?17:14,cy=i<4?33:29;
      const x=cx+Math.round((u-cx)*Math.cos(a)-(v-cy)*Math.sin(a));
      const y=cy+Math.round((v-cy)*Math.cos(a)+(u-cx)*Math.sin(a));
      star(i<4?x:x+3,y,4-f,"W");
    });
    return canvas;
  };
})();
return glasshorse_iso;
},
function(){
const salamander_iso = (() => {
  // 川のオオサンショウウオ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    T: "#ea9647", d: "#64ceff", J: "#aa5128", j: "#482333",
    k: "#211428", n: "#bcf4ff"
  };
  const tail = { x: 0, y: 5, rows: [
    ".K............................",
    "KjK...........................",
    "KjjK..........................",
    "KjjjK.........................",
    "KjHjKK........................",
    "KjHHjjKK......KKKKK...........",
    "KjjHJJjjKKKKKKjjjjjKK.........",
    ".KjHHJJJJHHHHHJJJJJjjKK.......",
    ".KjjHHJKKKOOOOOOOOJJJjjKK.....",
    "..KjHHJKKKJJJJJJKKKOOJJjjK....",
    "..KjjHHKKKJJJJJKKKKKJJJJJjK...",
    "...KjjHHJJJJHHHHKKKJJJJJJHjK..",
    "....KjjjHHHHHHHHHHHJJJJJJHHjK.",
    ".....KKjjjjjjjjjjjHHHHHJJHHjjK",
    ".......KjjjjjjjjHHjHHHHHHHHHjK",
    "........KKKKKKKKjjHjjHHHHHHjK.",
    "................KjjHHjHHHHHjK.",
    ".................KjjjHHHHHjjK.",
    ".................KjjjjHHHHjjK.",
    "..................KjjjjjHjjK..",
    "...................KjjjjjjjK..",
    "....................KjjjjjjK..",
    ".....................KKjjjK...",
    ".......................KKjK...",
    ".........................K...."
  ] };
  const feet = { x: 7, y: 5, rows: [
    "..............................K....................",
    "......................KKKKKK.KHK...................",
    ".................KKKKKHHHHHHKHHHK..................",
    "................KHHHHJJJJJJHHHHK...................",
    "...............KJJJJJJJJJJHHHHHK...................",
    "...............KJJJJJJJJJHHHHHHHK..................",
    "..............KJJJjJJJJHHHHHHHHK...................",
    "..............KJJjjjHHHHjjjHHHHK...KKKK............",
    ".............KJJJJjHjjjjjjjKHHHHK.KHHHHKKKK.....K..",
    ".............KJJJJHHjjjKKKK.KKHK.KJJJJHHHHHKKK.KHK.",
    "............KjJJJHHjKKK.......K.KJJJJJJJJJHHHHKHHHK",
    "............KJJJJHHjK..........KJJJJjJJJJJJJJHHHHK.",
    "............KJJJJHHjK.........KJJJJjjjJJJJJJHHHHHK.",
    "...........KJJJJHHjK..........KJJJJHjHHHJJJHHHHHHHK",
    "...........KJJJJHHjK.........KJJJJHHjjjjjHHHHHHHHK.",
    "..........KjJJJHHjK.........KJJJJJHHjKjjjjjjjHHHHK.",
    "..........KjJKKKHjK........KJJJJJHHjK.KKKKjjjKHHHHK",
    "...........KKHHHKK........KJJJJJHHjjK.....KKK.KKHK.",
    ".........KKHJJJHHK........KJJJJHHjjK............K..",
    ".......KKHJJJJJHHK.......KjJJJHHjjK................",
    ".....KKHJJJJJJJHHjK.......KjHHHjjK.................",
    "....KHJJJJJJJJHHjK.......KKKjjjjK..................",
    "...KJJJJJJJJHHHjjK......KHHHKjKK...................",
    "..KJJJJJJJHHHjjjK......KJJJHHK.....................",
    "..KJJJJJHHHjjjKK.......KJJJHHK.....................",
    ".KjJJjHHHjjjKK........KJJJJHHjK....................",
    ".KjJjjjHHjKK..........KJJJJHHjK....................",
    ".KjJJjJHHK...........KJJJJHHjK.....................",
    "..KjJJJHHjK..........KJJJJHHjK.....................",
    "..KjJJJHHjK.........KJJJJHHjK......................",
    "..KjJJHHHjK.........KJJJJHHjK......................",
    "..KjHHHHHjK........KJJJJHHjK.......................",
    ".KHHHHHHHHHK.......KJJJJHHjK.......................",
    "KHHHHHHHHHHHK.....KjJJjJJHHK.......................",
    ".KHHKHHHKHHK.......KjjjjJJHHK......................",
    "..KK.KHK.KK........KjjjJJJHHK......................",
    "......K.............KjjJJJJHHK.....................",
    ".....................KjJJJJJHHK....................",
    "......................KjJJJHHHK....................",
    "......................KjjHHHHHjK...................",
    "......................KHHHHHHHHHK..................",
    ".....................KHHHHHHHHHHHK.................",
    "......................KHHKHHHKHHK..................",
    ".......................KK.KHK.KK...................",
    "...........................K......................."
  ] };
  const back = { x: 13, y: 13, rows: [
    "......KKKKKKKKKKK................",
    "....KKJJJJJJJJJJJKKK.............",
    "...KJJJJJJOOOOOOOJJJKK...........",
    "..KJJJJJJJOOOOOOOOOJJJK..........",
    ".KHJJJJJTTTKTTOOOOOOOJJKK........",
    ".KJJJJKKKJKKKOTTKKKOOOJJJK.......",
    ".KJJJKKKKKJKOOOKKKKKOOJJJJK......",
    "KHJJKKKKKKKJOOOKKKKKOOJJJJJK.....",
    "KHHJJKKKKKJJJJOKKKKKOOJJJJJJK....",
    "KHHJJJKKKJJJJJJJKKKJJJJJJJJJJK...",
    ".KHHHJJJJJJJJJJJJJJJJJJJJJJJJJK..",
    ".KHHHJJJJJJKKKJJJJJJJJJJJJJJJJK..",
    ".KHHKKKJJJKKKKKJJJJJJJJJJJJJJJHK.",
    "..KHKKKJJJKKKKKJJJJJJJJJJJJJJJHK.",
    "..KjKKKHHJKKKKKJJJJJJJJJJJJJJJHK.",
    "...KHHHHHHJKKKJJJJJJJJJJJJJJJJHHK",
    "....KHHjHHHHJJJJJJJJJJJJJJJJJHHHK",
    ".....KjHjjKKKHHJJKJJJJJJJJJJHHHHK",
    "......KjHKKKKKjjKKKHJJJJHHHHHHHK.",
    ".......KjjKKKHHHHKHHHHHHHHHHHHHK.",
    "........KKjHHHHHHHHHHHHHHHHHHHjK.",
    "..........KjjjHHHHHHHHHHHHHHHjK..",
    "...........KKjjjjHHHHHHHHHHjjK...",
    ".............KKKjjjjjjjjjjjKK....",
    "................KKKKKKKKKKK......"
  ] };
  const jaw = { x: 29, y: 26, rows: [
    ".........KKKKKKKKKKK.........",
    "......KKKTTTTTTTTTTJKKK......",
    "....KKTTTTTTHHHTTTTTTJJKK....",
    "...KTTTTTHHHHHHHHHTTTTJJHK...",
    "..KTTHHHHHHHHHHHHHHHHHJJJHK..",
    ".KTHHHHHHHHHHHHHHHHHHHHHHHHK.",
    "KTTTHHHHHHHHHHHHHHHHHHHHHHHjK",
    "KTTTTHHHHHHHHHHHHHHHHHHHHHHjK",
    "KTTTTTHHHHHHHHHHHHHHHHHHHHHjK",
    "KJTTTTTHHHHHHHHHHHHHHHHHHHjjK",
    "KJJTTTTTHHHHHHHHHHHHHHHHHjjjK",
    ".KJJJJJTTHHHHHHHHHHHHHHHHjjK.",
    "..KHJJJJJTTHHHHHHHHHHHHjjjK..",
    "...KHHHHJJJTTTTHHHHHHTTjjK...",
    "....KKjHHHHHHHHTTTTTTjjKK....",
    "......KKKjjjjjjjjjjjKKK......",
    ".........KKKKKKKKKKK........."
  ] };
  const face = { x: 27, y: 16, rows: [
    "...........KKKKKKKKKKK...........",
    "........KKKJJJJJJJJJJJKKK........",
    "......KKJJOOOOOOOOOJJJJJHKK......",
    ".....KJOOOOTTkkkOOOOOOGGGGOK.....",
    "....KJOOOTTOkkkkkOOOOGGGkkkHK....",
    "...KJOOTTOOOOkkkOOOOOGGkkWWkHK...",
    "..KJOOOkkkOOOOOOOOOOOGGkkWWkHHK..",
    ".KJJOOkkkkkOOOOOOOOOOOGkkkkkJHHK.",
    ".KJJOOOkkkOOOOOOkkkkkHOGkkkjJJHK.",
    "KJJJOOOOGGGGOOOOkkkkkOHHHjjJJJJHK",
    "KJJJJOOGGGkkkHkkkkkkkOOOJJJkkkJHK",
    "KJJkkkOGGkkWWkkkOOOOOOOOJJJkkkJjK",
    "KJJkkkOGGkkWWkkkOOOOOOOkJJJkkkJjK",
    "KJHkkkJOGkkkkkOOOOOOOOkkkJJJJJHjK",
    "KJJHHJJHOGkkkjOOOOOJJJJkJJJJJHHjK",
    "KHJHHHHHHHHjjJJJJJJJJJJJJJJHHHHHK",
    ".KHJHHHHHHHHHHHHJJJJJJJJJJHHHHHHK",
    ".KHHHHHHHkHHHHHHHHHHJJJJHHHHHJHK.",
    "..KHHHHJkkkHHHHHHHHHHHHHHHHJJHK..",
    "...KHHHHHkJJJHHHHHHHHHHHHJJHjK...",
    "....KHHHHHHHHJJJJJJJJJJJJHjjK....",
    ".....KjjjjHHHHHHHHHHHHHHjjjK.....",
    "......KKjjjjjjjjjjjjjjjjjKK......",
    "........KKKjjjjjjjjjjjKKK........",
    "...........KKKKKKKKKKK..........."
  ] };
  const throat = { x: 30, y: 26, rows: [
    "........KKKKKKKKKKKK.......",
    "......KKMKKKKKKKKKKKKK.....",
    "....KKMKKKKKKKKKKKKKKKK....",
    "...KMMKKKKKKKKKKKKKKKKKK...",
    "..KMMKKKKKKKKKKKKKKKKKKKK..",
    ".KMMKKKKKKKKKKKKKKKKKKKKKK.",
    "KMMMKKKKKKKKKKKKKKKKKKKKKjK",
    "KMMMKKKKKKKKKKKKKKKKKKKKKjK",
    "KMMMKMMKKKKKKKKKKKKKKKKKKjK",
    "KMMMKKMMMMMKKKKKKMMMMMKKKjK",
    "KMMMMKMMMRRRRMMMMMMRRMKKjjK",
    ".KMMMMKMRRRRPPPPPPRRRRMjjK.",
    "..KMMMMMMRRRRRRRRRRRRMMjK..",
    "...KjMMMMMMMMRRRRRRMMMMK...",
    "....KKjjjjjjjMMMMMMjjKK....",
    "......KKjjjjjjjjjjjKK......",
    "........KKKKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 17, 1, 1);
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
    const open=pulse(t,8,20,27,35),a=t*Math.PI/28;
    each(tail,(x,y,c,i)=>{
      const shift=Math.round((1-i/tail.rows[0].length)*7*Math.sin(a*2+i/4));
      dot(x,y+shift,c);
    });
    paint(feet);
    paint(back);
    turn(jaw,32,31,.36*open*180/Math.PI,0,0,true);
    if(open){
      const gape=Math.round(7*open);
      each(throat,(x,y,c)=>{
        if(y<=33+gape-Math.round(Math.pow((x-44)/5,2)))dot(x,y,c);
      });
    }
    turn(face,31,27,-.21*open*180/Math.PI,0,0,true);
    if(open>.4)for(let i=0;i<3;i++){
      const f=((t+i*4)%12)/12;
      const x=61-Math.round(f*12),y=34+i*3;
      stroke(x,y,x+3,y+i-1,2,"d");
      dot(x+1,y,"n");
    }
    return canvas;
  };
})();
return salamander_iso;
},
function(){
const windsock_iso = (() => {
  // 風を読む吹き流し　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828"
  };
  const post = { x: -3, y: -3, rows: [
    ".....KKKKK................",
    "...KKKKKKKKK..............",
    "..KKKYYYGGKKK.............",
    ".KKGYYYYYGGOKK............",
    ".KKYWWWYYGGGKK........K...",
    "KKGYWWWYGGGGOKK......KKK..",
    "KKGYYYYGGGGGOKK.....KKOKK.",
    "KKGGGGGGGGGGOKK....KKOOOKK",
    "KKGGGGGGGGGOHKK...KKOOOHKK",
    "KKGGGGGGGGOOHKK..KKOOOHHKK",
    ".KKGGGGGOOOHKK..KKOOOHHKK.",
    ".KKHOOOOOHHHKK.KKOOOHHKK..",
    "..KKKHHHHHKKK.KKOOOHHKK...",
    "...KCKKKKKBK.KKOOOHHKK....",
    "...KKKKKKKKKKKOOOHHKK.....",
    "..KKYYGGGYYKKOOOHHKK......",
    ".KKGGGGGGGGGKOOHHKK.......",
    "KKGGGGGGGGGGGKHHKK........",
    "KKGGGYYGGGGGHKHKK.........",
    "KKGGGYYGGGGOHKKK..........",
    "KKGGGYYGGGGOHKK...........",
    "KKOGGYYGGGGOOKK...........",
    "KKOOOOGGGGOOHKKK..........",
    ".KKGGGOOOOOHKOOKK.........",
    "..KKGGGGGOOKHOOOKK........",
    "...KKKKKKKKKHHOOOKK.......",
    "...KCAWWCSBKKHHOOOKK......",
    "...KCAWWCSBKKKHHOOOKK.....",
    "...KCAWWCSBK.KKHHOOOKK....",
    "...KCAWWCSBK..KKHHOOOKK...",
    "...KCAWWCSBK...KKHHOOOKK..",
    "...KCAWWCSBK....KKHHOOOKK.",
    "...KCAWWCSBK.....KKHHOOOKK",
    "...KCAWWCSBK......KKHHOHKK",
    "...KCAWWCSBK.......KKHHHKK",
    "...KCAWWCSBK........KKKKK.",
    "...KCAWWCSBK.........KKK..",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KCAWWCSBK..............",
    "...KBCCCCSDK..............",
    "...KBSSSSBDK..............",
    "....KSSSSBK...............",
    ".....KKKKK................"
  ] };
  const fabric = { x: -1, y: 3, rows: [
    ".KKKK........................................",
    "KEEEEKK......................................",
    "KEEEEEEKKKK..................................",
    "KEEEEEEEEEEKKKKKK............................",
    "KRRRREEEEEEBBBBBBK...........................",
    "KRRRRRREEEEBBBBBBKKKKKK......................",
    "KPPPPPPRRRRBBBBBBBBEEEEKKKKK.................",
    "KPPPPPPPPPPCCCCCCBBEEEEEEEEBK................",
    "KPPPPPPPPPPWWWWWWCCEEEEEEEEBBKKKKKK..........",
    "KPPPPPPPPPPWWWWWWCCRRRRRRRRCBBBBBBBKKK.......",
    "KPPPPPPPPPPWWWWWWWWPPPPPPPPWCBBBBBBEEEKKK....",
    "KRRRRRRPPPPWWWWWWWWPPPPPPPPWWCCCCCCEEEEEEKKK.",
    "KRRRRRRRRRRWWWWWWWWPPPPPPPPWWWWWWWWRRREEEEPBK",
    "KRRRRRRRRRRCCCCCCWWPPPPPPPPWWWWWWWWPPPRRREPBK",
    "KRRRRRRRRRRCCCCCCCCRRRRRRRRCWWWWWWWPPPPPPPPBK",
    "KRRRRRRRRRRCCCCCCCCRRRRRRRRCCCCCCCCPPPPPPPRBK",
    "KRRRRRRRRRRAAAAAACCRRRRRRRRCCCCCCCCRRRPPPPRBK",
    "KRRRRRRRRRRAAAAAAAARRRRRRRRACCCCCCCRRRRRRRRBK",
    "KRRRREERRRRAAAAAAAARRRRRRRRAAAAAAAARRRRRRRRBK",
    "KEEEEEEEEEEAAASAAAARRRREEEEAAAAAAAARRRRRRRRBK",
    "KEEEEEEEEEEESSSSSAAAEEEEEEEEAASAAAAAEERRREEBK",
    "KEEEEEEEEEEESSSSSSSSEEEEEEEEASSSSSSSEEEEEEEMK",
    "KEEEEEEEEEEESSSSSSSSEEEEEEEESSSSSSSSEEEEEEMMK",
    "KEEEEEEEEEEESSSSSSSSEEEMMMMMSSSSSSSBBMEEEMMMK",
    "KEEEEMMEEEEMMBBBBSSSSMMMMMMMMBBBBBBBBBMMMMMMK",
    "KMMMMMMMMMMMMBBBBBBBBMMMMMMMMMBBBBBKKKMMMKKK.",
    "KMMMMMMMMMMMMMBBBBBBBBMKKKKKMKKKKKK...KKK....",
    "KMMMMKKMMMMKKKKKKKKKKKK.....K................",
    ".KKKK..KKKK.................................."
  ] };
  const hoop = { x: 10, y: 2, rows: [
    "....KKKKK......",
    "...KGGGOOK.....",
    "..KYYYYGOOK....",
    "..KYYYWYGOOK...",
    ".KYYYWHHHOOK...",
    ".KYYWYHKKHOOK..",
    ".KYYWHKKMMHOK..",
    "KYYWYHKMMMMOOK.",
    "KYYWYKKMMMMHOK.",
    "KYYYHKKMMMMHOK.",
    "KYYYHKKMMMMMOHK",
    "KYYYHKKMMMMMOOK",
    "KYYYHKKMMMMMHOK",
    "KYYYHKKMMMMMHOK",
    "KGYYHKKMMMMMHOK",
    "KGYYHKKMMMMMHOK",
    "KGYYHKKMMMMMHOK",
    "KGYYHKKMMMMMHOK",
    "KHGYHKKMMMMMHOK",
    "KHGYYHKMMMMMHOK",
    "KHGGYHKMMMMMHOK",
    ".KGGGHKKMMMMHHK",
    ".KHGGHKKMMMMOHK",
    ".KHGGGHKMMMMOHK",
    "..KHOGHKKMMHHK.",
    "..KHGOGHKKOOHK.",
    "...KHGOGOOHHK..",
    "...KHHGOGOHHK..",
    "....KHHHHHHK...",
    ".....KKHHHK....",
    ".......KKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const wind=.5+.5*Math.cos(t*Math.PI/36);
    paint(post);
    const width=Math.round(26+wind*14);
    let previous=0;
    for(let i=0;i<width;i++){
      const f=i/(width-1);
      const col=i===width-1?fabric.rows[0].length-1:1+Math.round(f*(fabric.rows[0].length-3));
      const drop=Math.round((1-wind)*24*f**1.35+f*3*Math.sin(t*Math.PI/9-5*f));
      for(let j=0;j<fabric.rows.length;j++){
        const c=fabric.rows[j][col];
        if(c===".")continue;
        const x=21+i,y=fabric.y+j+drop;
        if(c==="K"&&Math.abs(previous-drop)>1)line(c,x,y,x,y+Math.sign(previous-drop));
        dot(x,y,c);
      }
      previous=drop;
    }
    paint(hoop,2);
    return canvas;
  };
})();
return windsock_iso;
},
function(){
const kamameshi_iso = (() => {
  // きのこの釜飯　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    o: "#ff6b22", V: "#154336", N: "#237942", U: "#4db349",
    T: "#ea9647", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128"
  };
  const pot = { x: 2, y: 14, rows: [
    "......................KKKKKKKKKKK......................",
    ".................KKKKKKKKKKKKKKKKKKKKK.................",
    "..............KKKKKKKKAAAAAAAAAAAKKKKKKKK..............",
    "............KKKKKAAAAKKKKKKKKKKKKKAAAAKKKKK............",
    "..........KKKKAAAKKKKKKKKKKKKKKKKKKKKKAAAKKKK..........",
    ".........KKKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKKK.........",
    "........KKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKK........",
    ".......KKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKK.......",
    "......KKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKK......",
    ".....KKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKK.....",
    "....KKKAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAKKK....",
    "...KKKAAKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAKKK...",
    "..KKAKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKAKK..",
    ".KKAAKBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBKAAKK.",
    ".KKAAKSBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBqKAAKK.",
    "KKAAAKSBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBqKAAAKK",
    "KKAAAKSSBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBqqKAAAKK",
    "KKSSSKDSSBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBqqqKSSSKK",
    "KKSSSKDSSBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDqqqKSSSKK",
    "KKSSSSKDSBBBBBKKKKKKKKKKKKKKKKKKKKKKKKKKKBBDDDqqKSSSSKK",
    "KKBSSSKDDBBBBBBBBKKKKKKKKKKKKKKKKKKKKKBBBDDDDDqqKSSSqKK",
    "KKDSSSSKDDBBBBBBBBBBBKKKKKKKKKKKKKBBBBSSSDDDDqqKSSSSqKK",
    "KKDBSSSSKDSSBBBBBBBBBBBBBBBBBBBBBBSSSSSSSDDqqqKSSSSqqKK",
    ".KKDBBSSSKSSSSBBBBBBBBBBBBBBBBBBBBSSSSSSSqqqqKSSSDqqKK.",
    ".KKDDDSSSSKKSSSSSBBBBBBBBBBBBBBBBBSSSSDDDqqKKSSSDqqqKK.",
    "..KKDDBSSSSSKKSSSSSSSSBBBBBBBBBBBSDDDDDDDKKSSSDDqqqKK..",
    "...KKKBBBSSSSSKKKSSSSSSSSSSSSSSSSSDDDDKKKSSBDDqqqKKK...",
    "....KKKBBBBBSSSSSKKKKKSSSSSSSSSSSKKKKKSSBBBqqqqqKKK....",
    "......KKKBBBBBBSSSSSSSKKKKKKKKKKKSSBBBBBDDDqqqKKK......",
    ".......KBKKKBBBBBBBBSSSSSSSSSSSSSSSDDDDDDDDKKKqK.......",
    "........KBBBKKKBBBBBBBBBBBBBBBBBBBBDDDDDKKKqqqK........",
    "........KDBBBBBKKKKKBBBBBBBBBBBBBBBKKKKKqqqqqqK........",
    ".........KDBSAABBBBBKKKKKKKKKKKKKKKDDDDqqqqqqK.........",
    "..........KDBAABBBBBBBBBBBBDDDDDDDDDDqqqqqqqK..........",
    "...........KDBSDDDDDDDDDDDDDDDDDDDDqqqqqqqqK...........",
    "............KKBSBDDDDDDDDDDDDDDDqqqqqqqqqKK............",
    "..............KKSBBBDDDDDDDDqqqqqqqqqqqKK..............",
    "................KKqqqqqqqqqqqqqqqqqqqKK................",
    "..................KKKqqqqqqqqqqqqqKKK..................",
    ".....................KKKKKKKKKKKKK....................."
  ] };
  const rice = { x: 11, y: 15, rows: [
    ".......................HHH...........",
    "....................HHHTTOHHH........",
    "...............WWWWHOTTIIIOOJH.......",
    ".........WWWWWWWWWWHTIITTTOOJH.......",
    ".......WWWFWWWWWHHHOTTTTOOOJJJH......",
    ".....WVVWWHHHHHHTTOHHHOOOOJJJHII.....",
    "...WVVNHHHTTHOTTIIIOOJHHHHHJJHFJFI...",
    "..VVNUHOTTIIHTIITTTOOJHJJJHHHFJoJII..",
    ".VNUUNHTIITHOTTTTOOOJJJHIIHWJJoToJJI.",
    "WWVNUHOTTTTOHOOOOOOJJJHIIHGJJTToTooJO",
    "WFWVNNHOOOOOHJHHHHHHJJHIIHGGOJoooTooJ",
    "WIWVNNHJHHHHHHHIJJJHHHIIIHGGOJoooooJO",
    "FWWWVNNHHIJJJHHWIIIHYYHHHGGGOOJooooJO",
    "FFIIWVJJHWIIIHHWIIHGYYYYGGGOOOJoooJOO",
    ".FFFFJoTHWIIHJHIIIHGGGGGGGOOOOJJJJII.",
    "..FFJoToHIIIHoHIIIHJIIGGGOIIOJFWOOOF.",
    "...IFJooHIIIHJNHHHNJOOIIIIOOOJIOOO...",
    ".....JoooHHHoJNNNUUNJJOOOOOJJOOO.....",
    "......JJJoooJVNNNNNNNVJJJJJOOO.......",
    ".........JJJOOVVVNNNVFOOOOOO.........",
    "...............OOVVVOO..............."
  ] };
  const cover = { x: 6, y: 7, rows: [
    "...............................KK..............",
    ".............................KKHHKK............",
    "...........................KKHHIIHHKK..........",
    ".........................KKHHIITIIIHHKK........",
    "..................KKKKKKKHHIITTIIIIIIHHK.......",
    ".............KKKKKTTIIIHHIITTIIIIIIIITTHK......",
    "..........KKKIIIIIIIIHHIITTIIIIIIIITTOOHK......",
    ".......KKKIIIJJIIIIHHIITTIIIIIIIITTOOOOHK......",
    "......KTIIIIIIIJJHHIITTIIIIIIIITTOOOHOOHK......",
    "....KKITTTTTTTTHHIITTIIIIIIIITTOOOHHOOOHTKK....",
    "...KTTJIITTTTHHIITTIIIIIIIITTOOOHHOOOHHHTTTK...",
    "..KTTTTJJIIHHIITTIIIIIIIITTOOOHHOOOHHHHHTTTTK..",
    ".KTTTTTTTHHIITTIIIIIIIITTOOOHHOOOHHHHHHTTTTTTK.",
    ".KTTTTTHHIITTIIIIIIIITTOOOHHOOOHHHHHHHJIITTTTK.",
    "KTITTTHTITTIIIIIIIITTOOOHHOOOHHHHHHHHTTJJIITTTK",
    "KTJIITHJTTIIIIIIITTOOOHHOOOHHHHHHHHTTTTTTJJIITK",
    "KTTJJIHJJJTTIIITTOOOHHOOOHHHHHHHHIITTTTTTTTJJTK",
    "KTTTTJHJJJJJTTTOOOHHOOOHHHHHHTHTTJJIITTTTTTTTTK",
    "KTTTTTHJJJJJJIOOHHOOOHHHHHHTHHTTTTTJJIITTTTTTTK",
    "KOTTTTHHJJJJJIOOOOOHHHHHHIHHTTTTTTTTTJJIITTTTHK",
    "KOITTTHHHHJJJIOOOHHHHHHTHHJIITTTTTTTTTTJJITTIHK",
    "KJOTTITHHHHHJIOHHHHHHHHHTTTJJIITTTTTTTTTTJTTHHK",
    "KJOOIOIIHHHHHHHHHHHOOOOOOOOOOJJIIOOOOOOOOOIHHHK",
    ".KJOIIOOIIHHHHHHHJJIIOOOOOOOOOOJJIIOOOOOOJJHHK.",
    ".KJJIIIIOOIIHHHOOOOJJIIOOOOOOOOOOJJOOOOIJJJHHK.",
    "..KJJOIIIIOOOIIIIOOOOJJIIOOOOOOOOOOOOOJJJHHHK..",
    "...KJOOIIIIIIIOOOIIIIIIIIIIOOOOOOIOOOOJJHHHK...",
    "....KKOOOOIIIIIIIIIIOOOOOOOIIIOOOOOOOHHHHKK....",
    "......KOOOOOOIIIIIIIIIIIIIIIIIOOOOJJJHHHK......",
    ".......KKKOOOOOOOOIIIIIIIIIIIOJJJJJJJKKK.......",
    "..........KKKOOOOOOOOOOOOOOOOOJJJJKKK..........",
    ".............KKKKKOOOOOOOOOOOKKKKK.............",
    "..................KKKKKKKKKKK.................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 19, 1, 1);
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
    const k=(t+28)%72,off=pulse(k,5,24,45,64);
    paint(pot);
    paint(rice);
    if(off>.6){
      for(let i=0;i<3;i++){
        const f=((k+i*8)%24)/24,y=21-Math.round(f*16);
        for(let j=0;j<6;j++){
          const x=34+i*6+Math.round(1.5*Math.sin(j*.7+f*8));
          line("C",x,y+j,x+2,y+j);
          line("W",x,y+j,x+1,y+j);
        }
      }
    }
    turn(cover,29,24,-.28*off*180/Math.PI,-Math.round(14*off),-Math.round(15*off),true);
    return canvas;
  };
})();
return kamameshi_iso;
},
function(){
const punchmachine_iso = (() => {
  // 町角のパンチングマシン　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", d: "#64ceff"
  };
  const cabinet = { x: -2, y: -2, rows: [
    "..........KK..........................................",
    "........KKKKKK........................................",
    "......KKKKccKKKK......................................",
    "....KKKKccWWWcKKKK....................................",
    "..KKKKccWWcccWWcKKKK..................................",
    ".KKKccWWcccccccWWcKKKK................................",
    "KKdcWWcccccccccccWWcKKKK..............................",
    "KKcddccccccccccccccWWcKKKK............................",
    "KKddcadccccccccccccccWWcKKKK..........................",
    "KKcaaaaadcccccccccccccccccKKKK........................",
    "KKcaaaaaaadcccccccccccccccccKKKK......................",
    "KKcaaaaaaaaadcccccccccccccccccKKKK....................",
    "KKcaaaaaaaaaaadcccccccccccccccccKKKK..................",
    "KKcaaaaaaaaaaaaadcccccccccccccccccKKKK................",
    "KKcaaaaaaaaaaaaaaadcccccccccccccccccKKKK..............",
    "KKcaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK............",
    "KKcaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK..........",
    "KKaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK........",
    "KKaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK......",
    ".KKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK....",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKKK..",
    "..KKcKKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccccKKK.",
    "..KKcdaKKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccccccddKK",
    "..KKcdaaaKKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccccccddbbKK",
    "..KKcdaaaaaKKaaaaaaaaaaaaaaaaaaaaaaaaadcccccccddbdbbKK",
    "..KKcdaaaaaaaKKaaaaaaaaaaaaaaaaaaaaaaaaadcccddbddbbbKK",
    "..KKcdaaaaHaaadKKaaaaaaaaaaaaaaaaaaaaaaaaaddbddbbbbbKK",
    "..KKcdaaaHGHaadbbKKaaaaaaaaaaaaaaaaaaaaaaacddbbbbbbbKK",
    "..KKcdaaHGYGHadbbbbKKaaaaaaaaaaaaaaaaaaaaacbbbbbbbbbKK",
    "..KKcdaHHGYYHadbbbbbbKKaaaaaaaaaaaaaaaaaaacbbbbbbbbbKK",
    "..KKcdaHGYGYGHdbbbbbbbcKKaaaaaaaaaaaaaaaaacbbbbbbbbbKK",
    "..KKcdHHGYGGYGHbbbbbbcbbaKKaaaaaaaaaaaaaaacbbbbbbbbbKK",
    "..KKcHHGYGGGGGHbbbbccbbabbbKKaaaaaaaaaaaaacbbbbbbbaaKK",
    "..KKcdHHGGGGGGGHbbcbbbabbbbbbKKaaaaaaaaaaacbbbbbaaaaKK",
    "..KKcdHHHGGGGGHbbcbbaabbbbbbKKKKKaaaaaaaaacbbbaaaaaaKK",
    "..KKcdaHHGGGGHdbbbbabbbbbbKKK..KKKKaaaaaaccbaaaaaaKKK.",
    "..KKcdccHHGHHHdbbbabbbbbbKKK.....KKKKaaabbaaaaaaKKKK..",
    "..KKcdbbHHHHHadbbabbbbbbKK.........KKKKaaaaaaaKKKK....",
    "..KKcdbbbHHHaadbbbbbbbbKK............KKKKaaaKKKK......",
    "..KKcdbbbbHbccdbbbbbbbbKK..............KKKKKKK........",
    "..KKcdbYbbbbbbdbbbbbabbKK................KKK..........",
    "..KKcdbYYYbbbbdbbbbbabbKK.............................",
    "..KKcdbYYYYYbbdbbbbbabbKK.............................",
    "..KKcdbYYYYYYYdbbbbbabbKK.............................",
    "..KKcdbOYYYYYYdbbbbbabbKK.............................",
    "..KKcdbOOOYYYYdbbbbbabbKK.............................",
    "..KKcdbbOOOOYYdbbbbbabbKK.............................",
    "..KKcdbbbbOOOOdbbbbbabbKK.............................",
    "..KKcdbbbbbbOOdbbbbbabbKK.............................",
    "..KKcdbbbbbbbbdbbbbbabbKK.............................",
    "..KKccddbbbbbbdbbbbbabbKK.............................",
    "..KKacccddbbbbdbbbbbbbbKAKK...........................",
    ".KCKaaacccddbbdbbbbbbbaKAAAKK.........................",
    ".KBCKaaaacccdbdbbbbbaaaKAAAACK........................",
    ".KBBBKKaaaacccdbbbaaaaKAAACCSK........................",
    ".KDBBBBKKaaaacdbaaaaKKAACCSSSK........................",
    ".KDDDBBBBKKaaaaaaaKKAACCSSSSDK........................",
    "..KDDDDBBBBKKaaaKKAACCSSSSDDDK........................",
    "...KKDDDDBBBBKKKAACCSSSSDDDDK.........................",
    ".....KKDDDDBBBBCCCSSSSDDDDKK..........................",
    ".......KKDDDDBBBASSSDDDDKK............................",
    ".........KKDDDDBASDDDDKK..............................",
    "...........KKDDDDDDDKK................................",
    ".............KKDDDKK..................................",
    "...............KKK...................................."
  ] };
  const bag = { x: 19, y: 26, rows: [
    "...........KKK...........",
    ".........KKYYYKK.........",
    "........KYYYYYYYK........",
    "........KYYYYYYYK........",
    "........KYYYYYYYK........",
    "........KGYYYGGHK........",
    "........KYYYYYYOK........",
    ".......KYYYYYYYYYK.......",
    ".......KYYYYYYYYYK.......",
    "......KMYYYYYYYYYMK......",
    ".....KMMYYYYYYYGOMMK.....",
    ".....KMMGGYYYYGHHMMK.....",
    "....KMMRGGGGGGOHHMMMK....",
    "....KMMPPPGGGGOPERMMK....",
    "....KMMWWPPPRRRPERMMMK...",
    "...KMRPWWPPRRRRRPEREMK...",
    "..KMRPPWWPPRRRRRREREEMK..",
    "..KMPPWWPPPRRRRRRREREMK..",
    ".KMRPPWWPPRRRRRRRREREEMK.",
    ".KMRPPPPPPRRRRRRRRREEEMK.",
    "KMRRPPPPPRRRRRRRRRREEEMMK",
    "KMRRPPPPRRRRRRRRRRREEEMMK",
    "KMRRPPPPRRRRRRRRRRREEEMMK",
    "KMMRRPPRRRRRRRRRRREEEMMMK",
    "KMRMMRRRRRRRRRRRREEEMMMMK",
    ".KMRRMMRRRRRRRREEEMMEMMK.",
    ".KMERRRMMMMRREMMMRREMMMK.",
    "..KMEERRRRRMMMRRREEMMMK..",
    "..KMEEEEEEERRREEEEMMMMK..",
    "...KMEEEEEEEEEEEMMMMMK...",
    "....KMMEEEEEEEMMMMMMK....",
    ".....KKMMMMMMMMMMMKK.....",
    ".......KMMMMMMMMMK.......",
    "........KKKKKKKKK........"
  ] };
  const pivot = { x: 25, y: 24, rows: [
    "...KKKKKKK...",
    "..KACCCAASK..",
    ".KCCCCACAASK.",
    ".KCWWCAAAASK.",
    "KACWWCAAASSBK",
    "KAACCAASDSBDK",
    "KSAAAASSSSBDK",
    ".KSSSSSDBBDK.",
    ".KBSDDDBBDDK.",
    "..KDBBDDDDK..",
    "...KKKKKKK..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const fly=pulse(t,9,15,16,27),back=pulse(t,25,29,30,36),echo=pulse(t,34,39,40,47);
    paint(cabinet);
    turn(bag,31,29,(-1.13*fly+.26*back-.14*echo)*180/Math.PI,-1,3,true);
    paint(pivot,-1,3);
    for(let i=0;i<5;i++){
      const on=t>10+4*i&&t<53,x=4+i*8,y=11+i*4;
      disc("K",x,y,4);
      disc(on?"O":"B",x,y,3);
      disc(on?(i<3?"G":"R"):"S",x,y,2);
      dot(x-1,y-1,on?"W":"C");
      if(t===12+i*4||t===13+i*4)star(x,y,3,"Y");
    }
    return canvas;
  };
})();
return punchmachine_iso;
},
function(){
const nightbloom_iso = (() => {
  // 月下美人の一夜　84コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", s: "#7182a5", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55", F: "#fff2ce"
  };
  const stem = { x: -1, y: 0, rows: [
    ".KKKKKKKKKK.........................",
    "KVVVVVVVVVVKKKKK....................",
    ".KUUUUUUUUUUVVVVKKK.................",
    ".KVNLUUUUUUUUUUVVVVKK...............",
    "..KNNLLUUUUUUUUUUUVVVK..............",
    "..KVNNNLLUUUUUUUUUUUVVK.............",
    "...KNNNNULLUUUUUUUUUUVVKK...........",
    "...KVNNNNNULLUUUUUUUUUUVVK..........",
    "....KNNNNNNUULLLUUUUUUUUVVK.........",
    "....KVNNNNNNNUUULLUUUUUUUVK.........",
    ".....KNNNNNNNNNNUULLUUUUUVK.........",
    ".....KVNNNNNNNNVNNUULUUUVVKK........",
    "......KNNNNNNVVNNNNNULUUVVVVK.......",
    "......KVNNNNVNNNNNNNNNLUUUVVVKK.....",
    ".......KVVNNNNNNNNNNNNNUUUUUVVVK....",
    "........KKVVNNNNNNNNNNNUULUUUUVVK...",
    "......KKKKKKVVNNNNNNNVVNUUUUUUVVK...",
    ".....KVVVVVVVVVNNNVVVNNNNULUUUVVK...",
    "....KVNNNNNNNNNVNNNNNNNNNULUUUVVK...",
    ".....KVUUUUUUUUNVVNNNNNNNNULUUVK....",
    ".....KVNUUULUUUUUNVVVNNNNNNUUUUK....",
    "......KVNUUULLUUUUNNNVVVVNNNUUUK....",
    "......KVNNNUUULLUUUUNNNNNVNNNNUVK...",
    ".......KVNNNUUUULLLLUUUUNNVNNNNVVK..",
    ".......KVNNNNNUUUUUULLLUUNNVNNNNVK..",
    "........KVVNNNNNUUUUUUULUUNNVNNNNVK.",
    ".........KKVVNNNNNUUUUUULLNNNVNNVVVK",
    "...........KKVVNNNNNNUUUUULNNVNNVVVK",
    ".............KVNNNNNNNNNNUUUNNVVVVVK",
    "..............KVNNNNNNNNNNNNNNNVVVVK",
    "...............KVVVNNNNNNNNNNNNNVVK.",
    "................KKKVVVNNNNNNNNNVVVK.",
    "...................KKKVVNNNNNNNVVVK.",
    "......................KKVVNNNNVVVVK.",
    "........................KKVVNVVVVK..",
    "..........................KKVVVKK...",
    "...........................KVKK.....",
    "............................K......."
  ] };
  const bud = { x: 22, y: 19, rows: [
    ".KKK....................",
    "KVVVKKKK................",
    "KNNNVVVVKKK.............",
    "KNNNNNNNVVVKK...........",
    "KNNUUNNNNNNVVKKK........",
    "KNNLLUUNNNNNNNNVKK......",
    "KNNNNLLUUNNNNNNNNVK.....",
    "KVNNNNNNNUNNNNNNNVK.....",
    "KVNNNNNNNNUNNVNNNNVK....",
    "KVNNNNNNNNUNNVVVNNVK....",
    "KVNNNNNNNNNUNVRRVVVK....",
    "KVNNNNNVVNNNUVRREVVVK...",
    "KVNNNNNVVVNNNNREREMVK...",
    "KVVNNNNVEVVNNNVEREMMK...",
    "KVVNNNVVRPVVVNVERREMMK..",
    "KVVVNNVVMRPPVVVREREMMK..",
    ".KVVNNVVRMPPPVVREREEMMK.",
    "..KVVNVEEMPPPPVRERREMMK.",
    "...KVVVEERMPPPPRERREEMK.",
    "...KVVVEERPMPPPRERRREMK.",
    "....KVVEERRMPPPRRERREMK.",
    "....KMVEEERMPPPPRERREMK.",
    ".....KMEEERPMPPPRREREMK.",
    ".....KMEEERRMPPPRREREMK.",
    ".....KMMEERRMPPPRREREEMK",
    ".....KMMEEERMPPPRRREEEMK",
    "......KMMEERRMPPRRREEEMK",
    "......KMMEEERMPPRRRREEMK",
    "......KMMMEERMRPRRRREEMK",
    ".......KMMEEERMRRRRREEMK",
    ".......KMMMEEEMRRRRREEMK",
    "........KMMEEERMRRRREEMK",
    ".........KMMEEERMRREEMMK",
    "..........KMMEEEMRREEMK.",
    "...........KMMEERMEEEMK.",
    "...........KMMMEEMEEEMK.",
    "............KMMMMEMEMMK.",
    ".............KMMMMEEMMK.",
    "..............KMMMMEMMK.",
    "...............KMMMMMK..",
    "................KMMMMK..",
    ".................KKMMK..",
    "...................KK..."
  ] };
  const outer = { x: 4, y: 10, rows: [
    "................................K......K....................",
    "..............................KKBK....KBK...................",
    "...................K.........KBBABK..KBABK..................",
    "..................KBK.......KBACABK.KBACBK..................",
    ".................KBABK.....KBAAWABKKBACCBK..................",
    ".................KBCABK....KBACWAABBAAWCBK..................",
    "................KBACCABK..KBAACWCABBACWCBK..................",
    "................KBACWAABK.KBACWWSABACWCAABK.................",
    "................KBACWCSBKKBAACWWSBAACWCSABK....KK...........",
    ".........KK.....KBACWWASBKBACCWWBAACWWCSABK.KKKBBK..........",
    "........KBBKKK..KBACCWCSABAACCWWBAACWWCSABKKBBBAABK.........",
    ".......KBACBBBKKKBACCWWCSABACCWBAACCWCCSABBBAAACABK.........",
    "...KK..KBAAWCABBBBAACWWCSAABCCWBAACWWCSABBAAACWABK..........",
    "..KBBKKKKBACWCSAABBACWWCCSABCWBAACCWWCBBAAACCWCABK..........",
    ".KBAABBBKBAACWWSSAABBCWWCSAABWBAACWWWBAAAACCWCAABK..........",
    "..KBCCAABBBACCWWCSSAABWWCCSABWBACCWWBAAAACWWCCSBK...........",
    "..KBAWCCSAABBCCWWCCSSABWWCSAABAACCWBAAACCWWWCSABKKKKK.......",
    "...KBAWWCSSAABBWWWWCCSABBCCSABAACWBAAACCWWWCCSABKBBBBKK.....",
    "....KBCWWWCSSAABBWWWCCSSABCSABACCWBAACCWWWCCBBBBBAAAABBK....",
    ".....KBCCWWWCSSSABBWWCCASABABAACCBAACCWWWCBBAAAACCCCCCCBK...",
    "......KBCCWWWWCCSSABBWCCASABBAACBAACCWWWBBAACCCCCCCWWCBK....",
    "......KBACCWWWWWCCSSABBCCASBBAABAACWWWBBACCCCCCCWWWCABK.....",
    ".......KBACCCWWWWWCCSSABBASABABAAAWBBBACCCCCCWWWWCASBKKKKK..",
    "..KKKKKBBBBBBBBBBBBBBCSSABBSBABAABBAACCCCCWWBBBBBBBBBBBBBBK.",
    ".KBBBBBAAAAAAAAAAAAAABBBBBBBBBABBABBBBBBBBBBAAAAACCCCCAAAABK",
    "KBACCWSSSSSSSSSSSSSSSSSSAAABBBBBBBAAAAAAAACCCCCCCCWWWWWCCBK.",
    ".KBACCCWWWWWWCCCCCCCCBBBBBBBBABBABBBBBBBWWWWWWWWWWWWWCCBBK..",
    "..KBBCCCCCWWWWWWWWBBBAABBBABBSABBBAAAAAABBBBWWWWWCCSSBBKK...",
    "...KKBACCCCCCWWWBBAASBBAAABABSCABABBCCCCAAAABBBCSSSBBKK.....",
    ".....KBBACCCCCBBAASBBAASSBABASCCABAABCCCCCCAAAABABBKK.......",
    "......KKBBAABBAASSBAASSACBABASWCABAAABWWCCCCCAAABBK.........",
    "........KKBBAASSWBAASACCBASBASWWCABCAABWWWWCCCCAAABK........",
    ".......KBBAASSWWBAASACWBASCBSAWWCCABCAABBWWWWWWCCAABK.......",
    "......KBAASSWWWBAASCCWBAASBASAWWWCAABCCAABCCWWWWWCCBK.......",
    ".....KBACWWWWWBAASCCWBAASCBASACWWCCABWCCAABSSSSAABBK........",
    "......KBBACCCBASSCWWWBAASCBASACWWWCCABWCCAABABBBBKK.........",
    ".......KKBBBBBSCWWWWCBASCWWBASCWWWCCABWWCCABBKKKK...........",
    ".........KKKBAWWCCCCCBASCWWBASCWWWWCCABWCCAABK..............",
    "..........KBACCCCCCABASCCWWWBASCWWWCCABWWCCABK..............",
    "...........KBBBBBBBBBASCWWWCBASCWWWCCCABWCCABK..............",
    "............KKKKKKKKBASCWWCCABASCWWCCCABAWCABK..............",
    "...................KBASCWWCCABAASCWWCCBBBAABK...............",
    "....................KBSWWCCAABBAASWWCCBKKBBK................",
    "....................KBAWCCAABKKBBAAWCABK.KK.................",
    ".....................KBCCABBK..KKBBAABK.....................",
    ".....................KBAABKK.....KKBBK......................",
    "......................KBBK.........KK.......................",
    ".......................KK..................................."
  ] };
  const inner = { x: 15, y: 14, rows: [
    "...................s.......................",
    "..................sSs......................",
    ".................sSCSs.....................",
    "................sSCWSs...s.................",
    "................sSCFCSs.sSs................",
    "........s......sSCWFCSssSCSs...............",
    ".......sSss....sSCWFACSSCWSs...............",
    "......sSWSSs..sSCWWFACSCWFCSs..............",
    "......sSWWCSsssSCWWFASCWWFCSs......s.......",
    ".....sSCWFWASSsSCWFFFSCWFFASs...sssSs......",
    ".....sSCWFFWACSCCWFFSCWWFFASs.ssSSSCSs.....",
    ".....sSCWWFFWACSWWFSCCWFFFACSsSSCCWWSs.....",
    "......sSCWFFFWACSSFSCWWFFWACSSCCWWFSs......",
    "..sssssSCWWFFWWACCSSCWFFFWASCCWWFFWSs......",
    ".sSSSSssSCWFFFWWACCSWWFFFSSCCWWFFASssssss..",
    "sSCCCCSSSSSWFFFWWACCSWFFSCCWWFFFWASsSSSSSs.",
    "sSCWFAAACCCSSFFFWWACSWFSCCWWFFFWSSSSCCCCCSs",
    ".sSCWFFFAAAAASSSFWACSFSCCWWFSSSSCCCCWWWWSs.",
    ".sSCCWWFFFWWCAAASWWACSCCWSSSCCCCWWWWWFFSs..",
    "..sSSSSSSSSSSSSSSSSACSSSSCCCCWWWWFFFFASs...",
    ".sSCCCCCCCCCAAAAASSSSSSCCWWWFFFFFFFAASs....",
    "..sSWFAAAAAAWWCCCSSSCSCSSSSSSFFFWAACSs.....",
    "..sSCWFFFFWWWWSSSASCACSSWCCCCSSSSCCSs......",
    "...sSCCWFFFFSSCAASCAWCSCSFWWWWWCCSSs.......",
    "....sSCCCWFSCAACCSACFCCSCSFFFFFWWWCSs......",
    ".....sSSCCSCACCWSCAWFWCSWCSFFFFFFFWSs......",
    "......ssSSCACWFSCACWFWCCSWCSFFAAWCSs.......",
    ".......sSCAWWFSCACWFFWCCSWWCSACCSSs........",
    "......sSCAWFFFSCACWFFWCCSFWCCSSSss.........",
    "......sSAFFFFWWSAWWFFWWCSFWCCSss...........",
    ".....sSWFFWWWCCSAWWFFWWCSFWCSs.............",
    "......sSCCCCCCCSCAWFFWWCSFWCSs.............",
    ".......sSSSSSSSsSCAFWWCSCCCSs..............",
    "........sssssss.sSSFWCSsSSSs...............",
    ".................ssSSSs.sss................",
    "...................sss....................."
  ] };
  const crown = { x: 28, y: 19, rows: [
    "............Y............",
    "..........YFFFO..........",
    "..........YYGGO..........",
    "..........OGOOO...Y......",
    ".......Y...GOO..YFFFO....",
    ".....YFFFOOYO...YYGGO....",
    ".....YYGGOOYO...OGOOO....",
    ".....OGOOOGYO...Y.O......",
    "......OOOOGY...Y.O.......",
    "......OGOYFFFOY.O.....Y..",
    "......OGOYYGGOYO....YFFFO",
    ".....YOGOOGOOOO.Y...YYGGO",
    "...YYYOGOOYOYOYFFFOYOGOOO",
    ".YYYYYOYOGYOOOYYGGOOOOO..",
    ".YYYYYYFFYOYYYOGOOO......",
    "GYYYYYYFFYYGOOOOO........",
    "GGYYYYYYYYGYYYY......Y...",
    "GGGGGGOYOOOOGGGYYYYYFFFO.",
    ".GGGGGGGGOOOOOOOOOOYYGGO.",
    ".OOOOOOOOOOHHH...OOOGOOO.",
    "...OOOOOHHHH.........O...",
    ".....HHHHH..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 84;
    const k=(t+38)%84,bloom=pulse(k,6,28,55,79);
    const heart=pulse(k,17,35,51,69),center=pulse(k,26,39,48,60);
    paint(stem);
    stretch(bud,28,25,1-bloom,1-bloom*.45);
    if(bloom)stretch(outer,33,36,bloom,.5+.5*bloom);
    if(heart)stretch(inner,33,36,heart,.3+.7*heart);
    if(center)stretch(crown,33,36,center,center);
    return canvas;
  };
})();
return nightbloom_iso;
},
function(){
const rotaryphone_iso = (() => {
  // ダイヤルを回す　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", H: "#733828",
    q: "#363047"
  };
  const station = { x: -4, y: 11, rows: [
    "..............................................K..................",
    "............................................KKqK.................",
    "..........................................KKqqqqKK...............",
    "........................................KKqqqqqqqqK..............",
    "......................................KKqqqqqqqqqqqKKK...........",
    "....................................KKqqqqqqqqqqDDqqBBK..........",
    "..................................KKqqqqqqqqqqDDDBBBDDBK.........",
    "................................KKqqqqqqqBBBBBBBBDDDDDDK.........",
    "..............................KKqqqqBBBBAAAAAAABBBBDDDDBKK.......",
    "............................KKqqqqBBBAAWWWWCCCCCAAABBDDDqqK......",
    "..........KKKK............KKqqqqBBAAWWWWWWCCCCCCCCCABBDDBqqK.....",
    ".......KKKqDDqK.........KKqqqqBBAWWWWWWWWCCCCCCCCCCCAABDDqqqK....",
    "......KqDDDqqqK.......KKqqqqqBBAWWWWWWWWWCCCCCCCCCCCCAABDBqqK....",
    ".....KqDqqqqqqK.....KKqqqqBBBAWWWWWWWWWWCCCCCCCCCCCCAAAABDqqqK...",
    "....KqDqqqqqKK....KKqqqBBBBBAWWWWWWWWWWWCCCCCCCCCCCCAAAABBBqqK...",
    "....KqDqqKKK....KKqqqBBBBDBAWWWWWWWWWWWSSSSSSCCCCCCAAAAAABDqqqK..",
    "..KKqDqqK.....KKqqqqBBDDDBAWWWWWWWWWWSSCCCSSBSSCCCAAAAAAABKBqqK..",
    ".KKKKKKKK....KqqqqqBDDDDDBAWWWWWWWWSCCCSSSSSSBBSCCAAAAAAAABDqqK..",
    "KKDDSSDDKK..KqqqqqBBDDDDBAWWWWWWWWSCSSSSSSSSSBBqSAAAAAAAAABqBqqK.",
    "KKDDDDDDDKK.KqqqqDBDDDDBBWWWWWWWWSCSSSSKKKKKSBBBSAAAAAAAAABqDqqK.",
    ".KKDDDDDDKK.KqqDDBBDDDDBAWWWWWWWWCSSSKKKKKKKKBBBqAAAAAAAAABqDBqqK",
    "..KKKKKKKKKKKDDDBBDDDDDBAWWWWWWWSBSSKKKKKKKKKBBBqAAAAAAAAABqDDqqK",
    ".KKDDSSDDKKKKDDBBBDDDDBAWWWWWWWWSBSSKKKKKKKKKBBqSAAAAAAAAABqDDqqK",
    ".KKDDDDDKDDKqDBBBDDDDDBAWWWWWWWWqBSSKKKKKKKKKBBqSAAAAAAAABKqDDDqK",
    "..KKDDDKSSDKqDBBBDDDDqBAWWWWWWWWqqBSKKKKKKKKBBqqAAAAAAAAABKqDDBqK",
    "...KKKKDDDDKqDBBDDDDDqBAWWWWWWWWSqBBBKKKKKBBBqqSAAAAAAAABBqqDDDqK",
    "....KKKDDDKKqDBBDDDDDqBAWWWWWWWWSqqqBBBBBBBqqqSAAAAAAAAABKqqDDDqK",
    ".....KKDDKSKqDBBDDDDDqBAWWWWWWWWCSqqqqqqqqqqqSAAAAAAAAABKqqDDDDqK",
    "......KKKDDKqDBBDDDDDqKBAWWWWWWCCCSSqqqqqqSSAAAAAAAAAAABKqqDDDqqK",
    ".......KKKKKqDBBDDDDDqKBAWWWWWWCCCCCSSSSSSCAAAAAAAAAAABKqqDDBqqqK",
    ".......KKDDKqDBBDDDDDqKBBAWWWWCCCCCCCCCCCCAAAAAAAAAAABKqqqBBqqKqK",
    "......KKSSDKqqBBDDDDDqqKBAWWWWCCCCCCCCCCCCAAAAAAAAAABKKqqBBqqKqqK",
    "...KKKKDDDDKqqBBDDDDDqqKKBAWWCCCCCCCCCCCCAAAAAAAAABBKKqqBqBqKqqqK",
    "..KKKKKKKDDKqqBBDDDDDDqqKKBAACCCCCCCCCCCAAAAAAAAABBKqqqqBBKKqqqqK",
    ".KKDDSSDDKKKqqDSDDDDDDqqqKKBBACCCCCCCCCCAAAAAAABBKKqqqBBKKqqqqqqK",
    ".KKDDDDDDDKKqqDDSDDDDDDqqqKKBBAAACCCCCCAAAAABBBKKKqqqBKKqqqqqqqK.",
    "..KKDDDDDDKKqqDDBSSDDDDDqqqqKKBBBBAAAAAAABBBBKKKqqqqKKqqqqqqqqK..",
    "...KKKKKKKKKqqDDDBBSDDDDDqqqqKKKKKBBBBBBKKKKKqqqqqKKqqqqqDqqqK...",
    "..KKDDSSDDKKqqKDDDBBSSDDDDqqqqqqKKKKKKKKKKqqqqqqKKqqqqqDqqqKK....",
    "..KKDDDDDDKKqqDKKDDDBBSSDDDqqqqqqqqqqqqqqqqqqqKKqqqqDDqqqKK......",
    "...KKDDDDKSSKqDDDKKDDDBBSSDDDDqqqqqqqqqqqqqBKqqqqqDDqqqKK........",
    "....KKKKKDDDKqqDDDDKKDDDBBSSDDDDDDDDBBBqBBKqqqqqDqqqqKK..........",
    ".....KKKKDDDKKqqqDDDDKKDDDBBBBDDDDBBBqBBKqqqqqDqqqqKK............",
    ".......KKDDDKDKqqqqDDDDKKDDDBBBBBBBqBBKqqqqqqqqqqKK..............",
    "........KKKKKDDKKqqqqDDDDKKDDDqqqqBBKqqqqDqqqqKKK................",
    ".........KKKKKKKKKKqqqqDDDDKKKKKKKKqqqqDqqqqKK...................",
    ".............KKK...KKqqqqDDDDDqqqqqqqqqqqqKK.....................",
    ".....................KKqqqqDDDqqqqqqqqqqKK.......................",
    ".......................KKqqqqqqqqqqqqqKK.........................",
    ".........................KKqqqqqqqqqKK...........................",
    "...........................KKKKKKKKK............................."
  ] };
  const receiver = { x: -1, y: -1, rows: [
    "...........................................KKKKKKKKK.......",
    "..........................................KKKKKKKKKKK......",
    "....................................KKKKKKDBBBDSBBBBKKK....",
    "..................................KKDDDBAAASBBBBBDBBBKKK...",
    "................................KKDSAAAASSSSSSBBBBBDBBDKK..",
    "..............................KKDSAASSSSSSSBBBBBBBBBBBBDKK.",
    "............................KKDSAASSSSSBBBBBBBBBBBBBBBBDKK.",
    "..........................KKDSAASSSBBBBBBBBBBBBBBBBBBBBDqKK",
    "........................KKDSAASSSBBBBBBBBBBBBBBBBBDBBBBDqKK",
    "......................KKDSAASSSBBBBBBBBBBBBBBBDDDDDBBBDDqKK",
    "....................KKDSCASSSBBBBBBBBDDDDDDDDDDDDDDBBDDDqKK",
    "...................KDSCCSSSBBBBBBBBDDDDDDDDDDDDDDDBBDDDqqKK",
    ".................KKSCCSSSBBBBBBBBDDDDDDDDDDDDDDDDDBDDDqqSKK",
    "................KDCCSSSBBBBBBBBDDDDDDDDDDDDDDDDDBDDDDqqqSKK",
    "..............KKACSSSBBBBBBBBDDDDDDDDKKSDDDDBBDDDDBBBqqSKKK",
    ".............KSCCSSBBBBBBBBDDDDDDDDKqqqqqSDDBBBBBBqqqSKKqKK",
    "............KSCSSSBBBBBBBDDDDDDDDKqqKKBSKKSqqqqqqqqqKKDDqKK",
    "...........KSASSBBBBBBBDDDDDDDDKqqKKKKBSSSKKKKKKKKKKBDDDqKK",
    ".......KKKKSASBBBBBBBDDDDDDDDKqqKK..KKDSSSSSSSSSSSBBBDDDqKK",
    "......KKKKSASBBBBBBBDDDDDDDKqqKK....KKDDSSSSSSSSSSBBBDDqqKK",
    "....KKKBSSASBBBBBBBBDDDDDKqqKK.......KKDBBBSSSSSSSBBDqqqKK.",
    "...KKKSSSASBBBBBBBBDDDDKqqKK..........KKBBBBBBBBBBDDDqqKK..",
    "..KKBSSSSBBBBBBBBBDDDDqqKK.............KKKKBBBBBBBDDKKKK...",
    ".KKBSSSSBBBBBBBBBDDDDqKK................KKKKKKKKKKKKKKK....",
    ".KKSSSBBBBBBBBBBBDDDDqK....................KKKKKKKKK.......",
    "KKBBSSSSSDDBBBBBDDDDqKK....................................",
    "KKBBSSSSSSDDDDDDDDDDqKK....................................",
    "KKBBSBBBBBBDDDDDDDDDqKK....................................",
    "KKBSBBBBBBBBDDDDDDDDqKK....................................",
    "KKBBBBBBBBBBBDDDDDDqqKK....................................",
    "KKSBBBBBBBBBBBBDDDqqSKK....................................",
    "KKSDBBBBBBBBBDDDDqqqSKK....................................",
    "KKKSDBBBBBDDDDBBBqqSKKK....................................",
    "KKBKSSDDBBBBBBqqqSKKqKK....................................",
    "KKBSKKSqqqqqqqqqKKDDqKK....................................",
    "KKBSSSKKKKKKKKKKBDDDqKK....................................",
    "KKDSSSSSSSSSSSBBBDDDqKK....................................",
    "KKDDSSSSSSSSSSBBBDDqqKK....................................",
    ".KKDBBBSSSSSSSBBDqqqKK.....................................",
    "..KKBBBBBBBBBBDDDqqKK......................................",
    "...KKKKBBBBBBBDDKKKK.......................................",
    "....KKKKKKKKKKKKKKK........................................",
    ".......KKKKKKKKK..........................................."
  ] };
  const stop = { x: 44, y: 35, rows: [
    "....KK........",
    "..KKAAKKKK....",
    ".KAACCCAAAKKK.",
    "KACCAAACCAAAHK",
    "KHAAAAAAACCAHK",
    ".KAAAAAAAAAAHK",
    ".KHHAAAAAAAAHK",
    "..KHHHAAAAHHHK",
    "...KKHHHHHHHHK",
    ".....KKHHHHKK.",
    ".......KKKK..."
  ] };
  const hole = { x: -2, y: -2, rows: [
    ".KKKK",
    "KKKKK",
    "KDDDS",
    "SCSSS",
    ".SS.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 11, 1, 1);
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
    const t = frame % 72;
    const twist=pulse(t,5,25,31,63),speed=t<31?twist*twist:twist;
    paint(station);
    for(let i=0;i<10;i++){
      const a=3.98*speed+i*Math.PI/5+.31;
      const u=13.1*Math.cos(a),v=10.1*Math.sin(a);
      const x=36+Math.round(.927*u+.375*v),y=33+Math.round(.927*v-.375*u);
      paint(hole,x,y);
      if(i===0){
        const px=36+Math.round(.72*(x-36)),py=33+Math.round(.72*(y-33));
        dot(px,py,"D");
        dot(px,py+1,"B");
      }
    }
    paint(receiver,-2,-2);
    paint(stop);
    return canvas;
  };
})();
return rotaryphone_iso;
},
function(){
const treasuretrail_iso = (() => {
  // 地中の宝を探知　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    H: "#733828", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    T: "#ea9647", d: "#64ceff", F: "#fff2ce", J: "#aa5128",
    j: "#482333"
  };
  const layer = { x: -2, y: 12, rows: [
    "................................KKKKKKKKKKKKKKKK................",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..............",
    "..............KKKKKKKKKKKKKKKKKKLLLLLLLLLLLLLLLLKKKK............",
    "............KKKKLLLLLYYYYYLLLLLLLLLLLLLLLLLLLLLLLLKKKK..........",
    "..........KKKKLLYYYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKK........",
    "........KKKKLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKK......",
    "......KKKKLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKK....",
    "....KKKKLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLKKKK..",
    "..KKKKLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNLLULLLLLULLLKKK.",
    ".KKKLLYYLLULUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUNNLULLLLUULLLLLLKK",
    "KKLLYYLLLLULULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLNULLLUULLLNLLLVKK",
    "KKUULLLLLLLULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUULLLNNLLNNVKK",
    "KKUUUULLLYYLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUNNNNNLLNNNNVKK",
    "KKUUUUUUULLYYYLLLLLLLLLLLLLLLLLLLLLLLLLLLUUUUULLLLLLLLLNNNNNNVKK",
    "KKUUUUUUUUUULLYYYLLLLLLLLLLLLLLLLLLLLLUUULLLLLLLLLLLLNNNNNNNNVKK",
    "KKVNUUUUUUUUUULLLYYYYLLLLLLLLLLLLLLUUULLLLLLLLLLLLLNNNNNNNNVVVKK",
    "KKVNNNNUUUUUUUUUULLLLYYYYLLLLLLLLUULLLLLLLLLLLLUUNNNNNNNVVVVVKK.",
    ".KKVVNNNNNUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLUUUUNNNNNNVVVVVVKKK..",
    "..KKKVVNNNNNNNUUUUUUUUULLLLUUUUUULLLLLLUUUUUUNNNNNNVVKVVVKKHjK..",
    "..KjHKKVVNNNNVVNNNUUUUUUUUUUUUUUUUUUUUUUUNNNNNVNNNNVVKKKKHHjjK..",
    "..KjHOJKKVVNVVVVVVNNNNNNNNNUUUUUUUUUNNNNNNNNNVVVVNVVKHHHHjjHjK..",
    "..KjHOJJJKVVVVKKVVVVNNNNNNNNNNNNNNNNNNNNNNNVVKKKVVVKHHHjjHHHjK..",
    "..KjHJJJJJKVKKOOKKVVVVVNNNNVVVVNNNNNNNNNNNVVVKHOKKKHHjjHHHHHjK..",
    "...KjJOOJJJKOTTTTTKKKKKKVVVVVVVVVVVVVVVVVVVVKHOOOOOHjHHHHHHHjK..",
    "...KjJJJOOOOOOTTTOOOjjjjKKKKKKVVVVVVKKKVVVVKJHHOOOHHHHHHHHHHjK..",
    "...KjJJJJJOOOOOOOOOOjjjKKKKKKKKVVVVKKKKKKKKjHHHHHHHHHHHHHHHHjK..",
    "...KjJJJJJJJJJOOOOOjjjKKKKKKKKKKVKKKKKKKKKKjjHHHHHHOOOHHHHHHjK..",
    "...KjHJJJHHHHHHHOJJjjKKKKKKKKKKKKKKKKKKKKKKKjHHHHjjjjjjjHHHHjK..",
    "...KjHJJJHHHHHHHJJJjjKKKKKKKKKKKKKKKKKKKKKKKjHHHHjjjjjjjHHHjjK..",
    "...KjHJJJHHHHHHHJJjjKKKKKKKKKKKKKKKKKKKKKKKKKHHHHjjjjjjjHjjHjK..",
    "...KjHJOOOJHHHJJJJjjKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHjjjHjjHHjjK..",
    "...KjHJTTTJJJJJJJJjjKKKKKKKKKKKKKKKKKKKKKKKKKjOOOHHHHjjHHHjjjK..",
    "...KjHHJTJJJJJJJJjjjKKKKKKKKKKKKKKKKKKKKKKKKKjTTTHHjjHHHHjjjjK..",
    "....KjHHJJJJJJJJJjjjKKKKKKKKKKKKKKKKKKKKKKKKKjHTHjjHHHHHjjjjK...",
    "....KjjHHJJJJOOOJjjjKKKKKKKKKKKKKKKKKKKKKKKKKjHHjHHHHHHjjjjK....",
    ".....KjjHHHJOOOOOJjjKKKKKKKKKKKKKKKKKKKKKKKKKjHHHHHHHHjjjjjK....",
    "......KjjHHHJOOOJJjjjKKKKKKKKKKKKKKKKKKKKKKKjjHHHHHHHjjjjjK.....",
    "......KjjjHHHJJJJJOOOKKKKKKKKKKKKKKKKKKKKKKKjHHHHHHjjjjjjK......",
    ".......KjjjjHHHJJJjjjjKKKKKKKKKKKKKKKKKKKKKjjHHHHHjjjjjKK.......",
    "........KKjjjjHHHHHjjjjKKKKKKKKKKKKKKKKKKKjjHHHHHjjjjKK.........",
    "..........KKjjjjjHHHjjjjKKKKKKKKKKKKKKKOOOjHHHHjjjjKK...........",
    "............KKjjjjjHHjjjjKKKKKKKKKKKKKJJJJJHHjjjKKK.............",
    "..............KKjjjjjjHjjjjjKKKKKKKKKjHJJJHjjjKK................",
    "................KKKjjjjjjjjjjjjjjjjjHHHjjjjjKK..................",
    "...................KKKjjjjjjjjjjjjjjjjjjjjKK....................",
    "......................KKKjjjjjjjjjjjjjjjKK......................",
    ".........................KKKjjjjjjKKKKKK........................",
    "............................KKKKKK.............................."
  ] };
  const urn = { x: 19, y: 29, rows: [
    ".......KKKKKKKKK.......",
    ".....KKHHHHHHHHHKK.....",
    "....KHHYYGGGGGYYHHK....",
    "...KHYGGGHHHHHGGGYHK...",
    "..KHYGHHHHHHHHHHHGYHK..",
    "..KHGHHHHJJJJJHHHHGHK..",
    "..KHGGHJJJJJJJJJHGGHK..",
    "..KHOYGGGJJJJJGGGGHHK..",
    "..KHJGYYGGGGGGGGJYHHK..",
    "..KHJOOGYYYYYYYYYHHHK..",
    ".KGYHOOOOOOOOOJJHHHOJK.",
    ".KGYFHHOOOOOOOJJHHGOOK.",
    "KGGYFFYHHHHHHHHHMOGOOJK",
    "KGYYFFYYYOMRPPPRRMOOOJK",
    "KGGGGYYYOMRPFPPPRRMOJJK",
    "KGGGGGGGOMRRPPPRRRMOJJK",
    "KGGGGGGGOMRRPRRRRMMOJHK",
    "KGGGGGGGOMMRRRRRRMOJJHK",
    "KOOGGGGGGOMMRRRRMMOJOHK",
    ".KOOOGGGGGOMMRMMMOOOHK.",
    ".KJOOOOOOOOOMMMMOOHHHK.",
    "..KJOOOOOOOOOMOOHHHHK..",
    "...KYJJJJJJJJOHHHHYK...",
    "...KJYYHHHHHHHHHYYHK...",
    "...KJOYYYYYYYYYYYHHK...",
    "....KOOOOOOOOOJJHHK....",
    ".....KOOOOOOOOJJHK.....",
    "......KKKKKKKKKKK......"
  ] };
  const scanner = { x: -16, y: -5, rows: [
    "....KKKKKKK......................",
    "...KKKKKKKKK.....................",
    "..KKdddddddKK....................",
    ".KKdddddddddKK...................",
    "KKdddddddddddKK..................",
    "KKcdddddddddaKK..................",
    "KKcddddddddbaKK..................",
    "KKcddddddccbaKK..................",
    "KKcddddddccbaKK..................",
    "KKcddddddccbaKBK.................",
    "KKcddddddccbaKBBK................",
    "KKbbbddddcbbaKABDK...............",
    "KKbcdbbbbbcaaKSABKKKKKKK.........",
    ".KKccccccKKKKKKKKKKKKKKKKKK......",
    "..KKccKKKddddcccccccddddKKKK.....",
    "...KKKdddcccccccccccccccdddKKK...",
    "..KKKdcWWWWaaaaaaaaaaabccccdKKK..",
    ".KKddWWcbaaaaaaaaaaaaaaabcccddKK.",
    ".KKdWccbaaaaaaaaaaaaaaaaabcccdKK.",
    "KKdcccbbaaaaaaaaaaaaaaaaabbcccdKK",
    "KKdcccbbaaaaaaaaaaaaaaaaabbcccdKK",
    "KKdcccbbbaaaaaaaaaaaaaaabbbcccdKK",
    "KKcdcccbbbbaaaaaaaaaaabbbbcccdaKK",
    "KKbddcccddbbbbbbbbbbbbbddcccddaKK",
    "KKbcddccccddddbbbbbddddccccdbaaKK",
    ".KKbcddddcccccdddddcccccdddbaaKK.",
    ".KKbccdddddddcccccccddddccbaaaKK.",
    "..KKKccbbbdddddddddddccbbbaaKKK..",
    "...KKKccccbbbbcccccbbbbbbaaKKK...",
    ".....KKKKcccccbbbbbccbbbKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKK......",
    ".........KKKKKKKKKKKKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 13, 1, 1);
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
    const t = frame % 72;
    const x=30+Math.round(13*Math.sin(t*Math.PI/36)),close=Math.abs(30-x);
    paint(layer);
    paint(urn);
    paint(scanner,x);
    for(let i=0;i<3;i++){
      const on=close<=9-3*i,u=x-6+i*6;
      disc(on?"U":"a",u,14,2);
      dot(u,13,on?"Y":"S");
    }
    if(close<=3){
      star(24,41,5-close,"Y");
      star(36,47,4-close,"W");
      star(24,41,2,"W");
    }
    return canvas;
  };
})();
return treasuretrail_iso;
},
function(){
const linkpreview_iso = (() => {
  // リンクのプレビュー　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", G: "#ffbf2f", Y: "#fff28a", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", p: "#ff90b5", h: "#9c6cfa",
    o: "#ff6b22", g: "#7241b1", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff", f: "#49266a"
  };
  const link = { x: 2, y: 29, rows: [
    "...........................................KK.......",
    ".........................................KKddKK.....",
    ".......................................KKddnnddKK...",
    ".....................................KKddnnddnnddKK.",
    "...................................KKddnnddddddddnnK",
    ".................................KKddnnddddddddnnccK",
    "...............................KKddnnddddddddnnccabK",
    ".............................KKddnnddddddddnnccabaaK",
    "...........................KKddnnddddddddnnccabaaKK.",
    ".........................KKddnnddddddddnnccabaaKK...",
    ".......................KKddnnddddddddnnccabaaKK.....",
    ".....................KKddnnddddddddnnccabaaKK.......",
    "...................KKddnnddddddddnnccabaaKK.........",
    ".................KKddnnddddddddnnccabaaKK...........",
    "...............KKddnnddddddddnnccabaaKK.............",
    ".............KKddnnddddddddnnccabaaKK...............",
    "...........KKddnnddddddddnnccabaaKK.................",
    ".........KKddnnddddddddnnccabaaKK...................",
    ".......KKddnnddddddddnnccabaaKK.....................",
    ".....KKddnnddddddddnnccabaaKK.......................",
    "...KKddnnddddddddnnccabaaKK.........................",
    ".KKddnnddddddddnnccabaaKK...........................",
    "KndnnddddddddnnccabaaKK.............................",
    "KbnndddddddnnccabaaKK...............................",
    "KabbnndddnnccabaaKK.................................",
    "KaaabbnnnccabaaKK...................................",
    ".KaaaabdcabaaKK.....................................",
    "..KKaaaabaaKK.......................................",
    "....KKaaaKK.........................................",
    "......KKK..........................................."
  ] };
  const card = { x: -3, y: 2, rows: [
    ".................................................K.......",
    "..............................................KKKBKK.....",
    "...........................................KKKBBBBSSK....",
    "........................................KKKBBBBSSSSSAKK..",
    ".....................................KKKBBBBSSSSSAAAAASK.",
    "..................................KKKBBBBSSSSSAAAWWWWWAAK",
    "...............................KKKBBBBSSSSSAAAWWWWWWWWWAK",
    "............................KKKBBBBSSSSSAAAWWWWWWWWWWWWAK",
    ".........................KKKBBBBSSSSSAAAWWWWWWWWWWWWWWWAK",
    "......................KKKBBBBSSSSSAAAWWWWWWWWWWWWWWWWWWAK",
    "...................KKKBBBBSSSSSAAAWWWWWWWWWWWWWWWaWWWWWAK",
    "................KKKBBBBSSSSSAAAWWWWWWWWWWWWWWWaaaaaWWWWAK",
    ".............KKKBBBBSSSSSAAAWWWWWWfWWWWWWWWaaaaaaaaWWWWAK",
    "..........KKKBBBBSSSSSAAAWWWWWWffffWWWWWaaaaaaaaaaaWWWWAK",
    ".......KKKBBBBSSSSSAAAWWWWWWfffgggfWWWWaaaaaaaaaaaWWWWWAK",
    "....KKKBBBBSSSSSAAAWWWWWWfEEEEgEggfWWWaaaaaaaaaaaWWWWWWAK",
    "...KBBBBSSSSSAAAWWWWWWfffERREEEEEgfWWWaaaaaaaaWWWWWWWWWAK",
    "...KBSSSSSAAAWWWWWWfffggEREEEEEgggfWWWaaaaaWWWWWWWWWWWWAK",
    "..KBBSSAAAWWWWWWfffgggEEREEEYDDgggfWWWWaWWWWWWWWWWWWWWWAK",
    ".KBBSSSWWWWWWfffggggggEEEWYYYDDhhhfWWWWWWWWWWWAWWWWWWWWAK",
    "KBBSSSAWWWfffggggggggEDDWWYYYDDhhhfWWWWWWWWAAASSWWWWWWWAK",
    "KBSSSAWWffgggggggggYggDDWYYYDDDhhhfWWWWWAAASSSSSWWWWWWWAK",
    "KBSSAWWWfgYYgYYYYYYYYYDDYDDDCCCpppfWWWWASSSSSSSSWWWWWWWAK",
    "KBSSAWWWfgYYYYYYYYYYYYDDDFFFEECpppfWWWSSSSSSSSWWWWWWWWWAK",
    "KBSSAWWWfgYYYYYYhYYhhhhhFRRREECpppfWWWSSSSSWWWWWWWWWWWAK.",
    "KBSSAWWWfgYYYhhhYYhYhhpRRRRREECCoofWWWWSWWWWWWWWWWWWWAAK.",
    "KBSSAWWWfghhhhhYFFFYYppRREEECCCCoofWWWWWWWWWWWWWWWWWAAK..",
    "KBSSAWWWfhpppYYYYYYYYppEEFFFCCCCDDDWWWWWWWWWWWWWWWWWAK...",
    "KBSSAWWWfhhhhYFFYYYYYpoFFFFFCCCDDDDWWWWWWWWWWWWWWAAAK....",
    "KBSSAWWWfhppYYYYYYYYooCFFCCCDDDDDDDWWWWWWWWWWWAAAKKK.....",
    "KBSSAWWWfpppYYYYYYYoooCCCDDDDDDDDDWWWWWWWWWAAAKKK........",
    "KBSSAWWWfpppYYYYYYoaaDDDDDDDDDDWWWWWWWWWAAAKKK...........",
    "KBSSAWWWfpoooooYaaaaDDDDDDDDWWWWWWWWWAAAKKK..............",
    "KBSSAWWWfooooaaacccDDDDDDWWWWWWWWWAAAKKK.................",
    "KBSSAWWWfoaaacccdddDDDWWWWWWWWWAAAKKK....................",
    "KBSSAWWWfacccaddffDWWWWWWWWWAAAKKK.......................",
    "KBSSAWWWfcaaafffWWWWWWWWWWWWAKK..........................",
    "KBSSAWWWfafffWWWWWWWWWAWWWWWK............................",
    "KBSSAWWWffWWWWWWWWWAAAAAWWWAK............................",
    ".KSSAWWWWWWWWWWWAAAKKKSAWWAK.............................",
    "..KSAWWWWWWWWAAAKKK...KKAAK..............................",
    "...KSAWWWWAAAKKK........KK...............................",
    "....KKAAAAKKK............................................",
    "......KKKK..............................................."
  ] };
  const hand = { x: 14, y: 35, rows: [
    "............KKKK................",
    "..........KKSSSSK...............",
    ".........KBSSCCCSK..............",
    "........KBSCCCWWCSK.............",
    ".......KBBSCWWWWCSK.............",
    ".......KBBSCWWWWCSK.............",
    ".......KBBSCWWWWCCKKKK..........",
    ".......KBBSCWWWWCBSSSSK.........",
    ".......KBBSCWWWWCBSCCSSKKKKK....",
    ".......KBBSCWWWWCBSCWWBSSSSSK...",
    "......KKBBCCWWWWCBSWWWBWCCSCSK..",
    "....KKSKBBCWWWWWWBSWWWBWWWSWWSK.",
    "..KKSSCSBBCWWWWWWBSWWWBWWWSWWCSK",
    ".KBSCCWCSSCWWWWWWBWWWWBWWWSWWCSK",
    "KBBCCWWWWBCWWWWWWWWWWWBWWWSWWCSK",
    "KBBCCCWWWWBWWWWWWWWWWWWWWWWWWCSK",
    "KBBSCCCWWWWBWWWWWWWWWWWWWWWWWCSK",
    "KBBSCCCCWWWWBWWWWWWWWWWWWWWWWCSK",
    "KBBBSCCCCWWWWWWWWWWWWWWDDDDDCCSK",
    ".KBBBSCCCCCWWWWWDDDDDDDCCCCBDSSK",
    "..KBBBBSCCCCDDDDBCCCWWWWWCCBDSK.",
    "...KKBBBSCCDBCWWWWWWCCCCCCCBDK..",
    ".....KBBBSCDBBCCCCCCCCCCBBBBDK..",
    "......KBBBBSDBCCCCBBBBBBBBBDK...",
    ".......KKBBBDBBBBBBBBBBBBDDK....",
    ".........KBBBDDDDDDDDDDDDBK.....",
    "..........KBBBBBBBBBBBBBKK......",
    "...........KKKKKKKKKKKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 6, 1, 1);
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
  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(part.x + i + dx, part.y + j + dy, row[i]);
      }
    });
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const k=(t+29)%64,touch=pulse(k,5,11,16,22),popup=pulse(k,12,21,47,57);
    paint(link,0,3+Math.round(touch));
    if(popup)stretch(card,27,40,.45+popup*.55,popup);
    paint(hand,4,Math.round(4*touch));
    if(k>=10&&k<17){
      const f=k-10;
      stroke(24-f,39,21-f,36,2,"G");
      stroke(38+f,35,41+f,32,2,"G");
    }
    return canvas;
  };
})();
return linkpreview_iso;
}
]);
