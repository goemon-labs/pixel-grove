window.pixelBatch("1541-iso",[
function(){
const projector_iso = (() => {
  // プロジェクター　52コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", b: "#1552af",
    a: "#15295e", c: "#148cef", X: "#1adac3", d: "#4dcfff",
    n: "#a6f2ff"
  };
  const caseBody = { x: -31, y: -25, rows: [
    "........................................KKKKKKKK...............",
    "...................................KKKKKWWWWWWWWKK.............",
    "................................KKKCAWWWWWACWWWWWWKK...........",
    "...........................KKKKKWWAWWAAAAAAAAWWWWWWWKK.........",
    ".......................KKKKWWWWWWAAAAAAAAAAAAAWWWWWWWWKK.......",
    "...................KKKKWWWWWWWWWWSAAAAAAAAAAADWWWWWWWWWWKK.....",
    "..............KKKKKWWWWWWWWWWWWWDSAAAAAAAAAABDDWWWWWWWWWWWKK...",
    "..........KKKKWWWWWWWWWWWWWWWWWDDBAAAAAAASSSBDDDWWWWWWWWWWWWK..",
    "......KKKKWWWWWWWWWWWWWWWWWWWWWDDBSAAAAAASSSDDDDWWWWWWWWWWWWWK.",
    "...KKKWWWWWWWWWWWWWWWWWWWWWWWWWDDDSSSSSSSBBDDDDDWWWWWWWWWWWWWK.",
    "..KWWWWWWWWWWWWWWWWWWSSSWWWWWWWWDDDSSSSSSBBDDDDWWWWWWWWWWCCCWK.",
    ".KWWWWWWWWWWWWWSSXXSSSSSSSWWWWWWWWDDDDDDDDDDDWWWWWWCCCCCCCCCCCK",
    "KCWWWWWWWWWWSSXXXSSSSSSSSSSWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCK",
    "KCCCWWWWWWWWWSSSSSSSSSSSWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCK",
    "KCCCCCWWWWWWWWWSSSSWWWWWWWWWWWWWWCCCCCCCCCCCBBBBBCCCCCCCCCSSSBK",
    "KSCCCCCCWWWWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCBBBBBBBBBBBSSSSSSCCCBK",
    "KASSCCCCCCWWWWWWWWWWWCCCCCCCCCCCCCCCCCCBBBBBDDSSSSSBBBCCCCCCCBK",
    "KAAASSCCCCCCWWWCCCCCCCCCCCCCCCCCCCCCCCBBBBDDSSSSSSSSSSBCCCCCCBK",
    "KAAAAASSCCCCCCCCCCCCCCCCCCCCCCCCCCSSSBBBDDSSAAAAAAAASSSBCCCCCBK",
    "KAAAAAAASSCCCCCCCCCCCCCCCCCCSSSSSSCCBBBDDSSAKKKKKKKKKSSSBCCCCBK",
    "KAAAAAAAAASSCCCCCCCCCCSSSSSSCCCCCCCCBBDDSAAKKKKKKKKKKKKSSCCCCBK",
    "KAAACASAAAAASSSSSSSSSSCCCCCCCCCCCCCBBBDSASKKKKKKKKKKKKKKSSCCCBK",
    "KAAACASAAAAAACCCCCCCCCCCCCCCCCCCCCCBBDDSSKKKKKKKKKKKKKKKSSCCCBK",
    "KAAACASAAAAAACCWCCCCCCCCCCCCCCCCCCCBBDSSKKKKKKKKKKKKKKKKKSSCCBK",
    "KAAACASAAAAAACCWCCCCCCCCCCCCCCCBBBBBDDSSKKKKKKKKKKKKKKKKKSSCCBK",
    "KAAACASAAAAAACCWCCCCCCCBBBBBBBBDDDBBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCBBBBDDDDDDDDCCCBBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCDDDDCCCCCCCCBBBBBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCCCCCBBBBBBBBDDDBBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCBBBBDDDDDDDDCCCCBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCDDDDCCCCCCCCBBBBBDDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCCCCCBBBBBBBBDDDDBBDSKKKKKKKKKKKKKKKKKKKSCCBK",
    "KAAACASAAAAAACCWCCCBBBBDDDDDDDDCCCCCBDDSKKKKKKKKKKKKKKKKKSCCCBK",
    "KAAACASAAAAAACCWCCCDDDDCCCCCCCCBBBBCBBDSKKKKKKKKKKKKKKKKKSCCCBK",
    "KAAACASAAAAAACCWCCCCCCCBBBBBBBBDDDDCCBDDSKKKKKKKKKKKKKKKSCCCBBK",
    "KAAAAASAAAAAACCWCCCBBBBDDDDDDDDCCCCCCCBDDKKKKKKKKKKKKKKSCCCBBK.",
    "KBAAAASAAAAAACCWCCCDDDDCCCCCCCCCCCCCCCCBDDKKKKKKKKKKKKSCCBBBK..",
    "KBBBAAAAAAAAACCWCCCCCCCCCCCCCCCWWWWWCCCCCBDSKKKKKKKKKBBBBBBK...",
    ".KBBBAAAAAAAACCWWCCCCCCWWWWWWWWCCCCCCCCCCCBBDDKKKKSBBBBBBBK....",
    "..KKBBBAAAAAACCCCWWWWWWCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBBDKKK.....",
    "....KBBBBAAAACCCCCCCCCCCCCCCBBBBBBBBBBBBBBBBBBBBDDDDDDK........",
    ".....KKBBBBAACCCCCCCCBBBBBBBBBBBBBBBBBBBBKKKKKKDDDDDDK.........",
    ".......KBBBBBBBBBBBBBBBBBBBBBBBBBBKKKKKKK......KKKKKK..........",
    "........KKBBBBBBBBBBBBBBBBBBKKKKKK.............................",
    "..........KKDDBBBBBBBKKKKKKK...................................",
    "............KDDDDDDKK..........................................",
    ".............KKKKKK............................................"
  ] };
  const glass = { x: -9, y: -9, rows: [
    "......KKKKKKK......",
    "....KKcccccccKK....",
    "...KcdnndcccccbK...",
    "..KcWWWndccaccbbK..",
    "..KnWWWnddccaacbK..",
    ".KcnWWWdddcccacbbK.",
    ".KcnnddddccccbabbK.",
    "KcccddddcccccbaabaK",
    "KcccccccccccbbaabaK",
    "KcccccccccccbaaaaaK",
    "KccccccccccbbaaaaaK",
    "KbcacccccbbbaaaaaaK",
    ".KbcabbbbbaaaaadaK.",
    ".KbbbaaaaaaaaadaaK.",
    "..KbbaaaaaaaadaaK..",
    "..KabbbaaaaadaaaK..",
    "...KaaaaaaaaaaaK...",
    "....KKaaaaaaaKK....",
    "......KKKKKKK......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 41, 1, 1);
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
    const t = frame % 52;
    const focus=pulse(t,4,20,27,42);
    paint(caseBody);
    for(let i=0;i<11;i++){
      const ridge=(i+Math.round(6*focus))%3===0;
      const y=-19-Math.floor((i-5)**2/16);
      dot(i+3,y,ridge?"W":"A");
      dot(i+3,y+1,ridge?"A":"B");
    }
    paint(glass,17,3);
    if(focus){
      disc(focus>.45?"d":"c",17,3,Math.round(6*focus));
      disc(focus>.75?"n":"d",17,3,Math.round(5*focus));
      if(focus>.75)shine(17,3,3);
      dot(21,7,"W");
    }
    return canvas;
  };
})();
return projector_iso;
},
function(){
const intercom_iso = (() => {
  // インターホン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", R: "#f33743",
    b: "#455173", a: "#1b2b61", c: "#198be8", Z: "#098d9d",
    X: "#2dd1c5", d: "#55cdff", z: "#9dffeb"
  };
  const intercom = { x: -22, y: -33, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK...",
    "...KBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSK..",
    "..KSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSK.",
    ".KSSSSSSACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCASSK",
    "KBBSSSSACCCAAAAAAAAAAAAAAAAAAAAAAAAAAASSCAK.",
    "KBBBSSACCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSCAK",
    "KBBBBSAWCAAADDDDDDDDDDDDDDDDDDDDDDDDDAAASSAK",
    "KBBBBBAWCAADDKKKKKKKKKBBBBBKKKKKKKKKDDAASSAK",
    "KBBBBBAWCADDKKKKKKKBBBBBBBBBBBKKKKKKKDDASSBK",
    "KBBSBBAWCADKKKKKKKBBBDDDDDDDBBBKKKKKKKDASSBK",
    "KBBABBAWCADKKKKKKBBDDDddddcDDDBBKKKRKKDASSBK",
    "KBBABBAWCADKKKKKBBDDdddddddccDDBBKKKKKDASSBK",
    "KBBABBAWCADKKKKBBDDdddDDDDDdcbDDBBKKKKDASSBK",
    "KBBABBAWCADKKKKBBDdWWWWWccDDccbDBBKKKKDASSBK",
    "KBBABBAWCADKKKKBDDdWWWWWcccDDcbDDBKKKKDASSBK",
    "KBBABBAWCADKKKBBDddWWWWWcccaDDbaDBBKKKDASSBK",
    "KBBABBAWCADKKKBBDddDcccccccaaDbaDBBKKKDASSBK",
    "KBBABBAWCADKKKBBDcdDcccccccaaDaaDBBKKKDASSBK",
    "KBBABBAWCADKKKBBDcdDccccccaaaDaaDBBKKKDASSBK",
    "KBBABBAWCADKKKBBDbcDDcccaaaaDDaaDBBKKKDASSBK",
    "KBBABBAWCADKKKKBDDccDDaaaaaDDdaDDBKKKKDASSBK",
    "KBBABBAWCADKKKKBBDbbbDDaaaDDdaaDBBKKKKDASSBK",
    "KBBABBAWCADKKKKBBDDabbDDDDDdaaDDBBKKKKDASSBK",
    "KBBABBAWCADKKKKKBBDDaaaaaaaaaDDBBKKKKKDASSBK",
    "KBBSBBAWCADKKKKKKBBDDDaaaaaDDDBBKKKKKKDASSBK",
    "KBBSBBAWCADKKKKKKKBBBDDDDDDDBBBKKKKKKKDASSBK",
    "KBBSBBAWCADDKKKKKKKBBBBBBBBBBBKKKKKKKDDASSBK",
    "KBBSBBAWCADDDKKKKKKKKKBBBBBKKKKKKKKKDDDASSBK",
    "KBBSBBAWCAADDDDDDDDDDDDDDDDDDDDDDDDDDDAASSBK",
    "KBBSBBAWCAAADDDDDDDDDDDDDDDDDDDDDDDDDAAASSBK",
    "KBBSBBAWCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBK",
    "KBBSBBAWCAAAADDDDDDDDDDDDDDDDDDDDDDDAAAASSBK",
    "KBBSBBAWCAAADDBBBBBBBBBBBBBBBBBBBBBDDAAASSBK",
    "KBBSBBAWCAADDBBBBBBBBBBBBBBBBBBBBBBBDDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBSBBAWCAADBBBBBBBBBBBBBBBBBBBBBBBBBDAASSBK",
    "KBBBBBAWCAADDBBBBBBBBBBBBBBBBBBBBBBBDDAASSBK",
    "KBBBBBAWCAAADDBBBBBBBBBBBBBBBBBBBBBDDAAASSBK",
    "KBBBBBACWSAAADDDDDDDDDDDDDDDDDDDDDDDAAASSSAK",
    "KDBBBBACWSSAAAAAAAAAAAAAAAAAAAAAAAAAAASSSSAK",
    "KDDBBBBACWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAK.",
    ".KDDBBBBACCSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAK..",
    "..KDDDDDDAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAK...",
    "...KDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK....",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };
  const button = { x: -8, y: 11, rows: [
    "...DDDDDDDDDDDDDDD...",
    "..DWWWWWWWWWWWWWWWD..",
    ".DWWWWWWWWWWWWWWWWWD.",
    "DCWWWWWWWWWWWWWWWWWCD",
    "DCCCCCCCCCCCCCCCCCCCD",
    "DCCCCCCCCCCCCCCCCCCCD",
    "DCCCCCCCCCCCCCCCCCCCD",
    "DCCCCCCCCCCCCCCCCCCCD",
    "DSCCCCCCCCCCCCCCCCCSD",
    "DSAAAAAAAAAAAAAAAASSD",
    ".DSSSSSSSSSSSSSSSSSD.",
    "..DSSSSSSSSSSSSSSSD..",
    "...DDDDDDDDDDDDDDD..."
  ] };
  const speaker = { x: -8, y: 0, rows: [
    ".DDDDDDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCCCCCC.",
    ".DDDDDDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCCCCCC.",
    ".DDDDDDDDDDDDDDDDDDD.",
    "CDDDDDDDDDDDDDDDDDDDC",
    ".CCCCCCCCCCCCCCCCCCC."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 41, 1, 1);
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
  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const tone=pulse(t,8,13,24,37);
    paint(intercom);
    paint(speaker);
    for(let y=10;y<=24;y++)line(tone>.7?"X":tone>.3?"Z":"B",-9,y,13,y);
    const down=Math.round(2*pulse(t,4,11,14,19));
    paint(button,0,down);
    if(tone>.65){
      line("z",-6,10,10,10);
      dot(13,-22,"W");
    }
    return canvas;
  };
})();
return intercom_iso;
},
function(){
const smokealarm_iso = (() => {
  // 火災報知器　46コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", R: "#f33743",
    E: "#bd1734", P: "#ff7f7d"
  };
  const alarm = { x: -31, y: -24, rows: [
    "........................KKKKKKKKKKKKKKK........................",
    "..................KKKKKKWWWWWWWWWWWWWWWKKKKKK..................",
    "...............KKKWWWWWCCCCCCCCCCCCCCCCCWWWWWKKK...............",
    "............KKKWWWCCCWWWWWWWWWWWWWWWWWCCCCCCCWWWKKK............",
    ".........KKKWWCCWWWWWWWWWWWWWWWAAAAAAWWWWWWCCCCCCWWKKK.........",
    ".......KKWWCCWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAWCCCCCCWWKK.......",
    "......KWWCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAWWCCCCCWWK......",
    ".....KWCWWWWWWWWWWWWWWWWCCCCCCCCCCCCCCCWWWWWWWWAAAWCCCCCWK.....",
    "...KKWWWWWWWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCWWWWWAAWCCCCWKK...",
    "..KWWWWWWWWWWWWCCCCCCCCCAAAAAAAAAAAAAAACCCCCCCCCWWWWAACCCCWWK..",
    "..KCWWWWWWWWCCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCCWWWACCCCCK..",
    ".KWWWWWWWWCCCCCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACCCCCWWACCCCWK.",
    "KWWWWWWWCCCCAAAAAAAASSAAASSAAASSAAASSAAASSAAAAAAAAACCCCWACCCCWK",
    "KCWWWWCCCCAAAAAAAAASSDSASSDSASSDSASSDSASSDSAAAAAAAAAACCCCACCCCK",
    "KWWWWCCCAAAAAAAASSASDBDASDBDBSDBDBSDBDASDBDASSAAAAAAAAACCCACCCK",
    "KWWWCCAAAAAASSASSDSSDBDBSDBDASDBDASDBDASDBDSSDSASSAAAAAAACCCCCK",
    "KWWCCAAAAAASSDSSDBDSDBDASDBDASDBDASDBDASDBDSDBDSSDSAAAAAAACCCCK",
    "KWCCAAAASSASDBDSDBDSDBDASDBDASDBDASDBDASDBDSDBDSDBDASSAAAAACCCK",
    "KWCAAAASSDSSDBDSDBDSDBDWWWWWWWWWWWWWCCCCDBDSDBDSDBDSSDSAAAAACCK",
    "KCAAAASSDBDSDBDSDBWWWWWWWWWWWWWWWWWWWWWWWCCCDBDSDBDSDBDSAAAAACK",
    "KCAAASSDSBDSDBDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCSDBDSDBDDSAAAACK",
    "KCAASSDBDBDSDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCDSDBDBDSAAACK",
    "KAASSDSBDBDWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCDBDBDDSAAAK",
    "KAASDBDBDWWWWWWWWWWWWWWWWWAAAAAAAAAAAWWWWWWWWWWWWWCCCBDBDBDAAAK",
    "KAASSBDBWWWWWWWWWWWWWWWAAAABBBBBBBBBAAAAWWWWWWWWWWWCCCSBDBDAAAK",
    "KSSSDSDWWWWWWWWWWWWWWAAABBBBBBBBBBBBBBBAAAWWWWWWWWWWCCCCDBDSABK",
    "KSSDBDWWWWWWWWWWWWWWAABBBBBBBBBBBBBBBBBBBAAWWWWWWWWWWCCCSBDDABK",
    ".KSDBDWWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWWCCCCBDDAK.",
    ".KSDBWWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWWCCCCSDK..",
    ".KSDBWWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWWCCCCBDK..",
    ".KSDCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWCCCCCDK..",
    ".KSSCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWCCCCCSK..",
    "..KSCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWCCCCCK...",
    "...KCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWCCCCCK...",
    "...KCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBBBAWWWWWWWWCCCCCK...",
    "...KSCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBADDDDDWWWCCCCCSK...",
    "...KSCWWWWWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBBBDPPPPEDWWCCCCCSK...",
    "....KSCWWWCWWWWWWWWABBBBBBBBBBBBBBBBBBBBBBBDEEEEEEEDCCCCCSK....",
    "....KSSCWWWCCWWWWWWWAABBBBBBBBBBBBBBBBBBBAADEEEEEEEDCCCCSSK....",
    ".....KSCCWWWWCCWWWWWWAAABBBBBBBBBBBBBBBAAAWDEEEEEEEDCCCCSK.....",
    "......KSSCCWWWWCCCWWWWWAAAABBBBBBBBBAAAAWWWWDEEEEEDCCCSSK......",
    ".......KSSCCCWWWWWWWWWWWWWAAAAAAAAAAAWWWWWWWWDDDDDCCCSSK.......",
    "........KSSCCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCSSK........",
    ".........KSSSCCCCCWWWWWWWWWWWWWWWWWWWWWWWCCCCCCCCCSSSK.........",
    "..........KKSSSSCCCCCCCWWWWWWWWWWWWWCCCCCCCCCCCSSSSKK..........",
    "............KKSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSKK............",
    "..............KKSSSSSSSCCCCCCCCCCCCCCCCCSSSSSSSKK..............",
    "................KKKSSSSSSSSSSSSSSSSSSSSSSSSSKKK................",
    "...................KKKKKSSSSSSSSSSSSSSSKKKKK...................",
    "........................KKKKKKKKKKKKKKK........................"
  ] };
  const center = { x: -11, y: 3, rows: [
    ".....WWWWCCCCCWWWW.....",
    "...WWCWWWWWWWWWCCCWW...",
    "..WWWWWWWWWWWWWWWWCCW..",
    ".WWWWWWWWWWWWWWWWWWCCW.",
    "WWWWWWWWWWWWWWWWWWWWCWW",
    "WWWWWWWWWWWWWWWWWWWWWCC",
    "WWWWWWWWWWWWWWWWWWWWWCC",
    "WWWWWWWWWWWWWWWWWWWWWCS",
    "AWWWWWWWWWWWWWWWWWWWCSS",
    ".AWWCCWWWWWWWWWWWWWCSS.",
    "..AWWWCCWWWWWWWWWCCSS..",
    "...AACWWCCCCCCCCCASS...",
    ".....CCCCCCCAAAAAA....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 39, y + 39, 1, 1);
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
    const t = frame % 46;
    paint(alarm);
    const press=pulse(t,2,9,16,23);
    paint(center,0,-Math.round(2*press));
    const flash=pulse(t,7,10,13,16)+pulse(t,19,22,25,28);
    if(flash>0){
      for(let y=13;y<=15;y++)line("R",13,y,19,y);
      if(flash>.5)shine(16,14,1);
    }
    return canvas;
  };
})();
return smokealarm_iso;
},
function(){
const securitycamera_iso = (() => {
  // 防犯カメラ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", R: "#f33743",
    M: "#7a1536", Y: "#fff18b", q: "#151329", b: "#1552af",
    a: "#15295e", d: "#4dcfff"
  };
  const bracket = { x: -29, y: -2, rows: [
    "............................KKK.........",
    ".....KKK.................KKKqqqKKK......",
    "...KKCCCKK..............KqqqAAAqqqK.....",
    ".KKCCCCCCCKK...........KqCCCCCAAASqK....",
    "KWWCCCCCCCCCKK........KqCCCCCCCAAASqK...",
    "KBBWWCCCCCCCCCKK.....KqCCCCCCCCAAASSqK..",
    "KBBBBWWCCCCCCCWWK...KqCCCCBBBBBAAASSBqK.",
    "KBBBBBBWWCCCWWAAK...KqCCCBBCCABBAASSBqK.",
    "KBBBBBBBBWWWAAAAK..KqACCBBCCCCABBASSBBqK",
    "KBBBBBBBBBCAAAAAK..KqAACBCCCCDASBSSSBDqK",
    "KBBBBBCBBqqqAAAAK..KqAAABACCDASBBSSSBDqK",
    "KBBBBBCBqSSSqqAAK..KqAAABAADASSBBSSBBDqK",
    "KBBBBBCqSSCCCCqqKK.KqSAABBSSSSBBBSBBDDqK",
    "KBBBBBqSSSCCCWWCqqKKKqSSABBBBBBBSBBBDqK.",
    "KBBBBBqSSSCCCCCWWCqqKqSSSSBBBBBBBBBDDqK.",
    "KBBBBBqSSSSSCCCCCWWCqqSBSSSSSBBBBDDDqK..",
    "KBBBBBqDSSSSSSCCCCCWWCCCBBBBBBBBDDDqK...",
    "KBBBBBCqDSSSSSSSCCCCCWWCCDDDDDDDDDqK....",
    "KBBBBBCBqDSSSSSSSSCCCCCCCSSSDDDqqqK.....",
    "KBBBBBCBBqDDSSSSSSSSCCCCSSSSqqqKKK......",
    "KBBBBBCBBSqqDDSSSSSSSSSSSSSDqKK.........",
    "KBBBBBCBBSCAqqDDSSSSSSSSSSDqK...........",
    "KBBBBBCBBBCAAAqqDDSSSSSSSDqK............",
    "KBBBBBCBBBCAAAAAqqDDSSSSDqK.............",
    "KBBBBBCBBBCAAAAAKKqqDDDDqK..............",
    "KDDBBBCBBSCAAAAAK.KKqqqqK...............",
    "KDDDDBBBBSCAAAAAK...KKKK................",
    ".KKDDDDBBBCAAADDK.......................",
    "...KKDDDDBCADDDDK.......................",
    ".....KKDDDDDDDKK........................",
    ".......KKDDDKK..........................",
    ".........KKK............................"
  ] };
  const housing = { x: -30, y: -26, rows: [
    ".............KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "...........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWK.........",
    ".........KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAWKK.......",
    ".......KKWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAK......",
    "......KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAK.....",
    ".....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAK....",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAK...",
    "....KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAK..",
    "...KWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAK..",
    "..KWWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAK.",
    ".KWWWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAK.",
    ".KWWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAK.",
    "KWWWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAK",
    "KBCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAAAAAAAAAAAAAAAAK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAK",
    "..KSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAAAAK",
    "..KCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAK",
    "..KCCCCWCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAAAAAAAAAAAAAAAAAAAAAK",
    "..KCCCCWCCCCCCCCCCCCCCCCCCCCCCCCCDDDCCAAAAAAAAAAAAAAAAAAAAAK",
    "..KCCCCWCCCCCCCCCCCCCCCCCCCCCCCCDDDDDCAAAAAAAAAAAAAAAAAAAAAK",
    "..KAAAAWAAAAAAAAAAAAAAAAAAAAAAAADDDDDAAAAAAAAAAAAAAAAAAAAAAK",
    "..KAAAAAWAAAAAAAAAAAAAAAAAAAAAAADDDDDAAAAAAAAAAAAAAAAAAAAAAK",
    "...KAAAAWAAAAAAAAAAAAAAAAAAAAAAAADDDAAAAAAAAAAAAAAAAAAAAAAK.",
    "...KSSSSSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAAK.",
    "....KSSSSWSSSSSSSSSSSSSSSSSSSSSSSSSSSSSAAAAAAAAAAAAAAAAAAAK.",
    "....KSSSSSSSCCCCCCCCCCCCCCCCCCCCCCCCCCCSAAAAAAAAAAAAAAAAAK..",
    ".....KBBBBSSSBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAK..",
    "......KBBBBBBSSSSSSSSSSSSSSSSSSSSSSSSSBBBAAAAAAAAAAAAAAAK...",
    ".......KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAK....",
    "........KBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAK.....",
    ".........KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAK......",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKAAAKKK.......",
    "...............................................KKK.........."
  ] };
  const port = { x: 7, y: -25, rows: [
    "...........KKKKKK........",
    ".........KKAAWWWWKK......",
    ".......KKAWWWBBBBWWK.....",
    "......KABWqqqqqqqqBBK....",
    ".....KAWWqqqqqqqqqqBBK...",
    "....KAWqqqqSSSSSqqqqBAK..",
    "...KABqqqSSaaaaaSSqqqBK..",
    "...KBqqqSaabbbbbaaSqqqBK.",
    "..KAqqqSabbbbbbbbaaSqqBK.",
    "..KBqqSabWdddqqbbbaSqqBAK",
    ".KAqqSabWWWddqqqqbbaSqqBK",
    ".KBqqSabWWWddaaaqbbaSqqBK",
    "KABqSabbWWWdaaaaaqbbaqqBK",
    "KAqqSabqdWdaaaaaaqbbaqqBK",
    "KBqqSbbqqaaaaaaaaabbaqqBK",
    "KBqqabbqqaaaaaaaaaqbaSqBK",
    "KBqqabqqqaaaaaaaaaqbaqqBK",
    "KBqSabqqqaaaaaaaaabbaqqBK",
    "KBqqabbqqaaaaaaaaabbSqqBK",
    "KBqqabbqqqaaaaadaqbaSqqAK",
    "KBqqabbqqqaaaddaabbaSqBAK",
    "KBqqSabbqqqadaaaqbaSqqBK.",
    "KBqqSabbqqqqqqqqbbaSqqAK.",
    "KABqqSabbbqqqqbbbaSqqBK..",
    ".KBqqSaabbbbbbbbaSqqqAK..",
    ".KBqqqSaabbbbbaaSqqqBK...",
    "..KBqqqSSaaaaaSSqqqBAK...",
    "..KABqqqqSSSSSqqqqBAK....",
    "...KBBqqqqqqqqqqqBAK.....",
    "....KBBqqqqqqqqBBAK......",
    ".....KABBBBBBBBAKK.......",
    "......KKAABBAAKK.........",
    "........KKKKKK..........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 40, 1, 1);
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
    const a=.23+.15*Math.sin(t*Math.PI/32);
    paint(bracket,1,0);
    turn(housing,0,5,a*180/Math.PI,0,0,true);
    paint(port,Math.round(19*Math.cos(a)+14*Math.sin(a))-19,14+Math.round(19*Math.sin(a)-14*Math.cos(a)));
    const x=Math.round(4*Math.cos(a)+10*Math.sin(a));
    const y=Math.round(5+4*Math.sin(a)-10*Math.cos(a));
    disc(t<13||t>39?"M":"R",x,y,1);
    if(t>=13&&t<=39)dot(x,y,"Y");
    return canvas;
  };
})();
return securitycamera_iso;
},
function(){
const earbud_iso = (() => {
  // ワイヤレスイヤホン　50コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", Y: "#fff18b",
    q: "#131427", b: "#1552af", c: "#148cef", X: "#1adac3"
  };
  const bud = { x: -27, y: -30, rows: [
    "...............KKKKKKKKKKKKK...............................",
    ".............KKCCCCCCCCCCCCCKK.............................",
    "...........KKCCCCCWWWWWWWWWCCCKK...........................",
    ".........KKCWWWWWWWWWWWWWWWWWCCCKK.........................",
    "........KCWWWWWWWWWWWWWWWWWWWWWCCAK........................",
    ".......KCWWWWWWWWWWWWWWWWWWWWWWCCCAK......KKK..............",
    "......KCWWWWWWWWWWWWWWWWWWWWWWWWCCCAK..KKKBBBKKKKK.........",
    ".....KCWWWWWWWWWWWWWWWWWWWWWWWWWCCCAAKKBBBWWWWWBBBKK.......",
    "....KCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCAABWWWWWWWWWWWBBK......",
    "...KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCCBBWWWWWWCCCCCCWABK.....",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBWWWWWWCCCCCCCCCCCBK....",
    "..KCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCCBWWWWWCCCCCCCCCCCCCCBK...",
    ".KCCCWWWWWWWWWWWWWWWWWWWWWWWWWWWCBWWWWWCCCCCCCCCCCCCCCCBK..",
    ".KCCCWWWWWDDDDDDDDWWWWWWWWWWWWWWBBWWWWCCCCCCCCCCCCCCCCCCBK.",
    ".KCCWWWWDDqqBBBBqqDCCWWWWWWWWWWBBWWWWCCCCCCCCCCAAWWWWCCCBK.",
    "KCCCWWCDDqBBqqqqqqDAWCAWWWWWWWCBBWWWCCCCCCCCCCAWWWWWWWCCCK.",
    "KCCCCCADBBqqqqqqqDAAWWWAWWWWWCBBWWWWCCCCCCCCAAWWWWWWWWWCCBK",
    "KCCCCADqqqqqqqqqDDAAWWWWAWWWCCBBWWWCCCCCCCCAAWWWWSSSASWCCBK",
    "KCCCCADqqqqqqqqDDAAWWWWWWAWCCBBAWWWCCCCCCCCAWWWWSSAADDDWCCK",
    "KCCCCAADDDDDDDDAAAWWWWWWWACCCBBWWWCCCCCCCCAWWWWSSADDqqDWCCK",
    "KCCCCCAAAAAAAAAAAWWWWWWWCCACCBBWWWCCCCCCCAAWWWSSADDqqqqWCCK",
    "KCCCCCCAAAAAAAAWWWWWWWCCCCCABBBWWWCCCCCCCAWWWSSSADqqqqqDCCK",
    "KCCCCCCCCCWWWWWWWWWCCCCCCCCABBAWWCCCCCCCAAWWWSSADqqqqqqDCCK",
    "KACCCCCCCCCCCCCCCCCCCCCCCCCABBAWWCCCCCCCAAWWWSSDDqqqqqqSCCK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCBBAAWCCCCCCCAWWWSSDDqqqqqqqWCCK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCBBAAWCCCCCCCAWWWSSDDqqqqqqqCCBK",
    ".KCCCCCCCCCCCCCCCCCCCCCCCCCCBBAAWCCCCCCAAWWWSSDDqqqqqqqCCBK",
    "..KCCCCCCCCCCCCCCCCCCCCCCCCCBBBAACCCCCCAAWWSSSDDqqqqqqWCCK.",
    "..KCCCCCCCCCCCCCCCCCCCCCCCCABBBAACCCCCCAAWWSSDDDqqqqqqCCAK.",
    "...KCCCCCCCCCCCBBBCCCCCCCCCABBBAAACCCCCAAWWSSDDDqqqqqSCCBK.",
    "....KCCCCCCCCCBXXXBCCCCCCCASSBBAAACCCCCAAWWWSSDDqqqqDCCAK..",
    ".....KCCCCCCCCBXXXBCCCCCCCASSBBBAACCCCCCACWWSSDDDqqDCCCK...",
    ".....KCCCCCCCCBXXXBCCCCCCASSSBBBAAACCCCCAAWWSSDDDDDCCCBK...",
    ".....KAWSCCCCCCBBBCCCCCSSSSSBBBBBAACCCCCAACWWSSSSSCCCAK....",
    ".....KAWWSSCCCCCCCCCCSSSSBBBBBBBBBAACCCCCAACWWWWCCCCAK.....",
    ".....KAWWWWBSSSSSSSSSSBBBBBBBBBBBBBAACCCCCAACCCCCCCBK......",
    ".....KAWWWWWWBBBBBBBBBBBBBBBBBKKBBBBBACCCCCAACCCCABK.......",
    ".....KAWWWWWWWWBBBBBBBBBBBBBKK..KBBBBBBBACCCCCCBBBK........",
    ".....KAWWWWWWWWWWCCCCASSBKKK.....KKBBBBBBBBBBBBKKK.........",
    ".....KAWWWWWWWWWWCCCCASSBK.........KKBBBBBBBBKK............",
    ".....KAWWWWWWWWWWCCCCASSBK...........KKKKKKKK..............",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWWWWWWWWCCCCASSBK.................................",
    ".....KAWWWBBBBBBBBBBBASSBK.................................",
    ".....KAWBBSSSSSSSSSSSBBSBK.................................",
    ".....KABSSSYYYSSSSSSSSSBBK.................................",
    ".....KBBSSYYYYYSSSYYYSSBBK.................................",
    ".....KBCSSSYYYSSSSYYYSSCBK.................................",
    ".....KBBCCSSSSSSSSYYYCCBBK.................................",
    ".....KSBBCCCCCCCCCCCCCBBBK.................................",
    "......KABBBBBCCCCCBBBBBBK..................................",
    ".......KKABBBBBBBBBBBSKK...................................",
    ".........KKKAAAAAAAKKK.....................................",
    "............KKKKKKK........................................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 37, y + 39, 1, 1);
  }
  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t-start)/(peak-start), (end-t)/(end-release)));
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
    const t = frame % 50;
    const a=.105*Math.sin(t*Math.PI/25);
    turn(bud,0,0,a*180/Math.PI,0,0,true);
    const level=pulse(t,5,13,16,25)+pulse(t,25,29,32,37);
    const y=1+Math.round(-11*Math.sin(a));
    disc(level<.3?"b":"c",-11,y,1);
    if(level>.5)dot(-11,y,"W");
    return canvas;
  };
})();
return earbud_iso;
},
function(){
const quadcopter_iso = (() => {
  // ドローン　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", R: "#f33743",
    q: "#242037", b: "#455173", a: "#15295e", c: "#148cef",
    L: "#b1ed58", X: "#1adac3"
  };
  const backArms = { x: -24, y: -24, rows: [
    "...KKKKK.................................KKKKK...",
    ".KKCAAACKK.............................KKCAAACKK.",
    "KCAAAAAAACK...........................KCAAAAAAACK",
    "KAAAAAAAAAK...........................KAAAAAAAAAK",
    "KAAAAAAAAAK...........................KAAAAAAAAAK",
    "KSAAAAAABDK...........................KSAAAAAABDK",
    "KSAAAAASBDK...........................KSAAAAASBDK",
    "KSAAAAASBDK...........................KSAAAAASBDK",
    "KSAAAAASBDCK.........................KCSAAAAASBDK",
    "KSAAAAASBDCCK.......................KCCSAAAAASBDK",
    "KBSAAAASDDWCCK.....................KCCWBSAAAASDDK",
    "KBSSSSSBDDCWCCK...................KCCWCBSSSSSBDDK",
    ".KKSSSSBCCCCWCCKK...............KKCCWCCCCSSSSBKK.",
    "...KKKBBBCCCCWCCCK.............KCCCWCCCCBBBKKK...",
    "......KBBBCCCCWWCCK...........KCCWWCCCCBBBK......",
    ".......KKBBCCCCCWCCK.........KCCWCCCCCBBKK.......",
    ".........KBBCCCCCWCCK.......KCCWCCCCCBBK.........",
    "..........KBBCCCCCWCCKK...KKCCWCCCCCBBK..........",
    "...........KBBBCCCCWCCCK.KCCCWCCCCBBBK...........",
    "............KBBBCCCCWWCCKCCWWCCCCBBBK............",
    ".............KKBBCCCCCWCCCWCCCCCBBKK.............",
    "...............KBBCCCCCCCWCCCCCBBK...............",
    "................KBBCCCCCWCCCCCBBK................",
    ".................KBBBBCCCCCCBBBK.................",
    "..................KBBBCCCCCBBBK..................",
    "...................KKBBCCCBBKK...................",
    ".....................KBBBBBK.....................",
    "......................KBBBK......................",
    ".......................KKK......................."
  ] };
  const flight = { x: -25, y: -14, rows: [
    ".................KKKKKKKK..........................",
    "...............KKWWWWWCCCKKK.......................",
    "..............KWWWWWWWWWWWCCKK.....................",
    ".............KWWWWWWAAAAWWWWWCKK...................",
    "............KWWWWWWWWWWWAAAAAWCCKK.................",
    "............KWWWWWWWWWWWWWWWWAAWCCK................",
    "............KWWWWWWWWWWWWWWWWWWAACCK...............",
    "............KCWWWWWWWWWWWWWWWWWWWACCK..............",
    "............KCWWWWWWWWWWWWWWWWWWWWWCCK.............",
    "............KACWWWWWWWWWWWWWWWWWWWWDCK.............",
    "............KACCWWWWWWWWWWWWWWWWWDDDDCK............",
    "............KSCCCWWWWWWWWWWWWWWDDDDDDDK............",
    "............KSACCCCWWWWWWWWWWWDDDDDXXDDK...........",
    "............KBSAACCCWWWWWWWWWWWDDXXDDDDK...........",
    "...KKKKK..KKKBSSSAACCCCWWWWWWWWWDDDDDDDKK..KKKKK...",
    ".KKCAAACKKBAAABSSSSAACCCCCCWWWWWCDDDDDAABKKCAAACKK.",
    "KCAAAAAAACAAWWBBSSSSSAACCCCCCCCCCCDDAAWAACAAAAAAACK",
    "KAAAAAAAAAWWAAABBSSSASSSSSCCCCCSSCAAASAWWAAAAAAAAAK",
    "KAAAAAAAAAAAAAABBBBSSSSAAASSSSSAAAAASSAAAAAAAAAAAAK",
    "KSAAAAAABDAAABBBBBBBSSSSSSAAAAAAAASSSBAAASAAAAAABDK",
    "KSAAAAASBDABBBBBBBBBBBBSSSSSSSSSSSSSBBBBASAAAAASBDK",
    "KSAAAAASBDBBBBBKDBBBBBBBBBSSSSSSSSBBBBBBBSAAAAASBDK",
    "KSAAAAASBDBBKKKKDBBBKKKBBBBBBBBBBBBBqKKBBSAAAAASBDK",
    "KSAAAAASBDKK...KBBBBK..KKKBBBBBBBBAAAqqKKSAAAAASBDK",
    "KBRRRRRRRDK....KBBBBK....KKqqAAAAAAAAAAqqBLLLLLLLDK",
    "KBRRRRRRRDK...KDBBBK....KqqAAAAAAAAAAAAACBLLLLLLLDK",
    ".KKSSSSBKK....KDBBBK...KqCCAAAAAAADDDDDCSqKSSSSBKK.",
    "...KKKKK......KBBBBK...KqBBCCAAAADDcccDDSqKKKKKK...",
    "..............KBBBBK...KqBBBBCCADcWWWccbDqK........",
    "............KKDBBBK....KqBBBBBBDDcWWWccbDDqK.......",
    "...........KSSSBBBKK...KqBBBBBBDccWWWcbbaDqK.......",
    "...........KSSSBBBDDKK.KqBBBBBBDcccccbbbaDqK.......",
    "...........KSSSSSSSSDDKKqBBBBBBDbcccbbbaaDqK.......",
    "............KKSSSSSSSSKKqBBBBBBDDbbbbbaaDDqK.......",
    "..............KKSSSSSSKKqDDBBBBBDabbbaaaDqK........",
    "................KKSSSSKKqDDDDBBBADDaaaDDqK.........",
    "..................KKKK..KqqDDDDBASDDDDDqK..........",
    ".........................KKqqDDDDDDDqqqK...........",
    "...........................KKqqDDDqqKKK............",
    ".............................KKqqqKK...............",
    "...............................KKK................."
  ] };
  const motor = { x: -4, y: -3, rows: [
    "..KKKKK..",
    ".KAWWWAK.",
    "KAAAAAAAK",
    "KSAAAAABK",
    "KSSAASBBK",
    ".KSAASBK.",
    "..KKKKK.."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 42, 1, 1);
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
    const t = frame % 48;
    const a=Math.sin(t*Math.PI/24),lift=-Math.round(a*2);
    function propeller(x,y,phase){
      const theta=(t+phase)*Math.PI/4;
      const u=Math.round(10*Math.cos(theta)),v=Math.round(5*Math.sin(theta));
      stroke(x-u,y-v,x+u,y+v,4,"K");
      stroke(x-u,y-v,x+u,y+v,2,"D");
      line("A",x-u,y-v-1,x+u,y+v-1);
      paint(motor,x,y);
    }
    paint(backArms,0,lift);
    for(const side of [-1,1])propeller(19*side,-23+lift,side);
    turn(flight,0,0,.066*a*180/Math.PI,0,lift,true);
    for(const side of [-1,1])propeller(20*side,lift+1+Math.round(a)*side,side<0?0:1);
    return canvas;
  };
})();
return quadcopter_iso;
},
function(){
const satellite_iso = (() => {
  // 人工衛星　56コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffbf24",
    Y: "#fff18b", O: "#e67926", H: "#773520", q: "#363047",
    b: "#1552af", a: "#15295e", c: "#148cef", d: "#4dcfff",
    F: "#fff4d0", J: "#af5126", n: "#a6f2ff"
  };
  const wings = { x: -29, y: -26, rows: [
    ".KK........................................................",
    "KCCKK......................................................",
    "KSdCCKK....................................................",
    "KSdddCCKK..................................................",
    "KScdddaCCKK................................................",
    "KSbbbdaddCCKK..............................................",
    "KSabbbaddddCCKK............................................",
    "KSdaabacbddadCCKK..........................................",
    "KSdddaabbbbadddCCK.........................................",
    "KScdddaaabbacdddaCK........................................",
    "KSbbbdaddaaabbbdaBK........................................",
    "KSabbbaddddaabbbaBK........................................",
    "KSdaabacbddadaabaBSK.......................................",
    "KSdddaabbbbacddaaBWSK......................................",
    "KScdddaaabbaccccaBSWSK.....................................",
    "KSbbbdaddaaabbbcaBSSWSK....................................",
    "KSabbbaccdcaabbbaBSSSWSK...................................",
    "KSdaabacbccadaabaBDSSSWSK..................................",
    "KScddaabbbbacddaaBDDSSSWSK.................................",
    "KSccccaaabbaccccaBKDDSSSWSK................................",
    "KSbbbcaddaaabbbcaBKKDDSSSWSK.............KK................",
    "KSabbbaccdcaabbbaBK.KDDSSSWSK...........KCCKK..............",
    "KDDaabacbccadaabaBK..KDDSSSWSK..........KSdCCKK............",
    "KDDDDaabbbbacddaaBK...KDDSSSWSK.........KSdddCCKK..........",
    ".KKDDDDaabbaccccaBK....KDDSSSWSK........KScdddaCCKK........",
    "...KKDDDDaaabbbcaBK.....KDDSSSWSK.......KSbbbdaddCCKK......",
    ".....KKDDDDaabbbaBK......KDDSSSWSK......KSabbbaddddCCKK....",
    ".......KKDDDDaabaBK.......KDDSSSWSK.....KSdaabacbddadCCKK..",
    ".........KKDDDDaaBK........KDDSSSWSK....KSdddaabbbbadddCCK.",
    "...........KKDDDDBK.........KDDSSSWSK...KScdddaaabbacdddaCK",
    ".............KKDDBK..........KDDSSSWSK..KSbbbdaddaaabbbdaBK",
    "...............KKDK...........KDDSSSWSK.KSabbbaddddaabbbaBK",
    ".................K.............KDDSSSWSKKSdaabacbddadaabaBK",
    "................................KDDSSSWSKSdddaabbbbacddaaBK",
    ".................................KDDSSSWSScdddaaabbaccccaBK",
    "..................................KDDSSSWSbbbdaddaaabbbcaBK",
    "...................................KDDSSSSabbbaccdcaabbbaBK",
    "....................................KDDSSSdaabacbccadaabaBK",
    ".....................................KDDSScddaabbbbacddaaBK",
    "......................................KDDSccccaaabbaccccaBK",
    ".......................................KDSbbbcaddaaabbbcaBK",
    "........................................KSabbbaccdcaabbbaBK",
    "........................................KDDaabacbccadaabaBK",
    "........................................KDDDDaabbbbacddaaBK",
    ".........................................KKDDDDaabbaccccaBK",
    "...........................................KKDDDDaaabbbcaBK",
    ".............................................KKDDDDaabbbaBK",
    "...............................................KKDDDDaabaBK",
    ".................................................KKDDDDaaBK",
    "...................................................KKDDDDBK",
    ".....................................................KKDDBK",
    ".......................................................KKDK",
    ".........................................................K."
  ] };
  const craft = { x: -13, y: -33, rows: [
    "........................KKK......",
    ".......................KHHHK.....",
    ".....KKKKKKKKK........KHYYGHK....",
    "....KWWWWWWWWWKKK....KHYYYGOHK...",
    "...KWWWSBBWWWWWWWKK.KHGYFYGOJHK..",
    "..KWWSSSSSBBBBWWWWWKKHGGGGGOJHK..",
    "..KWWASSSSSSBBBBBWWWWHOGGOOJHHK..",
    ".KCWWAAASSSSSSBBBBBWWWHOOOJHHK...",
    ".KCWWAAAAASSSSSSBBBBBBWHHHHHK....",
    ".KCWWCAAAAAASSSSSSBBBWBBHHHK.....",
    ".KCCWWCCAAAAAASSSSSBWBBBWWK......",
    ".KCCWWCCCCAAAAAASSBWBBBBBWWK.....",
    ".KCCCWWCCCCCAAAAAABWBBSSBBWWK....",
    "KBACCCWWCCCCCCAAABWBBSSSSSBWWK...",
    "KBACCCCWWWCCCCCCBWBBBASSSSSSWWK..",
    "KBAACCCCWWWWCCCCBBBBAAAASSSSSWWK.",
    "KBBAACCCCWWWWWCCBBBCAAAAAASSSWWK.",
    ".KBAAACCCCWWWWWWCCCCCCAAAAAASSWWK",
    ".KBBAAACCCCWWWWWWWCCCCCCAAAAAAWWK",
    "..KBBAAACCCCCWWWWWWWCCCCCCAAAAWWK",
    "..KBBBAAACCCCCWWWWWWWWCCCCCCAAWWK",
    "...KBBBAAACCCCCCWWWWWWWWCCCCCCWWK",
    "....KBBBAAAACCCCCCWWWWWWWWCCWWWK.",
    "..KKqqBBBAAAACCCCCCCCWWWWWWWWWCK.",
    ".KqqYYYBBBBAAAAACCCCCCCCCCCCCCK..",
    "KqFYYYYSBBBBAAAAAACCCCCCCCCCCK...",
    "KqOFFYYBABBBBBBAAAAAAAACCCAAK....",
    "KqOOOFFBSSABBBBBBAAAAAAAAABK.....",
    "KqJOYOOFSSSSSBBBBBBBBBBBBBK......",
    "KqJOYOOOOFSSSSSBBBBBBBBBqK.......",
    "KqHOYOOOOOOFFFGGGGGGOHHGqK.......",
    "KqJHHOOOOOOOYGGGGGGHHGGGqK.......",
    "KqJOYHHOOOOOYGGYYHHGOGGGqK.......",
    "KqJOYOOHHOOJJFYHHGGGOGGGqK.......",
    "KqJOYOOOOHHJJHHYYGGGOGGGqK.......",
    "KqJOYOOOOOOHHFYYYGGGOGGGqK.......",
    "KqJOYOOOOOOJJFYYYGGGOGGGqK.......",
    "KqJOYOOOOOOJJFYYYGGGOGGGqK.......",
    "KqJOYOOOOOOJJFYYYGGGOGGHqK.......",
    "KqHOYOOOOOOJJFYYYGGGOHHGqK.......",
    "KqJGHOOOOOOJJFYYYGGHHGGGqK.......",
    "KqOJGGHOOOOJJFYYYHHGGGGGqK.......",
    "KqHOOJGGHOOJJFYHHGGGOGHHqK.......",
    "KqHHHOOJGGHJJHHYGGGGHHHHqK.......",
    ".KqHHHHOOJGGHFGGYGHHHHqqK........",
    "..KqqHHHHOOJGGYGHHHHqqKK.........",
    "...KAqqHHHHOYGHHHHqqBK...........",
    "...KSWWqqHHHHHHHqqWWBK...........",
    "...KSWWWWqqHHHqqWWSSBK...........",
    "....KSAWWWWqqqWAAABBK............",
    "....KSAAAAAAWAASSSBBK............",
    "....KBAAAAAAAAASSSBDK............",
    "....KBSAAAAAAAASSBDDK............",
    ".....KSSSSAAAAABBDDK.............",
    "....KGYSSSSSSSSBBDK..............",
    "...KGYYYGGSSSSSKKK...............",
    "...KYYYYGOJBBKK..................",
    "...KGGGGGOJBK....................",
    "...KOGGGOJHK.....................",
    "...KJOOOJHHK.....................",
    "....KHJHHHK......................",
    ".....KKKKK......................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 43, 1, 1);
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
    const t = frame % 56;
    const a=.126*Math.sin(t*Math.PI/28),angle=a*180/Math.PI;
    turn(wings,0,0,angle,0,0,true);
    const pos=Math.floor((t%28)*.84);
    for(const side of [-1,1]){
      for(let i=0;i<4;i++){
        const k=11+pos-i;
        if(k<11||k>23)continue;
        const x=side*(13+Math.round((k-11)*1.08)),y=Math.floor(x/2)-8+5*i;
        const u=Math.round(x*Math.cos(a)-y*Math.sin(a));
        const v=Math.round(x*Math.sin(a)+y*Math.cos(a));
        line("n",u-1,v,u,v);
      }
    }
    turn(craft,0,0,angle,0,0,true);
    return canvas;
  };
})();
return satellite_iso;
},
function(){
const audiocassette_iso = (() => {
  // カセットテープ　64コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffab27",
    O: "#ea5723", q: "#404060", h: "#753333", v: "#9e5142",
    F: "#ffedce", j: "#512131"
  };
  const cassette = { x: -33, y: -31, rows: [
    "...................................................KKKK.......",
    ".................................................KKAAAAKK.....",
    "..............................................KKKAAASAAAAKK...",
    "............................................KKAACCSAAAAAAAAK..",
    ".........................................KKKAACCAAAAAAAADDDDK.",
    ".......................................KKAACCCAAAAAAAADDBDDDDK",
    "....................................KKKAACCAAAAAAAADDDBBDKDDDK",
    "..................................KKAACCCAAAAAAAADDSSBBBKAKDDK",
    "...............................KKKAACCAAAAAAAADDDSSBBBBBDKSDDK",
    ".............................KKAACCCAAAAAAAADDSSSBBBBBDBBBBDDK",
    "..........................KKKAACCAAAAAAAADDDSSBBBBBFFFFDDBBDDK",
    "........................KKAACCCAAAAAAAADDSSSBBBBBFFFFFFFDBBDDK",
    ".....................KKKAACCAAAAAAAADDDSSBBBBBFFFFFFFFFFDBBDDK",
    "...................KKAACCCAAAAAAAADDSSSBBBBBWFFFFFFFFFFFDBBDDK",
    "................KKKAACCAAAAAAAADDDSSBBBBBWWWFFFFFFFFFFFFDBBDDK",
    "..............KKAACCCAAAAAAAADDSSSBBBBBWWFFFFFSSFFFFFFCCDBBDDK",
    "...........KKKAACCAAAAAAAADDDSSBBBBBWWWFFFFFSSFFFFFCCCGGDBBDDK",
    ".........KKAACCCAAAAAAAADDSSSBBBBBWWFFFFFSSSFFFFFCCGGGGGDBBDDK",
    "......KKKAACCAAAAAAAADDDSSBBBBBWWWFFFFFSSFFFFFCCCGGGGGGGDBBDDK",
    "....KKAACCCAAAAAAAADDSSSBBBBBWWFFFFFSSSFFFFFCCDDDDDDGGOODBBDDK",
    "...KAACCAAAAAAAADDDSSBBBBBWWWFFFFFSSFFFFFCCCDDKKKKKKDOOODBBDDK",
    "..KACCAAAAAAAADDSSSBBBBBWWFFFFFSSSFFFFFCCDDDKKKKKKKKDOOODBBDDK",
    ".KAASAAAAAADDDSSBBBBBWWWFFFFFSSFFFFFCCCDDKKKKKKKKKKKKDOODBBDDK",
    "KAASAAAAADDSSSBBBBBWWFFFFFSSSFFFFFCCDDDKKKKKKKKKKKKKKDOODBBDDK",
    "KASAAAAADSSBBBBBWWWFFFFFSSFFFFFCCCDDKKKSSKKKKKKKKKKKKDOODBBDDK",
    "KASAAAADDKDBBBWWFFFFFSSSFFFFFCCDDDKKSSSAAKKKKKKKKKKKKOOODBBDDK",
    "KASSAADDDAKBDWFFFFFSSFFFFFCCCDDKKKSSAAAAAKKKKKKKKKKKDOOODBBDDK",
    "KASSAADBKKSDFFFFFFFFFFFFCCDDDKKSSSAAAAAAAKKKKKKKKKKKOOOODBBDDK",
    "KDSSAADBDBBFFFFFFFFFFCCCDDKKKSSAAAAAAAAAAKKKKKKKKKKOOOODBBBDDK",
    "KDDSAADBBBDFFFFFFFFCCDDDKKSSSCCAAAAAACAAAKKKKKKKKKKOOODDBBBDDK",
    "KDDSqqDBBBDFFFFFCCCDDKKKKKAAACCAAAAAACASSKKKKKKKKOOOOODBBBBDDK",
    "KDDSqqDBBBDFFFCCGGDKKKKKKKAAACAAAAAACSSSSKKKKKKKKOODDDBBBBBDDK",
    "KDDSqqDBBBDCCCGGDDKKKKKKKKAACCAAAASSCSSSSKKKKKOOODDBBBBBBBBDDK",
    "KDDSqqDBBBDGGGGGKKKKKKKKKKAACAASSSSSSSSKKKKKOODDDBBBBBBBBBBDDK",
    "KDDSqqDBBBDGGGGDKKKKKKKKKKACCSSSSSSCKKKKKOOODDBBBKKKBBBBDKDDDK",
    "KDDSqqDBBBDGGGDKKKKKKKKKKKSSSSSSSSKKKKKOODDDBBKKKSSKBBBBKAKDDK",
    "KDDSqqDBBBDOOODKKKKKKKKKKKSSSSSKKKKKOOODDBBBKKSSSBSSKBBBDKSDDK",
    "KDDSqqDBBBDOOOKKKKKKKKKKKKSSSKKKKKOODDDBBKKKSSBBBBBSKBBBBDDDK.",
    "KDDSqqDBBBDOODKKKKKKKKKKKKKKKKKOOODDBBBKKSSSBBKBBBBBSKBBDDDK..",
    "KDDSqqDBBBDOODKKKKKKKKKKKKKKKOODDDBBKKKSSBBBBBKKBBBBSKKDDDDK..",
    "KDDSqqDBBBDOODKKKKKKKKKKKKOOODDBBBKKSSSBBKBBBKKKKBBDBSKDKKK...",
    "KDDSqqDBBBDOOODKKKKKKKKKOODDDBBKKKSSBBBBBKKBKKKKBDDDBSKK......",
    "KDDSqqDBBBDOOOOKKKKKKOOODDBBBKKSSSBBBBBBKKBBBSKDDDDKKK........",
    "KDDSqqDBBBDOOOOOOOKOODDDBBKKKSSBBBBBBBBBBBBBDDDDDKK...........",
    "KDDSqqDBBBDOOOOOOOODDBBBKKSSSBBBBBBBBBBBBDDDDDKKK.............",
    "KDDSqqDBBBDDOOOODDDBBKKKSSBBBBBBBBBBBBBDDDDDKK................",
    "KDDSqqDBBBDDDODDBBBKKSSSBBBBBBBBBBBBDDDDDKKK..................",
    "KDDSqqDBBBBBDDBBKKKSSBBBBKKBBBBBBBDDDDDKK.....................",
    "KDDSqqDBBBBBBBBBSSSBBBBBKKBBBBBDDDDDKKK.......................",
    "KDDSqqDBBBBBBBBBSBBBKKBBBKBBBDDDDDKK..........................",
    "KDDSqqDBBBBBBBBKBBBKKKKBBBDDDDDKKK............................",
    "KDDSqqDBBBBBBBBSBBBKKKBBDDDDDKK...............................",
    "KDDSqqDBBBBBBBKSBBKSKDDDDDKKK.................................",
    "KDDqqqDBBKDBBBSBBBBDKDDDKK....................................",
    "KDDqqqDBDAKBBBSBDDDDDKKK......................................",
    ".KDqqqDBKKSBBKBBDDDKK.........................................",
    "..KDqqDDDBBDDSBBKKK...........................................",
    "...KDqDDDDDDKSKK..............................................",
    "....KKqDDDDKKK................................................",
    "......KKDKK...................................................",
    "........K....................................................."
  ] };
  const spool = { x: -6, y: -7, rows: [
    "......D......",
    "...DCWWWCD...",
    "..DWWCCCCCD..",
    ".DWCCKKKCCCD.",
    "DCCKKKKKKKCCD",
    "DCCKKKKKKKCCD",
    "DCKKKKKKKKKCD",
    "DCKKKKKKKKKCD",
    "DCKKKKKKKKKCD",
    "DACKKKKKKKCAD",
    "DAAKKKKKKKAAD",
    ".DAACKKKCAAD.",
    "..DAAAAAAAD..",
    "...DDAAADD...",
    "......D......"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 41, y + 39, 1, 1);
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
    const t = frame % 64;
    const wind=pulse(t,2,34,40,62);
    paint(cassette);
    for(const side of [-1,1]){
      const angle=Math.PI*(1.5*wind+.035*side);
      const cols=3+Math.round((wind-.5)*6*side);
      for(let i=-4;i<=4;i++){
        const width=cols-Math.floor(Math.abs(i)/3);
        for(let k=0;k<width;k++){
          const x=side*(7-k),y=i+Math.floor(-.4*x);
          dot(x,y,k===width-1?"h":i===-2?"v":"j");
        }
      }
      const x=side*13,y=Math.floor(-.4*x);
      paint(spool,x,y);
      for(let i=0;i<6;i++){
        const a=angle+Math.PI*i/3;
        const u=Math.round(3.8*Math.cos(a));
        disc("W",x+u,y+Math.round(3.9*Math.sin(a)-.21*u),1);
      }
    }
    return canvas;
  };
})();
return audiocassette_iso;
},
function(){
const microchip_iso = (() => {
  // 集積回路　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", G: "#ffbf24",
    Y: "#fff18b", O: "#e67926", H: "#773520", X: "#1adac3",
    T: "#f6a454", F: "#fff4d0", I: "#ffe1a0", J: "#af5126"
  };
  const chip = { x: -32, y: -17, rows: [
    "...........................K.........K...........................",
    ".........................KKAKK.....KKAKK.........................",
    ".......................KKAAWABKK.KKBAWAAKK.......................",
    ".....................KKAKKAAWWABKBAWWAAKKAKK.....................",
    "...................KKAAWABKKAAKKBKKAAKKBAWAAKK...................",
    ".................KKAKKAAWWABKKBBSBBKKBAWWAAKKAKK.................",
    "...............KKAAWABKKAAKKBBSSDSSBBKKAAKKBAWAAKK...............",
    ".............KKAKKAAWWABKKBBASDDDDDSSBBKKBAWWAAKKAKK.............",
    "...........KKAAWABKKAAKKBBAADDDHHHDDDSSBBKKAAKKBAWAAKK...........",
    ".........KKAKKAAWWABKKBBAADDBHHIIIHHBDDSSBBKKBAWWAAKKAKK.........",
    ".......KKAAWABKKAAKKBBAADDDHHIIYYYIIHHDDDSSBBKKAAKKBAWAAKK.......",
    ".....KKAKKAAWWABKKBBAADDBHHIIYYGTTYYIIHHBDDSSBBKKBAWWAAKKAKK.....",
    "...KKAAWABKKAAKKBBAADDDHHIIYYGGGGGTTYYIIHHDDDSSBBKKAAKKBAWAAKK...",
    ".KKAKKAAWWABKKBBSSDDBHHIYYGGOOGGGGGGTTGYYIHHBDDSSBBKKBAWWAAKKAKK.",
    "KAAWABKKAAKKBBSSDDDHHIYYGGFFFFOOGGGGGGTTGYYIHHDDDSSBBKKAAKKBAWAAK",
    "KBAAWWABKKBBSKKKBDHYYYGGFFFFFFFFOOOGGGIGTTGYYYHDBDDSSBBKKBAWWAABK",
    "KBBAAAKKBBSKKCCCKKHJJYYGGFFFFFFGGGGOIIGTTGYYOOHBDDDDDSSBBKKAAABBK",
    "KBBBAKSKKSDKCCCCCKHHHJJYYGGTFGGGGGGIGOOGYYOOHHHDDDDDDDDSKKSKABBBK",
    ".KBBBKKCCKKKKCCCKKHHHHHJJYYGTTGGGGGTTGYYOOHHHHHDDDDDDDKKCCKKBBBK.",
    "..KKKCWWWCSKKKKKBBDHHHHHHJJYYGTTGTTGYYOOHHHHHHDBBDDDKKSCWWWCKKK..",
    "...KBACCCSSKCKKDDDDDDHHHHHHJJYYGTGYYOOHHHHHHDDDDDDKKCKSSCCCABK...",
    "...KBAAASSSKWCSKKDDDBBDHHHHHHJJYYYOOHHHHHHDBBDDDKKSCWKSSSAAABK...",
    "..KBAAAABBKCCSSKCKKDDDDDDHHHHHHJIOHHHHHHDDDDDDKKCKSSCCKBBAAAABK..",
    ".KKBCAABBKAASSSKWCSKKDDDBBDHHHHHHHHHHHDBBDDDKKSCWKSSSAAKBBAACBKK.",
    "KBCWWWCBKAAABBKCCSSKCKKDDDDDDHHHHHHHDDDDDDKKCKSSCCKBBAAAKBCWWWCBK",
    "KBACCCBBKAABBKAASSSKWCSKKDDDBBDHHHDBBDDDKKSCWKSSSAAKBBAAKBBCCCABK",
    "KBBAABBKWWCBKAAABBKCCSSKCKKDDDDDDDDDDDKKCKSSCCKBBAAAKBCWWKBBAABBK",
    ".KKBBKKCCCBBKAABBKAASSSKWCSKKDDDDDDDKKSCWKSSSAAKBBAAKBBCCCKKBBKK.",
    "...KKBBAABBKWWCBKAAABBKCCSSKCKKDDDKKCKSSCCKBBAAAKBCWWKBBAABBKK...",
    ".....KKBBKKCCCBBKAABBKAASSSKWCSKKKSCWKSSSAAKBBAAKBBCCCKKBBKK.....",
    ".......KKBBAABBKWWCBKAAABBKCCSKKCKSSCCKBBAAAKBCWWKBBAABBKK.......",
    ".........KKBBKKCCCBBKAABBKAASKSCWKSSSAAKBBAAKBBCCCKKBBKK.........",
    "...........KKBBAABBKWWCBKAAABKSSCCKBBAAAKBCWWKBBAABBKK...........",
    ".............KKBBKKCCCBBKAABBKSSSAAKBBAAKBBCCCKKBBKK.............",
    "...............KKBBAABBKWWCBKAKBBAAAKBCWWKBBAABBKK...............",
    ".................KKBBKKCCCBBKAAKBBAAKBBCCCKKBBKK.................",
    "...................KKBBAABBKWWCBKBCWWKBBAABBKK...................",
    ".....................KKBBKKCCCBBKBBCCCKKBBKK.....................",
    ".......................KKBBAABBKKKBBAABBKK.......................",
    ".........................KKBBKK...KKBBKK.........................",
    "...........................KK.......KK..........................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 37, 1, 1);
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
    paint(chip);
    for(let i=0;i<7;i++){
      const k=i*4-12,d=t-i*2;
      if(d<0||d>11)continue;
      const p=18-Math.min(9,d),color=d<6?"W":"X";
      for(const s of [-1,1]){
        disc(color,s*(k+p),Math.round((p-k)/2)+Math.min(4,Math.max(0,p-12)),1);
        disc(color,s*(k+p),Math.round((k-p)/2)+1,1);
      }
    }
    const level=pulse(t,12,22,25,33);
    if(level){
      const radius=Math.round(5*level);
      for(let i=-radius;i<=radius;i++){
        const half=2*(radius-Math.abs(i));
        line("Y",-half,i-1,half,i-1);
      }
      shine(-3,-3,Math.round(3*level));
    }
    return canvas;
  };
})();
return microchip_iso;
},
function(){
const harddisk_iso = (() => {
  // ハードディスク　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", G: "#ffc523",
    Y: "#fff28a", q: "#2d2943", N: "#167341", U: "#43b746"
  };
  const diskCase = { x: -32, y: -21, rows: [
    ".......................KKKKK.....................................",
    ".....................KKSCCCCKK...................................",
    "....................KSCCCBCCCCKK.................................",
    "..................KKSCCCBDBCCCCCK................................",
    ".................KSCCCqqqqqqqqqCCKK..............................",
    "...............KKSqqqqCCCCCCCCCqqqqK.............................",
    "..............KqqqCCAAAAAAAAAAAAACCqqq...........................",
    ".............qqCCAAAAAACCCCCCCAAAAAACCqq.........................",
    "...........KqCCAAAACCCAAAAAAAAAACCAAAACCq........................",
    "..........KqCCAAACCAAAAAAAAAAAAAAAACAAACCqK......................",
    "........KKqCCAACCAAAAAAAAAAAAAAAAAAAAAAACCqK.....................",
    ".......KSqCCAACAAAAAAAAWCCCCCWAAAAAAAACAACCqKK...................",
    ".....KKSqCCAACAAAAAAAWCCCDDDCCCWAAAAAAAAAACCqCKK.................",
    "....KSCCqCAAACAAAAAAWCCDDWSDDDCCWAAAAAASAAACqCCCK................",
    "..KKSCCCqCAACAAAAAAACCCDDSSSDDCCCAAAAAAAAAACqCCCCKK..............",
    ".KSCCCCqCCAACAAAAAABCCCDDDSDDDCCCBAAAAAAAAACCqCCCCCKK............",
    "KSCCBDDqCCAACAAAAAABACCCCDDDCCCCBBAAAAAAAAACCqDDCCCCCK...........",
    "KSCBDBKqCCAACAAAAAABSCCCCCCCCCASBBAAAAAAAAACCqKKDDCCCCKK.........",
    "KSCCWDDqSCAACAAAAAAASAACCCCCAABBBAAAAAAAAAACSqKKKKDCCCCCK........",
    "KACCCCCqSCAAAAAAAAAABAAAAAAASSBBBAAAAAASAAACSqKKKKKDDCCCCKK......",
    "KBSCCCCqBCCAACAAAAAAAABAAAAASSBAAAAAAAASAACCBqKKKKKKKDDCCCCKK....",
    "KBASSCCCqSCCAACAAAAAAAAAAAAAAAAAAAAAAAAAACCSqKBBBKKKKKDDCCCCCK...",
    "KDBAASSCqBSCCAAAAAAAAAAAAAAAAAAAAAAASSAACCSBBBBBBBBBKKKKDDCCCCK..",
    "KDBBBAASCqBSCCAAACAAAAAAAAAAAAAAAASAAAACCBBBBBBBBBBBBBKKKKDDCCCK.",
    "KDDBBBBASSqBSCCAAAAACSAAAAAAAAASASAAAACCBBBBBBBBBBBBBBBKKKKBDCCSK",
    "KKDDSBBBAASqBSSCCAAAAAASAAAAASAAAAAACCSSBBBBBBBBBBBBBBBKKKBDBCSSK",
    ".KDDDSSBBBASqBBSSSCCAAAAAAAAAAAAACCSSSBBBBBBBBBBBBBBBBBKDDCWSSSSK",
    ".KKDDDDSSBBAAqqBBSSSSSCCCCCCCCCSSSSSBBqqBBBBBBBBBBBBBBBDDCCSSSSAK",
    "..KKKDDDDSBBBAAqqBBBBSSSSSSSSSSSBBBBqqNNBBBBBBBBBBBBBBBCCSSSSAAqK",
    "...KKKKDDDSSBBBASqqqBBBBBBBBBBBBBqqqNNNNNBBBBBBBBBBBBBCCSSSSAqqqK",
    ".....KKKDDDDSBBBAASCqqqqqqqqqqqqqUNNNNNNNNNBBBBBBBBBCCCSSSAAqqqqK",
    ".......KKKDDDSSBBBASSCCCCCDNNNNNNNUNNNNNNNNNUNBBBDCCCSSSSAqqqqqqK",
    "........KKKDDDDSSBBAASSCCCCCDNNNGNNUUNNNNNUUNNNNDCCCSSSAAqqqqqqqK",
    "..........KKKDDDDSBBBAASCCCCCCDNNGGNNUUNUUNNNNDCCCSSSSAqqqqqBqqKK",
    "...........KKKKDDDDBBBBASSCCCCCDNNNGGNNUNNNNDDCCCSSSAAqqqqBBqKKK.",
    ".............KKKDDDDDSBBAASSCCCCCDNNNGGNNNNDCCCSSSAAqqqqqBqqKKK..",
    "...............KKKDDDDSSBBAASCCCCCDDNNNNNDCCCCSSSAqqqqqBBqKKK....",
    "................KKKDDDDDSBBBASSCCCCCDDNDDCCCCSSAAqqBqBBqqKKK.....",
    "..................KKKDDDDSSBBAASCCCCCCBCCCCSSSAqqBBqBqqKKK.......",
    "...................KKKKDDDDSBBBASSCCCBDBCCSSAAqBBqBBqqKKK........",
    ".....................KKKDDDDSSBBAASSCCWCSSSAqqBqqBqqKKK..........",
    ".......................KKKDDDDSSBBAASSSSSAAqBBqBBqKKKK...........",
    "........................KKKKDDDDSBBBAAAAAqBBqBBqqKKK.............",
    "..........................KKKDDDDSSBBBqqqBqqBqqKKK...............",
    "............................KKKDDDDSBBqqqqqqqqKKK................",
    ".............................KKKDDDDDDqqqqqqKKK..................",
    "...............................KKKDDDDqqqqqKKK...................",
    "................................KKKKDDqqqKKK.....................",
    "..................................KKKKKKKKK......................",
    "....................................KKKKK........................"
  ] };
  const arm = { x: -7, y: -22, rows: [
    "......KKK......",
    ".....KGYGK.....",
    "....KGGGGGK....",
    ".....KGGGBK....",
    "....KSSSSBK....",
    "....KSCCCBK....",
    "....KSCCCBBK...",
    "...KSSWCCSBK...",
    "...KSCWCCSBK...",
    "...KSCWCCSBK...",
    "...KSWCCCSBK...",
    "..KBSWCCCSBBK..",
    "..KBSWCCCSSBK..",
    "..KSCWCCCSSBK..",
    "..KSCWCCCSSBK..",
    "..KSCWCCCSSBK..",
    ".KBSWCCCCSSBBK.",
    ".KBCWCCCCSSSBK.",
    ".KSCWCCCCSSSBK.",
    ".KSCCCSSSSSSBK.",
    "KBSSSSSBBBBBBK.",
    "KBBBBBBBBBBBBBK",
    "KBBBBBBBBBBBBBK",
    ".KKKKKKBBBBBBBK",
    ".......KKKKKKK."
  ] };
  const hub = { x: 6, y: -1, rows: [
    ".....KKKKK.....",
    "...KKCCCCCKK...",
    "..KWWWWWWWACK..",
    ".KWWWWDDDWWACK.",
    "KCWWWDDADDWAACK",
    "KAWWDDAAADDAAAK",
    "KAAWWDDADDAAAAK",
    "KSAAAADDDAAAADK",
    "KBAAAAAAAAAABDK",
    "KBSAAAAAAASBDDK",
    ".KSSSAAAASBDDK.",
    "..KSSSSSSBBDK..",
    "...KKSSSSBKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 40, y + 37, 1, 1);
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
    const t = frame % 60;
    paint(diskCase);
    const a=t*Math.PI/15;
    for(let y=-11;y<=11;y++){
      for(let x=-17;x<=17;x++){
        const v=y/.63,r=x*x+v*v;
        if(r<68||r>265)continue;
        const ray=Math.cos((Math.atan2(v,x)-a-.9)*2);
        if(ray>.68||ray<-.76)dot(x-6,y-5,ray<0?"S":ray>.95?"W":"C");
      }
    }
    const seek=pulse(t,6,17,22,31)+.57*pulse(t,29,36,40,54);
    const angle=-1.08+.92*seek;
    const sn=Math.sin(angle-.13),cs=Math.cos(angle-.13);
    for(const edge of [true,false]){
      each(arm,(x,y,color)=>{
        if(color==="K")return;
        const u=13+Math.round(x*cs-.9*y*sn);
        const v=4+Math.round(.61*(x*sn+y*cs));
        if(edge)disc("K",u,v,1);
        else dot(u,v,color);
      });
    }
    paint(hub);
    return canvas;
  };
})();
return harddisk_iso;
}
]);
