window.pixelBatch("671-iso",[
function(){
const boxer_iso = (() => {
  // 赤グローブのボクサー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", H: "#733828",
    q: "#363047", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", t: "#ffdab3", d: "#64ceff", n: "#bcf4ff"
  };
  const boots = { x: 5, y: 32, rows: [
    "........................KKKKK.........",
    ".......................KtttssK........",
    "......................KtttttssK.......",
    ".....................KHtttttssHK......",
    ".....................KtttttttsHK......",
    ".....................KtttttttsHK......",
    "....KKKKK............KtttttttsHK......",
    "...KtttssK...........KtttttttsHK......",
    "..KtttttssK..........KtttttttsHK......",
    ".KHtttttssHK.........KtttttttsHK......",
    ".KtttttttsHK.........KtttttttsHK......",
    ".KtttttttsHK.........KttCCAAACCKK.....",
    ".KtttttttsHK.........KCAAAACCCCACK....",
    ".KtttttttsHK.........KAAACCAAAAACCKK..",
    ".KtttttttsHK........KAACAAAAAAAAAAACK.",
    ".KtttttttsHK........KBCAAAAAAAAAAAAACK",
    ".KtttttttsHK........KBAAAAAAAAAAAAAAAK",
    ".KttCCAAACCKK.......KDAAAAAAAAAAAAAAAK",
    ".KCAAAACCCCACK......KDSAAAAAAAAAAAAAqK",
    ".KAAACCAAAAACCKK.....KSAAAAAAAAAAABBqK",
    "KAACAAAAAAAAAAACK....KBCCAAAAAAASSBCCK",
    "KBCAAAAAAAAAAAAACK...KBSSCCCCAAASCCqqK",
    "KBAAAAAAAAAAAAAAAK....KSSSSSSCCCCBqqK.",
    "KDAAAAAAAAAAAAAAAK.....KKSSSSSSSBBKK..",
    "KDSAAAAAAAAAAAAAqK.......KKKKKKKKK....",
    ".KSAAAAAAAAAAABBqK....................",
    ".KBCCAAAAAAASSBCCK....................",
    ".KBSSCCCCAAASCCqqK....................",
    "..KSSSSSSCCCCBqqK.....................",
    "...KKSSSSSSSBBKK......................",
    ".....KKKKKKKKK........................"
  ] };
  const fighter = { x: 1, y: -1, rows: [
    "..............KKKKKKKKKKK...............",
    "...........KKKcccccccccccKKK............",
    ".........KKcddddddddccccccccKK..........",
    ".......KKcddddddddddddccccccccKK........",
    "......KcdddddddnnnnnnnnncccccccbK.......",
    ".....KcdddddnnnddddddddccccccccccK......",
    "....KcddddWWWWWddddddddccccccccccbK.....",
    "...KcddddnWWWWWddddddddcccccccccccbK....",
    "..KcddddnddddddddddddddcccccccccccbbK...",
    "..KcdddndddddddddddddddcccccccccccbbK...",
    ".KccddndddddddddddddddcccccccccccccbbK..",
    ".KcddddddddddddddddddCCCCCCCCCCccccbbK..",
    "KccdddddcccddddddcccccccccccccaacccccaK.",
    "KcccdddddddccccccdddaaaaaaaaaaaaaaaaaaK.",
    "KcccddddddddccbdddaaaaaaaaaaaattttttttK.",
    "KccdddddddddcccbaaaatttttttttsssssssttK.",
    "KccdddddddddcccbttttsssssssssttttttDttK.",
    "KcddddddddbacccbbsssDDtttttttttttDDtttK.",
    "KcddddadddbbaccbbtttttDDtttttttDDKKtttaK",
    "KcdddabbbbbbbacbbttttttKKDttttttKKWKttaK",
    "KcdddabbbbbbbacbbattttKKWKttttttKKKKttaK",
    "KccddabbbbbbbabbbattttKKKKttttttKHHKttaK",
    "KccccabbbbbbbabbaattttKHHKtttttttKKtttaK",
    ".KcccabbbbbbbabbattttttKKttttttttttttaaK",
    ".KcccaabbbbbaabaaattttttttttttttttttaaK.",
    ".KbccaaabbbaaaaaaattttttttttHHHttaaaaaK.",
    "..KbbbaaaaaaaaaabbbttttttttttttaaaaaaaK.",
    "..KbbbbaaaaaaaaabbbbbtttttttaabbbbbaaaK.",
    "...KabbbbbaaaaabbbbbbbbaabbbbbbbbbbaaaK.",
    "...KttaaaaaaaaaaabbbbbbbbbbbbbbbbbbaaaK.",
    "...KtttaaaabbaaaaaabbbbbbbbbbbbbaaaaaK..",
    "...KtttttaabbbbaaaaaabbbbbbaaaaaaaaKK...",
    "..KttttttttaaaaaaaaaaaaaaaaaaaaaSKK.....",
    "...KttttttttssaaaaaaWWWWWWWWWWWWSK......",
    "...KtttttttsssHSSWWWWWWWWWWWWWWWSK......",
    "...KstttttsssHHSSWWWWWWWWWWWWWWWSSK.....",
    "....KsssssssHHSSSWWWWWWWWWWWWWbbbbK.....",
    ".....KssssHHHbbbbWWWWWWWWWWbbbbbbbK.....",
    "......KHHHHHbbbbbbbbbWWbbbbbbbbbbbK.....",
    ".......KaaRbbbbbbbbbbbbbbbbbbbbbRaaK....",
    "......KaacRRcccbbbbbbbbbbbbbbccRRaaK....",
    "......KaccRRcccccccbbbbbbccccccRRcaK....",
    "......KaccRRccccccccWccccccccccRRcaK....",
    ".....KacccRRccccccccWacccccccccccccaK...",
    ".....KccccRRcccccccaWaaaccccccaaaaaaK...",
    "....KaaaaaaaccccccaaWaaaaaaaaaaaaaKK....",
    "....KaaaaaaaaaaaaaaKKaaaaaaaaaKKKK......",
    ".....KKKaaaaaaaaaaaK.KKaaaKKKK..........",
    "........KKKKKKaaaaK....KKK..............",
    "..............KKKK......................"
  ] };
  const near = { x: 4, y: 17, rows: [
    ".......KKKKKKK........",
    ".....KKPPPPPPRKK......",
    "....KPPPPRRRPPPRK.....",
    "...KPPRWPPRRRRRPRK....",
    "..KPRWWWWWPPRRRRRRK...",
    ".KPRPWWWWWPPPRRRRREK..",
    "KPPRPWWWWWPPPRRRRREMK.",
    "KPRRPPPWPPPPPRRRRRREK.",
    "KPRRRPPPPPPPRRRRRRREK.",
    "KPRRRRRPPPRRRRRRRRREK.",
    "KPPRRRRRRRRRRRRRRRREK.",
    "KPPRRRRRRRRRRRRRRRREK.",
    "KRPPRRRRRRRRRRRRRRRRMK",
    "KRRPPPRRRRRRRRRRRRREMK",
    "KERRRRRRRRRRRRRRRRREMK",
    ".KERRRRRRRRRRRRRRREEMK",
    ".KMEERRRRREEERRRREEMMK",
    "KRRMMEEEEEEEEEEEEEMMK.",
    "KMRRRMMEEEMMMMEEMMMK..",
    "KMMRRRRMMMMMMMMKMKK...",
    ".KMMMRRRRRRREEMKK.....",
    "..KMMMMMMRREEMMK......",
    "...KKMMMMMMMMMK.......",
    ".....KKKKMMMMK........",
    ".........KKKK........."
  ] };
  const far = { x: 29, y: 16, rows: [
    "........KKKKKKK.......",
    "......KKPPPPPPRKK.....",
    ".....KPPPPRRRPPPRK....",
    "....KPPRWPPRRRRRPRK...",
    "...KPRWWWWWPPRRRRRRK..",
    "..KPRPWWWWWPPPRRRRREK.",
    ".KPPRPWWWWWPPPRRRRREMK",
    ".KPRRPPPWPPPPPRRRRRREK",
    ".KPRRRPPPPPPPRRRRRRREK",
    ".KPRRRRRPPPRRRRRRRRREK",
    ".KPRRRRRRRRRRRRRRRREEK",
    ".KRRRRRRRRRRRRRRRRREMK",
    "KRRRRRRRRRRRRRRRRREEMK",
    "KRRRRRRRRRRRRRRREEEMMK",
    "KRRRRRRREMRRRRREEEMMMK",
    "KRRRRRREEMRRREEEEMMMK.",
    "KERMRREEMMREEEEEMMMK..",
    ".KEEMMEMMEEEEEMMMMK...",
    ".KMEEMMMEEEMMMMMMK....",
    ".KMMRMRRMMMMMMMMK.....",
    "..KMMMRRRRRRREEMK.....",
    "...KMMMMMMRREEMMK.....",
    "....KKMMMMMMMMMK......",
    "......KKKKMMMMK.......",
    "..........KKKK........"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 10, 1, 1);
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
    const t = frame % 48;
    const beat=t%24,punch=pulse(beat,5,9,10,16);
    const bob=Math.round(1.5*Math.sin(t*Math.PI/6)),lean=Math.round(punch*3);
    paint(boots);
    paint(fighter,lean,bob);
    const x=Math.round((t<24?7:10)*punch),y=bob-Math.round(punch*5);
    stroke(33+lean,30+bob,37+x,27+y,9,"K");
    stroke(33+lean,30+bob,37+x,27+y,6,"s");
    stroke(33+lean,28+bob,37+x,25+y,3,"t");
    paint(far,x+3,y+2);
    paint(near,lean-3+Math.round(punch),bob+3+Math.round(punch*2));
    return canvas;
  };
})();
return boxer_iso;
},
function(){
const frostpuff_iso = (() => {
  // 氷原の毛玉　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", b: "#2a56ae",
    c: "#258ee8", p: "#ff90b5", d: "#64ceff", n: "#bcf4ff"
  };
  const feet = { x: 7, y: 38, rows: [
    ".................................KKK.......",
    "..............................KKKDDDKKK....",
    ".............................KDBBBBBDDDK...",
    "......KKKKK.................KBBBBBBBBDDDK..",
    "....KKBBBDDKK..............KBBBBBBBBBDDDDK.",
    "...KDBBBBBDDDK.............KBBBBBBBBBDDDDK.",
    "..KBBBBBBBBDDDK...........KBBBBBBBBBBDDDDDK",
    "..KBBBBBBBBDDDK...........KBBBBBBBBBDDDDDDK",
    ".KBBBBBBBBBDDDDK..........KDBBBBBBBDDDDDDDK",
    ".KBBBBBBBBDDDDDK..........KDBBBBBBDDDDDDDKK",
    ".KBBBBBBBBDDDDDK..........KDDDDDDDDDDDDDDKK",
    "KDBBBBBBBDDDDDDKK.........KDDDDDDDDDDDDDKKK",
    "KDDBBBBBDDDDDDDKK.........KDDDDDDDDDDDDDKKK",
    "KDDDDDDDDDDDDDKKK..........KDDDDDDDDDDDKKK.",
    ".KDDDDDDDDDDDDKK...........KDDDDDDDDDKKKKK.",
    ".KDDDDDDDDDDDKKK............KKDDDDDKKKKKK..",
    ".KDDDDDDDDDDKKKK.............KKKKKKKKKKK...",
    "..KDDDDDDDDKKKK...............KKKKKKKKK....",
    "..KKDDDDDDKKKKK..................KKK.......",
    "...KKKKKKKKKKK.............................",
    "....KKKKKKKKK..............................",
    "......KKKKK................................"
  ] };
  const ears = { x: 2, y: -1, rows: [
    "...............................................K...",
    ".KK...........................................KDK..",
    "KDDKKK.......................................KDDK..",
    "KDDDDDKKK...................................KDDDK..",
    "KDDDDDDDDKK................................KDDDDDK.",
    ".KDDDDDDDDDK..............................KDDDSDDK.",
    ".KDDDDDDDDDDK............................KDDDSSDDK.",
    ".KDDDBDDDDDDDK..........................KDDDSSSDDK.",
    ".KDDDBBBDDDDDDK........................KDDDSSSSDDDK",
    ".KDDDDBBBBDDDDK............KKKKKKKKKKKKDDDSSSSSDDDK",
    ".KDDDDBBBBBBDDDKKKKKKKKKKKKDDDDDDDDDDDDDDSSSSSDDDDK",
    "..KDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSDDDDK",
    "..KDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSDDDK.",
    "..KDDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSSDDDK.",
    "..KDDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDSSSSSDDDDK..",
    "...KDDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDSSSDDDDDDK..",
    "....KDDDBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDSSDDDDDDDK...",
    ".....KDDDDBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    ".....KDDDDDDDDBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".......KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.......",
    "........KKKKKDDDDDDDDDDDDDDDDDKKKKKKKKKKKK.........",
    ".............KKKKKKKKKKKKKKKKK....................."
  ] };
  const fur = { x: -1, y: 3, rows: [
    ".........................K...............................",
    "........................KBK.........K....................",
    ".......................KBCBKKK....KKBK...................",
    "...............K.....KKBCCCBBBKKKKBBCBK..................",
    "..............KBKKKKKBBACCCCWABBBBCCCBKK.................",
    ".............KBCBBBBBWWWWWWWWWWWWWWWCABBKK...............",
    ".............KBCCWWWWWWWWWWWWWWWWWWWWWCCBBKKKK...........",
    "............KBBWWWWWWWWWWWWWWWWWWWWWWWWWCCBBBBK..........",
    "..........KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCBK.........",
    ".........KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBBK.........",
    ".......KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCABK........",
    "......KBBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCABK.......",
    ".....KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCABK......",
    ".....KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAABK.....",
    "....KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAABK....",
    "....KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAABK....",
    "...KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAABK...",
    "...KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAABK...",
    "..KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCAAASBK..",
    "..KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAABK..",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCAAAASBK.",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAASBK.",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASBK.",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASBK.",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCAAAAASSBK.",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAASSBK.",
    ".KBWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCAAAAAASSBK.",
    ".KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAAAAASSSCBK",
    ".KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCAAnnnAASSSBK.",
    ".KBCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCnnnnnnnnnSSBK.",
    ".KBCCCWWWWWWWWWWWWWWWnnnnnWWWWWCCCCCCCCCCCnnnnnnnnnnnSBK.",
    ".KBCCCCCWWWWWWWWWWWnnnnnnnnnCCCCCCCCCCCCCAnnnnnnnnnnnBK..",
    ".KBCCCCCCCWWWWWWWnnnnnnnnnnnnnCCCCCCCCCCAAnnnnnnnnnnnBK..",
    "KBCCACCCCCCCCWWWWnnnnnnnnnnnnnCCCCCCCCAAAAnnnpppppnnnBK..",
    ".KBBAACCCCCCCCCCCnnnnnnnnnnnnnCCCCDDDDAAAAnnnpppppnnnBK..",
    "..KKBSACCCCCCCCCCnnnnpppppnnnnCCCCDDDDAAAAAnnnnnnnnnBK...",
    "....KBAACCCCCCCCCnnnnpppppnnnnCCCAADDAAAAAASSSnnnSSBK....",
    ".....KBAAACCCCCCCCCnnnnnnnnnCCAAAADAADAAASSSSSSSSSBCBK...",
    ".....KBAAACCCCCCCCCCCnnnnnCAAAAAAAAAAAAASSSSSSSSSBBBK....",
    ".....KBAAAACCCCCCCCCCAAAAAAAAAAAAAAAAASSSSSSSSSSBBKK.....",
    ".....KBAAASACCCCCCCCCCAAAAAAAAAAAAAASSSSSSSSSSSBBK.......",
    ".....KBAAAAACCCCCCCCCWWCAAAAAAAAASWSSSSSSSSSSSBBK........",
    ".....KBABSSSSCCCAAAACCCWWAAAAASSWWSSSSSSSSSSASBBK........",
    "......KBKBBBBCCSSSSSSSSSSWWSSSWWSSSSSSSSSSAAABBBK........",
    ".......K.KBBBACAASSSSSSSSSSWWWSSSSSSSSSSBSSAAABK.........",
    "..........KKBAAAAAAAASSSSSSSSSSSSSSSAASSBSBBAABK.........",
    "............KBSAAAAASSSBBAAASASSBAAAASSBBBBBBABK.........",
    ".............KBAASSSSBBBAAAAASSBBAAAASBBBBBBKBK..........",
    ".............KBAABBBBBBAAAASSSBBSSSAABBBKKKK.K...........",
    ".............KBABBBBBBSSAAASBBBBBBBAABBK.................",
    "..............KBKKKKKKBBBAABBBBBBBBBABK..................",
    "...............K......KBBABBBBKKKKKBABK..................",
    ".......................KBABKKK.....KBK...................",
    "........................KBK.........K....................",
    ".........................K..............................."
  ] };
  const eyes = { x: 23, y: 24, rows: [
    ".................KKKKK.",
    "................KWWWKKK",
    ".KKKKK..........KWWWKKK",
    "KWWWKKK.........KWWWKKK",
    "KWWWKKK.........KKKKKKK",
    "KWWWKKK.........KKKKKKK",
    "KKKKKKK.........KKbbbKK",
    "KKKKKKK.........KKbbbKK",
    "KKbbbKK..........KKKKK.",
    "KKbbbKK................",
    ".KKKKK................."
  ] };
  const veil = { x: 16, y: 16, rows: [
    ".............................WW..",
    "..........................WWWWW..",
    "...............WW.....WWWWWWWWW..",
    "............WWWWW..WWWWWWWWWWWW..",
    "........WWWWWWWWWWWWWWWWWWWWWWC..",
    ".....WWWWWWWWWWWWWWWWCWWWWWWWWCS.",
    "..WWWWWWWWWWWWWWWWWWWCWWWWWWWWCS.",
    "WWWWWWWCWWWWWWCWWWWWWCWWWWWWWWCS.",
    "WWWWWWWCWWWWWWCWWWWWWCWWWWWWWWCS.",
    "CWWWWWWCWWWWWWCWWWWWWCCWWWWWWWCSS",
    "CWWWWWWCWWWWWWCWWWWWWCCWWWWWWCCSS",
    "CWWWWWWCCWWWWWCCWWWWWCCWWWWWWCCSS",
    "CWWWWWWCCWWWWWCCWWWWWCCCCWWWWCSS.",
    "CCWWWWWCCWWWWWCCWWWWWCCCCCCWWCSS.",
    "CCWWWWWCCCCWWWCCCCWWWCCCCCCCCSS..",
    "CCWWWWWCCCCCCWCCCCCCWCCCCCCCSS...",
    "CCCCWWWCCCCCCCCCCCCCCCSSSSSSSS...",
    "CCCCCCWCCCCCCCCCCCCCCSS....SS....",
    "CCCCCCCCSSSSSSSS.SSSSSS..........",
    "CCCCCCCSS....SS.....SS...........",
    "...SSSSSS........................",
    "......SS........................."
  ] };
  const flakes = { x: 5, y: 7, rows: [
    "..................Wnn......................",
    "................WWWWWnd....................",
    "...............WWWWWWWdc...................",
    "...............WWWWWWWdc..............WWn..",
    "...............WWWWWWWdc............WWWWWn.",
    "...............nWWWWWdcb............WWWWWdc",
    "...............ddddddcbb...WWn......WWWWWdc",
    "..........WWn...cccccbb...WWWnd.....dnnddcb",
    ".........WWWnd....bbb.....nnndc......dddcb.",
    ".........nnndc............dddcb.......bbb..",
    ".........dddcb.............cbb.............",
    "..WWn.....cbb..............................",
    "WWWWWn.....................................",
    "WWWWWdc....................................",
    "WWWWWdc....................................",
    "dnnddcb....................................",
    ".dddcb.....................................",
    "..bbb......................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 9, 1, 1);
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
    const t = frame % 60;
    const shake=pulse(t,5,10,24,30);
    const x=Math.round(2*Math.sin(t*2.2)*shake),show=pulse(t,13,24,47,58);
    paint(feet);
    paint(ears,-x,Math.abs(x));
    paint(fur,x);
    paint(eyes,x);
    paint(veil,x,-Math.round(12*show));
    if(t<27||t>54) paint(flakes,-x);
    for(const [origin,side] of [[10,-1],[14,1],[19,-1],[23,1]]){
      const age=t-origin;
      if(age<0||age>=19) continue;
      const u=27+side*Math.round(13+15*Math.sin(age*.11));
      const v=14+Math.round(age*.13*(age-5));
      disc("d",u,v,2);
      disc("W",u,v-1,1);
    }
    return canvas;
  };
})();
return frostpuff_iso;
},
function(){
const zebra_iso = (() => {
  // 草をはむシマウマ　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    H: "#733828", q: "#363047", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55"
  };
  const herd = { x: 2, y: 17, rows: [
    "..........KKKKKKKKKKKKK...............................",
    ".......KKKWWWWKKKWWWWKKKKK............................",
    "......KWKKKWWWWKKKWWWWKKKWKKK.........................",
    "....KKWWWKKKWWWWKKKWWWWKKKWWWK........................",
    "...KKKWWWWKKKWWWWKKKWWWWKKKWWWKK......................",
    "..KWKKKWWWWKKKWWWWKKKWWWWKKKWWWWK.....................",
    "..KWWKKKWWWWKKKWWWWKKKWWWWKKKWWWWK....................",
    ".KWWWWKKKWWWWKKKWWWWKKKWWWWKKKWWWWK...................",
    ".KKWWWWKKKWWWWKKKWWWWKKKWWWWKKKWWWWK..................",
    "KKKKWWWWKKKWWWWKKKWWWWKKKWWWWKKKWWWWK.................",
    "KDDDDDDDWKKKWWWWKKKWWWWKKKWWWWKKKWWWK.................",
    "KDDDDDDDWWqqqWWWWqqqWWWWqqqWWWWqqqWWWK................",
    "KDDDDDDDWWqqqWWWWqqqWWWWqqqWWWWqqqWWWK................",
    "KAACqqqCWWWqqqWWWWqqqWWWWqqqWWWWqqqWWWK...............",
    ".KAACqqqCCWWqqqWWWWqqqWWWWqqqWWWWqqqWWK...............",
    ".KAAAAqqqCCCWqqqWWWWqqqWWWWqqqWWWWqqqCK...............",
    "..KAAAqqqCCCCqqqWWWWqqqWWWWqqqWWWWqqqCK...............",
    "..KSAAAqqqCCCCqqqWWWWqqqWWWWqqqWCCCqqqK...............",
    "...KSSAqqqAACCqqqCCCCqqqCCCCqqqCCCCqqK................",
    "....KSSSqqqAAACqqqCCCCqqqCCCCqqqCCCCqK................",
    ".....KSSSqqqAAAAqqqCCCCqqqCCCCqqqAAAK.................",
    "....KCKSSqqqSAAAqqqAAAAqqqAAAAqqqAAAK.................",
    "....KKKKKqqqSSSSqqqAAAAqqqAAAAqqqAAKDK................",
    "....KKKKKKqqqSSSSqqqSSAAqqqAAAAqqKKDK.................",
    "....KKKKKKKKKBBSSqqqSSSSqqqSSSSqKSSSK.....V...........",
    "....KCWWWCASKKKKBBqqqSSSSqqqSKKKKBBBBK...VVV..........",
    "....KCDDDDDDKKqBKKKKKKKKKKKKKASKBBBVBBK..VVVV.......V.",
    "....KDDDDDDDDKqDBBBBDKKKCDDDDDDKBBVVVVK.VVUVV.....VVVV",
    "....KCDDDDDDK.KDDDDDqKKKDDDDDDDDKBVVVVVVVVUVVV..VVVVVV",
    "....KCWSSSSSK..KDDDDqK.KCDDDDDDKBBVVUVVVVUVVVVVVVVVVV.",
    "....KCBBBBBBBK..KKKKK..KCWSSSSSKDDVVVUVVVUVVVVVVVLVVV.",
    "....KBBBBBBBBBK........KCBBBBBBBKDDVVVUVVUVVVVVVLVVV..",
    "....KDBBBBBBBKK........KBBBBBBBBBKKVVVUVVUVVVVVLVVVV..",
    "....KqBBBBBBqKK........KDBBBBBBBKK.VVVVUUVVVVLLVVVV...",
    "....KqDBBBBDKKK........KqBBBBBBqKK.VVVVVUVVVLVVVVVV...",
    ".....KDDDDDqKK.........KqDBBBBDKKK..VVVVVVVLVVVVVV....",
    "......KDDDDqK...........KDDDDDqKK.....VVVVVVVVVVV.....",
    ".......KKKKK.............KDDDDqK........VVVVVVV.......",
    "..........................KKKKK...........VVV........."
  ] };
  const neck = { x: 20, y: 0, rows: [
    ".............K..........................",
    "............KDK.............K...........",
    "...........KDDDK...........KDK..........",
    "..........KDDDDDK.........KDDK..........",
    "..........KDDCDDK.........KDDK..........",
    "..........KDDDCDDKKKKKK..KDDDK..........",
    "..........KKDDCWWWWWWWWKKKDADK..........",
    ".........KqqDDWWWWWWWWWWWWDADK..........",
    ".........KqqDWWWWqqWWWWWWWWDDK..........",
    "........KqqqWWqqqqqqWWDDWWWWWK..........",
    "...KKK..KqqqWWWqqqqqWWWDDDDWWWK.........",
    "..KqqqKKqqqqWWWqqAqqqWWDDDDDWWWK........",
    "...KqqqqqqqCCCWWqAqqqqWWDDDDWWWWK.......",
    "...KqqqqqqqCCCCCqqAqqWWWDDDDDWWWWK......",
    "....KqqqqqqWCCCCCqAqWqqWWDDDDWWWWK......",
    "....KqqqqqqqCCCCCqqWqqWqWWDDDDWWWWK.....",
    "....KqqqqqqqCCCCCCqWqqqqWWDDDDWWWWK.....",
    "...KqqqqqqqqACCCCCqWqHHqWDDDDDDDDWWK....",
    ".KKKqqqqWqqqqAACCCCqWqqDDDBBBBBBBDWK....",
    "KqqqqqqqWWWqqAAAAACCqWWDDBBBBBBBBBBDK...",
    ".KqqqqqWWWWWqqAAAAAACCDDDBBBBBBBqqqBDK..",
    "..KqqqqqqWWWWWAAAAPPPADDDBBBBBBBqqqBBDK.",
    "..KqqqqqqqqWWWWAAAPPPADDDBBBBBBBqqqBBBK.",
    "..KqqqqqqqqqqWWCAAAAAADDDDBBBBBBBBBBBBDK",
    "..KqqWqqqqqqqqqCCAAAAAADDDDBBBBBBBBBBBDK",
    ".KqqqqWWqqqqqqqqqCSAAAADDDDDBBBBBBBBBBDK",
    ".KqqqCCWWWqqqqqqqqqqSAAADDDDDDBBBBBBBDDK",
    ".KqqqqqWWWWWqqqqqqCqqSSAADDDDDqqDDDDqDK.",
    ".KqqqqqqqWWWWWqqqqqqqqKKSSADDDDDqqqqDDK.",
    "..KqqqqqqqqqWCCCqCqqqK..KKKKDDDDDDDDKK..",
    "...KKqqqqqqqqqCCCqqqK.......KKKKKKKK....",
    ".....KqqqqqqqqqqCqqK....................",
    "......KqqqqqqqqCqqK.....................",
    ".......KKqqqqqqqqK......................",
    ".........KCCqqCqK.......................",
    "..........KCCCqK........................",
    "...........KCqK.........................",
    "............KK.........................."
  ] };
  const tail = { x: -1, y: 24, rows: [
    "...........K..",
    ".........KKDK.",
    ".......KKDDDDK",
    "......KDDDDDK.",
    ".....KDDDDDK..",
    ".....KDDDKK...",
    "....KDDDK.....",
    "....KDDDK.....",
    "...KDDDK......",
    "...KDDDK......",
    "..KDDDK.......",
    "..KDDqK.......",
    "..KqqqqK......",
    ".KqqqqqqK.....",
    ".KqBqqqqK.....",
    "KqqBqqqqK.....",
    "KqBqqqqqK.....",
    "KqBqqqqqK.....",
    "KqqqqqqqK.....",
    "KqqqqqqqK.....",
    "KqqqqqqK......",
    "KqqqqqqK......",
    ".KqqqqK.......",
    "..KqKK........",
    "...K.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 12, 1, 1);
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
    const dip=pulse(t,5,24,36,54);
    const chew=Math.sin(t*Math.PI/3)*pulse(t,32,36,61,68),angle=1.04*dip+.04*chew;
    turn(tail,10,26,.25*Math.sin(t*Math.PI/12)*180/Math.PI,4,0,true);
    paint(herd);
    turn(neck,32,28,angle*180/Math.PI,0,0,true);
    if(t>28&&t<66){
      const x=32+Math.round(19*Math.cos(angle)+2*Math.sin(angle));
      const y=28+Math.round(19*Math.sin(angle)-2*Math.cos(angle));
      const len=Math.max(2,Math.round((66-t)/5));
      stroke(x,y,x+1,y+len,3,"N");
      stroke(x,y,x+4,y+len,2,"L");
    }
    return canvas;
  };
})();
return zebra_iso;
},
function(){
const armillary_iso = (() => {
  // 星の天球儀　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", b: "#2a56ae", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", F: "#fff2ce", n: "#bcf4ff", Q: "#0b5263"
  };
  const orbit = { x: 2, y: -2, rows: [
    "......................................KKK..........",
    ".....................................KYYGK.........",
    "....................................KWWYYGK........",
    "...................................KYWWYYGOK.......",
    "....................KKKKKKKKKKK...KGYYYYGGOHK......",
    ".................KKKOOGGGGGGGOOKKKKGYYYGGGOHK......",
    "..............KKKOGGGGGGGGGGGGGGGOKGGGGGGOOHK......",
    ".............KOOGGGGGHHHHHHHHHGGGGGHGGGOOOHK.......",
    "...........KKOGGGGYHHHKKKKKKKHHHHGGOGOOOHHK........",
    "..........KOGGGGYYKKKK.......KKKKHHGOOHHHK.........",
    ".........KOGGGYYKK...............KOGOOHHOK.........",
    "........KOGGYYKK................KOGOOOHGGOK........",
    ".......KOGGYHK.................KHGOOOHHHGGOK.......",
    "......KOGGYHK..................KOGOOHHKHHGGOK......",
    ".....KOGGYHK..................KHGOOOHK.KHHGGOK.....",
    "....KOGGYHK...................KOGOOHHK..KHHGGOK....",
    "....KGGYHK...................KHGOOOHK....KHGGGK....",
    "...KOGYHK....................KOGOOHHK.....KHGGOK...",
    "...KGGYHK...................KOGOOOHK......KHHGGK...",
    "..KOGYHK...................KHGOOOHHK.......KHGGOK..",
    "..KGGYHK...................KOGOOHHK........KHGGGK..",
    ".KOGYHK...................KHGOOOHK..........KHGGOK.",
    ".KOGYHK...................KOGOOHHK..........KHGGOK.",
    ".KGYHHK..................KHGOOOHK...........KHHGGK.",
    ".KGYHK...................KOGOOHHK............KHGGK.",
    "KOGGHK..................KOGOOOHK.............KHGGOK",
    "KOGGHK.................KHGOOOHHK.............KHGGOK",
    "KOGGHK.................KOGOOHHK..............KHGGOK",
    "KOGGHK................KHGOOOHK...............KHGGOK",
    "KOGGHK................KOGOOHHK...............KHGGOK",
    "KOGGHK...............KHGOOOHK................KHGGOK",
    "KOGGHK...............KOGOOHHK................KHGGOK",
    "KOGGHK..............KOGOOOHK.................KHGGOK",
    "KOGGHK.............KHGOOOHHK.................KHGGOK",
    "KHGGHK.............KOGOOHHK..................KHGGHK",
    ".KGGHHK...........KHGOOOHK..................KHHGGK.",
    ".KOGGHK...........KOGOOHHK..................KHGGOK.",
    ".KOGGHK..........KHGOOOHK...................KHGGOK.",
    ".KHGGGHK.........KOGOOHHK..................KHGGGHK.",
    "..KOGGHK........KOGOOOHK...................KHGGOK..",
    "..KHGGHHK......KHGOOOHHK..................KHHGGHK..",
    "..KHOGGHK......KOGOOHHK...................KHGGOHK..",
    "...KHGGGHK....KHGOOOHK...................KHGGGHK...",
    "....KOGGHHK...KOGOOHHK..................KHHGGOK....",
    "....KHOGGHHK.KHGOOOHK..................KHHGGOHK....",
    ".....KHOGGHHKKOGOOHHK.................KHHGGOHK.....",
    "......KHOGGHHOGOOOHK.................KHHGGOHK......",
    "......KHHOGGHGOOOHHK...............KKHHGGOHHK......",
    ".......KHHOGOGOOHHK..............KKHHGGGOHHK.......",
    "........KHHHGOOOHHKKKK.......KKKKHHGGGGOHHK........",
    "........KKYYGOOHHGHHHHKKKKKKKHHHHGGGGOHHHK.........",
    ".......KYYYYYGOHGGGGGHHHHHHHHHGGGGGOOHHKK..........",
    ".......KYYYYYGGHHOGGGGGGGGGGGGGGGOHHHHK............",
    "......KGYYYYGGOHHHHHOOGGGGGGGOOHHHHHKK.............",
    "......KGYYYGGGOHKKHHHHHHHHHHHHHHHKKK...............",
    "......KGGGGGGOOHK.KKKHHHHHHHHHKKK..................",
    ".......KGGGOOOHK.....KKKKKKKKK.....................",
    ".......KOOOOHHHK...................................",
    "........KKHHHKK....................................",
    "..........KKK......................................"
  ] };
  const globe = { x: 12, y: 12, rows: [
    "..........KKKKKKKKKKK..........",
    "........KKcddddddccccKK........",
    ".......KdddddnnnddcccccK.......",
    ".....KKdddnnnNdddddcccccKK.....",
    "....KdddnnNUUNNdddddcccccbK....",
    "...KcdnnNUUUUUNdddddccNccbbK...",
    "...KdnNUUUUUUUUNddddcNUNccbK...",
    "..KdddWWWWWUUUNNddddNUUUNNbbK..",
    ".KcddNWWWWWUUUNNNddNNUULUUNbbK.",
    ".KddNUWWWWWUUNNNddNNUULUUUUNbK.",
    "KcddNUUUUUUNNNNNdNNUULUUUUUUbQK",
    "KcdNUUUUUNNNNNNddNNNUUUUUUUNbQK",
    "KcddNUUUUNNddddddNNNNNUUUUNNbQK",
    "KcddNNNUNNNddddddcNNNNNNUNNNNQK",
    "KccddNNNNNddddddccNNNNNNNNNNNQK",
    "KcccdddNVVVVVVVVccNNNNNNNNNNNQK",
    "KccccdddVVUUUUUVVcNNNNNNNNNNNQK",
    "KccccccccVUUUUUUVVccccNNNNNNNQK",
    "KccccccccVVULUUUVVcccbNNNNNNQQK",
    "KbcccccccVVUULUUUVVcbbbNNNNQQQK",
    "KbcccccccVVUULUUVVcbbbbNNNNQQQK",
    ".KbcccccccVUUUUVVVbbbbbbNNQQQK.",
    ".KbbbcccccVVUUUVVbbbbbbbNQQQQK.",
    "..KbbbbbccVVUUVVbbbbbbQQQQQQK..",
    "...KbbbbbbbVUVVbbbbbbQQQQQQK...",
    "...KQbbbbbbVVVVbbbbQQQQQQQQK...",
    "....KQbbbbbbVVbbbQQQQQQQQQK....",
    ".....KKQQbbbVQQQQQQQQQQQKK.....",
    ".......KQQQQQQQQQQQQQQQK.......",
    "........KKQQQQQQQQQQQKK........",
    "..........KKKKKKKKKKK.........."
  ] };
  const sun = { x: -6, y: -6, rows: [
    "...KKKKKKK...",
    "..KYFFFYYGK..",
    ".KFFFFFFYYGK.",
    "KYFWWFFFYYGOK",
    "KFFWWFFYYYGOK",
    "KYFFFFYYYGGOK",
    "KYYYYYYYYGGOK",
    "KYYYYYYYGGOHK",
    "KGYYYYGGGOOHK",
    "KOGGGGGGOOHHK",
    ".KOOOOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKKKKKK..."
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
    const a=t*Math.PI/36;
    function atAngle(angle,tilt,radius){
      const u=radius*Math.cos(angle),v=9*Math.sin(angle);
      return [27+Math.round(u*Math.cos(tilt)-v*Math.sin(tilt)),27+Math.round(u*Math.sin(tilt)+v*Math.cos(tilt))];
    }
    function circles(front){
      for(const tilt of [-.53,1.05]){
        for(const [width,c] of [[2,"H"],[1,"G"],[0,"Y"]]){
          for(let i=0;i<=96;i++){
            const [x,y]=atAngle((front?1:-1)*i*Math.PI/96,tilt,26);
            disc(c,x,y,width);
          }
        }
      }
    }
    const [x,y]=atAngle(a,-.53,26);
    paint(orbit);
    circles(false);
    if(Math.sin(a)<0) paint(sun,x,y);
    paint(globe);
    circles(true);
    if(Math.sin(a)>=0){
      paint(sun,x,y);
      if(t>12&&t<24) star(x-2,y-2,3,"W");
    }
    return canvas;
  };
})();
return armillary_iso;
},
function(){
const oden_iso = (() => {
  // おでんの鍋　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", H: "#733828", T: "#ea9647", F: "#fff2ce",
    I: "#ffdf9e", J: "#aa5128"
  };
  const pot = { x: -1, y: 18, rows: [
    "...............................K...............................",
    ".............................KKIKKKKK..........................",
    "...........................KKOOOOOOOOK.........................",
    ".........................KKOOFFFFFFFFOK........................",
    ".......................KKIOFFFFGGGGFFFOK.......................",
    ".....................KKIIOFFFFYYYGGGGFOIKK.....................",
    "...................KKIIIIOFFFGYYYGGGGFOIIIKK...................",
    ".................KKIIIIHOFFFGGGGGGGGGFOHIIIIKK.................",
    "...............KKIIIIHHHOFFFGGGGGGGGFIOHHHIIIIKK...............",
    ".............KKOOOOOOOHOOFFFGGGGGGGFFIOOHHHIHIIIKK.............",
    "...........KKOOWWWWWWWOOOFFFFFGGGGFFIOOOHIIHHHIIIIKK...........",
    ".........KKIOWFFFFYFFFFWOIFFFFFFFFIIIOHIIHHHHHHHIIIIKK.........",
    ".......KKIIOWFFYYYYYYYFFWOIIIIIIIIIOOIIHHHHHOOHHHHIIIIKK.......",
    ".....KKIIIIOWFYYYYYYYYYFWOOIIIIIHIOIIHHHHHTOOOOOHHHHIIIIKK.....",
    "...KKIIIIHOFFFYFFFFFFFYFFFOOOOOHAHIHHHHHTTTTTOOOOOHHHHIIIIKK...",
    ".KKIIIIHHHOIFFYYYYYYYYYFFOOHHIHASSHHHHTTTTTTTTTOOOOOHHHHIIIIKK.",
    "KTIIIHHHHOOIFFFYYYYYYYFFFOOHHHASSSHHTTTTYYTTTTTTTOOOOOHHHHIIITK",
    "KJTTIIHHOOOTFFFFFFYFFFFFTOOHHASSSSSHTTTTTTTTTTTTTTTOOOOHHIITTOK",
    "KJJJTTIIHHOTFFFFFFFFFFITTOHAASSSDSSSHHTTTTTTTTTTTOOOOHHIITTOOOK",
    "KJJJJJTTIIHOTFFFFFFFFIITOHASSSSSSSSSSHIHTTTTGGGGOOOHHIITTOOOTOK",
    "KJJTJJJJTTIITIIFFFFFFITOHASSSDSSSSSSSHHIIHTTTOOOOHHIITTOOOTTOOK",
    "KJJJTTJJJJTTIIIIIIIIITTHASSSSSSSSBSSSSHHHIIHOOOHHIITTOOOTTOOOOK",
    "KJJJJJTTJJJJTOIIIIIIITHSSSSSSSSSSSSSBBHHHHHIIHHIITTOOOTTOOOOOOK",
    "KJJJJJJJTTJJJJTOIIOOOOOHHBBSSSSSSBBBBBBHHHHHHIITTOOOTTOOOOOOOHK",
    "KJHHJJJJJJTTJJJJHHIIHHOOOHHBBBBBBBBBBBHOOHHIIHTOOOTTOOOOOOOHOOK",
    "KJJOHHJJJJJJTTJJJJTTIIHHOOOHHBBBBBBBHHOHHIITTOOOTTOOOOOOOHOOOOK",
    "KJJJOOHHJJJJJJTTJJJJTTIIHHOOOHHBBBHHOHHIITTOOOTTOOOOOOOHOOOOOOK",
    "KHJJJJOOHHJJJIJJTTJJJJTTIIHHOOOHHHOHHIITTOOOTTOOOOOOOHOOOOOOOHK",
    "KHHHJJJJOOHHJJIIJJTTJJJJTTIIHHOOOHHIITTOOOTTOOOOOOOHOOOOOOOHHHK",
    ".KHHHHJJJJOOHHJJIIJJTTJJJJTTIIHHHIITTOOOTTOOOOOOOHOOOOOOOHHHHK.",
    "..KKHHHHJJJJOOHHJJIIJJTTJJJJTTIIITTOOOTTOOOOOOOHOOOOOOOHHHHKK..",
    "....KKHHHHJJJJOOHHJJIIJJTTJJJJTTTOOOTTOOOOOOOHOOOOOOOHHHHKK....",
    "......KKHHHHJJJJOOHHJJIIJJTTJJJIOOTTOOOOOOOHOOOOOOOHHHHKK......",
    "........KKHHHHJJJJOOHHJJIIJJTTJITTOOOOOOOHOOOOOOOHHHHKK........",
    "..........KKHHHHJJJJOOHHJJJJJIITOOOOOOOHOOOOOOOHHHHKK..........",
    "............KKHHHHJJJJOOHHJJJIIIOOOOOHOOOOOOOHHHHKK............",
    "..............KKHHHHJJJJOOHHJIIIOOOHOOOOOOOHHHHKK..............",
    "................KKHHHHJJJJOOHIIIOHOOOOOOOHHHHKK................",
    "..................KKHHHHJJJJOOHHOOOOOOOHHHHKK..................",
    "....................KKHHHHJJJJOOOOOOOHHHHKK....................",
    "......................KKHHHHJJJIOOOHHHHKK......................",
    "........................KKHHHHJIOHHHHKK........................",
    "..........................KKHHHHHHHKK..........................",
    "............................KKHHHKK............................",
    "..............................KKK.............................."
  ] };
  const stick = { x: 34, y: 9, rows: [
    "................KKK.",
    "...............KHHHK",
    "...............KITHK",
    "..............KHFTHK",
    "..............KIFHHK",
    ".............KHFTHK.",
    "..........KKKKIFHHK.",
    ".........KIIIOFTHK..",
    "........KIFFFIFOHK..",
    ".......KIIIIIFTOOK..",
    "......KIIIHHHFIIOHK.",
    "......KIIHHHHTHIIHK.",
    ".....KHIIIHHTHHIIIK.",
    ".....KIFIIHHHHHHIIK.",
    "....KHITTIIIHHHIIIK.",
    "....KIFTOTIIIIIIIHK.",
    "...KHITOTITTTTTTHK..",
    "...KIFTOITOOTTTTHK..",
    "..KHITOITTTTOTTHK...",
    "..KIFTITTTTTTTTHK...",
    ".KHITOTJJTTTTTHK....",
    ".KIFTJJTTJJTTTHK....",
    "KHIFOTTTTTTJJHK.....",
    "KTIFTTTTTTTTTHK.....",
    "KTIFFTTTTTTTHK......",
    "KHTIFFTTTTTHHK......",
    "KHTTIIITTTOHK.......",
    "KHHTTTTTOOHHK.......",
    ".KHHOTOOOHHK........",
    "..KHHHHHHHK.........",
    "..KIHHHHHK..........",
    "..KHHHKKK...........",
    "...KKK.............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 10, 1, 1);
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
    const t = frame % 64;
    const lift=pulse(t,6,23,37,56),y=-Math.round(13*lift);
    paint(pot);
    turn(stick,41,29,.18*lift*180/Math.PI,Math.round(3*lift),y,true);
    for(const start of [22,32]){
      const age=t-start;
      if(age<0||age>9) continue;
      const v=27+Math.round(age*age*.13);
      disc("J",39,v,2);
      disc("Y",39,v-1,1);
    }
    return canvas;
  };
})();
return oden_iso;
},
function(){
const pipeorgan_iso = (() => {
  // パイプオルガン　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", T: "#ea9647",
    I: "#ffdaac", J: "#aa5128", j: "#482333"
  };
  const casework = { x: -8, y: -5, rows: [
    "..........................KKKKKK..............................",
    ".........................KJJJJJJKKK..................KK.......",
    "........................KJJJJJJJJJJKKK............KKKJJKK.....",
    ".......................KJJJJJJJHHHHHJJKKK........KJJJJJJJKK...",
    "......................KJJJJJJJHHHHHHHHHJJKKK....KJJJJJJJJJGK..",
    ".....................KJJJJJJJHHHTHDDHHHHHHJJKKKKJJJJJJJYYGGOK.",
    "....................KKJJJJJJHHTDDDACDTHHHHHHHJJJJJJJJJYYYYGGHK",
    "...................KJJJJJJJHHHDCAABADHTHDDHHHHHHJJJJJYYYYYGOOK",
    "..................KJJJJJJJJHHTDABBAADDDDACDHHHHHHHHJGYYYYGGOHK",
    "..................KJJJJJJHHHTHDAAASBDCAABADTTHDDHHHHYYYYGGOOHK",
    "................KKJJJJJJHHHTHHDAWASBDABBAADDDDACDHHHGYYGGGOHHK",
    "...............KJJJJJJJJHHTDDDDAWABBDAAASBDCAABADTHHDDGGGOHHK.",
    "...............KJJJJJJJHHDDAACDBBBSBDAWASBDABBAADDDDACDOOOHJK.",
    ".............KKJJJJJJHHHDCABBADAWASBDAWABBDAAASBDCAABADHHHOJK.",
    "............KJJJJJJJJHHTDABAAADAWASBDBBBSBDAWASBDABBAADIIIOJK.",
    "............KJJJJJJJHHTHDAAASBDAWASBDAWASBDAWABBDAAASBDIIIOJK.",
    ".......KK..KJJJJJJHHHTHHDAWASBDAWASBDAWASBDBBBSBDAWASBDIIIOJK.",
    "....KKKJJKKJJJJJJJHHHDDDDAWBBBDAWASBDAWASBDAWASBDAWABBDIIIOJK.",
    "...KHHHJJJJJJJJJJHHDDAACDBBASBDAWASBDAWASBDAWASBDBBBSBDIIIOJK.",
    "..KHHHHHHJJJGJJJHHDCABBADAWASBDAWASBDAWASBDAWASBDAWASBDIIIOJK.",
    ".KHHHHHHHYYGGOJHHHDABAAADAWASBDAWASBDAWASBDAWASBDAWASBDIIIOJK.",
    "KHHHHHHHYYYYGGHHTTDAAASBDAWASBDAWASBDAWASBDAWASBDAWASBDIIIOJK.",
    "KHHHHHHYYYYYGOOTHHDAWASBDAWASBDAWASBDAWASBDAWASBDAWASBDIIIOJK.",
    "KHHHHHGYYYYGGOHDDDDAWBBBDAWASBDAWASBDAWASBDAWASBDAWASBDIIIOJK.",
    "KHHHHHYYYYGGODDAACDBBASBDAWASBDAWASBDAWASBDAWASBDAWAKKDIIIOJK.",
    "KHHHHHGYYGGGDCABBADAWASBDAWASBDAWASBDAWASBDAWASBDKKKKKDIIIOJK.",
    ".KHHHHGGGGGODABAAADAWASBDAWASBDAWASBDAWASBDAWAKKDKKKKKDIIIOJK.",
    ".KHHHHOGGOOODAAASBDAWASBDAWASBDAWASBDAWASBDKKKKKDKKKKKDIIIOJK.",
    ".KHHHHHOOHHHDAWASBDAWASBDAWASBDAWASBDAWAKKDKKKKKDKKKSSDIIIOJK.",
    ".KHHHHHIHIIIDAWBBBDAWASBDAWASBDAWASBDKKKKKDKKKKKDASSSBDIIIOJK.",
    ".KHHHHHIIIIIDBBASBDAWASBDAWASBDAWAKKDKKKKKDKKKSSDAWASBDIIIOJK.",
    ".KHHHHHIIIIIDAWASBDAWASBDAWASBDKKKKKDKKKKKDASSSBDAWABDDHHHOJK.",
    ".KHHHHHIIIIIDAWASBDAWASBDAWKKKDKKKKKDKKKSSDAWASBDSSSHHHJJHOJK.",
    ".KHHHHHIIIIIDAWASBDAWASBDKKKKKDKKKKKDASSSBDAWABDDHHHOOOGGGOJK.",
    ".KHHHHHIIIIIDAWASBDAWKKKDKKKKKDKKKSSDAWASBDSSSHHHOOOGGGGGGOJK.",
    ".KHHHHHIIIIIDAWASBDKKKKKDKKKKKDASSSBDAWABDDHHHOOOGGGGGGJJHOJK.",
    ".KHHHHHIIIIIDAWKKKDKKKKKDKKSSSDAWASBDSSSHHHOOOGGGGGGjjjJJHOJK.",
    ".KHHHHHIIIIIDKKKKKDKKKKKDASASBDAWABDDHHHOOOGGGGGGjjjjjjJJHOJK.",
    ".KHHHHHIIIIIDKKKKKDKKSSSDAWASBDSSSHHHOOOGGGGGGjjjjjjjjjJJHOJK.",
    ".KHHHHHIIIIIDKKKKKDASASBDAWSBDHHHHOOOGGGGGGjjjjjjjjjjjjJJHOJK.",
    ".KHHHHHIIIIIDKKSSSDAWASBDSSHHHOOOOGGGGGGjjjjjjjjjjjjjjjJJHOJK.",
    ".KHHHHHIIIIIDASASBDAWSBDHHHOOOGGGGGGGjjjjjjjjjjjjjjjjjjJJHOJK.",
    ".KHHHHHIIIIIDAWASBDSSHHHOOOGGGGGGGjjjjjjjjjjjjjjjjjjjjjJJHJHK.",
    ".KHHHHHIIIIIDAWSBDHHHOOOGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHJHK.",
    ".KHHHHHIIIIIDSSHHHOOOGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHKK..",
    ".KHHHHHIIIIIHHHOOOGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHOOOK...",
    ".KHHHHHIIHHHOOOGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHjjjKKK....",
    ".KHHHHHIIHJJGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHjjjKKK.......",
    ".KHHHHHIIGGGGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHjjjKKK..........",
    ".KHHHHHIIGGGjjjjjjjjjjjjjjjjjjjjjjjjjHHHHHHjjjKKK.............",
    ".KHHHHHIIHJJjjjjjjjjjjjjjjjjjjjjjjHHHHHHjjjKKK................",
    ".KHHHHHIIHJJjjjjjjjjjjjjjjjjjjHHHHHHHjjjKKK...................",
    ".KHHHHHIIHJJjjjjjjjjjjjjjjjHHHHHHHjjjKKK......................",
    ".KHHHHHIIHJJjjjjjjjjjjjjHHHHHHjjjjKKK.........................",
    ".KHHHHHIIHJJjjjjjjjjjHHHHHHjjjKKKK............................",
    ".KHHHHHIIHJJjjjjjjHHHHHHjjjKKK................................",
    ".KHHHHHIIHJJjjjHHHHHHjjjKKK...................................",
    ".KHHHHHIIHJJHHHHHHjjjKKK......................................",
    ".KHHHHHIIHHHHHHjjjKKK.........................................",
    "..KKHHHOOHHHjjjKKK............................................",
    "....KKHOOOOOKKK...............................................",
    "......KKKKKK.................................................."
  ] };
  const key = { x: 5, y: 42, rows: [
    ".....B...",
    "..WCCCB..",
    "WWWWCCB..",
    "BWWWCCCB.",
    "BWWWWCCBB",
    "BBWWWWCCB",
    ".BBWWCCCB",
    ".BBCCBBBB",
    "..BBBBBB.",
    "...BB...."
  ] };
  const ebony = { x: 9, y: 41, rows: [
    ".KK..",
    "BBKK.",
    "KBKKK",
    "KKBKK",
    ".KKKK",
    "..KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 13, 1, 1);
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
    const tune=[0,2,4,6,5,3,1,2],note=tune[Math.floor(t/8)];
    const held=pulse(t%8,0,2,5,7);
    paint(casework);
    for(let i=0;i<7;i++){
      const x=i*6,y=-2*i;
      paint(key,x,y+(note===i?Math.round(held*2):0));
      if(i===note&&held>.1){
        for(let row=0;row<4;row++) line("GYGO"[row],x+5,32+y+row,x+9,32+y+row);
        if(held===1) star(x+7,33+y,2,"W");
      }
    }
    for(const i of [0,1,3,4,5]) paint(ebony,6*i,-2*i);
    return canvas;
  };
})();
return pipeorgan_iso;
},
function(){
const moonlake_iso = (() => {
  // 月を映す湖　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", i: "#cbb7ff", h: "#9c6cfa",
    g: "#7241b1", T: "#ea9647", d: "#64ceff", F: "#fff2ce",
    f: "#49266a"
  };
  const scenery = { x: -2, y: 0, rows: [
    "...........................KKKKKKKKK...........................",
    ".........................KKYYYYYYYYYKK.........................",
    ".......................KKYFFFFFYYYYYYGKK.......................",
    "......................KYFFFFFFFFFYYYYYGGK......................",
    ".....................KFFFFFFFFFFFFFYYYYGGK.....................",
    "....................KFFFFFFFFFFFFFFFYYYYGGK....................",
    "...................KFFFFYYYFFFFFFFFFFYYYYGOK...................",
    "...................KFYYYYYYFFFFFFFFFFYYYYGOK...................",
    "..................KFYYYYYYYFFFFFFFFFFFYYYYOOK.K................",
    "..................KFYYYYYFFFFFFFFFFFFFYYYYGOKKDKK..............",
    ".................KFFYYYYYFFFFFFFFFFFFFFYYYOOHDiDDKK............",
    ".................KFFFYYYFFFFFFFFFFFFFFFYYYYODiiifDDK...........",
    ".................KFFFFFFFFFFFFFFFFFFFFFYYYYDiiiiiffDK..........",
    ".................KFFFFFFFFFFFFFFFFFFFFFYYYYDiihhhDfDK..........",
    "...............K.KFFFFFFFFFFFFFFFFFFFFFYYYDiihggfDffDK.........",
    "..............KDKKYFFFFFFFFFFFFFFFFFFFYYYDiihgggffDfDK.........",
    ".............KDiDDGFFFFFFFFFFFFFYYYFFFYYDiihhgggffDffDK........",
    "............KDiiifDDFFFFFFFFFFYYYYYYYYYYDfghhgggfffDfDK........",
    "...........KDiiiiiffDFFFFFFFFFYYYYYYYYYDfhhhhggggffDffDK.......",
    "...........KDiihhhDffDFFFFFFFFYYYYYYYYYDfhhhgggggfffDfDK.......",
    "..........KDiihggfDffDFFFFFFFFFFYYYYYYDfhhghggggggffDffDK......",
    ".........KDiihgggffDffDYFFFFFFFFFYYYYYDfhhggggggggfffDfDK......",
    "........KDiihhgggffDfffDYYFFFFFYYYYYYDfhhggggggggggffDffDK.....",
    ".......KDfhhhhggggffDffDYYYYYYYYYYYYYDfhhggggggggggfffDfDK.....",
    ".......KDhhhhhgggggfDfffDYYYYYYYYYYYDfghgggggggggggfffDfDK.....",
    "......KDhhghhggggggffDfffDOOYYYYYHHHDfhhggggggggggggfffDfDK....",
    ".....KDghggghgggggggfDfffDHHHHHHHHHDfghgggggggggggggfffDfDK....",
    "....KDghgggggggggggggfDfffDHHHaaaaaDghhggggggggggggggffaaaaK...",
    "...KDfhggggggaaaggggggDfffDaaaaaaaaaaaaaagggggggaaaaaaaaaaaK...",
    "..KDfgggggaaaaaaaaaaggfDaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbbbaK..",
    "..KDgggaaaaaaabbbbbbbbaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbaK..",
    ".KDgaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbiiiiiibbbbbbbbaaK.",
    "KDaaaabbbbbhhhhhhhbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaK.",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddddddddbbbaaK",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbddddbbbbbbbbbbbaaK",
    ".KabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaK.",
    ".KabbbbbbccccccccccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaK..",
    ".KabbbcccbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaK...",
    ".KabbbbbbaaaaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbaaaaaaaaaaaaaaaaK..",
    ".KabbaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbaaaK..",
    "..KaaaaaaaaaaaaaabbbbbbbbbbbbbaaaaaaaaaaaaaaaaabbbbbbbbbaaaaaK.",
    "..KaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaabbbbbbbbbbbbbbaaaaaaaK.",
    "..KaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaKK..",
    "...KKaaaaaaaaaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaaaaaaKK....",
    ".....KKKaaaaaaaaaaaaaaaaaabbbbbbbbbbbbbbbbaaaaaaaaaaaaaKK......",
    ".......KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaaKK........",
    "........KaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbbbbaaaaaaaaK..........",
    "........KaaaaaacccccccccccccaaaaaaaaaaaaaaaaaaaaaaaK...........",
    ".........KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbaaaaaaaK...........",
    "...........KKKaaaaaaaaaaaaaaaaaaaaaaaaaabbaaaaaaaaK............",
    "..............KKKaaaaaaaaaaaaaaaaaaaaabbaaaaaaKKKK.............",
    ".................KKaaaaaaaabbbbbbbbbbbaaaaKKKK.................",
    "...................KaaaaaaaaaaaaaaaaaaaaKK.....................",
    "....................KKaaaaaaaaaaaaaaaaKK.......................",
    "......................KKKKKKKaaaaaaaKK.........................",
    ".............................KKKKKKK..........................."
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
    paint(scenery);
    const a=t*Math.PI/36;
    for(let row=0;row<8;row++){
      const swing=1.9*Math.sin(a*2+row*1.3);
      const length=Math.round((18-row*1.7)*(.83+.25*Math.cos(a*4+row)));
      const x=Math.round(29-length/2+swing),y=30+2*row;
      if(length<=0) continue;
      line(row<4?"G":"T",x,y,x+length-1,y);
      if(row<6) line("Y",x+2,y,x+Math.max(2,length-3),y);
      const gap=Math.floor((t+5*row)%13);
      if(gap<length-1) line(row<3?"b":"a",x+gap,y,x+gap+1,y);
    }
    if(t>8&&t<17) star(21,35,2,"W");
    if(t>40&&t<50) star(32,41,2,"W");
    return canvas;
  };
})();
return moonlake_iso;
},
function(){
const alarmclock_iso = (() => {
  // 目覚ましの設定　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", E: "#bf1c39",
    M: "#7e1933", P: "#ff8980", G: "#ffbf2f", H: "#733828",
    F: "#fff2ce"
  };
  const clock = { x: 0, y: 0, rows: [
    "..............................KKK.....................",
    ".........................KKKKKBBBKK...................",
    "....................KKKKKBBBBBBBBBBK..................",
    ".................KKKBBBBBBBBBBBBBBBBKK................",
    "................KBBBBBBBBBBBBWWWWBBBBBK...............",
    "...............KBBBBBBWWWWWWWBBBBWWBBBBK..............",
    "..............KBBBWWKKKKKKKKKBKKKBBWBBBBKK............",
    ".............KBBBKKKPPPPPPPPPKKKKKKBWWBBBBK...........",
    ".............KKKKPPPPPPPPPPPPPPPKKKKBBWBBBBKK.........",
    "...........KKKPPPPPPPPPPPPPPPPPPPPPKKKBWBBBBBK........",
    "..........KKKPPPPPPPPPPPPRRRRRRRRRPPPKKBWWBBBBK.......",
    ".........KKPPPPPPPPPPPPPPPRRRRRRRRRRRPPKBBWBBBBK......",
    "........KKPPPPPPPPPRPPRRRRRRRRRRRRRRRRRRKKBWWBBBK.....",
    ".......KKPPPPPPPPPPPRRRRRMMMMMMMMMMMRRRRRPKBBWBK......",
    "......KKPPPPPPPPPPRRRRRMMBBBBBBBBBBBMMRRRREKKBK.......",
    ".....KKRPPPPPPPPPRRRPMMBBBFFFFFFFFFBBBMMRRREKK........",
    "....KKRRRRPPPPPPRRRPMBBFFFFFFFDFFFFFFFBBMMRREKK.......",
    "...KKRRRRRRRPPPRRRPBBFFFFFFFFFDFFFFFFRRRBBMREEKK......",
    "...KKRRRRRRRPPRRRPBBFFBFFFWWWWDWWWWWWRRRFBBMREEKK.....",
    "..KKRRRRRRRPPRRRPBBFFFFBWWWWWWWWWWWWRRRRFFBBMREEKK....",
    "..KKRRRRRRRPRRRPBBFFFFFBWWWWWWWWWWWWRRRRFFFBBMREMKK...",
    ".KKRRRRRRRPRRRPMBFFFFWWWWWWWWWWWWWWWRRRWWWFFBMMREKK...",
    ".KKRRRRRRRPRRPMBFFFFWWWWWWWWWWWWWWWWWWWWWWWFFBMREMKK..",
    ".KKRRRRRRPRRRPBBFFFFWWWWWWWWWWWWWWWWWWWWWWWFFBBMREKK..",
    "KKRRRRRRRPRRPMBFBFFWWWWWWWWWWWWWWWWWWWWWWWWWBFBMREMKK.",
    "KKRRRRRRRRRRPBBFFBBWWWWWWWWWWWWWWWWWWWWWWWBBWFBBMRMKK.",
    "KKRRRRRRRRRRPBFFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWFFBMRMKK.",
    "KKRRRRRRRRRPMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMMKK",
    "KKRRRRRRRRRPBBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBBMMMKK",
    "KKRRRRRRRRPMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRPMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRRMBFDDDWWWWWWWWWWWWWWWWWWWWWWWWWWWDDDFBMRMKK",
    "KKRRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    "KKRRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    ".KKRRRRRRRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMKK",
    ".KKERRRERRRMBBFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBBMMMKK",
    ".KKEEERERRRRMBFFWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWBMRMMKK",
    "..KKEEEEERRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWBWWWFBMRMKK.",
    "..KKEEEEERRRMBBFFWBWWWWWWWWWWWWWWWWWWWWWWWWBBWBBMRMKK.",
    "...KKEEEEERRRMBFBBWWWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMMKK.",
    "...KKEEEEERRRMBBFFWWWWWWWWWWWWWWWWWWWWWWWWWWWBBMRMKK..",
    "....KKEEEEERRRMBFFFWWWWWWWWWWWWWWWWWWWWWWWWWFBMRMMKK..",
    ".....KKEEEERRRMMBFFFWWWWWWWWWWWWWWWWWWWWWWWFBMMRMKK...",
    "......KKEEEERRRMBBFFWWWBWWWWWWWWWWWWWBWWWWWBBMRMMKK...",
    ".......KKEEEERRRMBBFFWWBWWWWWWWWWWWWWWBWWWBBMRMMKK....",
    "........KKEEEERRRMBBFFBWWWWWWWDWWWWWWWBWFBBMRMMKK.....",
    ".........KKEEEERRRMBBFFFWWWWWWDWWWWWWWWFBBMRMMKDK.....",
    "..........KKEEMERRRMMBBFFFWWWWDWWWWWWFBBMMRMMKBBDK....",
    "..........KCKKEMMRRRRMMBBBFFFFFFFFFBBBMMRRMMKACBBK....",
    ".........KCACCKEMMRRRRRMMBBBBBBBBBBBMMRRRMMKCCABBDK...",
    ".........KCACCBKKEMMRRRRRMMMMMMMMMMMRRRMMKKDDCCCBBK...",
    "........KCACCBBDKKKMMMRRRRRRRRRRRRRRRMMMKKKKDDCBBDK...",
    "........KCCCCBDDKKKKKKMMMMRRRRRRRMMMMKKKK..KDDDBDDK...",
    "........KCCCBDDK...KKKKKKMMMMMMMMMKKKKKK....KDDDDDK...",
    "........KDDBDDDK......KKKKKKKKKKKKKKK........KKKKK....",
    "........KDDDDDK..........KKKKKKKKK....................",
    ".........KKKKK........................................"
  ] };
  const leftBell = { x: -3, y: 3, rows: [
    "...........KKKKK...........",
    "........KKKRPRRRKKK...KKK..",
    "......KKPPPPPPPPRRRKKKRRRK.",
    ".....KRPPWWWPPPPRRRRRPRRRMK",
    "....KPPPWWWWWPPPPRRPPRRRRMK",
    "...KRPPPPWWWPPPPPRPRRRRRMMK",
    "...KPPPPPPPPPPPRPPRRRRMMMK.",
    "..KRPPPPPPPPPRRPRRRRMMMMK..",
    "..KRPPPPPPPPRPPRRRRMMMKK...",
    "..KRPPPPPPRPPRRRRMMMKK.....",
    "..KRRPPPRRPRRRRMMMMK.......",
    "..KRRRRRPPRRRRMMMKK........",
    "..KRRRRPRRRRMMMKK..........",
    "..KRRPPRRRMMMMK............",
    ".KRRPRRRRMMMKK.............",
    "KMRRRRRMMMKK...............",
    "KMRRRMMMMK.................",
    "KMMMMMMKK..................",
    ".KMMMKK....................",
    "..KKK......................"
  ] };
  const rightBell = { x: 30, y: 2, rows: [
    "...........KKKKK...........",
    "..KKK...KKKRPRRRKKK........",
    ".KRRPKKKPPPPPPPPRRRKK......",
    "KMRRRPPWWWPPPPPPRRRREK.....",
    "KMRRRRWWWWWPPPPPPRRRREK....",
    "KMMRRRRWWWPPPPPPPRRRREEK...",
    ".KMMMRRRRRPRPPPPPRRRREEK...",
    "..KMMMMRRRRPPRPPRRRRREEMK..",
    "...KKMMMRRRRRPPRRRRRREEMK..",
    ".....KKMMMRRRRRPRRRREEEMK..",
    ".......KMMMMRRRRPPREEEEMK..",
    "........KKMMMRRRRRPREEMMK..",
    "..........KKMMMRRRRPPRMMK..",
    "............KMMMMRRRRPRRK..",
    ".............KKMMMRRRRRRRK.",
    "...............KKMMMRRRRRMK",
    ".................KMMMMRRRMK",
    "..................KKMMMMMMK",
    "....................KKMMMK.",
    "......................KKK.."
  ] };
  const hammer = { x: 20, y: -2, rows: [
    "...KKKKKKK...",
    "..KWWCCCWWK..",
    ".KCCCCCCCCCK.",
    "KCCCCCCCCCCCK",
    "KACCCCCCCCCDK",
    "KACCCCCCCCBDK",
    "KBCCCCCCAABDK",
    "KBACCCCCAADDK",
    ".KAAAAAABBDK.",
    "..KAAAAABBK..",
    "...KKDDDKK...",
    "....KDDDK....",
    "....KDDDK....",
    "....KDDDK....",
    "....KDDDK....",
    ".....KDK.....",
    "......K......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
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
    const t = frame % 64;
    const onset=pulse(t,2,24,51,63),ringing=t>=24&&t<51;
    const dir=ringing?Math.sin(t*Math.PI/2):0;
    paint(clock);
    turn(leftBell,10,13,.17*dir*180/Math.PI,0,0,true);
    turn(rightBell,43,12,-.17*dir*180/Math.PI,0,0,true);
    turn(hammer,26,12,dir*.59*180/Math.PI,0,0,true);
    stroke(30,33,30,20,2,"B");
    const angle=-.99+onset*1.52;
    stroke(30,33,30+Math.round(11*Math.sin(angle)),33-Math.round(11*Math.cos(angle)),4,"K");
    disc("H",30,33,4);
    disc("G",30,32,3);
    dot(29,31,"W");
    return canvas;
  };
})();
return alarmclock_iso;
},
function(){
const digspot_iso = (() => {
  // 宝探しの印　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", V: "#154336",
    N: "#206248", U: "#4db349", L: "#adec55", T: "#ea9647",
    J: "#aa5128", j: "#482333"
  };
  const mound = { x: -4, y: 21, rows: [
    "............................K.........K.........................",
    "...........................KVK.......KVK........................",
    ".................KK.......KVVK......KVVK........................",
    "................KVVKK.....KVVKK.KKKKKVVK..KK....................",
    ".......K.......KVVVVVK...KVUVVVKVUUUVUVKKKVVK......K............",
    "......KVKK.....KVVKVUVKKKVVUVVUVLLLVVUVUVVVK......KVK...........",
    "......KVVVK...KVUVKVVUUVLVUULVVUUVLVULVVVVVNK....KVVK...........",
    ".......KVUVKKKVVUVKVVLUUUVULLVVLUUUVULVVVVUUNK...KVVK..KK.......",
    ".......KVVUUVLVULVLVVVLUUUULLVVVLUUULVVVVVVVNK..KVUVKKKVVK......",
    ".......KVVLUUUVULUULVVVLLUULLLVVVLLULVUUUUVUVVKKVVUVKVVVK.......",
    ".K....KLVVVLUUULVUUUVVVVUUUUUUVVVVULUUUVUUVVUUVOVULVVVVVKK......",
    "KVKK.KUULVVVLLULVUUUUUUUVUUUUUUUUUVUUVVUUUVVLUUUVULVVVVKKVK.....",
    "KVVVKKUUUVVVVULUUUUUUUUUUUUUUUUUUUUUUUUUNNVVVLUUULVVVVKKVVK.....",
    ".KVUVKUUUUUUUVUUVVUNUUUUUNNUUUUUUUUUUUNNNNUVVVLVULVUUUNKVVK..KK.",
    ".KVVUUVUUUUUUUUUUUNNVNNNNNVNNNUUUUNNNNNNVVUVVVVVVVUUVNVVUVKKKVVK",
    ".KVVLUUUNUUUUUNNNNVVVTTTTTTTTVNNNNNNVVVVVVUUUUUVVUVVNNVVUVKVVVK.",
    ".KVVVLUUUVNNNNNVVVVVTTTTTTTTTTTTTVVVVVOOOOOUUUUUVVUUVVVULVVVVVK.",
    ".KUVVVLLULVUUUNTTTTTTTTTTTTTTTTTOOOOOOOOOOOOONNNVVLUUUVULVVVVK..",
    ".KUVVVVULUUUVNVTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOVVVLUUULVVVVK...",
    ".KUUUUUVUUVVNNVTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOVVVLLULVUUK....",
    "..KUUUUUUNNNVVTTTTTTTTJJJJJJJOOOOOOOOOOOOOOOOOOOOVVVVULUUUVK....",
    "...KONNNNVVVOOOOOOOOJJJJJJJJJJJOOOOOOOOOOOOOOOOOOJUUUVUUVVVK....",
    "...KOOOOOOOOOOOOOOJJJJJJJJJJJJJJJOOOOOOOOOOOOOOOJJJJNNNVVKK.....",
    "...KOOOOOOOOOOOOOOJJJJJJJJJJJJJJJOOOOOOOOOOOOOOJJJJJJHHHHK......",
    "....KOOOOOOOOOOOOOJJJJJJJJJJJJJJJOOOOOOOOOOOOJJJJJJJHHHHK.......",
    "....KOOOOOOOOOOOOOJJJJJJJJJJJJJJJOOOOOOOOOOOJJJJJJJHHHHHK.......",
    ".....KOOOOOOTTTOOOJJJJJJJJJJJJJJJOOOOOOOOOJJJJJJHHHHHHHK........",
    ".....KJOOOOOTTTOOOOOJJJJJJJJJJJOOOOOOOOOJJJJJJJJHHHHHHHK........",
    "......KJOOOOOOOOOOOOOOJJJJJJJOOOOOOOOJJJJJJJJJJHHHHHHHHK........",
    ".......KJJOOOOOOOOOOOOOOOOOOOOOOOOJJJJJJJJJJJHHHHHHHHKK.........",
    "........KKJJJJOOOOOOOOOOOOOOOJJJJJJJJJJJJJHHHHHHHHHKK...........",
    "..........KJJJJJJJJJJOOOOJJJJJJJJJJHHHHHHHHHHHHHHHK.............",
    "...........KKHJJJJJJJJJJJJJJJJJJJJJJHHHHHHHHHHHHKK..............",
    ".............KKHHHJJJJJJJJJJJJJHHHHHHHHHHHHHHHKK................",
    "...............KKKHHHHHHHHHHHHHHHHHHHHHHHHHKKK..................",
    "..................KKKKKHHHHHHHHHHHHHHHKKKKK.....................",
    ".......................KKKKKKKKKKKKKKK.........................."
  ] };
  const mark = { x: 1, y: 11, rows: [
    "....KKK...............KKK...",
    "...KPEEK.............KPEEK..",
    "..KPPPEEK...........KPPPEEK.",
    ".KMRPPPEEK.........KPPPREEMK",
    ".KMRRPPPEEK.......KPPPRREEMK",
    ".KMMRRPPPEEK.....KPPPRREEMMK",
    "..KMMRRPPPEEK...KPPPRREEMMK.",
    "...KMMRRPPPEEK.KPPPRREEMMK..",
    "....KMMRPPPEEMKPPPRREEMMK...",
    ".....KMMRPPPEEPPPRREEMMK....",
    "......KMRRPPPPPPRREEMMK.....",
    "......KMMRRPPPPRREEMMK......",
    ".......KMMRMPPPREEMMK.......",
    "........KMMPPPREEMMK........",
    ".........KPPPRREEMEK........",
    "........KPPPRREEMMEEK.......",
    ".......KPPPRREEMMPPEEK......",
    "......KPPPRREEMMRPPPEEK.....",
    ".....KPPPRREEMMMRPPPEEMK....",
    "....KPPPRREEMMKMMRPPPEEK....",
    "...KPPPRREEMMK.KMRRPPPEEK...",
    "..KPPPRREEMMK..KMMRRPPPEEK..",
    ".KPPPRREEMMK....KMMRRPPPEEK.",
    "KMRPRREEMMK......KMMRRPREEMK",
    "KMRRREEMMK........KMMRRREEMK",
    "KMMEEEMMK..........KMMEEEMMK",
    ".KMMMMMK............KMMMMMK.",
    "..KMMMK..............KMMMK..",
    "...KKK................KKK..."
  ] };
  const box = { x: 11, y: 27, rows: [
    ".....................KKKK..........",
    "..................KKKOOOOK.........",
    "..............KKKKOYYOOOOKK........",
    "...........KKKMOOYYOOOOOOMMKKKK....",
    ".........KKMMOOYYOOOOOORRRRGGGGK...",
    ".......KKMOOYYYOOOOORRRRRGGGYYGKK..",
    ".....KKOOOYYOOOOORRRRRGGGGYYGGGMMK.",
    "...KKOOOYYOOOOORRRRRGGGYYYGGGGGEEMK",
    "..KMROYYOOOORRRRRRGGGYYGGGGRGGGGEMK",
    "..KMMOOOORRRRRRGGGGYYGGGRRREGGGGEMK",
    "..KMMOOOPPRRRGGGYYYGGGRRREEEEGGGEMK",
    "..KMMOOORRPGGGYYGGGGRREEEEEEGGGGEMK",
    "..KMMOOOMRRGYYGGGRRREEEEEEGGEGGGMMK",
    "..KMMOOOMMMGGGGRRREHGGGGHGEEEGGGMOK",
    "..KMMGGOMMMGGGRREEEHGKKGHEEEMMMOOOK",
    "..KMMOOGGMMGGGEEEEEHGKKGHEMMMOOOOOK",
    "..KJMOOOMGGGGGEEEEGHGKKGHMMOOOOOOHK",
    ".KjJJOOOMMMGGGEEGGEHGGGGHOOOOOOHHHK",
    "KjjJJJJJMMMGGGGGEEEHHHHHHOOOOHHHHjK",
    "KjjHJJJJJJMGGGEEEEMMMOOOOOOHHHHjjjK",
    "KjjHHHJJJJJGGGEEMMMOOOOOOHHHHjjjjjK",
    ".KjjHHHHJJJJJJMMMOOOOOOHHHHjjjjjjK.",
    "..KjjjHHHHJJJJJOOOOOOHHHHjjjjjjjK..",
    "...KjjjjHHHHJJJOOOOHHHHjjjjjjjjK...",
    "....KKKjjjHHHHJOOHHHHjjjjjjjKKK....",
    ".......KKKjjHHHHHHHjjjjjjKKK.......",
    "..........KKKKHHHKKKKKKKK..........",
    "..............KKK.................."
  ] };
  const spade = { x: 16, y: -2, rows: [
    ".................................K............",
    "................................KKK...........",
    "...............................KKEKK..........",
    "..............................KKREEKK.........",
    ".............................KKREREEKKK.......",
    "............................KKREEMREEKKK......",
    "...........................KKREEMMMREEEKK.....",
    "..........................KKREEMMKMMRREEKK....",
    ".........................KKMREEMKKKMMEREEKK...",
    ".........................KKMMREEKJKKMMMREEKK..",
    "..........................KKMREEMKJHKMMMREEKK.",
    "..........................KKMREEMKJJKKKREEMMKK",
    "..........................KKMMREEKKKKKREEMMKK.",
    "...........................KKMRREEEEKMREEMKK..",
    "...........................KKMMERRREEREEMMKK..",
    "..........................KHTKMMMEERREEMMKK...",
    ".........................KHTTTKMMMMMEEMMKK....",
    "........................KHTTTJJKKMMMMMMKK.....",
    ".......................KHTTTJJHHHKKKMMKK......",
    ".......................KTTTJJHHHKKKKKKK.......",
    "......................KHTTTJJHHK....KK........",
    ".....................KHTTTJJHHK...............",
    ".............KKK....KHTTTJJHHK................",
    "..........KKKKKKK..KHTTTJJHHHK................",
    ".........KKKKDDDKKKHTTTJJHHHK.................",
    "........KKDDDDDDDKKTTTJJHHHK..................",
    ".......KKDDSDDDDDDDKTTJJHHK...................",
    ".......KKDSCSSDDDDDBKJJHHK....................",
    "......KKDDCCCCSDDDBBBKHHK.....................",
    "......KKDSCWCCCSSBBABBKHK.....................",
    ".....KKDSCWCCCCCBBABBDDKKK....................",
    "....KKDDSCWCCCCBBABBDDDDDKK...................",
    "....KKDSCWCCCCCBBABBSDDDDDKK..................",
    "...KKDSCCWCCCCBBABBSSSDDDDDKK.................",
    "..KKDDSCWCCCCBBABBSSSSSSDDDKK.................",
    "..KKDSCWCCCCBBBBBSSSSSSSSDKK..................",
    ".KKDSSCWCCCCCBBBSSSSSSSSDDKK..................",
    ".KKDSCWCCCCCCCBSSSSSSSSDDKK...................",
    "KKDSSCWCCCCCCBSSSSSSSSDDDKK...................",
    "KKDSSWCCCCCCBSSSSSSSSDDDKK....................",
    "KKDSCCCCCCCBSSSSSSSSDDDKK.....................",
    "KKDDCCCCCCBCSSSSSSDDDKKK......................",
    ".KKDSCCCCBCSSSSSSDDDKKK.......................",
    ".KKDSSCCCCSSSSSSDDDKK.........................",
    ".KKDDSSSCSSSSSSDDKKK..........................",
    ".KKDDDSSSSSSSDDDKKK...........................",
    "..KKKDDDSSDDDDKKK.............................",
    "...KKKKDDDKKKKKK..............................",
    ".....KKKKKKKKK................................",
    ".......KKK...................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 14, 1, 1);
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
    const scoop=pulse(t,12,25,41,55),dig=pulse(t,3,12,14,24);
    paint(mound);
    if(scoop>0) stretch(box,28,46,1,scoop,-3,2);
    paint(mark,-Math.round(4*scoop),0);
    turn(spade,48,11,-.44*scoop*180/Math.PI,0,Math.round(5*dig-6*scoop),true);
    if(t>16&&t<32){
      const age=t-17,x=31+age,y=34-Math.round(.26*age*(14-age));
      disc("H",x,y,4);
      disc("O",x,y-1,3);
      disc("J",x+6,y+4,2);
    }
    if(t>26&&t<37) star(20,39,3,"W");
    return canvas;
  };
})();
return digspot_iso;
},
function(){
const rotatephoto_iso = (() => {
  // 写真を回転　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", d: "#64ceff", n: "#bcf4ff"
  };
  const landscape = { x: 5, y: 1, rows: [
    "...............................KK...",
    "..........................KKKKKbbKK.",
    "......................KKKKbbbbbbbdcK",
    "..................KKKKbbbbbbddddddcK",
    ".............KKKKKbbbbbbddddnnnndccK",
    ".........KKKKbbbbbbbddddnnnncccccccK",
    "....KKKKKbbbbbbdddddnnnnccccWWWWBccK",
    ".KKKbbbbbbbddddnnnnnccccWWWWWWWWBccK",
    "KbbbbbdddddnnnncccccWWWWWWWWWWWWBccK",
    "KbbaddnnnnnccccWWWWWWWWWWWWWddWWBccK",
    "KbbadncccccWWWWWWWWWWWWWddddddWWBccK",
    "KbbaccBWWWWWWWWWWWWWddddddddddWWBccK",
    "KbbaccBWWWWWWWWdddddddddddddddWWBccK",
    "KbbaccBWWWWdddddddddddddddddddWWBccK",
    "KbbaccBWWdddddddddddddddddddddWWBccK",
    "KbbaccBWWdddddddddddddddddddddWWBccK",
    "KbbaccBWWddddddWddddOOddddddnnWWBccK",
    "KbbaccBWWddWWWWWOGGGGGOdnnnnnnWWBccK",
    "KbbaccBWWWWWWWWGGGGGGGGOOnnnnnWWBccK",
    "KbbaccBWWWWdddOYYYYYYYGGGnnnnnWWBccK",
    "KbbaccBWWddnnOGYYYYYYYYGGOnnnnWWBccK",
    "KbbaccBWWnnnOYYYYYYYYYYGGOnnWnWWBccK",
    "KbbaccBWWnnnYYYYYYYYYYYGWWWWnnWWBccK",
    "KbbaccBWWnnOYYYYYYYYYWWWGOnnnnWWBccK",
    "KbbaccBWWnnOYYYVYYYYYYYGGOnnnnWWBccK",
    "KbbaccBWWnnOYYYUVYYYYYYGGLnVVnWWBccK",
    "KbbaccBWWnnOYYVUVVYYYYYGLNNVVnWWBccK",
    "KbbaccBWWnnOYYUUUVVYYYGGLNNNVVWWBccK",
    "KbbaccBWWnnnYVUUUVVVVGGLNNNNNVWWBccK",
    "KbbaccBWWnnnVUUUUVVVVGLLUNNNNNWWBccK",
    "KbbaccBWWnnVUUUUUVVVVLLNNNNNNNWWBccK",
    "KbbaccBWWnnUUUUUUUVVLLLUNNNNNNWWBccK",
    "KbbaccBWWnnUUUUUUULLLLUNNNNNNNWWBccK",
    "KbbaccBWWnVUUUULLLLLLNUNNNNNNNWWBccK",
    "KbbaccBWWVUUUUULLLLLLUNNNNNNNNWWBccK",
    "KbbaccBWWUUUUULLLLLLUNNNNNNNNNWWBccK",
    "KbbaccBWWUUUUULLLLLLNNNNNNNNNNWWBccK",
    "KbbaccBWWUUUULLLLLLUNNNNNNNNNNWWBccK",
    "KbbaccBWWUUUULLLLNNUNNNNNNNNNNWWBccK",
    "KbbaccBWWUUULLLVNNUNNNNNNNNNWWWWBccK",
    "KbbaccBWWUULLLLNNUNNNNNNWWWWWWWWBccK",
    "KbbaccBWWUULLVVNNNNNWWWWWWWWBBBBBccK",
    "KbbaccBWWUUVVVNWWWWWWWWWBBBBBBBBBccK",
    "KbbaccBWWULWWWWWWWWWBBBBBBBBcccccccK",
    "KbbaccBWWWWWWWWBBBBBBBBBcccccccccaaK",
    "KbbaccBWWWWBBBBBBBBBccccccccaaaaaKK.",
    "KbbaccBBBBBBBBBcccccccccaaaaKKKKK...",
    "KbbaccBBBBBcccccccccaaaaKKKK........",
    "KbbacccccccccccaaaaaKKKK............",
    "KbbacccccccaaaaKKKKK................",
    "KbbaccaaaaaKKKK.....................",
    ".KbaaaKKKKK.........................",
    "..KKKK.............................."
  ] };
  const arrow = { x: 29, y: 1, rows: [
    "..KKKKKKKKKKKK...............",
    ".KHHHHHHHHHHHHKK.............",
    "KHHGYYYWWWWYYHHHKK...........",
    "KHHOGGGGGGGGGYYHHHKK.........",
    "KHHOOGGGGGGGGGGYYOHHK........",
    "KHHOOOOOGGGGGGGGGYYOHK.......",
    "KHHHHHHHHOOOGGGGGGGYOK.......",
    "KHHHHHHHHHHOOOOGGGGYOHK......",
    ".KKKKKKHHHHHHOOOGGGGYOHK.....",
    ".......KKKKHHHHOOGGGGYOHK....",
    "...........KKHHHOOGGGYOHK....",
    ".............KHHOOOGGGYOHK...",
    ".............KHHHOOGGGGOHK.K.",
    "..............KHHHOGGGGOHKKHK",
    "...............KHHOOGGGOOHHHK",
    "...............KHHOOGGGGOHHOK",
    "...............KHHOOGGGGOOGOK",
    "................KHHOGGGGGGGOK",
    "................KHHOOGGGGGGHK",
    "...............KKHHOOGGGGGGHK",
    ".............KKHHHOOGGGGGGGHK",
    "............KHHOOGGGGGGGGGOK.",
    "...........KHHHHOOOGGGGGGGOK.",
    "............KHHHHHOOOGGGGGOK.",
    ".............KKHHHHHOOOOGGHK.",
    "...............KKHHHHHOOOOHK.",
    ".................KKHHHHHOOHK.",
    "...................KKHHHHHHK.",
    ".....................KKHHHHK.",
    ".......................KKHK..",
    ".........................K..."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 13, 1, 1);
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
    const angle=pulse(t,7,29,47,60),eased=angle*angle*(3-2*angle);
    turn(landscape,24,28,90*eased,0,0,true);
    paint(arrow,0,Math.round(3*Math.sin(Math.PI*angle)));
    if(t>=29&&t<=38) star(43,10,3,"W");
    return canvas;
  };
})();
return rotatephoto_iso;
}
]);
