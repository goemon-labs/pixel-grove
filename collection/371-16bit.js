window.pixelBatch("371-16bit",[
function(){
const hunter_16bit = (() => {
  // 北国の猟師　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 71;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    j: "#482333", H: "#733828", J: "#aa5128", O: "#ca7026",
    T: "#ea9647", G: "#ffbf2f", Y: "#fff28a", Q: "#0b5263",
    Z: "#10959a", X: "#3bd7bf", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", s: "#f39964", t: "#ffdab3"
  };

  const hunter = { x: -2, y: -3, rows: [
    "..................KKKKKKKKK....................",
    ".............KKKKKKKKKKKKKKKKKK................",
    "...........KKKKKKKKbbbbbbbKKKKKKK..............",
    ".........KKKKKcccccccccccccbbbKKKKKKK..........",
    "........KKKKccccccccccAAAAAccbbbKKKKKK.........",
    ".......KKKccccAAAAAcCWWWCCCAcccAAAAAKKK........",
    "......KKKcccCWWWCCCCWWWWWCCCACWWWCCCAKKK.......",
    ".....KKKcccCWWWWWCCWWWWWWWCCCWWWWWCCCAKKK......",
    ".....KKccccWWWWWWWCCWWWWWCCCWWWWWWWCCAAKK......",
    "....KKKccACGGGWWWCCCCWWWCCCCCWWWWWCCCCAKKK.....",
    "....KKCCCCYYYGGWCCCCCCCCCCCCCCWWWCCCCCASKK.....",
    "...KKKCWWYYXXXGGCCSCCCCCCCCCCCCCCCCCCCASKK.....",
    "...KKCCWHGYdddGGHCCCCCCCCCCSCCCCCCCCCAASKK.....",
    "...KKCCWHGZdddZGHCCSCCCCCCCACCCCCCCCCASSKK.....",
    "...KKCCCHHGdddGHHCCASSAAAAASSCCCCCCCASSaKKK....",
    "..KKKSCCCHHGZGHHAAASSSSSSSSSJSSAAAAASSJaSKK....",
    ".KKKCWCCCCHHHHHSSSSSJJJSSSJJJJSSSSSSSHHsSKK....",
    ".KKCWWSSSAAHHHSSSSJJJJJHHHttttttSSSHHtttsKKK...",
    "KKKWWWWSSSSSSSJJJJJJJJJJJtHHHtttttttttttsBKK...",
    "KKCCWWWWWSSSCAJJJJJJJJJJJtttttttttttKKtttBKK...",
    "KKCCCWWWCCCCCASttJJttJJJtKKKtttttttKWWKttsKK...",
    "KKCCCCCCCCCCCAStttJttJJtKKWWKttttttKWWKttsKK...",
    "KKSCCCCCCCCCAASttttttJttKKWWKttttttKKKKttsKK...",
    "KKKCCCCCCCCCASCAtttHttttKKKKKttttttKZZKttsKK...",
    ".KKSCCCCCCCASSCAAttHttttKZZZKtttttttKKttssKK...",
    ".KKKSSAAAAASSWCCAtHHtttttKKKttttttttttttsKKK...",
    "..KKKSSSSSSSWWCCASHtPPPPPttttttttttttttssKK....",
    "...KKKKSSSCCCCCCASttPPPPPttttttttttttttssKK....",
    "....KKKSCCCCCCCCCAstttttttttttHHHHttttssKKK....",
    ".....KKKCCCWWWWWCCCAtttttttttttttttttssKKK.....",
    "......KKSCWWWWWWWCCCACCCAAttttttttttsssKK......",
    "......KKKCCWWWWWCCCCWWWWWCAtttttttsssaKKK......",
    ".......KKCCCCCCCCCCCWWWWWCCAtttsssssaaaKK......",
    ".......KKSCCCCCCCCCCWWWWWCCASssssscccaaKKK.....",
    ".......KKKSSCCCCCACCCCCCCCCASssBBccccaaaKKK....",
    "........KKaSSSSSSSSCCCCCCCASSBccccccccaaaKK....",
    "........KKaaccSSSccSSCCCAASSccccccccccaaaKKK...",
    "........KKaaccccccccSSSSSSSScccccccccccaaaKKK..",
    "........KKaacccccccccSSSSSSScccccccccccaaaaKK..",
    "........KKaaccccccccccSSSHOOOOHcccccccccaaaKKK.",
    "........KKaHHHHHHHHHHHHHHYYYYYYHHHHHHHHcaaaaKK.",
    "........KKaHHHHHHHHHHHHHHGGGGGOHHHHHHHHccaaaKKK",
    ".......KKKaHHHHHHHHHHHHHHOGGGOOHHHHHHHHccaaaaKK",
    ".......KKaaHHHHHHHHHHHHHHHOOOOHHHHHHHHHaaaaaKKK",
    ".......KKaacccccccccccccSHHHHHHcaaaaaaaaaaKKKK.",
    ".......KKaaaaaaaaaaaaaaaSSSSSaaaaaaaaaaaaKKKK..",
    ".......KKaaaaaaaaCCCCCjKKKKaaaaaaaaaaaaaHjKK...",
    ".......KKKCCCCCCCCCCCCjKKKKCCCCCCCaaaaCJHjKK...",
    "........KKjCCCCCCCCCCHjKKKKjCCCCCCCCCCJJHjKK...",
    "........KKjJJJJJJJJJJHjKKKKjJJJJJJJJJJJJHjKK...",
    "........KKjJJJJJJJJJJHjKKKKjJJJJJJJJJJJJHjKK...",
    "........KKjHJJJJJJJJHHjKKKKjHJJJJJJJJJJHHjKK...",
    "........KKKjHJJJJJJHHjKKKKKKjHJJJJJJJJHHjKKK...",
    ".........KKKjHHHHHHHjKKK..KKKjHHHHHHHHHjKKK....",
    "..........KKKjjjjjjjKKK....KKKjjjjjjjjjKKK.....",
    "...........KKKKKKKKKKK......KKKKKKKKKKKKK......",
    "............KKKKKKKKK........KKKKKKKKKKK......."
  ] };

  const glasses = { x: 3, y: 11, rows: [
    "................................KKKKK.KKKKK.......",
    "....................KKKKK.KKKKKKDDDDDKBBBBBK......",
    "..................KKDDDDDKBBBBBBBBBBSAAAaaaBK.....",
    ".................KBBBBBBBSSSSSBBBBBSAZZZZZZZaK....",
    "................KBBBBBBSAAAAaaaSBBBAAZdddddZaaK...",
    "...............KBBBBBBSAAZZZZZZZaBDSZZdWWddZZaK...",
    ".............KKJJJJJBBSAAZdddddZaaBSZZdWWddZZaQK..",
    "............KOTTTOOOJSSAZZdWWddZZaBSZZZZZZJJJaQK..",
    "...........KOTTTTTOOOJSSZZdWWddZZaQDQZZOOOOOOOJK..",
    "...........KTTTTTTTOOJJSZZZZZZZZZaQDSZZOTTTTTOJJK.",
    "..........KOOTTTTTOOOOJSQZZZZZZZaaQDSQOOTTTTTOOJK.",
    ".........KKOOOTTTOOOOOJHSZZZZZZZaQDDDDOOTTTTTOOJHK",
    ".......KKAAASSOOOOOOOOJHSQQQaaaQQQDKKDOOOOOOOOOJHK",
    ".....KKACCCCCASOOOOOOJJHBSQQQQQQQDDKDDHOOOOOOOJJHK",
    "...KKbbbbbCCCAASOOOOOJHDDDBBQQQDDDKKKKKOOOOOOOJHK.",
    "..KcccccccbbCAASBOOOJHHKDDDDDDDDDK....KHHHJJJHHHK.",
    ".KcccccccccbbAASBJJJHHK.KKKDDDKKK......KHHHHHHHK..",
    "KcccccccccccbASBBHHHHK.....KKK..........KKHHHKK...",
    "KcccccccccccbaBBHHHKK.....................KKK.....",
    "KcccccccccccbaBKKKK...............................",
    "KacccccccccbbaK...................................",
    ".KacccccccbbaK....................................",
    ".KaaabbbbbaaaK....................................",
    "..KaaaaaaaaaK.....................................",
    "...KKKaaaKKK......................................",
    "......KKK........................................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 8) % 60;
    const lift = Math.min(1, Math.max(0, (k - 9) / 9), Math.max(0, (51 - k) / 9));
    const scan = Math.round(2 * lift * Math.sin((k - 18) * Math.PI / 12));
    paint(hunter);
    paint(glasses, scan - Math.round(3 * (1 - lift)), Math.round(12 * (1 - lift)));
    if (k >= 20 && k < 31) shine(29 + 2 * (k - 20) + scan, 17, 2);
    return canvas;
  };
})();
return hunter_16bit;
},
function(){
const mushroommimic_16bit = (() => {
  // 毒傘の跳ね玉　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", W: "#fffefd", M: "#7e1933",
    P: "#ff8980", H: "#733828", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", I: "#ffdf9e", N: "#237942", L: "#adec55",
    f: "#49266a", g: "#7241b1", h: "#9c6cfa", i: "#cbb7ff"
  };

  const spore = { x: 4, y: 11, rows: [
    "................KKKKKKKKK..................",
    "............KKKKKKKKKKKKKKKK...............",
    "..........KKKKKKKDDDDDDDKKKKKK.............",
    "........KKKKKfffffffffffDDDKKKK............",
    ".......KKKKfffffffffffffffDDDKKK...........",
    "......KKKfffffffffffffffffffDDKKK..........",
    "......KKfffffffffffffffffffffDDKKK.........",
    ".....KKKfffffffffffffffffffffDDDKKK........",
    "....KKKfffffffffffffffffffffffDDDKKK.......",
    "....KKfffffffffffffffKKKKKfffffDDDKK.......",
    "....KKfffffffffffKKKKKKKKKKKKKfDDDKKK......",
    "....KKfffffffffKKKKKKKKKKKKKKKKKDDDKK......",
    "....KKffffffffKKKKKKKKKKKKKKKKKKKDDKK......",
    "...KKKfffffffKKKKKKKKKKKKKKKKKKWWKDKKK.....",
    "...KKKffffffKKKKKKKKWWKKKKKKKKKWWKKKKK.....",
    "...KKKfffffKKKKKKKKKWWKKKKKKKKKKKKKKKK.....",
    "...KKKfffffKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "...KKKfffffKKKKKKKKKKKKKKKKKKKGGGKKKKKK....",
    "...KKKDfffKKKKKKKKGGGGKKKKKKKKKKKKKKKKK....",
    "...KKKDDffKKKKKKKKKKKKKKKKKKKKKPPPPKKKK....",
    "....KKKDffKKKKPPPPKKKKKKKKKKKKKPPPPKKKK....",
    "....KKKDDffKKKPPPPKKWWWWWMWWWWWKKKKKKKK....",
    "....KKKKDDDKKKKKKKKKWWWWWMWWWWWKKKKKKK.....",
    ".....KKKKDDKKKKKKKKKKWWWMMMWWWKKKKKKKK.....",
    ".....KKKKKDDKKKKKKKKKWWWMMMWWWKKKKKKKK.....",
    "......KKKKKDDKKKKKKKKKWMMMMMWKKKKKKKK......",
    ".......KKKKKDDKKKKKKKKWMMMMMWKKKKKKK.......",
    ".......KKKTKKKDKKKKKKKKKMMMKKKKKTTKK.......",
    "......KKKTTTKKKKKKKKKKKKKKKKKKHHTTKKK......",
    "......KKTTTHHKKKKKKKKKKKKKKKKKHHTTTKKK.....",
    "....KKKKTTHHKKKKKKKKKKKKKKKKKKKHHTTTKKK....",
    ".KKKKKKTTTHKKKKKKKKKKKKKKKKK.KKKHHTTTKKKKK.",
    "KKKKKHHHTHHKK....KKKKKKK......KKKHHHHHKKKKK",
    "KKHHHHHHHHKKK..................KKHHHHHHHHKK",
    "KKHHHHHHHKKK...................KKKHHHHHHHKK",
    "KKKKKKKKKKK.....................KKKKKKKKKKK",
    ".KKKKKKKKK.......................KKKKKKKKK."
  ] };

  const cap = { x: 0, y: 0, rows: [
    ".......................KKKK......................",
    "..................KKKKKDDDDKKK...................",
    "...............KKKDDDDDDffffDDKKKK...............",
    "..............KDDDfffgggWWWifffDDDKK.............",
    "............KKDffffggghWWWWWiiggfffDK............",
    "...........KDDffggghhhWWWWWWWiiggffffK...........",
    "..........KDDfgghhhhhiWWWWWWWiiiggffffKK.........",
    "........KKDfgghhhhhhhiWWWWWWWiiigggffffDK........",
    ".......KDDfgghhhhhhhhiiWWWWWiiiiggggfffDDK.......",
    "......KDDfgWWWihhhhhhhiiWWWiiiiggggiiiffDDK......",
    ".....KDDffWWWWWiihhhhhhiiiiiiiggggWWWiiffDDK.....",
    ".....KDffWWWWWWWiihhhhgggiiigggggWWWWWiiffDDK....",
    "....KDDfiWWWWWWWiiihhgggggggggggWWWWWWWiifDDK....",
    "....KDfgiWWWWWWWiiigggggggggggggiWWWWWiiigfDDK...",
    "...KDfggiiWWWWWiiiiggggiggggggggiiWWWiiiiggfDK...",
    "...KDggghiiWWWiiiiggggiiiggggggggiiiiiiigggffDK..",
    "..KDfgigggiiiiiiiggggiiiiiggggggggiiiiigggggfDK..",
    "..KfgiiiggggiiigggggggiiiffffffggggiiiggggggffDK.",
    ".KDgiiiiiggggggggggffffifffffffffffffffgggggffDK.",
    ".KfffiiigggggffffffffffffffffffffffffffffffffffDK",
    "KDDDffiffffffffffffffffDDDDDDDffffffffffffffffDDK",
    "KDTDDDffffffffffffDDDDIIIIIDDDDDDDDDDDffffffDDDDK",
    ".KDTTDDDffffDDDDDIOOIIIIIIIIIIIIODDDDDDDDDDDDTDK.",
    ".KDDTTTIDDDDOOOIIIOOOIIIIIIIIIIOOOIIIIIDDDDTTDDK.",
    "..KKDDTTTTIIIOOIIIIOOIIIIIIIIIOOOIIIIIITTTTDDKK..",
    "....KKKDDDTTTOOOTTIOOIIIIIIIIIOOTTTTTTTDDDKKK....",
    ".......KKKKDDDOODDTTTTTTTTTTTTTDDDDDDDKKKK.......",
    "...........KKKKKKKDDDDDDDDDDDDDKKKKKKK...........",
    "..................KKKKKKKKKKKKK.................."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 12, y + 18, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 36;
    const k = (t + 8) % 36;
    const jump = Math.max(0, 1 - ((k - 13) / 12) ** 2);
    const y = -Math.round(10 * jump);
    const squash = k >= 25 ? Math.round(4 * Math.sin((k - 25) * Math.PI / 11)) : 0;
    paint(spore, 0, y);
    paint(cap, 0, y + squash);
    for (let i = 0; i < 7; i++) {
      const age = k - i;
      if (age < 0 || age > 22) continue;
      const x = Math.round(24 + (i - 3) * (5 + age * .17));
      const v = 20 + i - Math.round((22 - Math.abs(i - 3) * 2) * Math.sin(age * Math.PI / 22));
      disk(x, v, 2, "N");
      disk(x, v - 1, 1, "L");
    }
    return canvas;
  };
})();
return mushroommimic_16bit;
},
function(){
const elephant_16bit = (() => {
  // 水遊びの子ゾウ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", P: "#ff8980",
    F: "#fff2ce", d: "#64ceff", n: "#bcf4ff", p: "#ff90b5",
    u: "#ffcedc"
  };

  const calf = { x: -1, y: 6, rows: [
    "............................KKKK...KKKK..........",
    "...........................KKKKKK.KKKKKK.........",
    "...........................KKBBKKKKKBBKK.........",
    "..................KKKKKKK..KKBBBKKKKBBKK.........",
    "...............KKKKKKKKKKKKKKKBBBSSBBBKKKK.......",
    "..............KKKKKBBBBBKKKKAAABBAABBSSKKKK......",
    ".............KKKBSSSSSSSBBBAACCBBBBBBAAASKKK.....",
    "............KKKSSSSSSSSSSSBBCCCCBBBBAAAAASKKK....",
    "...........KKKSAAApppPSSSSSBBCCCCBBCCAAAAAAKKK...",
    "..........KKKSAApuuupppPPSSSBBCCCCCCCCAAAAASKK...",
    "..........KKSAAuuuuuuuppPPSSSBBCCCCCCAAAAAAAKKK..",
    ".........KKKSAuuuuuuuuuppPPSSBBCCCCCAAAAAAAAAKKK.",
    ".........KKSSpuuuuuuuuupppPSSSBBCCAAAAAAAAAAABKK.",
    "........KKKSSuuuuuuuuuuuppPPSSBBAAAAAAAAAAAAAAKK.",
    ".......KKKKSpuuuuuuuuuuupppPSSBBAAAAAAAAAAAAAAKK.",
    "......KKKSDSpuuuuuuuuuuupSSPPSBBDAAAAAAAAAAKKAKKK",
    ".....KKKSADSppuuuuuuuuupSSSPPSBBDAKKKAAAAAKWWKAKK",
    "....KKKSSADSppuuuuuuuuupSSpPPSBBDKKWWKAAAAKWWKAKK",
    "....KKSSAADSpppuuuuuuupSSSpPPSBBDKKWWKAAAAKKKKAKK",
    "...KKKSSAADBPppppuuupppSSpPPPBBBDKKKKKAAAAKBBKAKK",
    "...KKSSSAAABSpppppppppSSSpPPSBBBAKBBBKAAAAAKKAAKK",
    "...KKSSSSAADBPppppppppSSpPPPBBBDAAKKKAAAAAAAAAKKK",
    "..KKKSSSSAADBBPpppppppppPPPBBBBPPPPAAAAAAAAAAAKK.",
    "..KKDSSSSSSADBPPpppppppPPPPBBBDPPPPAAAAAAAAAAAKK.",
    "..KKDSSSSSSSDDBPPPpppPPPPPBBBDDAAAAAAAAAAFFAABKK.",
    "..KKDSSSSSSSSDDBPPPPPPPPPBBBDDAAAAAAAAAFFFFAAKKK.",
    "..KKDSSSSSSSSSDDBBBPPPBBBBBDDAAAAAAAAFFFFFFAKKK..",
    "..KKDBSSSSSSSSSDDDDBBBBBDDDDAAAAAAAAAAFFFFFFKK...",
    "..KKKDSSSSSSSSSSSDDDDDDDDDAAAAAAAAAAAAAFFFFFKK...",
    "...KKDBSSSSSSSSSSSSDDDDDSBBBAAAAAAAAAAAAFFFFKK...",
    "..KKKDDBBBBBBBSSSSSSSSSSSDBBBAAAAAAAAAAABKFFKK...",
    ".KKKBBDBAAAAAABSSSSSSSSSSDSSBBBBAAAAABBDKKKKKK...",
    "KKKDDDDSSSSSSSBDSSSSSSSSBDSSSSSBBBBBSSBDKKKKK....",
    "KKBDDDDSSSSSSSBDSSSSSBBBBDSSSSSSSBDSSSBDKK.......",
    "KKBDDDDSSSSSSSBDBBBBBBBBBDSSSSSSSBDSSSBDKK.......",
    "KKDDDDDSSSSSSSBDBBBBBBBBBDSSSSSSSBDSSSBDKK.......",
    "KKDDDDDSSSSSSSBDBBBBBBBDDDSSSSSSSBDSSSBDKK.......",
    "KKDDDKDSSSSSSSBDDDDDDDDDDDSSSSSSSBDSSSBDKK.......",
    "KKDDDKDSSSSSSSBDSDDDDDDKKDSSSSSSSBDSSSBDKK.......",
    "KKKKKKDSCCCBCCBDBBBBBDKKKDSCCCBCCBDSSBBDKK.......",
    ".KKKKKDBCCCBCCBDDDDDDKKKKDBCCCBCCBDBBBDKKK.......",
    "....KKKDBBBBBBDKKKKKKKKKKKDBBBBBBDDDDDKKK........",
    ".....KKKDDDDDDKKKKKKKK..KKKDDDDDDKKKKKKK.........",
    "......KKKKKKKKKK.........KKKKKKKKKKKKKK..........",
    ".......KKKKKKKK...........KKKKKKKK..............."
  ] };

  const trunk = { x: 36, y: 16, rows: [
    "..............KKKKK....",
    "............KKCCCCCKK..",
    "...........KCCCBBBCCCK.",
    "..........KCCBBBBBBBCCK",
    "...........KCCCBBBCCCK.",
    "...........KBBCCCCCBK..",
    "...........KBBSSAASBK..",
    "............KBSSAASBBK.",
    ".......KK...KBBBBASBBK.",
    "...KKKKBBK..KBBSAASBBK.",
    ".KKBBBBBBBK.KBBSAASBBK.",
    "KBBBBSSSBBKKBBBSAASBBK.",
    "KBSSSSSSSBBBBBSSAASBBK.",
    "KBBSSSAASSBBSSSSAABBK..",
    ".KBBSSAAASBSSSSSSBBBK..",
    ".KBBBSSAAASSAAASBBBK...",
    ".KBBBSSSAAAAAAABBBK....",
    ".KBBBBSSSAAAASBBBK.....",
    "..KBBBBSSSSBBBBBBK.....",
    "...KKBBBBBBBBBBBK......",
    ".....KKBBBBBKKKK.......",
    ".......KKKKK..........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 14, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 25) % 60;
    const lift = Math.max(0, Math.min(1, k / 13, (55 - k) / 13));
    paint(calf);
    tilt(trunk, 40, 29, (1 - lift) * 1.23);
    if (k >= 12 && k <= 47) {
      for (let j = Math.max(0, k - 30); j < Math.min(k - 11, 25); j++) {
        const x = 52 - Math.round(.03 * j * j);
        const y = 17 - Math.round(j * 2.35 - j * j * .08);
        disk(x, y, 1, "d");
        if ((j + k) % 6 < 3) dot(x - 1, y, "n");
      }
      for (let i = 0; i < 3; i++) {
        const age = (k + 5 * i) % 16;
        if (k > 19) disk(46 - Math.round(age * .9 + i * 3), Math.round(1 - .7 * age + .1 * age ** 2) + i, 1, "d");
      }
    }
    return canvas;
  };
})();
return elephant_16bit;
},
function(){
const locket_16bit = (() => {
  // 追憶のロケット　12fps・72コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 80;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", W: "#fffefd", M: "#7e1933", H: "#733828",
    J: "#aa5128", O: "#ca7026", T: "#ea9647", G: "#ffbf2f",
    Y: "#fff28a", I: "#ffdf9e", F: "#fff2ce", a: "#202e63",
    b: "#2a56ae", c: "#258ee8", d: "#64ceff", n: "#bcf4ff",
    p: "#ff90b5", u: "#ffcedc"
  };

  const jewel = { x: 14, y: -2, rows: [
    "....KKKKK............................KKK....",
    "..KKTTTTTKK........................KKGGGKK..",
    ".KTTTTTTTTTK......................KGGGGGGGK.",
    "KTTTJJJJJTTTK....................KGGGJJJGGGK",
    "KTTJKKKKKJTTKKK...............KKKKGGJKKKJGGK",
    "KTTTKKKKKTGGGGGKK...........KKTTTTTGGKKKGGGK",
    "KJTTTTTTGGGGGGGGGK.........KTTTTTTTTTGGGGGJK",
    ".KJJTTTGGGJJJJJGGGK.......KTTTJJJJJTTTGGJJK.",
    "..KKJJJGGJKKKKKJGGKKK...KKKTTJKKKKKJTTJJKK..",
    "....KKKGGGKKKKKGGGGGGKKKGGGGGTKKKKKTTTKK....",
    "......KJGGGGGGGGGGGGGGGGGGGGGGGTTTTTTJK.....",
    ".......KJJGGGGGGJJJJJGGGJJJJJGGGTTTJJK......",
    "........KKJJJGGJKKKGYYYYGGKKKJGGJJJKK.......",
    "..........KKKGGGKKGGYYYYGGGKKGGGKKK.........",
    "............KJGGGGGGHHHHHGGGGGGJK...........",
    ".............KJJGGGHHJJJHHGGGJJK............",
    "..............KKJGGHJKKKJHGGJKK.............",
    "................KGGHKKKKKHGGK...............",
    "................KHGGOOOOOGGHK...............",
    "................KOOGGGGGOOOOK...............",
    "...............KGGGGGGGGGGGOOK..............",
    "..............KGGGGGGHHHGGGGOOK.............",
    ".............KGGGYHHHMMMHHHGGOOK............",
    "............KGGYYHHMMMMMMMHHGGOOK...........",
    "...........KGGYYHMMMMpppMMMMHGGOOK..........",
    "...........KGGYHMMMMpupppMMMMHGOOK..........",
    "..........KGGYYHMMMpuuupppMMMHGGOOK.........",
    ".......KKKKGGYHMMMMuuuuuppMMMMHGOOK.........",
    "......KHHHHGGYHMMMpuuuuupppMMMHGOOHK........",
    "......KHHHHGGHMMpppuuuuupppppMMHGOOK........",
    "......KGGGGGGHMpppppuuupppppppMHGOOK........",
    "......KGGGGGGHppuppppGGGppuppppHGOOK........",
    "......KGGGGGHppuuuppYYYGGuuuppppHOOHK.......",
    "......KGGGGGHpuuuuuYFFYYGGuuupppHOOHK.......",
    "......KGGGGGHppuuuJGYYYGGGJuppppHOOHK.......",
    "......KHHHHGHMppupJGGGGGGGJppppMHOOHK.......",
    "......KHHHHGHMMpppJJGGGGGJJpppMMHOOHK.......",
    "......KYYYYGHMMppppJJGGGJJpppMMMHOOHK.......",
    "......KYYYYGHHppppppJJJJJpppppMHHOOHK.......",
    "......KYYYYOGHpppppppJJJppppppMHOOOK........",
    "......KYYYYOGHppppppppppppppppMHOOHK........",
    "......KHHHHOOHMppppppppppppppMMHOOHK........",
    "......KHHHHOOOHppppppppppppppMHOOOHK........",
    ".......KKKKHOOHMpppppMMpppppMMHOOHK.........",
    "..........KHOOOHMpppMMMMpppMMHOOOHK.........",
    "...........KHOOHMMMMMMMMMMMMMHOOHK..........",
    "...........KHHOOHMMMMMMMMMMMHOOHHK..........",
    "............KHHOOHHMMMMMMMHHOOHHK...........",
    ".............KHHOOHHHMMMHHHOOHHK............",
    "..............KHHOOOOHHHOOOOHHK.............",
    "...............KHHHHOOOOOHHHHK..............",
    "................KKHHHHHHHHHKK...............",
    "..................KKHHHHHKK.................",
    "....................KKKKK..................."
  ] };

  const cover = { x: 22, y: 15, rows: [
    "............KKKKK............",
    ".........KKKOOOOOKKK.........",
    "........KOOGGGGGOOOOK........",
    ".......KGGGGGGGGGGGOOK.......",
    "......KGGGGGGGGGGGGGOOK......",
    ".....KGGGYYYYHHHGGGGGOOK.....",
    "....KGGYYYHHbbbbbHHGGGOOK....",
    "...KGGYYYHbcccncbbbHGGGOOK...",
    "...KGGYYHccccndcccbbHGGOOK...",
    "..KGGYYHccccnnddcccbbHGGOOK..",
    "..KGGYHccccnWWddccccbHHGOOK..",
    ".KHGGYHcccnWWWddccccbbHGOOHK.",
    ".KGGGHcccnnWWdddccccbbaHGOOK.",
    ".KGGGHccnnWWWddddbbbbbbHGOOK.",
    ".KGGGHcnnWWWdddbbbbbbbbHGOOK.",
    "KHGGGHnnnWWddddbbbbbbbbHGOOHK",
    "KHGGHadddddddddcbbbbbbbaHOOHK",
    "KHGGHacdddnnddccbbbbbbbaHOOHK",
    "KHGGHacdddnnddcccbbbbbbaHOOHK",
    "KHOGHaccdddddccccbbbbbbaHOOHK",
    "KHOGHaccddddcccccbbbbbbaHOOHK",
    "KHOGGHbccddccccccbbbbbbHOOOHK",
    ".KOOGHaccdccccccbbbbbbaHOOOK.",
    ".KHOGHabccccccccbbbbbbaHOOHK.",
    ".KHOOHaabcccccccbbbbbaaHOOHK.",
    ".KHOOOHabbbcccccbbbbbaHOOOHK.",
    "..KHOOHHabbbbbbbbbbbaHHOOHK..",
    "..KHOOOHaabbbbbbbbbaaHOOOHK..",
    "...KHOOOHaaabbbbbaaaHOOOHK...",
    "...KHHOOOHaaaaaaaaaHOOOHHK...",
    "....KHHOOOHHHaaaHHHOOOHHK....",
    ".....KHHOOOOOHHHOOOOOHHK.....",
    "......KHHOOOOOOOOOOOHHK......",
    ".......KHHHHOOOOOHHHHK.......",
    "........KKHHHHHHHHHKK........",
    "..........KKHHHHHKK..........",
    "............KKKKK............"
  ] };

  const inside = { x: 22, y: 15, rows: [
    "............KKKKK............",
    ".........KKKOOOOOKKK.........",
    "........KOOGGGGGOOOOK........",
    ".......KGGGGGGGGGGGOOK.......",
    "......KGGGGGGOOOGGGGOOK......",
    ".....KGGGYOOOGGGOOOGGOOK.....",
    "....KGGYYOOGGIIIGGOOGGOOK....",
    "...KGGYYOGGIIIIIIIGGOGGOOK...",
    "...KGGYOGGIIIIIIIIIGGOGOOK...",
    "..KGGYYOGIIIIIIIIYYIGOGGOOK..",
    "..KGGYOGIIIIIIIIYYYIIGOGOOK..",
    ".KHGGYOGIIIIIIIYYYIIFFFGOOHK.",
    ".KGGGOGIIIIIIIYYYIIFFFFOGOOK.",
    ".KGGGOGIIIIIIYYYIIFFFFFOGOOK.",
    ".KGGGOGIIIIIYYYIIFFFFFGOGOOK.",
    "KHGGOOIIIIIYYYIIFFFFFIIOOOOHK",
    "KHGGOGIIIIYYYIIFFFFFIIIGOOOHK",
    "KHGGOGIIIYYYIIFFFFFIIIIGOOOHK",
    "KHGGOGIIYYYIIFFFFFIIIIIGOOOHK",
    "KHOGOGIIYYIIFFFFFIIIIIIGOOOHK",
    "KHOGOGGIIIIFFFFFIIIIIIGGOOOHK",
    "KHOGOOGIIIFFFFFIIIIIIIGOOOOHK",
    ".KOOGOGIIFFFFFIIIIIIIIGOOOOK.",
    ".KHOGOGGIFFFFIIIIIIIIGGOOOHK.",
    ".KHOOOGGIFFFIIIIIIIIIGGOOOHK.",
    ".KHOOOOGGIIIIIIIIIIIGGOOOOHK.",
    "..KHOOOGGGIIIIIIIIIGGGOOOHK..",
    "..KHOOOOGGGIIIIIIIGGGOOOOHK..",
    "...KHOOOGGGGGIIIGGGGGOOOHK...",
    "...KHHOOOGGGGGGGGGGGOOOHHK...",
    "....KHHOOOOGGGGGGGOOOOHHK....",
    ".....KHHOOOOOGGGOOOOOHHK.....",
    "......KHHOOOOOOOOOOOHHK......",
    ".......KHHHHOOOOOHHHHK.......",
    "........KKHHHHHHHHHKK........",
    "..........KKHHHHHKK..........",
    "............KKKKK............"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 14, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 72;
    const k = (t + 31) % 72;
    const open = Math.max(0, Math.min(1, (k - 7) / 19, (64 - k) / 17));
    const scale = Math.cos(open * Math.PI);
    const lid = scale < 0 ? inside : cover;
    const width = Math.max(2, Math.round(lid.rows[0].length * Math.abs(scale)));
    const offset = Math.round(-11 * (1 - open));
    paint(jewel, offset);
    lid.rows.forEach((row, j) => {
      for (let i = 0; i < width; i++) {
        const x = offset + 22 + (scale < 0 ? -i : i);
        dot(x, lid.y + j, row[Math.floor(i * row.length / width)]);
      }
    });
    if (k >= 26 && k < 45) shine(35, 32, 1 + Math.round(3 * Math.sin((k - 26) * Math.PI / 19)));
    return canvas;
  };
})();
return locket_16bit;
},
function(){
const eggcup_16bit = (() => {
  // 半熟ゆで卵　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 76;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", O: "#ca7026", G: "#ffbf2f", Y: "#fff28a",
    I: "#ffdf9e", F: "#fff2ce", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff"
  };

  const egg = { x: 6, y: 14, rows: [
    "...........KKKKKKKKKKKKK.............",
    ".......KKKKKKKKKKKKKKKKKKKKKK........",
    ".....KKKKKKKYYYYYYYGGIIKKKKKKKKK.....",
    "...KKKKKYYYYYYYYYYYYYYYGGGIIKKKKKK...",
    "..KKKKIYYYYYYYYYYYYYYYYYGGGGIIIKKKK..",
    "..KKIIYYYYYYYYYYYYYYYYYYYGGGGOIIIKK..",
    ".KKKIGGYYYWYYYYYYYYYYYYYGGGGGGOIIKKK.",
    ".KKWIOGGYWWWYYYYYYYYYYYGGGGGGOOOIWKK.",
    ".KKKWWOWWWWWWYYYYYWGGGGGGGWGOOOIWWKK.",
    ".KKBWWWWWWWWWWGGWWWWGGGGWWWWWOWWWBKK.",
    ".KKBWWWWWWWWWWWWWWWWWOWWWWWWWWWWWBKK.",
    ".KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWABKK.",
    ".KKBWWWWWWWWWWWWWWWWWWWWWWWWWWWWABKK.",
    ".KKBWWCCWWWWWWWWWWWWWWWWWWWWWWWAABKK.",
    ".KKBWWCCCWWWWWWWWWWWWWWWWWWWWWWABBKK.",
    "KKKBBWWCCCWWWWWWWWWWWWWWWWCCCCAABBKKK",
    "KKaaBWWWCCWWWWWWWWWWWWWWWWCCCCAABKaKK",
    "KKaaaaWWCCCWWWWWWWWWWWWWWWCCCCAAaaaKK",
    "KKKccaaaWCCWWWWWWWWWWWWWWCCCCAaaccaKK",
    ".KKacccaaaaaaaWWWWWWWWWWaaaaccccccKKK",
    ".KKaccddcaaaaaaaaaaaaaaaaccccccccaKK.",
    ".KKaaccWWdddcccaaaaaaccccccccccccaKK.",
    ".KKKaccWWWWdddddddddddddccccccccaaKK.",
    "..KKaaccWWWWdddddddddddcccccccccaKKK.",
    "..KKKYccccWWdddddddddddccccccccaaKK..",
    "...KKKYYcccdddddddddddccccccccaaKKK..",
    "....KKKaYcccddddddddddccccccaaaKKK...",
    ".....KKKaYYcccccdddddccccccaaaKKK....",
    "......KKKaaYYYYYYYYYYYYYYaaaaKKK.....",
    ".......KKKKaaaaaaaaaaaaaaaaaKKK......",
    ".......KKKKKKKaaaaaaaaaaaaKKKK.......",
    "......KKKKKcccccccaaaaccbKKKKKK......",
    ".....KKKcccccccccccccccccccbbKKK.....",
    "....KKKcccccccccccccccccccccbbKKK....",
    "....KKaacccccccccccccccccccbbaaKK....",
    "....KKKaaaacccccccccccccbaaaaaKKK....",
    ".....KKKKaaaaaaaaaaaaaaaaaaaKKKK.....",
    "......KKKKKKKKaaaaaaaaaKKKKKKKK......",
    "........KKKKKKKKKKKKKKKKKKKKK........",
    ".............KKKKKKKKKKK............."
  ] };

  const cap = { x: 8, y: 4, rows: [
    "............KKKKKKKKK............",
    "..........KKBBBBBBBBBKK..........",
    "........KKBBCCCCCCCCBBBK.........",
    ".......KBBBCWWWWWWWWCCBBKK.......",
    "......KBBBCWWWWWWWWWWCCBBBK......",
    ".....KBBCCWWWWWWWWWWWWCCCBBK.....",
    ".....KBCWWCCWWWWWWWWWWWCCCBBK....",
    "....KBCWWCCCWWWWWWWWWWWWCCCBK....",
    "...KBCWWCCCWWWWWWWWWWWWWWCCBBK...",
    "..KBBCWWCCWWWWWWWWWWWWWWWCCCBBK..",
    "..KBCWWCCCWWWWWWWWWWWWWWWCCCBBK..",
    "..KBCWCCCWWWWWWWWWWWWWWWWCCCCBBK.",
    ".KBBCWCCWWWWWWWWWWWWWWWWWCCCCBBK.",
    ".KBCWWWWWWWWWWWWWWWWWWWWWCCCCCBK.",
    ".KBCWWWWWWWWWWWWWWWWWWWWWCCCCCBK.",
    ".KBWWWWCCWWWWWWWWWWWWWWWWCCCCCBBK",
    "KBCWWCCCBCWWWWWWWWWWWWWWCCCCCCBBK",
    "KBCCCCCBBBCWWWCCWWWWWWCCCCCCCCBBK",
    ".KBCCBBBKBBCCCCCBCWWCCCCBCCCCCBBK",
    "..KBBBBK.KBBCCBBBBCCCCBBBBCCBBBK.",
    "...KBKK...KBBBBBKBBCBBBBKBBBBBK..",
    "....K......KBBKK.KBBBBKK.KKBKK...",
    "............KK....KBKK.....K.....",
    "...................K............."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 18, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 30) % 60;
    const open = Math.min(1, Math.max(0, (k - 6) / 12), Math.max(0, (54 - k) / 13));
    paint(egg);
    const drip = Math.max(0, Math.min(1, (k - 16) / 21, (51 - k) / 10));
    if (drip > 0) {
      const h = Math.round(drip * 13);
      for (let j = 0; j <= h; j++) {
        span(28, 21 + j, 6, "O");
        span(28, 21 + j, 4, "G");
        dot(29, 21 + j, "Y");
      }
      disk(30, 21 + h, 3, "O");
      disk(30, 20 + h, 2, "G");
      dot(29, 20 + h, "F");
    }
    tilt(cap, 10, 22, -open * .7, -Math.round(6 * open), -Math.round(3 * open));
    return canvas;
  };
})();
return eggcup_16bit;
},
function(){
const cablebridge_16bit = (() => {
  // 峡谷のつり橋　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 78;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", j: "#482333", H: "#733828", J: "#aa5128",
    O: "#ca7026", T: "#ea9647", G: "#ffbf2f", I: "#ffdf9e",
    V: "#154336", N: "#237942", U: "#4db349", L: "#adec55"
  };

  const rocks = { x: -3, y: 5, rows: [
    ".........KKKKK.................................KKKKK..........",
    "........KKKKKKK...............................KKKKKKK.........",
    ".......KKKHJHKKK.............................KKKHJHKKK........",
    ".......KKHIIIHKK.............................KKHIIIHKK........",
    ".......KKHOOJHKK.............................KKHOOJHKK........",
    ".......KKGGGGGKK.............................KKGGGGGKK........",
    ".......KKGGGGGKK.............................KKGGGGGKK........",
    ".......KKHOOJHKK.............................KKHOOJHKK........",
    ".......KKHOOJHKK.............................KKHOOJHKK........",
    ".......KKHOOJHKK.............................KKHOOJHKK........",
    ".......KKHOOJHKK.............................KKHOOJHKK........",
    ".......KKHOOJHKK.............................KKHOOJHKKKKK.....",
    ".....KKKKHOOJHKK.............................KKHOOJHKKKKKKK...",
    "...KKKKKKHOOJHKK.............................KKHOOJHUUNNKKKK..",
    "..KKKKUUUHOOJHKKK...........................KKKHOOJHLLUUNNKKK.",
    ".KKKUUUUUHOOJHNKKK.........................KKKUHOOJHLLUUUNNKKK",
    "KKKUUUUUUHOOJHNNKKK........................KKUUHOOJHLLUUUUNVKK",
    "KKUUUUUUUHOOJHUNVKK........................KKVUHOOJHUUUUUNNVKK",
    "KKVUUUUUUHJJJHNNVKK........................KKVVHJJJHUUUUNNVVKK",
    "KKVVUUUUUHHJHHNVVKK........................KKKVHHJHHUUNNVVVKKK",
    "KKKVVVUUUUHHHVVVKKK.........................KKDVHHHVVVVVVVKKK.",
    ".KKBVVVVVVVVVVVKKK..........................KKDAAAVVVVVBBDKK..",
    ".KKSSSSVVVVVBBDKK...........................KKDBAAAAAAABBDKK..",
    ".KKSSSSSSSSBBDDKK...........................KKDDBAAAAAABBDKK..",
    ".KKSSSSSSSSBBDDKK...........................KKKDBAAAAAAABDKK..",
    ".KKSSSSSSSBBBDDKK............................KKDBBAAAAAABDKK..",
    ".KKSSSSSSSBBBDDKK............................KKDBBBAAAAABDKK..",
    ".KKSSSSSSSBBDDKKK............................KKDDBBBBAAABDKK..",
    ".KKSSSSSBBBBDDKK.............................KKDDDDBBBBBBDKK..",
    ".KKBSSBBBBBBDDKK.............................KKKDDDBBBBBBDKK..",
    ".KKDSSBBBBBDDKKK..............................KKKKDBBBBBBDKK..",
    ".KKDSSBBBBDDDKK................................KKKDDBBBBBDKK..",
    ".KKDSBBBBDDDKKK.................................KKDDBBBBBDKK..",
    ".KKDSBBBBDDKKK..................................KKDDBBBBBDKK..",
    ".KKDSBBBBDDKK...................................KKDDBBBBBDKK..",
    ".KKDSBBBBDDKK...................................KKDDBBBBBDKK..",
    ".KKDBBBBBDDKK...................................KKKDDBBBDDKK..",
    ".KKDBBBBDDDKK....................................KKDDBBDDDKK..",
    ".KKDBBBBDDDKK....................................KKKDBDDDKKK..",
    ".KKDBBBBDDKKK.....................................KKDDDDKKK...",
    ".KKDBBBBDDKK......................................KKKDDKKK....",
    ".KKDDDBBDDKK.......................................KKDKKK.....",
    ".KKKDDDDDDKK.......................................KKKKK......",
    "..KKKKDDDDKK........................................KKK.......",
    "...KKKKKDDKK..................................................",
    ".....KKKKKKK..................................................",
    ".......KKKK..................................................."
  ] };

  const board = { x: -1, y: -1, rows: [
    "..KKKK..",
    ".KHJJHK.",
    "KHIIIIHK",
    "KHOOOJHK",
    "KHOOOJHK",
    "KHJJOJHK",
    "KHJJJJHK",
    "KHHJJHHK",
    ".KHHHHK.",
    "..KKKK.."
  ] };

  const pebble = { x: 6, y: 26, rows: [
    "..KKK..",
    ".KBBBK.",
    ".KSSSK.",
    "KDSSSDK",
    ".KSSSK.",
    "..KDK..",
    "...K..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 11, y + 10, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const a = t * Math.PI / 24;
    const sag = x => Math.round((8 + 2 * Math.sin(a - x * .19)) * Math.sin((x - 8) * Math.PI / 38));
    paint(rocks);
    for (let x = 8; x <= 46; x++) {
      const y = sag(x);
      const tie = (x - 8) % 6 === 0;
      if (tie) for (let j = 12; j < 25; j++) span(x, j + y, 2, "H");
      disk(x, 11 + y, 1, "H");
      dot(x, 10 + y, "T");
      span(x, 25 + y, 2, "K");
    }
    for (let x = 9; x <= 45; x += 5) paint(board, x - 2, 21 + sag(x));
    for (let x = 8; x <= 46; x++) {
      const y = 17 + sag(x);
      if ((x - 8) % 6 === 0) for (let j = 0; j <= 9; j++) span(x, y + j, 2, "J");
      disk(x, y, 1, "j");
      dot(x, y, "G");
    }
    const fall = (t + 24) % 48;
    if (fall < 32) paint(pebble, Math.round(Math.max(0, fall - 18) / 3), Math.round(Math.max(0, fall - 18) ** 2 * .12));
    return canvas;
  };
})();
return cablebridge_16bit;
},
function(){
const venusflytrap_16bit = (() => {
  // ハエトリソウ　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 74;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", A: "#acbfe0", C: "#daeaff",
    W: "#fffefd", M: "#7e1933", R: "#f43c49", P: "#ff8980",
    Y: "#fff28a", V: "#154336", N: "#237942", U: "#4db349",
    L: "#adec55"
  };

  const stem = { x: -2, y: 21, rows: [
    "...............KKKK..............................",
    "..............KKKKKKKKK..........................",
    "..............KKVVKKKKKKKK.......................",
    "..............KKVVVVVVKKKKK......................",
    "..............KKKVVUUVVVVKK......................",
    "...............KKVVUUUUVVKKK.....................",
    "...............KKKVUUUUVVVKK.....................",
    "................KKVVUUUUVVKK.....................",
    "................KKVVUUUUVVKKK....................",
    "................KKKVUUUUUVVKK....................",
    ".................KKVUUUUUVVKK....................",
    "..KKKKKKKKKKKKK..KKKUUUUUVVKKK...................",
    ".KKKKKKKKKKKKKKKK.KKUUUUUUVVKK...................",
    ".KKVVVVVVVVVVVKKKKKKVUUUUUVVKK...................",
    ".KKVVVVNNVVVVVVVKKKKKUUUUUUVKKK..................",
    "KKKVVNNNNNNVVVVVVKKKKUUUUUUVVKK..................",
    "KKVNNNLLNNNNNNVVVVKKKUUUUUUVVKK..KKKKKKKKKKKKKKK.",
    "KKVVNNLLLLNNNNNNVVVVKUUUUUVVVKK.KKKKKKKKKKKKKKKKK",
    "KKVVVNNLLLLLNNNNNNVVVUUUUUVVVKKKKKVVVVVVVVVVVVVKK",
    "KKKVVVNNNLLLLLNNNNNVVKUUUUVVKKKKKVVVVVVVVUUUUVKKK",
    ".KKKVVVNNNNLLLLLNNNVVVUUUUVVKKKKVVVVVUUUUUUUVVKK.",
    "..KKKKVVVNNNNLLLLLNNVVUUUVVVKKKVVVVUUULLUUUVVKKK.",
    "...KKKKVVVNNNNNLLLLNVVUUUVVVKKVVVUUULLUUUUVVKKK..",
    ".....KKKVVVNNNNNNLLNNVVUUVVKVVVUUULLUUUUUVVKKK...",
    "......KKKVVVNNNNNNNNNVVUUVVVVUULLLUUUUUUVVVKK....",
    ".......KKKKVVVVVVNNNNNVUVVVUULLUUUUUUUUVVVKKK....",
    "........KKKKVVVVVVVVVVVVVVULLUUUUVVVVVVVVKKK.....",
    "..........KKKKKKKKVVVVVVVVVVVVVVVVVVVVVKKKK......",
    "...........KKKKKKKKVVVVVVVVVVVVVVVVVKKKKKK.......",
    ".................KKVVVVVKKKKKKVVVKKKKKKK.........",
    ".................KKVVKKKKKKKKKKKKKKKK............",
    ".................KKKKKKKK....KKKKK...............",
    "..................KKKK..........................."
  ] };

  const lower = { x: 9, y: 19, rows: [
    "........K.KKKKKKK...................",
    "....KKKKWKVVVVVVVKKKKKKKK.....K.....",
    ".KKKVVVVWVVVVVWMMMMMMWMVVKKKKKWK....",
    "KVVVVVVVWWMMMMWRRRRRRWRMMMMMVVWK....",
    "KVVVVVLMWWRRPPWWPPPPPWWRRRRMMWWKK...",
    ".KUULLMWWWPPPPWWPPPPPWWPRRRRRWWLLK..",
    ".KVULMMWWWRRPPWWPPPPPWWRRRRRWWWMLK..",
    ".KVLLLMWWWWRRWWWRRRRWWWRRRRRWWWLLLK.",
    "..KVLLLWWWWRRWWWWRRRWWWWRRRWWWWLLVVK",
    "..KVLLLLLMMMMWWWWRRRWWWWMMMWWLLLLVK.",
    "..KVVVLLLLLLLWWWWMMMWWMLLLLLLLLVVK..",
    "..KVVVUUULLLLLLLLLLLLLLLLLLLUUVVK...",
    "...KVVVUUUUUUULLLLLLLLLUUUUUUVVVK...",
    "...KVVVVVUUUUUUUUUUUUUUUUUUUVVVK....",
    "....KKVVVVVLLLLLUUUUUUUUUUUVVVK.....",
    "......KKVVVVVVUULLLLLVVVVVVVVK......",
    "........KKVVVVVVVVVVVVVVVVVKK.......",
    "..........KKKVVVVVVVVVVKKKK.........",
    ".............KKVVVVKKKK.............",
    "...............KKKK................."
  ] };

  const upper = { x: 5, y: -1, rows: [
    "...............KKKKKK...................",
    ".............KKVVVVVVKKKKKK.............",
    "..........KKKVVVVVUUUVVVVVVKK...........",
    "........KKVVVVVUUUUUUUUUUVVVVKK.........",
    "......KKVVVVVUUUUUUUUUUUUUUUUVVKK.......",
    ".....KVVVVUUUUUUYYYUUUUUUUUUUUUVVKK.....",
    ".....KVVUUUUUUUUYYYUUUULLLLLUUUUVVVK....",
    "....KVVUUUYYYYUUULLLLLLLLLLLLLUUUVVVK...",
    "....KVVUUUYYYYULLLLLLLLLLLLLLLLUUUVVK...",
    "...KVVUUUUUUUULLLLLLLLLMMMLLLLLLLUVVVK..",
    "...KVVUUUUUULLLLLLLLLMMMMMMMMMMMLLLVVK..",
    "..KVVUUUUUULLLLLLLLMMMMMMMMMMMMMMMMWWVK.",
    "..KVUUUUULLLLLLLLMMMMRRRRRRRRRRRRWWWWVK.",
    ".KVVUUUULLLLLLLMMMMRRRRRRRRRRWWMVVWWWWK.",
    ".KVUUUUULLLLLMMMMMRRRRRWWRRWWWWVVVVWWWK.",
    "KVVUUUUULLLLMMMMMRRRRWWWWRMMWWWWVKKKWWK.",
    ".KVVUUUULLLLMMMRRRRRRRWWWWVVVWWWK...KWWK",
    ".KVVUUUULLLMMMRRRWWMMMMWWWVVVKWWK....KWK",
    "..KVUUULLLLMMMMWWWWMVVVVWWKKK.KWWK....K.",
    "..KVVUULLLMMMMMMWWWVVVKKWWK....KWK......",
    "...KVUULLLMMMMUVVWWWKK..KWWK....K.......",
    "...KVUULLMMUUVVKKWWWK....KWK............",
    "....KVUUUUVVVKK..KWWK.....K.............",
    "....KVUUVVVKK.....KWK...................",
    ".....KVVVKK........K....................",
    ".....KVKK...............................",
    "......K................................."
  ] };

  const insect = { x: 42, y: 11, rows: [
    ".........K...",
    "...KKK..KAK..",
    "..KCCCKKAAAK.",
    ".KCCCCCAAAAAK",
    "KCCCCCCAAAAAK",
    ".KCCCDDDAAAAK",
    "..KCRRDDDAAK.",
    "..KDRRDDDDK..",
    "...KDDDDDK...",
    "....KDDDK....",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 12, 1, 1);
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
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = (t + 7) % 60;
    const bite = Math.max(0, Math.min(1, (k - 21) / 3, (55 - k) / 14));
    paint(stem);
    tilt(lower, 13, 24, -.1 * bite);
    if (k <= 24 || k >= 53) {
      const x = k <= 24 ? -Math.round(20 * Math.max(0, (k - 5) / 19)) : Math.round((60 - k) * .5);
      paint(insect, x, Math.round(2 * Math.sin(k * Math.PI / 4)));
    }
    tilt(upper, 13, 24, -.16 + bite * .63);
    return canvas;
  };
})();
return venusflytrap_16bit;
},
function(){
const metronome_16bit = (() => {
  // 機械式メトロノーム　12fps・24コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", j: "#482333",
    H: "#733828", J: "#aa5128", O: "#ca7026", T: "#ea9647",
    G: "#ffbf2f", Y: "#fff28a", F: "#fff2ce"
  };

  const caseWood = { x: 0, y: -2, rows: [
    "..................KKKKKKKKKKKKKK..................",
    "................KKKKKKKKKKKKKKKKKK................",
    "..............KKKKKHHHHHHHHHHHHKKKKK..............",
    ".............KKKKHHHHHHHHHHHHHHHHKKKK.............",
    ".............KKHHHHHHHHHJJJJJJJJHHHKK.............",
    "............KKKHJJJJJJJJJJJJJJJJHHHKKK............",
    "............KKHHJOOOOJJJJJJJJJJJJHHHKK............",
    "............KKHJJOODDDDDDDDDDDDJJHHHKK............",
    "............KKHJOOODDKHOOOOHKDDJJHHHKK............",
    "...........KKKHJOOODDHYYYYYYHDDJJHHHKKK...........",
    "...........KKHHJOODDDHGGGGGOHDDDJJHHHKK...........",
    "...........KKHJOOODDKHGGGGGOHKDDJJHHHKK...........",
    "..........KKKHJOOODDKHJJJJJJHKDDJJHHHKKK..........",
    "..........KKHHJOOODDKHGGGGGOHKDDJJJHHHKK..........",
    "..........KKHHJOOODDKHGGGGGOHKDDDJJHHHKK..........",
    "..........KKHJOOODDDKHGGGGGOHKDDDJJHHHKK..........",
    ".........KKKHJOOODDKKHJJJJGOHKKDDJJHHHKKK.........",
    ".........KKHHJOOODDKKHGGGGGOHKKDDJJJHHHKK.........",
    ".........KKHHOOOODDKKHGGGGGOHKKDDJJJHHHKK.........",
    "........KKKHJOOOODDKKHGGGGGOHKKDDDJJHHHKKK........",
    "........KKHHJOOODDDKKHJJJJJJHKKDDDJJJHHHKK........",
    "........KKHHOOOODDKKKHGGGGGOHKKKDDJJJHHHKK........",
    "........KKHJOOOODDKKKHGGGGGOHKKKDDJJJHHHKK........",
    ".......KKKHJOOOODDKKKHGGGGGOHKKKDDDJJHHHKKK.......",
    ".......KKHHJOOOODDKKKHJJJJGOHKKKDDDJJJHHHKK.......",
    ".......KKHHOOOOODDKKKHGGGGGOHKKKKDDJJJHHHKK.......",
    "......KKKHJOOOODDKKKKHGGGGGOHKKKKDDJJJHHHKKK......",
    "......KKHHJOOOODDKKKKHGGGGGOHKKKKDDJJJJHHHKK......",
    "......KKHHOOOOODDKKKKHJJJJJJHKKKKDDDJJJHHHKK......",
    "......KKHHOOOOODDKKKKHGGGGGOHKKKKDDDJJJHHHKK......",
    ".....KKKHJOOOOODKKKKKHGGGGGOHKKKKKDDJJJHHHKKK.....",
    ".....KKHHOOOOODDKKKKKHGGGGGOHKKKKKDDJJJJHHHKK.....",
    ".....KKHHOOOOODDKKKKKHJJJJGOHKKKKKDDDJJJHHHKK.....",
    "....KKKHJOOOOODDKKKKKHGGGGGOHKKKKKDDDJJJHHHKKK....",
    "....KKHHOOOOOODDKKKKKHGGGGGOHKKKKKDDDJJJJHHHKK....",
    "....KKHHOOOOOODKKKKKKHGGGGGOHKKKKKKDDJJJJHHHKK....",
    "....KKHHOOOOODDKKKKKKHGGGGGOHKKKKKKDDJJJJHHHKK....",
    "...KKKHJOOOOODDKKKKKKHGGGGGOHKKKKKKDDDJJJHHHKKK...",
    "...KKHHOOOOOODDKKKKKKHOGGGOOHKKKKKKDDDJJJJHHHKK...",
    "...KKHHOOOOOODDKKKKKKHHOOOOHHKKKKKKDDDJJJJHHHKK...",
    "..KKKHHOOOOOODKKKKKKKKHHHHHHKKKKKKKKDDJJJJHHHKKK..",
    ".KKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK.",
    "KKKHTTTTTTTTTTTTTTTTOOOOOOOOOOOOOOOOOOOOOOOOOOHKKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHjKK",
    "KKjJJJJJJJTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTJJJJJJHjKK",
    "KKjHJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJHHjKK",
    "KKKjHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHjKKK",
    ".KKKjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjKKK.",
    "..KKKKHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHKKK..",
    "...KKKHHHHHHHKKKKKKKKKKKKKKKKKKKKKKKKKHHHHHHHKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    ".....KKKKKKKKK.......................KKKKKKKKK...."
  ] };

  const stick = { x: 18, y: 1, rows: [
    "......KK......",
    ".....KDDK.....",
    "....KDCCDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "...KKDWBDKK...",
    "..KDDDDDDDDK..",
    ".KDSSSSSSSSDK.",
    "KKBBBBBBBBBDKK",
    "KKBSSSSSSSSDKK",
    "KKBSSSSSSSSDKK",
    "KKBBBBBBBBBDKK",
    "KKDBBBBBBBDDKK",
    ".KKDDDDDDDDKK.",
    "..KKKKKKKKKK..",
    "...KKDWBDKK...",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDWBDK....",
    "....KDBBDK....",
    "....KDDDDK....",
    ".....KDDK.....",
    "......KK......"
  ] };

  const pivot = { x: 19, y: 34, rows: [
    ".....KKK.....",
    "..KKKOOOKK...",
    ".KGGGGGGGOK..",
    ".KGYFFYYGOOK.",
    "KGGYFBBBGGOK.",
    "KGGYCCCAGGOHK",
    "KGGGDAAADGOHK",
    "KHGGGAAAGOOHK",
    ".KGGGGDGGOHK.",
    ".KHHHOOOHHHK.",
    "..KHHHHHHHK..",
    "...KKHHHKK...",
    ".....KKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 9, y + 9, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function shine(x, y, radius, color = "W") {
    for (let i = -radius; i <= radius; i++) {
      dot(x + i, y, color);
      dot(x, y + i, color);
    }
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 24;
    const phase = t * Math.PI / 12;
    const angle = .56 * Math.cos(phase);
    paint(caseWood);
    tilt(stick, 25, 40, angle);
    paint(pivot);
    const k = t % 12;
    if (k < 3) {
      const x = t % 24 < 12 ? 48 : 2;
      shine(x, 8 - k, 2, "Y");
    }
    return canvas;
  };
})();
return metronome_16bit;
},
function(){
const gamepad_16bit = (() => {
  // 協力プレイ　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 73;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", D: "#453049", B: "#59587b", S: "#8893b6",
    A: "#acbfe0", C: "#daeaff", W: "#fffefd", M: "#7e1933",
    R: "#f43c49", P: "#ff8980", H: "#733828", G: "#ffbf2f",
    Y: "#fff28a", V: "#154336", U: "#4db349", Q: "#0b5263",
    X: "#3bd7bf", a: "#202e63", c: "#258ee8", d: "#64ceff"
  };

  const pad = { x: -2, y: 0, rows: [
    "............KKKKKKKKKK..............KKKKKKKKKK............",
    "...........KKKKKKKKKKKK............KKKKKKKKKKKK...........",
    "..........KKKDDDDDDDDKKK..........KKKDDDDDDDDKKK..........",
    ".........KKKDBBBBBBBDDKKKKKKKKKKKKKKDBBBBBBBDDKKK.........",
    ".........KKKBBBBBBBBBDKKKKKKKKKKKKKKBBBBBBBBBDKKK.........",
    ".........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK.........",
    ".........KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKKK........",
    "........KKKBBCCCCCCWWWWWWWWWWWWWWWWWWWWWAAAAABBBKKK.......",
    ".......KKKBBCCCCCCCCCWWWWWWWWWWWWWWWWWAAAGGGAAABBKK.......",
    ".......KKBCCCCDBBDCCCCCWWWWWWWWWWWWWAAAAYYYGGAAAAKKK......",
    "......KKKCCCCDAAAADCCCCCWWWWWWWWWWWAAAAHYYYGGHAAAAKKK.....",
    ".....KKKCCCCCDBBBBDCCCCCCWWWWWWWWWAAAAAHYYYGGHAAAAAKK.....",
    ".....KKBCCCCCDBBBBDCCCCCCWWWWWWWWWAAAAAHHGGGHHAAAAAKKK....",
    ".....KKCCCCCCDBBBBDCCCCCCCWWWWWWWAAAAAAAHHHHHAAKKKAAKK....",
    "....KKKCCDBBBBBBBBBBBBDCCCWWWWWWWAAUUUAAAHHHAAKKKKKAKKK...",
    "....KKCCDSSSSBBBBBBBBBBDCCCWWWWWAAUUUUUAAAAAAKKKKKKKAKK...",
    "....KKCCDBBBBBBBBBBBBBBDCCCWWWWWAVUUUUUVAAAAKKKKKKKKKKK...",
    "....KKCCDBBBBBBBBBBBBBBDCCCWWWWWAVUUUUUVAAAAKKKKKKKKKKK...",
    "...KKKCCDDBBBBBBBBBBBBDDCCCWWWWWAVVUUUVVAAAAKKKKKKKKKKK...",
    "...KKBCCKDDDDDBBBBDDDDDKCBBBBWBBBBVVVVVAAKKKAKKKKKKKAKK...",
    "...KKBACKKKKKDBBBBDKKKKKCBBBBWBBBBAVVVAAKKKKKAKKKKKABKKK..",
    "...KKBCCCKKKKDBBBBDKKKKCCCWWWWWWWAAAAAAKKKKKKKAKKKAAABKK..",
    "...KKBCWCCCCCDBBBBDCCCCCCWWWWWWWWWAAAAKKKKKKKKKAAAACABKK..",
    "..KKKACWCCCCCDDBBDDCCAAACWWWWWWWWAAAAAKKKKKKKKKAAAACABKK..",
    "..KKBACWWCCCCKDDDDKCAAAAAWWWWWWWAAAAAAKKKKKKKKKAAACCABKK..",
    "..KKBCCWWWCCCKKKKKKAAAAAAAWWWWWAAAAAAAAKKKKKKKAAACCCABKKK.",
    "..KKBCWWWWWWCCKKKKDAAAAAAADCCCDAAAAAAADAKKKKKAACCCCCCABKK.",
    ".KKKACWWWWWWWCCCCCDAAAAAAADAAADAAAAAAADCAKKKACCCCCCCCABKK.",
    ".KKBACWWWCCCCCCCCADDAAAAADDAAADDAAAAADDACCCCCCCCCCCCCABKK.",
    ".KKBACCCCCCCCCCCAAADDAAADDAAAAADDAAADDAAACCCCCCCCCCCCABKK.",
    ".KKBCCCCCCCCCCCAAAABDDDDDBBBBBBBDDDDDBAAAACCCCCCCCCCCABKKK",
    "KKKACCCCCCCCCCCAAABBBDDDBBBBBBBBBDDDBBBAAAACCCCCCCCCCCABKK",
    "KKBACCCCCCCCCCAAABBBKKKKKKKKKKKKKKKKKKBBAAAAACCCCCCCCCABKK",
    "KKBAACCCCCCCCAAABBBKKKKKKKKKKKKKKKKKKKKBBAAAAACCCCCCCCABKK",
    "KKBBAAACCCCCAAAABBKKK................KKKBBAAAAACCCCCAABBKK",
    "KKKBAAAAACCAAAABBKKK..................KKKBBAAAAACCAAAABKKK",
    ".KKBBAAAAAAAAABBBKK....................KKKBBAAAAAAAAABBKK.",
    ".KKKBAAAAAAAABBBKKK.....................KKBBBAAAAAAAABKKK.",
    "..KKBBAAAAAABBBKKK......................KKKBBBAAAAAABBKK..",
    "..KKKBBBBBBBBBKKK........................KKKBBBAAABBBKKK..",
    "...KKBBBBBBBBKKK..........................KKKBBBBBBBBKK...",
    "...KKKBBBBKKKKK............................KKKBBBBKKKKK...",
    "....KKKKKKKKKK..............................KKKKKKKKKK....",
    ".....KKKKKK..................................KKKKKK......."
  ] };

  const red = { x: 42, y: 12, rows: [
    "...KKK...",
    "..KRRRK..",
    ".KPPPRRK.",
    "KMPPPRRMK",
    "KMPPPRRMK",
    "KMMRRRMMK",
    ".KMMMMMK.",
    "..KMMMK..",
    "...KKK..."
  ] };

  const blue = { x: 36, y: 18, rows: [
    "...KKK...",
    "..KcccK..",
    ".KdddccK.",
    "KadddccaK",
    "KadddccaK",
    "KaacccaaK",
    ".KaaaaaK.",
    "..KaaaK..",
    "...KKK..."
  ] };

  const right = { x: 14, y: 13, rows: [
    ".KKKK.....",
    "KQQQQK....",
    "KQXXXQKK..",
    "KQXWWXQQK.",
    "KQXXXXXQQK",
    "KQXXXQQQK.",
    "KQQQQQQK..",
    "KQQQQKK...",
    ".KKKK....."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 10, y + 15, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const step = t % 24;
    const down = step >= 5 && step < 16;
    paint(pad);
    if (down) paint(right);
    paint(red, 0, down && t < 24 ? 2 : 0);
    paint(blue, 0, down && t >= 24 ? 2 : 0);
    if (down) disk(27, 12, 2, t < 24 ? "R" : "c");
    return canvas;
  };
})();
return gamepad_16bit;
},
function(){
const crop_16bit = (() => {
  // 画像の切り抜き　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#251728", B: "#59587b", S: "#8893b6", A: "#acbfe0",
    C: "#daeaff", W: "#fffefd", O: "#ca7026", G: "#ffbf2f",
    Y: "#fff28a", F: "#fff2ce", V: "#154336", N: "#237942",
    U: "#4db349", L: "#adec55", a: "#202e63", b: "#2a56ae",
    c: "#258ee8", d: "#64ceff", n: "#bcf4ff"
  };

  const photo = { x: 1, y: 3, rows: [
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "..KKKSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSKKK..",
    ".KKKSCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSKKK.",
    "KKKSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSKKK",
    "KKBAAccccccccccccccccccccccccccccccccccccccccASBKK",
    "KKBAAccccccccccccccccccccccccccccccccccccccccASBKK",
    "KKBAAccccccccccccccccccccccccccccccccccccccccASBKK",
    "KKBAAccccccccccccccccccccccccccccccccccccccccASBKK",
    "KKBAAddddddddddddddddddddddddddGGGGGdddddddddASBKK",
    "KKBAAddddddddddddddddddddddddYFFFYYYGddddddddASBKK",
    "KKBAAddddddddWWWddddddddddddYFFFFFYYYGdddddddASBKK",
    "KKBAAdddddWWWWWWWWWdddddddddFFFFFFFYYGGddddddASBKK",
    "KKBAAdddWWWWWWWWWWWddddddddYYFFFFFYYYYGddddddASBKK",
    "KKBAAddWWWWWWWWWWWWWdddddddYYYFFFYYYYYGOdddddASBKK",
    "KKBAAdWWWWWWWWWWWWWWWWdddddYYYYYYYYYYYGOdddddASBKK",
    "KKBAAddWWWWWWWWWWWWWWWWWdddOYYYYYYYYYGGOdddddASBKK",
    "KKBAAdddWWWddWWWWWWWWWddddddYYYYYYYYYGOddddddASBKK",
    "KKBAAddddddddddddVddddddddddOYYYYYYYGOOddddddASBKK",
    "KKBAAnnnnnnnnnnnVCVnnnnnnnnnnOOGGGGGOOnnnnnnnASBKK",
    "KKBAAnnnnnnnnnnVCCCVnnnnnnnnnnOOOOOOOnnnnnnnnASBKK",
    "KKBAAnnnnnnnnnVCCCCCVnnnnnnnnnnnOOOnnnnnnnnnnASBKK",
    "KKBAAnnnnnnnnVCCCCCCCVnnnnnnnnnnnnnnnnVnnnnnnASBKK",
    "KKBAAnnnnnnnVCCCCCCCCVVnnnnnnnnnnnnnnVVVnnnnnASBKK",
    "KKBAAnnnnnnVCCCCCCCCCCVVnnnnnnnnnnnnnVVVVnnnnASBKK",
    "KKBAAnnnnnnCCCNCCCNNCCCVVnnnnnnnnnnnVVVVVVnnnASBKK",
    "KKBAAnnnnnVNNNNNCCNNNNCCVnnnnnnnnnnNNNVVVVVnnASBKK",
    "KKBAAnnnnVNNNNNNCNNNNNNVVVnnnnnnnNNNNNNNVVVVnASBKK",
    "KKBAAnnnVNNNNNNNNNNNNNNVVVVnnnnNNNNNNNNNNNNVVASBKK",
    "KKBAAnnVNNNNNNNNNNNNNNNNVVVVNNNNNNNNNNNNNNNNUASBKK",
    "KKBAAnVNNNNNNNNNNNNNNNNNVVNNNNNNNNNNNNNNNNUUUASBKK",
    "KKBAAVNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNUUUUUASBKK",
    "KKBAANNNNNNNNNNNNNUUUUUNNNNNNNNNNNNNNNUUUUUUUASBKK",
    "KKBAANNNNNNNNNUUUUUUUUUUUUUUUUUNNNNNUULLLLLLLASBKK",
    "KKBAANNNNNNUUUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLASBKK",
    "KKBAANNUUUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLASBKK",
    "KKBAAUUUUUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLASBKK",
    "KKBAAUUUUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLASBKK",
    "KKBAAUUUUUUUUULLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLASBKK",
    "KKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKK",
    "KKKBSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBKKK",
    ".KKKBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBKKK.",
    "..KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...."
  ] };

  const bracket = { x: -1, y: -1, rows: [
    "...KKKKKKKKKKKK.",
    "..KaaaaaaaaaaaaK",
    ".KabbbbbbbbbbbaK",
    "KabnnnncccccccaK",
    "KabnnnncccccccaK",
    "KabccbbbbbbbbbaK",
    "KabccbaaaaaaaaaK",
    "KabccbaKKKKKKKK.",
    "KabccbaK........",
    "KabccbaK........",
    "KabccbaK........",
    "KabccbaK........",
    "KabccbaK........",
    "KabccbaK........",
    "KaaaaaaK........",
    ".KKKKKK........."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 8, y + 8, 1, 1);
  }

  function tilt(part, cx, cy, angle, dx = 0, dy = 0) {
    const c = Math.cos(angle), s = Math.sin(angle);
    const w = part.rows[0].length, h = part.rows.length;
    const mx = part.x + (w - 1) / 2 - cx, my = part.y + (h - 1) / 2 - cy;
    const x0 = Math.round(c * mx - s * my), y0 = Math.round(s * mx + c * my);
    const rx = Math.ceil((Math.abs(w * c) + Math.abs(h * s)) / 2);
    const ry = Math.ceil((Math.abs(w * s) + Math.abs(h * c)) / 2);
    for (let y = y0 - ry; y <= y0 + ry; y++) {
      for (let x = x0 - rx; x <= x0 + rx; x++) {
        const i = Math.round(c * x + s * y + cx - part.x);
        const j = Math.round(c * y - s * x + cy - part.y);
        if (i >= 0 && i < w && j >= 0 && j < h) dot(cx + x + dx, cy + y + dy, part.rows[j][i]);
      }
    }
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const k = t;
    const u = Math.min(1, Math.max(0, (k - 6) / 18), Math.max(0, (57 - k) / 10));
    const x = Math.round(8 * u), y = Math.round(9 * u);
    const cut = Math.min(1, Math.max(0, (k - 24) / 7), Math.max(0, (54 - k) / 8));
    photo.rows.forEach((row, j) => {
      const v = photo.y + j;
      for (let i = 0; i < row.length; i++) {
        const h = photo.x + i;
        if (h < 9 * cut || h > 51 - 9 * cut || v < 10 * cut || v > 51 - 10 * cut) continue;
        const edge = cut === 1 && (h === 9 || h === 42 || v === 10 || v === 41);
        dot(h, v, edge ? "a" : row[i]);
      }
    });
    for (let i = 0; i < 4; i++) {
      tilt(bracket, 26, 26, i * Math.PI / 2, [x, -x, -x, x][i], [y, y, -y, -y][i]);
    }
    return canvas;
  };
})();
return crop_16bit;
}
]);
