window.pixelBatch("371-iso",[
function(){
const hunter_iso = (() => {
  // 北国の猟師　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    G: "#ffbf2f", Y: "#fff28a", O: "#ca7026", H: "#733828",
    q: "#363047", b: "#2a56ae", s: "#f39964", a: "#202e63",
    c: "#258ee8", t: "#ffdab3", h: "#512531", Z: "#10959a",
    X: "#3bd7bf", T: "#ea9647", d: "#64ceff", J: "#aa5128",
    Q: "#0b5263"
  };
  const coat = { x: -5, y: -5, rows: [
    "..................KKKKKKKKKKKKK...................",
    "................KKdddddddddKKKKKK.................",
    "..............KKdddddddddKKBBBBBKKK...............",
    "............KKdddddKKKKKKBBWWCCCBBKKKKKK..........",
    "...........KdddddKKBBBBBBWWWWWWCCABBBBBBKK........",
    ".........KKdddddKBBWWWCCWWWWWWWCCCAWWWCCBBK.......",
    "........KdddKKKKBWWWWWWCCAWWWWWCCCAAWWWCCABK......",
    "........KdKKBBBBWWWWWWWCCAAWWWCCCAAASWWCCAABK.....",
    ".......KdKBBWWCCCWWWWWCCCAAWWCCCCAAASWCCCAABBKK...",
    "......KdKBWWWWWWCCAWWCCCCAASCCCCAAAASCCCCAASCBBK..",
    ".....KdKBWWWHHHHHCCACCCCAAASCCCAAAAASCCCAAASCAABK.",
    ".....KKBWWWHYYYGGHCAACCAAAASCAAAAAASSCCAAAASCCABK.",
    "....KKBCWWHYYYYYGGHAASAAAASAAAAAAASSAAAAAASCCAAABK",
    "....KKBCCHYYddddXGOHASAAASSAAAAAASSAAAAAASSCAAASBK",
    "....KKBCHYYddWWddXGOHSASSSAAAAASSSAAAAASSSCAAAASBK",
    "...KKBWWHYYddWWddXGOHSSSBBBSSSSSBBBSSSSSAAAAAASBK.",
    "...KBWWWHYdddddddXQOHSBBKKKBBBBBKKKBBBAAAAAAASSBK.",
    "..KBWWWWHGddddddXZQOHBKKJJJKKKKKtttKKKBBSSSSSBBK..",
    ".KBCWWWWHGXddddXXZQHHBKJJJJJJtttttttttKKBBBBBKK...",
    ".KBCCWWWHGGXXXXXZQOHHBKJJJJJJtttttttttttKKKKKHK...",
    ".KBCCCCWHOGZXXZZQQHHHBKJJJtJtttttttttttsKKssssK...",
    ".KBACWWWWHOOQQQQQHHHBKJJJJttttttttttttsKKWKssHK...",
    ".KBAWWWWWWHOOOOHHHHBKsJJJttttKKKttttttsKKKKssHK...",
    ".KBWWWWWWWWHHHHHHHBKtssJJtttKKWWKttttssKZZKssHK...",
    "KBCWWWWWWWCCHHHHHBKttssJttttKKWWKtttssssKKsssHK...",
    "KBCCWWWWWCWWCCCASBKtssHJttttKKKKKtssssssssssHHK...",
    "KBCCCCCCWWWWWWCCABKKKsHtttttKZZZKssssssssssHHHK...",
    "KBACCCCWWWWWWWCCCABBBKKttttttKKKsssssssssssHHHK...",
    "KBAACCWWWWWWWWCCWWCCCBBKPPPPPsssssssHHssssHHHK....",
    ".KBAACWWWWWWWCWWWWWWCCABKKKPPPssssHHsssssHHHHK....",
    "..KBACCWWWWWCWWWWWWWCCCABBBKKsssssssssssHHHHK.....",
    "...KBCCCCCCCWWWWWWWWCCWWWCCBBKssssssssHHHHHK......",
    "...KBACCCCCCWWWWWWWCWWWWWWCCABKsssssHHHHHHKK......",
    "...KBAACCCCCCWWWWWCWWWWWWWCCAABKssHHHHHHHKaaK.....",
    "....KBAAAAACCCCCCCCWWWWWWCCCAABKHHHHHHHKKbbaaK....",
    ".....KBAAAAACCCCCCCWWWWWCCCCAASBKHHHHKKbbbbaaK....",
    "......KBAAAAACCCCCCCCCCCCCCAAASBKKKKKcbbbbaaaaK...",
    ".......KBBSSAAAAAAACCCCCCCAAAASBKccccccbbbaaaaK...",
    "........KKBBBAAAAAAACCCAAAAAASBKcccccccbbaaaaaK...",
    "........KcKKKBAAAAAAAAAAAAAASSBKccccccccbaHHHHK...",
    "........KHHHHKBBSSSSAAAAAASSSBKccccccccHHHHHHHHK..",
    "........KHHHHHKKBBBBBBSSSSSBBKHHHHcHHHHHHHHHHHHK..",
    "........KHHHHHHHKKKKKKBBBBBKKYYYYYHHHHHHHHHHHHHaK.",
    ".........KHHHHHHHHHHHHKKKKKHGGGGGGHHHHHHHHHHHHaaK.",
    ".........KabbHHHHHHHHHHHHHHHGGJHHGHHHHHHHHHHaaaaaK",
    "........KaaabbbbbbHHHHHHHHHHOGGGGOHHHHHHHaaaddaaaK",
    "........KaaaaabbbbbbbbbbHHHHHHHHHHHHHaaaaaddaaaKK.",
    "........KaaaaaadddaaaaaaaaaaaaaAaaaaaaadddaaKKK...",
    ".........KKaaaaaaaddddddaaaaaaaAaddddddaaaKK......",
    "..........KKKKKaaaaaaaaadddddddddaaaaaaKKKK.......",
    "..........KSWWWKKKaaaaaaaaaaaaaaaaaaKKKJJOJK......",
    "..........KSAAAWWWKKKKaaaaaaaKKKKKKKJJJJJOJJK.....",
    "...........KAAAJJJJOOJKKKKKKKHJHJJJJJJJJJJJJK.....",
    "...........KJJJJJJJJJOOOJK...KJHHJJJJJJJJJJJHK....",
    "...........KJHJJJJJJJJJJOJK...KKHHHJJJJJJJJHHK....",
    "...........KHHJJJJJJJJJJOJJK....KKHHHHHHHHHHK.....",
    "...........KHJHJJJJJJJJJJJJK......KKKHHHHHHK......",
    "............KJHHJJJJJJJJJJJHK........KKKKKK.......",
    ".............KKHHHJJJJJJJJHHK.....................",
    "...............KKHHHHHHHHHHK......................",
    ".................KKKHHHHHHK.......................",
    "....................KKKKKK........................"
  ] };
  const glasses = { x: 2, y: 9, rows: [
    "................................KKKKKKKK..............",
    "...............................KBBBBBBBBKK............",
    "..............................KBBBBBBBBBBBKK..........",
    ".............................KBBBBBBBqBSSSBqK.........",
    "...................KKKKKKKK.KBBBBBBBBSSSSSSSBK........",
    "..................KBBBBBBBBKKBBBBBBBSSSaaaaaSBK.......",
    ".................KBBBBBBBBBBBKKBBBqSSSaddddZaSqK......",
    "................KBBBBBBBqBSSSBqKDBBSSadddWddZKKK......",
    "...............KKKBBBBBBSSSSSSSBKqSSaddWWWdKKOOOKK....",
    ".............KKOOOKKBBBSSSaaaaaSBKSSaddWWWKTTTTOOJK...",
    "............KTTTTOOJKqSSSaddddZaSqKSaddWWKTTTTTTOJJK..",
    "...........KTTTTTTOJJKSSadddWddZaBKSZddWKOTTTTTOTTJHK.",
    "..........KOTTTTTOTTJHKaddWWWddZZaqKadddKTTTTOOOOJJHK.",
    ".........KKTTTTOOOOJJHKaddWWWddZZaqKaZddKTTTOOOOJJHHK.",
    "......KKKaKTTTOOOOJJHHKaddWWWddZZaqKaZZKOOTOOOOJJHHHhK",
    "....KKaccKOOTOOOOJJHHHhKddWdddZZZQqKSaZKJOOHOJJHHHJHhK",
    "...KaccccKJOOHOJJHHHJHhKdddddZZZZaqKBSaKJOOHHHHHHJHHhK",
    "..KccccccKJOOHHHHHHJHHhKZdddZZZZQaqKqqBaKJOOHHHJJJHhK.",
    ".KbcccccccKJOOHHHJJJHhKaZZXXXXZQQaqKqqqqKJJJJJJJJHHhK.",
    ".KccccccccKJJJJJJJJHHhKSaZZZZZQQaqKKDqqqKHJJJJJHHHhhK.",
    "KbccccccccKHJJJJJHHHhhKBSaQQQQQaqqK.KKKKKKHHHHHHhhhK..",
    "KbcccccccccKHHHHHHhhhKqqqBaaaaaqqK........KhHHhhhhK...",
    "KbbccccccccCKhHHhhhhKDDqqqqqqqqqK..........KKhhhKK....",
    "KabcccccccccCKKhhhKKaKKDqqqqqqqK.............KKK......",
    "KabbbccccbbbbbCKKKaaK..KKKKKKKK.......................",
    ".KabbbbbbbbbaaaaaaKK..................................",
    ".KaaabbbbaaaaaaaKK....................................",
    "..KaaaaaaaaaaaKK......................................",
    "...KKaaaaaaKKK........................................",
    ".....KKKKKK..........................................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 13, y + 14, 1, 1);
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
    const t = frame % 60;
    const k=(t+8)%60;
    const lift=Math.min(1,Math.max(0,(k-9)/9),Math.max(0,(51-k)/9));
    const scan=Math.round(2*lift*Math.sin((k-18)*Math.PI/12));
    paint(coat);
    paint(glasses,scan-Math.round(3*(1-lift)),Math.round(12*(1-lift)));
    if(k>=20&&k<31)star(29+2*(k-20)+scan,20,2,"W");
    return canvas;
  };
})();
return hunter_iso;
},
function(){
const mushroommimic_iso = (() => {
  // 毒傘の跳ね玉　36コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    i: "#cbb7ff", h: "#9c6cfa", g: "#7241b1", N: "#237942",
    L: "#adec55", T: "#ea9647", I: "#ffdf9e", J: "#a84d2f",
    f: "#49266a"
  };
  const spore = { x: 4, y: 15, rows: [
    "..................KKKKKKK...................",
    "..............KKKKfffffffKKKK...............",
    "............KKffgggggffffffffKK.............",
    "...........KfggggggggggffffffffK............",
    ".........KKgggggggggggggffffffffKK..........",
    "........KfgggggggggggggggffffffffDK.........",
    ".......KfggggggggggggggggfffffffffDK........",
    ".......KggggggggggggggKKKKKKKKKKKffK........",
    "......KfgggggggggggKKKKKKKKKKKKKKKKDK.......",
    ".....KfggggggggggKKKKKKKKKKKKKKKKKKKDK......",
    ".....KfgggggggggKKKKKKKKKKKKKKKKKKKKKK......",
    "....KffggggggggKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KffgggggggKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "....KffggggggKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KffffgggggKKKKKKKKKKKKKKKKKKKWWWKKKKK....",
    "...KfffffgggKKKKKKKKKKKKKKKKKKKKWWWKKKKKK...",
    "...KffffffffKKKKKKKKWWWKKKKKKKKKWWWKKKKKK...",
    "...KffffffffKKKKKKKKWWWKKKKKKKKKGGGGKKKKK...",
    "...KfffffffKKKKKKKKKWWWKKKKKKKKKKKKKKKKKK...",
    "....KffffffKKKKKKKKGGGGGKKKKKKKKKKPPPKKK....",
    "....KffffffKKKKKKKKKKKKKKKKKKKKKKPPPPPKK....",
    "....KffffffKKKKKPPPKKKKKKKKKKKKMWWPPPKKK....",
    ".....KffffffKKKPPPPPKKKKKMMMMWWWWMKKKKK.....",
    ".....KDfffffKKKKPPPKKWWWWWWWWWWWWKKKKKK.....",
    "......KDffffKKKKKKKKKKWWWWWMWWWWMKKKKK......",
    ".......KDffffKKKKKKKKKKWWWWMMWWWKKKKK.......",
    ".......KDDDDDfKKKKKKKKKMWWMMMMWMKKKKJKKKKK..",
    ".......KKDDDDDDKKKKKKKKKMWMMMMMKKKKJHJJJJJK.",
    "..KKKKKJOKKDDDDDKKKKKKKKKMMMMMKKKKOIHHOOJJK.",
    ".KJJJJJHJIJKDDDDDDKKKKKKKKKMKDDKKHJJHHHJJJHK",
    ".KOOOOHHIJHKKKDDDDDDDDDDDDDDDKK..KHHHHHHHHK.",
    "KHJJJHHHJJHK..KKKKDDDDDDDKKKK.....KHHHHHHHK.",
    ".KHHHHHHHHK.......KKKKKKK..........KKKHHHK..",
    ".KHHHHHHHK............................KKK...",
    "..KHHHKKK...................................",
    "...KKK......................................"
  ] };
  const cap = { x: -4, y: -3, rows: [
    "............................KKKK..........................",
    "........................KKKKffffKKKK......................",
    ".....................KKKffffffffffffKKK...................",
    "...................KKffffffgggfffffffffK..................",
    ".................KKffffffgghhhhgggffffffKK................",
    "...............KKffffffhhhhiiiiiihggggffffK...............",
    ".............KKfffffhhhhhiWWWWWWiiihhgggfffK..............",
    "............KfffffhhhhhhiWWWWWWWWiiihhhggfffKK............",
    "...........KffffghhhhhhhWWWWWWWWWWiiihhhggffffK...........",
    "..........KffffghhhhhhhhWWWWWWWWWWWiihhhhggffffK..........",
    ".........KffffhiiiiihhhhiWWWWWWWWWWiihhhhhggffffK.........",
    "........KffffhiiWiiiiihhhiWWWWWWWWiiihhhhhhiiifffK........",
    "........KffhhiWWWWWiiiihhhiWWWWWWiiihhhhhWWWWWWiffK.......",
    ".......KffhhiWWWWWWWiiihhhhhiiiiiihhhhhhiWWWWWWWifK.......",
    "......KffhhhiWWWWWWWWiihhhhhhhhhhhhiiihhWWWWWWWWiffK......",
    ".....KfffhhhWWWWWWWWWiihhhhhhhhhhhhiiihiWWWWWWWWWiffK.....",
    "....KfffhhhhWWWWWWWWiiihhhhhhhhhhhhiiigiiWWWWWWWWigffK....",
    "....KffghhhhiWWWWWWWiiigggghhhhhhhgggggiiWWWWWWWiigffK....",
    "...KffghhhhhiiWWWWWiiiggggiiiiigggggggggiiWWWWWWigggffK...",
    "..KfffhhhhhhhiiiWiiiiggggiWWWiiiggggggggiiiiiiiiiggggffK..",
    "..KffghhhhhhhhhiiiiigggggWWWWWiigggggggggiiiiiiigggggffK..",
    ".KfffhhhhihhhhgggggggggggiWWWiiigggggggggggiiiggggggggffK.",
    ".KffggggiiihgggggggggggfffiiiiigggggggggggfffffgggggggffK.",
    ".KffgggiiiiigggggggggfffffffffffgggggfffffffffffffffgggffK",
    "KffgggggiiiggggggggffffffffffffffffffffffffffffffffffffffK",
    "KfffgggggigggggggffffffffffffffffffffffffffffffffffffffffK",
    ".KfffggggggggggffffffffffOIOIfffffffffffffIIIfffffffffffK.",
    "..KffffggggffffffffffffIOIIOIIIOIfffffIOOIIIIIIITffffKKK..",
    "...KKffffffffffffffffIIOIIIOIIIOIIIIOIIIIOOITTTDDKKKK.....",
    ".....KKfffffffffffTTTIOIIIIOIIIIOIIIIOTTTTTDDDKKK.........",
    ".......KKKKfffffDDDDDTTTTTTTTTTTTTTTDDDDDDKKKK............",
    "...........KKKKKKKKKKDDDDDDDDDDDDDDDKKKKKK................",
    ".....................KKKKKKKKKKKKKKK......................"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 15, y + 21, 1, 1);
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
    const t = frame % 36;
    const k=(t+8)%36;
    const jump=Math.max(0,1-((k-13)/12)**2);
    const y=-Math.round(10*jump);
    const squash=k>=25?Math.round(4*Math.sin((k-25)*Math.PI/11)):0;
    paint(spore,0,y);
    paint(cap,0,y+squash);
    for(let i=0;i<7;i++){
      const age=k-i;
      if(age<0||age>22)continue;
      const x=Math.round(24+(i-3)*(5+age*.17));
      const v=20+i-Math.round((22-Math.abs(i-3)*2)*Math.sin(age*Math.PI/22));
      disc("N",x,v,2);
      disc("L",x,v-1,1);
    }
    return canvas;
  };
})();
return mushroommimic_iso;
},
function(){
const elephant_iso = (() => {
  // 水遊びの子ゾウ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    p: "#ff90b5", u: "#ffcedc", d: "#64ceff", F: "#fff2ce",
    n: "#bcf4ff"
  };
  const calf = { x: -1, y: 4, rows: [
    "..................................K................",
    ".........................K.......KBK...............",
    "........................KBKK....KBBKKKKKKKKK.......",
    ".............KKKKKKKK...KBBBKK..KBBKBBBBBBBBK......",
    "...........KKAAAAAAAAKKKKBBSBBKKBSBKKKBBBBBBBK.....",
    "..........KAAAACCCAAAAASKKBBSBBBSBBAAAKKBBBBBBK....",
    ".........KAACCCuuppppAAAAKBBBSSBSBBAAAAAKKpppBBK...",
    "........KAACuuuuuuuupppAAAKBBBBSBBBAAAAAASKpppBBK..",
    ".......KAACuuuuuuuuuupppAAAKBBBBBBBAAAAAAASKpppBK..",
    ".......KACuuuuuuuuuuuupppAASKBBBBBAAAAAAAAASKppBK..",
    "......KACAuuuuuuuuuuuuupppAASKCBCCAAAAAAAAASSKpBK..",
    "......KAAuuuuuuuuuuuuuuppppASKCCCCAAAAAAAAASSBKBK..",
    ".....KAAAuuuuuuuuuuuuuuupppPSSKCCCAAAAAAAAAASSKBK..",
    ".....KAAAuuuuuuuuuuuuuuuppppASKAAAAAAAAAAAAASSBKK..",
    ".....KAAPuuuuuuuuuuuuuuuppppASSKAAAAAAAAAAAKKSBKK..",
    ".....KAAPuuuuuuuuuuuuuuuppppPSSSKAAAAAAAAAKKWKBDK..",
    ".....KAAPuuuuuuuuuuuuuuupSSSSASSKAKKKAAAAAKKKKBBK..",
    ".....KAAPpuuuuuuuuuuuuuupSSSSASSKKKWWKAAAAKBBKBBK..",
    ".....KSAPpuuuuuuuuuuuuuppSSSSASSKKKWWKAAAAAKKSBBK..",
    ".....KSAPppuuuuuuuuuuuuppSSSASSSKKKKKKAAAAAAAABDK..",
    ".....KSAAPppuuuuuuuuuupppSSSASSSKKBBBKAAAAAAAABDK..",
    ".....KBSAPpppuuuuuuuupppppSASSSSKAKKKAAAAAAAAABDK..",
    "....KKBSAPPpppppuuppppppppSASSSSKPPAAAAAAAAAAAAFK..",
    "....KAKBSAPPppppppppppppppASSSSSKPPAAAAAAAAAAFFFK..",
    "....KSKBSSAPPppppppppppppPASSSSSKPPAAAAAAAAAFFFFFK.",
    "....KSAKBSSSPPppppppppppPASSSSSSKAAAAAAAAAAAAFFFFK.",
    "....KSAKBBSSSPPPppppppPPPSSSSSSKAAAAAAAAAAAAAADFFFK",
    "....KSSAKBBSSSPPPPPPPPPPSSSSSSKAAAAWWWWWWAAAAADKKFK",
    "...DKSSSSKBBSSSSSPPPPPSSSSSSSKAAAAAWFWWWWAAAAAK..K.",
    "...DBKSSSSKBBSSSSSSSSSSSSSSSKAAAAAAAWFFWWAAAADK....",
    "..DBDKSSSSSKBBBBSSSSSSSSSSSKAAAAAAAAWWFFWAAADK.....",
    "..DBDKBSSSSSKKBBBBBBBBBSSSKSAAAAAAAAAWFFWWADK......",
    "..DBD.KSSSSSSSKKBBBBBBBKKKBBBBAAAAAAAWWFFWDK.......",
    "..DBD..KBSSSSSSSKKKKKKKDBBBBBBBBAAAAAAWWFWKK.......",
    ".DBDD..KKBSSSSSSSSSSSSBKKDDDDDDDDDDDDDDDWWKK.......",
    ".DDDD..KSKBBBBBBBBBBBBBBBKKDDDDDDDDDDDKKKKDK.......",
    ".DDDD..KSSKKBBBBBBBBBBBBDDDKKKKKKKKKKKABCCDK.......",
    ".DDDD..KSASSKKDDDDDDDDDDDDDDDKKSSSSSKCABCCDK.......",
    ".DDD...KSAAAAAKKKDDDDDDDDDKKKSSSSSSDKAASSBDK.......",
    "DDDD...KSAAAAAASSKKKKKKKKKSSSSSSSSSDKAASBDDK.......",
    "DDD....KSAAACCABCCDKSSSBKSASSSSSSSBDKSSBBDK........",
    ".DD....KSAACCCABCCDKKKKKKSAAAAAASSBDKSSBKK.........",
    ".......KBAAAAAASSBDK....KSAAAAAASSBDKKKK...........",
    ".......KBSSAAAASBDDK....KSAAACCABCCDK..............",
    "........KSSSSSSBBDK.....KSAACCCABCCDK..............",
    ".........KKSSSSBKK......KBAAAAAASSBDK..............",
    "...........KKKKK........KBSSAAAASBDDK..............",
    ".........................KSSSSSSBBDK...............",
    "..........................KKSSSSBKK................",
    "............................KKKKK.................."
  ] };
  const trunk = { x: 35, y: 14, rows: [
    "................KKKKK....",
    "..............KKCCCCCKK..",
    ".............KCCCBBBCCCK.",
    ".............KCBDDDBBBCK.",
    "............KCCDDDDDBBCCK",
    ".............KCBDDDBBBCK.",
    ".............KCCCBBBCCCK.",
    ".............KDSCCCCCBBK.",
    ".............KDSAAAAABBDK",
    "...KKKKK.....KDSSSSSSSBDK",
    "..KBABBBK.....KDAAAAABBDK",
    ".KSAAASBBKK...KDAAAAABBDK",
    ".KAAAAAABBBK..KSAAAAABBDK",
    "KDSAAAAAASBBKKKBBAAASBBDK",
    "KDSSAAABAAABBBAAABBBSBBDK",
    "KDSSSABAAAASAAAAAAASSBBDK",
    ".KDSSSBAAAASAAAAAASSBBDK.",
    ".KDDSBSSAASAAAAAASSSBBDK.",
    "..KDDBSSSASAAAAASSSBBDK..",
    "...KDDDSSSSAAASSSSBBDDK..",
    "....KKDDBSSSSSSSBBBDDK...",
    "......KDDDBBBBBBBDDDK....",
    ".......KKDDDDDDDDDKK.....",
    ".........KKDDDDDKK.......",
    "...........KKKKK........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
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
    const k=(t+25)%60;
    const lift=Math.max(0,Math.min(1,k/13,(55-k)/13));
    paint(calf);
    turn(trunk,40,29,(1-lift)*1.23*180/Math.PI,0,0,true);
    if(k>=12&&k<=47){
      for(let j=Math.max(0,k-30);j<Math.min(k-11,25);j++){
        const x=53-Math.round(.03*j*j);
        const y=17-Math.round(j*2.35-j*j*.08);
        disc("d",x,y,1);
        if((j+k)%6<3)dot(x-1,y,"n");
      }
      for(let i=0;i<3;i++){
        const age=(k+5*i)%16;
        if(k>19)disc("d",47-Math.round(age*.9+i*3),Math.round(1-.7*age+.1*age**2)+i,1);
      }
    }
    return canvas;
  };
})();
return elephant_iso;
},
function(){
const locket_iso = (() => {
  // 追憶のロケット　72コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", p: "#ff90b5", u: "#ffcedc",
    d: "#64ceff", F: "#fff2ce", I: "#ffdf9e", J: "#aa5128",
    n: "#bcf4ff"
  };
  const jewel = { x: 11, y: -8, rows: [
    "........................................KKKKK...",
    ".....KKK..............................KKYYYOOK..",
    "...KKYYYKKK..........................KYYYYGOOOK.",
    "..KGGGYYYYYKK.......................KYYYGGGGOOOK",
    ".KGGGGGGYYYYYK.....................KYYJJJJJGOOOK",
    "KJGGGGYYJJYYYYK...................KYJKKKKKJJJOOK",
    "KJGGJYKKKKJJJKK................KKKKKKKK...KKJOOK",
    "KJGGK....KKKKYKKK.............KYYYYYYYYK...KJGK.",
    "KJJGKK..KGGYYYYYYKK..........KYYYYYGGGOOKKKGGK..",
    ".KJGGGKKGGGGGGYYYYYK........KYKKKKKJJGOOOKGGK...",
    ".KJJGGKJGGGGJJJJJGYYK......KKKYYYYOKJJJOOKGK....",
    "..KJJJKJGGJKKYYYYYKKOK....KKYYYYGOOOKKJOOKK.....",
    "...KKJKJGGKOJKKGGYYYKK...KYYYYGGGGOOOKJOOK......",
    ".....KKJGGKKKKGGGGGYYYK.KYYYJJJJJGOOOKGOK.......",
    "......KJJGGGKGGGGGGGYYYKJYJKKKKKJJJOOKGK........",
    ".......KJJGKJGGGGJJJJJYKYGKKGGGGKKJOOKK.........",
    "........KJJKJGGJKKKKKKKGGGGGKJJJJKJGKK..........",
    ".........KKKJJGKJJJKGGGYYYYYYKKKKGGGK...........",
    "...........KKJGKKKKKGGGGYYYYYYYKGGGK............",
    "............KJKGGKKGGGGJJJJJGGOOKJK.............",
    ".............KJJGKJGGJKKKKKJJJOOKK..............",
    "..............KJJKJGGKKKGGGKKKOOK...............",
    "...............KJKJKKYYGFFGGGGKKK...............",
    "................KKKGYYFFGGGGGGGGK...............",
    "................KHGYFFYYGGGGGGGGGK..............",
    "...............KHGYFYYYGGJGGGGGGGGK.............",
    "..............KHGYYFYJJMMMMMJJGGGGGK............",
    ".............KHHGYFYJMMMpppMMMJGGGGK............",
    ".............KHGYFYJMMMuuuppMMMJGGGGK...........",
    "............KHHGFYJMMMuuuuuppMMMJGGGK...........",
    "............KHGYFJMMMMuuuuuppMMMMJGGGK..........",
    "...........KHHGFYJMMMpuuuuupppMMMJGGGK..........",
    "..........KKKGGGJMMMMpuuuuupppMMMMJGGGK.........",
    ".........KYYYKGGJMMMMpuuuuupppMMMMJGGGK.........",
    "........KYYYYYKJMppppMpuuupppMppppMJGGK.........",
    "........KYYYYOKpuuuupppppYpppuuuupppGGOK........",
    "........KYYYGOKuuuuuuppFFFYYuuuuuupppGOK........",
    "........KYYYGOKuuuuuuuFFFFYYGuuuuupppGOK........",
    "........KYYYGOKpuuuuuYFFFFYYGOuuuppppGGK........",
    "........KYYYGOKppuuuuYFFFYYYGOuupppppGGK........",
    "........KYYYGOKppppppYYYYYYGGOppppppGGGK........",
    "........KHHHHHKMpppppYYYYYGGOJpppppMGGOK........",
    "........KYYYGOKMMMpppGGGGGGOOJpppMMMGGOK........",
    "........KYYYGOKJMMMMuuGGGGOOJppMMMMJGGOK........",
    "........KYYYGOKJMMMuuuuOOOJJuuppMMMJGGOK........",
    "........KYYYGOKJMMpuuuuupJpuuupppMMJGGOK........",
    "........KGYYGHKJMMpuuuuupppuuupppMMJGGHK........",
    "........KGGGOHKGJMpuuuuppppuuupppMJGGOHK........",
    ".........KGGOKGGJMpuuupppppuuupppMJGGOK.........",
    "..........KKKHOGGJpppppppMpppppppJGGOHK.........",
    "..........KHHHOGGJMpppppMMMpppppMJGGOHK.........",
    "..........KHHHHOGGJMppMMMMMMMppMJGGOHK..........",
    "...........KHHHOGGGJMMMMMMMMMMMJGGGOHK..........",
    "...........KHHHHOGGGJMMMMMMMMMJGGGOHK...........",
    "............KHHHHOGGGJJMMMMMJJGGGOHK............",
    ".............KHHHOOGGGGGGJGGGGGGOOHK............",
    ".............KHHHHHOOGGGGGGGGGOOHHK.............",
    "..............KHHHHHOOOOGGGOOOOHHK..............",
    "...............KHHHHHHOOOOOOOHHHK...............",
    "................KKHHHHHHHHHHHHKK................",
    "..................KHHHHHHHHHHK..................",
    "...................KKKKKKKKKK..................."
  ] };
  const cover = { x: 22, y: 12, rows: [
    ".............KKK.............",
    "..........KKKGGGKKK..........",
    "........KKYYGFFGGGGKK........",
    ".......KGYYFFGGGGGGGGK.......",
    "......KGYFFYYGGGGGGGGGK......",
    ".....KGYFYYYGGJGGGGGGGGK.....",
    "....KGYYFYJJcccccJJGGGGGK....",
    "....KGYFYJcddccccccJGGGGK....",
    "...KGYFYacdddddcccccaGGGGK...",
    "...KGFYacddWdddcccccbaGGGK...",
    "..KGYFJcddWnddddcccccbJGGGK..",
    "..KGFYaddWnnddddcccccbaGGGK..",
    ".KGGGacdWnnndddccccccbbaGGGK.",
    ".KGGGacdnnnddddccccccbbaGGGK.",
    ".KGGJacnnnnddddccccccbbaJGGK.",
    "KOGGaccnnndWWdcccccccbbbaGGOK",
    "KOGGaccnnddWWccccccccbbbaGGOK",
    "KOGGaccdddddcccccccccbbbaGGOK",
    "KGGGacccddccccccccccbbbbaGGGK",
    "KGGGacccccccccccccccbbbaaGGGK",
    "KGGGaccccccccccccccbbbbaaGGGK",
    "KOGGaccccccccccccccbbbbaaGGOK",
    "KOGGacccccccccccccbbcbbaaGGOK",
    "KOGGabcccccccccccbbbcbaaaGGOK",
    "KOGGaaccccccccccbbbbcbaaaGGOK",
    "KOGGaabccccccccbbbbcbaaaaGGOK",
    "KHGGJabbbcccbbbbbbbcaaaaJGGHK",
    "KHOGGaabbbbbbbbbbbbcaaaaGGOHK",
    ".KOGGaabbbbbbbbbbbcaaaaaGGOK.",
    ".KHOGGaabbbbbbbbbcaaaaaGGOHK.",
    ".KHOGGJaabbbbbbbcaaaaaJGGOHK.",
    "..KHOGGaaaaaaaaaaaaaaaGGOHK..",
    "..KHOGGGaaaaaaaaaaaaaGGGOHK..",
    "...KHOGGGJaaaaaaaaaJGGGOHK...",
    "....KHOGGGJJaaaaaJJGGGOHK....",
    "....KHOOGGGGGGJGGGGGGOOHK....",
    ".....KHHOOGGGGGGGGGOOHHK.....",
    "......KHHOOOOGGGOOOOHHK......",
    ".......KKHHOOOOOOOHHKK.......",
    ".........KHHHHHHHHHK.........",
    "..........KKKKKKKKK.........."
  ] };
  const inside = { x: 22, y: 12, rows: [
    ".............KKK.............",
    "..........KKKGGGKKK..........",
    "........KKYYGFFGGGGKK........",
    ".......KGYYFFGGGGGGGGK.......",
    "......KGYFFYYGGGGGGGGGK......",
    ".....KGYFYYYGGJGGGGGGGGK.....",
    "....KGYYFYJOOOOOOOJGGGGGK....",
    "....KGYFYJOOOIIIOOOJGGGGK....",
    "...KGYFYOOOIIIIIIIOOOGGGGK...",
    "...KGFYOOIIIIIIIIIIIOOGGGK...",
    "..KGYFJOIIIIIIIIIIIIFOJGGGK..",
    "..KGFYOOIIIIIIIIIIFFFFOGGGK..",
    ".KGGGJOIIIIIIIIIFFFFFFOJGGGK.",
    ".KGGGOOIIIIIIIFFFFFFFFFOGGGK.",
    ".KGGJOIIIIIIIFFFFFFFFFFOJGGK.",
    "KOGGJOIIIIIFFFFFFFFFFFIOJGGOK",
    "KOGGOOIIIFFFFFFFFFFFIIIOOGGOK",
    "KOGGOOIFFFFFFFFFFFIIIIYOOGGOK",
    "KGGGOIFFFFFFFFFFFIIIYYYIOGGGK",
    "KGGGOIFFFFFFFFFFFIYYYYYIOGGGK",
    "KGGGOIFFFFFFFFFFFYYYYYIIOGGGK",
    "KOGGOIFFFFFIFFFFFYYYYYIIOGGOK",
    "KOGGOIFFFIIIFFFFFYYYYYIIOGGOK",
    "KOGGOOFIIIIYYFFFYYYYYIIOOGGOK",
    "KOGGOOIIIYYYYYYYYYYIIIIOOGGOK",
    "KOGGJOIYYYYYYYYYYIIIIIIOJGGOK",
    "KHGGJOYYYYYYYYYIIIIIIIIOJGGHK",
    "KHOGGOOYYYYYYIIIIIIIIIOOGGOHK",
    ".KOGGJOYYYYIIIIIIIIIIIOJGGOK.",
    ".KHOGGOOYIIIIIIIIIIIIOOGGOHK.",
    ".KHOGGJOIIIIIIIIIIIIIOJGGOHK.",
    "..KHOGGOOIIIIIIIIIIIOOGGOHK..",
    "..KHOGGGOOOIIIIIIIOOOGGGOHK..",
    "...KHOGGGJOOOIIIOOOJGGGOHK...",
    "....KHOGGGJOOOOOOOJGGGOHK....",
    "....KHOOGGGGGGJGGGGGGOOHK....",
    ".....KHHOOGGGGGGGGGOOHHK.....",
    "......KHHOOOOGGGOOOOHHK......",
    ".......KKHHOOOOOOOHHKK.......",
    ".........KHHHHHHHHHK.........",
    "..........KKKKKKKKK.........."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 17, 1, 1);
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
    const k=(t+31)%72;
    const open=Math.max(0,Math.min(1,(k-7)/19,(64-k)/17));
    const scale=Math.cos(open*Math.PI);
    const lid=scale<0?inside:cover;
    const width=Math.max(2,Math.round(lid.rows[0].length*Math.abs(scale)));
    const offset=Math.round(-11*(1-open));
    paint(jewel,offset);
    lid.rows.forEach((row,j)=>{
      for(let i=0;i<width;i++){
        const x=offset+22+(scale<0?-i:i);
        const y=lid.y+j+Math.round(i*(scale<0?.13:0)+3*i/width*Math.sin(open*Math.PI));
        const c=width<=4?(j<3||j>lid.rows.length-3?".":i===0||i===width-1||j===3||j===lid.rows.length-3?"H":"Y"):row[Math.round(i*(row.length-1)/(width-1))];
        if(c!==".")dot(x,y,c);
      }
    });
    if(k>=26&&k<45)star(35,32,1+Math.round(3*Math.sin((k-26)*Math.PI/19)),"W");
    return canvas;
  };
})();
return locket_iso;
},
function(){
const eggcup_iso = (() => {
  // 半熟ゆで卵　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", G: "#ffbf2f", Y: "#fff28a", O: "#ca7026",
    b: "#2a56ae", a: "#202e63", c: "#258ee8", d: "#64ceff",
    F: "#fff2ce", I: "#ffdf9e"
  };
  const egg = { x: 5, y: 12, rows: [
    ".............KKKKKKKKKKKKK.............",
    "..........KKKCCCYYYYYYYCCCKKK..........",
    ".......KKKCCYYYYYYYYYYYYYGGCCKKK.......",
    "......KCCCYYYYYFFYYYYYYYYYYGGCCCK......",
    ".....KCFFYYYFFFFFFFYYYYYYYYGGGFFCK.....",
    "....KCFIYYFFFFFFFFFYYYYYYYYGGGGIFCK....",
    "...KCFIYYYFFFFFFFYYYYYYYYYGGGGGGIFCK...",
    "..KCFIGYYYWYFFYYYYYYYYYYYYGGGGGGOIFCK..",
    "..KCFIGYYWYYYYYYYYYYYYYYGGGGGGGOOIFCK..",
    "..KCFIGYYYYYYYYYYYYYYYGGGGGGGGGOOIFCK..",
    "..KWFIIGGYWYYYYYYYYYGGGGGGGGGGOOIIWCK..",
    "..KCWIIIGWWWGGGGGGGGGGGGGGGGOOOIIIWCK..",
    ".KKCWCWIWWCWWGGGGGGGGGGGGGOOOOWIIWCBKK.",
    ".KKCCWCWWCWCWGGGWWGGGGGGOOOOOWWWFWCBKK.",
    "KcKCCWWCWCWWCWWWWWWOOWOOOOOWWWCWWCWBKaK",
    "KcaKCCWWCWWWCWWWWWWOWWWWIIWWCCWCCWWKaaK",
    "KaaKCCWWWWWWWCWWWWWWWWWWWWWCWWWWWABKaaK",
    "KaaaKCCWWWWWWWWWWWWWWWWWWWWWWWWBABKaaaK",
    "KaaaKAAWWWWWWWWWWWWWWWWWWWWWABBABBKaaaK",
    "KaaaaKAAWWWWWWWWWWWWWWWWWAABBBABBKaaaaK",
    "KaaaaaKAAAWWWWWWWWWWWAAAABBBBABBKaaaaaK",
    "KaaaaaaKBAAAAAWWWWAAAAABBBBBBBBKaaaaaaK",
    "KacaaaaaKKBAAAAAAAAABBBBBBBBBKKaaaaaaaK",
    "KaacdaaaaaKBBBBBBBBBBBBBBBBBKaaaaaaaaaK",
    ".KaGbWdaaaaKKKBBBBBBBBBBBKKKaaaaaaaGaK.",
    ".KaaGbWWdaaaaaKKKKKKKKKKKaaaaaaaaaGaaK.",
    "..KaaGbbWddbbaaaaaaaaaaaaaaaaaaaaGaaK..",
    "...KaaGabbbddddddbbbbbbaaaaaaaaaGaaK...",
    "....KaaGGaabbbbbbbaaaaaaaaaaaaGGaaK....",
    ".....KaaaGGGaaaaaaaaaaaaaaaGGGaaaK.....",
    "......KaaaaGGGGGaaaaaaaGGGGGaaaaK......",
    "......KCCaaaaaGGGGGGGGGGGaaaaaCCK......",
    ".....KCCddWWaaaaaaaaaaaaaaaddddCCK.....",
    "....KCCdWWdddccdcaaaaaccbaddddddCCK....",
    "....KddddddddccdccccccccbaddddddddK....",
    "....KddddddddbccccccccccbaddddddddK....",
    "....KcdddddddbcccccccccbaadddddddaK....",
    "....KbcdddddddcccccccbbbadddddddaaK....",
    "....KbbdddddddddcccccbbddddddbbbaaK....",
    ".....KbcccdddddddddddddddccccaaaaK.....",
    "......KcccccccddddddddddcbbbbaaaK......",
    ".......KKKccccccccccccccbbbbbKKK.......",
    "..........KKKKccccccccccbKKKK..........",
    "..............KKKKKKKKKKK.............."
  ] };
  const cap = { x: 7, y: 3, rows: [
    ".............KKKKKKKKK.............",
    "...........KKWWWWWWWCCKK...........",
    ".........KKWWWWWWWWWWWCCKK.........",
    "........KWWWWWWWWWWWWWWCCCK........",
    ".......KWWWWWWWWWWWWWWWWCCCK.......",
    "......KWWWWWWWWWWWWWWWWWWCCCK......",
    ".....KWWWWWWWWWWWWWWWWWWWCCCAK.....",
    "....KWWWCCCWWWWWWWWWWWWWWCCCCAK....",
    "...KWWWWCCCWWWWWWWWWWWWWWCCCCAAK...",
    "..KWWWWCCCCWWWWWWWWWWWWWWWCCCAAAK..",
    "..KWWWWCCCWWWWWWWWWWWWWWWWWCCAAAK..",
    ".KWWWWCCCCWWWWWWWWWWWWWWWWWCCAAAAK.",
    ".KWWWWCCCWWWWWWWWWWWWWWWWWWCCAAAAK.",
    ".KWWWWCCCWWWWWWWWWWWWWWWWWWCCAAAAK.",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWCCAAAABK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAAK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWCAAAAAK",
    "KWWWWWWWWWWWWWWWWWWWWWWWWWWWAAAAAAK",
    "KCWWWWWWWWWWWWWWWWWWWWWWWWWWCCCCCAK",
    "KWCWWWWCWWWWWWWWWWWWWWWWWWWWCCCCCAK",
    ".KKCCWCCCWWWWWWWWWWWWWWWWWWCACCCACK",
    "...KCCCKCWWWWWCCWWWWCWWWWWCKCACACK.",
    "....KCK.KCWWCCKCWWWWCCCWWCCKKCACCK.",
    ".....K..KCCCCKKCCWWCKCCCCCK.KCCCK..",
    ".........KCKK..KCWCCKKKCCK...KCK...",
    "..........K....KCCCK...KK.....K....",
    "................KCK................",
    ".................K................."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 20, y + 16, 1, 1);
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
    const k=(t+30)%60;
    const open=Math.min(1,Math.max(0,(k-6)/12),Math.max(0,(54-k)/13));
    paint(egg);
    const drip=Math.max(0,Math.min(1,(k-16)/21,(51-k)/10));
    if(drip>0){
      const h=Math.round(drip*13);
      for(let j=0;j<=h;j++){
        line("O",28,23+j,33,23+j);
        line("G",28,23+j,31,23+j);
        dot(29,23+j,"Y");
      }
      disc("O",30,23+h,3);
      disc("G",30,22+h,2);
      dot(29,22+h,"F");
    }
    turn(cap,10,22,-open*.7*180/Math.PI,-Math.round(6*open),-Math.round(3*open),true);
    return canvas;
  };
})();
return eggcup_iso;
},
function(){
const cablebridge_iso = (() => {
  // 峡谷のつり橋　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", G: "#ffbf2f", O: "#ca7026", H: "#733828",
    h: "#512531", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55", T: "#ea9647", I: "#ffdf9e", J: "#aa5128",
    j: "#482333"
  };
  const rocks = { x: -4, y: -4, rows: [
    "............................................KKKKK...............",
    "...........................................KIOOOIK..............",
    "...........................................KOOOOOK..............",
    "...........................................KOOOOOK..............",
    "...........................................KTTTTTK..............",
    "..........................................KTTTTTTTK..KKKKK......",
    "..........................................KHTTTTTjK.KIOOOIK.....",
    "..........................................KHOOOHHjK.KOOOOOK.....",
    "...........................................KOOOHHK..KOOOOOK.....",
    "...........................................KOTOJHK..KTTTTTK.....",
    "...........................................KOTOJHK.KTTTTTTTK....",
    "...........................................KOTOJHKKKHTTTTTjK....",
    "...........................................KOTOJHKNKHOOOHHjK....",
    "......KKKKK................................KOTOJHKUUKOOOHHKK....",
    ".....KIOOOIK...............................KOTOJHKLLKOTOJHKNKK..",
    ".....KOOOOOK..............................KKJJJHhKUUKOTOJHKUUNK.",
    ".....KOOOOOK.............................KNKJJJHhKUUKOTOJHKLLUNK",
    ".....KTTTTTK.............................KNNKKKKKUUUKOTOJHKUUNVK",
    "....KTTTTTTTK............................KVNNUUUUUUUKOTOJHKUNNVK",
    "....KHTTTTTjK..KKKKK.....................KVNNNUUUUUUKOTOJHKNNVDK",
    "....KHOOOHHjK.KIOOOIK....................KDVNNNUUUUUKJJJHhKNNVDK",
    ".....KOOOHHK..KOOOOOK....................KDVNNNNNNNUKJJJHhKNVVDK",
    ".....KOTOJHK..KOOOOOK....................KDVVNNNNUUNNKKKKKVVABDK",
    ".....KOTOJHK..KTTTTTK....................KDBVVNNNNNVVNNNVVAAABDK",
    ".....KOTOJHK.KTTTTTTTK...................KDBBBVVNNNVVVVVVAAAABDK",
    ".....KOTOJHKKKHTTTTTjK...................KDBBBBVVNVSSSVVVAAAADDK",
    ".....KOTOJHKNKHOOOHHjK....................KBBBBDVVVSSSSBAAAABDK.",
    "....KKOTOJHKUUKOOOHHK.....................KDBBBBVVDSSSSBAAAABDK.",
    "..KKNKJJJHhKLLKOTOJHK.....................KDBBBBDVDSSSSBBAAABDK.",
    ".KNUUKJJJHhKUUKOTOJHKK....................KDBBBBDDDSSSSBBAAABDK.",
    "KNULLUKKKKKUUUKOTOJHKNK...................KDBBBBDDDSSBBSBAAABDK.",
    "KVNUUUUUUUUUUUKOTOJHKNK...................KDBBBBDDDDBSSSBAASBDK.",
    "KVNNUULLLLUUUUKOTOJHKVK....................KBBBBBDDDBSSSBAABBDK.",
    "KDVNNUUUUUUUUUKOTOJHKVK....................KBBBBBDDDBSSSBASBBDK.",
    "KDVNNNUUUUUUUUKJJJHhKDK....................KBBBBBDDDSBSSBSSBBDK.",
    "KDVVNNNNUUUUUNKJJJHhKDK....................KDBBBBDDSSBSBSSSBDDK.",
    "KDBAVVNNNNNNNUUKKKKKVDK....................KDBBBBBDSSSSBSSBBDK..",
    "KDBAAAVVNNNVVNNNNNVVBDK.....................KBBBBBDBSSBSSBBDDK..",
    "KDBAAAAVVVVVVNNNVVBBBDK.....................KBBBBBBBSSBSSBBDDK..",
    "KDDAAAAVVVSSSVNVVBBBBDK.....................KDBBBBBBBSSSBBDDDK..",
    ".KDBAAAABSSSSVVVDBBBBK......................KDBBBBBBBBSBBBDDK...",
    ".KDBAAAABSSSSDVVBBBBDK......................KDBBBBDDBBBBBDDDK...",
    ".KDBAAABBSSSSDVDBBBBDK.......................KBBBDDDDDDBBDDDK...",
    ".KDBAAABBSSSSDDDBBBBDK.......................KDBBDDDDDDDDDDDK...",
    ".KDBAAABSBBSSDDDBBBBDK.......................KDBDDDDDDDDDDDK....",
    ".KDBSAABSSSBDDDDBBBBDK.......................KDDDDDDDDKKDDDK....",
    ".KDBBAABSSSBDDDBBBBBK.........................KDDDDDKK..KKK.....",
    ".KDBBSABSSSBDDDBBBBBK.........................KDDDKK............",
    ".KDBBSSBSSBSDDDBBBBBK.........................KDKK..............",
    ".KDDBSSSBSBSSDDBBBBDK..........................K................",
    "..KDBBSSBSSSSDBBBBBDK...........................................",
    "..KDDBBSSBSSBDBBBBBK............................................",
    "..KDDBBSSBSSBBBBBBBK............................................",
    "..KDDDBBSSSBBBBBBBDK............................................",
    "...KDDBBBSBBBBBBBBDK............................................",
    "...KDDDBBBBBDDBBBBDK............................................",
    "...KDDDBBDDDDDDBBBK.............................................",
    "...KDDDDDDDDDDDBBDK.............................................",
    "....KDDDDDDDDDDDBDK.............................................",
    "....KDDDKKDDDDDDDDK.............................................",
    ".....KKK..KKDDDDDK..............................................",
    "............KKDDDK..............................................",
    "..............KKDK..............................................",
    "................K..............................................."
  ] };
  const board = { x: -5, y: -1, rows: [
    ".....jj.........",
    "...jjTTjj.......",
    ".jjTTOOTTjj.....",
    "jIITTTTOOTTjj...",
    "jjjIITTTTOOTTjj.",
    "jjjjjIITTTTOOTIj",
    ".jjjjjjIITTTIIjj",
    "...jjjjjjIIIjjjj",
    ".....jjjjjjjjjj.",
    ".......jjjjjjj..",
    ".........jjj...."
  ] };
  const pebble = { x: 9, y: 30, rows: [
    "...KKK...",
    "..KAASK..",
    ".KAAAASK.",
    "KAAAASSBK",
    "KSAASSBDK",
    "KSSSSSBDK",
    ".KBBBBDK.",
    "..KDDDK..",
    "...KKK..."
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
    const sag=x=>Math.round((8+2*Math.sin(a-x*.19))*Math.sin((x-8)*Math.PI/38));
    const level=x=>sag(x)-Math.round((x-8)*.35);
    paint(rocks);
    for(let x=8;x<=46;x++){
      const y=level(x);
      if((x-8)%6===0)line("H",x-4,11+y,x-4,22+y,2);
      disc("H",x-4,12+y,1);
      dot(x-4,11+y,"I");
      line("K",x-4,23+y,x-3,23+y);
    }
    for(let x=44;x>=9;x-=5)paint(board,x-2,21+level(x));
    for(let x=8;x<=46;x++){
      const y=17+level(x);
      if((x-8)%6===0)line("J",x+5,y,x+5,y+9,2);
      disc("j",x+5,y,1);
    }
    for(let x=8;x<=46;x++){
      dot(x+5,17+level(x),"G");
    }
    const fall=(t+24)%48;
    if(fall<32)paint(pebble,Math.round(Math.max(0,fall-18)/3),Math.round(Math.max(0,fall-18)**2*.12));
    return canvas;
  };
})();
return cablebridge_iso;
},
function(){
const venusflytrap_iso = (() => {
  // ハエトリソウ　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", R: "#f43c49", M: "#7e1933",
    P: "#ff8980", Y: "#fff28a", q: "#363047", V: "#154336",
    N: "#237942", U: "#4db349", L: "#adec55"
  };
  const stem = { x: -3, y: 16, rows: [
    "..............K.......................................",
    "............KKNKK.....................................",
    "...........KLLLNNK....................................",
    "..........KLLLLLNNKK..................................",
    ".........KULLLLLLLNNK.................................",
    ".........KULLLLLLLLNNK................................",
    ".........KUULLLLLLLLNNKK..............................",
    ".........KVUULLLLLLLLLNNK.............................",
    ".........KVVUULLLLLLLLLNNK............................",
    "..........KVVUUULLLLLLLLNNK...........................",
    "...........KVVUUULLLLLLLLNNK..........................",
    "............KVVVUULLLLLLLUNVK.........................",
    ".............KVVVUUULLLLLLNNK.........................",
    "..............KKVVUULLLLLLUNVK........................",
    "................KVVUULLLLLLNNK........................",
    ".................KVVULLLLLLUNVK.......................",
    "....KKKKKKK.......KVUULLLLLLNNK.......................",
    "...KNNNNNNNKKKK....KVULLLLLLUNVK.............KKK......",
    ".KKNNUUUUUNNNNVKK..KVUULLLLLUNNK.......KKKKKKVVVKKKKK.",
    "KUULLUUUUUUUUUNNNKK.KVLLLLLLUNNK.....KKUUUUUUUUUUVVNNK",
    ".KNUULLLUUUUUUUUUUNKKULLLLLLUNNK..KKKUUUUUUUUUUULLNNK.",
    ".KVNNUUULLLUUUUUUUUUKULLLLLUUNVK.KUUUUUUUUUUNLLLNNNVK.",
    ".KVNNNNUUUULLLUUUUUUUNLLLLLUNNVKKUUUUUUUUNNLLNNNNNVVK.",
    "..KVNNNNNNUUUULLLUUUUUNLLLLUNNVUUUUUUUUNLLLNNNNNNVVK..",
    "..KVVNNNNNNNUUUUULLUUUUNLLLUNUUUUUUUUNLLNNNNNNNNVVVK..",
    "...KVVNNNNNNNNNUUUULUUUUNLUUUUUUUUUULLNNNNNNNNNVVVK...",
    "....KVVNNNNNNNNNNUUULUUUUNUUUUUUUULLNNNNNNNNNNVVVK....",
    ".....KVVNNNNNNNNNNNUULLUUNUUUUUUULNNNNNNNNNNUVVVVK....",
    "......KVVNNNNNNNNNUUUUUUUUUUUUULLNNNNNNNNUUUVVVKK.....",
    ".......KVVVNNNNUUUUUUUUUUUUUVLLNNNNNNNNUUUVVVVK.......",
    "........KVVVNUUUUUUUUUUUUUUVVNNNNNNNUUUUVVVVVK........",
    ".........KKUUUUUUUUUULLLUUUVVNNNUUUUUUUVVVVKK.........",
    "........KUUUUUUULLLLLUUUUUVVVUUUUUUUVVVVVVK...........",
    ".......KUUUUUULLUUUUUUUUVVVVUUUUUUVVVVVVKK............",
    ".......KUUULLLUUUUUUUUVVVVVVVVVVVVVVVVKK..............",
    "......KUULLUUUUUUUUUVVVVVVVVVVVVVVVKKK................",
    ".......KUUUUUUUUUVVVVVVKKKKVVVKKKKK...................",
    ".......KVVVVVVVVVVVVVKK....KKK........................",
    "........KKKVVVVVKKKKK.................................",
    "...........KKKKK......................................"
  ] };
  const lower = { x: 7, y: 16, rows: [
    "....................................K....",
    "........K..........................KCK...",
    ".......KCK........KKKKKKKKK........KWK...",
    ".......KWK..KKKKKKRRRRRRRRRKKKKK...KWCK..",
    ".......KWCKKLMRRRRRRRRRRRRRRRRRCKKKKWCK..",
    "......KKWCMRRCRRRRPPPPPPPPPPPRRWRRLKCWK..",
    "..KKKKLLCWRRRWPPPPPCPPPPPCPPPPPWCRRCCWK..",
    ".KVVVLLCCWRRPWCPPPPWPPPPPWPPPPPWCRRCCWCK.",
    ".KVULLMCCWCRPWCPPPPWCPPPPWCPPRRCWRRCCWCK.",
    ".KULLLMCCWCRRCWPPPPWCPPPPWCRRRCCWRRCCCCLK",
    ".KULLLMCCCCRCCWRRRRCWRRRRCWRRRCCWCRMMLLLK",
    "KUULLLLMMMMRCCWCRRCCWRRRCCWRRRCCWCMMLLLLK",
    ".KUULLLLMMMMCCWCRRCCWCRRCCWCRRCCCCMLLLLK.",
    ".KUUULLLLLMMCCCCMMCCWCRRCCWCMMMMMLLLLLUK.",
    "..KUUULLLLLLLMMMMMCCCCMMCCCCMMLLLLLLLUK..",
    "..KNNUUULLLLLLLLLLLLLMLLLLLLLLLLLLLUNNK..",
    "...KKNNUUUUULLLLLLLLLLLLLLLLLLLUUUNNKK...",
    ".....KNNNNUUUUUUUULLLLLLLUUUUUUNNNNK.....",
    "......KKNNNNNNNNUUUUUUUUUNNNNNNNNKK......",
    "........KKKNNNNNNNNNNNNNNNNNNNKKK........",
    "...........KKVVVNNNNNNNNNVVVKK...........",
    ".............KKVVVVVVVVVVKKK.............",
    "...............KKKKVVVVKK................",
    "...................KKKK.................."
  ] };
  const upper = { x: 3, y: 1, rows: [
    ".....................KKK....................",
    ".................KKKKVVVKKK.................",
    ".............KKKKVVVVVVVVVVKKK..............",
    "...........KKVVVVVVVVVNNNNNVVVKK............",
    "..........KVVVVVVNNNUUUUNNNNNVVVK...........",
    ".........KVVVVVNNUUUUUUUUUUUNNNVVK..........",
    ".......KKVVVVNUUUUUUUUUUUUUUUUUNNVK.........",
    "......KVVVVVUUUUUUUYYYUUUUUUUUUUUNVK........",
    ".....KVVVVNUUUUUYYYUUUUULLLLLUUUUUNVK.......",
    "....KVVVNNUUUUYYUUUUULLLLLLLLLLLLLUNVK......",
    "...KVVVNNUUUUYUUUULLLLLLLLLLLLLLLLLLUVK.....",
    "...KVVVNUUUUYUUULLLLLLLLLLLLMMMMMMLLLUVK....",
    "..KVVVNUUUYYUULLLLLLLLMMMMMMMRRRMMMMLLNVK...",
    "..KVVVUUUYUUULLLLLLLMMMMMRRRRRRRRRRRMMCCVK..",
    "..KVVUUUUUUULLLLLLMMMMRRRRRRRRRRCCRRCCCWLK..",
    "..KVVUUUUULLLLLLMMMMMRRRRRCCRRCCCWRRRCCWCVK.",
    ".KVVNUUUULLLLLMMMMMMRRRRCCCWRRRCCWCRRCCCWVK.",
    ".KVVNUUUULLLLMMMMMMRCCRRRCCWCRRCCCWMMMCCWVVK",
    ".KVNNUUULLLLLMMMMRCCCWRRRCCCWRRRCCWMMMVCWKK.",
    "KVVNNUUULLLLMMCCRRRCCWCRRRCCWMMMMCWVVVVKWCK.",
    "KVVVNUUULLLLCCCWRRRCCCWRMMMCWMVVVVWCKKKKCWK.",
    ".KVVNUULLLLMMCCWCRMMCCWMVVVVWCVVVVCWK...KWK.",
    ".KVVVNNLLLMMMCCCWMMVVCWVVVVVCWKKKKKWK....K..",
    "..KVVNLLLLMMMMCCWVVVVVWCKKKKKWK....K........",
    "..KVVVLLNMMVVVVCWKKKKKCWK....K..............",
    "...KVVNVVVVKKKKKWCK...KWK...................",
    "...KVVVVVKK....KCWK....K....................",
    "....KVVKK.......KWK.........................",
    ".....KK..........K.........................."
  ] };
  const insect = { x: 42, y: 10, rows: [
    "..KK.....KKKK.",
    ".KCCKK..KAAAAK",
    "KCCCCCKKAAAAAK",
    "KCCCCCCAAAAAAK",
    "KCCCCCCCAAAAAK",
    "KCCCCCCCAAAAAK",
    "KCCCCBBBBDAAAK",
    ".KCCBBBBBBDAK.",
    "..KRWRBBBDDDK.",
    "..KRRRBBDDDqK.",
    "..KRRRDDDDqqK.",
    "...KDDDDDqqK..",
    "....KqqqqqK...",
    ".....KKKKK...."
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
    const t = frame % 60;
    const k=(t+7)%60;
    const bite=Math.max(0,Math.min(1,(k-21)/3,(55-k)/14));
    paint(stem);
    turn(lower,13,24,-.1*bite*180/Math.PI,0,0,true);
    if(k<=24||k>=53){
      const x=k<=24?-Math.round(20*Math.max(0,(k-5)/19)):Math.round((60-k)*.5);
      paint(insect,x,Math.round(2*Math.sin(k*Math.PI/4)));
    }
    turn(upper,13,24,(-.16+bite*.63)*180/Math.PI,0,0,true);
    return canvas;
  };
})();
return venusflytrap_iso;
},
function(){
const metronome_iso = (() => {
  // 機械式メトロノーム　24コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 82;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", q: "#363047",
    T: "#ea9647", F: "#fff2ce", J: "#aa5128", j: "#482333"
  };
  const caseWood = { x: -1, y: -5, rows: [
    "............................KKKK..........................",
    ".......................KKKKKOOOOKKK.......................",
    "..................KKKKKOOOOOOOOOOOHKK.....................",
    "...............KKKOOOOOOOOOOOOOOOOOOOKKK..................",
    "..............KTOOOOOOOOOOOOOOOOOOOOOOOHKK................",
    "..............KJTTOOOOOOOOOOOOOOOOOOOOOTJJK...............",
    ".............KJOOJTTOOOOOOOOOOOOOOOTTJJJJJK...............",
    ".............KJOOOOJTTOOOOOOOOOTTTJJJJJJJHJK..............",
    ".............KOOOOOOOOTTOOOTTTJJJJJJJJJJJHJK..............",
    "............KJOOTOOOOOOOTTTJJJJJJJJJJJJJJJHK..............",
    "............KJOOTOOOOOOJJTJJOOJJJJJJJJjjJJHJK.............",
    "............KOOTOOOOOOOJJTOOOOJJJJjjjKKjJJJHK.............",
    "...........KJOOTOOOOOOJJJTOOOOjjjjKKKHHjjJJHHK............",
    "...........KJOOTOOOOOOJJTOOjjjjKKKHHHOHKjJJHJK............",
    "...........KJOOTOHOOOOJJTOODjKKHHHFFFOHKjJJJHK............",
    "..........KJOOTOOHOOOOJJTOODjKHFFFGGGOHKjjJJHJK...........",
    "..........KJOOTOHOOOOOJJTOODjKHYGGGGGOHKjjJJHJK...........",
    "..........KJOOTOHOOOOJJJTOjDjKHYGGJJJOHKKjJJJHK...........",
    ".........KJOOTOOHOOOOJJTOOjDKKHJJJGGGOHKKjjJJHJK..........",
    ".........KJOOTOOHOOOOJJTOODjKKHYGGGGGOHKKjjJJJHK..........",
    ".........KJOOTOHOOOOOJJTOODjKKHYGJJGGOHKKjjJJJHHK.........",
    "........KJOOTOOHOOOOOJJTOODjKKHJJGGGGOHKKKjjJJHJK.........",
    "........KJOOTOOHOOOOOJTOOODjKKHYGGGGGOHKKKjjJJJHK.........",
    "........KJOOTOHOOOOOJJTOOODjKKHYGGJJJOHKKKjjJJJHHK........",
    ".......KHJOOTOHOOOOOJJTOOjDKKKHJJJGGGOHKKKjjjJJHJK........",
    ".......KJOOTOOHOOOOOJJTOOjDKKKHYGGGGGOHKKKKjjJJJHK........",
    ".......KJOOTOOHOOOOOJJTOOjDKKKHYGJJGGOHKKKKjjJJJHHK.......",
    "......KHJOOTOHOOOOOOJTOOODjKKKHJJGGGGOHKKKKjjJJJJHK.......",
    "......KJOOTOOHOOOOOJJTOOODjKKKHYGGGGGOHKKKKKjjJJJHHK......",
    "......KJOOTOOHOOOOOJJTOOODjKKKHYGGJJJOHKKKKKjjJJJHHK......",
    ".....KHJOOTOOHOOOOOJJTOOODjKKKHJJJGGGOHKKKKKjjJJJJHK......",
    ".....KJOOTOOHOOOOOOJJTOOODKKKKHYGGGGGOHKKKKKjjjJJJHHK.....",
    ".....KJOOTOOHOOOOOOJTOOOjDKKKKHYGJJGGOHKKKKKKjjJJJHJK.....",
    "....KHJOOTOOHOOOOOJJTOOOjDKKKKHJJGGGGOHKKKKKKjjJJJJHK.....",
    "....KJJOOTOHOOOOOOJJTOOOjDKKKKHYGGGGGOHKKKKKKjjjJJJHHK....",
    "....KJOOTOOHOOOOOOJJTOOODjKKKKHYGGJJJOHKKKKKKjjjJJJJHK....",
    "...KHJOOTOOHOOOOOOJJTOOODjKKKKHJJJGGGOHKKKKKKKjjJJJJHHKK..",
    "...KJJOOTOOHOOOOOOJTOOOODjKKKKHYGGGGGOHKKKKKKKjjjJJJHHTTK.",
    "...KJOOTOOHOOOOOOOJTOOOODKKKKKHYGJJGGOHKKKKKKKjjjJJTTTOOK.",
    "..KHJOOTOOHOOOOOOJJTOOOjDKKKKKHJJGGGGOHKKKKKKKjTTTTOOOJHK.",
    ".KKJJJOOOOOOOOOOOJJTOOOjDKKKKKHYGGGGGOHKKKKKTTTOOOOJJJJHK.",
    "KTKJJJJJOOOOOOOOOJTOOOOjDKKKKKHYGGGGGOHKKTTTOOOJJJJJJJJHK.",
    "KjOTJJJJJOOOOOOOOJTOOOOjDKKKKKHYGGGGGOTTTOOOJJJJJJJJJJJHK.",
    "KjHOOTJJJJOOOOOOOJTOOOODjKKKKKHYGGTTTTOOOJJJJJJJJJJJJJJHK.",
    "KjHHHOOTJJJJOOOOJJTOOOODKKKKKKHTTTOOOOJJJJJJJJJJJJJJOOJHK.",
    "KjHHHHHOOTJJJOOOJJTOOOODKKKKTTTOOOJJJJJJJJJJJJJJJOOOJHHHK.",
    "KjHHHHHHHOTTJJJOJTOOOOjDKTTTOOOJJJJJJJJJJJJJJJOOOJHHHHjjHK",
    "KjHHHHHHHHOOTTJJJTOOOTTTTOOOJJJJJJJJJJJJJJOOOOJHHHHjjjjjHK",
    "KjHHHHHHHHHHOOTTJTTTTOOOOJJJJJJJJJJJJJJOOOJHHHHHjjjjjjHKK.",
    "KjHHHHHHHHHHHHOOTTOOOJJJJJJJJJJJJJJJOOOJHHHHHjjjjjjHjjK...",
    "KjHHHHHHHHHHHHHHOOJJJJJJJJJJJJJJJOOOJHHHHHjjjjjjHHjjjjK...",
    "KjHHHHHHHHHHHHHHjJJJJJJJJJJJJJOOOJHHHHHjjjjjjHHjjjjjjjK...",
    "KjjHHHHHHHHHHHHHjJJJJJJJJJOOOOJHHHHHjjjjjjHHjjjjjjjjKK....",
    ".KjjjHHHHHHHHHHHjJJJJJJOOOJJHHHHHjjjjjjHHjjjjjjjjjKK......",
    "..KKjjjHHHHHHHHHjJJJOOOJHHHHHHjjjjjjHHKKKKjjjjjjKK........",
    "...KjjjjjHHHHHHHjJOOJHHHHHHjjjjjjHHHKK....KKjjKK..........",
    "...KjjjjjjjHHHHHjJHHHHHHjjjjjjHHHKKK........KK............",
    "...KjjjjjjjjjHHHjHHHHjjjjjjHHHKKK.........................",
    "....KKjjjjjjjjjHHHjjjjjjHHHKKK............................",
    "......KKjjjjjjjjjjjjjHHHKKK...............................",
    "........KKjjjjjjjjHHHHjjK.................................",
    "..........KKjjjjjHHjjjjK..................................",
    "............KKjjjjjjjKK...................................",
    "..............KKjjjKK.....................................",
    "................KKK......................................."
  ] };
  const stick = { x: 25, y: 1, rows: [
    "......KKKK.......",
    ".....KDDDDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK..KK..",
    ".....KDWSDKKKqqK.",
    "....KKDWSqqqqqqqK",
    "..KKqqqqqqqqqBqqK",
    ".KqqqqqqqCCCCBqqK",
    "KqqqCCCCCBBBBBqqK",
    "KqqCBBBBBSSSSBqqK",
    "KqqBSAASSSSSSBqqK",
    "KqqSSAASSSSSSBqqK",
    "KqqSSAASSBBBBqqqK",
    "KqqSBBBBBqqqqqqqK",
    "KqqBqqqqqqqqqqqK.",
    "KqqqqqqqqqqqqKK..",
    "KqqqqqqqqDKKK....",
    ".KqqKKDWSDK......",
    "..KK.KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDWSDK......",
    ".....KDDDDK......",
    ".....KDDDDK......",
    "......KKKK......."
  ] };
  const pivot = { x: 26, y: 33, rows: [
    ".....KKKKK.....",
    "...KKFFFYYKK...",
    "..KFFFFFFYYGK..",
    ".KYFFFFFFYYGOK.",
    ".KFFFFFWWAYGGK.",
    "KYFFFFWWWWAGGOK",
    "KYFFFWWWWHASOOK",
    "KYYYYAWWHASBOHK",
    "KYYYYAAHAASBOHK",
    "KGYYYYSSSSBOHHK",
    ".KGGGGGSBBOOHK.",
    ".KOGGGGGOOOHHK.",
    "..KOOOOOOHHHK..",
    "...KKHHHHHKK...",
    ".....KKKKK....."
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 13, 1, 1);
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
    const t = frame % 24;
    const phase=t*Math.PI/12;
    const angle=.56*Math.cos(phase);
    paint(caseWood);
    turn(stick,33,40,angle*180/Math.PI,0,0,true);
    paint(pivot);
    const k=t%12;
    if(k<3)star(t<12?56:9,8-k,2,"Y");
    return canvas;
  };
})();
return metronome_iso;
},
function(){
const gamepad_iso = (() => {
  // 協力プレイ　48コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 77;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", R: "#f43c49",
    E: "#bf1c39", M: "#7e1933", P: "#ff8980", G: "#ffbf2f",
    Y: "#fff28a", O: "#ca7026", H: "#733828", b: "#2a56ae",
    a: "#202e63", c: "#258ee8", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", X: "#3bd7bf", d: "#64ceff",
    Q: "#0b5263"
  };
  const pad = { x: -2, y: -5, rows: [
    "................................................KK...........",
    "............................................KKKKBDK..........",
    ".........................................KKKBBBBBDK..........",
    ".......................................KKBBBBBBBBDK..........",
    "......................................KDBBBBBBBBDDKK.........",
    ".....................................KKDBAABKKKDCAKCK........",
    "..................................KKKAAAACKKYYYKKCCCCK.......",
    "...............................KKKAAACCCCKYYWYGGYKCCCCKK.....",
    "....................KK.....KKKKAAACCCWWWWKGYYYGGGKCCCCCCK....",
    ".................KKKBDK.KKKAAAACCCWWWWWCCKGGGGGGGKCCCCCCK....",
    ".............KKKKBBBBDKKAAAAACCWWWWWWWCCCKGGGGGGGKCCCCCCK....",
    "...........KKBBBBBBBAAAAAAAWWWWWWWWWWCCCCKGGGGGGGKCCCCCCCK...",
    "..........KDBBBBBAAAAAAAWWWWWWWWWWWWWCCCCKGGGGGOHKCCCCCCCK...",
    "..........KDBBBBAAAAWWWWWWWWWWWSWWWWCKKKCKGGGGGOHKCCCCCCCK...",
    "..........KDBAAAAKKWCCWWWWWWWSSASWWKKLLLKKKKGGGKKCCCCCCCAK...",
    "..........KDAKKKKABKCCCWCWWWSAAAAWKLLWLUULKCKKKCCCCCCCCCAK...",
    ".........KAAKBAAAaBKCCCCCWWWAAAASWKULLLUUUKCCCCCCCCCCCCCAK...",
    ".........KACKBaaaaBKCCCCCCWWSAASWWKUUUUUUUKCCCCCCCCCCCCAAK...",
    "........KACCKBaaaaBKKKKKCCCWWSSWWWKUUUUUUUKCCCCCCCCCCCCCAAK..",
    "........KACCKBaaaaBKBBBBKCCWWWWWWWKUUUUUUUKCCCCCCCCCCCCCAAK..",
    ".......KCCCCKBaaaaBBaaaBKCCWWWWWWWKUUUUUNVKCCCCCCCCCCCCCAAK..",
    ".......KCCKKKBaaaaaaaaaBKCCWWWWWBBKUUUUUNVKCCCCCCCCCCCCCAAAK.",
    "......KCKKSSSaaaaaaaaaaBKCCBBBWWBBWKKUUUKKCCCCCCCCCWCCCCCAAK.",
    ".....KCKBSaaaaaaaaaaBBBBKCBBBBWWWWWWCKKKCCCCCCCCCCCCWCCCCAAK.",
    ".....KCKBaaaaaaaaaBBDDDDKCBWWWWWWKKKKKKKCCCCCCCCCCCCWCCCCAAK.",
    ".....KCKBaaaaBaaaaBDDDDDKCWWWWWWKCAAAAACKCCCCCCCCCCCCWCCCCAAK",
    ".....KCKBaBBBBaaaaBDKKKKCWWWWWWKCACCCCAACKCCCCCCCCCCCWCCCCAAK",
    ".....KCKBBDDDBaaaaBKCKKKKKKKWWWKAAAAAAAAAKCCCCCCCCCCCCWCCCAAK",
    "....KACKDDDDDBaaaaBKKCAAAAACKWKAAAAAAAAAAAKCCCCCCCCCCCWWCCCAK",
    "....KACKDDKKKBaaaBBKCACCCCAACKKSAAAAAAAAADKCCCCCCCCCCCCWCCCAK",
    "....KACCKKCCKBBBBDDKAAAAAAAAAKKBAAAAAAAAADKCCCCCCCCCCCCWCCAAK",
    "....KCCWCCCCKDDDDDKAAAAAAAAAAAKBAAAAAAAABDKCCCCCCCCCCCCCCCAAK",
    "...KACWWCCCCKDDDDKKSAAAAAAAAADKKSAAAAASSDKAAACCCCCCCCCWCCCAAK",
    "...KACWWWWWCCKKKKCKBAAAAAAAAADKKSSSSSSBBDKAAAACCCCCCCCCCCAASK",
    "...KACWWWWWWWWWWCCKBAAAAAAAABDKAKSSSSSBBKAAAAAACACCCCCCCAAAK.",
    "...KACWWWWWWWWWWCCCKSAAAAASSDKAAAKKKKKKKAAAAAAAAAACAACCAAAAK.",
    "..KSCCWWWWWWWWWWCCCKSSSSSSBBDKAAAASSSSSSSSAAAAAAAAAAAAAAAASK.",
    "..KACWWWWWWWWWWWCCCCKSSSSSBBKAASSSSSSBBSSSSAAAAAAAAAAAAAAAK..",
    "..KACWWWWWWWWWWCCCCCAKKKKKKKSSSSSSBBBBBBSSSSSSAAAAAAAAAAASK..",
    "..KACWWWWWWWWWWCCCAAAAAASSSSSSSBBBBBBKKBBBSSSSSAAAAAAAASSBK..",
    "..KCCCWWWWWWWWCCCAAAASSSSSSBBBBBBBKKK..KBBBSBSSSSAASAAASBBK..",
    "..KCCCWWWWWWWWCCCAAASSSSBBBBBBBKKK......KKBBBBSSSSSSSSSBBK...",
    ".KACCWWWWWWWWCCCAAAABBBBBBBKKKK...........KBKBBSSSSSSSBBK....",
    ".KACCWWWWWWWWCCAAAASBBBBKKK................K.KBBBBBBBBBK.....",
    ".KAACWWWWWWWCAAAAASBKKKK......................KBBBBBBBK......",
    ".KAACWWWWWWCCAAAASBBK..........................KKKKKKK.......",
    "KSAAAWWWWWCCAAAAABBK.........................................",
    "KSAAACAWWCAAAAAASBK..........................................",
    "KSAAAAAAAAAAAAASBK...........................................",
    "KSSAAAAAAAAAAASBBK...........................................",
    "KSSAAAAAAAAAASBBK............................................",
    "KBSSAAAAAAAAABBK.............................................",
    "KBSSSASAAASSSBK..............................................",
    ".KSSSSSSSSSSBK...............................................",
    ".KBBSSSSSSBBBK...............................................",
    ".KBBBBBBBBBBK................................................",
    "..KKBBBBBBKK.................................................",
    "....KKKKKK..................................................."
  ] };
  const red = { x: 46, y: 4, rows: [
    "...KKK...",
    ".KKPPPKK.",
    "KPPWPRRPK",
    "KRPPPRRRK",
    "KRRRRRRRK",
    "KRRRRRRRK",
    "KRRRRRRRK",
    "KRRRRREMK",
    "KRRRRREMK",
    ".KKRRRKK.",
    "...KKK..."
  ] };
  const blue = { x: 39, y: 12, rows: [
    "...KKK...",
    ".KKdddKK.",
    "KddWdccdK",
    "KcdddcccK",
    "KcccccccK",
    "KcccccccK",
    "KcccccccK",
    "KcccccbaK",
    "KcccccbaK",
    ".KKcccKK.",
    "...KKK..."
  ] };
  const right = { x: 14, y: 13, rows: [
    "....KKKK.",
    ".KKKXXXQK",
    "KQXXXXXQK",
    "KQXWWWXQK",
    "KQXXWXXQK",
    "KQXWQQQQK",
    "KQQQQQQQK",
    "KQQQKKKK.",
    ".KKK....."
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
    const step=t%24;
    const down=step>=5&&step<16;
    paint(pad);
    if(down)paint(right);
    paint(red,0,down&&t<24?2:0);
    paint(blue,0,down&&t>=24?2:0);
    if(down)disc(t<24?"R":"c",28,11,2);
    return canvas;
  };
})();
return gamepad_iso;
},
function(){
const crop_iso = (() => {
  // 画像の切り抜き　60コマで一巡（12fps）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 81;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", G: "#ffbf2f", Y: "#fff28a",
    O: "#ca7026", b: "#2a56ae", a: "#202e63", c: "#258ee8",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55",
    d: "#64ceff", F: "#fff2ce", n: "#bcf4ff"
  };
  const photo = { x: 1, y: 3, rows: [
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB",
    "BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB",
    "BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACWccccccccccccccccccccccccccccccccccccccccccWCAB",
    "BACWccccccccccccccccccccccccccccccccccccccccccWCAB",
    "BACWccccccccccccccccccccccccccccccccccccccccccWCAB",
    "BACWccccccccccccccccccccccccccccYYYcccccccccccWCAB",
    "BACWccccccccccccccccccccccccccFFFFYYYcccccccccWCAB",
    "BACWdddddddddWWWddddddddddddYFFFFFFYYYYdddddddWCAB",
    "BACWdddddddWWWWWWWddddddddddFFFFFFFYYYYdddddddWCAB",
    "BACWddddddWWWWWWWWWddddddddFFFFFFFFYYYYGddddddWCAB",
    "BACWddddWWWWWWWWWWWWWddddddFFFFFFFYYYYYGddddddWCAB",
    "BACWdddWWWWWWWWWWWWWWWddddYYFFFFFFYYYYYGOdddddWCAB",
    "BACWdddWWWWWWWWWWWWWWWddddYYYFFFFFYYYYYGOdddddWCAB",
    "BACWddCWWWWWWWWWWWWWWWddddYYYYYYYYYYYYGGOdddddWCAB",
    "BACWdCCCWWWWWCCCCCCCCCddddOYYYYYYYYYYGGOOdddddWCAB",
    "BACWddCCCCCCCCCCWCCCCddddddYYYYYYYYYGGOOddddddWCAB",
    "BACWnnnnnnnnnnnWWCnnnnnnnnnOYYYYYYGGGOOOnnnnnnWCAB",
    "BACWnnnnnnnnnnCWWWCnnnnnnnnOGGGGGGGGOOOOnnnnnnWCAB",
    "BACWnnnnnnnnnVWWWWCVnnnnnnnnOOGGGOOOOOOnnnnnnnWCAB",
    "BACWnnnnnnnnnWWWWWCCnnnnnnnnnOOOOOOOOOnnnnnnnnWCAB",
    "BACWnnnnnnnnWWWWWCCCCnnnnnnnnnnOOOOOnnVnnnnnnnWCAB",
    "BACWnnnnnnnCWWWWCCCCCCnnnnnnnnnnnnnnnVVVnnnnnnWCAB",
    "BACWnnnnnnVWWCWCCCCCCCCnnnnnnnnnnnnnVNVVVnnnnnWCAB",
    "BACWnnnnnVWCNNNCCCCNCCCVnnnnnnnnnnnNNNVVVnnnnnWCAB",
    "BACWnnnnVCNNNNNNCCNNNVCCVnnnnnnnnNNNNNVVVVnnnnWCAB",
    "BACWnnnVNNNNNNNNCNNNNNVVCVnnnnnNNNNNNNNVVVVnnnWCAB",
    "BACWnnnNNNNNNNNNNNNNNNVVVVVnnnNNNNNNNNNVVVVVnnWCAB",
    "BACWnnVNNNNNNNNNNNNNNNNVVVVnNNNNNNNNNNNVVVVVUUWCAB",
    "BACWnVNNNNNNNNNUUUNNNNNVVVNNNNNNNNNNNNNVVVUUUUWCAB",
    "BACWVNNNNNNNUUUUUUUUUUNNNNNNNNNNNNNNNNNUUUUUUUWCAB",
    "BACWNNNNNUUUUUNNNNNNNNUUUUNNNNNNNNNNUUUUUULLLLWCAB",
    "BACWNNUUUUNNNNUUUUUUUUUUUUUUUUNNNNUULLLLLLLLLLWCAB",
    "BACWUUUUNNUUUUUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLWCAB",
    "BACWUUUUUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLWCAB",
    "BACWUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLUUULLLWCAB",
    "BACWUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLUUUULLLLLLWCAB",
    "BACWUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWCAB",
    "BACWUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLWCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCAB",
    "BACCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCAB",
    "BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB",
    "BBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBB"
  ] };
  const corner0 = { x: -4, y: -6, rows: [
    "...........KK....",
    "......KKKKKaaKK..",
    "..KKKKaaaaaaaaaK.",
    ".KaaaaaaaaaaaaaaK",
    "KaaaaaaaaaaaaaddK",
    "KaaaaaaaannnnnccK",
    "KaaaannnncccccbbK",
    "KaaaancccbbbbbaaK",
    "KaaaancbbaaaaaKK.",
    "KaaaadcbaKKKKK...",
    "KaaaadcbaK.......",
    "KaaaadcbaK.......",
    "KaaaadcbaK.......",
    "KaaaadcbaK.......",
    "KaaaadcbaK.......",
    ".KaaadcbaK.......",
    "..KKaKKKK........",
    "....K............"
  ] };
  const corner1 = { x: -15, y: -3, rows: [
    "........KKKKK....",
    "...KKKKKaaaaaKK..",
    ".KKaaaaaaaaaaaaK.",
    "KaaaaaaaaaaaaaaaK",
    "KaaaaaaaaaannnnaK",
    "KaaaaannnnncccnaK",
    "KaaaddcccccbbcnaK",
    "KaaaccbbbbbabcdaK",
    ".KaabbaaaaaabcdaK",
    "..KKaaKKaaaabcdaK",
    "....KK.KaaaabcdaK",
    ".......KaaaabcdaK",
    "........KaaabcdaK",
    ".........KKabcdaK",
    "...........KKKKK."
  ] };
  const corner2 = { x: -15, y: -13, rows: [
    "........KKKKK....",
    ".......KaaaaaKK..",
    ".......KaaaaaaaK.",
    ".......KaaaabcdaK",
    ".......KaaaabcdaK",
    ".......KaaaabcdaK",
    ".......KaaaabcdaK",
    "...KKKKKaaaabcdaK",
    ".KKaaaaaaaaabcdaK",
    "KaaaaaaaaaaabcdaK",
    "KaaaaaaaaaabbcnaK",
    "KaaaaabbbbbcccnaK",
    "KaaabbcccccnnnnaK",
    "KaaaccnnnnnaaaaaK",
    ".KaaddaaaaaKKKKK.",
    "..KKaaKKKKK......",
    "....KK..........."
  ] };
  const corner3 = { x: -4, y: -14, rows: [
    "..KKKK...........",
    ".KaaaaKK.........",
    "KaaaaaaaK........",
    "KaaaadcbaK.......",
    "KaaaadcbaK.KK....",
    "KaaaadcbaKKaaKK..",
    "KaaaadcbaaaaaaaK.",
    "KaaaadcbaaaaaaaaK",
    "KaaaadcbaaaaaabbK",
    "KaaaadcbabbbbbccK",
    "KaaaancbbcccccddK",
    "KaaaancccnnnnnaaK",
    "KaaaannnnaaaaaKK.",
    ".KaaaaaaaKKKKK...",
    "..KKaKKKK........",
    "....K............"
  ] };
  function dot(x, y, color) {
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 16, y + 16, 1, 1);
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
    const t = frame % 60;
    const u=Math.min(1,Math.max(0,(t-6)/18),Math.max(0,(57-t)/10));
    const dx=Math.round(8*u),dy=Math.round(9*u);
    const cut=Math.min(1,Math.max(0,(t-24)/7),Math.max(0,(54-t)/8));
    const shift=x=>Math.floor((26-x)*.22);
    const left=Math.ceil(9*cut),top=Math.ceil(10*cut);
    for(let z=4;z>=0;z--){
      each(photo,(x,y,c)=>{
        if(x<left||x>51-left||y<top||y>51-top)return;
        const edge=x===Math.max(1,left)||x===Math.min(50,51-left)||y===Math.max(3,top)||y===Math.min(47,51-top);
        dot(x-z,y+shift(x)-Math.floor(z/2),z===4?"K":z>0?"S":edge?"a":c);
      });
    }
    [corner0,corner1,corner2,corner3].forEach((part,i)=>{
      const x=i===0||i===3?dx:51-dx;
      const y=i<2?1+dy:49-dy;
      paint(part,x,y+shift(x));
    });
    return canvas;
  };
})();
return crop_iso;
}
]);
