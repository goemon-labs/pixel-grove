window.pixelBatch("1631-16bit",[
function(){
const policebox_16bit = (() => {
  // 交番　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#1b1933", D: "#302d4f", B: "#485184", S: "#778fbf",
    A: "#abc7ea", C: "#daefff", W: "#ffffff", M: "#7a1536",
    R: "#f33743", P: "#ff7f7d", H: "#773520", J: "#af5126",
    O: "#e67926", T: "#f6a454", G: "#ffbf24", Y: "#fff18b",
    I: "#ffe1a0", F: "#fff4d0", Q: "#104a64", a: "#15295e",
    b: "#1552af", c: "#148cef", d: "#4dcfff", n: "#a6f2ff",
    s: "#ff9462"
  };

  const station = { x: -26, y: -19, rows: [
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "....KKKccccccccccccccccccccccccccccccccccccccaKKK....",
    "...KKKbccccccccccccccccccccccccccccccccccccccbaKK....",
    "...KKDbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK...",
    "..KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK..",
    "..KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaaKK..",
    ".KKKbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaKKK.",
    ".KKaaSSSSAAAAAASSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSaaaKK.",
    "KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaKKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKDaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.",
    ".KKKKDAAAAAAAAAAAAAAAAAAAAAADDDDDDDDDDDDDDDAAAADKKKK.",
    "..KKKDCWWDBBBBBBBBBBBBDWWWWDKKKKKKKKKKKKKKKDCCBDKKK..",
    "...KKDCWDBSSSSSABSSSSBBDWWWDKKKKKKKKKKKKKKKDCCBDKK...",
    "...KKDCWDSdddndABcccccBDWWWDKKKKKKKKKKKKKKKDCCBDKK...",
    "...KKDCWDSddnddABcccccBDWWWDKKKKKKKKKKKKKKKDCCBDKK...",
    "...KKDCWDSddndnABcccccBDWWWDKKKKKKKKKKKKKKKDCCBDKK...",
    "...KKDCWDSdndcnABcccccBDWWWDKOOOOOKIIIIKKKKDCCBDKK...",
    "...KKDCWDSnddncABcccccBDWWWDKFFFFOKIIIIKKKKDCCBDKK...",
    "...KKDCWDSddnccABcccccBDWWWDKFFFFOKIIIIKKKKDCCBDKK...",
    "...KKDCWDSdncccABcccccBDWWWDKFFFFOKIIIIKKKKDCCBDKK...",
    "...KKDCWDScccccABcccccBDWWWDKOOOOOTTTTTKKKKDCCBDKK...",
    "...KKDCWDBBBBBBBBBBBBBBDWWWDKOOOOOJJJJJKKKKDCCBDKK...",
    "...KKDCDAAAAAAAAAAAAAAAADWWDKOOOOOJJJJJKKKKDCCBDKK...",
    "...KKDCDDBBBBBBBBBBBBBBDDWWDKHHHHHHHJJJBBBKDCCBDKK...",
    "...KKDCDDDDDDDDDDDDDDDDDDDDDKBBBBBBBBBBBBBKDDDDDKK...",
    "...KKDCDDDDDDDDDDDDDDDDDDDDDKBBBBBBBBBBBBBKDDDDDKK...",
    "...KKDCWWWWWWWWWWWWWWWWWWWWDKBBBBBBBBBBBBBKDCCBDKK...",
    "...KKDCCCCCCCCCCCCCCCCCCCCCDKBBBBBBBBBBBBBKDCCBDKK...",
    "...KKDCCCCCCCCCCCCCCCCCCCCCDKBBBBBBBBBBBBBKDCCBDKK...",
    "...KKDBBBBBBBBBBBBBBBBBBBBBDKBBBBBBBBBBBBBKDBBBDKK...",
    "...KKDSSSSSSSSSSSSSSSSSSSSSDKBBBBBBBBBBBBBKDSBBDKK...",
    "...KKDSSSSSSSSSSSSSSSSSSSSSDBBBBBBBBBBBBBBBDSBBDKK...",
    "...KKDSSSSSSSSSSSSSSSSSSSSDAAAAAAAAAAAAAAAAADBBDKK...",
    "...KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK...",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK....."
  ] };

  const badge = { x: -8, y: -23, rows: [
    ".......KKK.......",
    ".....KKHHHKK.....",
    "....KHHHGHHHK....",
    "....KHHHYHHHK....",
    "....KHHGYGHHHK...",
    "...KGGGGYGGOHK...",
    ".KKKGYGYYYGOOKKK.",
    "KGGGGGGYYYGGGGGGK",
    "KHGYYYWWWWYYYYYHK",
    "KHHGYYWWWWYYYYHHK",
    "KHHJGGYYYYYYGJHHK",
    "KHHHGGYYYYYGJHHHK",
    ".KHHJGYYYYYYJHKK.",
    "..KHHYYYGYYYHK...",
    "...KGYGGJGGYGK...",
    "...KGGGHKHGGGK...",
    "...KGHKKKHHHGK...",
    "....KK...KKKK...."
  ] };

  const panel = { x: 3, y: -4, rows: [
    ".BSSSSB.",
    "BbbbbbSB",
    "BdddddSB",
    "BddddcSB",
    "BddddnSB",
    "BdddncSB",
    "BCdcncSB",
    "BCdnccSB",
    "BCncccSB",
    "BCccccSB",
    "BCccccSB",
    "BcccccSB",
    "BbbbbbSB",
    "BDDDDDSB",
    "BbbbbbSB",
    "BQQQQQSB",
    "BQQQQQSB",
    "BQQQQQSB",
    "BQQQQQBB",
    ".BBBBBB."
  ] };

  const lamp = { x: -20, y: -13, rows: [
    "...RRR...",
    "..PPPRR..",
    ".MFFPRRM.",
    "DMPPPRRMD",
    "DMMRRRMMD",
    "DDMMMMMDD",
    ".DDMMMDD.",
    "..DDDDD..",
    "...DDD..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 60;
    const opening = Math.round(6 * pulse(t, 10, 20, 33, 45));
    paint(station);
    paint(panel, opening);
    paint(panel, 7);
    paint(badge);
    paint(lamp);
    if (t % 30 >= 14 && t % 30 < 25) {
      disk(-16, -10, 3, "R");
      disk(-16, -10, 2, "s");
      shine(-17, -11, 1, "Y");
    }
    return canvas;
  };
})();
return policebox_16bit;
},
function(){
const firestation_16bit = (() => {
  // 消防署　12fps・62コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffc523",
    Y: "#ffed76", I: "#ffe1ab", Q: "#104967", d: "#55cdff"
  };

  const headquarters = { x: -26, y: -25, rows: [
    "..KKKKKKKKKKKKKKKK...................................",
    ".KKKKKKKKKKKKKKKKKK..................................",
    "KKKMEEEEEEEEEEEEMKKK.................................",
    "KKMPPPPPPPPPPPPPPMKK.................................",
    "KKMRRRRRRRRRRRRREMKK.................................",
    "KKMERRRRRRRRRRREEMKK.................................",
    "KKMMEEEEEEEEEEEEMMKK.................................",
    "KKKMMMMMMMMMMMMMMKKK.................................",
    ".KKDMMMMMMMMMMMMDKK..................................",
    ".KKDWWWCCCCCCCCBDKK..................................",
    ".KKDWWDDDDDDDDCBDKK..................................",
    ".KKDWWDdWdddDDCBDKK..................................",
    ".KKDWWDWddddDDCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKDWWDdddddDDCBDKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    ".KKDWWDdddddDDMEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMKKK",
    ".KKDWWDDDDDDDDPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPPMKK",
    ".KKDWWQQQQQQQQERRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRRREEMKK",
    ".KKDAAAAAAAAAAAEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEMMKK",
    ".KKDWWDDDDDDDDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMKKK",
    ".KKDWWDdWdddDDCDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDKK.",
    ".KKDWWDWddddDDCDMMMMDPPPPRRDMMMMMMMMDPPPPRRDMMMMMDKK.",
    ".KKDWWDdddddDDCDCCCCDRRRRRRDCCCCCCCCDRRRRRRDCCCCBDKK.",
    ".KKDWWDdddddDDCDCWWWDRRRRRRDWWWWWWWWDRRRRRRDWWCCBDKK.",
    ".KKDWWDDDDDDDDCDCBBBDDDDDDDDBBBBBBBBDDDDDDDDBBBBBDKK.",
    ".KKDWWQQQQQQQQCDCBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKDBBBBBBBBBBBDCDDDDDDDDDDDDDDBBDDDDDDDDDDDDDDBBDKK.",
    ".KKDWWWCCCCCCCCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWWWCCCCCCCCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDDDDDDDDDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRIIRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRIIRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDWDRRRRRMMDCDCDKKKKKKKKKKKKDWWDKKKKKKKKKKKKDCBDKK.",
    ".KKDMDRRRRRMMDMDCDKBBBBBBBBBBKDWWDKBBBBBBBBBBKDCBDKK.",
    ".KKDMDRRRRRMMDMDCDKBBBBBBBBBBKDWWDKBBBBBBBBBBKDCBDKK.",
    ".KKDMDRRRRRMMDMDCDKBBBBBBBBBBKDCCDKBBBBBBBBBBKDCBDKK.",
    ".KKDMDRRRRRMMDMDCDKBBBBBBBBBBKDCCDKBBBBBBBBBBKDCBDKK.",
    ".KKMMMMMMMMMMMMMBDAAAAAAAAAAAADBBDAAAAAAAAAAAADBBDKK.",
    ".KKMMMMMMMMMMMMMBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    "...KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..."
  ] };

  const shutter = { x: -8, y: 1, rows: [
    "ERRRRRRRRREM",
    "EPPPPPRRRREM",
    "EEEEEEEEEEEM",
    "ERRRRRRRRREM",
    "DDDDDDDDDDDD",
    "DdWWdDDdWdDD",
    "DddddDDdddDD",
    "DDDDDDDDDDDD",
    "EEEEEEEEEEEM",
    "ERRRRRRRRREM",
    "EPPPPPRRRREM",
    "EEEEEEEEEEEM",
    "ERRRRRRRRREM",
    "ERRRRRRRRREM",
    "SAAAAAAASSSS",
    "MMMMMMMMMMMM"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 35, 1, 1);
  }

  function paint(part, dx = 0, dy = 0) {
    part.rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) dot(part.x + i + dx, part.y + j + dy, row[i]);
    });
  }

  function span(x, y, width, color) {
    for (let i = 0; i < width; i++) dot(x + i, y, color);
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 62;
    const rise = Math.round(13 * pulse(t, 9, 24, 34, 51));
    paint(headquarters);
    paint(shutter);
    shutter.rows.forEach((row, j) => {
      if (j < rise) return;
      for (let i = 0; i < row.length; i++) dot(i + 8, 1 + j - rise, row[i]);
    });
    if (t > 2 && t < 51) {
      const x = t % 12 < 6 ? -5 : 11;
      span(x, -5, 6, "G");
      span(x + 1, -4, 4, "Y");
    }
    return canvas;
  };
})();
return firestation_16bit;
},
function(){
const dam_16bit = (() => {
  // ダム　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", Q: "#104967",
    a: "#1b2b61", b: "#1a54b2", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };

  const wall = { x: -26, y: -22, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKKK",
    "KKDWWWWWWWWWBBBBWWWWAAAABBBBAAAAAAAABBBBAAAAAAAAAADKK",
    "KKDSSSSSSSSSBBBBSSSSSSSSBBBBSSSSSSSSBBBBSSSSSSSSSBDKK",
    "KKDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDKK",
    "KKDBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCSSSSSSBBDKK",
    "KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKDBBBSSAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASSBBBDKK.",
    ".KKDBBBSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSBBBDKK.",
    ".KKDDBBSSAAKKKKKKKAAAAAKKKKKKKAAAAAKKKKKKKAASSBBDDKK.",
    ".KKDDBBSSAKKKKKKKKKAAAKKKKKKKKKAAAKKKKKKKKKASSBBDDKK.",
    ".KKKDBBSSKKQQQQQQQKKAKKQQQQQQQKKAKKQQQQQQQKKSSBBDDKK.",
    "..KKDDBSSKQQQQQQQQQKSKQQQQQQQQQKSKQQQQQQQQQKSSBDDKKK.",
    "..KKDDBSSKQQQQQQQQQKSKQQQQQQQQQKSKQQQQQQQQQKSSBDDKK..",
    "..KKDDBSSKbbbbbbbbbKSKbbbbbbbbbKSKbbbbbbbbbKSSBDDKK..",
    "..KKDDBBBKbbbbbbbbbKBKbbbbbbbbbKBKbbbbbbbbbKBBDDDKK..",
    "..KKDDDBBKcddddddccKBKcddddddccKBKcddddddccKBBDDDKK..",
    "..KKKDDBBKcccccccccKBKcccccccccKBKcccccccccKBBDDKKK..",
    "...KKDDBBKcccccccccKBKcccccccccKBKcccccccccKBBDDKK...",
    "...KKDDBBKcccccccccKBKcccccccccKBKcccccccccKBDDDKK...",
    "...KKDDDBKcccccccccKBKcccccccccKBKcccccccccKBDDDKK...",
    "...KKKDDBKcccccccccKBKcccccccccKBKcccccccccKBDDDKK...",
    "....KKDDBKcccccccccKBKcccccccccKBKcccccccccKDDDKKK...",
    "....KKDDBKbbbbbbbbbKBKbbbbbbbbbKBKbbbbbbbbbKDDDKK....",
    "....KKDDBKbbbbbbbbbKBKbbbbbbbbbKBKbbbbbbbbbKDDDKK....",
    "....KKDDDBbbbbbbbbbBBBbbbbbbbbbBBBbbbbbbbbbBDDDKK....",
    "....KKKDDBBQQQQQQQBBBBBQQQQQQQBBBBBQQQQQQQBBDDKKK....",
    ".....KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK.....",
    ".....KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDKK.....",
    ".....KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDDBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBDDDKK.....",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".....KKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKK.....",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.....",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK......"
  ] };

  const piers = { x: -24, y: -14, rows: [
    "....KKKKK.......KKKKK.......KKKKK.......KKKKK....",
    "...KAAAABK.....KAAAABK.....KAAAABK.....KAAAABK...",
    "..KBAAAABBK...KBAAAABBK...KBAAAABBK...KBAAAABBK..",
    "..KBBBBBBBK...KBBBBBBBK...KBBBBBBBK...KBBBBBBBK..",
    "...KBBBBBK.....KBBBBBK.....KBBBBBK.....KBBBBBK...",
    "....KCCSDK......KCCSDK......KCCSDK......KCCSDK...",
    "...KDCCSDK.....KDCCSDK......KCCSDK......KCCSDK...",
    "...KCCCSDK.....KCCCSDK......KCCSSDK.....KCCSSDK..",
    "...KCCSSDK.....KCCSSDK......KCCSSDK.....KCCSSDK..",
    "...KCCSSDK.....KCCSSDK......KCCSSDK.....KCCSSDK..",
    "...KCCSSDK.....KCCSSDK......KCCSSDK.....KCCSSDK..",
    "...KCCSSDK.....KCCSSDK......KCCSSDK.....KCCSSDK..",
    "...KCCSSDK.....KCCSSDK......KCCSSDK.....KCCSSDK..",
    "..KDCCSSDK....KDCCSSDK......KCCSSDK.....KCCSSDK..",
    "..KDCCSSDK....KDCCSSDK......KCCSSDK.....KCCSSDK..",
    "..KCCCSSDK....KCCCSSDK......KCCCSSK.....KCCCSSK..",
    "..KCCSSDK.....KCCSSDK.......KDCCSSDK....KDCCSSDK.",
    "..KCCSSDK.....KCCSSDK.......KDCCSSDK....KDCCSSDK.",
    "..KCCSSDK.....KCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KDCCSSDK....KDCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KDCCSSDK....KDCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KDCCSSDK....KDCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KDCCSSDK....KDCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KCCCSSDK....KCCCSSDK.......KDCCSSDK....KDCCSSDK.",
    ".KCCSSSDK....KCCSSSDK.......KDCCSSSK....KDCCSSSK.",
    ".KCCSSSDK....KCCSSSDK.......KDCCSSSDK...KDCCSSSDK",
    "KDCCSSSDK...KDCCSSSDK.......KDCCSSSDK...KDCCSSSDK",
    "KDCCSSSDK...KDCCSSSDK.......KDCCSSSDK...KDCCSSSDK",
    "KDSSSSSDK...KDSSSSSDK.......KDSSSSSDK...KDSSSSSDK",
    "KDDDDDDDK...KDDDDDDDK.......KDDDDDDDK...KDDDDDDDK",
    ".KKKKKKK.....KKKKKKK.........KKKKKKK.....KKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 32, 1, 1);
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
    const t = frame % 60;
    paint(wall);
    for (const x of [-12, 0, 12]) {
      const phase = t * Math.PI / 30 - Math.abs(x) * .22;
      const depth = 17 + Math.round(1.5 * Math.sin(phase));
      for (let j = 0; j < depth + 5; j++) {
        const y = j - 4;
        const w = 3 + Math.floor(j * .19);
        const cx = x + Math.round(j * j * x / 1700);
        span(cx - w, y, 2 * w + 1, "c");
        span(cx - w, y, w + 2, "d");
        if ((j - t * 2 + 120) % 12 < 7) span(cx - w + 1, y, 2, "n");
        if ((j + 185 - t * 3) % 15 < 4) span(cx + 1, y, 1, "W");
      }
    }
    paint(piers);
    for (let pass = 0; pass < 2; pass++) {
      for (const x of [-15, 0, 15]) {
        const y = 16 + Math.round(1.5 * Math.sin(t * Math.PI / 30 - Math.abs(x) * .18));
        for (let i = -1; i <= 1; i++) {
          const dy = i === 0 ? -2 : Math.round(Math.sin(t * Math.PI / 6 + i));
          if (pass === 0) {
            disk(x + i * 5, y + dy, 5, "a");
            continue;
          }
          disk(x + i * 5, y + dy, 4, "c");
          disk(x + i * 5, y + dy - 1, 4, "d");
          disk(x + i * 5 - 1, y + dy - 2, 3, "n");
          span(x + i * 5 - 2, y + dy - 4, 4, "W");
        }
      }
    }
    return canvas;
  };
})();
return dam_16bit;
},
function(){
const museum_16bit = (() => {
  // 博物館　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#281524", D: "#4c2935", W: "#fffefa", H: "#7e3823",
    J: "#ab4e27", O: "#cd702f", G: "#ffbf55", Y: "#fff393",
    I: "#ffd588", F: "#fff1c0", a: "#1b2b61", b: "#1a54b2",
    c: "#198be8", d: "#55cdff", n: "#bdffff", y: "#b87848",
    w: "#dfa363"
  };

  const hall = { x: -23, y: -8, rows: [
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "KKKDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDKKK",
    "KKDJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJJDKK",
    "KKDJJHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDDDDDDDDDDDDDDDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDDDDDDDDDDDDDDDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDDDDDDDDDDDDDDDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGGGGGGGGGGGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYYYYYYYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYYYYYYYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYFFFFFYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYFFFFFYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYFFFFFYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJHHHHHHHHHHDDGGYYFFFFFYYGGDDHHHHHHHHHHJJDKK",
    "KKDJJJJJJJJJJJJDDGGYYFFFFFYYGGDDJJJJJJJJJJJJDKK",
    "KKDJJJJJJJJJJJJDDGGYYFFFFFYYGGDDJJJJJJJJJJJJDKK",
    "KKDJJJJJJJJJJJJDDGGYYFFFFFYYGGDDJJJJJJJJJJJJDKK",
    "KKDJJJJJJJJJJJJDDGGYYFFFFFYYGGDDJJJJJJJJJJJJDKK",
    "KKDJJJJJJJJJJJJDDGGYYFFFFFYYGGDDJJJJJJJJJJJJDKK",
    "KKDJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJDKK",
    "KKDJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJDKK",
    "KKDJJOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOJJDKK",
    "KKDyyOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOyHDKK",
    "KKDHyOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHDKK",
    "KKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const front = { x: -26, y: -25, rows: [
    ".........................KKK.........................",
    ".......................KKKKKKK.......................",
    ".....................KKKKKHKKKKK.....................",
    "....................KKKKHFYHHKKKK....................",
    "..................KKKKHFFGGYYHHKKKK..................",
    "................KKKKKFFGGHHHGYYHKKKKK................",
    "..............KKKKKHFGGHHIIIHHGYYHKKKKK..............",
    ".............KKKKHFFGGHIYJJJJIHGGYGHKKKK.............",
    "...........KKKKHFFGGGHIYJIIIJJIHGGYYGHKKKK...........",
    ".........KKKKKFFGGGGOHJYIJJIIJJHOGGGYYHKKKKK.........",
    "........KKKKHFGGGGGOHIYIJJIIIIJIHOGGGGYGHKKKK........",
    "......KKKKHFFGGGGOOOHIJIJIIIJIJIHOOOGGGYYGHKKKK......",
    "....KKKKKFFGGGGOOOOOHIJIJJIJJIJIHOOOOOGGGYYGKKKKK....",
    "..KKKKKGFGGGGOOOOOOOOHJJIJJJIIIHOOOOOOOOGGGYYGKKKKK..",
    ".KKKKGGGGGGGOOOOOOOOOHIJJJJIIIIHOOOOOOOOOGGGGYGGKKKK.",
    "KKKHGGIIIIIIIIIIIIIIIIHJJJJIIIHIIIIIIIIIIIIIIIIGGHKKK",
    "KKHHHHHHHHHHHHHHHHHHHHHHHIIIHHHHHHHHHHHHHHHHHHHHHHHKK",
    "KKKDFFFFFFFFFFFFFFFFIIIIIHHHIIIIIIIIIIIIIIIIIIIIIDKKK",
    ".KKDHOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOHHDKK.",
    ".KKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "..KKKHFFFFFHKHFFFFFHKKKKKKKKKKKKKHFFFFFHKHFFFFFHKKK..",
    "...KKHHyyyHHKHHyyyHHKKKKKKKKKKKKKHHyyyHHKHHyyyHHKK...",
    "...KKKHHHHHKKKHHHHHKKK.........KKKHHHHHKKKHHHHHKKK...",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "....KKwFFIHKKKwFFIHKK...........KKwFFIHKKKwFFIHKK....",
    "...KKKHyyyHKKKHyyyHKKK.........KKKHyyyHKKKHyyyHKKK...",
    "...KKHFFFFFHKHFFFFFHKKKKKKKKKKKKKHFFFFFHKHFFFFFHKK...",
    "..KKKHHyyyHHKHHyyyHHKKKKKKKKKKKKKHHyyyHHKHHyyyHHKKK..",
    ".KKKDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDKKK.",
    ".KKDFFFFFFFFFFFFFFFFIIIIIIIIIIIIIIIIIIIIIIIIIIIIIDKK.",
    ".KKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKK.",
    ".KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK.",
    "KKKDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDKKK",
    "KKDFFFFFFFFFFFFFFFFFwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwDKK",
    "KKDDHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHDDKK",
    "KKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKK",
    ".KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.."
  ] };

  const left = { x: -6, y: 0, rows: [
    ".DaaD.",
    "DccccD",
    "DnndaD",
    "DnndaD",
    "DnndaD",
    "DdddaD",
    "DdddaD",
    "DdddaD",
    "DddGGD",
    "DbbGGD",
    "DbbGGD",
    "DbbbaD",
    "DbbbaD",
    "DDaaDD",
    ".DDDD."
  ] };

  const right = { x: 0, y: 0, rows: [
    ".DaaaD.",
    "DcccccD",
    "DbdddaD",
    "DbdddaD",
    "DbnndaD",
    "DbnndaD",
    "DbnndaD",
    "DbdddaD",
    "DGGddaD",
    "DGGbbaD",
    "DGGbbaD",
    "DbbbbaD",
    "DabbbaD",
    "DDaaaDD",
    ".DDDDD."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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
    const t = frame % 60;
    const open = pulse(t, 5, 20, 30, 46);
    paint(hall);
    stretch(left, -6, 0, 1 - .83 * open, 1);
    stretch(right, 7, 0, 1 - .83 * open, 1);
    paint(front);
    if (t > 12 && t < 25) shine(-4, -17, Math.round(2 * pulse(t, 12, 17, 19, 25)));
    return canvas;
  };
})();
return museum_16bit;
},
function(){
const radiotower_16bit = (() => {
  // 電波塔　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", Y: "#ffed76",
    Q: "#104967", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };

  const tower = { x: -23, y: -28, rows: [
    ".......................K.......................",
    "......................KKK......................",
    ".....................KKMKK.....................",
    "....................KKPPMKK....................",
    "...................KKMPPMMKK...................",
    "....................KKMMMKK....................",
    "....................KKCMCKK....................",
    "....................KKCCCKK....................",
    "...................KKKRRRKKK...................",
    "..................KKKKRRRKKKK..................",
    ".................KKDBBRRRBBDKK.................",
    "................KKMEEEEEEEEEMKK................",
    "...............KKMPnnnQQnnnPPMKK...............",
    "...............KKMMnnnQQnnnEMMKK...............",
    "................KKMMMMMMMMMMMKK................",
    ".................KKMRRRRRRMMKK.................",
    ".................KKMWWWWWWWMKK.................",
    ".................KKMWWWWWWWMKK.................",
    "..............KKKKKMWWWWWWWMKKKKK..............",
    ".............KKKKKKMRRRRRRMMKKKKKK.............",
    "............KKMEEEEEEEEEEEEEEEEEMKK............",
    "...........KKMacnnnDdddDcccDcccaaMKK...........",
    "...........KKMacnnnDdddDcccDcccaaMKK...........",
    "...........KKMaaaaaaaaaaaaaaaaaaaMKK...........",
    "...........KKMMEEEEEEEEEEEEEEEEEMMKK...........",
    "............KKMMMMMMMMMMMMMMMMMMMKK............",
    ".............KKMRREMKKKKKKKMPRRMKK.............",
    ".............KKMRRMEEKKKKKPPMRRMKK.............",
    "............KKMMRRMKKEEKPPKKMRRRMKK............",
    "............KKMRRRMKKKPKEKKKMRRRMKK............",
    "............KKMRRRMKPPKKKEEKMRRRMKK............",
    "............KKMRPRPPKKKKKKKEERPRMKK............",
    "...........KKMMRWWWWWWWWWWWWWWWRRMKK...........",
    "...........KKMRPRRRRRRRRRRRRRRRERMKK...........",
    "...........KKMMRRRRRRRRRRRRRRRRMMMKK...........",
    "..........KKMREERMKKKKKKKKKKKMRPPRMKK..........",
    "..........KKMRPREEEKKK...KKKPPPRPRMKKK.........",
    ".........KKMRPRRMKKEEEKKKPPPKKMRRPRMKKK........",
    "........KKAAACCAMKDKKKPPPKKKDKMRACCAAAKK.......",
    "........KKACCCCAKKKPPPKKKEEEKKKMACCCCAKK.......",
    "........KKMCCCRMPPPKKK...KKKEEEMRRCCCKK........",
    ".......KKMRPRPPPKKKKKKKKKKKKKKKEEERPRMKK.......",
    ".......KKMRPPRRRRRRRRRRRRRRRRRRRRRRERMKK.......",
    "......KKMRPMMMMMMMMMMMMMMMMMMMMMMMMMPRMKK......",
    "......KKMRPRMMKKKKKKKKKKKKKKKKKKKMMRPRMKK......",
    ".....KKMRPRRMMKKKKKKKKKKKKKKKKKKKMMRRPRMKK.....",
    "....KKMRRPRMMKK.................KKMMRPRRMKK....",
    "...KKKMRPRRMMKK.................KKMMRRPRMKKK...",
    "..KKKMRRPRMMKK...................KKMMRPRRMKKK..",
    ".KKDDDDDDDMMKK...................KKMMDDDDDDDKK.",
    "KKDSSSSSSDDKK.....................KKDSSSSSSDDKK",
    "KKDSSSSSSDDKK.....................KKDSSSSSSDDKK",
    ".KKDDDDDDDKK.......................KKDDDDDDDKK.",
    "..KKKKKKKKK.........................KKKKKKKKK..",
    "...KKKKKKK...........................KKKKKKK..."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 35, 1, 1);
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

  function disk(x, y, radius, color) {
    for (let j = -radius; j <= radius; j++) {
      const span = Math.floor(Math.sqrt(radius * radius + radius / 2 - j * j));
      for (let i = -span; i <= span; i++) dot(x + i, y + j, color);
    }
  }

  function pulse(t, start, peak, release, end) {
    return Math.max(0, Math.min(1, (t - start) / (peak - start), (end - t) / (end - release)));
  }

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 56;
    paint(tower);
    for (const [y, x, time] of [[6, 9, 1], [-7, 9, 8], [-16, 5, 15], [-24, 0, 21]]) {
      const intensity = pulse(t, time, time + 4, time + 7, time + 14);
      for (const s of x ? [-1, 1] : [1]) {
        const cx = x * s;
        disk(cx, y, x ? 1 : 2, intensity > .4 ? "R" : "M");
        if (intensity > .1) shine(cx, y, Math.round((x ? 1 : 3) * intensity), intensity > .7 ? "Y" : "P");
      }
    }
    return canvas;
  };
})();
return radiotower_16bit;
},
function(){
const towtruck_16bit = (() => {
  // レッカー車　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", H: "#883b20", J: "#ad531d", O: "#d97a12",
    T: "#f79f2a", G: "#ffc523", Y: "#ffed76", I: "#ffe1ab",
    Q: "#104967", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };

  const truck = { x: -24, y: -19, rows: [
    "..............................KKKKKK...............",
    ".............................KKKKKKKK..............",
    "............................KKKEEEEKKK.............",
    "...........................KKKGGGGEEKKK............",
    "..........................KKKMGGGGEEMKKK...........",
    ".........................KKKKKMEEEEMKKKKK..........",
    "........................KKKJJJJMMMMJJJJKKK.........",
    ".......................KKKJOGGGGGGGGGGOJKK.........",
    "......................KKKJOGGGGGGGGGGGGOKKK........",
    "......................KKJOGaaaaaaaaQQaaOJKK........",
    "......................KKJOGaadddnndQCcaaOKKK.......",
    ".....................KKKJOGaaddnnndQCccaOJKK.......",
    ".....................KKBBBGaadnnndcQCccaaOKKK......",
    ".....................KKBSBGaannnddcQCcccaOJKK......",
    ".....................KKBSBGaannddccQCcccaaOKKKK....",
    ".....................KKBSBGaadddcccQQccccaOJKKKKK..",
    "................KKKKKKKBSBGaaddccccQQccccaaOJJKKKK.",
    "...............KKKKKKKKBSBGaaaaaaaaQQaaaaaaGGOJJKK.",
    "......KKKKKKKKKKKDDDDDDBSBGGGGGGGGGGGGGGGGGGGGOJKK.",
    ".....KKKKKKKKKKKKDDDDDDBSBGGHHHHGGGGGGGGGGGGGGOJKK.",
    "....KKKDBBBBBBBBBDDDDDDBSBGTTTTTTTTGGGGGGGGGGGOJKK.",
    "...KKKDOWWWOOOOOODDDDDDBSBGTTTTTTTTGGGGGGGGGWWYYKK.",
    "..KKKKDOOOOOOOOOOOOOOOOBBBGYYYYYYYYYYGGGGGGGWWYYKK.",
    ".KKKDDDDBBBBBBBBBBBBBBBBBBGGGGGGGGGGOOOOOOOOYYYYKK.",
    "KKKEEEDDDDDDDDDDDDDDDDDDJOOOOOOOOOOODDDDDOOOOOOJKK.",
    "KKDEEESBBBBBDBDSSSSSSSSSJOOOOOOOOOBBBBBDBDOOOOOJKK.",
    "KKDEEEBBBBDDDDDDSSSSSSSSJJJJJJJJJBBBBDDDDDDJJDBDKKK",
    "KKDDSSBBDDAAADDDDSSSSSSSSSSSSSSSSBBDDAAADDDDDAAADKK",
    "KKDDDBBBDCCCAADDDBBBBBBBBBBBBBBBBBBDCCCAADDDDDBDDKK",
    "KKDDDBBDBCCDAABDDKBBBBBBBBBBBBBBBBDBCCDAABDDKDDDKKK",
    "KKKDDBDDBCDDDABDDKDDDDDDDDDDDDDDBDDBCDDDABDDKDDKKK.",
    ".KKKDKDDBBADABBDDKDDDDDDDDDDDDDDKDDBBADABBDDKDKKK..",
    "..KKKKBDDBBBBBDDKKKKKKKKKKKKKKKKKBDDBBBBBDDKKKKK...",
    "...KKKKDDDBBBDDDKKKKKKKKKKKKKKKKKKDDDBBBDDDKKKK....",
    "....KKKKDDDDDDDKKKK............KKKKDDDDDDDKKKK.....",
    ".....KKKKKDDDKKKKK..............KKKKKDDDKKKKK......",
    "......KKKKKKKKKKK................KKKKKKKKKKK.......",
    ".......KKKKKKKKK..................KKKKKKKKK........",
    ".........KKKKK......................KKKKK.........."
  ] };

  const arm = { x: -24, y: -15, rows: [
    "...KKK.................",
    "..KSSSKK...............",
    ".KAAASSHKK.............",
    "KDAAASSDGHKK...........",
    "KDAAASSDIIGHKK.........",
    "KDDSSSDDGGIIGHKK.......",
    ".KDDDDDOOOGGIIGHKK.....",
    "..KDDDOOOOOOGGIIGHKK...",
    "...KKKKHOOOOOOGDDGGHKK.",
    ".......KKHOOOODAADGGGHK",
    ".........KKHOODBBDGGGHK",
    "...........KKHDDDDOOOHK",
    ".............KKDDOOOOHK",
    "...............KKHOOOHK",
    ".................KKHOHK",
    "...................KKHK",
    ".....................K."
  ] };

  const hook = { x: -7, y: -1, rows: [
    ".......KK.",
    "......KABK",
    "......KABK",
    "......KABK",
    "......KABK",
    "......KABK",
    ".KK...KABK",
    "KASK..KABK",
    "KASK..KABK",
    "KASKKKBBBK",
    "KSSSAAABBK",
    ".KKKKKKKK."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 35, y + 36, 1, 1);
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
    const t = frame % 56;
    const lift = pulse(t, 6, 21, 26, 44);
    const a = .14 + .36 * lift;
    const x = Math.round(-3 - 17 * Math.cos(a) + 8 * Math.sin(a));
    const y = Math.round(-3 - 17 * Math.sin(a) - 8 * Math.cos(a));
    bend(hook, (_, row) => x - .23 * row * Math.sin(t * Math.PI / 14 + 1), y);
    tilt(arm, -3, -3, a);
    paint(truck);
    if (t % 14 < 7) shine(7 + t % 14 % 4, -15, 2, "Y");
    return canvas;
  };
})();
return towtruck_16bit;
},
function(){
const tugboat_16bit = (() => {
  // タグボート　12fps・56コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 65;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", J: "#ad531d",
    G: "#ffc523", Q: "#104967", a: "#162459", b: "#0b499a",
    d: "#55cdff", n: "#bdffff"
  };

  const boat = { x: -25, y: -22, rows: [
    "...........................KKKKKKKK.................",
    "..........................KKKKKKKKKK................",
    "..........................KKJGGGGJKK................",
    "........KKKKKKKKKKKK......KKJGGGGJKK................",
    ".......KKKKKKKKKKKKKK.....KKJJJJJJKK................",
    "......KKKDBBBBBBBBDKKKKKKKKKKKDDKKKKKKKKK...........",
    "......KKDAAAAAAAAAADKKKKKKKKKKDDKKKKKKKKKK..........",
    "......KKDBSSSSSSSBMEEEEEEEEEEEEEEEEEEEEMKKK.........",
    "......KKDDBBBBBBBMPPPPPPPPPPPPPPPPPPPPPPMKK.........",
    "......KKKDDDDDDDDMMEEEEEEEEEEEEEEEEEEEEMMKK.........",
    ".......KKDEEEEEEEMMMMMMMMMMMMMMMMMMMMMMMKKK.........",
    ".......KKDEEEEEEEMDBCQQQQQCQQQQQCQQQQQCBKK..........",
    ".......KKDWWWWWWWWDBCQddnQWQddnQWQddnQCBKK..........",
    ".......KKDWWWWWWWWDBCQdndQWQdndQWQdndQCBKK..........",
    ".......KKDWWWWWWWWDBCQnddQWQnddQWQnddQCBKK..........",
    ".......KKDERRRRREMDBCQdddQWQdddQWQdddQCBKK..........",
    "..KKKKKKKDERRRRREMDBCQdddQWQdddQWQdddQCBKK..........",
    ".KKKKKKKKDERRRRREMDBCQQQQQCQQQQQCQQQQQCBKK..........",
    ".KKBBBBBBBERRRRREMDBCCCCCCCCCCCCCCCCCCCBKKK.........",
    ".KKBBBBBBBERRRRREMBBBBBBBBBBBBBBBBBBBBBBBKKKKKKKKK..",
    ".KKKKDDDKDERRRRREBCCCCCCCCCCCCCCCCCCCCCCABKKKKKKKKK.",
    "..KKKDDDKDMEEEEEDSCCCCCCCCCCCCCCCCCCCCCCSBDKaaaaaKKK",
    ".KKKKDDDKDDMMMMMDSCCCCCCCCCCCCCCCCCCaaaaaaaaaaaaaaKK",
    "KKKKKDDDKKDDDDDDDSEEEEEEEEEEaaaaaaaaaaaaaaaaWWWWWaKK",
    "KKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaabbWWWWWWWWWWWWKKK",
    "KKabbbbbbbbbbbbbbbbbbbbbbbbbbWWWWWWWWWWWWWWWWbbbaKK.",
    "KKaWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWbbbDbbbbbaKKK.",
    "KKKabbbbbbbbbbbbbbbbbbbbbWWWWWbbbbbbbbbbDCDbbbaaKK..",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDCCCDbbaaKK..",
    ".KKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbDCDbbaaKKK..",
    ".KKaabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbADAaaaaKK...",
    ".KKKabbbbbbbbbbbbbbbbbbbbbbbbbbbbbAAAAAAaaaaaaaKK...",
    "..KKaaaaaaaaaaaaaaaaaaaaaaaaAAAAAAaaaaaaaaaEMMKKK...",
    "..KKaaSSSSSSSSSSSSSSSSSSSAAAaaaaaaaaaaaEEEEMMKKK....",
    "..KKKaaaaaaaaaaaaaaaaaaaaaaaaaaaaaREEEEEEEEMMKK.....",
    "...KKKKMMEEERRRRRRRRRRRRRRRRRRRRREEEEEEEEEMMKKK.....",
    "....KKKKMMEEERRRRRRRRRRRRRRRRRRREEEEEEEEEMKKKK......",
    "......KKKMMMEEERRRRRRRRREEEEEEEEEEEEEEEMMKKKK.......",
    ".......KKKKMMEEEEEEEEEEEEEEEEEEEEEEEEMMMKKK.........",
    "........KKKKMMMMMMMMMMMMMMMMMMMMMMMMMMKKKK..........",
    "..........KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK...........",
    "...........KKKKKKKKKKKKKKKKKKKKKKKKKKKK............."
  ] };

  const tire = { x: -5, y: -4, rows: [
    "....DSD....",
    "....DSD....",
    "....DSD....",
    "....KKK....",
    "..KBBBBBK..",
    ".KBBKKKBBK.",
    ".BBKDDDKBB.",
    "KBK.....KBK",
    "KKK.....KKK",
    "KKK.....KDK",
    ".KDK...KDD.",
    ".KDDKKKDDK.",
    "..KDDDDDK..",
    "....KKK...."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 32, y + 33, 1, 1);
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
    const t = frame % 56;
    const wave = t * Math.PI / 28;
    const rock = -.078 * Math.sin(wave);
    const bob = Math.round(1.3 * Math.sin(wave - .7));
    tilt(boat, 0, 0, rock, 0, bob);
    for (const x of [-14, -2, 9]) {
      const swing = Math.round(Math.sin(wave - x * .024 - .7));
      paint(tire, x + swing, Math.round(4 + x * rock) + bob);
    }
    return canvas;
  };
})();
return tugboat_16bit;
},
function(){
const racecar_16bit = (() => {
  // レーシングカー　12fps・36コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 69;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", G: "#ffc523",
    a: "#1b2b61", c: "#198be8", d: "#55cdff", n: "#bdffff"
  };

  const roadster = { x: -27, y: -14, rows: [
    "..KKKKKKKKKKKK.........................................",
    ".KKKKKKKKKKKKKK........................................",
    "KKKMMMMMMMMMMKKK..KKKKKKKKKKKKK........................",
    "KKMPPPPPPPRRRMKK.KKKKKKKKKKKKKKK.......................",
    "KKMRRRRRRRRRRMKKKKKMMMMMKKKSSKKK.......................",
    "KKMRRRRRRRRRRMKKKKRRRRRMMKKSSKKK.......................",
    "KKMMMMMMMMMMMMKKMRRRRRRRMMKBBKKKKKKK...................",
    "KKKMMMMMMMMKMKKMRRRPPRDDDDKKKBBKKKKKK..................",
    ".KKKKEEEEKKKKKMRRPPPPRRDaaaaDKdndDDKKK.................",
    "..KKKEEEEKKKKMRRPPPPRRRRaaaaDcnddcDDKKK................",
    "...KKEEEEKKKKMPPPPRRRRRRaaaacnccccDDMKKKK..............",
    "...KKEEEEKKKMPPPPRRRRRRRRDDccccccDDRRMKKKKK............",
    "...KKEEEEKKKRPPRRRRRRRRRRRDDDDDDDDPPRRMMKKKKKK.........",
    "...KKEEEEKKRRRRRRRRRRRRRRRRRRRWWWWRRPPPRMMKKKKKKK......",
    "...KKEEEEKRRRRRRRRRRRRRRWWWWWWWWWRRRRRRPPPMMMKKKKKK....",
    "...KKEEEEKMRRRRRRRWWWWWWWWWWWWWRRRRRRRRRRRPPPMMMKKKKK..",
    "...KKEEEEKMRRRWWWWWWWWWWWWWWRRMMMRRRRRRRRRRRRPPRMMKKKK.",
    "...KKEEEEDMMRRRWWWWWWWWWMMMMMMMMMRRRRRRRRRRRRRRMEEEMKKK",
    "...KKKDDDDMMRRRRRWWWMMMMMMMMMMMMMRRRRRRRRRRRRRMPPPPPMKK",
    "...KKDDDDDDMMRRRRRRRRMMMMMMMMMMMRRRRRRRRRRRRRRMRGGGGMKK",
    "...KKDDDDDDMMRRRRRRRRRRMMMMMMMMMRRRRRRRRRRMMMMMRRRREMKK",
    "...KKDDDDDDMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMDDMERREEMKK",
    "...KKKDDDDDMMMMMMMMBBBBBBBBBBBBBBBSSSSSSSSSSSDMDDDDDDKK",
    "....KKKDDDDDDSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSDDDDDDDDKK",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "......KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const rear = { x: -24, y: -4, rows: [
    "........KKK........",
    ".....KKKKKKKKK.....",
    "....KKKBBBDKKKK....",
    "...KBBBBBDDDBDKK...",
    "..KBBBBDDKKKDDDKK..",
    ".KKBBBDKKAAAKKDDKK.",
    ".KBBBDKKCCCAAKKDKK.",
    ".KBBBDKCCCMCAAKDKK.",
    "KKBBDKBACMRMAABKDKK",
    "KKDBDKBAMRRRMABKDKK",
    "KKDBDKBBAMRMABBKDKK",
    ".KKDBDKBBAMABBKDKK.",
    ".KKDDDKKBBBBBKKDKK.",
    ".KKDDDDKKBBBKKDDKK.",
    "..KKDDDDDKKKDDDKK..",
    "...KKDDDDDDDDDKK...",
    "....KKKKDDDKKKK....",
    ".....KKKKKKKKK.....",
    "........KKK........"
  ] };

  const front = { x: 5, y: -2, rows: [
    ".......KKK.......",
    "....KKKKKKKKK....",
    "...KKKBBBDKKKK...",
    "..KKBBBBDDDDKKK..",
    ".KKBBBDDKKKDDKKK.",
    ".KBBBDDKAAAKDDKK.",
    ".KBBBDKCCCAAKDKK.",
    "KKBBDKBCCRAABKDKK",
    "KKDBDKBCRRRABKDKK",
    "KKDDDKBBARABBKDKK",
    ".KKDDDKBBBBBKDKK.",
    ".KKDDDDKBBBKDDKK.",
    ".KKKDDDDKKKDDKKK.",
    "..KKKDDDDDDDKKK..",
    "...KKKKDDDKKKK...",
    "....KKKKKKKKK....",
    ".......KKK......."
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 34, y + 34, 1, 1);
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
    const t = frame % 36;
    const dive = pulse(t, 4, 11, 13, 21);
    tilt(roadster, -15, 4, .052 * dive);
    paint(rear);
    paint(front);
    for (let i = 0; i < 4; i++) {
      const a = t * Math.PI / 6 + i * Math.PI / 2;
      dot(-14 + Math.round(3 * Math.cos(a)), 5 + Math.round(3 * Math.sin(a)), "W");
      dot(14 + Math.round(2 * Math.cos(a)), 6 + Math.round(2 * Math.sin(a)), "W");
    }
    return canvas;
  };
})();
return racecar_16bit;
},
function(){
const motorhome_16bit = (() => {
  // キャンピングカー　12fps・48コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 66;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d", H: "#883b20",
    G: "#ffc523", Y: "#ffed76", Q: "#104967", Z: "#098d9d",
    X: "#2dd1c5", a: "#1b2b61", c: "#198be8", d: "#55cdff",
    n: "#bdffff"
  };

  const camper = { x: -26, y: -20, rows: [
    ".........KKKKKKKKKKKKKKK.............................",
    ".....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..........",
    "....KKKKKKSSSSSSSSSSSSSKKKKKKKKKKKKKKKKKKKKK.........",
    "...KKKCCCCSSSSSSSSSSSSSCCCCCCCCCCCCCCCCCCCKKK........",
    "..KKKCWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWCKKK.......",
    ".KKKCCWWWWWWWWWWWWWWWWWWWWWWWWWWQQQQQQQWWWCCKKK......",
    ".KKBCCWWWWWWWWWWWWWWWWWWWWWWWWWQnnndddQQWWCCBKK......",
    ".KKBCCAAAAAAAAAAAAAAAAAAAAAAAAAQnnndddQQAACCBKK......",
    "KKKBCCCCCCCCCCCCCCCCCCCCCCCCCCCQddddddQQCCCCBKK......",
    "KKDBCCCDDDDDDDDDDCCCCCDBBBBBBDCCQQQQQQQCCCCCBKK......",
    "KKDCBCDccccnnccccDCCCDCCCCCCCCDCCCCCCCCCCCCBKKK......",
    "KKDCWDccccnnncccccDCCDAaaaaaaBDCCCCCCCCCCCBKKK.......",
    "KKDCWDcccnnnccccccDBBDAaddddaBDWWWWWWWWWWWSKKK.......",
    "KKDCWDccnnncccccccDWWDAaddddaBDWWaaaaaaaaaWSKK.......",
    "KKDCWDcnnnccccccccDWWDAaddddaBDWWaddWdAAQQaSKKK......",
    "KKDCWDcnncccccccccDWWDAaddddaBDWWadWddAAQQcWSKKK.....",
    "KKDCWDccccccccccccDWWDAaaaaaaBDWWaWdddAAQQcaWSKK.....",
    "KKDCWDccccccccccccDWWDAAAAAAABDWWaddddAAQQccaSKKK....",
    "KKDCWWDccccccccccDWWWDAAAAAAABDWWadddcAAQQccaaSKK....",
    "KKDCWWWDDDDDDDDDDWWWWDAAAAAAABDWWaddccAAQQcccaSKKKK..",
    "KKDCWWWWWWWWWWWWWWWWWDBBBAAAABDSWaaaaaaaQQaaaaaSKKKK.",
    "KKDZZZZZZZZZZZZZZZZZZDBBBAAAABDZWWWWWWWWWWWWWWWWWSKKK",
    "KKDXXXXXXXXXXXXXXXXXXDAAAAAAABDXZZDDDZZZZZZZZZZZWWSKK",
    "KKDZZZZZZZZZZZZZZZZZZDAAAAAAABDZZZZZZZZZZZZZZWYYGGSKK",
    "KKDEEEZZZZZZZZZZZZZZZDAACCCCCBDZAZZZZZZWWWWWWWYYGGSKK",
    "KKDEEEWWWWWWWWWWWWWWWDAACCCCCBDSAWWWWWWWWWWWWWGGGGSKK",
    "KKDEEEWWWWWWWWWWWWWWWDBACCCCCBDSAWWWWWWWWWWWWWWWWWSKK",
    "KKDSSSSSSSSSSSSSSSSSSDDBBBBBBDDSSSSSSWWWWWWWWWDBBDSKK",
    "KKDBBBBBBBBBBBBBBBBBBBDDDDDDDDBBBBBBBWWWWSSSSDAAAADKK",
    "KKKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSDDBBDDKK",
    ".KKBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBSSSSSSSSSDDDDSKK",
    ".KKKKDDDDDDDDDDDDDDDDDDDDDDDDDDDDKKKKKKKKKKKKKKKKKKKK",
    "..KKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKK.",
    "....KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK..................."
  ] };

  const curtain = { x: -20, y: -10, rows: [
    "RRRRRH.MRRRR",
    "RPRRH...MRRR",
    "RPRRH...MRRR",
    "RPRH.....MRR",
    "RRH......MRR",
    "RRH......MRR",
    "RRRH.....MRR",
    "RRRH....MRRR",
    "RRRH....MRRR"
  ] };

  const wheels = { x: -22, y: 4, rows: [
    "......KKK..........................KKK......",
    "....KKKKKKK......................KKKKKKK....",
    "...KKKDDDKKK....................KKKDDDKKK...",
    "..KKDBBDDDDKK..................KKDBBDDDDKK..",
    ".KKDBBAAADDDKK................KKDBBAAADDDKK.",
    ".KKBBCCCAADDKK................KKBBCCCAADDKK.",
    "KKDBBCCQAABDDKK..............KKDBBCCQAABDDKK",
    "KKDBBCQQQABDDKK..............KKDBBCQQQABDDKK",
    "KKDDBBAQABBDDKK..............KKDDBBAQABBDDKK",
    ".KKDDBBBBBDDKK................KKDDBBBBBDDKK.",
    ".KKDDDBBBDDDKK................KKDDDBBBDDDKK.",
    "..KKDDDDDDDKK..................KKDDDDDDDKK..",
    "...KKKDDDKKK....................KKKDDDKKK...",
    "....KKKKKKK......................KKKKKKK....",
    "......KKK..........................KKK......"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 33, y + 34, 1, 1);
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

  return function(frame = 0) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const t = frame % 48;
    const bob = Math.round(Math.sin(t * Math.PI / 12));
    paint(camper, 0, bob);
    paint(wheels);
    const sway = Math.sin(t * Math.PI / 24);
    bend(curtain, (_, y) => Math.abs(y + 10) * sway * .12, bob);
    for (let i = 0; i < 3; i++) {
      const a = Math.PI * (t / 6 + i * 2 / 3);
      for (const axle of [-15, 14]) dot(axle + Math.round(2 * Math.cos(a)), 11 + Math.round(2 * Math.sin(a)), "W");
    }
    return canvas;
  };
})();
return motorhome_16bit;
},
function(){
const handtruck_16bit = (() => {
  // 二輪運搬車　12fps・60コマ
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 67;
  const ctx = canvas.getContext("2d");
  const palette = {
    K: "#201729", D: "#35314e", B: "#505478", S: "#788eb7",
    A: "#abc4e5", C: "#daeefe", W: "#fffefb", M: "#7a1536",
    E: "#bd1734", R: "#f33743", P: "#ff7f7d"
  };

  const cart = { x: -22, y: -25, rows: [
    "...KKKKKKKKKKK.KKKKKKKKKKK....................",
    "..KKKKKKKKKKKKKKKKKKKKKKKKK...................",
    ".KKKBBBBBBBBBKKKBBBBBBBBBKKK..................",
    "KKKBACCCCAAAABKBAAAAAAAAABKKK.................",
    "KKDSSSSSSSSSSBDSSSSSSSSSSBDKK.................",
    "KKDDDSSSSSSSBBDBSSSSSSSSBBDKK.................",
    "KKDDDBBBBBBBBDKDBBBBBBBBBDKKK.................",
    "KKKKDDDDDDDDDEKKDDDDDDDDDMKK..................",
    ".KKKKKKKKKMRREKKKKKKKKRRRMKK..................",
    "...KKKKKKDDDDDDKKKKKKKRRRMKK..................",
    ".......KKDDDDDDKK...KKPRRMKK..................",
    ".......KKKMPREKKKKKKKKPRRMKK..................",
    "........KKMPREKKKKKKKKPRRMKK..................",
    "........KKMPMEEEEEEEEEEMRMKK..................",
    "........KKMMPPPPPPPPPPPPMMKK..................",
    "........KKMMMEEEEEEEEEEMMMKK..................",
    "........KKMPMMMMMMMMMMMMRMKK..................",
    "........KKMPREKKKKKKKKPRRMKK..................",
    "........KKMPREKKKKKKKKPRRMKK..................",
    "........KKMPREKK....KKPRRMKK..................",
    "........KKMPREKK....KKPRRMKK..................",
    "........KKMPREKK....KKPRRMKK..................",
    "........KKMRREKK....KKPRRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRMEEEEEEEEEEMRMKK..................",
    "........KKMMPPPPPPPPPPPPMMKK..................",
    "........KKMMMEEEEEEEEEEMMMKK..................",
    "........KKMRMMMMMMMMMMMMRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRREKK....KKPRRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRREKKKKKKKKPRRMKK..................",
    "........KKMRMEEEEEEEEEEMRMKK..................",
    "........KKMMPPPPPPPPPPPPMMKK..................",
    "........KKMDDDDDDDDDDDDDDMKK..................",
    "........KKMDDDDDAAAAAAAAADKKK.................",
    "........KKMDDDDDDAAAAAAAAADKKK................",
    "........KKMDDDDDDDAAAAAAAAAAKKKKKKKKKKKKKK....",
    "........KKMDDDDDDDDAAAAAAAAAAKKKKKKKKKKKKKK...",
    "........KKMDDDDDDDDDAAAAASSCCCCCCCCCCCCCAKKK..",
    "........KKKKKDDDDDDDDAAAASSSSSAAAAAAAAAAAAKKK.",
    ".........KKKKKKKKDDDDDAAAAAAAAAAAAAAAAAAAAAKKK",
    "............KKKKKKKKKDDDDDDDDDDDDDDDDDDDDDDDKK",
    "................KKKKKKKKKKKKKKKKKKKKKKKKKKKKKK",
    "....................KKKKKKKKKKKKKKKKKKKKKKKKK."
  ] };

  const backwheel = { x: -6, y: 9, rows: [
    "......KKK......",
    "....KKKKKKK....",
    "...KKKBBBKKK...",
    "..KKBBBKKKBKK..",
    ".KKBBBKKSSSBKK.",
    ".KKBBKKSSSSSKK.",
    "KKBBKKSSSDSSSKK",
    "KKBBKKSSDDDSSKK",
    "KKBBKKSSSDSSSKK",
    ".KKBBKKSSSSSKK.",
    ".KKBBBKKSSSBKK.",
    "..KKBBBKKKBKK..",
    "...KKKBBBKKK...",
    "....KKKKKKK....",
    "......KKK......"
  ] };

  const wheel = { x: -18, y: 7, rows: [
    "........KKK........",
    ".....KKKKKKKKK.....",
    "....KKKKDDDKKKK....",
    "...KKDDDDDBDDDKK...",
    "..KKDDDKKKDDBBDKK..",
    ".KKDDKKAAAKKDBBDKK.",
    ".KKDKKCCCAAKKDBDKK.",
    ".KKDKCCCDCAAKDBBKK.",
    "KKDKBACDRDAABKDBDKK",
    "KKDKBADRRRDABKDBDKK",
    "KKDKBBADRDABBKDDDKK",
    ".KKDKBBADABBKDBDKK.",
    ".KKDKKBBBBBKKDDDKK.",
    ".KKDDKKBBBKKDDDDKK.",
    "..KKDDDKKKDDDDDKK..",
    "...KKDDDDDDDDDKK...",
    "....KKKKDDDKKKK....",
    ".....KKKKKKKKK.....",
    "........KKK........"
  ] };

  function dot(x, y, color) {
    if (color === ".") return;
    ctx.fillStyle = palette[color];
    ctx.fillRect(x + 36, y + 34, 1, 1);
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
    const t = frame % 60;
    const lift = pulse(t, 5, 21, 27, 46);
    const a = -.268 * lift;
    paint(backwheel);
    tilt(cart, -9, 16, a);
    paint(wheel);
    for (let i = 0; i < 4; i++) {
      const phase = i * Math.PI / 2 + a;
      dot(-10 + Math.round(3 * Math.cos(phase)), 16 + Math.round(3 * Math.sin(phase)), "W");
    }
    return canvas;
  };
})();
return handtruck_16bit;
}
]);
