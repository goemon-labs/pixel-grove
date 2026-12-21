window.pixelBatch("1801-16bit",[
function(){
const unicorn_16bit = (() => {
  // ユニコーン　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#756298", A: "#abb1dd",
    C: "#dedffd", W: "#fffdf5", J: "#a84e29", O: "#cf722e",
    T: "#ef9945", G: "#ffbd32", Y: "#fff38b", Z: "#108398",
    f: "#4a2363", g: "#7640b9", h: "#ba74ef", i: "#e1abff",
    p: "#ff90b5", u: "#ffcedc", t: "#ffdab5"
  };

  const tail = { x: -34, y: -5, rows: [
    ".............KKKKK.......",
    ".........KKKKKKKKKKK.....",
    "........KKKKKKfffKKKKK...",
    ".......KKKfffghffffKKKKK.",
    "......KKKffgiihhhffffKKKK",
    "......KKfghuiiiiihhffffKK",
    ".....KKKhiuuuiiihhhhgfKKK",
    "....KKKfiuuuiihhhhhhfKKK.",
    "....KKfguuuihhhhhhhfKKK..",
    "....KKfhuuihhhhhhhhKKK...",
    "....KKghuiihhhghhhhKK....",
    "....KKgiiihhhgghhhhKK....",
    "....KKgiihhhggihhhfKK....",
    "...KKKgiihhhggihhhfKK....",
    "...KKfgihhhhggihhhfKK....",
    "...KKfghhhhgggihhgfKK....",
    "...KKfghhhhggghhhgfKK....",
    "...KKfgphhgggghhggfKK....",
    "..KKKfphhgggfhhggfKKK....",
    ".KKKfgpggggfghgggfKK.....",
    "KKKffpgggfffggggfKKK.....",
    "KKffggfffffggggfKKK......",
    "KKKKKffffKfggfffKK.......",
    ".KKKKKKKKKfffffKKK.......",
    "....KKKKKfffKKKKK........",
    ".......KKKKKKKKK.........",
    "........KKKKK............"
  ] };

  const far = { x: -16, y: 1, rows: [
    "....KKKK............................",
    "...KKKKKKKK................KKKK.....",
    "...KKBBKKKKKK............KKKKKKK....",
    "...KKBBBBBKKKK.........KKKKKBBKK....",
    "...KKBBBBBBBKK.......KKKKKBBBBKK....",
    "...KKBAABBBBKK......KKKKBBBBBBKK....",
    "..KKKBAAAAABKK......KKBBBBBBBBKK....",
    "..KKBAAAAAABKK......KKBBBBBBABKK....",
    "..KKBAAAAABBKK......KKBBBBBAABKK....",
    "..KKBAAAAABKKK......KKBBBBAAABKK....",
    "..KKAAAAAABKK.......KKKBBAAAABKK....",
    ".KKKAAAAABBKK........KKBBAAAABKK....",
    ".KKBAAAAABBKK........KKBBBAAABKK....",
    "KKKAAAAABBKKK........KKBBBAAABKKK...",
    "KKBAAAABBKKK.........KKBBBAAABBKK...",
    "KKBAAABBKKK..........KKKBBAAAABKK...",
    "KKBAAABBKK............KKBBBAAABKK...",
    "KKKBAAABKKK...........KKBBBAAAAKKK..",
    ".KKBAAABBKK...........KKKBBAAAABKKK.",
    ".KKBAAABBKKK...........KKBJJGGGJJKK.",
    ".KKBJTTTJJKK...........KKBJJGGGJJKK.",
    ".KKKJTTTJJKK...........KKKJJJJJJJKKK",
    "..KKJJJJJJKKK...........KKBBBBBBBBKK",
    "..KKBBBBBBBKK...........KKKKKKKKKKKK",
    "..KKKKKKKKKKK............KKKKKKKKKK.",
    "...KKKKKKKKK........................"
  ] };

  const pony = { x: -22, y: -18, rows: [
    "............................KKK.........",
    "...........................KKKKKK.......",
    "...........................KKBKKKK......",
    "..........................KKKBBBKKKK....",
    "..........................KKBBABBKKKKK..",
    ".........................KKKBBAAABBKKKK.",
    ".........................KKBBAACAAABBKKK",
    ".........................KKBBACCCAAAABKK",
    "........................KKKBAAWCCCCAABKK",
    "........................KKBBAWWCCCCCABKK",
    ".......................KKKBAWWWCCCCCABKK",
    "...........KKKKKKKK...KKKBBAWWWCCCCABBKK",
    ".......KKKKKKKKKKKKKKKKKKBAWWWWCCCCABBKK",
    "......KKKKKKBBBBBBKKKKKBBWWWWWWCCCCABKKK",
    ".....KKKBCCCWWWWWWCBBBBWWWWWWWWCCCCABKK.",
    "....KKKBCWWWWWWWWWWWWWWWWWWWWWWCCCAABKK.",
    "....KKBAWWWWWWWWWWWWWWWWWWWWWWWCCCAABKK.",
    "...KKKBCWWWWWWWWWWWWWWWWWWWWWWWCCCAABKK.",
    "..KKKBCWWWWWWWWWWWWWWWWWWWWWWWCCCCABBKK.",
    "..KKBAWWWWWWWWWWWWWWWWWWWWWWWWCCCCABBKK.",
    "..KKACWWWWWWWWWWWWWWWWWWWWWWWACCCCABKKK.",
    "..KKABBWWWWWWWWWWWWWWWWWWWWWACCCCCABKK..",
    "..KKBBWWBWWWWWWWWWWWWWWWWWWABBBBCCABKK..",
    "..KKBBWWWWWBWWWWWWWWWWWWWWWWWAABCABBKK..",
    "..KKKBWWWWWABBWWWWWWWWCWWWWWWAABAABKKK..",
    "...KKWWWWWAABBCCCCCCCCCWWWWWAABAABBKK...",
    "...KKWWWWWABBBCCCCCCCCCWWWWWAABAABKKK...",
    "...KKWWWWWABBBAACCCCCCCWWWWWAABABKKK....",
    "..KKKWWWWAABBAAAAAAAAAAWWWWWAABBBKK.....",
    "..KKWWWWWABBBBBBBBBBBAAWWWWAABBBKKK.....",
    "..KKWWWWAABBBBBBBBBBBBBWWWWAABBKKK......",
    "..KKWWWWABBBKKKKKKKKKKKWWWWAABKKK.......",
    "..KKWWWAABBBKKKKKKKKKKKWWWWAABKK........",
    ".KKKWWAABBBKKK.......KKWWWWAABKK........",
    ".KKBWWAABBKKK........KKWWWWAABKK........",
    ".KKWWWABBBKK.........KKWWWAABKKK........",
    ".KKWWAABBBKK.........KKWWWAABKK.........",
    ".KKWWAABBBKK........KKKWWWAABKK.........",
    "KKKWWAABBKKK........KKBWWWAABKKK........",
    "KKBAAAABBKK.........KKBWWWAABBKK........",
    "KKBYYYGJJKKK........KKJYYYYGJJKKK.......",
    "KKBGGGGGJJKK........KKJGGGGGJJJKK.......",
    "KKJGGGGGJJKKK.......KKJGGGGGJJJKKK......",
    "KKJJJJJJJJJKK.......KKJJJJJJJJJJKK......",
    "KKKKKKKKKKKKK.......KKKKKKKKKKKKKK......",
    ".KKKKKKKKKKK.........KKKKKKKKKKKK......."
  ] };

  const mane = { x: -10, y: -20, rows: [
    "................KK.....",
    ".............KKKfgK....",
    "...........KKffgggfKK..",
    "..........KffggghhgffK.",
    ".........KfghhhhhhgfffK",
    "........KghhhhhhhggfffK",
    ".......KghiuhhhhhgggfK.",
    "......KgguuihhhhggggfK.",
    "......KgiiihghhhgggffK.",
    "....KKgiiihghhhggggffK.",
    ".KKKghhiigghhphgggffK..",
    "KfghhhgggfghphggggffK..",
    ".KfffgggfghphhgggfffK..",
    "..KfffffghphhgggffffK..",
    "...KffffgphhhgggfffK...",
    "....KKfghhhggggffffK...",
    "....KfghhgggggffKKK....",
    "...KffffggggffffK......",
    "..KffffffffffffK.......",
    "...KKKKKfffffKK........",
    "........KffKK..........",
    ".........KK............"
  ] };

  const face = { x: 0, y: -31, rows: [
    "..........................KKK.",
    ".........................KKKKK",
    "........................KKKGKK",
    ".......................KKKYGKK",
    ".KKKK.................KKKYGKKK",
    "KKKKKKKK.............KKKYGGKK.",
    "KKAAKKKKK...........KKKYGGJKK.",
    "KKAACAAKKK.........KKKJOGGJKK.",
    "KKKACCAAKKK..KKffKKKKJYGOOKKK.",
    ".KKACpCAAKKKfffhhhfKJYGGGJKK..",
    ".KKKCppCAAffhhiihhhhfOGGGJKK..",
    "..KKCpppCffhiiiihhhhhfOOOJKK..",
    "..KKKCppfhiuuuihhhfffffGJKKK..",
    "...KKCpphhiiihhhhffGGGGJJKK...",
    "...KKCphhhhhhhhhhhffGGGJKKK...",
    "..KKKCfhhhhhfffffffWJJJKKK....",
    "..KKACffKhhffffffWWWWJAKK.....",
    "..KKACffKfWWWWWWWWWWWWAKK.....",
    "..KKACCKffWWWWWWWWWWWWAKK.....",
    "..KKAACKfWWWWWWWWWWWWWAKK.....",
    "..KKAACfCCWWWWWWWWWWWWAKK.....",
    "..KKKACCCCWWWWWWWWWWWWAKKKK...",
    "...KKACCCCWWWWWWWWWWWWWAKKKK..",
    "...KKAACCCWWWWWWWWWWWWWWAAKKK.",
    "...KKAACCCppppWWWWWWWuuWAAAKKK",
    "...KKKACCCppppWWWWWWuuttttAAKK",
    "....KKKAACCCCWWWWWuuuuttKKuAKK",
    ".....KKKAAAAACCCWuuuuuuuKKuuKK",
    "......KKKAAAAAAACuuuuuuuuuuKKK",
    ".......KKKKKKKAAAAuDDuuuuuuKK.",
    "........KKKKKKKAAAuuuDDuuuAKK.",
    ".............KKKAAAAuuuuAAKKK.",
    "..............KKKKKAAAAAKKKK..",
    "...............KKKKKKKKKKKK...",
    "..................KKKKKKK....."
  ] };

  const eye = { x: 14, y: -14, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KKKKK",
    "KZZZK",
    ".KKK."
  ] };

  const blink = { x: 13, y: -10, rows: [
    "KK...KK",
    "KKKKKKK",
    ".KKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 46, y + 44, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const a = t * Math.PI / 36;
    const nod = Math.round(pulse(t, 22, 32, 36, 48) * 2);
    bend(tail, (_, y) => Math.sin(2 * a - y * .09) * Math.max(0, y) * .15);
    paint(far);
    paint(pony);
    wave(mane, x => Math.sin(a * 2 + x * .17) * Math.max(0, 6 - x) * .14 + nod * .5);
    paint(face, 0, nod);
    paint(t >= 33 && t < 36 ? blink : eye, 0, nod);
    return canvas;
  };
})();
return unicorn_16bit;
},
function(){
const mermaid_16bit = (() => {
  // 人魚　12fps・64コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", M: "#691839", E: "#aa1933",
    R: "#f03740", P: "#ff8464", H: "#783725", J: "#a84e29",
    I: "#ffdc98", F: "#fff1ca", Q: "#103965", Z: "#0c7390",
    X: "#1cc4b3", z: "#97ffe1", f: "#4a2363", g: "#743eaa",
    h: "#975bec", p: "#ff90b5", s: "#f59b70", t: "#ffdcad"
  };

  const hair = { x: -28, y: -26, rows: [
    "............................KKKK.................",
    "..........................KKKKKKKK...............",
    "......................KKKKKKKMMKKKKK.............",
    "...................KKKKKKKKRRRMMMKKKK............",
    "..................KKKKKRPPPPPPPPMMMKKKK..........",
    ".................KKKRRPPPPPPPPMMMMMMKKKKK........",
    "................KKKRPPPPPPPRRMMMMMMMMMKKKKK......",
    "...............KKKPPPPPRRRRREEEMMMMMMMMMKKKK.....",
    "..............KKKPPPPRRRRRRREEEEEMMMMMMMMMKKK....",
    ".............KKKEPPPRRRRRRREEEEEEEEMMMMMMMMKK....",
    "............KKKEPPPRRRRRRRREEEEEEEEEEMMMMMMKKK...",
    "............KKERPPPRRRRRRRRREEEEEEEEEEMMMMMMKK...",
    "............KKERPPRRRRRRRRRREEEEEEEEEEEMMMMMKKK..",
    "...........KKKRPPRRRRRRRRRRRREEEEEEEEEEEMMMMMKK..",
    "...........KKERPRRRRRRRRRRRRREEEEEEEEEEEEMMMMKKK.",
    "...........KKERRRRRRRRRRRRRRREEEEEEEEEEEEEMMMMKK.",
    "...........KKERRRRRRRRRRRRRRRREEEEEEEEEEEEMMMMKKK",
    "..........KKKRPPRRRMRRRRRRRRRREEEEEEEEEEEEMMMMMKK",
    "..........KKERPPRRMRRRRRRRRRREEEEEEEEEEEEMMMMMMKK",
    ".........KKKEPPPRMRRRRRRRRRRREEEEEEEEEEEEMMMMMMKK",
    ".........KKEEPPRRMRRRRRRRRRREEEEEEEEEEEEEMMMMMKKK",
    "........KKKEPPPRMRRRRRRRRRRREEEEEEEEEEEEEMMMMMKK.",
    "........KKEEPPMMRRRRRRRRRRREEEEEEEEEEEEEMMMMMMKK.",
    ".KKKKK.KKKEMMMRRRRRRRRRRRREEEEEEEEEEEEEEMMMMMKKK.",
    "KKKKKKKKKERRRRRRRRRRRRRRRREEEEEEEEEEEEEEMMMMMKK..",
    "KKMMMKKKEERRRRRRRRRRRRRRREEEEEEEEEEEEEEMMMMMKKK..",
    "KKKMMMMMERRRRRRRRRRRRRRRREEEEEEEEEEEEEMMMMMMKK...",
    ".KKMMMMERRRRREEEEEERRRRREEEEEEEEEEEEMMMMMMMKKK...",
    ".KKKMMMRREEEEEEEEEEEEEEEEEEEEEEEEEEMMMMMMMKKK....",
    "..KKMMEEEEMMMMEEEEEEEEEEEEEEEEEEEEMMMMMMMKKK.....",
    "..KKKMMMMMMMMMMMMEEEEEEEEEEEEEEEMMMMMMMKKKK......",
    "...KKKKKKKKKKKKMMMMEEEEEEEEEEEMMMMMMMMKKKK.......",
    "....KKKKKKKKKKKKKMMMMMEEEEMMMMMMMMMMMKKK.........",
    "..............KKKKKMMMMMMMMMMMMMMKKKKKK..........",
    "................KKKKKMMMMMKKKKKKKKKKKK...........",
    "..................KKKKKKKKKKKKKKKK...............",
    "....................KKKKKKK......................"
  ] };

  const flukes = { x: -30, y: -2, rows: [
    ".................KKK..",
    "...............KKKKKK.",
    ".............KKKKKQKK.",
    ".KKKK......KKKKKQQXKK.",
    "KKKKKKK...KKKKQQXXXKKK",
    "KKQQKKKKK.KKQQXXzXZQKK",
    "KKZZQQKKKKKKQXXzXXZQKK",
    "KKZXXZQQKKKKQXXzXXQQKK",
    "KKQZzXXXQKKKXXzXXZQQKK",
    "KKQZZzzXXQKQXzXXXZQQKK",
    "KKKZZXXzXXQQXXXXZZQKKK",
    ".KKKZZXXXXQQXXXZZZQKK.",
    "..KKKZZXXXXXXXXZZQKKK.",
    "...KKQZZZXXXXXZZZQKK..",
    "...KKKQZZZZXXZZZQQKK..",
    "....KKKQZZZZZZZZQQKK..",
    ".....KKKQQQQQQQQQKKK..",
    "......KKKKKKQQQQQKK...",
    ".......KKKKKKKKKKKK...",
    "...........KKKKKKK...."
  ] };

  const tail = { x: -20, y: 3, rows: [
    "...................KKKKKKKK.........",
    "..................KKKKKKKKKKKKKKKK..",
    ".................KKKQQQQQQKKKKKKKKK.",
    ".................KKQQQQQQQQQQQQQQKK.",
    "................KKKXXXZZZQQQQQQQQKK.",
    "...KKKK........KKKQXXXXXXXXXZZZZQKK.",
    "..KKKKKKK.....KKKQXXzzXXXXXXXXXZQKKK",
    ".KKKQQKKKKK..KKKQQXXzzzzXXXXXXXZQQKK",
    ".KKQZZQQKKKKKKKKQXXzzzzzzzXXXXZZQQKK",
    "KKKQQZZZQQKKKKQQXXXzzzzzzXXXXXZZQQKK",
    "KKQQQQZXXXXQQQZXXXzzzzzzXXXXXZZZQQKK",
    "KKKQQQZZXXXXXXXXzzzzzzXXXXQXXQZQQKKK",
    ".KKKQQQZZZXXzzXzZzZXXXXXXXXQQZQQKKK.",
    "..KKKKQQZZZZXXXXXZXXXXXXXXZZZZQQKK..",
    "...KKKKQQQZZZZXXXXXXXXXXZZZZZQQKKK..",
    ".....KKKQQQQZZZZZZZZZZXXZZZZQQKKK...",
    "......KKKKQQQQZZZZZZZZZZZZZQQKKK....",
    ".......KKKKQQQQQQQZZZZZZQQQQKKK.....",
    ".........KKKKQQQQQQQQQQQQQKKKK......",
    "..........KKKKKKKKQQQQQQKKKKK.......",
    "............KKKKKKKKKKKKKKK.........",
    ".................KKKKKKKK..........."
  ] };

  const rightArm = { x: 8, y: -4, rows: [
    "..KK............",
    ".KJsK...........",
    ".KJssK..........",
    ".KJJssK.........",
    "KJJJsssKK...KK..",
    "KJJJsssJJKKKJJK.",
    "KJJJssssJJJJJsK.",
    ".KJJJssssttttssK",
    "..KJJssssttttssK",
    "..KJJJsssssssJK.",
    "...KJJJJssJJKK..",
    "....KKKJJJKK....",
    ".......KKK......"
  ] };

  const body = { x: -4, y: -9, rows: [
    ".....KKKKKKK.........",
    "....KKKKKKKKKKKKKK...",
    "....KKHHHHHKKKKKKKK..",
    "...KKKHHHHHHHHHHHKK..",
    "...KKHHsssssssssHKKK.",
    "..KKKHHssttttttsHHKK.",
    "..KKgfHsstttttgfsHKK.",
    ".KKKfghfftttfghhgHKK.",
    ".KKHfghhhffghhhhggKKK",
    ".KKffhhhhhIIhhhhhfHKK",
    ".KKfffghhhIIhhhhhffKK",
    ".KKffffgghhhggggffKKK",
    ".KKKfffgggggffffffKK.",
    "..KKHsfffffffffffKKK.",
    ".KKKHssttttttttHKKK..",
    ".KKHssstttttttsKKK...",
    "KKKssssttttttttsKKK..",
    "KKHHHsssssssssHHHKK..",
    "KKKKHHHHHsssHHHKKKK..",
    ".KKKKKKKHHHHKKKKKK...",
    "...KKKKKKKKKKKKK.....",
    ".......KKKKKK........"
  ] };

  const arm = { x: -11, y: -4, rows: [
    "...........KK...",
    "..........KsHK..",
    "........KKtssHK.",
    ".......KHttttHK.",
    ".......KstttssHK",
    "......KHtttsssHK",
    "......KtttsssHK.",
    "....KKtttsssHK..",
    "..KKttttsssHK...",
    ".KHttttssHHK....",
    "KstttsssHHK.....",
    ".KtsssHHHK......",
    ".KssHHHKK.......",
    "..KHHKK.........",
    "...KK..........."
  ] };

  const head = { x: -10, y: -27, rows: [
    ".............KKKKKKK..............",
    ".........KKKKKKKKKKKKKKK..........",
    ".......KKKKKKKRRRRRKKKKKKK........",
    "......KKKKRRRRRRRRRRRRRKKKK.......",
    ".....KKKMRRRRRRPPPPPRRRRMKKK......",
    "....KKKRRRRPPPPPPPPPPPPRRRKKK.....",
    "...KKKRRRRPFFFFPPPPPPRRRPPRKKK....",
    "..KKKRRRRPPFFFFPPRRRRRRRPPPPKKK...",
    "..KKMRRRPPPPPPPPRRRRRRMRRPPPPKKK..",
    ".KKKRRRPPPPPPPPRRRRRRMMMRRRPPRKK..",
    ".KKEEEPPPPPRRRRRRRRMMMtMMRRRRRKKK.",
    "KKKEERRRRRRRRRRRRMMMttttMMMRRRRKK.",
    "KKMEERRRRRRRMMMMMMMttttttMMMMRRKKK",
    "KKMRRRRRMMMMMMMMMttttttttttMMMMMKK",
    "KKMRERRMMMMMMMtttttttttttttttsMMKK",
    "KKMRERMMMMMtttttttttttttttttttsKKK",
    "KKMMEMMMMMstttttttttttttttttttsKK.",
    "KKKMREsMMsstttttttttttttttttttsKK.",
    ".KKMMEssssstttppppttttttttttppsKK.",
    ".KKKMEJsssssttppppttttttHtttppKKK.",
    "..KKMMEEJssssttttttttHHHttttsJKK..",
    "..KKKMMEEEEssstttttttttttttsJKKK..",
    "...KKKMEEEEEJJssssttttttsssJKKK...",
    "....KKKMEEEEEEJJJJsssssJJJKKKK....",
    ".....KKKMEEEEEEEEEJJJJJJMKKKK.....",
    "......KKKKMMMMMMMMMMMMMKKKK.......",
    ".......KKKKKKKMMMMMKKKKKKK........",
    ".........KKKKKKKKKKKKKKK..........",
    ".............KKKKKKK.............."
  ] };

  const eyes = { x: 6, y: -14, rows: [
    ".KK.......KK.",
    "KWWK.....KWWK",
    "KWWK.....KWWK",
    "KKKK.....KKKK",
    "KQQK.....KQQK",
    ".KK.......KK."
  ] };

  const shut = { x: 6, y: -10, rows: [
    "KKKKK....KKKKK",
    "KKKKK....KKKKK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 37, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 64;
    const a = t * Math.PI / 32;
    const y = Math.round(Math.sin(a * 2) * 2);
    const kick = Math.sin(a * 2 - 1.1);
    wave(hair, x => y + .10 * Math.max(0, -x) * Math.sin(a * 2 + x * .12));
    tilt(flukes, -16, 12, -.21 * Math.sin(a * 2 - 1.8), 0, y + Math.round(kick * 3));
    wave(tail, x => y + Math.max(0, -x) * kick * .18);
    tilt(rightArm, 12, 0, -.15 * Math.cos(a * 2), 0, y);
    paint(body, 0, y);
    tilt(arm, 0, -1, .21 * Math.sin(a * 2), 0, y);
    paint(head, 0, y - 2);
    paint(t >= 26 && t < 29 ? shut : eyes, 0, y - 2);
    return canvas;
  };
})();
return mermaid_16bit;
},
function(){
const fairy_16bit = (() => {
  // 妖精　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", W: "#fffcf5", P: "#ff837f", H: "#783725",
    J: "#a84e29", O: "#cf722e", T: "#ef9945", G: "#ffbd32",
    Y: "#fff38b", V: "#144832", N: "#1a7c42", U: "#45b547",
    L: "#aced55", b: "#2453aa", c: "#198fe5", d: "#66daffdf",
    n: "#c3faffbd", s: "#e9905e", t: "#ffdbaf"
  };

  const farWings = { x: -16, y: -27, rows: [
    ".....KK.............",
    "....KbbKKK..........",
    "...KbbdbbbK.........",
    "..KbdddddbbK........",
    ".KbddnnnnddbK.......",
    ".KbddnnnndddbK......",
    "..KdddddddddbK......",
    "..KbddnddddddbK.....",
    "..KbdddndddddbK.....",
    "..KbddddndddddK.....",
    "...KddddndddddbK....",
    "...KbddddndddddK....",
    "...KbdddddnddddK....",
    "....KbdddddddddbK...",
    ".....KbddddddddbK...",
    ".....KbbdddddddbbK..",
    "......KbddddddddbK..",
    ".......KbdddddddbK..",
    "........KbddddddbbK.",
    ".........KddddddbbK.",
    "..........KdddddbbK.",
    "..........KbddddbbbK",
    "...........KdddddbbK",
    "............KddddbbK",
    ".............KdddbbK",
    "..............KddbK.",
    "..............KdbbK.",
    "..............KddK..",
    ".............KddbbK.",
    "..........KKKdbbKK..",
    ".......KKKbdddbbK...",
    ".....KKbbbdddbbK....",
    "....KbbbddddbbK.....",
    "....KbbddddbbbK.....",
    "...KbbdddddbbK......",
    "...KbdddddbbbK......",
    "..KbbddddbbbK.......",
    "..KbdddddbbK........",
    ".KbdddddbbbK........",
    ".KbbbbbbbbK.........",
    "KbbbbbbbbbK.........",
    ".KKKKbbbbK..........",
    ".....KKKK..........."
  ] };

  const wings = { x: -28, y: -21, rows: [
    ".....KKK.......................",
    "....KbbbKKKK...................",
    "..KKbbcccbbbKK.................",
    ".KbbcddnnccccbKK...............",
    "KbccdnnnnnnddccbKK.............",
    "KbcdnnWWWWWnndccbbK............",
    "KbddnnWWWWWnnnddcbbK...........",
    "KbcdnnnnnnnnnnnddccbK..........",
    "KbbdnnnnnnnnnnnnndccbK.........",
    "KbbcdnnnnnnnnnnnnndccK.........",
    ".KbbdddnnnnnnnnnnnnccbK........",
    "..KbcddddnnnnnnnnnnnccbK.......",
    "...KbddddddnnnnnnnnndcbbK......",
    "...KbcdddddddnnnnnnnnccbK......",
    "....KbccdnnddddnnnnnndccbK.....",
    ".....KbbccdnnddddnnnnnccbK.....",
    "......KbbbccdnnddddnnndccbK....",
    ".......KKbbbccdddddddnndccK....",
    ".........KKbbbcccdddddddccbK...",
    "...........KKbbbccccccdddccK...",
    ".............KKbbbbccccccccK...",
    "............KKKbbbbbbbbbbcccKK.",
    ".........KKKbbbbcccccdddddcbbbK",
    ".......KKbbbbcddddnnnnnddcbbbK.",
    "......KbbbcddnnnnnnnnnddcbbbK..",
    "......KbcddnnnnnnnnnddccbbbK...",
    ".....KbbdnnnnnnnnnnddcccbbK....",
    ".....KbcnWWWnnnnndddcccbbK.....",
    "....KbbdnWWWnnnndddcccbbK......",
    "....KbddnnnnnndddccccbbK.......",
    ".....KbdddddddddccccbbK........",
    ".....KbbcddddcccccbbbK.........",
    "......KbccccccccbbbKK..........",
    "......KbbccccbbbbKK............",
    ".......KKKbbbbKKK..............",
    "..........KKKK................."
  ] };

  const feet = { x: -11, y: 8, rows: [
    "..................KKKKKKKKK.",
    "..........KKKKKKKKKKKKKKKKKK",
    ".........KKKKKKKKKKJJJJJJJKK",
    "........KKKsssJJJJJtttJJJJKK",
    ".......KKKssssssssJttttttJKK",
    ".......KKJsssssssJJttttttJKK",
    ".KKKKKKKKsssssssJJJtttttJKKK",
    "KKKKKKKKJssssssKKJJtttttJKK.",
    "KKJLLNNssssssJKKKKKttttJJKK.",
    "KKKLLNNsssssKKKKKKttttJJKKK.",
    ".KKNNNNsssJKKKKKKKttttJJKK..",
    ".KKNNNNsJKKKK.KKKJtttJJKKK..",
    ".KKKKJJKKKKK.KKKNNtttJJKK...",
    "..KKKKKKKK...KKUUNNNNJKKK...",
    "....KKKK.....KKUUUUNNNJKK...",
    ".............KKKUUUUNNNKK...",
    "..............KKUUUUUNKKK...",
    "..............KKKKKNKKKK....",
    "...............KKKKKKKK.....",
    "..................KKK......."
  ] };

  const tunic = { x: -10, y: -6, rows: [
    ".............KKKKK.................",
    "...........KKKKKKKKKKKKK...........",
    "..........KKKKJJJKKKKKKKKKK........",
    ".........KKKNNNNNVVVVVVKKKKK.......",
    ".........KKNNNNNNNNNNNNJJJKK.......",
    "........KKKUUULLLLLLUUNtJJKKKKKKK..",
    "........KKNUULLLLLLLUUNJtJJKKKKKKK.",
    ".......KKKUULLLLLLLLUUNJJttJJJttKKK",
    "......KKKNUULLLLLLLUUNVJJttttttttKK",
    "......KKNUULLLUULGYYVVVJJJtttttttKK",
    ".....KKKNULLLVVVVGYYUNVJJJJtttJJJKK",
    "....KKKNULLLLUUUUGGGUUVVJJJJJJJKKKK",
    "...KKKNNULLLUUUUUUUUUUUVKJJJKKKKKK.",
    "..KKKVNULLLLNUUUUUUUNUUUVKKKKKKK...",
    ".KKKVNNLLLLVUUUUNUUUNVNUUVKKK......",
    "KKKVVNUUNVVVUUUNNNUUNVVVNNVKK......",
    "KKVVNNVVVVVUUNNNVNUUNVVVVVVKKK.....",
    "KKKKKKVVVVVUNNVVVVNUNVVKKVVVKK.....",
    ".KKKKKKKKVVNVVVVVVVVNVKKKKKKKK.....",
    ".....KKKKKVVVVKKKVVVVVKKKKKKK......",
    "........KKVVKKKKKKKVVKKK...........",
    "........KKKKKKK.KKKKKKK............",
    ".........KKKK.....KKKK............."
  ] };

  const arm = { x: -8, y: -2, rows: [
    ".........KK...",
    "........KtOK..",
    ".......KtttOK.",
    ".......KtttOK.",
    "......KtttttOK",
    "..KKKKKttttOOK",
    ".KOOOtttttOOK.",
    ".KtttttttOOK..",
    "KOOttttOOOK...",
    ".KOttOOOKK....",
    "..KOOKKK......",
    "...KK........."
  ] };

  const head = { x: -7, y: -29, rows: [
    ".......KKKKKKK...................",
    "....KKKKKKKKKKKKK................",
    "...KKKKKOOOOOKKKKK...............",
    "..KKKTGGGGGTTTOOKKKK.............",
    ".KKKTGGGGGGGTTTOOKKKKKKK.........",
    ".KKTGGYYYYGGGTGGGGGKKKKKK........",
    "KKKTTGYYYYJGGGGGGGGGGGJKKKK......",
    "KKTTTTGGGGGGGGGGGGGGGGHHKKKKK....",
    "KKJTTTTJGYYGGYYYYYYYYYGGOHKKKK...",
    "KKJTTTJYYGGYYYWWWWYYGGGGGGHHKKK..",
    "KKKJTJYYGYYYYYWWWWGGGGGGGGGGHKK..",
    ".KKJJYYGYYYYYYYYGGGGGGGOGGGGGKKK.",
    ".KKKYYYYGGGYYYGGGOGGGOOHOOGGGOKK.",
    ".KKKYYYOOGGGGGGGOOGOOOHtHHOOGGKK.",
    ".KKJYYYHHHHGGGOOHHOOOHttHHHOOOKKK",
    "KKKJGYYYYHHHGOOHHHHHtttttHHHHOHKK",
    "KKJJGGYYYJsHOOOHHtttttttttttHHHKK",
    "KKKssJJJYsstOOHHtttttttttttttJKKK",
    ".KKJssssJsstOHHHtttttttttttttsKK.",
    ".KKKJssssssHHHHttttttttttttttsKK.",
    "..KKJJsssssHHttttttttttttttttsKK.",
    "..KKKJJsssssstPPPttttttttttPPJKK.",
    "...KKJJJJsssstPPPttttHHHttttJKKK.",
    "...KKKJJJJJssstttttttttttttJKKK..",
    "....KKKJJJJJJssstttttttttsKKKK...",
    ".....KKKKJJJJJJssssssJJJJKKKK....",
    "......KKKKJJJJJJJJJJJJJKKKK......",
    "........KKKKKKJJJJJKKKKKKK.......",
    ".........KKKKKKKKKKKKKKK.........",
    ".............KKKKKKK............."
  ] };

  const eyes = { x: 9, y: -13, rows: [
    ".KK......KK.",
    "KWWK....KWWK",
    "KWWK....KWWK",
    "KKKK....KKKK",
    "KVVK....KVVK",
    ".KK......KK."
  ] };

  const closed = { x: 9, y: -9, rows: [
    "KKKKK...KKKKK",
    "KKKKK...KKKKK"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const flap = Math.cos(t * Math.PI / 3);
    const a = t * Math.PI / 15;
    const y = Math.round(Math.sin(a) * 2 + .55 * flap);
    stretch(farWings, 1, 1, .98 - .13 * flap, 1.05, -2, y);
    stretch(wings, 0, 1, .82 + .18 * flap, .9 + .1 * flap, 0, y);
    tilt(feet, 6, 12, Math.sin(a - 1) * .16, 0, y);
    paint(tunic, 0, y);
    tilt(arm, 2, 1, .19 * Math.cos(a), 0, y);
    paint(head, 0, y);
    paint(t >= 28 && t < 31 ? closed : eyes, 0, y);
    return canvas;
  };
})();
return fairy_16bit;
},
function(){
const mummy_16bit = (() => {
  // ミイラ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#565576", W: "#fffcf5",
    H: "#765059", G: "#ffbd32", Y: "#fff38b", I: "#efd2a0",
    F: "#fff1c8", k: "#685061", y: "#9d7c78", w: "#dec699"
  };

  const feet = { x: -16, y: 8, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKDDDDDDDDDDDDDDDDDDDDDKK....",
    "..KKKDyyyyyDDDDDDDDDDBBBBBKK....",
    "..KKDDwwyyyyyyyyBBBBBBBBBBKK....",
    "..KKDywwwwwwyyyDDBBBBBBBBDKK....",
    ".KKKDwwwwwwwwwyDDByyyBBBBKKK....",
    ".KKDDFFFwwwwwwDDDDyyyyyBBKKKK...",
    ".KKDwwwwFFFFwyDDDDBByyyyyDKKKKK.",
    "KKKDHHHwwwwwwDDDDDDBBByyyBDDKKKK",
    "KKDyyyyHHHHwyDDDDDDBBBBwwwwwBDKK",
    "KKDyyyyyyyyyDDDKKDDDBBBwwwwwBBKK",
    "KKDyyFFFFFFFyyDDKKDDBBBBBBBBBBKK",
    "KKDyyFFFFFFFyyyDKKKDDDDDDDDDDDKK",
    "KKDyyyyyyyyyyyyDKKKKKKKKKKKKKKKK",
    "KKDDDDDDDDDDDDDDKKKKKKKKKKKKKKK.",
    "KKKKKKKKKKKKKKKKKK..............",
    ".KKKKKKKKKKKKKKKK..............."
  ] };

  const backArm = { x: 1, y: -4, rows: [
    "........KKKKKKKKKKKK..",
    "......KKKKKKKKKKKKKKK.",
    "...KKKKKKDDDDDDDDDDKK.",
    ".KKKKKKDDDwwwwBwwwwKKK",
    "KKKKDDDwwwBwwwBwwwwDKK",
    "KKDDDwwwwwBwwwBwwwDDKK",
    "KKKDDDwwwwwBwwBwwwDKKK",
    ".KKDDDDwwwwBwDBDDDDKK.",
    ".KKKDDDDDDDDDDDDDDKKK.",
    "..KKDDDDDDDKKKKKKKKK..",
    "..KKKKKKKKKKKKKKKKK...",
    "...KKKKKKKKK.........."
  ] };

  const rag = { x: -24, y: 2, rows: [
    "...............K...",
    "..............KkK..",
    ".............KwkK..",
    ".............KwkkK.",
    "............KwwkkK.",
    ".K..........KwwkkkK",
    "KkKK.......KwwwkkkK",
    "KwkkKK..KKKkwwkkkK.",
    "KwFwkkKKkkwwwwkkkK.",
    "KkwFFwkkwwwwwwkkK..",
    "KkwwwFFwwwwwwwkkK..",
    "KkkwwwwwwwwwwkkK...",
    ".KkkkwwwwwwkkKK....",
    "..KKkkkwwkkKK......",
    "....KKkkkKK........",
    "......KKK.........."
  ] };

  const chest = { x: -15, y: -6, rows: [
    ".....KKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKK..",
    "....KKkkkkkkkkkkkkkkKK..",
    "...KKKkyyykkkkkkkkkkKKK.",
    "...KKkkwwyyyyyyykkkkkKK.",
    "...KKkywwwwwyyyyyyyykKK.",
    "...KKkwwwwwwwwwyyyyykKK.",
    "..KKKkwwwwwwwwwwwyyyyKKK",
    "..KKkyFFwwwwwwwwwyyyykKK",
    "..KKkyFFFFwwwwwwwwyyykKK",
    ".KKKkFFFFFFFkwwwwwyyykKK",
    ".KKkkFFFFFFFkFFwwwyykKKK",
    ".KKkyDDFFFFkFFFFFwyykKK.",
    ".KKkyFFFDDDkFFFFFFFkKKK.",
    "KKKkwFFFFFFkDDFFwwwkKK..",
    "KKkywwwFFFkFFFDDDDwyKKK.",
    "KKkyHHwwwwkFFFwwwyDDkKK.",
    "KKKKkyHHHHwwwyyyyyyyyKK.",
    ".KKKKKkkkyHHHyyyyyyyyKKK",
    "...KKKKKkkkkkkkkkkkkkkKK",
    ".....KKKKKKKKKKkkkkkkkKK",
    ".......KKKKKKKKKKKKKKKKK",
    "..............KKKKKKKKK."
  ] };

  const frontArm = { x: -11, y: -2, rows: [
    "....KKK...................KK..",
    "..KKkkkKKKKKKKK........KKKkkK.",
    ".KkkwFFFFFkkkkkKKKKKKKKkkwwkK.",
    "KkwWWWFHFFFFFkFFFFkkkkyFFwwwwK",
    "KkkWWWFHFFFFFkFFFHFFFFyFwwwwkK",
    ".KkkwwFHFFFFkFFFFHFFFFywwwwwK.",
    ".KkkkwHwwwwwkwwwwwHwwwywwwwK..",
    ".KkkkkHwwwwkwwwwwwHwwwkkkkK...",
    "..KKKkkkkkkkkkkkkkkkkKKKKK....",
    ".....KKKKKKKKKKKKKKKK........."
  ] };

  const head = { x: -16, y: -24, rows: [
    ".......KKKKKKKKKKKKKKKKKK.......",
    "......KKKKKKKKKKKKKKKKKKKK......",
    ".....KKKFFFFFFFFFFFFFFFkKKK.....",
    "....KKKFFFFFFFFFFFFFFFFFFKKKK...",
    "...KKKFFWWWWFFFFFFFFFFFFFFKKKK..",
    "..KKKHHFWWWWWWWWFFFFFFFFFFFFKKK.",
    ".KKKFFFHHHHWWWWWFFFFFFFFFwwwwKK.",
    "KKKwwwwwFFFHHHHFFwwwwwwwwwwwwKKK",
    "KKwwwwwwwwwwwwwHHwwwwwwwwwwwwwKK",
    "KKwyyywwwwwwwwwwwwwwwwwwwwwwwwKK",
    "KKwwwwyyyywwwwwwwwwwwwwwFFFKDkKK",
    "KKwwwwwwwwyyywwwFFFFFKKKKKKKKDKK",
    "KKwwwwwHwwwwwFFFKKKKKKKKKKKKKKKK",
    "KKwwwwwwHwFFFKKKKKKKKKKKKKKKKKKK",
    "KKyFFyyyHDDDKKKKKKKKKKKKKKKIIDKK",
    "KKyyFWWWWyyyDKKKKKKKKKKKIIIIIkKK",
    "KKkyyWWWWFFFyyyyyKKKKFIIIIIIIkKK",
    "KKKkyyFFFFFFFFFFFyyIIIIIIIIIIKKK",
    ".KKKkyyFFFFFIIIIIIIIIIIIIHHFKKK.",
    "..KKKkIIIIIIIIIwwwwwwHHHHkkKKK..",
    "...KKKkIwwwwwwwIIHHHHIIykkKKK...",
    "....KKKkyIIIIIIHHIIIIyykkKKK....",
    ".....KKKkkkkkkkkkkkkkkkkKKK.....",
    "......KKKKKKKKKKKKKKKKKKKK......",
    ".......KKKKKKKKKKKKKKKKKK......."
  ] };

  const eyes = { x: -2, y: -13, rows: [
    "...........GG.",
    ".GGG......GYYG",
    "GYYYG.....GYYG",
    "GYYYG......GG.",
    "GYYYG.........",
    ".GGG.........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 31, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const lean = pulse(t, 3, 21, 30, 51);
    const shift = (_, y) => Math.max(0, 12 - y) * lean * .22;
    paint(feet);
    bend(rag, (_, y) => Math.sin(t * Math.PI / 15 - y * .19) * Math.max(0, y - 4) * .23 + 2 * lean);
    paint(backArm, Math.round(3 * lean), Math.round(2 * lean));
    bend(chest, shift);
    const x = Math.round(4 * lean), y = Math.round(2 * lean);
    paint(head, x, y);
    paint(eyes, x, y);
    tilt(frontArm, -6, 3, -.13 * lean, Math.round(2 * lean), 1);
    return canvas;
  };
})();
return mummy_16bit;
},
function(){
const alien_16bit = (() => {
  // 宇宙人　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", C: "#dfefff", W: "#fffcf5",
    Q: "#1a4851", Z: "#418888", X: "#7cc5ac", z: "#bbecd0"
  };

  const legs = { x: -10, y: 6, rows: [
    "....KKKKKKKKKKKKK.......",
    "...KKKKKKKKKKKKKKK......",
    "...KKQQQQQQQQQQQKKK.....",
    "...KKQQQQQQQQQQQQKK.....",
    "..KKKQQQQQQQZQQQQKKK....",
    "..KKQQXXQQQQZZZQQQKK....",
    "..KKQQXXXXXQZZZZZQKK....",
    "..KKQQXXXXXQQZZZZQKK....",
    ".KKKQXXXXXQQQZZZZQKK....",
    ".KKQQzXXXXQQQZZZZQKK....",
    ".KKQQzXXXKKQQZZZQQKK....",
    ".KKQQzXXXKKKQZZZQQKK....",
    "KKKQzXXXKKKKQZZZQQKKK...",
    "KKQQzXXXKKKKQQZZQQKKKKK.",
    "KKQQzXXQKKKKKQZZZZQQKKKK",
    "KKQQXXXQKKKKKQZZZZZQQQKK",
    "KKQQXXXXQQKKKQQQQQQQQQKK",
    "KKKQXXXXQQQQKQQQQQQQQKKK",
    ".KKQQQQQQQQQKKKKKKKKKKK.",
    ".KKQQQQQQQQKKKKKKKKKKK..",
    ".KKKKKKKKKKKK...........",
    "..KKKKKKKKKK............"
  ] };

  const torso = { x: -17, y: -6, rows: [
    "..........KKKKKKKKKKKKKKK.........",
    ".........KKKKKKKKKKKKKKKKK........",
    "........KKKQZZZZZZQQQQQQKKK.......",
    "........KKQZZZZZZZXXXXZZQKK.......",
    ".......KKKQZZXXXXXXXXXXZZKKK......",
    ".......KKQZZXXXXXXXXXXXXZQKK......",
    "......KKKZZXXzzzXXXXXXXXZZKKK.....",
    ".....KKKZZZXXXzzzzzXXXXXXZQKK.....",
    ".....KKQZZXXXXzzzzzXXXXXXXZKKK....",
    "....KKKZZXXXXXXzzzzXXXZZZZZQKK....",
    "....KKQzXXXXXXXzzzzXXZZQZZZZKKK...",
    "...KKKZzXXXXXZXzzzzXXZZQZZZZQKK...",
    "...KKQzXXXXQQZXXzzXXXZZQZZZZQKK...",
    "..KKKQzXXXQKQZXXzzXXZZQQQZZZZKKK..",
    "..KKQzXXXQKKZXXXzXXXZZQKQZZZZQKK..",
    ".KKKQzXZQKKKZXXXXXXXZZQKKZZZZQKKK.",
    ".KKQQZZQKKKQZXXXXXXXXZZKKZZZZQQKK.",
    ".KKQZZZQKKKQZXXXXXXXXZZKKQZZZZQKKK",
    "KKKQZZZQQKKQZZZZZXXXXZZQKQZZZZQQKK",
    "KKQZZZZQQKKQQQZZZZZZZQQQKQQQZZZQKK",
    "KKQZZZZQQKKKKQQQZZZQQQQQKKQQKKQKKK",
    "KKKQQKQQQKKKKKKKQQQQQKKKKKQKKKKKK.",
    ".KKQKKKQKKK.KKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKK.....KKKKKKK...KKK......",
    "..KKK.KKK........................."
  ] };

  const head = { x: -20, y: -28, rows: [
    ".............KKKKKKKKKKKKKKKK............",
    ".........KKKKKKKKKKKKKKKKKKKKKK..........",
    ".......KKKKKKKQQQQQQQXXXXQQQKKKKKK.......",
    "......KKKKQQQZZXzzzzzzzzzzzXXQKKKKKK.....",
    ".....KKKQZZXXXzzzzzzzzzzzzzzzzXXQKKKK....",
    "....KKKQZXXzzzWWWWzzzzzzzzzzzzzzXQQKKK...",
    "...KKKZZXzzWWWWWWWzzzzzzzzzzXXXXXXZQKKK..",
    "..KKKZXXzzzWWWWzzzzzzzzXXXXXXXXXXXXZQKK..",
    ".KKKZXXzWWWzzzzzzzzzzXXXXXXXXXXXXXXXQKKK.",
    ".KKQZXzzWWWzzzzzzzzXXXXXXXXXXXXXXXXXXQKK.",
    ".KKZXzzzzzzzzzzzzXXXXXXXXXXXXXXXXXXXXQKK.",
    ".KKZzzzzzzzzzzzXXXXXXXXXXXXXXXXXXXXXXZKKK",
    "KKKZzzzzzzzzzzXXXXXXXXXXXXXXXXXXXXXXXZQKK",
    "KKZXXzzzzzzZZXXXXXXXXXXXXXXXXXXXXXXXXZQKK",
    "KKZXXzzzzzzZZXXXXXXXXXXXXXXXXXXXXXXXXZQKK",
    "KKQZXzzzZZZXXXXXXXXXXXXXXXXXXXXXXXXXXQQKK",
    "KKQQZXXXZZZXXXXXXXXXXXXXXXXXXXXXXXXXXQQKK",
    "KKKQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXZQKKK",
    ".KKKQQQXXXXXXXXXXXXXXXXXXXXXXXXXXXXXQQKK.",
    "..KKKKQQZXXXXXXXXXXXXXXXXXXXXXXXXXXQQKKK.",
    "...KKKKQQQZXXXXXXXXXXXXXXXXXXXXXXXZQQKK..",
    ".....KKKQQQZZZXXXXXXXXXXXQQXXXXXXXQQKKK..",
    "......KKKKQQZZZZXXXXXXXXXXXXXXXXXQQKKK...",
    ".......KKKKQQQZZZZXXXXXQQQQQXXXXQQKKK....",
    ".........KKKKQQQZZZXXXXXXXXXXXZQQKKK.....",
    "..........KKKKKQQQZZZXXXXXXXZQQKKKK......",
    "............KKKKKQQQZZZZZZZQQQKKKK.......",
    "..............KKKKKQQQQQQQQQQKKK.........",
    "................KKKKKKQQQQQKKKK..........",
    "..................KKKKKKKKKKKK...........",
    ".....................KKKKKKK............."
  ] };

  const eyes = { x: -10, y: -17, rows: [
    "........................K.",
    "KKKKKK.................KKK",
    "KKKKKKKK.............KKKKK",
    "KKKKWWWKKK..........KKWWKK",
    "KKKKWWWKKKK........KKKWWK.",
    ".KKKKKKCKKK........KKKKKK.",
    "..KKDDKKKKKK.......KKKKDK.",
    "..KKKDDDDKKK......KKKKDK..",
    "...KKKDDDDDKK.....KKKDK...",
    ".....KKKDDDKK.....KKKK....",
    "........KKK..............."
  ] };

  const blink = { x: -9, y: -13, rows: [
    ".......................QQ",
    "QQ....................QQQ",
    "QQQQ................QQQQ.",
    ".QQQQQQQQQQ.......QQQQQ..",
    "...QQQQQQQQ.......QQQ...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 36, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const curiosity = pulse(t, 5, 23, 34, 55);
    const y = Math.round(-Math.sin(t * Math.PI / 18));
    paint(legs);
    stretch(torso, 0, 13, 1, 1 - y / 18);
    const angle = .14 * curiosity;
    tilt(head, 1, -2, angle, 0, y);
    tilt(t >= 25 && t <= 27 ? blink : eyes, 1, -2, angle, 0, y);
    return canvas;
  };
})();
return alien_16bit;
},
function(){
const yak_16bit = (() => {
  // ヤク　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#211521", D: "#513139", B: "#716073", W: "#fffcf5",
    j: "#2b1925", H: "#783725", O: "#cf722e", F: "#fff1ca",
    d: "#b67e5c", k: "#75483b", y: "#98634d", w: "#d5986a"
  };

  const base = { x: -30, y: -10, rows: [
    ".............KKK.................................",
    "............KKKKK................................",
    "...........KKKDKK................................",
    ".........KKKKDDKK................................",
    "........KKKKDDDKK................................",
    ".......KKKDDDDDKK................................",
    "......KKKDDDDDDKK................................",
    "......KKDDDDDDDKK................................",
    ".....KKKDDDDDDDKK................................",
    ".....KKDDHHDDDKKK................................",
    ".....KKDDHHDDDKK.................................",
    ".....KKDHHHDDDKK.................................",
    "....KKKDHHDDDDKK.................................",
    "....KKDDHHDDDDKK.................................",
    "...KKKDDHHDDDDKK..........................KKKKK..",
    "..KKKDDHHHDDDDKK..KKKKK..................KKKKKKK.",
    "..KKDDDHHDDDDDKKKKKKKKKK................KKKDDDKKK",
    ".KKKDDDHHDDDDKKKKKKDDDKKK.........KKKKKKKKDDDDDKK",
    "KKKDDDDDDDDDDDDDDKDDDDDKK........KKKKKKKKKDDDDDKK",
    "KKDDDDDDDDDDDDDDDDDDDDDKK.......KKKDDDDDKKDDDDDKK",
    "KKKKKKKDDDDDDDDDDDDDDDDKK.......KKDDDDDDDKDDDDDKK",
    ".KKKKKDDDDDKDDDDDDDDDDDKK.......KKDDDDDDDKDDDDDKK",
    "...KKKDDDDDKDDDDDDDDDDDKK.......KKDDDDDDDKDDDDDKK",
    "...KKDDDKKKKDDDDDDDDDDDKK.......KKDDDDDDDKDDDDDKK",
    "...KKKKKKKKKDDDDDDBBBBDKK.......KKDDDDDDDKBBBBBKK",
    "....KKKKK.KKDDDDDDBBBBDKK.......KKDDDDDDDKBBBBBKK",
    "..........KKDBBBBDKDDDKKK.......KKDBBBBBDKKDDDKKK",
    "..........KKDBBBBDKKKKKK........KKDBBBBBDKKKKKKK.",
    "..........KKKDDDDKKKKKK.........KKKDDDDDKKKKKKK..",
    "...........KKKKKKKK..............KKKKKKKKK.......",
    "............KKKKKK................KKKKKKK........"
  ] };

  const coat = { x: -24, y: -19, rows: [
    ".....................KKKKKKKKKKK.............",
    "....................KKKKKKKKKKKKKK...........",
    "...................KKKjjjjjjjjjKKKKK.........",
    ".................KKKKDDDDDDkkkkDjKKKKK.......",
    "...........KKKK.KKKKDDkkkddyyykkDjjKKKK......",
    ".........KKKKKKKKKjDDkdddyyyyyykkDjjjKKK.....",
    ".......KKKKKjjKKKjjDDkyyyyyyyyyykkDDjjKKK....",
    ".....KKKKKjDDDDjjjDDkkyyyyyyyyyyykkDDjjKK....",
    "....KKKKjDDDkkkkkDDDkyyyyyykkkyyyykkDDjKKK...",
    "....KKjDkkkkkkkkkkkkkyyyyyykkkkkkkkkkDDjKK...",
    "...KKKDkkyyyyyyyykkkyyyyyyykkkkkkkkkkkDjKKK..",
    "...KKjDkyyyyyyyykkkyyyykyykkkkkkkkkkkkDDjKK..",
    "..KKKDkkyyyyyyykkkkyykkkyykkkkkkkkkkkDDDjKKK.",
    "..KKjkkyyyyyyykkkkykkkkkkykkkkkkkkkkkDDDjjKK.",
    ".KKKDkyyyyyyyyykkkykkkkkkkkkkkkkkkkkkDDDDjKK.",
    ".KKjkkyyyyykkyyykkykkkkkkkkkkkkkkkkkkDDDDjKK.",
    "KKKDkykkyykkkkkkkkykkkkkkkkkkkkkkkkkDDDDDjKK.",
    "KKjDkkkyykkkkkkkkykkkkkkkkkkkkkkkkkkDDDDDjKK.",
    "KKjDkkkykkkkkkkkkykkkkkkkkkkkkkDkkkkDDDDDjKK.",
    "KKjDkkkkkkkkkkkkkykkkkkkkkkkkkkDDkkkDDDDDjKK.",
    "KKjkkkkkkkkkkkkkkkkkkkkkkkkkkkkDDkkDDDDDDjKK.",
    "KKjkkkkykkkkkkkkkkkkkkkkkkkkkkDDDDkDDDDDDjKK.",
    "KKjkkkDykkkkkkkkkkkkkkkkkkDkkkDDDDDDDDDDDjKKK",
    "KKDkDDykkkkkkkkDkkkkkkkkkkDkkkDDDDDDDDDDDjjKK",
    "KKDDDDykkkkkkkkDDkkkDkkkkDDDkDDDDDDDDDDDDjjKK",
    "KKDDDykkkkDkkkDDDkkkDjkkkDDDkDDDDDDDDDDDDjjKK",
    "KKDDDDkkDDDkkDkDDkkDDjkkDDDDDDDDDDDDDDDDDjjKK",
    "KKDDDDkDDDDkkDkDDkDDjDkkDDDDDDDDDDDDDDDDDjjKK",
    "KKDDDDDjjjDkDkDDDDDDjDkDjDDDDDDDDDDDDjjDDjjKK",
    "KKjjjjjjjjDDDkDDDDjjDDkjjDDDDDDjDDDDDjjjDjjKK",
    "KKjjjjjjjjjDkDDDjjjjDDjjjjDDDDDjjDDDDjjjjjjKK",
    "KKKKKjjjjjjDDDjjjjjDDjjjjjjDDDjjjjDDjjKKKjjKK",
    ".KKKKKKKKjjDjjjjjjjDjjjKjjjDDDjjjjjDjjKKKKKKK",
    "....KKKKKjjjjjjjKjjjjKKKKjjjDjjKKjjjjKKKKKKK.",
    ".......KKKjjKKKKKjjjKKKKKKjjjjKKKKKjjKK......",
    "........KKKKKKKKKjKKKK..KKKjKKKKKKKKKKK......",
    ".........KKKK..KKKKKK....KKKKKK...KKKK.......",
    "................KKK.......KKK................"
  ] };

  const head = { x: -4, y: -26, rows: [
    ".............................KKK...",
    "............................KKKKK..",
    "..KKK......................KKKFKK..",
    ".KKKKK.....................KKyFKK..",
    ".KKwKKK...................KKKFFKK..",
    ".KKwwKKK..................KKyFFKK..",
    ".KKFwwKKK................KKKFFFKK..",
    "KKKwFwwKK...............KKKyFFyKK..",
    "KKywFFFKKKK.....KKKK..KKKKKFFFyKK..",
    "KKywwFFFKKKKKKKKKKKKKKKKKjyFFFyKK..",
    "KKywwFFFFFKKKKKKKjjKKKKjjDjFFFyKK..",
    "KKKywwFWWFFFFwKKjjDDjjjDDDDjFFyKK..",
    ".KKyywFWWWWFFFjjjDkkkDDDDDDDjyKKK..",
    ".KKKyywFWWWWWjjDkkkkkDDDDDDDDKKK...",
    "KKKKKyywwFWWjjDDkkkDDDDDDjjjjKK....",
    "KKjjKyyyywwFFjjDDDDDjDDDjjjjKKK....",
    "KKjjjjyyyyywwwjjDDjjjjDjjkjjKKK....",
    "KKKjjHHHyyyyywjjjjjjkjjjkkkkDKK....",
    ".KKjjjHHHHyyyyyjjjjkkjjjkkkkDKK....",
    ".KKjjjjHHHHjjyykjkkkkkjkkkkkDKK....",
    ".KKKjjjHHHHHjjjkkkkkkkkkkkkkDKK....",
    "..KKjjjjHHHHjjkkkkkkkkkkkkkkDKK....",
    "..KKKKjjjjjjjkkkkkkkkkkkkkkkDKK....",
    "...KKKKKKjjkkkkkkkkkkkkkkkkkDKK....",
    ".....KKKKKDkkkkkkkkkkjjjkkkkkKKKK..",
    "........KKDkkkkkkkjjjyywwwwwwyKKKK.",
    "........KKDDkkkkkkjjyywwwwwwwwyDKKK",
    "........KKDDkkkkkkkyyywKwwwwwwyyDKK",
    "........KKKDDkkkkkyyyyKKKwwwwKKyyKK",
    ".........KKDDDkkkkHyyyyKyyyyyyyyHKK",
    ".........KKDDDDDkkHHyyyyyyyyyyyHHKK",
    ".........KKKDDDDDDkHHyyyyyyyyyHHKKK",
    "..........KKKKDDDDDDHHHHjjjjjHHDKK.",
    "...........KKKKDDDDDDHHHHHHHHHDKKK.",
    ".............KKKKDDDDDDDDDDDDKKKK..",
    "..............KKKKKKKKDDDDDKKKKK...",
    "................KKKKKKKKKKKKKK.....",
    ".....................KKKKKKK......."
  ] };

  const eye = { x: 12, y: -7, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KOOOK",
    ".KKK."
  ] };

  const blink = { x: 12, y: -4, rows: [
    "...KKK",
    "KKKKKK",
    "KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 42, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const dx = Math.round(shift(j, part.y + j));
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const rise = pulse(t, 4, 21, 31, 51);
    const a = t * Math.PI / 36;
    paint(base);
    bend(coat, (_, y) => Math.max(0, y - 6) * .19 * Math.sin(2 * a - y * .08));
    const y = 2 - Math.round(rise * 4);
    paint(head, 0, y);
    paint(t >= 35 && t <= 37 ? blink : eye, 0, y);
    return canvas;
  };
})();
return yak_16bit;
},
function(){
const gazelle_16bit = (() => {
  // ガゼル　12fps・68コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#352331", W: "#fffcf5", P: "#ff837f",
    H: "#783725", J: "#9a4425", O: "#ca6c2d", T: "#efaa5c",
    I: "#ffdc98", F: "#fff1ca", y: "#9b7d71"
  };

  const far = { x: -17, y: 4, rows: [
    "...KKK............................",
    "..KHHHKKK........KKKKK............",
    "..KHHHHHHK......KJJJJJK...........",
    ".KHHHHHHHK......KJJJJJJK..........",
    ".KHHHHHHHHK......KJJJJJK..........",
    "KHHHIHHHHHK......KJJJJJJK.........",
    ".KHHHIHHHHHK.....KJJIJJJK.........",
    "..KKHHIIHHHK.....KJJJIJJJK........",
    "....KHHHIHHHK.....KJJJIJJK........",
    ".....KKHHIHHK.....KJJJJIJJK.......",
    "......KHHHHHK.....KJJJJIJJK.......",
    "......KHHHHK......KJJJJJIJJKK.....",
    ".....KHHHHHK.......KJJJJJIJJJK....",
    ".....KHHHHHK.......KJJJJJJIJJJK...",
    ".....KHHHHK.........KJJJJJJJJJJK..",
    "......KHHHKKK........KKJJJJDDDDDK.",
    "......KHDDDDDK.........KKJJDDDDDK.",
    ".......KDDDDDK...........KKDDDDDJK",
    ".......KDDDDDK.............KKKKKK.",
    "........KKKKK....................."
  ] };

  const tail = { x: -27, y: -8, rows: [
    ".KKKKK.....",
    "KHHHHHK....",
    "KHHWWWHK...",
    ".KHWWWHHK..",
    ".KHHHHHHK..",
    "..KHHHHHHK.",
    "...KKHHHHHK",
    ".....KKKKK."
  ] };

  const body = { x: -23, y: -18, rows: [
    "...............................KKK........",
    "..............................KKKKK.......",
    ".............................KKKHKKK......",
    ".............................KKHHHKKK.....",
    "............................KKKHHOHKKKK...",
    "............................KKHHOOOOKKKK..",
    "...........................KKKHHOOOTOOKKK.",
    "..........................KKKHHOOTTTOOOKK.",
    "..........................KKHHHTTTTOOOOKKK",
    ".........................KKKHHTTTTTOOOHHKK",
    "........................KKKHHTTTTTTOFOHHKK",
    ".........KKKKKKKK.....KKKKKHTTTTTTTOFFFKKK",
    ".......KKKKKKKKKKKKKKKKKKHHHTTTTTTOFFFFKK.",
    ".....KKKKKHHHHHHKKKKKKKHHHOTTTTTTTOFFFKKK.",
    "...KKKKKHOIIIIIITTTHHHHHOOTTTTTTTTFFFFKK..",
    "..KKKKHOIIIIIIIIIIIIITTTTTTTTTTTTTFFFHKK..",
    "..KKHOIIIIIIIIIIIIIITTTTTTTTTTTTTFFFFKKK..",
    ".KKKOTTTIIIIIITTTTTTTTTTTTTTTTTTTFFFFKK...",
    ".KKHOTTTTTTTTTTTTTTTTTTTTTTTTTTTFFFFKKK...",
    ".KKWTTTTTDDDDTTTTTTTTTTTTTTTTDDOFFFFKK....",
    "KKKWWTDDDDDDDDDTTTTTTTTTTTDDDDDFFFFHKK....",
    "KKWTTTTTTDDDDDDDDDDDDDDDDDDDDDFFFFFKKK....",
    "KKWTTTIITDDDDDDDDDDDDDDDDDDDFFFOFFHKK.....",
    "KKWTTTIIIIFFFFFFFFDDDDDDDDFOFFFOFFKKK.....",
    "KKHWTTIIIIFFFFFFFFFFFFFFFOOOFFOFFHKK......",
    "KKHWTTTIIIJFFFFFFFFFFFFFFOOOFFOFHKKK......",
    "KKKHTTTIIITFFFFFFFFFFFFFFOOOFFOHKKK.......",
    ".KKKHTTIIITJHFFFFFFFFFHHHOOFFFOKKK........",
    "..KKKKJIITJJKKKKKKKKKKKKKOOFFOKKK.........",
    "...KKKIITJJKKKKKKKKKKKKKKOOFFOKK..........",
    "..KKKTITTJKKK..........KKOOFFOKK..........",
    "..KKTTTTJJKK...........KKOOFOKKK..........",
    "..KKTTTJJKKK...........KKOOFOKK...........",
    "..KKTTJJKKK............KKOOFOKK...........",
    "..KKTTJJKK.............KKOOFOKK...........",
    ".KKKTTJJKK.............KKOFFOKK...........",
    ".KKJTJJJKK.............KKOFFOKK...........",
    ".KKJTJJKKK.............KKOFFOKKK..........",
    ".KKJTJJKKKK............KKKFFOKKKK.........",
    ".KKJDDDDDKK.............KKDDDDDKK.........",
    ".KKKDDDDDKKK............KKDDDDDKKK........",
    "..KKDDDDDJKK............KKDDDDDOKK........",
    "..KKKKKKKKKK............KKKKKKKKKK........",
    "...KKKKKKKK..............KKKKKKKK........."
  ] };

  const head = { x: 2, y: -32, rows: [
    "..KKK.......KKK............",
    ".KKKKK.....KKKKK...........",
    ".KKHKKK....KKHKK...........",
    ".KKHHKK...KKKHKK...........",
    ".KKDDKKK..KKDDKK...........",
    "KKKDDHKK.KKKDDKK...........",
    "KKHDDHKK.KKHDDKK...........",
    "KKHDDDKK.KKHDDKK...........",
    "KKHHDDKK.KKHDDKK...........",
    "KKHHDDKK.KKKDDKK...........",
    "KKHHDDKKK.KKDDKKK..........",
    "KKKHDDHKK.KKDDHKK..........",
    ".KKHHyHKKKKKDyHKK..........",
    ".KKKHHyHKKKHDyHKKK.........",
    "..KKHHyHJJJJHHyHKKK........",
    "..KKHHHJJTTTTJJJJKKK.......",
    "..KKKHJJTTTTTFFFTJKKK......",
    "...KKHJTTFFFFFFFFFJKK......",
    "..KKKJTTFFFFFFFFFFFKKK.....",
    "..KKJTTTFFFFFHHFFTTJKK.....",
    "..KKJJTFFFFHHHHHTTTJKK.....",
    "..KKKJFFFHHHHHHHHTTJKKKK...",
    "...KKJJFFFHHHHHHHTTJJKKKKK.",
    "...KKKJJFFHHHHHHHHTTTJJKKKK",
    "....KKJJFFFHHFFFHHHTTKKKKKK",
    "....KKKJJFFFFFFFFFFFFKKKKKK",
    ".....KKKKJFFFFFFFFFFFKKKKKK",
    "......KKKKKJFFFFFFHHHFFJKKK",
    "........KKKKKJJJFFFFFFFJKK.",
    "..........KKKKKKKJJJJKKKKK.",
    "............KKKKKKKKKKKKK..",
    "................KKKKKK....."
  ] };

  const ear = { x: -1, y: -21, rows: [
    ".KKK.........",
    "KJJJKKKK.....",
    "KJIIJJJJK....",
    ".KJIIIIJJK...",
    ".KJIPIIIJJK..",
    ".KJJIPPIIJK..",
    "..KJIIIPIIJK.",
    "...KJJIIIIIJK",
    "....KKJJJJJJK",
    "......KKKJJJK",
    ".........KKK."
  ] };

  const eye = { x: 13, y: -14, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const blink = { x: 13, y: -11, rows: [
    "...KKK",
    "KKKKKK",
    "KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 68;
    const flick = pulse(t, 8, 16, 17, 24) - .65 * pulse(t, 25, 30, 31, 37);
    const wag = pulse(t, 30, 36, 38, 43) + pulse(t, 44, 49, 51, 57);
    paint(far);
    tilt(tail, -18, -2, -.53 * wag);
    paint(body);
    paint(head);
    tilt(ear, 9, -13, .55 * flick);
    paint(t >= 41 && t <= 43 ? blink : eye);
    return canvas;
  };
})();
return gazelle_16bit;
},
function(){
const turkey_16bit = (() => {
  // シチメンチョウ　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 84;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#422438", W: "#fffcf5", M: "#7e1933",
    R: "#f53a49", P: "#ff837f", j: "#33192c", H: "#733329",
    J: "#a24927", O: "#d57531", T: "#ffa345", G: "#ffbd32",
    I: "#ffdc98", b: "#2453aa", c: "#198fe5", d: "#5bd4ff",
    n: "#bffbff"
  };

  const fan = { x: -37, y: -27, rows: [
    "............................KKKKK...........",
    ".......................KKKKKKKKKKKKKKKK.....",
    "..................KKKKKKKKKKKjjjKKKKKKKKK...",
    "................KKKKKKKKjjjjjTTTjjKjjjKKKK..",
    "...............KKKKjjjjjTTjjTIIITjjTTTjjKKK.",
    "..............KKKjjTTjjTIIjTIIIIjjTIIITjjKK.",
    "..............KKjjTIIjTIIjTIIIIIjTIIIIITjKKK",
    "............KKKKjTIIjTIIIjTTIIIjTIIIIIIITjKK",
    "...........KKKKjTIIIjTTIIjTTTDDjTTIIIIITTjKK",
    "..........KKKjjjTTIIjTTTIjHTDjjjTTDDDITTTjKK",
    "..........KKjjTjTTTIjHTTDjHDjjjHHDjjjDTTHjKK",
    "........KKKKjTIjHTTTjHHDjjDjjjjHDjjjjjDHHjKK",
    ".......KKKKjTIIIjHTDjjDjjjDjjjjDjjjjjjjDjKKK",
    "......KKKjjjTTIIjHDjjjDjjjDjjjjDjjjOjjjDjKK.",
    "......KKjjTjTTTIIjDjjjDjjjDJjjHDjjjOjjjDjKK.",
    ".....KKKjTIIjTTTDjDjjjDJjjDJJjDJJjjOjjJDjKK.",
    ".....KKjTIIIjHTDjjDJjjDJJjDJJjDJJJOjjJJDKKK.",
    "....KKKjTTIIIjHDjjjDJjjDJjDJJjDJJJOJJJDjKK..",
    "...KKKjjTTTIIjjDjjjDJJjDJjDJjHDJJJOJJJDjKK..",
    "...KKjjTjTTTDjjjDjjjDJjDJjDJjDJJJJOJJJDjKK..",
    "..KKKjTIjjTTDjjjDJjjDJjDJjDJjDJJJOJJJJDKKK..",
    "..KKjTIIIjjTDjjjjDJJjDjDJjDJjDJJJOJJJDjKK...",
    "..KKjTTIIIjjHDjjjjDJjDJjDjDjHDJJJOJJJDjKK...",
    "..KKjTTTIDjjjHDjjjDJjDJjDjDjDJJJJOJJJDjKK...",
    "..KKjjTTTDjjjjHDJJjDJjDjDjDjDJJJOJJJJDKKK...",
    ".KKKjjjTTDjjjjjHDJjjDjDjDjDjDJJJOJJJDjKK....",
    ".KKjTIjjTTDjjjjjjDJjHDjjDjjHDJJJOJJJDjKK....",
    ".KKjTTIjjHHDjjjJjjDJjDjDjjjDJJJJOJJJDjKK....",
    ".KKjTTTIDjjHDJJJJjjDjjDDjjjDJJJOJJJJDKKK....",
    ".KKKjTTTDjjjjDDJJJjjDjjjjjjDJJJOJJJDjKK.....",
    ".KKjjjTTTDjjjjjDDJJjjDjjjjHDJJJOJJJDjKK.....",
    "KKKjTjjTTTDjjjJjjDDJjjDjjjDJJJJOJJJDjKK.....",
    "KKjTIIIjjHHDDJJJJjjDDjjjjjDJJJOJJJJDKKK.....",
    "KKjTTIIIDjjjjDDDDJJjjDjjjjDJJJOJJJDjKK......",
    "KKjTTTIIDjjjjjjjjDDDJjjDjjDJJJJJJJDjKK......",
    "KKKjTTTTTDjjjjjJJjjjDDDjjjjDJJJJJDjKKK......",
    ".KKjjTTTTTDjjjJJJJJJjjjjDjjjDJJJDjjKK.......",
    ".KKKjjTTTHHDDDDDDDDDDDDDjjjjjDDDjjKKK.......",
    ".KKjTIjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK........",
    ".KKjTTIIDjjjjjjjJJJJJJJDDDjjjjjKKKK.........",
    ".KKjTTTIIDjjjjjJJJJDDDDjjjDjjKKKKK..........",
    ".KKKjTTTTTDjjjJDDDDjjjJDDjjKKKKK............",
    "..KKjjTTTTTDDDDjjjjJJDDjjKKKKK..............",
    "..KKjjjTTTHjjjjjjJJDDjjKKKKK................",
    "..KKjTTjjjjjjjjjJDDjjKKKKK..................",
    "..KKjTTTIIIDjjjDDjjKKKKK....................",
    "..KKKjTTTTTTDDDjjKKKKK......................",
    "...KKjjTTTTTHjjKKKKK........................",
    "...KKKjjTTTjjKKKKK..........................",
    "....KKKKjjjKKKKK............................",
    ".....KKKKKKKKK..............................",
    ".......KKKKK................................"
  ] };

  const feet = { x: -10, y: 9, rows: [
    "....KKK..................",
    "...KOOOK.......KKK.......",
    "...KOOOK......KOOOK......",
    "...KOOOK......KOOOK......",
    "...KOOOK......KOOOK......",
    "...KOOOK......KOOOK......",
    "...KOOOK......KOOOK......",
    "...KOOOK......KOOOOK.....",
    "...KOOOK......KOOOOK.....",
    "...KOOOK.......KOOOKKKKK.",
    "...KOOOKK.....KKJJJGGGGGK",
    "...KOJJGGKKK.KJJJJJGGGGGK",
    ".KKJJJJGGGGGKKJJJOOKKKKK.",
    "KJJJJJOKGGGGK.KKOOOK.....",
    "KJJJOOOKKKKK....KKK......",
    ".KKKKKK.................."
  ] };

  const body = { x: -21, y: -13, rows: [
    "..............................KKK........",
    ".............................KKKKKK......",
    "............................KKKHKKKKK....",
    "....................KKKKKKK.KKHHHHKKKK...",
    "................KKKKKKKKKKKKKKHHHHJHKKK..",
    "..............KKKKKKKJJJJJKKKHHHHJJJHKK..",
    "............KKKKKJJJJJJJJJJJJHHHJJJJHKK..",
    "..........KKKKKJJjjjjjJJJJJJHHHHJJJJJKKK.",
    ".........KKKKjjjjjHHHHHjJJJHHHHJJJJJJHKK.",
    ".......KKKKjjHHHOOOOOOOHHjJHHHJJJJJJJHKK.",
    ".....KKKKKjHHHOOOOTTTTTOHHHjHJJJJJJJJHKK.",
    "....KKKKjjHHHOOOTTTTTTTTOOHjHJJJJJJJJHKK.",
    "..KKKKjjHHHOOOTTTTTTTTTTTOOjHJJJJJJJJHKKK",
    ".KKKKjjHHHOOTTTTTTTTTTTOOOHHjHJJJJJJJJHKK",
    "KKKjjHHHOOOTTTTTTTOTTOOOOOHHjHJJJJJJJJHKK",
    "KKjjHHHOOOOOTTTTTOOOOOOOOHHHjHJJJJJJJJHKK",
    "KKKjjHHHOOOODDTOOOOOOOOOOHHHjHJJJJJJJJHKK",
    ".KKjjjHHHODDDDOOOHHOOOOHHHHjHHJJOJJJJJKKK",
    ".KKKjjHHDDDDDOOOHHHOOOHHHHjjHHJJJOOJJHKK.",
    "..KKjjjHDDDHHHHHHHOHHHHHHjjHHHHJJJJJJHKK.",
    "..KKKjjjHHHHHHHHHHHHHHHHjjHHHHHJJJTJHHKK.",
    "...KKKKjjjHHHHHHHHHHHHHjjHHHHHHJJTJJHKKK.",
    "....KKKKDjjjHHHHHHHHHHjjjHHHHHHHHJJHHKK..",
    "......KKKDDjjjjjjjjjjjjjJHHHHHHHHHHHKKK..",
    ".......KKDDDHjjjjjjJJJJJJJJHHHHHHHHDKK...",
    ".......KKKDDDDHHHHHHHJJJJJHHHHHHHDDKKK...",
    "........KKKDDDDHHHHHHHHHHHHHHHHHDDKKK....",
    ".........KKKDDDDDHHHHHHHHHHHHHDDDKKK.....",
    "..........KKKKDDDDDDDHHHHHDDDDDKKKK......",
    "...........KKKKKDDDDDDDDDDDDDKKKKK.......",
    ".............KKKKKKKDDDDDKKKKKKK.........",
    "...............KKKKKKKKKKKKKKK...........",
    "...................KKKKKKK..............."
  ] };

  const neck = { x: 3, y: -24, rows: [
    "........KKKKK..............",
    ".......KKKKKKK.............",
    ".....KKKKRRRKKKK...........",
    "....KKKKRPPPRKKKK..........",
    "...KKKcRRRRRRRcKKK.........",
    "..KKKdnnRRRRRdccKKK........",
    ".KKKddnnnRRRdddccKKK.......",
    ".KKdddddddddddddccKK.......",
    "KKKdddddddddddddMMKKK......",
    "KKcddddddddddRRRRRMKK......",
    "KKccddddddddddRRRRMKKK.....",
    "KKcccdddddddddMRRRRMKKKK...",
    "KKbcccccdddccccRRRRMJKKKK..",
    "KKKccccccccccccMRRRMGGJKKK.",
    ".KKbccccccccccccMRMGGGGGKKK",
    ".KKbbcccccccccccMMMJJJJJJKK",
    ".KKKbbcccccccccbbMMKKKKKKKK",
    "..KKMbbbcccccbbbKKKKKKKKKK.",
    "..KKMMbbbbbbbbbKKKKK.......",
    "..KKMMRRRbbbRMMKK..........",
    "..KKKMRRRRRRMMKKK..........",
    "...KKMRRRRRRRMMKKK.........",
    "...KKMMRRRRRRRMMKK.........",
    "...KKMMRRRRRRRMMKKK........",
    "...KKKMRRRRPPPRMMKK........",
    "....KKMMMMMPPPRRMKK........",
    "....KKMMMMMPPPRRMKK........",
    "....KKKKKKMMRRRMKKK........",
    ".....KKKKKKMRRRMKK.........",
    ".........KKMMRMMKK.........",
    ".........KKKMMKKKK.........",
    "..........KKKKKKK..........",
    "...........KKKK............"
  ] };

  const eye = { x: 12, y: -16, rows: [
    ".KKK.",
    "KKWWK",
    "KKWWK",
    "KKKKK",
    "KJJJK",
    ".KKK."
  ] };

  const blink = { x: 12, y: -13, rows: [
    "...KKK",
    "KKKKKK",
    "KKKK.."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 46, y + 44, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function stretch(part, cx, cy, sx, sy, dx = 0, dy = 0) {
    if (sx <= 0 || sy <= 0) return;
    const w = Math.round(part.rows[0].length * sx), h = Math.round(part.rows.length * sy);
    const x = cx + dx + Math.round((part.x - cx) * sx);
    const y = cy + dy + Math.round((part.y - cy) * sy);
    for (let j = 0; j < h; j++) {
      const row = part.rows[Math.round(j * (part.rows.length - 1) / Math.max(1, h - 1))];
      for (let i = 0; i < w; i++) dot(x + i, y + j, row[Math.round(i * (row.length - 1) / Math.max(1, w - 1))]);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const fanOut = pulse(t, 3, 19, 26, 49);
    const tuck = Math.round(3 * pulse(t, 14, 26, 32, 44));
    stretch(fan, -7, 6, .86 + .14 * fanOut, .97 + .18 * fanOut);
    paint(feet, 0, 2);
    paint(body);
    paint(neck, -tuck, tuck);
    paint(t >= 28 && t < 31 ? blink : eye, -tuck, tuck);
    return canvas;
  };
})();
return turkey_16bit;
},
function(){
const falcon_16bit = (() => {
  // ハヤブサ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", B: "#434367", S: "#64739b",
    A: "#91a7c9", C: "#dfefff", W: "#fffcf5", H: "#783725",
    J: "#a84e29", G: "#ffbd32", Y: "#fff38b", I: "#ffdc98",
    F: "#fff1ca", a: "#292341"
  };

  const farWing = { x: -17, y: -28, rows: [
    ".KKKKKKK........................",
    "KKKKKKKKKK......................",
    "KKaaaaaKKKKK....................",
    "KKKaaaaaaKKKKK..................",
    ".KKKaaBaaaaKKKKK................",
    "..KKKaaBBaaaaKKKKK..............",
    "...KKKaaBBBaaaaKKKKK............",
    "....KKKaaBBBaaaaaKKKK...........",
    ".....KKKaaBBBBaaaaaKKK..........",
    "......KKKaaBBBBBaaaaKKK.........",
    ".......KKaaBBBBBBaaaaKKK........",
    ".......KKKaaBBBBBBaaaaKKK.......",
    "........KKKaaBBBBBBaaaaKKK......",
    ".........KKKaaBBBBBSSaaaKK......",
    "..........KKKaaBBBBSSSaaKKK.....",
    "...........KKKaBBBBBSSSaaKKK....",
    "............KKKaBBBBBSSSaaKKK...",
    ".............KKaBBBBBBSSSaaKKK..",
    ".............KKaBBBBBBBSSSaaKK..",
    ".............KKaaBBBBBBBSSSaKKK.",
    ".............KKKaBBBBBBBBSSaaKK.",
    "..............KKaaBBBBBBBBBaaKK.",
    "..............KKaaBBBBBBBBBaaKK.",
    "..............KKaaBBBBBBBBBBaKKK",
    "..............KKaaaBBBBBBBBBaaKK",
    "..............KKaaaBBBBBaaaaaaKK",
    "..............KKKaaaaaaaaaaaaaKK",
    "...............KKaaaaaaaaaaaKKKK",
    "...............KKaaaaaaaKKKKKKK.",
    "...............KKaaaKKKKKKKKK...",
    "...............KKKKKKKKKK.......",
    "................KKKKK..........."
  ] };

  const bird = { x: -30, y: -10, rows: [
    "........................................KKKKKKKKKK...........",
    "......................................KKKKKKKKKKKKKK.........",
    "....................................KKKKKaaBBBBBBKKKK........",
    "..............................KKKKKKKKKaaBSSSSSSBBBKKK.......",
    "............................KKKKKKKKKaaaBBBBBFFFBBBBKKK......",
    "..........................KKKKKaaSSSSSBBBBBBDDKKFFFDDKKK.....",
    ".......................KKKKKKaaSSSSSDBBBBBDDDKKWWKDDDaKK.....",
    ".....................KKKKKKBBSSSSSSDDDDDDDDDGKKWWKGDDDKK.....",
    ".KKKK.............KKKKKKBBBSSSSSSSSSSDDDDDDDGKKKKKGDDDKKK....",
    "KKKKKKKK......KKKKKKKKBBBSSSSSSSSSSSSSBDDDDDGKJJJKGDDDaKKK...",
    "KKaaKKKKKKKKKKKKKKKBBBBSSSSSSSSSSSSSSBBDDDDDDGKKKGGYYYYJKKK..",
    "KKKaaaaKKKKKKKKaBBBBBSSSSSSSSSSSSSSSBBDDDDDDDDGGGFGYYYYGJKKK.",
    ".KKKBBaaaSaaaDBBBBBSSSSSSSSSSSSSSSFFFFDDFFFDDDDFFFGGGGGGGJKKK",
    "KKKKaBBBBSaaBDBBBSSSSSSSSSSSSSFFFFFFFFFFFFFDDDFFFFGGGGGGGGJKK",
    "KKaaaaBBBBSBBBDBBBBBBBBSSSFFFFFFFFFFFFFFFFFDDDFFFFFJJJJJGGJKK",
    "KKKKaaaBBBSBBBDBBBIIIIIFFFFFFFFFFFFFHFFFFFFFDDFFFFFIaJJJGGJKK",
    ".KKKKKaaBBBBBBBaaaaIIIIIFFFFFFFFHFFFFHFFFFFFFFIIaaaaaKKKJGKKK",
    "...KKKKKaaaaaaaaaaaaaIIIIIFJFFFFFHFFFFFFIIIaaaaaaaaaaKKKKJKK.",
    ".....KKKKKKKKKKKKKKKKaIIIIIFJJFFFFFFFFHHIaKKKKKKKKKKKKKKKKKK.",
    ".......KKKKKKKKKKKKKKKKaIIIIIFFFFFFFIIIaKKKKKKKKKKKKKK..KKK..",
    "....................KKKKaaIIIIIIIIIIIaKKKKK..................",
    "......................KKKKaaaaaaaaaaKKKKK....................",
    ".......................KKKKKKKKKKKKKKKK......................",
    ".........................KKKKKKKKKKKK........................"
  ] };

  const wing = { x: -26, y: -25, rows: [
    "...K..............................",
    ".KKaK.............................",
    "KaaaaKK...........................",
    ".KBaaaaK..........................",
    ".KaBBaaaK.........................",
    "..KBBBaaaKK.......................",
    "..KaBBBBaaaK......................",
    "...KBBBBBaaaKK....................",
    "...KaBBBBBBaaaKKK.................",
    "....KBBBBBBBaaaaaKKK..............",
    "....KaBBBBAAABaaaaaaKKK...........",
    ".....KBBSSSAAAAAAaaaaaaKKK........",
    ".....KaBBaaSAAAAAAAAaaaaaaKK......",
    "......KaBaaaSAAAAAACCCSSaaaaK.....",
    "......KaBBaaSSSAAAAAAACCCSSaaK....",
    ".......KaBaaaSaSAAAAAAAAAAASaaK...",
    ".......KaaBaaaSaSAAAAAAAAAASSaaK..",
    "........KaBBaaBaSSSSAAAAAAAASaaK..",
    "........KaaBaaaBaSSSSSSAABAASSaaK.",
    ".........KaaBaaaBaSSSSSSSABAASSaaK",
    ".........KaaBBaaBBaSSSSSSSBAASSaaK",
    "..........KaaBaaaBaSSSSSSSSBSSSaaK",
    "...........KaaBaaBBaSSSSSSSSSSSaK.",
    "............KaaBBBBBBSSSSSSSSSSaK.",
    ".............KaaBBBBBBSSSSSSSSSaK.",
    "..............KaaaBBBBBBBBSSSSSaK.",
    "...............KaaaBBBBBBBBBBBBaK.",
    "................KaaaBBBBBBaaaaaK..",
    ".................KKaaaaaaaaaaaaK..",
    "...................KKaaaaaaaaaaK..",
    ".....................KKKKKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 38, y + 40, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function wave(part, shift, dx = 0) {
    const offsets = Array.from(part.rows[0], (_, i) => Math.round(shift(part.x + i)));
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + dx + i, part.y + j + offsets[i], row[i]);
    });
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const beat = t < 24 ? (1 - Math.cos(t * Math.PI / 6)) / 2 : 0;
    const y = Math.round(Math.sin(t * Math.PI / 24) * 1.7 - beat);
    wave(farWing, x => y + Math.max(0, 10 - x) * beat * .88);
    paint(bird, 0, y);
    wave(wing, x => y + Math.max(0, 5 - x) * (beat * 1.30 + .07));
    return canvas;
  };
})();
return falcon_16bit;
},
function(){
const horseshoecrab_16bit = (() => {
  // カブトガニ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#271821", D: "#403047", W: "#fffcf5", j: "#38232d",
    H: "#603939", O: "#d49058", k: "#895646", y: "#b57652",
    w: "#efc087"
  };

  const tail = { x: -33, y: -3, rows: [
    "........................KKK.",
    "..................KKKKKKjjjK",
    "............KKKKKKjjjjjjjjjK",
    ".......KKKKKjjjjjjjjjOOOOOjK",
    "...KKKKjjjjjjOOOOOOOOjjjjjjK",
    ".KKjjjjjOOOOOjjjjjjjjjjjjjjK",
    "KjjjjjjjjjjjjjKKKKKKKKKKKKK.",
    ".KKKKKKKKKKKKK.............."
  ] };

  const foot = { x: -2, y: -2, rows: [
    ".KKKKK..",
    "KDDDDDK.",
    "KDDDDDK.",
    "KDkDDDK.",
    "KDkDDK..",
    "KDDkDK..",
    "KDDkyyK.",
    ".KDkyyDK",
    "..KKDDK.",
    "....KK.."
  ] };

  const hind = { x: -13, y: -16, rows: [
    ".............KKK.....KKK....",
    "............KKKKK...KKKKK...",
    "......KKK...KKjKKKKKKKjKKK..",
    ".....KKKKKKKKKjjKKKKKjjjKK..",
    ".....KKjKKKKKKjjjjKjjjjjKKK.",
    "..KKKKKKjjHKKjjjjjjjjjjjjKK.",
    ".KKKKKKKjjjHKjjjHHHHHHHHjKKK",
    ".KKjjjKKKjjHjjkkkkkkkHHHjjKK",
    ".KKKjkjjjjjjHyyyyyykkHHHjjKK",
    "..KKKjkjjjkkyyyyyyykkHHHjjKK",
    "...KKKjkjkkyyyyyyyykkHHHjjKK",
    "...KKjjjkyyyyyyyyyykkHHHjjKK",
    "..KKKjjkyyyyyDDDyyykkHHHjjKK",
    ".KKKjjHyyyyyyDDDyyykkHHHjjKK",
    ".KKjjHkyyyyyyyyyyykkkHHHjjKK",
    "KKKjHkkyyyyyyyyyykkkkHHHjjKK",
    "KKjHkyyyyyyyyyyykkkkkHHHjjKK",
    "KKKjHyyyyyyyyyyyyyykkHHHjjKK",
    ".KKKjHHyyHHHyyyyyyykkHHHjjKK",
    "..KKjjHHkkkkHHHHkkkkkHHHjjKK",
    "..KKKjjHHHkkDDDkkkkkkHHHjjKK",
    "...KKKjjHHHHDDDkkHHHHHHHjjKK",
    "...KKKjjjHHHHHHHHHHHHHHHjjKK",
    "...KKjjjjjHHHHHHHHHHHHHHjjKK",
    "..KKKjjjjjjjHHHHHHHHHHHHjjKK",
    "..KKjjjKjjjjjjHHHHHHHHjjjKKK",
    "..KKKKKKjjjjjjjjjHHHjjjjKKK.",
    "...KKKKjjjjjKjjjjjKjjjjKKK..",
    ".....KKjjKKKKKjjjKKjjjKKK...",
    ".....KKKKKKKKKjjKKKKjKKK....",
    "......KKKK..KKjKKKKKKKK.....",
    "............KKKKK..KKK......",
    ".............KKK............"
  ] };

  const shell = { x: -1, y: -20, rows: [
    "............KKKKK.................",
    "........KKKKKKKKKKKKK.............",
    "....KKKKKKKKKjjjKKKKKKKK..........",
    ".KKKKKKKKjjjjHHHHjjjKKKKK.........",
    "KKKKKjjHHHHHHHyyykHjjjjKKK........",
    "KKjjHHjHHHyyyyOOOyykHHjjKKKK......",
    "KKKjjHHjyyyyOwwwwOOOyyHHjKKKK.....",
    ".KKKjjHjjyOOOOOOOOwwOOyyHjjKKK....",
    "..KKKjjHjjjOOOOyyyyywwyyyHjjKKK...",
    "...KKKjHjjjjOyyyyyyyyywwyyHjjKK...",
    "....KKKjHjjjjyyyyyyyyyyyyykHjKKK..",
    ".....KKjjjjjjjyyyyyyyKyyyyyHHjKK..",
    ".....KKjjjjjjjjjkkkkKWWyyyyyHjKKK.",
    ".....KKKjjjjjjjjjjkKKKKKyyyykHjKK.",
    "......KKjjHjjjjjjyyyKKKyyyyykHjKKK",
    "......KKjjHkkyyyyyyyyKkkkyyykkHjKK",
    "......KKjjHkkyyyyyyyyyyykkkykkHjKK",
    "......KKjjHkkkyyyyyyyyyyykkkkkHjKK",
    "......KKKjHkkkyyyyyyyyyyykkkkkHjKK",
    ".......KKjHkkkyyyykkkkyyyykkkkHjKK",
    ".......KKjHOOOOOOOkkkkkkyykkkHHjKK",
    ".......KKjHHjjjjjjjjkkkkkkkkkHHjKK",
    ".......KKjHHkkkkkkkkkkkkkkkkkHHjKK",
    ".......KKjHHkkkkkkkkkHkkkkkkkHHjKK",
    ".......KKjHHkkkkkyyyykkkkkkkHHHjKK",
    "......KKKjHHkyyyyyyyyKkkkkkkHHjjKK",
    "......KKjjHHkyyyyyHHKWWkkkkHHHjKKK",
    "......KKjjHHHHHHHHHKKKKKkkkHHjjKK.",
    "......KKjjHHHHHHHHkkKKKkkkHHHjKKK.",
    "......KKjjHHHHHHkkkkkKkkkHHHjjKK..",
    ".....KKKjjHHHHkkkkkkkkkkkHHHjKKK..",
    "....KKKjjHHHkkkkkkkkkkkkHHHjjKK...",
    "....KKjjHHHkkkkkkkkkkHHHHHjjKKK...",
    "...KKKjjHHkkkkkkHHHHHHHHjjjKKK....",
    "..KKKjjHHkkHHHHHHHHHHHHjjjKKK.....",
    ".KKKjjHHHHHHHHHHHHHHHjjjKKKK......",
    ".KKjjjjjjjHHHHHHHHjjjjjKKKK.......",
    ".KKKKKjjjjjjjjjjjjjjjKKKK.........",
    "..KKKKKKKKKKjjjjjKKKKKKK..........",
    ".....KKKKKKKKKKKKKKKKK............",
    "...........KKKKKKK................"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 39, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    function sample(x, y) {
      const i = Math.round(c * x + s * y + cx - part.x);
      const j = Math.round(c * y - s * x + cy - part.y);
      return i >= 0 && i < w && j >= 0 && j < h ? part.rows[j][i] : ".";
    }
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const color = sample(x, y);
        if (color === ".") continue;
        if (color === "K") {
          const across = (sample(x - 1, y) !== ".") + (sample(x + 1, y) !== ".");
          const along = (sample(x, y - 1) !== ".") + (sample(x, y + 1) !== ".");
          if (across + along < 2) continue;
        }
        dot(cx + x + dx, cy + y + dy, color);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const a = t * Math.PI / 30;
    tilt(tail, -7, 1, .14 * Math.sin(a));
    for (let j = 0; j < 4; j++) {
      const p = a * 3 - j * 1.5;
      const x = Math.round(2 * Math.cos(p)) + j * 5;
      paint(foot, x - 1, 11 + Math.round(2 * Math.sin(p)) + j);
    }
    paint(hind);
    paint(shell, 0, Math.round(Math.sin(3 * a) * .7));
    return canvas;
  };
})();
return horseshoecrab_16bit;
}
]);
