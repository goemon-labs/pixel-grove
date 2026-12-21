window.pixelBatch("1101-iso",[
function(){
const goat_plain_iso = (() => {
  // ヤギ　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#9993ae",
    A: "#bbbdd7", C: "#ebeefa", W: "#fffefa", O: "#d58a4e",
    H: "#77422d", p: "#ffbfa5", T: "#f5b671", F: "#fff3cc",
    J: "#a95c31"
  };
  const flock = { x: -1, y: 14, rows: [
    "....KK...........................................",
    ".KKKSSKK....KKKKKKKKKKKKK........................",
    "KSWWSSSSKKKKCCWWWWWWWWWCCKKK.....K...............",
    "KSWWWWWSKKCWWWWWWWWWWWWWWWWCKKK.KWK....KKKK......",
    ".KSWWWWKCCWWWWWWWWWWWWCWWWWWWCCKWWWKKKKAAAAK.....",
    ".KSWWWKCCWWWWWWWWWWWWWWCWWWWWWWCWWWWAAAAAAAK.....",
    "..KWWKCCWWWWWWWWWWWWWWWWCWWWWAAWWWWWWAAAAAAK.....",
    "..KSKCCWWWWWWWWWWWWWWWWWCCWWWAAWWWWWWWAAAAAAK....",
    "...KKCCWWWWWWWWWWWWWWWWWCCWWAAWWWWWWWWWAAAAAK....",
    "...KCCWWWWWWWWWWWWWWWWWCCCAWAAWWWWWWWWWWAAAAK....",
    "...KCCWWWWWWWWWWWWWWWWWCCCAWAWWWWWWWWWWWAAAAK....",
    "...KCCWWWWWWWWWWCWWWWWCCCCAAAWWWWWWWWWWWAAAAK....",
    "...KCCWWWWWWWWWWCCWWWCCCCAAAWWWWWWWWWWWWAAAAK....",
    "...KCCCWWWWWWWWWCCWWCCCCAAAAWWWWWWWWWWWWWAAAAK...",
    "...KACWWWWWWWWWWCCACCCCCAAAWWWWWWWWWWWWWWAAAAK...",
    "....KCWWWWWWWWWWCCAACCAAAAAWWWWWWWWWWWWWWAAAAK...",
    "....KAWWWWWWWWWCCAAACAAAAAWWWWWWWWWWWWWWWAAAAK...",
    ".....KWWWWWWWWWCCCSACCAAWAWWWWWWWWWWWWWWWAAAAK...",
    ".....KWWWWWWCCCCCCSACCCWWWWWWWWWWWWWWWWWWAAAAK...",
    "......CWWCCCCCCCCCSACCCCCSWWWWWWWWWWWWWWWAAAAAK..",
    "......CCWWCCCCCCCCSACCCCWWSWWWWWWWWWWWWWWAAAAAKK.",
    "......KCCWCCCCCCCSAACCCCCWCWWWWWWWWWWWWWWWAAAAKK.",
    "......KACWCCCCCCCSAACCCCCWCWCCCCWWWWWWWWWWAAAAKK.",
    "......KBAWCCCCCCCAAACCCCCCCWCCCCCCKWWWWWWWAAAAKK.",
    "......KBWCWCCCCCAAAAACCCCCCWCCCCCCBKWWWWWWAAAAKK.",
    "......KBWCWCCCCCAAAAACCCCCCCWCCCCCBKWWWWWAAAAAAK.",
    "......KBWCCCCCCKSAAAAACCCKBCWCCCCCBKWWWWAAAAAAAK.",
    "......KBWACCCCCKBSAAAAAACKBCWCCCCCCKSWWAAAAAAAAK.",
    "......KBWAAACCAKKKBSAAAAAKBSWCCCCCCKWSAAAAAAAAK..",
    "......KBDDDDDDDKKBKKKAAAAKBSWCCCCACKWASAAAAAAKK..",
    "......KBBBBBBDDDKBDDDKKAAKBCSWCCCAKKAAAAAAAAKSK..",
    "......KBDDDDDDDDKBDDDDDKKKBWSCWCCAKKAAAAAAAKSSK..",
    "......KBDDDDDKDDDKDDDDDKDKBWWCCCCAKAAAAAAKKSSSK..",
    "......KBDDDDDKDDDKKKKKKKKKBWWAACCAKAAAAAKSSSSSK..",
    ".......KDDDDDKDDK........KBWAAAACAKAAAAKDDDDDDK..",
    "........KKKKKKKK.........KBWAAAAAAKKKAKBBBBBDDDK.",
    ".........................KBWAAAAAAK..KBDDDDDDDDK.",
    ".........................KBWAAAAAAK..KBDDDDDKDDDK",
    ".........................KBDDDDDDDK..KBDDDDDKDDDK",
    ".........................KBBBBBBDDDK..KDDDDDKDDK.",
    ".........................KBDDDDDDDDK...KKKKKKKK..",
    ".........................KBDDDDDKDDDK............",
    ".........................KBDDDDDKDDDK............",
    "..........................KDDDDDKDDK.............",
    "...........................KKKKKKKK.............."
  ] };
  const beard = { x: 39, y: 32, rows: [
    ".KKKKKKKKKKKKKKK.",
    "KSSSSSSSSSSSSSSSK",
    "KSSSSSSSSSSSSSSSK",
    "KSSSSSSSSCCCCCCSK",
    "KSCCCCCCCCCCCCCSK",
    "KSCWWWWCCCCCCCCSK",
    ".KCWWWWWWWWWCCCSK",
    ".KSWWWWWWWWWCCSSK",
    ".KSCWWWWWWWCCCSSK",
    ".KSCWWWWWWWCCCSSK",
    ".KSCWWWWWWCCCCSSK",
    ".KSSCWWWCWSCCSSK.",
    ".KSSCWWWCCSCSSSK.",
    "..KSCCWCCSSSSSK..",
    "..KSSCWCCSKSSSK..",
    "..KSSCCCSSKKSK...",
    "...KSSCCSK..K....",
    "....KSCSK........",
    "....KSSSK........",
    ".....KSK.........",
    "......K.........."
  ] };
  const head = { x: 14, y: -1, rows: [
    ".........................KKK.....................",
    ".........KKKKKKK......KKKHHHKKK..................",
    "........KHHHHHHHKK...KHHHHHHHHHKK................",
    "......KKHHHJJTTTHHKK..KHHHHHHHHHHK...............",
    ".....KHHHJTTTTTHTTJHKK.KOOOHHHHHHHK..............",
    "....KHHJJJJJTTHTTTTTJHK.KHOOOOOHHHHK.............",
    ".....KKHHJJJJHTTTTTTHJHK.KHHOOOOHHHHK............",
    ".......KKKHHJJJJTTTHTTHHK.KHHHOOOJJHK............",
    "..........KKHHJJJTHTTTJHK..KHHJJJOOHHK...........",
    "............KHHJJHTTTTTHHK.KHHHHOOOOHHK..........",
    "............KHHJHJTTTTTJHK..KHHHHOOHHHK..........",
    ".............KHHJJTTTTTHHHKKKKHHHHHOHHK..........",
    "..............KHJJJTTHWWWWWWWWWCCOOOOHK..........",
    "..............KHHJJHWWWWWWWWWWWWWCCOOHK..........",
    "..............KHHHWWWWWWWWWWWWWWWWWCCHK.KKKK.....",
    "......KKKK.....KHWWWWWWWWWWWWWWWWWWWCCKKAWWWKKK..",
    "...KKKAAAAKKKK.KWWWWWWWWWWWWWWWWWWWWWWCWWWWWWWWK.",
    ".KKAAAWWWWAAAAKWWWWWWWWWWWWWWWWWAWWWWWWCWWWWWWK..",
    "KAWWWWWWWWWWWWAAWWWWWWWWWAAWWWAAWWWWWWWWAWWpAAK..",
    ".KAAWWWWWWWWWWWWAWWWWWWWAWWAAAWWWWWWWWWWCppAAK...",
    ".KAAAAppppppWWWWWAWWWWAAWWWWWWWWWWWWWWWWWAAAAK...",
    "..KAAAApppppppWWWWAAWAWWWWWWWWWWWWWWWWWWWAAAK....",
    "...KAAAAppppppppWWWAAWWWWWWWWWWWWWWWWWWWWASK.....",
    "...KAAAAAAppppppppWWAWWWWWWWWWWWWWWWWWWWWCSK.....",
    "....KAAAAAAppppppAAAWWWWWWWWWWWWWWWWWWWWWWCK.....",
    ".....KAASSAAApppAAAAWWWWWWWWWWWWWWWWWWWWWWCK.....",
    "......KKAASSSAAAAAAWWWWWWWWWWWWWWWWWWWWWWWCK.....",
    "........KKAAASSSSSAWWWWWWWWWWWWWWWWWWWWWWWCK.....",
    "..........KKCCAAAAWWWWWWWWWWWWWWWFFFFFFFFFCK.....",
    "...........KCCCCCCWWWWWWWWWWWWWFFFFFFFFFHHHHKK...",
    "...........KCCCCCCWWWWWWWWWWWFFFFFFFFFFFHHHHHFK..",
    "............KCCCCCWWWWWWWWWWFFFFFFFFFFFFFHHHFFFK.",
    "............KCCCCCCWppppppWWFFFFFFFFFFFFFFHFFFFK.",
    ".............KCCCCCWppppppWFFFFFFFFFFFFFFFHFFFFFK",
    ".............KACCCCCWWWWWWWFFFFFFFFFFFFFFFHFFFFFK",
    "..............KACCCCCCWWWWWFFFFFFFFFFFFFFFHFFFFFK",
    "...............KACCCCCCCWWWAFFFFFFFFFHFFFHHHHFFAK",
    "................KACCCCCCCCCCFFFFFFFFFFHHHFFFFFFK.",
    ".................KSCCCCCCCCCAFFFFFFFFFFFFFFFFFAK.",
    "..................KKSCCCCCCCCAAFFFFFFFFFFFFFAAK..",
    "....................KKSSCCCCCCAAAFFFFFFFFFAAAK...",
    "......................KKKKKKCCCAAAAAAAAAAAAAK....",
    "............................KKKKKAAAAAAAAAKK.....",
    ".................................KKKKKKKKK......."
  ] };
  const eye = { x: 38, y: 22, rows: [
    "D......",
    "...KKK.",
    "..KKWWK",
    "..KKWWK",
    "..KKKKK",
    "..KJJJK",
    "...KKK."
  ] };
  const happy = { x: 39, y: 25, rows: [
    "DD...DD",
    "DDDDDDD",
    ".DDDDD."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 13, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const nod=pulse(t,6,16,20,33);
    const y=-Math.round(2.5*nod);
    paint(flock);
    bend(beard,(j,row)=>5+(row-36)*Math.sin(t*Math.PI/13)*.18,y);
    paint(head,0,y);
    paint(nod>.78||t===43?happy:eye,0,y);
    return canvas;
  };
})();
return goat_plain_iso;
},
function(){
const donkey_iso = (() => {
  // ロバ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#302636", B: "#554958", S: "#837987",
    A: "#a99da2", C: "#e0d3c7", W: "#fff4de", H: "#77422d",
    p: "#fa9b86"
  };
  const tail = { x: -2, y: 26, rows: [
    ".........KKKKKKK..",
    "........KBBBBBBBK.",
    ".......KBBBBBBBBBK",
    "......KBBBBBBBBBDK",
    ".....KBBBDDDDDDDDK",
    "....KBBBDDKKKKKKK.",
    "...KBBBDDK........",
    "...KBBBDK.........",
    "...KBBBK..........",
    "...KBBBK..........",
    "...KBBBK..........",
    "...KBDBK..........",
    "...KDDDK..........",
    "...KDDDK..........",
    "..KDDBDDK.........",
    ".KDDBDDDK.........",
    ".KDDBDDDDK........",
    "KDDBDDDDDK........",
    "KDDBDDDDDK........",
    "KDDBDDDDK.........",
    "KDDBDDDDK.........",
    ".KDDDDDK..........",
    ".KDDDDK...........",
    "..KDKK............",
    "...K.............."
  ] };
  const body = { x: 7, y: 13, rows: [
    ".......................KKK...............",
    "......................KDDBKKK............",
    "......................KDDDDDBK...........",
    "...................KK.KDDDDDDDK..........",
    "..................KDDKBDDDDDDDK..........",
    "..................KDDDDDDDDDDDBK.........",
    "..................KDDDDDDDDDDSSBK........",
    "..................KBDDDDDDSSSSSBK........",
    "........KKKKKKKKKKDBDDDDSSSSSSSSBK.......",
    "......KKAAAAAAAAADDDDDDSSSSSSSSSBBK......",
    "....KKAAAAAAAAAAAADDDDSSSSSSSSSSBBK......",
    "...KAAAAACCCCCCCAAAADSSSSSSASSSSBBBK.....",
    "..KAAACCCAAAAAAAAAAAAASSSAAASSSSSBBK.....",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBK....",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBK....",
    "KAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBBBK....",
    "KAAAAAAAAAAAAASAAAAAAAAAAAASSSSSSSBBK....",
    "KAAAAAAAAAAAAASAAAAAAAAAAAASSSSSSSBBBK...",
    "KAAAAAAAAAAAAASAAAAAAAAAAAASSSSSSSBBBK...",
    "KAAAAAAAAAAAAASBAAAAAAAAAAASSSSSSSBBBK...",
    "KAAAAAAAAAAAAASBAAAAAAAAAASSSSSSSSSBBKK..",
    "KAAAAAAAAAAAAASBAAAAAAAASSSSSSSSSSSBBBK..",
    "KAAAAAAAAAAAASSSAABAAASSSSSSSSSSSSSBBBK..",
    "KAAAAAAAAAAAASBSAABABBBSSSSSSSSSSSSBBBK..",
    "KSAAAAAAAAAASSSCCCCASBBBSSSSSSSSSSSSBBK..",
    "KSAAAAAAAASSSBSCCCCSASSBBSSSSSSSSSSSBBBK.",
    ".KSAAAAAASSSBBSCCCCSASSSBBSSSSSSSSSBBBBK.",
    ".KSSSSSSSSSBBSCCCCCSASSSSSSSBSSSSSSBBBBK.",
    ".KSSBSSSSBBBBSCCCCCSASSSSSSSBSSSSSBBBBKK.",
    ".KSSSSBBBBBCSCCCCCCSASSSSSSBSSSSSBBBBBKK.",
    ".KAAAAAAKKBSBCCCCCCSASSSSSSBSSSSBBBBBKDK.",
    ".KAAAAAAKKSKBBBCCCCSSASSSSSBSSSSBBBBKBDK.",
    ".KCCCCAAK.KDKKDBBBCCSASSSSBSSSSBBBBBKBDK.",
    "KBCCCCAABKKDDDKKKDDDSSASSSBBSSBBBBBKSBDK.",
    "KBCCCCAABKKDDDDDDKKKSSSSSSBBBBBBBBKSSBDK.",
    "KBDDDDDDDKKDDDDDDDDKSSSSSBBBBBBBBBKSSBDK.",
    "KBDDDDDDDDKDDDDDDDKKAASAAAKBBBBBBKDDDDDK.",
    ".KBBBBBBDDKKKKKKKK.KAAAAAAKKKKKKKDDDDDDK.",
    "KDDDDDDDDDDK.......KCCCCAAK....KDDDDDDDK.",
    "KDDDDDDDDDK.......KBCCCCAABK...KDDDDDDDDK",
    ".KKKKDDDDK........KBCCCCAABK...KDDDDDDDDK",
    ".....KKKK.........KBDDDDDDDK...KDDDDDDDK.",
    "..................KBDDDDDDDDK...KKKKKKK..",
    "...................KBBBBBBDDK............",
    "..................KDDDDDDDDDDK...........",
    "..................KDDDDDDDDDK............",
    "...................KKKKDDDDK.............",
    ".......................KKKK.............."
  ] };
  const farEar = { x: 38, y: -1, rows: [
    "............K...",
    "..........KKBK..",
    "........KKBBSBK.",
    ".......KBBBSSBK.",
    "......KBBBSSSBBK",
    "......KBBSSSpSBK",
    ".....KBBSSSppSBK",
    ".....KBBSSppSSBK",
    "....KBBSSpppSSBK",
    "....KBBSppppSBK.",
    "...KBBSSpppSSBK.",
    "...KBBSppppSBBK.",
    "..KBBSSpppSSBBK.",
    "..KBBSppppSBBK..",
    ".KBBSSpppSSBBK..",
    ".KBBSpppSSBBK...",
    ".KBBSppSSSBBK...",
    ".KBBSppSSBBK....",
    "KBBBBpSSBBK.....",
    "KBBBBSSBBBK.....",
    ".KBBBSBBBK......",
    "..KBBBBBK.......",
    "...KBBKK........",
    "....KK.........."
  ] };
  const nearEar = { x: 19, y: -1, rows: [
    "....KK................",
    "..KKBBKK..............",
    ".KBBBBBBKK............",
    "KBBAAAAABBK...........",
    "KBBAAAAAABBK..........",
    "KBBAAAAAAAABK.........",
    ".KBBAApAAAAABK........",
    ".KBBASSppSSAABK.......",
    ".KBBAASppppSAABK......",
    ".KBBBASSppppSABBK.....",
    "..KBBBASSppppSABK.....",
    "...KBBBASSppppSABK....",
    "...KBBBBASpppppSBK....",
    "....KBBBBSSppppSABK...",
    ".....KBBBBSSppppSBK...",
    "......KBBBASppppSABK..",
    "......KBBBBASppppSBK..",
    ".......KBBBBSSpppSBBK.",
    "........KBBBBSSpppSBK.",
    ".........KBBBBAASpSBBK",
    "..........KBBBBABBBBBK",
    "...........KBBBBBBBBK.",
    "............KBBBBBBK..",
    ".............KBBBKK...",
    "..............KBK.....",
    "...............K......"
  ] };
  const head = { x: 25, y: 11, rows: [
    ".................K.................",
    "...........K....KDK................",
    "..........KDKK.KDDDK...............",
    "..........KDDDKDDDDDK..............",
    "....KKK.KKDDDBDDDDDDDKK............",
    "...KDDDKAADDDBBBDDDDDDDKK..........",
    "...KDDDBBBBBBDDDBBBBBDDDDK.........",
    "...KDDDDDDDDDDDDDDDDDBBDDK.........",
    "..KDDDDDDDDDDDDDDDDDDDDBDDK........",
    "..KDDDBBDDDDDDADDDDDDDDDDDAK.......",
    "..KACCBSSSDDAAAAADDDDCDDDDDSK......",
    "..KACBSSAAAAABBAAAADDDCCCDDAK......",
    ".KAACBSSAABBBAABBAAACDCCCCAASK.....",
    ".KAABSSSSAAAAAAAAAAACCCCCCCASK.....",
    "KAAASSSSSAAAAKKKAAAAACCCCCCASBK....",
    "KAASSSSSSAAAKKWWKAAAACCCCCCCSBK....",
    "KAASSSSSSSAAKKWWKAAAAACCCCCCSBK....",
    "KASSSSSSSSAAKKKKKAAACCWWWWWCBBK....",
    "KAASSSSSSSAAKHHHKCWWWWWWWWWWWWWKK..",
    "KAASSSSSSSSAAKKKWWWWWWWWWWWWWWWWWK.",
    "KAABSSSSSSSAAACWWWWWWWWDDDWWWWDDDWK",
    ".KABSSSSSSSSSACWWWWWWWWDDDWWWWDDDWK",
    ".KABBSSpppppSCCWWWWWWWWDDDWWWWDDDWK",
    "..KBBBSpppppSCCWWWWWWWWWWWWWWWWWWWK",
    "..KBBBSSSSSSSCCWWWWWWWWWWWWWWWWWWWK",
    "...KBBBSSSSSSCCCWWWWWWWWWWWWWWWWWCK",
    "....KSBSSSSSSCCCCCWWWWDWWWWWWWWDCCK",
    ".....KSBSSSSSBCCCCCCCCWDDWWCCDDCCBK",
    "......KSBBBSSBCCCCCCCCCCCDDDDCCCCBK",
    ".......KBBBBBBBBCCCCCCCCCCCCCCCBBK.",
    "........KKKBBBBBBCCCCCCCCCCCCCBBK..",
    "...........KKKKBBBBBCCCCCCCBBBBK...",
    "...............KKKBBBBBBBBBBBKK....",
    "..................KKKKKKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 10, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const a=pulse(t,3,8,10,16),b=pulse(t,16,22,23,29);
    const swing=Math.sin(t*Math.PI/28);
    bend(tail,(j,y)=>Math.max(y-32,0)*swing*.17);
    paint(body);
    bend(farEar,(j,y)=>b*(17-y)*.3,Math.round(2*b));
    bend(nearEar,(j,y)=>-a*(17-y)*.36,Math.round(3*a));
    paint(head);
    return canvas;
  };
})();
return donkey_iso;
},
function(){
const camel_iso = (() => {
  // ラクダ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", W: "#fffef8", P: "#ff956e",
    O: "#d78240", H: "#733b29", T: "#efa958", F: "#ffebba",
    I: "#ffda92", J: "#aa562f"
  };
  const feet = { x: 13, y: 30, rows: [
    "...KKK..................KKK.....",
    "..KJJJK................KJJJK....",
    ".KHJJJHK..............KHJJJHK...",
    ".KHJJJHK..............KHJJJHK...",
    ".KHJJJHK..............KHJJJHK...",
    ".KJJJJHK..............KHJJJHK...",
    "KHJJJJHK..............KHJJJHK...",
    "KHJJJHHK..............KHJJJHK...",
    "KHJJJHK...............KJJJJHK...",
    "KHJJJHK..............KHJJJJHK...",
    "KHJJJHK..............KHJJJHHK...",
    "KHJJJJK..............KHJJJHK....",
    "KHJJJJHK.............KHJJJHK....",
    "KHHJJJHK.............KHJJJHK....",
    ".KHJJJHK.............KHJJJHK....",
    ".KHJJJHK.............KHJJJHK....",
    ".KHJJJHK.............KHJJJHK....",
    ".KHHHHHHK............KHJJJJK....",
    "KHHHHHHHHK...........KHJJJJHK...",
    "KHHHHHHHHHK..........KHHJJJHK...",
    ".KHHHHHHHHK...........KHJJJHK...",
    "..KHHHHHHK............KHJJJHK...",
    "...KKKKKK.............KHJJJHK...",
    "......................KHHHHHHK..",
    ".....................KHHHHHHHHK.",
    ".....................KHHHHHHHHHK",
    "......................KHHHHHHHHK",
    ".......................KHHHHHHK.",
    "........................KKKKKK.."
  ] };
  const caravan = { x: -1, y: 9, rows: [
    "..................KKKKKKK...................",
    "................KKJIIIITJKK.................",
    "...............KIIIIIIIITTTK................",
    "..............KIIIIIIIIIITTTK...............",
    ".............KIIIIIIIIIIITTTTK..............",
    "............KIIIIIIIIIIIIITTTOK.............",
    "...........KIIIIIIIIIIIIIITTTTOK............",
    "...........KIIIIIIIIIIIIITTTTTOK............",
    "...........KIIIIIIIIIIIIITTTTTOK............",
    "..........KTIIIIIIIIITIIITTTTTOOK...........",
    "..........KTIIIITIIIITTTTTTTTOOOK...........",
    "..........KTIIITIIIITTTTTTTTTOOOK...........",
    "..........KTIITTIIIITTTTTTTTTOOOKK..........",
    ".........KIIIIIITIIITTTTTTTTOOOJJTK.........",
    "........KIIIIIIIITIITTTTTTTTTTOJTTJK........",
    ".......KIIIIIIIIITTITTTTTTTTTTTTTTTJK.......",
    "......KIIIIIIIIIITTOTTTTTTTTTTTTTTTJJKK.....",
    "......KIIIIIIIIIITTTTTTTTTTTTTTTTTTTJJJK....",
    "......KIIIIIIIIIITTTTTTTTTTTTTTTTTTTOOJJK...",
    ".....KTIIIIIIIIITTTTJTTTTTTTTTTTTTTTOOOJK...",
    ".....KTIIIIIIIIITTTOJTTTOTTTTTTTTTTTTOOJJK..",
    "....KHTIIIIIIIITTTTOJTTTTOTTTTTTTTTTTOOJJK..",
    "....KHTTITTTIITTTTOOJTTTTOTTTTTTTTTTTTOJJK..",
    "....KHTTITTTTTTTTTOOJTTTTTOOTTTTTTTTTTOJJK..",
    "...KHJHTITTTTTTTTTOJTTTTTTTOOOTTTTTTTOOJJJK.",
    "...KHJHTTITTTTTTTOOJTTTTTTTTTOOOOTTTOOOJJJK.",
    "...KHJHTTITTTTTTOOOJTTTTTTTTTTOOOOOOOOOJJJK.",
    "...KHJHTTITTTTTTOJOIIIIIIITTTTTTOOOOOOOJJJK.",
    "..KHDHHJTITTTTTTJOIIIIIIIITTTTTTTOOOOOOJJJJK",
    "..KDDDHKTITTTTTJOIIIIIIIIITTTTTTTOOOOOOJJJJK",
    "..KDDDKKTTTTTTTOOOIIIIIIIITTTTTTTOOOOOOJJJK.",
    ".KDDDDDKTTTTTTOJJJOOIIIIIITTTTTTTOOOIOOJJJK.",
    "KDDDDDDKTTTTTOKJJJJJJJIIIITTTTTTTOOOOOOJJK..",
    ".KDDDDDKTOOTTK.KKJJJJJJJIITTTTTTOOOOOOJJK...",
    ".KDDDDDKTTTOOK...KKKJJJJJJTTTTTTOOOOOJJK....",
    ".KDDDDKKTTTTJK......KKKKJJJTTTTTOOOJJJJK....",
    ".KDDDDKKJTTTJJK.........KKKTTTTTOOJJJJK.....",
    "KDDDDDKKJTTTTJK...........KTTTTOOKKKKK......",
    "KDDDDK.KJTTTTJK...........KTTOOTJK..........",
    "KDDKK..KJTTTTJJK..........KTOOTJK...........",
    ".KK....KJTTTTJJK..........KTTTOOK...........",
    ".......KJJJJHJJK..........KTTTTJK...........",
    "......KHJJJJJJHHK.........KJTTTJJK..........",
    "......KHJJJJJJJHHK........KJTTTTJK..........",
    "......KHHJJJJHJHHHK.......KJTTTTJK..........",
    ".......KHHHJJHHHHHK.......KJTTTTJJK.........",
    "........KHHHHHHHHHK.......KJTTTTJJK.........",
    ".........KKKHHHHKK........KJJJJHJJK.........",
    "............KKKK.........KHJJJJJJHHK........",
    ".........................KHJJJJJJJHHK.......",
    ".........................KHHJJJJHJHHHK......",
    "..........................KHHHJJHHHHHK......",
    "...........................KHHHHHHHHHK......",
    "............................KKKHHHHKK.......",
    "...............................KKKK........."
  ] };
  const neck = { x: 34, y: 10, rows: [
    ".......K.........",
    "......KJK........",
    "....KKJJJK.......",
    "...KJJJJJJKK.....",
    "..KJJJJJJJJJK....",
    "..KJJJJJJJJJJK...",
    "..KJOTOOOOOOOJK..",
    "..KJOTOTOOOOOJK..",
    "..KJOOTTTTOOOJK..",
    "..KOOTTTTTTOOJK..",
    "..KOOTTTIIIIIIJK.",
    "..KOOTTTIIIIIIJK.",
    "..KOOTTTIIIIIIJK.",
    "...KJTTTIIIIIIJK.",
    "...KOJTTTIIIIIJK.",
    "...KOJTTTIIIIIJK.",
    "...KOTJTTIIIIIJJK",
    "...KOTJTTIIIIIJJK",
    "...KTJTTTIIIIIJJK",
    "..KTTTTTIIIIIIJJK",
    ".KTTTTTTIIIIIIJJK",
    "KTTTTTTTIIIIIJJK.",
    "TTTTTTTTIIIIIJJK.",
    "TTTTTTTIIIIIOJJK.",
    "TTTTTTTIIIIIJJK..",
    "TTTTTTIIIIIOJJK..",
    "TTTTTIIIIIIJJK...",
    "TTTIIIIIIIOJJK...",
    "TTIIIIIIIOJJK....",
    "TIIIIIIOJJJK.....",
    "IIIIIIOJJJK......",
    "TOOOOJJJKK.......",
    "OOJJJJJK.........",
    "JJJJJJK..........",
    "JJKKKK...........",
    "KK..............."
  ] };
  const head = { x: 25, y: 0, rows: [
    "....KKK........KKKKKKK.............",
    ".KKKOOOK.....KKIIIIIITKK...........",
    "KOOTTOOOKK.KKIIIIIIIIITTKK.........",
    "KOOJJTTTOOKIIIIIIIITTIITTTK........",
    ".KTTTJJJTTOIITIIIIITIIITTTTK.......",
    ".KTTTTTTJTTOTIIIIIIIIIIITTTK.......",
    ".KOTTTTTJTTTTIIIIIIIIIIIITTOK......",
    "..KKOTTTTJTTIIITTIIITTTTTTTTK......",
    "....KKKTTTJJJJJTTTITTTTTTTTTOK.....",
    ".......KTTTTTTTTTTTTTTTTTTTOOK.....",
    ".......KTTTTTTTTTTTTTIIIIIIIOK.....",
    ".......KTTTTTTTTTTTIIFFFFFFFFFKK...",
    ".......KTTTTTTTTTIIIFFFFFFFFFFFIK..",
    ".......KTTTTTTTTTIIFFFFFFFFFFHHHK..",
    ".......KTTTTTTTTIIFFFFFFHFFFHHHFFK.",
    ".......KTTTTTTTIIIFFFFFHFFFHHHFFFIK",
    ".......KTPPPPPTIIFFFFFFFFFFFFFFFFFK",
    ".......KTPPPPPTIIIFFFFFFFFFFFFFFFIK",
    ".......KTTTTTTTIIIFFFFFFFFFFFFFFFIK",
    ".......KOOTTTTTIIIIFFHFFFFFFFFHHHIK",
    "........KOOOTTTJIIIIFFHHFFFFFHFIIJK",
    ".........KKOOOTTJIIIIFFFHHHHHFIIJK.",
    "...........KOOOOJIIIIIIIIIIIIIIIJK.",
    "............KKOOOJJIIIIIIIIIIIJJK..",
    "..............KKKKKJJIIIIIIIJJKK...",
    "...................KKJJJJJJJKK.....",
    ".....................KKKKKKK......."
  ] };
  const look = { x: 36, y: 10, rows: [
    "D..KKK.",
    ".DKKWWK",
    "..KKWWK",
    "..KKKKK",
    "..KHHHK",
    "...KKK."
  ] };
  const lash = { x: 36, y: 12, rows: [
    "K....KK",
    "KKKKKKK",
    ".KKKKK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 8, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const reach=pulse(t,9,23,32,49);
    const dx=Math.round(3*reach),dy=Math.round(2*reach);
    paint(feet);
    paint(caravan);
    bend(neck,(j,y)=>reach*Math.max(0,34-y)*.18);
    paint(head,dx,dy);
    paint(t===6||(t>=28&&t<31)?lash:look,dx,dy);
    return canvas;
  };
})();
return camel_iso;
},
function(){
const gorilla_iso = (() => {
  // ゴリラ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1c1423", D: "#312435", B: "#4c3a48", S: "#806470",
    A: "#ac8990", C: "#dfbfbc", W: "#fffefd", O: "#ca7026"
  };
  const legs = { x: -1, y: 17, rows: [
    "..........................................KKKKKKK...............",
    ".........................................KDDBDDDDK..............",
    ".......................................KKBBBBBBBDDKK............",
    "...........KKKKK......................KKBBBBBBBBBDDKK...........",
    "........KKKSSSSSKKK...................KBBBBBBBBBBBDDK...........",
    "......KKSSSSSSSSSSBKK................KBBBBBBBBBBBBBDDK..........",
    ".....KSSSSSSSSSSSSSBBK...............KBBBBBBBBBBBBBDDK..........",
    "....KSSSSSSSSSSSSSSSBBK.............KKBBBBBBBBBBBBBBDDK.........",
    "...KSSSSSSSSSSSSSSSSBBDK............KBBBBBBBBBBBBBBBDDK.........",
    "..KSSSSSSSSSSSSSSSSSSBBDK...........KBBBBBBBBBBBBBBBDDKK........",
    "..KSSSSSSSSSSSSSSSSSSBBDK...........KKBBBBBBBBBBBBBBBDDK........",
    ".KSSSSSSSSSSSSSSSSSSSBBBDK..........KKBBBBBBBBBBBBBBBDDK........",
    ".KSSSSSSSSDDDDDSSSSSSBBBDK..........KKBBBBBBBBBBBBBBBDDKK.......",
    "KSSSSSSSSBBBBBDDSSSSBBBBDDK..........KKBBBBBBBBBBBBBBBDKK.......",
    "KSSSSSSSBBBBBBBDDSSSBBBDDDK..........KKBBBBBBBBBBBBBBBDDK.......",
    "KSSSSSSBBBBBBBBBDDSBBBBDDDK..........KKBBBBBBBBBBBBBBBDDK.......",
    "KSSSSSSBBBBBBBBBDDSBBBBDDDK...........KBBBBBBBBBBBBBBBDDKK......",
    "KSSSSSBBBBBBBBBBDDDBBBDDDDK...........KKBBBBBBBBBBBBBBBDDK......",
    "KSSSSSBBBBBBBBBBDDDBBBDDDDK...........KKBBBBBBBBBBBBBBBDDK......",
    "KBSSSDBBBBBBBBBBDDDBBDDDDDK...........KKBBBBBBBBBBBBBBDBDDK.....",
    "KBBSSBBBBBBBBBBBDDDBDDDDDDK............KKBBBBBBBBBBBBBBDDDK.....",
    "KDBBSBBBBBBBBBBDDDBDDDDDDDKKKKKK.......KKBBBBBBBBBBBBBBBDDKK....",
    ".KBBBBBBBBBBBBBDDDDDDSSSSSSSSSBBKK.....KKBBBBBBBBBBBBBBBDDDK....",
    ".KDBBBBBBBBBBBBDDDDSSSSSSSSSSSSBBBK.....KKBBBBBBBBBBBBBBDDDK....",
    "..KDBBBBBBBBBBDDDDSSSSSSSSSSSSSBBBDK....KKBBBBBBBBBBBBBDDDDDK...",
    "..KDBBBBBBBBBBBDDBSSSSSSSSSSSSBBBBDDK....KKBBBBBBBBBBBBDDDDDK...",
    "..KDBDDDDBBBBBDDDBSSSSSSSSSSBBBBBBDDK....KKBBDBBBBBBBBBDDDDDKK..",
    "..KDDDBBBBBBBBBBBBBBSSSSSBBBBBBBBDDDK....KKBBBBBBBBBBBBBBBBDKK..",
    "...KBBBBBBSSBBSBBSBBBBBBBBBBBBBDDDDK......KKBBBBBBBBBBBBBBBBBK..",
    "...KDBBBBBSSDSSDSSBDBBBBBBBBDDDDDDK.......KKBDSSDBBBBBBBBSBBBBK.",
    "...KDDBBBBBBDBBDBBBBBDDDDDDDDDDDKK........KBBSSSSDDSSDBDBBSBBBBK",
    "....KDDDBBBBBBBBBBBBBBBKKKKKKKKK..........KDDSSSSSSSSSDSBBBSBBBK",
    ".....KKDDDBBBBBBBBBBBBDK..................KDDSBBBDSSSSDSBBBBBBBK",
    ".......KDDDDDDDDBBBBBDDK..................KDDBBBBDSBBBDSBBBBBBBK",
    "........KDDDDDDDDDDDDDK....................KDBBBBDBBBBDBBBBBBBK.",
    ".........KDDDDDDDKKKKK......................KBBBBBBBBBBBBBBBBK..",
    "..........KKDDDKK...........................KDBBBDBBBBBBBBBBDK..",
    "............KKK..............................KDDDDDBBBDDBBBDK...",
    "..............................................KKKKDDDDDDDDDDK...",
    "..................................................KKKKKKKKKK...."
  ] };
  const back = { x: 0, y: 5, rows: [
    "............................KKKKKKKKK..............",
    "..........................KKBBSBBBBBBKK............",
    "....................KKKKKKSSSSSSSSSBBBBKK..........",
    "................KKKKSSSSSSSSSSSSSSSSBBBBBKK........",
    "..............KKSSSSSSSSSSSSSSSSSSSSSBBBBBBK.......",
    "............KKSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBK......",
    "...........KASSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBK.....",
    ".........KKASSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBBBBK....",
    "........KAASSASSSSASSSSSSSSSSSSSSSSSSSBBBBBBBBK....",
    ".......KASSSASSSSASSSSSSSSSSSSSSSSSSSSBBBBBBBBBK...",
    "......KASSAASSSSABSSSSSSSSSSSSSSSSSSSSBBBBBBBBBDK..",
    ".....KSSSASSCSSAASSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBK..",
    ".....KSSASCCSSSABSSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBDK.",
    "....KSSASCSSSSAABSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBDK.",
    "...KSSSACSSSSAAABSSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBDK.",
    "...KSSASCSSSAAAABSSSSSSSSSSSSSSSSSSBBBBBBBBBBBBBDK.",
    "..KSSASCSSSSAAAABBSSSSSSSSSSSSSSSSBBBBBBBBBBBBBBDK.",
    "..KSSACSSSSAAAABBBSSSSSSSSSSSSSSSBBBBBBBBBBBBBBBDDK",
    ".KSSASCSSSSBAAABBBBSSSSSSSSSSSSBBBBBBBBBBBBBBBBDDDK",
    ".KSSSCSSSSSBDDDBBBBBSSSSSSSSSBBBBBBBBBBBBBBBBBBDDDK",
    "KSSSSSSSSSBDDDDDDDDBBBBSSBBBBBBBBBBBBBBBBBBBBBDDDK.",
    "KSSSSSSSSSBDDDDDDDDDDDDBBBBBBBBBBBBBBBBBBBBBBBDDDK.",
    ".KSSSSSSSSBDDDDDDDDDDDDDDDDBBBBBBBBBDDDDDDBBBDDDDK.",
    ".KSSSSSSSBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBBDDDDK.",
    ".KSSSSSSSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDBDDDDDK.",
    ".KSSSSSSBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "..KSSSSSBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK..",
    "..KSSSSBSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK...",
    "...KSSBSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KBSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "...KBBSSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK....",
    "....KBBSSSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    ".....KBBBBSSDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK.....",
    "......KBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK......",
    "......KBBBBBBBDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDK......",
    ".......KKBBBBBBDDDDDDDDDDDDDDDDDDDDBBBBBBBDK.......",
    ".........KBBBBBBDDDDDDDDDDDDDDDDDDBDDDDDDDDK.......",
    "..........KKBBBBBDDDDDDDDDDDDDDBBBDDDDDDDDK........",
    "............KKDBBBBDDDDDDDDDBBBDDDDDDDDDDDK........",
    "..............KKKDDDDDDDDDDDDDDDDDDDDDDDDK.........",
    ".................KKKKKKKDDDDDDDDDDDDDDDKK..........",
    "........................KKKDDDDDDDDDKKK............",
    "...........................KKDDDKKKK...............",
    ".............................KKK..................."
  ] };
  const arm = { x: 6, y: 15, rows: [
    "..........KKKKKKK...............",
    "........KKBBBBBBBKK.............",
    "......KKSSSSSSBBBBBKK...........",
    ".....KBSSSSSSSSBBBBBBK..........",
    "....KSSSSSSSSSSSSSBBBBK.........",
    "...KBSSSSAAAASSSSBBBBBBK........",
    "..KBSSSSASSSSSSSBBBBBBBDK.......",
    "..KSSSAASSSSSSSSBBBBBBBDK.......",
    ".KBSSASSSSSSSSSSBBBBBBBBDK......",
    ".KBSSSSSSSSSSSSBBBBBBBBBDK......",
    "KBBSSSSSSSSSSSSBBBBBBBBBDDK.....",
    "KBBSSSSSSSSSSSBBBBBBBBBDDDK.....",
    "KBBSSSSSSSSSSBBBBBBBBBBDDDK.....",
    "KBSSSSSSSSSBBBBBBBBBBBBDDDK.....",
    "KBSSSSSSDBBBBBBBBBBBBBDDDDK.....",
    "KBBSSSSDDDDBBBBBBBBBBBDDDDK.....",
    "KBBBDSSDDDDDDDBBBBBBBDDDDDK.....",
    "KBBDDDDDDDDDDDDDDBBBDDDDDDK.....",
    "KBDDDDDDDDDDDDDDDDDBDDDDDDK.....",
    ".KBDDBBBDDDDDBBBDDDDDDDDDK......",
    ".KBBDBBBBDDDBBBBDDDDDDDDDK......",
    "..KBBDDDDBBBDBBDDDDDDDDDK.......",
    "..KDDDBBBBBBDDDBBDDDDDDDK.......",
    "...KDDDBBBBBBBBBBDDDDDDK........",
    "....KDDBBBBBSSSBBDDDDDK.........",
    ".....KDDBBSSBBBSSBDDDK..........",
    "......KDBBBBBBBBBBDDDDK.........",
    ".......KDBBBBBBBBBDDDDK.........",
    ".......KDBBBBBBBBBBDDDDK........",
    ".......KDDBBBBBBBBBBDDDDK.......",
    ".......KDDBBBBBBBBBBBDDDK.......",
    "........KDDBBBBBBBBBBDDDDK......",
    "........KDDBBBBBBBBBBBBDDKK.....",
    "........KDDDBBBBBBBBBBBBBBBKK...",
    ".........KDDBBBBBBBBBBBBBBBBBK..",
    "..........KDBDAADBBBBBBBBSBBBBK.",
    "..........KBBSAASDDAADBDBBSBBBBK",
    "..........KDDSSSSSSAASDSBBBSBBBK",
    "..........KDDSBBBDSSSSDSBBBBBBBK",
    "..........KDDBBBBDSBBBDSBBBBBBBK",
    "...........KDBBBBDBBBBDBBBBBBBK.",
    "............KBBBBBBBBBBBBBBBBK..",
    "............KDBBBDBBBBBBBBBBDK..",
    ".............KDDDDDBBBDDBBBDK...",
    "..............KKKKDDDDDDDDDDK...",
    "..................KKKKKKKKKK...."
  ] };
  const crown = { x: 19, y: -1, rows: [
    "...................KKK....................",
    "...............KKKKBBBKKKK................",
    "............KKKBSSSBBBBBBBKKK.............",
    "...........KBSSSSSSSSSBBBBBBBK............",
    ".........KKSSSSSSSSSSSSBBBBBBBKK..........",
    "........KBSSSSSSSSSSSSSSBBBBBBBDK.........",
    ".......KBSSSSSSSSSSSSSSSBBBBBBBBDK........",
    ".......KSSSSSSSSSSSSSSSSBBBBBBBBBK........",
    "......KSSSSSSSSSSSSSDDDDDDDDBBBBBDK.......",
    ".....KBSSSSDDDDDDDDDDSSSSSDDDDBBBBDK......",
    ".....KBSSSDDDDDDDDDSSSAAAAAAAASBBBDK......",
    "....KBSSSDDDDDDDDSSSAAAAAAAAAAASBBDDK.....",
    "....KBSSDDDDDDDSSSAAAAAAAAAAAAAASDDDK.....",
    "...KBBBDDDDDDSSSAAAAAAAASSSSAAAAASSDDK....",
    "...KBBDDDDDDDSSBSSAADDDDDDDDDDDDSSBBDK....",
    "...KBBDDDDDDBBBBBBSSSDDDDDDDDDSSBBBBBK....",
    "...KDDDDDDDDSBBBBBBBBSSSSDDDSSBBBBBDDBK...",
    "..KDDSSSSSDDSDDDDBBBBBBBBSSSBBBBDDDBBDK...",
    ".KDDSSSSSSSSDDDDDDDDBBBBBBBBBBDDBBBDDDK...",
    ".KDDSSSSSSSDDDDDDDDBDDDDBBBDDDBBBDDDDDK...",
    "KDDSSSSBBBSDDDDDDDDDDBBBDDDBBBBDDDDDDDK...",
    "KDDSSBBBBBSDDDDDDDDDDDDBSBBBBBBBBDDDSDDK..",
    "KDDSSBBBDDSSDDDDDDDDBSSBBBBBBBBBBBBSSDDK..",
    "KDDSSBBBDDSSSDDDDDBSSSBBBBBBBBBBBBBBSSDK..",
    "KDDSSBBBDDSSSSSSDBSSSBBKKKBBBBKKKBBBSSSK..",
    ".KDDSBBBDDSSSSSSBSSAABBKKKKBBKKKKBBBSSSSK.",
    ".KDDSSSBDDSSSSSBBSASSBBBKKKDDKKKBBBBSSSSK.",
    "..KDDSSSSSSSSSSBSSSSSBBBDKKDDKKDBBBSSSSSSK",
    "...KDDDDDDDSSSSBSSSSSSBBBBBBBBBBBBSSSSSSSK",
    "....KKDDDDDDSSBBSSSSSSSSBBBBBBBBSSSSSSSSSK",
    "......KKDDDDDSBBSSSSSSSSSSSSSSSSSSSSSSSSSK",
    "........KDDDDDBBSSSSSSDSSSSSSSSSSSSSDSSSSK",
    ".........KDDDDDBBSSSSSSDDDDDDDDDDDDDSSSSK.",
    ".........KDDDDDBBSSSSSSSSSSSSSSSSSSSSSSSK.",
    "..........KDDDDBBBSSSSSSSBBBBBBSSSSSSSSBK.",
    "...........KKDDDBBBSSSSSSSSSSSSSSSSSSSBK..",
    ".............KKDDBBBBSSSSSSSSSSSSSSSBBK...",
    "...............KKDBBBBBBSSSSSSSSSBBBBK....",
    ".................KKKBBBBBBBBBBBBBBBKK.....",
    "....................KKDBBBBBBBBBKKK.......",
    "......................KKKKKKKKKK.........."
  ] };
  const eyes = { x: 36, y: 16, rows: [
    "...............KK.",
    ".KKK..........KKWK",
    "KKWWK.........KKKK",
    "KKWWK.........KOOK",
    "KKKKK..........KK.",
    "KOOOK.............",
    ".KKK.............."
  ] };
  const closed = { x: 35, y: 19, rows: [
    "KK...K........KK.K",
    "..KKKK........KKKK",
    ".KKKK..........KK."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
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
    const t = frame % 48;
    const breath=Math.sin(t*Math.PI/24);
    const y=Math.round(1.6*breath);
    paint(legs);
    paint(back,0,y);
    stretch(arm,20,55,1,1-y/32);
    paint(crown,0,Math.round(1.25*breath));
    paint(t>=29&&t<32?closed:eyes,0,Math.round(1.25*breath));
    return canvas;
  };
})();
return gorilla_iso;
},
function(){
const kangaroo_plain_iso = (() => {
  // カンガルー　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#59587b", W: "#fffef8",
    P: "#ff956e", O: "#c86e37", H: "#733b29", p: "#ffac92",
    T: "#f29c4f", F: "#fff0c6", I: "#fdd590", J: "#9f5127"
  };
  const rudder = { x: -7, y: 26, rows: [
    "..............................K......",
    ".............................KHK.....",
    "............................KHHHK....",
    "...........................KHHHHHK...",
    "..........................KHHOHHHHK..",
    ".........................KHOOOHHHHK..",
    "........................KHOOOHHHHHHK.",
    "......................KKHOOOOHHHHHHHK",
    ".....................KHOTOOOOHHHHHHK.",
    "...................KKHTTOOOOHHHHHHHK.",
    ".................KKHTTOOOOOOHHHHHHK..",
    ".KKK........KKKKKHTTOOOOOOOHHHHHHHK..",
    "KHHHKKKKKKKKHHHTTTOOOOOOOOOHHHHHHK...",
    "KHOTTTTTTTTTTTTOOOOOOOOOOOHHHHHHK....",
    "KHHHOOOOOOOOOOOOOOOOOOOOHHHHHHHHK....",
    ".KHHHHOOOOOOOOOOOOOOOOHHHHHHHHHK.....",
    "..KKHHHHHHHOOOOOOOHHHHHHHHHHHHHK.....",
    "....KKKHHHHHHHHHHHHHHHHHHHHHHHK......",
    ".......KKKKHHHHHHHHHHHHHHHHHKK.......",
    "...........KKKKKKHHHHHHHKKKK.........",
    ".................KKKKKKK............."
  ] };
  const hind = { x: 25, y: 28, rows: [
    ".......KKKKKKKK..............",
    ".....KKJJJJJJJJK.............",
    "....KJJJJJJJJJJJK............",
    "...KJJJJJJJJJJJJJK...........",
    "..KJJJJJJJJJJJJJJJK..........",
    ".KJJJJJJJJJJJJJJJJJK.........",
    ".KJJJJJJJJJJJJJJJJJK.........",
    ".KJJJJJJJJJJJJJJJJJJK........",
    "KJJJJJJJJJJJJJJJJJJJK........",
    "KJJJJJJJJJJJJJJJJJJJK........",
    "KJJJJJJJJJJJJJJJJJJJK........",
    "KJJJJJJJJJJJJJJJJJJK.........",
    ".KJJJJJJJJJJJJJJJJJK.........",
    ".KJJJJJJJJJJJJJHJJJK.........",
    "..KJJJJJHJJJJJJHJJK..........",
    "...KJJJJJJJJJJHHJKKK.........",
    "....KJJJJJJJJJJJJJJJKKKK.....",
    ".....KHJJJJJOOOOJJJJJJJJK....",
    ".....KHJJJJJJJJJOOOOJJJJJK...",
    ".....KHHJJJJJJJJJJJJOOHHHHK..",
    "......KHHHHHJJJJJJJHHHOHHHHK.",
    ".......KHHHHHHHHHHJJHHHHHHHK.",
    "........KKKKHHHHHHHHHHHHHHHHK",
    "............KKKKKKHHHHHHHHHK.",
    "..................KKKKKKKKK.."
  ] };
  const body = { x: 15, y: 12, rows: [
    "..................KKKK...............",
    ".................KJJJJKKKKK..........",
    ".................KJJJJJJJJJK.........",
    ".................KJOJJJJJJJK.........",
    "................KJOOOJJJJJJK.........",
    "................KJOOOOJJJJJJK........",
    "................KOOOOOOOJJJJK........",
    "...............KJOOOOIIOOJJJK........",
    "..............KJOTTTTIIIIIJJK........",
    "............KKJOTTTTTIIIIIIIK........",
    "...........KJJOTTTTTIIIIIIIIK........",
    "..........KJJOTTTTTTIIIIIFIIJK.......",
    ".........KJJJTTTTTTTIIIIFFOJJK.......",
    "........KJJJTTTTTTTTIIIFFOOOJHK......",
    ".......KJJTTTTTTTTTTIIFFFOOOJHK......",
    "......KJJTTTTTTTTTOOIFFFFOOOJJK......",
    "......KJTTTTTTTTOOOIIFFFFHOOOJHK.....",
    ".....KJTTTTTTTTOOOOIIFFFFHOOOJJKK....",
    "....KJTTTTTTTTOOOOOIIFFFFFOOOOOJJKK..",
    "....KTTTTTTTTTOOOOIIFFFFFFHOOOOOOJJK.",
    "...KJJTTTTTTTTOOOIIIFFFFFFHHHOOOHHJHK",
    "..KJJOOOTTTTTTOOIIIIFFFFFFFHHHHHHHHHK",
    ".KJJOOOOOOTTTOOIIIIIIFFFFFFIKHHHHHHHK",
    ".KJOOOOOOOOOTOIIIIIIIFFFFFIJKKKHHHHHK",
    "KJJJOOOOOOOOOIIIIIIIIIFFIIIK..KHHHHHK",
    ".KJJOOOOOOOOOIIIIIIIIIIIIIIK...KHHHHK",
    ".KJJJOOOOOOOOIIIIIIIIIIIIIK.....KHHK.",
    "..KJJOOOOOOOOIIIIIIIIIIIIIK......KK..",
    "...KJJOOOOOOOIIIIIIIIIIIIK...........",
    "...KJJOOOOOOOIIIIIIIIIIIIK...........",
    "....KJJOOOOOOIIIIIIIIIIIK............",
    ".....KJJJJJJJIIIIIIIIIIJK............",
    ".....KJJJJJJJJJJJIIIIJJK.............",
    "......KJJJJJJJJJJJJJJJK..............",
    ".......KKKJJJJJJJJJJKK...............",
    "..........KKKKKJJJKK.................",
    "...............KKK..................."
  ] };
  const leg = { x: 14, y: 27, rows: [
    ".......KKKKKKKK................",
    ".....KKOOOOOOOOKK..............",
    "....KOOTTTTTTOOOOK.............",
    "...KOTTIITTTTTOOOOK............",
    "..KOOIITTTTTTTTOOOOK...........",
    "..KOITTTTTTTTTTOOOOOK..........",
    ".KOOITTTTTTTTTTOOOOOJK.........",
    ".KOITTTTTTTTTTTOOOOOJK.........",
    ".KOOTTTTTTTTTTOOOOOOOK.........",
    "KOOOTTTTTTTTTTOOOOOOOK.........",
    "KOOOOTTTTTTTTOOOOOOOJJK........",
    ".KOOTOOTTTTOOOOOOOOOJJK........",
    ".KOOOTOOOOOOOOOOOOOOJK.........",
    ".KOJOTOOOOOOOOOOOOOJJK.........",
    ".KJOJOTOOOOOOOOOOOJJJK.........",
    "..KOJOTOOTTOJJOOOJJJK..........",
    "...KJJOTTOOOJJOOJJJHK..........",
    "....KJJOOOOJJJJJJJHK...........",
    "....KJOOOOOJJJJJJHK............",
    "...KJJOOOOJJJJJHKK.............",
    "...KJOOOOOJJKKKK...............",
    "..KJJOOOOJJKKK.................",
    "..KJOOOTTTTJJJKKKKKK...........",
    ".KJJJOOOOOOTTTTTTJJJKK.........",
    "..KJJJOOOOOOOOOOOTTTJJKKKK.....",
    "..KJJJJJOOOOOOOOOOOOTTHHHHKK...",
    "...KKJJJJJJJOOOOOOOHHHHOOHHHK..",
    ".....KKKKJJJJJJJOOOOHHHHHOOHHK.",
    ".........KKKKJJJJJJJJHHHHHHHHHK",
    ".............KKKKKKKJJJHHHHHHK.",
    "....................KKKKKKKKK.."
  ] };
  const paw = { x: 26, y: 23, rows: [
    "......KKK........",
    ".....KTJJK.......",
    "....KTTTJJK......",
    "...KHTTTJJHK.....",
    "...KTTTIJJHK.....",
    "..KHTTIOJJHK.....",
    "..KTTIOJJHHK.....",
    ".KHTTTOJJHK......",
    ".KTTTTJJHHK......",
    "KHOTTTTTJJKK.....",
    "KHOOTTTTTTJJKK...",
    "KHHOOOTTTTTTJJK..",
    ".KHHJOOOTTTTTHJK.",
    "..KHHHJOOOTHJHHHK",
    "...KHHHHJOOHHJHHK",
    "....KKHHHHJHHHJHK",
    "......KKHHHHHHHHK",
    "........KKHHHHHHK",
    "..........KKKHKK.",
    ".............K..."
  ] };
  const ears = { x: 23, y: -2, rows: [
    "..KKKK........................",
    ".KJTJJKK................KKKK..",
    ".KTTTTJJK..............KTTTJK.",
    "KJTTTTTTJK............KTTTTTJK",
    "KJTTpppTTJK..........KTTTTpTJK",
    ".KTTppppTTJK........KTTTppppJK",
    ".KTTTppppTJJK......KJTTTppppJK",
    ".KJTTpHpppTJJK.....KTTTpppppJK",
    "..KTTppHppTTJK....KJTTpppppJK.",
    "..KJTTppHppTJJK...KJTTpppppJK.",
    "...KJTTpHpppTJK...KTTTpppppJK.",
    "...KJTTppHppTJJK.KJTTpppppJK..",
    "....KJTTpHppTJJK.KJTTppppJJK..",
    ".....KJTTpHppJJK.KJTTppppJK...",
    "......KJJTHppJJJKKJJTTpJJK....",
    ".......KJJHTJJJJKKJJJJJJK.....",
    "........KJJJJJJK..KJJJJK......",
    ".........KKJJJJK...KKKK.......",
    "...........KKKK..............."
  ] };
  const face = { x: 28, y: 5, rows: [
    ".........KKKKKKK..............",
    "......KKKTTTTTTTKKK...........",
    "....KKTIIIIITTTTTTTKK.........",
    "...KTIIIIIIIIIITTTTTOK........",
    "..KTIIIIIIIIIITTTTTTOOK.......",
    ".KTIIIIIIIIIIITTTTTTTOJK......",
    ".KTIIIIIIIIIITTTTTTTKKOK......",
    "KTTIIIIIIIIITTTTTTTKKWKJK.....",
    "KTTTIIIIIIIKKKTTTTTKKKKTK.....",
    "KTTTTTIITTKKWWKTTTTKDDKTK.....",
    "KTTTTTTTTTKKWWKTTTTTKKTTK.....",
    "KTTTTTTTTTKKKKKIIIIIIITTKKKK..",
    "KTTTTTTTTTKDDDKIIFFFFFFDDDDDK.",
    "KOTTTTTTIIIKKKIFFFFFFFDDBBBDDK",
    ".KOTTPPPPPIIIIFFFFFFFFDDDDDDDK",
    ".KJOOPPPPPIIIIFFFFFFFFDDKKKDDK",
    "..KJOOOIIIIIIIIFFHFFFFFDDDDDK.",
    "...KJJJJIIIIIIIIFFHHHHHHHFIK..",
    "....KKHJIIIIIIIIIIFFFFFFIIK...",
    "......KKKHIIIIIIIIIIIIIIIK....",
    ".........KKKKKIIIIIIKKKKK.....",
    "..............KKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 15, 1, 1);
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
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const load=pulse(t,3,8,9,12)+pulse(t,24,27,28,34);
    const jump=Math.max(0,1-((t-18)/7)**2);
    const y=-Math.round(5*jump);
    const top=y+Math.round(load*3);
    const lag=pulse(t,9,13,15,20)-pulse(t,24,27,29,36);
    paint(rudder,0,Math.round(y*.75));
    paint(hind,1,y);
    paint(body,0,top);
    stretch(leg,25,54,1,1-load*.14,0,y);
    paint(paw,0,top-Math.round(2*jump));
    bend(ears,(j,row)=>lag*(row-13)*.21,top+Math.round(Math.abs(lag)*2));
    paint(face,0,top);
    return canvas;
  };
})();
return kangaroo_plain_iso;
},
function(){
const hippo_plain_iso = (() => {
  // カバ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#231a32", D: "#42304a", B: "#5b4d76", S: "#8278a0",
    A: "#a79bc4", C: "#cfc7e7", W: "#fffefd", R: "#d35573",
    M: "#701e40", P: "#be809c", p: "#e6a2ba", F: "#fff2ce"
  };
  const feet = { x: 13, y: 23, rows: [
    ".....KKKKK...............................",
    "....KBBBBBK..............................",
    "...KBBBBBBBK.............................",
    "..KBBBBBBBBBK............................",
    ".KBBBBBBBBBBBK...........................",
    "KDBBBBBBBBBBBDK...............KKKKK......",
    "KDBBBBBBBBBBBDK..............KBBBBBK.....",
    "KDBBBBBBBBBBBDK.............KBBBBBBBK....",
    "KDBBBBBBBBBBBBK............KBBBBBBBBBK...",
    "KDBBBBBBBBBBBBDK..........KBBBBBBBBBBBK..",
    "KDBBBBBBBBBBBBDK.........KDBBBBBBBBBBBDK.",
    "KDBBDDDDDBBBBBDK.........KDBBBBBBBBBBBDK.",
    "KDDDDDDDDDDDBBDK.........KDBBBBBBBBBBBDK.",
    ".KDDDDDDDDDDDDDK.........KDBBBBBBBBBBBBK.",
    ".KDDDDDDSDSDBDDK.........KDBBBBBBBBBBBBDK",
    ".KDDDDDDSBSBBDDK.........KDBBBBBBBBBBBBDK",
    ".KDDBDDDDDDDDDDK.........KDBBDDDDDBBBBBDK",
    "..KDDBBBDDDDDDK..........KDDDDDDDDDDDBBDK",
    "...KDDBBBBBDDK............KDDDDDDDDDDDDDK",
    "....KDDDDDDDK.............KDDDDDDSDSDBDDK",
    ".....KDDDDDK..............KDDDDDDSBSBBDDK",
    "......KKKKK...............KDDBDDDDDDDDDDK",
    "...........................KDDBBBDDDDDDK.",
    "............................KDDBBBBBDDK..",
    ".............................KDDDDDDDK...",
    "..............................KDDDDDK....",
    "...............................KKKKK....."
  ] };
  const body = { x: -1, y: 6, rows: [
    "................KKKKKK.......................",
    "............KKKKAAAAAAKKKKK..................",
    ".........KKKAAAAAAAAAAAAAAAKKK...............",
    "........KAAAAAAAAAAAAAAAAAAAAAKK.............",
    "......KKAAAAAAACCCCCCAAAAAAAAAAAKK...........",
    ".....KAAAAAAAACCCCCCCCCAAAAAAAAAASK..........",
    "....KAAAAAACCCCCCCCCCCCAAAAAAAAAAASK.........",
    "...KAAAAAACAACCCCCCCCCCAAAAAAAAAAAASKK.......",
    "..KSAAAACCAAAACCCCCCCCAAAAAAAAAAAAAASSK......",
    "..KAAAACAAAAAAAAACCCAAAAAAAAAAAAAAAASSSK.....",
    ".KSAAAAACCAAAAAAAAAAAAAAAAAAAAAAAAAASSSSK....",
    ".KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSK....",
    ".KSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSK...",
    "KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSBK..",
    "KSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSK..",
    "KSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSBK.",
    "KSSSSSAAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBK.",
    "KSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAAASSSSSSSSBBK.",
    "KSSSSSSSSSAAAAAAAAAAAAAAAAAAAAASSSSSSSSSSBBBK",
    "KSASSSSSSSSSAAAAAAAAAAAAAAAASSSSSSSSSSSSSBBBK",
    "KSSASSSSSSSSSSSSAAAAAAAASSSSSSSSSSSSSSSSBBBBK",
    ".KSASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBBBK",
    ".KSSASSSSSSBBBSSSSSSSSSSSSSSSSSSSSSSSSBBBBBDK",
    ".KSSASSSSSSBBBBBBSSSSSSSSSSSSSSSSSSSSBBBBBBDK",
    ".KSSASSSSSSSBBBBBBBBSSSSSSSSSSSSSSSBBBBBBBDK.",
    ".KSSASSSSSSSBBBBBBBBBBBSSSSSSSSSSBBBBBBBBBDK.",
    ".KSSSASSSSSSBBBBBBBBBBBBBBSSSBBBBBBBBBBBBDDK.",
    ".KSSSASSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBBBDDDK..",
    ".KSSSASSSSSSSSSBBBBBBBBBBBBBBBBBBBBBBBDDDDK..",
    ".KBSSSSSSSSSSSSSSBBBBBBBBBBBSBBBBBBBDDDDDK...",
    ".KBSSSSSSSSSSSSSSSSSBBBBBBBSSSBBBBBBBDDDK....",
    ".KBSSSSSSSSBBSSSSSSSSSSSBBBSSSBBBBBBBDDK.....",
    ".KBBBBBBBBBBBBBBBSSSSSSSSSSSSSSBBBBBBKK......",
    ".KBBBBBBBBBBBBBBBBBBBBSSSSSSSSSSBBBBBK.......",
    "KBBBBBBBBBBBBBBKKKBBBBBBSSSSSSSSSBBBBK.......",
    "KBBBBABBBABBABBBK.KKKKBBBSSSSSSSSBBBBK.......",
    ".KBBACCBACCBCCBBK.....KKKSSSSSSSSSBBBK.......",
    "..KKAAABAAABAABK........KBSSSSSSSBBBBK.......",
    "....KKBBBBBBBBK..........KBBBBBBBBBBBK.......",
    "......KKKKKKKK...........KBBBBBBBBBBBKK......",
    "........................KBBBBBBBBBBBBBBK.....",
    "........................KBBBABBBABBABBBBK....",
    ".........................KBACCBACCBCCBBBK....",
    "..........................KAAABAAABAABBK.....",
    "...........................KKKBBBBBBBBK......",
    "..............................KKKKKKKK......."
  ] };
  const mouth = { x: 30, y: 24, rows: [
    "..........DMMMMMMMMM.........",
    "......DDMMMMMMMMMMMMMMM......",
    "....DDMMMMMMMMMMMMMMMMMMM....",
    "...DDMMMMMMMMMMMMMMMMMMMMM...",
    "..DDMMMMMMMMMMMMMMMMMMMMMMM..",
    ".DDDMMMMMMMMMMMMMMMMMMMMMMMD.",
    "DDDMMMMMMMMMMMMMMMMMMMMMMMMMD",
    "DDDMMMMMMMMMMMMMMMMMMMMMMMMMD",
    "DDDMMMMMMMMMMMMMMMMMMMMMMMMMD",
    "DDDDMMMMMMMMMMMMMMMMMMMMMMMDD",
    "DDDDMMMMMMMMMMMMMMMMMMMMMMMDD",
    ".DDDDMMMMMMMMMMMMMMMMMMMMMDD.",
    "..DDDDMMMMMMMMMMMMMMMMMMMDD..",
    "...DDDDDMMMMMMMMMMMMMMMDDD...",
    "....DDDDDDDMMMMMMMMMDDDDD....",
    "......DDDDDDDDDDDDDDDDD......",
    "..........DDDDDDDDD.........."
  ] };
  const jaw = { x: 28, y: 27, rows: [
    "...........KKKKKKKKKKK...........",
    ".......KKKKMMMMMMMMMMMKKKK.......",
    ".....KKMMMMMMMMMMMMMMMMMMMKK.....",
    "....KMCCCMMMMMMMMMMMMMMMMCCCK....",
    "...KMCWWWCMMMMMMMMMMMMMMCWWWCK...",
    "...KMCWWWCMMMMRRRRRRRMMMCWWWCK...",
    "..KPMCWWWCMMRRRRRRRRRRRMCWWWCPK..",
    ".KAPPCWWWCMRRRRppppppRRRCWWWCPSK.",
    "KAAPPCCWWCRRRppRRRRRRRRRCCWWCPSBK",
    "KAAAPACCCAPRRRRRRRRRRRRRACCCASBBK",
    "KSAAAPAAAPPPRRRRRRRRRRRPPAAASSBBK",
    ".KSSAAAPPPPPPPPPRRRRRPPPPPSSBBBK.",
    "..KSSSSSSSSSPPPPPPPPPPPSSSBBBBK..",
    "...KSSSSSSSSSSSSSSSSSSSSBBBBBK...",
    "....KKSSSSSSSSSSSSSSBBBBBBBKK....",
    "......KKKBBBBBBBBBBBBBBBKKK......",
    ".........KKKKKKKKKKKKKKK........."
  ] };
  const head = { x: 19, y: 0, rows: [
    "........................KKKKK...............",
    ".......................KBAAABK..............",
    ".....KKKKK............KAAAAAAAK.............",
    "....KBAAABK....KKKKKKKBAASSSAABK............",
    "...KAAAAAAAKKKKAAAAAABAASPPPSAABK...........",
    "..KBAASSSAABAAAAAAAAABASPPPPPSABK...........",
    ".KBAASPPPSAABCCCAAAAABASPPPPPSABK...........",
    ".KBASPPPPPSABCCCCCAAABBSPPPPPSBBK...........",
    ".KBASPPPPPSABAAAAAAAAAAASPPPSABBK...........",
    ".KBBSPPPPPSAAAAAAAAAAAAAAACCCAASK...........",
    ".KBBASPPPAAAAAAAACCCCCAAACCCCCASSK..........",
    "..KBBBSAAAAACCCAAAAAAAAAACCCCCAASK..........",
    "..KABBAAAAACCCCCAAAAAAAACCCCKKAASSK.........",
    ".KAAAAAAAACCCKKKAASAAAAACCCKKWKASSBK........",
    ".KAAAAAAAACCKKWWKASBAAAAACCKKKKSSSBK........",
    ".KAAAAAAAACCKKWWKASBAAAAAAAKDDKSBSBK........",
    "KAAAAAAAAACCKKKKKASBAASSSSSSSKSSBSBBK.......",
    "KAAAAAAAAAAAKDDDKSSSSSSpppppppppSSBBK.......",
    "KAAAAAAAASAAAKKKSSSSpppppppppppppppBK.......",
    "KAAAAAAAAASSASSSSSpppppppppppppppppppKK.....",
    "KAAAAAAAAAASSSSSpppppppppppppppppPFPPPpK....",
    "KAAASAAAAAAASSSpppPFPPPpppppppppFFPDDDPpK...",
    "KAAAASAAPAASSSSppFFPDDDPppppppppPPDDDDDpK...",
    "KSAAASSSAPPPPSpppPPDDDDDppppppppPPDDDDDppK..",
    "KSSAAASSSSSSSSpppPPDDDDDppppppppPPDDDDDppBK.",
    ".KSSAAABSSSSSSpppPPDDDDDppppppppPPPDDDPppSK.",
    ".KSSSAAAASSSSPpppPPPDDDPpppppppppPPPPPpppPBK",
    ".KSSSSSSASSSSPppppPPPPPppppppppppppppppppPBK",
    "..KSSSSSSSSSSPPpppppppppppppppppppppppppPPBK",
    "...KSSSSSSSSSSPpppPppPpppppppppppppPppppPSBK",
    "...KBSSSSSSSSSPPppppPppppppppppppPpppppPPBBK",
    "....KBSSSSSSSSPPPPpppppppppppppppppppPPPPBBK",
    ".....KBBSSSSSSSPPPPPpppppppppppppppPPPPPBBK.",
    "......KKBBBBSBSSPPPPPPPpppppppppPPPPPPPBBBK.",
    "........KDBBBSBBSPPPPPPPPPPPPPPPPPPPPPBBBK..",
    ".........KKDDDSSBBPPPPPPPPPPPPPPPPPPBBBBK...",
    "...........KKKKBSSBBBPPPPPPPPPPPPPBBBBBK....",
    "...............KBBSSSBBBBBBBBBBBBBBBBBK.....",
    "................KKBBBBSSSSSSSBBBBBBBKK......",
    "..................KKKBBBBBBBBBBBBKKK........",
    ".....................KKKKKKKKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 16, 1, 1);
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
    const t = frame % 60;
    const gape=pulse(t,6,22,28,45);
    const up=Math.round(4*gape);
    paint(feet);
    paint(body);
    stretch(mouth,44,32,1,1+.55*gape);
    paint(jaw,-Math.round(gape),Math.round(5*gape));
    paint(head,0,-up);
    return canvas;
  };
})();
return hippo_plain_iso;
},
function(){
const koala_plain_iso = (() => {
  // コアラ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#535069", S: "#8384a1",
    A: "#adafc6", C: "#dedbed", W: "#fffefa", H: "#77422d",
    p: "#ffa5a0"
  };
  const seat = { x: 4, y: 21, rows: [
    ".................KKKKKKKKKKK........................",
    "..............KKKAAAAAAAAASSKKK.....................",
    "............KKAAAAAAAAAAAAAASSSKK...................",
    "..........KKAAAAAAAAAAAAAAAAAASSSKK.................",
    ".........KAAAAAAAAAAAAAAAAAAAASSSSSKKKK.............",
    "........KAAAAAAAAAAAAAAAAAAAAAASSSSSDDDKKK..........",
    ".......KADDDAAAAAAAAAAAAAAAAAAASSSSDAAADDDK.........",
    "......KADAAADDAAAAAAAAAAAAAAAAAASSDAAAAASBDK........",
    ".....KAADAAAASDDAAAAAAAAAAAAAAAASDAAAAAAASBDK.......",
    "....KAADAAAAAASBDAAAAAAWWWWWWWAASDAAAAAAASSBDK......",
    "....KAADAAAAAAASBDAAAWWWWWWWWWWCDAAAAAAAASSBDK......",
    "...KAAADAAAAAAAASBDAWWWWWWWWWWWWDAAAAAAAASSBDK......",
    "...KAAADAAAAAAAASSDWWWWWWWWWWWWWDAAAAAAAASSBDK......",
    "...KAAADAAAAAAAASSBDWWWWWWWWWWWDAAAAAAAAASSBBDK.....",
    "..KSAAADAAAAAAAAASBDWWWWWWWWWWWDAAAAAAAASSSBBDK.....",
    "..KSAAADSAAAAAAAASSBDWWWWWWWWWWDAAAAAAAASSSBDK......",
    "..KSAAADSAAAAAAAASSBDWWWWWWWWWWDAAAAAAAASSSBDK......",
    "..KSAAADSAAAAAAAASSBDWWWWWWWWWWDAAAAAAASSSBBDAKK....",
    "..KSSAAADSAAAAAAASSBBDWWWWWWWWWDAAAAAAASSSBBDAASK...",
    "..KSSSAADSSAAAAAASSBBDWWWWWWWWWDSAAAAASSSSBDAAAASK..",
    "..KSSSSADSSSAAAASSSBBDWWWWWWWWWDSSAAASSSSBBDAAAAASK.",
    "...KSSSSSDSSSAAASSSBBDWWWWWWWWWDSSSSDSDSDBBDBBBAASK.",
    "...KSSAAAADSDSDSDSSBBDWWWWWWWWCCDSSSDSDSDBDDBDBBASBK",
    "...KAAAAAADBDSDSDSBBDWWWWWWWWCCCDBSSSSSBBDDBDDDBBSBK",
    "..KAAAAAAAADBSSSSSBBDWWWWWWCCCCCCDBBBBBBDBBBBDBBBSBK",
    ".KSAAAAAAAAADBBBBBBDWWWWWWCCCCCCBSDBBBBDBBDDDDBBBSBK",
    ".KSAAAAAABBDBDDBBBDCCCCCCCCCCCCSBSADDDDBBDDDDDDBBSK.",
    "KBSAAAAADBDDDBDDDDSCCCCCCCCCCSSSBSSAAABBDDDDDDDBSBK.",
    "KBSAAAADDDBDBDDDBASCCCCCCCCCSSSSBSSSAAABDDDDDDBSBK..",
    "KBSAAAABDBBBBBDBBBSSCCCCCSSSSSSBBBSSSAAABDDDDBSBBK..",
    "KBSSAAABBBDDDDBBBBSBSSSSSSSSSSBBBBBSSSSSSSSSSSBBK...",
    ".KSSAAABBDDDDDDBBBSBSSSSSSSSBBBBBKKBBSSSSSSBBBKK....",
    ".KBSSAAABDDDDDDDBBSBDBBBBBBBBBBBK..KBBBBBBBBKK......",
    "..KBSSSAABDDDDDDBSSBDDDBBBBBBBKK....KKKKKKKK........",
    "..KBBSSSSABDDDDBSSBKKKKKKKKKKK......................",
    "...KBBSSSSSSSSSSSBBK................................",
    "....KKBBBSSSSSSBBBK.................................",
    "......KKBBBBBBBBKK..................................",
    "........KKKKKKKK...................................."
  ] };
  const left = { x: -3, y: 1, rows: [
    ".............KKKKK..........",
    "........KKKKKAAAAAK.........",
    ".......KAAAAAAAAAAAKKKK.....",
    "......KAAAACCCCCCAAAAAAK....",
    ".....KAAACCCCCCCCCAAAAAAK...",
    "....KAACCCCCCCCCCCCAAAAAAK..",
    "...KAACCCCCCCCCCCCCCAAAAAK..",
    "..KAACCCCCCCCCCCCCCCAAAAAK..",
    "..KAACCCCCCWWWWWWCCCCAAAAK..",
    "..KACCCCCWWWWWWWWWWCCCAAAAK.",
    "..KACCCCWWWWWWWWWWWWWCCAAAAK",
    ".KAACCCCWWWWpppppWWWWWCAAAAK",
    "KAAACCCWWWWpppppppWWWWWAASAK",
    "KAAACCCWWWpppppppppWWWWAASAK",
    "KAAACCCCWpppppppppppWWWAASAK",
    "KAAACCCCWpppppppppppWWWAASAK",
    "KAAAACCCCpppppppppppWWWWASAK",
    ".KAAAACCCpppppppppppWWWAAAAK",
    "..KAAACCCpppppppppppWWWAAAAK",
    "..KSAACCCCpppppppppWWWWAAAK.",
    "..KSSAACCCWpppppppWWWWWASK..",
    "..KSSAAACCCWpppppWWWWWAASK..",
    "...KSSAAAACCWWWWWWWWWAASSK..",
    "....KSSSAAAAAAWWWWWAAASSSK..",
    ".....KSSSSAAAAAAAAAAASSSK...",
    "......KSSSSSAAAAAAASSSSK....",
    ".......KSSSSSSSSSSSKKKK.....",
    "........KKKKKSSSSSK.........",
    ".............KKKKK.........."
  ] };
  const right = { x: 34, y: -1, rows: [
    "............KKKKK..........",
    "........KKKKAAAAAK.........",
    ".......KAAAAAAAAAAKKK......",
    "......KAAACCCCCCAAAAAK.....",
    "....KKAACCCCCCCCCAAAAAK....",
    "...KAAACCCCCCCCCCCAAAAAK...",
    "..KAAACCCCCCCCCCCCAAAAAK...",
    ".KAAACCCCCCCWWCCCCAAAAAAK..",
    ".KAACCCCCCWWWWWWCCCCAAAAAK.",
    ".KAACCCCWWWWWWWWWWCCCAAAAAK",
    ".KAACCCCWWWWWWWWWWWWCAASAAK",
    "KAACCCCWWWWWWWWpppppWAAAAAK",
    "KAACCCCWWWWWWWpppppppAASAAK",
    "KAAACCCWWWWWWpppppppppASAAK",
    "KAAACCCCWWWWWpppppppppASAAK",
    "KAAAACCCCWWWWpppppppppASAAK",
    ".KAAAACCCWWWWpppppppppASAAK",
    ".KSAAACCCCWWWpppppppppAAAAK",
    ".KSSAACCCCWWWWpppppppAAAAK.",
    ".KSSSAACCCWWWWWpppppWASAK..",
    "..KSSSAACCCWWWWWWWWWAASK...",
    "...KSSSAAAAAAWWWWWAAASSK...",
    "....KKSSSAAAAAAAAAAASSK....",
    "......KSSSSAAAAAAASSSK.....",
    ".......KSSSSSSSSSSKKK......",
    "........KKKKSSSSSK.........",
    "............KKKKK.........."
  ] };
  const mask = { x: 9, y: 2, rows: [
    ".................KKKKKKKKKKK..................",
    "..............KKKAAAAAAAAAAAKKK...............",
    "...........KKKAAAAAAAAAAAAAAAAAKKK............",
    "..........KAAAACCCCCAAAAAAAAAAAAAAK...........",
    "........KKAACCCCCCCCCCAAAAAAAAAAAAAKK.........",
    ".......KAACCCCCCCCCCCCCAAAAAAAAAAAAASK........",
    "......KAACCCCCCCCCCCCCCCAAAAAAAAAAAAASK.......",
    ".....KAACCCCCCCCCCCAAAAACCCAAAAAAAAAAASK......",
    "....KAACCCCCCCCAAAAAAAAAAAAAAAAAAAAAAASSK.....",
    "...KAAACCCCCCCWWWWAAAAAAAAAAAAAAAAAAAAASSK....",
    "...KAAACCCACAAAAAAAAAAAAAAAAAAAAAAAAAAAASK....",
    "..KAAAACCACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASK...",
    "..KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK...",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK..",
    ".KAAAAAAAAAAAAAAAAAAAAAAAAADDDAAAAAAAAAAAAAAK.",
    ".KAAAAAAAAAAAAAAAAAAAAAAAKBBBDDKAAAAAAAAAAAAK.",
    "KAAAAAAAAAAAAAAAAAAAAAAAABBBBBDDAAAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAAAAAAAAABBCCCCBDKAAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAAAAAAAAABBCBBBBDKAAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAAAAAAAAKBCBBBBBDDKAAAAAAAAAAAK",
    "KAAAAAAAAAAAAAAAAAAAAAAKDBBBBBDDDKAAAAAAAAAAAK",
    ".KAAAAAAAAAAAAAAAAAAAACKDDBBBDDDDKCCCCAAAAAAAK",
    ".KAAAAAAAAAAAAAAAAACCCWKKDDDDDDDKKWWWCCppppASK",
    ".KAAAAAAAAAAAAAAACCCWWWKKDDDDDDDKKWWWWCppppASK",
    ".KAAAAAAAAAAAAAACCCWWWWWKDDDDDDDKWWWWWWCCAASSK",
    ".KSAAAAAAAppppppCCWWWWWWKKDDDDDKKWWWWWWWCCASSK",
    ".KSAAAAAAAppppppCWWWWWWWWKKDDDKKWWWWWWWWCCSSK.",
    ".KSSAAAAAAAAACCCCWWWWWWWWKKKKKKKWWWWWWWWCCSK..",
    "..KSSAAAAAAAACCCCWWWWWWWWWWKKKWDWWWWWWWWCSSK..",
    "..KSSSAAAAAAACCCCWWWWWWWWDWWWWDWWWWWWWWCSSK...",
    "...KSSSAAAAAAACCCCWWWWWWWWDDDDWWWWWWWWCSSK....",
    "....KSSSSAAAAACCCCCWWWWWWWWWWWWWWWWWWCSKK.....",
    ".....KSSSSSAAAACCCCCWWWWWWWWWWWWWWWCSSK.......",
    "......KKSSSSSSAAACCCCCCWWWWWWWWCCSSSKK........",
    "........KKSSSSSSSSSSSCCCCCCCCSSSSKKK..........",
    "..........KKKKSSSSSSSSSSSSSSSKKKK.............",
    "..............KKKKKKKKKKKKKKK................."
  ] };
  const eyes = { x: 23, y: 18, rows: [
    ".......................KKK.",
    "......................KKWWK",
    ".KKK..................KKWWK",
    "KKWWK.................KKKKK",
    "KKWWK.................KHHHK",
    "KKKKK..................KKK.",
    "KHHHK..................KKK.",
    ".KKK.......................",
    ".KKK......................."
  ] };
  const lids = { x: 22, y: 21, rows: [
    "......................D......D",
    ".......................DDDDDD.",
    "D......D................DDDD..",
    ".DDDDDD.......................",
    "..DDDD........................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 12, 1, 1);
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
    const t = frame % 60;
    const sleep=pulse(t,12,21,32,42);
    const leftLift=Math.round(2*Math.sin(t*Math.PI/15));
    const rightLift=Math.round(2*Math.sin((t-2)*Math.PI/15));
    const y=Math.round(1.5*sleep);
    paint(seat);
    paint(left,0,leftLift+y);
    paint(right,0,rightLift+y);
    paint(mask,0,y);
    if(sleep>.85)paint(lids,0,y);
    else stretch(eyes,36,23,1,1-sleep,0,y);
    return canvas;
  };
})();
return koala_plain_iso;
},
function(){
const riverotter_iso = (() => {
  // カワウソ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#433244", B: "#605365", W: "#fffef8",
    O: "#bd6434", H: "#662d20", p: "#ffac92", T: "#ef9a55",
    F: "#fff0c6", I: "#ffcc89", J: "#924224", j: "#492338"
  };
  const brush = { x: -5, y: 10, rows: [
    ".KKK..........................",
    "KHHHK.........................",
    "KHJHHK........................",
    ".KHJJHK..............KKK......",
    ".KHJJJJKK..........KKJOOKK....",
    ".KHHJOOJJKKK....KKKJOOOOJJKK..",
    "..KHJJOOOOJJKKKKJOOOOOOJJJJJK.",
    "..KHHJJJOOOOOOOOOOOOOOOJJJJHHK",
    "...KHJJJJOOOOOOOOOOOOJJJJJHHHK",
    "....KHJJJJJOOOOOOOOJJJJJJJHHK.",
    "....KHHJJJJJJOOOOJJJJJJJJHHHK.",
    ".....KHHJJJJJJJJJJJJJJJJHHHHK.",
    "......KHHHJJJJJJJJJJJJJHHHHHK.",
    ".......KHHHJJJJJJJJJJHHHHHHK..",
    "........KKHHHHJJJJJHHHHHHHHK..",
    "..........KKHHHHHHHHHHHHHKK...",
    "............KKHHHHHHHHHKK.....",
    "..............KKKKHHHKK.......",
    "..................KKK........."
  ] };
  const far = { x: 20, y: 23, rows: [
    ".....KK..........................",
    "...KKjjKK........................",
    "..KjjjjjjK.......................",
    ".KjjjjjjjK..............KK.......",
    ".KjjjjjjjjK...........KKjjKK.....",
    "KjjjjjjjjjK..........KjjjjjjK....",
    "KjjjjjjjjjK.........KjjjjjjjK....",
    "KjjjjjjjjjK.........KjjjjjjjjK...",
    "KjjjjjjjjjK........KjjjjjjjjjK...",
    "KjjHHHHHHHKK.......KjjjjjjjjjK...",
    "KjHHHHHHHHHHK......KjjjjjjjjjK...",
    ".KHHHHHjHHHHHK.....KjjjjjjjjjK...",
    ".KjHHHHHjjHHHK.....KjjHHHHHHHKK..",
    "..KKjHHHHHHHK......KjHHHHHHHHHHK.",
    "....KKKKKKKK........KHHHHHjHHHHHK",
    "....................KjHHHHHjjHHHK",
    ".....................KKjHHHHHHHK.",
    ".......................KKKKKKKK.."
  ] };
  const longcoat = { x: 9, y: 9, rows: [
    "..........KKKKKKKKKKKK.KKKKKK..........",
    ".......KKKJOOOOOOOOOJJKJJJJJJKKKKKK....",
    "......KJOOOOOOOOOOOOOOJJJJJJJJJJJJJK...",
    "....KKOOOOOOOOOOOOOOOJJJJJJJJJJJJJJK...",
    "...KJOOOOOOOOOOOOOOOJJJJJJJJJJJJJJJK...",
    "..KJJOOOOOOTTTTTOOOJJJJJJJJJJJJJJJJJK..",
    ".KJJOOOOOTTOOOOOOOJJJJJJJJJJJJJJJJJJK..",
    ".KJJOOOOTOOOOOOOOOJJJJJJJJJIIJJJJJJJK..",
    "KJJJJOTTOOOOOOOOOJJJJJJJJJIIIIIJJJJJK..",
    "KJJJJTOOOOOOOOOOOJJJJJJJJJIIFIIIIJJJK..",
    "KJJJJJOOOOOOOOOOJJJJJJJJJIIIFFFIIIIJJK.",
    "KJJJJJJJOOOOOOOOJJJJJJJJJIIFFFFFFIIIIK.",
    "KHJJJOJJJOOOOOOJJJJJJJJJIIIFFFFFFFFIIK.",
    "KHJOOJJJJJJJOOOJJJJJJJJJIIIFFFFFFFFFIHK",
    "KJJOJJJJJHJJJJJJJJJJJJJIIIFFFFFFFFFFIHK",
    "KJOJJJJJJJHJJJJJJJJJJJIIIIFFFFFFFFFFIHK",
    "KJOJJJJJJJHJJJJJJJJJJIJJIFFFFFFFFFFFIJK",
    "KJJJJJJJJJHHJJJJJJJJJJJOJJFFFFFFFFFFIJK",
    "KJJJJJJJJJHHJJJIIIIIJOOJJJJFFFFFFFFIIJK",
    "KJJJJJJJJJHHIIIIIIIJJOJJJJJHFFFFFFFIIJK",
    "KHJJJJJJJJHHIIIIIIIJOJJJJJJJHFFFFFFIIK.",
    "KHJJJJJJJHHHHIIIIIIJOJJJJJJJHFFFFFFIIK.",
    ".KHJHHHHHHHHHHIIIIIJJJJJJJJJHHFFFFIIK..",
    ".KHHHHHHHHHHjjjHIIIJJJJJJJJJHHFFFIIIK..",
    "..KjHHHHJHJJHKjjjjIJJJJJJJJJHHFIIIIK...",
    "..KjjHHHHjHHjHKKKjjHJJJJJJJJHHIIIIIK...",
    "...KjjjHHjHHjjK..KKHJJJJJJJHHHIIIIK....",
    "....KjjjjjjjjK.....KHJHHHHHHHHIJKK.....",
    ".....KKKjjjjK......KHHHHHHHHHHKK.......",
    "........KKKK........KjHHHHJHJJHK.......",
    "....................KjjHHHHjHHjHK......",
    ".....................KjjjHHjHHjjK......",
    "......................KjjjjjjjjK.......",
    ".......................KKKjjjjK........",
    "..........................KKKK........."
  ] };
  const head = { x: 26, y: -1, rows: [
    "...........KKKKKKKKKKK...........",
    ".........KKOOTTOOOOOOJKK.........",
    ".......KKTTTTTTTTTOOOOOJKKK......",
    "....KKKOTTTTTTTTTTTOOOOOOOOK.....",
    "..KKOOOTTTTTTTTOOOOOOOOOOOOJK....",
    ".KOOOOOOJTTOOOOOOOOOOOOOOOOJJK...",
    "KOOOOOOOJOOOTTTTTTTOOOOOOOHHHK...",
    "KOOHHHHHOOOTOOOOOOOOOOOOOOOOHJK..",
    "KOHHHHHOOTTOOOOOOOOOOOOOOOOOOJK..",
    "KJHHHHOOTOOOOOOOOOOOOOOOOOKKOJHK.",
    "KJHHHHOOOOOOOOOOOOOOOOOOOKKWKOHK.",
    ".KHHHOOOOOOOKKKOOOOOOOOOOKKKKOHK.",
    ".KOOHOOOOOOKKWWKOIIIIIIIOKJJKOHK.",
    ".KOOOOOOOOOKKWWKIIFFFFFFFFKKOOHK.",
    ".KOOOOOOOOIKKKKKFFFFDDDDDFFFFJHK.",
    ".KJOOOOOOIIKJJJKFFFDBBBBDDFFFFHDD",
    ".KJJOOOIIIIIKKKFFFDDWWDDDDFFDDDK.",
    ".KJJJODDDDDpFFFFFFFDDKKKKFDDFFFFK",
    "..KJJJIppppDDDDDFFFFKKKKFFFFFFFFK",
    "..KJJIIIIIIFFFFFFFFFFKKFFFDDDDDDD",
    "...KJIIIIIDDDDDFFDFFDKDFFDFFFFFFK",
    "....DDDDDDIFFFFFFFDDDFDDDFDDFFFK.",
    ".....KIIIIIIFFDDFFFFFFFFFFFFDDK..",
    "......KIIIDDDDFFFFFFFFFFFFFFFKDD.",
    ".......DDDIIIIFFFFFFFFFFFFFFK....",
    "........KKIIIIIIFFFFFFFFFKKK.....",
    "..........KKKIIIIIIIKKKKK........",
    ".............KKKKKKK............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 20, 1, 1);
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
    const sniff=pulse(t,4,9,10,15)+pulse(t,15,19,21,28);
    for(const edge of [true,false])each(brush,(x,y,c)=>{
      if(c==="K")return;
      const wave=3*Math.sin((t-x*.6)*Math.PI/24);
      const v=y+Math.round(wave*Math.max(0,17-x)/17);
      if(edge)disc("K",x,v,1);
      else dot(x,v,c);
    });
    paint(far);
    paint(longcoat);
    paint(head,Math.round(sniff),1-Math.round(3*sniff));
    return canvas;
  };
})();
return riverotter_iso;
},
function(){
const seal_plain_iso = (() => {
  // アザラシ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291a2b", D: "#453043", B: "#675a70", S: "#8c97b6",
    A: "#afbfda", C: "#deeaf8", W: "#fffefa", p: "#ffafa9"
  };
  const flukes = { x: -4, y: 7, rows: [
    "...ACCCCA...............",
    "..ACWWCCCCA.............",
    "..ACCCWWCCCA............",
    "..AACCCCWCCCCA..........",
    "..AACCCCCWWCCCA.........",
    "...AACCCCCCWCCCA........",
    "...AAACCCCCCCCCA........",
    "...SAACCCCCCCCCCA.......",
    "....SAACCCCCCCCCCA......",
    "....SAAAAAAACCCCCA......",
    "...ACCCCCCCCCCCACCA.....",
    ".AACCCWWWWWCCCCCCAA.....",
    ".ACWWWCCCCCCCCCCCCASS...",
    "AACCCCCCAAACCCCCCCCASSS.",
    "AAACCAAACCCAAACCCCCAASSS",
    "SAAACCCCCCCCCCCCCCAAASS.",
    ".SAAAACCCCCCCCCCCAAASS..",
    ".SSAAAAAAAAAAAAAAAAAS...",
    "...SSAAAAAAAAAAAAASS....",
    "....SSSSSAAAAASSSSS.....",
    ".......SSSSSSSSS........"
  ] };
  const farFin = { x: 36, y: 24, rows: [
    "..KKKKKKK................",
    ".KAAAAAAAKK..............",
    "KSAAAAAAAAAKK............",
    "KSAAAAAAAAAAAKK..........",
    ".KSAAAAAAAAAAAAKK........",
    ".KSSAAAAAACCAAAAAK.......",
    "..KSSAAAAAAACCCAAAK......",
    "...KSSAAAAAAAAACCAAK.....",
    "....KSSAAAAAAAAAACAAK....",
    ".....KSSAAAAAAAAAACAAK...",
    "......KSSSAAAAAAAAACAAK..",
    ".......KSSSSAAAAAAAACAAK.",
    "........KKSSSSAAAAAAAAAK.",
    "..........KKSSSSAAAAAAASK",
    "............KKSSSSSSSSSSK",
    "..............KKKSSSSSSK.",
    ".................KKKKKK.."
  ] };
  const pelt = { x: 6, y: -1, rows: [
    "................................KKKKKKKKKKK...........",
    "..............................KKWWWWWWWWWWWKK.........",
    "............................KKWWWWWWWWWWWWWWWKK.......",
    "...........................KWWWWWWWWWWWWWWWWWWCK......",
    "..........................KWWWWWWWWWWWWWWWWWWWWCK.....",
    ".........................KWWWWWWWWWWWWWWWWWWWWWWCK....",
    "........................KWWWWWWWWWWWWWWWWWWWWWWWCCK...",
    ".......................KWWWWWWWWWWWWWWWWWWWWWWWWCCCK..",
    ".......................KWWWWWWWWWWWWWWWWWWWWWWWWCCCK..",
    "......................KWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.",
    "......................KWWWWWWWWWWWWWWWWWWWWWWWWWCCCCK.",
    ".....................KWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK",
    "............KKKKKKKKKKWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCAK",
    ".........KKKCWWWWWWWWAWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAK",
    ".......KKCWWWWWWWWAAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAK",
    ".....KKCCCCCCCCCCCCCCAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "....KCCCCCCCCCWWWCCAAAWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAK",
    "...KCCCCCCCWWWCCCCCAAAWWWWWWWWWWWWWWWWWDDDDWWWWWWWWWWK",
    "..KCCCCCCWWCCSSSSCCAAAWWWWWWWWWWWWWWWWDBBBDDWWWWppppWK",
    "..KCCCCWWCCCSSSSSCCCCACWWWWWWWWWWWWWWWWDDDDWWWWWppppWK",
    ".KCCCWWCCCCCSSSSCCCCCAACWWppppppWWWWWWWWKKWWWWWWWWWWWK",
    ".KCCCCCCAACCCCCCCCSSSAACWWppppppWWWWWWWDDDWWWBBBWWWWWK",
    "KACCCCCAAACCCCCCCSSSSACCWWWWWWWWWBBBWWDDWDDWWWWWBBBWCK",
    ".KACCCCAACCCCCCCSSSSSSCCWWWWWBBBBWWWWWWWWWWWWBWWWWWWK.",
    "..KCCCCCCCCCAAACSSSSSSCCCWWWWWWWWWWBBWWWWWWWWWBBWWWCK.",
    "..KACCCACCCAAAAAWWSSSWCCCWWWWWWWWBBWWWWWWWWWWWWWBWCK..",
    "...KACAAACCCAAAWWWWWWWWCCCWWWWWBBWWWWWWWWWWWWWWWWCK...",
    "....KACACCCCCCWWWWAWWWWCCCCCWWWWWWWWWWWWWWWWWWWCCK....",
    "....KCACCCCCWWWWWAAAWWWWCCCCCCWWWWWWWWWWWWWWCCCCK.....",
    ".....KAAACCCWWWWWWAWWWWWWWCCCCCCCCWWWWWWCCCCCCKK......",
    "......KAAAACCWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCKK........",
    ".......KAAAAACWWWWWWWWWWWWWWWWACCCCCCCCCAACAK.........",
    "........KKAAAAAWWWWWWWWWWWWWWWWWWAAAAAAWWCCK..........",
    "..........KAAAAAWWWWWWWWWWWWWWWWWWWWWWWWCCAK..........",
    "...........KKAAAAAWWWWWWWWWWWWWWWWWWWWWWAAK...........",
    ".............KKAAAAAWWWWWWWWWWWWWWWWWWAAKK............",
    "...............KKAAAAAAWWWWWWWWWWWWWAAKK..............",
    ".................KKKKAAAAAAAAAAAAAAKKK................",
    ".....................KKKKAAAKKKKKKK...................",
    ".........................KKK.........................."
  ] };
  const open = { x: 36, y: 11, rows: [
    "................KK.",
    ".KKK...........KKWK",
    "KKWWK..........KKKK",
    "KKWWK..........KBBK",
    "KKKKK...........KK.",
    "KBBBK..............",
    ".KKK..............."
  ] };
  const shut = { x: 35, y: 15, rows: [
    "D....D.........D...D",
    "DD..DD.........DD.DD",
    ".DDDD...........DDD."
  ] };
  const fin = { x: 20, y: 23, rows: [
    "............CCCC...",
    "..........CCCCCCA..",
    ".........CCCWCCCC..",
    "........CCWWWWCCCS.",
    ".......CCWWWWWCCAS.",
    ".....KCCWWWWWCCCASK",
    "....KCCWWWWWWCCCASK",
    "...KACWWWWWWCCCAASK",
    "...KCWWWWWWWCCCASK.",
    "..KACWWWWWWCCCAASK.",
    "..KCWWWWWWCCCCASK..",
    ".KACWWWWWACCCAASK..",
    ".KAWWWWWCACCAASK...",
    "KSCWWWWCACCAASSK...",
    "KSCCWCAACCAASSK....",
    "KSACCACCCAASSK.....",
    "KSACCCCAAASSK......",
    "KSAAAAAAASSK.......",
    ".KSSAASSSSK........",
    "..KSSSSSKK.........",
    "...KKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 20, 1, 1);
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
  function disc(color, x, y, rx, ry = rx) {
    for (let j = -ry; j <= ry; j++) {
      for (let i = -rx; i <= rx; i++) {
        if (i*i*ry*ry + j*j*rx*rx <= rx*rx*ry*ry) dot(x+i, y+j, color);
      }
    }
  }
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    const flick=pulse(t,5,11,12,18)+.74*pulse(t,18,23,24,31);
    for(const edge of [true,false])each(flukes,(x,y,c)=>{
      const up=Math.round(flick*Math.max(0,15-x)*.48);
      const u=x+1+Math.round(1.5*flick);
      if(edge)disc("K",u,y-up,1);
      else dot(u,y-up,c);
    });
    paint(farFin);
    paint(pelt);
    paint(t===7||(t>33&&t<37)?shut:open);
    paint(fin);
    return canvas;
  };
})();
return seal_plain_iso;
},
function(){
const redpanda_plain_iso = (() => {
  // レッサーパンダ　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#291929", D: "#35202b", B: "#482d36", S: "#6b4141",
    W: "#fffef8", O: "#df4d20", H: "#902e1c", T: "#ff8735",
    F: "#fff3cb", I: "#ffc78a", J: "#bb3921"
  };
  const tail = { x: 1, y: -4, rows: [
    "......KKKKK......................",
    ".....KTTTTTK.....................",
    "...KKHTTHHHHKK...................",
    "..KHHHHHHHHHHHK..................",
    "..KHHHHTTTTHHHK..................",
    ".KHHHTTHHHHHHTTK.................",
    ".KOOTHHHHHHTTTTK.................",
    "KOOOOTTTTTTTTTTTK................",
    "KOOOOTTTTTTTTTTHK................",
    "KOOOOTTTTTTTTTHHK................",
    "KHOOOTTTTTTTHHHHK................",
    "KHHHOTTTTTHHHHHHK................",
    "KHHHHHHHHHHHHHHTK................",
    "KHHHHHHHHHHHHHTTK................",
    "KHHHHHHHHHHHHTTTK................",
    "KOOHHHHHHHHHTTTTK................",
    "KHHHHHHHHTTTTTTTTK...............",
    "KHHHHHTTTTTTTTTTTTKKKKK..........",
    ".KHOOTTTTTTTTTTTTTHHHHHKKKK......",
    ".KOOOTTTTTTTTTTHHHHHHHHHHHHK.....",
    "..KOOTTTTTTTHHHHHHHHHHHHHHTTKK...",
    "..KOOTTTHHHHHHHHHHHHHHHTTTTTTTK..",
    "...KOHHHHHHHHHHHHHHHTTTTTTTTTTK..",
    "...KHHHHHHHHHHHHHTTTTTTTTTTTTTTK.",
    "....KHHHHHHHHHTTTTTTTTTTTTTTTHHK.",
    "....KHHHHHHTTTTTTTTTTTTTTTHHHHHHK",
    ".....KHHTTHTTTTTTTTTTTTHHHHHHHHHK",
    ".....KTTTTTHTTTTTTTHHHHHHHHHHHHHK",
    "......KTTTTTHTTTHHHHHHHHHHHHHHHK.",
    ".......KKTTTTHHHHHHHHHHHHHHHTTTK.",
    ".........KKHHHHHHHHHHHHHHTTTTTK..",
    "...........KKHHHHHHHHHTTTTTTTTK..",
    ".............KKHHHHTTTTTTTTTKK...",
    "...............KKKKKTTTTTTKK.....",
    "....................KKKKKK......."
  ] };
  const body = { x: 11, y: 9, rows: [
    ".............KKKKKKKKKK........................",
    ".........KKKKOOOOOOOOOOKKKKK...................",
    ".......KKOOOOOTTTTTTTTTTTTTTKKK................",
    "......KOOOTTTTTTIIIITTTTTTTTTTTK...............",
    "....KKOOTTTTIIIITTTTTTTTTTTTTTTTKK.............",
    "...KOOTTTTIITTTTTTTTTTTTTTTTTTTTTOK............",
    "..KOOTTTIITTTTTTTTTTTTTTTTTTTTTTTOOK...........",
    "..KOTTTITTTTTTTTTTTTTTTTTTTTTTTTTOOOK..........",
    ".KOOTTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOK.........",
    ".KOOTTTTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOK........",
    ".KOOOTTTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOK........",
    ".KOOOTTTTTTTTTTTTTTTTTTTTTTOOOOOOOOOOOOK.......",
    ".KHOOOTOOTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOHK......",
    ".KHOOOOTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHK......",
    ".KHHOOOOTOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHK.....",
    ".KBHHOOOOTTTTOOOOOOOOOOOOOOOOOOOOOOOOOHHHK.....",
    ".KBHHHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHK.....",
    ".KBBBBBBOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHK.....",
    ".KBBBBBBBOOOOOOOOOOOOOOOOOOOOOOOOOOHHHHHHDK....",
    ".KBBBBBBBBDOOOOOOOOOOOOOOOOOOOOOOOHHHHHHDDK....",
    "KBBBBBBBBBBDHOOOOOOOOOOOOOOOOOOOHHHHHHHHDDK....",
    "KBBBBBBBBBBBHHHHHHOOOOOOOOOOHHHHHHHHHHHDDDDK...",
    "KBBBBBBBBBBBDHHHHHHHHHHBBBBHHHHHHHHHHHDDDDDK...",
    "KBBBSSBBBBBBDHHHHHHHHBBBBBBBHHHHHHHHDDDDDDDK...",
    "KBBSSSBBBBBBDBBHHHHHHBBBBBBBBDHHHHDDDDDDDDDK...",
    "KBBSSSBBBBBBDDBBBBBHBBBBBBBBBBDDDDDDDDDDDBDK...",
    "KBBSSSBBBBBBDDBBBBBBBBBBBBBBBBBDDDDDDDDDDBDK...",
    "KBBSSBBBBBBBDDDDBBBBBBBBBBBBBBBDDDDDDDDDBBDK...",
    ".KBBBBBBBBBBDDDDDDDDBBBSSBBBBBBDDDDDDDBBBBDK...",
    ".KDBBBBBBBBDDDDDDDDDBBSSSBBBBBBDDDDDBBBBBBDK...",
    ".KDBBBBBBBBBBDDDDDDDBBSSSBBBBBBDDKDBBDDDDDDK...",
    ".KBBBBSSBSBSBBBDDDDDBBSSSBBBBBBDDKDDDDDDDDDDKK.",
    "..KBBBBBDBDBBBDDDDDDBBSSBBBBBBBDDKDDDDDDDDDDDDK",
    "..KBBBBBDBDBBBBDDDKKKBBBBBBBBBBDDKDDDDDDDDDDDDK",
    "...KBBBBBBBBBBKKKK..KDBBBBBBBBDDDKDDDDDDDDDDDDK",
    "....KKBBBBBBBK......KDBBBBBBBBBBK.KDBDDDDDDDDDK",
    "......KKKKKKK.......KBBBBSSBSBSBBKKDDDDDDDDDKK.",
    ".....................KBBBBBDBDBBBK.KKDDDKKKK...",
    ".....................KBBBBBDBDBBBBK..KKK.......",
    "......................KBBBBBBBBBBK.............",
    ".......................KKBBBBBBBK..............",
    ".........................KKKKKKK..............."
  ] };
  const mask = { x: 18, y: -3, rows: [
    "..............................KKKKK.........",
    "............................KKIFFFIKK.......",
    "...........................KIFFFFFFFFK......",
    ".....KKKKK................KIFFFFFFFFFFK.....",
    "...KKIFFFIKK..............KIFFFFFDDFFFFK....",
    "..KIFFFFFFFFK.....KKKKKKKKIFFFFDDBDDDFFIK...",
    ".KIFFFFFFFFFFK.KKKTTTTTTTTTTTFDBBDBDDDFFK...",
    ".KIFFFFFDDFFFFKTTTTTTTTTTTTTTTTODDDBDDDFIK..",
    "KIFFFFDDBDDDFTTTTTTTTTTTTTTTTTTTOODDBDDFIK..",
    "KIFFFDBBDBDDTTTTTTTTTTTTIIITTTTTTOODDDDFIK..",
    "KIFFFDDDDDBTTTTTTTTTTIIITTTIITTTTOOODDDFIK..",
    "KIFFFDDDDDTTTTTTTTTTTTTTOOOOTTTTTTOOODDFIK..",
    "KIFFFDDDDTTTTTTTTTOOOOOOOOOOOOOOOFFFFJDIIK..",
    "KIFFFDDDTTTTTTTOOOOOOOOOOOOOOOOOFFFFFFJIIK..",
    "KIIFFDDTTTTTTOOOOFFFFFOOOOOOOOOOFFFFFFFJK...",
    ".KIFFFDTTTTOOOOFFFFFFFFOOOOOOOOOOFFFFFFJK...",
    ".KIIFFTTTTOJOOOFFFFFFFOOOOOOOOOOOHFFFFHHHK..",
    "..KIIFTTOJJOOOFFFFFFFFHOOOOOOOOOHHHHHHHHOK..",
    "...KIITOJOOOOOHFFFFFHHHHOOOOOOOOHHHHHHHHHOK.",
    "....KIOOJIIIOOHHHHHHHHHHHOOOOOOHHHHHHHHHHIK.",
    "....KIIJIIIIIHHHHHHHHHHHHHOOOOOHHHHHHHHHHHOK",
    "....KIIIIIIIHHHHHHHHHHHHHHHOOOHHHHHHHHHHHHOK",
    "....KIIIIFFFHHHHHHHHHHHHHHFFFFFHHHHHHHHHHHOK",
    "...KIIFFFFFHHHHHHHHHHHHHFWWWWWWWFHHHHHHHHFIK",
    "...KFFFFFFFFHHHHHHHHHHFFWWDDDDWWWFFHHHHHHFFK",
    "...KIFFFFFFFFFHHHHHHHHFWWDBBBBDWWWFHHHHHFFFK",
    "...KIFFFFFFFFFFFHHHHHFWWWDKKKKDWWWWFHHHHFFIK",
    "...KIIFFFFFFFFFHHHHHHFWWWWKKKKWWWWWFHHHFFIIK",
    "..KIIIFFFFFFFFHHHHHHHFWWWWWKKWWWWWWFHHHFIIK.",
    "..KIIIIFFFFFFFFHHHHHHFFWWWDDDWWWWWFFHHFIIK..",
    "..KIIIIIIFFFFFFFHHHHIFFFWDDWDDWWWFFFIIIIK...",
    "...KKKKIIIIFFFFFFHFIIIFFFWWWWWWWFFFIIIIK....",
    ".......KIIIIIIFFFFIIIIFFFFFFFFFFFFFIIIK.....",
    "........KIIIIIIIFFIIIIIIFFFFFFFFFIIIIIIK....",
    ".........KKIIIIIIIIIIIIIIIFFFFFIIIIIIKK.....",
    "...........KKKIIIIIIIIIIIIIIIIIIIIIKK.......",
    "..............KKKIIIIIIIIIIIIIIIKKK.........",
    ".................KKKKKKIIIIIIIKK............",
    ".......................KKKKKKK.............."
  ] };
  const eyes = { x: 36, y: 15, rows: [
    "................KK.",
    ".KKK...........KKWK",
    "KKWWK..........KKKK",
    "KKWWK..........KJJK",
    "KKKKK...........KK.",
    "KJJJK..............",
    ".KKK..............."
  ] };
  const blink = { x: 35, y: 17, rows: [
    "................KKKK.",
    ".KKKK..........KK..KK",
    "KK..KK...............",
    "K....K..............."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 18, 1, 1);
  }
  function bend(part, shift, dy = 0) {
    part.rows.forEach((row, j) => {
      const left = part.x + Math.round(shift(j,part.y+j));
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") dot(left+i, part.y+j+dy, row[i]);
      }
    });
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
    const phase=t*Math.PI/28;
    bend(tail,(j,y)=>Math.sin(phase)*Math.max(20-y,0)*.19,Math.round(Math.sin(phase+.6)*3));
    paint(body);
    paint(mask);
    paint(t===19||t===20||t===42?blink:eyes);
    return canvas;
  };
})();
return redpanda_plain_iso;
}
]);
